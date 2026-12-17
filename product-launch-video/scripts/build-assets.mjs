#!/usr/bin/env node
/**
 * Builds every raster asset for the launch film from code:
 *  - six original 1200×1200 album covers
 *  - a 2560×1440 desktop wallpaper
 *  - extracted dominant swatches using the same histogram as AlbumSwatch.swift
 *
 * No third-party artwork, photography or trademarks are used.
 */
import { chromium } from 'playwright-core';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const publicDir = path.join(root, 'public');
const coversDir = path.join(publicDir, 'covers');
const generatedDir = path.join(root, 'src', 'generated');
const inter = await readFile(path.join(publicDir, 'fonts', 'inter-var.woff2'));

const fontCss = `
@font-face {
  font-family: 'InterFilm';
  src: url('data:font/woff2;base64,${inter.toString('base64')}') format('woff2');
  font-weight: 100 900;
  font-style: normal;
}
`;

const grain = `
  <svg class="grain" viewBox="0 0 1200 1200" preserveAspectRatio="none" aria-hidden="true">
    <filter id="grainFilter">
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    <rect width="1200" height="1200" filter="url(#grainFilter)" opacity="0.55"/>
  </svg>`;

const baseCss = `
  * { box-sizing: border-box; }
  html, body { margin: 0; width: 1200px; height: 1200px; overflow: hidden; }
  body { font-family: 'InterFilm', -apple-system, sans-serif; }
  .cover { position: relative; width: 1200px; height: 1200px; overflow: hidden; }
  .grain { position: absolute; inset: 0; width: 100%; height: 100%; mix-blend-mode: soft-light; opacity: .5; }
  .meta { position: absolute; left: 72px; right: 72px; display: flex; justify-content: space-between;
          font-size: 21px; font-weight: 560; letter-spacing: .22em; text-transform: uppercase; }
  .artist { top: 62px; }
  .index { top: 62px; text-align: right; opacity: .62; }
  .title { position: absolute; left: 72px; bottom: 68px; font-size: 58px; font-weight: 560;
           letter-spacing: -.035em; line-height: .98; max-width: 900px; }
  .sub { position: absolute; left: 72px; bottom: 38px; font-size: 19px; font-weight: 450;
         letter-spacing: .18em; text-transform: uppercase; opacity: .58; }
`;

const covers = [
  {
    id: 'pagi',
    title: 'Pagi di Jendela',
    artist: 'Rangkai',
    fg: '#2A241E',
    sub: 'Enam lagu untuk pagi',
    body: `
      <div class="cover" style="background:
        radial-gradient(120% 90% at 18% 8%, #F8F1E4 0%, #EFE5D4 48%, #E3D4BE 100%);">
        <div style="position:absolute; inset:0; background:
          linear-gradient(112deg, rgba(255,255,255,.0) 42%, rgba(255,245,225,.55) 50%, rgba(255,255,255,0) 58%);"></div>
        <div style="position:absolute; left:118px; top:150px; width:640px; height:760px;
          background:linear-gradient(180deg, rgba(245,206,157,.78), rgba(236,178,123,.28) 55%, rgba(255,255,255,.06));
          border:1.5px solid rgba(63,49,35,.38); transform:rotate(-3.5deg); backdrop-filter:blur(2px);"></div>
        <div style="position:absolute; left:792px; top:150px; width:296px; height:760px;
          background:linear-gradient(180deg, rgba(255,255,255,.30), rgba(238,215,181,.10));
          border:1.5px solid rgba(63,49,35,.28); transform:rotate(-3.5deg);"></div>
        <div style="position:absolute; left:840px; top:300px; width:138px; height:138px; border-radius:50%;
          background:radial-gradient(circle at 38% 34%, #F3A15F, #D96A32 70%, #B14B22 100%);
          box-shadow:0 0 90px 18px rgba(236,150,84,.32);"></div>
        <div style="position:absolute; left:118px; top:980px; width:970px; height:1.5px; background:rgba(50,39,29,.42);"></div>
        <div style="position:absolute; left:120px; top:186px; width:2px; height:690px; background:rgba(255,255,255,.55);"></div>
        <div style="position:absolute; left:112px; top:912px; width:52px; height:52px; border:1.5px solid rgba(50,39,29,.55); border-radius:50%;"></div>
        ${grain}
      </div>`,
    meta: { color: '#2A241E' },
  },
  {
    id: 'bunga',
    title: 'Bunga Tidur',
    artist: 'Aruna',
    fg: '#FFF7FB',
    sub: 'Musik untuk waktu yang lambat',
    body: `
      <div class="cover" style="background:
        radial-gradient(130% 100% at 22% 12%, #F3D8E4 0%, #DEB9D3 46%, #B392C4 100%);">
        <svg viewBox="0 0 1200 1200" style="position:absolute; inset:0; width:100%; height:100%;">
          <defs>
            <filter id="soft"><feGaussianBlur stdDeviation="26"/></filter>
            <linearGradient id="p1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#FFF3F8" stop-opacity=".92"/>
              <stop offset="1" stop-color="#E7A6C2" stop-opacity=".38"/>
            </linearGradient>
            <linearGradient id="p2" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#F6E6F7" stop-opacity=".75"/>
              <stop offset="1" stop-color="#9C7DB6" stop-opacity=".18"/>
            </linearGradient>
          </defs>
          <g filter="url(#soft)" transform="translate(640 520)">
            <ellipse rx="330" ry="185" transform="rotate(-24)" fill="url(#p1)"/>
            <ellipse rx="300" ry="160" transform="rotate(32)" fill="url(#p2)"/>
            <ellipse rx="250" ry="140" transform="rotate(96)" fill="url(#p1)" opacity=".72"/>
            <ellipse rx="205" ry="120" transform="rotate(148)" fill="url(#p2)" opacity=".66"/>
          </g>
          <g fill="none" stroke="#FFF4F8" stroke-opacity=".5" stroke-width="1.3">
            <circle cx="640" cy="540" r="284"/>
            <circle cx="640" cy="540" r="374"/>
            <path d="M210 1070 C 420 880, 780 860, 1010 1010"/>
            <path d="M180 1096 C 430 912, 790 892, 1040 1044"/>
          </g>
          <circle cx="640" cy="540" r="7" fill="#FFF9FC" opacity=".9"/>
        </svg>
        ${grain}
      </div>`,
    meta: { color: '#FFF7FB' },
  },
  {
    id: 'ruang',
    title: 'Ruang Tunggu',
    artist: 'Monokrom',
    fg: '#E9E7E2',
    sub: 'Tujuh potret tanpa kata',
    body: `
      <div class="cover" style="background:
        radial-gradient(95% 80% at 70% 26%, #232327 0%, #131316 46%, #09090B 100%);">
        <svg viewBox="0 0 1200 1200" style="position:absolute; inset:0; width:100%; height:100%;">
          <defs>
            <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#F5F3EE" stop-opacity=".88"/>
              <stop offset=".5" stop-color="#9DA0A6" stop-opacity=".22"/>
              <stop offset="1" stop-color="#F5F3EE" stop-opacity=".62"/>
            </linearGradient>
            <filter id="glow" x="-250%" y="-250%" width="600%" height="600%"><feGaussianBlur stdDeviation="22"/></filter>
          </defs>
          <ellipse cx="660" cy="520" rx="392" ry="392" fill="none" stroke="url(#ring)" stroke-width="1.6"
                   transform="rotate(-18 660 520)"/>
          <ellipse cx="660" cy="520" rx="392" ry="248" fill="none" stroke="#B9BDC6" stroke-opacity=".18"
                   stroke-width="1.2" transform="rotate(26 660 520)"/>
          <circle cx="660" cy="520" r="44" fill="#D9C4A4" opacity=".55" filter="url(#glow)"/>
          <circle cx="660" cy="520" r="15" fill="#F0E3CF"/>
          <path d="M160 900 H1040" stroke="#E9E7E2" stroke-opacity=".22" stroke-width="1"/>
          <path d="M160 930 H 760" stroke="#E9E7E2" stroke-opacity=".12" stroke-width="1"/>
        </svg>
        ${grain}
      </div>`,
    meta: { color: '#E9E7E2' },
  },
  {
    id: 'laut',
    title: 'Laut Dalam',
    artist: 'Sagara',
    fg: '#D9E8E8',
    sub: 'Rekaman dari garis pantai',
    body: `
      <div class="cover" style="background:
        linear-gradient(180deg, #04101F 0%, #071A2C 44%, #0A2634 68%, #06121D 100%);">
        <div style="position:absolute; left:0; right:0; top:580px; height:340px;
          background:radial-gradient(58% 120% at 52% 42%, rgba(76,168,163,.62), rgba(16,62,78,0) 72%);
          filter:blur(22px);"></div>
        <div style="position:absolute; left:0; right:0; top:706px; height:1.5px;
          background:linear-gradient(90deg, transparent, rgba(196,232,226,.72), transparent);"></div>
        <svg viewBox="0 0 1200 1200" style="position:absolute; inset:0; width:100%; height:100%;">
          <defs>
            <linearGradient id="moon" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#F2F8F3"/><stop offset="1" stop-color="#A9C9C4"/>
            </linearGradient>
          </defs>
          <circle cx="820" cy="252" r="86" fill="url(#moon)" opacity=".92"/>
          <circle cx="820" cy="252" r="130" fill="none" stroke="#CBE7E2" stroke-opacity=".14"/>
          <g fill="none" stroke="#7FB4B4" stroke-linecap="round">
            <path d="M60 760 C 270 730, 440 790, 620 764 S 980 720, 1150 764" stroke-opacity=".40" stroke-width="1.3"/>
            <path d="M20 800 C 250 764, 470 826, 660 796 S 1000 758, 1180 800" stroke-opacity=".28" stroke-width="1.1"/>
            <path d="M60 846 C 300 812, 500 870, 700 844 S 1020 806, 1160 848" stroke-opacity=".20" stroke-width="1"/>
            <path d="M120 900 C 340 870, 540 922, 760 898 S 1040 866, 1140 900" stroke-opacity=".13" stroke-width="1"/>
            <path d="M80 966 C 330 936, 600 986, 820 958 S 1080 928, 1180 966" stroke-opacity=".08" stroke-width="1"/>
          </g>
          <g fill="#DFF3EF" opacity=".55">
            <circle cx="332" cy="812" r="2.2"/><circle cx="486" cy="788" r="1.6"/>
            <circle cx="702" cy="826" r="1.9"/><circle cx="902" cy="792" r="1.4"/>
          </g>
        </svg>
        ${grain}
      </div>`,
    meta: { color: '#D9E8E8' },
  },
  {
    id: 'terang',
    title: 'Terang',
    artist: 'Sore',
    fg: '#FFF2E4',
    sub: 'Sembilan lagu untuk siang',
    body: `
      <div class="cover" style="background:
        radial-gradient(120% 110% at 76% 12%, #F26B27 0%, #DE3F16 46%, #B92E0F 100%);">
        <div style="position:absolute; right:-140px; top:-120px; width:760px; height:760px; border-radius:50%;
          background:radial-gradient(circle at 42% 40%, #FFD37A 0%, #F4A43C 58%, #E27B24 100%);
          box-shadow:0 0 140px 26px rgba(255,190,110,.32);"></div>
        <div style="position:absolute; right:112px; top:398px; width:600px; height:600px; border-radius:50%;
          border:1.5px solid rgba(255,240,225,.34);"></div>
        <div style="position:absolute; left:0; right:0; top:860px; height:1.5px;
          background:linear-gradient(90deg, rgba(255,240,225,.12), rgba(255,240,225,.72), rgba(255,240,225,.12));"></div>
        <div style="position:absolute; left:72px; top:300px; width:2px; height:380px; background:rgba(255,242,228,.45);"></div>
        ${grain}
      </div>`,
    meta: { color: '#FFF2E4' },
  },
  {
    id: 'meja',
    title: 'Meja Makan',
    artist: 'Rangkai',
    fg: '#2B2620',
    sub: 'Rekaman ruang keluarga',
    body: `
      <div class="cover" style="background:
        linear-gradient(180deg, #D8C8B2 0%, #C9B69B 56%, #B49E82 100%);">
        <div style="position:absolute; left:0; right:0; top:860px; height:340px;
          background:linear-gradient(180deg, #9B866D 0%, #7E6A54 100%);"></div>
        <div style="position:absolute; left:130px; top:830px; width:940px; height:1.5px; background:rgba(43,38,32,.35);"></div>
        <svg viewBox="0 0 1200 1200" style="position:absolute; inset:0; width:100%; height:100%;">
          <defs>
            <radialGradient id="plate" cx=".42" cy=".36" r=".7">
              <stop offset="0" stop-color="#F4EBDD"/><stop offset="1" stop-color="#D9CBB8"/>
            </radialGradient>
            <linearGradient id="pear" x1=".2" y1="0" x2=".8" y2="1">
              <stop offset="0" stop-color="#8D9A62"/><stop offset="1" stop-color="#5D6A3D"/>
            </linearGradient>
          </defs>
          <ellipse cx="560" cy="742" rx="300" ry="150" fill="rgba(43,38,32,.14)"/>
          <ellipse cx="560" cy="722" rx="300" ry="150" fill="url(#plate)"/>
          <ellipse cx="560" cy="722" rx="208" ry="104" fill="none" stroke="#B8A78F" stroke-width="1.4"/>
          <ellipse cx="560" cy="706" rx="118" ry="60" fill="#E6DAC6"/>
          <ellipse cx="560" cy="700" rx="66" ry="34" fill="#C98A5C"/>
          <path d="M842 700 c -20 -120 40 -190 96 -224 c 34 74 26 178 -30 224 c 24 12 34 34 30 56 h -128 c -4 -24 10 -46 32 -56 z" fill="url(#pear)"/>
          <path d="M918 478 c 4 -30 14 -48 30 -62" stroke="#4F5B34" stroke-width="5" fill="none" stroke-linecap="round"/>
          <g fill="none" stroke="#4A3F33" stroke-opacity=".55" stroke-width="1.4">
            <path d="M210 640 c 0 -96 60 -150 130 -150 s 130 54 130 150"/>
            <path d="M228 640 h 224"/>
            <path d="M250 640 c 0 66 30 104 90 104 s 90 -38 90 -104"/>
          </g>
          <path d="M1010 620 v 180" stroke="#4A3F33" stroke-opacity=".3" stroke-width="1.2"/>
          <circle cx="1010" cy="600" r="34" fill="none" stroke="#4A3F33" stroke-opacity=".35" stroke-width="1.2"/>
        </svg>
        ${grain}
      </div>`,
    meta: { color: '#2B2620' },
  },
];

const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYING_NOW_CHROMIUM_EXECUTABLE,
});

async function renderCovers() {
  await mkdir(coversDir, { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1200, height: 1200 }, deviceScaleFactor: 1 });
  for (const cover of covers) {
    await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${fontCss}${baseCss}
      .title { color: ${cover.fg}; } .meta, .sub { color: ${cover.fg}; }
      </style></head><body>${cover.body}
      <div class="meta artist" style="color:${cover.fg}">${cover.artist}</div>
      <div class="meta index" style="color:${cover.fg}">LP · 01</div>
      <div class="title" style="color:${cover.fg}">${cover.title}</div>
      <div class="sub" style="color:${cover.fg}">${cover.sub}</div>
      </body></html>`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(120);
    await page.screenshot({ path: path.join(coversDir, `${cover.id}.png`), type: 'png' });
    console.log('cover', cover.id);
  }
  await page.close();
}

async function renderWallpaper() {
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 }, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html><html><head><style>
    html,body{margin:0;width:2560px;height:1440px;overflow:hidden;background:#06070A}
    .w{position:relative;width:100%;height:100%;
      background:
        radial-gradient(70% 90% at 14% 2%, rgba(236,168,96,.34) 0%, rgba(236,168,96,0) 58%),
        radial-gradient(80% 100% at 92% 12%, rgba(66,128,132,.42) 0%, rgba(66,128,132,0) 62%),
        radial-gradient(90% 90% at 48% 108%, rgba(32,42,72,.72) 0%, rgba(10,12,20,0) 66%),
        linear-gradient(150deg, #161A26 0%, #0B0E16 46%, #08090E 100%);}
    .bloom{position:absolute; border-radius:50%; filter:blur(90px); opacity:.5}
    .b1{left:62%; top:52%; width:760px; height:760px; background:#3B7C78}
    .b2{left:8%; top:58%; width:620px; height:620px; background:#7B3B2E; opacity:.28}
    .b3{left:38%; top:-24%; width:900px; height:900px; background:#C8863F; opacity:.16}
    .grain{position:absolute;inset:0;width:100%;height:100%;mix-blend-mode:soft-light;opacity:.42}
    .vig{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 40%, transparent 42%, rgba(0,0,0,.55) 100%)}
    .line{position:absolute;left:0;right:0;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.18),transparent)}
  </style></head><body><div class="w">
    <div class="bloom b1"></div><div class="bloom b2"></div><div class="bloom b3"></div>
    <div class="vig"></div><div class="line"></div>
    <svg class="grain" viewBox="0 0 2560 1440" preserveAspectRatio="none">
      <filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/></filter>
      <rect width="2560" height="1440" filter="url(#g)" opacity=".5"/>
    </svg>
  </div></body></html>`);
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(publicDir, 'wallpaper.png'), type: 'png' });
  console.log('wallpaper');
  await page.close();
}

async function extractColors() {
  const page = await browser.newPage();
  await page.setContent('<html><body></body></html>');
  const items = [];
  for (const { id, title, artist } of covers) {
    const bytes = await readFile(path.join(coversDir, `${id}.png`));
    items.push({ id, title, artist, src: `data:image/png;base64,${bytes.toString('base64')}` });
  }
  const result = await page.evaluate(async (items) => {
    const out = [];
    for (const item of items) {
      const image = new Image();
      image.src = item.src;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = 32;
      canvas.height = 32;
      const context = canvas.getContext('2d');
      context.imageSmoothingQuality = 'medium';
      context.drawImage(image, 0, 0, 32, 32);
      const pixels = context.getImageData(0, 0, 32, 32).data;

      const hueCount = 24;
      const toneCount = 6;
      const neutralOffset = hueCount * toneCount;
      const bins = Array.from({ length: neutralOffset + toneCount }, () => ({ count: 0, r: 0, g: 0, b: 0 }));
      const hsb = (r, g, b) => {
        const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
        let h = 0;
        if (d > 0.0001) {
          if (max === r) h = (g - b) / d;
          else if (max === g) h = 2 + (b - r) / d;
          else h = 4 + (r - g) / d;
          h /= 6;
          if (h < 0) h += 1;
        }
        return [h, max <= 0 ? 0 : d / max, max];
      };
      for (let offset = 0; offset < pixels.length; offset += 4) {
        const alpha = pixels[offset + 3];
        if (alpha <= 160) continue;
        const r = pixels[offset] / alpha;
        const g = pixels[offset + 1] / alpha;
        const b = pixels[offset + 2] / alpha;
        const [hue, saturation, brightness] = hsb(r, g, b);
        const tone = brightness * (toneCount - 1);
        const lowerTone = Math.floor(tone);
        const upperTone = Math.min(lowerTone + 1, toneCount - 1);
        const neutral = saturation * brightness < 0.025;
        const add = (index) => {
          const bin = bins[index];
          bin.count += 1; bin.r += r; bin.g += g; bin.b += b;
        };
        if (neutral) {
          add(neutralOffset + lowerTone);
          if (upperTone !== lowerTone) add(neutralOffset + upperTone);
          continue;
        }
        const huePosition = hue * hueCount;
        const lowerHue = Math.floor(huePosition) % hueCount;
        const upperHue = (lowerHue + 1) % hueCount;
        add(lowerHue * toneCount + lowerTone);
        add(upperHue * toneCount + lowerTone);
        if (upperTone !== lowerTone) {
          add(lowerHue * toneCount + upperTone);
          add(upperHue * toneCount + upperTone);
        }
      }
      const best = bins.reduce((a, b) => (b.count > a.count ? b : a));
      const color = { r: best.r / best.count, g: best.g / best.count, b: best.b / best.count };
      const linear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
      const luminance = 0.2126 * linear(color.r) + 0.7152 * linear(color.g) + 0.0722 * linear(color.b);
      out.push({ id: item.id, title: item.title, artist: item.artist, color, luminance, foreground: luminance >= 0.179 ? 'black' : 'white' });
    }
    return out;
  }, items);
  await page.close();
  await mkdir(generatedDir, { recursive: true });
  await writeFile(path.join(generatedDir, 'covers.json'), JSON.stringify(result, null, 2));
  console.log(result.map((item) => `${item.id}: rgb(${(item.color.r * 255) | 0},${(item.color.g * 255) | 0},${(item.color.b * 255) | 0}) ${item.foreground}`).join('\n'));
}

await renderCovers();
await renderWallpaper();
await extractColors();
await browser.close();
console.log('assets written to public/');
