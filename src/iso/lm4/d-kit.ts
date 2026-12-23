/**
 * Building blocks for part D of the fourth batch (see d.ts): lit terrain, textured walls and roofs,
 * turned solids, and cached plants and rocks. Shapes are solved once per fine pixel into a pixel
 * buffer, then lit in a few flat tones, so they stay crisp pixel art with real relief and texture.
 */
import { P, ell, line, poly, prop, type LandmarkSprite } from '../landmarkProps';
import { drawText } from '../../assets/procedural/font';
import { canvas, h2, hiCanvas, px, shade as mixShade, type C2 } from '../raster';

export type Pt = { x: number; y: number };
type V3 = [number, number, number];
/** Colour of a floor point (steps). */
type Col = (i: number, j: number) => string | null;
/** Colour of a wall or roof point: u in steps along it, z in px up it. */
export type Mat = (u: number, z: number) => string | null;

export interface Sc {
  ctx: C2;
  gx: number;
  gy: number;
  f: number;
  q: (i: number, j: number, z?: number) => Pt;
  /** Draw something that does not move: painted once, reused by the other frames. */
  still: (draw: (s: Sc) => void) => void;
  /** Compute something once for all frames. */
  once: <T>(make: () => T) => T;
}
export const RA = 128;
export const RB = 84;
/** Same as LANDMARK_HMAX, which is not ready yet when this module loads (import cycle). */
const HMAX = 230;
const CW = 2 * (RA + RB) + 48;
const CH = RA + RB + HMAX + 20;

export function scene(draw: (s: Sc) => void, frames = 1, fps = 2): LandmarkSprite {
  const layers: HTMLCanvasElement[] = [];
  const facts: unknown[] = [];
  return prop(RA, RB, (ctx, gx, gy, f) => {
    let nl = 0;
    let nf = 0;
    const s: Sc = {
      ctx, gx, gy, f,
      q: (i, j, z = 0) => P(gx, gy, i, j, z),
      still: (fn) => {
        if (frames === 1) return fn(s);
        const k = nl++;
        layers[k] ??= hiCanvas(CW, CH, (c) => fn({ ...s, ctx: c, f: 0, still: (g) => g({ ...s, ctx: c, f: 0 }) }));
        ctx.drawImage(layers[k], 0, 0, CW, CH);
      },
      once: <T,>(make: () => T) => {
        const k = nf++;
        if (!(k in facts)) facts[k] = make();
        return facts[k] as T;
      },
    };
    draw(s);
  }, frames, fps);
}

// ---------------------------------------------------------------- noise and small helpers

export const pick = <T,>(a: T[], n: number) => a[Math.abs(n | 0) % a.length];
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * clamp(t);
export const ramp = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Plain hypotenuse: Math.hypot guards against overflow and is several times slower. */
export const hyp = (a: number, b: number) => Math.sqrt(a * a + b * b);
export const dist = (i: number, j: number, ci: number, cj: number, ri: number, rj: number) => Math.sqrt(((i - ci) / ri) ** 2 + ((j - cj) / rj) ** 2);
/** Last mixing steps of raster's h2, on int32. */
const stir = (h: number) => {
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return (h ^ (h >>> 12)) & 1023;
};
/** Smooth value noise, 0..1. Same values as four h2 corners, with their shared products taken once. */
export function vn(x: number, y: number, seed = 0): number {
  const xf = Math.floor(x);
  const yf = Math.floor(y);
  const fx = x - xf;
  const fy = y - yf;
  const xi = xf | 0;
  const yi = yf | 0;
  const s = Math.imul(seed, 0x165667b1);
  const x0 = Math.imul(xi ^ 0x9e3779b9, 0x85ebca6b) ^ s;
  const x1 = Math.imul((xi + 1) ^ 0x9e3779b9, 0x85ebca6b) ^ s;
  const y0 = Math.imul(yi ^ 0xc2b2ae35, 0x27d4eb2f);
  const y1 = Math.imul((yi + 1) ^ 0xc2b2ae35, 0x27d4eb2f);
  const a = stir(x0 ^ y0);
  const b = stir(x1 ^ y0);
  const c = stir(x0 ^ y1);
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + stir(x1 ^ y1)) * u * v) / 1023;
}
export function fbm(x: number, y: number, seed = 0, oct = 4): number {
  let sum = 0;
  let amp = 0.5;
  let tot = 0;
  for (let k = 0; k < oct; k++) {
    sum += vn(x, y, seed + k) * amp;
    tot += amp;
    amp *= 0.5;
    x *= 2.03;
    y *= 2.03;
  }
  return sum / tot;
}
/** Sharp-crested noise, 0..1: ridgelines and gullies. */
export function ridged(x: number, y: number, seed = 0, oct = 4): number {
  let sum = 0;
  let amp = 0.5;
  let tot = 0;
  for (let k = 0; k < oct; k++) {
    sum += (1 - Math.abs(2 * vn(x, y, seed + k) - 1)) * amp;
    tot += amp;
    amp *= 0.5;
    x *= 2.1;
    y *= 2.1;
  }
  return sum / tot;
}

const shades = new Map<string, Map<number, string>>();
/** raster's shade behind a two-step lookup: textures ask for it per pixel. */
export function shade(c: string, f: number): string {
  let m = shades.get(c);
  if (!m) shades.set(c, (m = new Map()));
  let v = m.get(f);
  if (v === undefined) m.set(f, (v = mixShade(c, f)));
  return v;
}

// ---------------------------------------------------------------- pixel buffer

const packs = new Map<string, number>();
/** '#rrggbb' times a tone, packed for an ImageData word. */
function ink(c: string, f: number): number {
  // neighbouring pixels mostly share their colour
  let v = inkV;
  if (c !== inkC) {
    const hit = packs.get(c);
    v = hit ?? parseInt(c.slice(1), 16);
    if (hit === undefined) packs.set(c, v);
    inkC = c;
    inkV = v;
  }
  const r = Math.min(255, ((v >> 16) & 255) * f);
  const g = Math.min(255, ((v >> 8) & 255) * f);
  const b = Math.min(255, (v & 255) * f);
  return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
}
let inkC = '';
let inkV = 0;
/** Work canvases by size class: a small face must not make the browser copy a room-sized surface. */
const scratch = new Map<number, HTMLCanvasElement>();
const size2 = (n: number) => (n <= 32 ? 32 : n <= 96 ? 96 : n <= 320 ? 320 : 0);
/** Fill a screen rectangle (fine pixels from (x0, y0)) through a word buffer and lay it on the canvas. */
function buffer(ctx: C2, x0: number, y0: number, w: number, h: number, fill: (d: Uint32Array) => void) {
  if (w <= 0 || h <= 0) return;
  const img = new ImageData(w, h);
  fill(new Uint32Array(img.data.buffer));
  const cw = size2(w);
  const ch = size2(h);
  const key = cw * 1000 + ch;
  let c = scratch.get(key);
  if (!c || c.width < w || c.height < h) scratch.set(key, (c = canvas(cw || Math.max(w, 2 * CW), ch || Math.max(h, 2 * CH))));
  c.getContext('2d')!.putImageData(img, 0, 0);
  ctx.drawImage(c, 0, 0, w, h, x0 / 2, y0 / 2, w / 2, h / 2);
}

/** Many single fine pixels inside a logical rectangle, mixed in memory and laid down once. */
export function dots(ctx: C2, x: number, y: number, w: number, h: number, draw: (put: (x: number, y: number, c: string) => void) => void) {
  const x0 = Math.floor(x * 2);
  const y0 = Math.floor(y * 2);
  const W = Math.ceil(w * 2);
  const H = Math.ceil(h * 2);
  buffer(ctx, x0, y0, W, H, (d) =>
    draw((a, b, c) => {
      const p = Math.round(a * 2) - x0;
      const q = Math.round(b * 2) - y0;
      if (p >= 0 && q >= 0 && p < W && q < H) d[q * W + p] = ink(c, 1);
    }));
}
/** Flat tone for a normal (steps): light falls from above and from the right (+X); a flat floor is 1. */
function lit(ni: number, nj: number, nz: number): number {
  const len = Math.sqrt(ni * ni + nj * nj + nz * nz) || 1;
  const l = (0.64 * ni - 0.08 * nj + 0.72 * nz) / len;
  return 0.63 + 0.05 * Math.round((0.52 * l) / 0.05);
}
const PX_STEP = 2.45;

/** Paint the floor (or a level at height z) with one colour per fine pixel. */
export function ground(s: Sc, col: Col, i0 = 0, j0 = 0, i1 = RA, j1 = RB, z = 0) {
  const x0 = Math.floor(4 * (i0 - j1));
  const y0 = Math.floor(2 * (i0 + j0 - z)) + Math.round(2 * z);
  const w = Math.ceil(4 * (i1 - j0)) - x0;
  const h = Math.ceil(2 * (i1 + j1)) - y0;
  buffer(s.ctx, x0 + 2 * s.gx, y0 + 2 * s.gy - Math.round(2 * z), w, h, (d) => {
    for (let y = 0; y < h; y++) {
      const sum = (y0 + y + 0.5) / 2;
      for (let x = 0; x < w; x++) {
        const dif = (x0 + x + 0.5) / 4;
        const i = (sum + dif) / 2;
        const j = (sum - dif) / 2;
        if (i < i0 || i >= i1 || j < j0 || j >= j1) continue;
        const c = col(i, j);
        if (c) d[y * w + x] = ink(c, 1);
      }
    }
  });
}

// ---------------------------------------------------------------- relief

export interface Relief {
  h: (i: number, j: number) => number;
  /** Is a point at height z over (i, j) free of terrain in front of it? */
  see: (i: number, j: number, z?: number) => boolean;
  grid: Float32Array;
  shadow: Uint8Array;
}
const GI = 2 * RA + 1;
const GJ = 2 * RB + 1;
/** Sample a height function (px) over the room on a half-step grid and cast its shadows. */
export function relief(H: (i: number, j: number) => number): Relief {
  const grid = new Float32Array(GI * GJ);
  const shadow = new Uint8Array(GI * GJ);
  for (let l = 0; l < GJ; l++) {
    let ray = -1e9;
    for (let k = GI - 1; k >= 0; k--) {
      const v = Math.max(0, H(k / 2, l / 2));
      grid[l * GI + k] = v;
      ray = Math.max(ray - 1.15, v);
      if (ray > v + 2) shadow[l * GI + k] = 1;
    }
  }
  const h = (i: number, j: number) => {
    const x = clamp(i * 2, 0, GI - 1.001);
    const y = clamp(j * 2, 0, GJ - 1.001);
    const k = x | 0;
    const l = y | 0;
    const u = x - k;
    const v = y - l;
    const n = l * GI + k;
    return (grid[n] * (1 - u) + grid[n + 1] * u) * (1 - v) + (grid[n + GI] * (1 - u) + grid[n + GI + 1] * u) * v;
  };
  const see = (i: number, j: number, z = h(i, j)) => {
    for (let d = 1; i + d <= RA && j + d <= RB; d += 1) if (h(i + d, j + d) - 2 * d > z + 1.5) return false;
    return true;
  };
  return { h, see, grid, shadow };
}
/**
 * Moving water whose outline stands still: `key` (a depth or a kind, NaN = dry) is solved once per fine
 * pixel, the frames only visit the wet pixels and ask for their colour.
 */
export function tide(s: Sc, key: (i: number, j: number) => number, col: (k: number, i: number, j: number) => string | null, i0 = 0, j0 = 0, i1 = RA, j1 = RB, z = 0) {
  const x0 = Math.floor(4 * (i0 - j1));
  const y0 = Math.floor(2 * (i0 + j0 - z)) + Math.round(2 * z);
  const w = Math.ceil(4 * (i1 - j0)) - x0;
  const h = Math.ceil(2 * (i1 + j1)) - y0;
  const wet = s.once(() => {
    const at: number[] = [];
    const ks: number[] = [];
    for (let n = 0; n < w * h; n++) {
      const sum = (y0 + ((n / w) | 0) + 0.5) / 2;
      const dif = (x0 + (n % w) + 0.5) / 4;
      const i = (sum + dif) / 2;
      const j = (sum - dif) / 2;
      if (i < i0 || i >= i1 || j < j0 || j >= j1) continue;
      const k = key(i, j);
      if (k === k) {
        at.push(n);
        ks.push(k);
      }
    }
    return { at, ks };
  });
  buffer(s.ctx, x0 + 2 * s.gx, y0 + 2 * s.gy - Math.round(2 * z), w, h, (d) => {
    for (let m = 0; m < wet.at.length; m++) {
      const n = wet.at[m];
      const sum = (y0 + ((n / w) | 0) + 0.5) / 2;
      const dif = (x0 + (n % w) + 0.5) / 4;
      const c = col(wet.ks[m], (sum + dif) / 2, (sum - dif) / 2);
      if (c) d[n] = ink(c, 1);
    }
  });
}
/** Colour of terrain at (i, j), z px up; steep = slope (0 flat, 1 = 45 degrees, 9 on the cut edge). */
export type Soil = (i: number, j: number, z: number, steep: number) => string | null;
/** Speckle of the ground, one value per logical pixel of the screen. */
let grits: Float64Array | null = null;
/** Draw a relief front to back, column by column: cliffs show their strata, slopes are lit, shadows fall. */
export function land(s: Sc, R: Relief, soil: Soil, rough = 0.5) {
  const { grid, shadow } = R;
  // R.h in half steps (x, y), written out: it runs five times per pixel
  const at = (x: number, y: number) => {
    if (x < 0) x = 0;
    else if (x > GI - 1.001) x = GI - 1.001;
    if (y < 0) y = 0;
    else if (y > GJ - 1.001) y = GJ - 1.001;
    const k = x | 0;
    const l = y | 0;
    const u = x - k;
    const v = y - l;
    const n = l * GI + k;
    return (grid[n] * (1 - u) + grid[n + 1] * u) * (1 - v) + (grid[n + GI] * (1 - u) + grid[n + GI + 1] * u) * v;
  };
  const x0 = -4 * RB;
  const w = 4 * (RA + RB);
  const top = -2 * (HMAX + 6);
  const h = 2 * (RA + RB) - top;
  const gw = w >> 1;
  const row0 = top >> 1;
  grits ??= Float64Array.from({ length: gw * ((h >> 1) + 1) }, (_, n) => ((h2(n % gw, ((n / gw) | 0) + row0, 7) & 15) / 15 - 0.5) * 0.08);
  const grain = grits;
  buffer(s.ctx, x0 + 2 * s.gx, top + 2 * s.gy, w, h, (d) => {
    for (let x = 0; x < w; x++) {
      const dif = (x0 + x + 0.5) / 4;
      const s1 = Math.min(2 * RA - dif, 2 * RB + dif) - 0.02;
      const onX = 2 * RA - dif < 2 * RB + dif;
      const back = Math.abs(dif);
      let yb = Math.round(s1 * 2);
      for (let sum = s1; sum > back; sum -= 0.5) {
        const i2 = sum + dif;
        const j2 = sum - dif;
        const yt = Math.max(top, Math.floor((sum - at(i2, j2)) * 2));
        if (yt >= yb) continue;
        const edge = sum === s1;
        const hi = (at(i2 + 1.4, j2) - at(i2 - 1.4, j2)) / 1.4 / PX_STEP;
        const hj = (at(i2, j2 + 1.4) - at(i2, j2 - 1.4)) / 1.4 / PX_STEP;
        const steep = hyp(hi, hj);
        let f = -1;
        for (let y = yb - 1; y >= yt; y--) {
          const zz = sum - (y + 0.5) / 2;
          const wall = edge && y > yt + 1;
          const c = soil(i2 / 2, j2 / 2, zz > 0 ? zz : 0, wall ? 9 : steep);
          if (!c) continue;

          if (f < 0) {
            f = lit(-hi, -hj, 1);
            if (shadow[Math.round(j2) * GI + Math.round(i2)]) f *= 0.8;
          }
          d[(y - top) * w + x] = ink(c, (wall ? (onX ? 0.92 : 0.72) : f) + grain[((y >> 1) - row0) * gw + (x >> 1)] * rough);
        }
        yb = yt;
      }
    }
  });
}
/** One mountain: summit at (i, j), h px tall, foot radius r steps, spurs running down from the top. */
interface Peak {
  i: number;
  j: number;
  h: number;
  r: number;
  /** Profile: 1 straight, above 1 concave like a volcano, below 1 domed. */
  p?: number;
  /** Number of spurs and how deep the gullies between them cut (0..1). */
  spurs?: number;
  cut?: number;
}
export function massif(peaks: Peak[], seed = 1, detail = 0.22): (i: number, j: number) => number {
  return (i, j) => {
    // most of a room lies outside every foot circle: no noise there
    let near = false;
    for (let k = 0; k < peaks.length && !near; k++) near = (i - peaks[k].i) ** 2 + (j - peaks[k].j) ** 2 < peaks[k].r * peaks[k].r * 2.26;
    if (!near) return 0;
    const wx = (fbm(i * 0.05, j * 0.05, seed + 40, 3) - 0.5) * 14;
    const wy = (fbm(i * 0.05, j * 0.05, seed + 50, 3) - 0.5) * 14;
    let best = 0;
    for (let k = 0; k < peaks.length; k++) {
      const m = peaks[k];
      const di = i - m.i;
      const dj = j - m.j;
      const d0 = hyp(di, dj);
      if (d0 > m.r * 1.5) continue;
      const w = Math.min(1, d0 / 10);
      const a = Math.atan2(dj + wy * w, di + wx * w);
      const n = m.spurs ?? 7;
      const saw = Math.abs(((((a / (2 * Math.PI)) * n + seed * 0.37 + k * 0.31) % 1) + 1) % 1 * 2 - 1);
      const cut = m.cut ?? 0.35;
      const d = d0 / (m.r * (1 - cut * 0.55 + cut * saw * Math.min(1, d0 / 4)));
      if (d < 1) best = Math.max(best, m.h * (1 - d) ** (m.p ?? 1.15));
    }
    return best <= 0 ? 0 : best * (1 - detail + detail * 2 * (ridged(i * 0.11, j * 0.11, seed, 4) - 0.32));
  };
}
/** Bare mountain rock with tilted beds and snow lying above `line` where the slope can hold it. */
export function alpineSoil(rock: string, line = 1e9, meadow?: string, tree = 0): Soil {
  const tones = [shade(rock, 0.84), shade(rock, 0.94), rock, shade(rock, 1.1)];
  const snow = ['#f4f8fc', '#e6eef6', '#d6e2ee'];
  const green = meadow ? [shade(meadow, 0.86), meadow, shade(meadow, 1.1)] : [];
  return (i, j, z, steep) => {
    const n = fbm(i * 0.22, j * 0.22, 5, 3);
    if (z > line + (n - 0.5) * 60 + Math.max(0, steep - 1.7) * 26) return snow[n > 0.55 ? 0 : n > 0.4 ? 1 : 2];
    if (meadow && z < tree + (n - 0.5) * 34 && steep < 3.4) return green[(vn(i * 0.9, j * 0.9, 8) * 3) | 0] ?? meadow;
    return tones[(vn(i * 0.35 + z * 0.02, z * 0.16 + j * 0.12, 6) * 4) | 0] ?? rock;
  };
}
/** Horizontally bedded cliff: beds of different colour and hardness, vertical streaks and joints. */
/** Massive jointed rock: blocks of uneven width and height, the cracks between them broken off. */
export function jointed(cols: string[], w: number, h: number, seed = 1): Soil {
  const dark = shade(cols[0], 0.74);
  return (i, j, z) => {
    const u = i - j;
    const x = u / w + vn((u * 0.7) / w, seed, seed) * 1.6 + (vn(z * 0.035, u * 0.05, seed + 1) - 0.5) * 0.7;
    const k = Math.floor(x);
    const y = z / (h * (0.7 + (h2(k, seed) % 10) / 10)) + (h2(k, seed, 2) % 9) / 9 + (vn(u * 0.25, z * 0.03, seed + 2) - 0.5) * 0.3;
    const r = Math.floor(y);
    const hv = h2(k, r, seed);
    if (x - k < 0.5 / w && hv % 3) return dark;
    if (y - r < 0.9 / h && hv % 5 > 2) return dark;
    return pick(cols, Math.floor(((hv >> 4) % 100) / 100 * (cols.length - 1) + vn(u * 0.4, z * 0.1, seed + 3) * 1.6));
  };
}
/** Rock towers [i, j, height, half-width i, half-width j] broken into steep blocks `size` steps wide. */
export function crag(list: number[][], size: number, taper: number, seed = 1): (i: number, j: number) => number {
  return (i, j) => {
    // the noise moves a point by 3.5 steps at most
    let near = false;
    for (let k = 0; k < list.length && !near; k++) near = Math.abs(i - list[k][0]) < list[k][3] * 1.12 + 3.6 && Math.abs(j - list[k][1]) < list[k][4] * 1.12 + 3.6;
    if (!near) return 0;
    const a = i + (vn(i * 0.12, j * 0.12, seed) - 0.5) * 7;
    const b = j + (vn(i * 0.12, j * 0.12, seed + 1) - 0.5) * 7;
    let z = 0;
    for (const [ci, cj, h, ri, rj] of list) {
      if (Math.abs(a - ci) > ri * 1.12 || Math.abs(b - cj) > rj * 1.12) continue;
      const e = (Math.abs((a - ci) / ri) ** 2.6 + Math.abs((b - cj) / rj) ** 2.6) ** (1 / 2.6);
      if (e >= 1.12) continue;
      // each block keeps one height: ledges and broken steps instead of a smooth cone
      const p = Math.floor(a / size);
      const q = Math.floor(b / size + (p & 1) * 0.5);
      const ledge = ((h2(p, q, seed) % 5) / 5) * 0.13 + (Math.floor(e * 4 + (h2(p, q, seed + 1) % 3) * 0.3) / 4) ** 1.5 * taper;
      z = Math.max(z, h * (1 - ledge) + (vn(i * 0.5, j * 0.5, seed) - 0.5) * 5);
    }
    return z;
  };
}
/** There-and-back step for a mover with n frames, so the loop never snaps: 0 1 2 1. */
export const pace = (f: number, n: number) => Math.min(f % n, n - (f % n));
export function strata(cols: string[], bed = 7, top?: Soil, flat = 0.9): Soil {
  const pal = cols.map((c) => [shade(c, 0.8), shade(c, 0.92), c, shade(c, 1.08)]);
  return (i, j, z, steep) => {
    if (top && steep < flat) return top(i, j, z, steep);
    const u = i - j;
    const zz = z + (vn(i * 0.06, j * 0.06, 21) - 0.5) * bed * 1.4;
    const b = Math.floor(zz / bed);
    const t = zz / bed - b;
    const p = pal[h2(b, 3) % pal.length];
    if (t < 0.12) return p[0];
    const joint = h2(Math.floor((u + b * 1.7) * 0.8), b, 4) % 7 === 0 && Math.abs(((u + b * 1.7) * 0.8) % 1) < 0.22;
    if (joint) return p[0];
    const n = vn(u * 0.5, zz * 0.22, 23);
    return p[n < 0.25 ? 1 : n > 0.75 ? 3 : 2];
  };
}

// ---------------------------------------------------------------- floors

export const grass = (c: string, seed = 1): Col => {
  const t = [shade(c, 0.84), shade(c, 0.93), c, shade(c, 1.07), shade(c, 1.16)];
  return (i, j) => {
    const n = fbm(i * 0.13, j * 0.13, seed, 3);
    const b = h2(Math.floor(i * 3), Math.floor(j * 3), seed + 5) % 17;
    return t[b === 0 ? 0 : b === 1 ? 4 : n < 0.38 ? 1 : n > 0.6 ? 3 : 2];
  };
};
/** Bare earth, gravel or rock floor. */
export const earth = (c: string, seed = 1): Col => {
  const t = [shade(c, 0.8), shade(c, 0.91), c, shade(c, 1.07), shade(c, 1.18)];
  return (i, j) => {
    const n = fbm(i * 0.17, j * 0.17, seed, 4);
    const b = h2(Math.floor(i * 2), Math.floor(j * 2), seed + 9) % 23;
    return t[b === 0 ? 0 : b === 1 ? 4 : n < 0.4 ? 1 : n > 0.62 ? 3 : 2];
  };
};
/** Wind-rippled sand. */
export const sand = (c: string, seed = 1): Col => {
  const t = [shade(c, 0.92), c, shade(c, 1.1)];
  return (i, j) => {
    const w = Math.sin(i * 1.5 + j * 0.5 + vn(i * 0.12, j * 0.12, seed) * 9);
    return t[w > 0.8 ? 0 : w < -0.8 ? 2 : h2(Math.floor(i * 2), Math.floor(j * 2), seed) % 29 === 0 ? 0 : 1];
  };
};
/** Laid slabs, a x b steps, with joints and a slightly different tone per slab. */
export const paving = (c: string, a = 4, b = a, seed = 1): Col => {
  const t = [shade(c, 0.93), c, shade(c, 1.05), shade(c, 0.97)];
  const joint = shade(c, 0.78);
  return (i, j) => {
    const l = Math.floor(j / b);
    const ii = i + (l & 1) * (a / 2);
    const k = Math.floor(ii / a);
    if (ii - k * a < 0.25 || j - l * b < 0.25) return joint;
    return t[h2(k, l, seed) & 3];
  };
};
export const cobbles = (c: string, seed = 1): Col => paving(c, 1.5, 1, seed);
export const asphalt = (c = '#4d5057'): Col => earth(c, 31);
/** Water: long horizontal swells in a few tones, with glints that drift from frame to frame. */
export const water = (c: string, f = 0, calm = 1): Col => {
  // painters are asked for per pixel by some shores: keep the last few
  for (const w of waters) if (w.f === f && w.c === c && w.calm === calm) return w.col;
  const t = [shade(c, 0.82), shade(c, 0.92), c, shade(c, 1.1), shade(c, 1.42)];
  const col: Col = (i, j) => {
    const x = i - j;
    const y = i + j;
    const n = vn(x * 0.16 + f * 0.25, y * 0.62 * calm + vn(x * 0.09, y * 0.09, 4) * 3, 3);
    if (n > 0.62 && vn(x * 0.55 - f * 0.7, y * 2.1, 12) > 0.8) return t[4];
    return t[n < 0.24 ? 0 : n < 0.42 ? 1 : n < 0.7 ? 2 : 3];
  };
  waters.unshift({ c, f, calm, col });
  if (waters.length > 6) waters.pop();
  return col;
};
const waters: { c: string; f: number; calm: number; col: Col }[] = [];

// ---------------------------------------------------------------- textured planes

/** Parallelogram O + U + V in the room (steps, steps, px), one colour per fine pixel, times tone f. */
export function tex(s: Sc, O: V3, U: V3, V: V3, f: number, fn: Mat) {
  const ux = 4 * (U[0] - U[1]);
  const uy = 2 * (U[0] + U[1] - U[2]);
  const vx = 4 * (V[0] - V[1]);
  const vy = 2 * (V[0] + V[1] - V[2]);
  const det = ux * vy - uy * vx;
  if (Math.abs(det) < 1e-6) return;
  const lu = Math.hypot(U[0], U[1], U[2] / PX_STEP);
  const lv = Math.hypot(V[0] * PX_STEP, V[1] * PX_STEP, V[2]);
  const ox = 2 * s.gx + 4 * (O[0] - O[1]);
  const oy = 2 * s.gy + 2 * (O[0] + O[1] - O[2]);
  const x0 = Math.floor(ox + Math.min(0, ux, vx, ux + vx));
  const x1 = Math.ceil(ox + Math.max(0, ux, vx, ux + vx));
  const y0 = Math.floor(oy + Math.min(0, uy, vy, uy + vy));
  const y1 = Math.ceil(oy + Math.max(0, uy, vy, uy + vy));
  const w = x1 - x0;
  buffer(s.ctx, x0, y0, w, y1 - y0, (d) => {
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const dx = x + 0.5 - ox;
        const dy = y + 0.5 - oy;
        const a = (dx * vy - dy * vx) / det;
        const b = (ux * dy - uy * dx) / det;
        if (a < 0 || a >= 1 || b < 0 || b >= 1) continue;
        const c = fn(a * lu, b * lv);
        if (c) d[(y - y0) * w + x - x0] = ink(c, f);
      }
  });
}
const FY = 0.77;
const FX = 0.98;
/** Face toward +Y (left on screen) in the plane j, u from i. */
export const wallY = (s: Sc, i: number, j: number, z: number, a: number, h: number, m: Mat, f = FY) => tex(s, [i, j, z], [a, 0, 0], [0, 0, h], f, m);
/** Face toward +X (right on screen) in the plane i, u from j. */
export const wallX = (s: Sc, i: number, j: number, z: number, b: number, h: number, m: Mat, f = FX) => tex(s, [i, j, z], [0, b, 0], [0, 0, h], f, m);
export const topOf = (s: Sc, i: number, j: number, z: number, a: number, b: number, m: Mat, f = 1.04) => tex(s, [i, j, z], [a, 0, 0], [0, b, 0], f, m);

export const flat = (c: string): Mat => () => c;
/** Coursed ashlar: `ch` px courses of blocks about `bl` steps long. */
export function stone(c: string, ch = 4, bl = 2.4, seed = 1): Mat {
  const t = [shade(c, 0.9), c, shade(c, 1.05), shade(c, 0.95), c];
  const joint = shade(c, 0.76);
  return (u, z) => {
    const r = Math.floor(z / ch);
    if (z - r * ch < 0.5) return joint;
    const uu = u + (r & 1) * bl * 0.5 + (h2(r, seed) % 5) * 0.12;
    const k = Math.floor(uu / bl);
    if (uu - k * bl < 0.25) return joint;
    return t[h2(k, r, seed) % 5];
  };
}
/** Fitted or tumbled stones of uneven size (steps). */
export function rubble(c: string, size = 1.6, seed = 1): Mat {
  const t = [shade(c, 0.82), shade(c, 0.92), c, shade(c, 1.07), shade(c, 1.14)];
  const joint = shade(c, 0.62);
  return (u, z) => {
    const x = u / size;
    const y = z / (size * 2);
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    let d1 = 9;
    let d2 = 9;
    let id = 0;
    for (let a = -1; a < 2; a++)
      for (let b = -1; b < 2; b++) {
        const hv = h2(xi + a, yi + b, seed);
        const d = hyp(xi + a + 0.15 + ((hv & 255) / 255) * 0.7 - x, yi + b + 0.15 + (((hv >> 8) & 255) / 255) * 0.7 - y);
        if (d < d1) {
          d2 = d1;
          d1 = d;
          id = hv;
        } else if (d < d2) d2 = d;
      }
    return d2 - d1 < 0.1 ? joint : t[(id >>> 16) % 5];
  };
}
export function brick(c: string, seed = 1): Mat {
  const t = [shade(c, 0.88), c, shade(c, 1.08), c, shade(c, 0.95)];
  const joint = shade(c, 0.8);
  return (u, z) => {
    const r = Math.floor(z / 2);
    if (z - r * 2 < 0.5) return joint;
    const k = Math.floor(u * 0.8 + (r & 1) * 0.5);
    return t[h2(k, r, seed) % 5];
  };
}
/** Limewashed or rendered wall: soft weather stains, damp near the ground. */
export function plaster(c: string, seed = 1): Mat {
  const t = [shade(c, 0.9), shade(c, 0.96), c, shade(c, 1.04)];
  return (u, z) => {
    const n = fbm(u * 0.3, z * 0.09, seed, 3) - Math.max(0, 0.16 - z * 0.035);
    return t[n < 0.34 ? 0 : n < 0.45 ? 1 : n < 0.68 ? 2 : 3];
  };
}
/** Horizontal weatherboards. */
export function clap(c: string, seed = 1): Mat {
  const lo = shade(c, 0.82);
  const t = [shade(c, 0.95), c, shade(c, 1.05)];
  return (u, z) => (z % 2 < 0.5 ? lo : t[h2(Math.floor(u / 5), Math.floor(z / 2), seed) % 3]);
}
/** Upright boards or logs. */
export function planks(c: string, w = 0.8, seed = 1): Mat {
  const t = [shade(c, 0.86), c, shade(c, 1.1)];
  const gap = shade(c, 0.6);
  return (u, z) => {
    const k = Math.floor(u / w);
    if (u - k * w < 0.2) return gap;
    return t[(h2(k, seed) + (vn(k * 3.1, z * 0.12, seed) > 0.6 ? 1 : 0)) % 3];
  };
}
export function shingles(c: string, seed = 1): Mat {
  const t = [shade(c, 0.84), c, shade(c, 1.1), shade(c, 0.94)];
  const lap = shade(c, 0.68);
  return (u, z) => {
    const r = Math.floor(z / 2);
    if (z - r * 2 < 0.5) return lap;
    return t[h2(Math.floor(u * 1.4 + (r & 1) * 0.5), r, seed) & 3];
  };
}
/** Clay pantiles running down the slope. */
export function pantiles(c: string, seed = 1): Mat {
  const t = [shade(c, 0.88), c, shade(c, 1.1), shade(c, 0.96)];
  const lo = shade(c, 0.66);
  return (u, z) => {
    const k = Math.floor(u);
    const r = Math.floor(z / 2.5);
    if (u - k < 0.3 || z - r * 2.5 < 0.4) return lo;
    return u - k > 0.75 ? shade(c, 1.22) : t[h2(k, r, seed) & 3];
  };
}
/** Sheet-metal roof with standing seams. */
export const seams = (c: string, w = 1.5): Mat => {
  const a = shade(c, 1.18);
  const b = shade(c, 0.86);
  return (u, z) => (u % w < 0.25 ? a : u % w < 0.5 ? b : h2(Math.floor(u / w), Math.floor(z / 9), 3) % 6 === 0 ? shade(c, 0.94) : c);
};
export function thatch(c: string, seed = 1): Mat {
  const t = [shade(c, 0.72), shade(c, 0.88), c, shade(c, 1.12)];
  return (u, z) => (z % 5 < 0.6 ? t[0] : t[1 + (h2(Math.floor(u * 4), Math.floor(z / 3), seed) % 3)]);
}

// ---------------------------------------------------------------- openings and buildings

interface Win {
  /** Spacing along the wall (steps) and between storeys (px). */
  du?: number;
  dz?: number;
  w?: number;
  h?: number;
  /** Lowest sill and highest head (px). */
  z0?: number;
  z1?: number;
  arch?: boolean;
  glass?: string;
  frame?: string | null;
  shut?: string;
  /** Lamps on behind some of the panes. */
  glow?: boolean;
}
/** Pierce a wall (len steps, H px) with a regular grid of framed windows. */
export function windowed(m: Mat, len: number, H: number, o: Win, seed = 1): Mat {
  const { du = 4, dz = 11, w = 1.6, h = 5, z0 = 4, z1 = H - 1.5, arch = false, glass = '#3b4a5c', frame = '#efe9dc', shut, glow } = o;
  const n = Math.max(1, Math.floor(len / du));
  const pitch = len / n;
  const g = [shade(glass, 0.72), glass, shade(glass, 1.35)];
  const bar = frame ? shade(frame, 0.9) : g[0];
  const sill = frame ? shade(frame, 1.08) : null;
  return (u, z) => {
    const row = Math.floor((z - z0 + 1) / dz);
    const zb = z0 + row * dz;
    if (row >= 0 && zb + h <= z1) {
      const k = Math.floor(u / pitch);
      const d = Math.abs(u - (k + 0.5) * pitch);
      const zz = z - zb;
      const head = arch ? h - w * 1.1 + Math.sqrt(Math.max(0, 1 - (d / (w / 2)) ** 2)) * w * 1.1 : h;
      if (d < w / 2 && zz >= 0 && zz < head) {
        if (glow && h2(k, row, seed) % 3 === 0) return '#ffd98a';
        if (d < 0.13 && w > 1.1) return bar;
        return zz > head - 0.9 ? g[0] : (u * 2 + zz * 0.6 + k) % 5 < 0.9 ? g[2] : g[1];
      }
      if (shut && d < w && zz >= 0 && zz < h) return Math.floor(zz) % 2 ? shut : shade(shut, 0.82);
      if (frame && d < w / 2 + 0.32 && zz >= -0.8 && zz < head + 0.9) return zz < 0 ? sill : frame;
    }
    return m(u, z);
  };
}
/** Lay a coloured patch on a material: u0..u1 steps, z0..z1 px; `arch` rounds or points its head. */
export function inlay(m: Mat, u0: number, u1: number, z0: number, z1: number, c: Mat | string, arch?: 'round' | 'point'): Mat {
  const mid = (u0 + u1) / 2;
  const half = (u1 - u0) / 2;
  const rise = arch === 'point' ? half * 3 : half * 2.2;
  return (u, z) => {
    if (u >= u0 && u < u1 && z >= z0 && z < z1) {
      const t = Math.abs(u - mid) / half;
      const head = arch === 'round' ? z1 - rise + rise * Math.sqrt(1 - t * t) : arch === 'point' ? z1 - rise + rise * (1 - t ** 1.7) ** 0.8 : z1;
      if (z < head) return typeof c === 'string' ? c : c(u - u0, z - z0);
    }
    return m(u, z);
  };
}
/** Horizontal string courses, plinth and cornice over a wall. */
export const bands = (m: Mat, list: [z0: number, z1: number, c: string][]): Mat => (u, z) => {
  for (const [a, b, c] of list) if (z >= a && z < b) return c;
  return m(u, z);
};

interface Block {
  mat: Mat;
  /** Material of the +X face when it differs. */
  matX?: Mat;
  win?: Win;
  winX?: Win | null;
  plinth?: string;
  cornice?: string;
  top?: Mat | string;
}
/** Solid block with textured faces; its foot sits at height z. */
export function block(s: Sc, i: number, j: number, z: number, a: number, b: number, h: number, o: Block) {
  const face = (m: Mat, len: number, w: Win | null | undefined, seed: number): Mat => {
    const f = w ? windowed(m, len, h, w, seed) : m;
    const list: [number, number, string][] = [];
    if (o.plinth) list.push([0, Math.min(2.5, h * 0.12), o.plinth]);
    if (o.cornice) list.push([h - 1.6, h, o.cornice], [h - 2.2, h - 1.6, shade(o.cornice, 0.72)]);
    return list.length ? bands(f, list) : f;
  };
  wallY(s, i, j + b, z, a, h, face(o.mat, a, o.win, 1));
  wallX(s, i + a, j, z, b, h, face(o.matX ?? o.mat, b, o.winX === undefined ? o.win : o.winX, 2));
  const t = o.top ?? o.cornice ?? (o.mat(1.1, 2.2) || '#c8c0b0');
  topOf(s, i, j, z + h, a, b, typeof t === 'string' ? flat(t) : t);
}
/** Gable roof with its ridge along X; the gable end faces +X. */
export function gableX(s: Sc, i: number, j: number, z: number, a: number, b: number, h: number, roof: Mat, end: Mat, over = 0.7) {
  const bb = b / 2 + over;
  const drop = (h * over) / (b / 2);
  const m = j + b / 2;
  tex(s, [i - over, m - bb, z - drop], [a + 2 * over, 0, 0], [0, bb, h + drop], 1.12, roof);
  tex(s, [i + a, m - b / 2, z], [0, b, 0], [0, 0, h], FX, (u, v) => (v < h * (1 - Math.abs(u - b / 2) / (b / 2)) ? end(u, v) : null));
  tex(s, [i - over, m + bb, z - drop], [a + 2 * over, 0, 0], [0, -bb, h + drop], 0.84, roof);
}
/** Gable roof with its ridge along Y; the gable end faces +Y. */
export function gableY(s: Sc, i: number, j: number, z: number, a: number, b: number, h: number, roof: Mat, end: Mat, over = 0.7) {
  const aa = a / 2 + over;
  const drop = (h * over) / (a / 2);
  const m = i + a / 2;
  tex(s, [m - aa, j - over, z - drop], [0, b + 2 * over, 0], [aa, 0, h + drop], 0.78, roof);
  tex(s, [m - a / 2, j + b, z], [a, 0, 0], [0, 0, h], FY, (u, v) => (v < h * (1 - Math.abs(u - a / 2) / (a / 2)) ? end(u, v) : null));
  tex(s, [m + aa, j - over, z - drop], [0, b + 2 * over, 0], [-aa, 0, h + drop], 1.06, roof);
}
/** Hipped roof (a pyramid when a = b). */
export function hip(s: Sc, i: number, j: number, z: number, a: number, b: number, h: number, roof: Mat, over = 0.8) {
  const i0 = i - over;
  const j0 = j - over;
  const A = a + 2 * over;
  const Bb = b + 2 * over;
  const m = Math.min(A, Bb) / 2;
  const len = hyp(m * PX_STEP, h);
  tex(s, [i0, j0, z], [A, 0, 0], [0, m, h], 1.12, (u, v) => (u > (v / len) * m && u < A - (v / len) * m ? roof(u, v) : null));
  tex(s, [i0, j0, z], [0, Bb, 0], [m, 0, h], 0.72, (u, v) => (u > (v / len) * m && u < Bb - (v / len) * m ? roof(u, v) : null));
  tex(s, [i0, j0 + Bb, z], [A, 0, 0], [0, -m, h], 0.82, (u, v) => (u > (v / len) * m && u < A - (v / len) * m ? roof(u, v) : null));
  tex(s, [i0 + A, j0, z], [0, Bb, 0], [-m, 0, h], 1.04, (u, v) => (u > (v / len) * m && u < Bb - (v / len) * m ? roof(u, v) : null));
}
interface House {
  win?: Win;
  /** Roof covering; null = a flat roof with a parapet. */
  roof?: Mat | null;
  rh?: number;
  ridge?: 'x' | 'y';
  door?: string;
  z?: number;
  chimney?: string;
  mat?: Mat;
}
/** Small house: textured walls, framed windows, a door on the +Y face and a proper roof. */
export function house(s: Sc, i: number, j: number, a: number, b: number, h: number, wall: string, o: House = {}) {
  const z = o.z ?? 0;
  const m = o.mat ?? plaster(wall, (i * 7 + j) | 0);
  const win: Win = { du: 4, dz: 10, w: 1.4, h: 4.5, z0: 4, ...o.win };
  const n = Math.max(1, Math.floor(a / (win.du ?? 4)));
  const mid = ((n >> 1) + 0.5) * (a / n);
  let front = windowed(m, a, h, win, i | 0);
  if (o.door) front = inlay(inlay(front, mid - 1.1, mid + 1.1, 0, 8, win.frame ?? '#efe9dc'), mid - 0.75, mid + 0.75, 0, 7.2, planks(o.door, 0.5));
  wallY(s, i, j + b, z, a, h, bands(front, [[0, 1.2, shade(wall, 0.72)]]));
  wallX(s, i + a, j, z, b, h, bands(windowed(m, b, h, win, j | 0), [[0, 1.2, shade(wall, 0.72)]]));
  if (o.chimney) block(s, i + a * 0.25, j + b * 0.3, z + h, 1.6, 1.4, (o.rh ?? 6) + 4, { mat: brick(o.chimney), top: '#3a322c' });
  if (o.roof === null || o.roof === undefined) {
    topOf(s, i, j, z + h, a, b, flat(shade(wall, 0.72)));
    block(s, i, j, z + h, a, 0.7, 1.6, { mat: flat(wall) });
    block(s, i, j, z + h, 0.7, b, 1.6, { mat: flat(wall) });
    block(s, i, j + b - 0.7, z + h, a, 0.7, 1.6, { mat: flat(wall) });
    block(s, i + a - 0.7, j, z + h, 0.7, b, 1.6, { mat: flat(wall) });
  } else if (o.ridge === 'y') gableY(s, i, j, z + h, a, b, o.rh ?? 6, o.roof, m);
  else gableX(s, i, j, z + h, a, b, o.rh ?? 6, o.roof, m);
}

// ---------------------------------------------------------------- turned solids

/** Solid of revolution round (ci, cj): rad(z) in steps, h px tall. `skin` gets the azimuth 0..1 and height. */
export function turned(s: Sc, ci: number, cj: number, z0: number, h: number, rad: (z: number) => number, skin: string | ((az: number, z: number) => string | null), top?: string) {
  let rm = 0;
  for (let z = 0; z <= h; z += 0.5) rm = Math.max(rm, rad(z));
  const hw = Math.ceil(4 * Math.SQRT2 * rm);
  const lift = Math.ceil(2 * (h + Math.SQRT2 * rm)) + 1;
  const w = 2 * hw;
  const H = lift + Math.ceil(2 * Math.SQRT2 * rm) + 1;
  const ox = Math.round(2 * (s.gx + 2 * (ci - cj)));
  const oy = Math.round(2 * (s.gy + ci + cj - z0));
  buffer(s.ctx, ox - hw, oy - lift, w, H, (d) => {
    const rs: [number, number, number][] = [];
    for (let z = h; z >= 0; z -= 0.5) rs.push([z, rad(z), (-(rad(z + 0.5) - rad(z - 0.5)) / 1) * PX_STEP]);
    for (let x = 0; x < w; x++) {
      let ya = 1e9;
      let yb = -1e9;
      const xx = (x + 0.5 - hw) / 4;
      for (const [z, r, nz] of rs) {
        const t = xx / (Math.SQRT2 * r);
        if (r <= 0 || t <= -1 || t >= 1) continue;
        const sum = Math.SQRT2 * r * Math.sqrt(1 - t * t);
        const y0 = Math.floor((-sum - z) * 2) + lift;
        const y1 = Math.floor((sum - z) * 2) + lift;
        const put = (from: number, to: number, side: 1 | -1) => {
          if (from > to) return;
          const di = (side * sum + xx * 2) / 2;
          const dj = (side * sum - xx * 2) / 2;
          let c: string | null = typeof skin === 'string' ? skin : skin((Math.atan2(dj, di) / (2 * Math.PI) + 1) % 1, z);
          let f = lit(di / r, dj / r, nz);
          if (z === h && top) {
            c = top;
            f = 1.02;
          }
          if (!c) return;
          const v = ink(c, f);
          for (let y = Math.max(0, from); y <= Math.min(H - 1, to); y++) d[y * w + x] = v;
        };
        if (ya > yb) {
          put(y0, y1, 1);
          ya = y0;
          yb = y1;
        } else {
          put(y0, ya - 1, -1);
          put(yb + 1, y1, 1);
          ya = Math.min(ya, y0);
          yb = Math.max(yb, y1);
        }
      }
    }
  });
}
/** Dome of radius r steps, h px high; p below 1 swells it, ribs mark it round. */
export function cupola(s: Sc, ci: number, cj: number, z0: number, r: number, h: number, c: string, ribs = 0, bulb = 0) {
  const lo = shade(c, 0.84);
  const hi = shade(c, 1.12);
  turned(s, ci, cj, z0, h, (z) => {
    const t = clamp(z / h);
    return r * Math.sqrt(Math.max(0, 1 - t ** 2)) * (1 + bulb * Math.sin(Math.min(1, t * 2.2) * Math.PI));
  }, ribs ? (az) => {
    const a = (az * ribs) % 1;
    return a < 0.22 ? lo : a > 0.8 ? hi : c;
  } : c);
}
/** Conical or pyramidal cap, slightly bell-cast. */
export const spire = (s: Sc, ci: number, cj: number, z0: number, r: number, h: number, c: string) =>
  turned(s, ci, cj, z0, h, (z) => r * (1 - z / h) ** 1.08, (az, z) => (z % 2.5 < 0.5 ? shade(c, 0.8) : h2(Math.floor(az * 26), Math.floor(z / 2.5), 3) % 4 === 0 ? shade(c, 0.92) : c));
export function finial(ctx: C2, x: number, y: number, h: number, c = '#e3b93c') {
  px(ctx, x - 0.25, y - h, 0.5, h, c);
  px(ctx, x - 0.75, y - h * 0.55, 1.5, 1.5, shade(c, 1.2));
}
export function cross(ctx: C2, x: number, y: number, h: number, c = '#e8dcae') {
  px(ctx, x - 0.25, y - h, 1, h, c);
  px(ctx, x - h * 0.24, y - h * 0.76, h * 0.52, 1, c);
}

// ---------------------------------------------------------------- cached lumps: crowns and rocks

type Put = (x: number, y: number, c: string, f?: number) => void;
const stamps = new Map<string, HTMLCanvasElement>();
/** Shape of a stamp without its main colour: per pixel an index into `inks` (0 = clear), a null colour is the main one. */
interface Shape {
  code: Uint8Array;
  inks: [string | null, number][];
}
const shapes = new Map<string, Shape>();
/** A small drawing kept for reuse: w x h logical px, its foot at (w / 2, h). `shape` + main colour `tint` name it. */
function stamp(ctx: C2, shape: string, tint: string, x: number, y: number, w: number, h: number, draw: (put: Put, w2: number, h2: number) => void) {
  const key = shape + tint;
  let c = stamps.get(key);
  if (!c) {
    const W = Math.ceil(w * 2);
    const H = Math.ceil(h * 2);
    let sh = shapes.get(shape);
    if (!sh) {
      const code = new Uint8Array(W * H);
      const inks: [string | null, number][] = [];
      draw((a, b, col, f = 1) => {
        const p = Math.round(a);
        const q = Math.round(b);
        if (p < 0 || q < 0 || p >= W || q >= H) return;
        const main = col === tint ? null : col;
        let n = 0;
        while (n < inks.length && (inks[n][1] !== f || inks[n][0] !== main)) n++;
        if (n === inks.length) inks.push([main, f]);
        code[q * W + p] = n + 1;
      }, W, H);
      sh = { code, inks };
      if (shapes.size > 600) shapes.clear();
      shapes.set(shape, sh);
    }
    const { code, inks } = sh;
    c = canvas(W, H, (g) => {
      const img = new ImageData(W, H);
      const d = new Uint32Array(img.data.buffer);
      const words = [0, ...inks.map(([col, f]) => ink(col ?? tint, f))];
      for (let k = 0; k < code.length; k++) if (code[k]) d[k] = words[code[k]];
      g.putImageData(img, 0, 0);
    });
    if (stamps.size > 900) stamps.clear();
    stamps.set(key, c);
  }
  ctx.drawImage(c, Math.round(x * 2 - c.width / 2) / 2, Math.round(y * 2 - c.height) / 2, c.width / 2, c.height / 2);
}
/** Balls lit as one mass: [x, y (up), radius], fine pixels. `leaf` roughens the edge and speckles it. */
function lumps(put: Put, ox: number, oy: number, balls: number[][], c: string, leaf: number, seed: number) {
  let x0 = 1e9;
  let x1 = -1e9;
  let y0 = 1e9;
  let y1 = -1e9;
  for (const [bx, by, r] of balls) {
    x0 = Math.min(x0, bx - r);
    x1 = Math.max(x1, bx + r);
    y0 = Math.min(y0, by - r);
    y1 = Math.max(y1, by + r);
  }
  const span = Math.max(1, y1 - y0);
  const row: number[][] = [];
  for (let y = Math.floor(y0); y <= y1; y++) {
    // only the balls this row cuts through
    row.length = 0;
    for (const b of balls) if (Math.abs(y - b[1]) < b[2]) row.push(b);
    for (let x = Math.floor(x0); x <= x1; x++) {
      let best = -1e9;
      let nx = 0;
      let ny = 0;
      let rim = 1;
      for (let n = 0; n < row.length; n++) {
        const b = row[n];
        const r = b[2];
        const u = (x - b[0]) / r;
        const v = (y - b[1]) / r;
        const k = u * u + v * v;
        if (k >= 1) continue;
        const nf = Math.sqrt(1 - k);
        const dep = (b[3] ?? 0) + nf * r;
        if (dep > best) {
          best = dep;
          nx = u;
          ny = v;
          rim = nf;
        }
      }
      if (best === -1e9) continue;
      const hv = h2(x >> 1, y >> 1, seed);
      if (leaf && rim < 0.3 && hv % 3 === 0) continue;
      const l = 0.42 * nx + 0.5 * ny + 0.3 * rim + 0.34 * ((y - y0) / span) - 0.1 + ((hv & 7) / 7 - 0.5) * 0.3 * (leaf || 0.35);
      const f = l > 0.72 ? 1.3 : l > 0.5 ? 1.14 : l > 0.27 ? 1 : l > 0.05 ? 0.84 : l > -0.18 ? 0.7 : 0.58;
      put(ox + x, oy - y, c, f);
    }
  }
}
const soft = (ctx: C2, x: number, y: number, rx: number) => ell(ctx, x - rx * 0.35, y, rx, Math.max(1, rx * 0.36), 'rgba(20,26,20,0.26)');
/** Broad-leaved tree: a branching trunk under a crown of leaf clumps. */
export function tree(ctx: C2, x: number, y: number, r: number, c = '#3a7a35', kind: 'round' | 'flat' | 'tall' = 'round') {
  const v = h2(x | 0, y | 0, 5) % 4;
  const rr = Math.round(r * 2) / 2;
  soft(ctx, x, y, rr * 0.9);
  const tall = kind === 'tall' ? 1.7 : kind === 'flat' ? 0.55 : 0.92;
  const trunk = kind === 'flat' ? rr * 1.9 : rr * 0.9;
  stamp(ctx, `t${kind}${rr}|${v}`, c, x, y, rr * 2.7, trunk + rr * 2.1 * tall + 3, (put, W, H) => {
    const ox = W / 2;
    const th = trunk * 2 + rr * tall;
    const tw = Math.max(1, rr * 0.16);
    for (let k = 0; k < th; k++) for (let a = -tw; a <= tw; a++) put(ox + a + Math.sin(k * 0.12 + v) * 0.8, H - 1 - k, '#6b5442', a > 0 ? 1.1 : 0.72);
    const balls: number[][] = [];
    const cy = trunk * 2 + rr * tall;
    const n = 9;
    for (let k = 0; k < n; k++) {
      const hv = h2(k, v, 17);
      const a = (k / n) * 6.28 + v;
      const d = k === 0 ? 0 : 0.42 + (hv % 30) / 100;
      balls.push([Math.cos(a) * d * rr * 2 * (kind === 'tall' ? 0.5 : 1), cy + Math.sin(a) * d * rr * 2 * tall * 0.85, rr * 2 * (0.4 + ((hv >> 6) % 14) / 100) * (kind === 'flat' ? 0.75 : 1), Math.cos(a * 2) * rr * 0.4]);
    }
    lumps(put, ox, H - 1, balls, c, 1, v + 3);
  });
}
/** Conifer with drooping tiers. */
export function pine(ctx: C2, x: number, y: number, h: number, c = '#2a5a3a') {
  const v = h2(x | 0, y | 0, 6) % 4;
  const hh = Math.round(h);
  soft(ctx, x, y, hh * 0.24);
  stamp(ctx, `p${hh}|${v}`, c, x, y, hh * 0.62 + 4, hh + 2, (put, W, H) => {
    const ox = W / 2;
    const n = hh * 2;
    for (let k = 0; k < n * 0.16; k++) for (let a = -1; a <= 1; a++) put(ox + a, H - 1 - k, '#5b4637', a > 0 ? 1.1 : 0.75);
    const tier = Math.max(4, n / 8);
    for (let k = 0; k < n * 0.9; k++) {
      const down = k / (n * 0.9);
      const t = (k % tier) / tier;
      const w = (0.55 + t * 0.45) * (down * 0.92 + 0.06) * n * 0.26;
      for (let a = -Math.ceil(w); a <= w; a++) {
        const hv = h2(a, k, v + 9);
        const droop = Math.abs(a) / Math.max(1, w);
        if (droop > 0.72 && hv % 3 === 0) continue;
        const f = (a > w * 0.25 ? 1.12 : a < -w * 0.35 ? 0.76 : 0.94) * (t > 0.78 ? 0.78 : t < 0.2 ? 1.14 : 1) * (hv % 5 === 0 ? 1.12 : 1);
        put(ox + a, H - 2 - n + k + droop * tier * 0.5, c, f);
      }
    }
  });
}
/** Palm: a ringed, leaning trunk and arching feathered fronds. */
export function palm(ctx: C2, x: number, y: number, h: number, lean = 3, c = '#3f8a3c', size = 1) {
  soft(ctx, x, y, 6 * size);
  const v = h2(x | 0, y | 0, 8) % 3;
  const span = 13 * size;
  stamp(ctx, `a${h}|${lean}|${size}|${v}`, c, x, y, 2 * (span + Math.abs(lean)) + 6, h + 11 * size, (put, W, H) => {
    const ox = W / 2;
    for (let k = 0; k < h * 2; k++) {
      const o = lean * 2 * (k / (2 * h)) ** 2;
      const wd = k < 6 ? 2 : 1.4;
      for (let a = -wd; a <= wd; a++) put(ox + o + a, H - 1 - k, '#94795a', (k % 5 < 1 ? 0.66 : 1) * (a > 0 ? 1.12 : 0.82));
    }
    const tx = ox + lean * 2;
    const ty = H - 1 - h * 2;
    for (let n = 0; n < 11; n++) {
      const a = (n / 11) * 6.283 + v * 0.4;
      const back = Math.sin(a) < -0.1;
      for (let t = 0; t < 1; t += 0.03) {
        const L = span * 2 * (0.82 + (h2(n, v) % 20) / 100);
        const fx = tx + Math.cos(a) * t * L;
        const fy = ty - Math.sin(t * 2.2) * 8 * size + t * t * 15 * size + Math.sin(a) * t * 9 * size;
        const w = Math.sin(Math.min(1, t * 1.25 + 0.15) * Math.PI) * 3.4 * size;
        put(fx, fy, c, back ? 0.8 : 1.25);
        for (let b = 1; b <= w; b++) if ((Math.floor(t * 33) + b) % 3) put(fx + b * 0.2, fy + b, c, back ? 0.62 : t > 0.4 && Math.cos(a) > 0 ? 1.05 : 0.84);
      }
    }
    for (let a = -2; a < 3; a++) put(tx + a, ty + 1, '#6b4a2e');
  });
}
export function bush(ctx: C2, x: number, y: number, r: number, c = '#4f7f3a') {
  const v = h2(x | 0, y | 0, 4) % 4;
  const rr = Math.max(1.5, Math.round(r * 2) / 2);
  stamp(ctx, `b${rr}|${v}`, c, x, y + rr * 0.25, rr * 2.6, rr * 1.7 + 1, (put, W, H) =>
    lumps(put, W / 2, H - 1, [[-rr * 0.9, rr * 0.8, rr], [rr * 0.8, rr * 0.75, rr * 0.95, 1], [0, rr * 1.5, rr * 1.25, 1 + (v & 1)]], c, 1, v));
}
/** Weathered boulder, rx px half-width and h px tall. */
export function rock(ctx: C2, x: number, y: number, rx: number, h: number, c = '#9a948a') {
  const v = h2(x | 0, y | 0, 3) % 5;
  const a = Math.max(1, Math.round(rx * 2) / 2);
  const b = Math.max(1, Math.round(h * 2) / 2);
  soft(ctx, x, y, a);
  stamp(ctx, `r${a}|${b}|${v}`, c, x, y + a * 0.3, a * 2.2 + 2, b + a * 0.4 + 2, (put, W, H) => {
    const ox = W / 2;
    const hh = b * 2 + a * 0.6;
    for (let yy = 0; yy < hh; yy++)
      for (let xx = -a * 2; xx <= a * 2; xx++) {
        const u = xx / (a * 2);
        const w = 1 + (vn(xx * 0.14 + 40, yy * 0.14, v) - 0.5) * 0.4;
        const t = yy / hh;
        const lim = t < 0.35 ? 0.86 + t * 0.4 : Math.sqrt(Math.max(0, 1 - ((t - 0.35) / 0.65) ** 2));
        if (Math.abs(u) > lim * w) continue;
        const n = vn(xx * 0.2, yy * 0.26, v + 11);
        const crack = Math.abs(vn(xx * 0.09, yy * 0.06, v + 20) - 0.5) < 0.025;
        const l = 0.5 * u + 0.85 * t + (n - 0.5) * 0.7;
        put(ox + xx, H - 1 - yy, c, crack ? 0.66 : l > 0.95 ? 1.2 : l > 0.62 ? 1.08 : l > 0.3 ? 0.95 : l > 0 ? 0.8 : 0.66);
      }
  });
}
/** Ribbed column cactus with raised arms. */
export function cactus(ctx: C2, x: number, y: number, h: number, c = '#4f8246') {
  soft(ctx, x, y, 3);
  const stem = (cx: number, by: number, hh: number, w: number) => {
    for (let k = 0; k < w * 2; k++) px(ctx, cx - w / 2 + k * 0.5, by - hh + (k === 0 || k === w * 2 - 1 ? 0.5 : 0), 0.5, hh, shade(c, k % 2 ? 0.74 : k < w ? 0.92 : 1.12));
  };
  stem(x, y, h, 3);
  stem(x - 3.5, y - h * 0.42, h * 0.34, 2);
  px(ctx, x - 4, y - h * 0.46, 3, 1.5, shade(c, 0.8));
  stem(x + 3.5, y - h * 0.34, h * 0.42, 2);
  px(ctx, x + 1, y - h * 0.38, 3, 1.5, c);
}

// ---------------------------------------------------------------- people, vehicles, boats

export const CLOTH = ['#c94f43', '#3f7fb5', '#e0b13c', '#4e9a5c', '#8a5a9e', '#e9e6de', '#d07a35', '#3c4a5c', '#2f8f86', '#d9738f'];
export const SKIN = ['#f0c8a0', '#e0ac69', '#c68642', '#8d5524', '#f5d0b5'];
const HAIR = ['#2e2420', '#4a3426', '#7a5636', '#1e1a1a', '#b08a50'];
export function person(ctx: C2, x: number, y: number, c: string, skin = '#e0ac69', hat?: string) {
  const hv = h2(Math.round(x * 2), Math.round(y * 2), 13);
  ell(ctx, x - 1, y, 2.5, 0.75, 'rgba(20,20,24,0.3)');
  const leg = pick(['#39424f', '#5a4f43', '#2f3338', '#6b7784'], hv);
  const stride = (hv >> 3) & 1;
  px(ctx, x - 1, y - 3, 1, 3, shade(leg, 0.82));
  px(ctx, x + 0.5, y - 3, 1, 3 - stride * 0.5, leg);
  px(ctx, x - 1, y - 6, 2.5, 3.5, c);
  px(ctx, x - 1, y - 6, 0.75, 3.5, shade(c, 0.74));
  px(ctx, x + 1, y - 6, 0.5, 3, shade(c, 1.16));
  px(ctx, x - 1.5, y - 5.5, 0.5, 2.5, shade(c, 0.66));
  px(ctx, x + 1.5, y - 5.5, 0.5, 2.5, skin);
  px(ctx, x - 0.5, y - 8, 1.5, 2, skin);
  px(ctx, x - 0.5, y - 8.5, 1.5, 1, hat ?? pick(HAIR, hv >> 5));
  if (hat) px(ctx, x - 1.25, y - 7.75, 3, 0.5, shade(hat, 0.85));
  else px(ctx, x - 0.75, y - 8, 0.5, 1.5, pick(HAIR, hv >> 5));
}
/** People scattered over a rectangle, sorted back to front; z may follow the terrain. */
export function crowd(s: Sc, i0: number, j0: number, a: number, b: number, n: number, seed = 1, z: number | ((i: number, j: number) => number) = 0, f = 0) {
  const list: [number, number, number][] = [];
  for (let k = 0; k < n; k++) {
    const hv = h2(k, seed, 7);
    const dir = k % 2 ? 1 : -1;
    list.push([i0 + ((((hv % (a * 4)) / 4 + f * dir * 0.7) % a) + a) % a, j0 + (((hv >>> 8) % (b * 4)) / 4), hv]);
  }
  list.sort((p, q) => p[0] + p[1] - (q[0] + q[1]));
  for (const [i, j, hv] of list) {
    const q = s.q(i, j, typeof z === 'number' ? z : z(i, j));
    person(s.ctx, q.x, q.y, pick(CLOTH, hv >>> 12), pick(SKIN, hv >>> 16));
  }
}
type Item = [number, () => void];
/** Painter's list: add things with a depth key (i + j), then draw back to front. */
export function layer() {
  const list: Item[] = [];
  return {
    add: (d: number, fn: () => void) => list.push([d, fn]),
    run: () => list.sort((a, b) => a[0] - b[0]).forEach((it) => it[1]()),
  };
}
/** Car driving along X (or Y): lit body, glasshouse, wheels and lamps. */
export function car(s: Sc, i: number, j: number, c: string, o: { len?: number; h?: number; along?: 'x' | 'y'; z?: number; bus?: boolean } = {}) {
  const { len = 6, h = 2.5, along = 'x', z = 0, bus = false } = o;
  const w = bus ? 3.4 : 2.8;
  const [a, b] = along === 'x' ? [len, w] : [w, len];
  const glass = '#34424f';
  const q = s.q(i + a / 2, j + b / 2, z);
  ell(s.ctx, q.x - 1, q.y + 0.5, (a + b) * 0.95, (a + b) * 0.42, 'rgba(16,18,24,0.28)');
  const body: Block = { mat: (_, v) => (v < 0.6 ? shade(c, 0.6) : v > h - 0.6 ? shade(c, 1.15) : c), top: shade(c, 1.1) };
  block(s, i, j, z + 1, a, b, h, body);
  const cab = bus ? 5.5 : 2.4;
  const g: Mat = (u, v) => (v > cab - 0.7 || v < 0.4 || u % 1.8 < 0.35 ? c : glass);
  if (along === 'x') block(s, i + (bus ? 0.2 : len * 0.22), j + 0.3, z + 1 + h, bus ? len - 0.4 : len * 0.5, b - 0.6, cab, { mat: g, top: shade(c, bus ? 1.2 : 1.05) });
  else block(s, i + 0.3, j + (bus ? 0.2 : len * 0.26), z + 1 + h, a - 0.6, bus ? len - 0.4 : len * 0.5, cab, { mat: g, top: shade(c, bus ? 1.2 : 1.05) });
  for (const t of bus ? [0.18, 0.5, 0.82] : [0.2, 0.8]) {
    const p = along === 'x' ? s.q(i + len * t, j + b, z + 1) : s.q(i + a, j + len * t, z + 1);
    ell(s.ctx, p.x, p.y, 1.4, 1.5, '#1c2026');
    px(s.ctx, p.x - 0.5, p.y - 0.5, 1, 1, '#8a9098');
  }
  if (along === 'x') {
    const p = s.q(i + len, j + 0.4, z + 2.4);
    px(s.ctx, p.x - 1, p.y, 1, 1, '#fff2c0');
    const p2 = s.q(i + len, j + b - 0.5, z + 2.4);
    px(s.ctx, p2.x - 0.5, p2.y, 1, 1, '#fff2c0');
  }
}
/** Open boat along X with a pointed bow, a gunwale and its wake. */
export function boat(s: Sc, i: number, j: number, len: number, w: number, c: string, o: { h?: number; inside?: string; bow?: number } = {}) {
  const { h = 2.5, inside = '#7a5a3c', bow = len * 0.28 } = o;
  const Q = (a: number, b: number, z: number): [number, number] => {
    const p = s.q(i + a, j + b, z);
    return [p.x, p.y];
  };
  poly(s.ctx, [Q(-0.6, w + 0.6, 0), Q(len - bow, w + 0.6, 0), Q(len + 0.8, w / 2, 0), Q(len - bow, -0.4, 0)], 'rgba(235,246,250,0.55)');
  poly(s.ctx, [Q(0, w, 0), Q(len - bow, w, 0), Q(len, w / 2, 0.5), Q(len, w / 2, h + 1), Q(len - bow, w, h), Q(0, w, h)], shade(c, 0.78));
  poly(s.ctx, [Q(len - bow, 0, 0), Q(len, w / 2, 0.5), Q(len, w / 2, h + 1), Q(len - bow, 0, h)], c);
  poly(s.ctx, [Q(0, 0, h), Q(len - bow, 0, h), Q(len, w / 2, h + 1), Q(len - bow, w, h), Q(0, w, h)], shade(c, 1.14));
  poly(s.ctx, [Q(0.5, 0.5, h), Q(len - bow, 0.5, h), Q(len - 1.2, w / 2, h), Q(len - bow, w - 0.5, h), Q(0.5, w - 0.5, h)], inside);
  poly(s.ctx, [Q(0.5, 0.5, h), Q(len - bow, 0.5, h), Q(len - bow, 1, h - 0.6), Q(0.5, 1, h - 0.6)], shade(inside, 0.66));
}
export function lamp(s: Sc, i: number, j: number, h = 14, c = '#2f353c') {
  const q = s.q(i, j);
  px(s.ctx, q.x - 1, q.y - 1.5, 2, 1.5, c);
  px(s.ctx, q.x - 0.25, q.y - h, 0.75, h, c);
  px(s.ctx, q.x - 1, q.y - h - 2, 2, 2.5, '#fff2c4');
  px(s.ctx, q.x - 1, q.y - h - 2.5, 2, 0.5, c);
}
/** Post-and-rail fence between two floor points. */
export function fence(s: Sc, i0: number, j0: number, i1: number, j1: number, z = 0, h = 3.5, c = '#8a6f52', gap = 3) {
  const n = Math.max(1, Math.round(hyp(i1 - i0, j1 - j0) / gap));
  const a = s.q(i0, j0, z);
  const b = s.q(i1, j1, z);
  for (const k of [0.92, 0.5]) line(s.ctx, a.x, a.y - h * k, b.x, b.y - h * k, k > 0.6 ? c : shade(c, 0.8), 0.5);
  for (let k = 0; k <= n; k++) {
    const x = a.x + ((b.x - a.x) * k) / n;
    const y = a.y + ((b.y - a.y) * k) / n;
    px(s.ctx, x - 0.25, y - h, 0.75, h, shade(c, 0.72));
  }
}
/** Steam or smoke: overlapping puffs, lit on the right, thinning as they rise. */
export function plume(ctx: C2, x: number, y: number, f: number, h: number, w: number, c = [235, 238, 242], a = 0.5) {
  const n = Math.round(h / 3);
  for (let k = n; k >= 0; k--) {
    const t = k / n;
    const r = 1.5 + t * w;
    const ox = Math.sin(k * 0.5 + f * 2.1) * (1 + t * w * 0.4) + t * w * 0.7;
    const al = a * (1 - t * 0.75);
    ell(ctx, x + ox, y - t * h, r, r * 0.8, `rgba(${c[0] * 0.8 | 0},${c[1] * 0.82 | 0},${c[2] * 0.86 | 0},${al.toFixed(2)})`);
    ell(ctx, x + ox + r * 0.25, y - t * h - r * 0.2, r * 0.66, r * 0.5, `rgba(${c[0]},${c[1]},${c[2]},${al.toFixed(2)})`);
  }
}
/** Low cloud drifting through valleys: banks of soft puffs with a flat foot. */
export function mist(ctx: C2, x: number, y: number, w: number, n: number, seed: number, f = 0, a = 0.4) {
  for (let k = 0; k < n; k++) {
    const hv = h2(k, seed, 9);
    const cx = x + (hv % Math.max(1, w | 0)) + ((f * 2 + k) % 5);
    const cy = y + ((hv >>> 9) % 14);
    const r = 12 + (hv % 16);
    ell(ctx, cx, cy + 1, r, 1.6, `rgba(214,224,232,${a * 0.45})`);
    for (let p = 0; p < 7; p++) {
      const t = (p / 6) * 2 - 1;
      const b = (1 - t * t * 0.8) * (2.6 + (h2(p, k, seed) % 5) * 0.5);
      ell(ctx, cx + t * r * 0.8, cy - b * 0.45, b * 2, b, `rgba(${p % 2 ? '240,245,249' : '226,234,241'},${a * 0.5})`);
    }
  }
}
/** Falling water for a wall face: bright streaks that slide down from frame to frame. */
export const falls = (f: number, seed = 1, c = '#cfe6ef'): Mat => {
  const t = [shade(c, 0.84), c, shade(c, 1.45), '#ffffff'];
  return (u, z) => {
    const n = vn(u * 3.1, z * 0.1 + f * 0.9, seed) * 0.65 + vn(u * 6.3, z * 0.3 + f * 2.1, seed + 1) * 0.35;
    return t[n < 0.32 ? 0 : n < 0.5 ? 1 : n < 0.66 ? 2 : 3];
  };
};
/** Spray at the foot of a fall. */
export function foam(ctx: C2, x: number, y: number, w: number, f: number, n = 14) {
  for (let k = 0; k < n; k++) {
    const hv = h2(k, f, 31);
    const r = 1.5 + (hv % 5) * 0.7;
    ell(ctx, x - w + ((hv >>> 4) % Math.max(1, Math.round(2 * w))), y - ((hv >>> 10) % 7), r, r * 0.55, k % 3 ? 'rgba(236,246,250,0.6)' : 'rgba(255,255,255,0.85)');
  }
}
export function tent(ctx: C2, x: number, y: number, c: string, r = 5) {
  ell(ctx, x - 1, y + 0.5, r + 1, 1.6, 'rgba(20,24,20,0.25)');
  poly(ctx, [[x - r, y - 0.5], [x + 1, y + 1.5], [x - 0.5, y - r * 1.1]], shade(c, 0.74));
  poly(ctx, [[x + 1, y + 1.5], [x + r, y - 1.5], [x + r * 0.45, y - r * 1.25], [x - 0.5, y - r * 1.1]], c);
  poly(ctx, [[x - 1.6, y + 0.4], [x + 0.2, y + 1], [x - 0.7, y - r * 0.75]], shade(c, 0.4));
}
/** Rope or cable with sag. */
export function cable(ctx: C2, x0: number, y0: number, x1: number, y1: number, sag: number, c = '#2d3436', w = 0.5) {
  const n = Math.max(8, Math.round(Math.abs(x1 - x0) / 3));
  let px0 = x0;
  let py0 = y0;
  for (let k = 1; k <= n; k++) {
    const t = k / n;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t + sag * 4 * t * (1 - t);
    line(ctx, px0, py0, x, y, c, w);
    px0 = x;
    py0 = y;
  }
}
/** Cable-car cabin hanging from (x, y). */
export function gondola(ctx: C2, x: number, y: number, c: string, k = 1) {
  px(ctx, x - 1.5, y - 0.5, 3, 1, '#4a5058');
  px(ctx, x - 0.25, y, 0.75, 4 * k, '#2d3436');
  const w = 7 * k;
  const h = 6.5 * k;
  const t = y + 4 * k;
  px(ctx, x - w / 2 + 0.5, t - 0.5, w - 1, 0.5, shade(c, 1.2));
  px(ctx, x - w / 2, t, w, h, c);
  px(ctx, x - w / 2, t, w * 0.42, h, shade(c, 0.75));
  px(ctx, x - w / 2 + 0.75, t + 1, w * 0.42 - 1.25, h * 0.45, '#5f7f92');
  px(ctx, x - w / 2 + w * 0.42 + 0.5, t + 1, w * 0.58 - 1.25, h * 0.45, '#a9cede');
  px(ctx, x - w / 2 + 0.5, t + h, w - 1, 0.5, shade(c, 0.55));
}
export function stars(ctx: C2, x0: number, y0: number, w: number, h: number, n: number, seed = 3) {
  for (let k = 0; k < n; k++) {
    const hv = h2(k, seed, 11);
    const r = hv % 9 === 0 ? 1 : 0.5;
    px(ctx, x0 + (hv % w), y0 + ((hv >>> 10) % h), r, r, hv % 5 === 0 ? '#fff0c4' : hv % 3 === 0 ? '#c9d6f5' : '#f5f6fa');
  }
}
export type { C2 };
export { ell, h2, line, poly, px };

// ---------------------------------------------------------------- lettering, animals, cracked floors

/** Lettering as a wall material: drawn from the pixel font, sheared with the wall. k = px per font dot. */
export function lettering(str: string, k: number, c: string, back: string | null, flip = false): { m: Mat; len: number; h: number } {
  const dots = new Set<number>();
  let w = 0;
  let h = 0;
  drawText((x, y, a, b) => {
    for (let p = 0; p < a; p++)
      for (let q = 0; q < b; q++) {
        dots.add((y + q) * 1024 + x + p);
        w = Math.max(w, x + p + 1);
        h = Math.max(h, y + q + 1);
      }
  }, 0, 0, str, c, 1);
  const len = (w * k) / 2;
  return { len, h: h * k, m: (u, z) => {
    const x = Math.floor(((flip ? len - u : u) * 2) / k);
    const y = h - 1 - Math.floor(z / k);
    return x >= 0 && y >= 0 && dots.has(y * 1024 + x) ? c : back;
  } };
}
/** Sign board standing on two posts, facing +Y. */
export function signY(s: Sc, i: number, j: number, z: number, str: string, k: number, c: string, back: string, post = 6) {
  const t = lettering(str, k, c, back);
  for (const u of [0.4, t.len + 0.8]) {
    const q = s.q(i + u, j, z);
    px(s.ctx, q.x, q.y - post, 1, post, '#5d4a38');
  }
  wallY(s, i, j, z + post, t.len + 1.4, t.h + 2, (u, v) => (v < 0.5 || v > t.h + 1.5 || u < 0.25 || u > t.len + 1.15 ? shade(back, 0.7) : u < 0.7 || v < 1 ? back : t.m(u - 0.7, v - 1) ?? back), 1);
}
/** Furry animal built from lit balls [x, y up, r] in fine px, facing right (d = 1) or left. */
export function furry(ctx: C2, x: number, y: number, key: string, balls: number[][], legs: number[][], c: string, d = 1) {
  ell(ctx, x - 1, y, 7, 1.5, 'rgba(20,24,30,0.22)');
  let w = 0;
  let h = 0;
  for (const [a, b, r] of balls) {
    w = Math.max(w, Math.abs(a) + r);
    h = Math.max(h, b + r);
  }
  stamp(ctx, `f${key}${d}`, c, x, y, w + 2, h / 2 + 2, (put, W, H) => {
    for (const [a, wd, ht, f] of legs) for (let q = 0; q < ht; q++) for (let p = 0; p < wd; p++) put(W / 2 + d * (a + p), H - 1 - q, c, (f ?? 0.8) * (q < 2 ? 0.85 : 1));
    lumps(put, W / 2, H - 1, balls.map(([a, b, r, z = 0]) => [a * d, b, r, z]), c, 0.25, 3);
  });
}
export const polarBear = (ctx: C2, x: number, y: number, d = 1) => {
  furry(ctx, x, y, 'polar', [[-7, 11, 6], [-1, 11.5, 6.4], [6, 12, 5.6], [11, 14, 3.6, 2], [14, 13, 2.2, 3]], [[-11, 4, 7], [-6, 3, 6, 0.68], [3, 4, 7], [8, 3, 6, 0.68]], '#f0ead8', d);
  px(ctx, x + d * 7.5 - (d < 0 ? 0.5 : 0), y - 6.5, 0.5, 0.5, '#23262a');
  px(ctx, x + d * 5.5, y - 8, 0.5, 0.5, '#4a4640');
};
export const bison = (ctx: C2, x: number, y: number, d = 1) =>
  furry(ctx, x, y, 'bison', [[-7, 9, 4.6], [-2, 10, 5.6], [4, 12, 6.6], [9, 8.5, 4.4, 3]], [[-10, 2, 6], [-6, 2, 6, 0.6], [3, 2, 6], [6, 2, 5, 0.6]], '#5b4332', d);
/** Floor broken into plates: dried mud, salt polygons, giraffe-skin rock. */
export const plates = (c: string, size: number, seam: string, seed = 1): Col => {
  const m = rubble(c, size, seed);
  const dark = shade(c, 0.62);
  return (i, j) => {
    const v = m(i, j * 2);
    return v === dark ? seam : v;
  };
};

// ---------------------------------------------------------------- depth, columns, tapering walls, flags

/**
 * Hollow cut into a wall, with true depth: looking in we see its back, its sunlit left cheek and its floor.
 * u0..u1 steps, z0..z1 px, `deep` steps.
 */
export function recess(m: Mat, u0: number, u1: number, z0: number, z1: number, deep: number, o: { back?: Mat | string; side?: Mat | string; floor?: string; dark?: number } = {}, arch?: 'round' | 'point'): Mat {
  const as = (v: Mat | string | undefined, d: Mat): Mat => (v === undefined ? d : typeof v === 'string' ? flat(v) : v);
  const back = as(o.back, flat('#4a4038'));
  const side = as(o.side, m);
  const dark = o.dark ?? 0.72;
  return inlay(m, u0, u1, z0, z1, (u, z) => {
    const d = Math.min(deep, u, z / 2);
    const zz = z - 2 * d;
    const c = d === deep ? back(u - d, zz) : d === u ? side(d, zz) : (o.floor ?? '#b0a898');
    return c && shade(c, d === deep ? dark : d === u ? 1.08 : 0.8 + 0.2 * (1 - d / deep));
  }, arch);
}
/** Column with base, entasis, flutes and capital. */
export function column(s: Sc, i: number, j: number, z: number, r: number, h: number, c: string, flutes = 12) {
  const lo = shade(c, 0.84);
  const cap = Math.min(3, h * 0.09);
  turned(s, i, j, z, h, (v) => (v < cap * 0.8 ? r * 1.3 : v > h - cap ? r * (1.05 + ((v - h + cap) / cap) * 0.35) : r * (1 - 0.14 * (v / h))), (az, v) => (v < cap * 0.8 || v > h - cap || (az * flutes) % 1 > 0.34 ? c : lo), shade(c, 1.05));
}
/** Four-sided block whose walls lean in by t steps over its height. */
export function taper(s: Sc, i: number, j: number, z: number, a: number, b: number, h: number, t: number, m: Mat, top?: string, mx = m) {
  tex(s, [i, j + b, z], [a, 0, 0], [0, -t, h], 0.78, (u, v) => (u > (t * v) / h && u < a - (t * v) / h ? m(u, v) : null));
  tex(s, [i + a, j, z], [0, b, 0], [-t, 0, h], 1, (u, v) => (u > (t * v) / h && u < b - (t * v) / h ? mx(u, v) : null));
  if (a > 2 * t && b > 2 * t) topOf(s, i + t, j + t, z + h, a - 2 * t, b - 2 * t, flat(top ?? '#c8c0b0'));
}
/** Flag on a pole, rippling with the frame; `c` lists its stripes from the top. */
export function flag(ctx: C2, x: number, y: number, h: number, c: string[], f = 0, w = 11, hh = 6.5) {
  px(ctx, x, y - h, 0.75, h, '#b9bec4');
  px(ctx, x - 0.25, y - h - 1, 1.25, 1, '#e3b93c');
  const n = c.length;
  for (let k = 0; k < w * 2; k++) {
    const a = Math.sin(k * 0.42 - f * 2.2);
    const dy = a * 0.8 * Math.min(1, k / 8) + k * 0.05;
    for (let r = 0; r < n; r++) px(ctx, x + 0.75 + k / 2, y - h + 0.5 + (r * hh) / n + dy, 0.5, hh / n + 0.25, shade(c[r], 1 - a * 0.13));
  }
}
/** Stars and stripes, small. */
export function usFlag(ctx: C2, x: number, y: number, h: number, f = 0, w = 12) {
  flag(ctx, x, y, h, ['#b5343c', '#f2efe8', '#b5343c', '#f2efe8', '#b5343c', '#f2efe8', '#b5343c'], f, w, 7);
  for (let k = 0; k < w * 0.8; k++) px(ctx, x + 0.75 + k / 2, y - h + 0.5 + Math.sin(k * 0.42 - f * 2.2) * 0.8 * Math.min(1, k / 8) + k * 0.05, 0.5, 3.75, k % 3 === 1 ? '#8a93b8' : '#34406e');
}
/** Flight of steps climbing toward -X (from i + run down at the front) or toward -Y. */
export function stairs(s: Sc, i: number, j: number, z: number, run: number, wide: number, rise: number, n: number, c: string, along: 'x' | 'y' = 'x') {
  const d = run / n;
  const r = rise / n;
  for (let k = 0; k < n; k++) {
    const h = rise - k * r;
    if (along === 'x') block(s, i + k * d, j, z, d, wide, h, { mat: flat(c), matX: flat(shade(c, 0.94)), top: shade(c, 1.06) });
    else block(s, i, j + k * d, z, wide, d, h, { mat: flat(c), top: shade(c, 1.06) });
  }
}
/** Round basin with water and, optionally, a jet of the given height. */
export function basin(s: Sc, i: number, j: number, r: number, f: number, o: { z?: number; c?: string; jet?: number; rim?: number; ring?: number } = {}) {
  const { z = 0, c = '#d8d2c4', jet = 0, rim = 2.5, ring = 0 } = o;
  turned(s, i, j, z, rim, () => r, c, shade(c, 1.08));
  const w = water('#4f9fbe', f, 0.8);
  ground(s, (a, b) => (hyp(a - i, b - j) < r - 0.7 ? w(a, b) : null), i - r, j - r, i + r, j + r, z + rim - 0.5);
  const q = s.q(i, j, z + rim - 0.5);
  const spout = (x: number, y: number, h: number, seed: number) => {
    for (let k = 0; k < h * 5; k++) {
      const t = (h2(k, f, seed) % 100) / 100;
      const n = ((h2(k, f, seed + 1) % 100) / 50 - 1) * (0.4 + t * 1.3);
      px(s.ctx, x + n, y - t * h * (1 - Math.abs(n) * 0.18), 0.5, 1, n > 0 ? '#ffffff' : '#cfe4ee');
    }
    ell(s.ctx, x, y, 2.2, 0.9, 'rgba(240,248,252,0.7)');
  };
  for (let k = 0; k < ring; k++) {
    const a = (k / ring) * Math.PI * 2;
    spout(q.x + Math.cos(a) * r * 1.9, q.y + Math.sin(a) * r * 0.95, jet * 0.45, 40 + k);
  }
  if (jet) spout(q.x, q.y, jet, 30);
}
