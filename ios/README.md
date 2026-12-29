# Imposter Who? — iOS

Native SwiftUI shell hosting the bundled web game (`Resources/WebGame/`),
the exact same code as the Android version, so the design, card-flip
animation, 15 categories / 601 words and all features stay identical on
iPhone and iPad. English only, everything free: 3–15 named players,
multiple imposters, imposter hint, custom words, discussion timer,
secret voting, scoreboard, and the room-code online mode.

Built on [hoangnd107/ios-swiftui-app-template](https://github.com/hoangnd107/ios-swiftui-app-template)
(MIT): XcodeGen `project.yml`, no `.xcodeproj` in git, free GitHub Actions
pipeline that builds an **unsigned IPA** on a macOS runner — no Mac and no
paid Apple Developer account needed.

- App name: ImposterWho · Display name: Imposter Who?
- Bundle ID: `com.imposterwho.game` · iOS 17+ · iPhone + iPad
- Version: see `VERSION` (matches Android v1.0.3)

## Get the IPA (one-time setup)

1. Create a GitHub repository (e.g. `imposter-who-game`) and push this
   folder's contents to its `main` branch. If the repo also holds the
   Android code, put this project in an `ios/` subfolder and move
   `.github/workflows/*.yml` to the repo root, adding
   `working-directory: ios` to the build steps.
2. The **iOS Build (Unsigned IPA)** action runs automatically on push.
   Open the repo's **Actions** tab → latest run → download the
   `ImposterWho-<version>-<run>.ipa` artifact.
3. For a permanent download link: push a tag `v1.0.3` and the **Release**
   action publishes a GitHub Release with the IPA attached.

## Install on iPhone (free Apple ID)

The IPA is unsigned on purpose; a sideloading tool signs it with your own
free Apple ID:

- **SideStore** (recommended): one-time computer setup, then refresh on
  the phone itself. Or **Sideloadly / AltStore** with a computer.
- After installing: Settings → General → VPN & Device Management →
  trust your developer profile. Enable Developer Mode if asked
  (Settings → Privacy & Security → Developer Mode).
- Free Apple ID limits (Apple's rules): app expires after **7 days**
  unless refreshed, max 3 sideloaded apps at a time.

## Updates

Edit the game in `Resources/WebGame/` (keep in sync with the Android
`www/` folder), bump `VERSION` + `MARKETING_VERSION`/`CURRENT_PROJECT_VERSION`
in `project.yml`, push to `main`, download the new IPA and sideload over
the old install. Same bundle ID keeps saved names/settings.

## Local development (Mac)

```bash
brew install xcodegen
xcodegen generate
open ImposterWho.xcodeproj
```

## Layout

```
├── .github/workflows/   # ios-build (IPA), release (tag), tests
├── Sources/
│   ├── App/ImposterWhoApp.swift      # @main entry
│   └── Features/ContentView.swift    # WKWebView shell + haptics bridge
├── Resources/
│   ├── Assets.xcassets/              # lime IMPOSTER WHO? icon
│   └── WebGame/                      # the game (index.html, css/, js/)
├── Tests/ImposterWhoTests.swift
├── project.yml          # XcodeGen spec (single source of truth)
└── VERSION
```

Template license: MIT (see `LICENSE`). Game code and word lists are original.
