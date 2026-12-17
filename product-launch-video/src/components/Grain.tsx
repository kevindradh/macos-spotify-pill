import React from 'react';
import { AbsoluteFill } from 'remotion';

/**
 * Fixed film grain. One static plate for the whole film keeps the texture
 * cinematic without shimmering or costing a filter pass per frame.
 */
export const Grain: React.FC<{ opacity?: number; id?: string }> = ({ opacity = 0.055, id = 'film' }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'overlay', opacity }}>
    <svg width="100%" height="100%" viewBox="0 0 1920 1080" preserveAspectRatio="none">
      <filter id={`grain-${id}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" stitchTiles="stitch" seed="7" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="1920" height="1080" filter={`url(#grain-${id})`} />
    </svg>
  </AbsoluteFill>
);

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.55 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(115% 90% at 50% 42%, rgba(0,0,0,0) 40%, rgba(0,0,0,${strength}) 100%)`,
    }}
  />
);
