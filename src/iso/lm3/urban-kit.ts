/**
 * Shared building kit for the town, tower and temple drawers: planes and solids painted per fine
 * pixel (masonry, brick, timber, tiles, curtain walls), real windows and roofs with eaves, turned
 * bodies, terrain with relief, water and plants. Points are (i, j, z) on the 2:1 iso grid.
 * Paint functions work in wall units: u in steps along the wall, z in px of height.
 */
import { FINE, RES, h2, px as slowPx, shade as mix, type C2 } from '../raster';
import { drawText, textWidth } from '../../assets/procedural/font';
import { dome3, drum3 } from '../fine';
import { P, figure, prop as canvasProp, type Draw } from '../landmarkProps';

export type V3 = [number, number, number];
export type Paint = (u: number, v: number) => string | null;
type Fill = string | Paint;
interface Skin {
  top: Fill;
  left: Fill;
  right: Fill;
}

/** `shade` from raster.ts behind a cache that needs no string key: it runs once per textured pixel. */
const SHADES = new Map<string, Map<number, string>>();
export function shade(c: string, f: number): string {
  let m = SHADES.get(c);
  if (!m) SHADES.set(c, (m = new Map()));
  let v = m.get(f);
  if (!v) m.set(f, (v = mix(c, f)));
  return v;
}
export const pick = <T,>(arr: readonly T[], n: number) => arr[Math.abs(n) % arr.length];
/** How much each visible face catches the light. */
export const LEFT = 0.76;
export const RIGHT = 0.95;
const asPaint = (f: Fill): Paint => (typeof f === 'string' ? () => f : f);
const n01 = (a: number, b: number, c = 0) => (h2(a, b, c) % 1000) / 1000;

// ---------------------------------------------------------------- pixel buffer

const RGBA = new Map<string, [number, number, number, number]>();
/** '#rrggbb', '#rgb' or 'rgb(a)(...)' as bytes and an alpha of 0..1. */
function rgba(c: string): [number, number, number, number] {
  let v = RGBA.get(c);
  if (v) return v;
  if (c[0] === '#') {
    const n = parseInt(c.length === 4 ? c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c.slice(1, 7), 16);
    v = [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  } else {
    const m = (c.match(/[\d.]+/g) ?? []).map(Number);
    v = [m[0] ?? 0, m[1] ?? 0, m[2] ?? 0, Math.max(0, Math.min(1, m[3] ?? 1))];
  }
  RGBA.set(c, v);
  return v;
}
/** Opaque colours as a memory word; 0 for see-through ones. */
const WORDS = new Map<string, number>();
/**
 * Stand-in for the few canvas calls the drawers make, writing straight to memory: textured walls are
 * hundreds of thousands of tiny rectangles, which the real context is too slow for.
 */
class Buffer2D {
  fillStyle = '#000000';
  globalCompositeOperation = 'source-over';
  private img: ImageData;
  private u32: Uint32Array;
  constructor(private w: number, private h: number) {
    this.img = new ImageData(w, h);
    this.u32 = new Uint32Array(this.img.data.buffer);
  }
  private span(x: number, y: number, w: number, h: number): [number, number, number, number] {
    return [Math.max(0, Math.round(x * RES)), Math.max(0, Math.round(y * RES)), Math.min(this.w, Math.round((x + w) * RES)), Math.min(this.h, Math.round((y + h) * RES))];
  }
  fillRect(x: number, y: number, w: number, h: number) {
    const [x0, y0, x1, y1] = this.span(x, y, w, h);
    const [r, g, b, a] = rgba(this.fillStyle);
    const under = this.globalCompositeOperation === 'destination-over';
    const d = this.img.data;
    const full = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
    for (let yy = y0; yy < y1; yy++)
      for (let k = yy * this.w + x0, e = yy * this.w + x1; k < e; k++) {
        if (a === 1 && !under) this.u32[k] = full;
        else {
          const q = k * 4;
          const da = d[q + 3] / 255;
          const oa = a + da - a * da;
          if (oa === 0) continue;
          const s = under ? (a * (1 - da)) / oa : a / oa;
          d[q] = r * s + d[q] * (1 - s);
          d[q + 1] = g * s + d[q + 1] * (1 - s);
          d[q + 2] = b * s + d[q + 2] * (1 - s);
          d[q + 3] = oa * 255;
        }
      }
  }
  private last = '';
  private word = 0;
  /** Fill whole fine pixels x0..x1, y0..y1 with a colour; opaque ones go straight to memory. */
  put(x0: number, y0: number, x1: number, y1: number, c: string) {
    if (c !== this.last) {
      let u = WORDS.get(c);
      if (u === undefined) {
        const [r, g, b, a] = rgba(c);
        WORDS.set(c, (u = a === 1 ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : 0));
      }
      this.last = c;
      this.word = u;
    }
    if (!this.word || this.globalCompositeOperation !== 'source-over') {
      this.fillStyle = c;
      this.fillRect(x0 / RES, y0 / RES, (x1 - x0) / RES, (y1 - y0) / RES);
      return;
    }
    if (x0 < 0) x0 = 0;
    if (y0 < 0) y0 = 0;
    if (x1 > this.w) x1 = this.w;
    if (y1 > this.h) y1 = this.h;
    const { u32, word, w } = this;
    if (x1 - x0 === 1) for (let k = y0 * w + x0, e = y1 * w + x0; k < e; k += w) u32[k] = word;
    else for (let y = y0; y < y1; y++) for (let k = y * w + x0, e = y * w + x1; k < e; k++) u32[k] = word;
  }
  clearRect(x: number, y: number, w: number, h: number) {
    const [x0, y0, x1, y1] = this.span(x, y, w, h);
    for (let yy = y0; yy < y1; yy++) this.u32.fill(0, yy * this.w + x0, yy * this.w + Math.max(x0, x1));
  }
  /** Copy of the pixels, or put such a copy back. */
  save = () => this.u32.slice();
  load(p: Uint32Array) {
    this.u32.set(p);
  }
  /** Thin the rim of an a x b footprint where it is lawn (or open water that `joins` the room's), so no ink closes it off. */
  soften(gx: number, gy: number, a: number, b: number, joins: boolean) {
    const words = joins ? openWords() : grassWords();
    const dab = (i: number, j: number) => {
      const k = Math.floor((gy + i + j) * RES) * this.w + Math.floor((gx + 2 * (i - j)) * RES);
      if (words.has(this.u32[k])) this.u32[k] = ((this.u32[k] & 0xffffff) | (196 << 24)) >>> 0;
    };
    for (let d = 0.06; d < 1.3; d += 0.125) {
      for (let u = 0.06; u < a; u += 0.125) { dab(u, d); dab(u, b - d); }
      for (let u = 0.06; u < b; u += 0.125) { dab(d, u); dab(a - d, u); }
    }
  }
  /** Where the pixels of `old` still show at fine pixel (x, y), put those of `next` instead. */
  patch(x: number, y: number, old: Buffer2D, next: Buffer2D) {
    for (let q = 0; q < old.h; q++)
      for (let k = 0; k < old.w; k++) {
        const e = q * old.w + k;
        const t = (y + q) * this.w + x + k;
        if (old.u32[e] !== next.u32[e] && this.u32[t] === old.u32[e]) this.u32[t] = next.u32[e];
      }
  }
  flush(ctx: C2) {
    ctx.putImageData(this.img, 0, 0);
  }
}
/** Same as px() of raster.ts, with a short cut into the pixel buffer. */
export function px(ctx: C2, x: number, y: number, w: number, h: number, c: string) {
  if (!((ctx as unknown) instanceof Buffer2D)) return slowPx(ctx, x, y, w, h, c);
  if (w <= 0 || h <= 0) return;
  const x0 = Math.round(x * RES);
  const y0 = Math.round(y * RES);
  const x1 = Math.round((x + w) * RES);
  const y1 = Math.round((y + h) * RES);
  if (x1 > x0 && y1 > y0) (ctx as unknown as Buffer2D).put(x0, y0, x1, y1, c);
}
/** `prop` drawing through the pixel buffer. */
export const prop = (a: number, b: number, draw: Draw, frames = 1, fps = 1, joins = false) =>
  canvasProp(a, b, (ctx, gx, gy, f) => {
    const buf = new Buffer2D(ctx.canvas.width, ctx.canvas.height);
    draw(buf as unknown as C2, gx, gy, f);
    buf.soften(gx, gy, a, b, joins);
    buf.flush(ctx);
  }, frames, fps);

/** Draw the unmoving part of an animated sprite once and reuse its pixels in the later frames. Call it first. */
export function still(ctx: C2, store: { px?: Uint32Array }, fn: () => void) {
  const buf = ctx as unknown as Buffer2D;
  if (store.px) return buf.load(store.px);
  fn();
  store.px = buf.save();
}

/** Small things that change in place while others may stand in front of them. */
export type Flickers = { x: number; y: number; draw: (ctx: C2, gx: number, gy: number, f: number) => void }[];
const PATCH = 14;
const patches: Buffer2D[] = [];
/** Draw a flicker (at most 14 x 14 px from x, y) in frame 0 and note it down for `flicker`. */
export function flickering(ctx: C2, gx: number, gy: number, x: number, y: number, log: Flickers, draw: Flickers[number]['draw']) {
  log.push({ x: Math.floor(x), y: Math.floor(y), draw });
  draw(ctx, gx, gy, 0);
}
/** Turn the noted flickers from their first frame to frame f. */
export function flicker(ctx: C2, gx: number, gy: number, log: Flickers, f: number) {
  if (!patches.length) for (let k = 0; k < 2; k++) patches.push(new Buffer2D(PATCH * RES, PATCH * RES));
  for (const { x, y, draw } of log) {
    patches.forEach((p, k) => {
      p.clearRect(0, 0, PATCH, PATCH);
      draw(p as unknown as C2, gx - x, gy - y, k * f);
    });
    (ctx as unknown as Buffer2D).patch(x * RES, y * RES, patches[0], patches[1]);
  }
}
// ---------------------------------------------------------------- planes and solids

/** Paint the parallelogram o, o + eu, o + ev; fn gets (0..lu, 0..lv). Sampled at pixel centres. */
function plane(ctx: C2, gx: number, gy: number, o: V3, eu: V3, ev: V3, lu: number, lv: number, fn: Paint) {
  const ox = gx + 2 * (o[0] - o[1]);
  const oy = gy + o[0] + o[1] - o[2];
  const ux = 2 * (eu[0] - eu[1]);
  const uy = eu[0] + eu[1] - eu[2];
  const vx = 2 * (ev[0] - ev[1]);
  const vy = ev[0] + ev[1] - ev[2];
  const det = ux * vy - uy * vx;
  if (Math.abs(det) < 1e-6) return;
  const x0 = Math.floor((ox + Math.min(0, ux, vx, ux + vx)) / FINE) * FINE;
  const x1 = ox + Math.max(0, ux, vx, ux + vx);
  const y0 = oy + Math.min(0, uy, vy, uy + vy);
  const y1 = oy + Math.max(0, uy, vy, uy + vy);
  const h = FINE / 2;
  const e = 1e-7;
  const fine = ctx instanceof Buffer2D ? (ctx as Buffer2D) : null;
  const [mu, mv] = [-vx / det, ux / det];
  const [flatU, flatV] = [Math.abs(mu) < 1e-9, Math.abs(mv) < 1e-9];
  for (let x = x0; x < x1; x += FINE) {
    const dx = x + h - ox;
    // u = (dx vy - dy vx) / det, v = (dy ux - dx uy) / det: clip dy so both stay in 0..1
    let lo = y0 - oy;
    let hi = y1 - oy;
    const ku = (dx * vy) / det;
    const kv = (-dx * uy) / det;
    if ((flatU && (ku < -e || ku >= 1 - e)) || (flatV && (kv < -e || kv >= 1 - e))) continue;
    if (!flatU) {
      const [a, b] = [-ku / mu, (1 - ku) / mu];
      lo = Math.max(lo, Math.min(a, b));
      hi = Math.min(hi, Math.max(a, b));
    }
    if (!flatV) {
      const [a, b] = [-kv / mv, (1 - kv) / mv];
      lo = Math.max(lo, Math.min(a, b));
      hi = Math.min(hi, Math.max(a, b));
    }
    if (hi <= lo) continue;
    const col = Math.round(x * RES);
    let run: string | null = null;
    let from = 0;
    let y = Math.ceil((oy + lo - h - e) / FINE) * FINE;
    for (; ; y += FINE) {
      const dy = y + h - oy;
      const on = y + h < oy + hi - e;
      const c = on ? fn(((dx * vy - dy * vx) / det) * lu, ((dy * ux - dx * uy) / det) * lv) : null;
      if (c !== run) {
        if (run) {
          if (fine) fine.put(col, Math.round(from * RES), col + 1, Math.round(y * RES), run);
          else px(ctx, x, from, FINE, y - from, run);
        }
        run = c;
        from = y;
      }
      if (!on) break;
    }
  }
}
/** Wall toward +Y at j, from i0 to i1; fn(u = i, z). */
export const wallY = (ctx: C2, gx: number, gy: number, j: number, i0: number, i1: number, z0: number, z1: number, fn: Paint) =>
  plane(ctx, gx, gy, [i0, j, z0], [i1 - i0, 0, 0], [0, 0, z1 - z0], i1 - i0, z1 - z0, (u, v) => fn(u + i0, v + z0));
/** Wall toward +X at i, from j0 to j1; fn(u = j, z). */
export const wallX = (ctx: C2, gx: number, gy: number, i: number, j0: number, j1: number, z0: number, z1: number, fn: Paint) =>
  plane(ctx, gx, gy, [i, j0, z0], [0, j1 - j0, 0], [0, 0, z1 - z0], j1 - j0, z1 - z0, (u, v) => fn(u + j0, v + z0));
/** Horizontal plane; fn(i, j). */
const floor = (ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, fn: Fill) => {
  const f = asPaint(fn);
  plane(ctx, gx, gy, [i, j, z], [a, 0, 0], [0, b, 0], a, b, (u, v) => f(u + i, v + j));
};
/** Box with painted faces. Flat colours get a lit top edge, a lit corner and contact shade. */
export function solid(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, s: Skin) {
  if (a <= 0 || b <= 0) return;
  const edge = (f: Fill, last: number): Paint => {
    if (typeof f !== 'string') return f;
    const hi = f[0] === '#' ? shade(f, 1.12) : f;
    const lo = f[0] === '#' ? shade(f, 0.82) : f;
    return (u, w) => (h > 3 && w > z + h - 0.6 ? hi : h > 3 && w < z + 1 ? lo : h > 3 && Math.abs(u - last) < 0.26 ? hi : f);
  };
  if (h > 0) {
    wallY(ctx, gx, gy, j + b, i, i + a, z, z + h, edge(s.left, i - 9));
    wallX(ctx, gx, gy, i + a, j, j + b, z, z + h, edge(s.right, j + b));
  }
  floor(ctx, gx, gy, i, j, z + h, a, b, s.top);
}

// ---------------------------------------------------------------- materials

const tones = (c: string, fs: number[]) => fs.map((f) => shade(c, f));
/** Rendered wall: soft patches, a few stains, damp at the foot. */
export function plaster(c: string, seed = 1, foot = -99): Paint {
  const [a, b, d, w] = tones(c, [1.06, 0.95, 0.9, 0.84]);
  return (u, z) => {
    if (z < foot + 1.5 + (h2(Math.floor(u * 2), seed) % 3) * 0.7) return w;
    const n = h2(Math.floor(u / 2.2), Math.floor(z / 5), seed) % 12;
    if (n === 0) return b;
    if (n === 1) return a;
    return n === 2 && h2(Math.floor(u * 4), Math.floor(z), seed) % 5 === 0 ? d : c;
  };
}
/** Dressed stone in courses: staggered joints, every block its own tone. */
export function ashlar(c: string, seed = 1, course = 4, len = 2.4): Paint {
  const t = tones(c, [0.93, 1, 0.97, 1.05, 1]);
  const joint = shade(c, 0.83);
  const lip = shade(c, 1.12);
  return (u, z) => {
    const r = Math.floor(z / course);
    const zz = z - r * course;
    if (zz < 0.5) return joint;
    const s = u / len + (r % 2) * 0.5 + (h2(r, seed) % 10) * 0.03;
    const k = Math.floor(s);
    if ((s - k) * len < 0.25) return joint;
    const n = h2(k, r, seed);
    return zz > course - 0.5 && n % 3 === 0 ? lip : t[n % 5];
  };
}
export function brick(c: string, seed = 1): Paint {
  const t = tones(c, [0.86, 0.95, 1, 1, 1.07, 0.92]);
  const mortar = shade(c, 0.8);
  return (u, z) => {
    const r = Math.floor(z / 1.5);
    if (z - r * 1.5 < 0.5) return h2(Math.floor(u * 2), r, seed) % 3 ? mortar : c;
    return t[h2(Math.floor(u + (r % 2) * 0.5), r, seed) % 6];
  };
}
/** Irregular field stones. */
export function rubble(c: string, seed = 1, size = 3): Paint {
  const t = tones(c, [0.82, 0.92, 1, 1.07, 0.96]);
  const gap = shade(c, 0.68);
  return (u, z) => {
    const r = Math.floor(z / size);
    const s = u * 0.8 + (h2(r, seed) % 100) / 60;
    const k = Math.floor(s);
    const n = h2(k, r, seed);
    if (s - k < 0.14 || z - r * size < 0.5 + (n % 3) * 0.25) return gap;
    return t[n % 5];
  };
}
export function planks(c: string, seed = 1, vertical = false, w = vertical ? 0.75 : 2): Paint {
  const t = tones(c, [0.9, 1, 1.06, 0.96]);
  const gap = shade(c, 0.68);
  return (u, z) => {
    const s = (vertical ? u : z) / w;
    const k = Math.floor(s);
    return (s - k) * w < (vertical ? 0.25 : 0.5) ? gap : t[h2(k, Math.floor((vertical ? z / 9 : u / 4) + (k % 3)), seed) % 4];
  };
}
/** Rock face: tilted strata, cracks and light catching the ledges. */
export function strata(c: string, seed = 1, bed = 6): Paint {
  const t = tones(c, [0.74, 0.86, 0.95, 1.02, 1.1]);
  const crack = shade(c, 0.58);
  return (u, z) => {
    const w = z + Math.sin(u / 5 + seed) * 2 + Math.sin(u / 1.7 + seed * 2) * 0.8;
    const r = Math.floor(w / bed);
    const f = w / bed - r;
    const s = u / 3.4 + r * 0.37 + Math.sin(w * 0.9 + r) * 0.12;
    const col = Math.floor(s);
    const n = h2(col, r, seed);
    if (s - col < 0.08 && n % 3 === 0) return crack;
    if (f < 0.12) return t[0];
    if (f > 0.84) return t[4];
    return t[1 + ((n % 7 < 2 ? 0 : 1) + (h2(Math.floor(u * 1.5), Math.floor(w / 2), seed) % 5 === 0 ? 1 : 0))];
  };
}
/** Textured stone box skin: the workhorse for walls, piers and terraces. */
export const masonry = (c: string, seed = 1, course = 4, len = 2.4): Skin => ({ top: shade(c, 1.07), left: ashlar(shade(c, LEFT), seed, course, len), right: ashlar(shade(c, RIGHT), seed + 1, course, len) });
export const rendered = (c: string, seed = 1, foot = -99): Skin => ({ top: shade(c, 1.05), left: plaster(shade(c, LEFT), seed, foot), right: plaster(shade(c, RIGHT), seed + 1, foot) });
export const rocky = (c: string, seed = 1, top = shade(c, 1.05)): Skin => ({ top, left: strata(shade(c, 0.8), seed), right: strata(shade(c, 0.98), seed + 1) });
export const plain = (c: string): Skin => ({ top: shade(c, 1.06), left: shade(c, LEFT), right: shade(c, RIGHT) });

/** Mirror glass: panes between mullions, floor bands and big soft reflections of sky and neighbours. */
export function curtain(c: string, seed = 1, floorH = 3, bay = 1, frame = shade(c, 0.72)): Paint {
  const t = tones(c, [0.62, 0.78, 0.92, 1.04, 1.2, 1.42]);
  return (u, z) => {
    const r = Math.floor(z / floorH);
    const k = Math.floor(u / bay);
    if (z - r * floorH < 0.5) return frame;
    if (u - k * bay < 0.25 && r % 1 === 0 && bay > 0.6) return shade(frame, 1.12);
    // reflections run diagonally in broad bands, with single panes out of true
    const w = Math.sin(u * 0.22 + z * 0.045 + seed) + 0.55 * Math.sin(u * 0.47 - z * 0.083 + seed * 2.3);
    const n = h2(k, r, seed) % 16;
    const l = Math.round(2.4 + w * 1.25 + (n === 0 ? 1.2 : n === 1 ? -1.2 : 0));
    return t[l < 0 ? 0 : l > 5 ? 5 : l];
  };
}
export const glazed = (c: string, seed = 1, floorH = 3, bay = 1, frame?: string): Skin => ({
  top: shade(c, 0.95), left: curtain(shade(c, 0.74), seed, floorH, bay, frame && shade(frame, LEFT)), right: curtain(shade(c, 0.98), seed + 3, floorH, bay, frame),
});

// ---------------------------------------------------------------- windows and fronts

export interface Win {
  /** Half width in steps, height in px, pitch along the wall, storey height, sill height above the floor. */
  w?: number;
  h?: number;
  pitch?: number;
  floor?: number;
  sill?: number;
  glass?: string;
  frame?: string;
  shutter?: string;
  arch?: boolean;
  /** Glazing bars. */
  bars?: boolean;
  lintel?: string;
}
/** Paint one window at local coordinates (du from its centre, dz above its sill); null outside. */
function pane(du: number, dz: number, o: Win): string | null {
  const w = o.w ?? 0.55;
  const h = o.h ?? 5;
  const a = Math.abs(du);
  const glass = o.glass ?? '#3b4658';
  const top = o.arch ? h - w * 2.2 : h;
  const inside = dz >= 0 && a < w && (dz < top || (o.arch === true && (du / w) ** 2 + ((dz - top) / (w * 2.2)) ** 2 < 1));
  if (inside) {
    if (o.bars && (a < 0.13 || Math.abs(dz - h * 0.6) < 0.3)) return o.frame ?? shade(glass, 1.5);
    if (dz > h - 1 && !o.arch) return shade(glass, 0.68);
    return du + dz * 0.12 > w * 0.5 && dz > 1 ? shade(glass, 1.22) : glass;
  }
  const fw = w + 0.25;
  if (o.frame && dz >= -0.5 && a < fw && (dz < (o.arch ? top : h + 0.6) || (o.arch === true && (du / fw) ** 2 + ((dz - top) / (fw * 2.4)) ** 2 < 1))) return o.frame;
  if (dz < 0 && dz >= -1 && a < w + 0.35) return o.lintel ?? (o.frame ? shade(o.frame, 1.1) : 'rgba(255,250,235,0.5)');
  if (o.shutter && dz >= 0 && dz < h && a >= fw - 0.01 && a < fw + 0.55) return Math.floor(dz * 2) % 3 === 0 ? shade(o.shutter, 0.8) : o.shutter;
  if (o.lintel && dz >= h && dz < h + 1 && a < w + 0.35) return o.lintel;
  return null;
}
export interface Front extends Win {
  wall: Paint;
  /** Wall extent and floor level. */
  u0: number;
  u1: number;
  z0: number;
  z1: number;
  /** Height of the ground floor; windows start above it. */
  ground?: number;
  door?: { u: number; w: number; h: number; c: string; arch?: boolean; surround?: string };
  /** Ground-floor shop front: glass between posts under a fascia. */
  shop?: { c: string; glass?: string };
  cornice?: string;
  band?: string;
  plinth?: string;
  quoin?: string;
  /** Every how many windows one is blind / lit. */
  lit?: string;
  seed?: number;
}
/** Complete facade: evenly spaced windows on each storey, door, shop, cornice, quoins. */
export function front(o: Front): Paint {
  const len = o.u1 - o.u0;
  const pitch = o.pitch ?? 2.8;
  const n = Math.max(1, Math.floor((len - 0.4) / pitch));
  const p = len / n;
  const fh = o.floor ?? 9;
  const g = o.ground ?? 0;
  const sill = o.sill ?? 2.5;
  const h = o.h ?? 5;
  const storeys = Math.max(0, Math.floor((o.z1 - o.z0 - g - 0.5 - sill - h + fh - 1) / fh));
  const eave = o.cornice ? 2 : 0;
  const bright: Win = { ...o, glass: o.lit };
  // farthest a window reaches from its middle, sill, shutters and arch included
  const reach = (o.w ?? 0.55) + 0.85;
  const head = h * 1.6 + 2 + (o.w ?? 0.55) * 2.6;
  return (u, z) => {
    const dz = z - o.z0;
    if (o.cornice && z > o.z1 - 2) return z > o.z1 - 1 ? o.cornice : shade(o.cornice, 0.82);
    if (z > o.z1 - eave - 1) return dark(o.wall(u, z));
    if (o.door) {
      const d = o.door;
      const du = u - d.u;
      const hit = pane(du, dz, { w: d.w, h: d.h, arch: d.arch, glass: d.c, frame: d.surround });
      if (hit) return dz < 0.5 ? shade(d.c, 0.7) : Math.abs(du) < 0.13 ? shade(d.c, 0.75) : hit;
    }
    if (o.shop && dz < g) {
      if (dz > g - 2.5) return dz > g - 0.7 ? shade(o.shop.c, 1.2) : o.shop.c;
      const s = ((u - o.u0) / 2) % 1;
      if (s < 0.14 || dz < 1.2) return shade(o.shop.c, 0.75);
      return s + dz * 0.05 > 0.75 ? '#cfe3ea' : o.shop.glass ?? '#5b7180';
    }
    if (o.band && dz > g && Math.abs((dz - g) % fh) < 0.6) return o.band;
    if (dz >= g) {
      const r = Math.floor((dz - g) / fh);
      const k = Math.floor((u - o.u0) / p);
      if (r < storeys && !(o.door && r === 0 && g === 0 && Math.abs(o.u0 + (k + 0.5) * p - o.door.u) < o.door.w + 0.9)) {
        const du = u - o.u0 - (k + 0.5) * p;
        const up = dz - g - r * fh - sill;
        if (du < reach && du > -reach && up >= -1 && up < head) {
          const hit = pane(du, up, o.lit && h2(k, r, o.seed ?? 3) % 6 === 0 ? bright : o);
          if (hit) return hit;
        }
      }
    }
    if (o.quoin && (u - o.u0 < (Math.floor(z / 2) % 2 ? 0.8 : 0.5) || o.u1 - u < (Math.floor(z / 2) % 2 ? 0.8 : 0.5))) return o.quoin;
    if (o.plinth && dz < 2.5) return o.plinth;
    return o.wall(u, z);
  };
}
const darkCache = new Map<string, string>();
const dark = (c: string | null) => {
  if (!c || c[0] !== '#') return c;
  let d = darkCache.get(c);
  if (!d) darkCache.set(c, (d = shade(c, 0.78)));
  return d;
};
/** What a window colour given by an old call site means: white frames, lamp light or plain glass. */
function winFrom(c: string): Win {
  if (c[0] !== '#') return { glass: c };
  const n = parseInt(c.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  if (r > 225 && g > 215 && b > 200) return { frame: c, glass: '#46535f', bars: true };
  if (r > 220 && g > 190 && b < 190) return { frame: shade(c, 0.45), glass: c, bars: true };
  return { glass: c };
}
/** Rows of windows on an existing +Y / +X wall. */
function windowsY(ctx: C2, gx: number, gy: number, i0: number, i1: number, j: number, z0: number, z1: number, c: string, si = 6, sz = 10, o: Win = {}) {
  const w = { h: Math.min(5, sz - 3), w: Math.min(0.55, si / 2 - 0.6), ...winFrom(c), ...o };
  for (let i = i0; i < i1; i += si) for (let z = z0; z < z1; z += sz) wallY(ctx, gx, gy, j, i - 0.75, i + 1.75, z - 1, z + (w.h ?? 5) + 1, (u, v) => pane(u - i - 0.5, v - z, w));
}
function windowsX(ctx: C2, gx: number, gy: number, i: number, j0: number, j1: number, z0: number, z1: number, c: string, sj = 6, sz = 10, o: Win = {}) {
  const w = { h: Math.min(5, sz - 3), w: Math.min(0.55, sj / 2 - 0.6), ...winFrom(c), ...o };
  for (let j = j0; j < j1; j += sj) for (let z = z0; z < z1; z += sz) wallX(ctx, gx, gy, i, j - 0.75, j + 1.75, z - 1, z + (w.h ?? 5) + 1, (u, v) => pane(u - j - 0.5, v - z, w));
}
/** Balcony on a +Y wall: slab, shadow and a railing (iron bars, balusters or solid wood). */
export function balconyY(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, w: number, c: string, kind: 'iron' | 'stone' | 'box' = 'iron', d = 1.2) {
  wallY(ctx, gx, gy, j, i, i + w, z - 3, z, () => 'rgba(20,14,10,0.28)');
  if (kind === 'box') {
    // closed wooden bay with its own little windows
    solid(ctx, gx, gy, i, j, z, w, d, 7.5, {
      top: shade(c, 1.15),
      left: (u, v) => (v - z > 6.8 || v - z < 0.6 ? shade(c, 0.6) : v - z > 3 && ((u - i) % 1.2) > 0.3 ? '#8fb0bd' : shade(c, v - z > 2.6 ? 0.95 : 0.8)),
      right: (u, v) => (v - z > 6.8 || v - z < 0.6 ? shade(c, 0.75) : v - z > 3 && u - j > 0.3 && u - j < d - 0.2 ? '#b9d2db' : c),
    });
    return;
  }
  solid(ctx, gx, gy, i, j, z, w, d, 0.8, plain(kind === 'stone' ? c : '#a39c90'));
  const bar = kind === 'stone' ? 0.8 : 0.5;
  const rail = (f: number, u0: number): Paint => (u, v) => (v - z > 3.4 || (u - u0) % bar < 0.26 ? shade(c, f) : null);
  wallX(ctx, gx, gy, i + w, j, j + d, z + 0.8, z + 4.2, rail(0.95, j));
  wallY(ctx, gx, gy, j + d, i, i + w, z + 0.8, z + 4.2, rail(0.8, i));
}

// ---------------------------------------------------------------- roofs

export type Tile = 'pan' | 'slate' | 'thatch' | 'metal' | 'barrel';
/** Roof covering: u along the eave (steps), v down the slope (px). */
export function tiles(c: string, kind: Tile = 'pan', seed = 1): Paint {
  if (kind === 'thatch') {
    const t = tones(c, [0.8, 0.9, 1, 1.08, 0.95]);
    return (u, v) => (v % 9 < 0.5 ? t[0] : t[h2(Math.floor(u * 4), Math.floor(v / 4 + (Math.floor(u * 4) % 3)), seed) % 5]);
  }
  if (kind === 'metal') {
    const [a, b] = tones(c, [0.82, 1.08]);
    return (u, v) => (u % 1.5 < 0.25 ? a : u % 1.5 < 0.5 ? b : h2(Math.floor(u / 1.5), Math.floor(v / 8), seed) % 5 === 0 ? shade(c, 0.95) : c);
  }
  if (kind === 'slate') {
    const t = tones(c, [0.86, 0.94, 1, 1.07, 1]);
    const lap = shade(c, 0.76);
    return (u, v) => {
      const r = Math.floor(v / 2);
      if (v - r * 2 < 0.5) return lap;
      return t[h2(Math.floor(u + (r % 2) * 0.5), r, seed) % 5];
    };
  }
  // pantiles: ribs down the slope, lapped rows, odd replaced tiles
  const wide = kind === 'barrel' ? 1.5 : 1;
  const t = tones(c, [1.12, 1, 0.86, 0.72]);
  const odd = tones(c, [1.2, 1.1, 0.94, 0.8]);
  const old = tones(c, [0.96, 0.86, 0.76, 0.64]);
  return (u, v) => {
    const q = ((u % wide) + wide) % wide;
    const k = Math.floor((q / wide) * 4);
    const r = Math.floor(v / 2.5);
    const n = h2(Math.floor(u / wide), r, seed) % 13;
    if (v - r * 2.5 < 0.5) return t[3];
    return (n === 0 ? odd : n < 3 ? old : t)[k];
  };
}
interface RoofOpts {
  /** Overhang past the walls (steps). */
  over?: number;
  tile?: Tile;
  gable?: Fill;
  /** Trim along the verge and the eave. */
  trim?: string;
  seed?: number;
  ridge?: string;
}
/** Pitched roof, ridge along X: the front slope and the gable end toward +X. */
export function gableX(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, c: string, o: RoofOpts = {}) {
  const ov = o.over ?? 0.6;
  const drop = (ov * h) / (b / 2);
  const m = j + b / 2;
  const fall = Math.hypot(b / 2 + ov, h + drop) * 0.9 + 0.01;
  const seed = o.seed ?? 1;
  const cover = tiles(shade(c, 0.9), o.tile, seed);
  const back = tiles(shade(c, 0.78), o.tile, seed);
  if (h + drop < b + 2 * ov) plane(ctx, gx, gy, [i - ov, m, z + h], [a + 2 * ov, 0, 0], [0, -b / 2 - ov, -h - drop], a + 2 * ov, fall, back);
  // gable wall, then the slope over it
  const g = asPaint(o.gable ?? shade(c, 0.9));
  wallX(ctx, gx, gy, i + a, j, j + b, z, z + h, (u, v) => (v - z < h * (1 - Math.abs(u - m) / (b / 2)) ? g(u, v) : null));
  const lip = o.trim ?? shade(c, 0.6);
  plane(ctx, gx, gy, [i - ov, m, z + h], [a + 2 * ov, 0, 0], [0, b / 2 + ov, -h - drop], a + 2 * ov, fall, (u, v) => (v < 0.9 ? o.ridge ?? shade(c, 1.12) : v > fall - 0.6 ? lip : cover(u, v)));
  // the verge seen on edge, both sides of the ridge
  const e = i + a + ov;
  for (const s of [-1, 1]) {
    const q0 = P(gx, gy, e, m, z + h);
    const q1 = P(gx, gy, e, m + s * (b / 2 + ov), z - drop);
    const n = Math.ceil(Math.abs(q1.x - q0.x) / FINE);
    for (let k = 0; k <= n; k++) px(ctx, q0.x + ((q1.x - q0.x) * k) / n - FINE, q0.y + ((q1.y - q0.y) * k) / n, FINE, 1, o.trim ?? shade(c, s < 0 ? 1.1 : 0.72));
  }
}
/** Pitched roof, ridge along Y: the gable faces +Y, the lit slope falls toward +X. */
export function gableY(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, c: string, o: RoofOpts & { shape?: 'plain' | 'step' | 'neck' | 'bell' } = {}) {
  const ov = o.over ?? 0.5;
  const m = i + a / 2;
  const drop = (ov * h) / (a / 2);
  const fall = Math.hypot(a / 2 + ov, h + drop) * 0.9 + 0.01;
  const cover = tiles(shade(c, 1.02), o.tile, o.seed ?? 1);
  if (h + drop < a + 2 * ov) plane(ctx, gx, gy, [m, j - ov, z + h], [0, b + ov, 0], [-a / 2 - ov, 0, -h - drop], b + ov, fall, tiles(shade(c, 0.7), o.tile));
  const shape = o.shape ?? 'plain';
  const front = shape === 'plain' ? ov : -0.6;
  plane(ctx, gx, gy, [m, j - ov, z + h], [0, b + ov + front, 0], [a / 2 + ov, 0, -h - drop], b + ov + front, fall, (u, v) => (v < 0.9 ? shade(c, 1.2) : v > fall - 0.6 ? o.trim ?? shade(c, 0.66) : cover(u, v)));
  const g = asPaint(o.gable ?? shade(c, 0.9));
  const prof = (t: number) => {
    // t = 0 at the axis, 1 at the corner; returns gable height
    if (shape === 'step') return Math.min(h + 2, Math.ceil((h * (1 - t)) / 4 + 0.35) * 4);
    if (shape === 'neck') return t < 0.42 ? h + 3 - (t > 0.3 ? 1.5 : 0) : Math.max(1.5, h * 0.62 * (1 - t) ** 1.6 * 2.2);
    if (shape === 'bell') return h * (0.5 + 0.5 * Math.cos(Math.min(1, t * 1.05) * Math.PI)) + 1.5 + (t < 0.25 ? 1.5 : 0);
    return h * (1 - t);
  };
  if (shape !== 'plain') {
    // a parapet gable has thickness: draw its lit return behind the face
    for (let q = 0.75; q >= 0.25; q -= 0.25) wallY(ctx, gx, gy, j + b - q, i, i + a, z, z + h + 5, (u, v) => (v - z < prof(Math.abs(u - m) / (a / 2)) ? shade(o.trim ?? c, 0.9) : null));
  }
  wallY(ctx, gx, gy, j + b, i, i + a, z, z + h + 5, (u, v) => {
    const p = prof(Math.abs(u - m) / (a / 2)) - (v - z);
    return p <= 0 ? null : shape !== 'plain' && p < 1 ? o.trim ?? shade(c, 1.1) : g(u, v);
  });
  if (shape === 'plain') {
    const y = j + b + ov;
    for (const s of [-1, 1]) {
      const q0 = P(gx, gy, m, y, z + h);
      const q1 = P(gx, gy, m + s * (a / 2 + ov), y, z - drop);
      const n = Math.ceil(Math.max(Math.abs(q1.x - q0.x), Math.abs(q1.y - q0.y)) / FINE);
      for (let k = 0; k <= n; k++) px(ctx, q0.x + ((q1.x - q0.x) * k) / n, q0.y + ((q1.y - q0.y) * k) / n, FINE, 1, o.trim ?? shade(c, s < 0 ? 0.62 : 0.8));
    }
  }
}
/**
 * Hipped roof with concave slopes and lifted corners (East Asia): solved row by row down the slope.
 * `curl` px of lift at the corners; `gablet` keeps a small gable below the ridge (hip-and-gable).
 */
export function sweepRoof(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, c: string, o: { curl?: number; tile?: Tile; ridge?: string; trim?: string; under?: string; gablet?: number; sag?: number } = {}) {
  const curl = o.curl ?? 3;
  const sag = o.sag ?? 0.35;
  const s = Math.min(a, b) / 2;
  const reach = s * (1 - (o.gablet ?? 0));
  const kind = o.tile ?? 'barrel';
  const paintF = tiles(shade(c, 0.86), kind, 3);
  const paintR = tiles(shade(c, 1.02), kind, 5);
  const paintB = shade(c, 0.74);
  const ridge = o.ridge ?? shade(c, 0.62);
  const lift = (t: number, e: number) => curl * t ** 3 * Math.max(0, e) ** 5; // e: 0 mid-eave .. 1 corner
  const zAt = (t: number) => z + h * ((1 - t) * (1 - sag) + (1 - t) ** 2.4 * sag);
  const n = Math.ceil((s + h) / 0.4);
  // the far slopes first, seen as a sliver when the roof is low
  for (const near of [false, true])
    for (let k = 0; k <= n; k++) {
      const t = near ? k / n : 1 - k / n;
      const inset = reach * (1 - t);
      const x0 = i + inset;
      const x1 = i + a - inset;
      const y0 = j + (s === b / 2 ? s * (1 - t) : inset);
      const y1 = j + b - (s === b / 2 ? s * (1 - t) : inset);
      const xx0 = s === b / 2 ? x0 : i + s * (1 - t);
      const xx1 = s === b / 2 ? x1 : i + a - s * (1 - t);
      const zz = zAt(t);
      const v = t * (s + h) * 0.9;
      const hh = Math.max(FINE, ((s + h) / n) * 2.6);
      const rowI = (yy: number, fn: (u: number) => string) => {
        const mid = (xx0 + xx1) / 2;
        const half = (xx1 - xx0) / 2 || 1;
        for (let u = xx0; u < xx1; u += 0.25) {
          const q = P(gx, gy, u, yy, zz + lift(t, Math.abs(u - mid) / half));
          px(ctx, q.x, q.y, FINE, hh, fn(u));
        }
      };
      const rowJ = (xx: number, fn: (u: number) => string) => {
        const mid = (y0 + y1) / 2;
        const half = (y1 - y0) / 2 || 1;
        for (let u = y0; u < y1; u += 0.25) {
          const q = P(gx, gy, xx, u, zz + lift(t, Math.abs(u - mid) / half));
          px(ctx, q.x - FINE, q.y, FINE, hh, fn(u));
        }
      };
      if (!near) {
        rowI(y0, () => paintB);
        rowJ(xx0, () => paintB);
      } else {
        const lip = t > 1 - 1.2 / n;
        rowI(y1, (u) => (lip ? o.trim ?? shade(c, Math.floor(u * 2) % 2 ? 0.55 : 0.75) : paintF(u, v) ?? c));
        rowJ(xx1, (u) => (lip ? o.trim ?? shade(c, Math.floor(u * 2) % 2 ? 0.68 : 0.9) : paintR(u, v) ?? c));
        // hip ridges
        for (const [u, w] of [[xx0, y1], [xx1, y1], [xx1, y0]]) {
          const q = P(gx, gy, u, w, zz + lift(t, 1));
          px(ctx, q.x - 0.5, q.y - 0.5, 1, 1.5, ridge);
        }
      }
    }
  // main ridge with raised ends
  const alongX = a >= b;
  const ins = reach;
  const e0 = alongX ? P(gx, gy, i + ins, j + b / 2, z + h) : P(gx, gy, i + a / 2, j + ins, z + h);
  const e1 = alongX ? P(gx, gy, i + a - ins, j + b / 2, z + h) : P(gx, gy, i + a / 2, j + b - ins, z + h);
  const len = Math.max(1, Math.ceil(Math.abs(e1.x - e0.x) / FINE));
  for (let k = 0; k <= len; k++) {
    const y = e0.y + ((e1.y - e0.y) * k) / len;
    px(ctx, e0.x + ((e1.x - e0.x) * k) / len, y - 2, FINE, 2, ridge);
    px(ctx, e0.x + ((e1.x - e0.x) * k) / len, y - 2, FINE, FINE, shade(ridge, 1.3));
  }
}
/** Bracket sets under an East-Asian eave: a painted beam and stepped blocks on both visible sides. */
export function brackets(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, beam: string, block: string) {
  const f = (side: number, u0: number): Paint => (u, v) => {
    const k = ((u - u0) % 2) / 2;
    const t = (v - z) / h;
    if (t < 0.28) return Math.floor((u - u0) / 1) % 4 === 0 ? shade(block, side * 1.05) : shade(beam, side);
    return Math.abs(k - 0.5) < 0.14 + t * 0.3 ? shade(block, side * (t > 0.7 ? 1 : 0.85)) : shade(beam, side * 0.42);
  };
  wallY(ctx, gx, gy, j + b, i, i + a, z, z + h, f(LEFT, i));
  wallX(ctx, gx, gy, i + a, j, j + b, z, z + h, f(RIGHT, j));
}
/** Pyramid or tapering four-sided spire over a square; paint gets (u 0..s, z). */
export function spire(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, s: number, h: number, left: Paint, right: Paint, topS = 0) {
  const k = (s - topS) / 2;
  // painted as sheared planes: u is measured on the base, so mullions converge on the tip
  const face = (y: boolean, fn: Paint) => {
    const n = Math.ceil(h / FINE);
    for (let q = 0; q < n; q++) {
      const t = q / n;
      const ins = k * t;
      const w = s - 2 * ins;
      const zz = z + h * t;
      for (let x = 0; x < 2 * w; x += FINE) {
        const u = ins + x / 2;
        const c = fn(((x + 0.25) / (2 * w)) * s, zz);
        if (!c) continue;
        if (y) px(ctx, gx + 2 * (i + u - (j + s - ins)), gy + i + u + j + s - ins - zz - FINE, FINE, FINE + 0.5, c);
        else px(ctx, gx + 2 * (i + s - ins - (j + u)) - FINE, gy + i + s - ins + j + u - zz - FINE, FINE, FINE + 0.5, c);
      }
    }
  };
  face(true, left);
  face(false, right);
  if (topS > 0) floor(ctx, gx, gy, i + k, j + k, z + h, topS, topS, left(0, z) ?? '#888888');
}

// ---------------------------------------------------------------- turned bodies

const TONES = [0.56, 0.68, 0.8, 0.92, 1.03, 1.15, 1.28];
/** Flat tone for a surface normal (steps): light from above and from the right. */
function tone(ni: number, nj: number, nz: number): number {
  const l = (0.56 * ni - 0.05 * nj + 0.82 * nz) / (Math.hypot(ni, nj, nz) || 1);
  return TONES[Math.max(0, Math.min(6, Math.floor((l + 0.35) * 5.2)))];
}
/**
 * Body of revolution standing at (ci, cj, z0): radius rf(z) in steps, h px high. `fn` may recolour by
 * azimuth (0..1; 0 = +X, 0.25 = +Y) and height; '' leaves a hole.
 */
export function turn(ctx: C2, gx: number, gy: number, ci: number, cj: number, z0: number, h: number, rf: (z: number) => number, c: string, fn?: (az: number, z: number) => string | null | undefined, cap?: string) {
  const cx = gx + 2 * (ci - cj);
  const cy = gy + ci + cj - z0;
  const N = Math.ceil(h / FINE);
  const rs = new Float64Array(N + 1);
  let rm = 0;
  for (let k = 0; k <= N; k++) {
    rs[k] = Math.max(0, rf(k * FINE));
    rm = Math.max(rm, rs[k]);
  }
  const rx = Math.ceil(2 * Math.SQRT2 * rm);
  for (let x = -rx; x < rx; x += FINE) {
    const diff = (x + FINE / 2) / 2;
    let last = NaN;
    let run: string | null = null;
    let bot = 0;
    let top = 0;
    let high = Infinity;
    const flush = () => {
      if (run && bot > top) px(ctx, cx + x, top, FINE, bot - top, run);
      run = null;
    };
    for (let k = 0; k <= N; k++) {
      const r = rs[k];
      const s2 = 2 * r * r - diff * diff;
      if (s2 < 0) {
        flush();
        last = NaN;
        continue;
      }
      const sum = Math.sqrt(s2);
      const z = k * FINE;
      const di = (sum + diff) / 2;
      const dj = (sum - diff) / 2;
      const y = cy + sum - z;
      if (y < high) high = y;
      if (Number.isNaN(last)) last = y + FINE;
      const slope = (rs[Math.min(N, k + 1)] - rs[Math.max(0, k - 1)]) / ((Math.min(N, k + 1) - Math.max(0, k - 1)) * FINE);
      const az = (Math.atan2(dj, di) / (2 * Math.PI) + 1) % 1;
      const own = fn ? fn(az, z) : undefined;
      const f = tone(di, dj, r * Math.max(-1, Math.min(6, -slope * 2.45)) + 0.35 * r);
      const col = own === '' ? null : shade(own || c, f);
      const lo = Math.max(last, y + FINE);
      if (col === run && y <= top) top = y;
      else {
        flush();
        run = col;
        top = y;
        bot = lo;
      }
      last = y;
    }
    flush();
    // over the crown: whatever of the far slope still rises above the near one
    for (let k = N; k >= 0; k--) {
      const r = rs[k];
      const s2 = 2 * r * r - diff * diff;
      if (s2 < 0) continue;
      const sum = -Math.sqrt(s2);
      const z = k * FINE;
      const y = cy + sum - z;
      if (y >= high) continue;
      const di = (sum + diff) / 2;
      const dj = (sum - diff) / 2;
      const a = Math.max(0, k - 1);
      const b = Math.min(N, k + 1);
      const own = fn ? fn((Math.atan2(dj, di) / (2 * Math.PI) + 1) % 1, z) : undefined;
      if (own !== '') px(ctx, cx + x, y, FINE, high - y, shade(own || c, tone(di, dj, r * Math.max(-1, Math.min(6, (-(rs[b] - rs[a]) / ((b - a) * FINE)) * 2.45)) + 0.35 * r)));
      high = y;
    }
  }
  if (cap) {
    const r = rs[N];
    for (let x = -2 * Math.SQRT2 * r; x < 2 * Math.SQRT2 * r; x += FINE) {
      const s = Math.sqrt(Math.max(0, 2 * r * r - ((x + FINE / 2) / 2) ** 2));
      px(ctx, cx + x, cy - h - s, FINE, 2 * s, cap);
    }
  }
}
/** Sphere of radius r steps whose centre is at height z. */
function ball(ctx: C2, gx: number, gy: number, ci: number, cj: number, z: number, r: number, c: string, fn?: (az: number, z: number) => string | null | undefined) {
  const h = r * 2.45;
  turn(ctx, gx, gy, ci, cj, z - h, 2 * h, (v) => r * Math.sqrt(Math.max(0, 1 - ((v - h) / h) ** 2)), c, fn);
}

// ---------------------------------------------------------------- terrain

/**
 * Relief over a footprint, drawn front to back per column so ridges hide what lies behind them.
 * zf gives the height, col the base colour (steepness 0..1 helps to pick rock or grass).
 */
export function terrain(ctx: C2, gx: number, gy: number, i0: number, j0: number, a: number, b: number, zf: (i: number, j: number) => number, col: (i: number, j: number, z: number, steep: number) => string, o: { skirt?: string; step?: number; gain?: number } = {}) {
  const st = o.step ?? 0.5;
  const gain = o.gain ?? 1;
  // heights on a grid of half steps, read back smoothly
  const G = 2;
  const nw = Math.ceil((a + 2) * G) + 2;
  const nh = Math.ceil((b + 2) * G) + 2;
  const hs = new Float32Array(nw * nh);
  for (let q = 0; q < nh; q++) for (let k = 0; k < nw; k++) hs[q * nw + k] = zf(i0 - 1 + k / G, j0 - 1 + q / G);
  // slope and light of every node
  const steeps = new Float32Array(nw * nh);
  const tones = new Float32Array(nw * nh);
  for (let q = 0; q < nh; q++)
    for (let k = 0; k < nw; k++) {
      const zi = hs[q * nw + Math.min(nw - 1, k + 1)] - hs[q * nw + Math.max(0, k - 1)];
      const zj = hs[Math.min(nh - 1, q + 1) * nw + k] - hs[Math.max(0, q - 1) * nw + k];
      steeps[q * nw + k] = Math.min(1, Math.hypot(zi, zj) / 6);
      tones[q * nw + k] = tone(-zi * gain, -zj * gain, 2.45) * 0.98;
    }
  const at = (i: number, j: number) => {
    const u = Math.max(0, Math.min(nw - 1.01, (i - i0 + 1) * G));
    const v = Math.max(0, Math.min(nh - 1.01, (j - j0 + 1) * G));
    const k = (v | 0) * nw + (u | 0);
    const fu = u - (u | 0);
    const fv = v - (v | 0);
    return (hs[k] * (1 - fu) + hs[k + 1] * fu) * (1 - fv) + (hs[k + nw] * (1 - fu) + hs[k + nw + 1] * fu) * fv;
  };
  for (let x = -2 * (b - i0 + j0) + 0; x < 2 * (i0 + a - j0); x += FINE) {
    const d = (x + FINE / 2) / 2; // i - j
    const s1 = Math.min(2 * (i0 + a) - d, 2 * (j0 + b) + d);
    const s0 = Math.max(2 * i0 - d, 2 * j0 + d);
    if (s1 <= s0) continue;
    let ymin = gy + s1;
    let run: string | null = null;
    let from = ymin;
    let to = ymin;
    let first = true;
    for (let s = s1 - 0.01; s > s0; s -= st) {
      const i = (s + d) / 2;
      const j = (s - d) / 2;
      const z = at(i, j);
      const y = gy + s - z;
      if (y >= ymin) {
        first = false;
        continue;
      }
      const n = Math.max(0, Math.min(nh - 1, Math.round((j - j0 + 1) * G))) * nw + Math.max(0, Math.min(nw - 1, Math.round((i - i0 + 1) * G)));
      const own = col(i, j, z, steeps[n]);
      const c = !own ? null : first && o.skirt ? o.skirt : shade(own, tones[n]);
      first = false;
      if (c !== run) {
        if (run) px(ctx, gx + x, from, FINE, to - from, run);
        run = c;
        to = ymin;
      }
      from = y;
      ymin = y;
    }
    if (run) px(ctx, gx + x, from, FINE, to - from, run);
  }
}
/**
 * Figure carved in the round before a wall: `depth(x, z)` is how far it stands out toward +Y (in steps, 0 = nothing)
 * for x in 0..w and z in 0..h, `back(x, z)` where it comes free of the wall behind. Lit by its own slopes.
 */
function carving(ctx: C2, gx: number, gy: number, i: number, j: number, z0: number, w: number, h: number, depth: (x: number, z: number) => number, back: (x: number, z: number) => number, paint: (x: number, z: number, d: number) => string) {
  const nx = Math.ceil(w * 4) + 2;
  const nz = Math.ceil(h * 2) + 2;
  const m = new Float32Array(nx * nz);
  for (let q = 0; q < nz - 1; q++) for (let k = 0; k < nx - 1; k++) m[q * nx + k] = depth((k + 0.5) / 4, q / 2);
  // a point hides what lies behind and below it, so painting upward needs no sorting
  for (let q = 0; q < nz - 1; q++)
    for (let k = 0; k < nx - 1; k++) {
      const d = m[q * nx + k];
      if (d <= 0) continue;
      const dx = m[q * nx + k + 1];
      const dz = m[(q + 1) * nx + k];
      // slope over a step or so, not running off the silhouette
      const near = (e: number) => (Math.abs(e - d) > 1.4 ? d + Math.sign(e - d) * 0.35 : e);
      const l = tone(near(k > 1 ? m[q * nx + k - 2] : d) - near(k < nx - 3 ? m[q * nx + k + 2] : d), 1, (near(q > 1 ? m[(q - 2) * nx + k] : d) - near(q < nz - 3 ? m[(q + 2) * nx + k] : d)) * 1.2);
      const own = paint(k / 4, q / 2, d);
      const x = gx + 2 * (i - j) + k / 2;
      const y = gy + i + j - z0 + k / 4 - q / 2;
      // the ledge on top and the flank toward +X, then the face itself
      const from = Math.max(back(k / 4, q / 2), Math.min(dx, dz));
      if (d > from) {
        const side = shade(own, d - from < 0.6 ? l : dz < dx ? 1.15 : 1.03);
        for (let e = from; e < d; e += 0.25) px(ctx, x - 2 * e, y + e, 1, 1, side);
      }
      px(ctx, x - 2 * d, y + d, 1, 1, shade(own, l));
    }
}
/** Smooth value noise, about -1..1. */
export function noise(x: number, y: number, seed = 1): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = n01(xi, yi, seed);
  const b = n01(xi, yi + 1, seed);
  const p = a + (n01(xi + 1, yi, seed) - a) * sx;
  const q = b + (n01(xi + 1, yi + 1, seed) - b) * sx;
  return (p + (q - p) * sy) * 2 - 1;
}
/** Ridged fractal for mountains, 0..1. */
export const ridged = (x: number, y: number, seed = 1) => (1 - Math.abs(noise(x, y, seed))) * 0.55 + (1 - Math.abs(noise(x * 2.1, y * 2.1, seed + 1))) * 0.28 + (1 - Math.abs(noise(x * 4.3, y * 4.3, seed + 2))) * 0.17;

// ---------------------------------------------------------------- water and plants

/** Water with broken ripples that drift with the frame; paler where it is shallow (toward low j). */
/** Open water: the tones of the room's own sea and river (bake.ts, 'waterFloor'). */
export const SEA = '#2f6b86';
const SWELL = [SEA, '#8fbccb', '#52899f', '#3f7d97', '#275a78'];
export function water(ctx: C2, gx: number, gy: number, i: number, j: number, a: number, b: number, f = 0, c = SEA, z = 0) {
  if (c === SEA)
    return floor(ctx, gx, gy, i, j, z, a, b, (u, v) => {
      const swell = Math.sin((u + v * 2.4 + f * 1.5) / 5 + Math.sin(u / 9 - v / 13) * 1.6);
      const r = Math.floor(u + v);
      const n = h2(Math.floor((u - v + f * 1.5 + (h2(r, 5) % 9)) / 4.5), r, 3) % 40;
      if (n === 0) return '#8fbccb';
      if (swell > 0.86 && n % 3) return '#52899f';
      return n < 4 ? '#3f7d97' : swell < -0.6 ? '#275a78' : SEA;
    });
  const [deep, mid, hi, glint] = tones(c, [0.86, 1, 1.18, 1.5]);
  floor(ctx, gx, gy, i, j, z, a, b, (u, v) => {
    const w = u + v; // screen rows
    const x = u - v;
    const r = Math.floor(w * 1);
    const n = h2(Math.floor((x + f * 1.5 + (h2(r, 5) % 9)) / 4.5), r, 3) % 17;
    if (n === 0) return glint;
    if (n < 3) return hi;
    return noise(u / 9, v / 9, 2) > 0.15 ? mid : deep;
  });
}
// The room's own lawn (bake.ts, floor 'grass'), so grass inside a sprite runs on outside it.
const GRASS = { base: '#69ae4b', hi: '#70b352', lo: '#5fa044' };
const BLADES = Object.values(GRASS).map((c) => [c, mix(c, 0.82), mix(c, 1.07)]);
const wordSet = (cs: string[]) => new Set(cs.map((c) => { const [r, g, b] = rgba(c); return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0; }));
let lawnWords: Set<number> | undefined;
let seaWords: Set<number> | undefined;
const grassWords = () => (lawnWords ??= wordSet(BLADES.flat()));
const openWords = () => (seaWords ??= wordSet([...BLADES.flat(), ...SWELL]));
/** Mown lawn in the tones of the room: broad drifts and tufts of blades. */
export const turf: Paint = (u, v) => {
  const I = Math.floor(u);
  const J = Math.floor(v);
  const drift = Math.sin(I / 17 + Math.sin(J / 23) * 1.7) + Math.sin(J / 13 - I / 41);
  const t = BLADES[drift > 0.75 ? 1 : drift < -0.8 ? 2 : 0];
  const n = h2(I, J, 11) % 7;
  return t[n === 0 ? 1 : n === 1 ? 2 : 0];
};
/** Leafy crown built from clumps, lit from the upper right. */
export function tree(ctx: C2, x: number, y: number, r: number, c = '#4c8a3a') {
  px(ctx, x - 0.5 - r * 0.05, y - r * 0.9, 1 + r * 0.1, r * 0.9, '#5d4030');
  const cy = y - r * 1.65;
  const seed = Math.round(x * 3 + y * 7);
  const t = tones(c, [0.55, 0.72, 0.88, 1.05, 1.24]);
  const n = Math.round(16 + r * r * 1.5);
  for (let k = 0; k < n; k++) {
    const hv = h2(k, seed);
    const an = (hv % 628) / 100;
    const d = Math.sqrt(((hv >>> 10) % 100) / 100);
    const dx = Math.cos(an) * d;
    const dy = Math.sin(an) * d;
    const l = 2.1 - dy * 1.9 + dx * 0.9 + ((hv >>> 18) % 5) * 0.22 - 0.4 + (k / n) * 0.4;
    px(ctx, x + dx * r - 1, cy + dy * r * 0.92 - 0.5, 2, 1.5, t[Math.max(0, Math.min(4, Math.round(l)))]);
  }
}
export function pine(ctx: C2, x: number, y: number, h: number, c = '#2d5a3a', snow = false) {
  px(ctx, x - 0.5, y - 3, 1.5, 3, '#4e3a2a');
  const t = tones(c, [0.7, 0.86, 1, 1.18]);
  const w = Math.max(2, h * 0.3);
  const layers = Math.max(3, Math.round(h / 4));
  for (let k = 0; k < layers; k++) {
    const y0 = y - 2 - (k * (h - 3)) / layers;
    const wk = w * (1 - k / layers) + 0.8;
    const hh = (h / layers) * 1.5;
    for (let q = 0; q < hh; q += FINE) {
      const ww = wk * (1 - q / hh);
      for (let xx = -ww; xx < ww; xx += FINE) {
        const e = xx / ww;
        const s = snow && q > hh * 0.4 && e > -0.5;
        px(ctx, x + xx, y0 - q + Math.abs(e) * 0.8, FINE, FINE, s ? (e > 0.2 ? '#ffffff' : '#dde6ee') : t[(e > 0.45 ? 3 : e > -0.1 ? 2 : e > -0.6 ? 1 : 0) - (q < 0.6 && e < 0.9 ? 1 : 0)] ?? t[0]);
      }
    }
  }
}
export function cypress(ctx: C2, x: number, y: number, h: number, c = '#2a5232') {
  const t = tones(c, [0.7, 0.9, 1.1, 1.3]);
  for (let q = 0; q < h; q += FINE) {
    const v = q / h;
    const w = 2.8 * Math.sin(Math.PI * Math.min(1, v * 0.86 + 0.14)) ** 0.7;
    for (let xx = -w; xx < w; xx += FINE) px(ctx, x + xx, y - q, FINE, FINE, t[Math.max(0, Math.min(3, Math.floor((xx / w + 1) * 1.6 + (h2(Math.round(xx * 2), Math.round(q), 5) % 3) * 0.45)))]);
  }
}
export function palm(ctx: C2, x: number, y: number, h: number) {
  const bend = (k: number) => Math.sin((k / h) * 1.3) * h * 0.1;
  for (let k = 0; k < h; k += FINE) {
    const w = 1.5 - (k / h) * 0.5;
    px(ctx, x + bend(k), y - k, w, FINE, Math.floor(k) % 2 ? '#8d7355' : '#6f583f');
    px(ctx, x + bend(k) + w - FINE, y - k, FINE, FINE, '#a88d6b');
  }
  const tx = x + bend(h) + 0.5;
  const ty = y - h;
  for (let k = 0; k < 11; k++) {
    const an = (k / 11) * Math.PI * 2 + 0.3;
    const L = Math.min(11, h * 0.42) * (0.85 + (k % 3) * 0.1);
    const front = Math.sin(an) > 0;
    for (let s = 0; s < 1; s += 0.06) {
      const fx = tx + Math.cos(an) * L * s;
      const fy = ty + Math.sin(an) * L * 0.42 * s - L * 0.45 * s + L * 0.75 * s * s;
      px(ctx, fx, fy, 1, 1, front ? '#5c9c40' : '#3f7a34');
      px(ctx, fx, fy + 1, FINE, 1.5 * (1 - s) + 0.5, front ? '#3d7a30' : '#2d5d28');
    }
  }
  px(ctx, tx - 0.5, ty, 2, 1.5, '#7a5a30');
}
/** Low shrubs over a patch of ground. */
function bushes(ctx: C2, gx: number, gy: number, i: number, j: number, a: number, b: number, z: number, n: number, c = '#5a8a3c', seed = 1) {
  const l: number[][] = [];
  for (let k = 0; k < n; k++) l.push([i + n01(k, seed) * a, j + n01(k, seed + 1) * b, 1.5 + n01(k, seed + 2) * 2]);
  l.sort((p, q) => p[0] + p[1] - q[0] - q[1]);
  for (const [u, v, r] of l) {
    const q = P(gx, gy, u, v, z);
    tree(ctx, q.x, q.y + r * 0.8, r, c);
  }
}

// ---------------------------------------------------------------- street life

const SKIN = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac'];
/** Draped statue `h` px tall: weight on one leg, folds, lit from the right. */
function statue(ctx: C2, x: number, y: number, h: number, c: string, arm: 'none' | 'up' | 'out' | 'both' | 'staff' = 'none') {
  const tone4 = [shade(c, 0.6), shade(c, 0.76), shade(c, 0.92), shade(c, 1.06)];
  const HALF: [number, number][] = [[0, 0.13], [0.06, 0.115], [0.3, 0.1], [0.5, 0.095], [0.62, 0.075], [0.72, 0.1], [0.8, 0.115], [0.835, 0.05], [0.86, 0.035], [0.885, 0.05], [0.94, 0.056], [0.98, 0.045], [1, 0.02]];
  const half = (t: number) => {
    let k = 1;
    while (k < HALF.length - 1 && HALF[k][0] < t) k++;
    const [a, p] = HALF[k - 1];
    const [b, q] = HALF[k];
    return p + ((q - p) * (t - a)) / (b - a);
  };
  const limb = (x0: number, y0: number, x1: number, y1: number, w: number) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * h * 2);
    for (let k = 0; k <= n; k++) for (let q = 0; q < w; q += 0.5) px(ctx, x + (x0 + ((x1 - x0) * k) / n) * h - w / 2 + q, y - (y0 + ((y1 - y0) * k) / n) * h, 0.5, 0.5, q < w * 0.4 ? tone4[1] : tone4[3]);
  };
  const w = Math.max(1, h * 0.05);
  if (arm === 'both') limb(-0.09, 0.78, -0.3, 1.0, w);
  if (arm === 'out') limb(-0.09, 0.77, -0.3, 0.68, w);
  for (let v = 0; v < h; v += 0.5) {
    const t = v / h;
    const m = Math.sin(t * Math.PI) * 0.02 * h;
    const a = Math.max(0.5, half(t) * h);
    for (let q = -a; q < a; q += 0.5) {
      const s = q / a;
      const fold = t < 0.62 ? Math.sin(q * (9 / Math.sqrt(h)) + t * 7) : t < 0.8 ? Math.sin((q + v * 0.8) * (7 / Math.sqrt(h))) : 0;
      const l = Math.max(0, Math.min(3, Math.floor(1.9 + s * 1.5 + fold * 0.8)));
      px(ctx, x + m + q, y - v - 0.5, 0.5, 0.5, tone4[l]);
    }
  }
  if (arm === 'up' || arm === 'both') limb(0.1, 0.78, 0.26, 1.06, w);
  if (arm === 'out') limb(0.1, 0.77, 0.32, 0.8, w);
  if (arm === 'staff') {
    limb(0.1, 0.77, 0.2, 0.62, w);
    limb(0.21, 0, 0.21, 1.12, 0.5);
  }
}
/** Standing or walking figure, 8 px tall. */
function person(ctx: C2, x: number, y: number, c: string, skin = '#e0ac69', step = 0) {
  const trousers = ['#2d3440', '#4a4238', '#39424e', '#5b5348'][Math.abs(Math.round(x + y)) % 4];
  px(ctx, x - 1, y - 2.5, 1, 2.5 - (step % 2 ? 0.5 : 0), trousers);
  px(ctx, x + 0.5, y - 2.5, 1, 2.5 - (step % 2 ? 0 : 0.5), shade(trousers, 1.2));
  px(ctx, x - 1, y - 6, 2.5, 3.5, c);
  px(ctx, x - 1.5, y - 5.5, 0.5, 2.5, shade(c, 0.7));
  px(ctx, x + 1.5, y - 5.5, 0.5, 2.5, shade(c, 1.15));
  px(ctx, x - 0.5, y - 7.5, 1.5, 1.5, skin);
  px(ctx, x - 0.5, y - 8, 1.5, 1, ['#2a1c14', '#5b3a22', '#1c1c1e', '#8a6a3c'][Math.abs(Math.round(x * 3 + y)) % 4]);
}
export function crowd(ctx: C2, gx: number, gy: number, i0: number, j0: number, a: number, b: number, n: number, seed: number, z = 0, f = 0) {
  const cloth = ['#b8443a', '#3a78a8', '#4a8a58', '#d99a3a', '#7d5a94', '#3a4048', '#e4e2dc', '#c06a34', '#3a8a80', '#8d94a0'];
  const list: number[][] = [];
  for (let k = 0; k < n; k++) {
    const hv = h2(k, seed, 7);
    list.push([i0 + 0.8 + ((hv % (a * 4)) / 4 + f * (k % 2 ? 1 : -1) + a) % Math.max(1, a - 1.6), j0 + ((hv >>> 8) % (b * 4)) / 4, hv, k]);
  }
  list.sort((p, q) => p[0] + p[1] - q[0] - q[1]);
  for (const [i, j, hv, k] of list) {
    const q = P(gx, gy, i, j, z);
    floor(ctx, gx, gy, i - 0.2, j - 0.2, z, 1.4, 0.7, 'rgba(20,16,12,0.22)');
    person(ctx, q.x, q.y, pick(cloth, hv >>> 12), pick(SKIN, hv >>> 16), f + k);
  }
}
/** Car along X: bonnet, glasshouse, wheels, lamps. */
export function car(ctx: C2, gx: number, gy: number, i: number, j: number, c: string, len = 8, roof = true, z = 0) {
  const w = 3.6;
  floor(ctx, gx, gy, i, j + 0.3, z, len, w + 0.6, 'rgba(15,12,10,0.35)');
  const l = shade(c, LEFT);
  const r = shade(c, RIGHT);
  const wheel = (u: number, v: number) => {
    const d = Math.min(Math.hypot((u - i - len * 0.2) * 2.2, v - z - 1), Math.hypot((u - i - len * 0.8) * 2.2, v - z - 1));
    return d < 0.7 ? '#b8bcc0' : d < 1.7 ? '#17181a' : null;
  };
  solid(ctx, gx, gy, i, j, z + 0.8, len, w, 2.8, {
    top: shade(c, 1.1),
    left: (u, v) => wheel(u, v) ?? (v < z + 1.2 ? '#26282b' : v > z + 3 ? shade(c, 0.95) : Math.abs(u - i - len * 0.5) < 0.13 ? shade(c, 0.6) : l),
    right: (u, v) => (v < z + 1.4 ? '#26282b' : v > z + 1.8 && v < z + 2.9 && (u < j + 0.8 || u > j + w - 0.8) ? '#fff6d0' : v > z + 1.6 && v < z + 2.4 ? '#3a3d42' : r),
  });
  wallY(ctx, gx, gy, j + w, i, i + len, z, z + 1, wheel);
  if (roof) {
    const g: Skin = { top: shade(c, 1.12), left: (u, v) => (v > z + 5.6 ? l : Math.abs(u - i - len * 0.5) < 0.2 ? l : '#4d6674'), right: (u, v) => (v > z + 5.6 ? r : u + v * 0.1 > j + w * 0.75 + 0.5 ? '#c4dce6' : '#86a5b3') };
    solid(ctx, gx, gy, i + len * 0.2, j + 0.3, z + 3.6, len * 0.55, w - 0.6, 2.6, g);
  } else {
    // open top: seats and a raked windscreen
    solid(ctx, gx, gy, i + len * 0.25, j + 0.5, z + 3.1, len * 0.4, w - 1, 0.6, plain('#d8c4a4'));
    wallX(ctx, gx, gy, i + len * 0.68, j + 0.3, j + w - 0.3, z + 3.6, z + 5.8, (_u, v) => (v > z + 5.2 ? '#dfe4e8' : '#a9c8d4'));
  }
}

// ---------------------------------------------------------------- boats, backdrops, small helpers

/** Hull along X with a sheer line, its deck or open well, `len` steps long, seen from its left side. */
export function hull(ctx: C2, gx: number, gy: number, i: number, j: number, len: number, wide: number, high: number, c: string, o: { deck?: string; stripe?: string; bow?: number; z?: number } = {}) {
  const z = o.z ?? 0;
  const bow = o.bow ?? 0.3;
  const half = (t: number) => (wide / 2) * (t > 1 - bow ? Math.sqrt(Math.max(0, 1 - ((t - 1 + bow) / bow) ** 2)) : t < 0.12 ? 0.75 + t * 2.08 : 1);
  const top = (t: number) => high * (0.8 + 0.55 * (2 * t - 0.85) ** 2 * (t > 0.42 ? 1 : 0.5));
  const deck = o.deck ?? '#8a6a48';
  floor(ctx, gx, gy, i - 0.5, j - wide / 2 + 0.6, z, len + 0.5, wide, 'rgba(10,30,50,0.28)');
  for (let u = 0; u < len; u += 0.25) {
    const t = u / len;
    const w = half(t);
    const h = top(t);
    const a = P(gx, gy, i + u, j - w, z + h);
    const b = P(gx, gy, i + u, j + w, z + h);
    px(ctx, a.x, a.y - 0.5, 0.5, 1.5, shade(c, 1.1));
    for (let v = -w; v < w; v += 0.25) {
      const q = P(gx, gy, i + u, j + v, z + h - 1);
      px(ctx, q.x - 0.5, q.y, 1, 0.5, v < -w + 0.4 ? shade(deck, 0.6) : Math.floor(u * 1.4) % 4 === 0 ? shade(deck, 0.8) : deck);
    }
    const front = t > 1 - bow;
    const side = shade(c, front ? 0.92 - 0.1 * (1 - t) : 0.74);
    px(ctx, b.x, b.y, 0.5, h, side);
    px(ctx, b.x, b.y, 0.5, 0.5, shade(c, 1.35));
    if (o.stripe) px(ctx, b.x, b.y + 1, 0.5, 1, o.stripe);
    px(ctx, b.x, b.y + h - 0.5, 0.5, 0.5, shade(c, 0.45));
  }
}
/** Mast with a sail bellying toward the viewer. */
export function sail(ctx: C2, x: number, y: number, h: number, w: number, c: string, kind: 'lateen' | 'square' | 'jib' = 'lateen') {
  px(ctx, x, y - h, 1, h, '#6b4a30');
  for (let k = 2; k < h - 4; k += FINE) {
    const t = k / (h - 4);
    const ww = kind === 'square' ? w * (0.9 + 0.1 * Math.sin(t * Math.PI)) : w * (1 - t) ** 0.8;
    for (let q = 0; q < ww; q += FINE) px(ctx, x + (kind === 'square' ? q - ww / 2 : 1 + q), y - 4 - k + (kind === 'square' ? 0 : (q / w) * 3), FINE, FINE, shade(c, q % 4 < 0.5 ? 0.86 : q / ww > 0.65 ? 1.05 : q / ww < 0.25 ? 0.84 : 0.96));
  }
}
/**
 * Hills or mountains standing on the back edges of a footprint: relief from ridged noise lit from the
 * upper right. `col` picks the ground by height fraction and local relief.
 */
export function backdrop(ctx: C2, gx: number, gy: number, x0: number, x1: number, height: (x: number) => number, col: (t: number, relief: number, x: number, h: number) => string, o: { z?: number; seed?: number; scale?: number } = {}) {
  const s = o.scale ?? 34;
  const sd = o.seed ?? 1;
  const f = (x: number, h: number) => ridged((x + h * 0.35) / s, h / (s * 1.5), sd) * s * 0.55;
  for (let x = x0; x < x1; x += FINE) {
    const base = gy + Math.abs(x - gx) / 2 - (o.z ?? 0);
    const hh = height(x) + (ridged(x / 23, 0.5, sd + 4) - 0.7) * Math.min(10, height(x) * 0.25);
    if (hh <= 0) continue;
    let run = '';
    let from = 0;
    for (let h = 0; h < hh; h += 1) {
      const r = f(x, h);
      const l = (r - f(x + 2, h - 0.6)) * 0.55 + 0.15;
      const k = l > 0.8 ? 1.22 : l > 0.35 ? 1.1 : l > -0.1 ? 1 : l > -0.6 ? 0.84 : 0.7;
      const c = shade(col(h / hh, r / (s * 0.55), x, h), k);
      if (c === run) continue;
      if (run) px(ctx, x, base - h, FINE, h - from, run);
      run = c;
      from = h;
    }
    px(ctx, x, base - hh, FINE, hh - from + 1, run);
  }
}
/** Lamp post with a glowing head. */
export function lampPost(ctx: C2, gx: number, gy: number, i: number, j: number, z = 0, h = 20) {
  const q = P(gx, gy, i, j, z);
  px(ctx, q.x - 0.5, q.y - 1, 2, 1, '#23272b');
  px(ctx, q.x, q.y - h, 1, h, '#2f353a');
  px(ctx, q.x - 1.5, q.y - h - 0.5, 4, 0.5, '#23272b');
  px(ctx, q.x - 1, q.y - h - 3.5, 3, 3, '#ffe9a8');
  px(ctx, q.x + 1, q.y - h - 3.5, 1, 3, '#fff7d8');
  px(ctx, q.x - 1.5, q.y - h - 4, 4, 0.5, '#23272b');
}
const hourMark = (an: number) => {
  const k = an / (Math.PI / 6);
  return Math.abs(k - Math.round(k)) < 0.16;
};
/** Clock face on a +Y or +X wall. */
export function clockOn(ctx: C2, gx: number, gy: number, side: 'y' | 'x', at: number, u: number, z: number, r: number, rim = '#c9a227') {
  const f: Paint = (a, v) => {
    const du = (a - u) * 2.2;
    const dv = v - z;
    const d = Math.hypot(du, dv) / r;
    if (d > 1.18) return null;
    if (d > 0.98) return rim;
    if (d > 0.72 && hourMark(Math.atan2(dv, du))) return '#2a2a2a';
    if ((Math.abs(du) < 0.45 && dv > -0.3 && dv < r * 0.8) || (Math.abs(dv + du * -0.35) < 0.45 && du > -0.3 && du < r * 0.55)) return '#17181a';
    return side === 'y' ? '#e9e2cc' : '#f8f3e2';
  };
  if (side === 'y') wallY(ctx, gx, gy, at, u - r, u + r, z - r * 1.2, z + r * 1.2, f);
  else wallX(ctx, gx, gy, at, u - r, u + r, z - r * 1.2, z + r * 1.2, f);
}
/** Battlements along the two visible top edges of a box. */
export function merlons(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, c: string, step = 2, h = 3.5) {
  const f = (k: number, u0: number): Paint => (u, v) => ((u - u0) % step < step * 0.58 ? (v - z > h - 0.6 ? shade(c, 1.12) : shade(c, k)) : null);
  // the far parapets show their inner faces
  wallY(ctx, gx, gy, j + 0.6, i, i + a, z, z + h, f(LEFT * 0.92, i));
  wallX(ctx, gx, gy, i + 0.6, j, j + b, z, z + h, f(RIGHT * 0.92, j));
  wallY(ctx, gx, gy, j + b, i, i + a, z, z + h, f(LEFT, i));
  wallX(ctx, gx, gy, i + a, j, j + b, z, z + h, f(RIGHT, j));
}
/** Straight line between two grid points. */
export function rod(ctx: C2, gx: number, gy: number, a: V3, b: V3, c: string, w = 1) {
  const p = P(gx, gy, a[0], a[1], a[2]);
  const q = P(gx, gy, b[0], b[1], b[2]);
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)) / FINE));
  for (let k = 0; k <= n; k++) px(ctx, p.x + ((q.x - p.x) * k) / n - w / 2, p.y + ((q.y - p.y) * k) / n - w / 2, w, w, c);
}

// ---------------------------------------------------------------- lettering

const GLYPHS = new Map<string, Set<number>>();
/** Text as a paint over a box u 0..len (steps), v 0..h (px); the biggest crisp size that fits. */
export function letters(text: string, len: number, h: number, bg: Fill, fg: string, flip = false): Paint {
  let set = GLYPHS.get(text);
  if (!set) {
    set = new Set();
    const s = set;
    drawText((x, y) => s.add((y + 2) * 1000 + x), 0, 0, text, '#000000');
    GLYPHS.set(text, set);
  }
  const tw = textWidth(text);
  const fit = Math.min((len * 2 - 0.5) / tw, (h - 0.5) / 5.4);
  const k = fit < 1 ? 0.5 : Math.floor(fit);
  const x0 = Math.round((len * 2 - tw * k) / 2 / FINE) * FINE;
  const y0 = Math.round((h - 5 * k) / 2 / FINE) * FINE;
  const back = asPaint(bg);
  const on = set;
  return (u, v) => {
    const x = Math.floor(((flip ? len - u : u) * 2 - x0) / k + 1e-4);
    const y = Math.floor((h - v - y0) / k + 1e-4);
    return x >= 0 && x < tw && y > -3 && y < 7 && on.has((y + 2) * 1000 + x) ? fg : back(u, v);
  };
}
/** Sign board with text on a +Y wall / on a +X wall (reading left to right either way). */
const signY = (ctx: C2, gx: number, gy: number, i: number, j: number, z: number, len: number, h: number, bg: Fill, text: string, fg: string) => {
  const l = letters(text, len, h, bg, fg);
  wallY(ctx, gx, gy, j, i, i + len, z, z + h, (u, v) => l(u - i, v - z));
};
const signX = (ctx: C2, gx: number, gy: number, i: number, j: number, z: number, len: number, h: number, bg: Fill, text: string, fg: string) => {
  const l = letters(text, len, h, bg, fg, true);
  wallX(ctx, gx, gy, i, j, j + len, z, z + h, (u, v) => l(u - j, v - z));
};

// ---------------------------------------------------------------- scenes

/** Piecewise linear curve through sorted [x, y] knots. */
export const curve = (k: [number, number][]) => (x: number) => {
  if (x <= k[0][0]) return k[0][1];
  for (let q = 1; q < k.length; q++) if (x <= k[q][0]) return k[q - 1][1] + ((k[q][1] - k[q - 1][1]) * (x - k[q - 1][0])) / (k[q][0] - k[q - 1][0]);
  return k[k.length - 1][1];
};
/**
 * Leaning, tapering or twisting walls: `pts(t)` gives the visible outline (left to right on screen) at
 * each height, `fn(side, along, z, length)` the colour, null for a hole.
 */
function loft(ctx: C2, gx: number, gy: number, z0: number, h: number, pts: (t: number) => [number, number][], fn: (side: number, u: number, z: number, len: number) => string | null) {
  const n = Math.ceil(h / FINE);
  for (let q = 0; q < n; q++) {
    const z = q * FINE;
    const o = pts(q / n);
    for (let k = 0; k < o.length - 1; k++) {
      const [i0, j0] = o[k];
      const [i1, j1] = o[k + 1];
      const x0 = 2 * (i0 - j0);
      const x1 = 2 * (i1 - j1);
      const y0 = i0 + j0;
      const y1 = i1 + j1;
      const len = Math.hypot(i1 - i0, j1 - j0);
      const a = Math.round(x0 / FINE);
      const b = Math.round(x1 / FINE);
      for (let x = a; x < b; x++) {
        const s = (x + 0.5 - x0 / FINE) / ((x1 - x0) / FINE);
        const c = fn(k, Math.max(0, Math.min(1, s)) * len, z + z0, len);
        if (c) px(ctx, gx + x * FINE, gy + y0 + (y1 - y0) * s - z0 - z - 1, FINE, 1, c);
      }
    }
  }
}
/** The near and the far walls of a square tower of half width `r`, for `loft`. */
export const nearSides = (ci: number, cj: number, r: number, q = r): [number, number][] => [[ci - r, cj + q], [ci + r, cj + q], [ci + r, cj - q]];
export const farSides = (ci: number, cj: number, r: number, q = r): [number, number][] => [[ci - r, cj + q], [ci - r, cj - q], [ci + r, cj - q]];
/**
 * What is seen inside an opening cut right through a wall: the jamb facing the viewer, the floor, or
 * null where the view passes out of the far side. u, v on the wall; `a` the low edge, `z` the floor.
 */
export function tunnel(u: number, v: number, a: number, z: number, depth: number, jamb: Paint, ground: Paint): string | null {
  const tj = u - a;
  const tf = (v - z) / 2;
  if (Math.min(tj, tf) > depth) return null;
  return tj < tf ? jamb(tj, v - 2 * tj) : ground(u - tf, tf);
}

/** Boats, lights and folk standing at a grid point instead of a screen point. */
const drawAt = <A extends unknown[]>(fn: (ctx: C2, x: number, y: number, ...a: A) => void) => (ctx: C2, gx: number, gy: number, i: number, j: number, z: number, ...a: A) => {
  const q = P(gx, gy, i, j, z);
  fn(ctx, q.x, q.y, ...a);
};
const TOOLS = {
  plane, wallY, wallX, floor, solid, windowsY, windowsX, balconyY, gableX, gableY, sweepRoof, brackets, spire, turn, ball, terrain, carving, water, bushes, crowd, car, hull, backdrop, lampPost, clockOn, merlons, rod, signY, signX, loft,
  dome: dome3, drum: drum3, tree: drawAt(tree), pine: drawAt(pine), cypress: drawAt(cypress), palm: drawAt(palm), person: drawAt(person), sail: drawAt(sail), figure: drawAt(figure), statue: drawAt(statue),
  dot: drawAt((ctx: C2, x: number, y: number, dx: number, dy: number, w: number, h: number, c: string) => px(ctx, x + dx, y + dy, w, h, c)),
};
type Tail<F> = F extends (c: C2, gx: number, gy: number, ...r: infer R) => infer O ? (...r: R) => O : never;
/** The kit bound to one canvas and origin. */
export type Brush = { [K in keyof typeof TOOLS]: Tail<(typeof TOOLS)[K]> } & { ctx: C2; gx: number; gy: number };
function brush(ctx: C2, gx: number, gy: number): Brush {
  const o: Record<string, unknown> = { ctx, gx, gy };
  for (const [k, fn] of Object.entries(TOOLS)) o[k] = (...r: unknown[]) => (fn as (...x: unknown[]) => unknown)(ctx, gx, gy, ...r);
  return o as Brush;
}
/** Sprite made of an unmoving part, drawn once, and whatever moves in front of it. */
export function scene(a: number, b: number, nf: number, fps: number, base: (g: Brush) => void, move?: (g: Brush, f: number) => void, joins = false) {
  const keep = {};
  return prop(a, b, (ctx, gx, gy, f) => {
    const g = brush(ctx, gx, gy);
    still(ctx, keep, () => base(g));
    move?.(g, f);
  }, nf, fps, joins);
}

/** Light parapet round a flat roof, with plant room, tanks and vents unless it is `bare` (old towns). */
export function roofTop(g: Brush, i: number, j: number, z: number, a: number, b: number, c: string, seed: number, bare = false) {
  const low = plain(c);
  g.solid(i, j, z, a, 0.5, 1.6, low);
  g.solid(i, j, z, 0.5, b, 1.6, low);
  if (bare) {
    if (a > 5 && seed % 2) g.solid(i + a * 0.2, j + b * 0.15, z, a * 0.32, b * 0.3, 6, plain(shade(c, 0.96)));
  } else if (a > 6 && b > 6) {
    g.solid(i + a * 0.2, j + b * 0.2, z, a * 0.3, b * 0.35, 5, { top: '#8f9294', left: '#5f6366', right: '#7d8285' });
    if (seed % 3 === 0) g.turn(i + a * 0.72, j + b * 0.4, z + 2, 9, (v) => (v < 6.5 ? 1.5 : 1.6 * (1 - (v - 6.5) / 2.6)), '#7a5a40', (_az, v) => (v % 2 < 0.5 && v < 6 ? '#4a3626' : null));
    else for (let k = 0; k < 3; k++) g.solid(i + a * 0.58 + (k % 2) * 2, j + b * 0.25 + k * 1.8, z, 1.4, 1.2, 1.8, plain('#b9bdbf'));
  }
  g.solid(i, j + b - 0.5, z, a, 0.5, 1.6, low);
  g.solid(i + a - 0.5, j, z, 0.5, b, 1.6, low);
}
