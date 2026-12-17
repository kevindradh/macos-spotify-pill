# Creative direction

## The idea

The product is a 24-point capsule in the menu bar. The film starts with a full-screen question and uses a much smaller interface as its answer. The closing brand mark borrows its shape from the capsule.

The line that governs the whole edit:

> **Musik, tanpa berpindah.** — Music, without moving.

Every shot either shows a context switch (the problem) or removes one (the product). No shot exists for decoration.

---

## Visual language

**Restraint over spectacle.** Deep near-black fields, one coloured light source, and type that does the emotional work. The desktop is reconstructed in code, with a dim wallpaper and only the windows the story needs.

**One colour per scene.** Each scene inherits the dominant colour of the album in shot — warm sand, rose, graphite, deep navy, terracotta, oat. The colour is measured from the artwork, not chosen by hand, so the film's palette is literally the product's behaviour.

**Macro framing.** The camera moves close enough to read the progress track, mono timestamps, transport controls, and the arrow that shares the panel's outline.

**Type.** Inter variable carries the interface and most of each headline. Instrument Serif italic appears on emphasized words, adding an editorial voice against the system typography.

**Motion.** Springs for entrances (damping 18, stiffness 120), bezier `easeInOut` for camera and state changes. Nothing bounces twice. Nothing rotates for its own sake. The floating player's tilt is under 1.5° and resolves to zero as it docks.

**Finish.** 35 mm-style grain at 3–5 % opacity, a vignette that follows the light source, and a very slight bloom around the accent colour. No lens flares, no chromatic aberration, no fake anamorphic streaks.

---

## Composition

- 1920×1080 world, camera in screen space (`Camera`), so every move is `scale + focus point`. That keeps the macro shots and the pull-backs physically consistent.
- Left-weighted text column (x ≈ 116–124) with the product living right-of-centre, except the Marquee scene where the pill is centred and the copy sits below-left to give the bracket room.
- Safe margins: 96 px. Nothing critical within 120 px of any edge except the intentional menu-bar bleed at the right.
- Text is never placed over a busy area without a directional scrim (Floating uses a left-to-right gradient at 86 % → transparent).

---

## Sound

120 BPM, A minor with a lift to C major in the reveal. Felt piano carries the melody; pads carry the space; sub and soft drums carry momentum. Section loudness deliberately rises from −25.6 dBFS RMS in the hook to −16.4 dBFS in the marquee, then falls back to −20.5 for craft and −19.5 for the close — the film breathes rather than ramps.

Impacts only on 10, 34, and 48 seconds. UI sounds are pitched to the key so clicks feel like part of the arrangement, not foley.

See `docs/audio.md` for the synthesis and measurement detail.

---

## What we deliberately avoided

- **A Spotify clone.** The film never shows Spotify's UI, logo, or brand green. The product is the interface.
- **Feature lists as motion graphics.** No icon grids counting up, no bullet lists flying in. Proof is shown as behaviour, then summarised in three chips at the end.
- **Fake OS chrome.** The menu bar is rendered, not screenshotted, and carries only generic system items — no user name, no avatars, no notifications with real content.
- **AI tells.** No gradient-mesh blobs, no purple/blue neon, no `glassmorphism` panels, no slow-motion smoke, no "unlock the power of" copy.
- **Music that fights the picture.** No drops, no risers that resolve into silence, no drum fills under dialogue — there is no dialogue, so the score has to leave room for reading.

---

## Palette

| Token | Value | Use |
| --- | --- | --- |
| Ink | `#06070A` | Base black, vignette |
| Paper | `#F7F5F1` | Primary type |
| Warm light | `#F0C69E` | Hook accent, reveal accent |
| Problem amber | `#EDB183` | Problem accent |
| Oat | `#CFBEA6` | Marquee accent |
| Deep water | `#8FC4E8` → `#7FB6DC` | Floating / craft accent (normalised from the navy cover) |
| Cover colours | `src/generated/covers.json` | Every scene's accent, measured |

The six demo covers were chosen to cover the range the product actually has to handle: four light covers (black pill text) and two dark covers (white pill text), with one near-black cover to prove Liquid Glass.

---

## Format strategy

- **16:9 master** is the reference cut.
- **4K** is the same composition rendered at 2×. Type and drawn elements scale with the composition; the cover art and wallpaper retain their source resolution.
- **9:16** is a share template: the master framed as a floating screen on a blurred backdrop, with brand type above and below. It is honest about being a template rather than pretending to be a bespoke vertical edit.
