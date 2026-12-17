import React from 'react';
import { clamp, FONT } from '../theme';

export const BrandMark: React.FC<{ progress?: number; width?: number; glow?: boolean }> = ({
  progress = 1,
  width = 132,
  glow = true,
}) => {
  const p = clamp(progress);
  const height = width * 0.36;
  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        borderRadius: height / 2,
        background: 'linear-gradient(118deg, #F6D9B7 0%, #E98A4B 42%, #D94E1D 74%, #A82F12 100%)',
        transform: `scaleX(${0.24 + 0.76 * p})`,
        transformOrigin: '0% 50%',
        opacity: clamp(p * 3),
        boxShadow: glow
          ? '0 10px 42px rgba(224, 96, 42, 0.28), inset 0 1px 1px rgba(255,255,255,0.55), inset 0 -2px 6px rgba(90,20,5,0.28)'
          : 'inset 0 1px 1px rgba(255,255,255,0.5)',
        overflow: 'hidden',
        flex: '0 0 auto',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(70% 120% at 18% 0%, rgba(255,255,255,0.55), transparent 55%), radial-gradient(80% 120% at 100% 100%, rgba(80,16,4,0.35), transparent 60%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          opacity: clamp((p - 0.32) / 0.68),
        }}
      >
        <svg width={height * 0.52} height={height * 0.52} viewBox="0 0 20 20">
          <path
            d="M6.5 4.2c0-.9.98-1.44 1.72-.96l7.7 4.86c.7.44.7 1.48 0 1.92l-7.7 4.86c-.74.47-1.72-.07-1.72-.97V4.2Z"
            fill="rgba(255,255,255,0.96)"
          />
        </svg>
      </div>
    </div>
  );
};

export const Wordmark: React.FC<{
  progress?: number;
  size?: number;
  color?: string;
  children?: React.ReactNode;
}> = ({ progress = 1, size = 62, color = '#F7F4EE', children = 'Playing Now' }) => {
  const p = clamp(progress);
  return (
    <div
      style={{
        fontFamily: FONT,
        fontSize: size,
        fontWeight: 620,
        letterSpacing: '-0.052em',
        lineHeight: 1,
        color,
        whiteSpace: 'nowrap',
        transform: `translateY(${(1 - p) * size * 0.42}px)`,
        opacity: clamp(p * 1.3),
        filter: `blur(${(1 - p) * 8}px)`,
      }}
    >
      {children}
    </div>
  );
};
