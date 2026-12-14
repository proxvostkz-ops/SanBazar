package kz.sanbazar.app

import android.app.Activity
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.View
import android.widget.FrameLayout
import android.widget.TextView
import androidx.core.content.ContextCompat
import com.google.android.gms.ads.AdError
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.FullScreenContentCallback
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.appopen.AppOpenAd
import com.google.android.ump.ConsentRequestParameters
import com.google.android.ump.UserMessagingPlatform
import java.util.concurrent.atomic.AtomicBoolean

/** One opportunity per cold process launch. No retry, resume or navigation ads. */
class LaunchAd(private val owner: Activity, private val root: FrameLayout) {
    companion object { private val attempted = AtomicBoolean(false) }
    private val main = Handler(Looper.getMainLooper())
    private var loading = false
    private var showing = false
    private var cover: View? = null
    private val timeout = Runnable { finish() }

    fun start() {
        if (!attempted.compareAndSet(false,true)) return
        val unit = owner.getString(R.string.open_unit)
        if (unit.isBlank()) return
        loading = true
        cover = TextView(owner).apply {
            text = "SanBazar"
            textSize = 26f
            gravity = Gravity.CENTER
            setTextColor(0xff11584f.toInt())
            setBackgroundColor(ContextCompat.getColor(owner,R.color.cream_bg))
            isClickable = true
            setCompoundDrawablesWithIntrinsicBounds(0,R.mipmap.ic_launcher,0,0)
            root.addView(this, FrameLayout.LayoutParams(-1,-1))
        }
        main.postDelayed(timeout, 2500)
        val consent = UserMessagingPlatform.getConsentInformation(owner)
        consent.requestConsentInfoUpdate(owner, ConsentRequestParameters.Builder().build(), {
            if (active()) {
                if (consent.consentStatus == com.google.android.ump.ConsentInformation.ConsentStatus.REQUIRED) {
                    // A consent form takes this launch's slot. Never follow it with another overlay.
                    finish()
                    UserMessagingPlatform.loadAndShowConsentFormIfRequired(owner) {}
                } else if (consent.canRequestAds()) {
                    val context = owner.applicationContext
                    Thread {
                        MobileAds.initialize(context) {
                            main.post { if (active()) request(unit) }
                        }
                    }.start()
                } else finish()
            }
        }, { finish() })
    }

    private fun active() = loading && !owner.isFinishing && !owner.isDestroyed

    private fun request(unit: String) {
        AppOpenAd.load(owner,unit,AdRequest.Builder().build(),object: AppOpenAd.AppOpenAdLoadCallback(){
            override fun onAdFailedToLoad(error: LoadAdError) = finish()
            override fun onAdLoaded(ad: AppOpenAd) {
                if (!active() || !owner.hasWindowFocus()) { finish(); return }
                loading = false
                showing = true
                main.removeCallbacks(timeout)
                ad.fullScreenContentCallback = object: FullScreenContentCallback() {
                    override fun onAdDismissedFullScreenContent() = finish()
                    override fun onAdFailedToShowFullScreenContent(error: AdError) = finish()
                }
                ad.show(owner)
            }
        })
    }
    fun pause() { if (!showing) finish() }
    fun finish() {
        main.removeCallbacks(timeout)
        loading = false
        showing = false
        cover?.let { root.removeView(it) }
        cover = null
    }
}
