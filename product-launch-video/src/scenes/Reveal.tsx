import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { Camera } from '../components/Camera';
import { Cursor } from '../components/Cursor';
import { MenuBar } from '../components/MenuBar';
import { Panel } from '../components/Panel';
import { NoteWindow } from '../components/DesktopWindow';
import { Headline, Accent, Sub, Label } from '../components/Type';
import { TRACKS, panelLeftFor, pillCenter } from '../data';
import { clamp, easeInOut, easeOut, enter, lerp, segment } from '../theme';

const PILL_CENTER = pillCenter(TRACKS.pagi);
const PANEL_LEFT = panelLeftFor(TRACKS.pagi);
const PANEL_TOP = 38;

export const Reveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const approach = easeInOut(segment(frame, 22, 96));
  const hold = easeInOut(segment(frame, 120, 300));
  const scale = lerp(lerp(1.12, 1.7, approach), 1.94, hold);
  const focusX = lerp(lerp(960, PILL_CENTER, approach), 1520, hold);
  const focusY = lerp(lerp(530, 90, approach), 278, hold);

  const pillIn = enter(frame, fps, 6, { damping: 16, stiffness: 160 }, 32);
  const open = enter(frame, fps, 92, { damping: 18, stiffness: 128 }, 36);
  const click = frame > 88 && frame < 120 ? Math.sin(segment(frame, 88, 120) * Math.PI) : 0;
  const cursorApproach = easeInOut(segment(frame, 40, 86));
  const cursorSettle = easeInOut(segment(frame, 116, 200));
  const cursorX = lerp(lerp(1240, PILL_CENTER - 2, cursorApproach), PANEL_LEFT + 120, cursorSettle);
  const cursorY = lerp(lerp(380, 18, cursorApproach), 360, cursorSettle);
  const cursorOpacity = enter(frame, fps, 28, { damping: 22 }, 20) * (1 - easeOut(segment(frame, 300, 340)));
  const flash = 1 - segment(frame, 0, 14);

  return (
    <Backdrop accent={TRACKS.pagi.cover.color} tone="desktop" glow={0.3} dim={0.58} vignette={0.55}>
      <Camera scale={scale} x={focusX} y={focusY}>
        <AbsoluteFill>
          <div
            style={{
              position: 'absolute',
              left: 330,
              top: 470,
              opacity: 0.36,
              filter: 'blur(1px) brightness(0.65)',
              transform: 'rotate(-0.6deg)',
            }}
          >
            <NoteWindow />
          </div>
          <div
            style={{
              position: 'absolute',
              left: PANEL_LEFT,
              top: PANEL_TOP,
              transform: `translateY(${(1 - pillIn) * -12}px)`,
            }}
          >
            <Panel
              track={TRACKS.pagi}
              open={open}
              playing
              elapsed={52}
              arrow
            />
          </div>
          <MenuBar
            track={TRACKS.pagi}
            scroll={0}
            marqueeOpacity={0}
            staticOpacity={1}
            pressed={click > 0.1}
            pillScale={0.94 + 0.06 * pillIn}
          />
          <Cursor x={cursorX} y={cursorY} click={click} opacity={cursorOpacity} scale={1.15} />
        </AbsoluteFill>
      </Camera>

      <AbsoluteFill
        style={{
          background: 'radial-gradient(46% 58% at 76% 34%, rgba(0,0,0,0) 0%, rgba(4,5,8,0.45) 100%)',
          pointerEvents: 'none',
        }}
      />

      <AbsoluteFill style={{ opacity: 1 - easeInOut(segment(frame, 318, 350)) }}>
        <div style={{ position: 'absolute', left: 122, top: 168 }}>
          <Label color="rgba(240, 198, 158, 0.8)" delay={18}>
            Perkenalan · 03
          </Label>
        </div>
        <div style={{ position: 'absolute', left: 116, top: 278 }}>
          <Headline
            lines={['Cukup dari', <Accent key="menu" color="#F2C79A">menu bar.</Accent>]}
            size={106}
            delay={24}
            letterSpacing={-0.05}
            style={{ lineHeight: 1.0 }}
          />
        </div>
        <div style={{ position: 'absolute', left: 126, top: 544, maxWidth: 560 }}>
          <Sub delay={62} maxWidth={470} size={22}>
            Lihat, lewati, dan cari lagu tanpa membuka Spotify.
          </Sub>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 126,
            bottom: 118,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontFamily: "'InterFilm'",
            fontSize: 12,
            color: 'rgba(247,245,241,0.42)',
            opacity: enter(frame, fps, 140, { damping: 26 }, 34),
          }}
        >
          <div style={{ width: 6, height: 6, borderRadius: 3, background: TRACKS.pagi.cover.color ? 'rgb(235,218,196)' : '#fff' }} />
          Klik kapsul untuk membuka panel
        </div>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background: '#FFF6EA',
          opacity: flash * 0.14,
          mixBlendMode: 'screen',
          pointerEvents: 'none',
        }}
      />
    </Backdrop>
  );
};
