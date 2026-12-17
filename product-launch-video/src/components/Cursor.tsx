import React from 'react';

type Props = {
  x: number;
  y: number;
  click?: number;
  scale?: number;
  opacity?: number;
  rotate?: number;
};

/**
 * macOS-style pointer, drawn as a vector so it stays sharp in macro shots.
 * `click` (0–1) drives a small ripple and press dip.
 */
export const Cursor: React.FC<Props> = ({ x, y, click = 0, scale = 1, opacity = 1, rotate = 0 }) => {
  const ripple = click > 0 ? click : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: 0,
        height: 0,
        opacity,
        pointerEvents: 'none',
        transform: `scale(${scale * (1 - 0.035 * ripple)}) rotate(${rotate}deg)`,
        transformOrigin: '2px 2px',
        zIndex: 60,
      }}
    >
      <svg width="26" height="32" viewBox="0 0 26 32" style={{ overflow: 'visible', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.32))' }}>
        <path
          d="M3.2 3.1 21.5 14.2c1 .62.7 2.12-.45 2.34l-7.06 1.34a1 1 0 0 0-.74.6l-2.7 6.8c-.42 1.06-1.98.97-2.27-.14L3.2 3.1Z"
          fill="#FCFCFA"
          stroke="#111114"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
      </svg>
      {ripple > 0 ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: 3 - 15 * ripple,
              top: 3 - 15 * ripple,
              width: 30 * ripple,
              height: 30 * ripple,
              borderRadius: '50%',
              border: '1.2px solid rgba(255,255,255,0.55)',
              opacity: 1 - ripple * 0.55,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.9)',
              transform: 'translate(-3px, -3px)',
              opacity: 0.55 * (1 - ripple),
            }}
          />
        </>
      ) : null}
    </div>
  );
};
