# Launch film QA

| Local export | Video | Audio | File size |
| --- | --- | --- | --- |
| `out/playing-now-preview.mp4` | H.264, 960 × 540, 60 fps | AAC, 48 kHz stereo | 4.65 MB |
| `out/playing-now-launch.mp4` | H.264, 1920 × 1080, 60 fps | AAC, 48 kHz stereo | 16.56 MB |

Both video streams have 3,420 frames and run exactly 57 seconds. The container duration includes about 3 ms of audio padding. The master decoded without an error, and source PCM and decoded AAC matched with zero sample offset around the impacts at 10, 34 and 48 seconds. The master’s decoded audio is below full scale (sample peak around −1.18 dBFS).

Transition frames were inspected from the draft encode. The master has representative stills from every scene, plus the docking sequence, in `out/review-stills/`. The film review covered title contrast, decluttering the Problem shot, the track title fade, and the floating-to-docked handoff.

The beat-grid impacts coincide with their scene boundaries. Some gesture cues are arrangement accents rather than frame-locked foley, including the Adaptive color cues. No listening pass or full-motion viewer review was performed here. The 4K and vertical compositions are available in source and were not rendered for this delivery.
