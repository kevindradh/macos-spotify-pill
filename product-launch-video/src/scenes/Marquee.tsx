import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop } from '../components/Backdrop';
import { StatusPill } from '../components/MenuBar';
import { Headline, Accent, Sub, Label } from '../components/Type';
import { BatteryIcon, ControlCenterIcon, WifiIcon } from '../components/Icons';
import { coverFile, TRACKS } from '../data';
import { clamp, easeInOut, enter, segment } from '../theme';

const PILL_SCALE = 3.25;
const PILL_X = 250;
const PILL_Y = 28;
const PILL_W = 162 * PILL_SCALE;

export const Marquee: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const marqueeIn = easeInOut(segment(frame, 58, 84));
  const scroll = clamp(40 * Math.max(0, frame - 72) / fps, 0, 196);
  const push = 1 + easeInOut(segment(frame, 0, 356)) * 0.025;
  const bracket = enter(frame, fps, 118, { damping: 24, stiffness: 90 }, 48);
  const out = easeInOut(segment(frame, 330, 358));

  return (
    <Backdrop accent={TRACKS.panjang.cover.color} tone="studio" glow={0.24} vignette={0.62}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${push})`,
          transformOrigin: '50% 48%',
        }}
      >
        {/* Ghost sleeve: depth without competing with the capsule. */}
        <div
          style={{
            position: 'absolute',
            right: -160,
            top: 210,
            width: 760,
            height: 760,
            opacity: 0.2,
            transform: 'rotate(8deg)',
            filter: 'blur(2px) saturate(0.9)',
            boxShadow: '0 60px 140px rgba(0,0,0,0.5)',
          }}
        >
          <Img
            src={staticFile(coverFile(TRACKS.panjang.cover))}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
        <AbsoluteFill
          style={{
            background: 'linear-gradient(90deg, rgba(6,7,10,0.9) 0%, rgba(6,7,10,0.55) 48%, transparent 78%)',
          }}
        />

        {/* Cropped menu-bar surface. */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1920,
            height: 136,
            background: 'rgba(15,17,22,0.62)',
            backdropFilter: 'blur(30px) saturate(1.4)',
            borderBottom: '1px solid rgba(255,255,255,0.13)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: PILL_X,
              top: PILL_Y,
              transform: `scale(${PILL_SCALE})`,
              transformOrigin: '0 0',
            }}
          >
            <StatusPill
              track={TRACKS.panjang}
              scroll={scroll}
              marqueeOpacity={marqueeIn}
              staticOpacity={1 - marqueeIn}
            />
          </div>
          <div
            style={{
              position: 'absolute',
              right: 46,
              top: 40,
              display: 'flex',
              alignItems: 'center',
              gap: 38,
              color: 'rgba(255,255,255,0.72)',
              transform: 'scale(2.4)',
              transformOrigin: '100% 50%',
            }}
          >
            <WifiIcon size={16} color="rgba(255,255,255,0.72)" />
            <BatteryIcon size={25} color="rgba(255,255,255,0.72)" />
            <ControlCenterIcon size={16} color="rgba(255,255,255,0.72)" />
            <span
              style={{
                fontFamily: "'InterFilm'",
                fontSize: 12.5,
                fontWeight: 480,
                fontVariantNumeric: 'tabular-nums',
                opacity: 0.9,
              }}
            >
              21.07
            </span>
          </div>
        </div>

        {/* Width annotation: the capsule never grows for a longer line. */}
        <div style={{ position: 'absolute', left: PILL_X, top: PILL_Y + 24 * PILL_SCALE + 24 }}>
          <div style={{ position: 'relative', width: PILL_W * bracket, height: 18 }}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 8,
                height: 1,
                background: 'rgba(247,245,241,0.24)',
              }}
            />
            {[0, 1].map((edge) => (
              <div
                key={edge}
                style={{
                  position: 'absolute',
                  left: edge === 0 ? 0 : PILL_W - 1,
                  top: 1,
                  width: 1,
                  height: 15,
                  background: 'rgba(247,245,241,0.34)',
                  opacity: bracket,
                }}
              />
            ))}
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: -17,
                fontFamily: "'InterFilm'",
                fontSize: 10.5,
                letterSpacing: '0.16em',
                color: 'rgba(247,245,241,0.44)',
                opacity: bracket,
              }}
            >
              162 PT · TETAP
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', left: 250, top: 430, opacity: 1 - out }}>
          <Label color="rgba(207,190,166,0.9)" delay={16}>
            Marquee · 05
          </Label>
          <div style={{ marginTop: 30 }}>
            <Headline
              lines={['Judul panjang,', <>tetap <Accent color="rgb(207,190,166)">terbaca.</Accent></>]}
              size={88}
              delay={22}
              letterSpacing={-0.05}
              style={{ lineHeight: 1.04 }}
            />
          </div>
          <div style={{ marginTop: 26 }}>
            <Sub delay={54} maxWidth={560} size={20}>
              Kapsul tidak melebar. Baris lengkap bergulir pelan saat diam.
            </Sub>
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 254,
            bottom: 100,
            display: 'flex',
            gap: 14,
            alignItems: 'center',
            fontFamily: "'InterFilm'",
            fontSize: 11.5,
            letterSpacing: '0.16em',
            color: 'rgba(247,245,241,0.36)',
            opacity: enter(frame, fps, 170, { damping: 26 }, 40) * (1 - out),
          }}
        >
          <span style={{ width: 32, height: 1, background: 'rgba(247,245,241,0.24)' }} />
          JUDUL SAJA · ARTIS MUNCUL SAAT BERGULIR
        </div>
      </div>
    </Backdrop>
  );
};
