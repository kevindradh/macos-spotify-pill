import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { Camera } from '../components/Camera';
import { Cursor } from '../components/Cursor';
import { MenuBar } from '../components/MenuBar';
import { Panel } from '../components/Panel';
import { Headline, Accent, Sub, Label } from '../components/Type';
import { NextIcon, PauseIcon } from '../components/Icons';
import { mix, rgb, TRACKS } from '../data';
import { easeInOut, enter, lerp, segment } from '../theme';

const PANEL_TOP = 38;
const WHITE = { r: 1, g: 1, b: 1 };

const SeekIcon: React.FC<{ size?: number; color?: string }> = ({ size = 12, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <path d="M2 8h12" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="9.5" cy="8" r="2.5" fill={color} />
  </svg>
);

export const ControlsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const switched = frame >= 60;
  const active = switched ? TRACKS.pagi : TRACKS.terang;
  const previous = switched ? TRACKS.terang : undefined;
  const change = switched ? easeInOut(segment(frame, 60, 74)) : 1;
  const color = switched
    ? mix(TRACKS.terang.cover.color, TRACKS.pagi.cover.color, change)
    : TRACKS.terang.cover.color;
  const foreground = (change > 0.5 ? 'black' : switched ? 'black' : 'black') as 'black' | 'white';
  const accent = foreground === 'black' ? rgb(color) : rgb(mix(color, WHITE, 0.46));

  const pillTrack = change < 0.5 && previous ? previous : active;
  const pillWidth = lerp(previous?.pillWidth ?? active.pillWidth, active.pillWidth, switched ? change : 1);
  const pillCenterX = 1650 - pillWidth / 2;
  const panelLeft = pillCenterX - 114;

  const playing = !(frame >= 138 && frame < 318);
  const dragStart = 208;
  const dragEnd = 272;
  const dragging = frame >= dragStart - 8 && frame < dragEnd + 8;
  const dragFraction = lerp(52 / TRACKS.pagi.duration, 0.64, easeInOut(segment(frame, dragStart, dragEnd)));
  const seekFraction = frame >= 200 ? dragFraction : undefined;
  const seekX = panelLeft + 14 + 200 * dragFraction;

  const nextPulse = frame > 52 && frame < 82 ? Math.sin(segment(frame, 52, 82) * Math.PI) : 0;
  const playPulse =
    (frame > 130 && frame < 162 ? Math.sin(segment(frame, 130, 162) * Math.PI) : 0) +
    (frame > 310 && frame < 342 ? Math.sin(segment(frame, 310, 342) * Math.PI) : 0);
  const click = Math.max(nextPulse, playPulse);

  const cursorX =
    frame < 110
      ? lerp(1710, 1666, easeInOut(segment(frame, 20, 58)))
      : frame < 190
        ? lerp(1666, 1580, easeInOut(segment(frame, 110, 140)))
        : frame < 208
          ? lerp(1580, seekX, easeInOut(segment(frame, 190, 208)))
          : frame < 300
            ? seekX
            : lerp(seekX, 1580, easeInOut(segment(frame, 300, 326)));
  const cursorY =
    frame < 190
      ? 356
      : frame < 208
        ? lerp(356, 320, easeInOut(segment(frame, 190, 208)))
        : frame < 300
          ? 320
          : lerp(320, 356, easeInOut(segment(frame, 300, 326)));
  const cursorOpacity = enter(frame, fps, 8, { damping: 24 }, 24) * (1 - easeInOut(segment(frame, 342, 358)));

  const step = frame < 120 ? 0 : frame < 200 ? 1 : frame < 306 ? 2 : 0;
  const stepLabels = ['Berikutnya', 'Jeda', 'Cari'];
  const stepIcons = [<NextIcon key="n" size={13} color="currentColor" />, <PauseIcon key="p" size={12} color="currentColor" />, <SeekIcon key="s" size={12} color="currentColor" />];

  return (
    <Backdrop accent={color} tone="studio" glow={0.33} vignette={0.6}>
      <Camera scale={2.16} x={pillCenterX} y={232}>
        <AbsoluteFill>
          <div style={{ position: 'absolute', left: panelLeft, top: PANEL_TOP }}>
            <Panel
              track={active}
              previous={previous}
              change={change}
              open={1}
              playing={playing}
              elapsed={active.elapsed}
              fraction={seekFraction}
              pressed={playPulse > 0.35}
              hoverSeek={dragging}
              dragging={dragging}
              arrow
              color={color}
              foreground={foreground}
            />
          </div>
          <MenuBar track={pillTrack} pillColor={color} pillForeground={foreground} pillWidth={pillWidth} pressed={click > 0.15} />
          <Cursor x={cursorX} y={cursorY} click={click} scale={1.0} opacity={cursorOpacity} />
        </AbsoluteFill>
      </Camera>

      <AbsoluteFill
        style={{
          background: 'radial-gradient(50% 70% at 74% 38%, transparent 0%, rgba(4,5,8,0.36) 100%)',
          pointerEvents: 'none',
        }}
      />

      <AbsoluteFill>
        <div style={{ position: 'absolute', left: 112, top: 178 }}>
          <Label color={accent} delay={4}>
            Kontrol · 06
          </Label>
        </div>
        <div style={{ position: 'absolute', left: 106, top: 286, maxWidth: 590 }}>
          <Headline
            lines={['Tanpa', <Accent key="b" color={accent}>berpindah.</Accent>]}
            size={108}
            delay={10}
            letterSpacing={-0.052}
            style={{ lineHeight: 1.0 }}
          />
        </div>
        <div style={{ position: 'absolute', left: 116, top: 560, maxWidth: 540 }}>
          <Sub delay={40} maxWidth={460} size={21}>
            Lewati, jeda, atau cari posisi langsung dari panel.
          </Sub>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 116,
            top: 690,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            opacity: enter(frame, fps, 76, { damping: 26 }, 36),
          }}
        >
          {stepLabels.map((label, index) => {
            const isActive = index === step;
            return (
              <div
                key={label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontFamily: "'InterFilm'",
                  fontSize: 13,
                  fontWeight: isActive ? 580 : 440,
                  color: isActive ? 'rgba(247,245,241,0.92)' : 'rgba(247,245,241,0.36)',
                  transition: 'none',
                }}
              >
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    display: 'grid',
                    placeItems: 'center',
                    background: isActive ? 'rgba(255,255,255,0.10)' : 'transparent',
                    border: `0.7px solid ${isActive ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.10)'}`,
                    color: isActive ? 'rgba(247,245,241,0.9)' : 'rgba(247,245,241,0.3)',
                  }}
                >
                  {stepIcons[index]}
                </div>
                {label}
                {isActive ? (
                  <div style={{ width: 28 * (0.6 + 0.4 * Math.sin(frame / 9)), height: 1, background: accent, opacity: 0.7 }} />
                ) : null}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};
