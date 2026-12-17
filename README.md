![Playing Now — Music without switching apps. Menu bar and floating player screenshots.](docs/assets/branding/banner.png)

# Playing Now

**See what’s playing. Stay in the app you’re using.**

![macOS 13 or later](https://img.shields.io/badge/macOS-13%2B-24262b)
![Built with Swift](https://img.shields.io/badge/Swift-AppKit%20%2B%20SwiftUI-e56b43)
![Requires Spotify Desktop](https://img.shields.io/badge/requires-Spotify%20Desktop-414e58)

Playing Now is a native macOS mini player for people who listen to Spotify while they work. The menu bar shows the current track; one click opens the controls. Drag the capsule down when you want the player to stay within reach.

[Screenshots](#screenshots) · [Demo](#demo) · [Install](#install) · [Usage](#usage) · [Architecture](#architecture) · [Development](#development)

## Screenshots

| Menu bar popover | Floating player |
| :---: | :---: |
| <img src="docs/assets/screenshots/menu-bar-popover.png" alt="Warm album artwork, track details, timeline and transport controls in the anchored popover" width="264"> | <img src="docs/assets/screenshots/floating-player.png" alt="Dark blue floating player with album artwork, seek bar and transport controls" width="228"> |
| Open from the menu bar for a quick skip or seek. | Keep the same controls above your work. |

<img src="docs/assets/screenshots/menu-bar-capsule.png" alt="Menu bar capsule with an artwork thumbnail and the title Pagi di Jendela" width="136">

Native app captures on macOS, using fictional tracks and original artwork. The app interface is currently in Indonesian.

## What it does

- **Track at a glance.** The capsule sizes itself to the title. If the full title and artist don’t fit, the text scrolls after a pause, without widening the capsule.
- **Playback within reach.** Play or pause, go to the previous or next track, and seek when Spotify provides a timeline.
- **Artwork-driven color.** One dominant color ties the capsule, popover and floating player together. On macOS 26 and later, the play/pause button uses Liquid Glass on dark album colors when Reduce Transparency is off.
- **Float or dock.** Drag the player out of the menu bar and drop it back at the top of a display. Reduce Motion turns off the marquee and visual transitions.

## Demo

[<img src="docs/assets/demo/launch-film-thumbnail.png" alt="Playing Now launch film title card — open the animated excerpt" width="480">](docs/assets/demo/floating-player-film-excerpt.gif)

[Watch the silent animated excerpt](docs/assets/demo/floating-player-film-excerpt.gif) · [Launch film source and local playback](product-launch-video/README.md)

The excerpt is from the Indonesian launch film. The full 57-second cut has an original score; a hosted video link is pending.

## Install

You’ll need **macOS 13 or later** to run the app and **Xcode 26 or later** (or matching command-line tools with the macOS 26 or newer SDK) to build it. The newer SDK is needed to compile the guarded Liquid Glass path. For playback, start Spotify Desktop and sign in.

From the project root:

```sh
bash build.sh
open "build/Playing Now.app"
```

The script builds for the Mac’s current architecture and ad-hoc signs the local `.app`. Playing Now lives in the menu bar and has no Dock icon.

### Configuration and privacy

Allow **Automation** when macOS asks whether Playing Now can control Spotify. If denied, go to **System Settings → Privacy & Security → Automation** and enable Spotify under Playing Now. There is no `.env` file, API key, database, or additional setup.

Playing Now communicates with the running Spotify Desktop process using Apple Events. Its network requests fetch the HTTPS artwork URLs supplied by Spotify. Artwork is cached in memory; the app does not launch Spotify automatically.

## Usage

| To | Do this |
| --- | --- |
| Open or close the popover | Click the menu bar item. Click outside or press `Esc` to dismiss it. |
| Change playback | Use the transport buttons or drag along the progress track. |
| Detach and move | Drag the capsule downward. Once floating, drag the artwork or title to move it. |
| Dock again | Drop the player at the top edge or right-click it and choose **Kembali ke Menu Bar**. Reopening the app also restores the item if the floating window is out of reach. |
| Quit | Right-click the menu bar item and choose **Keluar**. |

## Architecture

The app uses **Swift**, **AppKit** for the status item, windows and pointer handling, **SwiftUI** for the player, **Core Text** for menu bar layout, and **ImageIO** for artwork decoding. It has no third-party app dependencies.

```mermaid
flowchart LR
    UI["Menu bar and player"] <-->|"State and user actions"| App["PlayingNowApp"]
    App <-->|"Reads and playback commands"| Reader["SpotifyReader"]
    Reader <-->|"Local Apple Events"| Spotify["Spotify Desktop"]
    App -->|"Artwork URL"| Artwork["ArtworkLoader"]
    Artwork -->|"HTTPS"| Host["Artwork host"]
    Artwork -->|"Decoded cover and swatch"| App
```

See [architecture and data flow](docs/ARCHITECTURE.md) for state, polling, and artwork behavior.

## Development

| Path | Purpose |
| --- | --- |
| [`Sources/`](Sources/) | App lifecycle, Spotify integration, artwork, and player UI |
| [`build.sh`](build.sh) | Native build, bundle assembly, and ad-hoc signing |
| [`Info.plist`](Info.plist), [`PlayingNow.entitlements`](PlayingNow.entitlements) | Bundle metadata, minimum OS, Automation declaration |
| [`docs/`](docs/) | Technical notes and publication assets |
| [`product-launch-video/`](product-launch-video/) | Separate Remotion, React, and TypeScript film project |

The native checks are a build, plist validation and signature verification. There is no automated Spotify test suite or standalone linter. Use the [developer smoke-test checklist](docs/DEVELOPMENT.md) for desktop behavior and the [publishing notes](docs/PUBLISHING.md) for distributing the app or film.

## License and credits

No project license has been selected. Public visibility alone does not grant permission to reuse or redistribute the project. [Third-party notices](docs/THIRD_PARTY_NOTICES.md) cover the film tooling and bundled fonts.

Playing Now is an independent utility for Spotify Desktop and is not affiliated with Spotify or Apple. The screenshots use original artwork; the promotional score and effects were synthesized for the film.
