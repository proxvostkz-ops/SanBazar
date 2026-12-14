import SwiftUI
import WebKit
import AVFoundation

/// Готовый каркас для сборки SanBazar под Apple iOS (Xcode / SwiftUI).
/// Использует тот же assets/www/index.html и тот же контракт NativeBridge (TTS + Haptics).
@main
struct SanBazarApp: App {
    var body: some Scene {
        WindowGroup {
            SanBazarWebView()
                .ignoresSafeArea(.container, edges: .bottom)
                .background(Color(red: 1.0, green: 0.969, blue: 0.91))
        }
    }
}

struct SanBazarWebView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.userContentController.add(context.coordinator, name: "iosSpeak")
        config.userContentController.add(context.coordinator, name: "iosHaptic")

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.isOpaque = false
        webView.backgroundColor = .clear
        if let url = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "www") {
            webView.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        }
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKScriptMessageHandler {
        private let synthesizer = AVSpeechSynthesizer()

        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            if message.name == "iosSpeak", let body = message.body as? [String: Any],
               let text = body["text"] as? String, let lang = body["lang"] as? String {
                let mode = (body["mode"] as? String) ?? "slow"
                let locale = lang == "kk" ? "kk-KZ" : (lang == "en" ? "en-US" : "ru-RU")
                let voice = AVSpeechSynthesisVoice.speechVoices()
                    .filter { $0.language.hasPrefix(String(locale.prefix(2))) }
                    .sorted { $0.quality.rawValue > $1.quality.rawValue }
                    .first ?? AVSpeechSynthesisVoice(language: locale)
                synthesizer.stopSpeaking(at: .immediate)
                if mode == "slow", let chunks = body["chunks"] as? [String], chunks.count > 1 {
                    for chunk in chunks {
                        let utt = AVSpeechUtterance(string: chunk)
                        utt.voice = voice
                        utt.rate = 0.42
                        utt.pitchMultiplier = 1.06
                        utt.postUtteranceDelay = 0.20
                        synthesizer.speak(utt)
                    }
                } else {
                    let utt = AVSpeechUtterance(string: text)
                    utt.voice = voice
                    utt.rate = mode == "fast" ? 0.54 : 0.44
                    utt.pitchMultiplier = 1.06
                    synthesizer.speak(utt)
                }
            } else if message.name == "iosHaptic" {
                let gen = UIImpactFeedbackGenerator(style: .light)
                gen.impactOccurred()
            }
        }
    }
}
