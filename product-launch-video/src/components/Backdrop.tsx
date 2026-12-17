import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { rgb, WALLPAPER, type RGB } from '../data';
import { breathe } from '../theme';
import { Grain, Vignette } from './Grain';

type Props = {
  accent: RGB;
  tone?: 'desktop' | 'studio' | 'black';
  glow?: number;
  dim?: number;
  vignette?: number;
  children?: React.ReactNode;
};

/**
 * The stage. Desktop scenes sit on an original abstract wallpaper; product
 * scenes float in a studio grade built from the current album colour.
 */
export const Backdrop: React.FC<Props> = ({
  accent,
  tone = 'studio',
  glow = 0.3,
  dim = 0.42,
  vignette = 0.58,
  children,
}) => {
  const frame = useCurrentFrame();
  const drift = breathe(frame, 0.012, 520);
  return (
    <AbsoluteFill style={{ background: '#07080B', overflow: 'hidden' }}>
      {tone === 'desktop' ? (
        <AbsoluteFill>
          <Img
            src={staticFile(WALLPAPER)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${1.06 * drift})`,
              filter: 'saturate(1.05) contrast(1.02)',
            }}
          />
          <AbsoluteFill style={{ background: `rgba(6, 7, 10, ${dim})` }} />
          <AbsoluteFill
            style={{
              background: `radial-gradient(55% 60% at 76% 34%, ${rgb(accent, glow * 0.5)}, transparent 70%)`,
              mixBlendMode: 'screen',
            }}
          />
        </AbsoluteFill>
      ) : tone === 'studio' ? (
        <AbsoluteFill
          style={{
            background: `
              radial-gradient(70% 90% at 74% 8%, ${rgb(accent, glow * 0.42)} 0%, transparent 62%),
              radial-gradient(60% 80% at 18% 92%, rgba(30, 40, 64, 0.55) 0%, transparent 68%),
              radial-gradient(90% 90% at 50% 45%, #121521 0%, #090A10 58%, #050609 100%)`,
          }}
        >
          <AbsoluteFill
            style={{
              background: `radial-gradient(38% 42% at 50% 48%, ${rgb(accent, glow * 0.15)}, transparent 72%)`,
              filter: 'blur(10px)',
              transform: `scale(${drift})`,
            }}
          />
          <AbsoluteFill
            style={{
              opacity: 0.35,
              background: `conic-gradient(from 210deg at 72% 30%, transparent 0deg, ${rgb(accent, 0.12)} 44deg, transparent 96deg)`,
              filter: 'blur(50px)',
            }}
          />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ background: '#050609' }} />
      )}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.035) 0%, transparent 16%, transparent 84%, rgba(0,0,0,0.35) 100%)',
        }}
      />
      <Vignette strength={vignette} />
      <Grain opacity={tone === 'desktop' ? 0.045 : 0.055} />
      {children}
    </AbsoluteFill>
  );
};
