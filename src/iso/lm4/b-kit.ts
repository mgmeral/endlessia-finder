/**
 * Drawing kit of part B: textured walls and roofs, sunlit terrain, turned shapes (towers, domes,
 * spires), water, plants, people and boats. Big surfaces are solved per fine pixel into a pixel
 * buffer and copied in one go, which is much faster than one fillRect per pixel. Light falls from
 * the upper right: +i faces are bright, +j faces are in half shade.
 */
import { FINE, RES, h2, hiCanvas, px, shade as mix, type C2 } from '../raster';
import { B, LANDMARK_HMAX, P, ell, line, poly, prop, type LandmarkSprite } from '../landmarkProps';
import { ARCH4B } from '../../../shared/world/rows4/b';
import { drawText } from '../../assets/procedural/font';

// ---------------------------------------------------------------- scene plumbing

export type Pt = { x: number; y: number };
export interface Sc {
  ctx: C2;
  gx: number;
  gy: number;
  /** Frame index and frame count. */
  f: number;
  n: number;
  /** Drift that goes out and comes back over the frames, so slow boats do not jump when the loop restarts. */
  sway: number;
  q: (i: number, j: number, z?: number) => Pt;
  /** Draw something that is the same in every frame: painted once, then copied. */
  still: (fn: (s: Sc, ctx: C2) => void) => void;
  /** A value worked out in the first frame and kept for the others (matched by call order). */
  memo: <T>(make: () => T) => T;
}
type Arch = keyof typeof ARCH4B;

export function scene(arch: Arch, draw: (s: Sc) => void, frames = 1, fps = 1): LandmarkSprite {
  const [, , a, b] = ARCH4B[arch];
  const w = 2 * (a + b) + 48;
  const h = a + b + LANDMARK_HMAX + 20;
  const kept: HTMLCanvasElement[] = [];
  const memos: unknown[] = [];
  return prop(a, b, (ctx, gx, gy, f) => {
    let k = 0;
    let m = 0;
    const s: Sc = {
      ctx, gx, gy, f, n: frames, sway: Math.min(f, frames - f),
      q: (i, j, z = 0) => P(gx, gy, i, j, z),
      still: (fn) => {
        if (frames === 1) return fn(s, ctx);
        const id = k++;
        kept[id] ??= hiCanvas(w, h, (c) => {
          const t: Sc = { ...s, ctx: c, still: (g) => g(t, c), memo: (make) => make() };
          fn(t, c);
        });
        ctx.drawImage(kept[id], 0, 0, w, h);
      },
      memo: <T>(make: () => T): T => {
        const id = m++;
        return (memos[id] ??= make()) as T;
      },
    };
    draw(s);
  }, frames, fps);
}

// ---------------------------------------------------------------- pixel buffer

const shades = new Map<string, string[]>();
/** Colour times a light level, in steps of 1/100: textures ask for these millions of times. */
export const shade = (c: string, f: number): string => {
  let row = shades.get(c);
  if (!row) shades.set(c, (row = []));
  const k = Math.max(0, Math.round(f * 100));
  return (row[k] ??= mix(c, k / 100));
};

const packed = new Map<string, number>();
let lastC = '';
let lastV = 0;
const u32 = (c: string): number => {
  if (c === lastC) return lastV;
  let v = packed.get(c);
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    packed.set(c, v);
  }
  lastC = c;
  lastV = v;
  return v;
};
const TSTEP = 0.04;
const tkey = new Float64Array(1 << 14).fill(-1);
const tval = new Uint32Array(1 << 14);
/** Packed colour times a light level (in steps of TSTEP); recent answers sit in a small table. */
const tint = (v: number, lvl: number): number => {
  const key = (v & 0xffffff) * 64 + lvl;
  const at = Math.imul(key | 0, 0x9e3779b1) >>> 18;
  let out = tval[at];
  if (tkey[at] !== key) {
    const f = lvl * TSTEP;
    const ch = (x: number) => Math.max(0, Math.min(255, Math.round(f > 1 ? x + (255 - x) * (f - 1) : x * f)));
    out = (0xff000000 | (ch((v >> 16) & 255) << 16) | (ch((v >> 8) & 255) << 8) | ch(v & 255)) >>> 0;
    tkey[at] = key;
    tval[at] = out;
  }
  return out;
};

/** Scratch canvases by size class: copying from a canvas costs its whole area, so small patches need small
 *  ones. Each keeps its pixels in memory too, so that a patch needs no buffers of its own. */
interface Slot {
  cv: HTMLCanvasElement;
  c: C2;
  img: ImageData;
  d: Uint32Array;
}
const scratch = new Map<number, Slot[]>();
const cls = (n: number) => Math.max(5, Math.ceil(Math.log2(n)));
/** A rectangle of fine pixels (absolute fine coordinates), copied onto the sprite at the end. */
class Patch {
  x0: number;
  y0: number;
  w: number;
  h: number;
  /** Pixels, `row` of them per line. */
  d: Uint32Array;
  row: number;
  private slot: Slot;
  private free: Slot[];
  constructor(xa: number, ya: number, xb: number, yb: number) {
    this.x0 = Math.floor(xa);
    this.y0 = Math.max(0, Math.floor(ya));
    this.w = Math.max(1, Math.ceil(xb) - this.x0 + 1);
    this.h = Math.max(1, Math.ceil(yb) - this.y0 + 1);
    const a = cls(this.w);
    const b = cls(this.h);
    let free = scratch.get(a * 32 + b);
    if (!free) scratch.set(a * 32 + b, (free = []));
    this.free = free;
    this.slot = free.pop() ?? slot(1 << a, 1 << b);
    this.d = this.slot.d;
    this.row = 1 << a;
  }
  set(x: number, y: number, v: number) {
    const X = x - this.x0;
    const Y = y - this.y0;
    if (X >= 0 && Y >= 0 && X < this.w && Y < this.h) this.d[Y * this.row + X] = v;
  }
  /** Copy to the sprite; the buffer goes back to the pool unless the patch is kept for the next frame. */
  put(ctx: C2, keep = false) {
    const { slot: t, w, h, row, d } = this;
    t.c.putImageData(t.img, 0, 0, 0, 0, w, h);
    ctx.drawImage(t.cv, 0, 0, w, h, this.x0 / RES, this.y0 / RES, w / RES, h / RES);
    if (keep) return;
    for (let y = 0; y < h; y++) d.fill(0, y * row, y * row + w);
    this.free.push(t);
  }
}
function slot(w: number, h: number): Slot {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d', { willReadFrequently: true })!;
  const img = c.createImageData(w, h);
  return { cv, c, img, d: new Uint32Array(img.data.buffer) };
}

// ---------------------------------------------------------------- light and noise

/** px of height that look as long as one step along the floor. */
const ZS = 2.45;
/** Light level (multiplier) for a surface normal. */
const lum = (ni: number, nj: number, nz: number): number => 0.735 + (0.325 * (0.56 * ni - 0.05 * nj + 0.82 * nz)) / (Math.sqrt(ni * ni + nj * nj + nz * nz) || 1);
/** Light on the two upright faces. */
export const FJ = 0.74;
export const FI = 0.95;

/** Smooth value noise, 0..1. The four corner hashes are h2(x, y, seed), unrolled for speed. */
export function vn(x: number, y: number, seed = 1): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  let u = x - xi;
  let v = y - yi;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  const s = Math.imul(seed, 0x165667b1);
  const x0 = Math.imul(xi ^ 0x9e3779b9, 0x85ebca6b) ^ s;
  const x1 = Math.imul((xi + 1) ^ 0x9e3779b9, 0x85ebca6b) ^ s;
  const y0 = Math.imul(yi ^ 0xc2b2ae35, 0x27d4eb2f);
  const y1 = Math.imul((yi + 1) ^ 0xc2b2ae35, 0x27d4eb2f);
  const a = lat(x0 ^ y0);
  const b = lat(x1 ^ y0);
  const c = lat(x0 ^ y1);
  const d = lat(x1 ^ y1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const lat = (h: number) => {
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return ((h ^ (h >>> 12)) & 1023) / 1023;
};
/** Layered noise, 0..1. */
export function fbm(x: number, y: number, seed = 1, oct = 3): number {
  let a = 0.5;
  let t = 0;
  let n = 0;
  for (let k = 0; k < oct; k++) {
    t += a * vn(x, y, seed + k);
    n += a;
    a /= 2;
    x = x * 2 + 3.7;
    y = y * 2 + 1.3;
  }
  return t / n;
}
/** Noise with sharp crests, 0..1: mountain ridges and gullies. */
export function crag(x: number, y: number, seed = 1, oct = 4): number {
  let a = 0.5;
  let t = 0;
  let n = 0;
  for (let k = 0; k < oct; k++) {
    t += a * (1 - Math.abs(2 * vn(x, y, seed + k) - 1));
    n += a;
    a *= 0.5;
    x = x * 2.1 + 5.2;
    y = y * 2.1 + 9.1;
  }
  return t / n;
}
/** Length of (a, b); Math.hypot is several times slower. */
export const len = (a: number, b: number) => Math.sqrt(a * a + b * b);
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// ---------------------------------------------------------------- sloping planes and floors

/** Paint the plane z = A + B i + C j over a rectangle; fn gets the floor point (null = leave open). */
function plane(s: Sc, A: number, Bi: number, Cj: number, i0: number, i1: number, j0: number, j1: number, fn: (i: number, j: number, x: number, y: number) => string | null, gain = 1) {
  const den = 2 - Bi - Cj;
  if (den <= 0.02) return;
  let ya = Infinity;
  let yb = -Infinity;
  for (const i of [i0, i1]) for (const j of [j0, j1]) {
    const y = i + j - (A + Bi * i + Cj * j);
    ya = Math.min(ya, y);
    yb = Math.max(yb, y);
  }
  const p = new Patch(RES * (s.gx + 2 * (i0 - j1)), RES * (s.gy + ya), RES * (s.gx + 2 * (i1 - j0)), RES * (s.gy + yb));
  const lvl = Math.round(gain / TSTEP);
  for (let Y = 0; Y < p.h; Y++) {
    const yl = (Y + p.y0 + 0.5) / RES - s.gy;
    for (let X = 0; X < p.w; X++) {
      const D = ((X + p.x0 + 0.5) / RES - s.gx) / 2;
      const j = (yl - D + A + Bi * D) / den;
      const i = j + D;
      if (i < i0 || i >= i1 || j < j0 || j >= j1) continue;
      const c = fn(i, j, X + p.x0, Y + p.y0);
      if (c) p.d[Y * p.row + X] = gain === 1 ? u32(c) : tint(u32(c), lvl);
    }
  }
  p.put(s.ctx);
}

type Floor = (i: number, j: number) => string | null;
/** Paint a level floor at height z, one fine pixel at a time. */
export function floor(s: Sc, i0: number, j0: number, a: number, b: number, fn: Floor, z = 0) {
  plane(s, z, 0, 0, i0, i0 + a, j0, j0 + b, fn);
}
const tones = (c: string, ...f: number[]) => f.map((k) => shade(c, k));
/** Meadow: soft patches and blades of grass. */
export function grass(c = '#6a9a4a', seed = 3): Floor {
  const t = tones(c, 0.86, 0.94, 1, 1.07, 1.16);
  return (i, j) => {
    const n = fbm(i / 11, j / 11, seed, 2);
    const h = h2(Math.floor(i * 2), Math.floor(j * 2), seed) % 9;
    return t[clamp(Math.floor(n * 5 + (h === 0 ? 1 : h === 1 ? -1 : 0)), 0, 4)];
  };
}
/** Sand, bare earth or gravel: drifts plus scattered grains. */
export function sand(c = '#dcc28e', seed = 5, ripple = 0): Floor {
  const t = tones(c, 0.88, 0.95, 1, 1.05, 1.12);
  return (i, j) => {
    const n = fbm(i / 13, j / 9, seed, 2) + (ripple ? Math.sin(i * 0.9 + j * 1.7 + fbm(i / 8, j / 8, seed) * 7) * 0.07 * ripple : 0);
    const h = h2(Math.floor(i * 3), Math.floor(j * 3), seed) % 23;
    return t[clamp(Math.floor(n * 5 + (h === 0 ? 1.4 : h === 1 ? -1.4 : 0)), 0, 4)];
  };
}
/** Stone slabs of a x b steps with dark joints; `off` staggers the rows. */
export function paving(c = '#c8bfad', a = 3, b = 3, seed = 7, off = 0.5): Floor {
  const t = tones(c, 0.9, 0.95, 1, 1, 1.04, 1.08);
  const joint = shade(c, 0.8);
  return (i, j) => {
    const r = Math.floor(j / b);
    const x = i / a + (r & 1) * off;
    const k = Math.floor(x);
    if (j - r * b < 0.22 || (x - k) * a < 0.22) return joint;
    if (h2(Math.floor(i * 3), Math.floor(j * 3), 9) % 29 === 0) return t[0];
    return t[h2(k, r, seed) % 6];
  };
}
export const cobble = (c = '#b0a694', seed = 8) => paving(c, 1.1, 0.8, seed, 0.5);
/** Asphalt running along i (centre line at jm) with worn patches. */
export function asphalt(c = '#55585d', jm?: number, seed = 4): Floor {
  const t = tones(c, 0.88, 0.96, 1, 1.06);
  return (i, j) => {
    if (jm !== undefined && Math.abs(j - jm) < 0.3 && i % 6 < 3.2) return '#dfe0dc';
    const h = h2(Math.floor(i * 4), Math.floor(j * 4), seed) % 17;
    return t[clamp(Math.floor(fbm(i / 9, j / 4, seed, 2) * 4 + (h === 0 ? 1 : h === 1 ? -1 : 0)), 0, 3)];
  };
}
export function snowfield(seed = 6): Floor {
  const t = ['#d3e0ec', '#e2ebf3', '#edf3f8', '#f6f9fc', '#ffffff'];
  return (i, j) => t[clamp(Math.floor(fbm(i / 12, j / 8, seed, 3) * 6.2 - 0.4 + (h2(Math.floor(i * 3), Math.floor(j * 3), seed) % 31 === 0 ? 1 : 0)), 0, 4)];
}

/** Soft shadow of an upright box falling away from the light over the floor. */
export function cast(s: Sc, i: number, j: number, a: number, b: number, len: number, z = 0) {
  const pts: [number, number][] = [[i, j], [i + a, j + b], [i + a - len, j + b + len * 0.35], [i - len, j + b + len * 0.35], [i - len, j + len * 0.35]];
  poly(s.ctx, pts.map(([u, v]) => { const p = s.q(u, v, z); return [p.x, p.y]; }), 'rgba(28,26,44,0.24)');
}

/** The room's own water (bake.ts) and its shallows: open water in the scenes uses the same tones. */
export const SEA = '#35748f';
export const SHOAL = '#5fa6ab';
/** The middle of the room's rivers, a little deeper. */
export const RIVER = '#2f6a86';
interface SeaOpts {
  z?: number;
  /** Distance to the shore in steps (negative = land, not painted). */
  edge?: (i: number, j: number) => number;
  /** Colour of the shallows, and how wide they are. */
  shoal?: string;
  wide?: number;
  foam?: boolean;
  /** The shore itself moves from frame to frame. */
  flow?: boolean;
}
/** Water: swell, short ripples and glints that twinkle from frame to frame, foam along the shore.
 *  The first frame solves every pixel; the others only redo the glints and the moving foam line. */
export function sea(s: Sc, i0: number, j0: number, a: number, b: number, c: string, o: SeaOpts = {}) {
  const make = () => seaBase(s, i0, j0, a, b, c, o);
  const w = o.flow ? make() : s.memo(make);
  const { p, base, glint, spark, foam } = w;
  p.d.set(base);
  for (let k = 0; k < glint.length; k += 2) if ((glint[k + 1] + s.f) % s.n === 0) p.d[glint[k]] = spark[k >> 1];
  for (let k = 0; k < foam.length; k += 4) {
    const n = vn(foam[k + 1] / 1.6 + s.f * 7, foam[k + 2] / 1.6, 12);
    const e = foam[k + 3];
    if (e < 0.25 + n * 0.8) p.d[foam[k]] = n > 0.4 ? FOAM[0] : FOAM[1];
    else if (e > 2.2 && n > 0.62) p.d[foam[k]] = FOAM[2];
  }
  p.put(s.ctx, !o.flow && s.f < s.n - 1);
}
const FOAM = ['#f4fafc', '#d3e6ee', '#dcecf2'].map(u32);
function seaBase(s: Sc, i0: number, j0: number, a: number, b: number, c: string, o: SeaOpts) {
  const t = tones(c, 0.8, 0.88, 0.95, 1, 1.06, 1.16, 1.5).map(u32);
  const sh = tones(o.shoal ?? shade(c, 1.25), 0.86, 0.92, 0.96, 1, 1.06, 1.16, 1.5).map(u32);
  const wide = o.wide ?? 5;
  const z = o.z ?? 0;
  const i1 = i0 + a;
  const j1 = j0 + b;
  const p = new Patch(RES * (s.gx + 2 * (i0 - j1)), RES * (s.gy + i0 + j0 - z), RES * (s.gx + 2 * (i1 - j0)), RES * (s.gy + i1 + j1 - z));
  // pixel, phase / colour of the twinkle / pixel, i, j, distance to the shore
  const glint: number[] = [];
  const spark: number[] = [];
  const foam: number[] = [];
  for (let Y = 0; Y < p.h; Y++) {
    const y = Y + p.y0;
    const yl = (y + 0.5) / RES - s.gy;
    const r = Math.floor(y / 3);
    const off = y % 3 === 0 ? h2(r, 5) % 60 : 0;
    for (let X = 0; X < p.w; X++) {
      const x = X + p.x0;
      const D = ((x + 0.5) / RES - s.gx) / 2;
      const j = (yl - D + z) / 2;
      const i = j + D;
      if (i < i0 || i >= i1 || j < j0 || j >= j1) continue;
      const e = o.edge ? o.edge(i, j) : 99;
      if (e < 0) continue;
      const q = Y * p.row + X;
      if (o.foam !== false && (e < 1.05 || (e > 2.2 && e < 2.55))) foam.push(q, i, j, e);
      const pal = e >= wide || e + vn(i / 3, j / 3, 8) * 3 >= wide ? t : sh;
      let k = 2 + Math.floor(vn(i / 10, j / 6, 21) * 2.99);
      if (y % 3 === 0) {
        const m = Math.floor((x + off) / 13);
        const h = h2(m, r, 5);
        if (x + off - m * 13 < 4 + (h % 8)) {
          const g = (h >>> 4) % 9;
          if (g === 0) { glint.push(q, h >>> 9); spark.push(pal[6]); }
          if (g < 3) k = 5;
          else if (g < 5) k = 1;
        }
      }
      p.d[q] = pal[k];
    }
  }
  return { p, base: p.d.slice(), glint, spark, foam };
}

// ---------------------------------------------------------------- terrain

/** What the colour function of a relief gets to know about a point. */
export interface Lay {
  /** Height of the ground here (the point itself may lie lower, on a cliff face). */
  top: number;
  /** Steepness: 0 = level, 1 = 45 degrees, larger = cliff. */
  slope: number;
  /** Downhill direction. */
  ni: number;
  nj: number;
}
interface Relief {
  i0: number;
  j0: number;
  a: number;
  b: number;
  /** Height in px (negative = no ground here). */
  hz: (i: number, j: number) => number;
  col: (i: number, j: number, z: number, g: Lay) => string;
  /** How fast cast shadows drop, px per step: small = low sun and long shadows. */
  sun?: number;
  base?: number;
  /** Running water: which points move (kind and three numbers for `run`, copied at once; null = still ground, see col). */
  live?: (i: number, j: number, z: number, g: Lay) => [kind: number, a: number, b: number, c: number] | null;
  run?: (kind: number, a: number, b: number, c: number) => string;
}
/** Sunlit ground of any shape: every pixel is lit by its slope, ridges throw shadows. With `live`
 *  the first frame solves the ground and later frames only recolour the running water. */
export function relief(s: Sc, r: Relief) {
  if (!r.live) return solve(s, r).p.put(s.ctx);
  const { p, wet, n } = s.memo(() => solve(s, r));
  for (let k = 0; k < n; k += 6) p.d[wet[k]] = tint(u32(r.run!(wet[k + 2], wet[k + 3], wet[k + 4], wet[k + 5])), wet[k + 1]);
  p.put(s.ctx, s.f < s.n - 1);
}
function solve(s: Sc, r: Relief) {
  let wet = new Float64Array(r.live ? 1 << 18 : 0);
  let n = 0;
  const G = 0.5;
  const nx = Math.round(r.a / G) + 1;
  const ny = Math.round(r.b / G) + 1;
  const H = new Float32Array(nx * ny);
  let hi = 0;
  for (let y = 0; y < ny; y++)
    for (let x = 0; x < nx; x++) {
      const h = r.hz(r.i0 + x * G, r.j0 + y * G);
      H[y * nx + x] = h;
      if (h > hi) hi = h;
    }
  const dark = new Uint8Array(nx * ny);
  const drop = (r.sun ?? 3) * G;
  for (let y = 0; y < ny; y++) {
    let sh = -1e9;
    for (let x = nx - 1; x >= 0; x--) {
      const h = Math.max(0, H[y * nx + x]);
      if (h < sh - 1.2) dark[y * nx + x] = 1;
      sh = Math.max(sh - drop, h);
    }
  }
  const base = r.base ?? 0;
  const { gx, gy } = s;
  const i1 = r.i0 + r.a;
  const j1 = r.j0 + r.b;
  const p = new Patch(RES * (gx + 2 * (r.i0 - j1)), RES * (gy + r.i0 + r.j0 - hi) - 1, RES * (gx + 2 * (i1 - r.j0)), RES * (gy + i1 + j1 - base) + 1);
  const at = (x: number, y: number) => Math.max(0, H[clamp(y, 0, ny - 1) * nx + clamp(x, 0, nx - 1)]);
  const g: Lay = { top: 0, slope: 0, ni: 0, nj: 0 };
  for (let X = p.x0; X < p.x0 + p.w; X++) {
    const D = ((X + 0.5) / RES - gx) / 2;
    const Sa = Math.min(2 * i1 - D, 2 * j1 + D);
    const Sb = Math.max(2 * r.i0 - D, 2 * r.j0 + D);
    const faceI = 2 * i1 - D < 2 * j1 + D;
    let low = Math.round(RES * (gy + Sa - base));
    let first = true;
    for (let S = Math.floor(Sa * 2) / 2; S >= Sb; S -= 0.5) {
      const i = (S + D) / 2;
      const j = (S - D) / 2;
      const fx = (i - r.i0) / G;
      const fy = (j - r.j0) / G;
      const xi = Math.min(nx - 2, Math.max(0, Math.floor(fx)));
      const yi = Math.min(ny - 2, Math.max(0, Math.floor(fy)));
      const o = yi * nx + xi;
      const a = H[o];
      const b = H[o + 1];
      const c = H[o + nx];
      const d = H[o + nx + 1];
      const u = fx - xi;
      const v = fy - yi;
      const near = u > 0.5 ? (v > 0.5 ? d : b) : v > 0.5 ? c : a;
      const z = a < 0 || b < 0 || c < 0 || d < 0 ? near : a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
      if (z < 0 || z < base) {
        low = Math.min(low, Math.round(RES * (gy + S - base)));
        first = false;
        continue;
      }
      const y0 = Math.round(RES * (gy + S - z));
      if (y0 >= low) {
        first = false;
        continue;
      }
      let ni = 0;
      let nj = 0;
      let nz = ZS;
      if (first && low - y0 > 1) {
        ni = faceI ? 1 : 0;
        nj = faceI ? 0 : 1;
        nz = 0;
        g.slope = 9;
      } else {
        // half the wider slope, half that of this very cell, so cliff edges stay clean
        const inner = xi > 0 && yi > 0;
        const w0 = inner ? Math.max(0, H[o - 1]) : at(xi - 1, yi);
        const n0 = inner ? Math.max(0, H[o - nx]) : at(xi, yi - 1);
        ni = -((Math.max(0, b) - w0) / 2 + (b - a) * (1 - v) + (d - c) * v) / (2 * G);
        nj = -((Math.max(0, c) - n0) / 2 + (c - a) * (1 - u) + (d - b) * u) / (2 * G);
        g.slope = len(ni, nj) / ZS;
      }
      g.top = z;
      g.ni = ni;
      g.nj = nj;
      const shade0 = lum(ni, nj, nz) - (!first && dark[o] ? 0.17 : 0);
      const lvl = Math.round(shade0 / TSTEP);
      for (let y = y0; y < low; y++) {
        const zp = z - (y - y0) / RES;
        const w = r.live?.(i, j, zp, g);
        if (!w) p.set(X, y, tint(u32(r.col(i, j, zp, g)), lvl));
        else if (y >= p.y0 && y < p.y0 + p.h) {
          if (n + 6 > wet.length) { const more = new Float64Array(wet.length * 2); more.set(wet); wet = more; }
          wet[n++] = (y - p.y0) * p.row + X - p.x0;
          wet[n++] = lvl;
          wet[n++] = w[0];
          wet[n++] = w[1];
          wet[n++] = w[2];
          wet[n++] = w[3];
        }
      }
      low = y0;
      first = false;
    }
  }
  return { p, wet, n };
}
/** Layered rock: broken bedding planes, irregular cracks, weathered patches and bright chips. */
export function rock(c: string, seed = 1, bed = 6): (i: number, j: number, z: number) => string {
  const t = tones(c, 0.66, 0.78, 0.87, 0.94, 1, 1.07, 1.16);
  return (i, j, z) => {
    const u = i * 0.8 - j * 0.8 + (i + j) * 0.23;
    const w = z + (vn(u / 9, z / 40, seed) - 0.5) * bed * 3.4;
    const face = vn(u / 2.6 + 9, w / (bed * 1.5), seed + 1);
    let k = 2.1 + face * 2.4 + (vn(u / 12, z / 26, seed + 2) - 0.5) * 2.2;
    const b = w / bed - Math.floor(w / bed);
    if (b < 0.16 || b > 0.84) {
      const broken = vn(u / 5, Math.floor(w / bed) * 3.1, seed + 3);
      if (b < 0.16 && broken > 0.42) k -= 1.7;
      else if (b > 0.84 && broken > 0.5) k += 1;
    }
    // cracks follow the zero line of a stretched noise
    if (Math.abs(vn(u / 2.2, z / 17 + 5, seed + 4) - 0.5) < 0.035) k -= 1.5;
    k += (h2(Math.floor(u * 3), Math.floor(z * 1.5), seed) % 5) * 0.16 - 0.32;
    return t[clamp(Math.round(k), 0, 6)];
  };
}
/** The cut side of a hill at the edge of the scene: ragged turf hanging over dark soil, tilted beds
 *  of rock with ledges, loose stones, and scrub that has taken root in the cracks. */
export function strata(c: string, seed = 1, green = '#6a8a44'): Relief['col'] {
  const beds = [c, shade(c, 0.86), shade(c, 1.1), shade(c, 0.95), shade(c, 0.78), shade(c, 1.04)].map((x) => tones(x, 0.8, 0.92, 1, 1.09));
  const soil = tones(shade(c, 0.62), 0.86, 1, 1.12);
  const leaf = tones(green, 0.72, 0.88, 1, 1.14);
  return (i, j, z, g) => {
    const u = i - j;
    const deep = g.top - z;
    const n = h2(Math.floor(u * 2), Math.floor(z * 2), seed);
    const hang = vn(u / 1.3, 3, seed + 5);
    if (deep < 1.6 + hang * 3.4) return leaf[(n % 3) + (deep < 1.2 ? 1 : 0)];
    const w = z + u * 0.16 + (vn(u / 13, z / 34, seed) - 0.5) * 16;
    if (deep < 5.5 + vn(u / 4, 7, seed) * 5) return n % 13 === 0 ? beds[2][3] : soil[n % 3];
    // scrub on the ledges, thicker toward the top
    const tuft = vn(u / 3.2, w / 5.5, seed + 9) + (vn(u / 11, z / 16, seed + 3) - 0.5) * 0.5 - deep * 0.0016;
    if (tuft > 0.8) return leaf[Math.min(3, Math.floor((tuft - 0.8) * 9) + (n % 2))];
    const t = w / 7.5;
    const b = Math.floor(t);
    const f = t - b;
    const p = beds[h2(b, seed, 4) % 6];
    if (tuft > 0.765) return p[0];
    if (f > 0.86) return vn(u / 3, b * 5, seed + 1) > 0.35 ? p[3] : p[2]; // the lit lip of a ledge
    if (f < 0.12) return p[0];
    // cracks wander through several beds instead of lining up like masonry
    if (Math.abs(vn(u / 2.6, w / 15, seed + 6) - 0.5) < 0.022) return p[0];
    return p[n % 11 === 0 ? 0 : 1 + Math.floor(vn(u / 2.4, w / 3, seed + 2) * 1.99)];
  };
}
/** Colours for a hill: grass on the gentle parts, rock where it is steep, snow above a line. */
export function hillside(o: { grass?: string; rock: string; steep?: number; snow?: number; seed?: number; bed?: number }): Relief['col'] {
  const r = rock(o.rock, o.seed ?? 1, o.bed ?? 7);
  const g = grass(o.grass ?? '#6f9a4a', (o.seed ?? 1) + 4);
  const sn = ['#dfe8f1', '#edf3f8', '#f8fafc'];
  const steep = o.steep ?? 0.8;
  return (i, j, z, l) => {
    const snowy = o.snow !== undefined && z > o.snow - 17;
    if (!snowy) { // clear cases need no noise
      if (!o.grass || l.slope > steep * 1.4 || z < l.top - 1.2) return r(i, j, z);
      if (l.slope <= steep * 0.7) return g(i, j) ?? o.grass;
    }
    const n = fbm(i / 5, j / 5, 31, 2);
    if (o.snow !== undefined && z > o.snow + (n - 0.5) * 34 && l.slope < 1.15 + n * 1.1) return sn[Math.min(2, Math.floor(vn(i, j, 4) * 3))];
    if (!o.grass || l.slope > steep * (0.7 + n * 0.7) || z < l.top - 1.2) return r(i, j, z);
    return g(i, j) ?? o.grass;
  };
}

// ---------------------------------------------------------------- walls

type Tex = (u: number, z: number) => string | null;
/** Something painted over a wall, built for a face with the given light. */
export type Over = (light: number) => Tex;
export type Mat = 'ashlar' | 'brick' | 'plaster' | 'adobe' | 'rubble' | 'plain' | 'planks' | 'log';

function material(kind: Mat, c: string, light: number, seed: number): (u: number, z: number) => string {
  const base = shade(c, light);
  if (kind === 'plain') return () => base;
  if (kind === 'ashlar' || kind === 'rubble' || kind === 'brick') {
    const ch = kind === 'ashlar' ? 3 : kind === 'rubble' ? 2 : 1.5;
    const bl = kind === 'ashlar' ? 2.1 : kind === 'rubble' ? 1.15 : 0.9;
    const t = kind === 'rubble' ? tones(base, 0.82, 0.9, 0.95, 1, 1, 1.06, 1.12) : kind === 'brick' ? tones(base, 0.86, 0.94, 1, 1, 1, 1.05, 1.1) : tones(base, 0.92, 0.96, 1, 1, 1, 1.04, 1.08);
    const joint = shade(base, kind === 'brick' ? 0.87 : 0.84);
    const speck = shade(base, 0.9);
    return (u, z) => {
      const r = Math.floor(z / ch);
      const x = u / bl + (r & 1) * 0.5 + (kind === 'rubble' ? (h2(r, 3, seed) % 10) / 10 : 0);
      const k = Math.floor(x);
      if (z - r * ch < 0.5) return joint;
      if (kind !== 'brick' && (x - k) * bl < 0.25) return joint;
      if (h2(Math.floor(u * 4), Math.floor(z * 2), seed) % 37 === 0) return speck;
      return t[h2(k, r, seed) % 7];
    };
  }
  if (kind === 'planks' || kind === 'log') {
    const t = tones(base, 0.88, 0.96, 1, 1.05);
    const gap = shade(base, 0.7);
    return kind === 'planks'
      ? (u, z) => (u * 1.25 - Math.floor(u * 1.25) < 0.3 ? gap : t[(h2(Math.floor(u * 1.25), seed) + (h2(Math.floor(u * 4), Math.floor(z / 5), seed) % 5 === 0 ? 1 : 0)) % 4])
      : (u, z) => (z % 2 < 0.5 ? gap : t[h2(Math.floor(z / 2), Math.floor(u / 6), seed) % 4]);
  }
  const mud = kind === 'adobe';
  const t = tones(base, 0.84, 0.91, 0.96, 1, 1.04, 1.09);
  return (u, z) => {
    const n = fbm(u / (mud ? 2.2 : 3.4), z / (mud ? 6 : 9), seed, 2);
    let k = 1 + Math.floor(n * 4.2);
    if (z < 3 + n * 5 && z < 9) k -= 1;
    const h = h2(Math.floor(u * 4), Math.floor(z * 2), seed);
    if (h % (mud ? 19 : 41) === 0) k -= 1;
    else if (mud && h % 23 === 1) k += 1;
    return t[clamp(k, 0, 5)];
  };
}

/** Paint the face toward +j (plane jp): fn gets u along i and z, both absolute. */
export function faceJ(s: Sc, jp: number, i0: number, i1: number, z0: number, z1: number, fn: Tex) {
  const n = Math.round((i1 - i0) * 4);
  const X = Math.round(RES * (s.gx + 2 * (i0 - jp)));
  const Y = RES * (s.gy + jp + i0);
  const p = new Patch(X, Y - RES * z1 - 1, X + n, Y - RES * z0 + n / 2 + 1);
  const rows = Math.round((z1 - z0) * RES);
  for (let k = 0; k < n; k++) {
    const yb = Math.round(Y + (k >> 1) - RES * z0) - 1;
    const u = i0 + (k + 0.5) / 4;
    for (let m = 0; m < rows; m++) {
      const c = fn(u, z0 + (m + 0.5) / RES);
      if (c) p.set(X + k, yb - m, u32(c));
    }
  }
  p.put(s.ctx);
}
/** Paint the face toward +i (plane ip): fn gets u along j and z, both absolute. */
export function faceI(s: Sc, ip: number, j0: number, j1: number, z0: number, z1: number, fn: Tex) {
  const n = Math.round((j1 - j0) * 4);
  const X = Math.round(RES * (s.gx + 2 * (ip - j0))) - 1;
  const Y = RES * (s.gy + ip + j0);
  const p = new Patch(X - n, Y - RES * z1 - 1, X, Y - RES * z0 + n / 2 + 1);
  const rows = Math.round((z1 - z0) * RES);
  for (let k = 0; k < n; k++) {
    const yb = Math.round(Y + (k >> 1) - RES * z0) - 1;
    const u = j0 + (k + 0.5) / 4;
    for (let m = 0; m < rows; m++) {
      const c = fn(u, z0 + (m + 0.5) / RES);
      if (c) p.set(X - k, yb - m, u32(c));
    }
  }
  p.put(s.ctx);
}

interface Win {
  /** Half width in steps, sill height(s), opening height, spacing and the first centre. */
  w: number;
  z: number | number[];
  h: number;
  sp: number;
  at?: number;
  /** Only between these positions along the wall. */
  from?: number;
  to?: number;
  /** Round (or pointed) head. */
  arch?: boolean | 'point';
  trim?: string | null;
  glass?: string;
  /** Coloured shutters beside the window. */
  shut?: string;
  /** A little cornice above. */
  hood?: boolean;
  /** Glazing bars. */
  bars?: boolean;
}
/** Windows or arches in even rows. Positions are measured from the start of the wall. */
export const wins = (...list: Win[]): Over => (light) => {
  const ready = list.map((w) => {
    const g = shade(w.glass ?? '#3d4856', 0.55 + light * 0.45);
    return { ...w, at: w.at ?? w.sp / 2, zs: Array.isArray(w.z) ? w.z : [w.z], g, dk: shade(g, 0.62), hi: shade(g, 1.28), tr: w.trim === null ? null : shade(w.trim ?? '#efe8da', light * 1.02), sill: shade(w.trim ?? '#efe8da', light * 1.1), under: shade(w.trim ?? '#d8d0c0', light * 0.62), sh: w.shut ? shade(w.shut, light) : null };
  });
  return (u, z) => {
    for (const w of ready) {
      const cu = w.at + Math.round((u - w.at) / w.sp) * w.sp;
      if ((w.from !== undefined && cu < w.from) || (w.to !== undefined && cu > w.to)) continue;
      const d = Math.abs(u - cu);
      if (d > w.w + 0.9) continue;
      for (const zb of w.zs) {
        const y = z - zb;
        if (y < -1.5 || y > w.h + 3) continue;
        const rise = w.arch ? w.w * (w.arch === 'point' ? 3.4 : 2.2) : 0;
        const head = (half: number, extra: number) => {
          if (d >= half) return -1;
          if (!w.arch) return w.h + extra;
          const t = d / half;
          return w.h - rise + (rise + extra) * (w.arch === 'point' ? 1 - t ** 1.6 : Math.sqrt(1 - t * t));
        };
        const top = head(w.w, 0);
        if (y >= 0 && y < top) {
          if (y > top - 1 || u - cu > w.w - 0.26) return w.dk;
          if (w.bars && (d < 0.13 || Math.abs((y % 4) - 2) < 0.26)) return w.sill;
          return y > w.h * 0.45 && u - cu < 0 && u - cu > -0.3 ? w.hi : w.g;
        }
        if (w.tr) {
          if (y >= -0.01 && y < head(w.w + 0.3, 1)) return w.tr;
          if (y < 0 && y >= -0.5 && d < w.w + 0.5) return w.sill;
          if (y < -0.5 && y >= -1 && d < w.w + 0.5) return w.under;
          if (w.hood && d < w.w + 0.6 && y >= w.h + 1.5 && y < w.h + 2.5) return w.sill;
        }
        if (w.sh && d < w.w + 0.8 && y >= 0 && y < w.h) return w.sh;
      }
    }
    return null;
  };
};
/** Horizontal string courses: [height, thickness, colour]. */
export const bands = (...list: [number, number, string][]): Over => (light) => {
  const c = list.map(([z, h, k]) => [z, h, shade(k, light * 1.03), shade(k, light * 0.66)] as const);
  return (_, z) => {
    for (const [z0, h, k, d] of c) {
      if (z >= z0 && z < z0 + h) return k;
      if (z >= z0 - 0.5 && z < z0) return d;
    }
    return null;
  };
};
/** Flat pilasters every sp steps between z0 and z1. */
export const pilasters = (sp: number, w: number, z0: number, z1: number, c: string, at = 0): Over => (light) => {
  const a = shade(c, light * 1.05);
  const b = shade(c, light * 0.72);
  return (u, z) => {
    if (z < z0 || z > z1) return null;
    const d = u - (at + Math.round((u - at) / sp) * sp);
    if (Math.abs(d) < w) return a;
    return d >= w && d < w + 0.25 ? b : null;
  };
};
/** Combine overlays, first one wins. */
export const over = (...list: Over[]): Over => (light) => {
  const t = list.map((o) => o(light));
  return (u, z) => {
    for (const k of t) {
      const c = k(u, z);
      if (c) return c;
    }
    return null;
  };
};
/** Paint anything directly: fn(u, z, light). */
export const free = (fn: (u: number, z: number, light: number) => string | null): Over => (light) => (u, z) => fn(u, z, light);

export interface Wall {
  c: string;
  tex?: Mat;
  seed?: number;
  /** Overlays for both faces, or one each. */
  o?: Over;
  J?: Over;
  I?: Over;
  /** Roof colour (null = leave open). */
  top?: string | null;
  /** Height of the shadow under the eaves, px. */
  eave?: number;
  /** Stone footing: [height, colour]. */
  foot?: [number, string];
}
const wallTex = (o: Wall, face: 'I' | 'J', h: number): Tex => {
  const light = face === 'J' ? FJ : FI;
  const m = material(o.tex ?? 'plaster', o.c, light, (o.seed ?? 1) + (face === 'J' ? 0 : 50));
  const ov = (o[face] ?? o.o)?.(light);
  const ft = o.foot ? material('ashlar', o.foot[1], light, 5) : null;
  return (u, z) => {
    let c = ov?.(u, z) ?? (ft && z < o.foot![0] ? ft(u, z) : m(u, z));
    if (z < 0.6) c = shade(c, 0.78);
    else if (o.eave && z > h - o.eave) c = shade(c, 0.74);
    return c;
  };
};
/** Textured box: walls with overlays and a plain flat top. */
export function block(s: Sc, i: number, j: number, z: number, a: number, b: number, h: number, o: Wall) {
  if (o.top !== null) deck(s, i, j, z + h, a, b, o.top ?? shade(o.c, 1.06));
  const tj = wallTex(o, 'J', h);
  const ti = wallTex(o, 'I', h);
  faceJ(s, j + b, i, i + a, z, z + h, (u, y) => tj(u - i, y - z));
  faceI(s, i + a, j, j + b, z, z + h, (u, y) => ti(u - j, y - z));
}
/** Flat roof or terrace: faint patches and a lit back rim. */
function deck(s: Sc, i: number, j: number, z: number, a: number, b: number, c: string) {
  const t = tones(c, 0.93, 1, 1, 1.05);
  const rim = shade(c, 1.2);
  floor(s, i, j, a, b, (u, v) => (u - i < 0.35 || v - j < 0.35 ? rim : t[Math.floor(vn(u / 3, v / 3, 6) * 3.99)]), z);
}
const st = (c: string) => ({ top: shade(c, 1.1), left: shade(c, 0.72), right: shade(c, 0.92) });
/** Plain box, for small things. */
export function bx(s: Sc, i: number, j: number, z: number, a: number, b: number, h: number, c: string, top?: string) {
  B(s.ctx, s.gx, s.gy, i, j, z, a, b, h, top ? { top, left: shade(c, 0.72), right: shade(c, 0.92) } : st(c));
}
/** Battlements round a flat top. `part` draws only the far or the near sides. */
export function battlement(s: Sc, i: number, j: number, z: number, a: number, b: number, c: string, o: { h?: number; step?: number; part?: 'back' | 'front'; solid?: number } = {}) {
  const h = o.h ?? 3.5;
  const step = o.step ?? 2.2;
  const solid = o.solid ?? 1;
  const teeth = (light: number, u0: number): Tex => {
    const m = material('ashlar', c, light, 9);
    const lit = shade(c, Math.min(1.25, light * 1.25));
    return (u, y) => {
      if (y - z > solid && ((u - u0) / step) % 1 > 0.58) return null;
      return y > z + h - 0.6 || (y - z < solid && y - z > solid - 0.5 && ((u - u0) / step) % 1 > 0.58) ? lit : m(u, y);
    };
  };
  if (o.part !== 'front') {
    faceI(s, i + 0.6, j, j + b, z, z + h, teeth(0.84, j));
    faceJ(s, j + 0.6, i, i + a, z, z + h, teeth(0.68, i));
  }
  if (o.part !== 'back') {
    faceJ(s, j + b, i, i + a, z, z + h, teeth(FJ, i));
    faceI(s, i + a, j, j + b, z, z + h, teeth(FI, j));
  }
}

// ---------------------------------------------------------------- roofs

type Cover = 'tile' | 'slate' | 'metal' | 'thatch' | 'plain';
interface RoofOpts {
  c: string;
  cover?: Cover;
  /** Direction of the ridge. */
  ridge?: 'i' | 'j';
  /** Slope the end(s) of the ridge too: near end, far end. */
  hip?: [boolean, boolean] | boolean;
  /** Overhang in steps. */
  ov?: number;
  /** Replace the texture: v = distance from the eave, u = along it (steps). */
  tex?: (u: number, v: number) => string | null;
}
function covering(kind: Cover, c: string): (u: number, v: number) => string {
  if (kind === 'plain') return () => c;
  if (kind === 'metal') {
    const t = tones(c, 0.86, 0.95, 1, 1.06, 1.12);
    return (u, v) => {
      const x = u / 1.5;
      const k = x - Math.floor(x);
      if (k < 0.17) return t[0];
      if (k < 0.34) return t[4];
      return t[1 + Math.floor(fbm(u / 6, v / 3, 14, 2) * 2.99)];
    };
  }
  if (kind === 'thatch') {
    const t = tones(c, 0.8, 0.9, 1, 1.08);
    return (u, v) => t[h2(Math.floor(u * 4), Math.floor(v * 1.2), 3) % 4];
  }
  const slate = kind === 'slate';
  const t = slate ? tones(c, 0.88, 0.95, 1, 1, 1.05, 1.12) : tones(c, 0.84, 0.93, 1, 1, 1.06, 1.14);
  const gap = shade(c, slate ? 0.78 : 0.7);
  return (u, v) => {
    const r = Math.floor(v / 0.62);
    if (v / 0.62 - r < 0.3) return gap;
    return t[h2(Math.floor(u / 0.6 + (r & 1) * 0.5), r, 7) % 6];
  };
}
/** Pitched roof over a rectangle, eaves at z: both slopes, tiles or sheets, lit ridge, dark eave. */
export function roof(s: Sc, i: number, j: number, z: number, a: number, b: number, h: number, o: RoofOpts) {
  const ov = o.ov ?? 0.5;
  const I0 = i - ov;
  const I1 = i + a + ov;
  const J0 = j - ov;
  const J1 = j + b + ov;
  const ridge = o.ridge ?? (a >= b ? 'i' : 'j');
  const hip = o.hip === true ? [true, true] : o.hip === false || !o.hip ? [false, false] : o.hip;
  const half = ridge === 'i' ? (J1 - J0) / 2 : (I1 - I0) / 2;
  const k = h / half;
  const len = ridge === 'i' ? I1 - I0 : J1 - J0;
  const ke = h / Math.min(half, len / 2);
  const tex = o.tex ?? covering(o.cover ?? 'tile', o.c);
  const f = [
    { on: ridge === 'j' || hip[1], d: (u: number, _v: number) => u - I0, k: ridge === 'j' ? k : ke, ni: -1, nj: 0 },
    { on: ridge === 'i' || hip[1], d: (_u: number, v: number) => v - J0, k: ridge === 'i' ? k : ke, ni: 0, nj: -1 },
    { on: ridge === 'i' || hip[0], d: (_u: number, v: number) => J1 - v, k: ridge === 'i' ? k : ke, ni: 0, nj: 1 },
    { on: ridge === 'j' || hip[0], d: (u: number, _v: number) => I1 - u, k: ridge === 'j' ? k : ke, ni: 1, nj: 0 },
  ].filter((p) => p.on);
  for (const p of f) {
    const rest = f.filter((q) => q !== p);
    const A = z + (p.ni < 0 ? -I0 : p.nj < 0 ? -J0 : p.nj > 0 ? J1 : I1) * p.k;
    const gain = lum(p.ni * p.k, p.nj * p.k, ZS) + (p.ni > 0 ? 0.05 : p.nj > 0 ? -0.06 : -0.03);
    const far = p.ni < 0 || p.nj < 0;
    const edge = shade(o.c, 0.62);
    const crest = shade(o.c, 1.22);
    plane(s, A, -p.ni * p.k, -p.nj * p.k, I0, I1, J0, J1, (u, v) => {
      const d = p.d(u, v);
      const y = d * p.k;
      let next = 1e9;
      for (const q of rest) next = Math.min(next, q.d(u, v) * q.k);
      if (y > next + 1e-6) return null;
      if (next - y < 0.5) return crest;
      if (!far && d < 0.22) return edge;
      return tex(p.ni ? v : u, d);
    }, gain);
  }
}
/** Gable end under a pitched roof, on the +j or +i face. `edge` shapes it (0..1 across -> 0..1 up). */
export function gable(s: Sc, face: 'I' | 'J', at: number, u0: number, len: number, z: number, h: number, o: Wall, edge: (t: number) => number = (t) => 1 - Math.abs(2 * t - 1)) {
  const t = wallTex({ ...o, foot: undefined }, face, 1e6);
  const fn: Tex = (u, y) => {
    const e = edge((u - u0) / len) * h;
    if (y - z >= e) return null;
    const c = t(u - u0, y - z + 0.7);
    return c && y - z > e - 1 ? shade(c, 1.12) : c;
  };
  if (face === 'J') faceJ(s, at, u0, u0 + len, z, z + h, fn);
  else faceI(s, at, u0, u0 + len, z, z + h, fn);
}
/** House: walls, gables where the roof is not hipped, and the roof. */
export function house(s: Sc, i: number, j: number, z: number, a: number, b: number, h: number, rh: number, w: Wall, r: RoofOpts) {
  const ridge = r.ridge ?? (a >= b ? 'i' : 'j');
  const hip = r.hip === true ? true : Array.isArray(r.hip) ? r.hip[0] : false;
  block(s, i, j, z, a, b, h, { eave: 1.5, ...w, top: w.top ?? null });
  if (!hip) {
    if (ridge === 'i') gable(s, 'I', i + a, j, b, z + h, rh * 0.98, { ...w, o: undefined, J: undefined, I: undefined });
    else gable(s, 'J', j + b, i, a, z + h, rh * 0.98, { ...w, o: undefined, J: undefined, I: undefined });
  }
  roof(s, i, j, z + h, a, b, rh, { ...r, ridge });
}

// ---------------------------------------------------------------- turned shapes

interface TurnOpts {
  /** Flat sides instead of a smooth curve. */
  sides?: number;
  /** Colour by azimuth (0..1; 0 = +i, 0.25 = +j) and height. */
  tex?: (az: number, z: number) => string | null;
  top?: string | null;
}
/** Anything turned on a lathe: profile = [height, radius in steps] from the bottom up. */
export function turn(s: Sc, ci: number, cj: number, z0: number, prof: [number, number][], c: string, o: TurnOpts = {}) {
  const H = prof[prof.length - 1][0];
  const rmax = Math.max(...prof.map((p) => p[1]));
  const cx = RES * (s.gx + 2 * (ci - cj));
  const cy = RES * (s.gy + ci + cj - z0);
  const p = new Patch(cx - RES * 2.83 * rmax - 1, cy - RES * (H + 1.5 * rmax) - 2, cx + RES * 2.83 * rmax + 1, cy + RES * 1.5 * rmax + 2);
  let seg = 0;
  let lastR = -1;
  let lastS = 0;
  let row: { x: number; sum: number; az: number; lv: number }[] = [];
  const base = u32(c);
  // first the far side (it shows over the top where the surface is flatter than the view), then the near
  for (const near of [false, true]) {
  seg = 0;
  lastR = -1;
  for (let m = 0; m < H * RES; m++) {
    const z = m / RES;
    while (seg < prof.length - 2 && z >= prof[seg + 1][0]) seg++;
    const [za, ra] = prof[seg];
    const [zb, rb] = prof[seg + 1];
    const dr = (rb - ra) / Math.max(0.01, zb - za);
    const r = ra + dr * (z - za);
    if (r <= 0.02) continue;
    if (Math.abs(r - lastR) > 0.01 || dr !== lastS) {
      lastR = r;
      lastS = dr;
      row = [];
      const rx = RES * 2 * Math.SQRT2 * r;
      for (let x = Math.ceil(-rx); x < Math.max(rx, 1); x++) {
        const t = clamp((x + 0.5) / rx, -1, 1);
        const diff = Math.SQRT2 * r * t;
        const sum = Math.SQRT2 * r * Math.sqrt(1 - t * t);
        let az = Math.atan2(sum - diff, sum + diff) / (2 * Math.PI);
        if (az < 0) az += 1;
        const a = o.sides ? ((Math.floor(az * o.sides) + 0.5) / o.sides) * 2 * Math.PI : az * 2 * Math.PI;
        // walls that lean outward (corbels) face the ground, inward (roofs) the sky
        const lv = lum(Math.cos(a), Math.sin(a), 0.42 - dr * ZS);
        row.push({ x: Math.round(cx) + x, sum: RES * sum, az, lv: Math.round(lv / TSTEP) });
      }
    }
    // each pixel reaches up to where the next, narrower row starts
    const rn = Math.max(0, r + dr / RES);
    const run = (k: { x: number; sum: number }) => {
      if (dr >= 0) return 1;
      const d = Math.abs(k.x + 0.5 - Math.round(cx)) / (2 * RES);
      return 1 + Math.ceil(k.sum - RES * Math.sqrt(Math.max(0, 2 * rn * rn - d * d)));
    };
    if (!near) {
      if (-dr * Math.SQRT2 > 0.8)
        for (const k of row) {
          const y = Math.round(cy - k.sum) - m - 1;
          const col = o.tex?.(1 - k.az, z);
          const v = tint(col ? u32(col) : base, Math.max(1, k.lv - 1));
          for (let e = run(k) - 1; e >= 0; e--) p.set(k.x, y + e, v);
        }
      continue;
    }
    for (const k of row) {
      const y = Math.round(cy + k.sum) - m - 1;
      const col = o.tex?.(k.az, z);
      const v = tint(col ? u32(col) : base, k.lv);
      for (let e = run(k) - 1; e >= 0; e--) p.set(k.x, y - e, v);
    }
  }
  }
  p.put(s.ctx);
  const rt = prof[prof.length - 1][1];
  if (o.top && rt > 0.2) {
    const q = s.q(ci, cj, z0 + H);
    ell(s.ctx, q.x, q.y, 2.83 * rt - 0.5, 1.414 * rt - 0.25, o.top);
  }
}
/** Bricks or stone courses for a round wall of radius r. */
export function course(c: string, r: number, seed = 1, ch = 3, bl = 2): (az: number, z: number) => string {
  const n = Math.max(6, Math.round((2 * Math.PI * r) / bl));
  const t = tones(c, 0.9, 0.95, 1, 1, 1.04, 1.09);
  const joint = shade(c, 0.83);
  return (az, z) => {
    const k = Math.floor(z / ch);
    if (z - k * ch < 0.5) return joint;
    return t[h2(Math.floor(az * n + (k & 1) * 0.5), k, seed) % 6];
  };
}
interface TowerOpts {
  tex?: Mat;
  /** Cone roof: colour and height. */
  roof?: [string, number];
  merlon?: boolean;
  /** Heights of small dark windows or slits. */
  slits?: number[];
  /** Thicker foot. */
  batter?: number;
}
/** Round tower with stone courses, slits and a cone or battlements. */
export function tower(s: Sc, i: number, j: number, z: number, r: number, h: number, c: string, o: TowerOpts = {}) {
  const st1 = o.tex === 'brick' ? course(c, r, 3, 1.5, 0.9) : course(c, r, 3);
  const n = Math.max(5, Math.round(r * 2.6));
  turn(s, i, j, z, [[0, r + (o.batter ?? 0)], [o.batter ? h * 0.35 : 1, r], [h, r]], c, {
    top: shade(c, 0.9),
    tex: (az, y) => {
      for (const k of o.slits ?? []) if (y > k && y < k + 4 && (az * n) % 1 > 0.42 && (az * n) % 1 < 0.42 + 0.7 / r) return '#2b2724';
      return st1(az, y);
    },
  });
  if (o.roof) {
    turn(s, i, j, z + h - 1, [[0, r + 0.15], [1.5, r + 0.55]], shade(c, 0.9));
    turn(s, i, j, z + h + 0.5, [[0, r + 0.7], [o.roof[1], 0]], o.roof[0], { tex: slates(o.roof[0], r + 0.7) });
  } else if (o.merlon !== false) crownTeeth(s, i, j, z + h, r, c);
}
/** Slates on a cone or spire. */
export const slates = (c: string, r: number) => {
  const t = tones(c, 0.9, 1, 1, 1.08);
  const gap = shade(c, 0.76);
  const n = Math.max(8, Math.round(r * 9));
  return (az: number, z: number) => (z % 2 < 0.5 ? gap : t[h2(Math.floor(az * n + (Math.floor(z / 2) & 1) * 0.5), Math.floor(z / 2), 5) % 4]);
};
/** Battlements round a circular top. */
function crownTeeth(s: Sc, i: number, j: number, z: number, r: number, c: string, h = 3.5) {
  const n = Math.max(7, Math.round((2 * Math.PI * r) / 2));
  const ring = (front: boolean) => {
    for (let k = 0; k < n; k++) {
      const a = ((k + 0.5) / n) * 2 * Math.PI;
      const di = Math.cos(a);
      const dj = Math.sin(a);
      if (di + dj > 0 !== front) continue;
      const q = s.q(i + di * r, j + dj * r, z);
      const f = lum(di, dj, 0.4);
      px(s.ctx, q.x - 1, q.y - h, 2, h + (front ? 0.5 : 0), shade(c, front ? f : 0.74));
      px(s.ctx, q.x - 1, q.y - h, 2, 0.5, shade(c, 1.15));
    }
  };
  ring(false);
  ring(true);
}
/** Dome: r steps wide, h px high, with optional ribs; `bulb` swells it like an onion. */
export function dome(s: Sc, i: number, j: number, z: number, r: number, h: number, c: string, o: { ribs?: number; bulb?: number; point?: number; tex?: TurnOpts['tex'] } = {}) {
  const prof: [number, number][] = [];
  const N = 26;
  for (let k = 0; k <= N; k++) {
    const t = (k / N) ** 0.8;
    const y = Math.sin((t * Math.PI) / 2);
    let w = Math.cos((t * Math.PI) / 2);
    if (o.bulb) w = w + o.bulb * Math.sin(Math.min(1, y * 1.9) * Math.PI) * (1 - y);
    if (o.point) w *= 1 - o.point * y * y * 0.5;
    prof.push([y * h * (1 + (o.point ?? 0) * 0.25 * y * y), Math.max(0, r * w)]);
  }
  prof[N][1] = 0;
  const lo = shade(c, 0.85);
  const hi = shade(c, 1.1);
  const n = o.ribs ?? 0;
  turn(s, i, j, z, prof, c, {
    tex: o.tex ?? (n ? (az, y) => {
      const k = (az * n) % 1;
      return y > h * 0.94 ? null : k < 0.16 ? lo : k > 0.84 ? hi : null;
    } : undefined),
  });
}
/** Windowed drum below a dome. */
export function drum(s: Sc, i: number, j: number, z: number, r: number, h: number, c: string, n: number, glass = '#3c4654') {
  const rim = shade(c, 1.08);
  const lo = shade(c, 0.84);
  turn(s, i, j, z, [[0, r], [h, r]], c, {
    top: shade(c, 0.92),
    tex: (az, y) => {
      const k = (az * n) % 1;
      if (y > h - 1.2) return rim;
      if (y > h - 1.7 || y < 0.6) return lo;
      const d = Math.abs(k - 0.5) * 2;
      const t = h * 0.74 - d * d * 2.4;
      if (d < 0.42 && y > h * 0.2 && y < t) return glass;
      return d < 0.58 && y > h * 0.14 && y < t + 1 ? rim : null;
    },
  });
}
export function cross(ctx: C2, x: number, y: number, h = 6, c = '#e9bf3a') {
  px(ctx, x - 0.5, y - h, 1, h, c);
  px(ctx, x - 2, y - h * 0.72, 4, 1, c);
  px(ctx, x, y - h, 0.5, h, shade(c, 1.3));
}
/** Gilded ball and spike on top of something. */
export function finial(s: Sc, i: number, j: number, z: number, h = 6, c = '#e9bf3a') {
  const q = s.q(i, j, z);
  px(s.ctx, q.x - 0.5, q.y - h, 1, h, c);
  px(s.ctx, q.x - 1, q.y - h * 0.5, 2, 1.5, shade(c, 1.2));
}
type Order = 'doric' | 'ionic' | 'corinthian';
/** Stone column: base, fluted and slightly tapered shaft, capital. */
export function column(s: Sc, i: number, j: number, z: number, h: number, c: string, r = 0.75, order: Order = 'ionic') {
  const cap = order === 'corinthian' ? 3.5 : 2;
  const foot = order === 'doric' ? 0 : 1.5;
  const lo = shade(c, 0.84);
  if (foot) bx(s, i - r * 1.25, j - r * 1.25, z, r * 2.5, r * 2.5, foot, c);
  turn(s, i, j, z + foot, [[0, r], [h - cap - foot, r * 0.86]], c, { tex: (az, y) => (Math.floor(az * 18) % 2 ? lo : y % 9 < 0.5 ? shade(c, 0.9) : null) });
  if (order === 'corinthian') turn(s, i, j, z + h - cap, [[0, r * 0.9], [2.5, r * 1.35]], c, { tex: (az, y) => ((Math.floor(az * 14) + Math.floor(y)) % 2 ? shade(c, 0.78) : null) });
  else turn(s, i, j, z + h - cap, [[0, r * 0.9], [1, r * 1.3]], shade(c, 0.94));
  bx(s, i - r * 1.4, j - r * 1.4, z + h - 1, r * 2.8, r * 2.8, 1, shade(c, 1.04));
}
/** Columns drawn back to front; each entry is [i, j] or [i, j, height]. */
export function columns(s: Sc, pts: [number, number, number?][], z: number, h: number, c: string, r = 0.75, order: Order = 'ionic') {
  [...pts].sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach(([i, j, hh]) => column(s, i, j, z, hh ?? h, c, r, order));
}
/** Slender minaret: square foot, faceted shaft, balconies, lead cone. */
export function minaret(s: Sc, i: number, j: number, z: number, h: number, c: string, o: { r?: number; cap?: string; gal?: number[]; foot?: number; capH?: number } = {}) {
  const r = o.r ?? 1.3;
  const foot = o.foot ?? h * 0.18;
  if (foot) block(s, i - r - 0.6, j - r - 0.6, z, 2 * r + 1.2, 2 * r + 1.2, foot, { c, tex: 'ashlar' });
  const flute = shade(c, 0.92);
  const g = (o.gal ?? [0.74]).map((k) => h * k);
  const prof: [number, number][] = [[0, r]];
  for (const k of g) prof.push([k - foot - 3, r], [k - foot, r + 0.8], [k - foot + 3, r + 0.85], [k - foot + 3.01, r * 0.82]);
  prof.push([h - foot, r * 0.8]);
  turn(s, i, j, z + foot, prof, c, { tex: (az, y) => {
    for (const k of g) if (y > k - foot + 0.5 && y < k - foot + 2.3) return Math.floor(az * 30) % 2 ? shade(c, 0.76) : shade(c, 1.05);
    return Math.floor(az * 14) % 2 ? flute : null;
  } });
  const ch = o.capH ?? 14;
  turn(s, i, j, z + h, [[0, r * 0.95], [ch, 0]], o.cap ?? '#6f7f90', { tex: slates(o.cap ?? '#6f7f90', r) });
  finial(s, i, j, z + h + ch - 1, 5);
}

// ---------------------------------------------------------------- plants (painted once, then reused)

interface Spr { c: HTMLCanvasElement; ax: number; ay: number }
const plants = new Map<string, Spr>();
function plant(key: string, w: number, h: number, fn: (set: (x: number, y: number, c: string) => void) => void): Spr {
  let p = plants.get(key);
  if (!p) {
    const W = Math.ceil(w * RES);
    const H = Math.ceil(h * RES);
    const c = document.createElement('canvas');
    c.width = W * 2;
    c.height = H;
    const d = new Uint32Array(W * 2 * H);
    // (0, 0) is the foot of the plant, y up, in fine pixels
    fn((x, y, col) => {
      const X = Math.round(x) + W;
      const Y = H - 1 - Math.round(y);
      if (X >= 0 && Y >= 0 && X < W * 2 && Y < H) d[Y * W * 2 + X] = u32(col);
    });
    c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(d.buffer as ArrayBuffer), W * 2, H), 0, 0);
    p = { c, ax: w, ay: h };
    plants.set(key, p);
  }
  return p;
}
function stamp(s: Sc, p: Spr, i: number, j: number, z: number, shadow: number) {
  const q = s.q(i, j, z);
  if (shadow > 0) ell(s.ctx, q.x - shadow * 0.5, q.y, shadow, shadow * 0.42, 'rgba(24,30,36,0.24)');
  s.ctx.drawImage(p.c, Math.round(q.x * RES) / RES - p.ax, Math.round(q.y * RES) / RES - p.ay, p.c.width / RES, p.c.height / RES);
}
/** Round leafy tree, r = crown radius in px. */
export function tree(s: Sc, i: number, j: number, z = 0, r = 6, c = '#4f8a3a', seed = 0) {
  const v = (h2(Math.round(i * 3), Math.round(j * 3), 5) + seed) % 5;
  const p = plant(`t${r}${c}${v}`, r * 1.5, r * 3.1, (set) => {
    const R1 = r * RES;
    const t = tones(c, 0.5, 0.64, 0.8, 0.95, 1.1, 1.24);
    const bark = tones('#6b4a34', 0.7, 1);
    for (let y = 0; y < R1 * 1.1; y++) for (let x = -Math.ceil(R1 * 0.09); x <= Math.ceil(R1 * 0.09); x++) set(x, y, bark[x < 0 ? 0 : 1]);
    const lobes: [number, number, number, number][] = [];
    for (let k = 0; k < 11; k++) {
      const h = h2(k, v, 41);
      const a = (k / 11) * 6.28 + (h % 10) / 12;
      const d = k < 3 ? 0.18 : 0.52 + ((h >>> 5) % 20) / 100;
      lobes.push([Math.cos(a) * d * R1, R1 * 1.95 + Math.sin(a) * d * R1 * 0.85, ((h >>> 9) % 10) / 10 * R1 * 0.3, R1 * (0.4 + ((h >>> 12) % 14) / 100)]);
    }
    for (let y = Math.floor(R1 * 0.7); y < R1 * 3.1; y++)
      for (let x = Math.floor(-R1 * 1.2); x <= R1 * 1.2; x++) {
        let best = -1e9;
        let l = 0;
        for (const [lx, ly, lz, lr] of lobes) {
          const dx = x - lx;
          const dy = y - ly;
          const q = lr * lr - dx * dx - dy * dy;
          if (q <= 0) continue;
          const zz = Math.sqrt(q);
          if (zz + lz > best) {
            best = zz + lz;
            l = (0.5 * dx + 0.72 * dy + 0.4 * zz) / lr;
          }
        }
        if (best < -1e8) continue;
        const h = h2(x >> 1, y >> 1, v + 9);
        const deep = (y - R1 * 1.95) / (R1 * 2.4) + (x / R1) * 0.12;
        set(x, y, t[clamp(Math.floor(2.3 + l * 2.1 + deep * 2 + ((h % 7) - 3) * 0.28), 0, 5)]);
      }
  });
  stamp(s, p, i, j, z, r * 0.95);
}
export function pine(s: Sc, i: number, j: number, z = 0, h = 18, c = '#2c5a38', snow = false) {
  const v = h2(Math.round(i * 3), Math.round(j * 3), 5) % 4;
  const p = plant(`p${h}${c}${v}${snow}`, h * 0.36, h + 2, (set) => {
    const H = h * RES;
    const t = tones(c, 0.52, 0.7, 0.88, 1.04, 1.2);
    for (let y = 0; y < H * 0.14; y++) for (let x = -1; x <= 0; x++) set(x, y, x < 0 ? '#3f2e22' : '#5d4632');
    const tiers = Math.max(4, Math.round(h / 3.4));
    for (let y = Math.floor(H * 0.1); y < H; y++) {
      const a = 1 - (y - H * 0.1) / (H * 0.9);
      const saw = (a * tiers) % 1;
      const w = H * 0.27 * a * (0.55 + 0.45 * saw) + 0.6;
      for (let x = Math.floor(-w); x <= w; x++) {
        const n = h2(x, y, v + 3) % 6;
        if (Math.abs(x) > w * 0.78 && n < 2) continue;
        const u = x / w;
        const k = clamp(Math.floor(2.1 + u * 1.5 - saw * 1.3 + (n - 2.5) * 0.3), 0, 4);
        set(x, y, snow && saw < 0.45 && n > 1 ? (u < -0.2 ? '#c9d8e6' : '#f4f8fb') : t[k]);
      }
    }
  });
  stamp(s, p, i, j, z, h * 0.2);
}
export function cypress(s: Sc, i: number, j: number, z = 0, h = 18, c = '#2f5a35') {
  const v = h2(Math.round(i * 3), Math.round(j * 3), 5) % 3;
  const p = plant(`c${h}${c}${v}`, h * 0.25, h + 1, (set) => {
    const H = h * RES;
    const t = tones(c, 0.55, 0.75, 0.95, 1.12, 1.25);
    for (let y = 0; y < H; y++) {
      const a = y / H;
      const w = H * 0.13 * Math.sin(Math.PI * Math.min(1, a * 0.93 + 0.07) ** 0.6) + 0.4;
      for (let x = Math.floor(-w); x <= w; x++) set(x, y, y < H * 0.06 ? '#5a4030' : t[clamp(Math.floor(2 + (x / w) * 1.6 + ((h2(x, y >> 1, v) % 5) - 2) * 0.35), 0, 4)]);
    }
  });
  stamp(s, p, i, j, z, h * 0.13);
}
export function palm(s: Sc, i: number, j: number, z = 0, h = 24, c = '#4c8a3a') {
  const v = h2(Math.round(i * 3), Math.round(j * 3), 5) % 4;
  const p = plant(`m${h}${c}${v}`, 17, h + 10, (set) => {
    const H = h * RES;
    const lean = (v - 1.5) * 3;
    const bark = tones('#94744f', 0.66, 0.85, 1.05);
    for (let y = 0; y < H; y++) {
      const x0 = lean * (y / H) ** 2;
      for (let k = -1; k <= 1; k++) set(x0 + k, y, y % 5 === 0 ? bark[0] : bark[k + 1]);
    }
    const t = tones(c, 0.55, 0.78, 1, 1.2);
    for (let f = 0; f < 13; f++) {
      const a = (f / 13) * 6.283 + v;
      const L = 23 + (h2(f, v) % 7);
      const cx = Math.cos(a);
      const cy = Math.sin(a) * 0.5;
      for (let k = 0; k <= L; k++) {
        const u = k / L;
        const x = lean + cx * k;
        const y = H + cy * k + Math.sin(u * 2.2) * 9 - u * u * 16;
        const lf = Math.round(5 * Math.sin(Math.PI * Math.min(1, u + 0.12)));
        set(x, y, t[3]);
        for (let e = 1; e <= lf; e++) if ((k + e) % 3) set(x + (cx > 0 ? -e : e) * 0.35, y - e, t[cy > 0 ? 0 : e < 3 ? 2 : 1]);
      }
    }
    for (const [x, y] of [[-2, -2], [1, -3], [3, -1], [-1, -4]]) for (let e = 0; e < 2; e++) set(lean + x + e, H + y, '#a5602c');
  });
  stamp(s, p, i, j, z, 5);
}
export function bush(s: Sc, i: number, j: number, z = 0, r = 3, c = '#5a8a3f') {
  const v = h2(Math.round(i * 3), Math.round(j * 3), 5) % 4;
  const p = plant(`b${r}${c}${v}`, r * 1.3, r * 1.7, (set) => {
    const R1 = r * RES;
    const t = tones(c, 0.55, 0.75, 0.95, 1.12, 1.26);
    for (let y = 0; y < R1 * 1.5; y++)
      for (let x = -R1; x <= R1; x++) {
        const d = len(x / R1, (y - R1 * 0.55) / (R1 * 0.8)) + (h2(x >> 1, y >> 1, v) % 5) * 0.05;
        if (d < 1) set(x, y, t[clamp(Math.floor(1.6 + (y / R1) * 1.7 + (x / R1) * 0.8 + ((h2(x, y, v) % 5) - 2) * 0.3), 0, 4)]);
      }
  });
  stamp(s, p, i, j, z, r * 0.8);
}

// ---------------------------------------------------------------- people, animals, vehicles, boats

const SKIN = ['#f0c8a0', '#d9a679', '#b07a52', '#8a5a3a'];
const CLOTH = ['#b8433a', '#3a6ea8', '#3f8a5a', '#d99a3a', '#7a5a9a', '#e6e6e0', '#4a5568', '#d07a3a', '#2f8a86', '#a85a3a'];
/** A small standing person, feet on (x, y). */
export function person(ctx: C2, x: number, y: number, seed: number, cloth?: string, robe = false) {
  const c = cloth ?? CLOTH[seed % CLOTH.length];
  const lo = shade(c, 0.74);
  px(ctx, x - 3, y - 0.5, 4.5, 1, 'rgba(20,20,34,0.25)');
  if (robe) {
    px(ctx, x - 1, y - 5.5, 2.5, 5.5, c);
    px(ctx, x - 1, y - 5.5, 1, 5.5, lo);
    px(ctx, x + 1.5, y - 5, 0.5, 2.5, shade(c, 0.88));
  } else {
    const leg = ['#2f3640', '#3d4a63', '#5a4a3c', '#26282e'][(seed >>> 4) % 4];
    px(ctx, x - 1, y - 2.5, 1, 2.5, shade(leg, 0.8));
    px(ctx, x + 0.5, y - 2.5, 0.5, 2.5, leg);
    px(ctx, x - 1, y - 5.5, 2, 3, c);
    px(ctx, x - 1, y - 5.5, 0.5, 3, lo);
    px(ctx, x - 1.5, y - 5, 0.5, 2.5, lo);
    px(ctx, x + 1, y - 5, 0.5, 2.5, shade(c, 1.1));
  }
  const skin = SKIN[(seed >>> 3) % 4];
  px(ctx, x - 0.5, y - 7.5, 1.5, 2, skin);
  px(ctx, x - 0.5, y - 7.5, 0.5, 2, shade(skin, 0.8));
  px(ctx, x - 0.5, y - 8, 1.5, 1, robe ? c : ['#3b2a1e', '#22201f', '#8a6a3c', '#5a3a28'][(seed >>> 5) % 4]);
}
type Ground = number | ((i: number, j: number) => number);
/** People scattered over a floor rectangle, back to front. */
export function crowd(s: Sc, i0: number, j0: number, a: number, b: number, n: number, seed: number, z: Ground = 0, cloth?: string[], robe = false) {
  const pts: [number, number, number][] = [];
  for (let k = 0; k < n; k++) {
    const hv = h2(k, seed, 31);
    pts.push([i0 + ((hv % 1000) / 1000) * a, j0 + (((hv >>> 10) % 1000) / 1000) * b, hv]);
  }
  pts.sort((p, q) => p[0] + p[1] - q[0] - q[1]);
  for (const [i, j, hv] of pts) {
    const p = s.q(i, j, typeof z === 'number' ? z : z(i, j));
    person(s.ctx, p.x, p.y, hv >>> 3, cloth ? cloth[hv % cloth.length] : undefined, robe);
  }
}
export function camel(s: Sc, i: number, j: number, z = 0, c = '#bf9560') {
  const { x, y } = s.q(i, j, z);
  const { ctx } = s;
  ell(ctx, x - 1, y, 7, 2, 'rgba(24,24,40,0.24)');
  for (const [dx, k] of [[-4, 0.62], [3, 0.62], [-3, 0.84], [4, 0.84]] as const) {
    px(ctx, x + dx, y - 7, 1, 7, shade(c, k));
    px(ctx, x + dx - 0.5, y - 4, 2, 1, shade(c, k));
  }
  ell(ctx, x, y - 9, 6, 2.8, shade(c, 0.82));
  ell(ctx, x + 0.5, y - 9.7, 5.4, 2.1, c);
  ell(ctx, x - 0.5, y - 12, 3, 2.2, shade(c, 0.9));
  ell(ctx, x, y - 12.8, 2, 1.4, shade(c, 1.12));
  px(ctx, x - 2.5, y - 11.5, 5, 2.5, '#a8403a');
  px(ctx, x - 2.5, y - 10.5, 5, 0.5, '#e8c25a');
  line(ctx, x + 5, y - 9, x + 7.5, y - 12, shade(c, 0.9), 1.5);
  line(ctx, x + 7.5, y - 12, x + 7.5, y - 15.5, c, 1.5);
  px(ctx, x + 7, y - 17, 4, 2, c);
  px(ctx, x + 10, y - 16, 1.5, 1, shade(c, 0.75));
  px(ctx, x + 8.5, y - 16.5, 0.5, 0.5, '#2a1e14');
  px(ctx, x - 6.5, y - 9, 0.5, 4, shade(c, 0.7));
}
/** Car seen on the road, heading along i or j. */
export function car(s: Sc, i: number, j: number, z: number, c: string, dir: 'i' | 'j' = 'i', van = false) {
  const { ctx } = s;
  const [a, b] = dir === 'i' ? [5, 2.4] : [2.4, 5];
  const sh = s.q(i + a / 2, j + b / 2, z);
  ell(ctx, sh.x - 1, sh.y + 0.5, 7, 2.6, 'rgba(18,18,30,0.3)');
  for (const k of [0.9, 3.9]) {
    const w = dir === 'i' ? s.q(i + k, j + b, z) : s.q(i + a, j + k, z);
    ell(ctx, w.x, w.y - 0.7, 1.1, 1.2, '#1c1d20');
  }
  bx(s, i, j, z + 0.8, a, b, 1.9, c);
  const [ca, cb, ci, cj] = dir === 'i' ? [van ? 4.4 : 2.7, 2, i + (van ? 0.1 : 1), j + 0.2] : [2, van ? 4.4 : 2.7, i + 0.2, j + (van ? 0.1 : 1)];
  bx(s, ci, cj, z + 2.7, ca, cb, van ? 2.4 : 1.7, '#38434f', shade(c, 1.12));
}
interface BoatOpts {
  /** Half length and half beam in steps, freeboard px. */
  L?: number;
  W?: number;
  H?: number;
  dir?: 'i' | 'j';
  stripe?: string;
  deck?: string;
  /** Raised curved ends, like a dhow or a rowing boat. */
  sheer?: number;
  open?: boolean;
}
/** Hull with a pointed bow (toward +i or +j), returns the deck height. */
function hull(s: Sc, i: number, j: number, c: string, o: BoatOpts = {}): number {
  const L = o.L ?? 5;
  const W = o.W ?? 1.4;
  const H = o.H ?? 3;
  const alongI = o.dir !== 'j';
  const a = alongI ? L : W;
  const b = alongI ? W : L;
  const uv = (u: number, v: number) => (alongI ? [(u - i) / L, (v - j) / W] : [(v - j) / L, (u - i) / W]);
  const beam = (t: number) => (t > 0 ? 1 - t ** 2.2 : 1 - 0.35 * t ** 4);
  const deckC = o.deck ?? '#d9c8a4';
  const w0 = s.q(i, j);
  ell(s.ctx, w0.x, w0.y + 1, (a + b) * 2.1, (a + b) * 0.9, 'rgba(12,26,44,0.22)');
  relief(s, {
    i0: i - a - 0.5, j0: j - b - 0.5, a: 2 * a + 1, b: 2 * b + 1, sun: 9,
    hz: (u, v) => {
      const [t, w] = uv(u, v);
      if (Math.abs(t) > 1 || Math.abs(w) > beam(t)) return -1;
      const rim = H + (o.sheer ?? 1) * t * t;
      return o.open && Math.abs(w) < beam(t) - 0.42 && Math.abs(t) < 0.88 ? rim - 1.6 : rim;
    },
    col: (u, v, z, g) => {
      if (z > g.top - 0.6 || (o.open && g.top < H - 0.5)) return o.open && g.top < H - 0.5 ? shade(deckC, 0.75) : deckC;
      return z > g.top - 1.4 && o.stripe ? o.stripe : z < 0.8 ? shade(c, 0.6) : c;
    },
  });
  return H;
}
type Craft = 'row' | 'sail' | 'felucca' | 'motor' | 'cruise' | 'yacht' | 'dhow' | 'fishing' | 'ferry';
export function boat(s: Sc, i: number, j: number, kind: Craft, c: string, dir: 'i' | 'j' = 'i') {
  const { ctx } = s;
  const cab = (d0: number, len: number, wide: number, z: number, h: number, col: string, glass = '#3f566c') => {
    const [a, b] = dir === 'i' ? [len, wide] : [wide, len];
    const u = dir === 'i' ? i + d0 : i - wide / 2;
    const v = dir === 'i' ? j - wide / 2 : j + d0;
    block(s, u, v, z, a, b, h, { c: col, tex: 'plain', o: free((x, y, l) => (y > h * 0.35 && y < h * 0.8 && x > 0.3 && x % 1.2 > 0.25 ? shade(glass, l) : null)), top: shade(col, 1.05) });
  };
  const sail = (h: number, w: number, col: string, lateen = false) => {
    const m = s.q(i, j, 3);
    px(ctx, m.x - 0.5, m.y - h, 1, h, '#6d5138');
    const pts: [number, number][] = lateen ? [[m.x - w * 0.75, m.y - 1], [m.x + w * 0.45, m.y - h * 1.28], [m.x + w * 0.62, m.y - 2.5]] : [[m.x + 1, m.y - h], [m.x + w, m.y - 2], [m.x + 1, m.y - 2]];
    poly(ctx, pts, col);
    const mid: [number, number] = [(pts[0][0] + pts[2][0]) / 2, (pts[0][1] + pts[2][1]) / 2];
    poly(ctx, [pts[0], pts[1], mid], shade(col, 0.86));
    if (!lateen) poly(ctx, [[m.x - 1, m.y - h * 0.86], [m.x - 1, m.y - 1], [m.x - w * 0.62, m.y - 1]], shade(col, 0.93));
  };
  if (kind === 'row') hull(s, i, j, c, { L: 3, W: 1.1, H: 2.2, open: true, dir });
  else if (kind === 'sail') {
    hull(s, i, j, c, { L: 4.4, W: 1.3, H: 2.6, dir, deck: '#e6dcc4' });
    cab(-1.8, 2.2, 1.4, 2.6, 1.4, '#f2efe6');
    sail(19, 9, '#f6f4ec');
  } else if (kind === 'felucca') {
    hull(s, i, j, c, { L: 5, W: 1.5, H: 2.4, dir, open: true, sheer: 1.6 });
    sail(20, 13, '#f7f3e6', true);
  } else if (kind === 'motor') {
    hull(s, i, j, c, { L: 4, W: 1.4, H: 2.4, dir, deck: '#efe9dc', stripe: '#3a5a7a' });
    cab(-1.6, 2.6, 1.7, 2.4, 2.4, '#f4f4f0');
  } else if (kind === 'fishing') {
    hull(s, i, j, c, { L: 3.8, W: 1.3, H: 2.4, dir, open: true, stripe: '#f2ede0', sheer: 1.4 });
    cab(-2.6, 1.3, 1.2, 1.8, 3.2, '#f2ede0');
  } else if (kind === 'dhow') {
    hull(s, i, j, c, { L: 8, W: 2.3, H: 4, dir, deck: '#b08a5a', sheer: 3 });
    cab(-6.4, 3.2, 3, 4.6, 3.4, '#9a6a3e', '#3a2a1e');
    sail(25, 16, '#f0e4c8', true);
  } else if (kind === 'cruise') {
    hull(s, i, j, c, { L: 10, W: 2.3, H: 2.6, dir, deck: '#d8d8d2', stripe: '#3a6a9a' });
    cab(-7.5, 13.5, 3.4, 2.6, 3.4, '#f4f5f2', '#34506a');
    cab(-6, 4, 2.6, 6, 2.6, '#eceeea');
  } else if (kind === 'ferry') {
    hull(s, i, j, c, { L: 13, W: 3.4, H: 5, dir, deck: '#d8d8d2', stripe: '#2f4f74' });
    cab(-10, 17, 5.2, 5, 4, '#f4f5f2', '#34506a');
    cab(-8, 12, 4.4, 9, 3.6, '#eef0ec', '#34506a');
    cab(-2, 2.6, 2.2, 12.6, 6, '#c2433a', '#c2433a');
  } else {
    hull(s, i, j, c, { L: 6.5, W: 1.8, H: 3, dir, deck: '#e2d3b0' });
    cab(-4.6, 7, 2.6, 3, 2.6, '#f7f8f8', '#22303e');
    cab(-3.8, 4, 2.1, 5.6, 2.1, '#ffffff', '#22303e');
  }
}

// ---------------------------------------------------------------- curved walls, vaults, falling water

/**
 * Upright surface along any floor curve: at(t) gives the floor point for t in 0..1, z0/z1 the
 * bottom and top there, fn the colour by length along the curve and height.
 */
export function ribbon(s: Sc, at: (t: number) => [number, number], z0: (t: number) => number, z1: (t: number) => number, fn: (u: number, z: number, t: number) => string | null) {
  const N = 48;
  const pts: [number, number, number][] = [];
  let len = 0;
  let xa = Infinity, xb = -Infinity, ya = Infinity, yb = -Infinity;
  for (let k = 0; k <= N; k++) {
    const t = k / N;
    const [i, j] = at(t);
    if (k) len += Math.hypot(i - pts[k - 1][0], j - pts[k - 1][1]);
    pts.push([i, j, len]);
    const q = s.q(i, j);
    xa = Math.min(xa, q.x);
    xb = Math.max(xb, q.x);
    ya = Math.min(ya, q.y - z1(t));
    yb = Math.max(yb, q.y - z0(t));
  }
  const p = new Patch(RES * xa - 1, RES * ya - 1, RES * xb + 1, RES * yb + 1);
  const n = Math.ceil(len * 9);
  let last = NaN;
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    const m = Math.min(N - 1, Math.floor(t * N));
    const e = t * N - m;
    const i = pts[m][0] + (pts[m + 1][0] - pts[m][0]) * e;
    const j = pts[m][1] + (pts[m + 1][1] - pts[m][1]) * e;
    const X = Math.round(RES * (s.gx + 2 * (i - j)));
    if (X === last) continue;
    last = X;
    const Y = RES * (s.gy + i + j);
    const a = z0(t);
    const rows = Math.round((z1(t) - a) * RES);
    for (let r = 0; r < rows; r++) {
      const z = a + (r + 0.5) / RES;
      const c = fn(t * len, z, t);
      if (c) p.set(X, Math.round(Y - z * RES), u32(c));
    }
  }
  p.put(s.ctx);
}
/** Stone (or brick) texture for a wall lit from direction (ni, nj). */
export const masonry = (c: string, ni: number, nj: number, tex: Mat = 'ashlar', seed = 3) => material(tex, c, clamp(lum(ni, nj, 0.1), 0.6, 1), seed);
/** Barrel roof with its axis along i or j. */
export function vault(s: Sc, i: number, j: number, z: number, a: number, b: number, h: number, c: string, axis: 'i' | 'j' = 'i', seam = 1.5) {
  const lo = shade(c, 0.86);
  const hi = shade(c, 1.1);
  relief(s, {
    i0: i, j0: j, a, b, base: z, sun: 12,
    hz: (u, v) => z + h * Math.sqrt(Math.max(0, 1 - (axis === 'i' ? (2 * (v - j)) / b - 1 : (2 * (u - i)) / a - 1) ** 2)),
    col: (u, v) => {
      if (!seam) return c;
      const k = (axis === 'i' ? u - i : v - j) / seam;
      return k % 1 < 0.17 ? lo : k % 1 < 0.34 ? hi : c;
    },
  });
}
/** Falling water: threads of white over a wall, thinning at the edges; i(d) = how far it leaps, d = 0..1 down. */
export function cascade(s: Sc, at: (d: number) => number, j0: number, j1: number, z0: number, z1: number, dens = 1, seed = 1) {
  const p = new Patch(RES * (s.gx + 2 * (at(0) - j1)) - 2, RES * (s.gy + at(0) + j0 - z1) - 2, RES * (s.gx + 2 * (at(1) - j0)) + 2, RES * (s.gy + at(1) + j1 - z0) + 2);
  const c = ['#ffffff', '#f1f8fb', '#dcedf5', '#bcdcea', '#98c4d8'].map(u32);
  const n = Math.round((j1 - j0) * 4);
  const rows = (z1 - z0) * RES;
  for (let k = 0; k < n; k++) {
    const e = Math.min(k, n - 1 - k) / 4;
    const wide = h2(k >> 1, seed, 3) % 5;
    for (let m = 0; m < rows; m++) {
      const d = m / rows;
      const h = h2(k >> 1, Math.floor((m - s.f * 5 + 400) / 10) + wide * 7, seed);
      const v = (h % 100) / 100;
      if (v > dens * (0.55 + e * 0.5) * (0.85 + d * 0.3)) continue;
      const j = j0 + (k + 0.5) / 4 + (k - n / 2) * 0.03 * d;
      const i = at(d);
      const z = z1 - m / RES;
      const o = clamp(Math.floor(v * 3.4) + (wide === 0 ? 1 : 0) - (d > 0.8 ? 1 : 0), 0, 4);
      const X = Math.round(RES * (s.gx + 2 * (i - j)));
      const Y = Math.round(RES * (s.gy + i + j - z));
      for (let e = 0; e < 4; e++) p.set(X + (e & 1), Y + (e >> 1), c[o]);
    }
  }
  p.put(s.ctx);
}
/** Spray and foam where water lands. */
export function spray(s: Sc, i: number, j0: number, j1: number, z = 0, r = 4) {
  for (let j = j0; j < j1; j += 1.6) {
    const h = h2(Math.round(j * 5), s.f, 3);
    const q = s.q(i + (h % 5) * 0.6 - 1, j, z);
    const k = r * (0.7 + ((h >>> 4) % 6) / 10);
    ell(s.ctx, q.x, q.y - k * 0.5, k * 1.5, k * 0.8, 'rgba(240,248,252,0.35)');
    ell(s.ctx, q.x + (h % 3) - 1, q.y - k * 0.3, k, k * 0.45, 'rgba(255,255,255,0.85)');
  }
}
/** Drifting steam or smoke puffs. */
export function steam(s: Sc, i: number, j: number, z: number, h: number, w = 4, a = 0.32) {
  const q = s.q(i, j, z);
  for (let k = 0; k < h; k += 3) {
    const t = k / h;
    const x = q.x + Math.sin(k * 0.21 + s.f * 1.57) * (1 + 3 * t) + t * w * 1.2;
    const r = w * (0.5 + t * 1.3);
    ell(s.ctx, x, q.y - k, r, r * 0.62, `rgba(246,249,251,${(a * (1 - t * 0.7)).toFixed(2)})`);
    ell(s.ctx, x + r * 0.25, q.y - k - r * 0.2, r * 0.5, r * 0.32, `rgba(255,255,255,${(a * (1 - t)).toFixed(2)})`);
  }
}
/** Horse in side view, feet on (x, y), about h px at the shoulder; `rear` lifts it on its hind legs. */
export function horse(ctx: C2, x: number, y: number, h: number, c: string, rear = false) {
  const k = h / 10;
  const lo = shade(c, 0.72);
  const hi = shade(c, 1.12);
  if (rear) {
    poly(ctx, [[x - 6 * k, y - 6 * k], [x + 3 * k, y - 12 * k], [x + 5 * k, y - 8.5 * k], [x - 3 * k, y - 3 * k]], c);
    line(ctx, x - 4 * k, y - 4 * k, x - 5 * k, y, lo, k * 1.2);
    line(ctx, x - 2.5 * k, y - 4 * k, x - 1.5 * k, y, c, k * 1.2);
    line(ctx, x + 4 * k, y - 10 * k, x + 7.5 * k, y - 11 * k, c, k);
    line(ctx, x + 4 * k, y - 9 * k, x + 7 * k, y - 8 * k, lo, k);
    poly(ctx, [[x + 1.5 * k, y - 11 * k], [x + 4 * k, y - 17 * k], [x + 6 * k, y - 16 * k], [x + 5 * k, y - 10 * k]], hi);
    poly(ctx, [[x + 4 * k, y - 17.5 * k], [x + 8.5 * k, y - 15 * k], [x + 8 * k, y - 13.8 * k], [x + 4.5 * k, y - 15 * k]], c);
    line(ctx, x - 6 * k, y - 6 * k, x - 8.5 * k, y - 3 * k, lo, k);
    return;
  }
  for (const [dx, f] of [[-4, lo], [3, lo], [-3, c], [4, c]] as const) px(ctx, x + dx * k, y - 5 * k, k * 0.9, 5 * k, f);
  ell(ctx, x, y - 6.5 * k, 5.4 * k, 2.4 * k, c);
  ell(ctx, x + 0.5 * k, y - 7.4 * k, 4.4 * k, 1.3 * k, hi);
  poly(ctx, [[x + 3 * k, y - 7 * k], [x + 5.5 * k, y - 12 * k], [x + 7.5 * k, y - 11 * k], [x + 5.5 * k, y - 5.5 * k]], c);
  poly(ctx, [[x + 5.5 * k, y - 12.5 * k], [x + 9.5 * k, y - 10 * k], [x + 9 * k, y - 8.8 * k], [x + 6 * k, y - 10 * k]], hi);
  line(ctx, x - 5 * k, y - 7 * k, x - 6.5 * k, y - 3 * k, lo, k);
}
/** Swiss cross flag. */
export function swiss(s: Sc, i: number, j: number, z: number, h: number, w = 8) {
  flag(s, i, j, z, h, ['#d52b1e'], false, w, w);
  const q = s.q(i, j, z);
  px(s.ctx, q.x + w * 0.4, q.y - h + w * 0.18, w * 0.2, w * 0.64, '#ffffff');
  px(s.ctx, q.x + w * 0.18, q.y - h + w * 0.4, w * 0.64, w * 0.2, '#ffffff');
}
/** Rows of steps going down toward +i or +j. */
export function steps(s: Sc, i: number, j: number, z0: number, a: number, b: number, h: number, dir: 'i' | 'j', c: string) {
  const n = Math.max(1, Math.round(h));
  for (let k = 0; k < n; k++) {
    const t = k / n;
    const z = z0 + k;
    if (dir === 'i') bx(s, i, j, z, a * (1 - t), b, 1, c);
    else bx(s, i, j, z, a, b * (1 - t), 1, c);
  }
}

// ---------------------------------------------------------------- small street things

type Item = [number, () => void];
/** Painter's list: add things with a depth key (i + j), then draw back to front. */
export function layer() {
  const list: Item[] = [];
  return {
    add: (d: number, fn: () => void) => list.push([d, fn]),
    run: () => list.sort((a, b) => a[0] - b[0]).forEach((it) => it[1]()),
  };
}
/** Rectangular sign facing the viewer, with text. */
export function board(ctx: C2, x: number, y: number, w: number, h: number, bg: string, text: string, fg: string, scale = 1) {
  px(ctx, x, y, w, h, bg);
  px(ctx, x, y, w, 0.5, shade(bg, 1.2));
  px(ctx, x, y + h - 1, w, 1, shade(bg, 0.7));
  words(ctx, x + 2, y + 2, text, fg, scale);
}
export const words = (ctx: C2, x: number, y: number, text: string, c: string, scale = 1) => drawText((a, b, w, h, col) => px(ctx, a, b, w, h, col), x, y, text, c, scale);
/** Café or beach parasol with a table. */
export function parasol(s: Sc, i: number, j: number, z: number, c: string, table = true) {
  const q = s.q(i, j, z);
  ell(s.ctx, q.x - 2, q.y + 0.5, 5, 2, 'rgba(20,22,36,0.24)');
  if (table) {
    px(s.ctx, q.x - 3, q.y - 3, 6, 1, '#8a6a4a');
    px(s.ctx, q.x - 3, q.y - 2, 0.5, 2, '#4a3a2c');
    px(s.ctx, q.x + 2.5, q.y - 2, 0.5, 2, '#4a3a2c');
  }
  px(s.ctx, q.x - 0.5, q.y - 9, 0.5, 9, '#6a5a48');
  turn(s, i, j, z + 8, [[0, 2.1], [1, 2.05], [4, 0.1]], c, { tex: (az, y) => (y < 0.6 ? shade(c, 0.78) : Math.floor(az * 8) % 2 ? shade(c, 0.88) : null) });
}
export function lamp(s: Sc, i: number, j: number, z: number, h = 15, c = '#33383c') {
  const q = s.q(i, j, z);
  px(s.ctx, q.x - 1, q.y - 2, 2, 2, c);
  px(s.ctx, q.x - 0.5, q.y - h, 1, h, c);
  px(s.ctx, q.x - 1.5, q.y - h - 3, 3, 3, '#f7e6a4');
  px(s.ctx, q.x - 1.5, q.y - h - 3.5, 3, 0.5, c);
  px(s.ctx, q.x + 0.5, q.y - h - 3, 0.5, 3, '#fff8d8');
}
/** Waving flag on a pole; stripes run across unless `up`. */
export function flag(s: Sc, i: number, j: number, z: number, h: number, cols: string[], up = false, w = 9, fh = 6) {
  const q = s.q(i, j, z);
  px(s.ctx, q.x - 0.5, q.y - h, 0.5, h, '#d5dbe0');
  for (let x = 0; x < w; x += FINE) {
    const dy = Math.sin(x * 0.8 - s.f * 1.57) * 0.7;
    const l = 1 + Math.cos(x * 0.8 - s.f * 1.57) * 0.08;
    for (let y = 0; y < fh; y += FINE) px(s.ctx, q.x + x, q.y - h + y + dy, FINE, FINE, shade(cols[Math.min(cols.length - 1, Math.floor(((up ? x / w : y / fh)) * cols.length))], l));
  }
}
/** Bronze or stone figure standing on (x, y). */
export function statue(ctx: C2, x: number, y: number, h: number, c: string, arm = false) {
  const w = h * 0.16;
  px(ctx, x - w, y - h * 0.5, w * 0.9, h * 0.5, shade(c, 0.72));
  px(ctx, x + w * 0.1, y - h * 0.5, w * 0.9, h * 0.5, shade(c, 0.95));
  px(ctx, x - w * 1.15, y - h * 0.84, w * 2.3, h * 0.38, c);
  px(ctx, x - w * 1.15, y - h * 0.84, w * 0.8, h * 0.38, shade(c, 0.76));
  px(ctx, x + w * 0.6, y - h * 0.82, w * 0.55, h * 0.3, shade(c, 1.18));
  ell(ctx, x, y - h * 0.92, h * 0.07 + 0.3, h * 0.08 + 0.3, shade(c, 1.05));
  if (arm) line(ctx, x + w, y - h * 0.8, x + w * 2.4, y - h * 1.05, shade(c, 1.1), 1);
}
/** One weathered rock, r steps wide and h px high. */
export function boulder(s: Sc, i: number, j: number, z: number, r: number, h: number, c: string, seed = 1) {
  const col = rock(c, seed + Math.round(i), 4);
  const sub: Sc = z ? { ...s, gy: s.gy - z } : s;
  relief(sub, {
    i0: i - r - 0.5, j0: j - r - 0.5, a: 2 * r + 1, b: 2 * r + 1, sun: 4,
    hz: (u, v) => {
      const d = Math.max(0, len(u - i, v - j) / r + (vn(u / (r * 0.6), v / (r * 0.6), seed + 3) - 0.5) * 0.45);
      return d < 1 ? h * (1 - d ** 2.6) * (0.75 + vn(u / r * 1.6, v / r * 1.6, seed) * 0.5) + 0.5 : -1;
    },
    col: (u, v, y) => col(u, v, y),
  });
}
export { ell, line, poly, px, h2,  };
;

interface RowOpts {
  pal: string[];
  h: [number, number];
  roof: string;
  /** Gable to the street (stepped or plain) or eaves to the street. */
  gable?: 'step' | 'tri' | 'curl';
  seed?: number;
  shops?: boolean;
  tex?: Mat;
  w?: number;
  floors?: number;
}
/** Row of town houses facing +j (dir 'i') or +i (dir 'j'), each with its own height and front. */
export function row(s: Sc, dir: 'i' | 'j', from: number, to: number, at: number, depth: number, o: RowOpts) {
  let u = from;
  const seed = o.seed ?? 1;
  for (let n = 0; u < to - 3; n++) {
    const h0 = h2(n, seed);
    let w = Math.min(to - u, (o.w ?? 7) + (h0 % 4));
    if (to - u - w < 4) w = to - u;
    const h = o.h[0] + ((h0 >>> 4) % (o.h[1] + 1));
    const c = o.pal[(h0 >>> 9) % o.pal.length];
    const trim = shade(c, 1.35);
    const fl = o.floors ?? 8.5;
    const zs: number[] = [];
    for (let z = o.shops === false ? 3 : 11; z < h - 5; z += fl) zs.push(z);
    const sp = w / Math.max(2, Math.round(w / 2.9));
    const front = over(
      o.shops === false ? wins({ w: 0.8, z: 0, h: 6.5, sp: w, at: w * 0.3, glass: '#5a3f2c', trim }) : wins({ w: sp * 0.36, z: 0.5, h: 7.5, sp, trim: shade(c, 0.8), glass: n % 3 ? '#3b4650' : '#5b4030', arch: n % 2 === 0 }),
      wins({ w: 0.6, z: zs, h: fl * 0.6, sp, trim, bars: n % 2 === 0, hood: n % 3 === 0 }),
      bands([9.4, 0.8, trim], [h - 1.6, 1.6, trim]),
    );
    const wall: Wall = { c, tex: o.tex ?? 'plaster', seed: n + seed, eave: 0 };
    const [i, j, a, b] = dir === 'i' ? [u, at, w, depth] : [at, u, depth, w];
    const face = dir === 'i' ? 'J' : 'I';
    block(s, i, j, 0, a, b, h, { ...wall, [face]: front, top: null });
    if (o.gable) {
      const rh = w * 1.15;
      const shape = o.gable === 'step' ? (t: number) => Math.ceil((1 - Math.abs(2 * t - 1)) * 5.001) / 5 : o.gable === 'curl' ? (t: number) => { const k = 1 - Math.abs(2 * t - 1); return k < 0.35 ? 0.25 + 0.3 * Math.sqrt(k / 0.35) : k < 0.7 ? 0.62 + 0.18 * Math.sqrt((k - 0.35) / 0.35) : 0.84 + 0.16 * Math.sqrt((k - 0.7) / 0.3); } : undefined;
      roof(s, i, j, h, a, b, rh, { c: o.roof, ridge: dir === 'i' ? 'j' : 'i', ov: 0 });
      gable(s, face, dir === 'i' ? j + b : i + a, u, w, h, rh + (o.gable === 'tri' ? 0 : 3), { c, tex: wall.tex, [face]: wins({ w: 0.55, z: rh * 0.24, h: 3.6, sp: 2.4, at: w / 2, from: w / 2 - 2.5, to: w / 2 + 2.5, trim }) }, shape);
    } else {
      const rh = 7 + (n % 3);
      gable(s, dir === 'i' ? 'I' : 'J', dir === 'i' ? i + a : j + b, dir === 'i' ? j : i, depth, h, rh, { c, tex: wall.tex });
      roof(s, i, j, h, a, b, rh, { c: o.roof, ridge: dir, ov: 0.15 });
      if (n % 2) {
        const [di, dj] = dir === 'i' ? [i + w / 2 - 1.2, j + b - 5] : [i + a - 5, j + w / 2 - 1.2];
        house(s, di, dj, h + 1.5, dir === 'i' ? 2.4 : 4, dir === 'i' ? 4 : 2.4, 3.4, 2.4, { c, [face]: wins({ w: 0.55, z: 0.8, h: 2.2, sp: 2.4, trim }) }, { c: o.roof, ridge: dir === 'i' ? 'j' : 'i', ov: 0.2 });
      }
    }
    if (h0 % 3 === 0) bx(s, i + 1.2, j + 1.5, h + 5, 1.2, 1.2, 6, '#b06a50');
    u += w;
  }
}
/** Pointed stone pinnacle. */
export function pinnacle(s: Sc, i: number, j: number, z: number, h: number, c: string, r = 0.6) {
  turn(s, i, j, z, [[0, r], [h * 0.35, r], [h * 0.36, r * 1.35], [h * 0.4, r * 1.1], [h, 0]], c, { sides: 4 });
}

/**
 * Opening in a wall that faces +i, seen from above: the line of sight ends on the floor inside or on
 * the far jamb. top(u) is the height of the opening at u.
 */
export function portal(s: Sc, ip: number, j0: number, j1: number, z: number, h: number, top: (j: number) => number, ground: (i: number, j: number) => string, jamb: string) {
  faceI(s, ip, j0, j1, z, z + h, (j, y) => {
    const v = y - z;
    if (v > top(j)) return null;
    const t = v / 2;
    if (t < j - j0) return shade(ground(ip - t, j - t), Math.max(0.55, 0.95 - t * 0.05));
    return shade(jamb, ((Math.floor((v - 2 * (j - j0)) / 3) % 2 ? 0.62 : 0.66) - (j - j0) * 0.02));
  });
}

interface VillageOpts {
  pal: string[];
  /** Tile colour, or null for flat roofs. */
  roof: string | null;
  h?: [number, number];
  /** House size in steps. */
  a?: [number, number];
  /** Grid spacing. */
  step?: number;
  seed?: number;
  skip?: (i: number, j: number) => boolean;
  tex?: Mat;
  shut?: string[];
  trim?: string | null;
  arch?: boolean;
  /** Share of cells left empty, in tenths. */
  gaps?: number;
}
/** Houses packed over a slope, added to a painter's list. */
export function village(L: ReturnType<typeof layer>, s: Sc, hz: (i: number, j: number) => number, i0: number, j0: number, i1: number, j1: number, o: VillageOpts) {
  const st0 = o.step ?? 7;
  for (let u = i0; u < i1; u += st0)
    for (let v = j0; v < j1; v += st0) {
      const h = h2(Math.round(u * 7), Math.round(v * 7), o.seed ?? 1);
      if (h % 10 < (o.gaps ?? 1)) continue;
      const a = (o.a?.[0] ?? 5) + ((h >>> 3) % ((o.a?.[1] ?? 2) + 1));
      const b = (o.a?.[0] ?? 5) + ((h >>> 5) % ((o.a?.[1] ?? 2) + 1));
      const i = u + ((h >>> 7) % 3) * 0.6;
      const j = v + ((h >>> 9) % 3) * 0.6;
      if (o.skip?.(i + a / 2, j + b / 2)) continue;
      const lo = Math.min(hz(i, j), hz(i + a, j), hz(i, j + b), hz(i + a, j + b));
      const hi = hz(i + a / 2, j + b / 2);
      if (lo < 0 || hi < 0) continue;
      const wall = (o.h?.[0] ?? 9) + ((h >>> 11) % ((o.h?.[1] ?? 5) + 1)) + Math.min(6, hi - lo);
      const c = o.pal[(h >>> 15) % o.pal.length];
      const zs: number[] = [];
      for (let z = wall - 6.5; z > 2; z -= 7) zs.push(z);
      const w = wins({ w: 0.5, z: zs, h: 3.6, sp: 3.5, trim: o.trim === undefined ? shade(c, 1.25) : o.trim, shut: o.shut?.[(h >>> 18) % o.shut.length], arch: o.arch });
      L.add(i + a / 2 + j + b / 2, () => {
        const spec: Wall = { c, tex: o.tex ?? 'plaster', seed: h % 9, o: w };
        if (o.roof) house(s, i, j, lo, a, b, wall, 4 + ((h >>> 20) % 2), spec, { c: shade(o.roof, 0.92 + ((h >>> 21) % 4) * 0.06), ridge: h & 64 ? 'i' : 'j', ov: 0.4 });
        else {
          block(s, i, j, lo, a, b, wall, { ...spec, top: shade(c, 1.04) });
          battlement(s, i, j, lo + wall, a, b, c, { h: 1.5, solid: 1.5 });
        }
      });
    }
}
/** Small moored boats in a row along i (or j). */
export function moor(s: Sc, i: number, j: number, n: number, gap: number, along: 'i' | 'j', dir: 'i' | 'j', kinds: Craft[], cols: string[]) {
  for (let k = 0; k < n; k++) boat(s, i + (along === 'i' ? k * gap : 0), j + (along === 'j' ? k * gap : 0), kinds[k % kinds.length], cols[k % cols.length], dir);
}
/** Fallen column drums lying about. */
export function rubble(s: Sc, pts: [number, number, number?][], c: string, z = 0) {
  for (const [i, j, r0] of [...pts].sort((a, b) => a[0] + a[1] - b[0] - b[1])) {
    const r = r0 ?? 1.2;
    const q = s.q(i, j, z);
    ell(s.ctx, q.x - 1, q.y + 0.5, r * 3.4, r * 1.3, 'rgba(30,26,24,0.26)');
    for (let k = 0; k < r * 3; k += 0.5) ell(s.ctx, q.x - r * 1.5 + k, q.y - r * 1.5 + k * 0.5, r * 1.3, r * 1.5, shade(c, k % 1 ? 0.8 : 0.72));
    const x = q.x + r * 1.5;
    const y = q.y - r * 0.2;
    ell(s.ctx, x, y - r * 0.3, r * 1.3, r * 1.5, shade(c, 1.02));
    ell(s.ctx, x, y - r * 0.3, r * 0.35, r * 0.4, shade(c, 0.7));
  }
}

/** A road deck on any curve and slope: surface, near edge beam and shadow gaps below it. */
export function deckway(s: Sc, at: (t: number) => [number, number, number], len: number, half: number, thick: number, col: (u: number, d: number) => string, beam: string) {
  const N = Math.ceil(len * 7);
  const pts: [number, number, number][] = [];
  let xa = Infinity, xb = -Infinity, ya = Infinity, yb = -Infinity;
  for (let k = 0; k <= N; k++) {
    const p = at(k / N);
    pts.push(p);
    const q = s.q(...p);
    xa = Math.min(xa, q.x); xb = Math.max(xb, q.x); ya = Math.min(ya, q.y); yb = Math.max(yb, q.y);
  }
  const m = half * 3 + 4;
  const p = new Patch(RES * (xa - m), RES * (ya - m), RES * (xb + m), RES * (yb + m + thick));
  const D = Math.ceil(half * 14);
  for (let k = 0; k <= N; k++) {
    const [i, j, z] = pts[k];
    const o = pts[Math.min(N, k + 1)];
    const e = pts[Math.max(0, k - 1)];
    const l = Math.hypot(o[0] - e[0], o[1] - e[1]) || 1;
    const ni = -(o[1] - e[1]) / l;
    const nj = (o[0] - e[0]) / l;
    const u = (k / N) * len;
    const lit = clamp(0.84 + 0.2 * ((o[2] - e[2]) / l / ZS) * -1, 0.7, 1.1);
    const near = nj + ni > 0 ? 1 : -1;
    for (let r = 0; r < thick * RES; r++) {
      const x = i + ni * half * near;
      const y = j + nj * half * near;
      p.set(Math.round(RES * (s.gx + 2 * (x - y))), Math.round(RES * (s.gy + x + y - z)) + r, u32(shade(beam, r < 2 ? 1 : 0.72)));
    }
    for (let q = 0; q <= D; q++) {
      const d = (q / D) * 2 * half - half;
      const x = i + ni * d;
      const y = j + nj * d;
      p.set(Math.round(RES * (s.gx + 2 * (x - y))), Math.round(RES * (s.gy + x + y - z)), u32(shade(col(u, d * near), lit)));
    }
  }
  p.put(s.ctx);
}

/** A battlemented curtain wall round a polygon: the far sides show their inner face, the near sides
 *  their outer one. Draw 'back', then what stands inside, then 'front'. */
export function curtain(s: Sc, pts: [number, number][], part: 'back' | 'front', z0: (i: number, j: number) => number, z1: number, c: string, o: { slits?: number; tex?: Mat; teeth?: number; thick?: number } = {}) {
  let area = 0;
  pts.forEach(([a, b], k) => { const [e, d] = pts[(k + 1) % pts.length]; area += a * d - e * b; });
  const sg = area > 0 ? 1 : -1;
  const th = o.thick ?? 1.8;
  const segs = pts.map((p, k) => [p, pts[(k + 1) % pts.length]] as const).sort((u, v) => u[0][0] + u[0][1] + u[1][0] + u[1][1] - v[0][0] - v[0][1] - v[1][0] - v[1][1]);
  for (const [[a, b], [e, d]] of segs) {
    const l = len(e - a, d - b);
    const ni = ((d - b) / l) * sg;
    const nj = (-(e - a) / l) * sg;
    const front = ni + nj > 0.02;
    if (front !== (part === 'front')) continue;
    const f = front ? 1 : -1;
    const tex = masonry(c, ni * f, nj * f, o.tex ?? 'ashlar', 3 + (Math.round(a) % 5));
    const at = (t: number): [number, number] => [a + (e - a) * t, b + (d - b) * t];
    const dark = shade(c, 0.36);
    const lip = shade(c, front ? 1.02 : 0.9);
    const w = front ? -th : th * 0.8;
    poly(s.ctx, ([[a, b], [e, d], [e + ni * w, d + nj * w], [a + ni * w, b + nj * w]] as const).map(([u, v]) => { const q = s.q(u, v, z1); return [q.x, q.y] as [number, number]; }), shade(c, 1.1));
    ribbon(s, at, (t) => z0(...at(t)), () => z1, (u, z) => (z > z1 - 1.2 ? lip : front && o.slits && Math.abs(u % 7 - 3.5) < 0.3 && z > z1 - o.slits && z < z1 - o.slits + 4 ? dark : tex(u, z)));
    if (o.teeth !== 0)
      for (let u = 0.6; u < l - 0.4; u += 2.2) {
        const [i, j] = at(u / l);
        const k = front ? -0.5 : 0.5;
        bx(s, i + ni * k - 0.55, j + nj * k - 0.55, z1, 1.1, 1.1, o.teeth ?? 3, shade(c, 1.04));
      }
  }
}
/** Straight-sided coordinates of a carved or brick face in a relief: u along the wall. */
export const along = (i: number, j: number, g: Lay) => (Math.abs(g.ni) > Math.abs(g.nj) ? j : i);
