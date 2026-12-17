import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { Camera } from '../components/Camera';
import { Cursor } from '../components/Cursor';
import { MenuBar } from '../components/MenuBar';
import { Panel } from '../components/Panel';
import { Headline, Accent, Sub, Label } from '../components/Type';
import { accentColor, coverFile, mix, rgb, TRACKS } from '../data';
import { easeInOut, lerp, segment } from '../theme';

const PANEL_TOP = 38;

export const Adaptive: React.FC = () => {
  const frame = useCurrentFrame();

  const steps = [
    { at: 84, from: TRACKS.pagi, to: TRACKS.bunga },
    { at: 192, from: TRACKS.bunga, to: TRACKS.laut },
    { at: 288, from: TRACKS.laut, to: TRACKS.terang },
  ];
  const activeStep = [...steps].reverse().find((step) => frame >= step.at);
  const active = activeStep?.to ?? TRACKS.pagi;
  const color = activeStep
    ? mix(activeStep.from.cover.color, activeStep.to.cover.color, easeInOut(segment(frame, activeStep.at, activeStep.at + 12)))
    : TRACKS.pagi.cover.color;
  const change = activeStep ? easeInOut(segment(frame, activeStep.at, activeStep.at + 12)) : 1;
  const foreground = (change > 0.5 ? active.cover.foreground : activeStep?.from.cover.foreground ?? 'black') as
    | 'black'
    | 'white';
  const accent = rgb(accentColor(color, foreground));

  const fromTrack = activeStep?.from ?? active;
  const pillTrack = change < 0.5 ? fromTrack : active;
  const pillWidth = lerp(fromTrack.pillWidth, active.pillWidth, activeStep ? change : 1);
  const pillCenterX = 1650 - pillWidth / 2;
  const panelLeft = pillCenterX - 114;

  const push = easeInOut(segment(frame, 250, 356));
  const scale = 2.16 + push * 0.42;
  const focusX = pillCenterX;
  const focusY = lerp(232, 208, push);

  const pulses = [76, 184, 280].map((at) =>
    frame > at && frame < at + 26 ? Math.sin(segment(frame, at, at + 26) * Math.PI) : 0,
  );
  const click = Math.max(...pulses);
  const cursorX = 1645 + Math.sin(frame / 40) * 7;
  const cursorY = 338 + Math.cos(frame / 46) * 4;

  return (
    <Backdrop accent={color} tone="studio" glow={0.34} vignette={0.6}>
      <Camera scale={scale} x={focusX} y={focusY}>
        <AbsoluteFill>
          <div style={{ position: 'absolute', left: panelLeft, top: PANEL_TOP }}>
            <Panel
              track={active}
              previous={activeStep?.from}
              change={change}
              open={1}
              playing
              elapsed={active.elapsed}
              arrow
              color={color}
              foreground={foreground}
            />
          </div>
          <MenuBar
            track={pillTrack}
            pressed={click > 0.1}
            pillColor={color}
            pillForeground={foreground}
            pillWidth={pillWidth}
          />
          <Cursor x={cursorX} y={cursorY} click={click} scale={1.05} />
        </AbsoluteFill>
      </Camera>

      <AbsoluteFill
        style={{
          background: `radial-gradient(48% 70% at 72% 36%, transparent 0%, rgba(4,5,8,0.38) 100%)`,
          pointerEvents: 'none',
        }}
      />

      <AbsoluteFill style={{ opacity: 1 - push * 0.85 }}>
        <div style={{ position: 'absolute', left: 112, top: 178 }}>
          <Label color={`${accent}`} delay={6}>
            Warna adaptif · 04
          </Label>
        </div>
        <div style={{ position: 'absolute', left: 106, top: 286, maxWidth: 610 }}>
          <Headline
            lines={['Satu warna', <>dari <Accent color={accent}>sampul.</Accent></>]}
            size={96}
            delay={12}
            letterSpacing={-0.05}
            style={{ lineHeight: 1.02 }}
          />
        </div>
        <div style={{ position: 'absolute', left: 116, top: 548, maxWidth: 540 }}>
          <Sub delay={44} maxWidth={470} size={21}>
            Kapsul, panel, dan floating player selalu selaras.
          </Sub>
        </div>

        <div style={{ position: 'absolute', left: 116, top: 690, width: 330, height: 44 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 6, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}>
              <Img
                src={staticFile(coverFile(pillTrack.cover))}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <div style={{ width: 190 }}>
              <div style={{ fontFamily: "'InterFilm'", fontSize: 13, fontWeight: 580, color: 'rgba(247,245,241,0.9)' }}>
                {pillTrack.album}
              </div>
              <div style={{ fontFamily: "'InterFilm'", fontSize: 11.5, color: 'rgba(247,245,241,0.45)', marginTop: 2 }}>
                {pillTrack.artist}
              </div>
            </div>
            <div
              style={{
                marginLeft: 6,
                width: 10,
                height: 10,
                borderRadius: 5,
                background: rgb(pillTrack.cover.color),
                boxShadow: `0 0 14px ${rgb(pillTrack.cover.color, 0.55)}`,
              }}
            />
          </div>
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};
