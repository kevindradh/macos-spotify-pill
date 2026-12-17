# Architecture

Playing Now is a single menu bar process. `Main` starts AppKit; `PlayingNowApp` owns the track snapshot, progress, artwork, status item, and panel state on the main actor. There is no server or persistent app database.

| Source | Responsibility |
| --- | --- |
| [`PlayingNowApp.swift`](../Sources/PlayingNowApp.swift) | Status-item lifecycle, polling, playback reconciliation, popover dismissal, and detach/dock state |
| [`Spotify.swift`](../Sources/Spotify.swift) | Reads and commands sent to the running Spotify Desktop process using Apple Events, serialized on a background queue |
| [`Artwork.swift`](../Sources/Artwork.swift) | HTTPS artwork loading, ImageIO decoding/downsampling, contrast and dominant swatch |
| [`Presentation.swift`](../Sources/Presentation.swift) | Status drawing and track layout with Core Text; SwiftUI playback panel |
| [`AlbumSurface.swift`](../Sources/AlbumSurface.swift) | Artwork-colored surface and play/pause material |
| [`FloatingPanel.swift`](../Sources/FloatingPanel.swift) | Floating host, window sizing, screen placement and docking geometry |
| [`CapsuleCycle.swift`](../Sources/CapsuleCycle.swift) | Title-first marquee timing and overflow behavior |

Spotify metadata and playback state are read from the application process, with a track/state check after multi-field reads to discard stale snapshots. When the panel is visible, position samples carry monotonic uptime so the UI can advance the seek display between reads. A seek command checks the current Spotify track ID before writing a position.

The app fetches artwork separately using an ephemeral URL session. It accepts HTTPS artwork addresses reported by Spotify, checks the final response, bounds accepted image bytes, downsamples through ImageIO, and caches decoded covers in memory. Neither playback commands nor track reads use Spotify’s Web API.

The window path is **docked → floating → returning → docked**. Floating mode hides the status item; returning places it back on the menu bar. The app observes display, app and accessibility changes so window geometry and rendering stay current. The status item is restored on launch.
