import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { Camera } from '../components/Camera';
import { Panel } from '../components/Panel';
import { Headline, Accent, Sub, Label } from '../components/Type';
import { accentFor, TRACKS } from '../data';
import { easeInOut, enter, lerp, segment } from '../theme';

const panel = TRACKS.laut;
const PANEL_X = 1236;
const PANEL_Y = 66;

export const Craft: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = accentFor(panel.cover);

  const phase2 = easeInOut(segment(frame, 84, 130));
  const phase3 = easeInOut(segment(frame, 168, 252));
  const finale = easeInOut(segment(frame, 252, 340));

  const focusY = frame < 84 ? 140 : frame < 168 ? lerp(140, 300, phase2) : frame < 252 ? lerp(300, 210, phase3) : 210;
  const scale = frame < 84 ? 3.55 : frame < 168 ? lerp(3.55, 3.78, phase2) : frame < 252 ? lerp(3.78, 3.55, phase3) : lerp(3.55, 2.45, finale);

  const a = 1 - easeInOut(segment(frame, 82, 90));
  const b = easeInOut(segment(frame, 82, 90)) * (1 - easeInOut(segment(frame, 166, 174)));
  const c = easeInOut(segment(frame, 166, 174)) * (1 - easeInOut(segment(frame, 252, 260)));
  const fin = easeInOut(segment(frame, 252, 272));

  return (
    <Backdrop accent={panel.cover.color} tone="studio" glow={0.3} vignette={0.64}>
      <Camera scale={scale} x={PANEL_X + 114} y={focusY} offsetX={110}>
        <AbsoluteFill>
          <div style={{ position: 'absolute', left: PANEL_X, top: PANEL_Y }}>
            <Panel track={panel} open={1} playing elapsed={44} arrow color={panel.cover.color} foreground="white" />
          </div>
          <div
            style={{
              position: 'absolute',
              left: PANEL_X - 130,
              top: PANEL_Y + 30,
              width: 900,
              height: 1500,
              background: 'linear-gradient(115deg, transparent 38%, rgba(255,255,255,0.10) 50%, transparent 62%)',
              transform: `translateX(${-320 + 560 * (Math.sin(frame / 70) + 1) / 2}px)`,
              opacity: 0.5,
              mixBlendMode: 'screen',
              pointerEvents: 'none',
            }}
          />
        </AbsoluteFill>
      </Camera>

      <AbsoluteFill
        style={{
          background: 'linear-gradient(90deg, rgba(5,6,10,0.9) 0%, rgba(5,6,10,0.55) 34%, transparent 62%)',
          pointerEvents: 'none',
        }}
      />

      <AbsoluteFill>
        <div style={{ position: 'absolute', left: 106, top: 158, opacity: 1 - fin * 0.6 }}>
          <Label color={accent} delay={4}>
            Detail · 08
          </Label>
        </div>

        <div style={{ position: 'absolute', left: 100, top: 258, width: 520, height: 250, opacity: a }}>
          <Headline
            lines={['Satu', <Accent key="p" color={accent}>permukaan.</Accent>]}
            size={70}
            delay={8}
            letterSpacing={-0.045}
            style={{ lineHeight: 1.02 }}
          />
          <div style={{ marginTop: 22 }}>
            <Sub delay={26} maxWidth={404} size={18}>
              Badan dan pucuk berbagi satu outline. Tanpa garis bertumpuk.
            </Sub>
          </div>
        </div>

        <div style={{ position: 'absolute', left: 100, top: 286, width: 520, height: 230, opacity: b }}>
          <Headline
            lines={[<Accent key="g" color={accent}>Liquid</Accent>, 'Glass.']}
            size={70}
            delay={82}
            letterSpacing={-0.045}
            style={{ lineHeight: 1.02 }}
          />
          <div style={{ marginTop: 22 }}>
            <Sub delay={104} maxWidth={404} size={17.5}>
              Material native untuk album gelap di macOS 26 atau lebih baru.
            </Sub>
          </div>
        </div>

        <div style={{ position: 'absolute', left: 100, top: 286, width: 520, height: 240, opacity: c }}>
          <Headline
            lines={['Warna dari', <Accent key="s" color={accent}>sampul.</Accent>]}
            size={64}
            delay={166}
            letterSpacing={-0.045}
            style={{ lineHeight: 1.04 }}
          />
          <div style={{ marginTop: 22 }}>
            <Sub delay={188} maxWidth={404} size={18}>
              Satu warna dominan mengikuti album — kapsul, panel, dan player.
            </Sub>
          </div>
        </div>

        <div style={{ position: 'absolute', left: 104, top: 320, width: 720, opacity: fin }}>
          <Headline
            lines={['Detail kecil.', <Accent key="b" color={accent}>Perbedaan besar.</Accent>]}
            size={78}
            delay={252}
            letterSpacing={-0.05}
            style={{ lineHeight: 1.04 }}
          />
          <div style={{ marginTop: 24 }}>
            <Sub delay={278} maxWidth={430} size={19}>
              Dibuat untuk macOS. Terasa seperti bagian dari sistem.
            </Sub>
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 108,
            bottom: 116,
            display: 'flex',
            gap: 12,
            alignItems: 'center',
            fontFamily: "'InterFilm'",
            fontSize: 11,
            letterSpacing: '0.18em',
            color: 'rgba(247,245,241,0.34)',
            opacity: enter(frame, fps, 40, { damping: 26 }, 40) * (1 - fin),
          }}
        >
          <div style={{ width: 34, height: 1, background: 'rgba(247,245,241,0.22)' }} />
          RADIUS · SHADOW · MATERIAL
        </div>
      </AbsoluteFill>
    </Backdrop>
  );
};
