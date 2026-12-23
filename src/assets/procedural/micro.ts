/** Small details from the density pass: wall services, personal touches, floor leftovers. */
import type { AssetDef, Params } from '../types';
import { floorAsset } from './furniture';
import { h2, pen, shade } from './pixel';

type DrawFn = (S: ReturnType<typeof pen>, p: Params, f: number) => void;
const n = (p: Params, k: string, d = 0) => (typeof p[k] === 'number' ? (p[k] as number) : d);
const c = (p: Params, k: string, d: string) => (typeof p[k] === 'string' ? (p[k] as string) : d);

function top(id: string, w: number, h: number, draw: DrawFn, frames = 1, fps = 1): AssetDef {
  return {
    id,
    origin: 'top',
    size: () => ({ w, h, padL: 0 }),
    frames: () => frames,
    fps,
    draw: (ctx, p, f, ax, ay) => draw(pen(ctx, ax, ay), p, f),
  };
}

// ---------------------------------------------------------------- ceiling band

const vent = top('vent', 12, 4, (S) => {
  S(0, 0, 12, 4, '#b2bec3');
  for (let i = 1; i < 11; i += 2) S(i, 1, 1, 2, '#636e72');
});
const sprinkler = top('sprinkler', 3, 3, (S) => {
  S(1, 0, 1, 2, '#95a5a6');
  S(0, 2, 3, 1, '#e74c3c');
});
const smokeDetector = top('smokeDetector', 4, 2, (S, _p, f) => {
  S(0, 0, 4, 2, '#f5f6fa');
  if (f === 1) S(3, 1, 1, 1, '#ff4757');
}, 2, 0.7);
const hangSign = top('hangSign', 18, 11, (S, p) => {
  S(3, 0, 1, 3, '#636e72');
  S(14, 0, 1, 3, '#636e72');
  const bg = ['#27ae60', '#0984e3', '#2d3436', '#e17055'][n(p, 'v') % 4];
  S(0, 3, 18, 8, bg);
  S(0, 3, 18, 1, shade(bg, 1.3));
  const v = n(p, 'v') % 4;
  if (v === 0) {
    S(3, 5, 2, 4, '#fff'); // person running to an exit
    S(6, 7, 8, 1, '#fff');
    S(12, 6, 1, 3, '#fff');
  } else if (v === 1) {
    S(4, 5, 3, 4, '#fff');
    S(10, 5, 4, 4, '#fff');
  } else if (v === 2) {
    S(3, 6, 12, 2, '#fdcb6e');
  } else S(7, 5, 4, 4, '#fff');
});

// ---------------------------------------------------------------- middle band

const photo = top('photo', 8, 7, (S, p) => {
  const v = n(p, 'v');
  S(0, 0, 8, 7, ['#2d3436', '#c9a25b', '#f5f6fa', '#8d6e63'][v % 4]);
  S(1, 1, 6, 5, ['#74b9ff', '#ffeaa7', '#fab1a0', '#55efc4'][(v >> 1) % 4]);
  S(2, 3, 2, 3, '#f5d0b5');
  S(4, 2, 2, 4, '#e8b896');
});
const sticky = top('sticky', 4, 4, (S, p) => {
  S(0, 0, 4, 4, ['#ffeaa7', '#fab1a0', '#81ecec', '#a29bfe'][n(p, 'v') % 4]);
  S(1, 1, 2, 1, 'rgba(0,0,0,0.25)');
});
const calendar = top('calendar', 8, 10, (S, p) => {
  S(0, 0, 8, 10, '#f5f6fa');
  S(0, 0, 8, 3, c(p, 'c', '#d63031'));
  for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) S(1 + i * 2, 4 + r * 2, 1, 1, '#b2bec3');
  S(1 + (h2(n(p, 'v'), 1) % 3) * 2, 4 + (h2(n(p, 'v'), 2) % 3) * 2, 1, 1, '#d63031');
});

// ---------------------------------------------------------------- low band

const outlet = top('outlet', 3, 4, (S) => {
  S(0, 0, 3, 4, '#f5f6fa');
  S(1, 1, 1, 1, '#2d3436');
  S(1, 2, 1, 1, '#2d3436');
});
const lightSwitch = top('lightSwitch', 3, 5, (S) => {
  S(0, 0, 3, 5, '#f5f6fa');
  S(1, 1, 1, 2, '#b2bec3');
});
const thermostat = top('thermostat', 4, 5, (S, _p, f) => {
  S(0, 0, 4, 5, '#dfe6e9');
  S(1, 1, 2, 2, f ? '#00cec9' : '#0984e3');
}, 2, 0.5);
const extinguisher = top('extinguisher', 5, 18, (S) => {
  S(1, 0, 3, 2, '#2d3436');
  S(3, 2, 2, 2, '#2d3436');
  S(0, 3, 5, 14, '#d63031');
  S(0, 3, 1, 14, '#ff7675');
  S(1, 8, 3, 3, '#f5f6fa');
  S(0, 17, 5, 1, '#8e2d2d');
});

// ---------------------------------------------------------------- floor leftovers

const box = floorAsset('box', () => ({ w: 8, h: 7 }), (S, p) => {
  const col = ['#c99a68', '#b8875a', '#d4a373', '#a97d52'][n(p, 'v') % 4];
  S(0, -6, 8, 6, col);
  S(0, -6, 8, 1, shade(col, 1.2));
  S(3, -6, 2, 6, '#e8d3a8');
  if (n(p, 'v') % 2) S(1, -7, 6, 1, shade(col, 0.8));
});
const backpack = floorAsset('backpack', () => ({ w: 5, h: 7 }), (S, p) => {
  const col = c(p, 'c', '#2e86de');
  S(0, -6, 5, 6, col);
  S(1, -7, 3, 1, shade(col, 0.7));
  S(1, -3, 3, 2, shade(col, 0.8));
});
const cup = floorAsset('cup', () => ({ w: 2, h: 3 }), (S) => {
  S(0, -3, 2, 3, '#f5f6fa');
  S(0, -2, 2, 1, '#d63031');
});
const paperBall = floorAsset('paperBall', () => ({ w: 2, h: 2 }), (S) => {
  S(0, -2, 2, 2, '#f5f6fa');
  S(1, -1, 1, 1, '#b2bec3');
});
const umbrella = floorAsset('umbrella', () => ({ w: 3, h: 11 }), (S, p) => {
  const col = c(p, 'c', '#2d3436');
  S(1, -11, 1, 11, '#2d3436');
  S(0, -9, 3, 6, col);
  S(0, -1, 2, 1, '#2d3436');
});
const skateboard = floorAsset('skateboard', () => ({ w: 10, h: 3 }), (S, p) => {
  S(0, -3, 10, 1, c(p, 'c', '#e17055'));
  S(1, -2, 2, 1, '#2d3436');
  S(7, -2, 2, 1, '#2d3436');
  S(1, -1, 1, 1, '#fdcb6e');
  S(8, -1, 1, 1, '#fdcb6e');
});
const cableCoil = floorAsset('cableCoil', () => ({ w: 6, h: 2 }), (S) => {
  S(0, -2, 6, 2, '#2d3436');
  S(1, -2, 4, 1, '#636e72');
});

// ---------------------------------------------------------------- back lane furniture

const locker = floorAsset('locker', () => ({ w: 12, h: 30 }), (S, p) => {
  const col = ['#7f8fa6', '#718093', '#c23616', '#40739e'][n(p, 'v') % 4];
  S(0, -30, 12, 30, col);
  S(0, -30, 12, 1, shade(col, 1.3));
  S(6, -29, 1, 28, shade(col, 0.7));
  for (const x of [1, 7]) {
    for (let r = 0; r < 3; r++) S(x + 1, -27 + r * 2, 3, 1, shade(col, 0.6));
    S(x + 3, -16, 1, 3, '#dfe6e9');
  }
  if (n(p, 'v') % 3 === 0) S(2, -22, 3, 4, '#ffeaa7');
});

const shelfUnit = floorAsset('shelfUnit', () => ({ w: 20, h: 30 }), (S, p) => {
  const v = n(p, 'v');
  const frame = ['#8d6e63', '#dfe6e9', '#2d3436', '#c8a27a'][v % 4];
  S(0, -30, 1, 30, frame);
  S(19, -30, 1, 30, frame);
  for (let r = 0; r < 4; r++) {
    const y = -29 + r * 7;
    S(0, y + 6, 20, 1, frame);
    let x = 1;
    while (x < 18) {
      const kind = h2(x, r, v) % 5;
      if (kind === 0) {
        S(x, y + 2, 4, 4, '#c99a68');
        x += 5;
      } else if (kind === 1) {
        S(x, y + 1, 2, 5, ['#e74c3c', '#2e86de', '#27ae60', '#f1c40f'][h2(x, r) % 4]);
        x += 2;
      } else if (kind === 2) {
        S(x, y + 4, 3, 2, '#a0522d');
        S(x, y + 1, 3, 3, '#2ecc71');
        x += 4;
      } else x += 2;
    }
  }
});

export const microAssets: AssetDef[] = [
  locker, shelfUnit,
  vent, sprinkler, smokeDetector, hangSign, photo, sticky, calendar, outlet, lightSwitch, thermostat, extinguisher,
  box, backpack, cup, paperBall, umbrella, skateboard, cableCoil,
];
