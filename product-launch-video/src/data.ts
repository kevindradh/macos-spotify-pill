import coversJson from './generated/covers.json';

export type RGB = { r: number; g: number; b: number };
export type CoverId = 'pagi' | 'bunga' | 'ruang' | 'laut' | 'terang' | 'meja';
export type Cover = {
  id: CoverId;
  title: string;
  artist: string;
  color: RGB;
  luminance: number;
  foreground: 'black' | 'white';
};

export const COVERS = coversJson as Cover[];

export const coverById = (id: CoverId): Cover => {
  const found = COVERS.find((cover) => cover.id === id);
  if (!found) throw new Error(`Unknown cover ${id}`);
  return found;
};

export const rgb = (color: RGB, alpha = 1) =>
  alpha >= 1
    ? `rgb(${Math.round(color.r * 255)}, ${Math.round(color.g * 255)}, ${Math.round(color.b * 255)})`
    : `rgba(${Math.round(color.r * 255)}, ${Math.round(color.g * 255)}, ${Math.round(color.b * 255)}, ${alpha})`;

export const mix = (a: RGB, b: RGB, t: number): RGB => ({
  r: a.r + (b.r - a.r) * t,
  g: a.g + (b.g - a.g) * t,
  b: a.b + (b.b - a.b) * t,
});

export const ink = (cover: Cover) => (cover.foreground === 'black' ? '#101012' : '#FFFFFF');

export const inkAlpha = (cover: Cover, alpha: number) =>
  cover.foreground === 'black' ? `rgba(16, 16, 18, ${alpha})` : `rgba(255, 255, 255, ${alpha})`;

export type DemoTrack = {
  id: string;
  cover: Cover;
  title: string;
  artist: string;
  album: string;
  duration: number;
  elapsed: number;
  pillWidth: number;
};

const track = (
  id: string,
  coverId: CoverId,
  title: string,
  artist: string,
  duration: number,
  elapsed: number,
  pillWidth: number,
): DemoTrack => ({
  id,
  cover: coverById(coverId),
  title,
  artist,
  album: coverById(coverId).title,
  duration,
  elapsed,
  pillWidth,
});

/**
 * All demo music, artists and artwork are fictional and were generated for this
 * film. No real catalogue artwork or audio is used anywhere in the production.
 */
export const TRACKS = {
  pagi: track('1', 'pagi', 'Pagi di Jendela', 'Rangkai', 214, 52, 141),
  bunga: track('2', 'bunga', 'Bunga Tidur', 'Aruna', 197, 68, 119),
  ruang: track('3', 'ruang', 'Ruang Tunggu', 'Monokrom', 241, 91, 137),
  laut: track('4', 'laut', 'Laut Dalam', 'Sagara', 228, 44, 115),
  terang: track('5', 'terang', 'Terang', 'Sore', 188, 39, 86),
  meja: track('6', 'meja', 'Meja Makan', 'Rangkai', 256, 73, 122),
  panjang: track('7', 'meja', 'Semua yang Tertinggal di Meja Makan', 'Rangkai', 301, 104, 162),
} as const;

export type TrackKey = keyof typeof TRACKS;

export const formatTime = (seconds: number) => {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};

/**
 * Accent colour for type. Light covers use their dominant colour directly;
 * dark covers are lifted to a readable tint while keeping their hue.
 */
export const accentColor = (color: RGB, foreground: 'black' | 'white'): RGB => {
  if (foreground === 'black') return color;
  const max = Math.max(color.r, color.g, color.b) || 1;
  const saturated = { r: color.r / max, g: color.g / max, b: color.b / max };
  return mix(saturated, { r: 1, g: 1, b: 1 }, 0.45);
};

export const accentFor = (cover: Cover) => rgb(accentColor(cover.color, cover.foreground));

export const WALLPAPER = 'wallpaper.png';
export const SCORE = 'audio/score.wav';

/** Right edge of the status-item cluster in the 1920-wide world. */
export const MENU_PILL_RIGHT = 1650;
export const pillCenter = (track: Pick<DemoTrack, 'pillWidth'>) =>
  MENU_PILL_RIGHT - track.pillWidth / 2;
/** Panel body is 228 wide with its arrow at 114, so this centres the arrow. */
export const panelLeftFor = (track: Pick<DemoTrack, 'pillWidth'>) =>
  pillCenter(track) - 114;

export const coverFile = (cover: Cover) => `covers/${cover.id}.png`;
