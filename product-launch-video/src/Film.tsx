import React from 'react';
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Audio } from '@remotion/media';
import timeline from './timeline.json';
import { FontFaces } from './Fonts';
import { Hook } from './scenes/Hook';
import { Problem } from './scenes/Problem';
import { Reveal } from './scenes/Reveal';
import { Adaptive } from './scenes/Adaptive';
import { Marquee } from './scenes/Marquee';
import { ControlsScene } from './scenes/Controls';
import { Floating } from './scenes/Floating';
import { Craft } from './scenes/Craft';
import { Brand } from './scenes/Brand';
import { clamp } from './theme';

const SCENES = [
  { Component: Hook, start: 0, end: 4 },
  { Component: Problem, start: 4, end: 10 },
  { Component: Reveal, start: 10, end: 16 },
  { Component: Adaptive, start: 16, end: 22 },
  { Component: Marquee, start: 22, end: 28 },
  { Component: ControlsScene, start: 28, end: 34 },
  { Component: Floating, start: 34, end: 42 },
  { Component: Craft, start: 42, end: 48 },
  { Component: Brand, start: 48, end: 57 },
];

/** 6-frame dissolve: the new scene fades in over the outgoing one. */
const FADE = 6;

const Dissolve: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: clamp(frame / FADE) }}>{children}</AbsoluteFill>;
};

export const LaunchFilm: React.FC = () => {
  const fps = timeline.fps;
  return (
    <AbsoluteFill style={{ background: '#05060A' }}>
      <FontFaces />
      <Audio src={staticFile('audio/score.wav')} volume={1} />
      {SCENES.map(({ Component, start, end }, index) => {
        const base = Math.round((end - start) * fps);
        const last = index === SCENES.length - 1;
        return (
          <Sequence
            key={start}
            from={Math.round(start * fps)}
            durationInFrames={base + (last ? 0 : FADE)}
            name={start === 0 ? '01 Hook' : undefined}
          >
            <Dissolve>
              <Component />
            </Dissolve>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
