import React from 'react';
import { Img, staticFile } from 'remotion';
import { coverFile, TRACKS } from '../data';
import { FONT, MONO } from '../theme';
import { NextIcon, PauseIcon, PlayIcon, PreviousIcon } from './Icons';

const TrafficLights: React.FC<{ dim?: boolean }> = ({ dim = false }) => (
  <div style={{ display: 'flex', gap: 7, opacity: dim ? 0.45 : 1 }}>
    {['#FF5F57', '#FEBC2E', '#28C840'].map((color) => (
      <div key={color} style={{ width: 10, height: 10, borderRadius: 5, background: color }} />
    ))}
  </div>
);
export const NoteWindow: React.FC<{ style?: React.CSSProperties; dim?: number }> = ({ style, dim = 0 }) => (
  <div
    style={{
      width: 820,
      height: 540,
      borderRadius: 12,
      overflow: 'hidden',
      background: '#F3EDE3',
      boxShadow: '0 30px 90px rgba(0,0,0,0.48), 0 2px 0 rgba(255,255,255,0.5) inset',
      fontFamily: FONT,
      color: '#2A2620',
      border: '0.7px solid rgba(255,255,255,0.34)',
      opacity: 1 - dim * 0.55,
      filter: dim ? `saturate(${1 - dim * 0.4}) brightness(${1 - dim * 0.18})` : undefined,
      ...style,
    }}
  >
    <div
      style={{
        height: 40,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '0 14px',
        background: 'rgba(232,222,208,0.9)',
        borderBottom: '0.6px solid rgba(42,38,32,0.10)',
      }}
    >
      <TrafficLights />
      <div style={{ flex: 1, textAlign: 'center', fontSize: 12, fontWeight: 560, opacity: 0.62 }}>
        Rencana Q3 — Catatan
      </div>
      <div style={{ width: 46 }} />
    </div>
    <div style={{ display: 'flex', height: 500 }}>
      <div
        style={{
          width: 150,
          borderRight: '0.6px solid rgba(42,38,32,0.09)',
          padding: '18px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
          background: 'rgba(236,227,213,0.55)',
        }}
      >
        <div style={{ fontSize: 10, letterSpacing: '0.16em', fontWeight: 600, opacity: 0.42, marginBottom: 8 }}>
          PROYEK
        </div>
        {['Hari ini', 'Rencana Q3', 'Riset pengguna', 'Arsip'].map((item, index) => (
          <div
            key={item}
            style={{
              fontSize: 12.5,
              fontWeight: index === 1 ? 620 : 460,
              padding: '6px 8px',
              borderRadius: 6,
              background: index === 1 ? 'rgba(42,38,32,0.08)' : 'transparent',
              opacity: index === 1 ? 0.95 : 0.66,
            }}
          >
            {item}
          </div>
        ))}
        <div style={{ flex: 1 }} />
        <div style={{ fontSize: 10.5, opacity: 0.42, letterSpacing: '0.01em' }}>Disimpan 21.04</div>
      </div>
      <div style={{ flex: 1, padding: '34px 40px' }}>
        <div style={{ fontSize: 11, letterSpacing: '0.18em', fontWeight: 600, opacity: 0.36 }}>CATATAN</div>
        <div style={{ fontSize: 31, fontWeight: 650, letterSpacing: '-0.035em', marginTop: 8 }}>Rencana Q3</div>
        <div style={{ fontSize: 12.5, opacity: 0.48, marginTop: 6 }}>Diperbarui hari ini</div>
        <div style={{ height: 1, background: 'rgba(42,38,32,0.13)', margin: '20px 0 22px' }} />
        {[
          [0.94, 0.75, 0.88, 0.44],
          [0.9, 0.97, 0.55],
          [0.96, 0.7, 0.88, 0.28],
        ].map((line, row) => (
          <div key={row} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            {line.map((width, column) => (
              <div
                key={column}
                style={{
                  height: 9,
                  width: `${width * 100}%`,
                  borderRadius: 5,
                  background: 'rgba(42,38,32,0.14)',
                }}
              />
            ))}
          </div>
        ))}
        <div
          style={{
            marginTop: 24,
            padding: '16px 18px',
            borderRadius: 8,
            background: 'rgba(199, 122, 72, 0.10)',
            borderLeft: '2px solid rgba(187, 88, 40, 0.55)',
            fontSize: 13,
            lineHeight: 1.55,
            fontWeight: 440,
            opacity: 0.8,
          }}
        >
          Fokus satu jam.
        </div>
      </div>
    </div>
  </div>
);

export const MusicWindow: React.FC<{ style?: React.CSSProperties; playing?: boolean; highlightNext?: number }> = ({
  style,
  playing = true,
  highlightNext = 0,
}) => (
  <div
    style={{
      width: 690,
      height: 590,
      borderRadius: 14,
      overflow: 'hidden',
      background: 'rgba(20, 20, 24, 0.94)',
      backdropFilter: 'blur(30px) saturate(1.2)',
      boxShadow: '0 40px 100px rgba(0,0,0,0.55), inset 0 0.7px 0 rgba(255,255,255,0.12)',
      border: '0.7px solid rgba(255,255,255,0.12)',
      fontFamily: FONT,
      color: '#F4F2EE',
      ...style,
    }}
  >
    <div
      style={{
        height: 42,
        display: 'flex',
        alignItems: 'center',
        padding: '0 15px',
        gap: 14,
        borderBottom: '0.6px solid rgba(255,255,255,0.07)',
      }}
    >
      <TrafficLights dim />
      <div style={{ flex: 1, textAlign: 'center', fontSize: 12, fontWeight: 520, opacity: 0.55 }}>Musik</div>
      <div style={{ width: 52 }} />
    </div>
    <div style={{ display: 'flex', height: 468 }}>
      <div style={{ width: 150, padding: '18px 12px', borderRight: '0.6px solid rgba(255,255,255,0.06)' }}>
        <div style={{ fontSize: 10, letterSpacing: '0.16em', opacity: 0.34, fontWeight: 600, marginBottom: 12 }}>
          PERPUSTAKAAN
        </div>
        {['Putar sekarang', 'Lagu disukai', 'Album', 'Artis'].map((item, index) => (
          <div
            key={item}
            style={{
              fontSize: 12,
              padding: '7px 8px',
              borderRadius: 6,
              opacity: index === 0 ? 0.95 : 0.5,
              background: index === 0 ? 'rgba(255,255,255,0.07)' : 'transparent',
              marginBottom: 2,
            }}
          >
            {item}
          </div>
        ))}
      </div>
      <div style={{ flex: 1, padding: '22px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div style={{ fontSize: 21, fontWeight: 650, letterSpacing: '-0.03em' }}>Dengarkan lagi</div>
          <div style={{ fontSize: 11, opacity: 0.36 }}>6 album</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginTop: 18 }}>
          {[TRACKS.pagi, TRACKS.bunga, TRACKS.laut].map((track) => (
            <div key={track.id}>
              <div style={{ borderRadius: 8, overflow: 'hidden', boxShadow: '0 8px 22px rgba(0,0,0,0.32)' }}>
                <Img
                  src={staticFile(coverFile(track.cover))}
                  style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', display: 'block' }}
                />
              </div>
              <div style={{ fontSize: 11.5, fontWeight: 560, marginTop: 8, opacity: 0.9 }}>{track.album}</div>
              <div style={{ fontSize: 10.5, opacity: 0.4, marginTop: 2 }}>{track.artist}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
    <div
      style={{
        height: 80,
        borderTop: '0.6px solid rgba(255,255,255,0.07)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 20px',
        gap: 14,
      }}
    >
      <Img
        src={staticFile(coverFile(TRACKS.pagi.cover))}
        style={{ width: 48, height: 48, borderRadius: 6, objectFit: 'cover' }}
      />
      <div style={{ width: 170 }}>
        <div style={{ fontSize: 12, fontWeight: 620 }}>{TRACKS.pagi.title}</div>
        <div style={{ fontSize: 10.5, opacity: 0.48, marginTop: 2 }}>{TRACKS.pagi.artist}</div>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
        <div style={{ height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.14)' }}>
          <div style={{ width: '32%', height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.78)' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 9, opacity: 0.36 }}>
          <span>0:52</span>
          <span>3:34</span>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, opacity: 0.86 }}>
        <PreviousIcon size={15} />
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            background: 'rgba(255,255,255,0.11)',
            border: '0.7px solid rgba(255,255,255,0.18)',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          {playing ? <PauseIcon size={15} /> : <PlayIcon size={15} style={{ marginLeft: 1 }} />}
        </div>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            display: 'grid',
            placeItems: 'center',
            background: highlightNext > 0.05 ? `rgba(255,255,255,${0.1 * highlightNext})` : 'transparent',
            transform: `scale(${1 - highlightNext * 0.08})`,
          }}
        >
          <NextIcon size={15} />
        </div>
      </div>
    </div>
  </div>
);

export const AppSwitcher: React.FC<{ progress?: number; style?: React.CSSProperties }> = ({ progress = 1, style }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 28,
      padding: '24px 32px',
      borderRadius: 28,
      background: 'rgba(28,30,36,0.62)',
      backdropFilter: 'blur(38px) saturate(1.5)',
      border: '0.8px solid rgba(255,255,255,0.14)',
      boxShadow: '0 30px 80px rgba(0,0,0,0.4)',
      opacity: progress,
      transform: `scale(${0.92 + 0.08 * progress})`,
      ...style,
    }}
  >
    {[TRACKS.pagi, TRACKS.bunga, TRACKS.ruang, TRACKS.laut].map((track, index) => (
      <div key={track.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        <div
          style={{
            width: 74,
            height: 74,
            borderRadius: 16,
            overflow: 'hidden',
            outline: index === 0 ? '2px solid rgba(255,255,255,0.82)' : '0.7px solid rgba(255,255,255,0.12)',
            opacity: index === 0 ? 1 : 0.52,
            boxShadow: '0 10px 24px rgba(0,0,0,0.34)',
          }}
        >
          <Img
            src={staticFile(coverFile(track.cover))}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
        <div style={{ fontFamily: FONT, fontSize: 11, color: 'rgba(255,255,255,0.8)', opacity: index === 0 ? 1 : 0.45 }}>
          {track.album}
        </div>
      </div>
    ))}
  </div>
);
