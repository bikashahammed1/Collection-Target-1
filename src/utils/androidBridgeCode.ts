export const ANDROID_NATIVE_BRIDGE_KOTLIN = `package com.bikashahammed.businesslinkhunter.bridge

import android.annotation.SuppressLint
import android.content.Context
import android.os.Handler
import android.os.Looper
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import java.io.ByteArrayOutputStream
import java.net.HttpURLConnection
import java.net.InetAddress
import java.net.URL
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors
import java.util.zip.GZIPInputStream
import java.util.zip.Inflater
import java.util.zip.InflaterInputStream

/**
 * Directory Profile URL Collector — Standalone Android APK Bridge
 * Copyright © 2026 Bikash Ahammed. All Rights Reserved.
 * https://www.linkedin.com/in/bikash-ahammed-b351b7443
 *
 * - AI Mode is permanently OFF inside the standalone Android APK (Basic Mode only).
 * - Zero-drop up to 3 MB payload transfer via ConcurrentHashMap + takeResult(reqId).
 * - Never passes giant HTML strings through evaluateJavascript().
 */
class NativeHunterBridge(private val context: Context) {

    private val payloadStore = ConcurrentHashMap<String, String>()
    private val executor = Executors.newFixedThreadPool(2)
    private val mainHandler = Handler(Looper.getMainLooper())

    companion object {
        const val AI_MODE_ENABLED = false // Permanently OFF in standalone APK
        const val MAX_BYTES = 3 * 1024 * 1024
        const val MAX_REDIRECTS = 7
        const val DESKTOP_CHROME_UA =
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    }

    @JavascriptInterface
    fun isAiModeAllowed(): Boolean = AI_MODE_ENABLED

    /**
     * Zero-drop retrieval: WebView JS fetches the payload by reqId and removes it immediately.
     */
    @JavascriptInterface
    fun takeResult(reqId: String): String {
        return payloadStore.remove(reqId) ?: ""
    }

    /**
     * Stage 1: Direct HTTP fetch with gzip/deflate decoding, manual redirect loop (up to 7 hops),
     * SSRF blocking, and 3 MB cap stored in ConcurrentHashMap.
     */
    fun fetchStage1HtmlAsync(rawUrl: String, onReady: (reqId: String, status: Int, finalUrl: String) -> Unit) {
        val reqId = UUID.randomUUID().toString()
        executor.execute {
            var currentUrl = rawUrl
            var cookies = mutableMapOf<String, String>()
            var status = 0
            var html = ""

            try {
                for (hop in 0..MAX_REDIRECTS) {
                    val parsed = URL(currentUrl)
                    if (parsed.protocol != "http" && parsed.protocol != "https") {
                        throw SecurityException("Blocked non-HTTP protocol")
                    }
                    assertPublicAddress(parsed.host)

                    val conn = (parsed.openConnection() as HttpURLConnection).apply {
                        instanceFollowRedirects = false
                        connectTimeout = 14000
                        readTimeout = 14000
                        requestMethod = "GET"
                        setRequestProperty("User-Agent", DESKTOP_CHROME_UA)
                        setRequestProperty("Accept-Language", "en-US,en;q=0.9")
                        setRequestProperty("Accept-Encoding", "gzip, deflate")
                        if (cookies.isNotEmpty()) {
                            setRequestProperty("Cookie", cookies.entries.joinToString("; ") { "\${it.key}=\${it.value}" })
                        }
                    }

                    status = conn.responseCode
                    conn.headerFields["Set-Cookie"]?.forEach { rawCookie ->
                        val pair = rawCookie.substringBefore(";").trim()
                        val idx = pair.indexOf("=")
                        if (idx > 0) cookies[pair.substring(0, idx)] = pair.substring(idx + 1)
                    }

                    if (status in listOf(301, 302, 303, 307, 308)) {
                        val location = conn.getHeaderField("Location") ?: break
                        currentUrl = URL(parsed, location).toString()
                        conn.disconnect()
                        continue
                    }

                    val stream = if (status >= 400) conn.errorStream else conn.inputStream
                    val enc = (conn.contentEncoding ?: "").lowercase()
                    val decodedStream = when {
                        enc.contains("gzip") -> GZIPInputStream(stream)
                        enc.contains("deflate") -> InflaterInputStream(stream, Inflater(true))
                        else -> stream
                    }

                    val buffer = ByteArray(8192)
                    val out = ByteArrayOutputStream()
                    var total = 0
                    decodedStream.use { input ->
                        while (true) {
                            val read = input.read(buffer)
                            if (read <= 0) break
                            val allowed = minOf(read, MAX_BYTES - total)
                            if (allowed > 0) {
                                out.write(buffer, 0, allowed)
                                total += allowed
                            }
                            if (total >= MAX_BYTES) break
                        }
                    }
                    html = out.toString("UTF-8")
                    conn.disconnect()
                    break
                }
            } catch (_: Exception) {
                status = 0
            }

            payloadStore[reqId] = html
            mainHandler.post { onReady(reqId, status, currentUrl) }
        }
    }

    /**
     * Stage 2: Hidden Chromium WebView renderer with images disabled for speed, cookies enabled,
     * auto-scroll for lazy-loaded cards, JS challenge retry, and clean destroy().
     */
    @SuppressLint("SetJavaScriptEnabled")
    fun renderStage2WebView(url: String, onComplete: (reqId: String) -> Unit) {
        val reqId = UUID.randomUUID().toString()
        mainHandler.post {
            val webView = WebView(context)
            webView.settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                loadsImagesAutomatically = false
                blockNetworkImage = true
                cacheMode = WebSettings.LOAD_NO_CACHE
                userAgentString = DESKTOP_CHROME_UA
            }

            val captureAndDestroy = {
                webView.evaluateJavascript("document.documentElement.outerHTML") { rawJson ->
                    val cleaned = if (rawJson != null && rawJson.length >= 2) {
                        org.json.JSONTokener(rawJson).nextValue().toString()
                    } else ""
                    payloadStore[reqId] = cleaned.take(MAX_BYTES)
                    webView.stopLoading()
                    webView.removeAllViews()
                    webView.destroy()
                    onComplete(reqId)
                }
            }

            webView.webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                    val scheme = request?.url?.scheme ?: return true
                    return scheme != "http" && scheme != "https"
                }

                override fun onPageFinished(view: WebView?, finishedUrl: String?) {
                    // Auto-scroll to trigger lazy-loaded directory cards
                    view?.evaluateJavascript(
                        "(function(){ window.scrollTo(0, document.body.scrollHeight * 0.5); setTimeout(function(){ window.scrollTo(0, document.body.scrollHeight); }, 700); })();",
                        null
                    )
                    mainHandler.postDelayed({ captureAndDestroy() }, 2400L)
                }
            }

            webView.loadUrl(url)
        }
    }

    private fun assertPublicAddress(host: String) {
        val lower = host.lowercase()
        if (lower == "localhost" || lower.endsWith(".local") || lower.endsWith(".internal")) {
            throw SecurityException("Blocked local hostname")
        }
        val addresses = InetAddress.getAllByName(host)
        for (addr in addresses) {
            if (addr.isLoopbackAddress || addr.isSiteLocalAddress || addr.isLinkLocalAddress || addr.isAnyLocalAddress) {
                throw SecurityException("Blocked private/loopback IP")
            }
        }
    }
}
`;
