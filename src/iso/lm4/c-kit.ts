/**
 * Drawing kit of part C (see c.ts): scene plumbing, true height-field terrain, textured walls, tiled
 * roofs, solids with a real cross-section, flora, people and animals. Heavy surfaces are solved per
 * fine pixel into a buffer and blitted, so they stay fast; light always falls from the upper right.
 */
import { FINE, canvas, h2, hiCanvas, px, shade as rawShade, type C2 } from '../raster';
import { P, R, ell, line, poly, prop, type LandmarkSprite, type Params } from '../landmarkProps';
import { ARCH4C } from '../../../shared/world/rows4/c';

// ================================================================= scene plumbing

export type Pt = { x: number; y: number };
export type XY = [number, number];
export interface Layer {
  add: (d: number, fn: () => void) => void;
  run: () => void;
}
export interface Sc {
  ctx: C2;
  gx: number;
  gy: number;
  f: number;
  q: (i: number, j: number, z?: number) => Pt;
  L: Layer;
  /** Compute once per sprite and reuse in every frame. */
  keep: <T>(key: string, make: () => T) => T;
}
export type Col = (k: number, l: number) => string | null;

function layer(): Layer {
  const list: [number, number, () => void][] = [];
  return {
    add: (d, fn) => list.push([d, list.length, fn]),
    run: () => list.sort((a, b) => a[0] - b[0] || a[1] - b[1]).forEach((it) => it[2]()),
  };
}
export const [, , SA, SB] = ARCH4C.earthC;
/** A whole-footprint scene; `draw` paints the ground directly and queues objects on s.L. */
export function scene(draw: (s: Sc) => void, frames = 1, fps = 1): LandmarkSprite {
  const memo = new Map<string, unknown>();
  const keep = <T,>(key: string, make: () => T): T => {
    if (!memo.has(key)) memo.set(key, make());
    return memo.get(key) as T;
  };
  return prop(SA, SB, (ctx, gx, gy, f) => {
    const L = layer();
    draw({ ctx, gx, gy, f, q: (i, j, z = 0) => P(gx, gy, i, j, z), L, keep });
    L.run();
  }, frames, fps);
}
/**
 * Part of a scene that looks the same in every frame: drawn once on its own small canvas, then blitted.
 * [i, j, a, b, h] is the box it stays inside; `fn` must draw with the ctx it is given (or through s).
 */
export function patch(s: Sc, key: string, [i, j, a, b, h]: [number, number, number, number, number], fn: (ctx: C2) => void) {
  const x = Math.floor(s.gx + 2 * (i - j - b)) - 4;
  const y = Math.floor(s.gy + i + j - h) - 4;
  const w = Math.ceil(2 * (a + b)) + 9;
  const t = Math.ceil(a + b + h) + 9;
  const c = s.keep('patch:' + key, () => hiCanvas(w, t, (g) => {
    const own = s.ctx;
    g.translate(-x, -y);
    s.ctx = g;
    fn(g);
    s.ctx = own;
  }));
  s.ctx.drawImage(c, x, y, w, t);
}
/** The same, queued at depth d. */
export const still = (s: Sc, d: number, key: string, box: [number, number, number, number, number], fn: (ctx: C2) => void) => s.L.add(d, () => patch(s, key, box, fn));
export const st = (p: Params) => String(p.style ?? '');
export const pick = <T,>(arr: T[], k: number) => arr[((k % arr.length) + arr.length) % arr.length];
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

// ================================================================= pixel buffers

const shades = new Map<string, string[]>();
/** shade() remembered in steps of one percent: textures ask for the same few tones per pixel. */
export function shade(c: string, f: number): string {
  let row = shades.get(c);
  if (!row) shades.set(c, (row = []));
  const k = Math.max(0, Math.round(f * 100));
  return (row[k] ??= rawShade(c, k / 100));
}

const hexes = new Map<string, number>();
/** '#rrggbb' as a number. */
function hx(c: string): number {
  let n = hexes.get(c);
  if (n === undefined) {
    n = parseInt(c.slice(1, 7), 16);
    hexes.set(c, n);
  }
  return n;
}
/** Same curve as shade(), on numbers, packed for a Uint32 pixel view. */
function lit(c: number, f: number): number {
  let r = (c >> 16) & 255;
  let g = (c >> 8) & 255;
  let b = c & 255;
  if (f > 1) {
    const k = Math.min(1, f - 1);
    r += (255 - r) * k;
    g += (255 - g) * k;
    b += (255 - b) * k;
  } else {
    r *= f;
    g *= f;
    b *= f;
  }
  return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
}
/** Fine-pixel buffer; coordinates are fine pixels relative to an origin chosen by the caller. */
class Buf {
  d: Uint32Array;
  w: number;
  h: number;
  constructor(public x0: number, public y0: number, x1: number, y1: number) {
    this.w = Math.max(1, x1 - x0);
    this.h = Math.max(1, y1 - y0);
    this.d = new Uint32Array(this.w * this.h);
  }
  put(x: number, y: number, c: number) {
    const u = x - this.x0;
    const v = y - this.y0;
    if (u >= 0 && v >= 0 && u < this.w && v < this.h) this.d[v * this.w + u] = c;
  }
  bake(): Baked {
    const c = canvas(this.w, this.h, (g) => g.putImageData(new ImageData(new Uint8ClampedArray(this.d.buffer as ArrayBuffer), this.w, this.h), 0, 0));
    return { c, x: this.x0 * FINE, y: this.y0 * FINE, w: this.w * FINE, h: this.h * FINE };
  }
}
interface Baked {
  c: HTMLCanvasElement;
  x: number;
  y: number;
  w: number;
  h: number;
}
/** Draw a baked picture with its origin at (x, y), snapped to the fine grid. */
function blit(ctx: C2, b: Baked, x: number, y: number) {
  ctx.drawImage(b.c, Math.round((x + b.x) * 2) / 2, Math.round((y + b.y) * 2) / 2, b.w, b.h);
}
const baked = new Map<string, Baked>();
/** Small pictures shared by every scene (roofs, trees): baked once per distinct key. */
function shared(key: string, make: () => Baked): Baked {
  let b = baked.get(key);
  if (!b) {
    if (baked.size > 600) baked.clear();
    b = make();
    baked.set(key, b);
  }
  return b;
}

// ================================================================= noise

const TAB = new Uint8Array(65536);
for (let k = 0; k < 65536; k++) TAB[k] = h2(k & 255, k >> 8, 91) & 255;
const at = (x: number, y: number) => TAB[(x & 255) | ((y & 255) << 8)];
/** Smooth value noise, 0..1. */
export function vn(x: number, y: number, seed = 0): number {
  const X = Math.floor(x);
  const Y = Math.floor(y);
  let u = x - X;
  let v = y - Y;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  const p = (X + seed * 37) & 255;
  const p1 = (p + 1) & 255;
  const q = ((Y + seed * 71) & 255) << 8;
  const q1 = (q + 256) & 65535;
  const a = TAB[p | q];
  const b = TAB[p1 | q];
  const c = TAB[p | q1];
  const d = TAB[p1 | q1];
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) / 255;
}
export function fbm(x: number, y: number, seed = 0, oct = 3): number {
  let s = 0;
  let a = 0.5;
  let n = 0;
  for (let k = 0; k < oct; k++) {
    s += vn(x, y, seed + k) * a;
    n += a;
    a /= 2;
    x *= 2.03;
    y *= 2.03;
  }
  return s / n;
}

// ================================================================= height-field terrain

/** px of height that look as long as one step along the floor. */
const ZS = 2.45;
export interface FieldOpts {
  i0?: number;
  j0?: number;
  a?: number;
  b?: number;
  /** Height in px over the patch. */
  H: (i: number, j: number) => number;
  /** Base colour of a surface point; `top` is the surface height there, so z < top means a sheer face. */
  col: (i: number, j: number, z: number, slope: number, top: number) => string | null;
  /** Points at or below zero are holes (free-standing rocks). */
  cut?: boolean;
  /** Grid pitch in steps. */
  g?: number;
  /** Contrast of the light. */
  con?: number;
  grain?: number;
}
interface Field extends Baked {
  z: (i: number, j: number) => number;
}
/** Solve a height field column by column, front to back, with slope light and cast shadows. */
function bakeField(o: FieldOpts): Field {
  const { i0 = 0, j0 = 0, a = SA, b = SB, g = 0.5, con = 0.46, grain = 0.035 } = o;
  const n = Math.round(a / g) + 1;
  const m = Math.round(b / g) + 1;
  const hs = new Float32Array(n * m);
  const ls = new Float32Array(n * m);
  const ss = new Float32Array(n * m);
  let max = 0;
  for (let q = 0; q < m; q++)
    for (let p = 0; p < n; p++) {
      const z = o.H(i0 + p * g, j0 + q * g);
      hs[q * n + p] = z;
      if (z > max) max = z;
    }
  for (let q = 0; q < m; q++) {
    let sh = -1e9;
    for (let p = n - 1; p >= 0; p--) {
      const k = q * n + p;
      const z = hs[k];
      const pa = p > 0 ? k - 1 : k;
      const pb = p < n - 1 ? k + 1 : k;
      const qa = q > 0 ? k - n : k;
      const qb = q < m - 1 ? k + n : k;
      const di = (hs[pb] - hs[pa]) / ((pb - pa) * g || 1) / ZS;
      const dj = (hs[qb] - hs[qa]) / (((qb - qa) / n) * g || 1) / ZS;
      const len = Math.sqrt(di * di + dj * dj + 1);
      let l = (-0.56 * di + 0.05 * dj + 0.82) / len;
      sh = Math.max(z, sh - 3.6 * g);
      l -= Math.min(0.3, Math.max(0, sh - z - 0.6) * 0.07);
      // hollows hold a little shade, crests catch light
      const lap = (hs[pa] + hs[pb] + hs[qa] + hs[qb]) / 4 - z;
      ls[k] = l - clamp(lap * 0.06, -0.12, 0.16);
      ss[k] = Math.sqrt(di * di + dj * dj);
    }
  }
  const x0 = Math.floor(2 * (i0 - (j0 + b)) * 2);
  const x1 = Math.ceil(2 * (i0 + a - j0) * 2);
  const y0 = Math.floor((i0 + j0 - max - 2) * 2);
  const y1 = Math.ceil((i0 + a + j0 + b + 1) * 2);
  const buf = new Buf(x0, y0, x1, y1);
  const i1 = i0 + a;
  const j1 = j0 + b;
  for (let xf = x0; xf < x1; xf++) {
    const D = (xf + 0.5) / 4;
    const ta = Math.min(2 * i1 - D, 2 * j1 + D);
    const tb = Math.max(2 * i0 - D, 2 * j0 + D);
    const edge = 2 * i1 - D < 2 * j1 + D ? 0.9 : 0.68;
    let ymin = 1e9;
    let was = false;
    let first = true;
    for (let t = ta; t >= tb; t -= 0.5) {
      const i = (t + D) / 2;
      const j = (t - D) / 2;
      const fp = (i - i0) / g;
      const fq = (j - j0) / g;
      const p = Math.min(n - 2, fp | 0);
      const q = Math.min(m - 2, fq | 0);
      const u = fp - p;
      const v = fq - q;
      const k = q * n + p;
      const z = (hs[k] * (1 - u) + hs[k + 1] * u) * (1 - v) + (hs[k + n] * (1 - u) + hs[k + n + 1] * u) * v;
      if (o.cut && z <= 0) {
        was = false;
        continue;
      }
      const ytop = t - z;
      const bot = was ? ymin : Math.min(ymin, t);
      if (ytop < bot) {
        const l = (ls[k] * (1 - u) + ls[k + 1] * u) * (1 - v) + (ls[k + n] * (1 - u) + ls[k + n + 1] * u) * v;
        const sl = ss[k + (u > 0.5 ? 1 : 0) + (v > 0.5 ? n : 0)];
        const f0 = 1 + con * (l - 0.82);
        const r1 = Math.ceil(bot * 2 - 0.5);
        for (let r = Math.max(y0, Math.ceil(ytop * 2 - 0.5)); r < r1; r++) {
          const zz = Math.min(z, t - (r + 0.5) / 2);
          const c = o.col(i, j, zz, sl, z);
          if (!c) continue;
          let f = first && z - zz > 1.2 ? edge : f0;
          f = Math.round(f / 0.055) * 0.055 + ((at(xf, r) % 5) - 2) * 0.5 * grain;
          buf.d[(r - y0) * buf.w + xf - x0] = lit(hx(c), f);
        }
      }
      if (ytop < ymin) ymin = ytop;
      was = true;
      first = false;
    }
  }
  const z = (i: number, j: number) => {
    const p = clamp(Math.round((i - i0) / g), 0, n - 1);
    const q = clamp(Math.round((j - j0) / g), 0, m - 1);
    return Math.max(0, hs[q * n + p]);
  };
  return { ...buf.bake(), z };
}
/** Draw a terrain (solved once per sprite); returns its height at any point. */
export function field(s: Sc, key: string, o: FieldOpts): (i: number, j: number) => number {
  const F = s.keep('field:' + key, () => bakeField(o));
  blit(s.ctx, F, s.gx, s.gy);
  return F.z;
}

interface Peak {
  i: number;
  j: number;
  r: number;
  h: number;
  /** Profile: 1 = straight cone, > 1 = concave and sharp, < 1 = rounded. */
  p?: number;
}
/** Eroded mountains: ridges and gullies run down from every summit. */
export function massif(peaks: Peak[], seed: number, rough = 0.4) {
  return (i: number, j: number): number => {
    const wr = (fbm(i / 11, j / 11, seed) - 0.5) * 0.5;
    let z = 0;
    for (let k = 0; k < peaks.length; k++) {
      const m = peaks[k];
      const di = i - m.i;
      const dj = j - m.j;
      const d = Math.sqrt(di * di + dj * dj) / m.r + wr;
      if (d >= 1) continue;
      const t = d < 0 ? 1 : 1 - d;
      const an = Math.atan2(dj, di);
      const e = vn(an * 2.2 + 9 + k * 5, d * 2.2, seed + k);
      const e2 = vn(an * 5.5 + 20 + k * 3, d * 4, seed + k + 3);
      const rib = Math.abs(2 * e - 1) * 0.7 + Math.abs(2 * e2 - 1) * 0.3;
      const h = m.h * Math.pow(t, m.p ?? 1.15) * (1 - rough * (1 - rib) * Math.min(1, d * 3) * (0.5 + 0.5 * t));
      if (h > z) z = h;
    }
    return z <= 0 ? 0 : z + (vn(i / 1.7, j / 1.7, seed + 7) - 0.5) * Math.min(4, z * 0.12);
  };
}
/** A height function remembered on a half-step grid, for colour callbacks that ask which layer they are on. */
export function grid(H: (i: number, j: number) => number) {
  const w = SA * 2 + 1;
  const m = new Float32Array(w * (SB * 2 + 1)).fill(-1);
  return (i: number, j: number): number => {
    const a = clamp(Math.round(i * 2), 0, SA * 2);
    const b = clamp(Math.round(j * 2), 0, SB * 2);
    const k = b * w + a;
    return m[k] < 0 ? (m[k] = Math.max(0, H(a / 2, b / 2))) : m[k];
  };
}
/** Smooth step from 0 at a to 1 at b. */
export const ramp = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/**
 * A massif standing along both back edges with a chosen outline: prof(x) is its height over the back
 * edge, x = i - j (0 = back corner, 2 px of screen per unit). It reaches w steps into the room.
 */
export function skyline(prof: (x: number) => number, w: number, seed: number, rough = 0.35, sheer = 1.2) {
  return (i: number, j: number): number => {
    const x = i - j;
    // rounded corner instead of a crease along the diagonal
    const lo = Math.min(i, j);
    const m = lo - 5 * Math.exp(-Math.abs(x) / 9);
    const e = m / w + (fbm(i / 10, j / 10, seed) - 0.5) * 0.36;
    if (e >= 1) return 0;
    const t = 1 - Math.max(0, e);
    const rib = Math.abs(2 * vn(x / 5.5 + seed, m / 13, seed + 2) - 1) * 0.65 + Math.abs(2 * vn(x / 2.3, m / 8, seed + 4) - 1) * 0.35;
    const z = prof(x) * Math.pow(t, sheer) * (1 - rough * (1 - rib) * Math.min(1, Math.max(0, e) * 3 + 0.25));
    return z <= 0.4 ? 0 : z + (vn(i / 1.6, j / 1.6, seed + 7) - 0.5) * Math.min(3.5, z * 0.1);
  };
}
/**
 * Like skyline(), for big jagged massifs: broad arêtes that wander and fork on their way down instead of
 * running straight, so a face breaks into slabs and gullies. Same foot line as skyline().
 */
export function crags(prof: (x: number) => number, w: number, seed: number, rough = 0.35, sheer = 1.1) {
  return (i: number, j: number): number => {
    const x = i - j;
    const m = Math.min(i, j) - 5 * Math.exp(-Math.abs(x) / 9);
    const e0 = m / w + (fbm(i / 10, j / 10, seed) - 0.5) * 0.36;
    if (e0 >= 1) return 0;
    const e = Math.max(0, e0);
    const go = Math.min(1, e * 3);
    const X = x + (vn(x / 13 + 40, e * 2.6, seed + 1) - 0.5) * 26 * go + (vn(x / 5 + 40, e * 6, seed + 3) - 0.5) * 9 * go;
    const ridge = 1 - Math.abs(2 * vn(X / 10 + 40, e * 1.7, seed + 2) - 1);
    const gully = Math.abs(2 * vn(X / 4.2 + 40, e * 5, seed + 4) - 1);
    const z = prof(x + (X - x) * 0.6) * Math.pow(1 - e, sheer) * (1 - rough * (1 - ridge * 0.62 - gully * 0.38) * (0.2 + 0.8 * go));
    return z <= 0.4 ? 0 : z + (vn(i / 1.6, j / 1.6, seed + 7) - 0.5) * Math.min(3.5, z * 0.1);
  };
}
/** Broken teeth along a crest, 0..1. */
export const teeth = (x: number, seed: number) => (1 - Math.abs(2 * vn(x / 5.5 + 50, seed, seed) - 1)) * 0.65 + vn(x / 1.9 + 50, seed, seed + 1) * 0.35;
/** Outline helper: the highest of several bumps [centre, half width, height, power]. */
export const bumps = (list: [number, number, number, number?][]) => (x: number) => {
  let z = 0;
  for (const [c, w, h, p = 1] of list) {
    const d = Math.abs(x - c) / w;
    if (d < 1) z = Math.max(z, h * (1 - d ** p));
  }
  return z;
};
/** Wind-built dunes: star shapes with crisp crests between a lit and a shaded face. */
export function dunes(peaks: Peak[], seed: number) {
  return (i: number, j: number): number => {
    let z = 0;
    for (let k = 0; k < peaks.length; k++) {
      const m = peaks[k];
      const di = i - m.i;
      const dj = j - m.j;
      const d = Math.sqrt(di * di + dj * dj) / m.r;
      if (d >= 1) continue;
      const q = (Math.atan2(dj, di) / (2 * Math.PI)) * 3 + k * 0.37 + d * 0.45 + vn(d * 3, k, seed) * 0.25;
      const tri = Math.abs(2 * (q - Math.floor(q)) - 1);
      const t = 1 - d;
      z = Math.max(z, m.h * Math.pow(t, m.p ?? 1.25) * (1 - 0.5 * tri * Math.min(1, d * 2.2)));
    }
    return z + 1.2 * vn(i / 9, j / 9, seed + 3);
  };
}
/** Sand with fine wind ripples. */
export const sandy = (c: string): FieldOpts['col'] => {
  const t = [0.93, 0.97, 1, 1.04].map((f) => shade(c, f));
  return (i, j, z) => {
    const r = (i * 0.8 + j * 1.5 + z * 0.35 + vn(i / 6, j / 6, 4) * 7) % 2.4;
    return r < 0.5 ? t[0] : r > 2 ? t[3] : t[1 + (at(i * 2, j * 2 + z) & 1)];
  };
};
/** Rock wall along the back edge: height h(i), its foot at j = e(i), nearly sheer. */
export function cliff(h: (i: number) => number, e: (i: number) => number, seed: number, batter = 7, rough = 1) {
  return (i: number, j: number): number => {
    const foot = e(i) + (fbm(i / 5, seed, seed, 2) - 0.5) * 5 * rough;
    const t = (foot - j) / batter;
    if (t <= 0) return 0;
    const top = h(i) * (0.92 + 0.16 * fbm(i / 7, j / 7, seed + 1));
    return top * (t >= 1 ? 1 : Math.pow(t, 0.42)) * (1 - 0.1 * rough * vn(i / 1.8, j / 3, seed + 2));
  };
}
interface Skin {
  rock: string;
  /** Vegetation and the height it climbs to. */
  green?: string;
  greenTop?: number;
  /** Snow colour line. */
  snow?: number;
  /** Bedding planes: 1 = even beds, 2 = dipping beds of uneven thickness that fade in and out. */
  strata?: number;
  /** How far steep ground pushes the snow line up. */
  shed?: number;
  floor?: string;
}
/** Uneven beds: per px of height the tone of the bed there, -1 on the parting under it. */
const BEDS = new Int8Array(512);
for (let z = 0, k = 0; z < 512; k++) {
  const n = 3 + (h2(k, 17) % 5) + (h2(k, 18) % 4 === 0 ? 7 : 0);
  for (let m = 0; m < n && z < 512; m++) BEDS[z++] = m === 0 && k % 3 !== 1 ? -1 : 1 + (h2(k, 19) % 3);
}
/** Colour of a mountain side: vegetation, scree and strata, broken snow on the gentler faces. */
export function rocky(o: Skin): FieldOpts['col'] {
  const r = [0.8, 0.9, 1, 1.07, 1.14].map((f) => shade(o.rock, f));
  const gr = o.green ?? '#5f7a3e';
  const g = [0.74, 0.88, 1, 1.12].map((f) => shade(gr, f));
  const sn = ['#dfe8f0', '#eef3f8', '#fbfcfe'];
  return (i, j, z, sl) => {
    if (z < 0.8 && o.floor) return shade(o.floor, 0.96 + ((h2(i >> 1, j >> 1, 5) % 3) * 0.04));
    const n = vn(i / 3.1 + z / 17, j / 3.1 - z / 23, 4);
    if (o.snow !== undefined) {
      const s0 = z - o.snow + (n - 0.5) * 46 - Math.max(0, sl - 2.2) * (o.shed ?? 9);
      if (s0 > 0) return s0 < 5 && at(i * 2, z) & 1 ? r[3] : sn[Math.min(2, (n * 3) | 0)];
    }
    if (o.green && z < (o.greenTop ?? 1e9) + (n - 0.5) * 34 - Math.max(0, sl - 2.6) * 10) return g[at(i * 3, j * 3 + z) % 7 === 0 ? 3 : Math.min(3, (vn(i / 1.7 + z / 11, j / 1.7 - z / 4.5, 8) * 4) | 0)];
    if (o.strata === 2) {
      const b = BEDS[(z + 60 + (i - j) * 0.16 + vn(i / 12, j / 12, 6) * 34 + n * 5) & 511];
      const p = vn(i / 5 + z / 14, j / 5 - z / 19, 11); // where the bedding shows and where it is weathered away
      if (p < 0.42) return r[Math.min(4, (n * 0.6 + p) * 4.6 | 0)];
      return b < 0 ? r[p > 0.68 ? 0 : 1] : r[Math.min(4, b + (n > 0.62 ? 1 : 0))];
    }
    if (o.strata) {
      const b = (z + vn(i / 9, j / 9, 6) * 14) / 7;
      const q = b - Math.floor(b);
      if (q < 0.16) return r[0];
      return r[1 + (at(Math.floor(b), 3) % 3) + (q > 0.8 && n > 0.5 ? 1 : 0)];
    }
    return r[Math.min(4, (fbm(i / 2.1 + 3 + z / 19, j / 2.1 + z / 6, 9, 2) * 6 - 0.4) | 0)] ?? r[2];
  };
}
/** Mountains along both back edges of the room, falling to the floor about 26 steps in. */
export function backRange(s: Sc, c: string, h: number, snow = 0, pow = 1.2, jag = 12, seed = 1, o: Partial<Skin> = {}) {
  const pk: Peak[] = [];
  for (let k = 0; k < 6; k++) {
    pk.push({ i: 6 + k * 24, j: -2, r: 27, h: (h - k * h * 0.075) * (0.86 + (h2(k, seed, 3) % 24) / 100), p: pow });
    if (k && k < 5) pk.push({ i: -2, j: k * 17, r: 23, h: (h * 0.9 - k * h * 0.13) * (0.86 + (h2(k, seed, 4) % 24) / 100), p: pow });
  }
  const H = massif(pk, seed, 0.3 + jag / 60);
  const [r, g, b] = [hx(c) >> 16, (hx(c) >> 8) & 255, hx(c) & 255];
  const leafy = g > r && g > b + 8;
  const skin: Skin = leafy ? { rock: '#7d786c', green: c, greenTop: 1e3, ...o } : { rock: c, green: '#66784a', greenTop: h * 0.16, strata: r > b + 30 ? 1 : 0, ...o };
  if (snow > 0) skin.snow = h * (1 - snow * 0.9);
  field(s, 'range' + seed + c, { H, col: rocky(skin), cut: true, g: 0.75 });
}
/** A free-standing limestone tower: sheer ribbed sides, streaked rock, jungle on the crown and ledges. */
interface TowerOpts {
  rock?: string;
  green?: string | null;
  /** Radius along j relative to i. */
  sq?: number;
  /** Rust and black drip stains. */
  streak?: boolean;
  /** Shape of the flank: small = vertical walls, 1 = cone. */
  flank?: number;
  seed?: number;
  bare?: number;
}
export function tower(s: Sc, i: number, j: number, r: number, h: number, o: TowerOpts = {}) {
  const { rock = '#a8a294', green = '#3f7a32', sq = 1, streak = false, flank = 0.32, seed = 1, bare = 0.8 } = o;
  const key = ['tower', r, h, rock, green, sq, streak, flank, seed, bare].join();
  const rj = r * sq;
  const F = shared(key, () => {
    const tones = [0.72, 0.84, 0.94, 1.02, 1.1].map((f) => shade(rock, f));
    const leaf = green ? [0.7, 0.86, 1, 1.16].map((f) => shade(green, f)) : [];
    const e = r * 0.25 + 1;
    return bakeField({
      i0: -r - e, j0: -rj - e, a: 2 * (r + e), b: 2 * (rj + e), cut: true, con: 0.5, g: r < 5 ? 0.25 : 0.5,
      H: (u, v) => {
        const an = Math.atan2(v / rj, u / r);
        const d = Math.hypot(u / r, v / rj) * (1 + 0.42 * (vn(an * 1.9 + 11, seed * 3.3, seed) - 0.5) + 0.2 * (vn(an * 5 + 31, seed, seed + 2) - 0.5));
        if (d >= 1) return -4;
        const t = 1 - d;
        return h * Math.pow(t, flank) * (0.86 + 0.28 * fbm(u / 3.3 + seed, v / 3.3, seed, 2));
      },
      col: (u, v, z, sl, top) => {
        const n = vn(u / 1.3 + 7, v / 1.3 + z / 26, seed);
        if (green && (z > h * bare + (n - 0.5) * h * 0.4 || (sl < 5 && top - z < 3 && z > h * 0.12) || z < 2 + n * 5 || (vn(u / 2, z / 9, seed + 5) > 0.72 && n > 0.4))) return leaf[at(u * 4, v * 4 + z * 2) % 6 === 0 ? 3 : Math.min(3, (vn(u / 1.1 + 5, z / 3.4 + v, 3) * 4) | 0)];
        const w = vn((u - v) / 1.2, seed + z / 60, seed + 3);
        if (streak && w > 0.66 && z < h * 0.86) return w > 0.8 ? '#8a5c3a' : shade('#c98a55', 0.9 + n * 0.2);
        if (streak && w < 0.2) return '#6a6256';
        if ((z + vn(u / 4, v / 4, 2) * 16) % 17 < 0.7 && n > 0.45) return tones[0];
        return tones[Math.min(4, ((vn((u - v) / 1.1, z / 13 + seed, seed + 1) * 0.55 + vn((u - v) / 3 + z / 22, z / 7, seed + 6) * 0.5) * 5) | 0)];
      },
    });
  });
  const q = s.q(i, j);
  blit(s.ctx, F, q.x, q.y);
}

// ================================================================= ground

/** Paint floor steps of a rectangle with a per-step colour (null = skip). */
export function cells(s: Sc, i0: number, j0: number, a: number, b: number, col: Col, z = 0) {
  const k0 = Math.max(0, i0);
  const l0 = Math.max(0, j0);
  const k1 = Math.min(SA, i0 + a);
  const l1 = Math.min(SB, j0 + b);
  if (k1 <= k0 || l1 <= l0) return;
  const x0 = 4 * (k0 - l1);
  const x1 = 4 * (k1 - l0);
  const y0 = 2 * (k0 + l0);
  const y1 = 2 * (k1 + l1);
  const buf = new Buf(x0, y0, x1, y1);
  const w = l1 - l0;
  const memo: (number | undefined)[] = new Array((k1 - k0) * w);
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const t = (y + 0.5) / 2;
      const D = (x + 0.5) / 4;
      const k = Math.floor((t + D) / 2);
      const l = Math.floor((t - D) / 2);
      if (k < k0 || l < l0 || k >= k1 || l >= l1) continue;
      const m = (k - k0) * w + l - l0;
      let c = memo[m];
      if (c === undefined) {
        const v = col(k, l);
        c = memo[m] = v ? hx(v) + (v.length > 7 ? 0x1000000 * (1 + v.charCodeAt(7) - 48) : 0) : -1;
      }
      if (c < 0) continue;
      if (c > 0xffffff) {
        // water: level broken glints, sliding with the frame
        const f = (c >> 24) - 1;
        const r = at(y, 7);
        const g = at(Math.floor((x + f * 3 + r) / (7 + (r % 11))), y);
        buf.d[(y - y0) * buf.w + x - x0] = lit(c & 0xffffff, g < 9 ? 1.5 : g < 30 ? 1.18 : g > 226 ? 0.88 : 1);
        continue;
      }
      buf.d[(y - y0) * buf.w + x - x0] = lit(c, 1 + ((at(x, y) % 5) - 2) * 0.014);
    }
  blit(s.ctx, buf.bake(), s.gx, s.gy - z);
}
/** Elliptical floor region; col gets the normalised distance from the centre (0..1). */
export function area(s: Sc, ci: number, cj: number, ri: number, rj: number, col: (k: number, l: number, d: number) => string | null, wob = 0, z = 0) {
  cells(s, R(ci - ri - wob * 3 - 1), R(cj - rj - wob * 3 - 1), R(2 * (ri + wob * 3)) + 3, R(2 * (rj + wob * 3)) + 3, (k, l) => {
    const d = shoreD(k, l, ci, cj, ri, rj, wob);
    return d < 1 ? col(k, l, d) : null;
  }, z);
}
/** Normalised distance from the middle of a wobbly pond. */
export const shoreD = (k: number, l: number, ci: number, cj: number, ri: number, rj: number, wob = 0) =>
  Math.sqrt(((k - ci) / ri) ** 2 + ((l - cj) / rj) ** 2) + (wob ? (fbm(k / 9, l / 9, 3) - 0.5) * wob * 0.09 : 0);
/** Ground colour: broad soft patches, a few specks. */
export const nz = (c: string, k: number, l: number) => {
  const h = h2(k, l, 77) % 23;
  if (h === 0) return shade(c, 1.14);
  if (h === 1) return shade(c, 0.86);
  const n = fbm(k / 7, l / 7, 5, 2);
  return n > 0.62 ? shade(c, 1.05) : n < 0.36 ? shade(c, 0.93) : h < 5 ? shade(c, 0.97) : c;
};
/** Turf: blades and tufts in several greens. */
export const turf = (c: string, k: number, l: number) => {
  const h = h2(k, l, 31) % 9;
  const n = fbm(k / 9, l / 9, 12, 2);
  return shade(c, (n > 0.6 ? 1.06 : n < 0.38 ? 0.9 : 1) * (h === 0 ? 0.86 : h === 1 ? 1.1 : 1));
};
/** Paving with joints; w x h steps per slab. */
export const pave = (c: string, k: number, l: number, w = 4, h = 4) => {
  if (k % w === 0 || l % h === 0) return shade(c, 0.88);
  const t = h2(Math.floor(k / w), Math.floor(l / h), 9) % 7;
  return shade(c, t === 0 ? 0.93 : t === 1 ? 1.07 : t === 2 ? 0.97 : 1);
};
/** Water: slow colour drift; the trailing frame digit makes cells() add moving glints per pixel. */
export const wat = (c: string, k: number, l: number, f: number) => {
  const n = vn(k / 10, l / 10, 6);
  return shade(c, n > 0.66 ? 1.07 : n > 0.5 ? 1.03 : n < 0.32 ? 0.93 : 1) + (f % 8);
};
/** Water lying at height z inside a terrain: only the cells the terrain leaves visible. */
export function pool(s: Sc, key: string, Z: (i: number, j: number) => number, z: number, col: Col) {
  const seen = s.keep('pool:' + key, () => {
    const m = new Uint8Array(SA * SB);
    for (let k = 0; k < SA; k++)
      for (let l = 0; l < SB; l++) {
        let ok = 1;
        for (let u = 0.5; u < 40 && ok; u += 0.5) {
          if (k + u >= SA || l + u >= SB) break;
          if (Z(k + u, l + u) - 2 * u > z + 0.5) ok = 0;
        }
        m[k * SB + l] = ok;
      }
    return m;
  });
  cells(s, 0, 0, SA, SB, (k, l) => (seen[k * SB + l] ? col(k, l) : null), z);
}
/** Shadow a block of height h throws on the floor (light comes from +i). */
export function shadow(s: Sc, i: number, j: number, a: number, b: number, h: number, alpha = 0.24, z = 0) {
  const len = Math.min(26, h / 3.6);
  const p = [s.q(i, j, z), s.q(i, j + b, z), s.q(i + a, j + b, z), s.q(i - len, j + b - 1, z), s.q(i - len, j, z)];
  poly(s.ctx, [[p[4].x, p[4].y], [p[0].x, p[0].y], [p[1].x, p[1].y], [p[3].x, p[3].y]], `rgba(24,22,40,${alpha})`);
}
/** Soft round contact shadow under a tree or rock. */
export const spot = (ctx: C2, x: number, y: number, r: number, a = 0.2) => ell(ctx, x - r * 0.35, y, r, r * 0.45, `rgba(20,24,30,${a})`);

/** Colour of a wall point: u steps along the face, z px up, len = face length, face 0 = +Y, 1 = +X. */
export type Paint = (u: number, z: number, len: number, face: 0 | 1) => string | null;
export type Mat = (u: number, z: number) => string;

/** Dressed stone in courses. */
export function ashlar(c: string, seed = 1, ch = 3, bl = 3.4): Mat {
  const t = [0.9, 0.95, 1, 1, 1.04, 1.08].map((f) => shade(c, f));
  const jt = shade(c, 0.8);
  return (u, z) => {
    const r = Math.floor(z / ch);
    if (z - r * ch < 0.5) return jt;
    const x = u + (r % 2) * bl * 0.5 + (at(r, seed) % 3) * 0.4;
    const b = Math.floor(x / bl);
    return x - b * bl < 0.25 ? jt : t[at(b + seed * 5, r) % 6];
  };
}
export function brick(c: string, seed = 1): Mat {
  const t = [0.86, 0.94, 1, 1.05, 1.1].map((f) => shade(c, f));
  const jt = shade(c, 0.78);
  return (u, z) => {
    const r = Math.floor(z / 1.5);
    if (z - r * 1.5 < 0.5) return t[1 + (at(r, seed) & 1)];
    const x = u + (r % 2) * 0.75;
    const b = Math.floor(x / 1.5);
    return x - b * 1.5 < 0.25 ? jt : t[at(b, r + seed * 7) % 5];
  };
}
/** Limewash or render: soft patches, rain streaks, damp at the foot. */
export function plaster(c: string, seed = 1): Mat {
  const t = [0.9, 0.96, 1, 1.04].map((f) => shade(c, f));
  return (u, z) => {
    if (z < 2.5 + vn(u, seed, 3) * 3) return t[at(u * 2, z) & 1];
    const n = vn(u / 2.4 + seed * 9, z / 7, 2);
    if (vn(u * 1.6, seed + z / 40, 7) > 0.84) return t[1];
    return n > 0.68 ? t[3] : n < 0.28 ? t[1] : t[2];
  };
}
export function planks(c: string, w = 0.9, seed = 1): Mat {
  const t = [0.86, 0.94, 1, 1.07].map((f) => shade(c, f));
  const jt = shade(c, 0.66);
  return (u, z) => {
    const b = Math.floor(u / w);
    return u - b * w < 0.25 ? jt : t[at(b, seed + Math.floor(z / 9)) % 4];
  };
}
/** Sun-dried earth: hand-smoothed, cracked, straw flecks. */
export function mud(c: string, seed = 1): Mat {
  const t = [0.86, 0.94, 1, 1.05, 1.12].map((f) => shade(c, f));
  return (u, z) => {
    if (vn(u * 1.3 + seed, z / 3.2, 5) > 0.86) return t[0];
    const h = at(u * 4, z * 2) % 29;
    return h === 0 ? t[4] : h === 1 ? t[0] : t[1 + ((vn(u / 2 + seed, z / 6, 9) * 3) | 0)];
  };
}

/** Offset from the centre of the nearest bay when a face is divided into equal bays about `step` wide. */
export function bay(u: number, len: number, step: number): number {
  const n = Math.max(1, Math.round(len / step));
  const w = len / n;
  return u - (Math.min(n - 1, Math.floor(u / w)) + 0.5) * w;
}
/** Is (du, z) inside an opening of half width w, sill zb, springing zs? 0 square, 1 round, 2 pointed, 3 horseshoe. */
export function opening(du: number, z: number, w: number, zb: number, zs: number, kind = 0): boolean {
  const d = Math.abs(du);
  if (z < zb) return false;
  if (z < zs) return d < w;
  if (kind === 0) return false;
  const v = (z - zs) / (w * 2.3);
  if (kind === 1) return (d / w) ** 2 + v * v < 1;
  if (kind === 2) return v < 1.35 && d < w * (1 - (v / 1.35) ** 1.7);
  return (d / (w * 1.12)) ** 2 + ((v - 0.25) / 1) ** 2 < 1;
}
interface Facade {
  mat: Mat;
  /** Distance between window axes, and window rows as [sill, head]. */
  step?: number;
  rows?: [number, number][];
  /** Half width of a window. */
  w?: number;
  kind?: number;
  glass?: string;
  frame?: string;
  shutter?: string;
  /** Door in the middle of the face: [half width, height, colour, kind]. */
  door?: [number, number, string, number?];
  doorFace?: 0 | 1 | 2;
  /** Plinth and cornice: [height, colour]. */
  base?: [number, string];
  cornice?: [number, string];
  /** Shade cast by the eaves, px from the top. */
  eave?: number;
  /** String courses at these heights. */
  belts?: number[];
  /** Pilasters of this colour between the bays. */
  pil?: string;
  h: number;
}
/** Facade painter: material, plinth, bays of framed windows, door, cornice, eave shade. */
export function facade(o: Facade): Paint {
  const { mat, step = 4, rows = [], w = 0.7, kind = 0, glass = '#38414c', frame = null, shutter = null, base, cornice, eave = 0, belts = [], pil, h } = o;
  return (u, z, len, face) => {
    let c: string;
    const du = bay(u, len, step);
    const dc = u - len / 2;
    const d = o.door && (o.doorFace ?? 0) !== 2 && (o.doorFace ?? 0) === face ? o.door : o.door && o.doorFace === 2 ? o.door : null;
    if (d && opening(dc, z, d[0], 0, d[1], d[3] ?? 0)) c = Math.abs(dc) < 0.13 ? shade(d[2], 0.6) : z > d[1] - 1 ? shade(d[2], 0.75) : d[2];
    else if (d && opening(dc, z, d[0] + 0.45, 0, d[1] + 1, d[3] ?? 0)) c = frame ?? shade(mat(u, z), 0.85);
    else if (base && z < base[0]) c = z > base[0] - 0.6 ? shade(base[1], 1.12) : base[1];
    else if (cornice && z > h - cornice[0]) c = z > h - 0.6 ? shade(cornice[1], 1.12) : z < h - cornice[0] + 0.6 ? shade(cornice[1], 0.78) : cornice[1];
    else {
      c = mat(u, z);
      for (const b of belts) if (Math.abs(z - b) < 0.6) c = z > b ? shade(c, 1.12) : shade(c, 0.8);
      if (pil && Math.abs(Math.abs(du) - len / Math.max(1, Math.round(len / step)) / 2) < 0.4) c = pil;
      for (const [a, b] of rows) {
        if (z < a - 1.2 || z > b + w * 3.2 + 1) continue;
        if (opening(du, z, w, a, b, kind)) {
          c = z > b - 0.9 && kind === 0 ? shade(glass, 0.62) : Math.abs(du) < 0.14 && w > 0.55 ? (frame ?? shade(glass, 1.5)) : du > w * 0.35 && z < (a + b) / 2 + 0.6 ? shade(glass, 1.22) : glass;
          break;
        }
        if (frame && opening(du, z, w + 0.3, a - 0.8, b + 0.6, kind)) {
          c = z < a ? shade(frame, 1.1) : frame;
          break;
        }
        if (shutter && z >= a && z < b && Math.abs(du) < w * 2.1 + 0.2) {
          c = Math.floor(z * 2) % 3 === 0 ? shade(shutter, 0.78) : shutter;
          break;
        }
      }
    }
    if (eave && z > h - eave) c = shade(c, z > h - eave * 0.5 ? 0.62 : 0.8);
    return c;
  };
}
/** Block with painted faces. `top` is a colour, a painter over the top face, or null for an open top. */
export function block(s: { ctx: C2; gx: number; gy: number }, i: number, j: number, z: number, a: number, b: number, h: number, paint: Paint, top: string | ((u: number, v: number) => string | null) | null = null, tone: [number, number] = [0.74, 0.96]) {
  const xa = Math.round(-4 * b);
  const xb = Math.round(4 * a);
  const y0 = Math.round(-2 * h);
  const y1 = Math.round(2 * (a + b));
  const buf = new Buf(xa, y0, xb, y1);
  const corner = 2 * (a - b);
  const th = typeof top === 'string' ? hx(top) : -1;
  for (let xf = xa; xf < xb; xf++) {
    const x = (xf + 0.5) / 2;
    const left = x < corner;
    const u = left ? x / 2 + b : a - x / 2;
    const foot = left ? u + b : a + u;
    const len = left ? a : b;
    const yb = Math.round(foot * 2);
    const yt = Math.round((foot - h) * 2);
    const f0 = left ? tone[0] : tone[1];
    for (let y = Math.max(yt, y0); y < yb; y++) {
      const zz = foot - (y + 0.5) / 2;
      const c = paint(clamp(u, 0.001, len - 0.001), clamp(zz, 0, h - 0.01), len, left ? 0 : 1);
      if (!c) continue;
      const f = zz < 1 ? f0 * 0.86 : !left && u > b - 0.2 ? f0 * 1.06 : f0;
      buf.d[(y - y0) * buf.w + xf - xa] = lit(hx(c), f);
    }
    if (top) {
      const back = Math.abs(x) / 2 - h;
      for (let y = Math.max(y0, Math.round(back * 2)); y < yt; y++) {
        const t = (y + 0.5) / 2 + h;
        let c = th;
        if (typeof top === 'function') {
          const v = top((t + x / 2) / 2, (t - x / 2) / 2);
          if (!v) continue;
          c = hx(v);
        }
        buf.d[(y - y0) * buf.w + xf - xa] = lit(c, 1 + ((at(xf, y) % 5) - 2) * 0.012);
      }
    }
  }
  const q = P(s.gx, s.gy, i, j, z);
  blit(s.ctx, buf.bake(), q.x, q.y);
}
/** Crenellated parapet standing on both visible edges of a block top. */
export function merlons(s: Sc, i: number, j: number, z: number, a: number, b: number, c: string, h = 3, step = 2, gap = 0.5) {
  block(s, i, j, z, a, b, h, (u, zz) => ((u % step) / step < 1 - gap || zz < h * 0.3 ? (zz > h - 0.6 ? shade(c, 1.12) : c) : null));
}

// ================================================================= roofs

interface RoofOpts {
  /** hip, gable (ridge along the long side) or xie: hipped skirt under a gable, the East Asian hall roof. */
  kind?: 'hip' | 'gable' | 'xie';
  /** Ridge and hip colour. */
  ridge?: string;
  /** Colour of the gable wall. */
  gable?: string;
  /** Rib pitch of the tiles in steps; 0 = plain sheet or thatch. */
  rib?: number;
  /** Force the ridge along i ('i') or j ('j'). */
  along?: 'i' | 'j';
  sag?: number;
  /** Border of another colour along the eaves. */
  hem?: string;
}
/** Tiled roof over a footprint: concave slope, lifted corners (curl), ribs, courses and ridges. */
function hipRoof(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, c: string, curl = 3, o: RoofOpts = {}) {
  const { kind = curl >= 3 && Math.min(a, b) > 9 && Math.abs(a - b) > 1 ? 'xie' : 'hip', ridge = shade(c, 0.72), gable = shade(c, 0.8), rib = 0.9, sag = curl ? 0.5 : 0.1, hem } = o;
  const ax = o.along ?? (a >= b ? 'i' : 'j');
  const F = shared(['roof', a, b, h, c, curl, kind, ridge, gable, rib, ax, sag, hem].join(), () => {
    const hw = (ax === 'i' ? b : a) / 2;
    const th = 1.4;
    const e = hw * 0.42;
    const near = (u: number, v: number): [number, number] => {
      const x = Math.min(u, a - u);
      const y = Math.min(v, b - v);
      return ax === 'i' ? [x, y] : [y, x];
    };
    const D = (en: number, sd: number) => (kind === 'gable' ? sd : kind === 'hip' ? Math.min(en, sd) : en < e ? Math.min(en, sd) : sd) / hw;
    const tone = [0.68, 0.84, 1, 1.1].map((f) => shade(c, f));
    return bakeField({
      i0: 0, j0: 0, a, b, con: 0.5, g: Math.min(a, b) < 12 ? 0.25 : 0.5, grain: 0.02,
      H: (u, v) => {
        const [en, sd] = near(u, v);
        const d = clamp(D(en, sd));
        const cr = curl ? curl * 0.9 * Math.max(0, 1 - en / (hw * 0.9)) ** 2 * Math.max(0, 1 - sd / (hw * 0.9)) ** 2 : 0;
        return th + h * (d * (1 - sag) + d * d * sag) + cr;
      },
      col: (u, v, zz, _sl, top) => {
        const [en, sd] = near(u, v);
        const edge = Math.min(kind === 'gable' ? sd : Math.min(en, sd), 9);
        if (top - zz > 1.6) {
          // eave board, or the gable wall between the two slopes
          if (zz < th + 0.4 || edge > 0.6) return kind !== 'hip' && sd > 0.7 && zz > th ? (Math.abs(top - zz) < 2.6 ? ridge : gable) : shade(c, 0.5);
        }
        if (zz < th - 0.3) return shade(c, Math.floor((u + v) * 1.5) % 2 ? 0.46 : 0.62);
        if (hw - sd < 0.45) return shade(ridge, 1.08);
        const onEnd = kind !== 'gable' && en < sd && (kind === 'hip' || en < e);
        if (kind !== 'gable' && Math.abs(en - sd) < 0.4 && (kind === 'hip' || en < e)) return ridge;
        if (kind === 'xie' && !onEnd && en >= e && en < e + 0.6) return ridge;
        if (hem && edge < Math.max(1.2, hw * 0.16)) return hem;
        if (!rib) return tone[1 + (at(u * 3, v * 3) % 3)];
        const along = (ax === 'i') === onEnd ? v : u;
        const down = onEnd ? en : sd;
        const q = along / rib - Math.floor(along / rib);
        if (edge < 0.5) return q < 0.5 ? tone[3] : tone[0];
        const row = down / 1.1;
        if (row - Math.floor(row) < 0.2) return tone[1];
        return q < 0.34 ? tone[0] : q > 0.72 ? tone[3] : at(Math.floor(along / rib), Math.floor(row)) % 11 === 0 ? tone[1] : tone[2];
      },
    });
  });
  const q = P(gx, gy, i, j, z);
  blit(ctx, F, q.x, q.y);
}
export const roof = (s: Sc, i: number, j: number, z: number, a: number, b: number, h: number, c: string, o: RoofOpts & { curl?: number } = {}) =>
  hipRoof(s.ctx, s.gx, s.gy, i, j, z, a, b, h, c, o.curl ?? 0, { kind: 'gable', ...o });

/** Timber hall: stone sill, columns, latticed bays, painted beam and brackets, tiled roof with deep eaves. */
export function hall(s: Sc, i: number, j: number, z: number, a: number, b: number, h: number, wall: string, roofC: string, rh = 8, eave = 2, win = '#3d2b1f', post?: string, o: RoofOpts = {}) {
  const m = plaster(wall, a + b);
  const pc = post ?? shade(wall, 0.62);
  const lat = win || shade(wall, 0.5);
  const beam = shade(pc, 1.12);
  block(s, i, j, z, a, b, h, (u, zz, len) => {
    if (zz < 1.5) return zz > 1 ? '#c9c2b2' : '#a49d8e';
    if (zz > h - 1.2) return shade(pc, 0.5);
    if (zz > h - 3) return Math.floor(u * 1.4) % 2 ? shade(beam, 0.9) : shade(pc, 0.62);
    const du = bay(u, len, 3.6);
    const half = len / Math.max(1, Math.round(len / 3.6)) / 2;
    if (Math.abs(du) > half - 0.32) return du > 0 ? pc : shade(pc, 1.18);
    if (zz > h - 4) return shade(pc, 0.8);
    if (h < 7) return m(u, zz);
    if (zz < 1.5 + (h - 4) * 0.34) return Math.abs(Math.abs(du) - half * 0.5) < 0.16 ? shade(pc, 0.7) : shade(pc, 0.88);
    if (zz > h - 5) return m(u, zz);
    return Math.floor(u * 4) % 2 === 0 || Math.floor(zz * 2) % 4 === 0 ? shade(lat, 0.72) : lat;
  }, shade(roofC, 0.5));
  hipRoof(s.ctx, s.gx, s.gy, i - eave, j - eave, z + h - 1, a + 2 * eave, b + 2 * eave, rh, roofC, 3, o);
}
/** Flat-roofed house: rendered walls, framed windows, a door, a parapet round a sunken roof. */
export function cube(s: Sc, i: number, j: number, z: number, a: number, b: number, h: number, wall: string, win = '#3d342a', parapet = true, o: Partial<Facade> = {}) {
  const seed = (i * 7 + j * 3) | 0;
  const rows: [number, number][] = [];
  for (let zz = h > 11 ? 3 : h * 0.35; zz + 3.2 < h - 1; zz += 7) rows.push([zz, zz + 3.6]);
  block(s, i, j, z, a, b, h, facade({
    mat: plaster(wall, seed), h, rows: win ? rows : [], step: 3.6, w: 0.62, glass: win, frame: shade(wall, 1.3), door: h > 7 ? [0.8, Math.min(6, h * 0.5), shade(win, 1.25)] : undefined,
    cornice: parapet ? [1, shade(wall, 1.1)] : undefined, ...o,
  }), (u, v) => (parapet && (u < 0.7 || v < 0.7 || u > a - 0.7 || v > b - 0.7) ? shade(wall, 1.18) : shade(wall, u < 1.6 || v < 1.4 ? 0.72 : 0.86)));
}
/** Gabled house, ridge along i. */
export function gableHouse(s: Sc, i: number, j: number, z: number, a: number, b: number, h: number, wall: string, roofC: string, win = '#3d342a', o: Partial<Facade> = {}) {
  const rows: [number, number][] = [];
  for (let zz = 3; zz + 3.6 < h; zz += 7) rows.push([zz, zz + 3.8]);
  block(s, i, j, z, a, b, h, facade({ mat: plaster(wall, i + j), h, rows, step: 4, glass: win, frame: shade(wall, 1.3), eave: 2, base: [1.4, shade(wall, 0.7)], ...o }));
  hipRoof(s.ctx, s.gx, s.gy, i - 0.8, j - 0.8, z + h - 1, a + 1.6, b + 1.6, Math.max(4, R(b * 0.6)), roofC, 0, { kind: 'gable', gable: shade(wall, 0.95), along: 'i' });
}

// ================================================================= solids with a real cross-section

type Shape = 'round' | 'oct' | 'sq';
interface SolidOpts {
  /** Half size along j relative to i (sq only). */
  sq?: number;
  /** Colour of ledges where the body steps in. */
  ledge?: string;
  rot?: number;
}
/**
 * Upright body on floor point (i, j): r(t) = half size in steps at height fraction t. `col` gets
 * u (round: azimuth 0..1; otherwise -1..1 across the facet), z px, t, and the facet number
 * (sq: 0 = +Y, 1 = +X).
 */
export function solid(s: { ctx: C2; gx: number; gy: number }, i: number, j: number, z: number, h: number, shape: Shape, r: (t: number) => number, col: (u: number, z: number, t: number, facet: number) => string | null, o: SolidOpts = {}) {
  const N = Math.max(2, Math.round(h * 2));
  const rs = new Float32Array(N + 1);
  let rm = 0;
  for (let k = 0; k <= N; k++) rm = Math.max(rm, (rs[k] = Math.max(0, r(k / N))));
  const sq = o.sq ?? 1;
  // unit outline facing the viewer: position, normal, facet coordinates
  const pts: [number, number, number, number, number, number][] = [];
  if (shape === 'sq') {
    const n = Math.ceil(rm * 8) + 1;
    const m = Math.ceil(rm * sq * 8) + 1;
    for (let k = 0; k <= n; k++) pts.push([-1 + (2 * k) / n, sq, 0, 1, -1 + (2 * k) / n, 0]);
    for (let k = 0; k <= m; k++) pts.push([1, (-1 + (2 * k) / m) * sq, 1, 0, -1 + (2 * k) / m, 1]);
  } else {
    const n = Math.ceil(rm * 2 * Math.PI * 4.5) + 8;
    const off = (o.rot ?? 0) * Math.PI * 2;
    for (let k = 0; k < n; k++) {
      const a = -Math.PI * 0.28 + (Math.PI * 1.06 * k) / n;
      if (shape === 'round') {
        if (Math.cos(a) + Math.sin(a) < -0.03) continue;
        pts.push([Math.cos(a), Math.sin(a), Math.cos(a), Math.sin(a), (a / (2 * Math.PI) + 1) % 1, 0]);
      } else {
        const w = Math.PI / 4;
        const f = Math.floor((a - off) / w);
        const mid = off + (f + 0.5) * w;
        const rr = Math.cos(w / 2) / Math.cos(a - mid);
        if (Math.cos(mid) + Math.sin(mid) < -0.05) continue;
        pts.push([Math.cos(a) * rr, Math.sin(a) * rr, Math.cos(mid), Math.sin(mid), Math.tan(a - mid) / Math.tan(w / 2), (f + 8) % 8]);
      }
    }
  }
  const ext = Math.ceil(4 * rm * (1 + sq)) + 4;
  const buf = new Buf(-ext, -N - Math.ceil(2 * rm * (1 + sq)) - 4, ext, Math.ceil(2 * rm * (1 + sq)) + 4);
  const lv = shape === 'sq' ? 0.24 : 0.3;
  let pr = rs[0];
  const disc = (r0: number, zf: number, c: string) => {
    const v = lit(hx(c), 1);
    const by = -zf;
    if (shape === 'sq') {
      for (let x = Math.ceil(-4 * r0 * sq - 4 * r0); x < 4 * r0 * (1 + sq); x++) {
        const D = (x + 0.5) / 4;
        const lo = Math.max(-2 * r0 - D, -2 * r0 * sq + D);
        const hi = Math.min(2 * r0 - D, 2 * r0 * sq + D);
        for (let y = Math.round(by + lo * 2); y < by + hi * 2; y++) buf.put(x, y, v);
      }
      return;
    }
    const R0 = r0 * (shape === 'oct' ? 0.97 : 1) * Math.SQRT2;
    for (let x = Math.ceil(-4 * R0); x < 4 * R0; x++) {
      const w = Math.sqrt(Math.max(0, 1 - ((x + 0.5) / (4 * R0)) ** 2)) * R0 * 2;
      for (let y = Math.round(by - w); y < by + w; y++) buf.put(x, y, v);
    }
  };
  for (let k = 0; k < N; k++) {
    const r0 = rs[k];
    const zz = k / 2;
    const t = k / N;
    if (pr - r0 > 0.22) disc(pr, k, o.ledge ?? shade(col(0.12, zz, t, 0) ?? '#888888', 1.06));
    if (r0 <= 0) {
      pr = r0;
      continue;
    }
    const sl = clamp((rs[Math.max(0, k - 2)] - rs[Math.min(N, k + 2)]) / ((Math.min(N, k + 2) - Math.max(0, k - 2)) / 2) * ZS, -1.5, 6);
    const ln = Math.sqrt(1 + sl * sl);
    const back = pr - r0 > 0.22 ? r0 : Math.max(pr, r0);
    for (const [di, dj, ni, nj, u, fc] of pts) {
      const c = col(u, zz, t, fc);
      if (!c) continue;
      const l = (0.56 * ni - 0.05 * nj + 0.82 * sl) / ln;
      const v = lit(hx(c), Math.round((0.76 + lv * l) / 0.045) * 0.045);
      const x = Math.floor(4 * (di - dj) * r0);
      const yt = Math.floor(2 * (di + dj) * r0) - k - 1;
      const yb = Math.ceil(2 * (di + dj) * back) - k + 1;
      for (let y = yt; y < yb; y++) buf.put(x, y, v);
    }
    pr = r0;
  }
  if (rs[N] > 0.15) disc(rs[N], N, o.ledge ?? shade(col(0.12, h - 0.5, 1, 0) ?? '#888888', 1.12));
  const q = P(s.gx, s.gy, i, j, z);
  blit(s.ctx, buf.bake(), q.x, q.y);
}
/** Dome or bulb on a floor point: bulge > 0 swells past the drum like an onion. */
export function cupola(s: { ctx: C2; gx: number; gy: number }, i: number, j: number, z: number, r: number, h: number, c: string, o: { ribs?: number; bulge?: number; tip?: string; alt?: string; pat?: (az: number, z: number, t: number) => string | null } = {}) {
  const { ribs = 0, bulge = 0, tip, alt } = o;
  const prof = (t: number) => (bulge ? r * (t < 0.3 ? 0.86 + bulge * Math.sin((t / 0.3) * Math.PI * 0.5) : (0.86 + bulge) * Math.cos(((t - 0.3) / 0.7) * Math.PI * 0.5) ** 0.82) : r * Math.sqrt(Math.max(0, 1 - t * t)));
  solid(s, i, j, z, h, 'round', prof, (az, zz, t) => {
    const p = o.pat?.(az, zz, t);
    if (p) return p;
    if (!ribs) return Math.floor(zz) % 5 === 0 ? shade(c, 0.95) : c;
    const q = (az * ribs) % 1;
    if (alt) return q < 0.5 ? c : alt;
    return q < 0.2 ? shade(c, 0.84) : q > 0.8 ? shade(c, 1.08) : c;
  });
  if (tip) finial(s, i, j, z + h, Math.max(4, r * 1.1), tip);
}
export function finial(s: { ctx: C2; gx: number; gy: number }, i: number, j: number, z: number, h: number, c = '#e0b030') {
  const q = P(s.gx, s.gy, i, j, z);
  px(s.ctx, q.x - 0.5, q.y - h, 1, h + 1, c);
  px(s.ctx, q.x - 1, q.y - h * 0.4, 2, 1.5, shade(c, 1.2));
  px(s.ctx, q.x - 1, q.y - h * 0.75, 2, 1, c);
}
/** Domed kiosk on four slim columns. */
export function chhatri(s: { ctx: C2; gx: number; gy: number }, i: number, j: number, z: number, r: number, c: string, dome = c, tip = '#d4af37') {
  const h = r * 3.4;
  for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as XY[]) {
    const q = P(s.gx, s.gy, i + u * r * 0.72, j + v * r * 0.72, z);
    px(s.ctx, q.x - 0.5, q.y - h, 1, h, u > 0 ? c : shade(c, 0.72));
  }
  solid(s, i, j, z + h, 1.5, 'sq', () => r * 1.2, () => shade(c, 0.95));
  cupola(s, i, j, z + h + 1.5, r * 0.95, r * 2.6, dome, { ribs: 12, tip });
}
/** Bell-shaped Thai/Burmese chedi, h tall, on floor point (i, j). */
export function chedi(s: { ctx: C2; gx: number; gy: number }, i: number, j: number, z: number, h: number, c: string, o: { tip?: string; oct?: boolean } = {}) {
  const k = h / 7.2;
  const prof = (t: number) =>
    t < 0.18 ? k * (1.55 - Math.floor(t / 0.036) * 0.1) : t < 0.23 ? k * 1.02 : t < 0.5 ? k * (1 - 0.62 * ((t - 0.23) / 0.27) ** 1.5) : t < 0.54 ? k * 0.44 : k * 0.34 * (1 - (t - 0.54) / 0.46) ** 1.1 + 0.12;
  solid(s, i, j, z, h, 'round', prof, (az, zz, t) => {
    const g = t > 0.88 ? (o.tip ?? shade(c, 1.2)) : c;
    if (t < 0.23) return Math.floor(az * 40) % 5 === 0 ? shade(g, 0.88) : g;
    if (t < 0.5) return Math.abs(t - 0.3) < 0.012 || Math.abs(t - 0.44) < 0.01 ? shade(g, 0.8) : (az * 24) % 1 < 0.1 ? shade(g, 0.94) : g;
    return Math.floor(zz / 1.5) % 2 ? shade(g, 0.8) : g;
  }, { ledge: shade(c, 1.12) });
}

// ================================================================= sculpture and special fronts

/** Limb of a carved or cast figure: from (x0, y0) to (x1, y1) px (y up), radii at both ends, depth toward the viewer, colour. */
export type Limb = [x0: number, y0: number, x1: number, y1: number, r0: number, r1: number, dep?: number, c?: string];
/** Rounded figure built from limbs, lit per pixel from the upper right; feet at (x, y). */
export function sculpt(ctx: C2, x: number, y: number, limbs: Limb[], c: string, k = 1, shear = 0) {
  const F = shared('sculpt' + c + k + '/' + shear + JSON.stringify(limbs), () => {
    let xa = 0;
    let xb = 0;
    let ya = 0;
    let yb = 0;
    for (const [x0, y0, x1, y1, r0, r1] of limbs) {
      const r = Math.max(r0, r1) + 1;
      xa = Math.min(xa, x0 - r, x1 - r);
      xb = Math.max(xb, x0 + r, x1 + r);
      ya = Math.min(ya, y0 - r - shear * Math.max(x0, x1) - shear * r, y1 - r - shear * Math.max(x0, x1) - shear * r);
      yb = Math.max(yb, y0 + r - shear * (Math.min(x0, x1) - r), y1 + r - shear * (Math.min(x0, x1) - r));
    }
    const buf = new Buf(Math.floor(xa * 2 * k), Math.floor(-yb * 2 * k), Math.ceil(xb * 2 * k), Math.ceil(-ya * 2 * k));
    const X0 = Math.floor(xa * 2 * k);
    const Y0 = Math.floor(-yb * 2 * k);
    const best = new Float64Array(buf.w * buf.h).fill(-1e9);
    const sum = new Float64Array(buf.w * buf.h);
    const wt = new Float64Array(buf.w * buf.h);
    const tint = new Array<string>(buf.w * buf.h);
    // each limb only visits its own box: first the nearest surface, then the blended light on it
    for (const pass of [0, 1])
      for (const li of limbs) {
        const [x0, y0, x1, y1, r0, r1] = li;
        const dep = li[6] ?? 0;
        const c1 = li[7] ?? c;
        const m = Math.max(r0, r1);
        const dx = x1 - x0;
        const dy = y1 - y0;
        const len = dx * dx + dy * dy || 1;
        const ua = Math.max(0, Math.floor((Math.min(x0, x1) - m) * 2 * k) - X0);
        const ub = Math.min(buf.w, Math.ceil((Math.max(x0, x1) + m) * 2 * k) - X0);
        for (let a = ua; a < ub; a++) {
          const u = (a + X0 + 0.5) / 2 / k;
          const lift = shear * u;
          const va = Math.max(0, Math.floor((lift - Math.max(y0, y1) - m) * 2 * k) - Y0);
          const vb = Math.min(buf.h, Math.ceil((lift - Math.min(y0, y1) + m) * 2 * k) - Y0);
          for (let b = va; b < vb; b++) {
            const v = lift - (b + Y0 + 0.5) / 2 / k;
            const t = clamp(((u - x0) * dx + (v - y0) * dy) / len);
            const r = r0 + (r1 - r0) * t;
            const nx = (u - x0 - dx * t) / r;
            const ny = (v - y0 - dy * t) / r;
            const d = nx * nx + ny * ny;
            if (d >= 1) continue;
            const nz0 = Math.sqrt(1 - d);
            const z = dep + nz0 * r;
            const q = b * buf.w + a;
            if (pass) {
              // limbs at nearly the same depth melt into each other instead of meeting in a crease
              const w = Math.exp((z - best[q]) / 1.1);
              sum[q] += w * (0.5 * nx + 0.5 * ny + 0.5 * nz0);
              wt[q] += w;
            } else if (z > best[q]) {
              best[q] = z;
              tint[q] = c1;
            }
          }
        }
      }
    for (let q = 0; q < wt.length; q++) if (wt[q]) buf.d[q] = lit(hx(tint[q]), Math.round((0.66 + 0.55 * (sum[q] / wt[q])) / 0.06) * 0.06);
    return buf.bake();
  });
  blit(ctx, F, x, y);
}
/** Wall painter cut along an outline: nothing is drawn above top(u) px. */
export const cutTop = (paint: Paint, top: (u: number, len: number) => number, coping?: string): Paint => (u, z, len, face) => {
  const t = top(u, len);
  return z > t ? null : coping && z > t - 1 ? coping : paint(u, z, len, face);
};
/** Blocks of clear ice with a light burning inside. */
export function iceMat(c: string, seed = 1): Mat {
  const t = [0.86, 1, 1.14, 1.26].map((f) => shade(c, f));
  return (u, z) => {
    const r = Math.floor(z / 2.5);
    const x = u + (r % 2) * 0.9;
    const b = Math.floor(x / 1.8);
    if (z - r * 2.5 < 0.5 || x - b * 1.8 < 0.25) return '#f2fbff';
    const g = vn(u / 2.2 + seed, z / 8, 6);
    return t[g > 0.72 ? 3 : g > 0.45 ? 2 : at(b + seed, r) % 3 ? 1 : 0];
  };
}
/** Low mound of sand blown against a wall. */
export function drift(s: Sc, i: number, j: number, ri: number, rj: number, h: number, c: string, z = 0) {
  const g: Sc = z ? { ...s, gy: s.gy - z } : s;
  field(g, 'drift' + [i, j, ri, rj, h].join(), {
    i0: i - ri, j0: j - rj, a: ri * 2, b: rj * 2, cut: true,
    H: (u, v) => h * (1 - Math.hypot((u - i) / ri, (v - j) / rj) - 0.12 * vn(u / 2, v / 2, 3)) * (1 + 0.2 * vn(u / 5, v / 5, 8)),
    col: sandy(c),
  });
}

// ================================================================= small East Asian works

interface PagodaOpts {
  /** Body height of the first storey and of a skirt roof, px. */
  h?: number;
  rh?: number;
  /** Size of each storey relative to the one below. */
  taper?: number;
  shape?: 'oct' | 'sq';
  /** How far the eaves reach past the wall, steps. */
  over?: number;
  win?: string;
  trim?: string;
  tip?: string;
}
/** Storeyed pagoda: walls with bays, a tiled skirt roof on every floor, a spire. Returns the top height. */
export function pagoda(s: Sc, i: number, j: number, z: number, n: number, r0: number, wall: string, roofC: string, o: PagodaOpts = {}): number {
  const { h = 8, rh = 4, taper = 0.9, shape = 'oct', over = 2, win = '#3a2a20', trim = shade(wall, 0.62), tip = '#d4af37' } = o;
  const rot = shape === 'oct' ? 0 : undefined;
  let r = r0;
  for (let k = 0; k < n; k++) {
    const hh = Math.max(4, h * taper ** (k * 0.8));
    const last = k === n - 1;
    const bays = Math.max(1, Math.round(r / (shape === 'sq' ? 1.8 : 3)));
    solid(s, i, j, z, hh, shape, () => r, (u, zz) => {
      const d = Math.abs((((u + 1) / 2) * bays) % 1 - 0.5);
      if (Math.abs(u) > 0.9 || d > 0.42) return trim;
      if (zz > hh - 1.6) return Math.floor((u + 1) * r * 1.6) % 2 ? shade(trim, 1.15) : shade(trim, 0.7);
      if (zz < 1.6 && k) return Math.floor((u + 1) * r * 2.4) % 2 ? shade(trim, 1.2) : shade(wall, 0.7);
      return d < 0.2 && zz > 1.4 && zz < hh - 2.2 ? win : wall;
    }, { rot });
    z += hh;
    const top = last ? 0.1 : (r * taper) / (r + over);
    const rr = last ? rh * 2.2 : rh;
    const e = r + over;
    solid(s, i, j, z - 0.5, rr, shape, (t) => e * (last ? (1 - t) ** 1.25 + 0.04 : 1 - (1 - top) * Math.min(1, t * 1.05) ** 0.75), (u, zz) =>
      Math.abs(u) > 0.93 ? shade(roofC, 0.7) : zz < 1 ? shade(roofC, 0.6) : Math.floor((u + 1) * e * 1.3 * (shape === 'sq' ? 1 : 0.5)) % 2 ? shade(roofC, 1.1) : shade(roofC, 0.86), { rot, ledge: shade(roofC, 0.5) });
    // lifted corners
    if (shape === 'sq') for (const [u, v] of [[-1, 1], [1, 1], [1, -1]] as XY[]) {
      const q = P(s.gx, s.gy, i + u * e, j + v * e, z);
      px(s.ctx, q.x - 0.5, q.y - 2, 1, 1.5, shade(roofC, 0.8));
    }
    z += last ? rr - 0.5 : rr - 0.8;
    r *= taper;
  }
  finial(s, i, j, z, 4 + n * 1.2, tip);
  return z;
}
/** Humped stone bridge across a stream, running along j from j0 to j1, w wide, over one arch. */
export function humpBridge(s: Sc, i: number, j0: number, j1: number, w: number, rise: number, c = '#bdb8ab') {
  const len = j1 - j0;
  const H = (v: number) => 1.5 + rise * Math.sin(clamp(v / len) * Math.PI) ** 0.9;
  const m = ashlar(c, 3, 2, 2.2);
  for (let v = 0; v < len; v += 0.5) {
    const a = s.q(i, j0 + v, H(v));
    const b = s.q(i + w, j0 + v, H(v));
    line(s.ctx, a.x, a.y, b.x, b.y, Math.floor(v * 2) % 3 === 0 ? shade(c, 0.9) : shade(c, 1.12), 1);
  }
  const rail = (at0: number) => block(s, i + at0, j0, 0, 0.6, len, rise + 6, (u, z, l) => {
    if (l < 1) return null;
    const t = H(u);
    if (z > t + 3) return null;
    if (z > t) return z > t + 2.2 || u % 1.8 < 0.6 ? shade(c, 1.14) : null;
    return at0 > 0 && opening(u - len / 2, z, len * 0.24, 0, 0.5 + rise * 0.1, 1) ? '#2a3836' : m(u, z);
  });
  rail(0);
  rail(w - 0.6);
}
/** Lotus leaves and flowers scattered on water where inside() holds. */
export function lotus(s: Sc, i0: number, j0: number, a: number, b: number, n: number, inside: (i: number, j: number) => boolean, bloom = '#ee9ab4') {
  for (let k = 0; k < n; k++) {
    const i = i0 + ((h2(k, 61) % 1000) / 1000) * a;
    const j = j0 + ((h2(k, 62) % 1000) / 1000) * b;
    if (!inside(i, j) || fbm(i / 6, j / 6, 12) < 0.44) continue;
    const q = s.q(i, j);
    const r = 1.4 + (k % 3) * 0.5;
    ell(s.ctx, q.x, q.y, r, r * 0.55, k % 4 ? '#5f9a50' : '#7db35e');
    px(s.ctx, q.x, q.y, 0.5, 0.5, '#3f7038');
    if (k % 7 === 0) {
      px(s.ctx, q.x - 0.5, q.y - 3, 1.5, 1.5, bloom);
      px(s.ctx, q.x, q.y - 3.5, 0.5, 1, '#fbe3ea');
      px(s.ctx, q.x, q.y - 1.5, 0.5, 1.5, '#4f8440');
    }
  }
}
export function bike(ctx: C2, x: number, y: number, c: string, hat?: string) {
  for (const d of [-3, 3]) {
    ell(ctx, x + d, y - 1.6 + d * 0.4, 1.7, 1.7, '#2a2a2e');
    ell(ctx, x + d, y - 1.6 + d * 0.4, 1, 1, '#9a9a9a');
  }
  line(ctx, x - 3, y - 2.8, x + 3, y - 0.8, '#b0302a', 0.5);
  person(ctx, x - 0.5, y - 1.5, c, '#e0b48a', hat);
}
/** Three-wheeler heading along +i. */
export function tuktuk(ctx: C2, x: number, y: number, c: string) {
  ell(ctx, x, y + 1, 8, 2.4, 'rgba(20,22,30,0.24)');
  cart(ctx, x, y + 1, 5.6, 3.4, 3, 1, (u, z, _l, face) => (z < 0.6 ? '#2a2a2c' : face && u > 1.2 && u < 2.2 && z > 1.4 ? '#fff0b8' : c), shade(c, 0.6));
  cart(ctx, x - 0.6, y + 0.4, 4.6, 3.2, 3.6, 4, (u, z, len, face) => (z > 2.8 ? '#26262a' : face ? '#9fb8c4' : Math.abs(u - len / 2) < 0.2 || u < 0.3 || u > len - 0.3 ? '#26262a' : z < 0.6 ? c : '#4a4038'), '#34343a');
  wheel(ctx, x - 4, y - 0.4, 1.5);
  wheel(ctx, x + 4.4, y + 3.6, 1.5);
}

// ================================================================= weather

export function waterfall(ctx: C2, x: number, y: number, w: number, h: number, f: number) {
  for (let dx = 0; dx < w; dx += 0.5)
    for (let yy = 0; yy < h; yy += 1.5) {
      const n = at(dx * 2, Math.floor((yy - f * 4) / 3.5)) % 5;
      px(ctx, x + dx + Math.sin(yy / 7) * 0.4, y + yy, 0.5, 1.5, n === 0 ? '#a9d2e6' : n < 3 ? '#d8eef8' : '#ffffff');
    }
  const n = Math.min(14, 3 + Math.round(w * 2));
  for (let k = 0; k < n; k++) ell(ctx, x - w * 0.3 + ((h2(k, f) % 100) / 100) * w * 1.6, y + h - 1 - (h2(f, k) % 4), w > 4 ? 1 + (k % 2) : 0.75, w > 4 ? 1 : 0.5, k % 3 ? 'rgba(255,255,255,0.6)' : '#ffffff');
}
/** Soft drifting mist band: many thin wisps. */
export function mist(ctx: C2, x: number, y: number, w: number, f: number, a = 0.35) {
  for (let k = 0; k < 26; k++) {
    const u = (h2(k, 5) % 100) / 100 - 0.5;
    ell(ctx, x + u * w + ((f * 3 + k * 5) % 9) - 4, y + ((h2(k, 6) % 13) - 6) * (1 - Math.abs(u)), w * (0.05 + (k % 4) * 0.03), 1 + (k % 3), `rgba(245,248,250,${a * 0.3})`);
  }
}
/**
 * A bank of cloud lying on a flat summit and spilling over the edge in ragged tongues. rim(x) is the
 * screen height (px, up) of the edge over the corner at x = i - j. Soft: every pixel has its own alpha.
 */
export function cloudCap(s: Sc, key: string, xa: number, xb: number, rim: (x: number) => number) {
  const B = s.keep('cloud:' + key, () => {
    let top = 0;
    for (let x = xa; x <= xb; x++) top = Math.max(top, rim(x));
    const buf = new Buf(xa * 4, Math.floor(-(top + 18) * 2), xb * 4, Math.ceil(-(top - 74) * 2));
    for (let a = 0; a < buf.w; a++) {
      const x = xa + a / 4;
      const end = ramp(x, xa, xa + 16) * ramp(-x, -xb, 16 - xb);
      const up = (5 + 15 * fbm(x / 8 + 30, 2, 21)) * end;
      const down = (14 + 62 * vn(x / 6.5 + 30, 5, 22) ** 2) * end;
      const r = rim(x);
      for (let b = 0; b < buf.h; b++) {
        const v = (b + buf.y0) / 2 + r;
        if (v < -up || v > down) continue;
        const body = v < 0 ? ramp(v, -up, -up * 0.35) : 1 - ramp(v, down * 0.1, down);
        const n = fbm(x / 4 + 30, v / 7 + 30, 23, 3);
        const al = body * ramp(n + body * 0.42, 0.42, 0.86);
        if (al < 0.02) continue;
        // billows: lit from the upper right, blue-grey below
        const l = clamp(0.62 + (n - fbm((x + 1.1) / 4 + 30, (v - 3) / 7 + 30, 23, 3)) * 2.4 - Math.max(0, v) / 60);
        const m = (p: number, q: number) => (p + (q - p) * l) | 0;
        buf.d[b * buf.w + a] = (((al * 196) << 24) | (m(196, 244) << 16) | (m(180, 243) << 8) | m(166, 240)) >>> 0;
      }
    }
    return buf.bake();
  });
  blit(s.ctx, B, s.gx + (s.f % 2), s.gy);
}
export function steam(ctx: C2, x: number, y: number, f: number, n = 6, w = 60) {
  for (let k = 0; k < n; k++) {
    const sx = x - R(w / 2) + (h2(k, 71) % w);
    for (let m = 0; m < 9; m++) ell(ctx, sx + Math.sin(m * 0.8 + f + k) * (1 + m * 0.4), y - m * 3 - ((f * 3) % 4), 1.2 + m * 0.45, 1 + m * 0.3, `rgba(255,255,255,${0.34 - m * 0.032})`);
  }
}
/** Billowing smoke column. */
export function plume(ctx: C2, x: number, y: number, f: number, h: number, w: number, c1 = '#8a8a8a', c2 = '#a8a8a8') {
  const n = R(h / 2.5);
  for (let k = 0; k <= n; k++) {
    const r = 1.2 + (k * w) / n;
    for (let m = 0; m < 3; m++) {
      const ox = Math.sin(k * 0.4 + f * 1.6 + m * 2.1) * (0.6 + r * 0.55) + k * 0.6;
      ell(ctx, x + ox, y - k * 2.5 + (h2(k, m) % 3) - 1, r * (0.75 - m * 0.16), r * (0.62 - m * 0.14), m === 0 ? shade(c1, 0.86) : m === 1 ? c1 : c2);
    }
  }
}
/** Falling snow over the whole sprite. */
export function flurry(ctx: C2, f: number, n = 60) {
  for (let k = 0; k < n; k++) px(ctx, 20 + (h2(k, 3) % 420), 60 + ((h2(k, 4) % 320) + f * 5) % 330, k % 3 ? 0.5 : 1, k % 3 ? 0.5 : 1, '#ffffff');
}

// ================================================================= flora

/** Ready-made picture with its origin at the foot; drawn once per key. */
function stamp(key: string, hw: number, up: number, down: number, draw: (ctx: C2) => void): Baked {
  return shared(key, () => {
    const c = hiCanvas(Math.ceil(hw) * 2, Math.ceil(up + down), (ctx) => {
      ctx.translate(Math.ceil(hw), Math.ceil(up));
      draw(ctx);
    });
    return { c, x: -Math.ceil(hw), y: -Math.ceil(up), w: Math.ceil(hw) * 2, h: Math.ceil(up + down) };
  });
}
type Blob3 = [x: number, y: number, r: number, ry?: number];
/** Leafy clumps: every blob is a lit ball of foliage with a ragged edge. */
function clumps(ctx: C2, bl: Blob3[], c: string, seed = 1, leaf = 1) {
  let x0 = 1e9;
  let x1 = -1e9;
  let y0 = 1e9;
  let y1 = -1e9;
  for (const [x, y, r, ry = r] of bl) {
    x0 = Math.min(x0, x - r - 1);
    x1 = Math.max(x1, x + r + 1);
    y0 = Math.min(y0, y - ry - 1);
    y1 = Math.max(y1, y + ry + 1);
  }
  const buf = new Buf(Math.floor(x0 * 2), Math.floor(y0 * 2), Math.ceil(x1 * 2), Math.ceil(y1 * 2));
  const t = [0.5, 0.62, 0.76, 0.9, 1.02, 1.14, 1.26];
  const n = hx(c);
  for (let yf = buf.y0; yf < buf.y0 + buf.h; yf++)
    for (let xf = buf.x0; xf < buf.x0 + buf.w; xf++) {
      const x = (xf + 0.5) / 2;
      const y = (yf + 0.5) / 2;
      const g = at(Math.floor(xf / leaf) + seed * 13, Math.floor(yf / leaf) + seed * 29) / 255;
      let best = -1e9;
      let l = 0;
      for (const [cx, cy, r, ry = r] of bl) {
        const dx = (x - cx) / r;
        const dy = (y - cy) / ry;
        const q = 1 - dx * dx - dy * dy - g * 0.26;
        if (q <= 0) continue;
        const nz0 = Math.sqrt(q);
        const d = nz0 * r + cy * 0.55;
        if (d > best) {
          best = d;
          l = 0.42 * dx - 0.62 * dy + 0.42 * nz0;
        }
      }
      if (best < -1e8) continue;
      buf.put(xf, yf, lit(n, t[clamp(Math.floor((l + 0.52) * 4.6 + (g - 0.5) * 2.1), 0, 6)]));
    }
  blit(ctx, buf.bake(), 0, 0);
}
const vary = (x: number, y: number, n = 4) => h2(Math.round(x), Math.round(y), 13) % n;

export function tree(ctx: C2, x: number, y: number, r: number, c = '#2e7d32') {
  r = Math.max(3, R(r));
  const v = vary(x, y);
  spot(ctx, x, y, r * 0.9);
  blit(ctx, stamp(`tree${r},${c},${v}`, r * 1.6 + 2, r * 3 + 3, 2, (g) => {
    const w = Math.max(1, r / 6);
    px(g, -w / 2, -r * 1.3, w, r * 1.3, '#5d4634');
    px(g, 0, -r * 1.3, w / 2, r * 1.3, '#7a5f48');
    line(g, 0, -r * 0.9, -r * 0.4, -r * 1.5, '#5d4634', w / 2);
    line(g, 0, -r * 0.8, r * 0.5, -r * 1.4, '#6a5140', w / 2);
    const bl: Blob3[] = [];
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2 + v;
      const d = 0.62 + ((h2(k, v, r) % 30) - 15) / 100;
      bl.push([Math.cos(a) * r * d, -r * 1.65 + Math.sin(a) * r * d * 0.82, r * (0.4 + (h2(k, v) % 16) / 100)]);
    }
    bl.push([0, -r * 1.75, r * 0.62], [r * 0.2, -r * 2.15, r * 0.44]);
    clumps(g, bl, c, v + 1);
  }), x, y);
}
export function flowerTree(ctx: C2, x: number, y: number, r: number, c: string) {
  tree(ctx, x, y, r, c);
}
/** Conifer: drooping tiers of branches, darker toward the trunk and the left. */
export function pine(ctx: C2, x: number, y: number, h: number, c = '#1e5631', snow = false) {
  h = R(h);
  const v = vary(x, y);
  const w = Math.max(3, h / 4.4);
  spot(ctx, x, y, w * 0.8);
  blit(ctx, stamp(`pine${h},${c},${v},${snow}`, w + 3, h + 3, 2, (g) => {
    px(g, -0.5 - h / 60, -h * 0.5, 1 + h / 30, h * 0.5, '#4a3628');
    const n = Math.max(4, R(h / 4));
    const t = [0.6, 0.76, 0.92, 1.08, 1.24].map((f) => shade(c, f));
    for (let k = 0; k < n; k++) {
      const u = (k + 0.6) / n;
      const yy = -h + (h * 0.9 * (k + 0.2)) / n;
      const ww = w * u ** 0.85 * (0.86 + (h2(k, v) % 28) / 100);
      const th = (h * 0.9) / n + 1.5;
      for (let dx = -ww; dx < ww; dx += 0.5) {
        const e = Math.abs(dx) / ww;
        const droop = e * e * th * 0.7;
        const rag = (at(dx * 2 + 40, k * 7 + v) % 5) * 0.3;
        const y0 = yy + e * th * 0.55 + droop * 0.3;
        const y1 = yy + th * (0.62 + e * 0.3) + rag + droop * 0.4;
        for (let q = y0; q < y1; q += 0.5) {
          const l = dx / ww + (at(dx * 2 + 9, q * 2 + v * 5) / 255) * 0.9 - (q - y0) / th;
          px(g, dx, q, 0.5, 0.5, t[clamp(Math.floor(l * 1.7 + 2.1), 0, 4)]);
        }
        if (snow && at(dx * 2, k + v) % 4) px(g, dx, y0, 0.5, 1 + (at(dx * 2, k) % 3) * 0.5, dx > 0 ? '#ffffff' : '#d9e5ef');
      }
    }
    px(g, 0, -h - 2, 0.5, 3, snow ? '#ffffff' : t[3]);
  }), x, y);
}
export const snowPine = (ctx: C2, x: number, y: number, h: number) => pine(ctx, x, y, h, '#234a38', true);
/** Coconut palm: ringed leaning trunk, arching fronds with hanging leaflets. */
export function palm(ctx: C2, x: number, y: number, h: number, lean = 3) {
  h = R(h);
  const v = vary(x, y, 3);
  spot(ctx, x, y, 5);
  blit(ctx, stamp(`palm${h},${lean},${v}`, 22, h + 14, 3, (g) => {
    const X = (t: number) => lean * 1.6 * t ** 2;
    const fr: [number, number][] = [[-11, 5], [10, 6], [-12, -1], [12, 0], [-8, -6], [8, -6], [-5, 9], [5, 9], [1, -8]];
    const tx = X(1) + 0.5;
    const frond = (k: number) => {
      const [dx, dy] = fr[k];
      const ex = dx + ((h2(k, v) % 5) - 2);
      const n = 24;
      for (let m = 0; m <= n; m++) {
        const t = m / n;
        const fx = tx + ex * t;
        const fy = -h - Math.sin(t * Math.PI * 0.62) * 5 + (dy + 4) * t * t;
        const ll = 3.4 * Math.sin(Math.min(1, t * 1.15) * Math.PI) + 0.5;
        const lc = ex > 0 ? '#58a63f' : '#2f7a34';
        for (let q = 0; q < ll; q += 0.5) px(g, fx + (ex > 0 ? q * 0.3 : -q * 0.3), fy + q * 0.9, 0.5, 0.5, q < 1 ? shade(lc, 1.14) : m % 2 ? lc : shade(lc, 0.72));
        px(g, fx, fy, 0.5, 0.5, '#9ac45a');
      }
    };
    [8, 4, 5].forEach(frond);
    for (let k = 0; k < h; k += 0.5) {
      const t = k / h;
      const w = 1.7 - t * 0.7;
      px(g, X(t) - w / 2, -k - 0.5, w, 0.5, Math.floor(k) % 3 === 0 ? '#5f4a36' : '#8d7253');
      px(g, X(t) + w / 2 - 0.5, -k - 0.5, 0.5, 0.5, '#b39470');
    }
    [2, 3, 0, 1, 6, 7].forEach(frond);
    for (let k = 0; k < 4; k++) ell(g, tx - 1.5 + k, -h + 1 + (k % 2), 1, 1, k % 2 ? '#7a5a2a' : '#a8863a');
  }), x, y);
}
/** Umbrella thorn: a forked trunk under flat plates of leaves. */
export function acacia(ctx: C2, x: number, y: number, r = 14, c = '#4f7a2a') {
  r = R(r);
  const v = vary(x, y);
  spot(ctx, x, y, r * 0.8, 0.22);
  const h = R(r * 1.25 + 5);
  blit(ctx, stamp(`acacia${r},${c},${v}`, r * 1.4, h + 6, 2, (g) => {
    const br = (x0: number, y0: number, x1: number, y1: number, w: number) => {
      line(g, x0, y0, x1, y1, '#5a4433', w);
      line(g, x0 + w * 0.5, y0, x1 + w * 0.5, y1, '#80654c', 0.5);
    };
    br(0, 0, -0.5, -h * 0.45, 1.5);
    br(-0.5, -h * 0.42, -r * 0.55, -h * 0.86, 1);
    br(-0.5, -h * 0.45, r * 0.5, -h * 0.85, 1);
    br(0, -h * 0.5, 0.5, -h * 0.9, 0.5);
    const bl: Blob3[] = [];
    for (let k = 0; k < 9; k++) {
      const u = -1 + (k / 8) * 2;
      bl.push([u * r * 0.86, -h * 0.94 + u * u * 1.6 + ((h2(k, v) % 5) - 2) * 0.5, r * 0.3, r * 0.17]);
    }
    bl.push([-r * 0.3, -h - 1.2, r * 0.42, r * 0.18], [r * 0.3, -h - 1.8, r * 0.4, r * 0.17]);
    clumps(g, bl, c, v + 2);
  }), x, y);
}
export function bush(ctx: C2, x: number, y: number, r: number, c: string) {
  r = Math.max(2, R(r));
  const v = vary(x, y);
  blit(ctx, stamp(`bush${r},${c},${v}`, r + 3, r * 1.6 + 2, 2, (g) => clumps(g, [[-r * 0.5, -r * 0.4, r * 0.6], [r * 0.5, -r * 0.4, r * 0.55], [(v - 1.5) * r * 0.15, -r * 0.8, r * 0.65]], c, v + 3)), x, y);
}
export function willow(ctx: C2, x: number, y: number, h: number) {
  h = R(h);
  const v = vary(x, y, 3);
  const r = h * 0.55 + 2;
  spot(ctx, x, y, r * 0.8);
  blit(ctx, stamp(`willow${h},${v}`, r + 5, h + r, 2, (g) => {
    line(g, 0, 0, -0.5, -h, '#5d4a37', 1.5);
    line(g, 0, -h * 0.6, r * 0.5, -h, '#6f5a44', 1);
    clumps(g, [[0, -h, r * 0.62], [-r * 0.45, -h + 1, r * 0.45], [r * 0.45, -h + 1, r * 0.45]], '#7da64a', v);
    for (let k = -r; k <= r; k += 0.75) {
      const e = Math.abs(k) / r;
      const len = h * (0.5 + ((h2(R(k * 4) + 60, v) % 30) / 100)) * (1.1 - e * 0.3);
      const y0 = -h - r * 0.4 * (1 - e * e);
      const c = k > r * 0.25 ? '#a2c866' : k < -r * 0.35 ? '#5f8a3c' : '#84ad50';
      for (let q = 0; q < len + (1 - e * e) * r * 0.4; q += 0.5) if (at(k * 4 + 70, q * 1.5) % 5) px(g, k + Math.sin(q / 5 + k) * 0.6 + (k > 0 ? q * 0.05 : -q * 0.05), y0 + q, 0.5, 0.5, q % 3 < 1 ? shade(c, 0.82) : c);
    }
  }), x, y);
}
export function poplar(ctx: C2, x: number, y: number, h: number, c = '#5a8a3a') {
  h = R(h);
  const v = vary(x, y);
  spot(ctx, x, y, 3.5);
  blit(ctx, stamp(`poplar${h},${c},${v}`, 7, h + 5, 2, (g) => {
    px(g, -0.5, -5, 1, 5, '#6a5442');
    const bl: Blob3[] = [];
    for (let k = 0; k < 8; k++) bl.push([((h2(k, v) % 5) - 2) * 0.5, -5 - (h - 6) * ((k + 0.4) / 8), 1.2 + 2.6 * Math.sin(((k + 1) / 9.4) * Math.PI) ** 0.7, h / 9]);
    clumps(g, bl, c, v);
  }), x, y);
}
export function fern(ctx: C2, x: number, y: number, r: number) {
  r = R(r);
  blit(ctx, stamp(`fern${r},${vary(x, y, 2)}`, r + 3, r + 3, 3, (g) => {
    for (let k = 0; k < 7; k++) {
      const a = Math.PI * (0.04 + (k / 6) * 0.92);
      const c = k > 3 ? '#3f8a3a' : '#69b04c';
      for (let t = 0; t < 1; t += 0.06) {
        const fx = Math.cos(a) * r * t;
        const fy = -Math.sin(a) * r * t * 0.9 + t * t * r * 0.45;
        px(g, fx, fy, 0.5, 0.5, shade(c, 1.15));
        px(g, fx - 0.5, fy + 0.5, 1.5 * (1 - t) + 0.5, 0.5, c);
      }
    }
  }), x, y);
}
/** Weathered boulder. */
export function boulder(ctx: C2, x: number, y: number, r: number, c = '#8a867c') {
  r = Math.max(1.5, r);
  const v = vary(x, y, 5);
  blit(ctx, stamp(`rock${r},${c},${v}`, r + 2, r * 1.6 + 2, 2, (g) => {
    for (let yy = -r * 1.3; yy < r * 0.45; yy += 0.5)
      for (let xx = -r; xx < r; xx += 0.5) {
        const e = (xx / r) ** 2 + ((yy + r * 0.42) / (r * 0.86)) ** 2 + (vn(xx / r + 5 + v, yy / r + 3, v) - 0.5) * 0.6;
        if (e > 0.94) continue;
        const l = xx / r * 0.5 - (yy + r * 0.4) / r * 0.8 + (vn(xx + v * 3, yy, 2) - 0.5) * 0.7;
        px(g, xx, yy, 0.5, 0.5, shade(c, l > 0.55 ? 1.2 : l > 0.2 ? 1.05 : l > -0.15 ? 0.9 : l > -0.5 ? 0.72 : 0.56));
      }
  }), x, y);
}

// ================================================================= people, animals, vehicles

export const SKIN = ['#e0b48a', '#c68e5e', '#8d5a3b', '#f0c8a0', '#a8704a'];
const LEGS = ['#2f3442', '#4a4038', '#5a6270', '#3a3230', '#6d6354'];
/** Small standing figure, feet at (x, y): legs, torso with arms, head and hair. */
export function person(ctx: C2, x: number, y: number, c: string, skin = '#c68e5e', hat?: string) {
  const v = vary(x, y, 5);
  px(ctx, x - 3, y - 0.5, 4, 1, 'rgba(20,22,34,0.22)');
  const leg = pick(LEGS, v);
  px(ctx, x - 0.5, y - 3, 1, 3, shade(leg, 0.85));
  px(ctx, x + 1, y - 3 + (v % 2) * 0.5, 1, 3, leg);
  px(ctx, x - 0.5, y - 6, 2.5, 3.2, c);
  px(ctx, x - 0.5, y - 6, 1, 3.2, shade(c, 0.76));
  px(ctx, x - 1, y - 5.5, 0.5, 2.2, shade(c, 0.68));
  px(ctx, x + 2, y - 5.5, 0.5, 2, shade(c, 1.08));
  px(ctx, x + 2, y - 3.5, 0.5, 0.5, skin);
  px(ctx, x, y - 8, 1.5, 2, skin);
  px(ctx, x, y - 8.5, 1.5, 1, v < 3 ? '#2a211c' : '#4a3626');
  px(ctx, x, y - 8, 0.5, 1, v < 3 ? '#2a211c' : '#4a3626');
  if (hat === 'cone') poly(ctx, [[x - 2, y - 7.4], [x + 3.5, y - 7.4], [x + 0.75, y - 9.8]], '#d8c27a');
  else if (hat) {
    px(ctx, x - 0.5, y - 9, 2.5, 1, hat);
    px(ctx, x, y - 9.5, 1.5, 0.5, shade(hat, 1.15));
  }
}
export function crowd(s: Sc, i0: number, j0: number, a: number, b: number, n: number, seed: number, cols = ['#c8503f', '#3f7fb0', '#d9a93a', '#4f9a68', '#8a5f9f', '#dfe3e6', '#c97a3a', '#3f4d5e'], hat?: string, z: (i: number, j: number) => number = () => 0) {
  for (let k = 0; k < n; k++) {
    const i = i0 + (h2(k, seed, 1) % Math.max(1, a));
    const j = j0 + (h2(k, seed, 2) % Math.max(1, b));
    const q = s.q(i, j, z(i, j));
    s.L.add(i + j, () => person(s.ctx, q.x, q.y, pick(cols, h2(k, seed, 3)), pick(SKIN, h2(k, seed, 4)), hat));
  }
}
/** Tiny animals facing right (d = 1) or left (d = -1), feet at (x, y). */
export function beast(ctx: C2, x: number, y: number, kind: string, d = 1, f = 0) {
  const r = (dx: number, dy: number, w: number, h: number, c: string) => px(ctx, d > 0 ? x + dx : x - dx - w, y + dy, w, h, c);
  const e = (dx: number, dy: number, rx: number, ry: number, c: string) => ell(ctx, x + dx * d, y + dy, rx, ry, c);
  /** Barrel with a lit back and a shaded belly. */
  const body = (dx: number, dy: number, rx: number, ry: number, c: string) => {
    e(dx, dy, rx, ry, shade(c, 0.74));
    e(dx, dy - ry * 0.18, rx * 0.97, ry * 0.8, c);
    e(dx, dy - ry * 0.5, rx * 0.74, ry * 0.4, shade(c, 1.12));
  };
  const legs = (xs: number[], h: number, w: number, c: string) => xs.forEach((lx, k) => r(lx, -h, w, h, k % 2 ? c : shade(c, 0.74)));
  const neck = (x0: number, y0: number, x1: number, y1: number, w: number, c: string) => line(ctx, d > 0 ? x + x0 : x - x0 - w, y + y0, d > 0 ? x + x1 : x - x1 - w, y + y1, c, w);
  if (!['flamingo', 'macaque', 'pigeon', 'dove', 'lemur'].includes(kind)) ell(ctx, x - 1, y, kind === 'elephant' ? 8 : 4.5, kind === 'elephant' ? 2 : 1, 'rgba(20,22,30,0.22)');
  switch (kind) {
    case 'elephant': {
      const c = '#8b8f90';
      legs([-5, -3, 2.5, 4.5], 5, 2, shade(c, 0.9));
      body(-0.5, -8, 6.6, 4.4, c);
      e(6.2, -10, 3, 3.2, c);
      e(6.8, -11.4, 1.8, 1.4, shade(c, 1.12));
      e(3.6, -9.4, 2.1, 3, shade(c, 0.78)); // ear
      e(3.8, -10, 1.6, 2.2, shade(c, 0.9));
      neck(8.2, -9, 9, -4, 1.4, shade(c, 0.94)); // trunk
      r(9, -4, 1.4, 1, c);
      neck(7.6, -7, 9.6, -5.8, 0.5, '#f5f1e6'); // tusk
      r(6.6, -10.6, 0.5, 0.5, '#26241f');
      neck(-6.8, -9, -7.4, -5, 0.5, shade(c, 0.6));
      return;
    }
    case 'rhino': {
      const c = '#827c75';
      legs([-4, -2.5, 2, 3.5], 3.5, 1.5, shade(c, 0.9));
      body(-0.5, -5.8, 5.2, 3, c);
      e(5, -5, 2.4, 1.9, c);
      e(6.8, -4.2, 1.6, 1.3, shade(c, 0.92));
      poly(ctx, [[x + 7 * d, y - 5], [x + 8.4 * d, y - 5], [x + 8.6 * d, y - 8.4]], '#d9d0c0');
      r(5.6, -7, 0.8, 1.2, shade(c, 0.8));
      r(3.6, -8, 1, 1.2, shade(c, 0.8));
      return;
    }
    case 'zebra': {
      const g = (f % 2) * 3.4;
      legs([-3, -2, 1.6, 2.6], 3.2, 0.7, '#e9e6de');
      body(-0.2, -4.8, 3.6, 1.9, '#f2efe7');
      for (let k = 0; k < 6; k++) r(-3.2 + k * 1.15, -6.4, 0.5, 3, '#2a2a2c');
      neck(2.6, -5.6, 4.4, -8 + g, 1.4, '#f2efe7');
      r(3.2, -7.2 + g * 0.6, 0.5, 1.2, '#2a2a2c');
      e(5, -8 + g, 1.4, 0.9, '#f2efe7');
      r(5.6, -8.2 + g, 0.9, 0.8, '#2a2a2c');
      neck(2.2, -6.6, 3.8, -9 + g, 0.5, '#2a2a2c');
      return;
    }
    case 'giraffe': {
      const c = '#dcae5a';
      legs([-3, -2, 1.4, 2.4], 6, 0.8, '#d8b878');
      body(-0.2, -7.6, 3.2, 1.9, c);
      neck(1.8, -8, 4.2, -15.5, 1.4, c);
      e(5.2, -16, 1.6, 0.9, c);
      r(4.2, -18, 0.5, 1.4, '#6a4420');
      for (let k = 0; k < 9; k++) r(-2.8 + (k % 5) * 1.2, -8.8 + (k > 4 ? 1.4 : 0), 0.7, 0.7, '#9a5f28');
      for (let k = 0; k < 4; k++) r(2.4 + k * 0.6, -9.6 - k * 1.7, 0.7, 0.8, '#9a5f28');
      return;
    }
    case 'impala': {
      const c = '#bd8347';
      legs([-2.4, -1.6, 1.4, 2.2], 3, 0.5, '#8a5a30');
      body(0, -4.2, 2.8, 1.4, c);
      r(-2, -3.4, 4, 0.5, '#f3ead8');
      neck(2, -4.8, 3.2, -7 + (f % 2) * 2, 0.9, c);
      e(3.9, -7 + (f % 2) * 2, 1, 0.7, c);
      neck(3.2, -7.6 + (f % 2) * 2, 2.6, -9.8 + (f % 2) * 2, 0.5, '#3a2a1a');
      return;
    }
    case 'leopard':
    case 'lion': {
      const c = kind === 'lion' ? '#cda15a' : '#ddb05a';
      legs([-2.8, -1.8, 1.6, 2.4], 2.2, 0.8, shade(c, 0.86));
      body(0, -3.2, 3.4, 1.4, c);
      if (kind === 'lion') e(3.2, -4.4, 1.9, 2, '#7a4c22');
      e(3.8, -4.4, 1.2, 1.1, c);
      neck(-3.4, -3.6, -5.6, -4.6, 0.5, c);
      if (kind === 'leopard') for (let k = 0; k < 8; k++) r(-2.6 + (k % 4) * 1.4, -4 + (k > 3 ? 1 : 0), 0.5, 0.5, '#3a2a1a');
      return;
    }
    case 'hippo':
      body(0, -1.8, 4.4, 1.9, '#7d6c74');
      e(4.4, -2, 1.9, 1.4, '#8a7a82');
      r(3.4, -3.8, 0.7, 0.8, '#6a5a62');
      r(5.2, -3, 0.5, 0.5, '#2a2226');
      return;
    case 'flamingo':
      r(-0.3, -3.6, 0.5, 3.6, '#d8788e');
      ell(ctx, x, y - 4.6, 1.9, 1.1, '#f49ab0');
      ell(ctx, x - 0.5 * d, y - 4.9, 1.2, 0.6, '#ffc0cd');
      neck(1.2, -5, 1.8, -7.6, 0.5, '#f49ab0');
      r(1.8, -8.2, 1, 0.8, '#f49ab0');
      r(2.6, -7.8, 0.6, 0.6, '#2d2d30');
      return;
    case 'gorilla':
      e(-1, -3.4, 3.2, 2.8, '#1d1c1e');
      e(-1.4, -4.4, 2, 1.3, '#8e8e90'); // silverback
      e(2, -5.4, 1.9, 1.9, '#262527');
      e(2.4, -7, 1.2, 0.8, '#1d1c1e');
      r(3, -5.8, 1, 1.2, '#4d423c');
      neck(1.4, -4, 2.4, -0.8, 1.2, '#1d1c1e'); // knuckles
      r(-3.4, -1, 2, 1, '#1d1c1e');
      return;
    case 'lemur':
      e(0, -3, 1.5, 2, '#f0ede6');
      e(1, -5.6, 1.1, 1.1, '#f0ede6');
      r(1.2, -6, 1, 1, '#2d2a2a');
      neck(-1.2, -1.4, -2.6, -6 + (f % 2), 0.9, '#e4dfd4');
      return;
    case 'camel': {
      const c = '#a87c50';
      legs([-3.2, -2.2, 2, 3], 5.4, 0.9, '#8a6440');
      body(-0.2, -7, 4.2, 2, c);
      e(-0.4, -9, 1.9, 1.5, shade(c, 1.05)); // hump
      neck(3.4, -7.4, 5.4, -8.2, 1.4, c);
      neck(5.4, -8.2, 6, -11.6, 1.1, c);
      e(7, -12, 1.5, 0.9, c);
      return;
    }
    case 'macaque':
      ell(ctx, x, y - 2.6, 2.8, 2.8, '#8f8a7e');
      ell(ctx, x + 0.5, y - 3.2, 2.2, 1.9, '#b2ada0');
      ell(ctx, x + d, y - 5.8, 2, 1.9, '#a8a396');
      ell(ctx, x + d * 1.6, y - 5.5, 1.2, 1.2, '#dc7466');
      r(1.4, -6, 0.5, 0.5, '#2a2020');
      r(2.4, -6, 0.5, 0.5, '#2a2020');
      return;
    case 'yak': {
      const c = '#3a302a';
      legs([-3, 2.4], 2, 1, '#241e1a');
      body(-0.4, -4.6, 4.4, 2.8, c);
      for (let k = 0; k < 8; k++) r(-4 + k, -2.8, 0.6, 1.4 + (k % 3) * 0.5, '#2a231e');
      e(4.2, -4.6, 1.6, 1.5, c);
      neck(4.4, -6, 5.8, -7.6, 0.5, '#e8e0d0');
      return;
    }
    case 'horse': {
      const c = pick(['#8a5a33', '#6a452a', '#a8784a', '#d6cbb8'], vary(x, y));
      legs([-3, -2.2, 1.8, 2.6], 4, 0.8, shade(c, 0.8));
      body(-0.2, -5.4, 3.6, 1.8, c);
      neck(2.6, -6, 4.2, -9, 1.6, c);
      e(5.4, -9, 1.6, 0.8, c);
      neck(2.2, -6.8, 3.8, -9.8, 0.5, '#2e2018');
      neck(-3.6, -6, -4.6, -3, 0.8, '#2e2018');
      return;
    }
    case 'buffalo': {
      const c = '#4a4644';
      legs([-3, -2, 1.8, 2.8], 3, 1, '#35312f');
      body(-0.2, -4.8, 4, 2.2, c);
      e(4.4, -5, 1.6, 1.3, c);
      neck(3.8, -6.4, 2.4, -7.6, 0.6, '#c9c1b0');
      neck(4.8, -6.4, 6.4, -7.4, 0.6, '#c9c1b0');
      return;
    }
    case 'pigeon':
    case 'dove': {
      const c = kind === 'dove' ? '#f3f4f6' : '#949aa4';
      e(0, -1.2, 1.3, 0.8, c);
      e(1, -2.1, 0.7, 0.6, shade(c, kind === 'dove' ? 1 : 0.8));
      r(-1.9, -1.4, 0.9, 0.5, shade(c, 0.8));
      return;
    }
    case 'cow': {
      const c = '#e4dccb';
      legs([-3, -2, 1.8, 2.8], 3, 0.8, '#c4b8a2');
      body(-0.2, -4.6, 3.6, 1.9, c);
      e(1.6, -6.2, 1.2, 0.8, c);
      e(4, -5.4, 1.4, 1.1, c);
      neck(3.6, -6.4, 3.2, -8, 0.5, '#5a4a3a');
      return;
    }
  }
}
export function bird(ctx: C2, x: number, y: number, f: number, c = '#2d3436') {
  const up = f % 2 ? -1.5 : 0.5;
  line(ctx, x, y, x - 1.5, y - 1, c, 0.5);
  line(ctx, x - 1.5, y - 1, x - 3.5, y - 1 + up, c, 0.5);
  line(ctx, x, y, x + 1.5, y - 1, c, 0.5);
  line(ctx, x + 1.5, y - 1, x + 3.5, y - 1 + up, c, 0.5);
  px(ctx, x - 0.5, y - 0.5, 1.5, 1, c);
}
/** Wheel seen on the +Y side of a vehicle. */
export function wheel(ctx: C2, x: number, y: number, r: number) {
  ell(ctx, x, y - r, r * 0.86, r, '#1c1c1f');
  ell(ctx, x, y - r, r * 0.42, r * 0.5, '#9a9ca2');
}
/** Box vehicle heading along +i; (x, y) is the middle of its near side on the ground. */
function cart(ctx: C2, x: number, y: number, len: number, wd: number, h: number, z: number, paint: Paint, top: string) {
  block({ ctx, gx: x, gy: y }, -len / 2, -wd, z, len, wd, h, paint, top);
}
/** Safari pop-top 4x4 heading along +i, wheels at (x, y). */
export function jeep(ctx: C2, x: number, y: number, c = '#c8b070', top = '#e8e0c0') {
  ell(ctx, x, y + 1, 13, 3.4, 'rgba(20,22,30,0.24)');
  wheel(ctx, x + 11, y + 1, 2);
  cart(ctx, x, y + 2, 11, 5, 4.5, 1.5, (u, z, _l, face) => (z < 0.8 ? '#4a4540' : face && Math.abs(z - 3) < 0.7 && (u < 1.2 || u > 3.8) ? '#fff2c0' : face && z > 1.2 && z < 2.4 ? '#4a4a48' : Math.abs(u - 5) < 0.12 ? shade(c, 0.7) : c), shade(c, 1.1));
  cart(ctx, x - 3, y + 0.5, 7, 4.6, 5, 6, (u, z, len, face) => (z > 4.4 || (z < 0.8) ? c : face ? '#a9c4d2' : bay(u, len, 2.3) > 0.9 || bay(u, len, 2.3) < -0.9 ? c : '#7f9aa8'), top);
  person(ctx, x - 5, y - 9, '#6a7a4a');
  wheel(ctx, x - 7, y - 0.5, 2.2);
  wheel(ctx, x + 6, y + 6, 2.2);
}
/** Wooden boat lying along +i with raised ends; optional canopy on posts. */
export function skiff(ctx: C2, x: number, y: number, len: number, hull: string, f = 0, canopy?: string) {
  const b = (f % 2) * 0.5;
  const at2 = (u: number, v: number, z: number): XY => [x + u * 0.94 - v * 2, y + u * 0.47 + v - z + b];
  const w = Math.max(1.3, len * 0.15);
  const n = 16;
  const rail = (side: number, z0: number): XY[] => {
    const r: XY[] = [];
    for (let k = 0; k <= n; k++) {
      const t = -1 + (2 * k) / n;
      r.push(at2(t * len, side * w * (1 - Math.abs(t) ** 3), z0 + 2 + 2.6 * t * t * Math.abs(t)));
    }
    return r;
  };
  ell(ctx, x - 1, y + 1.5 + b, len, len * 0.34, 'rgba(12,34,48,0.22)');
  const near = rail(1, 0);
  const far = rail(-1, 0);
  const low: XY[] = [];
  for (let k = n; k >= 0; k--) {
    const t = -1 + (2 * k) / n;
    low.push(at2(t * len * 0.86, w * 0.7 * (1 - Math.abs(t) ** 3), -0.6));
  }
  poly(ctx, [...far, ...[...near].reverse()], shade(hull, 0.55));
  poly(ctx, [...near, ...low], shade(hull, 0.86));
  for (let k = 0; k < n; k++) {
    line(ctx, near[k][0], near[k][1], near[k + 1][0], near[k + 1][1], shade(hull, 1.3), 0.5);
    line(ctx, near[k][0], near[k][1] + 1, near[k + 1][0], near[k + 1][1] + 1, shade(hull, 0.68), 0.5);
    line(ctx, far[k][0], far[k][1], far[k + 1][0], far[k + 1][1], shade(hull, 1.12), 0.5);
  }
  for (const u of [-0.5, 0, 0.5]) {
    const p = at2(u * len, -w * 0.8, 1.4);
    const q = at2(u * len, w * 0.8, 1.4);
    line(ctx, p[0], p[1], q[0], q[1], shade(hull, 1.1), 0.5);
  }
  if (canopy) {
    const e = len * 0.55;
    for (const u of [-e, e]) for (const v of [-w, w]) {
      const p = at2(u, v * 0.8, 2);
      px(ctx, p[0], p[1] - 7, 0.5, 7, '#4f3a28');
    }
    poly(ctx, [at2(-e - 1, w, 8), at2(e + 1, w, 8), at2(e + 1, 0, 10.5), at2(-e - 1, 0, 10.5)], shade(canopy, 0.82));
    poly(ctx, [at2(-e - 1, 0, 10.5), at2(e + 1, 0, 10.5), at2(e + 1, -w, 8.6), at2(-e - 1, -w, 8.6)], shade(canopy, 1.12));
    const p0 = at2(-e - 1, w, 7.4);
    const p1 = at2(e + 1, w, 7.4);
    for (let k = 0; k <= 12; k++) px(ctx, p0[0] + ((p1[0] - p0[0]) * k) / 12, p0[1] + ((p1[1] - p0[1]) * k) / 12, 0.5, 1, k % 2 ? '#f3e2b0' : shade(canopy, 0.7));
  }
}
export function lantern(ctx: C2, x: number, y: number, c = '#e74c3c', on = true) {
  px(ctx, x + 0.5, y - 2, 0.5, 2, '#3a2a1a');
  if (on) ell(ctx, x + 0.75, y + 1.5, 3, 3, 'rgba(255,190,90,0.18)');
  const b = on ? c : shade(c, 0.68);
  ell(ctx, x + 0.75, y + 1.5, 1.5, 1.9, shade(b, 0.8));
  ell(ctx, x + 1, y + 1.4, 1, 1.6, b);
  if (on) px(ctx, x + 1, y + 0.5, 0.5, 1.5, '#ffd9a0');
  px(ctx, x, y - 0.5, 1.5, 0.5, '#d4af37');
  px(ctx, x, y + 3, 1.5, 0.5, '#d4af37');
  px(ctx, x + 0.5, y + 3.5, 0.5, 1.5, '#d4553a');
}
/** String of lanterns between two screen points, sagging. */
export function lanternString(ctx: C2, x0: number, y0: number, x1: number, y1: number, n: number, c = '#e74c3c', f = 0) {
  let py = y0;
  for (let k = 0; k <= 60; k++) {
    const t = k / 60;
    const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 5;
    if (k) line(ctx, x0 + ((x1 - x0) * (k - 1)) / 60, py, x0 + (x1 - x0) * t, y, '#3a2a1a', 0.5);
    py = y;
  }
  for (let k = 1; k < n; k++) {
    const t = k / n;
    lantern(ctx, R(x0 + (x1 - x0) * t), R(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 5) + 1, c, (k + f) % 5 !== 0);
  }
}
export function prayerFlags(ctx: C2, x0: number, y0: number, x1: number, y1: number, f: number) {
  const cols = ['#3f7fc0', '#f1f0ea', '#d0503f', '#3f9a5c', '#e8c23a'];
  const n = Math.max(2, R(Math.abs(x1 - x0) / 2.5));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 6;
    px(ctx, x, y, 2.5, 0.5, '#6a6a6a');
    if (k < n) {
      px(ctx, x + 0.5, y + 0.5, 1.5, 2 + ((k + f) % 2) * 0.5, cols[k % 5]);
      px(ctx, x + 0.5, y + 0.5, 0.5, 2, shade(cols[k % 5], 0.8));
    }
  }
}
/** Tower block with a window grid, some lit, standing on floor point (i, j). */
export function highrise(s: Sc, i: number, j: number, a: number, b: number, h: number, c: string, glass: string, seed: number, litC?: string) {
  shadow(s, i, j, a, b, Math.min(h, 40));
  const fl = 3.5;
  block(s, i, j, 0, a, b, h, (u, z, len) => {
    if (z > h - 2) return shade(c, 1.12);
    const r = Math.floor(z / fl);
    const q = z - r * fl;
    if (z < 5) return Math.abs(bay(u, len, 2.5)) < 0.9 ? shade(glass, 0.8) : c;
    if (q < 1.1) return c;
    const d = bay(u, len, 1.6);
    if (Math.abs(d) > 0.55) return shade(c, 0.93);
    if (litC && at(Math.floor(u / 1.6) + seed * 9 + (len > a ? 40 : 0), r) % 3 === 0) return litC;
    return at(Math.floor(u / 1.6) + seed, r + 3) % 5 === 0 ? shade(glass, 1.25) : glass;
  }, shade(c, 0.82));
  block(s, i + a * 0.25, j + b * 0.25, h, a * 0.4, b * 0.4, 4, () => shade(c, 0.9), shade(c, 0.95));
}
