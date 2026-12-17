import React from 'react';
import { AbsoluteFill, Composition, Img, staticFile } from 'remotion';
import { LaunchFilm } from './Film';
import { BrandMark, Wordmark } from './components/Logo';
import { COVERS } from './data';
import timeline from './timeline.json';
import { FONT } from './theme';

const Film4K: React.FC = () => (
  <AbsoluteFill style={{ background: '#05060A' }}>
    <div style={{ width: 1920, height: 1080, transform: 'scale(2)', transformOrigin: '0 0' }}>
      <LaunchFilm />
    </div>
  </AbsoluteFill>
);

/**
 * A social-ready 9:16 presentation of the same master timeline. The film is
 * framed as a floating screen over a blurred still, with brand type above and
 * below — useful today, and a starting point for a future per-scene reframe.
 */
const FilmVertical: React.FC = () => (
  <AbsoluteFill style={{ background: '#07080B', fontFamily: FONT }}>
    <AbsoluteFill>
      <Img
        src={staticFile('wallpaper.png')}
        style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(38px) saturate(1.1) brightness(0.6)' }}
      />
      <AbsoluteFill style={{ background: 'rgba(5,6,10,0.5)' }} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 40% at 50% 45%, rgba(224,125,68,0.18), transparent 70%)`,
        }}
      />
    </AbsoluteFill>

    <div style={{ position: 'absolute', top: 96, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14 }}>
      <BrandMark progress={1} width={92} glow={false} />
      <Wordmark size={38}>Playing Now</Wordmark>
    </div>

    <div
      style={{
        position: 'absolute',
        left: 36,
        top: 300,
        width: 1008,
        height: 567,
        borderRadius: 22,
        overflow: 'hidden',
        boxShadow: '0 40px 120px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.12)',
      }}
    >
      <div style={{ width: 1920, height: 1080, transform: 'scale(0.525)', transformOrigin: '0 0' }}>
        <LaunchFilm />
      </div>
    </div>

    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        bottom: 250,
        textAlign: 'center',
        color: '#F7F4EE',
      }}
    >
      <div style={{ fontSize: 44, fontWeight: 600, letterSpacing: '-0.045em' }}>Musik, tanpa berpindah.</div>
      <div style={{ marginTop: 18, fontSize: 17, color: 'rgba(247,244,238,0.5)', letterSpacing: '0.01em' }}>
        Launch film · 57 detik · Playing Now untuk macOS
      </div>
      <div style={{ marginTop: 30, display: 'flex', justifyContent: 'center', gap: 8 }}>
        {COVERS.map((cover) => (
          <div
            key={cover.id}
            style={{
              width: 7,
              height: 7,
              borderRadius: 4,
              background: `rgb(${Math.round(cover.color.r * 255)},${Math.round(cover.color.g * 255)},${Math.round(cover.color.b * 255)})`,
              opacity: 0.7,
            }}
          />
        ))}
      </div>
    </div>
  </AbsoluteFill>
);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="LaunchFilm"
      component={LaunchFilm}
      durationInFrames={timeline.durationInFrames}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
    <Composition
      id="LaunchFilm4K"
      component={Film4K}
      durationInFrames={timeline.durationInFrames}
      fps={timeline.fps}
      width={3840}
      height={2160}
    />
    <Composition
      id="LaunchFilmVertical"
      component={FilmVertical}
      durationInFrames={timeline.durationInFrames}
      fps={timeline.fps}
      width={1080}
      height={1920}
    />
  </>
);
