# Playing Now launch film

A 57-second Indonesian launch film for [Playing Now](../README.md). Nine scenes take the viewer from a crowded desktop to a Spotify mini player that can live in the menu bar or float above other windows.

[![Playing Now film title card](../docs/assets/demo/launch-film-thumbnail.png)](../docs/assets/demo/floating-player-film-excerpt.gif)

[Animated excerpt](../docs/assets/demo/floating-player-film-excerpt.gif) · [Storyboard](docs/storyboard.md) · [Creative direction](docs/creative-direction.md) · [Script](docs/script.md) · [Audio notes](docs/audio.md) · [QA](docs/qa.md)

## Build and render

Use Node.js 26 (the version used for the project checks) and npm. From this directory:

```sh
npm ci
npx playwright-core install chromium --only-shell
npm run typecheck
npm run assets
npm run audio
npm run studio
```

The asset generator uses the Chromium installed by Playwright. The asset and audio commands generate the fictional album covers, wallpaper, color metadata and original 48 kHz stereo score. Run them before previewing or rendering from a fresh checkout. Fonts are bundled with their licenses in [`public/fonts/`](public/fonts/). The sound generator uses noise, so repeated runs can have slightly different measured levels.

If a compatible Chromium is already installed, set `PLAYING_NOW_CHROMIUM_EXECUTABLE` to its executable path when running `npm run assets`. See [`.env.example`](.env.example) for the optional setting. Export it in your shell; the script does not load dotenv files.

Remotion manages its own renderer browser. To use an existing compatible browser for an export, append `-- --browser-executable /absolute/path/to/chromium` to an `npm run render` command.

| Command | Composition | Local export |
| --- | --- | --- |
| `npm run render:preview` | Draft, 960 × 540 | `out/playing-now-preview.mp4` |
| `npm run render` | Master, 1920 × 1080 | `out/playing-now-launch.mp4` |
| `npm run render:4k` | 2× scale, 3840 × 2160 | `out/playing-now-launch-4k.mp4` |
| `npm run render:vertical` | 9:16 layout, 1080 × 1920 | `out/playing-now-launch-vertical.mp4` |

The exports target H.264 with AAC audio at 60 fps. The vertical composition frames the horizontal film on a branded background. It is a share layout, without per-shot vertical reframing. Renders stay local; see [publishing notes](../docs/PUBLISHING.md#film-distribution) for hosting the full cut.

## Source

- [`src/Root.tsx`](src/Root.tsx) registers the master, 4K and vertical compositions.
- [`src/Film.tsx`](src/Film.tsx) sequences the scenes with six-frame dissolves over the score.
- [`src/timeline.json`](src/timeline.json) records shot timing and audio cue positions. The 120 BPM score places scene boundaries on two-second bars.
- [`src/components/`](src/components/) contains the camera, desktop, capsule, popover, cursor and type components. [`src/scenes/`](src/scenes/) stages each shot.
- [`scripts/build-assets.mjs`](scripts/build-assets.mjs) generates cover art, swatches and wallpaper; [`scripts/build-audio.mjs`](scripts/build-audio.mjs) synthesizes the score and sound effects.

The film’s UI is a reconstruction using fictional tracks. The [app screenshots](../README.md#screenshots) are separate native captures. No narration was recorded: ElevenLabs was unavailable, so Indonesian on-screen copy carries the story over the original score. The source mix was checked by measurement, without a listening pass.
