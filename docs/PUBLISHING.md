# GitHub publishing

## Repository metadata

| Field | Suggested value |
| --- | --- |
| Name | `playing-now` |
| Description | Native macOS menu bar mini player for Spotify Desktop, with artwork-driven color and a detachable player. |
| Homepage | Leave blank until a project page or published demo exists. |
| Topics | `macos`, `swift`, `appkit`, `swiftui`, `menubar`, `spotify`, `mini-player` |
| Social preview | Upload [`social-preview.png`](assets/branding/social-preview.png) in repository settings (1280 × 640). |
| Initial release title | **Playing Now 1.0** (`v1.0.0` suggested; the app bundle reports `1.0`) |

### Suggested initial release notes

> Playing Now puts your current Spotify track and transport controls in the macOS menu bar. The capsule, popover and floating player share a color sampled from the artwork. Drag the capsule down to detach it, or return it to the menu bar from the top edge. Requires macOS 13 or later, a running Spotify Desktop app, and macOS Automation permission. On macOS 26 or later, dark artwork can use Liquid Glass for the play/pause button.

## App distribution

The verified path today is a local build with `bash build.sh`. The bundle is ad-hoc signed for the build machine’s architecture. There is no installer, notarization pipeline, universal binary, auto-updater, or hosted download. For public binary distribution, arrange Developer ID signing and notarization, verify the build on each advertised architecture and OS version, and test a downloaded artifact on a clean Mac before uploading it.

## Film distribution

The README thumbnail opens the committed animated excerpt. For the full-length film, render from the [film source](../product-launch-video/README.md#build-and-render), verify the export, then upload it to a video host or attach the MP4 to a GitHub Release. Replace the README thumbnail link with the resulting public playback URL if desired. Keep MP4 renders out of Git history; `product-launch-video/out/` is ignored.

## License decision

The project has no `LICENSE`. Confirm ownership and select terms before calling it open source or soliciting public code contributions. Common choices include MIT for short permissive terms, Apache-2.0 for permissive terms with explicit patent provisions, and GPL-3.0 for copyleft. The app, brand, and film assets need not use identical terms. These are options for the owner; no license has been applied. Third-party materials retain their own terms.

## Local repository setup

This directory has no Git history. After reviewing the license decision and selecting the files to publish:

```sh
git init -b main
git status --short --ignored
git add --dry-run -- .
```

Review that list before staging. No remote or release is needed for local preparation.
