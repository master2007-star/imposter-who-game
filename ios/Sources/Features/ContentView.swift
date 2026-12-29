import SwiftUI
import WebKit
import UIKit

/// Full-screen game view. The web game draws its own olive splash, setup
/// cards and reveal cards; this shell only provides the web view, matching
/// background colour, status-bar handling and haptics.
struct ContentView: View {
  var body: some View {
    GameWebView()
      .ignoresSafeArea()
      .background(Color(red: 0.929, green: 0.929, blue: 0.929)) // #EDEDED
      .statusBarHidden(false)
  }
}

struct GameWebView: UIViewRepresentable {
  func makeCoordinator() -> Coordinator { Coordinator() }

  func makeUIView(context: Context) -> WKWebView {
    let config = WKWebViewConfiguration()
    config.allowsInlineMediaPlayback = true
    // navigator.vibrate does not exist on iOS; shim it to native haptics.
    let shim = """
      if (!navigator.vibrate) {
        navigator.vibrate = function(pattern) {
          try { window.webkit.messageHandlers.haptics.postMessage('buzz'); } catch(e) {}
          return true;
        };
      }
      """
    let script = WKUserScript(source: shim, injectionTime: .atDocumentStart, forMainFrameOnly: true)
    config.userContentController.addUserScript(script)
    config.userContentController.add(context.coordinator, name: "haptics")

    let webView = WKWebView(frame: .zero, configuration: config)
    webView.isOpaque = false
    webView.backgroundColor = UIColor(red: 0.929, green: 0.929, blue: 0.929, alpha: 1)
    webView.scrollView.backgroundColor = webView.backgroundColor
    webView.scrollView.bounces = false
    webView.scrollView.showsVerticalScrollIndicator = false
    webView.scrollView.showsHorizontalScrollIndicator = false
    webView.allowsBackForwardNavigationGestures = false
    // Keep text size exact on every device (no iOS auto text inflation).
    webView.configuration.preferences.minimumFontSize = 0

    if let url = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "WebGame") {
      webView.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
    }
    return webView
  }

  func updateUIView(_ uiView: WKWebView, context: Context) {}

  final class Coordinator: NSObject, WKScriptMessageHandler {
    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage) {
      guard message.name == "haptics" else { return }
      let generator = UINotificationFeedbackGenerator()
      generator.prepare()
      generator.notificationOccurred(.warning)
    }
  }
}

#Preview {
  ContentView()
}
