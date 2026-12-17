import { Easing, spring } from 'remotion';

export const FONT = "'InterFilm', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif";
export const SERIF = "'InstrumentSerif', 'Iowan Old Style', Georgia, serif";
export const MONO = "'SF Mono', 'Menlo', monospace";

export const clamp = (value: number, minimum = 0, maximum = 1) =>
  Math.min(maximum, Math.max(minimum, value));

export const lerp = (from: number, to: number, progress: number) =>
  from + (to - from) * clamp(progress);

export const segment = (frame: number, start: number, end: number) =>
  clamp((frame - start) / Math.max(1, end - start));

export const easeOut = Easing.bezier(0.16, 0.84, 0.24, 1);
export const easeInOut = Easing.bezier(0.45, 0, 0.22, 1);
export const easeIn = Easing.bezier(0.6, 0, 0.84, 0.4);

type SpringConfig = {
  damping?: number;
  mass?: number;
  stiffness?: number;
  overshootClamping?: boolean;
};

/** A spring that starts after `delay` local frames and settles by `duration` frames. */
export const enter = (
  frame: number,
  fps: number,
  delay = 0,
  config: SpringConfig = {},
  duration?: number,
) =>
  spring({
    frame: frame - delay,
    fps,
    config: { damping: 18, mass: 0.9, stiffness: 120, ...config },
    durationInFrames: duration,
  });

export const fadeWindow = (frame: number, duration: number, inLength = 10, outLength = 10) => {
  const outgoing = duration - frame;
  return Math.min(clamp(frame / inLength), clamp(outgoing / outLength));
};

/** Slow, deterministic camera drift so held shots never feel frozen. */
export const breathe = (frame: number, amount = 0.006, period = 240, phase = 0) =>
  1 + Math.sin((frame / period) * Math.PI * 2 + phase) * amount;
