# Development

Start with the [installation instructions](../README.md#install). There is no Swift package to resolve; `build.sh` compiles `Sources/*.swift` directly. Quit any previous instance via **Keluar** before reopening a rebuilt app.

## Local checks

```sh
plutil -lint Info.plist PlayingNow.entitlements
xcrun swiftc -swift-version 5 -target "$(uname -m)-apple-macosx13.0" -typecheck Sources/*.swift
bash build.sh
codesign --verify --strict --verbose=2 "build/Playing Now.app"
```

The [Checks workflow](../.github/workflows/checks.yml) builds and verifies the app on macOS and type-checks the film separately. No native UI or Spotify integration tests run in CI.

## Manual smoke test

1. With Spotify Desktop running, grant Automation, play a track, and confirm the title and artwork update.
2. Open the popover. Try play/pause, next/previous, and seek. Confirm the seek position after reopening the panel.
3. Play a track with a long title or artist. Check that the marquee holds its width and pauses when the anchored panel opens.
4. Drag the capsule down, move the floating player by its artwork, and dock it at the screen edge. Test the context-menu recovery action.
5. Check **Reduce Motion** and **Reduce Transparency** in macOS accessibility settings. If available, check both light and dark artwork on macOS 26 or later.
6. Check the app when Spotify is closed and when Automation is denied. The panel should explain both states.

## Documentation images

The screenshots in `docs/assets/screenshots/` came from the actual AppKit and SwiftUI views on macOS. A temporary local capture build supplied fictional track metadata and the film’s original album art at the presentation boundary. It did not read a Spotify account, and the fixture is not part of the app. The capsule and popover are native view captures; the floating player is a WindowServer capture cropped to its window. The promotional excerpt is a separate animation rendered from the film project.

## Film project

The film is independent of the app build. See its [README](../product-launch-video/README.md) to regenerate the artwork and score, type-check, and render. Its lockfile includes a scoped `semver` override for [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6). Recheck the dependency tree and run `npm audit` when updating Remotion to see whether the override is still needed.
