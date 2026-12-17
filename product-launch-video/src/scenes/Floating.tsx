import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { Camera } from '../components/Camera';
import { Cursor } from '../components/Cursor';
import { MenuBar } from '../components/MenuBar';
import { Panel } from '../components/Panel';
import { NoteWindow } from '../components/DesktopWindow';
import { Headline, Accent, Sub, Label, Chip } from '../components/Type';
import { CheckIcon } from '../components/Icons';
import { accentFor, rgb, TRACKS, panelLeftFor } from '../data';
import { clamp, easeInOut, enter, lerp, segment } from '../theme';

const PILL_CENTER = 1650 - TRACKS.laut.pillWidth / 2;
const PANEL_LEFT = panelLeftFor(TRACKS.laut);

const playerPath = (frame: number) => {
  const leg = (a: number, b: number, fromX: number, toX: number, fromY: number, toY: number) => {
    const t = easeInOut(segment(frame, a, b));
    return { x: lerp(fromX, toX, t), y: lerp(fromY, toY, t) };
  };
  if (frame < 130) return leg(88, 130, PANEL_LEFT, 1340, 58, 250);
  if (frame < 230) return leg(130, 230, 1340, 1100, 250, 392);
  if (frame < 330) return leg(230, 330, 1100, 980, 392, 344);
  if (frame < 390) return leg(330, 390, 980, 1280, 344, 136);
  return leg(390, 408, 1280, PANEL_LEFT, 136, 58);
};

export const Floating: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const detach = easeInOut(segment(frame, 86, 116));
  const collapse = easeInOut(segment(frame, 408, 432));
  const floatAmt = detach * (1 - collapse);
  const position = playerPath(frame);
  const docking = frame >= 340 && frame < 408;
  const morphing = frame >= 406;

  const baseScale = 0.55 + 0.53 * clamp(detach * 2);
  const playerX = position.x;
  const playerY = morphing ? lerp(position.y, 4.5, collapse) : position.y;
  const playerScale = baseScale * lerp(1, 0.5, collapse);
  const playerScaleY = baseScale * lerp(1, 0.065, collapse);
  const playerOpacity = clamp(detach * 4) * (1 - easeInOut(segment(frame, 408, 417)));
  const pillReveal =
    frame < 86
      ? 1
      : frame < 120
        ? 1 - easeInOut(segment(frame, 96, 118))
        : frame >= 414
          ? easeInOut(segment(frame, 414, 428))
          : 0;
  const showFloating = detach > 0.001 && frame < 426;

  const pullBack = easeInOut(segment(frame, 392, 440));
  const cameraScale = lerp(lerp(1.55, 1.24, easeInOut(segment(frame, 60, 180))), 1, pullBack);
  const focusX = lerp(lerp(1416, 1160, easeInOut(segment(frame, 40, 180))), 960, pullBack);
  const focusY = lerp(lerp(300, 390, easeInOut(segment(frame, 40, 180))), 540, pullBack);

  const cursorX = frame < 86 ? lerp(1720, PILL_CENTER, easeInOut(segment(frame, 24, 62))) : playerX + 114;
  const cursorY = frame < 86 ? lerp(260, 18, easeInOut(segment(frame, 24, 62))) : playerY + 14;
  const pressed = frame > 62 && frame < 88;
  const cursorOpacity = enter(frame, fps, 16, { damping: 24 }, 22) * (1 - easeInOut(segment(frame, 426, 448)));
  const rotation = detach * (-1.1 + Math.sin(frame / 54) * 0.5) * (1 - segment(frame, 340, 402));

  const subOne = 1 - easeInOut(segment(frame, 298, 320));
  const subTwo = easeInOut(segment(frame, 314, 336));
  const check = enter(frame, fps, 438, { damping: 20, stiffness: 120 }, 34);

  return (
    <Backdrop accent={TRACKS.laut.cover.color} tone="desktop" glow={0.26} dim={0.5} vignette={0.52}>
      <Camera scale={cameraScale} x={focusX} y={focusY}>
        <AbsoluteFill>
          <div
            style={{
              position: 'absolute',
              left: 330,
              top: 500,
              opacity: 0.64 * (1 - easeInOut(segment(frame, 396, 416))),
              filter: 'blur(0.6px) brightness(0.8)',
              transform: 'rotate(-0.4deg)',
            }}
          >
            <NoteWindow dim={0.35} />
          </div>

          {showFloating ? (
            <div
              style={{
                position: 'absolute',
                left: playerX,
                top: playerY,
                zIndex: morphing ? 10 : 1,
                opacity: playerOpacity,
                transform: `scale(${playerScale}, ${playerScaleY}) rotate(${rotation}deg)`,
                transformOrigin: '50% 0%',
                filter: docking
                  ? `drop-shadow(0 0 ${18 + 10 * Math.sin(frame / 5)}px ${rgb(TRACKS.laut.cover.color, 0.5)})`
                  : 'drop-shadow(0 28px 46px rgba(0,0,0,0.4))',
              }}
            >
              <Panel track={TRACKS.laut} open={1} playing elapsed={44} arrow={false} />
            </div>
          ) : null}

          <MenuBar
            track={TRACKS.laut}
            pillOpacity={pillReveal}
            pillScale={0.9 + 0.1 * pillReveal}
            pressed={pressed}
          />

          {docking ? (
            <div
              style={{
                position: 'absolute',
                left: PILL_CENTER - 58,
                top: 4,
                width: 116,
                height: 24,
                borderRadius: 12,
                border: '1px dashed rgba(140,196,245,0.72)',
                background: 'rgba(7, 22, 34, 0.82)',
                boxShadow: '0 0 20px rgba(90,160,200,0.38)',
                opacity: 0.55 + 0.25 * Math.sin(frame / 6),
                display: 'grid',
                placeItems: 'center',
                fontFamily: "'InterFilm'",
                fontSize: 9,
                letterSpacing: '0.14em',
                color: 'rgba(214,232,247,0.92)',
                zIndex: 30,
              }}
            >
              LEPASKAN
            </div>
          ) : null}

          <Cursor
            x={cursorX}
            y={cursorY}
            click={pressed ? 0.35 : 0}
            scale={1.0}
            opacity={cursorOpacity}
          />
        </AbsoluteFill>
      </Camera>

      <AbsoluteFill
        style={{
          background: 'linear-gradient(90deg, rgba(6,7,10,0.86) 0%, rgba(6,7,10,0.5) 42%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <AbsoluteFill>
        <div style={{ position: 'absolute', left: 120, top: 164 }}>
          <Label color="rgba(120,183,184,0.9)" delay={4}>
            Floating player · 07
          </Label>
        </div>
        <div style={{ position: 'absolute', left: 114, top: 272, maxWidth: 620 }}>
          <Headline
            lines={['Selalu di', <Accent key="a" color={accentFor(TRACKS.laut.cover)}>atas.</Accent>]}
            size={112}
            delay={10}
            letterSpacing={-0.052}
            style={{ lineHeight: 0.99 }}
          />
        </div>

        <div style={{ position: 'absolute', left: 124, top: 548, width: 520, height: 100 }}>
          <div style={{ position: 'absolute', inset: 0, opacity: subOne }}>
            <Sub delay={34} maxWidth={470} size={21}>
              Tarik kapsul ke bawah. Player mengikuti gerakanmu.
            </Sub>
          </div>
          <div style={{ position: 'absolute', inset: 0, opacity: subTwo }}>
            <Sub delay={0} maxWidth={470} size={21}>
              Jatuhkan di tepi atas untuk kembali ke menu bar.
            </Sub>
          </div>
        </div>

        <div style={{ position: 'absolute', left: 124, top: 686, opacity: check }}>
          <Chip tone="light" color="rgba(247,245,241,0.78)" icon={<CheckIcon size={14} color="rgba(160,215,210,0.95)" />}>
            Kembali ke menu bar
          </Chip>
        </div>

        <div
          style={{
            position: 'absolute',
            right: 96,
            bottom: 84,
            display: 'flex',
            gap: 10,
            alignItems: 'center',
            fontFamily: "'InterFilm'",
            fontSize: 11,
            letterSpacing: '0.18em',
            color: 'rgba(247,245,241,0.34)',
            opacity: enter(frame, fps, 150, { damping: 26 }, 40) * (1 - check),
          }}
        >
          <div style={{ width: 30, height: 1, background: 'rgba(247,245,241,0.22)' }} />
          TETAP DI ATAS JENDELA KERJAMU
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};
