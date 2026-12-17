import React from 'react';
import { AbsoluteFill } from 'remotion';

type Props = {
  scale?: number;
  x?: number;
  y?: number;
  offsetX?: number;
  offsetY?: number;
  children: React.ReactNode;
};

/**
 * Places a 1920×1080 world in screen space. (x, y) is the world point that
 * should land at the centre of the frame, plus an optional screen offset.
 */
export const Camera: React.FC<Props> = ({
  scale = 1,
  x = 960,
  y = 540,
  offsetX = 0,
  offsetY = 0,
  children,
}) => (
  <AbsoluteFill style={{ overflow: 'hidden' }}>
    <div
      style={{
        position: 'absolute',
        width: 1920,
        height: 1080,
        transformOrigin: '0 0',
        transform: `translate(${960 + offsetX - x * scale}px, ${540 + offsetY - y * scale}px) scale(${scale})`,
      }}
    >
      {children}
    </div>
  </AbsoluteFill>
);
