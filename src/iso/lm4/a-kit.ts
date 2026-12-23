/**
 * Shared drawing kit of lm4/a.ts: textured walls and roofs, real 3D-lit heightfields for hills and
 * cliffs, shaded mountain backdrops, water, trees, people and boats. Same iso conventions as
 * landmarkProps.ts (light from the upper right). Anything big is computed per fine pixel into an
 * image buffer; parts that do not move are drawn once per sprite and reused by every frame.
 */
import { P, R, line, poly, prop as baseProp, type Draw, type LandmarkSprite } from '../landmarkProps';
import { dome3 } from '../fine';
import { FINE, canvas, h2, hiCanvas, px, shade, shearOnto, type BoxStyle, type C2 } from '../raster';
import { drawText, textWidth } from '../../assets/procedural/font';

type XY = { x: number; y: number };
export const pick = <T,>(arr: readonly T[], n: number) => arr[Math.floor(Math.abs(n)) % arr.length];
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const SKIN = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac'];
export const CLOTH = ['#b5443a', '#3f78a8', '#4a8a5a', '#d9983a', '#75508f', '#2d3436', '#e6e6e0', '#c06030', '#2f8576'];

// ---------------------------------------------------------------- still layers

let slot = 0;
let nested = 0;
let lone = false;
/** Column shafts drawn so far in this sprite. */
const shafts = new Map<string, HTMLCanvasElement>();
let stills: HTMLCanvasElement[] = [];

/** Like landmarkProps' prop, but layers drawn through `still` are kept between the frames. */
export function prop(a: number, b: number, draw: Draw, frames = 1, fps = 1): LandmarkSprite {
  stills = [];
  nested = 0;
  lone = frames === 1;
  shafts.clear();
  try {
    return baseProp(a, b, (ctx, gx, gy, f) => {
      slot = 0;
      draw(ctx, gx, gy, f);
    }, frames, fps);
  } finally {
    stills = [];
  }
}
/** Draw a part that does not move: painted on the first frame, copied on the others (a single frame needs no copy). */
export function still(ctx: C2, draw: (ctx: C2) => void) {
  if (nested || lone) return draw(ctx);
  const k = slot++;
  if (!stills[k]) {
    nested++;
    stills[k] = hiCanvas(ctx.canvas.width / 2, ctx.canvas.height / 2, draw);
    nested--;
  }
  ctx.drawImage(stills[k], 0, 0, ctx.canvas.width / 2, ctx.canvas.height / 2);
}

// ---------------------------------------------------------------- colour and noise

const packed = new Map<string, number>();
const pack = (c: string) => {
  let v = packed.get(c);
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    packed.set(c, v);
  }
  return v;
};
const ramps = new Map<string, Uint32Array>();
/** Tone k of a colour, k = 16 is the colour itself, one step is about 3.5% of light. */
function tone(c: string, k: number): number {
  let r = ramps.get(c);
  if (!r) {
    r = new Uint32Array(32);
    for (let t = 0; t < 32; t++) r[t] = pack(shade(c, 1 + (t - 16) * 0.036));
    ramps.set(c, r);
  }
  return r[k < 0 ? 0 : k > 31 ? 31 : k | 0];
}
const smooth = (t: number) => t * t * (3 - 2 * t);
/** The last mixing step of h2. */
const stir = (h: number) => {
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  return (h ^ (h >>> 12)) >>> 0;
};
/** Smooth value noise, 0..1. */
export function vn(x: number, y: number, s = 0): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = smooth(x - i);
  const v = smooth(y - j);
  // h2 of the four corners, sharing its row and column terms
  const a0 = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b), a1 = Math.imul((i + 1) ^ 0x9e3779b9, 0x85ebca6b);
  const e = Math.imul(s, 0x165667b1), b0 = Math.imul(j ^ 0xc2b2ae35, 0x27d4eb2f) ^ e, b1 = Math.imul((j + 1) ^ 0xc2b2ae35, 0x27d4eb2f) ^ e;
  const a = stir(a0 ^ b0), b = stir(a1 ^ b0), c = stir(a0 ^ b1), d = stir(a1 ^ b1);
  return (a + (b - a) * u + (c + (d - c) * u - a - (b - a) * u) * v) / 4294967296;
}
export const fbm = (x: number, y: number, s = 0) => vn(x, y, s) * 0.6 + vn(x * 2.3, y * 2.3, s + 1) * 0.28 + vn(x * 5, y * 5, s + 2) * 0.12;
function hsl(c: string): [number, number, number] {
  const n = parseInt(c.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
  if (!d) return [0, 0, l];
  const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
}

type Put = (x: number, y: number, c: number) => void;
/** Paint fine pixels (in fine-pixel units of the sprite) inside a box of logical coordinates. */
function buffer(ctx: C2, x0: number, y0: number, x1: number, y1: number, draw: (put: Put, X0: number, Y0: number, X1: number, Y1: number) => void) {
  const X0 = Math.max(0, Math.floor(x0 * 2)), Y0 = Math.max(0, Math.floor(y0 * 2));
  const X1 = Math.min(ctx.canvas.width, Math.ceil(x1 * 2)), Y1 = Math.min(ctx.canvas.height, Math.ceil(y1 * 2));
  const w = X1 - X0, h = Y1 - Y0;
  if (w <= 0 || h <= 0) return;
  const data = new Uint32Array(w * h);
  draw((x, y, c) => {
    if (x >= X0 && x < X1 && y >= Y0 && y < Y1) data[(y - Y0) * w + x - X0] = c;
  }, X0, Y0, X1, Y1);
  const c = canvas(w, h);
  c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(data.buffer), w, h), 0, 0);
  ctx.drawImage(c, X0 / 2, Y0 / 2, w / 2, h / 2);
}

/** Many small rectangles of plain hex colours, batched into one image instead of one fill each. */
export function dabs(ctx: C2, x0: number, y0: number, x1: number, y1: number, draw: (dab: (x: number, y: number, w: number, h: number, c: string) => void) => void) {
  buffer(ctx, x0, y0, x1, y1, (put) => draw((x, y, w, h, c) => {
    const n = pack(c), xe = Math.round((x + w) * 2), ye = Math.round((y + h) * 2);
    for (let Y = Math.round(y * 2); Y < ye; Y++) for (let X = Math.round(x * 2); X < xe; X++) put(X, Y, n);
  }));
}

// ---------------------------------------------------------------- walls

type Mat = 'ashlar' | 'brick' | 'plaster' | 'wood' | 'none';
type Style = BoxStyle & { mat?: Mat };
/** Which masonry a wall colour stands for. */
function guess(c: string): Mat {
  const [h, s, l] = hsl(c);
  if (l < 0.42 && h > 12 && h < 40 && s > 0.2) return 'wood';
  if ((h < 24 || h > 350) && s > 0.28 && l < 0.62) return 'brick';
  if (s < 0.14 || (h > 24 && h < 56 && s < 0.58 && l < 0.88)) return 'ashlar';
  return 'plaster';
}
export const st = (c: string, mat: Mat = guess(c)): Style => ({ top: shade(c, 1.06), left: shade(c, 0.76), right: shade(c, 0.94), mat });
export const flat = (c: string): Style => ({ top: c, left: shade(c, 0.8), right: shade(c, 0.9), edge: false, mat: 'none' });

/** Masonry over a face. at(u, z) gives the screen point; only the pixels that differ are drawn. */
function masonry(ctx: C2, len: number, h: number, c: string, mat: Mat, dx: number, at: (u: number, z: number) => XY, seed: number) {
  if (mat === 'none' || len < 2 || h < 5) return;
  const run = (u0: number, u1: number, z: number, hh: number, col: string) => {
    for (let u = Math.max(0, u0); u < Math.min(len, u1); u += FINE) {
      const q = at(u, z);
      px(ctx, q.x + dx, q.y - hh, 1, hh, col);
    }
  };
  if (mat === 'plaster') {
    for (let z = 2; z < h - 2; z += 4)
      for (let u = 0; u < len; u += 3) {
        const n = h2(Math.floor(u / 3), z, seed) % 13;
        if (n < 2) run(u, u + 2 + (n ? 1.5 : 0), z, 2 + n, shade(c, n ? 0.96 : 1.05));
      }
    return;
  }
  if (mat === 'wood') {
    for (let z = 2; z < h; z += 2) for (let u = 0; u < len; u += 5) run(u, u + 5, z, FINE, shade(c, h2(u, z, seed) % 4 ? 0.88 : 0.8));
    return;
  }
  const ch = mat === 'brick' ? 2 : h > 40 ? 4 : 3;
  const bl = mat === 'brick' ? 1.5 : 2.5;
  for (let r = 0, z = 0; z < h - 1; r++, z += ch) {
    const top = Math.min(ch, h - z);
    for (let k = -1, u = r % 2 ? -bl / 2 : 0; u < len; k++, u += bl) {
      const n = h2(k, r, seed) % 16;
      if (n < 5) run(u, u + bl, z, top, shade(c, n === 0 ? 0.88 : n === 1 ? 0.94 : n === 2 ? 1.07 : n === 3 ? 0.97 : 1.03));
      if (n > 5 && mat === 'ashlar') run(u, u + FINE, z, top, shade(c, 0.93));
    }
    if (z) for (let u = 0; u < len; u += FINE) if (h2(Math.floor(u * 1.4), r, seed + 3) % 5) run(u, u + FINE, z, FINE, shade(c, mat === 'brick' ? 0.86 : 0.88));
  }
}
/** Solid iso box with textured faces, contact shade at the foot and a lit front corner. */
export function B(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, style: Style | string) {
  const s: Style = typeof style === 'string' ? { top: style } : style;
  const o = P(gx, gy, i, j, z);
  const left = s.left ?? shade(s.top, 0.72);
  const right = s.right ?? shade(s.top, 0.86);
  const f = FINE;
  const hex = left[0] === '#' && right[0] === '#' && h >= 3;
  if (h > 0) {
    for (let u = 0; u < a; u += f) px(ctx, o.x + 2 * (u - b), o.y + u + b - h, 1, h, left);
    for (let u = 0; u < b; u += f) px(ctx, o.x + 2 * (a - u) - 1, o.y + a + u - h, 1, h, right);
    if (hex && s.edge !== false) {
      const seed = R(i * 7 + j * 3 + z);
      masonry(ctx, a, h, left, s.mat ?? 'none', 0, (u, zz) => ({ x: o.x + 2 * (u - b), y: o.y + u + b - zz }), seed);
      masonry(ctx, b, h, right, s.mat ?? 'none', -1, (u, zz) => ({ x: o.x + 2 * (a - u), y: o.y + a + u - zz }), seed + 1);
      if (h >= 6) {
        // damp foot, sunlit rim and corner
        for (let u = 0; u < a; u += f) {
          px(ctx, o.x + 2 * (u - b), o.y + u + b - 1.5, 1, 1.5, shade(left, 0.82));
          px(ctx, o.x + 2 * (u - b), o.y + u + b - h, 1, f, shade(left, 1.12));
        }
        for (let u = 0; u < b; u += f) {
          px(ctx, o.x + 2 * (a - u) - 1, o.y + a + u - 1.5, 1, 1.5, shade(right, 0.84));
          px(ctx, o.x + 2 * (a - u) - 1, o.y + a + u - h, 1, f, shade(right, 1.14));
        }
        px(ctx, o.x + 2 * (a - b), o.y + a + b - h, f, h - 1, shade(right, 1.12));
      }
    }
  }
  // the top, one run per fine row
  for (let v = 0; v < a + b; v += f) {
    const m = v + f / 2;
    const l = m < b ? -2 * m : 2 * (m - 2 * b);
    const r = m < a ? 2 * m : 2 * (2 * a - m);
    px(ctx, o.x + l, o.y - h + v, r - l, f, s.top);
  }
  if (s.edge !== false && h > 0) {
    const rim = shade(s.top, 1.16);
    for (let u = 0; u < a; u += f) px(ctx, o.x + 2 * u - 1, o.y + u - h, 2, f, rim);
    for (let u = 0; u < b; u += f) px(ctx, o.x - 2 * u - 1, o.y + u - h, 2, f, rim);
    if (hex && a * b > 60 && s.mat && s.mat !== 'none')
      for (let k = 0; k < (a * b) / 7; k++) {
        const n = h2(k, seedOf(i, j), 9);
        const u = 1 + ((n % 97) / 97) * (a - 2), v = 1 + (((n >>> 9) % 89) / 89) * (b - 2);
        px(ctx, o.x + 2 * (u - v), o.y + u + v - h, 1 + (n >>> 20) % 3, f, shade(s.top, n & 1024 ? 0.93 : 1.06));
      }
  }
}
const seedOf = (i: number, j: number) => R(i * 13 + j * 7);
/** Soft shadow a block throws on the ground, away from the sun. */
export function shadow(ctx: C2, gx: number, gy: number, i: number, j: number, a: number, b: number, h: number, z = 0) {
  const l = Math.min(26, h / 3.4);
  const Q = (u: number, v: number) => { const q = P(gx, gy, u, v, z); return [q.x, q.y] as [number, number]; };
  poly(ctx, [Q(i, j), Q(i - l, j + l * 0.2), Q(i - l, j + b + l * 0.2), Q(i + a - l, j + b + l * 0.2), Q(i + a, j + b), Q(i, j + b)], 'rgba(24,28,44,0.22)');
}
/** Ground patch: grass, paving, sand or asphalt, picked from its colour. */
export function lawn(ctx: C2, gx: number, gy: number, i: number, j: number, a: number, b: number, c: string, z = 0) {
  const [h, s, l] = hsl(c);
  const grass = h > 56 && h < 160 && s > 0.12;
  const paved = !grass && l > 0.45 && a > 6 && b > 6;
  still(ctx, (t) => land(t, gx, gy, i, j, a, b, (u, v) => {
    if (grass) {
      const n = fbm(u * 0.13, v * 0.13, 3);
      const k = h2(Math.floor(u * 3), Math.floor(v * 3), 4) % 23;
      return tone(c, 16 + Math.floor((n - 0.5) * 9) + (k === 0 ? -3 : k === 1 ? 2 : k < 5 ? -1 : 0));
    }
    const n = Math.floor((vn(u * 0.12, v * 0.12, 6) - 0.5) * 4);
    const g = h2(Math.floor(u * 2), Math.floor(v * 2), 8) % 31;
    if (paved) {
      const row = Math.floor(v / 2.5);
      const uu = u + (row % 2) * 2;
      if (v % 2.5 < 0.3 || uu % 4 < 0.26) return tone(c, 13 + n);
      const slab = h2(Math.floor(uu / 4), row, 5) % 7;
      return tone(c, 16 + n + (slab === 0 ? -1 : slab === 1 ? 1 : 0) + (g === 0 ? -1 : 0));
    }
    return tone(c, 16 + n + (g === 0 ? -2 : g === 1 ? 2 : 0));
  }, z));
}
/** Per-pixel floor painter. */
function land(ctx: C2, gx: number, gy: number, i: number, j: number, a: number, b: number, fn: (u: number, v: number) => number, z = 0) {
  buffer(ctx, gx + 2 * (i - j - b), gy + i + j - z, gx + 2 * (i + a - j), gy + i + a + j + b - z, (put, X0, Y0, X1, Y1) => {
    for (let Y = Y0; Y < Y1; Y++)
      for (let X = X0; X < X1; X++) {
        const d = ((X + 0.5) / 2 - gx) / 2, s = (Y + 0.5) / 2 - gy + z;
        const u = (s + d) / 2, v = (s - d) / 2;
        if (u < i || v < j || u >= i + a || v >= j + b) continue;
        const c = fn(u, v);
        if (c) put(X, Y, c);
      }
  });
}
/** Floor painter with hex colours; null leaves the ground as it is. */
export const floor = (ctx: C2, gx: number, gy: number, i: number, j: number, a: number, b: number, fn: (u: number, v: number) => string | null, z = 0) =>
  still(ctx, (t) => land(t, gx, gy, i, j, a, b, (u, v) => { const c = fn(u, v); return c ? pack(c) : 0; }, z));
/** Cobbles or setts: rounded stones in staggered rows. */
export const cobbles = (ctx: C2, gx: number, gy: number, i: number, j: number, a: number, b: number, c: string, size = 1.3) =>
  still(ctx, (t) => land(t, gx, gy, i, j, a, b, (u, v) => {
    const r = Math.floor(v / size);
    const uu = u / size + (r % 2) * 0.5;
    const fu = uu - Math.floor(uu), fv = v / size - r;
    const n = h2(Math.floor(uu), r, 3) % 8;
    const wear = Math.floor((vn(u * 0.1, v * 0.1, 2) - 0.5) * 5);
    return tone(c, fu < 0.16 || fv < 0.18 ? 10 + wear : 15 + wear + (n % 3) - (n === 7 ? 3 : 0) + (fv > 0.7 ? -1 : 0));
  }));

/** Strip on the +Y face: i..i+len at height z..z+h. */
export function faceY(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, len: number, h: number, c: string) {
  for (let k = 0; k < len; k += FINE) {
    const q = P(gx, gy, i + k, j, z);
    px(ctx, q.x, q.y - h, 1, h, c);
  }
}
/** Strip on the +X face: j..j+len. */
export function faceX(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, len: number, h: number, c: string) {
  for (let k = 0; k < len; k += FINE) {
    const q = P(gx, gy, i, j + k, z);
    px(ctx, q.x - 1, q.y - h, 1, h, c);
  }
}
/** Projecting stone course round the two visible faces: lit ledge on top, shadow line beneath. */
export function cornice(ctx: C2, gx: number, gy: number, i: number, j: number, a: number, b: number, z: number, c: string, h = 1.5) {
  const o = 0.5;
  for (let k = 0; k < o; k += FINE / 2) {
    faceY(ctx, gx, gy, i, j + b + k, z + h, a + o, FINE, shade(c, 1.12));
    faceX(ctx, gx, gy, i + a + k, j, z + h, b + o, FINE, shade(c, 1.16));
  }
  faceY(ctx, gx, gy, i, j + b + o, z, a + o, h, shade(c, 0.86));
  faceX(ctx, gx, gy, i + a + o, j, z, b + o, h, shade(c, 1.04));
  faceY(ctx, gx, gy, i, j + b + o, z - 1, a, 1, 'rgba(30,26,30,0.28)');
  faceX(ctx, gx, gy, i + a + o, j, z - 1, b, 1, 'rgba(30,26,30,0.22)');
}
/** Flat string course, for bands in the middle of a wall. */
export function band(ctx: C2, gx: number, gy: number, i: number, j: number, a: number, b: number, z: number, c: string, h = 1) {
  faceY(ctx, gx, gy, i, j + b, z, a, h, shade(c, 0.9));
  faceY(ctx, gx, gy, i, j + b, z - FINE, a, FINE, shade(c, 0.6));
  faceX(ctx, gx, gy, i + a, j, z, b, h, shade(c, 1.06));
  faceX(ctx, gx, gy, i + a, j, z - FINE, b, FINE, shade(c, 0.72));
}
export function battlements(ctx: C2, gx: number, gy: number, i: number, j: number, a: number, b: number, z: number, c: string, h = 3, step = 3) {
  const s = st(c, 'none');
  for (let k = 0; k < a; k += step) B(ctx, gx, gy, i + k, j, z, Math.min(step * 0.55, a - k), 1, h, s);
  for (let k = step; k < b; k += step) {
    B(ctx, gx, gy, i, j + k, z, 1, Math.min(step * 0.55, b - k), h, s);
    B(ctx, gx, gy, i + a - 1, j + k, z, 1, Math.min(step * 0.55, b - k), h, s);
  }
  for (let k = 0; k < a; k += step) B(ctx, gx, gy, i + k, j + b - 1, z, Math.min(step * 0.55, a - k), 1, h, s);
}

// ---------------------------------------------------------------- openings

const PALE = 'rgba(255,248,230,0.42)';
const DEEP = 'rgba(16,14,24,0.34)';
/** Arched openings; the jamb throws a shadow into the reveal and a pale ring frames the head. */
function arches(ctx: C2, at: (u: number) => XY, dx: number, w: number, h: number, c: string) {
  const r = w / 2;
  for (let k = -FINE; k < w + FINE; k += FINE) {
    const t = (k + 0.25 - r) / r;
    const hk = Math.abs(t) < 1 ? h - r * 2 * (1 - Math.sqrt(1 - t * t)) : 0;
    const q = at(k);
    if (!hk) {
      px(ctx, q.x + dx, q.y - Math.max(1, h - w), 1, Math.max(1, h - w), PALE);
      continue;
    }
    px(ctx, q.x + dx, q.y - hk - 1, 1, 1, PALE);
    px(ctx, q.x + dx, q.y - hk, 1, hk, c);
    const sh = dx < 0 ? k < w * 0.2 : k > w * 0.8;
    px(ctx, q.x + dx, q.y - hk, 1, sh ? hk : Math.min(hk, 1.5), DEEP);
    if (!sh && h > 8) px(ctx, q.x + dx, q.y - 1.5, 1, 1.5, 'rgba(255,240,210,0.12)');
  }
}
export function archesY(ctx: C2, gx: number, gy: number, i0: number, i1: number, j: number, z: number, w: number, h: number, step: number, c: string) {
  for (let i = i0; i + w <= i1 + 0.01; i += step) arches(ctx, (u) => P(gx, gy, i + u, j, z), 0, w, h, c);
}
export function archesX(ctx: C2, gx: number, gy: number, i: number, j0: number, j1: number, z: number, w: number, h: number, step: number, c: string) {
  for (let j = j0; j + w <= j1 + 0.01; j += step) arches(ctx, (u) => P(gx, gy, i, j + u, z), -1, w, h, c);
}
/** One framed window: reveal, glazing bars, sky glint and a lit sill. Optional shutters. */
function pane(ctx: C2, at: (u: number) => XY, dx: number, w: number, h: number, c: string, seed: number, shut?: string) {
  const glass = c[0] === '#';
  const n = seed % 7;
  const warm = glass && n === 3 ? '#b8935a' : c;
  for (let u = -FINE; u < w + FINE; u += FINE) {
    const q = at(u);
    const x = q.x + dx;
    if (u < 0 || u >= w) {
      px(ctx, x, q.y - h - 0.5, 1, h + 0.5, PALE);
      continue;
    }
    px(ctx, x, q.y - h - 1, 1, 1, PALE);
    px(ctx, x, q.y - h, 1, h, warm);
    if (glass) {
      px(ctx, x, q.y - h, 1, 1, shade(warm, 0.6));
      if (n < 4 && u >= w / 2) px(ctx, x, q.y - h * 0.62, 1, FINE, shade(warm, 1.35));
      if (n > 4) px(ctx, x, q.y - h * 0.5, 1, h * 0.4, shade(warm, 1.16));
    }
    px(ctx, x, q.y, 1, 0.5, 'rgba(255,250,236,0.6)');
    px(ctx, x, q.y + 0.5, 1, 0.5, 'rgba(20,18,26,0.28)');
  }
  if (shut) for (const u of [-1.2, w + 0.1]) for (let k = 0; k < 1; k += FINE) { const q = at(u + k); px(ctx, q.x + dx, q.y - h - 0.5, 1, h + 0.5, shade(shut, k ? 0.86 : 1)); }
}
export function windowsY(ctx: C2, gx: number, gy: number, i0: number, i1: number, j: number, z0: number, z1: number, c: string, si = 6, sz = 10, shut?: string, w = si >= 4 ? 1.5 : 1, h = Math.min(6, sz * 0.62)) {
  for (let i = i0; i < i1 - 0.2; i += si) for (let z = z0; z < z1 - 1; z += sz) pane(ctx, (u) => P(gx, gy, i + u, j, z), 0, w, Math.min(h, z1 - z), c, h2(R(i * 2), R(z), R(j)), shut);
}
export function windowsX(ctx: C2, gx: number, gy: number, i: number, j0: number, j1: number, z0: number, z1: number, c: string, sj = 6, sz = 10, shut?: string, w = sj >= 4 ? 1.5 : 1, h = Math.min(6, sz * 0.62)) {
  for (let j = j0; j < j1 - 0.2; j += sj) for (let z = z0; z < z1 - 1; z += sz) pane(ctx, (u) => P(gx, gy, i, j + u, z), -1, w, Math.min(h, z1 - z), c, h2(R(j * 2), R(z), R(i)), shut);
}
/** Per-pixel paint on a face, batched. fn(u steps, z px). */
export function wallY(ctx: C2, gx: number, gy: number, j: number, i0: number, i1: number, z0: number, z1: number, fn: (u: number, z: number) => string | null) {
  buffer(ctx, gx + 2 * (i0 - j), gy + i0 + j - z1 - 1, gx + 2 * (i1 - j), gy + i1 + j - z0 + 1, (put, X0, Y0, X1, Y1) => {
    for (let X = X0; X < X1; X++) {
      const u = ((X + 0.5) / 2 - gx) / 2 + j;
      if (u < i0 || u >= i1) continue;
      const b = gy + Math.floor(u * 2) / 2 + j;
      for (let Y = Y0; Y < Y1; Y++) {
        const z = b - (Y + 0.5) / 2;
        if (z < z0 || z >= z1) continue;
        const c = fn(u, z);
        if (c) put(X, Y, pack(c));
      }
    }
  });
}
export function wallX(ctx: C2, gx: number, gy: number, i: number, j0: number, j1: number, z0: number, z1: number, fn: (u: number, z: number) => string | null) {
  buffer(ctx, gx + 2 * (i - j1), gy + i + j0 - z1 - 1, gx + 2 * (i - j0), gy + i + j1 - z0 + 1, (put, X0, Y0, X1, Y1) => {
    for (let X = X0; X < X1; X++) {
      const u = i - ((X + 0.5) / 2 - gx) / 2;
      if (u < j0 || u >= j1) continue;
      const b = gy + i + Math.floor(u * 2) / 2;
      for (let Y = Y0; Y < Y1; Y++) {
        const z = b - (Y + 0.5) / 2;
        if (z < z0 || z >= z1) continue;
        const c = fn(u, z);
        if (c) put(X, Y, pack(c));
      }
    }
  });
}

// ---------------------------------------------------------------- roofs

type Pt = [number, number];
/** One roof plane between its eave e0-e1 and its ridge r0-r1, covered in tiles, slates or lead. */
function plane4(ctx: C2, e0: Pt, e1: Pt, r0: Pt, r1: Pt, c: string, f: number, seed = 0) {
  const col = shade(c, f);
  poly(ctx, [r0, r1, e1, e0], col);
  const len = Math.max(Math.hypot(e0[0] - r0[0], e0[1] - r0[1]), Math.hypot(e1[0] - r1[0], e1[1] - r1[1]));
  const wide = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]);
  if (len < 4 || wide < 5) return;
  const [h, s] = hsl(c);
  const tiles = (h < 40 || h > 340) && s > 0.2;
  const rows = Math.max(3, R(len / (tiles ? 1.6 : 2)));
  const lines = R(wide / (tiles ? 2 : 3));
  // pantile channels or lead seams running down the slope
  const D = shade(c, f * 0.86), E = shade(c, f * 0.74), L = shade(c, Math.min(1.5, f * 1.1));
  for (let r = 0; r < rows; r++) {
    const t = r / rows;
    const a: Pt = [e0[0] + (r0[0] - e0[0]) * t, e0[1] + (r0[1] - e0[1]) * t];
    const b: Pt = [e1[0] + (r1[0] - e1[0]) * t, e1[1] + (r1[1] - e1[1]) * t];
    const n = Math.max(1, Math.abs(b[0] - a[0]) * 2);
    for (let k = 0; k < n; k++) {
      const v = k / n;
      const x = a[0] + (b[0] - a[0]) * v, y = a[1] + (b[1] - a[1]) * v;
      const cell = Math.floor(v * lines);
      const hv = h2(cell, r, seed) % 9;
      const fr = v * lines - cell;
      if (r === 0) px(ctx, x, y - 0.5, 0.5, 0.5, E);
      else if (tiles) { if (fr < 0.36) px(ctx, x, y, 0.5, len / rows > 1.4 ? 1 : 0.5, hv === 0 ? E : D); else if (hv === 1) px(ctx, x, y, 0.5, 0.5, L); }
      else if (hv && (r + cell) % 2) px(ctx, x, y, 0.5, 0.5, D);
      else if (hv === 0) px(ctx, x, y, 0.5, 1, L);
    }
  }
  line(ctx, r0[0], r0[1], r1[0], r1[1], shade(c, 1.22), FINE);
}
/** Gable roof, ridge along Y: the gable shows on the +Y face. */
export function roofY(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, c: string, gable: string) {
  const Q = (u: number, v: number, w: number): Pt => { const q = P(gx, gy, u, v, w); return [q.x, q.y]; };
  const m = i + a / 2;
  if (h < a / 2) plane4(ctx, Q(i, j, z), Q(i, j + b, z), Q(m, j, z + h), Q(m, j + b, z + h), c, 0.84, 1);
  plane4(ctx, Q(i + a, j, z), Q(i + a, j + b, z), Q(m, j, z + h), Q(m, j + b, z + h), c, 1, 2);
  for (let k = 0; k < a; k += FINE) {
    const hk = h * (1 - Math.abs(k + 0.25 - a / 2) / (a / 2));
    const q = P(gx, gy, i + k, j + b, z);
    px(ctx, q.x, q.y - hk, 1, hk + 1, gable);
    if (hk > 3 && (Math.floor(k * 2) + 1) % 3) px(ctx, q.x, q.y - hk + 1.5, 1, FINE, shade(gable, 0.8));
    px(ctx, q.x, q.y - hk - 0.5, 1, 1, shade(c, k < a / 2 ? 0.7 : 0.92));
  }
}
/** Gable roof, ridge along X: the gable shows on the +X face. */
export function roofX(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, c: string, gable = c) {
  const Q = (u: number, v: number, w: number): Pt => { const q = P(gx, gy, u, v, w); return [q.x, q.y]; };
  const m = j + b / 2;
  if (h < b / 2) plane4(ctx, Q(i, j, z), Q(i + a, j, z), Q(i, m, z + h), Q(i + a, m, z + h), c, 1.08, 1);
  plane4(ctx, Q(i, j + b, z), Q(i + a, j + b, z), Q(i, m, z + h), Q(i + a, m, z + h), c, 0.8, 2);
  for (let k = 0; k < b; k += FINE) {
    const hk = h * (1 - Math.abs(k + 0.25 - b / 2) / (b / 2));
    const q = P(gx, gy, i + a, j + k, z);
    px(ctx, q.x - 1, q.y - hk, 1, hk + 1, gable === c ? shade(c, 0.94) : gable);
    px(ctx, q.x - 1, q.y - hk - 0.5, 1, 1, shade(c, 1.1));
  }
}
/** Hipped roof over a box, ridge along the longer side. */
export function hip(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, c: string) {
  const Q = (u: number, v: number, w = z): Pt => { const q = P(gx, gy, u, v, w); return [q.x, q.y]; };
  const c00 = Q(i, j), c10 = Q(i + a, j), c11 = Q(i + a, j + b), c01 = Q(i, j + b);
  const m = Math.min(a, b) / 2;
  const r0 = a >= b ? Q(i + m, j + m, z + h) : Q(i + m, j + m, z + h);
  const r1 = a >= b ? Q(i + a - m, j + m, z + h) : Q(i + m, j + b - m, z + h);
  plane4(ctx, c00, c10, r0, a >= b ? r1 : r0, c, 1.08, 1);
  plane4(ctx, c00, c01, r0, a >= b ? r0 : r1, c, 0.88, 2);
  plane4(ctx, c01, c11, a >= b ? r0 : r1, r1, c, 0.8, 3);
  plane4(ctx, c10, c11, a >= b ? r1 : r0, r1, c, 1, 4);
  line(ctx, r1[0], r1[1], c11[0], c11[1], shade(c, 1.2), FINE);
  // the eave's shadow on the walls
  for (let u = 1; u < a - 1; u += FINE) { const q = P(gx, gy, i + u, j + b - 0.5, z); px(ctx, q.x, q.y, 1, 1, 'rgba(24,20,28,0.3)'); }
  for (let u = 1; u < b - 1; u += FINE) { const q = P(gx, gy, i + a - 0.5, j + u, z); px(ctx, q.x - 1, q.y, 1, 1, 'rgba(24,20,28,0.24)'); }
}
export function chimney(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, h: number, c: string) {
  B(ctx, gx, gy, i, j, z, 1.5, 1.5, h, st(c, 'none'));
  B(ctx, gx, gy, i - 0.2, j - 0.2, z + h, 1.9, 1.9, 1, st(shade(c, 0.85), 'none'));
}

// ---------------------------------------------------------------- round masses

/** Tone of an upright round surface at t = -1..1 across it. */
const round = (t: number) => R((0.98 + 0.3 * t - 0.34 * t * t * (t < 0 ? 1 : 0.62)) * 22) / 22;
/** Upright cylinder standing at a screen point, with curved courses on the bigger ones. */
export function cyl(ctx: C2, cx: number, by: number, rx: number, h: number, c: string, top: string | null = shade(c, 1.1), mat: Mat = guess(c)) {
  const ry = rx / 2;
  const courses = rx >= 4 && h >= 6 && mat !== 'none';
  const ch = mat === 'brick' ? 2 : 3;
  for (let x = -rx; x < rx; x += FINE) {
    const t = (x + 0.25) / rx;
    const dy = ry * Math.sqrt(Math.max(0, 1 - t * t));
    const col = shade(c, round(t));
    px(ctx, cx + x, by - h + dy, FINE, h, col);
    if (!courses) continue;
    const az = Math.asin(t) * rx;
    for (let r = 0, z = 0; z < h; r++, z += ch) {
      const w = mat === 'brick' ? 3 : 5;
      const k = Math.floor((az + (r % 2) * (w / 2)) / w);
      const n = h2(k, r, 7) % 9;
      const hh = Math.min(ch, h - z);
      if (n < 3 && mat !== 'plaster') px(ctx, cx + x, by + dy - z - hh, FINE, hh, shade(col, n ? 0.95 : 1.05));
      if (z && (mat !== 'plaster' || n < 3) && h2(R(x * 2), r) % 6) px(ctx, cx + x, by + dy - z - FINE, FINE, FINE, shade(col, 0.88));
    }
  }
  if (top) for (let y = -ry; y <= ry; y += FINE) {
    const w = rx * Math.sqrt(Math.max(0, 1 - ((y + 0.25) / ry) ** 2));
    px(ctx, cx - w, by - h + y, 2 * w, FINE, top);
  }
}
/** Dome on a drum of the same radius, really lit, with ribs on the bigger ones. */
export function dome(ctx: C2, cx: number, by: number, rx: number, h: number, c: string, ribs = rx > 7 ? 24 : 0) {
  dome3(ctx, cx, by, 0, 0, 0, rx / (2 * Math.SQRT2), h, c, ribs ? { ribs } : {});
}
export function cone(ctx: C2, cx: number, by: number, rx: number, h: number, c: string) {
  const ry = rx / 2;
  const rows = rx >= 3;
  for (let y = -ry; y < h; y += FINE) {
    // widest slice of the cone met by this screen row
    const w = y > 0 ? rx * (1 - y / h) : rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2)) * (1 - Math.max(0, y) / h);
    for (let x = -w; x < w; x += FINE) {
      const t = (x + 0.25) / Math.max(0.5, w);
      const z = y + ry * Math.sqrt(Math.max(0, 1 - t * t)) * (1 - Math.max(0, y) / h);
      const course = rows && z % 2.5 < 0.5;
      px(ctx, cx + x, by - y - FINE, FINE, FINE, shade(c, round(t) * (course ? 0.86 : 1)));
    }
  }
}
/** Body of revolution: width wf(t) at height fraction t. */
export function lathe(ctx: C2, cx: number, by: number, h: number, wf: (t: number) => number, c: string | ((t: number, az: number) => string)) {
  for (let y = 0; y < h; y += FINE) {
    const t = y / h;
    const w = wf(t);
    if (w <= 0) continue;
    for (let x = -w; x < w; x += FINE) {
      const s = (x + 0.25) / w;
      const drop = Math.min(y, w * 0.4 * Math.sqrt(Math.max(0, 1 - s * s)));
      px(ctx, cx + x, by - y - FINE, FINE, FINE, shade(typeof c === 'string' ? c : c((y + drop) / h, Math.asin(clamp(s, -1, 1))), round(s)));
    }
  }
}
/** Fluted, tapering shaft standing on (x0, y0). */
function shaft(ctx: C2, x0: number, y0: number, h: number, r: number, c: string) {
  for (let y = 1; y < h; y += FINE) {
    const w = r * (1 - 0.16 * (y / h));
    for (let x = -w; x < w; x += FINE) {
      const t = (x + 0.25) / w;
      const flute = r > 1.4 && Math.floor((Math.asin(clamp(t, -1, 1)) / Math.PI + 0.5) * r * 5) % 2;
      const low = y < 2 ? (r / 2) * Math.sqrt(Math.max(0, 1 - t * t)) : 0;
      px(ctx, x0 + x, y0 - y + low - FINE, FINE, FINE, shade(c, round(t) * (flute ? 0.88 : 1.02)));
    }
  }
}
/** Fluted classical column with a base, tapering shaft and a Doric or Ionic capital. */
export function column(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, h: number, r: number, c: string, ionic = false) {
  const q = P(gx, gy, i, j, z);
  cyl(ctx, q.x, q.y, r + 0.75, 1.5, shade(c, 1.04), shade(c, 1.1), 'none');
  // a colonnade repeats one shaft: draw it once and stamp it (only on the half-pixel grid)
  const fx = Math.floor(q.x), fy = Math.floor(q.y), key = `${h},${r},${c},${q.x - fx},${q.y - fy}`;
  const w0 = Math.ceil(r) + 2, h0 = Math.ceil(h) + 2, low0 = Math.ceil(r / 2) + 2;
  let pic = shafts.get(key);
  if (!pic) {
    pic = canvas(w0 * 4, (h0 + low0) * 2);
    const t = pic.getContext('2d')!;
    t.scale(2, 2);
    shaft(t, w0 + q.x - fx, h0 + q.y - fy, h, r, c);
    shafts.set(key, pic);
  }
  ctx.drawImage(pic, fx - w0, fy - h0, w0 * 2, h0 + low0);
  const w = r + 0.75;
  px(ctx, q.x - w, q.y - h - 1, 2 * w, 1.5, shade(c, 0.9));
  px(ctx, q.x, q.y - h - 1, w, 1.5, shade(c, 1.04));
  B(ctx, gx, gy, i - w * 0.32, j - w * 0.32, z + h + 0.5, w * 0.64, w * 0.64, 1.5, st(c, 'none'));
  if (ionic) for (const s of [-1, 1]) { px(ctx, q.x + s * w - 1, q.y - h - 1, 2, 2, shade(c, s < 0 ? 0.8 : 1.05)); px(ctx, q.x + s * w - 0.5, q.y - h - 0.5, 1, 1, shade(c, 0.62)); }
}
function pediment(ctx: C2, at: (u: number, z: number) => XY, dx: number, w: number, h: number, c: string, figures: boolean) {
  for (let u = -0.5; u < w + 0.5; u += FINE) {
    const hk = h * (1 - Math.abs(u + 0.25 - w / 2) / (w / 2 + 0.5));
    const q = at(u, 0);
    px(ctx, q.x + dx, q.y - hk, 1, hk, shade(c, 0.82));
    if (figures && hk > 4) { const n = h2(R(u * 1.4), R(w), 5) % 5; if (n < 3) px(ctx, q.x + dx, q.y - Math.min(hk - 2, 1.5 + n * hk * 0.22), 1, Math.min(hk - 2, 1.5 + n * hk * 0.22), shade(c, 1.04 - (n === 1 ? 0.14 : 0))); }
    px(ctx, q.x + dx, q.y - hk - 1, 1, 1.5, shade(c, 1.12));
    px(ctx, q.x + dx, q.y - hk + 0.5, 1, 1, shade(c, 0.62));
    px(ctx, q.x + dx, q.y - 1, 1, 1.5, shade(c, 1.06));
  }
}
/** Pediment on the +Y face at j. */
export const pedimentY = (ctx: C2, gx: number, gy: number, i0: number, i1: number, j: number, z: number, h: number, c: string, figures = true) =>
  pediment(ctx, (u, w) => P(gx, gy, i0 + u, j, z + w), 0, i1 - i0, h, shade(c, 0.88), figures);
/** Pediment on the +X face at i. */
export const pedimentX = (ctx: C2, gx: number, gy: number, i: number, j0: number, j1: number, z: number, h: number, c: string, figures = false) =>
  pediment(ctx, (u, w) => P(gx, gy, i, j0 + u, z + w), -1, j1 - j0, h, c, figures);
/** Slender fluted minaret with corbelled galleries and a lead cap, standing at a screen point. */
export function minaret(ctx: C2, cx: number, by: number, h: number, c: string, cap = '#6f7f90', r = 3) {
  cyl(ctx, cx, by, r + 1.5, h * 0.2, c, shade(c, 1.1));
  const shaft = (z0: number, z1: number, w: number) => {
    for (let x = -w; x < w; x += FINE) {
      const t = (x + 0.25) / w;
      const dy = (w / 2) * Math.sqrt(Math.max(0, 1 - t * t));
      px(ctx, cx + x, by - z1 + dy, FINE, z1 - z0, shade(c, round(t) * (Math.floor(x * 2) % 3 ? 1 : 0.93)));
    }
  };
  shaft(h * 0.2, h, r);
  for (const k of [0.56, 0.8]) {
    const y = by - h * k;
    cyl(ctx, cx, y + 2, r + 0.5, 1.5, shade(c, 0.86), null, 'none');
    cyl(ctx, cx, y, r + 1.5, 1, shade(c, 0.92), null, 'none');
    cyl(ctx, cx, y - 1, r + 2, 3, shade(c, 1.04), shade(c, 0.7), 'none');
    for (let x = -r - 1; x < r + 2; x += 1) px(ctx, cx + x, y - 2 + ((r + 2) / 2) * Math.sqrt(Math.max(0, 1 - (x / (r + 2)) ** 2)), FINE, 1.5, shade(c, 0.74));
    shaft(h * k + 1, Math.min(h, h * k + h * 0.2), r - (k > 0.7 ? 0.5 : 0));
  }
  cone(ctx, cx, by - h, r + 0.25, 15, cap);
  px(ctx, cx - 0.25, by - h - 20, 0.5, 6, '#d9b13b');
  px(ctx, cx - 0.75, by - h - 18, 1.5, 1, '#f1d060');
}

// ---------------------------------------------------------------- hills, cliffs and mountains

interface Ground {
  /** Colour of the bare rock on steep faces, or where it changes with the place and height. */
  rock?: string | ((i: number, j: number, z: number) => string);
  /** Height noise in px. */
  rough?: number;
  /** Slope (1 = 45 degrees) above which the ground turns to rock. */
  steep?: number;
  /** Height of a rock bed in px (0 = massive rock). */
  strata?: number;
  /** Forest canopy instead of turf where the colour is a green. */
  wood?: boolean;
}
/** The slow parts of a rock face: stains, joints, and how far the beds are bent here. */
const stain = (u: number, z: number) => {
  const crack = Math.abs(vn(u * 0.17, z * 0.022, 25) - 0.5);
  return (vn(u * 0.11, z * 0.09, 21) - 0.5) * 6 + (vn(u * 0.5, z * 0.35, 22) - 0.5) * 3 - (crack < 0.018 ? 4 : crack < 0.036 ? -1 : 0);
};
const bend = (u: number, z: number, strata: number) => vn(u * 0.05, 0, 23) * strata * 1.4 + (vn(u * 0.3, z * 0.1, 27) - 0.5) * 2;
/** Tone of one rock bed at height w. */
function bedTone(w: number, strata: number): number {
  const bed = Math.floor(w / strata);
  const fr = w / strata - bed;
  return (fr < 0.6 / strata * 1.6 ? -4 : fr > 1 - 1 / strata ? 2 : 0) + (h2(bed, 0, 24) % 5) * 0.7 - 1.4;
}
/** Texture of a rock face, in tones: bedding planes, joints and stained blocks. */
const rockTone = (u: number, z: number, strata: number) => stain(u, z) + (strata ? bedTone(z + bend(u, z, strata), strata) : 0);
/**
 * Hills, slopes and cliffs from a height function: every fine column is walked front to back, lit by
 * the real slope, with cast shadows, rock on steep faces and cut strata along the front edges.
 * col returns the ground colour, or '' to leave a gap (water and floor show through).
 */
export function terrain(ctx: C2, gx: number, gy: number, i0: number, j0: number, a: number, b: number, hf: (i: number, j: number) => number, col: (i: number, j: number, h: number) => string, o: Ground = {}) {
  still(ctx, (t) => terrainNow(t, gx, gy, i0, j0, a, b, hf, col, o));
}
function terrainNow(ctx: C2, gx: number, gy: number, i0: number, j0: number, a: number, b: number, hf: (i: number, j: number) => number, col: (i: number, j: number, h: number) => string, o: Ground) {
  const rk = o.rock ?? '#8f877a', rough = o.rough ?? 1.5, steep = o.steep ?? 1.25, strata = o.strata ?? 7;
  const g = 0.5;
  const w = Math.ceil(a / g) + 1, d = Math.ceil(b / g) + 1;
  const H = new Float32Array(w * d);
  let top = 0;
  // roughness is read once per step and blended between
  const rw = Math.ceil(a) + 2, bumps = rough ? new Float32Array(rw * (Math.ceil(b) + 2)).fill(NaN) : null;
  const bump = (u: number, v: number) => { const k = v * rw + u, n = bumps![k]; return n === n ? n : (bumps![k] = fbm((i0 + u) * 0.16, (j0 + v) * 0.16, 31)); };
  for (let v = 0; v < d; v++)
    for (let u = 0; u < w; u++) {
      const i = i0 + u * g, j = j0 + v * g;
      let h = hf(i, j);
      if (rough && h > 1) {
        const p = u >> 1, q = v >> 1;
        const n = u & 1 ? (v & 1 ? (bump(p, q) + bump(p + 1, q) + bump(p, q + 1) + bump(p + 1, q + 1)) / 4 : (bump(p, q) + bump(p + 1, q)) / 2) : v & 1 ? (bump(p, q) + bump(p, q + 1)) / 2 : bump(p, q);
        h += (n - 0.5) * 2 * rough * Math.min(1, h / 12);
      }
      H[v * w + u] = h > 0 ? h : 0;
      if (h > top) top = h;
    }
  // shade cast by higher ground toward the sun (+X)
  const dark = new Uint8Array(w * d);
  for (let v = 0; v < d; v++) {
    let ray = 0;
    for (let u = w - 1; u >= 0; u--) {
      const h = H[v * w + u];
      ray -= 3.2 * g;
      if (ray > h + 2) dark[v * w + u] = 1;
      if (h > ray) ray = h;
    }
  }
  const rockAt = typeof rk === 'string' ? () => rk : rk;
  const greens = new Map<string, boolean>();
  const isGreen = (c: string) => {
    let v = greens.get(c);
    if (v === undefined) { const [h, s] = hsl(c); greens.set(c, (v = h > 56 && h < 165 && s > 0.1)); }
    return v;
  };
  const i1 = i0 + a, j1 = j0 + b;
  buffer(ctx, gx + 2 * (i0 - j1), gy + i0 + j0 - top - 4, gx + 2 * (i1 - j0), gy + i1 + j1 + 1, (put, X0, _Y0, X1) => {
    for (let X = X0; X < X1; X++) {
      const D = ((X + 0.5) / 2 - gx) / 2;
      const s1 = Math.min(2 * i1 - D, 2 * j1 + D) - 0.02, s0 = Math.max(2 * i0 - D, 2 * j0 + D);
      let edge = Math.floor((gy + s1) * 2);
      let first = true;
      let seen = -9, face = '', soft = 0, bent = 0;
      let spotAt = 1e9, spot = 0;
      for (let s = s1; s >= s0; s -= 0.5) {
        const i = (s + D) / 2, j = (s - D) / 2;
        const fu = (i - i0) / g, fv = (j - j0) / g;
        const u = Math.min(w - 2, Math.max(0, Math.floor(fu))), v = Math.min(d - 2, Math.max(0, Math.floor(fv)));
        const x = fu - u, y = fv - v, at = v * w + u;
        const a0 = H[at], a1 = H[at + 1], a2 = H[at + w], a3 = H[at + w + 1];
        const h = a0 + (a1 - a0) * x + (a2 - a0) * y + (a0 - a1 - a2 + a3) * x * y;
        const Y = Math.floor((gy + s - h) * 2);
        if (!first && Y >= edge) continue;
        const c = col(i, j, h);
        if (first) {
          first = false;
          if (c && h > 1) {
            // the cut edge of the block, showing its beds
            const right = 2 * i1 - D < 2 * j1 + D;
            const k = right ? 14 : 10;
            for (let yy = edge; yy > Y; yy--) {
              const z = gy + s - yy / 2;
              put(X, yy, h - z < 2 ? tone(c, k) : tone(rockAt(i, j, z), k + rockTone((right ? j : i) * 2, z, strata || 9)));
            }
          }
          edge = Math.min(edge, Y + 1);
        }
        if (Y >= edge) continue;
        if (!c) { edge = Math.min(edge, Y); continue; }
        // slope over two cells, for a calmer light
        const ul = Math.max(0, u - 1), ur = Math.min(w - 1, u + 2), vl = Math.max(0, v - 1), vr = Math.min(d - 1, v + 2);
        const di = (H[v * w + ur] - H[v * w + ul]) / ((ur - ul) * g) / 2.45, dj = (H[vr * w + u] - H[vl * w + u]) / ((vr - vl) * g) / 2.45;
        const sl = Math.sqrt(di * di + dj * dj);
        const len = Math.sqrt(sl * sl + 1);
        const lit = (-0.56 * di + 0.05 * dj + 0.82) / len;
        let k = 6 + lit * 12.5 - dark[at] * 3;
        const green = isGreen(c);
        if (spotAt - s > 0.9) { spotAt = s; spot = green ? (vn(i * 0.2, j * 0.2, 42) - 0.5) * 4 : (vn(i * 0.25, j * 0.25, 44) - 0.5) * 3; }
        for (let yy = edge - 1; yy >= Y; yy--) {
          const z = Math.max(0, gy + s - yy / 2);
          if (sl > steep || (sl > steep * 0.6 && vn(i * 0.4, j * 0.4 + z * 0.1, 41) > 0.62)) {
            // colour and stains change slowly: read them on every second row
            if (yy & 1 || Math.abs(yy - seen) > 1) {
              const u = 2 * (i - j) + (i + j) * 0.3;
              face = rockAt(i, j, z);
              soft = stain(u, z);
              bent = strata ? bend(u, z, strata) : 0;
            }
            seen = yy;
            put(X, yy, tone(face, k + 1.5 + soft + (strata ? bedTone(z + bent, strata) : 0)));
          } else if (green) {
            const n = h2(Math.floor(X / 2), Math.floor((yy + z) / 2), 51) % 17;
            let e = k + spot;
            if (o.wood) {
              e += crowns((i - j) * 0.45, (z - (i + j)) * 0.26);
            }
            put(X, yy, tone(c, e + (n === 0 ? -3 : n === 1 ? 2.5 : n < 4 ? -1 : 0)));
          } else {
            const n = h2(X, yy, 52) % 19;
            put(X, yy, tone(c, k + spot + (n === 0 ? -2 : n === 1 ? 1.5 : 0)));
          }
        }
        edge = Y;
        k = 0;
      }
    }
  });
}
/** Treetops seen from afar: scattered round crowns, each lit from the upper right. y points up. */
function crowns(x: number, y: number): number {
  const X = Math.floor(x), Y = Math.floor(y);
  let best = 9, k = -4;
  for (let q = X - 1; q <= X + 1; q++)
    for (let r = Y - 1; r <= Y + 1; r++) {
      const n = h2(q, r, 80);
      const dx = x - q - (n % 97) / 97, dy = y - r - ((n >>> 8) % 89) / 89;
      const d = dx * dx + dy * dy;
      if (d < best) {
        best = d;
        k = (dx + dy) * 5 - (d > 0.3 ? 4 : d > 0.2 ? 2 : 0) + ((n >>> 16) % 5) - 1.5;
      }
    }
  return k;
}
interface Cliff {
  /** How far (steps) the face leans back from foot to brow. */
  run?: number;
  /** Ledges breaking the face. */
  ledges?: number;
  /** Height of the scree at the foot. */
  scree?: number;
  seed?: number;
}
/** Height function of a cliff whose face stands along j = d(i), h(i) high, broken by buttresses and ledges. */
export function cliff(d: (i: number) => number, h: (i: number) => number, o: Cliff = {}) {
  const run = o.run ?? 7, ledges = o.ledges ?? 3, scree = o.scree ?? 7, seed = o.seed ?? 0;
  return (i: number, j: number) => {
    const foot = d(i) + (vn(i * 0.13, seed, 61) - 0.5) * 9 + (vn(i * 0.42, seed, 62) - 0.5) * 3.4;
    const t = (foot + run * 0.35 - j) / run;
    const top = h(i) + (vn(i * 0.09, j * 0.09, 63 + seed) - 0.5) * 12;
    if (t >= 1) return top + (t - 1) * run * 0.25;
    if (t <= 0) return Math.max(0, scree * (1 + t * run * 0.16) * (0.4 + vn(i * 0.3, j * 0.3, 64)));
    const m = t * ledges + (vn(i * 0.1, 3, 65 + seed) - 0.5) * 0.7;
    const f = Math.floor(m);
    const p = clamp((f + Math.min(1, (m - f) * 1.7)) / ledges);
    return Math.max(scree * 0.6, top * p);
  };
}
/** Where the face of a height function stands at height z, seen from the front (j). */
export function faceJ(hf: (i: number, j: number) => number, i: number, z: number, from = 84): number {
  for (let j = from; j > 0; j -= 0.5) if (hf(i, j) >= z) return j;
  return 0;
}
interface Ridge {
  kind?: 'wood' | 'grass' | 'rock' | 'snow';
  rock?: string;
  /** 0..1: how much the air between fades it. */
  haze?: number;
  seed?: number;
}
/** Mountains standing behind the scene on the footprint's back edges: spurs, gullies, woods, rock and snow. */
export function ridge(ctx: C2, gx: number, gy: number, x0: number, x1: number, height: (x: number) => number, c: string, o: Ridge = {}) {
  still(ctx, (t) => ridgeNow(t, gx, gy, x0, x1, height, c, o));
}
function ridgeNow(ctx: C2, gx: number, gy: number, x0: number, x1: number, rise: (x: number) => number, c: string, o: Ridge) {
  // the range runs out toward both corners of the footprint
  const height = (x: number) => rise(x) * smooth(clamp(Math.min(x - x0, x1 - x) / 64 + 0.12));
  const kind = o.kind ?? 'wood', seed = o.seed ?? 0, haze = o.haze ?? 0.12;
  const rock = o.rock ?? '#8c867c';
  const mist = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    const m = (v: number, t: number) => R(v + (t - v) * haze).toString(16).padStart(2, '0');
    return '#' + m((n >> 16) & 255, 0xb9) + m((n >> 8) & 255, 0xcb) + m(n & 255, 0xdc);
  };
  const G = mist(c), K = mist(rock), S = mist('#f4f7fa');
  let top = 0;
  for (let x = x0; x < x1; x += 4) top = Math.max(top, height(x));
  const spur = (x: number, y: number) => {
    const w = (vn(x * 0.02, y * 0.02, 71 + seed) - 0.5) * 34;
    const a = 1 - Math.abs(2 * vn((x + w) * 0.034, y * 0.011, 72 + seed) - 1);
    const b = 1 - Math.abs(2 * vn((x + w) * 0.09, y * 0.035, 73 + seed) - 1);
    return a * 0.66 + b * 0.34;
  };
  buffer(ctx, x0, gy - top - 12, x1, gy + 130, (put, X0, _Y0, X1) => {
    for (let X = X0; X < X1; X++) {
      const x = (X + 0.5) / 2;
      const base = Math.abs(x - gx) / 2;
      const hh = height(x);
      if (hh <= 0) continue;
      const crest = hh + (kind === 'wood' ? (h2(X >> 2, 3, seed) % 5) * 0.6 : (vn(x * 0.16, 5, 74 + seed) - 0.5) * hh * 0.07 + (vn(x * 0.5, 6, 75) - 0.5) * hh * 0.03);
      const lean = (height(x - 6) - height(x + 6)) / 12;
      const Yt = Math.floor((gy + base - crest) * 2), Yb = Math.ceil((gy + base) * 2) + 1;
      let p0 = 0, p1 = 0;
      for (let Y = Yt; Y <= Yb; Y++) {
        const y = gy + base - Y / 2;
        if ((Y - Yt) % 3 === 0) { p0 = spur(x - 1.6, y); p1 = spur(x + 1.6, y); }
        const v = y / Math.max(1, hh);
        let k = 14.5 + (p0 - p1) * 34 + lean * 3.4 + (v - 0.5) * 2;
        k = k < 7 ? 7 : k > 22 ? 22 : k;
        const n = h2(X, Y, 76);
        const bare = kind !== 'grass' && kind !== 'wood' ? 1 : (p0 + p1) * 0.5 + v * 0.5 + (vn(x * 0.07, y * 0.07, 77) - 0.5) * 0.5;
        if (kind === 'snow' && v + (vn(x * 0.06, y * 0.06, 78) - 0.5) * 0.4 + (p0 + p1 - 1) * 0.2 > 0.5 && k > 9) put(X, Y, tone(S, Math.min(17, k + 1 + (n % 9 === 0 ? -1 : 0))));
        else if (bare > (kind === 'wood' ? 1.16 : 1.05) || kind === 'rock' || (kind === 'snow' && v > 0.32)) put(X, Y, tone(K, k + rockTone(x, y, 8) * 0.7));
        else if (kind === 'grass') put(X, Y, tone(G, k + (n % 13 === 0 ? -2 : n % 13 === 1 ? 2 : 0) + (vn(x * 0.08, y * 0.1, 79) - 0.5) * 4));
        else {
          // conifers and round crowns packed on the slope
          put(X, Y, tone(G, k + crowns(x / 4.4, y / 3.8)));
        }
      }
    }
  });
}
export const hump = (x: number, cx: number, rx: number, h: number) => h * Math.max(0, 1 - ((x - cx) / rx) ** 2);

// ---------------------------------------------------------------- water

/** Moving water on the floor: slow swell, thin crests and glints. `where` limits it to a river's bed. */
export function water(ctx: C2, gx: number, gy: number, i: number, j: number, a: number, b: number, f: number, c = '#2e86de', z = 0, where?: (u: number, v: number) => boolean, calm = 1) {
  land(ctx, gx, gy, i, j, a, b, (u, v) => {
    if (where && !where(u, v)) return 0;
    const x = u - v, y = u + v;
    const n = vn(x * 0.16 + f * 0.35, y * 0.34 - f * 0.12, 91);
    const m = vn(x * 0.045, y * 0.06, 92);
    const e = Math.abs(n - 0.56);
    if (e < 0.022 * calm && vn(x * 0.4, y * 0.2, 93) > 0.45) return tone(c, 23 + m * 5);
    if (n > 0.8 && h2(R(x * 2), R(y * 2), f) % 9 === 0) return tone(c, 27);
    return tone(c, 13 + Math.floor(m * 5) + (n < 0.4 ? -1 : n > 0.62 ? 1 : 0));
  }, z);
}
/** Broken surf along a shore line j = at(i). */
export function surf(ctx: C2, gx: number, gy: number, i0: number, i1: number, at: (i: number) => number, f: number) {
  for (let i = i0; i < i1; i += FINE) {
    const w = 1 + vn(i * 0.3, f, 95) * 1.8;
    const q = P(gx, gy, i, at(i) + (vn(i * 0.22 + f * 0.4, 3, 96) - 0.5) * 1.6);
    px(ctx, q.x - 1, q.y - 0.5, 2, w, '#f4fbfc');
    px(ctx, q.x - 1, q.y + w, 2, 0.5, 'rgba(255,255,255,0.4)');
    if (h2(R(i * 2), f) % 4 === 0) px(ctx, q.x - 1, q.y + w + 1.5, 2.5, 0.5, 'rgba(255,255,255,0.55)');
  }
}

// ---------------------------------------------------------------- trees

const stamps = new Map<string, HTMLCanvasElement>();
/** Small drawing kept and stamped again: w x h logical px, anchored at its foot. */
function stamp(ctx: C2, key: string, x: number, y: number, w: number, h: number, draw: (c: C2, cx: number, by: number) => void) {
  let c = stamps.get(key);
  if (!c) {
    c = hiCanvas(w, h + 6, (t) => draw(t, w / 2, h));
    stamps.set(key, c);
  }
  ctx.drawImage(c, R((x - w / 2) * 2) / 2, R((y - h) * 2) / 2, w, h + 6);
}
const gloom = (ctx: C2, x: number, y: number, rx: number) => {
  for (let k = -rx / 2.4; k <= rx / 2.4; k += FINE) { const w = rx * Math.sqrt(Math.max(0, 1 - (k / (rx / 2.4)) ** 2)); px(ctx, x - w - rx * 0.25, y + k, 2 * w, FINE, 'rgba(18,26,30,0.24)'); }
};
/** Leaf mass inside an ellipse: lit clumps with ragged edges and dark gaps between them. */
function leaves(ctx: C2, cx: number, cy: number, rx: number, ry: number, c: string, seed: number, clump = 0.3) {
  const n = Math.max(4, R(7 + rx * ry * 0.03));
  const K: [number, number, number][] = [[0, 0.05, 0.62]];
  for (let k = 0; k < n; k++) {
    const h = h2(k, seed, 5);
    const a = (h % 628) / 100, d = Math.sqrt(((h >>> 10) % 100) / 100) * 0.74;
    K.push([Math.cos(a) * d, Math.sin(a) * d, clump * (0.85 + ((h >>> 18) % 50) / 100) + 0.12]);
  }
  K.sort((p, q) => q[1] * -1 - q[0] * 0.4 - (p[1] * -1 - p[0] * 0.4));
  for (let y = -ry * 1.1; y < ry * 1.1; y += FINE)
    for (let x = -rx * 1.1; x < rx * 1.1; x += FINE) {
      const u = x / rx, v = y / ry;
      let best = -9;
      for (const [a, b, r] of K) {
        const du = (u - a) / r, dv = (v - b) / r;
        const m = du * du + dv * dv + ((h2(R(x * 2), R(y * 2), seed) % 10) - 4) * 0.035;
        if (m < 1) best = Math.max(best, (du * 0.45 - dv * 0.75) * 0.24 - m * 0.06 + (u * 0.1 - v * 0.17));
      }
      if (best < -8) continue;
      const g = h2(R(x * 2), R(y * 2), seed + 9) % 11;
      const f = 0.94 + best + (g === 0 ? -0.12 : g === 1 ? 0.1 : 0);
      px(ctx, cx + x, cy + y, FINE, FINE, shade(c, Math.max(0.5, Math.min(1.42, R(f * 12) / 12))));
    }
}
const trunk = (ctx: C2, x: number, y: number, h: number, w: number, c: string) => {
  px(ctx, x - w / 2, y - h, w, h, c);
  px(ctx, x + w / 2 - 0.5, y - h, 0.5, h, shade(c, 1.25));
  px(ctx, x - w / 2 - 0.5, y - 1, w + 1, 1, shade(c, 0.8));
};
export function tree(ctx: C2, x: number, y: number, r: number, c = '#3f7d35') {
  const v = Math.abs(R(x * 3 + y)) % 4;
  gloom(ctx, x, y, r);
  stamp(ctx, `t${r}${c}${v}`, x, y, r * 3, r * 3.2, (t, cx, by) => {
    trunk(t, cx, by, r * 1.2, Math.max(1, r * 0.2), '#5f4a38');
    leaves(t, cx, by - r * 1.75, r * 1.08, r * 0.98, c, v * 7 + 1);
  });
}
/** Plane tree (çınar): broad crown on a pale, forked trunk. */
export function plane(ctx: C2, x: number, y: number, r: number, c = '#5a8a3c') {
  const v = Math.abs(R(x * 3 + y)) % 3;
  gloom(ctx, x, y, r * 1.1);
  stamp(ctx, `p${r}${c}${v}`, x, y, r * 3.2, r * 3, (t, cx, by) => {
    trunk(t, cx, by, r * 0.9, Math.max(1.5, r * 0.17), '#a99a80');
    for (const s of [-1, 0.2, 1]) line(t, cx, by - r * 0.7, cx + s * r * 0.55, by - r * 1.4, '#94866c', 1);
    leaves(t, cx, by - r * 1.65, r * 1.28, r * 0.9, c, v * 5 + 2, 0.26);
  });
}
/** Conifer: drooping tiers of boughs, lit from the right. */
export function pine(ctx: C2, x: number, y: number, h: number, c = '#2a5a38') {
  const v = Math.abs(R(x * 5 + y * 3)) % 4;
  gloom(ctx, x, y, h * 0.22);
  stamp(ctx, `n${h}${c}${v}`, x, y, h * 0.9 + 4, h + 2, (t, cx, by) => {
    trunk(t, cx, by, h * 0.2, 1, '#54402f');
    const tiers = Math.max(3, R(h / 4));
    for (let k = 0; k < h * 0.9; k += FINE) {
      const s = k / (h * 0.9);
      const fr = (s * tiers) % 1;
      const w = h * 0.31 * (1 - s) * (1.12 - fr * 0.5) + 0.4;
      for (let xx = -w; xx < w; xx += FINE) {
        const n = h2(R(xx * 2), R(k * 2), v) % 8;
        if (Math.abs(xx) > w - 1 && n < 3) continue;
        const e = xx / Math.max(1, w);
        px(t, cx + xx, by - h * 0.12 - k + Math.abs(xx) * 0.22, FINE, FINE, shade(c, R((0.88 + e * 0.24 + fr * 0.26 - (n === 0 ? 0.16 : 0) + (n === 1 ? 0.1 : 0)) * 12) / 12));
      }
    }
  });
}
export function stonePine(ctx: C2, x: number, y: number, h: number) {
  gloom(ctx, x, y, h * 0.4);
  stamp(ctx, `s${h}`, x, y, h * 1.5, h * 1.4, (t, cx, by) => {
    line(t, cx - 1, by, cx + 0.5, by - h * 0.95, '#6f5040', 1.5);
    for (const s of [-1, 1]) line(t, cx, by - h * 0.7, cx + s * h * 0.35, by - h, '#6f5040', 1);
    leaves(t, cx, by - h * 1.08, h * 0.6, h * 0.24, '#3f6b38', 3, 0.3);
  });
}
export function cypress(ctx: C2, x: number, y: number, h: number, c = '#2f5636') {
  const v = Math.abs(R(x + y)) % 3;
  gloom(ctx, x, y, 3);
  stamp(ctx, `c${h}${c}${v}`, x, y, 12, h + 2, (t, cx, by) => {
    trunk(t, cx, by, 3, 1, '#54402f');
    for (let k = 0; k < h - 1; k += FINE) {
      const s = k / h;
      const w = 3.1 * Math.sin(Math.min(1, s * 4 + 0.35) * 1.57) * Math.pow(1 - s, 0.55) + 0.3;
      for (let xx = -w; xx < w; xx += FINE) {
        const n = h2(R(xx * 2), R(k), v) % 7;
        px(t, cx + xx, by - 1.5 - k, FINE, FINE, shade(c, R((0.92 + (xx / w) * 0.3 + (n === 0 ? -0.2 : n === 1 ? 0.16 : 0)) * 12) / 12));
      }
    }
  });
}
export function poplar(ctx: C2, x: number, y: number, h: number, c = '#6a9640') {
  const v = Math.abs(R(x + y)) % 3;
  gloom(ctx, x, y, 4);
  stamp(ctx, `o${h}${c}${v}`, x, y, 14, h + 6, (t, cx, by) => {
    trunk(t, cx, by, 6, 1, '#8a7a64');
    leaves(t, cx, by - 4 - h / 2, 4, h / 2, c, v + 4, 0.34);
  });
}
/** Date palm: ringed trunk and arching fronds with hanging leaflets. */
export function palm(ctx: C2, x: number, y: number, h: number) {
  const v = Math.abs(R(x)) % 3;
  gloom(ctx, x, y, 6);
  stamp(ctx, `m${h}${v}`, x, y, 34, h + 14, (t, cx, by) => {
    for (let k = 0; k < h; k += FINE) { const dx = Math.sin((k / h) * 1.4) * (v - 1) * 2; px(t, cx + dx - 1, by - k, 1, FINE, k % 2 ? '#8a7358' : '#74603f'); px(t, cx + dx, by - k, 1, FINE, k % 2 ? '#a58c6c' : '#8a7358'); }
    const tx = cx + Math.sin(1.4) * (v - 1) * 2, ty = by - h;
    for (let q = 0; q < 11; q++) {
      const a = (q / 11) * Math.PI * 2 + v;
      const L = 11 + (h2(q, v) % 4);
      const back = Math.sin(a) < 0;
      for (let s = 0; s <= 1; s += 0.04) {
        const X = tx + Math.cos(a) * L * s, Y = ty + Math.sin(a) * L * 0.4 * s - 6 * s + 11 * s * s;
        const c = back ? '#3f7040' : Math.cos(a) > 0 ? '#6aa04f' : '#4d8446';
        px(t, X, Y, 1, 0.5, shade(c, 1.12));
        if (s > 0.12) { const d = 3.4 * Math.sin(s * 2.9) + 0.5; px(t, X, Y + 0.5, 0.5, d, c); px(t, X + 0.5, Y + 0.5, 0.5, d * 0.6, shade(c, 0.8)); }
      }
    }
  });
}
/** Weeping willow. */
export function willow(ctx: C2, x: number, y: number, r: number, c = '#8caf52') {
  gloom(ctx, x, y, r);
  stamp(ctx, `w${r}${c}`, x, y, r * 3, r * 2.6, (t, cx, by) => {
    trunk(t, cx, by, r * 1.2, 2, '#64503c');
    leaves(t, cx, by - r * 1.6, r, r * 0.6, c, 5);
    for (let xx = -r; xx < r; xx += FINE) {
      const n = h2(R(xx * 2), 7);
      const y0 = by - r * 1.6 + Math.abs(xx) * 0.25, l = r * (0.7 + (n % 60) / 100) * Math.sqrt(1 - (xx / r) ** 2 * 0.6);
      if (n % 5) px(t, cx + xx, y0, FINE, l, shade(c, [0.72, 0.86, 1, 1.12][(n >>> 7) % 4]));
    }
  });
}
export function bush(ctx: C2, x: number, y: number, r: number, c: string) {
  const v = Math.abs(R(x * 3 + y)) % 3;
  gloom(ctx, x, y, r);
  stamp(ctx, `b${r}${c}${v}`, x, y, r * 2.6 + 2, r * 2 + 2, (t, cx, by) => leaves(t, cx, by - r * 0.75, r, r * 0.8, c, v + 1, 0.45));
}

// ---------------------------------------------------------------- people, boats, signs

export function person(ctx: C2, x: number, y: number, c: string, skin = '#e0ac69') {
  const n = h2(R(x), R(y), 3);
  px(ctx, x - 3, y - 0.5, 5, 1, 'rgba(18,20,30,0.25)');
  const leg = pick(['#2d3440', '#4a4a52', '#6a5a48', '#34465e'], n);
  px(ctx, x - 1, y - 3, 1, 3, shade(leg, 0.85));
  px(ctx, x + 0.5, y - 3, 1, 3 - (n & 1) * 0.5, leg);
  px(ctx, x - 1, y - 6.5, 2.5, 3.5, c);
  px(ctx, x - 1, y - 6.5, 0.5, 3.5, shade(c, 0.76));
  px(ctx, x + 1.5, y - 6, 0.5, 2.5, shade(c, 1.12));
  px(ctx, x - 1.5, y - 6, 0.5, 2.5, shade(c, 0.68));
  px(ctx, x - 0.5, y - 8.5, 1.5, 2, skin);
  px(ctx, x - 0.75, y - 9, 2, 1, pick(['#2a211b', '#5a4030', '#8a6a3a', '#3a2f2a', '#a9a39a'], n >>> 5));
}
export function crowd(ctx: C2, gx: number, gy: number, i0: number, j0: number, a: number, b: number, n: number, seed: number, z = 0, f = 0) {
  const list: [number, number, number][] = [];
  for (let k = 0; k < n; k++) {
    const hv = h2(k, seed, 7);
    const dir = k % 2 ? 1 : -1;
    list.push([i0 + (((hv % Math.max(1, R(a))) + f * dir + a) % a), j0 + ((hv >>> 8) % Math.max(1, R(b))), hv]);
  }
  list.sort((p, q) => p[0] + p[1] - (q[0] + q[1]));
  for (const [i, j, hv] of list) {
    const q = P(gx, gy, i, j, z);
    person(ctx, q.x, q.y, pick(CLOTH, hv >>> 12), pick(SKIN, hv >>> 16));
  }
}
/** Hull lying along X at a screen point: L and W are half length and half beam in steps. */
export function hull(ctx: C2, x: number, y: number, L: number, W: number, fb: number, c: string, deck = '#c9ad82', stripe?: string) {
  const beam = (u: number) => W * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), u > 0 ? 2 : 5)), 0.7);
  const near: Pt[] = [], low: Pt[] = [], far: Pt[] = [];
  for (let k = -10; k <= 10; k++) {
    const u = k / 10, w = beam(u), rise = fb + (u > 0.4 ? (u - 0.4) * fb * 0.7 : 0);
    const n = P(x, y, u * L, w, rise), o = P(x, y, u * L * 0.96, w * 0.85, 0), g = P(x, y, u * L, -w, rise);
    near.push([n.x, n.y]);
    low.push([o.x, o.y]);
    far.push([g.x, g.y]);
  }
  const s = P(x, y, -1, W + 1, 0);
  for (let k = -L * 1.7; k < L * 1.9; k += 1) px(ctx, s.x + k, s.y + k / 2, 1.5, 1.5, 'rgba(10,30,50,0.3)');
  poly(ctx, [...near, ...low.reverse()], shade(c, 0.86));
  poly(ctx, [...far, ...[...near].reverse()], deck);
  for (let k = 0; k < 20; k++) {
    line(ctx, near[k][0], near[k][1], near[k + 1][0], near[k + 1][1], shade(c, k > 12 ? 1.3 : 1.1), FINE);
    line(ctx, far[k][0], far[k][1], far[k + 1][0], far[k + 1][1], shade(c, 1.15), FINE);
    if (stripe) line(ctx, near[k][0], near[k][1] + fb * 0.4, near[k + 1][0], near[k + 1][1] + fb * 0.4, stripe, FINE);
    if (k > 1 && k < 18 && k % 3) line(ctx, low[20 - k][0], low[20 - k][1] + 0.5, low[19 - k][0], low[19 - k][1] + 0.5, 'rgba(255,255,255,0.6)', FINE);
  }
}
export function boat(ctx: C2, x: number, y: number, len: number, c: string, load?: string[]) {
  hull(ctx, x, y, len / 2, Math.max(1, len / 8), Math.max(2, len / 5), c, '#a98a62');
  px(ctx, x - len * 0.2, y - 3 - len * 0.1, len * 0.3, 1, '#7d5f40');
  if (load) for (let k = 0; k < len - 4; k += 2.5) px(ctx, x - len / 2 + 1 + k, y - 4 + k / 2 - len / 6, 2, 1.5, pick(load, k + len));
}
/** Moored sailing yacht: bare mast, boom with the furled sail, stays and a coachroof. */
export function yacht(ctx: C2, x: number, y: number, len: number, hv: number) {
  hull(ctx, x, y, len / 2, len / 7, 2, hv % 3 ? '#eef1f2' : '#2a4666', '#d8c19a');
  px(ctx, x - len * 0.4, y - 4 - len * 0.1, len * 0.6, 1.5, '#e2e7ea');
  px(ctx, x, y - 3 - len * 2.2, 0.5, len * 2.2, '#c3ccd2');
  line(ctx, x, y - 6, x - len * 0.7, y - 6 - len * 0.3, hv % 2 ? '#3d6488' : '#e6ddc8', 1);
  line(ctx, x, y - 3 - len * 2.2, x + len * 0.95, y + len * 0.2 - 1, 'rgba(230,236,240,0.4)', FINE);
}
/** Istanbul ferry (vapur): dark hull, two white decks with window rows, wheelhouse and funnel. */
export function ferry(ctx: C2, x: number, y: number, s = 1) {
  const L = 11 * s, W = 2.6 * s;
  hull(ctx, x, y, L, W, 4 * s, '#2b3138', '#d5d9d6', '#d9d4c4');
  const W1 = { top: '#d3d8d6', left: '#cfd6d8', right: '#eef1f0', mat: 'none' as Mat };
  B(ctx, x, y, -L * 0.82, -W * 0.8, 4 * s, L * 1.5, W * 1.6, 5 * s, W1);
  windowsY(ctx, x, y, -L * 0.76, L * 0.64, W * 0.8, 5 * s, 9 * s, '#3c4f60', 1.4, 9, undefined, 0.8, 2.5 * s);
  B(ctx, x, y, -L * 0.66, -W * 0.66, 9 * s, L * 1.16, W * 1.32, 4 * s, W1);
  windowsY(ctx, x, y, -L * 0.6, L * 0.46, W * 0.66, 10 * s, 13 * s, '#3c4f60', 1.4, 9, undefined, 0.8, 2 * s);
  B(ctx, x, y, L * 0.22, -W * 0.4, 13 * s, 2.4 * s, W * 0.8, 3 * s, { top: '#c8b48c', left: '#6b4d36', right: '#8a6646', mat: 'none' });
  const q = P(x, y, -L * 0.18, 0, 13 * s);
  cyl(ctx, q.x, q.y, 2 * s, 7 * s, '#e8c34a', '#26262a', 'none');
  cyl(ctx, q.x, q.y - 7 * s, 2 * s, 2.5 * s, '#26262a', '#101014', 'none');
  for (const [dx, dy, r] of [[-2, -5, 2], [-6, -8, 2.5], [-11, -10, 2]] as const) px(ctx, q.x + dx * s - r, q.y - 9 * s + dy * s, r * 2, r * 0.9, 'rgba(200,205,210,0.35)');
}
/** Glass-roofed sightseeing boat. */
export function riverBoat(ctx: C2, x: number, y: number) {
  hull(ctx, x, y, 13, 2.6, 3, '#e9edef', '#cdbd9c', '#2f5f8a');
  B(ctx, x, y, -10, -1.9, 3, 18, 3.8, 4, { top: '#b9d2de', left: '#5f8296', right: '#8db0c2', mat: 'none' });
  for (let k = -10; k <= 8; k += 2) { const q = P(x, y, k, 1.9, 3); px(ctx, q.x, q.y - 4, 0.5, 4, '#e9edef'); const t = P(x, y, k, -1.9, 7); line(ctx, q.x, q.y - 4, t.x, t.y, '#dfe9ee', FINE); }
  B(ctx, x, y, 9, -1, 3, 1.5, 2, 3, st('#e9edef', 'none'));
}
export function rowboat(ctx: C2, x: number, y: number, n = 2) {
  hull(ctx, x, y, 4.5, 1.2, 2, '#8a5f3e', '#6d4a30');
  for (let k = 0; k < n; k++) person(ctx, x - 3 + k * 5, y - 1 + k * 2, k ? pick(CLOTH, x) : '#e8e6df', pick(SKIN, y + k));
  line(ctx, x - 1, y - 4, x - 9, y + 2, '#c8a878', FINE);
}
export function gull(ctx: C2, x: number, y: number, f: number) {
  const up = f % 2 ? 1.5 : 0;
  line(ctx, x - 3.5, y - up, x - 1, y - 0.5 - up * 0.3, '#dfe5ea', FINE);
  line(ctx, x - 1, y - up * 0.3, x, y + 0.5, '#f7f9fa', FINE);
  line(ctx, x, y + 0.5, x + 3.5, y - up, '#ffffff', FINE);
  px(ctx, x - 0.5, y + 0.5, 1.5, 0.5, '#cfd6db');
}
/** Flag with stripes, rippling. */
export function flagS(ctx: C2, x: number, y: number, f: number, cols: string[], vertical = false) {
  px(ctx, x, y, 0.5, 24, '#c3ccd2');
  for (let k = 0; k < 11; k += FINE)
    for (let r = 0; r < 6.5; r += FINE) {
      const c = vertical ? cols[Math.min(cols.length - 1, Math.floor((k * cols.length) / 11))] : cols[Math.min(cols.length - 1, Math.floor((r * cols.length) / 6.5))];
      const wave = Math.sin(k * 0.75 + f * 1.8);
      px(ctx, x + 0.5 + k, y + 1 + r + wave * 0.6, FINE, FINE, shade(c, wave > 0.4 ? 0.86 : wave < -0.5 ? 1.12 : 1));
    }
}
export const TR_FLAG = (ctx: C2, x: number, y: number, f: number) => {
  flagS(ctx, x, y, f, ['#d81f2a']);
  const w = Math.sin(3.5 * 0.75 + f * 1.8) * 0.6;
  px(ctx, x + 3, y + 2.5 + w, 2.5, 3, '#ffffff');
  px(ctx, x + 4, y + 3 + w, 2, 2, '#d81f2a');
  px(ctx, x + 7, y + 3.5 + w, 1, 1, '#ffffff');
};
export function horse(ctx: C2, x: number, y: number, c: string, d = 1, rider?: string, f = 0) {
  const leg = f % 2;
  px(ctx, x - 6, y - 0.5, 12, 1, 'rgba(18,20,30,0.25)');
  for (const [lx, s] of [[-4, 0], [-2.5, 1], [2, 0], [3.5, 1]] as const) px(ctx, x + lx * d + (s === leg ? d : 0), y - 4.5, 1, 4.5, shade(c, s ? 0.66 : 0.82));
  px(ctx, x - 5, y - 8.5, 10, 4, c);
  px(ctx, x - 4, y - 9, 7, 0.5, shade(c, 1.2));
  px(ctx, x - 5, y - 5, 10, 0.5, shade(c, 0.72));
  for (let k = 0; k < 5; k += FINE) px(ctx, x + (3.5 + k * 0.5) * d - 1, y - 8 - k, 2.5, 1, c);
  px(ctx, x + (d > 0 ? 5 : -8), y - 13.5, 3, 2, c);
  px(ctx, x + 5 * d - 0.5, y - 14.5, 0.5, 1, c);
  px(ctx, x + (3 * d) - 0.5, y - 12, 1, 3.5, shade(c, 0.6));
  line(ctx, x - 5 * d, y - 8, x - 6.5 * d, y - 3, shade(c, 0.6), 1);
  if (rider) person(ctx, x, y - 7.5, rider);
}
function txt(ctx: C2, x: number, y: number, s: string, c: string, sc = 1) {
  drawText((xx, yy, ww, hh, cc) => px(ctx, xx, yy, ww, hh, cc), x, y, s, c, sc);
}
function textCanvas(s: string, w: number, h: number, bg: string, fg: string) {
  return canvas(w, h, (c) => {
    if (bg !== 'none') px(c, 0, 0, w, h, bg);
    if (textWidth(s) <= w - 2) txt(c, R((w - textWidth(s)) / 2), Math.max(0, R((h - 5) / 2)), s, fg);
  });
}
/** A sign with text on the +Y face, len steps long, h px tall, bottom at z. */
export function signY(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, len: number, h: number, bg: string, s: string, fg: string) {
  const q = P(gx, gy, i, j, z);
  shearOnto(ctx, textCanvas(s, 2 * len, h, bg, fg), q.x, q.y - h, 'x');
}
/** Fine-pixel ellipse outline. */
export function oval(ctx: C2, cx: number, cy: number, rx: number, ry: number, c: string) {
  for (let k = 0; k < 96; k++) {
    const an = (k / 96) * Math.PI * 2;
    px(ctx, cx + Math.cos(an) * rx, cy + Math.sin(an) * ry, rx > 6 ? 1 : 0.5, 0.5, c);
  }
}
export function bicycle(ctx: C2, x: number, y: number, c: string) {
  for (const s of [-3, 3]) oval(ctx, x + s, y - 2, 2, 2, '#23272b');
  line(ctx, x - 3, y - 2, x - 1, y - 5, c, FINE);
  line(ctx, x - 1, y - 5, x + 2, y - 5, c, FINE);
  line(ctx, x + 2, y - 5, x, y - 2, c, FINE);
  line(ctx, x + 2, y - 6.5, x + 3, y - 2, c, FINE);
  px(ctx, x - 2, y - 6, 1.5, 0.5, '#23272b');
}
/** Street lamp with a lit lantern. */
export function lamp(ctx: C2, x: number, y: number, h = 20) {
  px(ctx, x - 1, y - 2, 2, 2, '#23282d');
  px(ctx, x - 0.25, y - h, 1, h, '#2b3137');
  px(ctx, x - 1.5, y - h - 4, 3, 4, '#fbeec0');
  px(ctx, x - 1.5, y - h - 4, 1, 4, '#e2c98a');
  px(ctx, x - 2, y - h - 5, 4, 1, '#2b3137');
}
export function umbrella(ctx: C2, x: number, y: number, c: string, r = 6) {
  px(ctx, x - r * 0.9, y - 0.5, r * 1.8, 1.5, 'rgba(18,20,30,0.22)');
  px(ctx, x, y - 9, 0.5, 9, '#7a6248');
  for (let k = -r; k < r; k += FINE) {
    const t = k / r;
    const hh = 3.4 * Math.sqrt(1 - t * t);
    px(ctx, x + k, y - 9 - hh, FINE, hh + 1 * Math.sqrt(1 - t * t), shade(Math.floor((t + 1) * 4) % 2 ? c : '#f3efe6', t > 0.2 ? 1.05 : t < -0.4 ? 0.78 : 0.94));
  }
}
/** Hot-air balloon with coloured gores. */
export function balloon(ctx: C2, x: number, y: number, c1: string, c2: string) {
  for (let v = -9; v < 8; v += FINE) {
    const w = v < 0 ? 8 * Math.sqrt(1 - (v / 9) ** 2) : 8 * (1 - (v / 8.6) ** 1.7 * 0.8);
    for (let k = -w; k < w; k += FINE) { const t = (k + 0.25) / w; px(ctx, x + k, y + v, FINE, FINE, shade(Math.floor((Math.asin(clamp(t, -1, 1)) / Math.PI + 0.5) * 8) % 2 ? c1 : c2, round(t) - v * 0.012)); }
  }
  line(ctx, x - 1.5, y + 8, x - 1.5, y + 11, '#4a3b30', FINE);
  line(ctx, x + 1.5, y + 8, x + 1.5, y + 11, '#4a3b30', FINE);
  px(ctx, x - 2, y + 11, 4, 2.5, '#8d6b4a');
  px(ctx, x - 2, y + 11, 4, 0.5, '#5d4430');
}
