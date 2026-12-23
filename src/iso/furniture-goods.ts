/** Things for sale: fruit and vegetables, cut flowers, and packaged goods painted onto shelf fronts. */
import { tr } from '../assets/procedural/font';
import { h2, px, shade, type C2 } from './raster';
import { P, ball, pick } from './furniture-kit';

// ---------------------------------------------------------------- fresh produce

/** One piece of produce standing at a screen point (x, y = where it rests). */
type Fruit = (ctx: C2, x: number, y: number, hv: number) => void;
interface Produce {
  name: string;
  price: number;
  /** Distance between pieces (steps). */
  step: number;
  draw: Fruit;
}
const PRODUCE = (): Produce[] => [
  { name: tr('DOMATES', 'TOMATO'), price: 25, step: 1.35, draw: (ctx, x, y, hv) => {
    ball(ctx, x, y - 1.5, 2, 1.7, hv % 3 ? '#d93a26' : '#c42d1f');
    px(ctx, x - 1, y - 3, 2, 0.5, '#4f9a3c');
    px(ctx, x - 0.5, y - 3.5, 0.5, 1.5, '#3c7d30');
  } },
  { name: tr('PORTAKAL', 'ORANGE'), price: 30, step: 1.35, draw: (ctx, x, y, hv) => {
    ball(ctx, x, y - 1.5, 2, 1.8, '#f08c1e', (nx, ny) => (Math.floor(nx * 6 + hv) % 3 === 0 && Math.floor(ny * 6) % 2 === 0 ? '#e07e14' : null));
    if (hv % 3 === 0) px(ctx, x - 0.5, y - 3, 1, 0.5, '#5a7d2c');
  } },
  { name: tr('ELMA', 'APPLE'), price: 30, step: 1.35, draw: (ctx, x, y, hv) => {
    ball(ctx, x, y - 1.5, 1.9, 1.7, hv % 5 ? '#c62f2b' : '#8fbf3f', (nx) => (hv % 5 && nx > 0.1 && nx < 0.35 ? '#dd6a3a' : null));
    px(ctx, x, y - 4, 0.5, 1.5, '#5b3a22');
  } },
  { name: tr('MUZ', 'BANANA'), price: 45, step: 2.3, draw: (ctx, x, y) => {
    // a hand of four, joined at the stalk
    for (let k = 0; k < 4; k++) for (let t = 0; t <= 1; t += 0.06) {
      const X = x - 3 + t * 6 + k * 0.3;
      const Y = y - 3.6 + k * 0.9 + Math.sin(t * Math.PI) * 1.4;
      px(ctx, X, Y, 1, 1, t > 0.93 ? '#6b4a26' : k % 2 ? '#f6d23c' : '#e2b524');
    }
    px(ctx, x - 3.5, y - 3.5, 1.5, 2, '#8a7a2c');
  } },
  { name: tr('LİMON', 'LEMON'), price: 20, step: 1.45, draw: (ctx, x, y) => {
    ball(ctx, x, y - 1.3, 2.2, 1.5, '#f3d43c');
    px(ctx, x + 2, y - 1, 0.5, 0.5, '#d9b62a');
  } },
  { name: tr('PATLICAN', 'EGGPLANT'), price: 40, step: 1.8, draw: (ctx, x, y) => {
    ball(ctx, x, y - 1.5, 3.2, 1.6, '#4a2560');
    ball(ctx, x - 1.2, y - 1.6, 1.8, 1.7, '#532a6b');
    px(ctx, x + 2, y - 2.5, 1.5, 2, '#5f9444');
    px(ctx, x + 3.5, y - 2, 1, 0.5, '#4a7a34');
  } },
  { name: tr('BİBER', 'PEPPER'), price: 35, step: 1.45, draw: (ctx, x, y, hv) => {
    const c = hv % 4 === 0 ? '#c8322a' : hv % 4 === 1 ? '#e8b32a' : '#3f9a3e';
    ball(ctx, x, y - 1.7, 1.9, 2, c, (nx) => (Math.abs(Math.abs(nx) - 0.35) < 0.14 ? shade(c, 0.78) : null));
    px(ctx, x, y - 4.5, 0.5, 1.5, '#5b8a3a');
  } },
  { name: tr('ÜZÜM', 'GRAPES'), price: 55, step: 2.1, draw: (ctx, x, y, hv) => {
    const c = hv % 3 ? '#6a2f80' : '#9cbf4a';
    for (const [dx, dy] of [[-2, -3], [0, -3.4], [2, -3], [-1, -2], [1, -2], [0, -0.8]]) ball(ctx, x + dx, y + dy, 1.2, 1.1, c);
    px(ctx, x, y - 5.5, 0.5, 1.5, '#7a5a34');
  } },
  { name: tr('HAVUÇ', 'CARROT'), price: 15, step: 1.5, draw: (ctx, x, y) => {
    for (let t = 0; t < 5; t += 0.5) px(ctx, x - 2.5 + t, y - 2 + t * 0.25, 0.75, 1.75 - t * 0.25, t % 1.5 < 0.5 ? '#d96a16' : '#ee8326');
    for (const [dx, dy] of [[-3.5, -3], [-3, -4], [-4.5, -2.5]]) px(ctx, x + dx, y + dy, 1.5, 1, '#4f9a3c');
  } },
  { name: tr('PATATES', 'POTATO'), price: 15, step: 1.45, draw: (ctx, x, y, hv) => {
    ball(ctx, x, y - 1.3, 2.2, 1.6, hv % 2 ? '#c19a62' : '#b48b55', (nx, ny) => ((Math.floor(nx * 5) * 3 + Math.floor(ny * 5) + hv) % 11 === 0 ? '#8f6b3f' : null));
  } },
  { name: tr('ÇİLEK', 'STRAWBERRY'), price: 60, step: 1.15, draw: (ctx, x, y) => {
    ball(ctx, x, y - 1.2, 1.4, 1.5, '#d8283a', (nx, ny) => ((Math.floor(nx * 4) + Math.floor(ny * 4) * 2) % 5 === 0 ? '#f6d98a' : null));
    px(ctx, x - 1, y - 3, 2, 0.75, '#4f9a3c');
  } },
  { name: tr('KARPUZ', 'MELON'), price: 18, step: 3.3, draw: (ctx, x, y, hv) => {
    if (hv % 4 === 0) {
      // one cut open
      ball(ctx, x, y - 3, 4, 3.2, '#2f7d3a');
      ball(ctx, x + 0.5, y - 3, 3.3, 2.7, '#e04848', (nx, ny) => (nx * nx + ny * ny > 0.8 ? '#e9f2c8' : (Math.floor(nx * 7) + Math.floor(ny * 5) * 3) % 7 === 0 ? '#23201e' : null));
      return;
    }
    ball(ctx, x, y - 3.2, 4.2, 3.6, '#3b8f45', (nx, ny) => (Math.sin(nx * 9 + Math.sin(ny * 7) * 0.7) > 0.45 ? '#1f5c2c' : null));
  } },
];
export const produceOf = (kind: number) => {
  const all = PRODUCE();
  return all[Math.abs(kind) % all.length];
};

/** Heap one kind of produce over a surface rectangle at height z, higher in the middle. */
export function producePile(ctx: C2, gx: number, gy: number, i0: number, j0: number, a: number, b: number, z: number, kind: number, seed: number, mound = 2) {
  const pr = produceOf(kind);
  const r = pr.step / 2;
  const at: [number, number, number][] = [];
  for (let u = r + 0.2, m = 0; u < a - r + 0.3; u += pr.step, m++)
    for (let w = r + 0.2 + (m % 2) * r * 0.6; w < b - r + 0.4; w += pr.step) at.push([u, w, h2(Math.round(u * 8), Math.round(w * 8), seed)]);
  at.sort((p, q) => p[0] + p[1] - q[0] - q[1]);
  for (const [u, w, hv] of at) {
    const q = P(gx, gy, i0 + u, j0 + w, z + mound * Math.sin((Math.PI * u) / a) * Math.sin((Math.PI * w) / b) + (hv % 3) * 0.4);
    pr.draw(ctx, q.x, q.y + 0.5, hv);
  }
}

// ---------------------------------------------------------------- flowers

export const FLOWERS = ['#e0457f', '#f59ac0', '#f7c948', '#e8483c', '#a78be0', '#f7f4ee', '#ef8a4a'];
/** One flower head: rose, daisy, tulip or carnation. */
export function bloom(ctx: C2, x: number, y: number, c: string, sort: number) {
  if (sort === 0) {
    ball(ctx, x, y, 1.8, 1.6, c);
    px(ctx, x - 0.5, y - 0.5, 1, 0.5, shade(c, 0.62));
    px(ctx, x, y - 1, 0.5, 1, shade(c, 0.7));
  } else if (sort === 1) {
    for (let k = 0; k < 7; k++) px(ctx, x - 0.5 + Math.cos(k * 0.9) * 1.6, y - 0.5 + Math.sin(k * 0.9) * 1.2, 1, 1, k % 2 ? c : shade(c, 1.35));
    px(ctx, x - 0.5, y - 0.5, 1, 1, c === '#f7c948' ? '#8a5a1e' : '#f7c948');
  } else if (sort === 2) {
    ball(ctx, x, y, 1.4, 1.9, c);
    px(ctx, x - 1.5, y - 2, 0.5, 1, shade(c, 1.2));
    px(ctx, x + 1, y - 2, 0.5, 1, shade(c, 1.2));
    px(ctx, x, y - 1.5, 0.5, 1, shade(c, 0.7));
  } else ball(ctx, x, y, 1.8, 1.5, c, (nx, ny) => ((Math.floor(nx * 5) + Math.floor(ny * 4)) % 2 ? shade(c, 0.86) : null));
}
/** A bunch rising out of a pot at (x, y): stems and leaves first, then the heads in a dome. */
export function bunch(ctx: C2, x: number, y: number, seed: number, h: number, w: number, n = 11) {
  const c = pick(FLOWERS, seed);
  const c2 = seed % 3 === 0 ? pick(FLOWERS, seed + 5) : c;
  const sort = (seed >> 2) % 4;
  for (let k = 0; k < 9; k++) {
    const t = (k - 4) / 4;
    for (let s = 0; s < h * 0.8; s += 0.5) px(ctx, x + t * w * (s / h) * 1.1, y - s, 0.75, 0.5, k % 2 ? '#3f8f48' : '#2f6f3a');
    px(ctx, x + t * w * 0.95 - 1, y - h * 0.4 - (k % 3), 2, 1, k % 2 ? '#5fb35c' : '#3f8f48');
  }
  for (let k = 0; k < n; k++) {
    const row = k < n * 0.36 ? 0 : k < n * 0.72 ? 1 : 2;
    const inRow = Math.ceil(n * 0.36);
    const t = (((k - row * inRow) % inRow) + 0.5) / inRow * 2 - 1;
    bloom(ctx, x + t * w * (0.8 + row * 0.14) + ((h2(k, seed) % 3) - 1) * 0.5, y - h + row * 1.9 + Math.abs(t) * 1.5, k % 3 === 1 ? c2 : row === 0 ? shade(c, 0.88) : c, sort);
  }
}

// ---------------------------------------------------------------- packaged goods

/** Front of a pack: x runs 0..w (steps), y up from the shelf (px). null = see-through corner. */
interface Pack {
  w: number;
  h: number;
  look: (x: number, y: number, hv: number) => string | null;
}
const PACK: Record<string, Pack> = {
  milk: { w: 1.25, h: 6, look: (x, y, n) => (y > 5 ? '#eef2f4' : y > 4.5 ? '#b9c6cd' : y > 1.5 && y < 3.5 ? (n % 2 ? '#2e78c8' : '#3f9e5a') : x > 1 ? '#d3dbdf' : '#ffffff') },
  yogurt: { w: 1.25, h: 3, look: (x, y, n) => (y > 2.5 ? '#dfe6e9' : y < 0.5 && (x < 0.25 || x >= 1) ? null : y > 1 && y < 2 ? (n % 2 ? '#e4568a' : '#5a7fd0') : '#fbfaf5') },
  cheese: { w: 1.75, h: 2.5, look: (x, y) => (y > 2 ? '#f9e08a' : x > 0.5 && x < 1.25 && y > 0.5 && y < 1.5 ? '#d8432e' : '#f2c53d') },
  water: { w: 1, h: 6, look: (x, y) => (y > 5.5 ? (x < 0.25 || x >= 0.75 ? null : '#2466b0') : y > 4.5 ? (x < 0.25 || x >= 0.75 ? null : '#d5ecf8') : y > 2 && y < 3.5 ? '#3f8fd8' : x < 0.25 ? '#e8f6fd' : '#b2dcf2') },
  cola: { w: 1, h: 4, look: (x, y, n) => (y > 3.5 ? '#cfd8dc' : y < 0.5 ? '#aab4ba' : Math.abs(y - 2 - x * 0.5) < 0.4 ? '#ffffff' : n % 5 === 0 ? '#2b3035' : x >= 0.75 ? '#a82318' : '#d6301f') },
  juice: { w: 1, h: 5.5, look: (x, y, n) => (y > 5 ? (x < 0.25 || x >= 0.75 ? null : '#3f8f3e') : y > 4 ? (x < 0.25 || x >= 0.75 ? null : '#f7b04a') : y > 1.5 && y < 3 ? '#fff4d2' : n % 3 ? '#f08c1e' : '#c8323a') },
  cereal: { w: 1.75, h: 5.5, look: (x, y, n) => { const c = pick(['#f0b429', '#d8432e', '#2f7fc4'], n); return y > 4 && y < 5 && x > 0.25 && x < 1.5 ? '#ffffff' : (x - 0.9) ** 2 * 6 + (y - 1.8) ** 2 < 1.6 ? '#f7e3b0' : x >= 1.5 ? shade(c, 0.8) : c; } },
  eggs: { w: 2.25, h: 2.5, look: (x, y) => (y > 1.5 ? ((x * 2) % 1 < 0.75 && y < 2.5 ? '#f3dfc6' : null) : (x * 2) % 1 < 0.5 ? '#aeb4b0' : '#8f9692') },
  pasta: { w: 1.25, h: 5, look: (x, y, n) => (y > 4.5 ? '#1f4f94' : y > 1.5 && y < 3.5 ? ((x * 4 + y * 2) % 3 < 1.5 ? '#f2cf6a' : '#d9ac3e') : n % 3 ? '#2a62b0' : '#b5322a') },
  tomatoCan: { w: 1.25, h: 3.5, look: (x, y, n) => (y < 0.5 || y > 3 ? '#c3ccd1' : x < 0.25 ? '#e2705f' : y > 1 && y < 2.5 && x > 0.4 && x < 1 ? '#fff4d2' : n % 3 ? '#c8322a' : '#4f8f3e') },
  bread: { w: 2, h: 3, look: (x, y) => ((x - 1) ** 2 + ((y - 1) / 2) ** 2 > 1 ? null : y > 2 ? '#e2a860' : (x * 2 + y * 0.5) % 1 < 0.3 ? '#f0cf96' : y < 0.75 ? '#a3672f' : '#c98a45') },
  baguette: { w: 0.75, h: 5.5, look: (x, y) => (y < 2 ? '#f1ead6' : (y + x * 2) % 1.5 < 0.5 ? '#f0cf96' : '#c98a45') },
  chips: { w: 1.5, h: 5, look: (x, y, n) => { const c = pick(['#d8432e', '#f0b429', '#3f9e5a', '#8a4a9c'], n); return y < 0.5 || y > 4.5 ? shade(c, 0.72) : (x - 0.75) ** 2 * 6 + (y - 2) ** 2 < 1.2 ? '#f8dc7a' : y > 3 && y < 4 ? '#ffffff' : x < 0.25 ? shade(c, 1.3) : c; } },
  choco: { w: 1.75, h: 2.5, look: (x, y, n) => (y > 0.5 && y < 1.5 && x > 0.25 && x < 1.5 ? '#f2d489' : x < 0.25 || x >= 1.5 ? '#c3ccd1' : pick(['#5e2f7a', '#7a2f2a', '#2f4f7a'], n)) },
  pills: { w: 1.75, h: 3.5, look: (x, y, n) => { const c = pick(['#3f8fd8', '#36a884', '#e2705f', '#8a6fc8', '#e8a83a'], n); return y < 1 ? c : x > 1 && y > 1.75 && y < 2.75 ? c : '#fbfcfc'; } },
  pillsTall: { w: 1.25, h: 4.5, look: (x, y, n) => { const c = pick(['#36a884', '#3f8fd8', '#d8568a'], n); return y > 2.75 ? c : x > 0.25 && x < 0.75 && y > 1 && y < 2 ? c : '#f7f9fa'; } },
  syrup: { w: 0.75, h: 3.5, look: (x, y, n) => (y > 2.75 ? (x < 0.25 ? null : '#f7f9fa') : y > 0.75 && y < 2 ? '#fdf6e0' : n % 2 ? '#8a4a1e' : '#2f7a5a') },
  tubeBox: { w: 2, h: 1.5, look: (x, y, n) => (x < 0.5 ? pick(['#3f8fd8', '#e2705f', '#36a884'], n) : y > 1 ? '#ffffff' : '#e3e9ec') },
  lipstick: { w: 0.5, h: 3.5, look: (x, y, n) => (y > 2 ? (y > 3 && x < 0.25 ? null : pick(['#c8283c', '#e4568a', '#a83a5a', '#e2705f'], n)) : y > 1.5 ? '#e3bf6a' : '#23262b') },
  perfume: { w: 1.25, h: 4, look: (x, y, n) => (y > 3 ? (x < 0.4 || x > 0.85 ? null : '#d9ae52') : y > 1 && y < 2 && x > 0.25 && x < 1 ? '#ffffff' : pick(['#f3b7cc', '#c9b6ee', '#f6d9a0', '#a9d6ea'], n)) },
  cream: { w: 1.25, h: 2, look: (x, y, n) => (y > 1.25 ? pick(['#e8c878', '#23262b', '#e4568a'], n) : x < 0.25 ? '#ffffff' : '#f6e9ee') },
  polish: { w: 0.75, h: 3, look: (x, y, n) => (y > 1.5 ? (x < 0.25 ? null : '#23262b') : pick(['#e4568a', '#c8283c', '#8a6fc8', '#36a884', '#e8a83a'], n)) },
  palette: { w: 1.75, h: 2.5, look: (x, y, n) => (x < 0.25 || x >= 1.5 || y < 0.5 || y > 2 ? '#23262b' : pick(['#e8b0a0', '#c8785a', '#a78be0', '#f3d9b0', '#d8568a'], Math.floor(x * 2) + (y > 1.25 ? 2 : 0) + n)) },
};
type Slot = [number, number, Pack, number];
/** Line goods up along a shelf: a few facings of one product, then the next one. */
export function lineUp(goods: string[], len: number, seed: number): Slot[] {
  const out: Slot[] = [];
  let u = 0.25;
  for (let n = 0; n < 60; n++) {
    const hv = h2(n, seed);
    const pack = PACK[goods[hv % goods.length]];
    const facings = 2 + ((hv >>> 5) % 3);
    for (let k = 0; k < facings; k++) {
      if (u + pack.w > len - 0.2) return out;
      if (h2(n * 7 + k, seed, 3) % 13) out.push([u, u + pack.w, pack, hv >>> 8]); // now and then one is sold
      u += pack.w + 0.25;
    }
  }
  return out;
}
/** Colour of the goods at (u, y above the shelf), or null where the back of the shelf shows. */
export function packAt(slots: Slot[], u: number, y: number): string | null {
  for (const [a, b, pack, n] of slots) if (u >= a && u < b) return y < pack.h ? pack.look(u - a, y, n) : null;
  return null;
}
