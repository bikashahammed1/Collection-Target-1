import { ANDROID_NATIVE_BRIDGE_KOTLIN } from './androidBridgeCode.ts';

export interface AndroidProjectFile {
  path: string;
  content: string;
}

const HOSTED_APP_URL =
  'https://ais-pre-yydv3hwggewxjdt6dtrxfs-73296493884.asia-east1.run.app';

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
        versionCode = 1
        versionName = "1.0.0"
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

const PROGUARD_RULES = `# Keep JavaScript bridge interface methods
-keepclassmembers class com.bikashahammed.businesslinkhunter.bridge.NativeHunterBridge {
    @android.webkit.JavascriptInterface <methods>;
}
`;

const ANDROID_MANIFEST = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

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
        <!-- Outer fire plume -->
        <path
            android:fillColor="#EF4444"
            android:pathData="M27,42.5C21.5,41.5 14,45 9.5,51.5C7,55.2 4.5,60.5 3.5,67C10,66 15.3,63.5 19,61C25.5,56.5 29,49 28,43.5L27,42.5Z" />
        <!-- Mid amber flame -->
        <path
            android:fillColor="#FB923C"
            android:pathData="M26.5,43.5C21.8,44 15.5,48.5 11.5,59.5C22.5,55.5 27,49.2 27.5,44.5L26.5,43.5Z" />
        <!-- Inner yellow-white core -->
        <path
            android:fillColor="#FEF08A"
            android:pathData="M26.2,44.2C23,45 19,48.6 17.5,53.6C22.5,52.1 26.1,48.1 26.9,44.9L26.2,44.2Z" />
        <!-- Fins -->
        <path android:fillColor="#8B5CF6" android:pathData="M31,27L16.5,31.5L26,40.5L31,27Z" />
        <path android:fillColor="#EC4899" android:pathData="M44,40L39.5,54.5L30.5,45L44,40Z" />
        <!-- Fuselage -->
        <path
            android:fillColor="#FFFFFF"
            android:pathData="M57,12.5C46.5,11.2 35.8,16.8 28,26.5L24.5,31.5L39.5,46.5L44.5,43C54.2,35.2 59.8,24.5 58.5,14L57,12.5Z" />
        <!-- Nose cone -->
        <path
            android:fillColor="#EC4899"
            android:pathData="M57,12.5C53.8,12.1 50.6,12.4 47.6,13.4L58.1,23.9C59.1,20.9 59.4,17.7 59,14.5L57,12.5Z" />
        <!-- Porthole -->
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

const MAIN_ACTIVITY_KT = `package com.bikashahammed.directorycollector

import android.annotation.SuppressLint
import android.app.DownloadManager
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.os.Environment
import android.webkit.CookieManager
import android.webkit.DownloadListener
import android.webkit.URLUtil
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import com.bikashahammed.businesslinkhunter.bridge.NativeHunterBridge

/**
 * Directory Collector — Android WebView Wrapper
 * Copyright © 2026 Bikash Ahammed. All Rights Reserved.
 * https://www.linkedin.com/in/bikash-ahammed-b351b7443
 */
class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var hunterBridge: NativeHunterBridge

    companion object {
        // Points directly to the hosted Directory Collector web app.
        const val APP_URL = "${HOSTED_APP_URL}"
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        window.statusBarColor = Color.parseColor("#020518")
        window.navigationBarColor = Color.parseColor("#020518")

        webView = WebView(this)
        webView.setBackgroundColor(Color.parseColor("#020518"))
        setContentView(webView)

        hunterBridge = NativeHunterBridge(this)

        val settings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.allowFileAccess = false
        settings.allowContentAccess = true
        settings.loadWithOverviewMode = true
        settings.useWideViewPort = true
        settings.setSupportMultipleWindows(false)
        settings.cacheMode = WebSettings.LOAD_DEFAULT
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW

        CookieManager.getInstance().setAcceptCookie(true)
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true)

        webView.addJavascriptInterface(hunterBridge, "NativeHunterBridge")
        webView.webChromeClient = WebChromeClient()

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val uri = request?.url ?: return false
                val scheme = uri.scheme?.lowercase() ?: ""
                if (scheme != "http" && scheme != "https") {
                    return true
                }
                val appHost = Uri.parse(APP_URL).host ?: ""
                // Keep app navigation inside WebView; open external links (e.g. LinkedIn, profile URLs) in browser.
                if (uri.host != null && uri.host.equals(appHost, ignoreCase = true)) {
                    return false
                }
                return try {
                    startActivity(Intent(Intent.ACTION_VIEW, uri))
                    true
                } catch (_: Exception) {
                    false
                }
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                if (request?.isForMainFrame == true) {
                    val offlineHtml = """
                        <!doctype html>
                        <html>
                        <head>
                          <meta name="viewport" content="width=device-width,initial-scale=1"/>
                          <style>
                            body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
                            background:linear-gradient(180deg,#050a26,#0d1244,#170e45);color:#f1f5f9;
                            font-family:sans-serif;text-align:center;padding:24px;}
                            .card{max-width:340px;padding:24px;border-radius:18px;border:1px solid #00e5ff66;background:#070e36;}
                            h1{font-size:20px;margin:0 0 8px;color:#00e5ff;}
                            p{font-size:13px;color:#cbd5e1;line-height:1.5;}
                            a{display:inline-block;margin-top:16px;padding:10px 22px;border-radius:999px;
                            background:linear-gradient(90deg,#00d9ff,#a855f7);color:#020518;font-weight:700;text-decoration:none;}
                          </style>
                        </head>
                        <body>
                          <div class="card">
                            <h1>Directory Collector</h1>
                            <p>Internet connection is required to load the app. Please check your connection and retry.</p>
                            <a href="$APP_URL">Retry</a>
                          </div>
                        </body>
                        </html>
                    """.trimIndent()
                    view?.loadDataWithBaseURL(null, offlineHtml, "text/html", "UTF-8", null)
                }
            }
        }

        webView.setDownloadListener(DownloadListener { url, userAgent, contentDisposition, mimeType, _ ->
            if (url.startsWith("blob:") || url.startsWith("data:")) {
                Toast.makeText(
                    this,
                    "Exports work best via Copy / browser download.",
                    Toast.LENGTH_SHORT
                ).show()
                return@DownloadListener
            }
            try {
                val request = DownloadManager.Request(Uri.parse(url))
                request.setMimeType(mimeType)
                val cookies = CookieManager.getInstance().getCookie(url)
                request.addRequestHeader("cookie", cookies)
                request.addRequestHeader("User-Agent", userAgent)
                request.setTitle(URLUtil.guessFileName(url, contentDisposition, mimeType))
                request.setNotificationVisibility(
                    DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED
                )
                request.setDestinationInExternalPublicDir(
                    Environment.DIRECTORY_DOWNLOADS,
                    URLUtil.guessFileName(url, contentDisposition, mimeType)
                )
                val dm = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
                dm.enqueue(request)
                Toast.makeText(this, "Downloading file...", Toast.LENGTH_SHORT).show()
            } catch (_: Exception) {
                Toast.makeText(this, "Unable to start download.", Toast.LENGTH_SHORT).show()
            }
        })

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
            webView.loadUrl(APP_URL)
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

const GITHUB_ACTIONS_YML = `name: Build Directory Collector APK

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
        run: gradle assembleDebug --no-daemon

      - name: Upload APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: DirectoryCollector-APK
          path: app/build/outputs/apk/debug/app-debug.apk
`;

const BUILD_APK_MD = `# Directory Collector — Android APK Build Project

**Copyright © 2026 [Bikash Ahammed](https://www.linkedin.com/in/bikash-ahammed-b351b7443). All Rights Reserved.**

> Note: The web demo build environment does not have Java, Gradle, or the Android SDK installed, so a binary \`.apk\` file cannot be compiled directly in the browser/container.
> This folder contains the complete, ready-to-build Android project so you can generate the real installable **\`DirectoryCollector.apk\`** in ~2 minutes with zero coding.

## Option 1: Build APK Online with GitHub Actions (No Android Studio needed)
1. Upload the contents of this \`android-project/\` folder to a new GitHub repository (including \`.github/workflows/build-apk.yml\`).
2. Open the **Actions** tab on GitHub and click **Build Directory Collector APK → Run workflow**.
3. Wait ~2 minutes, then download **\`DirectoryCollector-APK\`** (contains \`app-debug.apk\`) from the workflow run artifacts.
4. Install \`app-debug.apk\` on your Android phone.

## Option 2: Build APK Locally in Android Studio
1. Open **Android Studio** and select **Open** → pick this \`android-project/\` folder.
2. Wait for Gradle Sync to finish.
3. Click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
4. Your installable APK will be saved at:
   \`app/build/outputs/apk/debug/app-debug.apk\`

## বাংলায় সংক্ষিপ্ত নিয়ম
১. Android Studio না থাকলে এই \`android-project/\` ফোল্ডারের সব ফাইল (\`.github/workflows/build-apk.yml\` সহ) একটি নতুন GitHub repo-তে আপলোড করুন।
২. GitHub-এর **Actions** ট্যাবে গিয়ে **Build Directory Collector APK** চালান।
৩. ২ মিনিট পর **Artifacts** থেকে আসল \`app-debug.apk\` ফাইলটি ডাউনলোড করে আপনার ফোনে ইনস্টল করুন।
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
      path: 'app/src/main/java/com/bikashahammed/businesslinkhunter/bridge/NativeHunterBridge.kt',
      content: ANDROID_NATIVE_BRIDGE_KOTLIN,
    },
    {
      path: 'app/src/main/java/com/bikashahammed/directorycollector/MainActivity.kt',
      content: MAIN_ACTIVITY_KT,
    },
    { path: '.github/workflows/build-apk.yml', content: GITHUB_ACTIONS_YML },
    { path: 'BUILD_APK.md', content: BUILD_APK_MD },
  ];
}
