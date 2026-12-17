import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { Camera } from '../components/Camera';
import { Headline, Accent, Sub, Label } from '../components/Type';
import { coverFile, TRACKS } from '../data';
import { clamp, enter, breathe, easeIn, easeOut, lerp, segment } from '../theme';

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const push = 1.03 + frame * 0.00018;
  const exit = easeIn(segment(frame, 198, 238));

  return (
    <Backdrop accent={TRACKS.pagi.cover.color} tone="studio" glow={0.22} vignette={0.66}>
      <Camera scale={push * (1 + exit * 0.03)} x={960} y={540} offsetY={exit * -24}>
        <AbsoluteFill>
          {[
            { track: TRACKS.bunga, left: 1190, top: -150, size: 470, rotate: 13, depth: 1.2 },
            { track: TRACKS.laut, left: 1470, top: 250, size: 430, rotate: -7, depth: 0.7 },
            { track: TRACKS.pagi, left: 1010, top: 520, size: 380, rotate: 6, depth: 1.6 },
          ].map(({ track, left, top, size, rotate, depth }, index) => {
            const drift = breathe(frame + index * 60, 0.02, 380, index);
            return (
              <div
                key={track.id}
                style={{
                  position: 'absolute',
                  left,
                  top,
                  width: size,
                  height: size,
                  transform: `rotate(${rotate + Math.sin((frame + index * 40) / 210) * 1.1}deg) scale(${drift})`,
                  opacity: 0.42 - index * 0.06,
                  filter: `blur(${1.4 + index * 0.5}px) saturate(0.95) brightness(0.85)`,
                  boxShadow: '0 50px 120px rgba(0,0,0,0.55)',
                  borderRadius: 4,
                }}
              >
                <Img
                  src={staticFile(coverFile(track.cover))}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            );
          })}
          <AbsoluteFill
            style={{
              background:
                'radial-gradient(52% 60% at 18% 44%, rgba(7,8,11,0.92) 0%, rgba(7,8,11,0.72) 46%, transparent 74%)',
            }}
          />
          <AbsoluteFill
            style={{
              background: 'linear-gradient(90deg, rgba(5,6,9,0.92) 0%, rgba(5,6,9,0.62) 38%, transparent 68%)',
            }}
          />
        </AbsoluteFill>
      </Camera>

      <AbsoluteFill style={{ opacity: 1 - exit * 0.9 }}>
        <div style={{ position: 'absolute', left: 150, top: 148 }}>
          <Label color="rgba(240, 198, 158, 0.8)">Playing Now · 01</Label>
        </div>
        <div style={{ position: 'absolute', left: 144, top: 322 }}>
          <Headline
            lines={['Sedang memutar', <Accent key="a" color="#F0BE8C">apa?</Accent>]}
            size={142}
            delay={10}
            letterSpacing={-0.052}
            style={{ lineHeight: 0.98 }}
          />
        </div>
        <div style={{ position: 'absolute', left: 154, top: 640 }}>
          <Sub delay={46} maxWidth={520} size={22}>
            Pertanyaan kecil yang terlalu sering memutus fokus.
          </Sub>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 154,
            bottom: 118,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            opacity: enter(frame, fps, 110, { damping: 24 }, 40) * 0.6,
            fontFamily: "'InterFilm'",
            fontSize: 11,
            letterSpacing: '0.24em',
            color: 'rgba(247,245,241,0.5)',
          }}
        >
          <div style={{ width: 42, height: 1, background: 'rgba(247,245,241,0.28)' }} />
          MUSIK TANPA BERPINDAH
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};
