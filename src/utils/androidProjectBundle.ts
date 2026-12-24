export interface AndroidProjectFile {
  path: string;
  content: string;
}

const SETTINGS_GRADLE_KTS = `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "DirectoryCollector"
include(":app")
`;

const ROOT_BUILD_GRADLE_KTS = `plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "1.9.24" apply false
}
`;

const GRADLE_PROPERTIES = `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`;

const APP_BUILD_GRADLE_KTS = `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.bikashahammed.directorycollector"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.bikashahammed.directorycollector"
        minSdk = 24
        targetSdk = 34
        versionCode = 2
        versionName = "1.1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.activity:activity-ktx:1.9.1")
    implementation("androidx.webkit:webkit:1.11.0")
}
`;

const PROGUARD_RULES = `# Keep JavaScript bridge methods
-keepclassmembers class com.bikashahammed.directorycollector.NativeHunterBridge {
    @android.webkit.JavascriptInterface <methods>;
}
`;

const ANDROID_MANIFEST = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission
        android:name="android.permission.WRITE_EXTERNAL_STORAGE"
        android:maxSdkVersion="28" />

    <application
        android:allowBackup="true"
        android:hardwareAccelerated="true"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.DirectoryCollector"
        android:usesCleartextTraffic="false">

        <activity
            android:name=".MainActivity"
            android:configChanges="orientation|screenSize|keyboardHidden"
            android:exported="true"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`;

const STRINGS_XML = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Directory Collector</string>
</resources>
`;

const THEMES_XML = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.DirectoryCollector" parent="Theme.AppCompat.NoActionBar">
        <item name="android:windowBackground">#020518</item>
        <item name="android:statusBarColor">#020518</item>
        <item name="android:navigationBarColor">#020518</item>
    </style>
</resources>
`;

const LAUNCHER_BG_XML = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <gradient
        android:angle="135"
        android:startColor="#050A26"
        android:centerColor="#0D1244"
        android:endColor="#170E45" />
</shape>
`;

const LAUNCHER_FG_XML = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="72"
    android:viewportHeight="72">
    <group android:translateX="9" android:translateY="9" android:scaleX="0.75" android:scaleY="0.75">
        <path
            android:fillColor="#EF4444"
            android:pathData="M27,42.5C21.5,41.5 14,45 9.5,51.5C7,55.2 4.5,60.5 3.5,67C10,66 15.3,63.5 19,61C25.5,56.5 29,49 28,43.5L27,42.5Z" />
        <path
            android:fillColor="#FB923C"
            android:pathData="M26.5,43.5C21.8,44 15.5,48.5 11.5,59.5C22.5,55.5 27,49.2 27.5,44.5L26.5,43.5Z" />
        <path
            android:fillColor="#FEF08A"
            android:pathData="M26.2,44.2C23,45 19,48.6 17.5,53.6C22.5,52.1 26.1,48.1 26.9,44.9L26.2,44.2Z" />
        <path android:fillColor="#8B5CF6" android:pathData="M31,27L16.5,31.5L26,40.5L31,27Z" />
        <path android:fillColor="#EC4899" android:pathData="M44,40L39.5,54.5L30.5,45L44,40Z" />
        <path
            android:fillColor="#FFFFFF"
            android:pathData="M57,12.5C46.5,11.2 35.8,16.8 28,26.5L24.5,31.5L39.5,46.5L44.5,43C54.2,35.2 59.8,24.5 58.5,14L57,12.5Z" />
        <path
            android:fillColor="#EC4899"
            android:pathData="M57,12.5C53.8,12.1 50.6,12.4 47.6,13.4L58.1,23.9C59.1,20.9 59.4,17.7 59,14.5L57,12.5Z" />
        <path
            android:fillColor="#06164A"
            android:strokeColor="#00E5FF"
            android:strokeWidth="2.4"
            android:pathData="M43.5,22.4A5.6,5.6 0,1 1,43.49,22.4Z" />
    </group>
</vector>
`;

const MIPMAP_LAUNCHER_XML = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`;

const NATIVE_BRIDGE_KT = `package com.bikashahammed.directorycollector

import android.annotation.SuppressLint
import android.content.ContentValues
import android.content.Context
import android.os.Build
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.provider.MediaStore
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import org.json.JSONObject
import org.json.JSONTokener
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.InetAddress
import java.net.URL
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors
import java.util.zip.GZIPInputStream
import java.util.zip.Inflater
import java.util.zip.InflaterInputStream

/**
 * Directory Collector — Standalone Android Native Bridge
 * Copyright © 2026 Bikash Ahammed. All Rights Reserved.
 * https://www.linkedin.com/in/bikash-ahammed-b351b7443
 *
 * - Runs completely standalone inside the APK (no external backend server required).
 * - Zero-drop async HTML transfer via ConcurrentHashMap + takeResult(reqId).
 * - Saves TXT / CSV / XLSX / JSON exports directly to the phone's Downloads folder.
 */
class NativeHunterBridge(
    private val context: Context,
    private val hostWebView: WebView
) {
    private val payloadStore = ConcurrentHashMap<String, String>()
    private val executor = Executors.newFixedThreadPool(2)
    private val mainHandler = Handler(Looper.getMainLooper())

    companion object {
        const val MAX_BYTES = 2_600_000
        const val MAX_REDIRECTS = 7
        const val DESKTOP_CHROME_UA =
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    }

    @JavascriptInterface
    fun isAndroidApp(): Boolean = true

    @JavascriptInterface
    fun takeResult(reqId: String): String {
        return payloadStore.remove(reqId) ?: ""
    }

    @JavascriptInterface
    fun fetchStage1Async(reqId: String, rawUrl: String) {
        executor.execute {
            val json = JSONObject()
            var currentUrl = rawUrl
            val cookies = mutableMapOf<String, String>()
            var status = 0
            var html = ""
            var ok = false
            var errorMsg = ""

            try {
                for (hop in 0..MAX_REDIRECTS) {
                    val parsed = URL(currentUrl)
                    val proto = parsed.protocol.lowercase()
                    if (proto != "http" && proto != "https") {
                        throw SecurityException("Blocked non-HTTP protocol")
                    }
                    assertPublicAddress(parsed.host)

                    val conn = (parsed.openConnection() as HttpURLConnection).apply {
                        instanceFollowRedirects = false
                        connectTimeout = 14000
                        readTimeout = 14000
                        requestMethod = "GET"
                        setRequestProperty("User-Agent", DESKTOP_CHROME_UA)
                        setRequestProperty("Accept", "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8")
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
                    if (stream != null) {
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
                    }
                    conn.disconnect()
                    ok = status in 200..399 && html.isNotEmpty()
                    if (!ok && errorMsg.isEmpty()) {
                        errorMsg = "HTTP $status"
                    }
                    break
                }
            } catch (e: Exception) {
                ok = false
                errorMsg = e.message ?: "Network error"
            }

            json.put("ok", ok)
            json.put("status", status)
            json.put("finalUrl", currentUrl)
            json.put("html", html)
            if (errorMsg.isNotEmpty()) json.put("error", errorMsg)
            deliver(reqId, json.toString())
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    @JavascriptInterface
    fun renderStage2Async(reqId: String, rawUrl: String) {
        mainHandler.post {
            val json = JSONObject()
            try {
                val hiddenWebView = WebView(context)
                hiddenWebView.settings.apply {
                    javaScriptEnabled = true
                    domStorageEnabled = true
                    loadsImagesAutomatically = false
                    blockNetworkImage = true
                    cacheMode = WebSettings.LOAD_NO_CACHE
                    userAgentString = DESKTOP_CHROME_UA
                }

                var finished = false
                val complete: (String, Boolean, String) -> Unit = { html, ok, err ->
                    if (!finished) {
                        finished = true
                        val finalUrl = hiddenWebView.url ?: rawUrl
                        json.put("ok", ok)
                        json.put("status", if (ok) 200 else 0)
                        json.put("finalUrl", finalUrl)
                        json.put("html", html.take(MAX_BYTES))
                        if (err.isNotEmpty()) json.put("error", err)
                        hiddenWebView.stopLoading()
                        hiddenWebView.removeAllViews()
                        hiddenWebView.destroy()
                        deliver(reqId, json.toString())
                    }
                }

                mainHandler.postDelayed({ complete("", false, "SPA render timeout") }, 20000L)

                hiddenWebView.webViewClient = object : WebViewClient() {
                    override fun shouldOverrideUrlLoading(
                        view: WebView?,
                        request: WebResourceRequest?
                    ): Boolean {
                        val scheme = request?.url?.scheme?.lowercase() ?: return true
                        return scheme != "http" && scheme != "https"
                    }

                    override fun onPageFinished(view: WebView?, url: String?) {
                        view?.evaluateJavascript(
                            "(function(){ window.scrollTo(0, document.body.scrollHeight * 0.5); setTimeout(function(){ window.scrollTo(0, document.body.scrollHeight); }, 700); })();",
                            null
                        )
                        mainHandler.postDelayed({
                            if (finished) return@postDelayed
                            view?.evaluateJavascript("document.documentElement.outerHTML") { rawJson ->
                                val cleaned = try {
                                    if (rawJson != null && rawJson.length >= 2) {
                                        JSONTokener(rawJson).nextValue().toString()
                                    } else ""
                                } catch (_: Exception) {
                                    ""
                                }
                                complete(cleaned, cleaned.isNotEmpty(), if (cleaned.isEmpty()) "Empty rendered DOM" else "")
                            }
                        }, 2400L)
                    }
                }

                hiddenWebView.loadUrl(rawUrl)
            } catch (e: Exception) {
                json.put("ok", false)
                json.put("status", 0)
                json.put("finalUrl", rawUrl)
                json.put("html", "")
                json.put("error", e.message ?: "Stage 2 render error")
                deliver(reqId, json.toString())
            }
        }
    }

    @JavascriptInterface
    fun saveFileBase64(filename: String, mimeType: String, base64Data: String): Boolean {
        return try {
            val safeName = filename.replace(Regex("[^a-zA-Z0-9._-]"), "_")
            val bytes = Base64.decode(base64Data, Base64.DEFAULT)

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val values = ContentValues().apply {
                    put(MediaStore.Downloads.DISPLAY_NAME, safeName)
                    put(MediaStore.Downloads.MIME_TYPE, mimeType)
                    put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                }
                val resolver = context.contentResolver
                val uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                    ?: return false
                resolver.openOutputStream(uri)?.use { it.write(bytes) } ?: return false
            } else {
                val dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
                if (!dir.exists()) dir.mkdirs()
                FileOutputStream(File(dir, safeName)).use { it.write(bytes) }
            }

            mainHandler.post {
                Toast.makeText(context, "Saved to Downloads/$safeName", Toast.LENGTH_LONG).show()
            }
            true
        } catch (e: Exception) {
            mainHandler.post {
                Toast.makeText(context, "Export failed: \${e.message}", Toast.LENGTH_SHORT).show()
            }
            false
        }
    }

    private fun deliver(reqId: String, jsonPayload: String) {
        payloadStore[reqId] = jsonPayload
        val safeId = reqId.replace("'", "")
        mainHandler.post {
            hostWebView.evaluateJavascript(
                "window.__dcResolveBridge && window.__dcResolveBridge('$safeId')",
                null
            )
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

const MAIN_ACTIVITY_KT = `package com.bikashahammed.directorycollector

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.webkit.CookieManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.webkit.WebViewAssetLoader

/**
 * Directory Collector — Standalone Offline-Bundled Android APK
 * Copyright © 2026 Bikash Ahammed. All Rights Reserved.
 * https://www.linkedin.com/in/bikash-ahammed-b351b7443
 *
 * Serves the real compiled React UI locally from app/src/main/assets/www/
 * via WebViewAssetLoader (zero external preview URL, zero 404).
 */
class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var hunterBridge: NativeHunterBridge

    companion object {
        const val ASSET_HOST = "appassets.androidplatform.net"
        const val START_URL = "https://$ASSET_HOST/assets/www/index.html"
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        window.statusBarColor = Color.parseColor("#020518")
        window.navigationBarColor = Color.parseColor("#020518")

        webView = WebView(this)
        webView.setBackgroundColor(Color.parseColor("#020518"))
        setContentView(webView)

        val assetLoader = WebViewAssetLoader.Builder()
            .setDomain(ASSET_HOST)
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        hunterBridge = NativeHunterBridge(this, webView)

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            allowFileAccess = false
            allowContentAccess = true
            loadWithOverviewMode = true
            useWideViewPort = true
            setSupportMultipleWindows(false)
            cacheMode = WebSettings.LOAD_DEFAULT
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
        }

        CookieManager.getInstance().setAcceptCookie(true)
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true)

        webView.addJavascriptInterface(hunterBridge, "NativeHunterBridge")
        webView.webChromeClient = WebChromeClient()

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView?,
                request: WebResourceRequest?
            ): WebResourceResponse? {
                val url = request?.url ?: return null
                return assetLoader.shouldInterceptRequest(url)
            }

            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val uri = request?.url ?: return false
                if (uri.host.equals(ASSET_HOST, ignoreCase = true)) {
                    return false
                }
                val scheme = uri.scheme?.lowercase() ?: ""
                if (scheme != "http" && scheme != "https") {
                    return true
                }
                return try {
                    startActivity(Intent(Intent.ACTION_VIEW, uri))
                    true
                } catch (_: Exception) {
                    false
                }
            }
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack()
                } else {
                    finish()
                }
            }
        })

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState)
        } else {
            webView.loadUrl(START_URL)
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    override fun onDestroy() {
        webView.stopLoading()
        webView.removeAllViews()
        webView.destroy()
        super.onDestroy()
    }
}
`;

export const GITHUB_ACTIONS_APK_WORKFLOW = `name: Build Directory Collector APK

on:
  workflow_dispatch:
  push:
    branches: [ main, master ]

jobs:
  build-apk:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up Node.js 20
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install web dependencies
        run: npm install --no-audit --no-fund

      - name: Build standalone web bundle for Android assets
        env:
          VITE_BASE: './'
        run: npm run build

      - name: Generate Android project & embed compiled UI
        run: |
          cat << 'EOF' > ./gen-android.ts
          import fs from 'node:fs';
          import path from 'node:path';
          import { getAndroidProjectFiles } from './src/utils/androidProjectBundle.ts';

          const out = 'android-project';
          fs.rmSync(out, { recursive: true, force: true });
          for (const f of getAndroidProjectFiles()) {
            const p = path.join(out, f.path);
            fs.mkdirSync(path.dirname(p), { recursive: true });
            fs.writeFileSync(p, f.content, 'utf8');
          }

          // Copy real compiled Vite dist/ directly into app/src/main/assets/www/
          const wwwDir = path.join(out, 'app/src/main/assets/www');
          fs.cpSync('dist', wwwDir, { recursive: true, force: true });
          // Remove unused chat screenshots so APK stays lean
          fs.rmSync(path.join(wwwDir, 'assets/aistudio'), { recursive: true, force: true });

          const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || '';
          if (sdk) {
            fs.writeFileSync(path.join(out, 'local.properties'), \`sdk.dir=\${sdk}\\n\`, 'utf8');
          }
          console.log('Android project & offline UI bundle ready.');
          EOF
          npx tsx ./gen-android.ts
          rm -f ./gen-android.ts

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'

      - name: Set up Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.7'

      - name: Build Debug APK
        run: gradle -p android-project assembleDebug --no-daemon

      - name: Upload APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: DirectoryCollector-APK
          path: android-project/app/build/outputs/apk/debug/app-debug.apk
`;

const BUILD_APK_MD = `# Directory Collector — Standalone Android APK Project

**Copyright © 2026 [Bikash Ahammed](https://www.linkedin.com/in/bikash-ahammed-b351b7443). All Rights Reserved.**

This Android project bundles the **real compiled React UI** offline inside \`app/src/main/assets/www/\` (served via \`WebViewAssetLoader\`) and executes real HTTP + hidden WebView DOM extraction natively through \`NativeHunterBridge.kt\` — no external server, no 404, and no API key required.

## Build Automatically with GitHub Actions
1. Push this repository to GitHub (includes \`.github/workflows/build-apk.yml\`).
2. Open the **Actions** tab → **Build Directory Collector APK**.
3. After it finishes with a green checkmark, download **Artifacts → DirectoryCollector-APK** and unzip \`app-debug.apk\`.

## Build Locally in Android Studio
1. Run \`VITE_BASE=./ npm run build\` in the repo root and copy \`dist/\` into \`android-project/app/src/main/assets/www/\`.
2. Open \`android-project/\` in **Android Studio**.
3. Click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
`;

export function getAndroidProjectFiles(): AndroidProjectFile[] {
  return [
    { path: 'settings.gradle.kts', content: SETTINGS_GRADLE_KTS },
    { path: 'build.gradle.kts', content: ROOT_BUILD_GRADLE_KTS },
    { path: 'gradle.properties', content: GRADLE_PROPERTIES },
    { path: 'app/build.gradle.kts', content: APP_BUILD_GRADLE_KTS },
    { path: 'app/proguard-rules.pro', content: PROGUARD_RULES },
    { path: 'app/src/main/AndroidManifest.xml', content: ANDROID_MANIFEST },
    { path: 'app/src/main/res/values/strings.xml', content: STRINGS_XML },
    { path: 'app/src/main/res/values/themes.xml', content: THEMES_XML },
    { path: 'app/src/main/res/drawable/ic_launcher_background.xml', content: LAUNCHER_BG_XML },
    { path: 'app/src/main/res/drawable/ic_launcher_foreground.xml', content: LAUNCHER_FG_XML },
    { path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml', content: MIPMAP_LAUNCHER_XML },
    {
      path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
      content: MIPMAP_LAUNCHER_XML,
    },
    {
      path: 'app/src/main/java/com/bikashahammed/directorycollector/NativeHunterBridge.kt',
      content: NATIVE_BRIDGE_KT,
    },
    {
      path: 'app/src/main/java/com/bikashahammed/directorycollector/MainActivity.kt',
      content: MAIN_ACTIVITY_KT,
    },
    { path: '.github/workflows/build-apk.yml', content: GITHUB_ACTIONS_APK_WORKFLOW },
    { path: 'BUILD_APK.md', content: BUILD_APK_MD },
  ];
}
