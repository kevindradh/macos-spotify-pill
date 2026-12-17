import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, enter, FONT, SERIF } from '../theme';

type HeadlineProps = {
  lines: React.ReactNode[];
  delay?: number;
  size?: number;
  weight?: number;
  color?: string;
  align?: 'left' | 'center' | 'right';
  lineHeight?: number;
  letterSpacing?: number;
  maxWidth?: number;
  style?: React.CSSProperties;
};

/** Line-masked kinetic type with a spring lift and a short optical blur. */
export const Headline: React.FC<HeadlineProps> = ({
  lines,
  delay = 0,
  size = 92,
  weight = 600,
  color = '#F7F5F1',
  align = 'left',
  lineHeight = 1.03,
  letterSpacing = -0.045,
  maxWidth,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        fontFamily: FONT,
        fontSize: size,
        fontWeight: weight,
        lineHeight,
        letterSpacing: `${letterSpacing}em`,
        color,
        textAlign: align,
        maxWidth,
        textWrap: 'balance',
        ...style,
      }}
    >
      {lines.map((line, index) => {
        const progress = enter(frame, fps, delay + index * 3, { damping: 20, stiffness: 115 }, 34);
        return (
          <div
            key={index}
            style={{
              overflow: 'hidden',
              paddingBottom: '0.10em',
              marginBottom: '-0.10em',
            }}
          >
            <div
              style={{
                transform: `translateY(${(1 - progress) * 112}%)`,
                opacity: clamp(progress * 2.4),
                filter: `blur(${(1 - progress) * 10}px)`,
              }}
            >
              {line}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Accent: React.FC<{
  children: React.ReactNode;
  color?: string;
  size?: string;
}> = ({ children, color = '#F0B07A', size = '1.05em' }) => (
  <span
    style={{
      fontFamily: SERIF,
      fontStyle: 'italic',
      fontWeight: 400,
      fontSize: size,
      letterSpacing: '-0.018em',
      color,
    }}
  >
    {children}
  </span>
);

export const Sub: React.FC<{
  children: React.ReactNode;
  delay?: number;
  color?: string;
  size?: number;
  maxWidth?: number;
  align?: 'left' | 'center';
  style?: React.CSSProperties;
}> = ({ children, delay = 0, color = 'rgba(247,245,241,0.62)', size = 21, maxWidth = 620, align = 'left', style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = enter(frame, fps, delay, { damping: 22, stiffness: 95 }, 40);
  return (
    <div
      style={{
        fontFamily: FONT,
        fontSize: size,
        fontWeight: 430,
        lineHeight: 1.5,
        letterSpacing: '-0.012em',
        color,
        maxWidth,
        textAlign: align,
        transform: `translateY(${(1 - progress) * 18}px)`,
        opacity: clamp(progress * 1.4),
        filter: `blur(${(1 - progress) * 4}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Label: React.FC<{
  children: React.ReactNode;
  color?: string;
  delay?: number;
  line?: boolean;
}> = ({ children, color = 'rgba(247,245,241,0.52)', delay = 0, line = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = enter(frame, fps, delay, { damping: 22, stiffness: 100 }, 30);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        fontFamily: FONT,
        fontSize: 11,
        fontWeight: 560,
        letterSpacing: '0.22em',
        textTransform: 'uppercase',
        color,
        opacity: progress,
      }}
    >
      {line ? (
        <div
          style={{
            width: 24 * progress,
            height: 1,
            background: color,
            opacity: 0.75,
          }}
        />
      ) : null}
      <span>{children}</span>
    </div>
  );
};

export const Chip: React.FC<{
  children: React.ReactNode;
  delay?: number;
  tone?: 'light' | 'dark';
  color?: string;
  icon?: React.ReactNode;
}> = ({ children, delay = 0, tone = 'light', color = 'rgba(247,245,241,0.78)', icon }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = enter(frame, fps, delay, { damping: 20, stiffness: 120 }, 36);
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 9,
        height: 38,
        padding: '0 16px',
        borderRadius: 19,
        border: `0.8px solid ${tone === 'light' ? 'rgba(255,255,255,0.16)' : 'rgba(16,16,18,0.16)'}`,
        background: tone === 'light' ? 'rgba(255,255,255,0.055)' : 'rgba(16,16,18,0.055)',
        color,
        fontFamily: FONT,
        fontSize: 13,
        fontWeight: 500,
        letterSpacing: '-0.005em',
        transform: `translateY(${(1 - progress) * 12}px) scale(${0.96 + 0.04 * progress})`,
        opacity: clamp(progress * 1.3),
      }}
    >
      {icon}
      {children}
    </div>
  );
};

export const Divider: React.FC<{ width?: number; color?: string; delay?: number }> = ({
  width = 64,
  color = 'rgba(247,245,241,0.18)',
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = enter(frame, fps, delay, { damping: 30, stiffness: 80 }, 50);
  return <div style={{ width: width * progress, height: 1, background: color }} />;
};
