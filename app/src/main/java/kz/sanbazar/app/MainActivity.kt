package kz.sanbazar.app

import android.annotation.SuppressLint
import android.content.Context
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.os.PersistableBundle
import android.os.SystemClock
import android.media.AudioAttributes
import android.os.VibrationAttributes
import android.os.VibrationEffect
import android.view.HapticFeedbackConstants
import android.os.Vibrator
import android.os.VibratorManager
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader
import android.speech.tts.Voice
import org.json.JSONArray
import java.util.Locale

class MainActivity : AppCompatActivity(), TextToSpeech.OnInitListener {

    private lateinit var webView: WebView
    private var tts: TextToSpeech? = null
    private var launchAd: LaunchAd? = null
    private var ttsReady = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val insetsController = WindowInsetsControllerCompat(window, window.decorView)
        insetsController.isAppearanceLightStatusBars = true
        insetsController.isAppearanceLightNavigationBars = true

        // Root container applies Android 15 (targetSdk 35) edge-to-edge safe insets
        // so status bar, camera cutout, and 3-button / gesture nav bar NEVER overlap UI.
        val rootLayout = FrameLayout(this).apply {
            setBackgroundColor(ContextCompat.getColor(this@MainActivity, R.color.cream_bg))
        }

        val splashStart = SystemClock.uptimeMillis()
        val splashOverlay = FrameLayout(this).apply {
            setBackgroundColor(0xfffde8bb.toInt())
            isClickable = true
            val logoSize = (340 * resources.displayMetrics.density).toInt()
            addView(ImageView(this@MainActivity).apply {
                setImageResource(R.drawable.splash_logo)
                scaleType = ImageView.ScaleType.FIT_CENTER
                contentDescription = "SanBazar"
            }, FrameLayout.LayoutParams(logoSize, logoSize, android.view.Gravity.CENTER))
        }
        rootLayout.addView(splashOverlay, FrameLayout.LayoutParams(-1, -1))
        setContentView(rootLayout)

        ViewCompat.setOnApplyWindowInsetsListener(rootLayout) { view, windowInsets ->
            val bars = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
            )
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            windowInsets
        }

        // Let the large branded frame render before constructing WebView and TTS.
        rootLayout.postOnAnimation {
            rootLayout.post {
                if (!isFinishing && !isDestroyed) {
                    startContent(rootLayout, splashOverlay, splashStart, savedInstanceState == null)
                }
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun startContent(rootLayout: FrameLayout, splashOverlay: FrameLayout, splashStart: Long, cold: Boolean) {
        // One cover for both the local page and the optional launch ad.
        var pageReady = false
        var adReady = !cold
        fun revealWhenReady() {
            if (!pageReady || !adReady || isDestroyed || splashOverlay.parent == null) return
            val remaining = (650L - (SystemClock.uptimeMillis() - splashStart)).coerceAtLeast(0L)
            splashOverlay.postDelayed({ rootLayout.removeView(splashOverlay) }, remaining)
        }
        val pageTimeout = Runnable { pageReady = true; revealWhenReady() }
        splashOverlay.postDelayed(pageTimeout, 4000)
        tts = TextToSpeech(this, this)
        webView = WebView(this)
        rootLayout.addView(
            webView,
            0,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        )

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            cacheMode = WebSettings.LOAD_DEFAULT
            mediaPlaybackRequiresUserGesture = false
            useWideViewPort = true
            loadWithOverviewMode = true
        }

        webView.addJavascriptInterface(NativeBridge(), "NativeBridge")

        webView.webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView, url: String?) {
                if (url == "https://appassets.androidplatform.net/assets/www/index.html") {
                    splashOverlay.removeCallbacks(pageTimeout)
                    pageReady = true
                    revealWhenReady()
                }
            }

            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse? {
                return assetLoader.shouldInterceptRequest(request.url)
            }

            override fun shouldOverrideUrlLoading(
                view: WebView,
                request: WebResourceRequest
            ): Boolean {
                val uri = request.url
                if (uri.scheme == "mailto" || uri.host == "t.me") {
                    try {
                        startActivity(Intent(Intent.ACTION_VIEW, uri))
                    } catch (_: Exception) {}
                    return true
                }
                return uri.scheme != "https" || uri.host != "appassets.androidplatform.net"
            }
        }

        if (cold) launchAd = LaunchAd(this) {
            adReady = true
            revealWhenReady()
        }.also { it.start() }
        webView.loadUrl("https://appassets.androidplatform.net/assets/www/index.html")

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                webView.evaluateJavascript(
                    "(function(){ if(typeof window.handleNativeBack==='function'){ return window.handleNativeBack(); } return false; })()"
                ) { handled ->
                    if (handled != "true") {
                        isEnabled = false
                        onBackPressedDispatcher.onBackPressed()
                    }
                }
            }
        })
    }

    override fun onInit(status: Int) {
        ttsReady = (status == TextToSpeech.SUCCESS)
        if (ttsReady) {
            tts?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                override fun onStart(utteranceId: String?) {}
                override fun onDone(utteranceId: String?) {
                    if (utteranceId == "sb_last") {
                        runOnUiThread {
                            if (::webView.isInitialized) webView.evaluateJavascript("window.onNativeSpeechDone && window.onNativeSpeechDone();", null)
                        }
                    }
                }
                @Deprecated("Deprecated in Java")
                override fun onError(utteranceId: String?) {
                    runOnUiThread {
                        webView.evaluateJavascript("window.onNativeSpeechDone && window.onNativeSpeechDone();", null)
                    }
                }
            })
        }
    }

    override fun onPause() {
        tts?.stop()
        launchAd?.pause()
        if (::webView.isInitialized) {
            webView.onPause()
            webView.pauseTimers()
        }
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        if (::webView.isInitialized) {
            webView.onResume()
            webView.resumeTimers()
        }
    }

    override fun onDestroy() {
        tts?.stop()
        launchAd?.finish()
        tts?.shutdown()
        if (::webView.isInitialized) {
            webView.stopLoading()
            webView.destroy()
        }
        super.onDestroy()
    }

    @Suppress("DEPRECATION")
    private fun deviceVibrator(): Vibrator? =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            getSystemService(VibratorManager::class.java)?.defaultVibrator
        } else {
            getSystemService(Vibrator::class.java)
        }

    // Only request View feedback if the direct call failed.
    @Suppress("DEPRECATION")
    private fun triggerNativeHaptic(type: String) {
        runOnUiThread {
            if (isFinishing || isDestroyed || !webView.isAttachedToWindow) return@runOnUiThread
            try {
                val motor = deviceVibrator() ?: return@runOnUiThread
                if (!motor.hasVibrator()) return@runOnUiThread
                val duration = when (type) {
                    "ok" -> 55L
                    "coin" -> 42L
                    else -> 32L
                }
                val pattern = when (type) {
                    "test" -> longArrayOf(0, 90, 95, 90)
                    "err" -> longArrayOf(0, 40, 55, 55)
                    else -> null
                }
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    val effect = if (pattern != null) VibrationEffect.createWaveform(pattern, -1)
                        else VibrationEffect.createOneShot(duration, VibrationEffect.DEFAULT_AMPLITUDE)
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                        motor.vibrate(effect, VibrationAttributes.Builder()
                            .setUsage(VibrationAttributes.USAGE_TOUCH).build())
                    } else {
                        motor.vibrate(effect, touchAudioAttributes())
                    }
                } else if (pattern != null) {
                    motor.vibrate(pattern, -1, touchAudioAttributes())
                } else {
                    motor.vibrate(duration, touchAudioAttributes())
                }
            } catch (failure: RuntimeException) {
                android.util.Log.w("SanBazar", "Touch vibration unavailable", failure)
                val fallback = when (type) {
                    "test", "err" -> HapticFeedbackConstants.LONG_PRESS
                    else -> HapticFeedbackConstants.VIRTUAL_KEY
                }
                runCatching { webView.performHapticFeedback(fallback) }
                    .onFailure { android.util.Log.w("SanBazar", "View feedback unavailable", it) }
            }
        }
    }

    private fun touchAudioAttributes() = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        .build()

    inner class NativeBridge {
        @JavascriptInterface
        fun hasVibrator(): Boolean = deviceVibrator()?.hasVibrator() == true

        @JavascriptInterface
        fun copySupportCard() {
            runOnUiThread {
                val clip = ClipData.newPlainText("Freedom Bank", "4002890056685054")
                clip.description.extras = PersistableBundle().apply {
                    putBoolean("android.content.extra.IS_SENSITIVE", true)
                }
                (getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager).setPrimaryClip(clip)
                if (Build.VERSION.SDK_INT < 33) {
                    Toast.makeText(this@MainActivity, "Номер карты скопирован", Toast.LENGTH_SHORT).show()
                }
            }
        }

        private fun offlineKazakh(engine: TextToSpeech): Voice? =
            engine.voices?.filter {
                it.locale.language == "kk" && !it.isNetworkConnectionRequired &&
                    !it.features.orEmpty().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)
            }?.maxWithOrNull(compareBy<Voice> { it.quality }.thenBy { it.name })

        @JavascriptInterface
        fun hasOfflineKazakh(): Boolean =
            ttsReady && runCatching { tts?.let { offlineKazakh(it) } != null }.getOrDefault(false)

        // Called on the WebView bridge thread. Never send a practice phrase to a network voice.
        @JavascriptInterface
        fun speakOfflineKazakh(text: String): Boolean {
            if (!ttsReady || text.isBlank() || text.length > 240) return false
            val engine = tts ?: return false
            return runCatching {
                val voice = offlineKazakh(engine) ?: return false
                if (engine.setVoice(voice) != TextToSpeech.SUCCESS) return false
                engine.setSpeechRate(0.96f)
                engine.speak(text, TextToSpeech.QUEUE_FLUSH, null, "sb_last") == TextToSpeech.SUCCESS
            }.getOrDefault(false)
        }

        private fun selectNaturalFemaleVoice(locale: Locale) {
            val engine = tts ?: return
            engine.language = locale
            val voices = try { engine.voices } catch (_: Exception) { null } ?: return
            val candidates = voices.filter { it.locale.language.equals(locale.language, ignoreCase = true) }
            if (candidates.isEmpty()) return

            // Prefer installed voices even when the device is online.
            val femaleHints = listOf("female", "kza", "kzc", "aigul", "aru", "ruf", "rud", "sfg", "tpf", "network", "neural")
            val maleHints = listOf("male", "kzb", "kzd", "daulet", "rum", "iom")

            val best = candidates.maxByOrNull { v ->
                val name = v.name.lowercase(Locale.ROOT)
                var score = v.quality // QUALITY_VERY_HIGH (500) > QUALITY_HIGH (400) > QUALITY_NORMAL (300)
                if (femaleHints.any { name.contains(it) }) score += 180
                if (!v.isNetworkConnectionRequired) score += 1500
                if (maleHints.any { name.contains(it) }) score -= 220
                score
            }
            if (best != null) {
                engine.voice = best
            }
        }

        @JavascriptInterface
        fun privacyChoices() {
            runOnUiThread {
                com.google.android.ump.UserMessagingPlatform.showPrivacyOptionsForm(this@MainActivity) {}
            }
        }

        @JavascriptInterface
        fun needsChoices(): Boolean {
            return com.google.android.ump.UserMessagingPlatform.getConsentInformation(this@MainActivity)
                .privacyOptionsRequirementStatus == com.google.android.ump.ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED
        }

        @JavascriptInterface
        fun stopSpeech() {
            runOnUiThread { tts?.stop() }
        }

        @JavascriptInterface
        fun speak(text: String, langCode: String) {
            speakWithMode(text, langCode, "slow", "[]")
        }

        @JavascriptInterface
        fun speakWithMode(text: String, langCode: String, mode: String, chunksJson: String) {
            if (!ttsReady) return
            runOnUiThread {
                val engine = tts ?: return@runOnUiThread
                val locale = when (langCode) {
                    "kk" -> Locale("kk", "KZ")
                    "en" -> Locale.US
                    else -> Locale("ru", "RU")
                }
                val local = if (langCode == "kk") runCatching { offlineKazakh(engine) }.getOrNull() else null
                if (local == null || engine.setVoice(local) != TextToSpeech.SUCCESS) {
                    selectNaturalFemaleVoice(locale)
                }
                engine.setPitch(1.06f)
                engine.stop()

                if (mode == "slow") {
                    engine.setSpeechRate(0.80f)
                    val arr = try { JSONArray(chunksJson) } catch (_: Exception) { null }
                    if (arr != null && arr.length() > 1) {
                        for (i in 0 until arr.length()) {
                            val chunk = arr.optString(i).trim()
                            if (chunk.isNotEmpty()) {
                                val qMode = if (i == 0) TextToSpeech.QUEUE_FLUSH else TextToSpeech.QUEUE_ADD
                                val uid = if (i == arr.length() - 1) "sb_last" else "sb_chunk_$i"
                                engine.speak(chunk, qMode, null, uid)
                                if (i < arr.length() - 1) {
                                    engine.playSilentUtterance(220L, TextToSpeech.QUEUE_ADD, "sb_pause_$i")
                                }
                            }
                        }
                    } else {
                        engine.speak(text, TextToSpeech.QUEUE_FLUSH, null, "sb_last")
                    }
                } else {
                    // Fluent natural conversational speed ("Как в жизни")
                    engine.setSpeechRate(1.12f)
                    engine.speak(text, TextToSpeech.QUEUE_FLUSH, null, "sb_last")
                }
            }
        }

        @JavascriptInterface
        fun haptic(type: String) {
            triggerNativeHaptic(type)
        }

    
    }
}
