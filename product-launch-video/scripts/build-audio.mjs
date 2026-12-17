#!/usr/bin/env node
/**
 * Original instrumental score for the Playing Now launch film.
 * Everything is synthesized from scratch at 48 kHz / 16-bit stereo:
 * warm felt piano, analog pads, sub bass, soft four-on-the-floor drums,
 * arpeggios, risers, impacts and UI sounds. No samples, no third-party music.
 *
 * Composition is locked to 120 BPM so every cut lands on the beat grid.
 * The visual timeline lives in src/timeline.json and uses the same seconds.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const timeline = JSON.parse(await readFile(path.join(root, 'src/timeline.json'), 'utf8'));

const SR = 48000;
const DURATION = timeline.durationInFrames / timeline.fps;
const N = Math.round(SR * DURATION);
const TAU = Math.PI * 2;

const dryL = new Float32Array(N);
const dryR = new Float32Array(N);
const sendL = new Float32Array(N);
const sendR = new Float32Array(N);
const arpL = new Float32Array(N);
const arpR = new Float32Array(N);
const duck = new Float32Array(N).fill(1);

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const midi = (note) => 440 * 2 ** ((note - 69) / 12);
const pan = (value) => [Math.cos((value + 1) * Math.PI / 4), Math.sin((value + 1) * Math.PI / 4)];

function mix(index, l, r, send = 0) {
  if (index < 0 || index >= N) return;
  dryL[index] += l;
  dryR[index] += r;
  if (send) {
    sendL[index] += l * send;
    sendR[index] += r * send;
  }
}

/* ---------------------------------------------------------------- harmony */

const CHORDS = [
  // Ambient intro
  [0.0, 4.0, 'Am9', [45, 52, 55, 59, 64]],
  [4.0, 3.0, 'Dm9', [50, 57, 60, 64, 65]],
  [7.0, 3.0, 'Fmaj9', [41, 48, 52, 57, 60]],
  // Reveal
  [10.0, 3.0, 'Cmaj9', [48, 55, 59, 62, 64]],
  [13.0, 3.0, 'G6', [43, 50, 55, 59, 64]],
  // Adaptive colour
  [16.0, 2.0, 'Am9', [45, 52, 55, 59, 64]],
  [18.0, 2.0, 'Fmaj9', [41, 48, 52, 57, 60]],
  [20.0, 1.0, 'Cmaj9', [48, 55, 59, 62, 64]],
  [21.0, 1.0, 'G6', [43, 50, 55, 59, 64]],
  // Marquee
  [22.0, 1.5, 'Fmaj9', [41, 48, 52, 57, 60]],
  [23.5, 1.5, 'Cmaj9', [48, 55, 59, 62, 64]],
  [25.0, 1.5, 'G6', [43, 50, 55, 59, 64]],
  [26.5, 1.5, 'Am9', [45, 52, 55, 59, 64]],
  // Controls
  [28.0, 2.0, 'Dm9', [50, 57, 60, 64, 65]],
  [30.0, 2.0, 'Am9', [45, 52, 55, 59, 64]],
  [32.0, 2.0, 'Fmaj9', [41, 48, 52, 57, 60]],
  // Floating
  [34.0, 2.0, 'Cmaj9', [48, 55, 59, 62, 64]],
  [36.0, 2.0, 'G/B', [47, 50, 55, 59, 62]],
  [38.0, 2.0, 'Am9', [45, 52, 55, 59, 64]],
  [40.0, 2.0, 'Fmaj9', [41, 48, 52, 57, 60]],
  // Craft
  [42.0, 2.0, 'Fmaj9', [41, 48, 52, 57, 60]],
  [44.0, 2.0, 'G6', [43, 50, 55, 59, 64]],
  [46.0, 2.0, 'Am9', [45, 52, 55, 59, 64]],
  // Brand
  [48.0, 3.0, 'Cmaj9', [48, 55, 59, 62, 64]],
  [51.0, 2.5, 'Fmaj9', [41, 48, 52, 57, 60]],
  [53.5, 1.5, 'G6', [43, 50, 55, 59, 64]],
  [55.0, 2.2, 'Cmaj9', [48, 55, 59, 62, 64]],
];

const chordAt = (t) => CHORDS.find(([start, length]) => t >= start && t < start + length) ?? CHORDS.at(-1);

function sectionEnergy(t) {
  if (t < 4) return 0.28;
  if (t < 10) return 0.42;
  if (t < 16) return 0.74;
  if (t < 34) return 0.88;
  if (t < 42) return 0.72;
  if (t < 48) return 0.55;
  return 0.78;
}

/* ------------------------------------------------------------- instruments */

function pad() {
  for (const [start, length, _name, notes] of CHORDS) {
    const attack = start < 0.1 ? 2.4 : 0.55;
    const release = 1.9;
    const tail = Math.min(DURATION, start + length + release);
    const startIndex = Math.round(start * SR);
    const endIndex = Math.round(tail * SR);
    const n = endIndex - startIndex;
    const energy = sectionEnergy(start);
    const boost = start < 4 ? 5.2 : start < 10 ? 2.1 : start >= 48 ? 1.9 : 1;
    notes.forEach((note, voice) => {
      const frequency = midi(note);
      const detune = 1 + (voice % 2 === 0 ? 0.0032 : -0.0024);
      const level = 0.031 * energy * boost * (voice === 0 ? 1.18 : voice > 3 ? 0.65 : 1);
      const [gl, gr] = pan((-0.48 + voice * 0.24) * 0.75);
      let phaseA = Math.random();
      let phaseB = Math.random();
      let lpL = 0;
      let lpR = 0;
      for (let i = 0; i < n; i++) {
        const t = i / SR;
        const local = i / n;
        const attackGain = clamp(t / attack, 0, 1);
        const releaseGain = t < length ? 1 : clamp(1 - (t - length) / release, 0, 1);
        const envelope = attackGain * releaseGain;
        if (envelope <= 0.0001) continue;
        const wobble = 0.86 + 0.14 * Math.sin(TAU * (0.07 + voice * 0.011) * (start + t) + voice);
        phaseA = (phaseA + (frequency * detune) / SR) % 1;
        phaseB = (phaseB + (frequency * (2 - detune)) / SR) % 1;
        const sawA = 2 * phaseA - 1;
        const sawB = 2 * phaseB - 1;
        const fundamental = Math.sin(TAU * phaseA);
        const rawL = sawA * 0.42 + fundamental * 0.58;
        const rawR = sawB * 0.42 + Math.sin(TAU * phaseB) * 0.58;
        const coefficient = 0.055 + energy * 0.035;
        lpL += (rawL - lpL) * coefficient;
        lpR += (rawR - lpR) * coefficient;
        const gain = level * envelope * wobble;
        mix(startIndex + i, lpL * gain * gl, lpR * gain * gr, 0.42);
      }
    });
  }
}

function bass() {
  for (const [start, length, , notes] of CHORDS) {
    if (start < 4 || start >= 48) continue;
    const root = notes[0] - 12;
    const fifth = root + 7;
    const pattern = [root, root, fifth, root, root, fifth, root, root + 12];
    const step = 0.5;
    const energy = sectionEnergy(start);
    for (let stepIndex = 0; stepIndex < Math.ceil(length / step); stepIndex++) {
      const at = start + stepIndex * step;
      const frequency = midi(pattern[stepIndex % pattern.length]);
      const duration = step * 0.92;
      const startIndex = Math.round(at * SR);
      const n = Math.round(duration * SR);
      let phase = 0;
      let lp = 0;
      for (let i = 0; i < n; i++) {
        const t = i / SR;
        const envelope = Math.min(1, t / 0.008) * Math.exp(-t * 3.4) * (1 - Math.exp(-t * 40));
        phase = (phase + frequency / SR) % 1;
        const raw = Math.sin(TAU * phase) + 0.22 * Math.sin(TAU * phase * 2);
        lp += (raw - lp) * 0.18;
        const gain = 0.115 * energy * envelope * duck[startIndex + i];
        mix(startIndex + i, lp * gain, lp * gain, 0.02);
      }
    }
  }
}

function feltPiano() {
  // A small motif rather than a constant lead. Times are musical landmarks.
  const motif = [
    [0.35, 57, 0.2], [0.9, 76, 0.5], [1.4, 52, 0.16], [1.7, 71, 0.38], [2.5, 67, 0.34], [3.2, 64, 0.3],
    [4.6, 69, 0.3], [5.5, 72, 0.26], [7.4, 65, 0.34], [8.4, 69, 0.28],
    [10.6, 72, 0.55], [11.2, 67, 0.4], [11.9, 64, 0.34],
    [16.7, 69, 0.4], [17.3, 72, 0.32], [18.7, 65, 0.38], [19.3, 69, 0.3],
    [20.7, 72, 0.36], [21.3, 76, 0.3], [22.7, 69, 0.34], [24.3, 67, 0.3],
    [26.0, 72, 0.32], [27.1, 69, 0.28], [28.8, 74, 0.4], [30.7, 69, 0.34],
    [32.7, 72, 0.3], [34.8, 76, 0.46], [35.5, 72, 0.34], [36.8, 74, 0.32],
    [38.8, 72, 0.3], [40.8, 69, 0.32], [42.7, 69, 0.35], [43.4, 72, 0.3],
    [44.7, 74, 0.3], [46.8, 69, 0.28], [48.7, 76, 0.52], [49.4, 72, 0.4],
    [50.4, 79, 0.34], [52.7, 76, 0.3], [55.2, 72, 0.34], [56.0, 76, 0.24],
  ];
  for (const [at, note, velocity] of motif) {
    if (at >= DURATION - 0.2) continue;
    const frequency = midi(note);
    const duration = 3.4;
    const startIndex = Math.round(at * SR);
    const n = Math.round(duration * SR);
    const [gl, gr] = pan(-0.08);
    let lpL = 0;
    let lpR = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const envelope = Math.min(1, t / 0.006) * Math.exp(-t * (1.55 - velocity * 0.9));
      if (envelope < 0.0002) break;
      const detune = 1 + Math.sin(t * 0.7) * 0.0004;
      let tone = 0;
      for (let harmonic = 1; harmonic <= 7; harmonic++) {
        const decay = Math.exp(-t * harmonic * 0.28);
        const amplitude = (1 / harmonic ** 1.65) * (harmonic % 2 === 0 ? 0.72 : 1);
        tone += Math.sin(TAU * frequency * harmonic * detune * t + harmonic * 0.3) * amplitude * decay;
      }
      const knock = Math.sin(TAU * 90 * t) * Math.exp(-t * 30) * 0.12;
      const raw = (tone + knock) * velocity * 0.115;
      lpL += (raw - lpL) * 0.24;
      lpR += (raw * 0.98 - lpR) * 0.24;
      mix(startIndex + i, lpL * gl, lpR * gr, 0.5);
    }
  }
}

function arpeggio() {
  const pattern = [0, 2, 1, 3, 2, 4, 3, 1];
  let counter = 0;
  for (let at = 16; at < 48; at += 0.25) {
    const [start, , , notes] = chordAt(at);
    if (at - start < 0.01) counter = 0;
    const tone = notes[pattern[counter % pattern.length] % notes.length] + 12;
    const frequency = midi(tone);
    const accent = counter % 4 === 0 ? 1 : counter % 2 === 0 ? 0.72 : 0.52;
    const duration = 0.7;
    const startIndex = Math.round(at * SR);
    const n = Math.round(duration * SR);
    const [gl, gr] = pan(counter % 2 === 0 ? -0.42 : 0.42);
    let phase = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const envelope = Math.min(1, t / 0.004) * Math.exp(-t * 7.5);
      phase = (phase + frequency / SR) % 1;
      const toneOut = Math.sin(TAU * phase) * 0.7 + Math.sin(TAU * phase * 2.01) * 0.2;
      const value = toneOut * envelope * accent * 0.032 * (0.8 + 0.2 * duck[startIndex + i]);
      mix(startIndex + i, value * gl, value * gr, 0);
      arpL[startIndex + i] += value * gl;
      arpR[startIndex + i] += value * gr;
    }
    counter += 1;
  }
}

function drums() {
  // Kick: soft, rounded, sidechains the pads and bass.
  for (let at = 10; at < 57; at += 0.5) {
    let level = 0.3;
    if (at < 16) level = 0.19;
    else if (at < 22) level = 0.27;
    else if (at < 34) level = 0.29;
    else if (at < 42) level = 0.24;
    else if (at < 48) level = 0.18;
    else level = at < 52 ? 0.1 : 0;
    if (level === 0) continue;
    const startIndex = Math.round(at * SR);
    const n = Math.round(0.52 * SR);
    let phase = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const frequency = 42 + 86 * Math.exp(-t * 28);
      phase += frequency / SR;
      const body = Math.sin(TAU * phase) * Math.exp(-t * 6.2);
      const click = (Math.random() * 2 - 1) * Math.exp(-t * 180) * 0.12;
      const value = (body + click) * level;
      mix(startIndex + i, value, value, 0);
      const duckAmount = Math.min(0.32, level * 1.2) * Math.exp(-t * 11);
      const target = startIndex + i;
      if (target < N) duck[target] = Math.min(duck[target], 1 - duckAmount);
    }
  }

  // Hats and shakers, alternating stereo position.
  for (let at = 10; at < 48; at += 0.25) {
    const offbeat = Math.abs((at / 0.25) % 2) < 0.01;
    const open = offbeat && at >= 34 && Math.abs((at / 0.5) % 2) > 0.01;
    const duration = open ? 0.3 : offbeat ? 0.1 : 0.055;
    const startIndex = Math.round(at * SR);
    const n = Math.round(duration * SR);
    const [gl, gr] = pan(offbeat ? 0.3 : -0.26);
    let previous = 0;
    let lp = 0;
    const level = (open ? 0.036 : offbeat ? 0.032 : 0.02) * (at < 16 ? 0.6 : 1);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const noise = Math.random() * 2 - 1;
      const high = noise - previous;
      previous = noise;
      lp += (high - lp) * 0.42;
      const envelope = Math.exp(-t * (open ? 17 : 55));
      const value = lp * envelope * level;
      mix(startIndex + i, value * gl, value * gr, 0.06);
    }
  }

  // Clap / rim on the backbeat.
  for (let at = 16.5; at < 48; at += 1.0) {
    const startIndex = Math.round(at * SR);
    const n = Math.round(0.3 * SR);
    const level = at < 28 ? 0.075 : at < 42 ? 0.065 : 0.04;
    let lp = 0;
    let previous = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const burst = [0, 0.008, 0.02].reduce((sum, offset) => {
        const local = t - offset;
        return sum + (local >= 0 ? Math.exp(-local * 46) : 0);
      }, 0);
      const noise = Math.random() * 2 - 1;
      const high = noise - previous;
      previous = noise;
      lp += (high - lp) * 0.28;
      const tone = Math.sin(TAU * 186 * t) * Math.exp(-t * 26) * 0.22;
      const value = (lp * burst + tone) * level * 0.55;
      mix(startIndex + i, value * 0.92, value, 0.24);
    }
  }
}

/* ------------------------------------------------------------ sound design */

function whoosh(at, gain = 0.16, direction = 1) {
  const length = 0.75;
  const startIndex = Math.round((at - length * 0.52) * SR);
  const n = Math.round(length * SR);
  let lp = 0;
  let lp2 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const progress = i / n;
    const envelope = Math.sin(Math.PI * clamp(progress, 0, 1)) ** 1.7;
    const noise = Math.random() * 2 - 1;
    const coefficient = 0.01 + 0.24 * Math.sin(Math.PI * progress);
    lp += (noise - lp) * coefficient;
    lp2 += (lp - lp2) * 0.11;
    const width = Math.sin(Math.PI * progress) * 0.8 * direction;
    const [gl, gr] = pan(width);
    const value = lp2 * envelope * gain;
    mix(startIndex + i, value * gl, value * gr, 0.3);
  }
}

function riser(at, gain = 0.14) {
  const length = 1.6;
  const startIndex = Math.round(at * SR);
  const n = Math.round(length * SR);
  let lp = 0;
  let hp = 0;
  for (let i = 0; i < n; i++) {
    const progress = i / n;
    const noise = Math.random() * 2 - 1;
    const coefficient = 0.02 + 0.5 * progress ** 2;
    lp += (noise - lp) * coefficient;
    hp += (lp - hp) * 0.04;
    const envelope = progress ** 2.4 * (i > n - 240 ? (n - i) / 240 : 1);
    const value = (lp - hp) * envelope * gain;
    mix(startIndex + i, value * 0.9, value * 1.1, 0.32);
  }
}

function impact(at, gain = 0.5) {
  const startIndex = Math.round(at * SR);
  const n = Math.round(1.7 * SR);
  let phase = 0;
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const frequency = 32 + 54 * Math.exp(-t * 9);
    phase += frequency / SR;
    const boom = Math.sin(TAU * phase) * Math.exp(-t * 2.3) * 0.9;
    const noise = Math.random() * 2 - 1;
    lp += (noise - lp) * 0.02;
    const air = lp * Math.exp(-t * 5.5) * 0.5;
    const value = (boom + air) * gain;
    mix(startIndex + i, value, value, 0.1);
  }
}

function uiSound(at, kind) {
  const settings = {
    open: [1318.5, 1975.5, 0.055, 0.05],
    switch: [880, 1318.5, 0.045, 0.032],
    next: [1174.7, 1568, 0.05, 0.04],
    toggle: [987.8, 1479.9, 0.06, 0.045],
    seek: [1568, 2093, 0.03, 0.026],
    morph: [659.3, 987.8, 0.075, 0.042],
    drag: [1046.5, 1568, 0.028, 0.02],
    dock: [783.99, 1174.7, 0.09, 0.05],
  }[kind] ?? [1000, 1500, 0.04, 0.03];
  const [f1, f2, length, level] = settings;
  const startIndex = Math.round(at * SR);
  const n = Math.round(length * SR);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const envelope = Math.exp(-t * 60) * Math.min(1, t / 0.002);
    const value = (Math.sin(TAU * f1 * t) * 0.55 + Math.sin(TAU * f2 * t) * 0.25) * envelope * level;
    mix(startIndex + i, value, value, 0.18);
  }
}

function shimmer() {
  const notes = [84, 88, 91, 95];
  for (const note of notes) {
    const frequency = midi(note);
    const start = 48;
    const length = 8.4;
    const startIndex = Math.round(start * SR);
    const n = Math.round(length * SR);
    let phase = Math.random();
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const envelope = clamp(t / 2.2, 0, 1) * clamp((length - t) / 2.6, 0, 1);
      phase = (phase + frequency / SR) % 1;
      const tremolo = 0.72 + 0.28 * Math.sin(TAU * (0.35 + notes.indexOf(note) * 0.07) * t);
      const value = Math.sin(TAU * phase) * envelope * tremolo * 0.019;
      const [gl, gr] = pan(-0.5 + notes.indexOf(note) * 0.33);
      mix(startIndex + i, value * gl, value * gr, 0.6);
    }
  }
}

/* ---------------------------------------------------------------- reverb */

function reverb(inputL, inputR, outputL, outputR) {
  const combs = [
    [1557, 0.79], [1617, 0.77], [1491, 0.76], [1422, 0.74],
    [1277, 0.72], [1356, 0.71],
  ];
  const allpass = [[225, 0.5], [556, 0.5]];
  const buffersL = combs.map(([delay]) => new Float32Array(delay));
  const buffersR = combs.map(([delay]) => new Float32Array(delay));
  const indexesL = combs.map(() => 0);
  const indexesR = combs.map(() => 0);
  const dampL = combs.map(() => 0);
  const dampR = combs.map(() => 0);
  const apL = allpass.map(([delay]) => new Float32Array(delay));
  const apR = allpass.map(([delay]) => new Float32Array(delay));
  const apIndexL = allpass.map(() => 0);
  const apIndexR = allpass.map(() => 0);
  const preDelay = 720;
  const preL = new Float32Array(preDelay);
  const preR = new Float32Array(preDelay);
  let preIndex = 0;

  for (let i = 0; i < N; i++) {
    const inL = preL[preIndex];
    const inR = preR[preIndex];
    preL[preIndex] = inputL[i];
    preR[preIndex] = inputR[i];
    preIndex = (preIndex + 1) % preDelay;

    let sumL = 0;
    let sumR = 0;
    for (let c = 0; c < combs.length; c++) {
      const [delay, feedback] = combs[c];
      const bufferL = buffersL[c];
      const bufferR = buffersR[c];
      const indexL = indexesL[c];
      const indexR = indexesR[c];
      const readL = bufferL[indexL];
      const readR = bufferR[indexR];
      dampL[c] += (readL - dampL[c]) * 0.36;
      dampR[c] += (readR - dampR[c]) * 0.36;
      bufferL[indexL] = inL + dampL[c] * feedback;
      bufferR[indexR] = inR + dampR[c] * feedback;
      indexesL[c] = (indexL + 1) % delay;
      indexesR[c] = (indexR + 1) % delay;
      sumL += readL * (c % 2 === 0 ? 1 : -0.7);
      sumR += readR * (c % 2 === 0 ? -0.7 : 1);
    }
    for (let a = 0; a < allpass.length; a++) {
      const [delay, gain] = allpass[a];
      const bufferL = apL[a];
      const bufferR = apR[a];
      const readL = bufferL[apIndexL[a]];
      const readR = bufferR[apIndexR[a]];
      const outL = -sumL + readL;
      const outR = -sumR + readR;
      bufferL[apIndexL[a]] = sumL + readL * gain;
      bufferR[apIndexR[a]] = sumR + readR * gain;
      apIndexL[a] = (apIndexL[a] + 1) % delay;
      apIndexR[a] = (apIndexR[a] + 1) % delay;
      sumL = outL;
      sumR = outR;
    }
    outputL[i] += sumL * 0.34;
    outputR[i] += sumR * 0.34;
  }
}

function pingPongDelay(inputL, inputR) {
  const delay = Math.round(0.375 * SR);
  const bufferL = new Float32Array(delay);
  const bufferR = new Float32Array(delay);
  let index = 0;
  for (let i = 0; i < N; i++) {
    const read = bufferL[index];
    const readR = bufferR[index];
    bufferL[index] = inputL[i] + readR * 0.34;
    bufferR[index] = inputR[i] * 0.3 + read * 0.34;
    index = (index + 1) % delay;
    dryL[i] += read * 0.22;
    dryR[i] += readR * 0.22;
  }
}


function introDrone() {
  const roots = [[0, 4, 33], [4, 3, 38], [7, 3, 41]];
  for (const [start, length, note] of roots) {
    const frequency = midi(note);
    const duration = length + 0.8;
    const startIndex = Math.round(start * SR);
    const n = Math.round(duration * SR);
    let phase = 0;
    let phase2 = 0.25;
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const envelope = Math.min(1, t / 1.4) * clamp((duration - t) / 1.2, 0, 1);
      phase = (phase + frequency / SR) % 1;
      phase2 = (phase2 + (frequency * 1.004) / SR) % 1;
      const raw = Math.sin(TAU * phase) * 0.7 + Math.sin(TAU * phase2) * 0.3;
      lp += (raw - lp) * 0.08;
      const value = lp * envelope * 0.062;
      mix(startIndex + i, value, value, 0.12);
    }
  }
}

function finalBass() {
  const notes = [[48, 3.0, 36], [51, 2.5, 41], [53.5, 1.5, 43], [55, 2.2, 36]];
  for (const [start, length, note] of notes) {
    const frequency = midi(note);
    const duration = length + 1.4;
    const startIndex = Math.round(start * SR);
    const n = Math.round(duration * SR);
    let phase = 0;
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const envelope = Math.min(1, t / 0.05) * Math.exp(-t * 0.9) * clamp((duration - t) / 1.2, 0, 1);
      phase = (phase + frequency / SR) % 1;
      const raw = Math.sin(TAU * phase) + 0.16 * Math.sin(TAU * phase * 2);
      lp += (raw - lp) * 0.16;
      const value = lp * envelope * 0.13;
      mix(startIndex + i, value, value, 0.02);
    }
  }
}

function heartbeat() {
  for (let at = 4.4; at < 10; at += 1.0) {
    const startIndex = Math.round(at * SR);
    const n = Math.round(0.45 * SR);
    let phase = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const frequency = 40 + 70 * Math.exp(-t * 30);
      phase += frequency / SR;
      const value = Math.sin(TAU * phase) * Math.exp(-t * 7.5) * 0.14;
      mix(startIndex + i, value, value, 0);
      if (startIndex + i < N) duck[startIndex + i] = Math.min(duck[startIndex + i], 1 - 0.14 * Math.exp(-t * 12));
    }
  }
}

/* -------------------------------------------------------------- assemble */

console.time('synth');
pad();
bass();
introDrone();
finalBass();
heartbeat();
feltPiano();
arpeggio();
drums();
shimmer();
pingPongDelay(arpL, arpR);

for (const at of timeline.cues.whooshes) whoosh(at, at === 10 || at === 48 ? 0.13 : 0.105, at % 2 === 0 ? 1 : -1);
for (const at of timeline.cues.risers) riser(at);
for (const at of timeline.cues.impacts) impact(at, at === 48 ? 0.44 : 0.36);
for (const cue of timeline.cues.ui) uiSound(cue.at, cue.kind);

const wetL = new Float32Array(N);
const wetR = new Float32Array(N);
reverb(sendL, sendR, wetL, wetR);

const masterL = new Float32Array(N);
const masterR = new Float32Array(N);
let peak = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const fadeIn = clamp(t / 0.5, 0, 1);
  const fadeOut = clamp((DURATION - t) / 2.6, 0, 1);
  const l = (dryL[i] + wetL[i] * 0.9) * fadeIn * fadeOut;
  const r = (dryR[i] + wetR[i] * 0.9) * fadeIn * fadeOut;
  const softL = Math.tanh(l * 1.05) / Math.tanh(1.05);
  const softR = Math.tanh(r * 1.05) / Math.tanh(1.05);
  masterL[i] = softL;
  masterR[i] = softR;
  peak = Math.max(peak, Math.abs(softL), Math.abs(softR));
}
const normalise = 0.89 / Math.max(0.0001, peak);
let energy = 0;
for (let i = 0; i < N; i++) {
  masterL[i] *= normalise;
  masterR[i] *= normalise;
  energy += masterL[i] ** 2 + masterR[i] ** 2;
}
const rms = Math.sqrt(energy / (N * 2));
console.timeEnd('synth');
console.log(`duration ${DURATION.toFixed(2)}s · peak ${(20 * Math.log10(0.89)).toFixed(2)} dBFS · RMS ${(20 * Math.log10(rms)).toFixed(2)} dBFS`);

// 16-bit PCM with TPDF dither.
const bytes = new Uint8Array(44 + N * 4);
const view = new DataView(bytes.buffer);
const writeString = (offset, text) => { for (let i = 0; i < text.length; i++) bytes[offset + i] = text.charCodeAt(i); };
writeString(0, 'RIFF');
view.setUint32(4, 36 + N * 4, true);
writeString(8, 'WAVE');
writeString(12, 'fmt ');
view.setUint32(16, 16, true);
view.setUint16(20, 1, true);
view.setUint16(22, 2, true);
view.setUint32(24, SR, true);
view.setUint32(28, SR * 4, true);
view.setUint16(32, 4, true);
view.setUint16(34, 16, true);
writeString(36, 'data');
view.setUint32(40, N * 4, true);
let offset = 44;
for (let i = 0; i < N; i++) {
  for (const value of [masterL[i], masterR[i]]) {
    const dither = (Math.random() - Math.random()) / 32768;
    const sample = clamp(value + dither, -1, 1);
    view.setInt16(offset, Math.round(sample * 32767), true);
    offset += 2;
  }
}
await mkdir(path.join(root, 'public/audio'), { recursive: true });
await writeFile(path.join(root, 'public/audio/score.wav'), bytes);
console.log('wrote public/audio/score.wav');
