import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { BrandMark, Wordmark } from '../components/Logo';
import { Chip, Divider } from '../components/Type';
import { CheckIcon } from '../components/Icons';
import { TRACKS } from '../data';
import { clamp, easeInOut, enter, segment } from '../theme';

export const Brand: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const mark = enter(frame, fps, 18, { damping: 16, stiffness: 120 }, 40);
  const word = enter(frame, fps, 34, { damping: 19, stiffness: 100 }, 44);
  const tagline = enter(frame, fps, 74, { damping: 22, stiffness: 95 }, 40);
  const chips = enter(frame, fps, 128, { damping: 22, stiffness: 110 }, 40);
  const footer = enter(frame, fps, 168, { damping: 24, stiffness: 100 }, 40);
  const fadeOut = easeInOut(segment(frame, 498, 536));
  const wash = (Math.sin(frame / 130 - Math.PI / 2) + 1) / 2;

  return (
    <Backdrop accent={TRACKS.pagi.cover.color} tone="black" glow={0.1} vignette={0.7}>
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(52% 46% at ${44 + wash * 14}% ${38 - wash * 6}%, rgba(224, 125, 68, ${0.16 + wash * 0.05}) 0%, transparent 68%),
            radial-gradient(48% 54% at ${64 - wash * 12}% 72%, rgba(46, 113, 118, ${0.15 - wash * 0.04}) 0%, transparent 70%),
            radial-gradient(80% 80% at 50% 48%, rgba(18, 19, 26, 0.4) 0%, rgba(4, 5, 8, 0.96) 78%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: 'radial-gradient(60% 50% at 50% 46%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.55) 100%)',
        }}
      />

      <AbsoluteFill style={{ opacity: 1 - fadeOut }}>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 356,
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
            <BrandMark progress={mark} width={178} />
            <Wordmark progress={word} size={96}>
              Playing Now
            </Wordmark>
          </div>

          <div
            style={{
              marginTop: 38,
              opacity: tagline,
              transform: `translateY(${(1 - tagline) * 14}px)`,
              fontFamily: "'InterFilm'",
              fontSize: 27,
              fontWeight: 430,
              letterSpacing: '-0.02em',
              color: 'rgba(247,245,241,0.66)',
            }}
          >
            Musik, tanpa berpindah.
          </div>

          <div style={{ marginTop: 34, opacity: chips }}>
            <Divider width={72} delay={126} />
          </div>

          <div style={{ marginTop: 26, display: 'flex', gap: 10, opacity: chips }}>
            {[
              { label: 'Menu bar native', icon: <CheckIcon size={13} color="rgba(238,190,148,0.9)" /> },
              { label: 'Warna adaptif', icon: <CheckIcon size={13} color="rgba(238,190,148,0.9)" /> },
              { label: 'Floating player', icon: <CheckIcon size={13} color="rgba(238,190,148,0.9)" /> },
            ].map((item, index) => (
              <Chip key={item.label} delay={132 + index * 4} icon={item.icon}>
                {item.label}
              </Chip>
            ))}
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 250,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
            opacity: footer,
            transform: `translateY(${(1 - footer) * 12}px)`,
          }}
        >
          <div
            style={{
              fontFamily: "'InterFilm'",
              fontSize: 16,
              fontWeight: 530,
              letterSpacing: '-0.01em',
              color: 'rgba(247,245,241,0.82)',
            }}
          >
            Siap di menu bar-mu.
          </div>
          <div
            style={{
              fontFamily: "'InterFilm'",
              fontSize: 12.5,
              fontWeight: 430,
              letterSpacing: '0.02em',
              color: 'rgba(247,245,241,0.38)',
            }}
          >
            macOS 13 atau lebih baru · Spotify Desktop · Penggunaan pribadi
          </div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};
