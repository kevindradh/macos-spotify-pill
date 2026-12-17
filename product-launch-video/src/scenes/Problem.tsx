import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { Camera } from '../components/Camera';
import { MusicWindow, NoteWindow } from '../components/DesktopWindow';
import { Cursor } from '../components/Cursor';
import { Headline, Accent, Sub, Label } from '../components/Type';
import { TRACKS } from '../data';
import { clamp, enter, easeInOut, easeOut, lerp, segment } from '../theme';

export const Problem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const camera = easeInOut(segment(frame, 40, 210));
  const scale = lerp(1.015, 1.055, camera);
  const focusX = lerp(960, 1080, camera);
  const focusY = lerp(540, 560, camera);

  const windowIn = enter(frame, fps, 62, { damping: 19, stiffness: 105 }, 40);
  const windowOut = easeInOut(segment(frame, 292, 340));
  const dim = easeInOut(segment(frame, 268, 330));
  const textOut = easeInOut(segment(frame, 258, 315));

  // Cursor: rest on the document, travel to the music app, click "next".
  const travel = easeInOut(segment(frame, 140, 214));
  const cursorX = lerp(lerp(940, 880, easeInOut(segment(frame, 12, 70))), 1832, travel);
  const cursorY = lerp(lerp(820, 760, easeInOut(segment(frame, 12, 70))), 997, travel);
  const clickPulse = frame > 208 && frame < 240 ? Math.sin(segment(frame, 208, 240) * Math.PI) : 0;
  const cursorOpacity = enter(frame, fps, 150, { damping: 24 }, 24) * (1 - easeInOut(segment(frame, 330, 352)));
  const keycaps = enter(frame, fps, 230, { damping: 20, stiffness: 120 }, 30) * (1 - easeInOut(segment(frame, 292, 320)));

  return (
    <Backdrop accent={TRACKS.pagi.cover.color} tone="desktop" glow={0.22} dim={0.46} vignette={0.5}>
      <Camera scale={scale} x={focusX} y={focusY}>
        <AbsoluteFill>
          <div
            style={{
              position: 'absolute',
              left: 800,
              top: 372,
              transform: `translateY(${windowOut * 60}px) scale(${0.985 + 0.015 * (1 - windowOut)})`,
              opacity: 1 - dim * 0.35,
            }}
          >
            <NoteWindow dim={dim} />
          </div>
          <div
            style={{
              position: 'absolute',
              left: 1180,
              top: 995 - (995 - 447) * windowIn,
              transform: `rotate(${1.4 - windowIn * 1.1}deg) translateY(${windowOut * 660}px)`,
              opacity: clamp(windowIn * 2.2) * (1 - windowOut),
            }}
          >
            <MusicWindow highlightNext={clickPulse * 0.9} />
          </div>
          <Cursor x={cursorX} y={cursorY} click={clickPulse} opacity={cursorOpacity} scale={1.1} />
        </AbsoluteFill>
      </Camera>

      <AbsoluteFill style={{ opacity: 1 - textOut }}>
        <div style={{ position: 'absolute', left: 122, top: 150 }}>
          <Label color="rgba(235, 165, 118, 0.82)" delay={8}>
            Masalahnya · 02
          </Label>
        </div>
        <div style={{ position: 'absolute', left: 116, top: 262 }}>
          <Headline
            lines={['Satu lagu.', <>Tiga <Accent color="#EDB183">jendela.</Accent></>]}
            size={92}
            delay={14}
            letterSpacing={-0.05}
            style={{ lineHeight: 1.0 }}
          />
        </div>
        <div style={{ position: 'absolute', left: 126, top: 520, maxWidth: 590 }}>
          <Sub delay={52} maxWidth={468} size={21}>
            Setiap kali ingin melewati lagu, kamu meninggalkan fokus.
          </Sub>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 126,
            top: 646,
            display: 'flex',
            gap: 8,
            fontFamily: "'InterFilm'",
            fontSize: 12,
            color: 'rgba(247,245,241,0.4)',
            opacity: enter(frame, fps, 90, { damping: 24 }, 30),
          }}
        >
          <span>Fokus 48 menit</span>
          <span>·</span>
          <span>6 perpindahan aplikasi</span>
        </div>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background: 'radial-gradient(80% 90% at 50% 50%, transparent 20%, rgba(0,0,0,0.5) 100%)',
          opacity: dim * 0.7,
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 126,
          top: 742,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          opacity: keycaps,
          transform: `translateY(${(1 - keycaps) * 22}px)`,
        }}
      >
        <div style={{ display: 'flex', gap: 7 }}>
          {['⌘', '⇥'].map((key) => (
            <div
              key={key}
              style={{
                minWidth: 44,
                height: 44,
                padding: '0 10px',
                borderRadius: 10,
                background: 'rgba(255,255,255,0.08)',
                border: '0.8px solid rgba(255,255,255,0.18)',
                boxShadow: '0 6px 18px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255,255,255,0.14)',
                display: 'grid',
                placeItems: 'center',
                color: 'rgba(255,255,255,0.82)',
                fontSize: 21,
                fontFamily: "'InterFilm'",
              }}
            >
              {key}
            </div>
          ))}
        </div>
        <div>
          <div style={{ fontFamily: "'InterFilm'", fontSize: 13, fontWeight: 540, color: 'rgba(255,255,255,0.82)' }}>
            Berpindah aplikasi
          </div>
          <div style={{ fontFamily: "'InterFilm'", fontSize: 11.5, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>
            Fokus tertinggal di jendela sebelumnya.
          </div>
        </div>
      </div>
    </Backdrop>
  );
};
