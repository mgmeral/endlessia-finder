/**
 * Office furniture with fine-grid detail: desks with readable screens and clutter, swivel chairs,
 * open bookshelves, filing cabinets, leafy plants and the water cooler. Same footprints, params and
 * anchors as before, so rooms generated earlier keep their layout.
 */
import type { IsoItem } from '../../shared/world/iso/types';
import { FINE, box, h2, hiCanvas, outline, px, shade, type BoxStyle, type C2 } from './raster';
import { drum3, paintX, paintY } from './fine';

interface OfficeSprite {
  frames: HTMLCanvasElement[];
  fps: number;
  gx: number;
  gy: number;
}
type Params = IsoItem['p'];
type Draw = (ctx: C2, gx: number, gy: number, f: number) => void;

const HMAX = 72;
function prop(a: number, b: number, draw: Draw, frames = 1, fps = 1): OfficeSprite {
  const gx = 2 * b + 6;
  const gy = HMAX + 6;
  const list: HTMLCanvasElement[] = [];
  for (let f = 0; f < frames; f++) list.push(outline(hiCanvas(2 * (a + b) + 12, a + b + HMAX + 12, (ctx) => draw(ctx, gx, gy, f)), 0.45));
  return { frames: list, fps, gx, gy };
}
const P = (gx: number, gy: number, i: number, j: number, z = 0) => ({ x: gx + 2 * (i - j), y: gy + i + j - z });
const B = (ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, st: BoxStyle | string) => {
  const p = P(gx, gy, i, j, z);
  box(ctx, p.x, p.y, a, b, h, st);
};
/** Paint a flat patch lying at height z; fn gets local (u, v) in steps. */
function top(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, fn: (u: number, v: number) => string | null) {
  for (let u = 0; u < a; u += FINE / 2)
    for (let v = 0; v < b; v += FINE / 2) {
      const c = fn(u, v);
      if (!c) continue;
      const q = P(gx, gy, i + u, j + v, z);
      px(ctx, q.x - FINE, q.y, 2 * FINE, FINE, c);
    }
}
const pick = <T,>(arr: readonly T[], n: number) => arr[Math.abs(n) % arr.length];

// ---------------------------------------------------------------- desk

const SYNTAX = ['#89b4fa', '#a6e3a1', '#f9e2af', '#f38ba8', '#cba6f7', '#94e2d5'];

/** Thin-bezel monitor facing +Y: an editor (even looks), a dashboard with live charts (odd) or a customer record (-1). */
export function screen(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, w: number, look: number, dark: boolean, f: number) {
  B(ctx, gx, gy, i + w / 2 - 2, j, z, 4, 3, 0.5, '#3a4248');
  B(ctx, gx, gy, i + w / 2 - 0.5, j + 0.5, z + 0.5, 1, 1, 4, '#4a545a');
  B(ctx, gx, gy, i, j + 0.5, z + 4, w, 1, 10, { top: '#59636a', left: '#14181d', right: '#262c33' });
  const kind = dark ? 2 : look < 0 ? 3 : look % 2;
  const bg = kind === 2 ? '#03120a' : kind === 1 ? '#18223a' : '#1e1e2e';
  paintY(ctx, gx, gy, j + 1.5, i + 0.5, i + w - 0.5, z + 5, z + 13.5, (uu, zz) => {
    const u = uu - i - 0.5;
    const W = w - 1;
    const v = z + 13.5 - zz; // down from the top of the picture
    const row = Math.floor(v / 1.5);
    const ink = v % 1.5 < 1;
    if (kind === 3) {
      // caller's card on the left, call log on the right, a green bar while the line is open
      if (v < 1.2) return '#1f6fb5';
      if (u < W * 0.36) {
        if (v < 4) return Math.hypot((u - W * 0.18) * 2.4, v - 2.8) < 1.2 ? '#e8b48e' : '#dce6ef';
        return ink && u > 0.4 && u < W * 0.3 ? (row === 5 ? (f ? '#27ae60' : '#58d68d') : '#8fa3b5') : '#dce6ef';
      }
      return ink && u > W * 0.42 && u < W * 0.6 + (h2(row, 3) % 6) / 2 && u < W - 0.4 ? (row % 3 === 1 ? '#5b7fa3' : '#b4c0cb') : '#f7f9fb';
    }
    if (kind === 1) {
      // cards on top, bars and a line below
      if (v < 1) return '#2b3a5e';
      if (v < 3.5) return u % 3 < 2.5 ? pick(['#26345a', '#2d4a4f', '#4a3552'], Math.floor(u / 3)) : bg;
      const col = Math.floor(u / 0.75);
      const bar = 1 + (h2(col, look, col === 9 ? f : 0) % 9) / 2;
      if (u < W * 0.6) return u % 0.75 < 0.5 && 8.4 - v < bar ? pick(['#22d3ee', '#4ade80', '#38bdf8'], col >> 2) : bg;
      return Math.abs(6 - Math.sin(u * 1.7 + look + f * 0.4) * 1.4 - v) < 0.35 ? '#fbbf24' : bg;
    }
    if (kind === 0) {
      if (v < 1) return u < 2.5 ? '#45475a' : '#313244'; // tabs
      if (u < 1.6) return ink && u > 0.3 && u < 0.6 + (h2(row, look) % 4) / 4 ? '#6c7086' : '#181825'; // file tree
    }
    const indent = 2 + (h2(row, look, 7) % 3) * 0.75;
    const len = 1.5 + (h2(row, look, 3) % 10) / 2;
    if (kind === 0 && row === 4 && u > indent + len + 0.25 && u < indent + len + 0.6) return f ? '#f5e0dc' : bg; // the cursor blinks
    if (!ink || u < indent || u > Math.min(indent + len, W - 0.5)) return bg;
    if (h2(Math.floor(u * 2), row, look) % 6 === 0) return bg;
    return kind === 2 ? ((row + Math.floor(u) + f) % 4 ? '#22c55e' : '#bbf7d0') : pick(SYNTAX, h2(Math.floor(u / 1.25), row, look));
  });
}

export function mug(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, c: string, f: number) {
  drum3(ctx, gx, gy, i, j, z, 0.75, 3, c, undefined, undefined, '#4a2c20');
  const q = P(gx, gy, i, j, z);
  px(ctx, q.x + 2, q.y - 2.5, 1, 0.5, c);
  px(ctx, q.x + 2.5, q.y - 2, 0.5, 1, c);
  px(ctx, q.x + 2, q.y - 1, 1, 0.5, c);
  px(ctx, q.x - 0.5 + (f % 2), q.y - 6, 0.5, 1.5, 'rgba(255,255,255,0.5)');
}

export function officeDesk(p: Params): OfficeSprite {
  const dark = !!p.dark;
  const v = Number(p.v ?? 0);
  const col = String(dark ? '#2b2e38' : p.c ?? '#d9c3a1');
  const a = Number(p.w ?? (Number(p.monitors) === 3 ? 32 : 24));
  const metal = dark ? '#3d434d' : '#5a646b';
  const H = 12;
  const drawersLeft = v % 3 === 0;
  return prop(a, 12, (ctx, gx, gy, f) => {
    // shade under the top, a modesty panel, slim steel legs and a drawer unit on one side
    top(ctx, gx, gy, 1, 2, 0, a - 2, 9, () => '#33231f');
    B(ctx, gx, gy, 2, 2, 4, a - 4, 0.5, H - 4, { top: metal, left: shade(col, 0.52), right: shade(col, 0.6) });
    const di = drawersLeft ? 1.5 : a - 7.5;
    for (const [li, lj] of [[1, 2], [a - 2, 2], [1, 10.5], [a - 2, 10.5]] as const) B(ctx, gx, gy, li, lj, 0, 1, 1, H, { top: metal, left: shade(metal, 0.75), right: metal, edge: false });
    B(ctx, gx, gy, di, 3, 1, 6, 7.5, H - 1.5, { top: '#cfd6da', left: '#aab4ba', right: '#c3ccd1' });
    paintY(ctx, gx, gy, 10.5, di, di + 6, 1, H - 0.5, (u, z) => {
      const s = (z - 1) % 3.5;
      if (s < 0.5) return '#7d878d';
      return s > 1.9 && s < 2.5 && Math.abs(u - di - 3) < 1 ? '#5a646b' : null;
    });
    // the top, with a lit front edge and a little grain
    B(ctx, gx, gy, 0, 1, H, a, 11, 1.5, { top: col, left: shade(col, 0.7), right: shade(col, 0.84) });
    const z = H + 1.5;
    if (!dark) top(ctx, gx, gy, 0.5, 1.5, z, a - 1, 10, (u, w) => (h2(Math.floor(w * 2), Math.floor(u / 4), v) % 7 === 0 ? shade(col, 0.95) : null));
    paintY(ctx, gx, gy, 12, 0, a, H + 1, H + 1.5, () => shade(col, 1.12));
    // desk mat, keyboard with separate keys, mouse
    const mid = a / 2;
    const mat = dark ? '#1b1d25' : pick(['#3b4252', '#54606e', '#6b4f5b', '#3f5c58'], v >> 2);
    top(ctx, gx, gy, mid - 6, 6.2, z, 12, 4.8, () => mat);
    top(ctx, gx, gy, mid - 4.5, 7, z + 0.5, 7, 2.6, (u, w) => (u < 0.25 || u > 6.7 || w > 2.3 ? '#9aa5ab' : (u * 2) % 1.5 < 1 && w % 0.9 < 0.6 ? (dark ? pick(['#f472b6', '#38bdf8', '#a3e635'], Math.floor(u) + f) : '#f4f6f7') : '#b9c2c7'));
    top(ctx, gx, gy, mid + 3.6, 7.4, z + 0.5, 1.2, 1.8, (_, w) => (w < 0.5 ? '#c5ccd0' : '#f4f6f7'));
    const mons = Number(p.monitors ?? 1);
    if (mons >= 3) [1, 11, 21].forEach((mi, n) => screen(ctx, gx, gy, mi, 2, z, 10, v + n, dark, f));
    else if (mons === 2) [mid - 10.5, mid + 0.5].forEach((mi, n) => screen(ctx, gx, gy, mi, 2, z, 10, v + n, dark, f));
    else screen(ctx, gx, gy, mid - 6, 2, z, 12, v, dark, f);
    // the owner's things: always something, a different mix on every desk
    if (p.mug || v % 4 === 1) mug(ctx, gx, gy, 3, 9, z, pick(['#e17055', '#0984e3', '#f5f6fa', '#00b894'], v), f);
    if (!p.plant && v % 5 < 2) {
      // a pile of notebooks with a pen on it
      B(ctx, gx, gy, a - 5, 6, z, 3.5, 2.8, 1, { top: '#d35f5f', left: '#f2efe6', right: '#e3dfd2' });
      B(ctx, gx, gy, a - 4.7, 6.2, z + 1, 3.3, 2.6, 1, { top: '#4f86c6', left: '#f2efe6', right: '#e3dfd2' });
      top(ctx, gx, gy, a - 4.4, 7.4, z + 2, 2.4, 0.3, () => '#f9ca24');
    }
    if (v % 5 >= 3) top(ctx, gx, gy, 1.5, 6, z, 2.2, 2.2, (u, w) => (w > 0.6 && w % 0.8 < 0.3 && u > 0.4 && u < 1.8 ? '#c9a227' : '#ffe66d'));
    const cans = Number(p.cans ?? 0);
    for (let c = 0; c < cans; c++) drum3(ctx, gx, gy, a - 2 - c * 2.5, 9.5, z, 0.65, 4, pick(['#2ed573', '#ff4757', '#1e90ff', '#ffa502'], c + v), undefined, undefined, '#dfe6e9');
    if (p.plant) {
      drum3(ctx, gx, gy, a - 2.5, 4.5, z, 1, 3, '#c0703a', undefined, undefined, '#4a3426');
      const q = P(gx, gy, a - 2.5, 4.5, z + 3);
      for (let k = 0; k < 9; k++) {
        const an = -Math.PI * (k / 8);
        for (let t = 0; t < 5; t += 0.5) px(ctx, q.x + Math.cos(an) * t * 0.9, q.y + Math.sin(an) * t - (t < 3 ? t * 0.4 : 1.2), 1, 1, k % 2 ? '#2f9e5a' : t > 3 ? '#7bd88f' : '#45b86b');
      }
    }
    if (p.figurine) {
      const c = pick(['#e74c3c', '#f1c40f', '#6c5ce7'], v);
      B(ctx, gx, gy, 1, 3, z, 2, 2, 0.5, '#2d3436');
      B(ctx, gx, gy, 1.5, 3.5, z + 0.5, 1, 1, 4, c);
      B(ctx, gx, gy, 1.3, 3.3, z + 4.5, 1.4, 1.4, 2, '#f5d0b5');
    }
  }, 2, 1.5);
}

// ---------------------------------------------------------------- chair

/** Dining chair with a slatted back: `facing` is where the sitter looks (0 +X, 1 +Y, 2 -X, 3 -Y). */
function woodChair(p: Params): OfficeSprite {
  const c = String(p.c ?? '#8b5e3c');
  const facing = Number(p.facing ?? 3);
  const wood = { top: shade(c, 1.2), left: shade(c, 0.72), right: shade(c, 0.9) };
  return prop(7, 7, (ctx, gx, gy) => {
    const back = () => {
      const alongX = facing % 2 === 1;
      const at = facing === 0 || facing === 1 ? 0.6 : 5.5;
      const bar = (u: number, z: number, l: number, h: number) => (alongX ? B(ctx, gx, gy, u, at, z, l, 0.9, h, wood) : B(ctx, gx, gy, at, u, z, 0.9, l, h, wood));
      bar(0.75, 8, 0.9, 10.5);
      for (const u of [2.3, 3.4, 4.5]) bar(u, 9, 0.5, 7.5);
      bar(5.35, 8, 0.9, 10.5);
      bar(0.75, 16.5, 5.5, 2);
    };
    for (const [i, j] of [[0.75, 0.75], [5.25, 0.75], [0.75, 5.25], [5.25, 5.25]]) B(ctx, gx, gy, i, j, 0, 1, 1, 6.5, wood);
    if (facing < 2) back();
    B(ctx, gx, gy, 0.5, 0.5, 6.5, 6, 6, 1.5, wood);
    if (facing >= 2) back();
  });
}
export function officeChair(p: Params): OfficeSprite {
  if (p.wood || Number(p.facing ?? 3) % 2 === 0) return woodChair(p);
  const col = String(p.c ?? '#2d3436');
  const lit = shade(col, 1.16);
  const facingDown = Number(p.facing ?? 3) === 1;
  return prop(7, 7, (ctx, gx, gy) => {
    // five-star base on castors, then the gas lift
    const c = P(gx, gy, 3.5, 3.5, 1.5);
    for (let k = 0; k < 5; k++) {
      const an = (k / 5) * Math.PI * 2 + 0.5;
      for (let t = 0; t <= 6; t += 0.5) px(ctx, c.x + Math.cos(an) * t, c.y + Math.sin(an) * t * 0.5, 1, 1, '#5d676e');
      px(ctx, c.x + Math.cos(an) * 6 - 0.5, c.y + Math.sin(an) * 3 + 0.5, 1.5, 1.5, '#23282d');
    }
    px(ctx, c.x - 0.5, c.y - 5, 1.5, 5, '#8b969d');
    // a back seen from the room side: frame, mesh and lumbar bar
    const back = (j: number) => {
      B(ctx, gx, gy, 3, j, 5, 1, 1, 6, '#4a545a');
      B(ctx, gx, gy, 0.75, j, 10, 5.5, 1, 9, { top: lit, left: shade(col, 0.82), right: shade(col, 0.92) });
      B(ctx, gx, gy, 1.5, j, 19, 4, 1, 1, { top: lit, left: shade(col, 0.9), right: col });
      paintY(ctx, gx, gy, j + 1, 1.5, 5.5, 11.5, 18, (u, z) => (Math.abs(z - 13.5) < 0.6 ? shade(col, 0.95) : (Math.floor(u * 4) + Math.floor(z * 2)) % 2 ? shade(col, 0.6) : shade(col, 0.74)));
    };
    if (facingDown) back(0);
    B(ctx, gx, gy, 0.5, 0.5, 6, 6, 6, 1, { top: shade(col, 0.8) });
    B(ctx, gx, gy, 0.75, 0.75, 7, 5.5, 5.5, 1.5, { top: lit, left: shade(col, 0.8), right: col });
    for (const i of [0, 6.25]) {
      B(ctx, gx, gy, i, 3, 7, 0.75, 0.75, 4, '#4a545a');
      B(ctx, gx, gy, i, 1.5, 11, 0.75, 3.5, 0.75, '#30363b');
    }
    if (!facingDown) back(6);
  });
}

// ---------------------------------------------------------------- storage

const BOOKS = ['#b5483f', '#3b75a8', '#3f8f5f', '#d99a3a', '#7d5a9c', '#e9e2cf', '#c86a3c', '#2f4a68', '#8a9a5b'];

export function officeBookshelf(p: Params, alongY: boolean): OfficeSprite {
  const wood = p.dark ? '#4a2f1f' : '#7a5336';
  const v = Number(p.v ?? 0);
  const a = alongY ? 7 : 20;
  const b = alongY ? 20 : 7;
  const H = 42;
  return prop(a, b, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0, 0, 0, a, b, H, { top: shade(wood, 1.2), left: shade(wood, 0.76), right: shade(wood, 0.96) });
    const face = alongY ? 0.96 : 0.8;
    const pitch = 9.5;
    // lay the books out once per shelf: [from, to, height, colour, lean]
    const shelves = [0, 1, 2, 3].map((s) => {
      const out: [number, number, number, string, boolean][] = [];
      let u = 1.25;
      for (let k = 0; u < 18.5; k++) {
        const hv = h2(k, s, v);
        if (hv % 11 === 0) { u += 1.25; continue; }
        const w = 0.5 + ((hv >>> 5) % 4) * 0.25;
        const c = hv % 17 === 1 ? BOOKS[5] : pick(BOOKS, (hv >>> 9) + (k >> 2));
        out.push([u, Math.min(18.75, u + w), 5 + ((hv >>> 13) % 5) * 0.5, c, hv % 13 === 2]);
        u += w;
      }
      return out;
    });
    const thing = h2(v, 5) % 4; // one shelf keeps a storage box and a vase instead of books
    const paint = (u: number, z: number): string => {
      if (u < 0.75 || u > 19.25 || z < 3 || z > H - 1) return shade(wood, face * (z > H - 1 ? 1.15 : u < 0.25 ? 1.2 : 1));
      const s = Math.floor((z - 3) / pitch);
      const y = (z - 3) % pitch;
      if (s > 3) return shade(wood, face);
      if (y < 1) return shade(wood, face * (y >= 0.5 ? 1.25 : 0.95)); // the board and its lit lip
      const h = y - 1;
      if (s === thing) {
        if (u > 2 && u < 8 && h < 5) return h > 4 ? '#e8dcc0' : u > 4.3 && u < 5.7 && h > 2 && h < 3 ? '#6b5a40' : '#cbb68d';
        if (u > 11 && u < 14 && h < 4.5 - Math.abs(u - 12.5) * 0.8) return u > 13 ? '#6fc3c9' : '#3f97a0';
        if (u > 11.2 && u < 13.8 && h < 7.5 && h2(Math.floor(u * 4), Math.floor(h * 2), v) % 3) return h > 6 ? '#8fd694' : '#3f9e63';
        if (u > 15 && u < 18.5 && h < 3) return pick(BOOKS, Math.floor(h) + v); // a lying stack
      } else
        for (const [f0, f1, bh, c, lean] of shelves[s]) {
          const uu = lean ? u - h * 0.12 : u;
          if (uu < f0 || uu >= f1 || h >= bh) continue;
          if (uu - f0 < 0.25) return shade(c, face * 1.14);
          return (h > 1 && h < 1.6) || (h > bh - 1.6 && h < bh - 1) ? shade(c, face * 0.72) : shade(c, face);
        }
      return shade(wood, h > pitch - 3 ? 0.26 : 0.36); // the dark back of the case
    };
    if (alongY) paintX(ctx, gx, gy, a, 0, b, 0, H, paint);
    else paintY(ctx, gx, gy, b, 0, a, 0, H, paint);
    // something kept on top
    if (v % 3 === 0) B(ctx, gx, gy, alongY ? 1.5 : 3, alongY ? 3 : 1.5, H, alongY ? 4 : 6, alongY ? 6 : 4, 4, { top: '#d9c49a', left: '#b39b6c', right: '#c8b183' });
  });
}

export function officeCabinet(p: Params, alongY: boolean): OfficeSprite {
  const v = Number(p.v ?? 0);
  const col = pick(['#95a5a6', '#c8d0d4', '#7f8fa6', '#b8b28f'], v);
  const a = alongY ? 8 : 12;
  const b = alongY ? 12 : 8;
  const H = 22;
  return prop(a, b, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0.25, 0.25, 0, a - 0.5, b - 0.5, 1.5, '#2d3436');
    B(ctx, gx, gy, 0, 0, 1, a, b, H - 1, { top: shade(col, 1.14), left: shade(col, 0.78), right: shade(col, 0.95) });
    const face = alongY ? 0.95 : 0.78;
    const open = h2(v, 3) % 5; // now and then a drawer is not quite shut
    const paint = (u: number, z: number): string | null => {
      const s = Math.floor((z - 1.5) / 6.7);
      const y = (z - 1.5) % 6.7;
      if (z < 1.5 || s > 2) return null;
      if (u < 0.5 || u > 11.5 || y < 0.5) return shade(col, face * 0.62);
      if (y > 6.1) return shade(col, face * 1.2);
      if (y > 3.6 && y < 5.4 && u > 4.4 && u < 7.6) return y > 5 || u < 4.8 || u > 7.2 ? '#8d979d' : '#f7f5ea'; // label
      if (y > 1.8 && y < 2.8 && u > 4 && u < 8) return y > 2.3 ? '#eef2f4' : '#5a646b'; // handle
      return shade(col, face * (s === open ? 1.08 : 1));
    };
    if (alongY) paintX(ctx, gx, gy, a, 0, b, 1, H, paint);
    else paintY(ctx, gx, gy, b, 0, a, 1, H, paint);
    if (v % 4 === 1) {
      // a letter tray
      for (let k = 0; k < 3; k++) B(ctx, gx, gy, 1.5, 1.5, H + k * 1.5, 5, 4.5, 0.75, { top: '#fbfaf5', left: '#4a545a', right: '#5d676e' });
    } else if (v % 4 === 2) {
      drum3(ctx, gx, gy, 4, 4, H, 1.6, 4, '#e9e4d8', undefined, undefined, '#4a3426');
      foliage(ctx, P(gx, gy, 4, 4, H + 4), v, 9, 5);
    }
  });
}

// ---------------------------------------------------------------- plants and the water cooler

const GREENS = ['#1f6f43', '#2f9455', '#46b368', '#7fd488'];
/** Arching stems with real leaves: dark behind, bright in front, a light rib down the middle. */
function foliage(ctx: C2, c: { x: number; y: number }, seed: number, height: number, spread: number) {
  const n = 13;
  for (let k = 0; k < n; k++) {
    const hv = h2(k, seed, 77);
    const side = ((k * 5) % n) / (n - 1) * 2 - 1;
    const len = height * (0.55 + 0.45 * (1 - Math.abs(side)) + ((hv % 20) - 10) / 100);
    const tipX = c.x + side * spread;
    const tipY = c.y - len;
    for (let t = 0; t <= 1; t += 0.06) px(ctx, c.x + (tipX - c.x) * t * t, c.y + (tipY - c.y) * t, 0.5, 1, '#2c6b3f');
    const depth = k < 5 ? 0 : k < 10 ? 1 : 2;
    const L = 2.4 + height * 0.09;
    const dx = side * 0.85;
    const dy = -0.55 + Math.abs(side) * 0.9;
    const m = Math.hypot(dx, dy) || 1;
    for (let t = -L; t <= L; t += 0.5) {
      const w = (1 - (t / L) ** 2) * (1.1 + height * 0.035);
      for (let s = -w; s <= w; s += 0.5) {
        const x = tipX + (dx / m) * t - (dy / m) * s;
        const y = tipY + (dy / m) * t + (dx / m) * s;
        px(ctx, x, y, 0.5, 0.5, Math.abs(s) < 0.3 ? GREENS[Math.min(3, depth + 2)] : GREENS[s * (dx >= 0 ? 1 : -1) < 0 ? depth + 1 : depth]);
      }
    }
  }
}

export function officePlant(p: Params): OfficeSprite {
  const v = Number(p.v ?? 0);
  const pot = pick(['#c0703a', '#e6e9ea', '#3a4248', '#9a7763'], v);
  const tall = v % 2 === 0;
  return prop(8, 8, (ctx, gx, gy) => {
    drum3(ctx, gx, gy, 4, 4, 0, 2.7, 1, shade(pot, 0.7));
    drum3(ctx, gx, gy, 4, 4, 1, 2.6, 6, pot, (_, z) => (z > 2 && z < 3 ? shade(pot, 0.88) : null));
    drum3(ctx, gx, gy, 4, 4, 7, 3, 1.5, shade(pot, 1.08), undefined, undefined, '#4a3426');
    foliage(ctx, P(gx, gy, 4, 4, 8.5), v, tall ? 27 : 15, tall ? 7.5 : 8);
  });
}

export function officeCooler(): OfficeSprite {
  return prop(6, 6, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0, 0, 0, 6, 6, 15, { top: '#f4f7f8', left: '#b9c4c9', right: '#dde4e7' });
    // the tap recess: hot and cold levers over a drip tray
    paintY(ctx, gx, gy, 6, 1, 5, 5.5, 12.5, (u, z) => {
      if (z < 6.5) return '#8b969d';
      if (z > 9.5 && z < 11 && u > 1.6 && u < 2.5) return '#e05b4b';
      if (z > 9.5 && z < 11 && u > 3.4 && u < 4.3) return '#3f8fe0';
      return '#5f6a70';
    });
    paintX(ctx, gx, gy, 6, 1.5, 4.5, 2, 12, (_, z) => (z % 1.5 < 0.5 ? '#bcc7cc' : null)); // vents
    drum3(ctx, gx, gy, 3, 3, 15, 1.3, 1.5, '#cfe6f5');
    drum3(ctx, gx, gy, 3, 3, 16.5, 2.1, 11, '#7cc0f0', (az, z) => (z > 8 ? '#d5ecfa' : z > 7.4 ? '#f2fbff' : Math.floor(z) % 3 === 0 ? '#68aee2' : az > 0.92 || az < 0.02 ? '#c4e6fb' : null), undefined, '#e3f3fc');
  });
}
