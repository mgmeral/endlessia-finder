/**
 * Terrain for the nature scenes: a real height field, worn by running water, lit by its surface
 * normal with cast shadows, and projected column by column so near ridges hide what is behind them.
 * A scene gives the ground height and what the ground is made of; water is animated on top.
 */
import { FINE, RES, canvas, h2, shade, type C2 } from '../raster';

// ---------------------------------------------------------------- noise

const NS = 256;
const tab = new Float32Array(NS * NS);
for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++) tab[y * NS + x] = (h2(x, y, 911) % 4096) / 4096;
/** Smooth value noise, 0..1. */
export function vn(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  let u = x - xi;
  let v = y - yi;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  const x0 = xi & 255;
  const x1 = (xi + 1) & 255;
  const y0 = (yi & 255) << 8;
  const y1 = ((yi + 1) & 255) << 8;
  const a = tab[y0 + x0];
  const c = tab[y1 + x0];
  const p = a + (tab[y0 + x1] - a) * u;
  return p + (c + (tab[y1 + x1] - c) * u - p) * v;
}
/** Layered noise, about -1..1. */
export function fbm(x: number, y: number, o = 4): number {
  let s = 0;
  let a = 0.5;
  for (let k = 0; k < o; k++) {
    s += a * (vn(x, y) - 0.5);
    x = x * 2.03 + 17.3;
    y = y * 2.03 + 9.1;
    a *= 0.5;
  }
  return s * 2.6;
}
/** Sharp-crested noise, 0..1: mountain ridges. */
export function ridged(x: number, y: number, o = 4): number {
  let s = 0;
  let a = 0.55;
  let w = 1;
  for (let k = 0; k < o; k++) {
    const r = 1 - Math.abs(2 * vn(x, y) - 1);
    s += a * r * r * w;
    w = Math.min(1, r * 1.4);
    x = x * 2.07 + 31.7;
    y = y * 2.07 + 3.3;
    a *= 0.5;
  }
  return s;
}
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Length of (x, y); Math.hypot is many times slower and is asked for every point of the land. */
export const len2 = (x: number, y: number) => Math.sqrt(x * x + y * y);

// ---------------------------------------------------------------- colour ramps

const NT = 16;
/** Tones of one material from deep cool shade to warm full light, packed for an image buffer. */
export type Ramp = Uint32Array;
const ramps = new Map<string, Ramp>();
const pack = (r: number, g: number, b: number) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
const hex = (c: string) => {
  const n = parseInt(c.slice(1), 16);
  return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
};
export function ramp(c: string): Ramp {
  const hit = ramps.get(c);
  if (hit) return hit;
  const n = parseInt(c.slice(1), 16);
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const out = new Uint32Array(NT);
  for (let k = 0; k < NT; k++) {
    const f = 0.36 + (k / (NT - 1)) * 1.0; // tone 9-10 is the plain colour
    const v = rgb.map((ch, m) => {
      if (f < 1) {
        const cool = [26, 36, 74][m];
        const t = (1 - f) * 0.42;
        return ch * f * (1 - t) + cool * t;
      }
      return ch + ([255, 248, 226][m] - ch) * (f - 1) * 0.95;
    });
    out[k] = pack(Math.round(clamp(v[0], 0, 255)), Math.round(clamp(v[1], 0, 255)), Math.round(clamp(v[2], 0, 255)));
  }
  ramps.set(c, out);
  return out;
}
/** Snow: blue in the shade, white in the light. */
const snowRamp = (() => {
  let r: Ramp | undefined;
  return () => {
    if (r) return r;
    r = new Uint32Array(NT);
    for (let k = 0; k < NT; k++) r[k] = blend(hex('#7288ae'), hex('#fdfeff'), clamp((k - 1) / 11.5) ** 0.9);
    return r;
  };
})();
const blend = (a: number, b: number, t: number) =>
  pack(
    (a & 255) + (((b & 255) - (a & 255)) * t) | 0,
    ((a >> 8) & 255) + ((((b >> 8) & 255) - ((a >> 8) & 255)) * t) | 0,
    ((a >> 16) & 255) + ((((b >> 16) & 255) - ((a >> 16) & 255)) * t) | 0,
  );

// ---------------------------------------------------------------- surface

/** One surface point handed to a material; `t` may be nudged (in tones) for cracks and speckle. */
export interface Spot {
  i: number;
  j: number;
  z: number;
  /** 0 = level ground, 1 = sheer. */
  st: number;
  /** Fine grain noise, 0..1. */
  m: number;
  /** Broad noise, 0..1. */
  n: number;
  /** Water gathered from above, 0 (ridge) .. ~1 (gully). */
  fl: number;
  /** Hollow (< 0) or crest (> 0). */
  cv: number;
  /** Facing +X (lit side) minus facing +Y. */
  ax: number;
  t: number;
}
export type Mat = (p: Spot) => Ramp;

export interface WaterLook {
  shallow: string;
  deep: string;
  /** Depth (px) at which the deep colour is reached. */
  d?: number;
  /** Breaking waves along the shore. */
  surf?: number;
  /** How much the land above mirrors in it, 0..1. */
  mirror?: number;
  /** Strength of the moving glints, 0..1. */
  glint?: number;
  /** Rolling breakers further out (surf beaches). */
  rollers?: boolean;
}
export interface LandOpts {
  h: (i: number, j: number) => number;
  mat: Mat;
  /** Rain and streams cut this hard into the slopes (0 = none, 1 = young alpine range). */
  erode?: number;
  /** Fine rock relief (px) added to steep ground. */
  rough?: number;
  /** Eases slopes for the light and the materials: tall scenes are squeezed onto a small floor. */
  soft?: number;
  /** Squeezes all heights above the floor; materials still see the unsqueezed ones. */
  tall?: number;
  /** Nothing stands higher than this (px, before squeezing): table-topped mountains. */
  cap?: number;
  /** Solve the height on half steps: sheer towers and walls. */
  sharp?: boolean;
  /** Free-standing rock above the ground (arches, balanced caps): [underside, top] in px. */
  slab?: (i: number, j: number) => [number, number] | null;
  slabMat?: Mat;
  water?: WaterLook;
  /** What shows through the water at a given depth: reefs, weed, chalk. */
  bed?: (i: number, j: number, depth: number) => string | null;
  /** Length of cast shadows, 1 = natural, 0 = none. */
  shadow?: number;
}

const LI = 0.72;
const LJ = -0.2;
const LZ = 0.66;

export class Land {
  a: number;
  b: number;
  W: number;
  H: number;
  z: Float32Array;
  /** Highest image row used, and the image itself with the depth (i + j) of every pixel. */
  private pw: number;
  private ph: number;
  private up: number;
  private img: Uint32Array;
  private dep: Float32Array;
  private wet: Uint32Array;
  private wn = 0;
  private wd: Float32Array;
  private o: LandOpts;

  constructor(a: number, b: number, o: LandOpts) {
    this.a = a;
    this.b = b;
    this.o = o;
    const W = (this.W = 2 * a + 1);
    const H = (this.H = 2 * b + 1);
    const n = W * H;
    const z = (this.z = new Float32Array(n));
    const flow = new Float32Array(n);
    if (o.sharp) {
      for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) z[k] = o.h(i / 2, j / 2);
    } else {
      const w1 = a + 1;
      const h1 = b + 1;
      const g = new Float32Array(w1 * h1);
      for (let j = 0, k = 0; j < h1; j++) for (let i = 0; i < w1; i++, k++) g[k] = o.h(i, j);
      const A = o.erode ? wear(g, w1, h1, o.erode) : null;
      for (let j = 0, k = 0; j < H; j++)
        for (let i = 0; i < W; i++, k++) {
          const i0 = i >> 1;
          const j0 = j >> 1;
          const i1 = i & 1 ? i0 + 1 : i0;
          const j1 = (j & 1 ? j0 + 1 : j0) * w1;
          const jj = j0 * w1;
          z[k] = (g[jj + i0] + g[jj + i1] + g[j1 + i0] + g[j1 + i1]) / 4;
          if (A) flow[k] = Math.min(1.2, Math.log2((A[jj + i0] + A[jj + i1] + A[j1 + i0] + A[j1 + i1]) / 4) / 7);
        }
    }
    const tall = o.tall ?? 1;
    if (tall !== 1) for (let k = 0; k < n; k++) if (z[k] > 0) z[k] *= tall;
    const K = 1 / (2.45 * (o.soft ?? 1));
    if (o.rough) {
      const src = z.slice();
      for (let j = 0, k = 0; j < H; j++)
        for (let i = 0; i < W; i++, k++) {
          if (src[k] <= 0) continue;
          const gx = src[i + 1 < W ? k + 1 : k] - src[i > 0 ? k - 1 : k];
          const gy = src[j + 1 < H ? k + W : k] - src[j > 0 ? k - W : k];
          const s = clamp((Math.abs(gx) + Math.abs(gy)) * K * 0.9);
          z[k] += o.rough * s * (ridged(i * 0.11 + 3, j * 0.11, 3) - 0.45) * 2 * clamp(src[k] / 10);
        }
    }
    if (o.cap) for (let k = 0; k < n; k++) z[k] = Math.min(z[k], o.cap * tall);
    // normals, hollows and cast shadows
    const nx = new Float32Array(n);
    const st = new Float32Array(n);
    const cv = new Float32Array(n);
    const lt = new Float32Array(n);
    const blur = box(z, W, H, 7);
    const R = 3;
    const sh = o.shadow ?? 0.8;
    const hor = sh ? new Float32Array(n) : null;
    if (hor) {
      // sweep from the light: the horizon each point has to clear, falling with distance
      const drop = (LZ / LI) * 2.45 * 0.5 * (o.soft ?? 1) / sh;
      for (let i = W - 1; i >= 0; i--)
        for (let j = 0; j < H; j++) {
          const k = j * W + i;
          let v = -1e9;
          if (i + 1 < W) {
            const j2 = j - 0.28;
            const jf = Math.floor(j2);
            const t = j2 - jf;
            const q0 = hor[Math.max(0, jf) * W + i + 1];
            const q1 = hor[Math.min(H - 1, jf + 1) * W + i + 1];
            v = q0 + (q1 - q0) * t - drop;
          }
          hor[k] = Math.max(v, Math.max(0, z[k]));
        }
    }
    for (let j = 0, k = 0; j < H; j++)
      for (let i = 0; i < W; i++, k++) {
        const ia = Math.max(0, i - R);
        const ib = Math.min(W - 1, i + R);
        const ja = Math.max(0, j - R);
        const jb = Math.min(H - 1, j + R);
        const f1 = i > 0 && i + 1 < W ? z[k + 1] - z[k - 1] : 0;
        const f2 = j > 0 && j + 1 < H ? z[k + W] - z[k - W] : 0;
        const di = (((z[j * W + ib] - z[j * W + ia]) / (ib - ia)) * 0.7 + f1 * 0.15) * 2 * K;
        const dj = (((z[jb * W + i] - z[ja * W + i]) / (jb - ja)) * 0.7 + f2 * 0.15) * 2 * K;
        const len = Math.sqrt(di * di + dj * dj + 1);
        let l = (-di * LI - dj * LJ + LZ) / len;
        const c = clamp(((z[k] - blur[k]) * K) / 5, -1, 1);
        cv[k] = c;
        const dark = hor ? clamp((hor[k] - Math.max(0, z[k])) / 5) : 0;
        const amb = 0.13 + 0.17 / len;
        l = Math.max(l, 0) * (1 - dark * 0.8) * 0.88 + amb + c * 0.13;
        lt[k] = l;
        nx[k] = (dj - di) / len;
        st[k] = 1 - 1 / len;
      }
    // project
    const PW = (this.pw = 2 * RES * (a + b));
    let hi = 0;
    for (let k = 0; k < n; k++) if (z[k] > hi) hi = z[k];
    if (o.slab)
      for (let j = 0; j <= b; j += 2)
        for (let i = 0; i <= a; i += 2) {
          const q = o.slab(i, j);
          if (q && q[1] > hi) hi = q[1];
        }
    this.up = Math.ceil(hi) + 4;
    const PH = (this.ph = (a + b + this.up) * RES + 2);
    const img = (this.img = new Uint32Array(PW * PH));
    const dep = (this.dep = new Float32Array(PW * PH));
    const wet = (this.wet = new Uint32Array(o.water ? 8 * a * b * 2 : 0));
    const wd = (this.wd = new Float32Array(wet.length));
    const p: Spot = { i: 0, j: 0, z: 0, st: 0, m: 0, n: 0, fl: 0, cv: 0, ax: 0, t: 0 };
    const mat = o.mat;
    const smat = o.slabMat ?? mat;
    const slab = o.slab;
    const wl = o.water;
    const wr = wl ? depthRamp(wl) : null;
    const up = this.up;
    const near = (i: number, j: number) => Math.min(H - 1, (j * 2 + 0.5) | 0) * W + Math.min(W - 1, (i * 2 + 0.5) | 0);
    const paint = (idx: number, s: number, D: number, y: number, k: number, light: number, m: Mat, steep: number) => {
      const i = (s + D) / 2;
      const j = (s - D) / 2;
      const zz = s - y;
      p.i = i;
      p.j = j;
      p.z = zz / tall;
      p.st = steep;
      p.fl = flow[k];
      p.cv = cv[k];
      p.ax = nx[k];
      const g = steep > 0.4 ? zz * 0.9 : 0;
      p.m = tab[(((j * 4 + g) & 255) << 8) + ((i * 4 + g * 0.37) & 255)];
      p.n = vn(i * 0.16 + 40, j * 0.16 + zz * 0.03);
      p.t = 0;
      const r = m(p);
      const t = (light * 12.2 + p.t + (p.m - 0.5) * 0.9 + 0.5) | 0;
      img[idx] = r[t < 0 ? 0 : t > NT - 1 ? NT - 1 : t];
      dep[idx] = s;
    };
    for (let c = 0; c < PW; c++) {
      const D = (c + 0.5) / (2 * RES) - b;
      const s1 = Math.min(2 * a - D, 2 * b + D);
      const s0 = Math.abs(D);
      let row = Math.floor((s1 + up) * RES); // rows from here down are filled
      let ps = s1;
      let pz = 0;
      let first = true;
      let lo0 = 0;
      let hi0 = -1;
      for (let s = s1; s >= s0; s -= FINE) {
        const i = (s + D) / 2;
        const j = (s - D) / 2;
        const fi = i * 2;
        const fj = j * 2;
        let i0 = fi | 0;
        let j0 = fj | 0;
        if (i0 > W - 2) i0 = W - 2;
        if (j0 > H - 2) j0 = H - 2;
        const u = fi - i0;
        const v = fj - j0;
        const k = j0 * W + i0;
        const za = z[k] + (z[k + 1] - z[k]) * u;
        const zb = z[k + W] + (z[k + W + 1] - z[k + W]) * u;
        let hh = za + (zb - za) * v;
        if (slab) {
          const q = slab(i, j);
          if (q && q[1] > q[0]) {
            const r0 = Math.max(0, Math.floor((s - q[1] + up) * RES));
            const r1 = Math.min(PH - 1, Math.floor((s - q[0] + up) * RES));
            const e = 0.6;
            const A = slab(i + e, j);
            const Bq = slab(i, j + e);
            const A2 = slab(i - e, j);
            const B2 = slab(i, j - e);
            const kn = K / (2 * e);
            const kk = near(i, j);
            // where the slab runs into the ground its top carries on level
            const rim = Math.max((q[0] + q[1]) / 2, Math.min(q[1], z[kk]));
            const end = [(q[0] + q[1]) / 2, rim];
            const slope = (m: 0 | 1, x: [number, number] | null, w: [number, number] | null) => ((x ? x[m] : end[m]) - (w ? w[m] : end[m])) * kn;
            for (let r = r0; r <= r1; r++) {
              if (r >= lo0 && r <= hi0) {
                r = hi0;
                continue;
              }
              if (r >= row) break;
              const idx = r * PW + c;
              if (dep[idx]) continue;
              const y = (r + 0.5) / RES - up;
              const top = (s - y - q[0]) / Math.max(1, q[1] - q[0]) > 0.5;
              const di = top ? slope(1, A, A2) : -slope(0, A, A2);
              const dj = top ? slope(1, Bq, B2) : -slope(0, Bq, B2);
              const len = Math.sqrt(di * di + dj * dj + 1);
              const nzv = top ? 1 : -0.6;
              const l = Math.max(0, (-di * LI - dj * LJ + LZ * nzv) / len) * 0.88 + 0.13 + (top ? 0.17 / len : 0.03);
              const ax = p.ax;
              paint(idx, s, D, y, kk, l, smat, 1 - 1 / len);
              p.ax = ax;
            }
            lo0 = r0;
            hi0 = r1;
          } else hi0 = -1;
        }
        const water = wl !== undefined && hh < 0;
        const dd = -hh;
        if (water) hh = 0;
        const to = Math.max(0, Math.floor((s - hh + up) * RES));
        let cut = 0;
        if (first) {
          // the land is sliced off at the edge of the floor: an earthen face toward the viewer
          if (hh > 4) cut = 2 * a - D < 2 * b + D ? 0.8 : 0.42;
          ps = s;
          pz = cut ? 0 : hh;
          first = false;
        }
        if (to < row) {
          const y0 = ps - pz;
          const y1 = s - hh;
          const span = y0 - y1;
          const Lk = lt[k] + (lt[k + 1] - lt[k]) * u;
          const Lb = lt[k + W] + (lt[k + W + 1] - lt[k + W]) * u;
          const L = Lk + (Lb - Lk) * v;
          const kk = k + (u > 0.5 ? 1 : 0) + (v > 0.5 ? W : 0);
          const steep = st[kk];
          for (let r = row - 1; r >= to; r--) {
            const idx = r * PW + c;
            if (dep[idx]) continue;
            const y = (r + 0.5) / RES - up;
            const f = cut ? 1 : span > 0.6 ? clamp((y0 - y) / span) : 1;
            const ss = ps + (s - ps) * f;
            if (water) {
              const q = Math.min(31, (dd * wr!.k) | 0);
              img[idx] = wr!.c[q];
              const bd = o.bed?.(i, j, dd);
              if (bd) img[idx] = blend(img[idx], ramp(bd)[10], 0.6);
              dep[idx] = s;
              wd[this.wn] = dd;
              wet[this.wn++] = idx;
            } else if (cut && y > y1 + 1) paint(idx, s, D, y, kk, cut, mat, 0.95);
            else paint(idx, ss, D, y, kk, L, mat, steep);
          }
          row = to;
        }
        ps = s;
        pz = hh;
      }
    }
    if (wl?.mirror) this.reflect(wl.mirror);
  }

  /** Mirror the land standing behind the water into it, column by column (listed near to far). */
  private reflect(k: number) {
    const { pw, img, wet, dep } = this;
    const src = img.slice();
    let er = 0;
    for (let n = this.wn - 1; n >= 0; n--) {
      const idx = wet[n];
      const r = (idx / pw) | 0;
      if (n === this.wn - 1 || wet[n + 1] !== idx - pw) er = r;
      const d = r - er;
      const m = (er - d - 1 + Math.round((vn((idx % pw) * 0.05, d * 0.5) - 0.5) * 5)) * pw + (idx % pw);
      if (m > 0 && m < idx && dep[m]) img[idx] = blend(src[idx], src[m], k * (1 - Math.min(0.75, d / 260)));
    }
  }

  /** Ground height (px) under room step (i, j). */
  at(i: number, j: number): number {
    const x = clamp(Math.round(i * 2), 0, this.W - 1);
    const y = clamp(Math.round(j * 2), 0, this.H - 1);
    return Math.max(this.o.water ? 0 : -1e9, this.z[y * this.W + x]);
  }
  /** Raw height, negative under water. */
  raw(i: number, j: number): number {
    return this.z[clamp(Math.round(j * 2), 0, this.H - 1) * this.W + clamp(Math.round(i * 2), 0, this.W - 1)];
  }
  /** Steepness as px of rise per step. */
  slope(i: number, j: number): number {
    return len2(this.raw(i + 1, j) - this.raw(i - 1, j), this.raw(i, j + 1) - this.raw(i, j - 1)) / 2;
  }
  /** Is the ground at (i, j) in view, i.e. not behind a nearer ridge? */
  seen(i: number, j: number, lift = 0): boolean {
    const c = Math.floor((2 * (i - j) + 2 * this.b) * RES);
    const r = Math.floor((i + j - this.at(i, j) - lift + this.up) * RES);
    if (c < 0 || r < 0 || c >= this.pw || r >= this.ph) return false;
    return this.dep[r * this.pw + c] <= i + j + 2.5;
  }
  /** Highest point of the ground inside a rectangle. */
  summit(i0 = 0, j0 = 0, i1 = this.a, j1 = this.b): { i: number; j: number; z: number } {
    const e = 0.5;
    let best = { i: i0, j: j0, z: -1e9 };
    for (let j = j0; j <= j1; j += 0.5)
      for (let i = i0; i <= i1; i += 0.5) {
        const v = (2 * this.raw(i, j) + this.raw(i + e, j) + this.raw(i - e, j) + this.raw(i, j + e) + this.raw(i, j - e)) / 6;
        if (v > best.z) best = { i, j, z: v };
      }
    return best;
  }

  /** Draw the land; (gx, gy) is the back corner of the footprint. */
  draw(ctx: C2, gx: number, gy: number, f = 0) {
    const { pw, ph, up } = this;
    const w = this.o.water;
    const buf = w ? this.img.slice() : this.img;
    if (w) this.waves(buf, w, f);
    const c = canvas(pw, ph, (x) => x.putImageData(new ImageData(new Uint8ClampedArray(buf.buffer as ArrayBuffer), pw, ph), 0, 0));
    ctx.drawImage(c, gx - 2 * this.b, gy - up, pw / RES, ph / RES);
  }
  private waves(buf: Uint32Array, w: WaterLook, f: number) {
    const { pw, wet, wd } = this;
    const white = 0xffffffff;
    const pale = hex('#dff6f8');
    const surf = w.surf ?? 0;
    const gl = w.glint ?? 0.6;
    const cut = 0.86 - gl * 0.12;
    for (let n = 0; n < this.wn; n++) {
      const idx = wet[n];
      const x = idx % pw;
      const y = (idx / pw) | 0;
      const d = wd[n];
      if (surf && d < surf * 5) {
        // the wash at the edge, and a second line of foam rolling in
        const e = d + (vn(x * 0.07, y * 0.14) - 0.5) * surf * 1.6;
        const wash = surf * (0.85 + 0.25 * Math.sin(f * 2.1 + x * 0.02));
        if (e < wash) {
          buf[idx] = e < wash * 0.6 || tab[((y & 255) << 8) + (x & 255)] > 0.35 ? white : pale;
          continue;
        }
        const roll = surf * (2.9 - 0.45 * f);
        if (Math.abs(e - roll) < surf * 0.22 && vn(x * 0.09 + f, y * 0.1) > 0.4) {
          buf[idx] = pale;
          continue;
        }
      }
      if (w.rollers && d > 3) {
        const v = (d * 0.55 + (vn(x * 0.015, y * 0.03) - 0.5) * 2.4 + f * 0.33) % 2.6;
        if (v > 0 && vn(x * 0.03 + 7, d * 0.2) > 0.5) {
          if (v < 0.2) {
            buf[idx] = tab[(((y * 3) & 255) << 8) + ((x + f * 7) & 255)] > 0.22 ? white : pale;
            continue;
          }
          if (v < 0.85) {
            buf[idx] = blend(buf[idx], white, 0.16);
            continue;
          }
          if (v > 2.25) {
            buf[idx] = blend(buf[idx], 0xff402008, 0.18);
            continue;
          }
        }
      }
      // long flat ripples seen edge-on
      const r = vn(x * 0.075 + f * 0.9, y * 0.55 - f * 0.35) * 0.65 + vn(x * 0.022 - f * 0.4, y * 0.16) * 0.35;
      if (r > cut) buf[idx] = blend(buf[idx], white, r > cut + 0.07 ? 0.6 : 0.24);
      else if (r < 0.27) buf[idx] = blend(buf[idx], 0xff30180a, 0.13);
    }
  }
}

const DEPTHS = 32;
function depthRamp(w: WaterLook) {
  const a = hex(w.shallow);
  const b = hex(w.deep);
  const c = new Uint32Array(DEPTHS);
  for (let k = 0; k < DEPTHS; k++) c[k] = blend(a, b, Math.floor((k / (DEPTHS - 1)) ** 0.8 * 9) / 9);
  return { c, k: DEPTHS / (w.d ?? 16) };
}

function box(z: Float32Array, W: number, H: number, r: number): Float32Array {
  const t = new Float32Array(z.length);
  const o = new Float32Array(z.length);
  const n = 2 * r + 1;
  for (let j = 0; j < H; j++) {
    const q = j * W;
    let s = 0;
    for (let i = -r; i <= r; i++) s += z[q + clamp(i, 0, W - 1)];
    for (let i = 0; i < W; i++) {
      t[q + i] = s / n;
      s += z[q + Math.min(W - 1, i + r + 1)] - z[q + Math.max(0, i - r)];
    }
  }
  for (let i = 0; i < W; i++) {
    let s = 0;
    for (let j = -r; j <= r; j++) s += t[clamp(j, 0, H - 1) * W + i];
    for (let j = 0; j < H; j++) {
      o[j * W + i] = s / n;
      s += t[Math.min(H - 1, j + r + 1) * W + i] - t[Math.max(0, j - r) * W + i];
    }
  }
  return o;
}

/** Let streams cut the slopes: valleys deepen with the area they drain, crests stay. Returns that area. */
function wear(g: Float32Array, W: number, H: number, k: number): Float32Array {
  const n = W * H;
  const rec = new Int32Array(n);
  const dist = new Float32Array(n);
  const A = new Float32Array(n);
  const order = new Int32Array(n);
  const LV = 1024;
  const cnt = new Int32Array(LV + 1);
  const N8 = [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1];
  for (let pass = 0; pass < 7; pass++) {
    let hi = 1;
    for (let q = 0; q < n; q++) if (g[q] > hi) hi = g[q];
    cnt.fill(0);
    const lv = (q: number) => LV - 1 - clamp(((g[q] / hi) * (LV - 1)) | 0, 0, LV - 1);
    for (let q = 0; q < n; q++) cnt[lv(q) + 1]++;
    for (let q = 0; q < LV; q++) cnt[q + 1] += cnt[q];
    for (let q = 0; q < n; q++) order[cnt[lv(q)]++] = q;
    for (let j = 0, q = 0; j < H; j++)
      for (let i = 0; i < W; i++, q++) {
        rec[q] = -1;
        A[q] = 1;
        if (i === 0 || j === 0 || i === W - 1 || j === H - 1) continue;
        let best = 0;
        for (let m = 0; m < 8; m++) {
          const s = (g[q] - g[q + N8[m]]) * (m < 4 ? 1 : 0.7071);
          if (s > best) {
            best = s;
            rec[q] = q + N8[m];
            dist[q] = m < 4 ? 1 : 1.414;
          }
        }
      }
    for (let m = 0; m < n; m++) {
      const q = order[m];
      if (rec[q] >= 0) A[rec[q]] += A[q];
    }
    for (let m = n - 1; m >= 0; m--) {
      const q = order[m];
      if (rec[q] < 0 || g[q] <= 0) continue;
      const F = (k * 0.055 * Math.sqrt(A[q])) / dist[q];
      g[q] = (g[q] + F * Math.max(0, g[rec[q]])) / (1 + F);
    }
  }
  return A;
}

// ---------------------------------------------------------------- dots

const packed = new Map<string, number>();
/** Falling water, spray and cloud are tens of thousands of tiny dots: they are mixed in memory and drawn as one picture. */
export class Dots {
  private x0: number;
  private y0: number;
  private w: number;
  private h: number;
  private d: Uint8ClampedArray;
  /** The area covered, in logical px. */
  constructor(x: number, y: number, w: number, h: number) {
    this.x0 = Math.floor(x * RES);
    this.y0 = Math.floor(y * RES);
    this.w = Math.ceil(w * RES) + 1;
    this.h = Math.ceil(h * RES) + 1;
    this.d = new Uint8ClampedArray(this.w * this.h * 4);
  }
  px(x: number, y: number, w: number, h: number, c: string, a = 1) {
    let n = packed.get(c);
    if (n === undefined) packed.set(c, (n = hex(c)));
    const xa = Math.max(0, Math.round(x * RES) - this.x0);
    const xb = Math.min(this.w, Math.round((x + w) * RES) - this.x0);
    const ya = Math.max(0, Math.round(y * RES) - this.y0);
    const yb = Math.min(this.h, Math.round((y + h) * RES) - this.y0);
    const d = this.d;
    const r = n & 255;
    const g = (n >> 8) & 255;
    const bl = (n >> 16) & 255;
    for (let v = ya; v < yb; v++)
      for (let u = xa, k = (v * this.w + xa) * 4; u < xb; u++, k += 4) {
        const b = a < 1 ? (d[k + 3] / 255) * (1 - a) : 0;
        const t = a + b;
        d[k] = (r * a + d[k] * b) / t;
        d[k + 1] = (g * a + d[k + 1] * b) / t;
        d[k + 2] = (bl * a + d[k + 2] * b) / t;
        d[k + 3] = t * 255;
      }
  }
  draw(ctx: C2) {
    const { w, h } = this;
    const c = canvas(w, h, (x) => x.putImageData(new ImageData(new Uint8ClampedArray(this.d.buffer as ArrayBuffer), w, h), 0, 0));
    ctx.drawImage(c, this.x0 / RES, this.y0 / RES, w / RES, h / RES);
  }
}

// ---------------------------------------------------------------- landforms

/** Height of a mountain chain along ridge lines [i, j, crest height]; `k` = px lost per step away from the crest. */
export function crest(i: number, j: number, pts: readonly (readonly [number, number, number])[], k: number, hollow = 1): number {
  let best = -1e9;
  for (let n = 0; n + 1 < pts.length; n++) {
    const [ai, aj, az] = pts[n];
    const [bi, bj, bz] = pts[n + 1];
    const di = bi - ai;
    const dj = bj - aj;
    const t = clamp(((i - ai) * di + (j - aj) * dj) / (di * di + dj * dj || 1));
    const d = len2(i - ai - di * t, j - aj - dj * t);
    const top = az + (bz - az) * t;
    const v = hollow === 1 ? top - d * k : top * Math.exp((-d * k * hollow) / Math.max(20, top)) - d * k * (1 - hollow);
    if (v > best) best = v;
  }
  return best;
}
/** Remembers a height function on half steps, so materials can ask it again for every pixel. */
export function memo(a: number, b: number, fn: (i: number, j: number) => number) {
  const W = 2 * a + 3;
  const v = new Float32Array(W * (2 * b + 3)).fill(NaN);
  return (i: number, j: number) => {
    const x = Math.round(i * 2);
    const y = Math.round(j * 2);
    if (x < 0 || y < 0 || x > 2 * a + 2 || y > 2 * b + 2) return fn(i, j);
    const k = y * W + x;
    const q = v[k];
    return q === q ? q : (v[k] = fn(x / 2, y / 2));
  };
}
/** The same on whole steps, blended in between: for broad mountains that have no sheer edges. */
export function coarse(a: number, b: number, fn: (i: number, j: number) => number) {
  const W = a + 2;
  const v = new Float32Array(W * (b + 2));
  for (let j = 0, k = 0; j < b + 2; j++) for (let i = 0; i < W; i++, k++) v[k] = fn(i, j);
  return (i: number, j: number) => {
    const x = clamp(i, 0, a);
    const y = clamp(j, 0, b);
    const i0 = x | 0;
    const k = (y | 0) * W + i0;
    const u = x - i0;
    const p = v[k] + (v[k + 1] - v[k]) * u;
    return p + (v[k + W] + (v[k + W + 1] - v[k + W]) * u - p) * (y - (y | 0));
  };
}
/** Fade a height to zero near the front edges, so the land always ends on the floor. */
export const inset = (i: number, j: number, a: number, b: number, w = 10) => smooth(0, w, a - i) * smooth(0, w, b - j);

/** A range along several ridges, roughened by noise and faded out before the front of the floor. */
export function massif(a: number, b: number, ridges: readonly (readonly (readonly [number, number, number])[])[], k: number, o: { hollow?: number; amp?: number; freq?: number; warp?: number; seed?: number; inset?: number } = {}) {
  const { hollow = 1, amp = 0.3, freq = 0.07, warp = 5, seed = 0, inset: w = 14 } = o;
  return (i: number, j: number) => {
    const wi = i + fbm(i * 0.08 + seed, j * 0.08, 2) * warp;
    const wj = j + fbm(i * 0.08 + 50, j * 0.08 + seed, 2) * warp;
    let best = -1e9;
    for (const r of ridges) best = Math.max(best, crest(wi, wj, r, k, hollow));
    if (best <= 0) return 0;
    const e = inset(i, j, a, b, w);
    return Math.max(0, best * (1 + (ridged(i * freq + seed, j * freq + 5, 3) - 0.5) * amp * Math.min(1, (260 - best) / 90)) * e);
  };
}

// ---------------------------------------------------------------- materials

interface RockLook {
  rock: string;
  /** Second bed of the strata. */
  rock2?: string;
  /** Thickness (px) of the beds, 0 = massive rock. */
  band?: number;
  /** Tilt of the beds along the screen. */
  dip?: number;
  scree?: string;
  /** Height above which snow lies, and how far it reaches down the gullies. */
  snow?: number;
  /** Steepest rock (0..1) the snow still clings to. */
  cling?: number;
  grass?: string;
  /** Height above which nothing green grows. */
  green?: number;
  /** Woods: colour, and the height where they stop. */
  wood?: string;
  woodTop?: number;
  /** Ground at the foot of the mountain. */
  floor?: string;
  floorTop?: number;
}
export function rockMat(o: RockLook): Mat {
  const r1 = ramp(o.rock);
  const r2 = ramp(o.rock2 ?? shade(o.rock, 0.86));
  const r3 = ramp(shade(o.rock, 1.12));
  const sc = ramp(o.scree ?? shade(o.rock, 1.16));
  const sn = snowRamp();
  const g = o.grass ? [ramp(o.grass), ramp(shade(o.grass, 0.88)), ramp(shade(o.grass, 1.1))] : null;
  const w = o.wood ? [ramp(o.wood), ramp(shade(o.wood, 0.8)), ramp(shade(o.wood, 1.12))] : null;
  const fl = o.floor ? [ramp(o.floor), ramp(shade(o.floor, 0.92))] : null;
  const band = o.band ?? 7;
  const dip = o.dip ?? 0.12;
  const snow = o.snow ?? 1e9;
  const cling = o.cling ?? 0.5;
  const green = o.green ?? 1e9;
  const wt = o.woodTop ?? -1e9;
  return (p) => {
    const { i, j, z, st, n, m } = p;
    if (fl && z < (o.floorTop ?? 3) + n * 3 && st < 0.3) {
      if (m > 0.93) p.t += 1;
      return fl[n > 0.56 ? 1 : 0];
    }
    // snow lies on the ledges and in the gullies, and slides off the steepest rock
    const line = snow + (n - 0.5) * 46 - p.fl * 34 + p.ax * 10;
    if (z > line) {
      const deep = (z - line) / 60;
      const u = vn((i - j) * 0.55, z * 0.13 + (i + j) * 0.3);
      if (st < cling + deep * 0.16 + (u - 0.5) * 0.5 + p.fl * 0.12) {
        if (m > 0.92) p.t -= 1;
        return sn;
      }
    }
    if (w && z < wt + (n - 0.5) * 40 && st < 0.62 + (m - 0.5) * 0.2) {
      // crowns seen from above: clumps with a lit side and a dark gap
      const c = vn((i - j) * 0.95, z * 0.24 + (i + j) * 0.55);
      p.t += c > 0.6 ? 1.6 : c < 0.36 ? -2.2 : 0;
      return w[m > 0.6 ? 2 : m < 0.25 ? 1 : 0];
    }
    if (g && z < green + (n - 0.5) * 30 && st < 0.34 + (n - 0.5) * 0.35 + (m - 0.5) * 0.12) {
      if (m > 0.9) p.t += 1;
      return g[n > 0.6 ? 2 : n < 0.4 ? 1 : 0];
    }
    if (st < 0.42 && p.cv < 0.06 && n > 0.3) {
      p.t += m > 0.75 ? 1.6 : m < 0.2 ? -1.6 : 0.2;
      return sc;
    }
    // bare rock: bedding, joints and stains
    const u = i - j;
    if (vn(u * 0.9 + 9, z * 0.07 + (i + j) * 0.2) > 0.74) p.t -= 1.5;
    if (!band) {
      p.t += (n - 0.5) * 2;
      return m > 0.8 ? r3 : m < 0.16 ? r2 : r1;
    }
    const q = (z + u * dip + (n - 0.5) * 9 + vn(z * 0.045, u * 0.02 + 7) * band * 3) / band;
    const b = Math.floor(q);
    const e = q - b;
    const c = tab[((b & 255) << 8) + 13];
    // only some beds end in a ledge, and none of them runs unbroken
    if (c > 0.42 && vn(u * 0.16 + b * 5, z * 0.1) > 0.36) p.t += e < 0.13 ? -1.7 : e > 0.87 ? 1.1 : 0;
    return c > 0.66 ? r3 : c < 0.36 ? r2 : r1;
  };
}
/** Flat-ish ground of one or more colours in soft patches. */
export function groundMat(...cols: string[]): Mat {
  const r = cols.map(ramp);
  const n = r.length;
  return (p) => {
    if (p.m > 0.93) p.t += 1;
    else if (p.m < 0.06) p.t -= 1;
    const v = clamp((p.n - 0.25) * 2, 0, 0.999) + (p.m - 0.5) * 0.45;
    return r[clamp((v * n) | 0, 0, n - 1)];
  };
}
/** Finds the list entries [i, j, ...] whose square of half-width `reach` may cover a point, so long lists stay cheap. */
export function nearby(list: readonly (readonly number[])[], reach: (n: number) => number) {
  const C = 6;
  const N = 24;
  const cell: number[][] = Array.from({ length: N * N }, () => []);
  const at = (v: number) => clamp(Math.floor(v / C) + 1, 0, N - 1);
  for (let n = 0; n < list.length; n++) {
    const [i, j] = list[n];
    const r = reach(n);
    for (let y = at(j - r); y <= at(j + r); y++) for (let x = at(i - r); x <= at(i + r); x++) cell[y * N + x].push(n);
  }
  return (i: number, j: number) => cell[at(j) * N + at(i)];
}
/** Sheer rock towers [i, j, radius, height]; `p` = squareness of the profile, `wob` = how ragged the plan is. */
export function towers(list: readonly (readonly [number, number, number, number])[], p = 5, wob = 0.35, foot = 0) {
  const who = nearby(list, (n) => list[n][2] * 1.6 + foot);
  return (i: number, j: number) => {
    let best = 0;
    const c = who(i, j);
    for (let m = 0; m < c.length; m++) {
      const n = c[m];
      const e = list[n];
      const r = e[2];
      const h = e[3];
      const di = i - e[0];
      const dj = j - e[1];
      const reach = r * 1.6 + foot;
      if (di > reach || di < -reach || dj > reach || dj < -reach) continue;
      const w = 1 + (vn(i * 0.32 + n * 7, j * 0.32 + 3) - 0.5) * wob * 2;
      const d = Math.sqrt(di * di + dj * dj) / (r * w);
      let v = d < 1 ? h * (1 - d ** p) * (0.93 + 0.14 * vn(i * 0.5 + n, j * 0.5)) : 0;
      if (foot && d >= 0.9) v = Math.max(v, h * 0.22 * clamp(1 - ((d - 1) * r) / foot) ** 1.4);
      if (v > best) best = v;
    }
    return best;
  };
}
/** Table-topped rock: flat to R, a cliff down to `cf` of the height, then a talus skirt `tal` steps wide. */
export function mesa(d: number, R: number, H: number, cf = 0.45, tal = 14, wall = 1.5): number {
  if (d <= R) return H;
  if (d < R + wall) return mix(H, H * cf, (d - R) / wall);
  return H * cf * clamp(1 - (d - R - wall) / tal) ** 1.35;
}
/** Volcanic cone with a crater: `pow` > 1 gives the sweeping concave flanks. */
export function volcano(d: number, H: number, R: number, pow = 1.6, rim = 0, bowl = 14): number {
  const v = H * clamp(1 - Math.max(0, d - rim) / R) ** pow;
  return d < rim ? H - bowl * (1 - (d / rim) ** 2) : v;
}
