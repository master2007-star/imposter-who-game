import SwiftUI

/// Imposter Who? — party word game.
/// Native SwiftUI shell hosting the bundled web game (Resources/WebGame),
/// the exact same code as the Android version, so design, card-flip
/// animation and word lists stay identical across platforms.
@main
struct ImposterWhoApp: App {
  var body: some Scene {
    WindowGroup {
      ContentView()
    }
  }
}
