import React from 'react';
import { Img, staticFile } from 'remotion';
import {
  coverFile,
  formatTime,
  ink,
  inkAlpha,
  mix,
  rgb,
  type DemoTrack,
  type RGB,
} from '../data';
import { FONT, MONO, clamp } from '../theme';
import { NextIcon, PauseIcon, PlayIcon, PreviousIcon } from './Icons';

export const PANEL_WIDTH = 228;
export const PANEL_BODY = 368;
export const PANEL_ARROW = 10;
export const PANEL_HEIGHT = PANEL_BODY + PANEL_ARROW;

const outlinePath = (arrow: boolean) =>
  arrow
    ? 'M16 10 H100 Q103 10 105 8 L111 3 Q114 1 117 3 L123 8 Q125 10 128 10 H212 Q228 10 228 26 V352 Q228 368 212 368 H16 Q0 368 0 352 V26 Q0 10 16 10 Z'
    : 'M20 0 H208 Q228 0 228 20 V348 Q228 368 208 368 H20 Q0 368 0 348 V20 Q0 0 20 0 Z';

type Props = {
  track: DemoTrack;
  previous?: DemoTrack;
  change?: number;
  playing?: boolean;
  elapsed?: number;
  fraction?: number;
  open?: number;
  pressed?: boolean;
  hoverSeek?: boolean;
  dragging?: boolean;
  arrow?: boolean;
  opacity?: number;
  color?: RGB;
  foreground?: 'black' | 'white';
  style?: React.CSSProperties;
};

export const Panel: React.FC<Props> = ({
  track,
  previous,
  change = 1,
  playing = true,
  elapsed = track.elapsed,
  fraction,
  open = 1,
  pressed = false,
  hoverSeek = false,
  dragging = false,
  arrow = true,
  opacity = 1,
  color,
  foreground,
  style,
}) => {
  const surface = color ?? track.cover.color;
  const tone = foreground ?? track.cover.foreground;
  const text = tone === 'black' ? '#101012' : '#FFFFFF';
  const secondary = tone === 'black' ? 'rgba(16,16,18,0.72)' : 'rgba(255,255,255,0.74)';
  const soft = tone === 'black' ? 'rgba(16,16,18,0.24)' : 'rgba(255,255,255,0.24)';
  const strong = tone === 'black' ? 'rgba(16,16,18,0.82)' : 'rgba(255,255,255,0.84)';
  const total = arrowoffset(arrow);
  const drop = tone === 'black' ? 0.16 : 0.26;
  const radius = arrow ? 16 : 20;
  const transition = clamp(change);
  const titleOut = clamp(transition * 2.5);
  const titleIn = clamp((transition - 0.5) * 2.5);
  const shownElapsed = fraction !== undefined ? fraction * track.duration : elapsed;
  const ratio = clamp(fraction ?? shownElapsed / Math.max(1, track.duration));
  const scale = 0.52 + 0.48 * clamp(open);
  const glass =
    tone === 'white'
      ? {
          background:
            'linear-gradient(155deg, rgba(255,255,255,0.20) 0%, rgba(255,255,255,0.075) 48%, rgba(255,255,255,0.04) 100%)',
          border: '0.8px solid rgba(255,255,255,0.24)',
          boxShadow:
            'inset 0 1px 1px rgba(255,255,255,0.30), inset 0 -1px 1px rgba(0,0,0,0.12), 0 2px 6px rgba(0,0,0,0.18)',
        }
      : {
          background: 'rgba(16,16,18,0.075)',
          border: '0.8px solid rgba(16,16,18,0.09)',
          boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.16), 0 1px 2px rgba(0,0,0,0.08)',
        };

  return (
    <div
      style={{
        position: 'relative',
        width: PANEL_WIDTH,
        height: arrow ? PANEL_HEIGHT : PANEL_BODY,
        opacity: opacity * clamp(open * 1.6),
        transform: `scale(${scale}) translateY(${(1 - clamp(open)) * -3}px)`,
        transformOrigin: arrow ? '114px 1px' : '50% 0%',
        ...style,
      }}
    >
      <svg
        width={PANEL_WIDTH}
        height={arrow ? PANEL_HEIGHT : PANEL_BODY}
        viewBox={`0 0 ${PANEL_WIDTH} ${arrow ? PANEL_HEIGHT : PANEL_BODY}`}
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'visible',
          filter: `drop-shadow(0 3px 6px rgba(0,0,0,${drop * 0.55})) drop-shadow(0 10px 24px rgba(0,0,0,${drop * 0.5}))`,
        }}
      >
        <path d={outlinePath(arrow)} fill={rgb(surface)} />
      </svg>

      <div
        style={{
          position: 'absolute',
          left: 14,
          top: total + 14,
          width: 200,
          height: PANEL_BODY - total - 28,
          display: 'flex',
          flexDirection: 'column',
          fontFamily: FONT,
          color: text,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 200,
            height: 200,
            borderRadius: 10,
            overflow: 'hidden',
            boxShadow: '0 4px 10px rgba(0,0,0,0.20)',
            background: rgb(mix(surface, { r: 0, g: 0, b: 0 }, 0.2)),
            flex: '0 0 auto',
          }}
        >
          {previous && transition < 1 ? (
            <Img
              src={staticFile(coverFile(previous.cover))}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: 1 - transition,
                transform: `scale(${1 + 0.02 * transition})`,
                filter: `blur(${2 * transition}px)`,
              }}
            />
          ) : null}
          <Img
            src={staticFile(coverFile(track.cover))}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: previous ? transition : 1,
              transform: `scale(${1.02 - 0.02 * (previous ? transition : 1)})`,
              filter: previous ? `blur(${2 * (1 - transition)}px)` : undefined,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 10,
              border: '0.6px solid rgba(255,255,255,0.16)',
              boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.08)',
              pointerEvents: 'none',
            }}
          />
        </div>

        <div style={{ position: 'relative', height: 38, marginTop: 12, flex: '0 0 auto' }}>
          {previous && transition < 1 ? (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                opacity: 1 - titleOut,
                transform: `translateY(${-4 * transition}px)`,
              }}
            >
              <TitleBlock track={previous} text={text} secondary={secondary} />
            </div>
          ) : null}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: previous ? titleIn : 1,
              transform: `translateY(${previous ? 4 * (1 - titleIn) : 0}px)`,
            }}
          >
            <TitleBlock track={track} text={text} secondary={secondary} />
          </div>
        </div>

        <div style={{ marginTop: 8, flex: '0 0 auto' }}>
          <div style={{ position: 'relative', height: 3, width: 200 }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 2, background: soft }} />
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                height: 3,
                width: 200 * ratio,
                borderRadius: 2,
                background: strong,
              }}
            />
            {hoverSeek || dragging ? (
              <div
                style={{
                  position: 'absolute',
                  left: 200 * ratio - 3.5,
                  top: -2,
                  width: 7,
                  height: 7,
                  borderRadius: 4,
                  background: text,
                  boxShadow: '0 1px 2px rgba(0,0,0,0.20)',
                }}
              />
            ) : null}
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 6,
              fontFamily: MONO,
              fontSize: 10,
              fontWeight: 500,
              letterSpacing: '0.005em',
              color: secondary,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <span>{formatTime(shownElapsed)}</span>
            <span>{formatTime(track.duration)}</span>
          </div>
        </div>

        <div
          style={{
            marginTop: 4,
            height: 42,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
          }}
        >
          <Transport symbol={<PreviousIcon size={16} color={text} />} />
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              display: 'grid',
              placeItems: 'center',
              transform: `scale(${pressed ? 0.93 : 1})`,
              opacity: pressed ? 0.82 : 1,
              ...glass,
            }}
          >
            {playing ? <PauseIcon size={19} color={text} /> : <PlayIcon size={19} color={text} style={{ marginLeft: 2 }} />}
          </div>
          <Transport symbol={<NextIcon size={16} color={text} />} />
        </div>
      </div>
    </div>
  );
};

const TitleBlock: React.FC<{ track: DemoTrack; text: string; secondary: string }> = ({
  track,
  text,
  secondary,
}) => (
  <div style={{ width: 200 }}>
    <div
      style={{
        fontSize: 15,
        fontWeight: 650,
        letterSpacing: '-0.014em',
        lineHeight: '18px',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        color: text,
      }}
    >
      {track.title}
    </div>
    <div
      style={{
        marginTop: 2,
        fontSize: 12,
        fontWeight: 470,
        letterSpacing: '-0.005em',
        lineHeight: '15px',
        color: secondary,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      {track.artist}
    </div>
  </div>
);

const Transport: React.FC<{ symbol: React.ReactNode }> = ({ symbol }) => (
  <div
    style={{
      width: 34,
      height: 34,
      borderRadius: 17,
      display: 'grid',
      placeItems: 'center',
      background: 'transparent',
    }}
  >
    {symbol}
  </div>
);

function arrowoffset(arrow: boolean) {
  return arrow ? PANEL_ARROW : 0;
}

/** Panel shadow tint used by scenes for ambient light. */
export const panelGlow = (track: DemoTrack, alpha = 0.3) => rgb(track.cover.color, alpha);

export const panelInk = (track: DemoTrack) => ink(track.cover);

export const panelSecondary = (track: DemoTrack) => inkAlpha(track.cover, 0.72);
