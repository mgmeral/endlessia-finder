import type { AssetDef, Params } from '../types';
import { h2, pen, shade, skyNow } from './pixel';
import { drawText, drawTextCentered, tr } from './font';

type DrawFn = (S: ReturnType<typeof pen>, p: Params, f: number) => void;
const n = (p: Params, k: string, d = 0) => (typeof p[k] === 'number' ? (p[k] as number) : d);
const c = (p: Params, k: string, d: string) => (typeof p[k] === 'string' ? (p[k] as string) : d);

/** Wall decor: anchor = top-left corner. */
function wall(id: string, w: number, h: number, draw: DrawFn, extra: Partial<AssetDef> = {}): AssetDef {
  return {
    id,
    origin: 'top',
    size: () => ({ w, h, padL: 0 }),
    frames: () => 1,
    draw: (ctx, p, f, ax, ay) => draw(pen(ctx, ax, ay), p, f),
    ...extra,
  };
}

const SKY = {
  day: ['#7ec8f2', '#a5dcf7', '#cdeefb'],
  dusk: ['#5b4b8a', '#d9777f', '#f7b267'],
  night: ['#0b1026', '#141b3d', '#1f2a55'],
};

const windowAsset = wall('window', 36, 26, (S, p) => {
  const sky = (p.sky as keyof typeof SKY) ?? skyNow();
  const v = n(p, 'v');
  S(0, 0, 36, 26, '#e9ecef');
  const bands = SKY[sky];
  S(2, 2, 32, 22, bands[0]);
  S(2, 12, 32, 6, bands[1]);
  S(2, 18, 32, 6, bands[2]);
  if (sky === 'night') {
    for (let i = 0; i < 7; i++) S(2 + (h2(i, v) % 32), 2 + (h2(i, v, 1) % 12), 1, 1, '#f5f6fa');
    S(26, 4, 3, 3, '#f8f3d4');
  } else if (sky === 'day') {
    S(4 + (v % 10), 5, 8, 2, '#ffffff');
    S(6 + (v % 10), 4, 4, 1, '#ffffff');
  } else S(8, 15, 5, 3, '#ffd29d');
  // distant skyline
  let x = 2;
  while (x < 34) {
    const bw = 3 + (h2(x, v) % 5);
    const bh = 4 + (h2(x, v, 2) % 9);
    const col = sky === 'night' ? '#0e1430' : sky === 'dusk' ? '#4a3a64' : '#8fb3cf';
    S(x, 24 - bh, Math.min(bw, 34 - x), bh, col);
    if (sky !== 'day') for (let k = 0; k < 2; k++) S(x + 1 + (h2(x, k) % Math.max(1, bw - 1)), 24 - bh + 1 + (h2(k, x) % Math.max(1, bh - 2)), 1, 1, '#ffd166');
    x += bw + 1;
  }
  S(17, 2, 2, 22, '#e9ecef');
  S(2, 12, 32, 1, '#dee2e6');
  S(0, 24, 36, 2, '#ced4da');
  S(3, 3, 1, 6, 'rgba(255,255,255,0.5)');
}, { key: (p) => `${p.sky ?? skyNow()}${n(p, 'v')}` });

const poster = wall('poster', 12, 16, (S, p) => {
  const col = c(p, 'c', '#e84393');
  const v = n(p, 'v') % 8;
  S(0, 0, 12, 16, '#f5f6fa');
  S(1, 1, 10, 14, col);
  if (v === 0) {
    S(3, 4, 6, 6, '#fdcb6e');
    S(2, 12, 8, 1, '#fff');
  } else if (v === 1) {
    for (let i = 0; i < 4; i++) S(2, 3 + i * 3, 8 - i * 2, 2, shade(col, 1.4));
  } else if (v === 2) {
    S(5, 3, 2, 9, '#fff');
    S(3, 6, 6, 2, '#fff');
  } else if (v === 3) {
    S(2, 9, 8, 4, '#2d3436');
    S(4, 4, 4, 4, '#fff');
    S(5, 5, 1, 1, '#2d3436');
  } else if (v === 4) {
    S(2, 2, 8, 2, '#fff');
    S(2, 6, 3, 7, shade(col, 0.6));
    S(6, 8, 3, 5, shade(col, 0.6));
  } else if (v === 5) {
    S(3, 3, 6, 3, '#2d3436');
    S(4, 4, 1, 1, '#2ed573');
    S(7, 4, 1, 1, '#2ed573');
    S(2, 8, 8, 1, '#fff');
    S(3, 10, 6, 1, '#fff');
  } else if (v === 6) {
    // game hero
    S(4, 3, 4, 2, '#e74c3c');
    S(4, 5, 4, 3, '#f5d0b5');
    S(3, 8, 6, 4, '#2e86de');
    S(4, 12, 1, 2, '#5d4037');
    S(7, 12, 1, 2, '#5d4037');
  } else {
    // space invader
    S(3, 4, 6, 1, '#2ed573');
    S(2, 5, 8, 3, '#2ed573');
    S(3, 6, 1, 1, col);
    S(8, 6, 1, 1, col);
    S(2, 8, 1, 2, '#2ed573');
    S(9, 8, 1, 2, '#2ed573');
    S(4, 9, 4, 1, '#2ed573');
  }
});

const BOARD_NOTES = (): string[][] => [
  ['SPRINT 42', tr('YAPILACAK', 'TODO:'), tr('HATA #7', 'FIX BUG')],
  ['DEPLOY', tr('CUMA MI?', 'FRIDAY?'), tr('HAYIR!', 'NO!')],
  ['V2.0', tr('%90 OK', '90% DONE'), 'TEST'],
  [tr('FİKİRLER', 'IDEAS'), tr('+ YZ', '+ AI'), tr('+ KAHVE', '+ COFFEE')],
  [tr('TOPLANTI', 'MEETING'), '14:00', tr('ODA B', 'ROOM B')],
  [tr('HEDEF Q3', 'Q3 GOALS'), tr('ÜYE x2', 'USERS x2'), tr('YAYINLA!', 'SHIP IT!')],
];
const whiteboard = wall('whiteboard', 36, 22, (S, p) => {
  const v = n(p, 'v');
  S(0, 0, 36, 20, '#b2bec3');
  S(1, 1, 34, 18, '#ffffff');
  const cols = ['#0984e3', '#d63031', '#00b894', '#2d3436'];
  const notes = BOARD_NOTES();
  notes[v % notes.length].forEach((t, k) => drawText(S, 3, 3 + k * 6, t, cols[(k + v) % 4]));
  S(2, 20, 32, 2, '#636e72');
  S(6, 19, 3, 1, '#d63031');
  S(10, 19, 3, 1, '#0984e3');
});
const clock = wall('clock', 9, 9, (S, _p, f) => {
  S(1, 0, 7, 9, '#2d3436');
  S(0, 1, 9, 7, '#2d3436');
  S(1, 1, 7, 7, '#f5f6fa');
  S(4, 4, 1, 1, '#2d3436');
  const hand = [[4, 2], [5, 2], [6, 4], [5, 6], [4, 6], [3, 6], [2, 4], [3, 2]][f % 8];
  S(hand[0], hand[1], 1, 2, '#d63031');
  S(4, 3, 1, 2, '#2d3436');
}, { frames: () => 8, fps: 1 });

const painting = wall('painting', 20, 16, (S, p) => {
  const v = n(p, 'v') % 4;
  const frame = ['#b7950b', '#6e2c00', '#2d3436', '#f5f6fa'][v];
  S(0, 0, 20, 16, frame);
  if (v === 0) {
    S(2, 2, 16, 12, '#74b9ff');
    S(2, 9, 16, 5, '#00b894');
    S(12, 4, 3, 3, '#fdcb6e');
  } else if (v === 1) {
    S(2, 2, 16, 12, '#2d3436');
    S(6, 4, 8, 8, '#fd79a8');
    S(8, 6, 4, 4, '#fdcb6e');
  } else if (v === 2) {
    S(2, 2, 16, 12, '#ffeaa7');
    for (let i = 0; i < 4; i++) S(3 + i * 4, 3 + (i % 2) * 4, 3, 6, ['#e17055', '#0984e3', '#00b894', '#6c5ce7'][i]);
  } else {
    S(2, 2, 16, 12, '#dfe6e9');
    S(7, 3, 6, 6, '#e17055');
    S(5, 9, 10, 4, '#2d3436');
    S(9, 5, 1, 1, '#2d3436');
  }
});

const bigscreen = wall('bigscreen', 40, 26, (S, p, f) => {
  const mode = c(p, 'mode', 'chart');
  S(0, 0, 40, 24, '#1e272e');
  S(2, 2, 36, 20, '#0f172a');
  if (mode === 'chart') {
    for (let i = 0; i < 7; i++) {
      const hgt = 3 + ((h2(i, 3) + (i <= f ? i * 2 : 0)) % 14);
      S(4 + i * 5, 20 - hgt, 3, hgt, i === f % 7 ? '#fdcb6e' : '#22d3ee');
    }
    S(4, 4, 12, 1, '#f5f6fa');
  } else if (mode === 'code') {
    for (let r = 0; r < 8; r++) S(4 + (h2(r + f, 1) % 4) * 2, 4 + r * 2, 6 + (h2(r + f, 2) % 20), 1, ['#89b4fa', '#a6e3a1', '#f9e2af', '#f38ba8'][r % 4]);
  } else {
    S(2, 2, 36, 20, '#0c2461');
    S(14, 7 + (f % 2), 12, 10, '#f5d0b5');
    S(14, 5 + (f % 2), 12, 3, '#2b1d14');
    S(17, 11 + (f % 2), 2, 1, '#1d1d24');
    S(22, 11 + (f % 2), 2, 1, '#1d1d24');
    if (f % 2) S(19, 14, 3, 1, '#8c3b32');
  }
  S(18, 24, 4, 2, '#2d3436');
}, { frames: () => 8, fps: 2 });

const shelfWall = wall('shelfWall', 26, 14, (S, p) => {
  const v = n(p, 'v');
  S(0, 12, 26, 2, '#8d6e63');
  let x = 1;
  while (x < 24) {
    const bw = 2 + (h2(x, v) % 2);
    const bh = 6 + (h2(x, v, 1) % 5);
    S(x, 12 - bh, bw, bh, ['#c0392b', '#2980b9', '#27ae60', '#f39c12', '#8e44ad', '#ecf0f1'][h2(x, v, 2) % 6]);
    x += bw + (h2(x, v, 3) % 3 === 0 ? 2 : 0);
  }
  S(20, 9, 3, 3, '#a0522d');
  S(19, 6, 5, 3, '#2ecc71');
});

const ac = wall('ac', 22, 8, (S, _p, f) => {
  S(0, 0, 22, 7, '#f5f6fa');
  S(0, 6, 22, 1, '#b2bec3');
  S(2, 5, 18, 1, '#636e72');
  S(18, 2, 2, 1, f % 2 ? '#2ed573' : '#55efc4');
}, { frames: () => 2, fps: 0.5 });

const board = wall('board', 24, 16, (S, p) => {
  const v = n(p, 'v');
  S(0, 0, 24, 16, '#8d6e63');
  S(1, 1, 22, 14, '#d4a373');
  for (let i = 0; i < 5; i++) {
    const x = 2 + (h2(i, v) % 16);
    const y = 2 + (h2(i, v, 1) % 8);
    S(x, y, 5, 5, ['#ffeaa7', '#fab1a0', '#81ecec', '#a29bfe', '#ffffff'][i]);
    S(x + 2, y, 1, 1, '#d63031');
  }
});

const sign = wall('sign', 20, 8, (S, p, f) => {
  const v = n(p, 'v') % 3;
  const bg = ['#27ae60', '#2d3436', '#0984e3'][v];
  S(0, 0, 20, 8, bg);
  if (v === 0) drawTextCentered(S, 0, 20, 1, tr('ÇIKIŞ', 'EXIT'), '#ffffff');
  else if (v === 1) {
    for (let i = 0; i < 10; i++) S(i * 2, (i + f) % 2 ? 0 : 7, 1, 1, (i + f) % 4 === 0 ? '#ff7675' : '#fdcb6e');
    drawTextCentered(S, 0, 20, 2, tr('AÇIK', 'OPEN'), f % 4 === 3 ? '#ff7675' : '#fdcb6e');
  } else drawTextCentered(S, 0, 20, 2, 'WC', '#ffffff');
}, { frames: () => 4, fps: 2 });
const plantHang = wall('plantHang', 10, 18, (S) => {
  S(4, 0, 1, 8, '#636e72');
  S(1, 8, 8, 4, '#e17055');
  S(0, 7, 10, 2, '#27ae60');
  S(0, 9, 2, 7, '#2ecc71');
  S(8, 9, 2, 5, '#27ae60');
  S(3, 12, 1, 4, '#2ecc71');
});

const bigWindow = wall('bigWindow', 60, 30, (S, p) => {
  const sky = (p.sky as keyof typeof SKY) ?? skyNow();
  const v = n(p, 'v');
  S(0, 0, 60, 30, '#2d2d2d');
  const bands = SKY[sky];
  S(2, 2, 56, 26, bands[0]);
  S(2, 14, 56, 7, bands[1]);
  S(2, 21, 56, 7, bands[2]);
  if (sky === 'night') for (let i = 0; i < 10; i++) S(2 + (h2(i, v) % 56), 2 + (h2(i, v, 1) % 10), 1, 1, '#f5f6fa');
  let x = 2;
  while (x < 58) {
    const bw = 4 + (h2(x, v) % 7);
    const bh = 8 + (h2(x, v, 2) % 14);
    const col = sky === 'night' ? '#0e1430' : sky === 'dusk' ? '#4a3a64' : '#7fa3c2';
    S(x, 28 - bh, Math.min(bw, 58 - x), bh, col);
    for (let k = 0; k < 3; k++) if (sky !== 'day' || k === 0) S(x + 1 + (h2(x, k) % Math.max(1, bw - 2)), 28 - bh + 2 + (h2(k, x) % Math.max(1, bh - 3)), 1, 1, sky === 'day' ? '#cfe3f2' : '#ffd166');
    x += bw + 1;
  }
  for (const mx of [20, 40]) S(mx, 2, 1, 26, '#2d2d2d');
  S(3, 3, 1, 8, 'rgba(255,255,255,0.4)');
}, { key: (p) => `${p.sky ?? skyNow()}${n(p, 'v')}` });

const NEON_WORDS = () => [tr('KOD', 'CODE'), tr('OYUN', 'PLAY'), tr('AŞK', 'LOVE'), tr('KAFE', 'CAFE')];
const neonSign = wall('neonSign', 26, 12, (S, p, f) => {
  const v = n(p, 'v') % 8;
  const col = ['#ff4fd8', '#22e1ff', '#ffe14f', '#7bff6b'][n(p, 'v') % 4];
  const glow = f === 3 ? shade(col, 0.45) : col;
  S(0, 0, 26, 12, 'rgba(0,0,0,0.25)');
  if (v >= 4) {
    const word = NEON_WORDS()[v - 4];
    drawTextCentered(S, 0, 26, 4, word, 'rgba(255,255,255,0.18)');
    drawTextCentered(S, 0, 26, 3, word, glow);
  } else if (v === 0) {
    S(8, 3, 3, 2, glow); S(14, 3, 3, 2, glow); S(7, 4, 11, 3, glow); S(9, 7, 7, 2, glow); S(11, 9, 3, 1, glow);
  } else if (v === 1) {
    S(3, 6, 1, 1, glow); S(4, 5, 1, 1, glow); S(5, 4, 1, 1, glow); S(4, 7, 1, 1, glow); S(5, 8, 1, 1, glow);
    S(11, 9, 1, 1, glow); S(12, 7, 1, 2, glow); S(13, 5, 1, 2, glow); S(14, 3, 1, 2, glow);
    S(22, 6, 1, 1, glow); S(21, 5, 1, 1, glow); S(20, 4, 1, 1, glow); S(21, 7, 1, 1, glow); S(20, 8, 1, 1, glow);
  } else if (v === 2) {
    S(13, 1, 3, 3, glow); S(11, 4, 3, 2, glow); S(10, 6, 6, 1, glow); S(13, 7, 2, 2, glow); S(12, 9, 2, 2, glow);
  } else {
    S(6, 4, 14, 5, glow); S(5, 6, 2, 4, glow); S(19, 6, 2, 4, glow);
    S(9, 5, 1, 3, '#111'); S(8, 6, 3, 1, '#111'); S(16, 5, 1, 1, '#111'); S(17, 7, 1, 1, '#111');
  }
}, { frames: () => 4, fps: 2.5 });
const figureShelf = wall('figureShelf', 28, 14, (S, p) => {
  const v = n(p, 'v');
  S(0, 12, 28, 2, '#2d3436');
  for (let i = 0; i < 5; i++) {
    const x = 1 + i * 5 + (h2(i, v) % 2);
    const col = ['#e74c3c', '#fdcb6e', '#00b894', '#6c5ce7', '#e84393'][h2(i, v, 1) % 5];
    const hgt = 5 + (h2(i, v, 2) % 5);
    S(x, 12 - hgt, 3, hgt, col);
    S(x, 12 - hgt - 2, 3, 2, '#f5d0b5');
    S(x, 12 - hgt - 3, 3, 1, shade(col, 0.6));
  }
});

const wallboard = wall('wallboard', 48, 22, (S, p, f) => {
  const v = n(p, 'v');
  S(0, 0, 48, 20, '#111418');
  S(1, 1, 46, 18, '#05070a');
  const q = (v + f) % 10;
  drawText(S, 3, 3, tr('SIRA', 'QUEUE'), '#a4b0be');
  drawText(S, 25, 3, String(q), q > 7 ? '#ff4757' : '#ffa502');
  drawText(S, 3, 11, 'SLA ' + (90 + ((v + (f >> 1)) % 10)) + '%', '#2ed573');
  for (let i = 0; i < 4; i++) {
    const hgt = 2 + (h2(i, v, f >> 1) % 6);
    S(34 + i * 3, 17 - hgt, 2, hgt, i % 2 ? '#2ed573' : '#1e90ff');
  }
  if (f % 2) S(44, 3, 2, 2, '#ff4757');
  S(22, 20, 4, 2, '#2d3436');
}, { frames: () => 8, fps: 1.5 });
const diploma = wall('diploma', 12, 10, () => undefined, {
  draw(ctx, _p, _f, ax, ay) {
    const S = pen(ctx, ax, ay);
    S(0, 0, 12, 10, '#c9a25b');
    S(1, 1, 10, 8, '#f8f3e3');
    S(3, 3, 6, 1, '#7f8c8d');
    S(3, 5, 4, 1, '#b2bec3');
    S(8, 6, 2, 2, '#c0392b');
  },
});

const cables = wall('cables', 30, 12, (S, p) => {
  const v = n(p, 'v');
  const cols = ['#2d3436', '#e17055', '#0984e3', '#fdcb6e'];
  for (let k = 0; k < 3; k++) {
    const sag = 3 + (h2(k, v) % 7);
    for (let x = 0; x < 30; x++) {
      const t = x / 29;
      S(x, Math.round(1 + k + sag * 4 * t * (1 - t)), 1, 1, cols[(k + v) % 4]);
    }
  }
  S(0, 0, 2, 4, '#636e72');
  S(28, 0, 2, 4, '#636e72');
});

export const decorAssets: AssetDef[] = [
  bigWindow, neonSign, figureShelf, wallboard, diploma, cables,
  windowAsset, poster, whiteboard, clock, painting, bigscreen, shelfWall, ac, board, sign, plantHang,
];
