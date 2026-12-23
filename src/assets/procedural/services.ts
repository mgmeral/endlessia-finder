/** Assets for row y=2: water seller, street vendors, fire station, mechanic, car wash, school, gallery, home. */
import type { AssetDef, Params } from '../types';
import { floorAsset } from './furniture';
import { h2, pen, shade } from './pixel';
import { drawText, tr } from './font';

type DrawFn = (S: ReturnType<typeof pen>, p: Params, f: number) => void;
const n = (p: Params, k: string, d = 0) => (typeof p[k] === 'number' ? (p[k] as number) : d);
const c = (p: Params, k: string, d: string) => (typeof p[k] === 'string' ? (p[k] as string) : d);

function wall(id: string, w: number | ((p: Params) => number), h: number, draw: DrawFn, frames = 1, fps = 1): AssetDef {
  return {
    id, origin: 'top',
    size: (p) => ({ w: typeof w === 'function' ? w(p) : w, h, padL: 0 }),
    frames: () => frames, fps,
    draw: (ctx, p, f, ax, ay) => draw(pen(ctx, ax, ay), p, f),
  };
}
type S = ReturnType<typeof pen>;

/** Side view of a car, nose to the right; reused by the mechanic, car wash and street. */
function drawCar(S: S, x: number, y: number, col: string, hoodOpen = false) {
  const dk = shade(col, 0.7);
  S(x + 2, y - 12, 46, 8, col);
  S(x + 12, y - 19, 24, 7, col);
  S(x + 14, y - 18, 9, 5, '#a5d8ff');
  S(x + 25, y - 18, 9, 5, '#a5d8ff');
  S(x + 2, y - 12, 46, 1, shade(col, 1.25));
  S(x + 2, y - 6, 46, 1, dk);
  S(x + 46, y - 10, 2, 2, '#fdcb6e');
  S(x + 2, y - 10, 2, 2, '#d63031');
  S(x + 23, y - 11, 1, 5, dk);
  for (const wx of [7, 35]) {
    S(x + wx, y - 6, 8, 6, '#1e1e24');
    S(x + wx + 2, y - 4, 4, 2, '#95a5a6');
  }
  if (hoodOpen) S(x + 36, y - 22, 12, 2, col);
}

// ---------------------------------------------------------------- water seller

const jugRack = floorAsset('jugRack', () => ({ w: 26, h: 34 }), (S) => {
  S(0, -34, 2, 34, '#636e72');
  S(24, -34, 2, 34, '#636e72');
  for (let r = 0; r < 3; r++) {
    const y = -32 + r * 11;
    S(0, y + 10, 26, 1, '#636e72');
    for (let i = 0; i < 3; i++) {
      S(2 + i * 8, y + 2, 7, 8, '#74b9ff');
      S(3 + i * 8, y + 3, 2, 6, '#a5d8ff');
      S(4 + i * 8, y, 3, 2, '#0984e3');
    }
  }
});
const waterJug = floorAsset('waterJug', () => ({ w: 6, h: 10 }), (S) => {
  S(0, -8, 6, 8, '#74b9ff');
  S(1, -7, 1, 6, '#a5d8ff');
  S(2, -10, 2, 2, '#0984e3');
});
const waterCart = floorAsset('waterCart', () => ({ w: 22, h: 18 }), (S) => {
  S(0, -8, 20, 2, '#636e72');
  S(19, -16, 2, 10, '#636e72');
  for (let i = 0; i < 3; i++) {
    S(1 + i * 6, -16, 5, 8, '#74b9ff');
    S(2 + i * 6, -18, 3, 2, '#0984e3');
  }
  S(2, -6, 6, 6, '#2d3436');
  S(4, -4, 2, 2, '#95a5a6');
});

// ---------------------------------------------------------------- street

const streetLamp = floorAsset('streetLamp', () => ({ w: 8, h: 70 }), (S, _p, f) => {
  S(3, -66, 2, 66, '#2d3436');
  S(1, -2, 6, 2, '#2d3436');
  S(1, -70, 6, 4, '#2d3436');
  S(2, -66, 4, 2, f ? '#fff6d5' : '#ffeaa7');
}, { frames: () => 2, fps: 0.5 });

/** 0 simit, 1 roasted corn, 2 ice cream, 3 chestnuts */
const vendorCart = floorAsset('vendorCart', () => ({ w: 30, h: 40 }), (S, p, f) => {
  const kind = n(p, 'kind') % 4;
  const col = c(p, 'c', '#c0392b');
  S(1, -16, 28, 10, col);
  S(1, -16, 28, 1, shade(col, 1.3));
  S(1, -6, 28, 1, shade(col, 0.7));
  S(4, -6, 6, 6, '#2d3436');
  S(6, -4, 2, 2, '#95a5a6');
  S(26, -10, 3, 10, '#636e72');
  if (kind === 0) {
    S(3, -26, 24, 10, 'rgba(210,235,245,0.7)');
    S(3, -26, 24, 1, '#b2bec3');
    for (let i = 0; i < 4; i++) {
      S(5 + i * 6, -22, 4, 4, '#c98a3d');
      S(6 + i * 6, -21, 2, 2, 'rgba(0,0,0,0)');
      S(6 + i * 6, -21, 2, 2, '#f5e6c8');
    }
  } else if (kind === 1) {
    S(3, -19, 24, 3, '#2d3436');
    for (let i = 0; i < 5; i++) S(4 + i * 5, -22, 3, 3, '#f1c40f');
    for (let i = 0; i < 3; i++) S(6 + i * 8, -26 - ((f + i) % 3) * 2, 1, 2, 'rgba(255,255,255,0.7)');
  } else if (kind === 2) {
    S(14, -40, 2, 24, '#dfe6e9');
    for (let i = 0; i < 26; i += 4) S(2 + i, -42, 4, 4, i % 8 ? '#f5f6fa' : '#e84393');
    S(5, -20, 4, 4, '#fd79a8');
    S(11, -20, 4, 4, '#ffeaa7');
    S(17, -20, 4, 4, '#a29bfe');
  } else {
    S(5, -20, 20, 4, '#2d3436');
    for (let i = 0; i < 6; i++) S(6 + i * 3, -22, 2, 2, '#6d4c41');
    S(13, -26 - (f % 3), 1, 3, 'rgba(255,255,255,0.6)');
  }
}, { frames: () => 3, fps: 3 });

const shutter = wall('shutter', 30, 30, (S, p) => {
  S(0, 0, 30, 30, '#5d6d7e');
  S(0, 0, 30, 3, '#34495e');
  for (let y = 4; y < 30; y += 3) S(1, y, 28, 1, '#4a5868');
  if (n(p, 'v') % 2) {
    S(4, 8, 18, 6, '#e74c3c');
    S(6, 10, 14, 2, '#f5f6fa');
  }
});

// ---------------------------------------------------------------- fire station

const fireTruck = floorAsset('fireTruck', () => ({ w: 72, h: 38 }), (S, _p, f) => {
  S(0, -26, 52, 20, '#c0392b');
  S(52, -30, 20, 24, '#c0392b');
  S(56, -28, 12, 9, '#a5d8ff');
  S(0, -26, 72, 1, '#e74c3c');
  S(0, -14, 72, 2, '#f1c40f');
  for (let i = 0; i < 4; i++) S(4 + i * 12, -24, 10, 9, '#962d22');
  S(2, -32, 48, 2, '#bdc3c7');
  for (let i = 4; i < 48; i += 6) S(2 + i, -34, 1, 4, '#bdc3c7');
  S(58, -33, 4, 3, f % 2 ? '#3498db' : '#e74c3c');
  S(64, -33, 4, 3, f % 2 ? '#e74c3c' : '#3498db');
  for (const wx of [6, 30, 56]) {
    S(wx, -8, 10, 8, '#1e1e24');
    S(wx + 3, -5, 4, 3, '#95a5a6');
  }
  S(70, -10, 2, 3, '#fdcb6e');
}, { frames: () => 2, fps: 3 });

const firePole = floorAsset('firePole', () => ({ w: 6, h: 116 }), (S) => {
  S(2, -116, 2, 116, '#dfe6e9');
  S(2, -116, 1, 116, '#ffffff');
  S(0, -2, 6, 2, '#636e72');
});

const dog = floorAsset('dog', () => ({ w: 12, h: 9 }), (S, p, f) => {
  const col = c(p, 'c', '#d4a373');
  S(1, -6, 8, 4, col);
  S(8, -9, 4, 4, col);
  S(11, -7, 1, 2, '#2d3436');
  S(9, -8, 1, 1, '#2d3436');
  S(8, -10, 2, 2, shade(col, 0.7));
  S(2, -2, 1, 2, col);
  S(7, -2, 1, 2, col);
  S(0, -7 + (f % 2), 1, 2, col);
  if (p.spots || col === '#f5f6fa' || col === '#ecf0f1') {
    S(3, -5, 1, 1, '#2d3436');
    S(6, -6, 1, 1, '#2d3436');
  }
}, { frames: () => 2, fps: 4 });

const helmetRack = wall('helmetRack', 30, 22, (S) => {
  S(0, 0, 30, 2, '#6b4f3a');
  for (let i = 0; i < 3; i++) {
    S(2 + i * 10, 3, 7, 4, '#f1c40f');
    S(1 + i * 10, 6, 9, 1, '#c9a20f');
    S(3 + i * 10, 9, 5, 12, '#d4a017');
    S(3 + i * 10, 14, 5, 1, '#dfe6e9');
  }
});

const hoseReel = wall('hoseReel', 16, 16, (S) => {
  S(0, 0, 16, 16, '#c0392b');
  S(2, 2, 12, 12, '#962d22');
  for (let r = 0; r < 3; r++) S(3 + r, 3 + r, 10 - r * 2, 1, '#bdc3c7');
  S(7, 7, 2, 2, '#2d3436');
});

// ---------------------------------------------------------------- mechanic

const car = floorAsset('car', () => ({ w: 50, h: 24 }), (S, p) => drawCar(S, 0, 0, c(p, 'c', '#c0392b'), !!p.hood));

const carLift = floorAsset('carLift', () => ({ w: 56, h: 46 }), (S, p) => {
  S(0, -44, 3, 44, '#e1b12c');
  S(53, -44, 3, 44, '#e1b12c');
  S(3, -24, 50, 2, '#636e72');
  drawCar(S, 3, -24, c(p, 'c', '#2980b9'));
  S(0, -2, 56, 2, '#2d3436');
});

const toolChest = floorAsset('toolChest', () => ({ w: 14, h: 22 }), (S) => {
  S(0, -20, 14, 18, '#c0392b');
  for (let i = 0; i < 4; i++) {
    S(1, -19 + i * 4, 12, 3, '#e74c3c');
    S(5, -18 + i * 4, 4, 1, '#bdc3c7');
  }
  S(1, -2, 2, 2, '#2d3436');
  S(11, -2, 2, 2, '#2d3436');
  S(3, -22, 3, 2, '#95a5a6');
});

const tireStack = floorAsset('tireStack', () => ({ w: 10, h: 16 }), (S) => {
  for (let i = 0; i < 4; i++) {
    S(0, -4 - i * 4, 10, 4, '#1e1e24');
    S(1, -3 - i * 4, 8, 1, '#3d3d46');
  }
});

const oilDrum = floorAsset('oilDrum', () => ({ w: 8, h: 12 }), (S, p) => {
  const col = ['#2980b9', '#c0392b', '#27ae60', '#2d3436'][n(p, 'v') % 4];
  S(0, -12, 8, 12, col);
  S(0, -9, 8, 1, shade(col, 0.7));
  S(0, -4, 8, 1, shade(col, 0.7));
  S(1, -12, 6, 1, shade(col, 1.3));
});

const pegboard = wall('pegboard', 36, 22, (S, p) => {
  S(0, 0, 36, 22, '#c8a27a');
  for (let y = 2; y < 22; y += 3) for (let x = 2; x < 36; x += 3) S(x, y, 1, 1, '#a0804f');
  const tools = n(p, 'v');
  S(3, 3, 2, 12, '#95a5a6');
  S(2, 3, 4, 2, '#636e72');
  S(9, 4, 1, 10, '#c0392b');
  S(8, 13, 3, 3, '#c0392b');
  S(15, 3, 6, 2, '#95a5a6');
  S(17, 5, 2, 8, '#95a5a6');
  S(25, 4, 8, 6, '#f1c40f');
  S(27 + (tools % 3), 12, 2, 7, '#2d3436');
});

// ---------------------------------------------------------------- car wash

const foam = floorAsset('foam', () => ({ w: 50, h: 26 }), (S, _p, f) => {
  for (let i = 0; i < 16; i++) {
    const x = (h2(i, 3) % 46) + ((f + i) % 2);
    const y = -6 - (h2(i, 5) % 18);
    S(x, y, 3, 2, 'rgba(255,255,255,0.85)');
    S(x + 1, y - 1, 1, 1, 'rgba(255,255,255,0.85)');
  }
}, { frames: () => 2, fps: 3 });

const washBrush = floorAsset('washBrush', () => ({ w: 8, h: 44 }), (S, _p, f) => {
  S(3, -44, 2, 6, '#636e72');
  for (let y = -38; y < -2; y += 2) S(0, y, 8, 2, (y / 2 + f) % 2 === 0 ? '#3498db' : '#e84393');
  S(2, -2, 4, 2, '#636e72');
}, { frames: () => 2, fps: 6 });

const bucket = floorAsset('bucket', () => ({ w: 6, h: 7 }), (S, p) => {
  const col = ['#f1c40f', '#e74c3c', '#3498db'][n(p, 'v') % 3];
  S(0, -5, 6, 5, col);
  S(0, -6, 6, 1, 'rgba(255,255,255,0.9)');
  S(1, -7, 4, 1, '#636e72');
});

// ---------------------------------------------------------------- school

const LESSONS = (): string[][] => [
  ['2 + 2 = 4', '3 x 5 = 15', tr('ÖDEV: S.42', 'HOMEWORK P.42')],
  [tr('TÜRKÇE', 'ENGLISH'), 'A B C Ç D E', tr('BUGÜN: ŞİİR', 'TODAY: POEMS')],
  [tr('FEN', 'SCIENCE'), 'H2O = ' + tr('SU', 'WATER'), tr('DÜNYA DÖNER', 'EARTH SPINS')],
  [tr('TARİH', 'HISTORY'), '1923', tr('SINAV CUMA', 'TEST FRIDAY')],
];
const chalkboard = wall('chalkboard', 62, 30, (S, p) => {
  const v = n(p, 'v');
  S(0, 0, 62, 28, '#6b4f3a');
  S(2, 2, 58, 24, '#2e4a3a');
  LESSONS()[v % 4].forEach((t, k) => drawText(S, 5, 5 + k * 7, t, k === 0 ? '#fdcb6e' : '#ecf0f1'));
  S(4, 27, 54, 2, '#8d6e63');
  S(10, 26, 3, 1, '#f5f6fa');
  S(16, 26, 2, 1, '#fdcb6e');
});
const schoolDesk = floorAsset('schoolDesk', () => ({ w: 14, h: 20, padL: 10 }), (S, p) => {
  const col = c(p, 'c', '#e17055');
  S(-8, -8, 7, 2, col);
  S(-9, -15, 2, 9, col);
  S(-6, -6, 1, 6, '#636e72');
  S(0, -12, 14, 2, '#d4a373');
  S(1, -10, 1, 10, '#636e72');
  S(12, -10, 1, 10, '#636e72');
  S(3, -13, 6, 1, '#f5f6fa');
  S(9, -14, 3, 2, col);
});

const abcStrip = wall('abcStrip', 40, 8, (S) => {
  const cols = ['#e74c3c', '#f39c12', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6'];
  for (let i = 0; i < 6; i++) {
    S(i * 7, 0, 6, 7, cols[i]);
    S(i * 7 + 2, 2, 2, 3, '#ffffff');
  }
});

// ---------------------------------------------------------------- gallery

const artFrame = wall('artFrame', (p) => n(p, 'w', 30), 30, (S, p) => {
  const w = n(p, 'w', 30);
  const v = n(p, 'v');
  const h = 22 + (v % 2) * 4;
  S(0, 0, w, h, ['#c9a25b', '#2d3436', '#f5f6fa'][v % 3]);
  S(2, 2, w - 4, h - 4, ['#fdf6e3', '#1e272e', '#dfe6e9', '#ffeaa7'][(v >> 2) % 4]);
  const kind = (v >> 4) % 3;
  if (kind === 0) {
    for (let i = 0; i < 5; i++) S(3 + (h2(i, v) % (w - 10)), 3 + (h2(i, v, 1) % (h - 10)), 4 + (h2(i, v, 2) % 6), 3 + (h2(i, v, 3) % 5), ['#e74c3c', '#2980b9', '#f1c40f', '#2d3436', '#27ae60'][i]);
  } else if (kind === 1) {
    S(2, h - 9, w - 4, 7, '#27ae60');
    S(2, 2, w - 4, h - 11, '#74b9ff');
    S(w - 10, 4, 4, 4, '#fdcb6e');
    S(6, h - 14, 6, 5, '#8b5e3c');
  } else {
    S(Math.floor(w / 2) - 4, 5, 8, 9, '#f5d0b5');
    S(Math.floor(w / 2) - 5, 4, 10, 3, '#4a3426');
    S(Math.floor(w / 2) - 6, 14, 12, h - 16, '#2d3436');
  }
});

const spotLight = wall('spotLight', 6, 40, (S) => {
  S(1, 0, 4, 3, '#2d3436');
  S(2, 3, 2, 2, '#fff6d5');
  for (let y = 5; y < 40; y++) S(Math.max(0, 3 - Math.floor(y / 6)), y, 1 + Math.floor(y / 3), 1, 'rgba(255,246,213,0.06)');
});

const sculpture = floorAsset('sculpture', () => ({ w: 12, h: 34 }), (S, p) => {
  S(1, -14, 10, 14, '#f5f6fa');
  S(1, -14, 10, 1, '#dfe6e9');
  const v = n(p, 'v') % 3;
  if (v === 0) {
    S(4, -28, 4, 14, '#b2bec3');
    S(2, -32, 8, 5, '#b2bec3');
  } else if (v === 1) {
    S(2, -24, 8, 10, '#c9a25b');
    S(4, -30, 4, 6, '#c9a25b');
  } else {
    S(5, -30, 2, 16, '#2d3436');
    S(2, -26, 8, 2, '#e74c3c');
    S(3, -21, 6, 2, '#2980b9');
  }
});

const velvetRope = floorAsset('velvetRope', () => ({ w: 20, h: 12 }), (S) => {
  S(0, -12, 2, 12, '#c9a25b');
  S(18, -12, 2, 12, '#c9a25b');
  for (let x = 2; x < 18; x++) S(x, -10 + Math.round(2 * Math.sin(((x - 2) / 16) * Math.PI)), 1, 1, '#8e2d2d');
});

// ---------------------------------------------------------------- home

const rug = floorAsset('rug', () => ({ w: 46, h: 3 }), (S, p) => {
  const col = c(p, 'c', '#c0392b');
  S(0, -2, 46, 2, col);
  for (let x = 2; x < 44; x += 4) S(x, -2, 2, 1, shade(col, 1.3));
});

const floorLamp = floorAsset('floorLamp', () => ({ w: 8, h: 44 }), (S) => {
  S(1, -44, 6, 6, '#ffeaa7');
  S(2, -38, 4, 1, '#fff6d5');
  S(3, -38, 2, 36, '#2d3436');
  S(1, -2, 6, 2, '#2d3436');
});

const kitchenUnit = floorAsset('kitchenUnit', () => ({ w: 44, h: 40 }), (S, p, f) => {
  const col = c(p, 'c', '#f5f6fa');
  S(0, -14, 44, 14, col);
  S(0, -15, 44, 2, '#b2bec3');
  for (let i = 0; i < 4; i++) S(1 + i * 11, -12, 10, 10, shade(col, 0.92));
  // stove + pot with steam
  S(4, -16, 12, 1, '#2d3436');
  S(6, -20, 8, 4, '#636e72');
  S(8 + (f % 3), -23, 1, 2, 'rgba(255,255,255,0.7)');
  // sink + tap
  S(22, -16, 10, 1, '#95a5a6');
  S(27, -20, 1, 4, '#95a5a6');
  S(27, -20, 3, 1, '#95a5a6');
  // upper cabinets
  S(0, -40, 44, 12, col);
  S(0, -28, 44, 1, '#b2bec3');
  for (let i = 0; i < 4; i++) S(1 + i * 11, -39, 10, 10, shade(col, 0.94));
}, { frames: () => 3, fps: 3 });

const toyBlocks = floorAsset('toyBlocks', () => ({ w: 8, h: 8 }), (S) => {
  S(0, -3, 3, 3, '#e74c3c');
  S(3, -3, 3, 3, '#3498db');
  S(1, -6, 3, 3, '#f1c40f');
  S(5, -2, 3, 2, '#2ecc71');
});

const curtainWindow = wall('curtainWindow', 40, 30, (S, p) => {
  const col = c(p, 'c', '#c0392b');
  S(4, 2, 32, 24, '#e9ecef');
  S(6, 4, 28, 20, '#a5d8ff');
  S(6, 17, 28, 7, '#7bc47f');
  S(19, 4, 2, 20, '#e9ecef');
  S(0, 0, 40, 2, '#6b4f3a');
  S(1, 2, 7, 26, col);
  S(32, 2, 7, 26, col);
  S(2, 2, 1, 26, shade(col, 1.2));
  S(33, 2, 1, 26, shade(col, 1.2));
});

export const serviceAssets: AssetDef[] = [
  jugRack, waterJug, waterCart, streetLamp, vendorCart, shutter, fireTruck, firePole, dog, helmetRack, hoseReel,
  car, carLift, toolChest, tireStack, oilDrum, pegboard, foam, washBrush, bucket, chalkboard, schoolDesk, abcStrip,
  artFrame, spotLight, sculpture, velvetRope, rug, floorLamp, kitchenUnit, toyBlocks, curtainWindow,
];
