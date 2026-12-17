import React from 'react';
import { Img, staticFile } from 'remotion';
import { coverFile, ink, inkAlpha, rgb, type DemoTrack, type RGB } from '../data';
import { FONT } from '../theme';
import { BatteryIcon, ControlCenterIcon, WifiIcon } from './Icons';

type PillProps = {
  track: DemoTrack;
  scroll?: number;
  marqueeOpacity?: number;
  staticOpacity?: number;
  pressed?: boolean;
  scale?: number;
  width?: number;
  color?: RGB;
  foreground?: 'black' | 'white';
};

/**
 * Faithful 1× reconstruction of the drawn status-item capsule: 24 pt tall,
 * title-derived width (56–162 pt), 18 pt artwork, semibold title and a
 * regular-weight artist that only appears while the marquee runs.
 */
export const StatusPill: React.FC<PillProps> = ({
  track,
  scroll = 0,
  marqueeOpacity = 0,
  staticOpacity = 1,
  pressed = false,
  scale = 1,
  width,
  color: colorOverride,
  foreground,
}) => {
  const color = colorOverride ?? track.cover.color;
  const textColor = foreground === 'black' ? '#101012' : foreground === 'white' ? '#FFFFFF' : ink(track.cover);
  const faded =
    foreground === 'black'
      ? 'rgba(16,16,18,0.72)'
      : foreground === 'white'
        ? 'rgba(255,255,255,0.72)'
        : inkAlpha(track.cover, 0.72);
  const pillWidth = width ?? track.pillWidth;
  const available = pillWidth - 40;
  const showMarquee = marqueeOpacity > 0.01;
  return (
    <div
      style={{
        position: 'relative',
        width: pillWidth,
        height: 24,
        borderRadius: 12,
        background: rgb(color),
        boxShadow: '0 1px 1.5px rgba(0,0,0,0.20)',
        overflow: 'hidden',
        transform: `scale(${scale * (pressed ? 0.972 : 1)})`,
        filter: pressed ? 'brightness(0.94)' : 'none',
        transformOrigin: '50% 50%',
        flex: '0 0 auto',
        transition: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 3,
          top: 3,
          width: 18,
          height: 18,
          borderRadius: 4,
          overflow: 'hidden',
          background: 'rgba(0,0,0,0.12)',
        }}
      >
        <Img
          src={staticFile(coverFile(track.cover))}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 32,
          right: 8,
          top: 0,
          bottom: 0,
          overflow: 'hidden',
          maskImage: showMarquee
            ? 'linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%)'
            : undefined,
          WebkitMaskImage: showMarquee
            ? 'linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%)'
            : undefined,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: 0,
            transform: 'translateY(-50%)',
            width: available,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            fontFamily: FONT,
            fontSize: 13,
            fontWeight: 640,
            letterSpacing: '-0.012em',
            color: textColor,
            opacity: staticOpacity,
          }}
        >
          {track.title}
        </div>
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: 0,
            transform: `translate(${-scroll}px, -50%)`,
            whiteSpace: 'nowrap',
            fontFamily: FONT,
            fontSize: 13,
            fontWeight: 640,
            letterSpacing: '-0.012em',
            color: textColor,
            opacity: marqueeOpacity,
          }}
        >
          {track.title}
          <span style={{ color: faded, fontWeight: 440, letterSpacing: '-0.006em' }}>
            {' — '}
            {track.artist}
          </span>
        </div>
      </div>
    </div>
  );
};

type MenuBarProps = {
  track: DemoTrack;
  scroll?: number;
  marqueeOpacity?: number;
  staticOpacity?: number;
  pressed?: boolean;
  clock?: string;
  date?: string;
  pillScale?: number;
  width?: number;
  showPill?: boolean;
  barOpacity?: number;
  pillColor?: RGB;
  pillForeground?: 'black' | 'white';
  pillOpacity?: number;
  pillWidth?: number;
};

export const MenuBar: React.FC<MenuBarProps> = ({
  track,
  scroll = 0,
  marqueeOpacity = 0,
  staticOpacity = 1,
  pressed = false,
  clock = '21.07',
  date = 'Selasa 15 Des',
  pillScale = 1,
  width = 1920,
  showPill = true,
  barOpacity = 1,
  pillColor,
  pillForeground,
  pillOpacity = 1,
  pillWidth,
}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      width,
      height: 33,
      opacity: barOpacity,
      fontFamily: FONT,
      color: 'rgba(255,255,255,0.86)',
      zIndex: 20,
    }}
  >
    <div
      style={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        right: -1400,
        background: 'rgba(15, 17, 22, 0.58)',
        backdropFilter: 'blur(26px) saturate(1.45)',
        WebkitBackdropFilter: 'blur(26px) saturate(1.45)',
        borderBottom: '0.5px solid rgba(255,255,255,0.12)',
      }}
    />
    <div
      style={{
        position: 'relative',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px 0 18px',
        boxSizing: 'border-box',
      }}
    >
    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginRight: 16, opacity: 0.9 }}>
      <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
        <path d="M8 1.4 14.6 8 8 14.6 1.4 8 8 1.4Z" stroke="white" strokeOpacity="0.9" strokeWidth="1.15" />
        <path d="M8 4.7 11.3 8 8 11.3 4.7 8 8 4.7Z" fill="white" fillOpacity="0.9" />
      </svg>
    </div>
    <div style={{ display: 'flex', gap: 18, fontSize: 12.5, fontWeight: 460, letterSpacing: '0.002em', opacity: 0.9 }}>
      <span>Berkas</span>
      <span>Edit</span>
      <span>Tampilkan</span>
      <span>Jendela</span>
      <span>Bantuan</span>
    </div>
    <div style={{ flex: 1 }} />
    <div style={{ display: 'flex', alignItems: 'center', gap: 17 }}>
      {showPill ? (
        <div style={{ opacity: pillOpacity, display: 'flex' }}>
          <StatusPill
            track={track}
            scroll={scroll}
            marqueeOpacity={marqueeOpacity}
            staticOpacity={staticOpacity}
            pressed={pressed}
            scale={pillScale}
            width={pillWidth}
            color={pillColor}
            foreground={pillForeground}
          />
        </div>
      ) : null}
      <WifiIcon size={16} color="rgba(255,255,255,0.86)" />
      <BatteryIcon size={25} color="rgba(255,255,255,0.86)" />
      <ControlCenterIcon size={16} color="rgba(255,255,255,0.86)" />
      <div
        style={{
          display: 'flex',
          gap: 10,
          fontSize: 12.5,
          fontWeight: 490,
          letterSpacing: '0.004em',
          color: 'rgba(255,255,255,0.9)',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        <span>{date}</span>
        <span>{clock}</span>
      </div>
    </div>
    </div>
  </div>
);
