import React from 'react';

type IconProps = { size?: number; color?: string; style?: React.CSSProperties };

const base = (size: number, color: string, style?: React.CSSProperties): React.SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 20 20',
  fill: 'none',
  style,
});

export const PlayIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', style }) => (
  <svg {...base(size, color, style)}>
    <path
      d="M6.2 3.9c0-.9.98-1.44 1.72-.96l8.02 5.16c.7.45.7 1.48 0 1.94L7.92 15.2c-.74.48-1.72-.06-1.72-.96V3.9Z"
      fill={color}
    />
  </svg>
);

export const PauseIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', style }) => (
  <svg {...base(size, color, style)}>
    <rect x="4.7" y="3.6" width="3.7" height="12.8" rx="1.3" fill={color} />
    <rect x="11.6" y="3.6" width="3.7" height="12.8" rx="1.3" fill={color} />
  </svg>
);

export const PreviousIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', style }) => (
  <svg {...base(size, color, style)}>
    <path d="M9.3 4.5c.62-.4 1.44.04 1.44.78v9.44c0 .74-.82 1.18-1.44.78L2.2 10.78a.93.93 0 0 1 0-1.56L9.3 4.5Z" fill={color} />
    <path d="M17.2 4.5c.62-.4 1.44.04 1.44.78v9.44c0 .74-.82 1.18-1.44.78l-7.1-4.72a.93.93 0 0 1 0-1.56l7.1-4.72Z" fill={color} />
  </svg>
);

export const NextIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor', style }) => (
  <svg {...base(size, color, style)}>
    <path d="M10.7 4.5c-.62-.4-1.44.04-1.44.78v9.44c0 .74.82 1.18 1.44.78l7.1-4.72a.93.93 0 0 0 0-1.56L10.7 4.5Z" fill={color} />
    <path d="M2.8 4.5c-.62-.4-1.44.04-1.44.78v9.44c0 .74.82 1.18 1.44.78l7.1-4.72a.93.93 0 0 0 0-1.56L2.8 4.5Z" fill={color} />
  </svg>
);

export const WifiIcon: React.FC<IconProps> = ({ size = 17, color = 'currentColor', style }) => (
  <svg {...base(size, color, style)}>
    <path d="M2.4 7.3a11.4 11.4 0 0 1 15.2 0" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    <path d="M5.4 10.5a7 7 0 0 1 9.2 0" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    <path d="M8.2 13.6a2.9 2.9 0 0 1 3.6 0" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    <circle cx="10" cy="16.4" r="1" fill={color} />
  </svg>
);

export const BatteryIcon: React.FC<IconProps> = ({ size = 24, color = 'currentColor', style }) => (
  <svg width={size} height={size * 0.55} viewBox="0 0 28 15" fill="none" style={style}>
    <rect x="0.8" y="0.8" width="22.4" height="13.4" rx="4" stroke={color} strokeOpacity="0.52" strokeWidth="1.2" />
    <rect x="2.7" y="2.8" width="8.2" height="9.4" rx="2" fill={color} fillOpacity="0.9" />
    <path d="M25.6 5.2c1 .3 1.6 1.2 1.6 2.3s-.6 2-1.6 2.3V5.2Z" fill={color} fillOpacity="0.45" />
  </svg>
);

export const ControlCenterIcon: React.FC<IconProps> = ({ size = 17, color = 'currentColor', style }) => (
  <svg {...base(size, color, style)}>
    <rect x="2.6" y="2.6" width="14.8" height="14.8" rx="4.6" stroke={color} strokeWidth="1.4" />
    <circle cx="7.1" cy="7.1" r="1.55" fill={color} />
    <circle cx="12.9" cy="12.9" r="1.55" fill={color} />
    <path d="M11.6 7.1h1.3M7.1 11.6v1.3" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ size = 16, color = 'currentColor', style }) => (
  <svg {...base(size, color, style)}>
    <path d="M4.6 10.5 8.2 14l7.2-8" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const DragIcon: React.FC<IconProps> = ({ size = 16, color = 'currentColor', style }) => (
  <svg {...base(size, color, style)}>
    <path d="M10 3v14M3 10h14" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);
