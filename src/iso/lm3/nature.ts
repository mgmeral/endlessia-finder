/**
 * Group B landmark scenes: whole-room nature views (peaks, beaches, lakes, sea cliffs, dunes,
 * savanna, forests and valleys). Each arch is one drawer that paints its own ground, water and
 * scenery inside the sprite and is tuned per place by `p.style` plus boolean flags.
 */
import { FINE, RES, h2, hiCanvas, px, shade, type C2 } from '../raster';
import { dome3, drum3, inArch, paintX, paintY } from '../fine';
import {
  B, P, R, cone, cyl, dome, ell, line, poly, prop, ring, rocks, roofX, sideShade, windowsX, windowsY,
  type LandmarkSprite, type Params,
} from '../landmarkProps';
import { Dots, Land, clamp, coarse, crest, fbm, groundMat, inset, len2, massif, memo, mix, nearby, ramp, mesa, ridged, rockMat, smooth, towers, vn, volcano, type LandOpts, type Mat } from '../real/nature-terrain';

// ---------------------------------------------------------------- scene plumbing

type Pt = { x: number; y: number };
export interface Sc {
  ctx: C2;
  gx: number;
  gy: number;
  f: number;
  q: (i: number, j: number, z?: number) => Pt;
  /** Point on the land surface over (i, j). */
  g: (i: number, j: number, z?: number) => Pt;
  land: Land;
  /** Drawn once and reused by every frame: buildings and other things that never move. */
  still: (key: string, draw: (c: C2) => void) => void;
}

/** A scene on its own piece of land, solved once and shared by all frames. */
export function scene(a: number, b: number, land: LandOpts, draw: (s: Sc) => void, frames = 1, fps = 1): LandmarkSprite {
  let l: Land | undefined;
  const kept = new Map<string, HTMLCanvasElement>();
  return prop(a, b, (ctx, gx, gy, f) => {
    const t = (l ??= new Land(a, b, land));
    t.draw(ctx, gx, gy, f);
    const q = (i: number, j: number, z = 0) => P(gx, gy, i, j, z);
    const w = ctx.canvas.width / RES;
    const h = ctx.canvas.height / RES;
    const still = (key: string, fn: (c: C2) => void) => {
      let c = kept.get(key);
      if (!c) kept.set(key, (c = hiCanvas(w, h, fn)));
      ctx.drawImage(c, 0, 0, w, h);
    };
    draw({ ctx, gx, gy, f, land: t, q, g: (i, j, z = 0) => q(i, j, t.at(i, j) + z), still });
  }, frames, fps);
}
type Item = [number, () => void];
/** Painter's list: add things with a depth key (i + j), then draw back to front. */
export function layer() {
  const list: Item[] = [];
  return {
    add: (d: number, fn: () => void) => list.push([d, fn]),
    run: () => list.sort((a, b) => a[0] - b[0]).forEach((it) => it[1]()),
    clear: () => void (list.length = 0),
  };
}

// ---------------------------------------------------------------- flora

const stamps = new Map<string, HTMLCanvasElement>();
/** Small drawing kept for reuse: woods are hundreds of the same few trees. */
export function stamp(ctx: C2, key: string, x: number, y: number, w: number, h: number, ax: number, ay: number, draw: (c: C2) => void) {
  let c = stamps.get(key);
  if (!c) stamps.set(key, (c = hiCanvas(w, h, draw)));
  ctx.drawImage(c, R(x * 2) / 2 - ax, R(y * 2) / 2 - ay, w, h);
}
const LEAF = [0.46, 0.6, 0.74, 0.88, 1.02, 1.16, 1.3];
/** Leafy mass made of round clumps [x, y, r], lit from the upper right, with ragged edges and gaps. */
export function leaves(c: C2, clumps: [number, number, number][], col: string, seed: number, flat = 1) {
  let x0 = 1e9;
  let x1 = -1e9;
  let y0 = 1e9;
  let y1 = -1e9;
  for (const [x, y, r] of clumps) {
    x0 = Math.min(x0, x - r - 1);
    x1 = Math.max(x1, x + r + 1);
    y0 = Math.min(y0, y - r * flat - 1);
    y1 = Math.max(y1, y + r * flat + 1);
  }
  const cy = (y0 + y1) / 2;
  const hh = (y1 - y0) / 2;
  for (let y = R(y0 * 2) / 2; y < y1; y += FINE)
    for (let x = R(x0 * 2) / 2; x < x1; x += FINE) {
      let best = -1;
      let l = 0;
      const g = h2(R(x * 2), R(y * 2), seed) % 16;
      for (const [cx, cyy, r] of clumps) {
        const u = (x - cx) / r;
        const v = (y - cyy) / (r * flat);
        const q = 1 - u * u - v * v - (g % 5) * 0.05;
        if (q <= 0) continue;
        const nz = Math.sqrt(q);
        if (nz * r - v * r * 0.6 > best) {
          best = nz * r - v * r * 0.6;
          l = u * 0.5 - v * 0.62 + nz * 0.3;
        }
      }
      if (best < 0) continue;
      l += -((y - cy) / hh) * 0.22 + (g > 12 ? 0.16 : g < 3 ? -0.18 : 0);
      px(c, x, y, FINE, FINE, shade(col, LEAF[clamp(Math.floor((l + 0.62) * 5), 0, 6)]));
    }
}
export function tree(ctx: C2, x: number, y: number, r: number, c = '#2e7d32') {
  const v = h2(R(x), R(y), 5) % 4;
  const w = R(r * 2.8) + 4;
  const h = R(r * 3) + 4;
  stamp(ctx, `t${r}${c}${v}`, x, y, w, h, w / 2, h - 2, (k) => {
    const cx = w / 2;
    const by = h - 2;
    ell(k, cx + r * 0.3, by, r * 0.8, r * 0.22, 'rgba(20,30,20,0.28)');
    for (let t = 0; t < r * 1.4; t += FINE) {
      const tw = Math.max(0.5, r * 0.16 * (1 + 0.5 * Math.max(0, 1 - t / (r * 0.4))));
      px(k, cx - tw, by - t, tw, FINE, '#4a3324');
      px(k, cx, by - t, tw, FINE, '#7a5a40');
    }
    const cl: [number, number, number][] = [];
    for (let n = 0; n < 7; n++) {
      const a = n * 2.4 + v;
      const d = n === 0 ? 0 : r * (0.42 + (h2(n, v, r) % 20) / 100);
      cl.push([cx + Math.cos(a) * d * 1.12, by - r * 1.72 + Math.sin(a) * d * 0.8, r * (0.5 + (h2(n, v, 3) % 16) / 100)]);
    }
    leaves(k, cl, c, v * 7 + 1);
  });
}
/** Conifer: drooping whorls of branches, dark inside, lit on the right. */
export function pine(ctx: C2, x: number, y: number, h: number, c = '#1e5631', snow = false) {
  const v = h2(R(x), R(y), 6) % 3;
  const w = R(h * 0.62) + 5;
  stamp(ctx, `p${h}${c}${v}${snow ? 's' : ''}`, x, y, w, h + 5, w / 2, h + 3, (k) => {
    const cx = w / 2;
    const by = h + 3;
    ell(k, cx + h * 0.06, by, h * 0.2, h * 0.05, 'rgba(20,30,30,0.28)');
    px(k, cx - 0.5, by - h * 0.2, 1, h * 0.2, '#4a3324');
    const tiers = Math.max(4, R(h / 3.6));
    for (let yy = 0; yy < h * 0.92; yy += FINE) {
      const t = yy / (h * 0.92);
      const q = (t * tiers) % 1;
      const half = h * 0.27 * (0.12 + 0.88 * t) * (0.62 + 0.38 * q) + 0.4;
      for (let dx = -half; dx < half; dx += FINE) {
        const u = dx / half;
        const e = h2(R(dx * 2) + 99, R(yy * 2), v) % 10;
        if (Math.abs(u) > 0.72 && e < 4) continue;
        let l = 0.62 + u * 0.24 + q * 0.26 - Math.abs(u) * 0.1 + (e > 7 ? 0.16 : e < 2 ? -0.16 : 0);
        if (q > 0.86) l -= 0.25;
        const lying = snow && q > 0.3 && q < 0.8 - Math.abs(u) * 0.2 && e > 1;
        px(k, cx + dx, by - h + yy, FINE, FINE, lying ? shade('#eef3f9', u < -0.1 ? 0.84 : 1) : shade(c, clamp(R(l * 7) / 7, 0.4, 1.4) + 0.08));
      }
    }
  });
}
/** Coconut palm: ringed leaning trunk and arching fronds with hanging leaflets. */
export function palm(ctx: C2, x: number, y: number, h: number, lean = 3) {
  const w = 40;
  stamp(ctx, `l${h}${lean}`, x, y, w, h + 18, 20, h + 14, (k) => {
    const by = h + 14;
    ell(k, 22, by, 5, 1.5, 'rgba(40,30,20,0.28)');
    for (let t = 0; t < h; t += FINE) {
      const tx = 20 + lean * (t / h) ** 2;
      const tw = 1.1 - 0.4 * (t / h) + (t < 3 ? 0.5 : 0);
      px(k, tx - tw, by - t, tw, FINE, R(t * 2) % 5 === 0 ? '#5d4634' : '#7a6048');
      px(k, tx, by - t, tw, FINE, R(t * 2) % 5 === 0 ? '#836a50' : '#b09674');
    }
    const cx = 20 + lean;
    const cy = by - h;
    const fr: [number, number, number][] = [[-11, 7, 0], [11, 7, 0], [-13, 1, 0], [13, 0, 1], [-9, -5, 1], [9, -6, 2], [-3, -8, 1], [4, -8, 2], [-6, 9, 0], [6, 9, 1]];
    for (const [dx, dy, l] of fr)
      for (let t = 0; t <= 1; t += 0.05) {
        const fx = cx + dx * t;
        const fy = cy + dy * t * t - Math.sin(t * Math.PI) * 4.5;
        const len = Math.sin(Math.min(1, t * 1.15 + 0.12) * Math.PI) * 3.4;
        px(k, fx, fy, FINE, len, ['#1f5c2c', '#2f7f3a', '#4a9c48'][l]);
        px(k, fx, fy - FINE, 1, FINE, ['#3f8a42', '#62ad50', '#8cc864'][l]);
      }
    for (const [dx, dy] of [[-1.5, 1], [0, 1.6], [1, 0.8]]) px(k, cx + dx, cy + dy, 1.5, 1.5, '#7a5230');
  });
}
/** Umbrella thorn: forked trunk under a flat, layered crown. */
function acacia(ctx: C2, x: number, y: number, r = 14) {
  stamp(ctx, `a${r}`, x, y, 2 * r + 8, 32, r + 4, 29, (k) => {
    const cx = r + 4;
    ell(k, cx + 3, 29, r * 0.8, 2.2, 'rgba(50,40,20,0.26)');
    line(k, cx, 29, cx - 1, 19, '#5a4030', 1.5);
    for (const [dx, dy] of [[-r * 0.6, 12], [-r * 0.2, 10], [r * 0.3, 10], [r * 0.68, 12]]) line(k, cx - 1, 19, cx + dx, dy, '#6d5040');
    const cl: [number, number, number][] = [];
    for (let n = 0; n < 9; n++) cl.push([cx + (n - 4) * r * 0.2, 10 - (n % 3) * 1.4 + Math.abs(n - 4) * 0.35, r * 0.3]);
    leaves(k, cl, '#6d8a3c', r, 0.55);
  });
}
export function bush(ctx: C2, x: number, y: number, r: number, c: string) {
  const v = h2(R(x), R(y)) % 3;
  stamp(ctx, `b${r}${c}${v}`, x, y, 3 * r + 4, 2 * r + 4, 1.5 * r + 2, 2 * r + 2, (k) => {
    const cx = 1.5 * r + 2;
    const by = 2 * r + 2;
    leaves(k, [[cx - r * 0.5, by - r * 0.5, r * 0.6], [cx + r * 0.5, by - r * 0.55, r * 0.62], [cx, by - r * 0.8, r * 0.66]], c, v + r, 0.8);
  });
}
function bamboo(ctx: C2, x: number, y: number, h: number, seed: number) {
  const v = seed % 6;
  const hh = R(h / 12) * 12;
  stamp(ctx, `m${hh}${v}`, x, y, 34, hh + 6, 17, hh + 4, (k) => {
    const c = ['#7fa848', '#6b9a3e', '#8db455', '#5e8a38', '#79a04a', '#94b85e'][v];
    const at = (t: number) => 17 + Math.sin(t / 38 + v) * 2 + (t / hh) ** 3 * (v % 2 ? 5 : -5);
    for (let t = 0; t < hh; t += FINE) {
      const tw = 1.5 - 0.8 * (t / hh);
      const node = t % 9 < 0.5;
      px(k, at(t) - tw / 2, hh + 4 - t, tw * 0.45, FINE, shade(c, node ? 0.45 : 0.62));
      px(k, at(t) - tw * 0.05, hh + 4 - t, tw * 0.55, FINE, node ? shade(c, 1.3) : c);
    }
    // feathery sprays on the upper half
    for (let n = 0; n < 26; n++) {
      const t = hh * (0.42 + 0.56 * (n / 26));
      const d = n % 2 ? 1 : -1;
      const len = 5 + (h2(n, v) % 7);
      for (let m = 0; m < len; m += FINE) px(k, at(t) + d * m, hh + 4 - t - m * 0.3 + (m / len) ** 2 * 5 + (h2(R(m * 2), n, v) % 3) * 0.5, 1, 1, ['#3f6f2a', '#5a9038', '#7db04c', '#a4cc66'][h2(n, R(m * 2), v) % 4]);
    }
  });
}
function deadTree(ctx: C2, x: number, y: number, s: number) {
  const h = 20 + (s % 5) * 2;
  line(ctx, x, y, x + 14, y + 4, 'rgba(90,60,50,0.35)', 1); // long low shadow
  const limb = (x0: number, y0: number, a: number, len: number, w: number, d: number) => {
    const x1 = x0 + Math.cos(a) * len;
    const y1 = y0 - Math.sin(a) * len;
    line(ctx, x0, y0, x1, y1, '#33241c', w);
    if (w > 0.6) line(ctx, x0 + w - FINE, y0, x1 + w - FINE, y1, '#6a5040', FINE);
    if (d > 0) for (const t of [-0.55, 0.45]) limb(x1, y1, a + t + ((h2(s, d, R(len)) % 10) - 5) / 18, len * 0.66, Math.max(0.5, w - 0.7), d - 1);
  };
  limb(x, y, 1.57 + ((s % 5) - 2) * 0.08, h * 0.42, 2, 3);
}
/** Grandidier's baobab: a smooth grey-pink column with a small crown of stubby branches on top. */
function baobab(ctx: C2, x: number, y: number, h: number) {
  const v = h % 4;
  stamp(ctx, `o${h}`, x, y, 46, h + 22, 23, h + 19, (k) => {
    const by = h + 19;
    ell(k, 27, by, 11, 3, 'rgba(60,20,10,0.3)');
    for (let t = 0; t < h; t += FINE) {
      const q = t / h;
      const w = 6.4 - 1.6 * q + (q < 0.08 ? (0.08 - q) * 22 : 0) + Math.sin(q * 5 + v) * 0.4 - (q > 0.88 ? (q - 0.88) * 14 : 0);
      for (let d = -w; d < w; d += FINE) {
        const u = d / w;
        const g = h2(R(d * 2) + 40, R(t / 3), v) % 9;
        px(k, 23 + d, by - t, FINE, FINE, shade('#a88a78', clamp(R((0.86 + u * 0.36 - u * u * 0.16 + (g === 0 ? -0.12 : g === 1 ? 0.08 : 0)) * 8) / 8, 0.5, 1.25)));
      }
    }
    const top = by - h;
    const cl: [number, number, number][] = [];
    for (let n = 0; n < 9; n++) {
      const a = 0.25 + (n / 8) * 2.64;
      const len = 9 + (h2(n, v) % 6);
      const ex = 23 + Math.cos(a) * len * 1.3;
      const ey = top - Math.sin(a) * len * 0.72;
      line(k, 23 + Math.cos(a) * 3, top + 2, ex, ey, n > 4 ? '#6a5044' : '#9a7c6a', 1);
      cl.push([ex, ey - 1, 3.2]);
    }
    leaves(k, cl, '#5a7f38', v, 0.62);
  });
}

// ---------------------------------------------------------------- fauna, people, boats

interface Build {
  /** Body length, body depth, leg length, neck length and lean, head length. */
  l: number;
  b: number;
  leg: number;
  neck: number;
  lean: number;
  head: number;
  c: string;
  belly?: string;
  legC?: string;
  hump?: number;
  mane?: string;
  mark?: 'giraffe' | 'zebra' | 'patch';
  tail?: number;
}
const BUILDS: Record<string, Build> = {
  giraffe: { l: 6, b: 3, leg: 5.5, neck: 7, lean: 0.35, head: 2, c: '#d9a650', mark: 'giraffe', legC: '#c79a52' },
  zebra: { l: 6, b: 2.8, leg: 3, neck: 2.6, lean: 0.8, head: 2, c: '#f0eee8', mark: 'zebra', mane: '#2d2f33' },
  gnu: { l: 6, b: 3, leg: 3, neck: 1.5, lean: 1.2, head: 2.4, c: '#5a5048', legC: '#3a322c', mane: '#26211e', hump: 0.6 },
  lion: { l: 5.5, b: 2.4, leg: 2, neck: 1, lean: 1, head: 1.8, c: '#c99a54', mane: '#7a4a24', tail: 3 },
  camel: { l: 6.5, b: 3, leg: 5, neck: 4, lean: 1, head: 2, c: '#c1956a', hump: 2.4 },
  bactrian: { l: 6.5, b: 3, leg: 4.5, neck: 3.6, lean: 1, head: 2, c: '#a8774c', hump: -2.4, mane: '#7a5234' },
  cow: { l: 6.5, b: 3.2, leg: 2.6, neck: 1.2, lean: 1.4, head: 2, c: '#8a5a3c', mark: 'patch' },
  guanaco: { l: 5, b: 2.4, leg: 3.4, neck: 3.6, lean: 0.35, head: 1.5, c: '#bf8a56', belly: '#efe2cc' },
  reindeer: { l: 6, b: 2.8, leg: 3.4, neck: 2.4, lean: 0.8, head: 2, c: '#7a5c44', belly: '#cdbda6' },
  panda: { l: 6, b: 3.6, leg: 1.8, neck: 0.8, lean: 1, head: 3, c: '#f0f0ec', legC: '#23262a' },
  pig: { l: 5, b: 2.8, leg: 1.2, neck: 0.4, lean: 1, head: 2, c: '#eaa3b0' },
};
/** Four-legged animal in side view on the fine grid, feet at (x, y), lit from above. */
function quadruped(ctx: C2, x: number, y: number, o: Build, d: number) {
  const r = (dx: number, dy: number, w: number, h: number, c: string) => px(ctx, d > 0 ? x + dx : x - dx - w, y + dy, w, h, c);
  const lc = o.legC ?? shade(o.c, 0.8);
  px(ctx, x - o.l / 2, y - FINE, o.l + 1, 1, 'rgba(30,24,16,0.3)');
  for (const [lx, back] of [[-o.l / 2 + 0.8, 1], [o.l / 2 - 1, 1], [-o.l / 2, 0], [o.l / 2 - 1.8, 0]] as [number, number][]) r(lx, -o.leg, 1, o.leg, back ? shade(lc, 0.66) : lc);
  const top = -o.leg - o.b;
  for (let u = 0; u < o.l; u += FINE) {
    const e = Math.min(1, Math.min(u + 0.5, o.l - u) / 1.2);
    const hump = o.hump ? (o.hump > 0 ? o.hump * Math.max(0, 1 - Math.abs(u - o.l / 2) / 1.8) : -o.hump * Math.max(0, 1 - Math.min(Math.abs(u - o.l * 0.25), Math.abs(u - o.l * 0.78)) / 1.3)) : 0;
    const t0 = top - hump + (1 - e) * 0.8;
    const h = o.b + hump - (1 - e) * 1.2;
    for (let v = 0; v < h; v += FINE) {
      const q = v / h;
      let c = q < 0.25 ? shade(o.c, 1.2) : q < 0.68 ? o.c : o.belly ?? shade(o.c, 0.74);
      if (o.mark === 'zebra' && (R(u * 2) + (v > 1.5 ? 1 : 0)) % 3 === 0) c = '#2d2f33';
      if (o.mark === 'giraffe' && (R(u * 2) % 3 !== 0) && R(v * 2) % 3 !== 0) c = shade('#a8662a', q < 0.3 ? 1.1 : 0.95);
      if (o.mark === 'patch' && h2(R(u), R(v), R(x)) % 3 === 0) c = '#ece4d8';
      r(-o.l / 2 + u, t0 + v, FINE, FINE, c);
    }
  }
  let nx = o.l / 2 - 1;
  let ny = top + 0.8;
  for (let t = 0; t < o.neck; t += FINE) {
    r(nx, ny, 1.5, 1.5, (o.mark === 'zebra' || o.mark === 'giraffe') && R(t * 2) % 3 === 0 ? (o.mark === 'zebra' ? '#2d2f33' : '#a8662a') : o.c);
    if (o.mane) r(nx - 0.5, ny, 0.5, 1.5, o.mane);
    nx += (o.lean / len2(1, o.lean)) * FINE;
    ny -= (1 / len2(1, o.lean)) * FINE;
  }
  if (o.mane && o.head < 2 && o.tail) r(nx - 1, ny - 1, 2.5, 3.5, o.mane);
  r(nx, ny - 0.5, o.head, 1.5, shade(o.c, 1.1));
  r(nx + o.head - 0.5, ny + 0.5, 0.5, 0.5, '#2a2420');
  r(nx + 0.5, ny, 0.5, 0.5, '#1c1a18');
  r(nx, ny - 1, 0.5, 0.5, shade(o.c, 0.8));
  r(-o.l / 2 - 0.5, top + 0.5, 0.5, o.tail ?? 2, shade(lc, 0.8));
}
/** Tiny animals facing right (d = 1) or left (d = -1), feet at (x, y). */
function beast(ctx: C2, x: number, y: number, kind: string, d = 1) {
  const r = (dx: number, dy: number, w: number, h: number, c: string) => px(ctx, d > 0 ? x + dx : x - dx - w, y + dy, w, h, c);
  const o = BUILDS[kind];
  if (o) {
    quadruped(ctx, x, y, o, d);
    if (kind === 'reindeer') for (const [ax, ay] of [[4, -11], [4.5, -12], [5.5, -12.5], [3, -11.5], [2.5, -12.5], [6, -11]]) r(ax, ay, 0.5, 1.5, '#dccdb0');
    if (kind === 'panda') {
      r(0.5, -5.6, 1.5, 3.8, '#23262a');
      r(3, -7, 1, 1, '#23262a');
      r(5, -7, 1, 1, '#23262a');
      r(4.5, -5.5, 0.5, 0.5, '#23262a');
    }
    if (kind === 'gnu') r(4.5, -6.6, 1.5, 0.5, '#d8d0c0');
    return;
  }
  switch (kind) {
    case 'elephant': {
      const c = '#8a8784';
      px(ctx, x - 6, y - FINE, 13, 1, 'rgba(30,24,16,0.3)');
      for (const [lx, b] of [[-3.5, 1], [2, 1], [-5.5, 0], [0.5, 0]]) r(lx, -4.5, 2, 4.5, shade(c, b ? 0.6 : 0.84));
      for (let u = -6; u < 4; u += FINE) {
        const h = 6.5 * Math.sqrt(Math.max(0, 1 - ((u + 1) / 5.4) ** 4));
        for (let v = 0; v < h; v += FINE) r(u, -10.5 + (6.5 - h) / 2 + v, FINE, FINE, shade(c, v < 1.2 ? 1.2 : v < 4 ? 1 : 0.76));
      }
      r(3, -11, 4, 5, c);
      r(3.5, -11.5, 3, 1, shade(c, 1.2));
      r(2, -10.5, 2.5, 5, shade(c, 0.72)); // ear
      r(2, -10.5, 2.5, 0.5, shade(c, 1.05));
      for (let t = 0; t < 7; t += FINE) r(6 + Math.sin(t * 0.5) * 0.8, -7.5 + t, 1.5 - t * 0.1, FINE, shade(c, 0.94)); // trunk
      r(5.5, -6, 2.5, 0.5, '#f0e8d4'); // tusk
      r(5, -9, 0.5, 0.5, '#26221f');
      return;
    }
    case 'penguin':
      px(ctx, x - 1.5, y - FINE, 4, 1, 'rgba(30,30,30,0.25)');
      r(-1, -5, 2.5, 4.5, '#20262c');
      r(0, -4, 1.5, 3.5, '#f2f2ee');
      r(-0.5, -6, 2, 1.5, '#20262c');
      r(0.5, -5.5, 0.5, 0.5, '#f2f2ee');
      r(1.5, -5.5, 1, 0.5, '#e8962e');
      r(-0.5, -0.5, 2, 0.5, '#e8962e');
      return;
    case 'tortoise':
      for (const lx of [-3, 2]) r(lx, -1, 1.5, 1.5, '#5a5242');
      for (let u = -4; u < 4; u += FINE) {
        const h = 4 * Math.sqrt(1 - (u / 4) ** 2);
        for (let v = 0; v < h; v += FINE) r(u, -0.8 - v, FINE, FINE, shade('#6b5f48', (R(u * 2) + R(v)) % 4 === 0 ? 0.7 : 0.8 + (v / 4) * 0.5));
      }
      r(4, -2.5, 2, 1, '#857a62');
      return;
    case 'dragon':
      px(ctx, x - 11, y, 20, 1, 'rgba(30,24,16,0.25)');
      for (let u = -12; u < 8; u += FINE) {
        const h = u < -5 ? 0.6 + (u + 12) * 0.2 : 2.4 - Math.max(0, u - 4) * 0.25;
        r(u, -1 - h + Math.sin(u * 0.5) * 0.4, FINE, h, h2(R(u * 2), 4) % 3 ? '#6f6b55' : '#5a5746');
        r(u, -1 - h + Math.sin(u * 0.5) * 0.4, FINE, FINE, '#97927a');
      }
      for (const lx of [-4.5, 3]) r(lx, -1.5, 1.5, 2, '#4f4c3d');
      r(8, -2, 1.5, 0.5, '#d8a03a');
      return;
    case 'sealion':
      px(ctx, x - 5, y, 10, 1, 'rgba(30,24,16,0.25)');
      for (let u = -5; u < 3; u += FINE) r(u, -1 - (u + 5) * 0.28, FINE, 1 + (u + 5) * 0.28, u < -1 ? '#4f3d2d' : '#614b37');
      r(1.5, -5.5, 1.8, 3.5, '#6b543e');
      r(2, -6.2, 2.2, 1.5, '#7d6450');
      r(-5, -1.4, 6, 0.5, '#80664e');
      return;
    case 'turtle':
      for (let u = -3; u < 3; u += FINE) {
        const h = 2.4 * Math.sqrt(1 - (u / 3) ** 2);
        r(u, -h, FINE, h, shade('#6a7248', 0.8 + ((u + 3) / 6) * 0.35));
        r(u, -h, FINE, FINE, '#a0a874');
      }
      r(3, -1.2, 1.5, 1, '#8f9a6c');
      r(1, -0.5, 2.5, 0.5, '#7a855a');
      return;
    case 'flamingo':
      px(ctx, x, y - 3.5, FINE, 3.5, '#d2708a');
      px(ctx, x + 1, y - 3, FINE, 3, '#b85c74');
      r(-1.5, -5.5, 3.5, 2, '#f48fa6');
      r(-1.5, -5.5, 3.5, 0.5, '#ffc2cf');
      r(1.5, -8.5, 0.5, 3.5, '#f48fa6');
      r(1.5, -9, 1.5, 1, '#f9a5b8');
      r(3, -8.5, 0.5, 1, '#3a3230');
  }
}
/** A visitor seen from afar: hair, face, jacket, trousers and a small shadow. */
export function folk(ctx: C2, x: number, y: number, seed: number) {
  const cols = ['#c8483c', '#3a7cb0', '#dfb23a', '#3f9a62', '#8a5a9e', '#e4e4de', '#d47a34'];
  const c = cols[seed % cols.length];
  px(ctx, x - 0.5, y - 0.5, 3, 1, 'rgba(20,20,30,0.28)');
  px(ctx, x, y - 1.5, 0.5, 1.5, '#2f3540');
  px(ctx, x + 1, y - 1.5, 0.5, 1.5, '#3f4654');
  px(ctx, x, y - 3.5, 1.5, 2, c);
  px(ctx, x, y - 3.5, 0.5, 2, shade(c, 0.74));
  px(ctx, x, y - 4.5, 1.5, 1, seed % 5 === 3 ? '#8a5c40' : '#e6b892');
  px(ctx, x, y - 5, 1.5, 0.5, ['#3a2a20', '#6a4a2c', '#c89a4a', '#1f1c1a'][(seed >> 3) % 4]);
}
/** Small boats in screen space, waterline at (x, y). */
export function boat(ctx: C2, x: number, y: number, kind: string, f = 0, c = '#c0392b') {
  const bob = f % 2;
  y += bob;
  switch (kind) {
    case 'canoe':
      hull(ctx, x, y, 6, 2, c);
      folk(ctx, x - 1, y - 0.5, 5);
      line(ctx, x + 1, y - 4, x + 5, y + 1, '#6d4c33', FINE);
      return;
    case 'junk':
      // two-deck wooden cruiser under battened tan sails
      hull(ctx, x, y, 14, 4, '#7a4a2c', 2);
      px(ctx, x - 10, y - 8, 17, 4, '#a06a40');
      for (let u = -9; u < 6; u += 2) px(ctx, x + u, y - 7, 1, 2, '#3a2a20');
      px(ctx, x - 11, y - 9, 19, 1, '#c49060');
      for (const [mx, w, h] of [[-5, 6, 15], [4, 7, 19]]) {
        px(ctx, x + mx, y - 10 - h, FINE, h + 2, '#4a3222');
        for (let v = 0; v < h; v += FINE) {
          const t = v / h;
          const l = mx - w * (0.35 + 0.2 * Math.sin(t * 3));
          for (let u = l; u < mx + w * (1 - t * 0.55); u += FINE) px(ctx, x + u, y - 10 - v + (u - mx) * -0.18, FINE, FINE, v % 3 < 0.5 ? '#7a3a24' : u < mx ? '#a8583a' : '#c87850');
        }
      }
      return;
    case 'bangka':
      poly(ctx, [[x - 9, y - 3], [x + 9, y - 3], [x + 12, y - 5], [x + 7, y], [x - 7, y]], '#f5f6fa');
      px(ctx, x - 8, y - 2, 16, 1, '#2980b9');
      line(ctx, x - 5, y - 4, x - 5, y + 4, '#a07a50');
      line(ctx, x + 5, y - 4, x + 5, y + 4, '#a07a50');
      px(ctx, x - 9, y + 4, 18, 1, '#c8a878');
      px(ctx, x - 9, y - 6, 18, 1, '#c8a878');
      return;
    case 'ship': {
      // white cruise ship: raked bow, rows of balconies, lifeboats and a funnel
      for (let u = -26; u < 30; u += FINE) {
        const t = u > 18 ? (u - 18) / 12 : 0;
        const top = 7 + t * 2;
        px(ctx, x + u, y - top, FINE, Math.max(1, top - t * 5), u > 18 ? '#dfe4e8' : '#c9d0d6');
        if (u < 22) px(ctx, x + u, y - 1.5, FINE, 1.5, '#2c3e58');
        px(ctx, x + u, y - top, FINE, FINE, '#ffffff');
        if (R(u * 2) % 4 === 0) px(ctx, x + u, y - 4, 1, 1, '#4a6076');
      }
      for (let d = 0; d < 4; d++) {
        px(ctx, x - 23 + d * 2, y - 10 - d * 3, 40 - d * 6, 3, '#eef1f3');
        px(ctx, x - 23 + d * 2, y - 9 - d * 3, 40 - d * 6, 1.5, '#6f8498');
        for (let u = 0; u < 40 - d * 6; u += 2) px(ctx, x - 23 + d * 2 + u, y - 9 - d * 3, FINE, 1.5, '#dfe5e9');
      }
      for (let k = 0; k < 5; k++) px(ctx, x - 16 + k * 6, y - 8, 3.5, 1.5, '#e08a34');
      px(ctx, x - 8, y - 26, 6, 5, '#b83a30');
      px(ctx, x - 8, y - 26, 6, 1, '#2f3338');
      px(ctx, x + 8, y - 24, FINE, 4, '#c8ced2');
      for (let k = -30; k < 30; k += 2) px(ctx, x + k, y + (h2(k + 40, f) % 2) * 0.5, 1.5, FINE, '#e4f2f6');
      return;
    }
    case 'wreck':
      // MV Panagiotis: a rusted coaster settled into the pebbles, plates torn open
      for (let u = -24; u < 24; u += FINE) {
        const t = u / 24;
        const sheer = t * t * 5 + u * -0.12;
        const h = 11 - Math.max(0, t - 0.8) * 22;
        for (let v = 0; v < h; v += FINE) {
          const g = h2(R(u) , R(v * 1.4), 5) % 9;
          if (Math.abs(u + 6) < 5 && v < 6 && v > 1 && g < 7) {
            px(ctx, x + u, y - v - sheer, FINE, FINE, '#2a1a14');
            continue;
          }
          px(ctx, x + u, y - v - sheer, FINE, FINE, g < 2 ? '#5f3422' : g < 5 ? '#8a4a2c' : g < 8 ? '#a35c34' : '#c0774a');
        }
        px(ctx, x + u, y - h - sheer, FINE, 1, '#c98a5c');
        if (R(u * 2) % 7 === 0 && u < 12) px(ctx, x + u, y - h - sheer - 3, FINE, 3, '#6a3c28');
      }
      px(ctx, x - 18, y - 24, 6, 8, '#7a4630');
      px(ctx, x - 12, y - 24, 5, 8, '#a8643e');
      px(ctx, x - 17, y - 22, 2, 2, '#241712');
      px(ctx, x - 11, y - 22, 3, 2, '#241712');
      px(ctx, x - 14, y - 30, 3, 6, '#8a4a2c');
      line(ctx, x + 8, y - 13, x + 8, y - 30, '#6a3c28', 1);
      line(ctx, x + 8, y - 28, x - 6, y - 17, '#6a3c28', FINE);
      return;
    case 'houseboat':
      hull(ctx, x, y, 17, 4, '#4a3222', 4);
      for (let u = -11; u <= 11; u += FINE) {
        const h = 9 * Math.sqrt(1 - (u / 12) ** 2);
        for (let v = 0; v < h; v += FINE) px(ctx, x + u, y - 3 - v, FINE, FINE, shade('#c09a58', (u < -3 ? 0.74 : 1) * (R((v + Math.abs(u) * 0.2) * 2) % 4 === 0 ? 0.78 : 1)));
      }
      for (const u of [-6, 0, 6]) px(ctx, x + u - 1, y - 7, 2, 3, '#3a2a20');
      return;
    case 'reed':
      for (let k = 0; k < 3; k++) px(ctx, x - 9 + k, y - 3 + k, 18 - 2 * k, 1, '#d4b860');
      px(ctx, x + 9, y - 8, 2, 6, '#d4b860');
      px(ctx, x + 10, y - 9, 3, 2, '#c8a848');
      return;
    case 'kayak':
      hull(ctx, x, y, 6, 1, c);
      folk(ctx, x, y - 0.5, 1);
      line(ctx, x - 3, y - 1.5, x + 5, y - 3.5, '#2f3338', FINE);
      return;
    case 'sail':
      hull(ctx, x, y, 8, 2, '#eef1f2', 1);
      px(ctx, x, y - 20, FINE, 18, '#8f979c');
      for (let v = 0; v < 16; v += FINE) {
        const t = 1 - v / 16;
        px(ctx, x + 1, y - 3.5 - v, 7 * t ** 0.8, FINE, v % 5 < 0.5 ? '#d4dade' : '#ffffff');
        px(ctx, x - 5 * t, y - 3 - v * 0.95, 5 * t, FINE, '#cfd8df');
      }
      return;
  }
}
/** Small open boat seen from the side: sheer rising to the ends, a lit gunwale and its dark inside. */
function hull(ctx: C2, x: number, y: number, half: number, h: number, c: string, bow = 1) {
  for (let u = -half; u < half; u += FINE) {
    const t = Math.abs(u) / half;
    const lift = t ** 3 * (u > 0 ? bow : 1);
    const d = Math.max(FINE, h * (1 - t ** 3 * 0.7));
    px(ctx, x + u, y - h - lift, FINE, d, shade(c, u < 0 ? 0.74 : 0.95));
    px(ctx, x + u, y - h - lift - FINE, FINE, FINE, shade(c, 1.3));
    if (t < 0.7) px(ctx, x + u, y - h - lift - 1, FINE, FINE, '#3a2c22');
    if (h2(R(u * 2) + 60, 3) % 3) px(ctx, x + u, y, FINE, FINE, 'rgba(255,255,255,0.6)');
  }
}
/** Rising smoke or steam: billows lit from the right, drifting and thinning with height. */
function plume(ctx: C2, x: number, y: number, f: number, h: number, w: number, c1 = '#7f7f7f', c2 = '#a4a4a4') {
  const n = R(h / 3);
  for (let k = n; k >= 0; k--) {
    const u = k / n;
    const r = 2 + u * w;
    const cx = x + Math.sin(k * 0.5 + f * 2.1) * (0.6 + k * 0.16) + u * u * h * 0.3;
    const cy = y - k * 3;
    for (let dy = -r; dy < r; dy += FINE)
      for (let dx = -r; dx < r; dx += FINE) {
        const d = (dx * dx + dy * dy * 1.7) / (r * r);
        const g = h2(R((cx + dx) * 2) >> 1, R((cy + dy) * 2) >> 1, k + f) % 10;
        if (d > 1 - g * 0.04 || (u > 0.6 && g < (u - 0.6) * 14)) continue;
        const l = (dx - dy * 0.9) / r;
        px(ctx, cx + dx, cy + dy, FINE, FINE, l > 0.45 ? shade(c2, 1.25) : l > 0 ? c2 : l > -0.5 ? c1 : shade(c1, 0.84));
      }
  }
}
/** Curtains of northern lights. */
function aurora(ctx: C2, f: number, x0: number, x1: number, y0: number, a: number) {
  const dots = new Dots(x0, y0 - 28, x1 - x0, 102);
  for (let x = x0; x < x1; x += 1) {
    const fold = Math.sin(x / 38 + f * 0.6) * 16 + Math.sin(x / 13 + f * 0.3) * 4;
    const ray = vn(x * 0.35, f * 0.5);
    const len = 20 + ray * 34;
    const e = Math.min(1, (x - x0) / 40, (x1 - x) / 40);
    if (e < ray * 0.6) continue;
    for (let y = 0; y < len; y += 2) {
      const u = y / len;
      const q = a * (u < 0.7 ? 0.25 + u : (1 - u) * 3) * (0.4 + ray * 0.8);
      dots.px(x, y0 + fold + 50 - len + y, 1, 2, u < 0.35 ? '#966ee6' : '#5af5aa', q);
    }
  }
  dots.draw(ctx);
}
/** Banks of mist drifting between x0..x0+w, y0..y1. */
export function mist(ctx: C2, f: number, n: number, x0: number, y0: number, w: number, h: number) {
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop'; // cloud only shows in front of the land
  for (let k = 0; k < n; k++) {
    const cx = x0 + ((h2(k, 17) % w) + f * 5) % w;
    const cy = y0 + (h2(k, 18) % h);
    const rx = 26 + (h2(k, 19) % 24);
    const ry = 9 + (h2(k, 20) % 7);
    const dots = new Dots(cx - rx, cy - ry, 2 * rx, 2 * ry);
    for (let y = -ry; y < ry; y += 1)
      for (let x = -rx; x < rx; x += 1) {
        const g = (1 - (x / rx) ** 2 - (y / ry) ** 2) * (0.35 + fbm((cx + x) * 0.045 + k, (cy + y) * 0.075, 3));
        if (g > 0.05) dots.px(cx + x, cy + y, 1, 1, '#f0f6fa', Math.min(0.62, g * 0.95));
      }
    dots.draw(ctx);
  }
  ctx.restore();
}
/** The bent, flat-topped pines that grow out of bare granite. */
export function cloudPine(ctx: C2, x: number, y: number, r: number, k: number) {
  const d = k % 2 ? 1 : -1;
  stamp(ctx, `cp${r}${d}`, x, y, 24, 18, 12, 16, (c) => {
    line(c, 12, 16, 12 + d, 10, '#4a3528');
    line(c, 12 + d, 10, 12 + d * 3, 6, '#4a3528');
    leaves(c, [[12 + d * 3 - 2, 5, r * 0.8], [12 + d * 3 + 2, 5.4, r * 0.8], [12 + d * r, 9, r * 0.6]], '#3f6a38', r, 0.5);
  });
}
/** Iso house. */
function house(s: Sc, i: number, j: number, z: number, a: number, b: number, h: number, wall: string, roof: string, win = '#3d342a') {
  B(s.ctx, s.gx, s.gy, i, j, z, a, b, h, { top: shade(wall, 1.06), left: shade(wall, 0.72), right: shade(wall, 0.88) });
  windowsY(s.ctx, s.gx, s.gy, i + 2, i + a - 1, j + b, z + 4, z + h - 2, win, 4, 8);
  windowsX(s.ctx, s.gx, s.gy, i + a, j + 2, j + b - 1, z + 4, z + h - 2, win, 4, 8);
  roofX(s.ctx, s.gx, s.gy, i, j, z + h, a, b, Math.max(4, R(b / 2)), roof);
}
function tent(ctx: C2, x: number, y: number, c: string, w = 6) {
  poly(ctx, [[x - w, y], [x, y - w - 2], [x + w, y]], c);
  poly(ctx, [[x - w, y], [x, y - w - 2], [x - 1, y]], shade(c, 0.75));
  px(ctx, x - 1, y - 3, 2, 3, '#2d3436');
}
function yurt(ctx: C2, x: number, y: number) {
  cyl(ctx, x, y, 9, 7, '#f1efe8', null);
  cone(ctx, x, y - 6, 10, 6, '#e8e4d8');
  px(ctx, x - 9, y - 6, 18, 1, '#c0392b');
  px(ctx, x + 2, y - 5, 3, 5, '#d35400');
}
/** Small stone church: Georgian/Armenian drum with a conical roof, or a white baroque tower. */
function church(ctx: C2, x: number, y: number, kind: string) {
  if (kind === 'bled') {
    px(ctx, x - 10, y - 10, 10, 10, '#e6e0d2');
    px(ctx, x, y - 10, 12, 10, '#f5f1e6');
    poly(ctx, [[x - 11, y - 10], [x + 13, y - 10], [x + 1, y - 18]], '#b5412c');
    px(ctx, x + 6, y - 28, 6, 22, '#f5f1e6');
    px(ctx, x + 6, y - 28, 2, 22, '#d8d2c4');
    px(ctx, x + 8, y - 24, 2, 3, '#2d3436');
    poly(ctx, [[x + 5, y - 28], [x + 13, y - 28], [x + 9, y - 42]], '#b5412c');
    return;
  }
  const c = kind === 'brick' ? '#b0704a' : '#a89a84';
  px(ctx, x - 9, y - 9, 9, 9, shade(c, 0.8));
  px(ctx, x, y - 9, 10, 9, c);
  poly(ctx, [[x - 10, y - 9], [x + 11, y - 9], [x, y - 14]], shade(c, 0.7));
  cyl(ctx, x, y - 12, 4, 7, c, null);
  cone(ctx, x, y - 19, 5, 7, shade(c, 0.75));
  px(ctx, x, y - 30, 1, 4, '#d4af37');
  px(ctx, x - 1, y - 29, 3, 1, '#d4af37');
  px(ctx, x + 3, y - 5, 2, 5, '#3d2b1f');
}
function cable(ctx: C2, x0: number, y0: number, x1: number, y1: number, f: number, c = '#c0392b') {
  const sag = (t: number) => R(Math.sin(t * Math.PI) * 6);
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let k = 0; k <= n; k += 1) {
    const t = k / n;
    px(ctx, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 6, FINE, 1, '#3a4148');
  }
  for (const t0 of [0.3, 0.7]) {
    const t = (t0 + f * 0.12) % 1;
    const cx = R(x0 + (x1 - x0) * t);
    const cy = R(y0 + (y1 - y0) * t) + sag(t);
    px(ctx, cx, cy, 1, 3, '#2d3436');
    px(ctx, cx - 3, cy + 3, 7, 5, c);
    px(ctx, cx - 2, cy + 4, 5, 2, '#bfe3f5');
  }
}
/** Strings of prayer flags between two points. */
function prayerFlags(ctx: C2, x0: number, y0: number, x1: number, y1: number, f: number) {
  const cols = ['#2e86de', '#f5f6fa', '#e74c3c', '#27ae60', '#f1c40f'];
  const n = Math.max(2, R(Math.abs(x1 - x0) / 3));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    const x = R(x0 + (x1 - x0) * t);
    const y = R(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 8);
    px(ctx, x, y, 1, 1, '#555555');
    if (k < n) px(ctx, x + 1, y + 1, 2, 3 + ((k + f) % 2), cols[k % 5]);
  }
}
/** Five-storey pagoda (Chureito). */
function pagoda(ctx: C2, x: number, y: number, n = 5, c = '#c0392b') {
  for (let k = 0; k < n; k++) {
    const w = 9 - k;
    const yy = y - k * 9;
    px(ctx, x - w + 2, yy - 7, w - 2, 7, shade(c, 0.8));
    px(ctx, x, yy - 7, w - 2, 7, c);
    poly(ctx, [[x - w - 3, yy - 6], [x + w + 3, yy - 6], [x + w - 1, yy - 9], [x - w + 1, yy - 9]], '#3d2b1f');
  }
  px(ctx, x, y - n * 9 - 6, 1, 6, '#d4af37');
}
function paraglider(ctx: C2, x: number, y: number, c: string) {
  for (let k = -6; k <= 6; k++) px(ctx, x + k, y - 3 + R((k * k) / 12), 1, 2, k % 2 ? c : shade(c, 1.3));
  line(ctx, x - 5, y, x, y + 7, '#555555');
  line(ctx, x + 5, y, x, y + 7, '#555555');
  px(ctx, x, y + 7, 1, 2, '#2d3436');
}
/** Falling water: braided strands that break into spray at the foot. */
function waterfallStrip(ctx: C2, x: number, y: number, w: number, h: number, f: number) {
  const dots = new Dots(x - 1, y, w + 2, h);
  for (let dx = 0; dx < w; dx += FINE) {
    const e = Math.abs(dx - w / 2) / (w / 2);
    for (let yy = 0; yy < h; yy += FINE) {
      const v = vn(dx * 0.9 + 5, yy * 0.11 - f * 1.4) * 0.7 + vn(dx * 2.3, yy * 0.3 - f * 2.3) * 0.3;
      if (e > 0.6 && v < 0.36) continue;
      dots.px(x + dx + Math.sin(yy * 0.05) * 0.6, y + yy, FINE, FINE, v > 0.56 ? '#ffffff' : v > 0.4 ? '#dcebf3' : '#a9c6d6');
    }
  }
  dots.draw(ctx);
  for (let k = 0; k < w * 5; k++) px(ctx, x - 3 + ((h2(k, f) % 100) / 100) * (w + 6), y + h - 1 - (h2(f, k) % Math.max(2, Math.min(8, w + 1))), 1, FINE, k % 3 ? '#ffffff' : '#d6e6ee');
}

// ---------------------------------------------------------------- peak

const flag = (p: Params, k: string) => !!p[k];
type Layer = ReturnType<typeof layer>;
/** Scatter n things over the land where `ok` allows, hidden ones left out, sorted with the rest. */
export function scatter(s: Sc, L: Layer, n: number, seed: number, ok: (i: number, j: number, z: number, slope: number) => boolean, put: (x: number, y: number, k: number) => void) {
  for (let k = 0; k < n; k++) {
    const i = (h2(k, seed, 41) % (s.land.a * 4)) / 4;
    const j = (h2(k, seed, 42) % (s.land.b * 4)) / 4;
    const z = s.land.at(i, j);
    if (!ok(i, j, z, s.land.slope(i, j)) || !s.land.seen(i, j)) continue;
    const c = s.g(i, j);
    L.add(i + j, () => put(c.x, c.y, k));
  }
}
/** Add something standing on the land at (i, j). */
export function on(s: Sc, L: Layer, i: number, j: number, fn: (x: number, y: number) => void, z = 0) {
  const c = s.g(i, j, z);
  L.add(i + j, () => fn(c.x, c.y));
}
/** Skiers, walkers: a crowd that stands on the slope. */
export function walkers(s: Sc, L: Layer, n: number, seed: number, i0: number, j0: number, a: number, b: number) {
  scatter(s, L, n * 3, seed, (i, j) => i > i0 && i < i0 + a && j > j0 && j < j0 + b, (x, y, k) => folk(s.ctx, x, y, k));
}
const both = (f: (i: number, j: number) => number, g: (i: number, j: number) => number) => (i: number, j: number) => Math.max(f(i, j), g(i, j));
/** Low rolling ground, a px or two high. */
export const roll = (i: number, j: number, h = 2) => Math.max(0.1, fbm(i * 0.05 + 3, j * 0.05 + 8, 2) + 0.6) * h;

const PEAK_A = 128;
const PEAK_B = 80;
/** How far each scene is squeezed: broad volcanoes lie lower than alpine needles. */
const PEAK_TALL: Record<string, number> = { fuji: 0.7, kili: 0.66, ararat: 0.72, everest: 0.8, pyramid: 0.86, kazbek: 0.78, volcano: 0.7, table: 0.72, crater: 0.72, bromo: 0.78, ski: 0.72, three: 0.86, sugarloaf: 0.88, penol: 0.74, halfdome: 0.7, kirkjufell: 0.84, huangshan: 0.78, towers: 0.9, spires: 0.86 };
const SEA = { shallow: '#4cc4bd', deep: '#1f5f96', d: 14, surf: 0.8, mirror: 0.22, glint: 0.7 };
/** The land of each mountain: its own ridges, rock and cover. */
function peakLand(st: string, p: Params): LandOpts {
  const A = PEAK_A;
  const B0 = PEAK_B;
  const front = (i: number, j: number) => inset(i, j, A, B0, 12);
  switch (st) {
    case 'ski': {
      if (p.k === 'erciyes') {
        const m = massif(A, B0, [[[8, 44, 60], [22, 34, 120], [46, 20, 222], [66, 10, 130], [92, 4, 62]], [[46, 20, 222], [54, 42, 60]], [[46, 20, 222], [34, 44, 74]]], 3.6, { hollow: 0.75, amp: 0.34, freq: 0.08 });
        return { h: (i, j) => m(i, j) + roll(i, j), erode: 0.8, rough: 7, soft: 2, mat: rockMat({ rock: '#6f6762', snow: 26, band: 9, floor: '#eef3f8', floorTop: 30, grass: '#e6ecf2' }) };
      }
      const m = massif(A, B0, [[[4, 60, 70], [24, 36, 132], [44, 22, 172], [66, 10, 150], [104, 2, 84]], [[44, 22, 172], [60, 40, 70]], [[24, 36, 132], [30, 56, 46]]], 2.6, { amp: 0.26, hollow: 0.5 });
      const piste = (i: number, j: number) => Math.min(Math.abs(i - j - 24 - Math.sin((i + j) / 11) * 5), Math.abs(i - j - 2 - Math.sin((i + j) / 9) * 4), Math.abs(i - j - 52 - Math.sin((i + j) / 13) * 5)) < 4;
      const rock = rockMat({ rock: '#746f68', snow: 74, wood: '#2d5236', woodTop: 104, grass: '#e9eff5', floor: '#edf2f7', floorTop: 8 });
      const snow = ramp('#f1f5fa');
      return { h: (i, j) => m(i, j) + roll(i, j), erode: 0.5, rough: 4, soft: 1.8, mat: (q) => (q.z > 4 && q.st < 0.6 && piste(q.i, q.j) ? ((q.t += 0.8), snow) : rock(q)) };
    }
    case 'spires': {
      if (p.k === 'zugspitze') {
        const m = massif(A, B0, [[[6, 48, 110], [22, 34, 160], [40, 22, 206], [58, 14, 178], [78, 6, 150], [104, 2, 96]], [[40, 22, 206], [46, 38, 96]], [[58, 14, 178], [70, 30, 70]], [[22, 34, 160], [24, 52, 60]]], 6, { amp: 0.4, freq: 0.1, hollow: 0.6 });
        return { h: (i, j) => m(i, j) + roll(i, j), erode: 0.9, rough: 14, soft: 2, mat: rockMat({ rock: '#9a958c', rock2: '#827e78', band: 8, dip: 0.3, snow: 104, cling: 0.36, scree: '#bdb8ae', wood: '#2f5a3a', woodTop: 46, grass: '#e8eef4', floor: '#edf2f7', floorTop: 5 }) };
      }
      // Mont Blanc's white dome behind, the red-brown needles of the Aiguille du Midi in front
      const back = massif(A, B0, [[[36, 16, 170], [60, 10, 214], [84, 4, 176], [110, 2, 90]], [[60, 10, 214], [70, 30, 90]], [[84, 4, 176], [92, 22, 60]]], 4.4, { amp: 0.22, hollow: 0.4 });
      const mid = massif(A, B0, [[[4, 60, 84], [16, 46, 128], [26, 36, 196], [38, 28, 120]], [[26, 36, 196], [32, 52, 70]], [[16, 46, 128], [18, 60, 60]]], 9, { amp: 0.6, freq: 0.16, hollow: 0.9, seed: 4 });
      return { h: (i, j) => both(back, mid)(i, j) + roll(i, j), erode: 0.8, rough: 14, soft: 2, mat: rockMat({ rock: '#80726a', rock2: '#6a605c', band: 0, snow: 92, cling: 0.42, wood: '#2c5838', woodTop: 44, grass: '#6f9a4e', green: 60, floor: '#6fa04e', floorTop: 4 }) };
    }
    case 'volcano': {
      if (flag(p, 'jungle')) {
        const cone = (i: number, j: number) => volcano(len2(i - 42, j - 22) * (1 + fbm(i * 0.05, j * 0.05, 2) * 0.12), 222, 49, 1.55, 3.4, 10);
        const rock = rockMat({ rock: '#6a615b', rock2: '#574f4b', band: 0, scree: '#7d736b', wood: '#2c6a35', woodTop: 112, grass: '#48753f', green: 124, floor: '#5d9a45', floorTop: 5 });
        return { h: (i, j) => cone(i, j) * front(i, j) + roll(i, j), erode: 0.7, rough: 5, soft: 1.8, mat: rock };
      }
      if (p.k === 'teide') {
        const cone = (i: number, j: number) => Math.max(volcano(len2(i - 44, (j - 22) * 1.05), 200, 52, 1.7, 3, 7), volcano(len2(i - 22, j - 36), 104, 30, 1.2, 5, 9));
        return { h: (i, j) => cone(i, j) * (1 + fbm(i * 0.09, j * 0.09, 3) * 0.12) * front(i, j) + roll(i, j, 3), erode: 0.7, rough: 5, soft: 1.8, mat: rockMat({ rock: '#8a6a50', rock2: '#5f4a40', band: 0, scree: '#b58f63', snow: 168, floor: '#a88a62', floorTop: 5 }) };
      }
      const etna = flag(p, 'lava');
      const cone = (i: number, j: number) => {
        const d = len2(i - 44, j - 24);
        const main = etna ? volcano(d * 0.86, 172, 58, 1.5, 6, 16) : volcano(d, 168, 44, 1.35, 9, 26);
        // Monte Somma: the broken ring of the older crater / Etna: side cones on the flanks
        const side = etna
          ? Math.max(volcano(len2(i - 66, j - 34), 62, 13, 1, 3, 9), volcano(len2(i - 34, j - 50), 50, 11, 1, 2.5, 8))
          : i - j < 20 ? 88 * Math.exp(-(((d - 30) / 8) ** 2)) * smooth(26, -4, i - j) : 0;
        return Math.max(main, side) * (1 + fbm(i * 0.08, j * 0.08, 3) * 0.1);
      };
      return { h: (i, j) => cone(i, j) * front(i, j) + roll(i, j), erode: 0.8, rough: 6, soft: 1.8,
        mat: rockMat(etna ? { rock: '#4c4643', rock2: '#39353a', band: 0, scree: '#5f5751', snow: 118, wood: '#4d6a3c', woodTop: 32, grass: '#7a8a52', green: 40, floor: '#8a9060', floorTop: 4 }
          : { rock: '#6e5f54', rock2: '#57493f', band: 0, scree: '#8a7565', wood: '#4a6e3a', woodTop: 66, grass: '#7f9152', green: 84, floor: '#8a9a5c', floorTop: 5 }) };
    }
    case 'three': {
      // Tre Cime di Lavaredo: three blocks of banded dolomite on a cone of white scree
      const t = towers([[16, 46, 8, 142], [21, 41, 8, 150], [36, 28, 9, 204], [42, 22, 10, 196], [60, 9, 8, 166], [65, 5, 7, 148]], 9, 0.24);
      const base = (i: number, j: number) => 74 * clamp(1 - Math.max(0, Math.abs(i - j - 18 + 0) / 2 - 17) / 26) * clamp(1 - Math.max(0, i + j - 72) / 58) ** 1.2;
      return { h: (i, j) => { const b = base(i, j) * front(i, j); const v = t(i, j); return Math.max(b * (1 + fbm(i * 0.1, j * 0.1, 3) * 0.12), v > 20 ? Math.max(v, b) : b) + roll(i, j); }, erode: 0, rough: 5, soft: 1.3,
        mat: rockMat({ rock: '#b9a78c', rock2: '#a08c78', band: 13, dip: 0.02, scree: '#cfc6b4', grass: '#86a058', green: 30, floor: '#7ea352', floorTop: 9, snow: 400 }) };
    }
    case 'pyramid': {
      // the Matterhorn: four ridges and four hollow faces, the summit leaning over the Hörnli ridge
      const top: [number, number, number] = [44, 22, 262];
      const main = massif(A, B0, [[top, [40, 25, 214], [30, 37, 120], [18, 54, 50]], [top, [52, 28, 178], [62, 41, 92], [72, 54, 26]], [top, [56, 14, 176], [80, 4, 86]], [top, [36, 14, 180], [20, 4, 100]]], 7.4, { amp: 0.16, freq: 0.12, warp: 3, hollow: 0.55, inset: 10 });
      const side = massif(A, B0, [[[2, 40, 118], [12, 52, 70], [16, 66, 30]], [[86, 2, 112], [100, 8, 84], [112, 16, 30]]], 4, { amp: 0.5, freq: 0.12 });
      return { h: (i, j) => both(main, side)(i, j) + roll(i, j), erode: 0.45, rough: 10, soft: 2, mat: rockMat({ rock: '#7b726b', rock2: '#625b58', band: 6, dip: 0.24, snow: 82, cling: 0.33, scree: '#a39a90', wood: '#2f5a38', woodTop: 34, grass: '#7da356', green: 58, floor: '#6fa24c', floorTop: 5 }) };
    }
    case 'kirkjufell': {
      // church mountain: a steep layered loaf, its beds picked out by snow and grass
      const h = (i: number, j: number) => {
        const u = (i - j - 28) / 2; // along the screen
        const v = (i + j - 72) / 2;
        const len = 27 * (u < 0 ? 1.15 : 0.92);
        const prof = clamp(1 - Math.abs(u / len) ** 1.7) * (0.8 + 0.2 * smooth(-20, 14, u));
        return 196 * prof * clamp(1 - Math.max(0, Math.abs(v) - 2) / (17 + 4 * prof)) ** 0.8;
      };
      return { h: (i, j) => { const v = h(i, j) * (1 + fbm(i * 0.12, j * 0.12, 3) * 0.08) * front(i, j); const w = len2((i - 84) / 16, (j - 62) / 9); return v > 3 ? v : w < 1.1 ? (w - 1) * 9 : roll(i, j, 4); }, erode: 0.35, rough: 7, soft: 1.7,
        water: { shallow: '#4f7f8e', deep: '#254a60', d: 6, mirror: 0.45, glint: 0.5 },
        mat: rockMat({ rock: '#5d564e', rock2: '#474340', band: 10, dip: 0.05, grass: '#7f8f4c', green: 120, snow: 136, scree: '#7a7164', floor: '#86964e', floorTop: 7 }) };
    }
    case 'kili': {
      const h = (i: number, j: number) => {
        const d = len2((i - j - 12) / 2.9, (i + j - 58) / 1.75);
        const kibo = 176 * smooth(31, 5, d) ** 0.92 - (d < 5 ? 5 * (1 - d / 5) : 0);
        const maw = crest(i, j, [[78, 4, 78], [86, 6, 112], [94, 10, 74]], 5, 0.8) * (0.8 + 0.4 * ridged(i * 0.18, j * 0.18, 3));
        return Math.max(kibo, maw);
      };
      return { h: (i, j) => Math.max(0, h(i, j)) * front(i, j) + roll(i, j), erode: 0.6, rough: 5, soft: 1.7, mat: rockMat({ rock: '#7d6a5c', rock2: '#665650', band: 0, scree: '#9a8472', snow: 146, wood: '#48683a', woodTop: 58, grass: '#8d8a54', green: 88, floor: '#c0a95e', floorTop: 6 }) };
    }
    case 'table': {
      // sandstone cliffs over a green apron, Devil's Peak on the left and Lion's Head on the right
      const h = (i: number, j: number) => {
        const u = (i - j - 22) / 2;
        const v = (i + j - 58) / 2;
        const wav = fbm(i * 0.13, j * 0.13, 3) * 5;
        const d = Math.max(Math.abs(u) - 26, 0) + Math.max(0, Math.abs(v + 2) - 7 + wav * 0.7);
        const t = mesa(d, 1, 178, 0.52, 25, 2.4);
        const dev = crest(i, j, [[2, 54, 90], [10, 52, 150], [16, 56, 80]], 7, 0.7);
        const lion = crest(i, j, [[84, 14, 80], [92, 10, 118], [98, 12, 60]], 7, 0.7);
        return Math.max(t, dev, lion);
      };
      return { h: (i, j) => h(i, j) * front(i, j) + roll(i, j), cap: 177, erode: 0.45, rough: 11, soft: 1.6, mat: rockMat({ rock: '#948a7c', rock2: '#776f66', band: 9, dip: 0.01, scree: '#9d9680', grass: '#6f8a4a', green: 110, wood: '#48683c', woodTop: 34, floor: '#79a052', floorTop: 5 }) };
    }
    case 'huangshan': {
      const list: [number, number, number, number][] = [];
      for (let k = 0; k < 22; k++) {
        const i = 4 + (h2(k, 11) % 104);
        const j = 3 + (h2(k, 12) % 62);
        if (i + j < 132) list.push([i, j, 6 + (h2(k, 14) % 55) / 10, 70 + ((h2(k, 13) % 100) + Math.max(0, 90 - i - j)) * 0.95]);
      }
      const t = towers(list, 2, 0.75, 9);
      return { h: (i, j) => t(i, j) * front(i, j) + 5 + roll(i, j, 5), rough: 14, soft: 1.3, mat: rockMat({ rock: '#a39c90', rock2: '#8d877e', band: 0, grass: '#4a6f3c', wood: '#3a6236', woodTop: 34, floor: '#5d7c48', floorTop: 3, scree: '#6f8a54' }) };
    }
    case 'fuji': {
      const cone = (i: number, j: number) => {
        const d = len2((i - j - 24) / 2.35, (i + j - 72) / 1.75);
        return volcano(d * (1 + fbm(i * 0.06, j * 0.06, 2) * 0.05), 214, 47, 2.05, 3.2, 5);
      };
      const hill = (i: number, j: number) => 34 * Math.exp(-(((i - 20) / 11) ** 2) - ((j - 62) / 9) ** 2);
      return { h: (i, j) => Math.max(cone(i, j) * front(i, j), hill(i, j) * smooth(0, 8, 80 - j)) + roll(i, j), erode: 0.42, rough: 3, soft: 1.9, mat: rockMat({ rock: '#5f6878', rock2: '#525a6c', band: 0, scree: '#737a86', snow: 116, wood: '#3c6340', woodTop: 34, grass: '#6f8a52', green: 48, floor: '#74a453', floorTop: 4 }) };
    }
    case 'crater': {
      const surf = flag(p, 'surf');
      const h = (i: number, j: number) => {
        const d = len2((i - j - 14) / 2.5, (i + j - 64) / 1.7) * (1 + fbm(i * 0.09, j * 0.09, 3) * 0.1);
        const rim = 1 + (surf ? 0.42 * smooth(-10, 60, i - j) : 0.12 * Math.sin((i - j) * 0.35));
        const out = 104 * rim * clamp(1 - Math.max(0, d - 18) / (surf ? 15 : 7)) ** (surf ? 1.2 : 0.8);
        const bowl = 30 + (104 * rim - 30) * smooth(6, 18, d);
        return d < 18 ? bowl : out;
      };
      const shore = (i: number, j: number) => 116 + Math.sin(i / 9) * 4 + fbm(i * 0.06, j * 0.06, 2) * 8 - (i * 0.55 + j * 1.35);
      const sand = ramp('#e8d5a2');
      const look = rockMat(surf ? { rock: '#8d7752', rock2: '#735f43', band: 0, scree: '#a89164', grass: '#93925a', green: 200, floor: '#7fa455', floorTop: 5 }
        : { rock: '#6b625a', rock2: '#544d48', band: 7, scree: '#7d7468', grass: '#6da044', green: 200, floor: '#6fa84c', floorTop: 5 });
      return { h: (i, j) => { const v = h(i, j); const e = shore(i, j); return v > 6 ? v : e > 8 ? 3 + roll(i, j) : e * 0.42; }, erode: 0.6, rough: 8, soft: 1.5, water: { ...SEA, rollers: surf },
        mat: (q) => (q.z < 3 && shore(q.i, q.j) < 9 ? sand : look(q)) };
    }
    case 'bromo': {
      const h = (i: number, j: number) => {
        const bromo = volcano(len2((i - j - 34) / 2.1, (i + j - 82) / 1.55), 96, 21, 1.25, 11, 34);
        const batok = volcano(len2(i - 26, j - 52), 104, 23, 1.2, 1.5, 3);
        const semeru = volcano(len2((i - 78) * 0.95, j - 4), 206, 40, 1.35, 3, 6);
        const wall = 74 * smooth(30, 4, i + j - 14 * Math.sin((i - j) / 11));
        return Math.max(bromo, batok, semeru, wall);
      };
      const rock = rockMat({ rock: '#7f756c', rock2: '#665d57', band: 0, scree: '#988d80', floor: '#a59a88', floorTop: 5 });
      const green = rockMat({ rock: '#6f6a50', band: 0, grass: '#7d8a4c', green: 300, wood: '#66783f', woodTop: 60, scree: '#7d8a4c', floor: '#a59a88', floorTop: 4 });
      return { h: (i, j) => h(i, j) * front(i, j) + roll(i, j, 2), erode: 1.5, rough: 4, soft: 1.5, mat: (q) => (len2(q.i - 26, q.j - 52) < 24 || q.i + q.j < 26 ? green(q) : rock(q)) };
    }
    case 'everest': {
      // from Kala Patthar: the dark pyramid of Everest behind the white Nuptse wall, Lhotse on the right
      const ev = massif(A, B0, [[[22, 26, 150], [34, 22, 226], [40, 18, 268], [48, 15, 218], [60, 8, 168]], [[40, 18, 268], [46, 30, 170], [52, 40, 90]], [[40, 18, 268], [34, 34, 130]]], 6.2, { amp: 0.2, freq: 0.1, hollow: 0.5, warp: 4 });
      const nu = massif(A, B0, [[[4, 60, 90], [14, 48, 150], [22, 42, 186], [32, 38, 140], [46, 40, 84]], [[22, 42, 186], [28, 56, 60]], [[14, 48, 150], [16, 62, 56]]], 6.4, { amp: 0.34, freq: 0.15, hollow: 0.6, seed: 7, inset: 9 });
      const lh = massif(A, B0, [[[58, 14, 160], [70, 12, 214], [80, 6, 176], [100, 3, 92]], [[70, 12, 214], [78, 28, 90], [84, 40, 30]]], 6.2, { amp: 0.32, freq: 0.13, hollow: 0.6, seed: 3 });
      const ice = ramp('#cfdcea');
      const rock = rockMat({ rock: '#5e5752', rock2: '#4a4543', band: 8, dip: 0.2, snow: 60, cling: 0.27, scree: '#8f8982', floor: '#9b948a', floorTop: 6 });
      const glacier = (i: number, j: number) => Math.abs(j - 51 - Math.sin(i / 11) * 4) - 4;
      return { h: (i, j) => { const v = Math.max(ev(i, j), nu(i, j), lh(i, j)); const g = glacier(i, j); return v > 4 ? v : (g < 0 ? 5 * vn(i * 0.9, j * 0.9) + 3 : 0) + roll(i, j, 3); }, erode: 0.55, rough: 12, soft: 2.1,
        mat: (q) => { if (q.z < 14 && glacier(q.i, q.j) < 0) return ice; return rock(q); } };
    }
    case 'kazbek': {
      const m = massif(A, B0, [[[12, 34, 110], [30, 22, 190], [48, 12, 250], [66, 6, 170], [92, 2, 96]], [[48, 12, 250], [58, 30, 110]], [[30, 22, 190], [40, 34, 96]]], 4.8, { amp: 0.26, freq: 0.09, hollow: 0.6 });
      const hill = (i: number, j: number) => 76 * smooth(1.25, 0.2, len2((i - j + 22) / 46, (i + j - 96) / 34)) * (1 + fbm(i * 0.1, j * 0.1, 3) * 0.1);
      return { h: (i, j) => Math.max(m(i, j), hill(i, j) * front(i, j)) + roll(i, j), erode: 0.6, rough: 9, soft: 2, mat: rockMat({ rock: '#655c57', rock2: '#514a48', band: 0, snow: 118, cling: 0.42, scree: '#867c72', grass: '#6f9a4a', green: 104, wood: '#3f6b3c', woodTop: 26, floor: '#76a650', floorTop: 4 }) };
    }
    case 'ararat': {
      const h = (i: number, j: number) => Math.max(
        volcano(len2((i - j - 34) / 2.3, (i + j - 64) / 1.7), 206, 46, 1.55, 4, 0),
        volcano(len2((i - j + 38) / 2, (i + j - 62) / 1.7), 124, 24, 1.3, 1.5, 0));
      const mound = (i: number, j: number) => 17 * smooth(1.3, 0.75, len2((i - 74) / 17, (j - 60) / 12));
      const rock = rockMat({ rock: '#7a6a62', rock2: '#665852', band: 0, snow: 120, scree: '#94857a', grass: '#a39a62', green: 56, floor: '#8fa04e', floorTop: 6 });
      const vine = [ramp('#4f7d34'), ramp('#b59a63')];
      return { h: (i, j) => Math.max(h(i, j) * (1 + fbm(i * 0.07, j * 0.07, 3) * 0.1) * front(i, j), mound(i, j)) + roll(i, j, 1.5), erode: 0.6, rough: 5, soft: 1.9,
        mat: (q) => (q.z < 5 && q.i + q.j > 96 && len2((q.i - 74) / 17, (q.j - 60) / 12) > 1.2 ? vine[(q.j * 0.45 + 60) % 1 < 0.55 ? 0 : 1] : rock(q)) };
    }
    case 'halfdome': {
      const h = (i: number, j: number) => {
        const d = len2((i - 40) / 33, (j - 22) / 27);
        // the sheer north-west face: the dome cut off along one plane
        const dome0 = d < 1 ? 236 * Math.sqrt(1 - d * d) ** 0.8 : 0;
        const cut = smooth(1.6, 0, i - 0.35 * (j - 24) - 50);
        const wall = 96 * smooth(16, 5, i + j - 10 * Math.sin((i - j) / 13)) ;
        const cap = 150 * smooth(1, 0.45, len2((i - 2) / 20, (j - 58) / 20));
        const talus = 52 * clamp(1 - len2((i - 52) / 26, (j - 26) / 28)) ** 0.7;
        return Math.max(dome0 * cut, wall, cap, talus);
      };
      const river = (i: number, j: number) => Math.abs(j - 62 - Math.sin(i / 10) * 4) - 3.4;
      const rock = rockMat({ rock: '#b3aca2', rock2: '#a19a92', band: 0, scree: '#a8a294', wood: '#35603a', woodTop: 46, grass: '#7a9a50', green: 70, floor: '#7fa652', floorTop: 4 });
      const streak = ramp('#7f7a76');
      return { h: (i, j) => { const v = h(i, j) * front(i, j); return v > 3 ? v + roll(i, j) : Math.min(1.5 + roll(i, j, 1), river(i, j) * 1.2); }, rough: 2.5, soft: 1.5, water: { shallow: '#5f9a92', deep: '#2f6a78', d: 5, mirror: 0.3, glint: 0.5 },
        mat: (q) => { if (q.z > 60 && q.st > 0.5 && vn((q.i - q.j) * 0.8, q.z * 0.02) > 0.62) return streak; return rock(q); } };
    }
    case 'sugarloaf': {
      const h = (i: number, j: number) => {
        const nz = 1 + fbm(i * 0.1, j * 0.1, 3) * 0.08;
        const loaf = (ci: number, cj: number, ri: number, rj: number, H: number, e = 0.62) => H * Math.max(0, 1 - len2((i - ci) / ri, (j - cj) / rj) ** 2.2) ** e;
        return Math.max(loaf(70, 26, 17, 16, 212), loaf(34, 40, 20, 14, 88, 0.7), loaf(10, 8, 24, 20, 128, 1.1), loaf(46, 2, 26, 16, 80, 0.8)) * nz;
      };
      const land = (i: number, j: number) => 30 - len2(i * 0.62, j - 78) + fbm(i * 0.08, j * 0.08, 2) * 6;
      const sand = ramp('#ecdcae');
      const rock = rockMat({ rock: '#857b72', rock2: '#6f6761', band: 0, scree: '#3f6d3a', wood: '#3a6d38', woodTop: 58, grass: '#4d7f40', green: 92, floor: '#4d7f40', floorTop: 2 });
      const streak = ramp('#5d5650');
      return { h: (i, j) => { const v = h(i, j); return v > 1 ? v : Math.max(land(i, j) * 0.4, -Math.min(14, 2 + 20 * (1 - v)), h(i + 2, j + 2) > 0 || h(i - 2, j - 2) > 0 ? -1 : -9); }, rough: 4, soft: 1.4, water: SEA,
        mat: (q) => { if (q.z < 12 && land(q.i, q.j) > -1) return q.z > 5.5 ? ramp('#6f9a4c') : sand; if (q.z > 50 && q.st > 0.5 && vn((q.i - q.j) * 0.7, q.z * 0.02) > 0.66) return streak; return rock(q); } };
    }
    case 'towers': {
      const t = memo(A, B0, towers([[28, 34, 6, 188], [41, 22, 7, 226], [54, 11, 6, 196]], 4, 0.3));
      const base = massif(A, B0, [[[4, 56, 60], [22, 40, 96], [42, 24, 118], [62, 8, 104], [92, 2, 70]], [[84, 4, 120], [98, 6, 84]], [[2, 48, 128], [12, 50, 80]]], 3.6, { amp: 0.4, freq: 0.1, hollow: 0.5 });
      const lake = (i: number, j: number) => len2((i - 66) / 40, (j - 58) / 13) + fbm(i * 0.08, j * 0.08, 2) * 0.16 - 1;
      const rock = rockMat({ rock: '#6a625e', rock2: '#57504e', band: 7, dip: 0.1, snow: 74, scree: '#9a9088', grass: '#94924f', green: 26, floor: '#a39a56', floorTop: 5 });
      const gran = [ramp('#c4ad94'), ramp('#b09a84'), ramp('#4b4240')];
      return { h: (i, j) => { const v = Math.max(t(i, j), base(i, j)); const w = lake(i, j); return v > 5 && w > 0 ? v : w < 0.35 ? w * 26 : 4 + roll(i, j, 3); }, rough: 9, soft: 1.8, erode: 0, water: { shallow: '#7fd0c4', deep: '#2f9aa0', d: 14, mirror: 0.4, glint: 0.5 },
        mat: (q) => { if (t(q.i, q.j) > 60 && q.st > 0.45 && q.z > 96) { if (vn((q.i - q.j) * 1.1, q.z * 0.05) > 0.68) q.t -= 1.4; return q.z > 178 + q.n * 34 ? gran[2] : gran[q.n > 0.5 ? 1 : 0]; } return rock(q); } };
    }
    case 'penol': {
      const mono = (i: number, j: number) => 186 * Math.max(0, 1 - len2((i - 46) / 20, (j - 28) / 18) ** 2.6) ** 0.5;
      const isles = (i: number, j: number) => fbm(i * 0.055 + 2, j * 0.055 + 9, 3) * 44 - 2;
      const rock = rockMat({ rock: '#8f867c', rock2: '#7a726a', band: 0, wood: '#4c7c3c', woodTop: 22, grass: '#69a04a', green: 34, floor: '#69a04a', floorTop: 6, scree: '#69a04a' });
      const streak = ramp('#5f5853');
      return { h: (i, j) => Math.max(mono(i, j) * (1 + fbm(i * 0.08, j * 0.08, 2) * 0.04), 15 * smooth(30, 18, len2(i - 46, j - 28)), isles(i, j)), rough: 2, soft: 1.4, water: { shallow: '#5aa79a', deep: '#22667f', d: 9, mirror: 0.35, glint: 0.6 },
        mat: (q) => { if (q.z > 24 && vn((q.i - q.j) * 0.75, q.z * 0.02) > 0.62) return streak; return rock(q); } };
    }
    default: {
      const m = massif(A, B0, [[[8, 50, 96], [28, 30, 170], [44, 20, 230], [66, 8, 150], [96, 2, 90]], [[44, 20, 230], [54, 38, 100]], [[28, 30, 170], [32, 50, 70]]], 5, { hollow: 0.6 });
      return { h: (i, j) => m(i, j) + roll(i, j), erode: 0.6, rough: 10, soft: 2, mat: rockMat({ rock: '#77726c', snow: 104, wood: '#2f5a38', woodTop: 40, grass: '#76a050', green: 60, floor: '#6fa44e' }) };
    }
  }
}

function peakScene(p: Params): LandmarkSprite {
  const st = String(p.style ?? '');
  const fr = flag(p, 'smoke') || flag(p, 'lava') || st === 'bromo' ? 3 : flag(p, 'sea') || flag(p, 'aurora') || flag(p, 'cable') || st === 'huangshan' ? 2 : 1;
  return scene(PEAK_A, PEAK_B, { tall: PEAK_TALL[st] ?? 0.8, ...peakLand(st, p) }, (s) => {
    const { ctx, f, land } = s;
    const L = layer();
    const t0 = land.summit();
    const top = s.q(t0.i, t0.j, t0.z);
    const firs = (n: number, zmax: number, seed: number, c = '#28583a', h = 9, zmin = 2, snow = false) =>
      scatter(s, L, n, seed, (i, j, z, sl) => z > zmin && z < zmax && sl < 7 && vn(i * 0.12, j * 0.12) > 0.34, (x, y, k) => pine(ctx, x, y, h + (k % 4), c, snow));
    switch (st) {
      case 'ski': {
        firs(260, 74, 3, '#2a5038', 9, 4, true);
        walkers(s, L, 12, 5, 30, 20, 50, 34);
        const a = s.g(76, 58);
        L.add(200, () => cable(ctx, a.x, a.y - 16, top.x + 10, top.y + 14, f, '#c0392b'));
        L.add(126, () => house(s, 78, 48, 0, 18, 10, 20, '#d8c8a8', '#6b3a2c'));
        L.add(116, () => house(s, 44, 60, 0, 14, 10, 14, '#a8744c', '#5a3a2a'));
        break;
      }
      case 'spires': {
        const zug = p.k === 'zugspitze';
        firs(300, zug ? 40 : 42, 4, '#28563a', 9, 2, zug);
        const m = land.summit(18, 30, 34, 46);
        const pk = zug ? top : s.q(m.i, m.j, m.z);
        // the summit station with its needle
        L.add(60, () => {
          px(ctx, pk.x - 5, pk.y - 4, 11, 5, '#77706c');
          px(ctx, pk.x, pk.y - 4, 6, 5, '#a39b94');
          px(ctx, pk.x + 1, pk.y - 3, 4, 1, '#d8ecf5');
          px(ctx, pk.x, pk.y - 16, 1, 12, '#dfe6e9');
          px(ctx, pk.x, pk.y - 11, 1, 2, '#c0392b');
        });
        for (let k = 0; k < 6; k++) {
          const i = 66 + (k % 3) * 13;
          const j = 50 + (k > 2 ? 14 : 0) + (k % 2) * 3;
          L.add(i + j, () => house(s, i, j, 0, 9, 7, 9, k % 2 ? '#e9dfcb' : '#9a6a46', '#5a3d30', '#4a3a2e'));
        }
        const a = s.g(60, 62);
        L.add(200, () => cable(ctx, a.x, a.y - 10, pk.x, pk.y + 2, f));
        break;
      }
      case 'volcano': {
        if (p.lava) {
          // glowing streams running down the fall line from the crater
          for (let k = 0; k < 3; k++) {
            let i = t0.i + 3 + k * 1.6;
            let j = t0.j + 5 - k * 1.4;
            let last: Pt | undefined;
            for (let n = 0; n < 120 - k * 24; n++) {
              const e = 1.2;
              const di = land.raw(i - e, j) - land.raw(i + e, j);
              const dj = land.raw(i, j - e) - land.raw(i, j + e);
              const d = len2(di, dj) || 1;
              i += (di / d) * 0.45 + (h2(n >> 3, k) % 5 - 2) * 0.05;
              j += (dj / d) * 0.45;
              if (!land.seen(i, j)) continue;
              const c = s.g(i, j);
              const o = last ?? c;
              last = c;
              const w = 1.5 + vn(n * 0.12, k) * 2;
              line(ctx, o.x - w / 2 - 0.5, o.y, c.x - w / 2 - 0.5, c.y, '#5a1f16', w + 1);
              line(ctx, o.x - w / 2, o.y, c.x - w / 2, c.y, '#d8431c', w);
              line(ctx, o.x - 0.5, o.y, c.x - 0.5, c.y, (n + f * 3) % 7 < 3 ? '#ffe07a' : '#ff9330', w / 2);
            }
          }
          for (let k = 0; k < 14; k++) px(ctx, top.x - 8 + (h2(k, f) % 17), top.y - 2 - (h2(k, f, 2) % 16), 1, 1, k % 2 ? '#ffc04a' : '#ff6a2a');
        }
        if (flag(p, 'jungle')) scatter(s, L, 260, 8, (i, j, z, sl) => z > 2 && z < 80 && sl < 8, (x, y, k) => tree(ctx, x, y, 4 + (k % 3), ['#2a6a34', '#357a3a', '#4c8a40'][k % 3]));
        else if (p.k !== 'teide') scatter(s, L, 130, 9, (i, j, z, sl) => z < 40 && sl < 5 && vn(i * 0.1, j * 0.1) > 0.42, (x, y, k) => (k % 4 ? bush(ctx, x, y, 3, '#5f7a40') : pine(ctx, x, y, 12, '#3a5e38')));
        else scatter(s, L, 46, 9, (i, j, z) => z < 14, (x, y) => bush(ctx, x, y, 3, '#7f8a50'));
        break;
      }
      case 'three':
        scatter(s, L, 90, 6, (i, j, z) => z < 16 && i + j > 116 && vn(i * 0.1, j * 0.1) > 0.4, (x, y, k) => pine(ctx, x, y, 11 + (k % 4)));
        L.add(134, () => house(s, 74, 56, 1, 13, 9, 12, '#d6c6a6', '#8a3a2a')); // rifugio
        walkers(s, L, 5, 3, 50, 48, 40, 20);
        break;
      case 'pyramid': {
        firs(360, 34, 7, '#2a5638', 10);
        if (p.village) {
          for (let k = 0; k < 8; k++) {
            const i = 62 + (k % 4) * 13;
            const j = 50 + (k >> 2) * 14 + (k % 2) * 3;
            if (k !== 6) L.add(i + j, () => house(s, i, j, 0, 9, 7, 9, k % 3 ? '#7a5234' : '#e6dcc8', '#4e3a30', '#e8c878')); // dark larch chalets
          }
          const c = s.q(94, 66);
          L.add(160, () => {
            B(ctx, s.gx, s.gy, 90, 66, 0, 5, 5, 22, { top: '#f0eadc', left: '#b9b2a6', right: '#efe9dc' });
            poly(ctx, [[c.x - 7, c.y - 18], [c.x + 5, c.y - 18], [c.x - 1, c.y - 40]], '#4a4648');
            poly(ctx, [[c.x - 1, c.y - 18], [c.x + 5, c.y - 18], [c.x - 1, c.y - 40]], '#6a6466');
          });
        }
        break;
      }
      case 'kirkjufell': {
        if (p.aurora) aurora(ctx, f, 60, 420, 74, 0.55);
        // Kirkjufellsfoss: threads of water dropping over a dark lip into the pool
        for (let k = 0; k < 4; k++) {
          const c = s.q(66 + k * 4.4, 58 - k * 1.2);
          L.add(124 + k, () => {
            px(ctx, c.x - 5, c.y - 9, 11, 11, '#3f3a36');
            px(ctx, c.x - 5, c.y - 10, 11, 1.5, '#8f9c52');
            waterfallStrip(ctx, c.x - 2, c.y - 9, 5 - (k % 2), 12, f + k);
          });
        }
        scatter(s, L, 30, 5, (i, j, z) => z < 8 && z > 1 && i + j > 100, (x, y) => rocks(ctx, x, y, 4, 2, '#6a635a'));
        break;
      }
      case 'kili': {
        scatter(s, L, 16, 8, (i, j, z) => z < 7 && i + j > 100, (x, y, k) => acacia(ctx, x, y, 11 + (k % 3) * 3));
        scatter(s, L, 60, 9, (i, j, z) => z < 6 && i + j > 80, (x, y) => bush(ctx, x, y, 2, '#8f8a48'));
        if (p.elephants) for (let k = 0; k < 5; k++) on(s, L, 58 + k * 9, 58 + (k % 2) * 6, (x, y) => beast(ctx, x, y, 'elephant', k === 4 ? -1 : 1));
        break;
      }
      case 'table': {
        // the tablecloth: cloud lying along the front rim and dissolving as it rolls down the cliffs
        const lip = 172 * PEAK_TALL.table;
        const rim: number[] = [];
        for (let d = -30; d < 74; d += 0.25) {
          let e = 100;
          while (e > 30 && land.raw((e + d) / 2, (e - d) / 2) < lip) e -= 0.5;
          rim.push(e > Math.abs(d) && e > 30 ? s.g((e + d) / 2, (e - d) / 2).y : NaN);
        }
        const rimOk = rim.map((y, k) => (y === y ? k : -1)).filter((k) => k >= 0);
        const k0 = rimOk[0];
        const k1 = rimOk[rimOk.length - 1];
        const cx = s.q(0, 30).x;
        const cloud = new Dots(cx - 10, s.gy - 150, 230, 190);
        for (let k = k0 - 26; k <= k1 + 26; k++) {
          // the cloud bridges the gullies in the rim
          let y = 0;
          let n = 0;
          for (let m = -22; m <= 22; m += 2) { const v = rim[clamp(k + m, k0, k1)]; if (v === v) { y += v; n++; } }
          if (!n) continue;
          y /= n;
          const x = cx + k * FINE;
          const end = smooth(-26, 24, k - k0) * smooth(-26, 24, k1 - k);
          const up = 9 + 13 * vn(x * 0.05 + f * 0.3, 3);
          const down = 12 + 40 * vn(x * 0.04 + 4, 8 + f * 0.25) ** 1.3;
          for (let v = -up; v < down; v += FINE) {
            const e = v < 0 ? 1 - (v / up) ** 2 : (1 - v / down) ** 0.8;
            const puff = (px0: number, py0: number) => fbm(px0 * 0.075 + 9, py0 * 0.1 - f * 0.25, 4);
            const q = puff(x, y + v);
            const g = smooth(0.05, 1, e * end * 1.15 + q * 0.75 - 0.12);
            if (g < 0.04) continue;
            // billows: bright toward the sun, blue-grey underneath
            const lit = (q - puff(x + 2.5, y + v - 3)) * 2.6 + 0.62 - Math.max(0, v / down) * 0.35;
            cloud.px(x, y + v, FINE, FINE, lit > 0.8 ? '#fbfcfd' : lit > 0.58 ? '#eef2f6' : lit > 0.36 ? '#dee5ec' : lit > 0.14 ? '#ced8e2' : '#bfcbd8', g * 0.88);
          }
        }
        cloud.draw(ctx);
        scatter(s, L, 110, 7, (i, j, z, sl) => z > 1 && z < 36 && sl < 6 && i + j > 84, (x, y, k) => tree(ctx, x, y, 3 + (k % 2), k % 2 ? '#4a7038' : '#5a8040'));
        for (let k = 0; k < 14; k++) {
          const i = 48 + (k % 7) * 11;
          const j = 48 + (k > 6 ? 16 : 0) + (k % 2) * 3;
          L.add(i + j, () => house(s, i, j, 0, 7, 6, 7 + (k % 3) * 3, ['#efe8dc', '#e4d2b4', '#dbe2e4'][k % 3], '#a8543a'));
        }
        const a = s.g(80, 46);
        L.add(200, () => cable(ctx, a.x, a.y - 4, top.x + 20, top.y + 14, f));
        break;
      }
      case 'huangshan': {
        scatter(s, L, 420, 4, (i, j, z, sl) => z > 60 && sl < 16, (x, y, k) => cloudPine(ctx, x, y, 4 + (k % 3), k));
        L.run();
        L.clear();
        mist(ctx, f, 24, 90, 210, 330, 150);
        break;
      }
      case 'fuji': {
        scatter(s, L, 200, 5, (i, j, z, sl) => z > 5 && z < 34 && sl < 5 && i + j > 88, (x, y, k) => (p.sakura && k % 5 === 0 ? tree(ctx, x, y, 5, '#eeb4c6') : tree(ctx, x, y, 4 + (k % 2), k % 2 ? '#3f6b3c' : '#4f7c44')));
        if (p.pagoda) on(s, L, 21, 62, (x, y) => pagoda(ctx, x, y));
        if (p.sakura) scatter(s, L, 60, 21, (i, j, z) => z < 6 && i + j > 112 && vn(i * 0.09, j * 0.09) > 0.4, (x, y, k) => tree(ctx, x, y, 7 + (k % 3), ['#f2b3c6', '#f7cbd8', '#ea9db6'][k % 3]));
        break;
      }
      case 'crater': {
        if (!p.surf)
          for (let k = 0; k < 9; k++) {
            const i = 68 + (k % 5) * 11;
            const j = 26 + (k > 4 ? 12 : 0) - (k % 5) * 5 + 10;
            if (land.raw(i + 4, j + 4) > 1.5 && land.raw(i, j) < 12) L.add(i + j, () => house(s, i, j, 2, 7, 6, 6, '#f0ebe0', k % 2 ? '#c8623a' : '#3f7ca8'));
          }
        else {
          scatter(s, L, 40, 3, (i, j, z) => z > 2 && z < 9 && i + j > 100, (x, y, k) => palm(ctx, x, y, 16 + (k % 3) * 3, k % 2 ? 4 : -4));
          for (let k = 0; k < 6; k++) {
            const c = s.q(24 + k * 15, 77 - k * 3);
            L.add(180, () => {
              px(ctx, c.x - 4, c.y - 1 + (f % 2), 8, 1, k % 2 ? '#f1c40f' : '#ff7675');
              folk(ctx, c.x, c.y - 1 + (f % 2), k);
            });
          }
        }
        scatter(s, L, 90, 6, (i, j, z, sl) => z > 2 && z < 40 && sl < 5 && i + j > 90, (x, y) => bush(ctx, x, y, 3, p.surf ? '#7f8a4a' : '#4f8a3c'));
        break;
      }
      case 'bromo': {
        const sm = s.g(78, 4);
        plume(ctx, sm.x, sm.y, f, 26, 7, '#9a9690', '#c4c0b8');
        for (let k = 0; k < 6; k++)
          on(s, L, 74 + k * 7, 62 + (k % 2) * 4, (x, y) => {
            beast(ctx, x, y, 'cow', 1);
            folk(ctx, x, y - 5, k);
          });
        break;
      }
      case 'everest': {
        // the jet stream tears a banner of snow off the summit
        for (let k = 0; k < 150; k++) {
          const u = (h2(k, 6) % 100) / 100;
          px(ctx, top.x + u * 58 + ((f * 3) % 4), top.y - 1 - u * 5 + (h2(k, 7) % 100) / 100 * (2 + u * 13) - u * 4, 2.5 - u, FINE, k % 3 ? '#ffffff' : '#cddbe8');
        }
        for (let k = 0; k < 11; k++) on(s, L, 58 + (k % 6) * 11, 60 + (k > 5 ? 11 : 0) + (k % 2) * 3, (x, y) => tent(ctx, x, y, k % 3 ? '#e8902a' : '#edc22e', 5));
        scatter(s, L, 40, 8, (i, j, z) => z < 9 && i + j > 112, (x, y) => rocks(ctx, x, y, 4, 2, '#857f78'));
        walkers(s, L, 5, 2, 50, 56, 60, 20);
        if (p.flags) {
          const a = s.q(50, 72);
          const b = s.q(100, 58);
          L.add(180, () => {
            // a stone chorten with strings of prayer flags
            rocks(ctx, a.x, a.y - 2, 9, 4, '#8f887e');
            px(ctx, a.x, a.y - 26, 1, 24, '#5d4037');
            px(ctx, b.x, b.y - 22, 1, 22, '#5d4037');
            prayerFlags(ctx, a.x, a.y - 25, b.x, b.y - 22, f);
            prayerFlags(ctx, a.x, a.y - 25, a.x - 46, a.y - 8, f);
          });
        }
        break;
      }
      case 'kazbek': {
        firs(120, 24, 5, '#2f5e3a', 11);
        if (p.church) {
          const c = land.summit(18, 48, 50, 72);
          on(s, L, c.i, c.j, (x, y) => {
            church(ctx, x + 6, y + 3, 'stone');
            px(ctx, x - 20, y - 11, 4, 13, '#7f7464');
            px(ctx, x - 16, y - 11, 4, 13, '#a89a84');
            cone(ctx, x - 16, y - 11, 5, 7, '#7a6e5c');
          });
        }
        break;
      }
      case 'ararat': {
        if (p.church)
          on(s, L, 74, 60, (x, y) => {
            // Khor Virap: a walled monastery on its low hill
            for (let k = 0; k <= 60; k += FINE) px(ctx, x - 36 + k, y - 12 + Math.abs(k - 30) * -0.18 + 5, FINE, 10, (h2(R(k * 2) >> 2, 3) % 5 ? '#a08c6c' : '#8f7c60'));
            church(ctx, x, y - 3, 'stone');
            for (let k = 0; k <= 72; k += FINE)
              for (let h = 0; h < 10; h += FINE) px(ctx, x - 36 + k, y + 8 - Math.abs(k - 36) * 0.22 - h, FINE, FINE, (R(h * 2) % 4 === 0 || (R(k * 2) + (R(h) % 4) * 3) % 7 === 0) ? shade(k > 36 ? '#c2ae8a' : '#9a8768', 0.86) : k > 36 ? '#c2ae8a' : '#9a8768');
            px(ctx, x + 6, y + 1, 4, 6, '#4a3826');
          });
        scatter(s, L, 26, 4, (i, j, z) => z < 5 && i + j > 88 && i + j < 104, (x, y, k) => tree(ctx, x, y, 4 + (k % 2), '#5a7f3c'));
        break;
      }
      case 'halfdome':
        scatter(s, L, 420, 4, (i, j, z, sl) => z > 1 && z < 60 && sl < 6 && vn(i * 0.1, j * 0.1) > 0.3, (x, y, k) => pine(ctx, x, y, 12 + (k % 5) * 2, k % 2 ? '#244f33' : '#2f6040'));
        break;
      case 'sugarloaf': {
        const cv = land.summit(0, 0, 26, 22);
        const c = s.g(cv.i, cv.j);
        // Christ the Redeemer on Corcovado
        px(ctx, c.x - 1.5, c.y - 3, 3, 3, '#8a857c');
        px(ctx, c.x - 1, c.y - 13, 2, 10, '#eceae2');
        px(ctx, c.x - 1, c.y - 13, 1, 10, '#bcb8ae');
        px(ctx, c.x - 6, c.y - 11, 12, 1.5, '#eceae2');
        const u = land.summit(26, 34, 44, 46);
        const uu = s.g(u.i, u.j);
        L.add(110, () => {
          cable(ctx, uu.x, uu.y - 3, top.x - 2, top.y - 3, f);
          const sh = s.g(16, 68);
          cable(ctx, sh.x, sh.y - 6, uu.x - 2, uu.y - 3, f + 1);
          for (const q of [uu, top]) {
            px(ctx, q.x - 5, q.y - 4, 5, 4, '#8f959a');
            px(ctx, q.x, q.y - 4, 5, 4, '#dfe4e6');
          }
        });
        for (let k = 0; k < 5; k++) {
          const b = s.q(66 + k * 12, 60 - (k % 2) * 10);
          L.add(b.y - s.gy, () => boat(ctx, b.x, b.y, 'sail', f));
        }
        scatter(s, L, 40, 4, (i, j, z) => z > 4 && z < 14 && i + j > 74 && i < 40, (x, y, k) => (k % 3 ? tree(ctx, x, y, 4, '#3f7a3c') : palm(ctx, x, y, 14, 3)));
        break;
      }
      case 'towers':
        scatter(s, L, 60, 4, (i, j, z) => z > 1 && z < 8 && i + j > 96, (x, y, k) => bush(ctx, x, y, 3, k % 3 ? '#8a8a48' : '#a86a3a'));
        for (let k = 0; k < 4; k++) on(s, L, 90 + k * 8, 34 + (k % 2) * 6, (x, y) => beast(ctx, x, y, 'guanaco'));
        break;
      case 'penol': {
        const c = s.g(60, 40);
        // 700 steps zigzag up the one crack in the rock
        const x0 = 54;
        for (let z = 14; z < 172; z += 1) {
          const e = land.summit(46, 28, 46, 28);
          const t = z / e.z;
          const out = 1 - t ** 2;
          const i = x0 - 8 + 11 * out ** 0.36;
          const j = 28 + 10 * out ** 0.36;
          const b = s.q(i, j);
          const zig = Math.abs(((z / 9) % 2) - 1) * 14 - 7;
          px(ctx, b.x + zig - 1, b.y - z, 2, 1, '#f2ece0');
          if (z % 2 === 0) px(ctx, b.x + zig + 1, b.y - z, 1, 1, '#8a8278');
        }
        px(ctx, top.x - 4, top.y - 9, 5, 10, '#b8a890');
        px(ctx, top.x + 1, top.y - 9, 5, 10, '#e4d6bc');
        px(ctx, top.x - 5, top.y - 11, 12, 2, '#a85038');
        L.add(1, () => void c);
        scatter(s, L, 170, 5, (i, j, z) => z > 1.5 && z < 24, (x, y, k) => tree(ctx, x, y, 3 + (k % 3), k % 2 ? '#3f7a38' : '#5a9446'));
        for (let k = 0; k < 8; k++) {
          const b = s.q(20 + k * 13, 74 - (k % 3) * 9);
          if (land.raw(20 + k * 13, 74 - (k % 3) * 9) < -2 && k % 2) L.add(b.y - s.gy, () => boat(ctx, b.x, b.y, 'sail', f));
        }
        break;
      }
      default:
        firs(240, 40, 9);
    }
    if (p.smoke && st !== 'bromo') plume(ctx, top.x - 2, top.y + 3, f, 74, 11, '#8a8682', '#b4b0aa');
    if (st === 'bromo') {
      const c = s.g(58, 24, -4);
      plume(ctx, c.x, c.y, f, 84, 15, '#d4d0ca', '#f2f0ec');
    }
    L.run();
  }, fr, 3);
}
// ---------------------------------------------------------------- beach

function umbrella(ctx: C2, x: number, y: number, c: string) {
  ell(ctx, x + 2, y, 5, 1.5, 'rgba(60,40,20,0.25)');
  px(ctx, x, y - 9, FINE, 9, '#d8d2c4');
  for (let k = -5; k < 5; k += FINE) {
    const t = (k + 0.25) / 5;
    const h = 4 * Math.sqrt(1 - t * t);
    const g = Math.floor((Math.asin(t) / Math.PI + 0.5) * 8) % 2;
    px(ctx, x + k, y - 9.5 - h, FINE, h + 0.5, sideShade(g ? c : '#f4f0e6', t));
    px(ctx, x + k, y - 9.5, FINE, FINE, sideShade(shade(g ? c : '#f4f0e6', 0.8), t));
  }
}
export const UMB = ['#c8483c', '#3a86b8', '#e0b23a', '#3f9c6a', '#d0577e'];
/** A lounger with a towel next to an umbrella. */
function lounger(ctx: C2, x: number, y: number, c: string) {
  poly(ctx, [[x, y - 1.5], [x + 6, y + 1.5], [x + 4, y + 2.5], [x - 2, y - 0.5]], '#efe9dc');
  poly(ctx, [[x + 0.5, y - 1.5], [x + 3, y - 0.2], [x + 1, y + 0.8], [x - 1.5, y - 0.5]], c);
}
function stilts(s: Sc, i: number, j: number, a: number, b: number, z: number) {
  for (const [di, dj] of [[0, b], [a / 2, b], [a, b], [a, b / 2], [a, 0]] as [number, number][]) {
    const q = s.q(i + di, j + dj);
    px(s.ctx, q.x - 0.5, q.y - z, 1, z, '#5d4636');
    px(s.ctx, q.x, q.y - z, FINE, z, '#86684e');
  }
}
/** Building with real floors: glazed bays, balcony lines and a parapet. Kept as a stamp. */
function block(s: Sc, i: number, j: number, a: number, b: number, h: number, wall: string, glass = '#5f7f96', bay = 2.5, fl = 6, z = 0) {
  const q = s.q(i, j, z);
  const w = 2 * (a + b) + 4;
  stamp(s.ctx, `bk${a},${b},${h}${wall}${glass}${bay}${fl}`, q.x, q.y, w, a + b + h + 4, 2 * b + 2, h + 2, (c) => {
    const gx = 2 * b + 2;
    const gy = h + 2;
    B(c, gx, gy, 0, 0, 0, a, b, h, { top: shade(wall, 0.92), left: shade(wall, 0.72), right: wall });
    const face = (lit: number, len: number) => (u: number, v: number) => {
      const y = v % fl;
      const k = u % bay;
      if (v > h - 2) return v > h - 1 ? shade(wall, lit * 1.12) : shade(wall, lit * 0.8);
      if (y < 0.8) return shade(wall, lit * (y < 0.5 ? 0.78 : 1.12));
      if (y > 1.4 && y < fl - 1 && k > bay * 0.24 && k < bay * 0.86 && u > 0.7 && u < len - 0.7) {
        const g = h2(Math.floor(u / bay), Math.floor(v / fl), a) % 7;
        if (y > fl - 1.7) return shade(glass, lit * 0.6);
        return g === 0 ? shade('#e8d9a8', lit) : shade(glass, lit * (g < 3 ? 1.18 : y < 2.6 ? 0.8 : 0.96));
      }
      return null;
    };
    paintY(c, gx, gy, b, 0, a, 0, h, face(0.72, a));
    paintX(c, gx, gy, a, 0, b, 0, h, face(1, b));
    if (a > 5) B(c, gx, gy, a * 0.3, b * 0.3, h, a * 0.3, b * 0.35, 3, shade(wall, 0.86));
  });
}
/** Rounded boulders [i, j, radius, height] lying on the ground. */
export const boulders = (list: readonly (readonly [number, number, number, number])[]) => {
  const who = nearby(list, (n) => list[n][2]);
  return (i: number, j: number) => {
    let v = -1e9;
    const c = who(i, j);
    for (let m = 0; m < c.length; m++) {
      const e = list[c[m]];
      const di = i - e[0];
      const dj = j - e[1];
      const d = (di * di + dj * dj) / (e[2] * e[2]);
      if (d < 1) v = Math.max(v, e[3] * (1 - d * d) ** 0.6);
    }
    return v;
  };
};
/** Wind-rippled sand. */
export function sandMat(c: string, ripple = 0.5): Mat {
  const r = [ramp(c), ramp(shade(c, 0.94)), ramp(shade(c, 1.08))];
  const wet = ramp(shade(c, 0.76));
  return (q) => {
    if (q.z < 0.7) return wet;
    const w = Math.sin((q.i * 0.9 + q.j * 2.3 + fbm(q.i * 0.1, q.j * 0.1, 2) * 5) * 1.9);
    if (w > 0.75) q.t += ripple;
    else if (w < -0.8) q.t -= ripple;
    if (q.m > 0.95) q.t += 1;
    return r[q.n > 0.62 ? 2 : q.n < 0.36 ? 1 : 0];
  };
}

const TROPIC = { shallow: '#8ce6d6', deep: '#1a78a8', d: 17, surf: 0.8, mirror: 0.12, glint: 0.6 };
function beachLand(st: string, p: Params): LandOpts {
  const A = 128;
  const B0 = 80;
  const wob = (k: number) => Math.sin(k / 14) * 4 + Math.sin(k / 5) * 1.2 + fbm(k * 0.12, 4, 2) * 3;
  /** Plain beach: sea at the back, sand rising gently toward the viewer. */
  const strand = (base: number, dune = 0) => (i: number, j: number) => {
    const d = j - base - wob(i);
    return d < 0 ? d * 0.55 : Math.min(3, d * 0.3) + dune * smooth(6, 30, d) * Math.max(0, fbm(i * 0.07 + 5, j * 0.07, 3) + 0.35);
  };
  const green = (rock: string, wood: string, top: number, grass = '#6f8f48') => rockMat({ rock, band: 0, wood, woodTop: top, grass, green: top + 40, floor: grass, floorTop: 2 });
  switch (st) {
    case 'lagoon': {
      if (p.k === 'ksamil') {
        const isles: [number, number, number][] = [[24, 22, 13], [62, 12, 15], [98, 26, 12]];
        const wood = green('#cfc6b0', '#3f6b3a', 30);
        const sand = sandMat('#f1e6cc');
        return { h: (i, j) => {
          let v = strand(52)(i, j);
          for (const [ci, cj, r] of isles) {
            const d = len2(i - ci, (j - cj) * 1.25) / (r * (1 + fbm(i * 0.1, j * 0.1, 2) * 0.4));
            v = Math.max(v, d < 1 ? 1.5 + 22 * smooth(0.95, 0.3, d) : -(d - 1) * 9);
          }
          return v;
        }, rough: 3, tall: 0.9, water: { ...TROPIC, d: 15 }, mat: (q) => (q.z > 4 && q.j < 46 ? wood(q) : sand(q)) };
      }
      // Oludeniz: the sand spit bending between the open sea and the still lagoon, under Babadag
      const hill = massif(A, B0, [[[0, 62, 70], [5, 42, 140], [12, 20, 226], [28, 4, 184], [50, 0, 80]], [[12, 20, 226], [24, 28, 70]]], 6.8, { amp: 0.32, freq: 0.09, hollow: 0.55, inset: 6 });
      const spit = (i: number, j: number) => crest(i, j, [[14, 50, 9], [40, 34, 8], [72, 30, 7], [100, 38, 4.5], [110, 48, 2]], 1.05);
      const lagoon = (i: number, j: number) => Math.min(4.5, (j - 68 - Math.sin(i / 11) * 3 - smooth(96, 124, i) * 14) * 0.5);
      const wood = green('#a59a88', '#3c6638', 100, '#6d8a4a');
      const sand = sandMat('#efe0b8');
      return { h: (i, j) => { const m = hill(i, j); const v = Math.max(spit(i, j), lagoon(i, j)); return Math.max(m > 2 ? m : -9, clamp(v, j > 36 + Math.max(0, i - 72) * 0.3 && i < 108 ? -4.4 : -9, 4)); }, erode: 0.5, rough: 7, soft: 1.7, tall: 0.78,
        water: { ...TROPIC, deep: '#17679c', d: 9 }, mat: (q) => (q.z > 4.4 ? wood(q) : sand(q)) };
    }
    case 'dunes':
      return { h: (i, j) => { const v = strand(30, 26)(i, j); return v > 2 ? 2 + (v - 2) * inset(i, j, A, B0, 12) : v; }, water: { ...TROPIC, shallow: '#7fd2cc', deep: '#216a9c', surf: 1, rollers: true }, soft: 1, mat: (() => {
        const sand = sandMat('#e6cf9c', 0.8);
        const scrub = ramp('#8f9058');
        return (q: Parameters<Mat>[0]) => (q.z > 6 && q.m > 0.72 && q.n > 0.55 ? scrub : sand(q));
      })() };
    case 'salda':
      return { h: (i, j) => strand(38)(i, j) + (j > 60 ? smooth(60, 80, j) * 5 : 0), water: { shallow: '#b8f0ea', deep: '#1f7fa8', d: 18, surf: 0.4, glint: 0.5 }, mat: (() => {
        const white = sandMat('#f0eee6', 0.4);
        const grass = groundMat('#a3a066', '#8a9658', '#b0a878');
        return (q: Parameters<Mat>[0]) => (q.j > 66 + q.n * 6 ? grass(q) : white(q));
      })() };
    case 'cove': {
      const navagio = !!p.wreck;
      // sheer pale cliffs round a pocket of white pebbles, open to the sea on the right
      const wall = (i: number, j: number) => {
        const w = fbm(i * 0.09, j * 0.09, 3) * 6;
        const d = Math.min(i - 15 + Math.sin(j / 9) * 3, j - 13 - Math.max(0, i - 70) * -0.16 + Math.sin(i / 10) * 3) + w;
        const H = navagio ? 172 - i * 0.55 - Math.max(0, j - 40) * 0.6 : 128 - i * 0.45 - Math.max(0, j - 30) * 0.9;
        return d < 0 ? H + 6 * vn(i * 0.2, j * 0.2) : d < 3 ? H * (1 - (d / 3) ** 0.8) : -1e9;
      };
      const shore = (i: number, j: number) => navagio ? (j * 0.62 - i * 0.55 + 21 + Math.sin(i / 7) * 2) * 0.35 : (30 - len2((i - 24) * 0.7, j - 50)) * 0.3;
      const rock = rockMat(navagio ? { rock: '#d9d0bd', rock2: '#c4b89f', band: 11, dip: 0.12, scree: '#e4dccb', grass: '#7f8f4e', green: 400 } : { rock: '#b5a48c', rock2: '#9c8a74', band: 9, dip: 0.2, scree: '#c8b89c', wood: '#4a6c3e', woodTop: 400 });
      const peb = sandMat(navagio ? '#f3efe4' : '#e9dcbc', 0.3);
      return { h: (i, j) => Math.max(wall(i, j), clamp(shore(i, j), -9, 3)), sharp: true, rough: 5, soft: 1.1, tall: 0.92, water: { shallow: '#7fe4dc', deep: '#1470ac', d: 9, surf: 0.7, mirror: 0.25, glint: 0.6 },
        mat: (q) => (q.z < 3.4 ? peb(q) : rock(q)) };
    }
    case 'granite': {
      const pen = flag(p, 'penguins');
      const list: [number, number, number, number][] = [];
      for (let k = 0; k < (pen ? 30 : 26); k++) {
        const i = h2(k, 31) % 126;
        const r = 3 + (h2(k, 33) % 70) / 10;
        list.push([i, 34 + wob(i) - 11 + (h2(k, 32) % 26), r * 0.8, r * (pen ? 1.4 : 1.9)]);
      }
      if (!pen) for (const q of [[8, 26, 12, 48], [20, 22, 9, 36], [13, 40, 9, 26], [28, 32, 6, 18], [106, 24, 11, 42], [118, 32, 10, 34], [96, 34, 7, 20], [112, 46, 6, 15]] as [number, number, number, number][]) list.push(q);
      const b = memo(A, B0, boulders(list));
      const land = memo(A, B0, strand(34));
      const rock = pen ? '#a39b90' : '#b59f94';
      const rk = [ramp(rock), ramp(shade(rock, 0.88)), ramp(shade(rock, 1.1)), ramp(shade(rock, 0.66))];
      const sand = sandMat(pen ? '#eadfc6' : '#f3e4cc');
      const grass = groundMat('#5f8a42', '#4f7a3a', '#74984e');
      return { h: (i, j) => Math.max(b(i, j), land(i, j)), sharp: true, rough: 1.5, soft: 0.9, water: pen ? { shallow: '#79c4bf', deep: '#1f6690', d: 14, surf: 0.9, glint: 0.7 } : TROPIC,
        mat: (q) => {
          if (b(q.i, q.j) >= land(q.i, q.j) - 0.6 && q.z > 0.8) {
            // granite weathered into vertical runnels, dark where the tide reaches
            const v = vn((q.i - q.j) * 0.8, q.z * 0.04 + q.i * 0.1);
            if (q.z < 2) return rk[3];
            if (v > 0.68) q.t -= 1.6;
            return rk[q.n > 0.6 ? 2 : q.n < 0.4 ? 1 : 0];
          }
          return q.j > 72 + q.n * 5 ? grass(q) : sand(q);
        } };
    }
    case 'pink': {
      const balos = p.k === 'balos';
      const hill = balos
        ? massif(A, B0, [[[30, 14, 60], [46, 8, 128], [66, 4, 116], [84, 2, 40]]], 6, { amp: 0.35, freq: 0.1, hollow: 0.5 })
        : massif(A, B0, [[[4, 78, 50], [8, 60, 96], [6, 40, 120], [12, 18, 90], [22, 4, 60]], [[8, 60, 96], [24, 66, 24]], [[6, 40, 120], [24, 44, 26]]], 5, { amp: 0.4, freq: 0.1, inset: 4 });
      const bars = (i: number, j: number) => fbm(i * 0.045 + 11, j * 0.06, 3) * 9 + (j - 48) * 0.09;
      const rock = rockMat(balos ? { rock: '#a38a70', rock2: '#8a7460', band: 8, dip: 0.15, scree: '#b59c80', grass: '#8f8a58', green: 90 } : { rock: '#9a8260', rock2: '#80694e', band: 0, scree: '#b09a6c', grass: '#b0a05a', green: 300, wood: '#6f7a44', woodTop: 24 });
      const sand = sandMat(balos ? '#f4e4d6' : '#f0c0b4');
      return { h: (i, j) => { const m = hill(i, j); return m > 3 ? m : balos ? clamp(bars(i, j), -6, 3) : strand(34)(i, j); }, erode: 0.6, rough: 7, soft: 1.5, tall: 0.8, water: { ...TROPIC, d: balos ? 8 : 15, surf: balos ? 0.25 : 0.8 },
        mat: (q) => (q.z > 3.6 ? rock(q) : sand(q)) };
    }
    case 'villas':
    case 'pigs':
    case 'reef': {
      const [ci, cj, ri, rj] = st === 'villas' ? [20, 62, 20, 14] : st === 'pigs' ? [32, 60, 34, 17] : [82, 50, 13, 7];
      const mt = p.mountain ? massif(A, B0, [[[0, 38, 50], [8, 22, 120], [16, 12, 180], [26, 8, 166], [44, 2, 80]], [[16, 12, 180], [30, 24, 60]], [[8, 22, 120], [14, 38, 40]]], 5.6, { amp: 0.34, freq: 0.12, hollow: 0.8 }) : null;
      const palmy = green('#6b6658', '#3a7038', 150, '#5f9448');
      const sand = sandMat('#f6ead0', 0.4);
      const heart = (i: number, j: number) => {
        // the heart-shaped reef, facing the viewer
        const x = (i - 34 - (j - 34)) / 23;
        const y = -(i - 34 + (j - 34)) / 21 + 0.15;
        return (x * x + y * y - 1) ** 3 - x * x * y * y * y;
      };
      return {
        h: (i, j) => {
          const d = len2((i - ci) / ri, (j - cj) / rj) + fbm(i * 0.08, j * 0.08, 2) * 0.25;
          let v = d < 1 ? Math.min(3.4, (1 - d) * 12) : Math.max(-16, -(d - 1) * (st === 'reef' ? 14 : 8));
          if (mt) v = Math.max(v, mt(i, j) > 2 ? mt(i, j) : 6 * (1 - len2((i - 14) / 34, (j - 16) / 28)) * 1.4);
          if (st === 'reef') {
            const q = heart(i, j);
            if (q < 0) v = Math.max(v, q > -0.34 ? -1.4 : -8);
            else v = Math.max(v, -4 - 13 * smooth(0.36, 0.6, vn(i * 0.06, j * 0.06 + 3)));
          } else v = Math.max(v, -5 - 8 * smooth(0.3, 0.65, vn(i * 0.04 + 9, j * 0.05)));
          return v;
        },
        rough: mt ? 8 : 0, soft: 1.6, erode: mt ? 0.7 : 0, tall: mt ? 0.66 : 1,
        water: { shallow: '#a4efdf', deep: st === 'reef' ? '#125f9c' : '#2aa3bd', d: 13, surf: st === 'reef' ? 0.3 : 0.4, glint: 0.5 },
        bed: (i, j, d) => {
          const h = vn(i * 0.55, j * 0.55);
          if (st === 'reef') return (heart(i, j) < 0 && heart(i, j) > -0.34) ? (h > 0.5 ? '#7a8f5a' : '#a08a58') : d < 11 && h > 0.62 ? (h > 0.72 ? '#8a7f56' : '#5f8a78') : null;
          return h > 0.8 && d > 3 ? '#3d8f92' : null;
        },
        mat: (q) => (mt && q.z > 5 ? palmy(q) : sand(q)) };
    }
    case 'galapagos': {
      const land = strand(34);
      const lava = groundMat('#4a423e', '#3a3533', '#5a504a');
      const scrub = groundMat('#8f8a58', '#7a7a4a', '#a39a6a');
      return { h: (i, j) => { const d = land(i, j); return d > 0 ? d + ridged(i * 0.12, j * 0.12, 3) * 5 - 1.6 : d + ridged(i * 0.14, j * 0.14, 3) * 3; }, sharp: true, soft: 0.8, water: { shallow: '#4fb0a8', deep: '#1c5c84', d: 12, surf: 0.9, glint: 0.7 }, mat: (q) => (q.j > 58 + q.n * 14 ? scrub(q) : lava(q)) };
    }
    case 'copacabana': {
      const hill = towers([[116, 5, 11, 104], [100, 2, 8, 56]], 2.2, 0.2);
      const land = strand(34);
      const rock = green('#81776e', '#41703c', 40);
      const sand = sandMat('#efdfb6');
      return { h: (i, j) => (hill(i, j) > 2 ? hill(i, j) : land(i, j)), rough: 2, water: { ...TROPIC, shallow: '#72cfc4', deep: '#1f6a9e', surf: 1, rollers: true }, mat: (q) => (q.i > 88 && q.j < 20 ? rock(q) : sand(q)) };
    }
    case 'bondi':
    case 'miami': {
      const land = strand(st === 'miami' ? 30 : 36);
      const sand = sandMat('#f0e0ba');
      const lawn = groundMat('#7aa552', '#6a9548');
      const head = (i: number, j: number) => (st === 'bondi' ? 14 * smooth(26, 20, i + Math.sin(j / 5) * 2) * smooth(48, 42, j) * smooth(18, 24, j) : 0);
      const rock = rockMat({ rock: '#b89c78', rock2: '#9a8060', band: 4, grass: '#86a054', green: 99 });
      return { h: (i, j) => Math.max(head(i, j) || -99, land(i, j)), rough: 3, water: { ...TROPIC, shallow: '#7ad6cc', deep: '#1f70a4', surf: 1, rollers: st === 'bondi' }, mat: (q) => (q.i < 28 && q.j < 48 && q.z > 3.2 ? rock(q) : q.j > (st === 'miami' ? 61 : 63) ? lawn(q) : sand(q)) };
    }
    default:
      return { h: strand(34), water: TROPIC, mat: sandMat('#ecd9a6') };
  }
}

function beachScene(p: Params): LandmarkSprite {
  const st = String(p.style ?? '');
  return scene(128, 80, beachLand(st, p), (s) => {
    const { ctx, f, land } = s;
    const L = layer();
    const dry = (i: number, j: number) => land.raw(i, j) > 1;
    /** The first dry step in front of the sea. */
    const shore = (i: number) => {
      let j = 0;
      while (j < 78 && land.raw(i, j) < 0.6) j++;
      return j;
    };
    const parasols = (n: number, j0: number, dj: number) => {
      for (let k = 0; k < n; k++) {
        const i = 6 + (k * 118) / n;
        const j = j0 + (k % 3) * dj;
        if (dry(i, j) && land.at(i, j) < 6) on(s, L, i, j, (x, y) => {
          lounger(ctx, x + 5, y + 2, UMB[(k + 2) % 5]);
          umbrella(ctx, x, y, UMB[k % 5]);
        });
      }
    };
    const palms = (pts: [number, number][], h = 24) => pts.forEach(([i, j], k) => dry(i, j) && on(s, L, i, j, (x, y) => palm(ctx, x, y, h + (k % 3) * 4, k % 2 ? 6 : -5)));
    switch (st) {
      case 'lagoon': {
        if (p.k === 'ksamil') {
          scatter(s, L, 260, 5, (i, j, z) => j < 46 && z > 5, (x, y, k) => tree(ctx, x, y, 4 + (k % 3), ['#3f6b38', '#4f7c40', '#35603a'][k % 3]));
          for (let k = 0; k < 3; k++) L.add(80 + k * 30, () => boat(ctx, s.q(40 + k * 28, 38).x, s.q(40 + k * 28, 38).y, 'sail', f));
        } else {
          scatter(s, L, 420, 3, (i, j, z, sl) => z > 5 && z < 74 && sl < 7, (x, y, k) => (k % 3 ? pine(ctx, x, y, 8 + (k % 4), '#355f38') : tree(ctx, x, y, 3 + (k % 2), '#476f3c')));
          scatter(s, L, 40, 6, (i, j, z) => j > 72 && z > 2, (x, y, k) => pine(ctx, x, y, 13 + (k % 4), '#3a6a3a'));
          for (let k = 0; k < 4; k++) L.add(130, () => boat(ctx, s.q(46 + k * 14, 50 + (k % 2) * 6).x, s.q(46 + k * 14, 50 + (k % 2) * 6).y, 'kayak', f, UMB[k % 5]));
          for (let k = 0; k < 9; k++) {
            const i = 40 + k * 7;
            let j = 24;
            while (j < 50 && land.raw(i, j) < 2.4) j++;
            if (land.at(i, j) > 5) continue;
            on(s, L, i, j, (x, y) => umbrella(ctx, x, y, UMB[k % 5]));
          }
        }
        parasols(10, 72, 2);
        break;
      }
      case 'dunes': {
        if (p.ruins)
          on(s, L, 12, 54, (x, y) => {
            // Lycian Patara half swallowed by the sand: a broken colonnade
            for (let k = 0; k < 6; k++) {
              const h = [22, 22, 22, 9, 15, 6][k];
              cyl(ctx, x - 26 + k * 11, y - 6 + k * 4, 2, h, '#d9cdb2', '#efe6d0');
              if (h > 20) px(ctx, x - 29 + k * 11, y - 8 + k * 4 - h, 6, 2, '#e4d9c0');
            }
            poly(ctx, [[x - 30, y - 34], [x - 2, y - 23], [x - 2, y - 19], [x - 30, y - 30]], '#c8bca0');
            poly(ctx, [[x - 30, y - 35], [x - 2, y - 24], [x - 2, y - 23], [x - 30, y - 34]], '#efe6d0');
          });
        if (p.turtle)
          for (let k = 0; k < 5; k++) {
            const i = 30 + k * 18;
            const j = shore(i) + 4;
            on(s, L, i, j, (x, y) => {
              for (let t = 0; t < 12; t++) for (const d of [-1, 1.5]) px(ctx, x - 3 - t * 1.4 + d, y + t * 0.7, 0.5, 0.5, '#b89c68'); // crawl marks
              beast(ctx, x, y, 'turtle');
              px(ctx, x + 10, y - 6, FINE, 6, '#8a5a30');
              px(ctx, x + 10, y - 6, 3, 2, '#c8483c');
            });
          }
        scatter(s, L, 60, 7, (i, j, z) => j > 50 && z > 6, (x, y) => bush(ctx, x, y, 2, '#8a9450'));
        break;
      }
      case 'salda':
        scatter(s, L, 90, 7, (i, j) => j > 67, (x, y, k) => pine(ctx, x, y, 15 + (k % 4) * 3, '#3a6238'));
        parasols(6, 52, 3);
        walkers(s, L, 8, 4, 10, 44, 110, 14);
        break;
      case 'cove': {
        if (p.wreck) on(s, L, 38, 50, (x, y) => boat(ctx, x, y, 'wreck'));
        else parasols(8, 48, 5);
        for (let k = 0; k < 3; k++) {
          const c = s.q(74 + k * 16, 34 + (k % 2) * 12);
          L.add(c.y - s.gy, () => boat(ctx, c.x, c.y, 'sail', f));
        }
        walkers(s, L, 16, 3, 16, 30, 60, 48);
        break;
      }
      case 'granite': {
        if (p.palms) {
          palms([[8, 74], [24, 70], [42, 75], [60, 71], [78, 75], [96, 71], [116, 74]], 26);
          scatter(s, L, 50, 4, (i, j) => j > 72, (x, y) => bush(ctx, x, y, 4, '#3f7a38'));
        }
        if (p.penguins) {
          scatter(s, L, 70, 34, (i, j, z, sl) => j < 70 && z > 1 && sl < 1.5, (x, y, k) => beast(ctx, x, y, 'penguin', k % 2 ? 1 : -1));
          scatter(s, L, 40, 5, (i, j) => j > 72, (x, y) => bush(ctx, x, y, 3, '#5a7f40'));
        }
        break;
      }
      case 'pink': {
        if (p.dragon) for (let k = 0; k < 2; k++) on(s, L, 60 + k * 32, 56 + k * 8, (x, y) => beast(ctx, x, y, 'dragon', k ? -1 : 1));
        scatter(s, L, 40, 4, (i, j, z, sl) => z > 5 && z < 60 && sl < 5, (x, y) => bush(ctx, x, y, 3, '#7f8a48'));
        if (p.k === 'balos') walkers(s, L, 14, 5, 10, 40, 110, 36);
        else scatter(s, L, 30, 6, (i, j) => j > 70, (x, y, k) => (k % 4 ? bush(ctx, x, y, 3, '#6f8a44') : tree(ctx, x, y, 6, '#5a7f3c')));
        break;
      }
      case 'villas':
      case 'pigs':
      case 'reef': {
        if (st === 'reef') {
          palms([[80, 50], [86, 52]], 14);
          scatter(s, L, 40, 3, (i, j, z) => z > 1.6, (x, y) => bush(ctx, x, y, 3, '#4f8a40'));
          const b = s.q(108, 36);
          L.add(b.y - s.gy, () => boat(ctx, b.x, b.y, 'ship', f));
          break;
        }
        palms([[14, 58], [20, 66], [10, 66], [26, 60], [18, 72]], 24);
        scatter(s, L, 60, 8, (i, j, z) => j > 46 && z > 2.8 && i < 56, (x, y) => bush(ctx, x, y, 3, '#4f9444'));
        if (p.mountain) scatter(s, L, 160, 9, (i, j, z, sl) => j < 46 && z > 2 && z < 40 && sl < 6, (x, y, k) => (k % 3 ? tree(ctx, x, y, 4, '#3f7a3a') : palm(ctx, x, y, 12, 2)));
        if (st === 'villas') {
          // the jetty and its row of thatched water villas
          const path = (n: number) => [34 + n, 58 - n * 0.24 - Math.sin(n / 24) * 9] as const;
          L.add(72, () => {
            for (let n = 0; n < 88; n += 0.5) {
              const [i, j] = path(n);
              const q = s.q(i, j, 4);
              if (n % 4 === 0) px(ctx, q.x, q.y, 1, 4, '#5d4636');
              px(ctx, q.x - 2.5, q.y, 5, 1, n % 1 ? '#b08a62' : '#96724e');
            }
          });
          for (let n = 0; n < 11; n++) {
            const [pi, pj] = path(6 + n * 8);
            const i = pi - 3;
            const j = pj + (n % 2 ? -11 : 5);
            L.add(n % 2 ? i + j : i + j + 20, () => villa(s, i, j));
          }
        } else {
          for (let k = 0; k < 8; k++) {
            const i = 30 + (h2(k, 41) % 34);
            const j = 48 + (h2(k, 42) % 20);
            on(s, L, i, j, (x, y) => beast(ctx, x, y + (dry(i, j) ? 0 : 1.5), 'pig', k % 2 ? 1 : -1));
          }
          const b = s.q(88, 40);
          L.add(b.y - s.gy, () => boat(ctx, b.x, b.y, 'longtail', f));
        }
        break;
      }
      case 'miami': {
        const pastel = ['#f0c4cc', '#b4ddcc', '#f5d2a8', '#bcd6ea', '#f3e6b4', '#d6c2e4'];
        for (let k = 0; k < 7; k++) {
          const i = 2 + k * 18;
          const h = 26 + (h2(k, 51) % 4) * 6;
          L.add(i + 78, () => {
            // Art Deco hotel: three part front, eyebrows over the windows and a neon fin
            block(s, i, 70, 15, 9, h, pastel[k % 6], '#6f9db0', 2.5, 6);
            block(s, i + 5.5, 70, 4, 9.6, h + 5, shade(pastel[k % 6], 1.35), '#4f8296', 4, 50);
            const n = s.q(i + 7.5, 79.6, h + 5);
            px(ctx, n.x - 0.5, n.y - 9, 2, 10, k % 2 ? '#d8488a' : '#34a8c4');
            px(ctx, n.x + 0.5, n.y - 9, FINE, 10, '#ffffff');
          });
        }
        palms([[5, 63], [20, 65], [36, 63], [52, 65], [68, 63], [84, 65], [100, 63], [116, 65]], 26);
        L.add(100, () => {
          // the candy-coloured lifeguard tower
          stilts(s, 58, 38, 5, 5, 7);
          B(ctx, s.gx, s.gy, 57, 37, 7, 7, 7, 1, '#f3efe6');
          B(ctx, s.gx, s.gy, 58, 38, 8, 5, 5, 6, { top: '#e8788a', left: '#3f9f98', right: '#63c8bc' });
          roofX(ctx, s.gx, s.gy, 57, 37, 14, 7, 7, 3, '#e8788a');
        });
        parasols(12, 44, 5);
        walkers(s, L, 14, 7, 6, 38, 116, 20);
        break;
      }
      case 'galapagos': {
        for (let k = 0; k < 7; k++)
          on(s, L, 8 + k * 19, 66 + (k % 3) * 5, (x, y) => {
            // tree-sized prickly pears with orange bark
            for (let t = 0; t < 14; t += FINE) {
              px(ctx, x - 1.5, y - t, 1.5, FINE, '#7a4a30');
              px(ctx, x, y - t, 1.5, FINE, R(t) % 3 ? '#b8744a' : '#96593a');
            }
            for (let m = 0; m < 9; m++) {
              const a = x - 7 + (h2(m, k) % 15);
              const b = y - 14 - (h2(m, k, 2) % 9);
              ell(ctx, a, b, 2.5, 3, '#4f7a3c');
              ell(ctx, a + 0.5, b - 0.5, 1.8, 2.2, '#7aa050');
            }
          });
        for (let k = 0; k < 5; k++) on(s, L, 26 + k * 19, 54 + (k % 2) * 8, (x, y) => beast(ctx, x, y, 'tortoise', k % 2 ? 1 : -1));
        for (let k = 0; k < 6; k++) on(s, L, 10 + k * 20, shore(10 + k * 20) + 2, (x, y) => beast(ctx, x, y, 'sealion', k % 2 ? 1 : -1));
        for (let k = 0; k < 14; k++) {
          const i = 8 + k * 8;
          on(s, L, i, shore(i) + 5 + (k % 3) * 2, (x, y) => {
            // marine iguanas basking
            px(ctx, x - 3, y - 1.5, 5, 1, '#2f2c2b');
            px(ctx, x - 2, y - 2, 3, FINE, '#5a504a');
            px(ctx, x + 2, y - 2, 1.5, 1, '#3f3a38');
            px(ctx, x - 6, y - 1, 3, FINE, '#2f2c2b');
          });
        }
        break;
      }
      case 'copacabana': {
        // the black and white wave mosaic of the promenade
        const o = s.q(0, 78, 3);
        const dots = new Dots(o.x - 1, o.y - 16, 290, 146);
        for (let i = 0; i < 128; i += 0.25)
          for (let j = 62; j < 78; j += 0.25) {
            const q = s.q(i, j, 3);
            const v = (((j - 62 + Math.sin(i / 2.6) * 1.1) % 2.6) + 2.6) % 2.6;
            dots.px(q.x - 0.5, q.y, 1, FINE, j < 71.5 ? (v < 1.3 ? '#efebe0' : '#3c3a3c') : j < 72 ? '#c8c2b6' : '#5c6066');
          }
        dots.draw(ctx);
        for (let k = 0; k < 4; k++) {
          const i = 1 + k * 14;
          L.add(i + 82, () => block(s, i, 72, 13, 8, 28 + (h2(k, 61) % 6) * 6, ['#e6dfd2', '#d8dfe2', '#efe6d2', '#d9cdbd'][k % 4], '#5f7f96', 2.2, 5.5));
        }
        parasols(18, 40, 6);
        walkers(s, L, 26, 6, 4, 38, 120, 23);
        palms([[66, 61], [82, 61], [98, 61], [114, 61]], 20);
        break;
      }
      case 'bondi': {
        // the Icebergs pool on its rock shelf, waves breaking at the wall
        L.add(60, () => {
          B(ctx, s.gx, s.gy, 5, 27, 13, 19, 15, 4, { top: '#e8e4da', left: '#b0aca2', right: '#d8d4ca' });
          for (let i = 6.5; i < 22.5; i += 0.25)
            for (let j = 28.5; j < 40.5; j += 0.25) {
              const q = s.q(i, j, 17);
              px(ctx, q.x - 0.5, q.y, 1, FINE, (j - 28.5) % 2.4 < 0.3 ? '#1f7f9c' : vn(i * 0.9 + f, j * 1.4) > 0.72 ? '#d4f4f6' : '#48bccb');
            }
        });
        for (const k of [50, 66]) on(s, L, k, 44, (x, y) => {
          px(ctx, x, y - 12, FINE, 12, '#c8c2b4');
          px(ctx, x + 0.5, y - 12, 5, 2, '#c8382c');
          px(ctx, x + 0.5, y - 10, 5, 2, '#edc22e');
        });
        for (let k = 0; k < 6; k++) {
          const c = s.q(36 + k * 15, 20 + (k % 2) * 6);
          L.add(c.y - s.gy, () => {
            px(ctx, c.x - 4, c.y + (f % 2), 8, 1, k % 2 ? '#f4f0e6' : '#edc22e');
            folk(ctx, c.x, c.y + (f % 2), k);
          });
        }
        L.add(150, () => {
          house(s, 46, 68, 2, 34, 9, 11, '#efe2c8', '#b04a38');
          house(s, 58, 66, 2, 10, 12, 16, '#f3ead6', '#b04a38');
        });
        parasols(9, 47, 4);
        walkers(s, L, 24, 8, 24, 38, 100, 24);
        break;
      }
      default:
        parasols(10, 50, 6);
        walkers(s, L, 16, 9, 6, 40, 116, 30);
    }
    if (p.palms && st !== 'granite' && st !== 'pigs' && st !== 'miami') palms([[6, 74], [28, 74], [50, 74], [72, 74], [94, 74], [116, 74]], 26);
    if (p.paraglide) for (let k = 0; k < 5; k++) paraglider(ctx, 150 + k * 52 + ((f * 4 + k * 3) % 8), 76 + (h2(k, 4) % 84) + (f % 2), UMB[(k + 2) % 5]);
    L.run();
  }, 3, 3);
}
/** Overwater bungalow: stilts, a deck with steps to the lagoon, timber walls and a shaggy thatched roof. */
function villa(s: Sc, i: number, j: number) {
  const { ctx, gx, gy } = s;
  stilts(s, i, j, 7, 7, 4);
  B(ctx, gx, gy, i, j, 4, 7, 7, 1, '#b8936a');
  B(ctx, gx, gy, i + 0.8, j + 0.8, 5, 5.4, 5.4, 5, { top: '#b98f64', left: '#7d5a3e', right: '#a87f58' });
  const a = s.q(i + 6.2, j + 3.5, 6);
  px(ctx, a.x - 2, a.y - 3, 2, 3, '#d8eef0');
  const b = s.q(i + 3.5, j + 6.2, 6);
  px(ctx, b.x - 1, b.y - 3, 2, 3, '#a8ccd0');
  hipRoof(ctx, gx, gy, i, j, 10, 7, 7, 9, '#c4a566');
}
/** Pyramid roof in shaggy thatch. */
export function hipRoof(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, c: string) {
  const t = P(gx, gy, i + a / 2, j + b / 2, z + h);
  const l = P(gx, gy, i, j + b, z);
  const m = P(gx, gy, i + a, j + b, z);
  const r = P(gx, gy, i + a, j, z);
  poly(ctx, [[t.x, t.y], [l.x, l.y + 1], [m.x, m.y + 1]], shade(c, 0.72));
  poly(ctx, [[t.x, t.y], [m.x, m.y + 1], [r.x, r.y + 1]], c);
  for (let k = 1; k < 6; k++) {
    const u = k / 6;
    line(ctx, t.x + (l.x - t.x) * u, t.y + (l.y - t.y) * u, t.x + (m.x - t.x) * u, t.y + (m.y - t.y) * u, shade(c, 0.6), FINE);
    line(ctx, t.x + (m.x - t.x) * u, t.y + (m.y - t.y) * u, t.x + (r.x - t.x) * u, t.y + (r.y - t.y) * u, shade(c, 0.86), FINE);
  }
}

// ---------------------------------------------------------------- lake

function nessie(ctx: C2, x: number, y: number, f: number) {
  const up = f % 2;
  for (const [dx, r] of [[-16, 2.5], [-9, 3.5], [-2, 4]] as [number, number][])
    for (let u = -r; u < r; u += FINE) {
      const h = Math.sqrt(1 - (u / r) ** 2) * r;
      px(ctx, x + dx + u, y - h, FINE, h, u > r * 0.2 ? '#6f8060' : '#4a5a44');
      px(ctx, x + dx + u, y - h, FINE, FINE, '#a3b28e');
    }
  for (let t = 0; t < 13; t += FINE) {
    const nx = x + 4 + Math.sin(t * 0.24) * 2.4;
    px(ctx, nx, y - t - up, 2.5 - t * 0.07, FINE, '#5a6a50');
    px(ctx, nx + 1.6 - t * 0.05, y - t - up, FINE, FINE, '#74836a');
  }
  px(ctx, x + 4, y - 15 - up, 5, 2, '#617156');
  px(ctx, x + 4, y - 15 - up, 4, FINE, '#7d8c70');
  px(ctx, x + 6, y - 14.5 - up, FINE, FINE, '#e8e4c0');
  for (let k = -22; k < 14; k += 2) px(ctx, x + k + (f % 2), y + (k % 4 ? 0.5 : 1.5), 1.5, FINE, '#b8cad2');
}
/** Steam curling off warm water. */
function steam(ctx: C2, x: number, y: number, f: number, n = 6, w = 60) {
  for (let k = 0; k < n; k++) {
    const sx = x - w / 2 + (h2(k, 71) % w);
    const sy = y + ((h2(k, 72) % w) - w / 2) * 0.32;
    for (let m = 0; m < 22; m += FINE) {
      const u = m / 22;
      const r = 1 + u * 4;
      const cx = sx + Math.sin(m * 0.26 + k + f * 1.6) * (0.6 + u * 3);
      if (vn(m * 0.4 + f, k * 3) < 0.35 + u * 0.3) continue;
      px(ctx, cx - r / 2, sy - m - ((f * 2) % 5), r, FINE, `rgba(255,255,255,${(0.42 * (1 - u)).toFixed(2)})`);
    }
  }
}

const LK_A = 128;
const LK_B = 84;
const STILL = { shallow: '#6fb3a4', deep: '#1f5a78', d: 11, surf: 0, mirror: 0.55, glint: 0.4 };
/** A lake bowl: negative inside an uneven oval, a gentle bank outside. */
/** Remembers a wandering line j(i) on quarter steps. */
const line1 = (a: number, fn: (i: number) => number) => {
  const v = new Float32Array(4 * a + 9);
  for (let k = 0; k < v.length; k++) v[k] = fn(k / 4);
  return (i: number) => v[clamp(Math.round(i * 4), 0, v.length - 1)];
};
const bowl = (ci: number, cj: number, ri: number, rj: number, wob = 0.22, deep = 12) => (i: number, j: number) => {
  const d = len2((i - ci) / ri, (j - cj) / rj) + fbm(i * 0.055 + ci, j * 0.055 + cj, 3) * wob - 1;
  return d < 0 ? Math.max(-deep, d * deep * 1.8) : Math.min(5, d * 26);
};
/** Hills along both back edges of the room. */
const backdrop = (H: number, w: number, o: { seed?: number; amp?: number; freq?: number } = {}) => (i: number, j: number) => {
  const { seed = 0, amp = 0.7, freq = 0.035 } = o;
  // the two walls meet in a round bay, not a square corner
  const c = 34;
  const e = (i < c && j < c ? c - len2(c - i, c - j) : Math.min(i, j)) + fbm(i * 0.07 + seed, j * 0.07, 2) * 5;
  const along = i - j;
  const top = H * (1 - amp / 2 + amp * vn(along * freq + seed + 9, seed)) * smooth(0, 16, 124 - i) * smooth(0, 14, 82 - j);
  return top * clamp(1 - e / w) ** 1.25;
};
function lakeLand(st: string, p: Params): LandOpts {
  switch (st) {
    case 'island': {
      const akd = p.k === 'akdamar';
      const bled = p.church === 'bled';
      const isle = (i: number, j: number) => {
        const d = len2((i - 64) / (akd ? 19 : 15), (j - 44) / (akd ? 13 : 10.5)) * (1 + fbm(i * 0.12, j * 0.12, 2) * 0.35);
        return d < 1 ? (akd ? 15 : 8) * smooth(1, 0.62, d) + 1 + (akd ? 24 * smooth(20, 4, len2(i - 50, j - 38)) : 0) : -(d - 1) * 14;
      };
      if (p.k === 'kaneo') {
        // St John at Kaneo stands on a cliff above Lake Ohrid
        const cliff = (i: number, j: number) => {
          const d = len2((i - 40) * 0.9, (j - 34) * 1.15) + fbm(i * 0.12, j * 0.12, 3) * 7;
          return Math.max(58 * smooth(25, 19, d), Math.max(44 * smooth(20, 6, i + fbm(i * 0.1, j * 0.1, 2) * 5) * smooth(70, 40, j), 38 * smooth(16, 4, j) * smooth(80, 40, i)));
        };
        return { h: (i, j) => { const v = cliff(i, j); return v > 1.5 ? v : -2 - Math.min(10, Math.max(0, i + j * 0.6 - 60) * 0.2); }, sharp: true, rough: 7, soft: 1.2, water: { ...STILL, shallow: '#5fb0b4', deep: '#1d5f94', surf: 0.3 },
          mat: rockMat({ rock: '#b3a58e', rock2: '#978872', band: 6, dip: 0.2, scree: '#c4b69e', grass: '#7f9a50', green: 400, wood: '#4a7040', woodTop: 20 }) };
      }
      const hills = backdrop(bled ? 122 : 78, 34, { seed: akd ? 4 : 2, amp: 0.8, freq: 0.045 });
      const peaks = bled ? massif(LK_A, LK_B, [[[14, 4, 120], [34, 2, 176], [56, 1, 130]], [[2, 20, 96], [2, 46, 70]]], 8, { amp: 0.4, freq: 0.12, hollow: 0.7 }) : () => 0;
      const lk = bowl(66, 48, 66, 38, 0.16);
      return { h: (i, j) => { const w = lk(i, j); const v = Math.max(hills(i, j), peaks(i, j)); return Math.max(isle(i, j), w < 1 && v < 6 ? w : Math.max(w, v)); }, erode: 0.7, rough: 7, soft: 1.8, tall: 0.86, water: { ...STILL, shallow: akd ? '#7cc8c0' : '#6fb8a0', deep: akd ? '#1f6f9e' : '#1f6474' },
        mat: rockMat(akd ? { rock: '#a08a74', rock2: '#8a7462', band: 0, snow: 74, cling: 0.44, scree: '#b39e86', grass: '#a59c64', green: 80, floor: '#8f9a58', floorTop: 4 } : { rock: '#8f8a80', rock2: '#7a756e', band: 8, dip: 0.2, snow: 104, cling: 0.42, scree: '#aaa497', wood: '#2f5f3c', woodTop: 88, grass: '#6f9a4c', green: 104, floor: '#6fa04c', floorTop: 4 }) };
    }
    case 'mountain': {
      const can = flag(p, 'canoes');
      const m = can
        ? massif(LK_A, LK_B, [[[2, 60, 90], [4, 44, 168], [8, 30, 140], [10, 16, 206], [18, 8, 166], [26, 4, 214], [38, 3, 160], [50, 1, 206], [62, 1, 150], [74, 1, 186], [90, 1, 110], [110, 0, 60]]], 9, { amp: 0.46, freq: 0.14, hollow: 0.55, warp: 3, inset: 6 })
        : backdrop(p.k === 'abant' ? 62 : 128, p.k === 'abant' ? 30 : 36, { seed: p.k === 'abant' ? 6 : 1, amp: 0.55, freq: 0.05 });
      const lk = can ? bowl(66, 44, 56, 24, 0.3) : p.k === 'uzungol' ? bowl(62, 42, 44, 17, 0.2) : bowl(66, 46, 52, 24, 0.3);
      return { h: (i, j) => { const w = lk(i, j); const v = m(i, j); return w < 0 ? (v > 24 ? v - 24 : w) : Math.max(w, v) + roll(i, j); }, erode: 0.8, rough: can ? 11 : 6, soft: can ? 2 : 1.7, tall: 0.86,
        water: can ? { ...STILL, shallow: '#7fe0d8', deep: '#1f9fb8', d: 10, mirror: 0.42 } : { ...STILL, shallow: '#6fae90', deep: '#23635e' },
        mat: rockMat(can ? { rock: '#857c74', rock2: '#6c6560', band: 8, dip: 0.28, snow: 122, cling: 0.38, scree: '#a59c90', wood: '#2c5638', woodTop: 34, grass: '#6f9048', green: 40, floor: '#7f9a56', floorTop: 5 } : { rock: '#7d7a70', band: 0, wood: '#2c6038', woodTop: 128, grass: '#6fa04c', green: 160, floor: '#74a850', floorTop: 5 }) };
    }
    case 'loch': {
      const m = backdrop(74, 34, { seed: 3, amp: 0.7, freq: 0.03 });
      const knoll = (i: number, j: number) => -9 + 25 * smooth(1.25, 0.6, len2((i - 34) / 25, (j - 68) / 14) + fbm(i * 0.1, j * 0.1, 2) * 0.2);
      const lk = bowl(70, 42, 70, 27, 0.2);
      return { h: (i, j) => { const w = lk(i, j); const v = m(i, j); const k = knoll(i, j); return Math.max(k, w < 0 && v < 14 ? w : Math.max(w, v)) + (w > 0 ? roll(i, j) : 0); }, erode: 0.8, rough: 6, soft: 1.7, tall: 0.82, water: { ...STILL, shallow: '#4f6a70', deep: '#22384a', mirror: 0.4, glint: 0.7 },
        mat: rockMat({ rock: '#76706a', band: 0, grass: '#7d7f52', green: 400, scree: '#8a7a78', wood: '#4a6640', woodTop: 26, floor: '#6f9048', floorTop: 17 }) };
    }
    case 'salt': {
      const m = backdrop(68, 30, { seed: 8, amp: 0.5, freq: 0.04 });
      const lk = bowl(66, 42, 68, 32, 0.18, 14);
      const rock = rockMat({ rock: '#b8906c', rock2: '#9f7858', band: 9, dip: 0.08, scree: '#c9a680', floor: '#d6c09a', floorTop: 5 });
      const salt = ramp('#f4f1ea');
      return { h: (i, j) => { const w = lk(i, j); const v = m(i, j); return w < 0 && v < 10 ? w + (w > -5 ? Math.max(0, vn(i * 0.5, j * 0.5) - 0.62) * 9 : 0) : Math.max(w, v); }, erode: 1.2, rough: 7, soft: 1.5, tall: 0.86, water: { shallow: '#a8e0d8', deep: '#2f86a8', d: 11, surf: 0.3, mirror: 0.3, glint: 0.4 },
        bed: (i, j, d) => (d < 5 && vn(i * 0.5, j * 0.5) > 0.5 ? '#eef0ea' : null), mat: (q) => (q.z < 1.2 + q.n * 2.4 ? salt : rock(q)) };
    }
    case 'oasis': {
      const t = (i: number, j: number) => {
        const w = fbm(i * 0.12, j * 0.12, 3) * 5;
        return Math.max(mesa(len2((i - 16) / 1.3, (j - 10) * 1.1) + w, 9, 74, 0.5, 11, 2), mesa(len2(i - 48, (j - 5) * 1.2) + w, 5, 46, 0.5, 10, 2));
      };
      const lk = bowl(72, 50, 38, 19, 0.25);
      const dunesH = (i: number, j: number) => 14 * Math.max(0, fbm(i * 0.05 + 2, j * 0.07, 2) + 0.1) * smooth(1.3, 2, len2((i - 72) / 38, (j - 50) / 19));
      const rock = rockMat({ rock: '#c9a878', rock2: '#b08e62', band: 7, scree: '#d8b98a', floor: '#e2c890', floorTop: 9 });
      const sand = sandMat('#e4cb94', 0.6);
      const grass = groundMat('#7f9a4a', '#6a8a40', '#98a258');
      return { h: (i, j) => { const w = lk(i, j); return w < 0 ? w : Math.max(Math.min(w, 2.2) + dunesH(i, j), t(i, j)); }, rough: 6, soft: 1.2, water: { ...STILL, shallow: '#5fb8a4', deep: '#1f7484' },
        mat: (q) => { const d = len2((q.i - 72) / 38, (q.j - 50) / 19); return t(q.i, q.j) > 3 ? rock(q) : d < 1.32 + (q.n - 0.5) * 0.4 ? grass(q) : sand(q); } };
    }
    case 'pink':
      return { h: (i, j) => { const w = bowl(60, 40, 62, 32, 0.2, 10)(i, j); return w < 0 ? w : Math.min(3, w); }, water: { shallow: '#f2b8b8', deep: '#cf6f8c', d: 9, surf: 0.4, mirror: 0.1, glint: 0.6 }, mat: (() => {
        const sand = sandMat('#e8d2a8', 0.4);
        const crust = ramp('#f3ece2');
        return (q: Parameters<Mat>[0]) => (q.z < 1.4 + q.n ? crust : sand(q));
      })() };
    case 'frozen': {
      const m = backdrop(66, 26, { seed: 5, amp: 0.6, freq: 0.05 });
      // clear black ice, milky patches and long pressure cracks; hummocks of broken slabs near the shore
      const ice = [ramp('#5f9fb8'), ramp('#83bccd'), ramp('#3f7f9e'), ramp('#e4f2f7')];
      const rock = rockMat({ rock: '#8a7f74', rock2: '#74695f', band: 0, snow: 16, cling: 0.4, scree: '#a39688', floor: '#eef4f8', floorTop: 4 });
      const on0 = (i: number, j: number) => m(i, j) < 1.5;
      return { h: (i, j) => { const v = m(i, j); return v > 1.5 ? v : 0.4 + (Math.abs(j - 58 - Math.sin(i / 9) * 5) < 3 ? Math.max(0, ridged(i * 0.35, j * 0.35, 2) - 0.45) * 26 : 0); }, sharp: false, rough: 6, soft: 1.5, erode: 0.7,
        mat: (q) => {
          if (!on0(q.i, q.j)) return rock(q);
          if (q.z > 2) return ice[q.m > 0.5 ? 1 : 3];
          const c1 = Math.abs(vn(q.i * 0.09, q.j * 0.09) - 0.5);
          const c2 = Math.abs(vn(q.i * 0.2 + 30, q.j * 0.2 + 9) - 0.5);
          if (c1 < 0.007 || c2 < 0.008) { q.t += 2; return ice[3]; }
          if (c1 < 0.014) q.t += 1;
          if (q.m > 0.965) return ice[3]; // trapped bubbles
          if (vn(q.i * 0.05 + 3, q.j * 0.07) > 0.7) return ice[3];
          return ice[q.n > 0.6 ? 1 : q.n < 0.4 ? 2 : 0];
        } };
    }
    case 'hot': {
      const lk = (i: number, j: number) => bowl(64, 46, 54, 27, 0.55, 8)(i, j);
      const lava = groundMat('#3e3a3a', '#322f30', '#4a4644');
      const moss = ramp('#6f7a50');
      const silica = ramp('#dfe9ea');
      return { h: (i, j) => { const w = lk(i, j); const r = ridged(i * 0.13, j * 0.13, 3); return w < 0 ? w : 0.8 + Math.min(1, w / 3) * (2 + r * 11); }, sharp: true, soft: 0.8, water: { shallow: '#d4eff0', deep: '#7fcbd6', d: 6, mirror: 0.08, glint: 0.35 },
        mat: (q) => (lk(q.i, q.j) < 0.5 + q.n ? silica : q.n > 0.62 && q.st < 0.5 ? moss : lava(q)) };
    }
    case 'terraces': {
      const jungle = flag(p, 'jungle');
      const autumn = flag(p, 'autumn');
      const era = p.k === 'erawanFalls';
      const N = 7;
      // each pool is dammed by its own scalloped rim of travertine
      const lvl = (i: number, j: number) => {
        const d = j + i * 0.1 + Math.sin(i / 9) * 4 + fbm(i * 0.09, j * 0.05, 2) * 7;
        return clamp((92 - d) / 11.5, 0, N + 0.5);
      };
      const bank = (i: number) => Math.max(smooth(15, 7, i + 0), smooth(113, 121, i));
      return {
        h: (i, j) => {
          const v = lvl(i, j);
          const k = Math.min(N, Math.floor(v));
          const u = v - k;
          const b = k === N ? 0.7 : bank(i + fbm(i * 0.1, j * 0.1, 2) * 8);
          return k * 14 + (u > 0.86 ? 1.8 : 0) + b * (9 + vn(i * 0.3, j * 0.3) * 6) + 1;
        },
        sharp: true, soft: 0.9, rough: 1,
        mat: (() => {
          const w = jungle ? ['#9fe4dc', '#6fd0cc', '#48b4b8'] : ['#7fd8cc', '#46b8b4', '#2a8f98'];
          const wr = w.map(ramp);
          const calc = [ramp('#d9cfb4'), ramp('#b9a884'), ramp(era ? '#cbbd9c' : '#8f9a5c')];
          const land = autumn ? groundMat('#8a8a44', '#b07a34', '#7f8f48') : groundMat('#4f8240', '#3f7038', '#649448');
          return (q: Parameters<Mat>[0]) => {
            const v = lvl(q.i, q.j);
            const u = v - Math.floor(v);
            if (v >= N || bank(q.i + fbm(q.i * 0.1, q.j * 0.1, 2) * 8) > 0.25) return land(q);
            if (q.st > 0.35) return calc[q.m > 0.6 ? 2 : q.n > 0.5 ? 0 : 1];
            if (u < 0.1 || u > 0.93) return calc[0];
            q.t = q.m > 0.9 ? 2 : -q.cv * 2;
            const r = vn(q.i * 0.5, q.j * 1.6);
            if (r > 0.8) q.t += 2;
            return wr[u < 0.25 ? 0 : u < 0.55 ? 1 : 2];
          };
        })(),
      };
    }
    case 'backwater': {
      const ch = (i: number, j: number) => Math.min(Math.abs(j - 44 - Math.sin(i / 15) * 11) - 9, j > 42 ? Math.abs(i - 42 - Math.sin(j / 12) * 7) - 6 : 99, len2((i - 102) / 1.4, j - 20) - 9);
      const paddy = groundMat('#7fae4c', '#6b9c42', '#93b858');
      const mud = ramp('#8a6f4c');
      return { h: (i, j) => clamp(ch(i, j) * 1.1, -8, 3.4) + (ch(i, j) > 3 ? roll(i, j, 1) : 0), water: { ...STILL, shallow: '#7f9468', deep: '#2f665c', d: 8, mirror: 0.3 }, mat: (q) => (q.z < 2.4 ? mud : paddy(q)) };
    }
    case 'geyser': {
      const pool = (i: number, j: number) => len2((i - 98) / 21, (j - 58) / 15) + fbm(i * 0.12, j * 0.12, 2) * 0.12;
      const ring0 = ['#164f94', '#1f74a8', '#3fa39a', '#a9b64e', '#e0b23c', '#cf7a34', '#a85a34'].map(ramp);
      const sinter = groundMat('#d8cfbe', '#c9bda8', '#e4ddd0');
      const wood = groundMat('#5f7f45', '#4f7040');
      return { h: (i, j) => { const d = len2(i - 50, j - 40); return 1.5 + roll(i, j, 1) + 9 * smooth(20, 2, d) ** 1.4 - (d < 1.6 ? 5 : 0) + (i + j < 32 ? 4 : 0); }, rough: 2, soft: 0.9, shadow: 0.3,
        mat: (q) => {
          const d = pool(q.i, q.j);
          if (d < 1) { const k = d < 0.3 ? 0 : d < 0.5 ? 1 : d < 0.62 ? 2 : d < 0.72 ? 3 : d < 0.82 ? 4 : d < 0.92 ? 5 : 6; if (k < 2 && vn(q.i * 0.5, q.j * 1.7) > 0.75) q.t += 2; return ring0[k]; }
          const a = Math.atan2(q.j - 58, q.i - 98);
          if (d < 1.5 && vn(a * 9, d * 2) > 0.66) return ring0[5 + (q.m > 0.5 ? 1 : 0)];
          return q.i + q.j < 34 + q.n * 14 ? wood(q) : sinter(q);
        } };
    }
    case 'park': {
      const lk = bowl(72, 50, 34, 16, 0.4, 8);
      const lawn = groundMat('#6fa04a', '#5f9040', '#82b058');
      const path = ramp('#c8b898');
      return { h: (i, j) => (lk(i, j) < 0 ? lk(i, j) : Math.min(2, lk(i, j)) + roll(i, j, 3)), water: { ...STILL, shallow: '#6f9a78', deep: '#2f5f62', d: 7, mirror: 0.35 }, mat: (q) => (Math.abs(len2((q.i - 72) / 43, (q.j - 50) / 23) - 1) < 0.035 ? path : lawn(q)) };
    }
    case 'cenote': {
      const e = (i: number, j: number) => len2(i - 62, j - 40) / 31 + fbm(i * 0.12, j * 0.12, 2) * 0.05;
      const rock = rockMat({ rock: '#b0a182', rock2: '#91815f', band: 7, dip: 0, scree: '#a3946f', wood: '#3f7038', woodTop: -40 });
      const moss = ramp('#5f7f3c');
      const top = groundMat('#4f8540', '#3f7238', '#64984a');
      // the ground stands high so the round shaft can drop away from it
      return { h: (i, j) => { const d = e(i, j); return d < 1 ? -9 : 54 + roll(i, j, 4); }, sharp: true, rough: 5, soft: 0.9, water: { shallow: '#2f8fa8', deep: '#0f4f78', d: 7, mirror: 0.35, glint: 0.5 },
        mat: (q) => (q.z > 48 && q.st < 0.6 ? top(q) : vn((q.i - q.j) * 1.2, q.z * 0.05) > 0.62 ? moss : rock(q)) };
    }
    case 'bluehole':
      return { h: (i, j) => {
        const d = len2((i - 64) / 32, (j - 42) / 32) + fbm(i * 0.08, j * 0.08, 2) * 0.06;
        const reef = -1.2 - 5 * smooth(0.35, 0.62, vn(i * 0.09, j * 0.09));
        return d < 0.9 ? -16 - (0.9 - d) * 22 : d < 1.0 ? -4 : d < 1.13 ? (vn(i * 0.3, j * 0.3) > 0.78 ? 0.7 : -0.8) : reef - (d - 1.1) * 1.2;
      }, water: { shallow: '#8fe4d4', deep: '#0b2f66', d: 21, surf: 0.25, glint: 0.5 }, bed: (i, j, d) => (d < 9 && vn(i * 0.45, j * 0.45) > 0.6 ? (d < 3 ? '#a89a68' : '#4f8f84') : null), mat: sandMat('#e8dcb8') };
    case 'glacier': {
      const jok = p.k === 'jokulsarlon';
      const m = coarse(LK_A, LK_B, massif(LK_A, LK_B, [(jok ? [[2, 34, 50], [6, 18, 84], [16, 6, 112], [34, 2, 90], [56, 0, 104], [84, 0, 60]] : [[2, 40, 80], [6, 22, 130], [16, 8, 170], [32, 3, 146], [52, 1, 178], [74, 0, 130], [100, 0, 96]]) as [number, number, number][]], jok ? 6 : 8, { amp: 0.5, freq: 0.12, hollow: 0.6 }));
      const edge = line1(LK_A, (i) => (jok ? 26 : 42) + Math.sin(i / 9) * 4 + fbm(i * 0.14, 3, 3) * 6);
      const berg: [number, number, number, number][] = [];
      for (let k = 0; k < (jok ? 34 : 11); k++) berg.push([4 + (h2(k, 113) % 120), (jok ? 34 : 50) + (h2(k, 114) % (jok ? 44 : 26)), 1.6 + (h2(k, 115) % 40) / (jok ? 8 : 14), 4 + (h2(k, 116) % (jok ? 18 : 7))]);
      const bg = memo(LK_A, LK_B, towers(berg, 1.6, 0.8));
      const ice = [ramp('#e6f1f7'), ramp('#c3e0ee'), ramp('#7fb8d8'), ramp('#4f95c4')];
      const ash = ramp('#6a6a6c');
      const rock = rockMat({ rock: '#6f6a68', rock2: '#5a5654', band: 0, snow: 88, cling: 0.42, scree: '#8a8480' });
      return { h: (i, j) => {
        const v = m(i, j);
        const e = edge(i) - j;
        const g = e > 0 ? (jok ? 26 : 62) + e * 0.5 + ridged(i * 0.17, j * 0.1, 3) * (jok ? 12 : 26) - 12 : -99;
        return Math.max(e > 0 && v < g ? g : v > 4 && e > 0 ? v : -99, bg(i, j) > 0.5 ? bg(i, j) : -9);
      }, sharp: true, rough: 3, soft: 1.1, water: { shallow: jok ? '#7fb8c4' : '#9fc4cc', deep: jok ? '#2f6f8c' : '#6f9fae', d: 8, mirror: 0.4, glint: 0.4 },
        mat: (q) => {
          const e = edge(q.i) - q.j;
          if (e > 0 && m(q.i, q.j) > 34 + e * 0.5 + (jok ? 0 : 38)) return rock(q);
          // crevassed ice: blue where it is freshly broken, dirty along the old surface
          const v = vn((q.i - q.j) * 0.6, q.z * 0.06);
          if (jok && q.m > 0.8 && vn(q.i * 0.2, q.z * 0.2) > 0.6) return ash;
          if (q.st > 0.45) { if (v > 0.66) q.t -= 1.5; return ice[v > 0.62 ? 3 : v > 0.42 ? 2 : 1]; }
          return ice[q.fl > 0.5 || q.cv < -0.1 ? 2 : 0];
        } };
    }
    case 'reed': {
      const isles: [number, number, number, number][] = [[38, 28, 21, 12], [90, 36, 22, 12], [50, 62, 24, 11]];
      const straw = sandMat('#c9ae62', 0.9);
      return { h: (i, j) => {
        let v = -8;
        for (const [ci, cj, ri, rj] of isles) {
          const d = len2((i - ci) / ri, (j - cj) / rj) + fbm(i * 0.12 + ci, j * 0.12, 2) * 0.16;
          if (d < 1) v = Math.max(v, 1.6 + vn(i * 0.6, j * 0.6) * 1.4);
        }
        return v;
      }, water: { ...STILL, shallow: '#4f84a4', deep: '#255a8c', d: 9, mirror: 0.15, glint: 0.8 }, mat: straw };
    }
    case 'antarctic': {
      const m = massif(LK_A, LK_B, [[[2, 60, 50], [4, 40, 110], [8, 20, 90], [20, 6, 140], [40, 2, 110], [60, 1, 150], [84, 0, 90], [110, 0, 60]]], 7, { amp: 0.5, freq: 0.12, hollow: 0.6 });
      const sea = (i: number, j: number) => 14 - len2((i - 100) / 2.6, (j - 60) / 1.7) + fbm(i * 0.07, j * 0.07, 3) * 6;
      const berg = towers([[86, 50, 5, 18], [104, 44, 8, 34], [98, 66, 4, 12], [118, 58, 6, 24], [80, 66, 2.5, 6], [112, 76, 3, 8]], 3.5, 0.6);
      const rock = rockMat({ rock: '#5f6066', band: 0, snow: 8, cling: 0.4, floor: '#f0f5f9', floorTop: 8 });
      const ice = [ramp('#f0f7fb'), ramp('#a9d6ea'), ramp('#5fa8cf')];
      return { h: (i, j) => { const w = sea(i, j); const b = berg(i, j); return w > 0 ? (b > 1 ? b : -w * 1.4) : Math.max(m(i, j), Math.min(3.5, -w * 1.5) + 0.6) + roll(i, j, 2); }, erode: 0, rough: 9, soft: 1.7, tall: 0.86, water: { shallow: '#5f9fb8', deep: '#173f5e', d: 10, surf: 0.3, mirror: 0.45, glint: 0.4 },
        mat: (q) => { if (sea(q.i, q.j) > 0) return ice[q.st > 0.5 ? (vn(q.i * 0.7, q.z * 0.2) > 0.6 ? 2 : 1) : 0]; return rock(q); } };
    }
    case 'bath':
    case 'thermal':
      return { h: () => 0, mat: groundMat('#cbbfa8', '#c0b39a', '#d4c9b4') };
    default: {
      const lk = bowl(66, 46, 50, 24, 0.3);
      const m = backdrop(100, 26);
      return { h: (i, j) => { const w = lk(i, j); return w < 0 ? w : Math.max(w, m(i, j)); }, erode: 0.7, rough: 6, soft: 1.6, water: STILL, mat: rockMat({ rock: '#7d7a70', wood: '#35663c', woodTop: 90, grass: '#6fa04c', green: 140, floor: '#74a850' }) };
    }
  }
}

function lakeScene(p: Params): LandmarkSprite {
  const st = String(p.style ?? '');
  const fr = st === 'geyser' || st === 'thermal' || st === 'hot' || st === 'glacier' || st === 'loch' ? 3 : 2;
  return scene(LK_A, LK_B, lakeLand(st, p), (s) => {
    const { ctx, f, land } = s;
    const L = layer();
    const { gx, gy } = s;
    const afloat = (i: number, j: number, kind: string, c?: string, d = 0) => {
      const q = s.q(i, j);
      L.add(i + j + d, () => boat(ctx, q.x, q.y, kind, f, c));
    };
    switch (st) {
      case 'island': {
        if (p.k === 'kaneo') {
          const t = land.summit(26, 24, 54, 44);
          L.add(74, () => church(ctx, s.q(40, 34, t.z).x, s.q(40, 34, t.z).y + 4, 'brick'));
          scatter(s, L, 46, 4, (i, j, z, sl) => z > 14 && sl < 4 && len2(i - 40, j - 34) > 8, (x, y, k) => pine(ctx, x, y, 14 + (k % 3) * 3, '#35593a'));
          for (let k = 0; k < 4; k++) afloat(76 + k * 12, 60 - k * 9, 'canoe', '#a8703c');
          break;
        }
        const bled = p.church === 'bled';
        if (bled) scatter(s, L, 120, 6, (i, j, z) => z > 4 && z < 12 && len2((i - 64) / 15, (j - 44) / 10.5) < 1 && len2(i - 65, j - 45) > 6, (x, y, k) => tree(ctx, x, y, 5 + (k % 3), ['#3f7038', '#558242', '#2f6034'][k % 3]));
        else scatter(s, L, 26, 6, (i, j, z) => z > 4 && len2((i - 64) / 19, (j - 44) / 13) < 0.95 && len2(i - 68, j - 46) > 8, (x, y, k) => tree(ctx, x, y, 3 + (k % 2), '#8a9a58'));
        if (bled) {
          // the 99 steps down to the landing
          for (let k = 0; k < 16; k++) L.add(116, () => px(ctx, s.q(70, 50).x - 3 + k * 0.3, s.g(68, 48).y + k * 0.7 - 2, 5, FINE, k % 2 ? '#d8d0c0' : '#9a9284'));
        }
        on(s, L, bled ? 66 : 70, bled ? 46 : 47, (x, y) => church(ctx, x, y, bled ? 'bled' : 'stone'));
        scatter(s, L, 240, 9, (i, j, z, sl) => bled && z > 2 && z < 70 && sl < 6 && len2(i - 64, j - 44) > 20, (x, y, k) => pine(ctx, x, y, 9 + (k % 4), '#2c5a38'));
        for (let k = 0; k < 3; k++) afloat(44 + k * 20, 66 + (k % 2) * 6, 'canoe', '#b8964a');
        break;
      }
      case 'mountain': {
        const can = flag(p, 'canoes');
        scatter(s, L, can ? 460 : 620, 7, (i, j, z, sl) => z > 1.5 && z < (can ? 34 : 110) && sl < 6.5 && vn(i * 0.09, j * 0.09) > (can ? 0.3 : j > 62 || i > 112 ? 0.62 : 0.22), (x, y, k) => (can || k % 3 ? pine(ctx, x, y, 11 + (k % 5) * 1.5, k % 2 ? '#2a5636' : '#356540') : tree(ctx, x, y, 5, '#4f8440')));
        if (can) L.add(150, () => {
          // the rack of red canoes at the dock
          const d = s.q(62, 70);
          for (let k = 0; k < 24; k += FINE) px(ctx, d.x - 30 + k * 2, d.y - 9 + k, 5, 1, R(k * 2) % 3 ? '#a98a66' : '#7d6248');
          for (let k = 0; k < 7; k++) {
            const x = d.x - 24 + k * 7;
            const y = d.y - 1 + k * 3;
            for (let u = -6; u < 6; u += FINE) px(ctx, x + u, y + u * 0.4 - 1 - Math.abs(u) * 0.12, FINE, 2, u > 0 ? '#d84a3a' : '#a83228');
          }
        });
        if (can) for (let k = 0; k < 3; k++) afloat(58 + k * 16, 48 - k * 5, 'canoe', '#c8402f');
        if (p.houses) for (let k = 0; k < 9; k++) {
          const i = 6 + k * 13;
          const j = 66 + (k % 3) * 5;
          if (Math.abs(i - 64) > 10 && land.at(i + 4, j + 4) < 14) L.add(i + j, () => house(s, i, j, land.at(i + 4, j + 4), 9, 7, 10 + (k % 2) * 4, k % 2 ? '#7f5a3c' : '#d9cbb0', '#7a4436', '#e6d4a0'));
        }
        if (p.mosque) L.add(142, () => {
          B(ctx, gx, gy, 60, 66, 2, 13, 11, 13, { top: '#d8d4ca', left: '#b5b0a5', right: '#ece8de' });
          windowsY(ctx, gx, gy, 62, 72, 77, 5, 14, '#5a6a74', 3, 7);
          windowsX(ctx, gx, gy, 73, 68, 76, 5, 14, '#5a6a74', 3, 7);
          dome3(ctx, gx, gy, 66.5, 71.5, 15, 5, 11, '#7f8a90', { ribs: 14 });
          for (const [i, j] of [[59, 78], [74, 65]]) {
            const q = s.q(i, j, 2);
            cyl(ctx, q.x, q.y, 1.5, 36, '#ece8de');
            ell(ctx, q.x, q.y - 25, 2.5, 1, '#c8c2b4');
            cone(ctx, q.x, q.y - 36, 2, 9, '#6f7a80');
          }
        });
        break;
      }
      case 'bath':
      case 'thermal':
        bathhouse(s, L, st === 'thermal');
        break;
      case 'loch': {
        // Urquhart Castle: broken curtain walls and the Grant Tower
        const z = land.at(34, 68);
        const stone = '#8f877a';
        const wall = (i: number, j: number, a: number, b: number, h: number) => L.add(i + j + (a + b) / 2, () => {
          B(ctx, gx, gy, i, j, z - 2, a, b, h, { top: shade(stone, 1.1), left: shade(stone, 0.7), right: stone, edge: false });
          const col = (u: number, v: number) => (v % 2 < 0.5 || (u * 1.3 + (Math.floor(v / 2) % 2)) % 2 < 0.3 ? shade(stone, 0.6) : h2(R(u * 2), R(v / 2), 3) % 5 === 0 ? shade(stone, 0.84) : null);
          paintY(ctx, gx, gy, j + b, i, i + a, z - 2, z - 2 + h, col);
          paintX(ctx, gx, gy, i + a, j, j + b, z - 2, z - 2 + h, (u, v) => (v % 2 < 0.5 ? shade(stone, 0.8) : h2(R(u * 2), R(v / 2), 4) % 5 === 0 ? shade(stone, 1.14) : null));
        });
        wall(18, 60, 20, 1.5, 9);
        wall(17, 60, 1.5, 12, 7);
        wall(24, 74, 13, 1.5, 6);
        wall(40, 60, 9, 9, 40);
        L.add(120, () => {
          for (const [i, j] of [[40, 67], [47, 60], [47, 67], [44, 67], [47, 64]] as [number, number][]) B(ctx, gx, gy, i, j, z + 38, 2, 2, 5, { top: shade(stone, 1.1), left: shade(stone, 0.7), right: stone });
          windowsY(ctx, gx, gy, 43, 48, 69, z + 8, z + 34, '#2f2b28', 4, 11);
          windowsX(ctx, gx, gy, 49, 62, 68, z + 8, z + 34, '#2f2b28', 4, 11);
        });
        wall(28, 64, 6, 1.5, 13);
        const n = s.q(92, 36);
        L.add(128, () => nessie(ctx, n.x + ((f * 2) % 6), n.y, f));
        scatter(s, L, 80, 8, (i, j, zz, sl) => zz > 2 && zz < 24 && sl < 5 && len2(i - 34, j - 68) > 18, (x, y, k) => (k % 3 ? tree(ctx, x, y, 4 + (k % 2), '#567440') : pine(ctx, x, y, 11, '#35553a')));
        break;
      }
      case 'frozen':
        for (let k = 0; k < 10; k++) {
          const i = 14 + k * 11;
          const j = 56 + Math.sin(i / 9) * 5 + (k % 3) * 2;
          // turquoise slabs heaved up on edge
          on(s, L, i, j, (x, y) => {
            const h = 9 + (k % 4) * 3;
            poly(ctx, [[x - 5, y + 1], [x - 2, y - h], [x + 1, y - h + 2], [x, y + 2]], '#6fb8cf');
            poly(ctx, [[x, y + 2], [x + 1, y - h + 2], [x + 5, y - h * 0.5], [x + 6, y + 1]], '#c4e9f2');
            line(ctx, x - 2, y - h, x + 1, y - h + 2, '#ffffff', FINE);
            line(ctx, x + 1, y - h + 2, x + 5, y - h * 0.5, '#ffffff', FINE);
          });
        }
        walkers(s, L, 12, 13, 34, 28, 80, 24);
        break;
      case 'hot': {
        const c = s.q(64, 46);
        L.add(166, () => {
          B(ctx, gx, gy, 72, 71, 1, 40, 11, 12, { top: '#4a4a4c', left: '#2c2c2e', right: '#3c3c3f' });
          paintY(ctx, gx, gy, 82, 73, 111, 3, 11, (u, v) => (u % 3.2 < 0.4 ? '#6a5240' : v > 9.5 ? '#2a3236' : (u * 1.3 + v) % 7 < 1.4 ? '#cfeaee' : '#7fb2bd'));
          paintX(ctx, gx, gy, 112, 72, 81, 3, 11, (u, v) => (u % 3 < 0.4 ? '#6a5240' : v > 9.5 ? '#2a3236' : '#9fd0d8'));
        });
        for (let k = 0; k < 24; k++) {
          const i = 26 + (h2(k, 14, 1) % 76);
          const j = 30 + (h2(k, 14, 2) % 34);
          if (land.raw(i, j) > -1.5) continue;
          const q = s.q(i, j);
          L.add(i + j, () => {
            px(ctx, q.x, q.y - 1.5, 1.5, 1, '#e2b08c');
            px(ctx, q.x, q.y - 2.5, 1.5, 1, ['#4a3222', '#c8a058', '#e8f0f0'][k % 3]);
            px(ctx, q.x - 1, q.y - 0.5, 3.5, FINE, '#ffffff');
          });
        }
        L.run();
        L.clear();
        steam(ctx, c.x, c.y, f, 18, 220);
        const pp = s.q(12, 10);
        plume(ctx, pp.x, pp.y - 6, f, 74, 11, '#d4dcde', '#f4f8f8');
        break;
      }
      case 'terraces': {
        const autumn = flag(p, 'autumn');
        const jungle = flag(p, 'jungle');
        const col = (i: number, j: number) => land.raw(i, j);
        // veils of water at every sill
        for (let i = 13; i < 116; i += 0.5)
          for (let j = 80; j > 14; j -= 0.5) {
            const drop = col(i, j - 0.5) - col(i, j + 0.5);
            if (drop < 8 || col(i, j) < 0) continue;
            const th = vn(i * 0.42, Math.floor(j / 9) * 3.1);
            if (th < 0.44) continue;
            const a = s.q(i, j - 0.5, col(i, j - 0.5));
            const b = s.q(i, j + 0.5, col(i, j + 0.5));
            if (!land.seen(i, j + 0.5)) continue;
            for (let y = a.y; y < b.y + 1; y += FINE) {
              const v = vn(i * 2.2, (y - a.y) * 0.24 - f * 1.7);
              if (v > 0.26 + Math.max(0, 0.64 - th) * 2.6) px(ctx, a.x, y, 1, FINE, v > 0.6 ? '#ffffff' : '#cfe8ee');
            }
            px(ctx, b.x - 0.5, b.y + 0.5 + (h2(R(i * 2), f) % 3) * 0.5, 2, FINE, '#ffffff');
          }
        const tc = autumn ? ['#cf7a2c', '#b0402c', '#dfae38', '#c4602c', '#5f7f3c'] : jungle ? ['#2c6b36', '#3f8040', '#54924a'] : ['#38703a', '#4c8040', '#2c6034'];
        scatter(s, L, 190, 9, (i, j) => i < 15 || i > 113 || i * 0.1 + j < 13, (x, y, k) => (jungle && k % 6 === 0 ? palm(ctx, x, y, 20, 4) : k % 4 === 3 && !jungle ? pine(ctx, x, y, 18, '#2c5838') : tree(ctx, x, y, 6 + (k % 4), tc[k % tc.length])));
        scatter(s, L, 90, 12, (i, j, _z, sl) => i > 14 && i < 114 && sl > 3 && j > 8, (x, y, k) => bush(ctx, x, y, 3, tc[k % tc.length]));
        if (!jungle) L.add(150, () => {
          // boardwalk zigzagging over the lowest pools
          for (let n = 0; n < 78; n += 0.5) {
            const i = 24 + n;
            const j = 74 + Math.abs(((n / 20) % 2) - 1) * 5;
            const q = s.q(i, j, Math.max(4, land.at(i, j) + 2));
            px(ctx, q.x - 2, q.y, 4.5, 1, n % 1 ? '#b0906a' : '#8a6c4c');
            if (n % 8 === 0) {
              px(ctx, q.x + 2, q.y - 4, FINE, 4, '#7a5e42');
              folk(ctx, q.x, q.y, R(n / 8));
            }
          }
        });
        break;
      }
      case 'salt':
        for (let k = 0; k < 14; k++) {
          const i = 8 + k * 8.5;
          on(s, L, i, 70 + (k % 3) * 3, (x, y) => k % 2 ? umbrella(ctx, x, y, UMB[k % 5]) : folk(ctx, x, y, k));
        }
        for (let k = 0; k < 9; k++) {
          const q = s.q(40 + (h2(k, 99) % 56), 38 + (h2(k, 100) % 24));
          // bathers lying on the water, reading
          L.add(q.y - gy, () => {
            px(ctx, q.x - 3.5, q.y - 1, 5, 1, '#d9a27c');
            px(ctx, q.x - 1.5, q.y - 1, 2, 1, ['#c8483c', '#3a7cb0', '#3f9a62'][k % 3]);
            px(ctx, q.x + 1.5, q.y - 1.5, 1.5, 1.5, '#8a5c40');
            if (k % 3 === 0) px(ctx, q.x - 1, q.y - 4, 2.5, 1.5, '#f2efe6');
            px(ctx, q.x - 5, q.y + FINE, 9, FINE, '#e4f4f4');
          });
        }
        break;
      case 'oasis':
        scatter(s, L, 210, 5, (i, j, z) => { const d = len2((i - 72) / 38, (j - 50) / 19); return d > 1.02 && d < 1.38 && z > 0.4; }, (x, y, k) => (k % 4 ? palm(ctx, x, y, 18 + (k % 5) * 3, k % 2 ? 5 : -5) : bush(ctx, x, y, 4, '#6f8f42')));
        L.add(30, () => {
          // Shali: the melted mud-brick town on its rock
          for (let k = 0; k < 16; k++) {
            const i = 9 + (k % 4) * 4;
            const j = 5 + (k >> 2) * 3.4;
            const zz = land.at(i + 1, j + 1);
            if (zz < 40) continue;
            B(ctx, gx, gy, i, j, zz - 2, 3.4, 3, 7 + (h2(k, 3) % 9), { top: '#d0ae7c', left: '#94754e', right: '#c09c6a', edge: false });
            const q = s.q(i + 3.4, j + 1.4, zz + 2);
            px(ctx, q.x - 1, q.y - 2, 1, 1.5, '#4a3828');
          }
        });
        break;
      case 'pink':
        for (let k = 0; k < 14; k++) on(s, L, 5 + k * 9, 74 + (k % 3) * 3, (x, y) => {
          for (let u = -7; u < 7; u += FINE) {
            const h = 7 * (1 - Math.abs(u) / 7) ** 0.85;
            for (let v = 0; v < h; v += FINE) px(ctx, x + u, y - v, FINE, FINE, h2(R(u * 2), R(v * 2), k) % 7 === 0 ? '#cfc4b8' : u < -1 ? '#c9c2bc' : '#f4efe8');
          }
        });
        for (let k = 0; k < 7; k++) afloat(20 + k * 14, 34 + (k % 3) * 11, 'canoe', UMB[k % 5]);
        break;
      case 'backwater':
        scatter(s, L, 170, 5, (i, j, z) => z > 1.6 && Math.abs(Math.abs(j - 44 - Math.sin(i / 15) * 11) - 13) < 4.5, (x, y, k) => palm(ctx, x, y, 18 + (k % 5) * 3, k % 2 ? 7 : -7));
        scatter(s, L, 60, 6, (_i, j, z) => z > 2 && (j < 20 || j > 70), (x, y, k) => (k % 3 ? palm(ctx, x, y, 22, 5) : tree(ctx, x, y, 7, '#4f8a40')));
        for (let k = 0; k < 3; k++) afloat(22 + k * 40, 44 + Math.sin((22 + k * 40) / 15) * 11, 'houseboat');
        afloat(82, 44 + Math.sin(82 / 15) * 11 + 5, 'canoe', '#6d4c33');
        break;
      case 'geyser': {
        scatter(s, L, 300, 5, (i, j) => i + j < 40 || (j < 8 && i < 116) || i < 7, (x, y, k) => pine(ctx, x, y, 18 + (k % 5) * 2, k % 2 ? '#2a4f36' : '#35603e'));
        const g = s.q(50, 40, 14);
        L.add(92, () => {
          // the column: a hard white jet, bursting billows and drifting spray
          for (let z = 0; z < 150; z += FINE) {
            const u = z / 150;
            const w = 1.6 + u * 7;
            const c = g.x + Math.sin(z * 0.05 + f) * u * 3;
            for (let dx = -w; dx < w; dx += FINE) {
              const v = vn((dx + 40) * 0.7, z * 0.12 - f * 1.3);
              if (Math.abs(dx) / w > 0.5 + v * 0.7) continue;
              px(ctx, c + dx, g.y - z, FINE, FINE, v > 0.55 ? '#ffffff' : dx < -w * 0.3 ? '#b8cbd8' : '#dce8ef');
            }
          }
          for (let k = 0; k < 11; k++) {
            const h = 60 + k * 10;
            const r = 7 + (k % 4) * 2 + k * 0.7;
            const cx = g.x + Math.sin(k * 1.9 + f * 0.9) * (3 + k * 0.7) + k * 1.4;
            for (let dy = -r; dy < r; dy += FINE)
              for (let dx = -r; dx < r; dx += FINE) {
                const e = (dx * dx + dy * dy * 1.3) / (r * r) + (vn((cx + dx) * 0.3, (h + dy) * 0.3) - 0.5) * 0.7;
                if (e > 0.9) continue;
                const l = (dx - dy) / r;
                px(ctx, cx + dx, g.y - h + dy, FINE, FINE, l > 0.3 ? '#ffffff' : l > -0.5 ? '#e4edf3' : '#bccddb');
              }
          }
        });
        L.add(168, () => {
          for (let n = 0; n < 84; n += 0.5) {
            const q = s.q(16 + n, 76 - n * 0.16, 4);
            px(ctx, q.x - 2, q.y, 4.5, 1, n % 1 ? '#a88a68' : '#7d6248');
            if (n % 5 === 0) folk(ctx, q.x - 1, q.y, R(n));
          }
        });
        break;
      }
      case 'park': {
        // Midtown rising behind the trees
        const tw: [number, number, number, number, number, string][] = [];
        for (let i = 2; i < 122; i += 11) tw.push([i, 1, 9, 8, 60 + (h2(i, 103) % 90), ['#b9b3a8', '#9fa8ae', '#a8917c', '#8f9ba6'][h2(i, 5) % 4]]);
        for (let j = 12; j < 78; j += 11) tw.push([1, j, 8, 9, 50 + (h2(j, 104) % 70), ['#a8917c', '#b9b3a8', '#8f9ba6'][h2(j, 6) % 3]]);
        tw.push([26, 1, 4, 4, 186, '#c4cacc'], [62, 1, 5, 5, 170, '#8fa4b4']);
        for (const [i, j, a, b, h, c] of tw) L.add(i + j - 40, () => {
          block(s, i, j, a, b, h, c, '#5a7086', a < 6 ? 1.3 : 2, 4);
          if (h2(i, j) % 3 === 0 && a > 6) block(s, i + 2, j + 2, a - 4, b - 4, 14, c, '#5a7086', 2, 4, h);
        });
        scatter(s, L, 330, 6, (i, j, z) => z > 0.5 && i > 11 && j > 10 && Math.abs(len2((i - 72) / 43, (j - 50) / 23) - 1) > 0.07 && vn(i * 0.08, j * 0.08) > 0.36, (x, y, k) => tree(ctx, x, y, 5 + (k % 4), ['#3f7038', '#558744', '#6f9a4c', '#2f6034', '#a88a3c'][k % 5]));
        L.add(119, () => {
          // Bow Bridge
          const b = s.q(62, 58);
          for (let x = -30; x <= 30; x += FINE) {
            const y = b.y + x * 0.1 + (x * x) / 130;
            const under = Math.max(1.5, 7 - 6 * Math.sqrt(Math.max(0, 1 - (x / 25) ** 2)));
            px(ctx, b.x + x, y - 8, FINE, 1, '#f3eee0');
            px(ctx, b.x + x, y - 5, FINE, under, x < -8 ? '#b9b2a2' : '#d8d1c0');
            if (R(x * 2) % 5 < 2) px(ctx, b.x + x, y - 7, FINE, 2, '#c8c1b0');
          }
        });
        for (let k = 0; k < 4; k++) afloat(66 + k * 9, 46 + (k % 2) * 6, 'canoe', '#8a6242', 6);
        break;
      }
      case 'cenote': {
        scatter(s, L, 230, 6, (i, j) => len2(i - 62, j - 40) > 34 && (i + j < 106 || i + j > 136 || Math.abs(i - j - 22) > 46), (x, y, k) => (k % 7 === 0 ? palm(ctx, x, y, 20, 4) : tree(ctx, x, y, 6 + (k % 4), ['#2f6b36', '#457f3e', '#5a924a'][k % 3])));
        // roots and vines hanging from the rim to the water, and swimmers below
        for (let k = 0; k < 74; k++) {
          const a = 2.2 + (k / 74) * 3.4;
          const i = 62 + Math.cos(a) * 30.5;
          const j = 40 + Math.sin(a) * 30.5;
          if (i + j > 92) continue;
          const q = s.q(i, j, 54);
          const len = 24 + (h2(k, 108) % 38);
          for (let y = 0; y < len; y += FINE) px(ctx, q.x + Math.sin(y / 6 + k) * 0.8, q.y + y, y < 9 ? 1.5 : FINE, FINE, h2(R(y), k) % 3 ? '#4a7a38' : '#7fa650');
        }
        for (let k = 0; k < 7; k++) {
          const q = s.q(46 + (h2(k, 4) % 24), 28 + (h2(k, 5) % 20));
          px(ctx, q.x, q.y - 1.5, 1.5, 1.5, '#d9a27c');
          px(ctx, q.x - 1.5, q.y, 4.5, FINE, '#d8f0f4');
        }
        break;
      }
      case 'bluehole':
        afloat(24, 66, 'ship');
        afloat(104, 58, 'sail');
        afloat(98, 14, 'sail');
        break;
      case 'glacier': {
        const jok = p.k === 'jokulsarlon';
        if (!jok) {
          const fall = s.q(62, 48, 40 - f * 14);
          for (let k = 0; k < 7; k++) px(ctx, fall.x + (h2(k, 1) % 7) - 3, fall.y + (h2(k, 2) % 8), 2, 2, k % 2 ? '#ffffff' : '#9fd0e8');
          if (f === 2) for (let k = 0; k < 30; k++) px(ctx, fall.x - 12 + (h2(k, 5) % 26), fall.y + 14 - (h2(k, 6) % 13), 1.5, 1, '#ffffff');
          L.add(170, () => {
            for (let n = 0; n < 44; n += 0.5) {
              const q = s.q(4 + n, 79, 5);
              px(ctx, q.x - 2, q.y, 4.5, 1, n % 1 ? '#a3835e' : '#7d6248');
              if (n % 2 === 0) px(ctx, q.x - 1, q.y - 3, FINE, 3, '#6a5240');
              if (n % 6 === 0) folk(ctx, q.x + 1, q.y, R(n));
            }
          });
        } else {
          afloat(70, 70, 'longtail');
          for (let k = 0; k < 4; k++) L.add(140 + k, () => beast(ctx, s.q(40 + k * 5, 74).x, s.q(40 + k * 5, 74).y, 'sealion'));
        }
        break;
      }
      case 'reed': {
        for (const [i, j] of [[38, 28], [90, 36], [50, 62]] as [number, number][]) {
          for (let k = 0; k < 4; k++) on(s, L, i - 9 + k * 6, j - 3 + (k % 2) * 5, (x, y) => reedHut(ctx, x, y, k));
          walkers(s, L, 5, i, i - 14, j - 7, 28, 14);
        }
        for (let k = 0; k < 3; k++) afloat(24 + k * 38, 78 - k * 9, 'reed');
        break;
      }
      case 'antarctic': {
        for (const [i, j, a, b] of [[18, 26, 24, 9], [20, 42, 13, 9], [46, 24, 10, 8]] as [number, number, number, number][])
          L.add(i + j + 14, () => {
            const z = land.at(i + a / 2, j + b) + 0;
            stilts(s, i, j, a, b, z + 4);
            B(ctx, gx, gy, i, j, z + 4, a, b, 11, { top: '#e4e9ec', left: '#9f3028', right: '#cf4a3c' });
            paintY(ctx, gx, gy, j + b, i, i + a, z + 4, z + 15, (u, v) => (v - z > 9 && v - z < 13 && u % 4 > 1.2 && u % 4 < 3 ? '#e8d8a0' : u % 1 < 0.25 ? '#8a2820' : null));
          });
        const a = s.g(62, 34);
        L.add(98, () => {
          for (let z = 0; z < 42; z += 3) line(ctx, a.x - 2 + z * 0.04, a.y - z, a.x + 2 - z * 0.04, a.y - z - 3, '#a8483c', FINE);
          px(ctx, a.x - 2, a.y - 14, FINE, 14, '#8a8f94');
          px(ctx, a.x + 2, a.y - 14, FINE, 14, '#c4c8cc');
          px(ctx, a.x, a.y - 46, FINE, 32, '#c4c8cc');
        });
        scatter(s, L, 90, 7, (i, j, z) => z > 1 && z < 7 && j > 50 && i < 84 && vn(i * 0.12, j * 0.12) > 0.42, (x, y, k) => beast(ctx, x, y, 'penguin', k % 2 ? 1 : -1));
        break;
      }
      default:
        scatter(s, L, 300, 4, (_i, _j, z, sl) => z > 1 && sl < 6, (x, y, k) => tree(ctx, x, y, 5 + (k % 3)));
    }
    L.run();
  }, fr, 3);
}
/** Domed or gabled totora reed hut with its woven courses. */
function reedHut(ctx: C2, x: number, y: number, k: number) {
  for (let u = -5; u < 5; u += FINE) {
    const h = 5 + (5 - Math.abs(u)) * 1.1;
    for (let v = 0; v < h; v += FINE) {
      const roof = v > 4.5 - Math.abs(u) * 0.1;
      const c = roof ? '#b8924a' : '#cfb268';
      px(ctx, x + u, y - v, FINE, FINE, shade(c, (u < 0 ? 0.74 : 1) * ((roof ? R((v + Math.abs(u) * 1.1) * 2) % 3 === 0 : R(u * 2) % 3 === 0) ? 0.82 : 1)));
    }
  }
  px(ctx, x + 1, y - 4, 2, 4, k % 2 ? '#4a3420' : '#a8483c');
}
/** The Roman bath under Bath Abbey, or Budapest's yellow Széchenyi courtyard. */
function bathhouse(s: Sc, L: Layer, th: boolean) {
  const { ctx, gx, gy, f } = s;
  if (!th) {
    const c = '#d2b98a';
    const stone = (lit: number) => (u: number, v: number) => (v % 5 < 0.5 || (u + (Math.floor(v / 5) % 2) * 2) % 4 < 0.3 ? shade(c, lit * 0.86) : h2(R(u), Math.floor(v / 5), 8) % 6 === 0 ? shade(c, lit * 0.93) : null);
    L.add(-20, () => s.still('abbey', (ctx) => {
      // Bath Abbey: nave with tall Perpendicular windows, flying pinnacles and the crossing tower
      B(ctx, gx, gy, 6, 3, 0, 60, 15, 54, { top: '#8f8a80', left: shade(c, 0.72), right: c });
      paintY(ctx, gx, gy, 18, 6, 66, 0, 54, stone(0.72));
      paintY(ctx, gx, gy, 18, 8, 65, 12, 48, (u, v) => { const k = (u - 8) % 7; return k > 0.8 && k < 5.6 && inArch(k, v, 3.2, 2.4, 13, 38) ? (Math.abs(k % 1.2) < 0.28 || v % 9 < 0.6 ? shade(c, 0.86) : v > 34 ? '#3f4a56' : '#55687a') : null; });
      for (let i = 8; i <= 66; i += 7) {
        B(ctx, gx, gy, i - 1, 18, 0, 1.4, 2.4, 50, { top: c, left: shade(c, 0.78), right: shade(c, 1.05) });
        const q = s.q(i, 19, 50);
        cone(ctx, q.x, q.y, 1.6, 11, c);
      }
      B(ctx, gx, gy, 28, 4, 54, 13, 12, 40, { top: '#8f8a80', left: shade(c, 0.72), right: c });
      paintY(ctx, gx, gy, 16, 28, 41, 54, 94, (u, v) => (inArch((u - 28) % 6.5, v, 3.2, 1.9, 62, 82) ? '#4a5664' : stone(0.72)(u, v)));
      paintX(ctx, gx, gy, 41, 4, 16, 54, 94, (u, v) => (inArch((u - 4) % 6, v, 3, 1.8, 62, 82) ? '#5a6878' : stone(1)(u, v)));
      for (const [i, j] of [[28, 4], [41, 4], [28, 16], [41, 16]]) {
        const q = s.q(i, j, 92);
        cyl(ctx, q.x, q.y, 1.6, 6, c, null);
        cone(ctx, q.x, q.y - 6, 1.8, 11, c);
      }
    }));
    L.add(60, () => {
      const i0 = 24;
      const j0 = 28;
      const a = 82;
      const b = 44;
      B(ctx, gx, gy, i0 - 6, j0 - 6, 0, a + 12, b + 12, 2, { top: '#cbb892', left: '#94825f', right: '#b8a57e' });
      const o = s.q(i0, j0 + b, 1);
      const dots = new Dots(o.x - 1, o.y - b, 2 * (a + b) + 2, a + b + 1);
      for (let i = i0; i < i0 + a; i += 0.25)
        for (let j = j0; j < j0 + b; j += 0.25) {
          const q = s.q(i, j, 1);
          const e = Math.min(i - i0, j - j0, i0 + a - i, j0 + b - j);
          const v = vn(i * 0.35 + f * 0.6, j * 0.9);
          dots.px(q.x - 0.5, q.y, 1, FINE, e < 1 ? '#a89468' : e < 2 ? '#8f9a62' : v > 0.8 ? '#86a068' : v < 0.26 ? '#577548' : '#62814f');
        }
      dots.draw(ctx);
      const col = (i: number, j: number) => {
        const q = s.q(i, j, 2);
        B(ctx, gx, gy, i - 1.3, j - 1.3, 2, 2.6, 2.6, 3, c);
        cyl(ctx, q.x, q.y - 3, 1.8, 20, c, null);
        px(ctx, q.x - 3, q.y - 25, 6, 2, shade(c, 1.1));
      };
      for (let i = i0 - 3; i <= i0 + a + 3; i += 11) col(i, j0 - 3);
      for (let j = j0 + 8; j <= j0 + b + 3; j += 11) col(i0 - 3, j);
      B(ctx, gx, gy, i0 - 5, j0 - 5, 27, a + 10, 4, 3, c);
      B(ctx, gx, gy, i0 - 5, j0 - 1, 27, 4, b + 6, 3, c);
      for (let i = i0 + 4; i < i0 + a; i += 13) statue0(ctx, s.q(i, j0 - 3, 30).x, s.q(i, j0 - 3, 30).y);
      const m = s.q(i0 + a / 2, j0 + b / 2);
      steam(ctx, m.x, m.y, f, 14, 150);
    });
    return;
  }
  const y = '#e2be5c';
  const trim = '#f4e6bc';
  const wall = (lit: number, h: number) => (u: number, v: number) => {
    const k = u % 6;
    if (v > h - 3) return v > h - 1 ? shade(trim, lit * 1.05) : shade(trim, lit * 0.84);
    if (v > 19 && v < 21) return shade(trim, lit);
    if (inArch(k, v, 3, 1.7, 3, 14)) return inArch(k, v, 3, 1.3, 3, 14) ? (v % 5 < 0.6 || Math.abs(k - 3) < 0.2 ? shade(trim, lit * 0.9) : shade('#55707c', lit)) : shade(trim, lit);
    if (v > 25 && v < h - 7 && k > 1.7 && k < 4.3) return k < 2 || k > 4 || v > h - 8.5 ? shade(trim, lit) : shade('#55707c', lit);
    if (k < 0.7) return shade(trim, lit * 0.95);
    return null;
  };
  L.add(-10, () => s.still('baths', (ctx) => {
    for (const [i, j, a, b] of [[2, 2, 124, 13], [2, 15, 13, 66]]) {
      B(ctx, gx, gy, i, j, 0, a, b, 42, { top: '#8a7f72', left: shade(y, 0.72), right: y });
      paintY(ctx, gx, gy, j + b, i, i + a, 0, 42, wall(0.72, 42));
      paintX(ctx, gx, gy, i + a, j, j + b, 0, 42, wall(1, 42));
    }
    for (const [i, j, r] of [[8.5, 8.5, 5], [64, 8.5, 6.5], [8.5, 52, 5.5]]) {
      drum3(ctx, gx, gy, i, j, 42, r, 9, y, (az, v) => (v > 7.5 ? trim : (az * 16) % 1 < 0.5 && v > 1.5 ? '#5f7a82' : null));
      dome3(ctx, gx, gy, i, j, 51, r + 0.3, r * 2.6, '#5f9a84', { ribs: 16 });
      const q = s.q(i, j, 51 + r * 2.6);
      px(ctx, q.x - 1, q.y - 5, 2, 6, trim);
      px(ctx, q.x, q.y - 10, FINE, 5, '#d8b04a');
    }
  }));
  L.add(60, () => {
    const pool = (ci: number, cj: number, ri: number, rj: number) => {
      const o = s.q(ci - ri - 3, cj + rj + 3, 1);
      const w = ri + rj + 6;
      const dots = new Dots(o.x - 1, o.y - 2 * (rj + 3), 4 * w + 2, 2 * w + 1);
      for (let i = ci - ri - 3; i < ci + ri + 3; i += 0.25)
        for (let j = cj - rj - 3; j < cj + rj + 3; j += 0.25) {
          // rounded ends, like the outdoor pools
          const dx = Math.max(0, Math.abs(i - ci) - (ri - rj));
          const d = len2(dx, j - cj) - rj;
          if (d > 2.4) continue;
          const q = s.q(i, j, 1);
          const v = vn(i * 0.4 + f * 0.7, j * 1.1);
          dots.px(q.x - 0.5, q.y, 1, FINE, d > 0 ? (d > 1.9 ? '#cfc4ae' : '#efe8d8') : d > -1.4 ? '#8fdce2' : v > 0.84 ? '#dff6f8' : v < 0.26 ? '#3aa2c0' : '#46b0cc');
        }
      dots.draw(ctx);
    };
    pool(72, 50, 44, 20);
    for (let k = 0; k < 40; k++) {
      const q = s.q(38 + (h2(k, 12, 1) % 68), 36 + (h2(k, 12, 2) % 29), 1);
      px(ctx, q.x, q.y - 1.5, 1.5, 1.5, '#dca884');
      px(ctx, q.x, q.y - 2, 1.5, FINE, ['#4a3222', '#8a6038', '#d8d0c4'][k % 3]);
      px(ctx, q.x - 1, q.y, 3.5, FINE, '#ffffff');
    }
    // chess players on their floating board
    const q = s.q(64, 52, 1);
    for (let u = 0; u < 5; u++) for (let v = 0; v < 3; v++) px(ctx, q.x + u, q.y - 1 + v * 0.5, 1, 0.5, (u + v) % 2 ? '#3a2a20' : '#efe6d0');
    const m = s.q(72, 50);
    steam(ctx, m.x, m.y, f, 16, 170);
  });
}
/** Statue on the Roman Baths terrace. */
function statue0(ctx: C2, x: number, y: number) {
  px(ctx, x - 1.5, y - 1.5, 3, 1.5, '#b8a27a');
  px(ctx, x - 1, y - 7, 1, 5.5, '#a08a64');
  px(ctx, x, y - 7, 1, 5.5, '#dcc79c');
  px(ctx, x - 0.5, y - 8.5, 1, 1.5, '#dcc79c');
}

// ---------------------------------------------------------------- sea cliffs

const CL_B = 80;
/** A rock wall running out along +X with an opening through it: [from, to, centre line j, half thickness, height]. */
const archWall = (i0: number, i1: number, jc: number, th: number, H: (i: number) => number, open: [number, number, number]) => (i: number, j: number): [number, number] | null => {
  const w = th * (1 + fbm(i * 0.14, j * 0.14, 2) * 0.35) * smooth(i1 + 1, i1 - 5, i);
  const d = Math.abs(j - jc - Math.sin(i * 0.12) * 1.2) / Math.max(0.1, w);
  if (i < i0 || i > i1 || d >= 1) return null;
  const hi = H(i) * (1 - d ** 5 * 0.3) * (0.96 + 0.08 * vn(i * 0.4, j * 0.4));
  const u = (i - open[0]) / open[1];
  const lo = Math.abs(u) < 1 ? open[2] * (1 - Math.abs(u) ** 2.4) ** 0.6 : -4;
  return hi > lo + 1 ? [lo, hi] : null;
};
function cliffLand(st: string, p: Params): LandOpts {
  const A = 128;
  const ocean = { shallow: '#4fa3a4', deep: '#1c5480', d: 12, surf: 1.1, mirror: 0.2, glint: 0.75 };
  const lagoon = { shallow: '#86ddc4', deep: '#1f8a9c', d: 13, surf: 0.3, mirror: 0.42, glint: 0.45 };
  switch (st) {
    case 'cliff':
    case 'stacks': {
      const moher = st === 'cliff';
      const H = moher ? 146 : 74;
      // headland after headland, each sheer to the sea
      const edge = (j: number) => (moher ? 40 + 15 * Math.abs(Math.sin(j * 0.085 + 0.5)) - j * 0.12 : 34 + 9 * Math.abs(Math.sin(j * 0.1)) - j * 0.1);
      const list: [number, number, number, number][] = moher ? [[76, 44, 4.5, 82], [68, 62, 2.6, 24]] : [[60, 10, 6, 66], [76, 20, 5, 58], [58, 36, 6.5, 70], [80, 44, 5.5, 60], [62, 60, 6, 66], [98, 34, 4, 44], [94, 60, 4.5, 40], [74, 72, 2.6, 14]];
      const t = towers(list, moher ? 5 : 7, 0.4, 2.5);
      const cliff = (i: number, j: number) => {
        const d = i - edge(j) - fbm(i * 0.16, j * 0.16, 3) * 5;
        return d < 0 ? H + roll(i, j, 4) + Math.min(0, d + 6) * -0.35 : d < 5 ? H * (moher ? (d < 2.4 ? 1 - d / 2.4 * 0.72 : 0.28 * (1 - (d - 2.4) / 2.6)) : 1 - d / 3) : -99;
      };
      const rock = moher ? rockMat({ rock: '#6d6459', rock2: '#524c47', band: 6, dip: 0.015, scree: '#5d6a45', grass: '#74a048', green: 999 }) : rockMat({ rock: '#d3a263', rock2: '#b98347', band: 6, dip: 0.01, scree: '#c79a5c', grass: '#8d9850', green: 999 });
      return { h: (i, j) => { const v = cliff(i, j); const s0 = t(i, j); const d = i - edge(j); const sand = moher ? -99 : 2.4 - Math.max(0, d - 3) * 0.8; return Math.max(v > 0 ? v : sand > -12 ? sand : -12, s0 > 1 ? s0 : -99, -14); }, sharp: true, rough: moher ? 5 : 8, soft: 1, water: { ...ocean, d: moher ? 9 : 14, shallow: moher ? '#4f9a9c' : '#6fc4b4' }, mat: moher ? rock : ((q) => (q.z < 2.6 && q.st < 0.5 ? ramp('#e0b878') : rock(q))) };
    }
    case 'arch': {
      const cabo = flag(p, 'sealions');
      const durdle = p.k === 'durdleDoor';
      const H = cabo ? 88 : durdle ? 84 : 92;
      const edge = (j: number) => (durdle ? 30 + Math.sin(j / 9) * 4 : cabo ? 34 + Math.sin(j / 8) * 5 : 42 - j * 0.12 + Math.sin(j / 7) * 5);
      const jc = 34;
      const e = edge(jc);
      const slab = durdle ? archWall(e - 6, e + 48, jc, 6.5, (i) => 74 - Math.max(0, i - e - 12) * 0.9 - Math.max(0, i - e - 34) * 2.4, [e + 27, 11, 44])
        : cabo ? archWall(e - 6, e + 44, jc, 7, (i) => 86 - Math.max(0, i - e - 14) * 0.5 + 9 * vn(i * 0.35, 2) - Math.max(0, i - e - 32) * 3, [e + 19, 8.5, 48])
        : archWall(e - 6, e + 34, jc, 5.5, (i) => H - 4 - Math.max(0, i - e - 8) * 0.55, [e + 16, 10, 60]);
      const st2 = towers(cabo ? [[e + 56, jc + 4, 5, 46], [e + 66, jc + 10, 3, 20], [e + 50, jc + 14, 2.5, 10]] : durdle ? [[e + 62, 18, 2.5, 8], [e + 58, 60, 2, 6]] : [[e + 52, jc + 9, 4.2, 84], [e + 47, jc + 16, 2, 8]], cabo ? 2.4 : 1.8, 0.4, 2);
      const cliff = (i: number, j: number) => {
        const d = i - edge(j) - fbm(i * 0.16, j * 0.16, 3) * 5;
        const h = H * (durdle ? 0.92 : 1) * (cabo ? 0.75 + 0.5 * ridged(i * 0.09, j * 0.09, 3) : 1) + (durdle ? Math.max(0, 20 - i) * 1.2 : 0);
        return d < 0 ? h + roll(i, j, 3) : d < 4 ? h * (1 - d / 4) ** 0.7 : -99;
      };
      const beach = (i: number, j: number) => (cabo ? (14 - Math.max(0, i - edge(j)) * 0.5 - Math.max(0, 40 - j) * 0.9) * 0.4 : durdle ? (12 - Math.max(0, i - edge(j)) * 0.75 - Math.max(0, 46 - j) * 0.8) * 0.4 : (5 - Math.max(0, i - edge(j)) * 0.7) * 0.4);
      const rock = rockMat(cabo ? { rock: '#b98f68', rock2: '#9c7454', band: 0, scree: '#cba57c' } : durdle ? { rock: '#d8c9a8', rock2: '#bba785', band: 8, dip: 0.5, scree: '#b8b27c', grass: '#7f9a50', green: 999 } : { rock: '#ece5d3', rock2: '#d6cbb2', band: 9, dip: 0.01, scree: '#c9c29c', grass: '#76a04c', green: 999 });
      const sand = sandMat(cabo ? '#efddb4' : durdle ? '#dcc79a' : '#cfc4ae', 0.4);
      return { h: (i, j) => Math.max(cliff(i, j), st2(i, j) > 1 ? st2(i, j) : -99, clamp(beach(i, j), -12, 4)), slab, sharp: true, rough: 7, soft: 1, water: durdle ? { ...lagoon, surf: 0.7, deep: '#1f7f9e', d: 10 } : { ...ocean, shallow: '#6fc0b8', deep: '#1f6a94' },
        mat: (q) => (q.z < 4 && q.st < 0.5 ? sand(q) : rock(q)), slabMat: rock };
    }
    case 'cave': {
      // Benagil: a sandstone roof over a hidden beach, the sky falling through a round hole
      const ci = 58;
      const cj = 42;
      const top = 74;
      const edge = (i: number, j: number) => i + j * 0.55 - 88 + fbm(i * 0.11, j * 0.11, 3) * 7 + Math.sin((i - j) * 0.13) * 3;
      const d2 = (i: number, j: number) => len2((i - ci) / 22, (j - cj) / 20) * (1 + fbm(i * 0.1, j * 0.1, 2) * 0.12);
      const gate = (i: number, j: number) => (len2(i - 78, j - 40) < 10 || len2(i - 62, j - 62) < 9);
      const inside = (i: number, j: number) => d2(i, j) < 1 || gate(i, j);
      const rock = rockMat({ rock: '#dba862', rock2: '#c48843', band: 7, dip: 0.02, scree: '#d8b06c', grass: '#8c9850', green: 999 });
      const sand = sandMat('#f0d9a4', 0.4);
      return {
        h: (i, j) => (edge(i, j) < 0 && !inside(i, j) ? top + roll(i, j, 4) : clamp((edge(i, j) < 0 ? 5 - Math.max(0, i + j * 0.7 - 86) * 0.4 : -edge(i, j) * 0.5 - 1), -12, 3)),
        slab: (i, j) => {
          if (edge(i, j) >= 0 || !(inside(i, j) || inside(i - 1.5, j) || inside(i + 1.5, j) || inside(i, j - 1.5) || inside(i, j + 1.5))) return null;
          const d = d2(i, j);
          const hole = len2(i - ci + 1, j - cj + 1) / 7.2 + fbm(i * 0.2, j * 0.2, 2) * 0.12 - 0.35;
          if (hole < 1) return null;
          const g = Math.min(len2(i - 78, j - 40) / 10, len2(i - 62, j - 62) / 9);
          const lo = Math.max(d < 1 ? 58 * (1 - d * d) ** 0.4 : 0, g < 1 ? 40 * (1 - g * g) ** 0.5 : 0);
          return [lo, top + roll(i, j, 4)];
        },
        sharp: true, rough: 5, soft: 1, water: { ...lagoon, shallow: '#7fd6c4', deep: '#1c7f9c', surf: 0.7 }, mat: (q) => (q.z < 4.4 && q.st < 0.5 ? sand(q) : rock(q)), slabMat: rock,
      };
    }
    case 'canal': {
      // Corinth: a ruler-straight cut; the near bank is sliced low so the water shows
      const rock = rockMat({ rock: '#cbb48c', rock2: '#ad946c', band: 8, dip: 0.03, scree: '#c4b07c', grass: '#8f9a56', green: 999 });
      const hNear = (j: number) => mix(98, 13, smooth(17, 25, j));
      return { h: (i, j) => {
        const w = fbm(i * 0.12, j * 0.12, 3);
        if (i < 50) return 98 + roll(i, j, 3) - clamp((i - 47.4 + w) / 2.6) * 97;
        if (i < 69) return -9;
        return Math.max(1.5, hNear(j)) * clamp((i - 69 + w * 0.6) / 1.6) + roll(i, j, 2) - 0.5;
      }, sharp: true, rough: 5, soft: 1, water: { shallow: '#58b4ae', deep: '#1f8092', d: 9, mirror: 0.45, glint: 0.4 }, mat: rock };
    }
    case 'fjord': {
      const milford = flag(p, 'waterfall');
      const m = milford
        ? massif(A, CL_B, [[[0, 78, 90], [4, 56, 170], [6, 38, 120], [12, 26, 176], [22, 16, 252], [30, 12, 196], [44, 6, 120], [66, 1, 168], [92, 0, 120], [120, 0, 60]], [[22, 16, 252], [30, 26, 150], [38, 34, 40]]], 8.5, { amp: 0.26, freq: 0.1, hollow: 0.45, warp: 4, inset: 4 })
        : massif(A, CL_B, [[[0, 80, 120], [4, 62, 190], [8, 44, 150], [14, 26, 214], [26, 10, 176], [44, 4, 220], [66, 2, 160], [90, 0, 190], [118, 0, 110]], [[4, 62, 190], [22, 64, 90]], [[14, 26, 214], [34, 34, 80]], [[44, 4, 220], [58, 20, 80]], [[90, 0, 190], [100, 12, 60]]], 7, { amp: 0.3, freq: 0.09, hollow: 0.4, inset: 4 });
      return { h: (i, j) => { const v = m(i, j); return v > 9 ? v - 8 : -9 + v; }, erode: 0.6, rough: 11, soft: 1.8, tall: 0.86, water: { shallow: '#3f7f86', deep: '#1d4a62', d: 9, mirror: 0.6, glint: 0.4 },
        mat: rockMat(milford ? { rock: '#5f625e', rock2: '#4c504e', band: 0, snow: 172, cling: 0.42, scree: '#71746c', wood: '#33593a', woodTop: 104, grass: '#5f7f48', green: 130 } : { rock: '#706e68', rock2: '#5a5a56', band: 0, snow: 150, cling: 0.44, scree: '#8a877e', wood: '#3a6638', woodTop: 84, grass: '#6f9448', green: 124 }) };
    }
    case 'pulpit': {
      const block0 = (i: number, j: number) => {
        // Preikestolen: a square block of granite, dead flat, over 600 m of air
        const w = fbm(i * 0.2, j * 0.2, 2) * 1.6;
        if (i < 46 + w && j > 33 + w && j < 58 + w) return 168;
        // behind the pulpit the wall falls back, so the block stands out against the fjord
        if (i < 25 + fbm(j * 0.1, 2, 3) * 9 - Math.max(0, 36 - j) * 1.1) return 168 + (Math.max(0, 22 - i) * 0.2 + ridged(i * 0.1, j * 0.1, 3) * 10) * smooth(32, 46, j) - Math.max(0, j - 58) * 0.4;
        const d = Math.max(0, i - 46, j > 58 ? Math.min(i - 24, 99) : 0);
        return d < 6 ? 22 * (1 - d / 6) ** 1.5 : -99;
      };
      const far = massif(A, CL_B, [[[44, 2, 90], [66, 2, 136], [92, 0, 104], [122, 0, 70]]], 7, { amp: 0.35, freq: 0.1, hollow: 0.4, inset: 3 });
      const rock = rockMat({ rock: '#9a948a', rock2: '#807b74', band: 0, scree: '#8f9076', grass: '#7a8a52', green: 999 });
      const bare = ramp('#b3aca0');
      const woods = rockMat({ rock: '#6f7070', band: 0, wood: '#3f6640', woodTop: 70, grass: '#7a8f58', green: 200, scree: '#83847c' });
      const crack = ramp('#6f6962');
      return { h: (i, j) => Math.max(block0(i, j), far(i, j) > 6 ? far(i, j) - 5 : -9), sharp: true, rough: 8, soft: 1.05, tall: 0.88, water: { shallow: '#3f7f8c', deep: '#1c4868', d: 9, mirror: 0.5, glint: 0.45 },
        mat: (q) => {
          if (q.i > 42 && q.j < 28) return woods(q);
          if (q.i > 24 && q.j > 34 && q.j < 58 && q.z > 160 && q.st < 0.4) return Math.abs(q.i - 31 - q.n * 2) < 0.4 ? crack : bare;
          return rock(q);
        } };
    }
    case 'lofoten': {
      const m = massif(A, CL_B, [[[0, 60, 90], [4, 46, 176], [8, 32, 130], [14, 18, 214], [22, 10, 150], [34, 4, 226], [48, 2, 150], [62, 1, 196], [80, 0, 130], [98, 0, 164], [122, 0, 70]], [[14, 18, 214], [26, 28, 90]], [[34, 4, 226], [46, 18, 80]]], 8.5, { amp: 0.5, freq: 0.13, hollow: 0.65, warp: 4, inset: 3 });
      const coast = (i: number, j: number) => (j - 62 - Math.sin(i / 9) * 3 - fbm(i * 0.12, j * 0.12, 3) * 6) * 0.9;
      const rock = rockMat({ rock: '#605f62', rock2: '#4b4b50', band: 0, snow: 72, cling: 0.42, scree: '#7d7b78', grass: '#7a9450', green: 84 });
      const skerry = rockMat({ rock: '#8f8a80', band: 0, grass: '#86a054', green: 999, scree: '#a39d90' });
      return { h: (i, j) => { const v = m(i, j); return Math.max(v > 8 ? v - 7 : -9 + v, Math.min(5, coast(i, j)) + (coast(i, j) > 0 ? vn(i * 0.3, j * 0.3) * 3 : 0)); }, erode: 0, rough: 12, soft: 1.8, tall: 0.84, water: { shallow: '#4f9aa0', deep: '#1c4c6c', d: 9, surf: 0.4, mirror: 0.45, glint: 0.5 }, mat: (q) => (q.j > 50 ? skerry(q) : rock(q)) };
    }
    case 'karst': {
      const li = flag(p, 'raft');
      const list: [number, number, number, number][] = [];
      if (li) list.push([6, 14, 8, 118], [20, 4, 7, 150], [36, 7, 8, 104], [50, 3, 6, 136], [66, 8, 9, 92], [82, 4, 7, 126], [98, 10, 8, 84], [113, 5, 7, 104], [8, 38, 8, 90], [24, 24, 7, 76], [48, 22, 6, 60], [84, 22, 6, 56], [4, 60, 5, 52]);
      else if (p.k === 'halong') list.push([14, 10, 9, 96], [25, 14, 7, 70], [40, 5, 7, 118], [48, 10, 6, 84], [70, 6, 9, 104], [80, 10, 6, 66], [102, 8, 8, 88], [112, 14, 5, 52], [8, 40, 7, 64], [16, 45, 5, 40], [46, 32, 8, 78], [54, 37, 5, 50], [92, 34, 7, 60], [99, 38, 4, 36], [66, 54, 4, 34], [114, 56, 5, 40]);
      else {
        // a ring of cliffs round a lagoon
        for (let k = 0; k < 15; k++) {
          const a = 2.3 + (k / 14) * 3.9;
          list.push([58 + Math.cos(a) * 52, 40 + Math.sin(a) * 34, 8 + (h2(k, 123) % 5), 72 + (h2(k, 124) % 70)]);
        }
        list.push([104, 58, 5, 40], [94, 66, 3.5, 24], [70, 30, 4, 36]);
      }
      const ok = list.filter(([i, j, r]) => i > -4 && j > -4 && i + r < 124 && j + r < 77);
      const t = memo(A, CL_B, towers(ok, li ? 2.2 : 3.4, 0.55, li ? 4 : 0));
      const river = (i: number, j: number) => Math.abs(j - 50 - Math.sin(i / 17) * 9 + (i - 64) * 0.12) - 11;
      const cove = (i: number, j: number) => 12 - len2((i - 22) / 1.3, (j - 58) / 0.9) + fbm(i * 0.1, j * 0.1, 2) * 4;
      const rock = rockMat({ rock: li ? '#9a958a' : '#b0a594', rock2: li ? '#807c74' : '#8d8478', band: 0, scree: '#5f8a4a', wood: '#3a7038', woodTop: 999, grass: '#558a44', green: 999 });
      const tide = ramp('#4a4038');
      const sand = sandMat('#f3e6c6', 0.4);
      const field = groundMat('#6fa04a', '#83b058', '#5f9042');
      return { h: (i, j) => { const v = t(i, j); return Math.max(v > 1 ? v : -99, li ? clamp(river(i, j) * 0.8, -8, 3) : p.k === 'halong' ? -10 : clamp(cove(i, j) * 0.6, -12, 3)); }, sharp: true, rough: li ? 6 : 8, soft: 0.9, tall: 0.94,
        water: li ? { shallow: '#7fb49a', deep: '#3a7f78', d: 7, mirror: 0.6, glint: 0.35 } : p.k === 'halong' ? { shallow: '#5fae9c', deep: '#2f7f7c', d: 11, mirror: 0.5, glint: 0.45 } : lagoon,
        mat: (q) => {
          const v = t(q.i, q.j);
          if (v < 3.5) return li ? field(q) : sand(q);
          if (!li && q.z < 3.4) return tide; // undercut at the tide line
          if (q.st > 0.62 && q.z < v * 0.96 && vn((q.i - q.j) * 0.35, q.z * 0.03 + q.i * 0.02) > (li ? 0.6 : 0.5)) q.st = 0.95;
          return rock(q);
        } };
    }
    case 'stack': {
      const lime = rockMat({ rock: '#b39c80', rock2: '#8f7a64', band: 0, scree: '#5f8a4a', wood: '#3a7038', woodTop: 999, grass: '#558a44', green: 999 });
      if (p.k === 'aphroditeRock') {
        const t = towers([[58, 34, 10, 66], [70, 40, 7, 42], [48, 40, 5, 26], [84, 34, 4, 20], [30, 46, 5, 30], [36, 50, 3, 14], [92, 44, 2, 8]], 1.9, 0.6, 3);
        const chalk = rockMat({ rock: '#d6cab2', rock2: '#b5a78c', band: 7, dip: 0.6, scree: '#c9bda2', grass: '#8f9a5c', green: 999 });
        const peb = [ramp('#b9b2a6'), ramp('#9c958a'), ramp('#d2cbbd')];
        const hill = (i: number, j: number) => 54 * smooth(26, 2, i + fbm(i * 0.1, j * 0.1, 3) * 7) * smooth(80, 44, j);
        const beach = (i: number, j: number) => (j - 56 - Math.sin(i / 13) * 6) * 0.45;
        return { h: (i, j) => Math.max(t(i, j) > 1 ? t(i, j) : -99, hill(i, j) > 1 ? hill(i, j) : -99, clamp(beach(i, j), -12, 4)), sharp: true, rough: 7, soft: 1, water: { ...ocean, shallow: '#7fd0c4', deep: '#1f6f9c', surf: 1 },
          mat: (q) => (q.z < 4.4 && q.st < 0.6 && q.j > 40 ? peb[q.m > 0.66 ? 2 : q.m < 0.3 ? 1 : 0] : chalk(q)) };
      }
      // Ko Tapu: 20 m of limestone standing on a waist, under the cliffs of Khao Phing Kan
      const t = towers([[28, 10, 15, 118], [8, 14, 14, 140], [6, 40, 12, 104], [46, 4, 9, 80], [100, 8, 9, 64], [116, 18, 7, 40]], 4, 0.5);
      const waist = (i: number, j: number) => { const d = len2(i - 72, j - 42); return d < 3.6 ? 46 * (1 - (d / 3.6) ** 4) : -99; };
      const beach = (i: number, j: number) => (15 - len2((i - 30) / 1.6, (j - 56) / 0.95) + fbm(i * 0.1, j * 0.1, 2) * 4) * 0.5;
      const sand = sandMat('#f0e2c2', 0.4);
      const tide = ramp('#4a4038');
      return { h: (i, j) => Math.max(t(i, j) > 1 ? t(i, j) : -99, waist(i, j), clamp(beach(i, j), -12, 3)), sharp: true, rough: 8, soft: 0.9, water: lagoon,
        slab: (i, j) => {
          const w = 1 + fbm(i * 0.3, j * 0.3, 2) * 0.35;
          const d = len2(i - 72, j - 42) / (8.4 * w);
          if (d >= 1) return null;
          return [6 + 68 * d ** 1.15, 84 + 14 * (1 - d * d) + vn(i * 0.5, j * 0.5) * 7];
        },
        mat: (q) => (q.z < 3.2 && t(q.i, q.j) < 3 && q.i < 64 ? sand(q) : q.z < 3.4 ? tide : lime(q)), slabMat: (q) => { if (q.z < 84) q.st = 0.95; return lime(q); } };
    }
    default:
      return { h: (i) => (i < 46 ? 100 : -9), sharp: true, rough: 8, water: ocean, mat: rockMat({ rock: '#6a6058', grass: '#6a9a46', green: 999 }) };
  }
}

function seaCliffScene(p: Params): LandmarkSprite {
  const st = String(p.style ?? '');
  return scene(128, CL_B, cliffLand(st, p), (s) => {
    const { ctx, f, land, gx, gy } = s;
    const L = layer();
    const afloat = (i: number, j: number, kind: string, c?: string) => {
      const q = s.q(i, j);
      if (land.raw(i, j) < -0.5) L.add(i + j, () => boat(ctx, q.x + ((f * 2) % 4) * (kind === 'junk' || kind === 'raft' ? 1 : 0), q.y, kind, f, c));
    };
    /** A fall from the land's edge at (i, j) down to the water in front of it. */
    const fall = (i: number, j: number, w: number) => {
      const a = s.g(i, j);
      let k = 0;
      while (k < 60 && land.raw(i + k * 0.5, j + k * 0.5) > 0.5) k++;
      const b = s.q(i + k * 0.5, j + k * 0.5);
      waterfallStrip(ctx, a.x - w / 2, a.y, w, b.y - a.y, f);
    };
    switch (st) {
      case 'cliff':
        if (p.tower) {
          on(s, L, 30, 30, (x, y) => {
            // O'Brien's Tower
            cyl(ctx, x, y, 5, 19, '#8f877a');
            for (let v = 2; v < 19; v += 2) for (let u = -5; u < 5; u += FINE) if ((R(u * 2) + (v % 4)) % 5 === 0) px(ctx, x + u, y - v + Math.sqrt(1 - (u / 5) ** 2) * 2.5, 1, FINE, u < 0 ? '#5f594f' : '#a39b8c');
            for (let k = -5; k < 5; k += 2) px(ctx, x + k, y - 22, 1, 3, k < 0 ? '#6f685d' : '#a39b8c');
            px(ctx, x + 1, y - 10, 1.5, 3, '#2f2b28');
          });
          walkers(s, L, 9, 20, 6, 14, 34, 50);
        }
        break;
      case 'stacks':
        scatter(s, L, 40, 6, (i, _j, z) => z > 60 && i < 40, (x, y) => bush(ctx, x, y, 3, '#7d8a48'));
        break;
      case 'arch':
        if (p.sealions) {
          for (let k = 0; k < 7; k++) on(s, L, 46 + k * 4, 56 + (k % 3) * 4, (x, y) => beast(ctx, x, y, 'sealion', k % 2 ? 1 : -1));
          afloat(92, 58, 'longtail');
        } else walkers(s, L, 8, 6, 2, 40, 60, 38);
        break;
      case 'cave': {
        const q = s.q(58, 42, 74);
        // the shaft of light through the skylight
        for (let y = 0; y < 66; y += 1) px(ctx, q.x - 9 + y * 0.06, q.y + 4 + y, 16 + y * 0.1, 1, `rgba(255,240,190,${(0.13 - y * 0.0013).toFixed(3)})`);
        for (let k = 0; k < 6; k++) afloat(92 + (k % 3) * 8, 36 + k * 6, 'kayak', UMB[k % 5]);
        scatter(s, L, 90, 5, (_i, _j, z) => z > 60, (x, y) => bush(ctx, x, y, 3, '#7a8a46'));
        break;
      }
      case 'canal': {
        L.add(60, () => {
          // the iron road bridge
          const a = s.q(48, 11, 99);
          const b = s.q(71, 11, 99);
          for (let x = 0; x <= b.x - a.x; x += FINE) {
            const y = a.y + x / 2;
            const d = 5 + 6 * Math.abs(x / (b.x - a.x) - 0.5) ** 1.4 * 2;
            px(ctx, a.x + x, y, FINE, 1.5, '#6f7a80');
            px(ctx, a.x + x, y + d, FINE, 1, '#4c565c');
            if (R(x * 2) % 8 < 1) px(ctx, a.x + x, y, FINE, d, '#5d686e');
            px(ctx, a.x + x, y + (R(x * 2) % 8) * d / 8, FINE, FINE, '#5d686e');
            px(ctx, a.x + x, y - 3, FINE, FINE, '#8f9a9f');
          }
        });
        const sh = s.q(59.5, 52 + ((f * 2) % 6));
        L.add(112, () => {
          // a cruise ship filling the cut from wall to wall, seen from the bow
          const { x, y } = sh;
          for (let u = -11; u < 11; u += FINE) {
            const t = Math.abs(u) / 11;
            px(ctx, x + u, y - 15 + t * 1.5, FINE, 15 - t * t * 7, u < 0 ? '#b8c0c6' : '#e6eaec');
            px(ctx, x + u, y - 4 - t * 3, FINE, 4 - t * 3.6, u < 0 ? '#26384e' : '#35507a');
          }
          px(ctx, x - 9, y - 24, 9, 10, '#c3cad0');
          px(ctx, x, y - 24, 9, 10, '#f2f4f5');
          for (let k = 0; k < 3; k++) px(ctx, x - 8, y - 22 + k * 3, 16, 1.5, '#53687c');
          px(ctx, x - 6, y - 29, 12, 5, '#dfe4e6');
          px(ctx, x - 5, y - 28, 10, 1.5, '#34485c');
          px(ctx, x - 3, y - 36, 5, 7, '#c0443a');
        });
        scatter(s, L, 110, 5, (i, _j, z) => (i < 46 || i > 74) && z > 1, (x, y, k) => (k % 4 ? bush(ctx, x, y, 3, '#7f8a48') : tree(ctx, x, y, 4, '#6a8044')));
        break;
      }
      case 'fjord': {
        const mil = flag(p, 'waterfall');
        scatter(s, L, 420, 4, (_i, _j, z, sl) => z > 1 && z < (mil ? 74 : 60) && sl < 9, (x, y, k) => (k % 3 ? pine(ctx, x, y, 8 + (k % 4), '#33583a') : tree(ctx, x, y, 3, '#4d7a40')));
        if (mil) {
          L.add(60, () => fall(8, 57, 3));
          afloat(74, 52, 'ship');
        }
        if (p.ship) {
          // the Seven Sisters
          for (let k = 0; k < 7; k++) L.add(70, () => fall(10 + k * 1.1, 62 - k * 3.6 + (k % 2), 1.5 + (k % 3) * 0.5));
          afloat(76, 48, 'ship');
        }
        break;
      }
      case 'pulpit':
        walkers(s, L, 14, 21, 28, 35, 17, 21);
        scatter(s, L, 40, 4, (i, _j, z) => i < 22 && z > 60, (x, y) => bush(ctx, x, y, 2, '#6f8248'));
        for (let k = 0; k < 2; k++) afloat(84 + k * 18, 58 - k * 20, k ? 'sail' : 'ship');
        break;
      case 'lofoten': {
        for (let k = 0; k < 8; k++) {
          const i = 6 + k * 15;
          const j = 56 + (k % 3) * 3;
          L.add(i + j + 6, () => {
            // red rorbuer on stilts with white trim and turf-dark roofs
            stilts(s, i, j, 9, 7, 6);
            B(ctx, gx, gy, i - 1, j - 1, 5, 11, 9, 1, '#a08a6c');
            B(ctx, gx, gy, i, j, 6, 9, 7, 8, { top: '#9a3a2c', left: '#84291f', right: '#b8432f' });
            paintY(ctx, gx, gy, j + 7, i, i + 9, 6, 14, (u, v) => { const q = (u - i) % 4.4; return q > 1.2 && q < 3.2 && v > 8.5 && v < 12.5 ? (q < 1.6 || q > 2.8 || v < 9 || v > 12 ? '#d8d4ca' : '#4a5a66') : u * 2 % 1 < 0.3 ? '#74241b' : null; });
            paintX(ctx, gx, gy, i + 9, j, j + 7, 6, 14, (u, v) => { const q = u - j; return q > 2.2 && q < 4.6 && v > 8.5 && v < 12.5 ? (q < 2.7 || q > 4.1 || v < 9 || v > 12 ? '#f4f0e6' : '#5f7484') : null; });
            roofX(ctx, gx, gy, i - 0.7, j - 0.7, 14, 10.4, 8.4, 7, '#4c4a48');
          });
        }
        for (let k = 0; k < 3; k++) on(s, L, 26 + k * 32, 74, (x, y) => {
          for (const d of [-9, 0, 9]) {
            line(ctx, x + d - 3, y + d * 0.5, x + d, y - 11 + d * 0.5, '#8a6c4c', FINE);
            line(ctx, x + d + 3, y + d * 0.5, x + d, y - 11 + d * 0.5, '#a5845e', FINE);
          }
          line(ctx, x - 10, y - 16, x + 10, y - 6, '#8a6c4c', FINE);
          for (let m = -9; m < 9; m += 1) px(ctx, x + m, y - 10.5 + m * 0.5, FINE, 4, m % 2 ? '#cfc0a4' : '#a8987c');
        });
        for (let k = 0; k < 3; k++) afloat(40 + k * 26, 44 + (k % 2) * 6, 'canoe', '#b0402f');
        break;
      }
      case 'karst':
      case 'stack': {
        const li = flag(p, 'raft');
        const aph = p.k === 'aphroditeRock';
        if (!aph) scatter(s, L, 420, 7, (_i, _j, z, sl) => z > 16 && sl < 12, (x, y, k) => tree(ctx, x, y, 3 + (k % 3), ['#3a7038', '#4f8840', '#2f6032'][k % 3]));
        if (li) scatter(s, L, 90, 8, (i, j, z) => z > 1 && z < 6 && i + j > 100, (x, y, k) => (k % 3 ? tree(ctx, x, y, 5 + (k % 3), '#5a9444') : bush(ctx, x, y, 4, '#6fa04a')));
        else if (!aph && p.k !== 'halong') scatter(s, L, 26, 9, (i, _j, z) => z > 1.6 && z < 5 && i < 60, (x, y, k) => palm(ctx, x, y, 18 + (k % 3) * 3, k % 2 ? 5 : -5));
        const kind = p.junk ? 'junk' : li ? 'raft' : p.bangka ? 'bangka' : 'longtail';
        if (!aph) for (const [i, j] of p.junk ? [[34, 60], [84, 62], [78, 40]] : [[50, 56], [74, 62], [96, 50], [112, 66], [62, 44]] as [number, number][]) afloat(i, li ? 50 + Math.sin(i / 17) * 9 - (i - 64) * 0.12 : j, kind, li ? UMB[i % 5] : '#a8402f');
        else walkers(s, L, 10, 5, 10, 62, 110, 16);
        break;
      }
    }
    L.run();
  }, 3, 3);
}

// ---------------------------------------------------------------- dunes

/** Field of sharp-crested dunes: a long windward slope, a steep slip face toward the left. */
function dunesAt(i: number, j: number, len: number, H: number, seed = 0, dir = 0.55) {
  const w = fbm(i * 0.018 + seed, j * 0.022, 2) * 1.1;
  const u = (i * Math.cos(dir) - j * Math.sin(dir)) / len + w + seed;
  const k = Math.floor(u);
  const t = u - k;
  const tall = 0.55 + 0.6 * vn(k * 3.7 + seed, (i * Math.sin(dir) + j * Math.cos(dir)) * 0.02);
  const p = t < 0.34 ? (t / 0.34) ** 1.2 : ((1 - t) / 0.66) ** 1.5;
  return p * H * tall;
}
/** Crescent dunes [i, j, half width, height]: an easy slope up the wind, a knife-edge crest and a slip face between two horns. */
function crescents(list: readonly (readonly [number, number, number, number])[]) {
  return (i: number, j: number) => {
    let best = 0;
    for (const [ci, cj, r, H] of list) {
      const di = i - ci + fbm(i * 0.05 + ci, j * 0.05, 2) * 5;
      const dj = j - cj + fbm(i * 0.05, j * 0.05 + cj, 2) * 5;
      const u = -0.62 * di + 0.78 * dj; // down the wind
      const v = (0.78 * di + 0.62 * dj) / r;
      if (v < -1 || v > 1) continue;
      const crestU = r * 0.75 * v * v + Math.sin(v * 4 + ci) * r * 0.06;
      const top = H * (1 - v * v) ** 0.8;
      const d = u - crestU;
      const z = d < 0 ? top * clamp(1 + d / (r * 1.25)) ** 1.35 : top - (d * H) / (r * 0.42);
      if (z > best) best = z;
    }
    return best;
  };
}
function dryLand(st: string): LandOpts {
  const A = 128;
  const B0 = 80;
  const front = (i: number, j: number, w = 14) => inset(i, j, A, B0, w);
  const red = { rock: '#b8603c', rock2: '#9c4a2e', band: 9, dip: 0.01, scree: '#c47a50' };
  switch (st) {
    case 'rum': {
      const t = memo(A, B0, towers([[12, 12, 17, 150], [34, 4, 12, 118], [66, 4, 13, 104], [96, 6, 19, 160], [112, 14, 11, 112], [6, 52, 13, 112], [48, 24, 7, 52], [76, 32, 4, 24]], 4, 0.6, 7));
      const rock = rockMat({ rock: '#b0704c', rock2: '#8f523a', band: 14, dip: 0.02, scree: '#c98a5c', floor: '#d98f5c', floorTop: 4 });
      const sand = sandMat('#d98a58', 0.7);
      return { h: (i, j) => Math.max(t(i, j) * front(i, j), 0) + 2 + dunesAt(i, j, 34, 5) * (t(i, j) > 1 ? 0 : 1), sharp: true, rough: 12, soft: 1.1, mat: (q) => (t(q.i, q.j) > 3 ? rock(q) : sand(q)) };
    }
    case 'buttes': {
      const m = (ci: number, cj: number, r: number, H: number, ell2 = 1) => (i: number, j: number) => mesa(len2((i - ci) / ell2, j - cj) + fbm(i * 0.16, j * 0.16, 3) * 2.6, r, H, 0.42, 15, 1.2);
      const parts = [m(22, 30, 7.5, 128), m(33, 38, 2.2, 104), m(66, 14, 8, 134, 1.2), m(54, 9, 2.2, 108), m(100, 18, 11, 116, 1.5), m(6, 6, 7, 92)];
      const rock = rockMat({ ...red, rock: '#b9593a', rock2: '#95432c', band: 7 });
      const sand = groundMat('#c9764c', '#bb683f', '#d6875a');
      const road = ramp('#d9a47c');
      return { h: (i, j) => { let v = 0; for (const f of parts) v = Math.max(v, f(i, j)); return v * front(i, j, 8) + roll(i, j, 2); }, sharp: true, rough: 7, soft: 1.1, mat: (q) => { if (q.z < 4) return Math.abs(q.j - 58 - Math.sin(q.i / 12) * 5) < 1.4 ? road : sand(q); return rock(q); } };
    }
    case 'sahara': {
      // Erg Chebbi: crescents marching to the left, the big star dunes of the erg behind them
      const d = memo(A, B0, crescents([[30, 14, 24, 62], [70, 10, 22, 54], [106, 12, 20, 44], [12, 40, 17, 32], [48, 38, 19, 38], [86, 36, 18, 34], [116, 42, 14, 24], [30, 62, 13, 18], [66, 66, 12, 13], [120, 66, 10, 12]]));
      return { h: (i, j) => 1.5 + (d(i, j) + dunesAt(i, j, 20, 3, 5, 0.75)) * front(i, j, 10), sharp: true, rough: 0, soft: 0.95, shadow: 0.85, mat: sandMat('#e39a56', 0.7) };
    }
    case 'gobi': {
      // Khongoryn Els: a belt of pale dunes above the stony steppe
      const d = memo(A, B0, crescents([[18, 10, 20, 46], [48, 8, 21, 52], [80, 9, 20, 46], [110, 10, 18, 38], [6, 32, 15, 28], [34, 30, 16, 30], [66, 30, 16, 32], [96, 31, 15, 27], [120, 34, 11, 18], [18, 50, 10, 13], [52, 50, 11, 14]]));
      const sand = sandMat('#dcb877', 0.7);
      const steppe = groundMat('#b9a26c', '#a99a62', '#c4ae7c', '#9c9a5c');
      const belt = (i: number, j: number) => j - 47 - Math.sin(i / 11) * 4 - fbm(i * 0.08, j * 0.08, 2) * 6;
      return { h: (i, j) => 1.5 + d(i, j) * front(i, j, 10) + roll(i, j, 1), sharp: true, rough: 0, soft: 0.95, shadow: 0.85, mat: (q) => (q.z < 4 && belt(q.i, q.j) > (q.m - 0.5) * 5 ? steppe(q) : sand(q)) };
    }
    case 'deadvlei': {
      const pan = (i: number, j: number) => len2((i - 74) / 56, (j - 52) / 25) + fbm(i * 0.06, j * 0.06, 2) * 0.14;
      const sand = sandMat('#cf6636', 0.9);
      const clay = [ramp('#ece0cc'), ramp('#dccdb4')];
      return { h: (i, j) => { const d = pan(i, j); return d < 1 ? 1 : 1 + Math.min(1, (d - 1) * 1.7) * (16 + 84 * smooth(46, 4, j) * smooth(124, 50, i) + dunesAt(i, j, 58, 46, 1, 0.9)) * smooth(0, 8, B0 - j) * smooth(0, 12, A - i); }, rough: 0, soft: 1.3, tall: 0.95,
        mat: (q) => {
          if (pan(q.i, q.j) >= 1.01 + q.m * 0.03) return sand(q);
          const c = Math.abs(vn(q.i * 0.5, q.j * 0.5) - 0.5);
          if (c < 0.03) q.t -= 1.4; // mud cracks
          return clay[q.n > 0.55 ? 1 : 0];
        } };
    }
    case 'crater': {
      const d = (i: number, j: number) => len2(i - 62, j - 40) / 33 + fbm(i * 0.14, j * 0.14, 3) * 0.05;
      const sand = groundMat('#c9ae84', '#b99c72', '#d6bd94');
      const wall = rockMat({ rock: '#8a6a4c', rock2: '#6a4d38', band: 5, scree: '#6a4a34' });
      const hot = [ramp('#ffb347'), ramp('#e8622a'), ramp('#8a3018')];
      return { h: (i, j) => { const v = d(i, j); return v > 1 ? 1.5 + roll(i, j, 1) : -Math.min(46, (1 - v) * 260) - 4 * vn(i * 0.4, j * 0.4); }, sharp: true, rough: 4, soft: 0.9, shadow: 0,
        mat: (q) => {
          const v = d(q.i, q.j);
          if (v > 1) return sand(q);
          const g = clamp((-q.z - 16) / 30);
          if (q.m < g * 0.42 + (v < 0.8 ? 0.1 : 0)) { q.t = 6; return hot[q.m < 0.12 ? 0 : 1]; }
          q.t += g * 3;
          return g > 0.55 && q.n > 0.4 ? hot[2] : wall(q);
        } };
    }
    case 'arch': {
      // slickrock bowl under Delicate Arch, the La Sal range beyond
      const sal = memo(A, B0, massif(A, B0, [[[8, 6, 40], [26, 2, 84], [44, 1, 104], [62, 0, 78], [84, 0, 92], [110, 0, 40]]], 7, { amp: 0.4, freq: 0.12, hollow: 0.6 }));
      const rock = memo(A, B0, (i: number, j: number) => 9 + 15 * smooth(1.2, 0.3, len2((i - 62) / 44, (j - 40) / 24)) + ridged(i * 0.05, j * 0.05, 2) * 6 - 14 * smooth(20, 6, len2(i - 88, j - 58)));
      const slick = rockMat({ rock: '#d08a5c', rock2: '#bd7448', band: 5, dip: 0.12, scree: '#dc9c6e' });
      const far = rockMat({ rock: '#76808f', rock2: '#667080', band: 0, snow: 46, cling: 0.5, scree: '#7f8a92', wood: '#5a7068', woodTop: 26 });
      return { h: (i, j) => Math.max(sal(i, j), rock(i, j) * front(i, j, 6), 1) + 1, rough: 3, soft: 1.1,
        slab: (i, j) => {
          const u = (i - j - 20) / 2; // the arch stands square to the viewer
          const v = (i + j - 100) / 2;
          const wob = fbm(i * 0.3, j * 0.3, 2) * 1.2;
          if (Math.abs(u) > 15 || Math.abs(v + wob * 0.6) > 3.4) return null;
          const base = rock(i, j) - 2;
          const e = 1 - (Math.abs(v + wob * 0.6) / 3.4) ** 4 * 0.12;
          const hi = base + (112 - (u / 15) ** 2 * 12 - Math.max(0, Math.abs(u) - 11) ** 2 * 1.6) * e;
          const x = (u + 0.8) / (9.4 + wob * 0.4);
          const lo = Math.abs(x) < 1 ? base + 88 * (1 - Math.abs(x) ** 2.6) ** 0.55 : base;
          return hi > lo ? [lo, hi] : null;
        },
        mat: (q) => (q.z > 6 && sal(q.i, q.j) > rock(q.i, q.j) ? far(q) : slick(q)), slabMat: rockMat({ rock: '#d4804e', rock2: '#bb6638', band: 8, dip: 0.01, scree: '#dc9464' }) };
    }
    case 'nazca': {
      const hills = massif(A, B0, [[[0, 40, 30], [10, 14, 52], [34, 3, 60], [70, 0, 44], [120, 0, 26]]], 5, { amp: 0.6, freq: 0.1 });
      const plain = groundMat('#b08a66', '#a37d5a', '#bd9873');
      const rock = rockMat({ rock: '#a27c60', rock2: '#8a664e', band: 0, scree: '#b28e6e' });
      return { h: (i, j) => Math.max(hills(i, j), 1), erode: 1, rough: 4, soft: 1.3, mat: (q) => { if (q.z > 3) return rock(q); if (q.m > 0.86) q.t -= 1.5; return plain(q); } };
    }
    case 'lencois': {
      const sand = sandMat('#f3efe4', 0.5);
      return { h: (i, j) => dunesAt(i, j, 46, 19, 3, 0.95) - 4.5 + fbm(i * 0.05, j * 0.05, 2) * 3, soft: 0.95, water: { shallow: '#9fe0d8', deep: '#2f86b4', d: 7, surf: 0.1, mirror: 0.3, glint: 0.4 }, mat: sand };
    }
    case 'atacama': {
      const vol = (i: number, j: number) => volcano(len2((i - j - 14) / 2.3, (i + j - 34) / 1.6), 178, 34, 1.5, 2, 4);
      const ridge = (i: number, j: number) => 28 * ridged(i * 0.045 + 3, j * 0.07, 3) * smooth(60, 30, j) * smooth(8, 30, i + j - 40) + 18 * smooth(24, 6, i) * smooth(80, 60, j) * ridged(i * 0.1, j * 0.1, 2);
      const rock = rockMat({ rock: '#8f5f4c', rock2: '#77493a', band: 0, snow: 146, scree: '#a8745a', floor: '#c9805a', floorTop: 5 });
      const bad = rockMat({ rock: '#c0704a', rock2: '#a85638', band: 4, dip: 0.25, scree: '#cf8a62', floor: '#c98660', floorTop: 5 });
      const salt = ramp('#ecdccc');
      return { h: (i, j) => Math.max(vol(i, j), ridge(i, j)) * front(i, j) + 1 + roll(i, j, 1), erode: 0.7, rough: 5, soft: 1.5, tall: 0.86, mat: (q) => { if (q.z < 6 && q.n > 0.68 && q.m > 0.35) return salt; return vol(q.i, q.j) > ridge(q.i, q.j) ? rock(q) : bad(q); } };
    }
    case 'uluru': {
      // one block of arkose, its beds standing on end and furrowed by rain
      const body = (i: number, j: number) => {
        const u = (i - j - 34) / 2;
        const v = (i + j - 98) / 2;
        const d = Math.abs(u / 41) ** 3 + Math.abs((v + fbm(u * 0.12, 3, 3) * 5) / 14.5) ** 2.6;
        if (d >= 1) return 0;
        const flute = 1 - 0.13 * Math.max(0, Math.sin(u * 0.85 + fbm(u * 0.2, v * 0.05, 2) * 3)) * smooth(0.1, 0.8, d);
        return 100 * (1 - d) ** 0.36 * flute * (0.9 + 0.1 * Math.cos(u * 0.11 + 0.5));
      };
      const olga = boulders([[6, 26, 9, 46], [16, 16, 9, 58], [26, 7, 8, 44], [2, 42, 8, 34], [36, 2, 6, 28]]);
      const r = [ramp('#c25a34'), ramp('#a84826'), ramp('#d06f44'), ramp('#7f3420')];
      const sand = groundMat('#c4663c', '#b55a34', '#cf7a4c');
      const spin = ramp('#a39a56');
      return { h: (i, j) => Math.max(body(i, j), olga(i, j), 0) + 1 + roll(i, j, 1), rough: 2, soft: 1, tall: 0.94,
        mat: (q) => {
          if (q.z < 3.5) return q.m > 0.62 && q.n > 0.45 ? spin : sand(q);
          const u = q.i - q.j;
          const v = vn(u * 0.55, q.z * 0.02 + 5);
          if (v > 0.66) { q.t -= 1.6; return r[3]; } // black runnels where the waterfalls come down
          if (q.st > 0.55 && q.z < 16 && vn(u * 0.4, 20) > 0.66) { q.t -= 2.5; return r[3]; } // caves at the foot
          return r[(Math.floor(u * 0.6 + q.z * 0.02 + v * 2) % 3 + 3) % 3];
        } };
    }
    case 'wave': {
      // a granite breaker 15 m high, streaked by lichen, about to fall on the visitors
      const jw = (i: number) => 26 + Math.sin(i / 17) * 3;
      const c = [ramp('#b98a5a'), ramp('#d3b387'), ramp('#6a5648'), ramp('#a8a094'), ramp('#c9743c')];
      const skin: Mat = (q) => {
        const v = vn((q.i + Math.sin(q.z * 0.07) * 0.6) * 0.9, q.z * 0.018 + 2);
        if (q.z > 68) return c[q.m > 0.5 ? 3 : 1];
        return v > 0.66 ? c[2] : v > 0.52 ? c[0] : v > 0.36 ? c[1] : v > 0.24 ? c[4] : c[3];
      };
      const top = (i: number, j: number) => 80 + Math.max(0, jw(i) - 8 - j) * 0.6 + roll(i, j, 3);
      const ground = groundMat('#b9825c', '#a8714c', '#c79470');
      const scrub = groundMat('#7f8a4c', '#8f9a58', '#6f7a42');
      return { h: (i, j) => {
        const d = j - jw(i);
        const e = smooth(0, 10, A - i);
        if (d < -9) return top(i, j) * e + 1;
        if (d < 1) return 30 * e * ((1 - d) / 10) ** 2 + 1;
        return 1 + roll(i, j, 1);
      }, slab: (i, j) => {
        const d = j - jw(i);
        const e = smooth(0, 10, A - i);
        if (d < -11 || d > 1.5 || e < 0.05) return null;
        return [(30 + 38 * (Math.max(0, d + 9.5) / 11) ** 0.7) * e, (81 - 0.6 * smooth(-6, 1.5, d) * 12) * e];
      }, sharp: true, soft: 1, mat: (q) => (q.j - jw(q.i) > 1 ? (q.j > 64 + q.n * 10 ? scrub(q) : ground(q)) : q.z > 78 ? (q.n > 0.55 ? scrub(q) : c[3]) : skin(q)), slabMat: skin };
    }
    default:
      return { h: (i, j) => 2 + dunesAt(i, j, 40, 70), soft: 1.2, mat: sandMat('#e0a868') };
  }
}

/** Radio dish pointing up to the right. */
function dish(ctx: C2, x: number, y: number, r: number) {
  ell(ctx, x + 2, y, r * 0.8, 2, 'rgba(60,30,20,0.3)');
  px(ctx, x - 1.5, y - 8, 1.5, 8, '#9aa3a8');
  px(ctx, x, y - 8, 1.5, 8, '#e4e8ea');
  px(ctx, x - 3, y - 2, 6, 2, '#c4cacd');
  for (let dy = -r; dy < r; dy += FINE)
    for (let dx = -r; dx < r; dx += FINE) {
      const u = dx * 0.86 + dy * 0.5;
      const v = (-dx * 0.5 + dy * 0.86) / 0.62;
      const d = (u * u + v * v) / (r * r);
      if (d > 1) continue;
      px(ctx, x + dx + 1, y - 12 + dy, FINE, FINE, d > 0.86 ? '#ffffff' : u < -r * 0.2 ? '#eef1f2' : u < r * 0.3 ? '#cfd6da' : '#a9b3b9');
    }
  line(ctx, x + 1, y - 12, x + 1 + r * 0.55, y - 12 - r * 0.75, '#5f686e', FINE);
  px(ctx, x + 1 + r * 0.5, y - 13 - r * 0.75, 1.5, 1.5, '#c0443a');
}
function dunesScene(p: Params): LandmarkSprite {
  const st = String(p.style ?? '');
  const fr = st === 'crater' ? 3 : 1;
  return scene(128, 80, dryLand(st), (s) => {
    const { ctx, f, land, gx, gy } = s;
    const L = layer();
    switch (st) {
      case 'rum':
        L.add(130, () => {
          // black goat-hair camp and a pickup
          for (let k = 0; k < 3; k++) {
            const i = 52 + k * 13;
            B(ctx, gx, gy, i, 56, 3, 10, 7, 6, { top: '#3a302a', left: '#2a221e', right: '#463a32' });
            paintY(ctx, gx, gy, 63, i, i + 10, 3, 9, (u, v) => (v < 7.5 && (u - i) % 3.4 < 2.2 ? '#a83a2c' : v < 7.5 ? '#e4d4b0' : null));
            roofX(ctx, gx, gy, i - 0.5, 55.5, 9, 11, 8, 3, '#40352e');
          }
          B(ctx, gx, gy, 92, 62, 4, 9, 4.5, 3, { top: '#efe8d8', left: '#a8a294', right: '#d2ccbe' });
          B(ctx, gx, gy, 94, 62.4, 7, 4, 3.7, 3, { top: '#efe8d8', left: '#3f4a52', right: '#5a6872' });
          for (const [i, j] of [[93.5, 66.6], [99, 66.6]]) ell(ctx, s.q(i, j, 4).x, s.q(i, j, 4).y, 1.5, 1.8, '#26221f');
        });
        for (let k = 0; k < 4; k++) on(s, L, 104 + k * 5, 50 + k * 2, (x, y) => beast(ctx, x, y, 'camel', -1));
        scatter(s, L, 40, 5, (_i, _j, z) => z < 8, (x, y) => bush(ctx, x, y, 2, '#8f8a50'));
        break;
      case 'buttes':
        scatter(s, L, 190, 131, (i, j, z) => z < 14 && Math.abs(j - 58 - Math.sin(i / 12) * 5) > 3, (x, y, k) => bush(ctx, x, y, 2 + (k % 2), k % 3 ? '#7f8550' : '#5f7044'));
        break;
      case 'sahara':
      case 'gobi': {
        if (p.camels) for (let k = 0; k < 7; k++) {
          const i = 38 + k * 6.5;
          const j = 64 - k * 1.6;
          on(s, L, i, j, (x, y) => {
            beast(ctx, x, y, st === 'gobi' ? 'bactrian' : 'camel', 1);
            if (k < 5) {
              px(ctx, x - 1, y - 13, 2, 3, ['#2f5f9a', '#a83a2c', '#e8dcc0'][k % 3]);
              px(ctx, x - 0.5, y - 14.5, 1.5, 1.5, '#efe6d0');
            }
            if (k === 6) folk(ctx, x + 9, y, 2);
          });
        }
        if (p.tents) for (let k = 0; k < 6; k++) on(s, L, 84 + (k % 3) * 13, 58 + (k > 2 ? 12 : 0), (x, y) => {
          const c = k % 2 ? '#e9dfc8' : '#5f4332';
          ell(ctx, x + 2, y, 10, 2, 'rgba(90,40,10,0.28)');
          poly(ctx, [[x - 9, y - 1], [x - 8, y - 6], [x, y - 3], [x, y + 2]], shade(c, 0.72));
          poly(ctx, [[x, y + 2], [x, y - 3], [x + 9, y - 6], [x + 9, y - 2]], c);
          poly(ctx, [[x - 10, y - 5], [x - 1, y - 12], [x + 10, y - 6], [x, y - 2]], shade(c, 0.9));
          poly(ctx, [[x - 1, y - 12], [x + 10, y - 6], [x, y - 2]], shade(c, 1.12));
          px(ctx, x + 3, y - 3, 2.5, 4, '#3a2a20');
        });
        if (st === 'gobi') scatter(s, L, 90, 6, (_i, j, z) => z < 4 && j > 50, (x, y, k) => bush(ctx, x, y, 1.5 + (k % 2) * 0.5, k % 3 ? '#8f8f4c' : '#a89c5a'));
        if (p.yurt) for (let k = 0; k < 3; k++) on(s, L, 82 + k * 15, 64 + (k % 2) * 6, (x, y) => yurt(ctx, x, y));
        break;
      }
      case 'deadvlei':
        for (let k = 0; k < 15; k++) {
          const i = 34 + (h2(k, 134) % 82);
          const j = 34 + (h2(k, 135) % 36);
          if (land.raw(i, j) < 1.5) on(s, L, i, j, (x, y) => deadTree(ctx, x, y, k));
        }
        break;
      case 'crater': {
        // burning gas along the floor and walls, sparks and glow in the hot air
        for (let k = 0; k < 150; k++) {
          const a = (h2(k, 136) % 628) / 100;
          const r = Math.sqrt((h2(k, 137) % 100) / 100) * 27;
          const i = 62 + Math.cos(a) * r;
          const j = 40 + Math.sin(a) * r;
          const lift = -land.at(i, j) / 2;
          if (!land.seen(i, j) || len2(i + lift - 62, j + lift - 40) > 30) continue;
          on(s, L, i, j, (x, y) => {
            const h = 3 + ((h2(k, 9) + f * 3) % 7);
            for (let v = 0; v < h; v += FINE) {
              const w = 1.5 * (1 - v / h) + 0.5;
              px(ctx, x - w / 2 + Math.sin(v * 0.8 + f + k) * 0.6, y - v, w, FINE, v < h * 0.35 ? '#fff0b0' : v < h * 0.7 ? '#ffb23c' : '#ee6a24');
            }
          });
        }
        L.run();
        L.clear();
        const c = s.q(62, 40);
        for (let r = 5; r > 0; r--) ell(ctx, c.x, c.y, r * 17, r * 8, 'rgba(255,140,50,0.06)');
        for (let k = 0; k < 34; k++) px(ctx, c.x - 70 + (h2(k, f) % 140), c.y - 4 - (h2(f, k) % 60), 1, 1, k % 2 ? 'rgba(255,190,90,0.7)' : 'rgba(255,120,50,0.6)');
        walkers(s, L, 12, 22, 14, 66, 104, 12);
        break;
      }
      case 'arch':
        walkers(s, L, 6, 23, 60, 52, 40, 20);
        scatter(s, L, 30, 4, (i, j, z) => z > 2 && z < 26 && i + j > 120, (x, y) => bush(ctx, x, y, 3, '#6f7a4c'));
        break;
      case 'nazca': {
        const lc = '#e6d3b0';
        const scrape = (pts: [number, number][], w: number, c: string) => { for (let k = 0; k + 1 < pts.length; k++) line(ctx, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], c, w); };
        // cleared runways, passing clear of the figures
        for (let i = 26; i < 128; i += 0.25) for (const [m, c, w] of [[-0.12, 85, 0.7], [-0.1, 86.5, 0.5]] as [number, number, number][]) {
          const j = i * m + c;
          if (j < 79) px(ctx, s.q(i, j, 1).x, s.q(i, j, 1).y, 1, w, '#d9c4a0');
        }
        // the hummingbird in one unbroken line: long bill, two fanned wings, tail feathers
        const o = s.q(70, 44, 1);
        const hb: [number, number][] = [];
        const to = (...v: number[]) => { for (let k = 0; k < v.length; k += 2) hb.push([o.x + v[k] * 1.12, o.y + v[k + 1] * 0.72]); };
        const plumeOut = (x: number, y: number, dx: number, dy: number, w: number) => {
          // one feather: out, round the tip and back
          const n = Math.hypot(dx, dy);
          const ax = (-dy / n) * w;
          const ay = (dx / n) * w;
          to(x - ax, y - ay, x + dx - ax, y + dy - ay, x + dx * 1.05, y + dy * 1.05, x + dx + ax, y + dy + ay, x + ax, y + ay);
        };
        to(106, 0, 42, -2, 38, -6, 33, -7.5, 28, -6, 24, -7);
        for (let k = 0; k < 6; k++) plumeOut(19 - k * 6.2, -9 + Math.abs(k - 2) * 0.6, 6 - k * 9, -[46, 57, 60, 56, 47, 35][k], -2.3);
        to(-20, -5, -25, -4);
        for (let k = 0; k < 5; k++) plumeOut(-27, -4 + k * 2, -[30, 42, 52, 42, 30][k], (k - 2) * 9, 1.5);
        to(-25, 4, -20, 5);
        for (let k = 5; k >= 0; k--) plumeOut(19 - k * 6.2, 9 - Math.abs(k - 2) * 0.6, 6 - k * 9, [46, 57, 60, 56, 47, 35][k], -2.3);
        to(24, 7, 28, 6, 33, 7.5, 38, 6, 42, 2, 106, 0);
        scrape(hb.map(([x, y]): [number, number] => [x, y + 1]), 1.5, '#7d5c42');
        scrape(hb, 1.5, '#fbeccb');
        px(ctx, o.x + 34, o.y - 2, 1.5, 1, '#fbeccb');
        // the monkey's coiled tail
        for (let t = 0; t < 34; t += 0.2) {
          const r = 2 + t * 0.17;
          const c = s.q(26 + Math.cos(t / 3) * r, 64 + Math.sin(t / 3) * r, 1);
          px(ctx, c.x, c.y, 1, 1, lc);
        }
        const tw = s.q(120, 64, 1);
        L.add(170, () => {
          for (let z = 0; z < 30; z += 6) {
            line(ctx, tw.x - 6, tw.y - z, tw.x + 6, tw.y - z - 6, '#7a6a5a', FINE);
            line(ctx, tw.x + 6, tw.y - z, tw.x - 6, tw.y - z - 6, '#5f5144', FINE);
          }
          px(ctx, tw.x - 7, tw.y - 32, 1, 32, '#5a4a3a');
          px(ctx, tw.x + 6, tw.y - 32, 1, 32, '#8a7660');
          px(ctx, tw.x - 8, tw.y - 33, 16, 1.5, '#8a7660');
          px(ctx, tw.x - 8, tw.y - 37, 16, FINE, '#8a7660');
          for (let k = 0; k < 3; k++) folk(ctx, tw.x - 5 + k * 4, tw.y - 33, k);
        });
        break;
      }
      case 'lencois':
        walkers(s, L, 9, 25, 20, 24, 90, 50);
        break;
      case 'atacama': {
        for (let k = 0; k < 9; k++) on(s, L, 52 + (k % 4) * 17, 48 + Math.floor(k / 4) * 12, (x, y) => dish(ctx, x, y, 6));
        on(s, L, 108, 40, (x, y) => {
          cyl(ctx, x, y, 9, 9, '#cdd2d4');
          dome(ctx, x, y - 9, 9, 9, '#e6eaec');
          poly(ctx, [[x + 1, y - 9], [x + 4, y - 9], [x + 3, y - 17.5], [x + 1, y - 18]], '#2f363c');
        });
        break;
      }
      case 'uluru':
        scatter(s, L, 190, 140, (i, j, z) => z < 3 && i + j > 108, (x, y, k) => (k % 9 === 0 ? tree(ctx, x, y, 5 + (k % 2), '#64804a') : bush(ctx, x, y, 2 + (k % 2), k % 3 ? '#a8a05a' : '#7f8a4c')));
        break;
      case 'wave':
        walkers(s, L, 12, 26, 20, 32, 90, 14);
        scatter(s, L, 60, 5, (_i, j) => j > 66 || j < 14, (x, y, k) => (k % 3 ? bush(ctx, x, y, 3, '#7f8a4c') : tree(ctx, x, y, 6 + (k % 3), '#647f42')));
        break;
    }
    L.run();
  }, fr, 4);
}

// ---------------------------------------------------------------- savanna

/** Hot-air balloon with gores, a skirt, ropes and a wicker basket. */
function balloon(ctx: C2, x: number, y: number) {
  const cols = ['#c8483c', '#e6b840', '#3f7fae', '#e8e2d2'];
  for (let v = 0; v < 26; v += FINE) {
    const t = v / 26;
    const w = 12 * (t < 0.45 ? Math.sqrt(1 - ((0.45 - t) / 0.45) ** 2) : Math.cos(((t - 0.45) / 0.55) * 1.32) ** 0.8);
    for (let u = -w; u < w; u += FINE) {
      const a = Math.asin(clamp(u / w, -1, 1)) / Math.PI + 0.5;
      const g = Math.floor(a * 8);
      const e = (a * 8) % 1;
      px(ctx, x + u, y + v, FINE, FINE, shade(sideShade(v > 12 && v < 15 ? '#e8e2d2' : cols[g % 4], u / w), e < 0.12 ? 0.82 : t < 0.2 ? 1.12 : 1));
    }
  }
  for (const d of [-2.5, 2]) line(ctx, x + d, y + 26, x + d * 0.8, y + 31, '#4a4038', FINE);
  px(ctx, x - 0.5, y + 27, 1, 1.5, '#ffd36a');
  for (let v = 0; v < 4; v += FINE) px(ctx, x - 2.5, y + 31 + v, 5, FINE, R(v * 2) % 2 ? '#8a6240' : '#a87c54');
}

function savannaLand(st: string): LandOpts {
  const straw = groundMat('#c2ab5e', '#b39a50', '#cdb970', '#a9a052');
  switch (st) {
    case 'crater': {
      // the caldera wall of Ngorongoro round its soda lake
      const rim = backdrop(104, 24, { seed: 5, amp: 0.25, freq: 0.03 });
      const lk = bowl(78, 46, 27, 13, 0.3, 5);
      const wall = rockMat({ rock: '#7a7058', band: 0, wood: '#4a6c3c', woodTop: 999, grass: '#8a9450', green: 999, scree: '#8a9450' });
      const soda = ramp('#ece6da');
      return { h: (i, j) => Math.max(rim(i, j), Math.min(1.6, lk(i, j))) + (lk(i, j) > 1 ? roll(i, j, 1) : 0), erode: 1.1, rough: 5, soft: 1.5, tall: 0.86, water: { shallow: '#c4d4cc', deep: '#7fa8b4', d: 5, mirror: 0.2, glint: 0.5 }, mat: (q) => (lk(q.i, q.j) < 1.5 + q.n * 2 ? soda : q.z > 5 ? wall(q) : straw(q)) };
    }
    case 'baobab': {
      const road = (i: number, j: number) => Math.abs(j - 42 - (i - 64) * 0.1) + (vn(i * 0.3, j * 0.3) - 0.5) * 1.4;
      const earth = groundMat('#b8683f', '#a85a36', '#c67a50');
      const track = groundMat('#d49468', '#c98658', '#dca47a');
      const grass = groundMat('#8f9a50', '#7f8a46', '#a3a45c');
      return { h: (i, j) => (road(i, j) < 5 ? 0.6 : 1 + roll(i, j, 2)), soft: 0.8, mat: (q) => { const d = road(q.i, q.j); if (d < 5) { if (Math.abs(d - 2.4) < 0.7) q.t -= 1.2; return track(q); } return d > 15 + (q.n - 0.5) * 22 ? grass(q) : earth(q); } };
    }
    case 'delta': {
      const v = (i: number, j: number) => 0.55 - (Math.sin(i / 10 + Math.sin(j / 9)) + Math.cos(j / 8)) + fbm(i * 0.08, j * 0.08, 2) * 0.5;
      const green = groundMat('#7fa04c', '#6f9444', '#94ae5c', '#a8a85c');
      const reed = ramp('#5f8a40');
      return { h: (i, j) => clamp(v(i, j) * 5, -6, 2.4), water: { ...STILL, shallow: '#6f9a80', deep: '#2f6478', d: 6, mirror: 0.2, glint: 0.6 }, mat: (q) => (q.z < 1.3 ? reed : green(q)) };
    }
    default: {
      const river = (i: number, j: number) => Math.abs(j - 17 - Math.sin(i / 11) * 5) - 4;
      const mara = st !== 'migration';
      const bank = ramp('#9a7a52');
      const kopje = boulders(mara ? [[104, 34, 7, 20], [111, 38, 5, 13], [98, 38, 4, 9]] : [[14, 20, 7, 22], [21, 15, 6, 17], [10, 27, 5, 12]]);
      const rock = rockMat({ rock: '#a8977c', band: 0, scree: '#b5a68c' });
      return { h: (i, j) => Math.max(kopje(i, j), mara ? clamp(river(i, j) * 0.9, -5, 1.5) + (river(i, j) > 2 ? roll(i, j, 3) : 0) : 1 + roll(i, j, 4)), sharp: true, soft: 0.8, water: mara ? { shallow: '#a08a5c', deep: '#6f6a4c', d: 5, mirror: 0.2, glint: 0.5 } : undefined,
        mat: (q) => (kopje(q.i, q.j) > 1.5 ? rock(q) : mara && river(q.i, q.j) < 2 ? bank : straw(q)) };
    }
  }
}
function savannaScene(p: Params): LandmarkSprite {
  const st = String(p.style ?? '');
  return scene(128, 84, savannaLand(st), (s) => {
    const { ctx, f, land, gx, gy } = s;
    const L = layer();
    const animals = (n: number, kinds: string[], i0 = 10, j0 = 20, a = 110, b = 60, seed = 1, face = 0) => {
      for (let k = 0; k < n; k++) {
        const i = i0 + ((h2(k, seed, 1) % (a * 2)) / 2);
        const j = j0 + ((h2(k, seed, 2) % (b * 2)) / 2);
        if (land.raw(i, j) < 0.2 || land.raw(i, j) > 7 || !land.seen(i, j)) continue;
        on(s, L, i, j, (x, y) => beast(ctx, x, y, kinds[k % kinds.length], face || (h2(k, seed, 3) % 2 ? 1 : -1)));
      }
    };
    const acacias = (n: number, seed = 5) => scatter(s, L, n, seed, (_i, _j, z) => z > 0.4 && z < 8, (x, y, k) => acacia(ctx, x, y, 12 + (k % 3) * 3));
    const tufts = (n: number, c: string, seed = 77) => scatter(s, L, n, seed, (_i, _j, z) => z > 0.6 && z < 8, (x, y) => bush(ctx, x, y, 2, c));
    switch (st) {
      case 'migration':
        acacias(9);
        tufts(60, '#9a9448');
        animals(170, ['gnu', 'gnu', 'gnu', 'zebra'], 8, 28, 112, 34, 2, 1);
        L.run();
        L.clear();
        ctx.save();
        ctx.globalCompositeOperation = 'source-atop'; // dust hangs over the herd only
        for (let k = 0; k < 40; k++) px(ctx, 110 + (h2(k, 9) % 260) - f * 2, 300 + (h2(k, 10) % 80) - f, 9 + (k % 7), 1, 'rgba(225,200,150,0.3)');
        ctx.restore();
        break;
      case 'crater':
        scatter(s, L, 260, 6, (_i, _j, z, sl) => z > 6 && sl < 8 && z < 80, (x, y, k) => tree(ctx, x, y, 3 + (k % 3), ['#4f7040', '#6a8848', '#3f6038'][k % 3]));
        for (let k = 0; k < 70; k++) {
          const i = 54 + (h2(k, 11) % 48);
          const j = 34 + (h2(k, 12) % 24);
          if (land.raw(i, j) < 0.6 && land.raw(i, j) > -2.6) on(s, L, i, j, (x, y) => beast(ctx, x, y, 'flamingo', k % 2 ? 1 : -1));
        }
        animals(40, ['zebra', 'gnu', 'lion', 'elephant', 'gnu', 'zebra'], 16, 58, 106, 22, 3);
        acacias(8, 9);
        break;
      case 'baobab': {
        for (let k = 0; k < 7; k++)
          for (const side of [-1, 1]) {
            const i = 6 + k * 18;
            on(s, L, i, 42 + (i - 64) * 0.1 + side * 11, (x, y) => baobab(ctx, x, y, 54 + (h2(k, side + 3) % 20)));
          }
        on(s, L, 50, 41, (x, y) => {
          beast(ctx, x + 12, y + 5, 'cow', 1);
          px(ctx, x - 5, y - 5, 11, 1.5, '#8a6844');
          px(ctx, x - 5, y - 7, 11, FINE, '#a8845c');
          for (let u = -5; u < 6; u += 2) px(ctx, x + u, y - 7, FINE, 2, '#8a6844');
          ring(ctx, x, y - 2, 3, 3, 0.7, '#4a3626');
          folk(ctx, x, y - 5, 4);
        });
        tufts(80, '#8f8a48');
        walkers(s, L, 8, 31, 14, 38, 100, 9);
        break;
      }
      case 'delta':
        scatter(s, L, 90, 13, (_i, _j, z) => z > 1.6, (x, y, k) => (k % 4 === 0 ? palm(ctx, x, y, 16 + (k % 3) * 3, 3) : k % 4 === 1 ? tree(ctx, x, y, 6, '#5f8a44') : bush(ctx, x, y, 3, '#6f944a')));
        for (let k = 0; k < 90; k++) {
          const i = h2(k, 15) % 128;
          const j = h2(k, 16) % 84;
          if (land.raw(i, j) < 0 && land.raw(i, j) > -2) on(s, L, i, j, (x, y) => { for (let m = -2; m < 3; m++) px(ctx, x + m, y - 4 - (h2(k, m + 9) % 4), FINE, 5 + (h2(k, m + 9) % 4), m % 2 ? '#6f9a48' : '#8fae58'); });
        }
        for (let k = 0; k < 6; k++) {
          const i = 14 + k * 20;
          for (let j = 14 + (k % 2) * 26; j < 80; j++) if (land.raw(i, j) < -3) {
            const q = s.q(i, j);
            L.add(i + j, () => boat(ctx, q.x, q.y, 'canoe', f, '#6d4c33'));
            break;
          }
        }
        animals(20, ['elephant', 'elephant', 'zebra', 'giraffe'], 8, 8, 112, 70, 4);
        break;
      default: {
        acacias(15);
        tufts(90, '#9a9448');
        animals(44, ['giraffe', 'zebra', 'elephant', 'lion', 'gnu', 'zebra', 'gnu'], 8, 28, 112, 52, 5);
        L.add(136, () => {
          // safari truck with a pop-up roof
          const z = land.at(62, 72);
          B(ctx, gx, gy, 58, 70, z + 1.5, 11, 5, 4, { top: '#c8b484', left: '#8a7a54', right: '#b09c6c' });
          paintY(ctx, gx, gy, 75, 58, 69, z + 5.5, z + 9, (u, v) => (v > z + 8.4 || u % 2.7 < 0.4 ? '#8a7a54' : null));
          B(ctx, gx, gy, 59, 70, z + 10, 8, 5, 1, '#d8c698');
          for (const [i, j] of [[60.5, 75.3], [66.5, 75.3], [69.2, 73]]) {
            const q = s.q(i, j, z + 1.5);
            ell(ctx, q.x, q.y, 1.6, 2, '#26221f');
            ell(ctx, q.x, q.y, 0.7, 0.9, '#a89c84');
          }
          for (let k = 0; k < 3; k++) folk(ctx, s.q(60 + k * 2.6, 72, z + 6).x, s.q(60 + k * 2.6, 72, z + 6).y, k + 1);
        });
      }
    }
    if (p.balloon) {
      balloon(ctx, 260 + ((f * 3) % 6), 90);
      balloon(ctx, 340 - ((f * 2) % 4), 140);
    }
    L.run();
  }, 2, 2);
}

// ---------------------------------------------------------------- forest

function forestLand(st: string, p: Params): LandOpts {
  const leaf = groundMat('#5f7f3c', '#6f8f46', '#7f7a48', '#4f7034');
  if (st === 'bamboo' || st === 'panda') {
    const path = (i: number, j: number) => Math.abs(j - 42 - Math.sin(i / 16) * 8);
    const gravel = groundMat('#c9bca0', '#b9ab8e', '#d5cab0');
    return { h: (i, j) => (path(i, j) < 5.5 ? 0.6 : 1.4 + roll(i, j, 3)), soft: 0.8, mat: (q) => (path(q.i, q.j) < 5.2 ? gravel(q) : leaf(q)) };
  }
  if (st === 'capilano') {
    const rock = rockMat({ rock: '#847a6c', rock2: '#6c6358', band: 6, dip: 0.2, scree: '#5f7a4c', wood: '#3f6638', woodTop: -9, grass: '#5f8040', green: 999 });
    const river = (j: number) => 64 + Math.sin(j / 11) * 3;
    return { h: (i, j) => {
      const w = fbm(i * 0.12, j * 0.12, 3) * 5;
      const d = i - river(j) + w;
      if (d < 0) return d > -6 ? -4 : Math.min(74, (-d - 6) * 9) + roll(i, j, 3);
      const near = 26 + 46 * smooth(15, 7, Math.abs(j - 34) + Math.max(0, i - 96) * 0.4);
      return d < 5 ? -4 : Math.min(near, (d - 5) * 6) + roll(i, j, 3);
    }, sharp: true, rough: 8, soft: 1, water: { shallow: '#8fc0b4', deep: '#3f8a92', d: 5, surf: 0.5, mirror: 0.2, glint: 0.8 }, mat: rock };
  }
  const river = (i: number, j: number) => Math.abs(j - 44 - Math.sin(i / 18) * 9 - Math.sin(i / 7) * 1.5) - (p.river ? 13 : 8);
  const mud = ramp('#8a6a44');
  const floor = groundMat('#3f6a34', '#35602e', '#4c7a3c');
  return { h: (i, j) => clamp(river(i, j) * 0.8, -6, 3) + (river(i, j) > 3 ? roll(i, j, 3) : 0), water: { shallow: '#a98a58', deep: '#7a5c38', d: 6, mirror: 0.35, glint: 0.5 }, mat: (q) => (q.z < 2 ? mud : floor(q)) };
}
/** Giant of the rainforest: buttressed pale trunk far above the canopy. */
function emergent(ctx: C2, x: number, y: number, h: number, k: number) {
  const v = k % 3;
  stamp(ctx, `e${h}${v}`, x, y, 46, h + 22, 23, h + 20, (c) => {
    const by = h + 20;
    for (let t = 0; t < h; t += FINE) {
      const w = 1.5 + Math.max(0, 1 - t / 9) ** 2 * 4;
      px(c, 23 - w, by - t, w, FINE, '#7a6a58');
      px(c, 23, by - t, w, FINE, '#b3a48c');
    }
    for (const [dx, dy] of [[-12, 3], [11, 2], [-6, -3], [7, -4]]) line(c, 23, by - h + 9, 23 + dx, by - h + dy, '#9a8a74', 1);
    leaves(c, [[11, by - h + 1, 7], [35, by - h, 7], [23, by - h - 5, 9], [17, by - h - 1, 7], [29, by - h - 2, 7]], ['#4a8a3c', '#5f9a44', '#3a7836'][v], k, 0.62);
  });
}
function forestScene(p: Params): LandmarkSprite {
  const st = String(p.style ?? '');
  return scene(128, 84, forestLand(st, p), (s) => {
    const { ctx, f, land, gx, gy } = s;
    const L = layer();
    switch (st) {
      case 'bamboo':
      case 'panda': {
        const bam = st === 'bamboo';
        const path = (i: number, j: number) => Math.abs(j - 42 - Math.sin(i / 16) * 8);
        for (let k = 0; k < (bam ? 430 : 150); k++) {
          const i = (h2(k, 151) % 256) / 2;
          const j = (h2(k, 152) % 168) / 2;
          if (path(i, j) < 6.5 || (!bam && i > 26 && j > 50)) continue;
          // the near grove is cut low so the lane stays in view
          const nearSide = j > 42 + Math.sin(i / 16) * 8;
          if (bam && nearSide && k % 7) continue;
          on(s, L, i, j, (x, y) => bamboo(ctx, x, y, bam ? (nearSide ? 62 + (h2(k, 153) % 30) : 118 + (h2(k, 153) % 80)) : 52 + (k % 34), k));
        }
        if (bam) {
          // the low brushwood fence of Sagano on both sides
          for (const d of [-6, 6]) for (let i = 0; i < 128; i += 0.25) {
            const j = 42 + Math.sin(i / 16) * 8 + d;
            const q = s.g(i, j);
            L.add(i + j + 0.01, () => {
              px(ctx, q.x, q.y - 5, FINE, 5, R(i * 4) % 3 ? '#8a7450' : '#6a5638');
              px(ctx, q.x, q.y - 4, FINE, FINE, '#b89c6c');
              px(ctx, q.x, q.y - 5.5, FINE, 1, '#a88c5c');
            });
          }
          on(s, L, 62, 42 + Math.sin(62 / 16) * 8, (x, y) => {
            // rickshaw and its runner
            ring(ctx, x - 4, y - 4, 4, 4.5, 0.78, '#2c2624');
            line(ctx, x - 4, y - 4, x + 12, y - 5, '#3a302a', FINE);
            px(ctx, x - 6, y - 9, 6, 4, '#a83a2c');
            for (let u = -7; u < 1; u += FINE) px(ctx, x + u, y - 16 + ((u + 3) / 4) ** 2 * 3, FINE, 2, '#c4483a');
            px(ctx, x - 7, y - 14, FINE, 7, '#2c2624');
            folk(ctx, x - 3, y - 8, 5);
            folk(ctx, x + 11, y, 1);
          });
          walkers(s, L, 16, 33, 6, 36, 116, 14);
        } else {
          for (const [i, j] of [[50, 60], [84, 66]] as [number, number][])
            L.add(i + j + 6, () => {
              // log climbing frame
              for (const [di, dj] of [[0, 0], [10, 0], [0, 7], [10, 7]]) {
                const a = s.g(i + di, j + dj);
                px(ctx, a.x - 1, a.y - 18, 1, 18, '#6a4a32');
                px(ctx, a.x, a.y - 18, 1, 18, '#a07a54');
              }
              B(ctx, gx, gy, i - 1, j - 1, land.at(i, j) + 17, 12, 9, 2, '#b08a60');
              const a = s.g(i + 5, j + 4, 19);
              beast(ctx, a.x, a.y, 'panda', 1);
            });
          for (let k = 0; k < 8; k++) on(s, L, 34 + k * 10, 58 + (k % 3) * 9, (x, y) => {
            beast(ctx, x, y, 'panda', k % 2 ? 1 : -1);
            if (k % 2) line(ctx, x + 6, y - 6, x + 10, y - 9, '#7fa848', FINE);
          });
          scatter(s, L, 30, 4, (i, j) => i > 26 && j > 52, (x, y, k) => (k % 4 ? bush(ctx, x, y, 3, '#5f8f40') : rocks(ctx, x, y, 5, 3, '#8f8a80')));
          walkers(s, L, 18, 32, 6, 36, 116, 14);
        }
        break;
      }
      case 'capilano': {
        scatter(s, L, 240, 1, (i, j, z, sl) => i < 56 && z > 60 && sl < 6 && Math.abs(j - 34) > 3, (x, y, k) => pine(ctx, x, y, 44 + (k % 6) * 6, k % 2 ? '#264c32' : '#33603c'));
        scatter(s, L, 150, 2, (i, j, z, sl) => i > 74 && z > 14 && sl < 5 && Math.abs(j - 34) > 5, (x, y, k) => pine(ctx, x, y, 22 + (k % 5) * 4, k % 2 ? '#2a5236' : '#386a40'));
        scatter(s, L, 90, 3, (_i, _j, z, sl) => z > 4 && z < 66 && sl > 4, (x, y) => bush(ctx, x, y, 3, '#5a8040'));
        L.add(110, () => {
          const a = s.q(53, 34, land.at(50, 34));
          const b = s.q(80, 34, land.at(84, 34));
          const n = b.x - a.x;
          for (let x = 0; x <= n; x += FINE) {
            const t = x / n;
            const y = a.y + (b.y - a.y) * t + Math.sin(t * Math.PI) * 9;
            px(ctx, a.x + x, y, FINE, 1.5, R(x * 2) % 3 ? '#a8845c' : '#7d6040');
            px(ctx, a.x + x - 3, y - 1.5, FINE, 1.5, R(x * 2) % 3 ? '#8f6e4c' : '#6a5036');
            px(ctx, a.x + x, y - 6 - (1 - Math.sin(t * Math.PI)) * 3, FINE, FINE, '#3c3a38');
            if (R(x * 2) % 5 === 0) px(ctx, a.x + x, y - 6 - (1 - Math.sin(t * Math.PI)) * 3, FINE, 7, '#6f6a64');
          }
          for (let k = 0; k < 5; k++) {
            const t = 0.15 + k * 0.17;
            folk(ctx, a.x + n * t, a.y + (b.y - a.y) * t + Math.sin(t * Math.PI) * 9, k);
          }
        });
        break;
      }
      default: {
        const greens = ['#2f6b34', '#3f8040', '#24552c', '#4c8f44', '#6a9a48'];
        for (let k = 0; k < 620; k++) {
          const i = (h2(k, 161) % 256) / 2;
          const j = (h2(k, 162) % 168) / 2;
          if (land.raw(i, j) < 2.4) continue;
          if (Math.abs(i - 26) < 10 && Math.abs(j - 28) < 9) continue;
          on(s, L, i, j, (x, y) => (k % 23 === 0 ? emergent(ctx, x, y, 46 + (k % 4) * 5, k) : k % 9 === 0 ? palm(ctx, x, y, 24 + (k % 3) * 3, k % 2 ? 5 : -5) : tree(ctx, x, y, 7 + (k % 5), greens[k % 5])));
        }
        const at = (i: number) => 44 + Math.sin(i / 18) * 9;
        L.add(200, () => {
          const b = s.q(58, at(58));
          boat(ctx, b.x, b.y, 'houseboat', f);
          const c = s.q(88, at(88) + 4);
          boat(ctx, c.x, c.y, 'canoe', f, '#6d4c33');
        });
        L.add(62, () => {
          stilts(s, 20, 24, 11, 9, 9);
          B(ctx, gx, gy, 20, 24, 9, 11, 9, 1.5, '#a8865c');
          B(ctx, gx, gy, 21, 25, 10, 9, 7, 7, { top: '#a08050', left: '#6f5436', right: '#96754c' });
          paintY(ctx, gx, gy, 32, 21, 30, 10, 17, (u, v) => ((u - 21) % 1 < 0.25 ? '#5a4229' : u > 24 && u < 26.4 && v < 15.5 ? '#2f241a' : null));
          hipRoof(ctx, gx, gy, 19, 23, 16, 13, 11, 10, '#b89a5c');
        });
      }
    }
    L.run();
  }, 2, 2);
}

// ---------------------------------------------------------------- valley

function snowPine(ctx: C2, x: number, y: number, h: number) {
  pine(ctx, x, y, h, '#24503a', true);
}
/** Log cabin with a steep snowy roof; `lights` hangs blinking bulbs under the eaves. */
function logCabin(s: Sc, i: number, j: number, a: number, b: number, h: number, wall: string, f: number, lights = false) {
  const { ctx, gx, gy } = s;
  B(ctx, gx, gy, i, j, 0, a, b, h, { top: wall, left: shade(wall, 0.75), right: wall });
  // round logs, their ends crossing at the corners, small-paned lit windows
  const logs = (lit: number, u0: number, len: number) => (u: number, v: number) => {
    const w = (u - u0) % 6.5;
    if (len > 5 && w > 2 && w < 5 && v > h * 0.32 && v < h * 0.8) {
      if (w < 2.5 || w > 4.5 || v < h * 0.36 || v > h * 0.76) return shade('#e9e2d2', lit);
      return Math.abs(w - 3.5) < 0.25 || Math.abs(v - h * 0.56) < 0.4 ? shade('#e9e2d2', lit) : '#ffd070';
    }
    const q = v % 2.5;
    return shade(wall, lit * (q < 0.5 ? 0.6 : q > 1.9 ? 1.18 : 0.96));
  };
  paintY(ctx, gx, gy, j + b, i, i + a, 0, h, logs(0.78, i, a));
  paintX(ctx, gx, gy, i + a, j, j + b, 0, h, logs(1.02, j, b));
  const rh = R(b * 0.9) + 4;
  roofX(ctx, gx, gy, i - 1, j - 1, h, a + 2, b + 2, rh, '#f4f8fc');
  // smooth the tile courses over with snow
  const t0 = s.q(i - 1, j + b / 2, h + rh);
  const l0 = s.q(i - 1, j + b + 1, h);
  for (let u = 0; u < a + 2; u += FINE)
    for (let t = 0; t < 1; t += 0.03) {
      const x = t0.x + (l0.x - t0.x) * t + 2 * u;
      const y = t0.y + (l0.y - t0.y) * t + u;
      px(ctx, x, y, 1, 1, vn(u * 0.4, t * 5) > 0.66 ? '#c8d6e8' : '#dbe5f1');
    }
  for (let u = 0; u < (a + 2) * 2; u++) if (h2(u, i, 4) % 3 === 0) px(ctx, l0.x + u, l0.y + u / 2, FINE, 1 + (h2(u, j) % 4) * 0.5, '#eaf4fb'); // icicles
  if (lights)
    for (let k = 0; k <= a; k += 1.5) {
      const q = s.q(i + k, j + b + 1, h);
      px(ctx, q.x, q.y + 1, 1, 1, ['#ff5a4a', '#ffd34a', '#5ad07a', '#5aa8f0'][(R(k / 1.5) + f) % 4]);
    }
}
/** Timber chalet: white ground floor, dark carved upper floor with a flowered balcony, broad eaves. */
function chalet(s: Sc, i: number, j: number, k: number) {
  const { ctx, gx, gy, land } = s;
  const z = land.at(i + 5, j + 4);
  const wood = ['#7a4e32', '#94643e', '#6a4430'][k % 3];
  B(ctx, gx, gy, i, j, z, 10, 8, 5, { top: '#d8d0c0', left: '#b5ada0', right: '#efe9dc' });
  B(ctx, gx, gy, i, j, z + 5, 10, 8, 7, { top: wood, left: shade(wood, 0.72), right: wood });
  const face = (u0: number, lit: number) => (u: number, v: number) => {
    const w = (u - u0) % 3.2;
    const y = v - z;
    if (y > 5 && y < 6.6) return h2(R(u * 2), k) % 3 === 0 ? '#d0453a' : shade(wood, lit * 1.25);
    if (w > 0.9 && w < 2.4 && ((y > 1.3 && y < 4) || (y > 7.4 && y < 10.4))) return w < 1.2 || w > 2.1 ? shade('#efe9dc', lit) : '#4a4a48';
    return y > 5 && u * 2 % 1 < 0.3 ? shade(wood, lit * 0.82) : null;
  };
  paintY(ctx, gx, gy, j + 8, i, i + 10, z, z + 12, face(i, 0.75));
  paintX(ctx, gx, gy, i + 10, j, j + 8, z, z + 12, face(j, 1));
  roofX(ctx, gx, gy, i - 1.5, j - 1.5, z + 12, 13, 11, 6, k % 2 ? '#6f5c50' : '#7f7468');
}

function valleyLand(st: string, p: Params): LandOpts {
  const A = 128;
  const B0 = 80;
  switch (st) {
    case 'lapland': {
      const sn = ramp('#eef3f9');
      const lane = ramp('#d5e0ec');
      return { h: (i, j) => 1 + roll(i, j, 2) + 3 * smooth(16, 2, Math.min(i, j)), soft: 0.8, mat: (q) => { const d = Math.abs(q.j - 48 - Math.sin(q.i / 14) * 5); if (d < 4) { if (Math.abs(d - 1.4) < 0.4) q.t -= 1; return lane; } if (q.m > 0.96) q.t += 2; return sn; } };
    }
    case 'hunza': {
      const m = coarse(A, B0, massif(A, B0, [[[0, 56, 110], [4, 38, 190], [10, 24, 160], [18, 12, 244], [30, 6, 190], [44, 2, 252], [60, 1, 190], [78, 0, 230], [100, 0, 150], [122, 0, 90]], [[18, 12, 244], [28, 26, 90]], [[44, 2, 252], [54, 18, 90]], [[78, 0, 230], [84, 16, 70]]], 8, { amp: 0.42, freq: 0.12, hollow: 0.6, inset: 4 }));
      const step = memo(A, B0, (i: number, j: number) => { const v = (74 - j + Math.sin(i / 10) * 3 + fbm(i * 0.06, j * 0.06, 2) * 9) / 8.5; const k = Math.floor(v); return clamp(k, 0, 6) * 5 + smooth(0.82, 1, v - k) * 5; });
      const spur = memo(A, B0, (i: number, j: number) => 46 * smooth(17, 9, len2(i - 34, (j - 40) * 1.1) + fbm(i * 0.15, j * 0.15, 2) * 4));
      const rock = rockMat({ rock: '#7f7268', rock2: '#665b54', band: 0, snow: 124, cling: 0.42, scree: '#a08f7e' });
      const fields = ['#7fae4c', '#a9b85a', '#5f9a44', '#c9b45c'].map(ramp);
      const wall = ramp('#a08c72');
      const cliff = rockMat({ rock: '#a08a70', rock2: '#86725c', band: 5, dip: 0.1, scree: '#ab967c' });
      return { h: (i, j) => Math.max(m(i, j), step(i, j) + 1, spur(i, j)), sharp: true, rough: 10, soft: 1.7, tall: 0.84, mat: (q) => {
        const v = step(q.i, q.j) + 1;
        if (spur(q.i, q.j) > v + 1) return cliff(q);
        if (m(q.i, q.j) > v) return rock(q);
        if (q.st > 0.22) return wall;
        return fields[h2(Math.floor((q.i + Math.floor(q.z / 5) * 5) / 11), Math.floor(q.z / 5), 3) % 4];
      } };
    }
    case 'hobbit': {
      const mounds: [number, number, number, number][] = [[20, 18, 21, 30], [56, 12, 21, 26], [94, 18, 24, 31], [22, 54, 15, 19], [106, 50, 15, 19]];
      const h = (i: number, j: number) => { let v = 0; for (const [ci, cj, r, z] of mounds) { const d = len2(i - ci, j - cj) / r; if (d < 1) v = Math.max(v, z * (1 - d ** 3) ** 0.8); } return v; };
      const pond = (i: number, j: number) => len2((i - 70) / 25, (j - 60) / 11) + fbm(i * 0.1, j * 0.1, 2) * 0.15 - 1;
      const lawn = groundMat('#6fa845', '#5f993c', '#7fb652');
      const path = ramp('#c9b48c');
      return { h: (i, j) => { const w = pond(i, j); return w < 0 ? Math.max(-6, w * 12) : Math.max(h(i, j), Math.min(2, w * 12)) + roll(i, j, 1.5); }, sharp: true, soft: 1.05, water: { ...STILL, shallow: '#6fa888', deep: '#2f6a70', d: 6 },
        mat: (q) => { if (q.z < 5 && Math.abs(q.j - 38 - Math.sin(q.i / 12) * 4) < 1.4) return path; if (vn(q.i * 1.2, q.j * 1.2) > 0.74) q.t += 1; return lawn(q); } };
    }
    default: {
      const alp = st !== 'yayla';
      if (alp) {
        // Lauterbrunnen: a trough with sheer limestone walls and the Jungfrau closing the head
        const wall = (i: number, j: number) => {
          const w = fbm(i * 0.1, j * 0.1, 3) * 6;
          const d = Math.min(i - 15, j - 12) + w;
          const H = 148 * smooth(0, 10, A - i) * smooth(-4, 6, B0 - j);
          return d < 0 ? H + Math.min(26, -d * 1.6) : d < 2.4 ? H * (1 - (d / 2.4) * 0.78) : H * 0.22 * clamp(1 - (d - 2.4) / 13) ** 1.3;
        };
        const jf = massif(A, B0, [[[6, 12, 190], [16, 2, 252], [30, 0, 214], [44, 0, 176]], [[0, 30, 200], [6, 12, 190]]], 7, { amp: 0.3, freq: 0.12, hollow: 0.6 });
        const rock = rockMat({ rock: '#a39c90', rock2: '#88827a', band: 12, dip: 0.02, snow: 184, cling: 0.5, wood: '#35603a', woodTop: 24, scree: '#7f9a58', grass: '#6fa24a', green: 184, floor: '#6fa84a', floorTop: 6 });
        return { h: (i, j) => Math.max(wall(i, j), jf(i, j)) + 1 + roll(i, j, 2), sharp: true, rough: 9, soft: 1.2, tall: 0.84, mat: rock };
      }
      const m = backdrop(170, 34, { seed: 3, amp: 0.5, freq: 0.05 });
      return { h: (i, j) => m(i, j) + 1 + roll(i, j, 3), erode: 0.8, rough: 6, soft: 1.7, tall: 0.86, mat: rockMat({ rock: '#7d7a70', band: 0, wood: '#2f6238', woodTop: 118, grass: '#69a044', green: 220, scree: '#7fa055', floor: '#6fac48', floorTop: 9 }) };
    }
  }
}
function valleyScene(p: Params): LandmarkSprite {
  const st = String(p.style ?? '');
  const fr = st === 'lapland' ? 2 : p.waterfall ? 3 : 1;
  return scene(128, 80, valleyLand(st, p), (s) => {
    const { ctx, f, land, gx, gy } = s;
    const L = layer();
    switch (st) {
      case 'lapland': {
        // Santa Claus Village, Rovaniemi: faint aurora, snowy spruce, the log post office on the Arctic Circle
        aurora(ctx, f, 80, 400, 84, 0.5);
        for (let k = 0; k < 46; k++) {
          const e = k % 2;
          const i = e ? (h2(k, 171) % 126) : 1 + (h2(k, 172) % 8);
          const j = e ? 1 + (h2(k, 173) % 7) : (h2(k, 174) % 76);
          on(s, L, i, j, (x, y) => snowPine(ctx, x, y, 32 + (h2(k, 175) % 5) * 6));
        }
        // Arctic Circle line: dashed band across the snow, with an arch over it
        for (let i = 0; i < 128; i += 0.25) {
          const j = i * 0.35 + 34;
          if (j > 79) break;
          const q = s.g(i, j);
          px(ctx, q.x, q.y, 1, 1.5, (i >> 2) % 2 ? '#4a5560' : '#5f9fd0');
        }
        on(s, L, 100, 72, (x, y) => {
          for (const d of [-14, 12]) {
            px(ctx, x + d, y - 26 + d / 2, 1, 26, '#4a3020');
            px(ctx, x + d + 1, y - 26 + d / 2, 1, 26, '#7a5238');
          }
          for (let u = -16; u < 16; u += FINE) {
            px(ctx, x + u, y - 31 + u / 2, FINE, 5, '#7a5034');
            px(ctx, x + u, y - 32 + u / 2, FINE, 1.5, '#f4f8fc');
            if (Math.abs(u) < 12 && R(u * 2) % 3 === 0) px(ctx, x + u, y - 29 + u / 2, FINE, 1.5, '#f0e6cc');
          }
        });
        on(s, L, 30, 54, (x, y) => {
          px(ctx, x, y - 22, 1, 22, '#5a3a24');
          for (const [dy, d] of [[-22, 1], [-17, -1], [-12, 1]] as [number, number][]) {
            poly(ctx, d > 0 ? [[x + 1, y + dy], [x + 11, y + dy], [x + 13, y + dy + 2], [x + 11, y + dy + 4], [x + 1, y + dy + 4]]
              : [[x, y + dy], [x - 10, y + dy], [x - 12, y + dy + 2], [x - 10, y + dy + 4], [x, y + dy + 4]], '#d8a83a');
            px(ctx, d > 0 ? x + 3 : x - 9, y + dy + 1.5, 6, FINE, '#5a3a24');
          }
        });
        // Santa's main post office: big dark log hall with spire and clock
        L.add(74, () => {
          logCabin(s, 36, 12, 40, 18, 22, '#6a4630', f, true);
          B(ctx, gx, gy, 52, 17, 34, 7, 7, 22, { top: '#5a3a28', left: '#4a2f20', right: '#75503a' });
          const c = s.q(59, 20.5, 48);
          ell(ctx, c.x - 0.5, c.y, 2.6, 3, '#f0e8d4');
          px(ctx, c.x - 0.5, c.y - 2, FINE, 2, '#2d3436');
          px(ctx, c.x - 0.5, c.y, 1.5, FINE, '#2d3436');
          hipRoof(ctx, gx, gy, 51, 16, 56, 9, 9, 28, '#e6eef6');
          const t = s.q(55.5, 20.5, 84);
          px(ctx, t.x, t.y - 5, FINE, 5, '#d4af37');
          const ch = s.q(42, 17, 42);
          B(ctx, gx, gy, 41, 16, 30, 3, 3, 13, '#8f6a54');
          plume(ctx, ch.x + 1, ch.y - 3, f, 30, 4, '#c4ccd4', '#e4eaf0');
        });
        for (const [i, j, c] of [[86, 14, '#8f3428'], [88, 34, '#6f4a34'], [10, 58, '#8f3428'], [58, 60, '#6f4a34']] as [number, number, string][])
          L.add(i + j + 12, () => {
            logCabin(s, i, j, 14, 10, 12, c, f + i, true);
            const ch = s.q(i + 4, j + 4, 24);
            plume(ctx, ch.x, ch.y, f, 16, 3, '#c4ccd4', '#e4eaf0');
          });
        // decorated Christmas tree with blinking lights
        on(s, L, 26, 40, (x, y) => {
          snowPine(ctx, x, y, 62);
          for (let k = 0; k < 40; k++) {
            const v = 8 + (h2(k, 173) % 46);
            const w = R(v * 0.24);
            px(ctx, x - w + (h2(k, 174) % (2 * w + 1)), y - 60 + v, 1, 1, ['#ff5a4a', '#ffd34a', '#5aa8f0', '#ff7ad0'][(k + f) % 4]);
          }
          px(ctx, x - 0.5, y - 66, 1.5, 5, '#ffd34a');
          px(ctx, x - 2, y - 64.5, 4.5, 1.5, '#ffd34a');
        });
        // reindeer pulling Santa's red sleigh
        on(s, L, 78, 53, (x, y) => {
          beast(ctx, x + 14, y - 2, 'reindeer', 1);
          beast(ctx, x + 25, y - 7, 'reindeer', 1);
          line(ctx, x + 6, y - 5, x + 24, y - 11, '#7a3a24', FINE);
          poly(ctx, [[x - 8, y - 2], [x + 6, y - 2], [x + 8, y - 8], [x + 4, y - 6], [x - 6, y - 9]], '#a8322a');
          poly(ctx, [[x - 7, y - 3], [x + 5, y - 3], [x + 6, y - 5], [x - 6, y - 7]], '#cf4a3c');
          px(ctx, x - 10, y, 19, FINE, '#d4af37');
          for (const d of [-6, 4]) px(ctx, x + d, y - 2, FINE, 2, '#d4af37');
          px(ctx, x - 4, y - 13, 4, 6, '#b83028');
          px(ctx, x - 2, y - 13, 2, 6, '#d8463a');
          px(ctx, x - 3, y - 15, 3, 2.5, '#e6b892');
          px(ctx, x - 3, y - 13.5, 3, 1.5, '#f4f2ec');
          px(ctx, x - 3.5, y - 17, 3.5, 2, '#d8463a');
        });
        walkers(s, L, 16, 34, 34, 38, 70, 24);
        break;
      }
      case 'hunza': {
        scatter(s, L, 110, 182, (i, j, z, sl) => j > 28 && z < 40 && sl < 3 && len2(i - 34, j - 40) > 17, (x, y, k) => (k % 3 ? poplar(ctx, x, y, 22 + (k % 4) * 3, k % 2 ? '#d2a83c' : '#8fa848') : tree(ctx, x, y, 5 + (k % 2), k % 2 ? '#efc0cf' : '#e8a94c')));
        const z = land.at(34, 40);
        L.add(86, () => {
          // Baltit Fort: whitewashed Tibetan walls with timber balconies on a crag
          const wall = (i: number, j: number, z0: number, a: number, b: number, h: number) => {
            B(ctx, gx, gy, i, j, z0, a, b, h, { top: '#b9a68a', left: '#b3a58e', right: '#e9dfca' });
            const win = (u0: number, lit: number) => (u: number, v: number) => { const w = (u - u0) % 3.4; if (v > z0 + h - 1.5) return shade('#7a5a40', lit); return w > 1 && w < 2.4 && (v - z0) % 8 > 4 && (v - z0) % 8 < 7 ? (w < 1.3 || w > 2.1 ? '#7a5238' : '#3a2c24') : (v - z0) % 8 < 0.5 ? shade('#9a8468', lit) : null; };
            paintY(ctx, gx, gy, j + b, i, i + a, z0, z0 + h, win(i, 0.75));
            paintX(ctx, gx, gy, i + a, j, j + b, z0, z0 + h, win(j, 1));
          };
          wall(25, 33, z - 4, 17, 13, 20);
          wall(28, 35, z + 16, 11, 8, 9);
          B(ctx, gx, gy, 38, 42, z + 16, 4, 4, 7, { top: '#a8845c', left: '#6a4a32', right: '#8f6a48' });
          hipRoof(ctx, gx, gy, 37, 41, z + 23, 6, 6, 4, '#8a6a4c');
          const t = s.q(33, 39, z + 25);
          px(ctx, t.x, t.y - 10, FINE, 10, '#8a8a88');
          px(ctx, t.x + FINE, t.y - 10, 5, 3, '#2f7a48');
        });
        for (let k = 0; k < 12; k++) {
          const i = 58 + (k % 4) * 15;
          const j = 32 + (k >> 2) * 15 + (k % 2) * 3;
          const zz = land.at(i + 3, j + 3);
          L.add(i + j + 5, () => B(ctx, gx, gy, i, j, zz - 1, 7, 6, 7, { top: '#c9b08c', left: '#8f7a60', right: '#bfa786' }));
        }
        break;
      }
      case 'hobbit': {
        const cols = ['#3f7a40', '#d9a830', '#b0402f', '#3a6f9c', '#4a8a84'];
        ([[20, 18, 21], [56, 12, 21], [94, 18, 24], [22, 54, 15], [106, 50, 15]] as [number, number, number][]).forEach(([i, j, r], n) => {
          for (const [k, a] of [[0, 0.32], [1, 1.2]] as [number, number][]) {
            // round door let into the turf on a small timber and stone front
            const di = i + Math.cos(a) * r * 0.93;
            const dj = j + Math.sin(a) * r * 0.93;
            const q = s.q(di, dj, 1);
            const c = cols[(n + k) % 5];
            L.add(di + dj, () => {
              for (let u = -8; u < 8; u += FINE) {
                const h = 11 * Math.sqrt(Math.max(0, 1 - (u / 8.4) ** 2));
                for (let v = 0; v < h; v += FINE) px(ctx, q.x + u, q.y - v, FINE, FINE, h - v < 1.5 ? '#6a4c32' : (R(u * 2) + R(v) * 2) % 5 === 0 ? '#a8957a' : u < 0 ? '#b8a688' : '#d8c6a4');
              }
              ell(ctx, q.x - 1, q.y - 4.5, 4.5, 5, '#5a4030');
              ell(ctx, q.x - 1, q.y - 4.5, 3.6, 4.2, c);
              for (const d of [-2.5, -1, 0.5]) px(ctx, q.x + d - 0.5, q.y - 7.5, FINE, 6, shade(c, 0.76));
              px(ctx, q.x - 1.2, q.y - 4.5, 1, 1, '#e6c04a');
              ell(ctx, q.x + 6, q.y - 5, 1.8, 1.8, '#6a4c32');
              ell(ctx, q.x + 6, q.y - 5, 1.2, 1.2, '#f2dc98');
              for (let m = 0; m < 9; m++) px(ctx, q.x - 9 + m * 2.2, q.y + 0.5 - (h2(m, n) % 2), 1, 1, ['#d8588a', '#edc040', '#f4f0ea', '#8a5ac0'][h2(m, n, k) % 4]);
              for (let m = -12; m < 12; m += 2) px(ctx, q.x + m, q.y + 3, FINE, 2, '#a8875c');
              for (let m = -12; m < 11; m += FINE) px(ctx, q.x + m, q.y + 3.5, FINE, FINE, '#a8875c');
            });
          }
          on(s, L, i - 3, j - 3, (x, y) => {
            px(ctx, x - 1, y - 6, 1.5, 7, '#7a6a58');
            px(ctx, x + 0.5, y - 6, 1.5, 7, '#a89880');
            px(ctx, x - 1.5, y - 7, 4, 1, '#8a7a66');
          });
        });
        on(s, L, 56, 40, (x, y) => tree(ctx, x, y, 21, '#4a7f38')); // the Party Tree
        scatter(s, L, 90, 7, (i, j, z) => z > 1.5 && z < 7 && Math.abs(j - 38 - Math.sin(i / 12) * 4) > 3, (x, y, k) => (k % 5 === 0 ? tree(ctx, x, y, 6, '#5a9440') : bush(ctx, x, y, 2 + (k % 2), k % 3 ? '#5f9a40' : '#7faa4a')));
        L.add(172, () => {
          // the thatched mill and its wheel by the double-arched bridge
          const z = 2;
          B(ctx, gx, gy, 98, 60, z, 11, 8, 11, { top: '#a89878', left: '#8a7c66', right: '#c9b898' });
          paintX(ctx, gx, gy, 109, 60, 68, z, z + 11, (u, v) => (Math.abs(u - 64) < 1.4 && v < z + 6 ? '#5a4030' : u % 2.6 < 0.4 ? '#8a6c4c' : null));
          roofX(ctx, gx, gy, 97, 59, z + 11, 13, 10, 8, '#a88a58');
          const w = s.q(97, 66, z + 5);
          ring(ctx, w.x - 2, w.y, 6, 7, 0.76, '#5a4230');
          for (let a = 0; a < 6.28; a += 0.785) line(ctx, w.x - 2, w.y, w.x - 2 + Math.cos(a + f * 0.3) * 5.4, w.y + Math.sin(a + f * 0.3) * 6.4, '#6f5238', FINE);
        });
        break;
      }
      default: {
        // alpine (Lauterbrunnen) and yayla (Ayder): green valley walls, chalets, waterfall
        const alp = st !== 'yayla';
        const brook = (i: number) => 52 + Math.sin(i / 12) * 4;
        scatter(s, L, alp ? 300 : 620, 195, (i, j, z, sl) => (alp ? z > 5 && z < 30 && sl < 6 : z > 9 && z < 112 && sl < 8 && vn(i * 0.09, j * 0.09) > 0.26), (x, y, k) => pine(ctx, x, y, 11 + (k % 4) * 2, k % 2 ? '#28563a' : '#376a40'));
        if (alp) scatter(s, L, 60, 196, (_i, _j, z, sl) => z > 110 && z < 150 && sl < 5, (x, y, k) => pine(ctx, x, y, 9 + (k % 3), '#2f5e3c'));
        for (let i = alp ? 24 : 30; i < 128; i += 0.25) {
          const q = s.g(i, brook(i));
          if (land.at(i, brook(i)) > 9) continue;
          px(ctx, q.x - 3, q.y, 6, FINE, '#8a8674');
          px(ctx, q.x - 2, q.y, 4, 1, vn(i * 1.3 + f * 1.1, 3) > 0.6 ? '#ffffff' : '#7fbccb');
        }
        if (p.waterfall) {
          if (alp) {
            // Staubbach: a single thread of spray off the rim
            let i = 6;
            while (i < 26 && land.raw(i, 34) > 100) i += 0.5;
            const a = s.q(i, 34, land.at(i - 1, 34));
            const b = s.g(i + 4, 34);
            L.add(20, () => waterfallStrip(ctx, a.x, a.y, 4, b.y - a.y + 6, f));
          } else {
            let last = s.g(14, 34);
            for (let k = 0; k < 40; k++) {
              const i = 14 + k * 0.55;
              const c = s.g(i, 34 + k * 0.25 + Math.sin(k * 0.6));
              for (let y = last.y; y <= c.y; y += FINE) px(ctx, last.x + ((c.x - last.x) * (y - last.y)) / Math.max(1, c.y - last.y) - 1.5, y, 3, FINE, vn(k, y * 0.3 - f * 1.7) > 0.45 ? '#ffffff' : '#c4dfe8');
              last = c;
            }
          }
        }
        for (let k = 0; k < 11; k++) {
          const i = 34 + (k % 5) * 19;
          const j = 28 + Math.floor(k / 5) * 16 + (k % 2) * 4 + (k > 9 ? 4 : 0);
          if (land.at(i + 5, j + 4) > 16 || Math.abs(j + 4 - brook(i + 5)) < 6) continue;
          L.add(i + j + 8, () => (alp ? chalet(s, i, j, k) : yaylaHouse(s, i, j, k)));
        }
        if (alp) on(s, L, 88, 66, (x, y) => {
          const z = land.at(88, 66);
          B(ctx, gx, gy, 86, 64, z, 11, 7, 9, { top: '#e0d8c8', left: '#b9b2a4', right: '#f0eadc' });
          roofX(ctx, gx, gy, 85.5, 63.5, z + 9, 12, 8, 6, '#6a5a52');
          B(ctx, gx, gy, 81, 65, z, 5, 5, 21, { top: '#e0d8c8', left: '#b9b2a4', right: '#f0eadc' });
          hipRoof(ctx, gx, gy, 80.5, 64.5, z + 21, 6, 6, 18, '#7a4a3a');
          void x;
          void y;
        });
        for (let k = 0; k < 11; k++) {
          const i = 36 + (h2(k, 197) % 86);
          const j = 60 + (h2(k, 198) % 18);
          if (Math.abs(j - brook(i)) > 3) on(s, L, i, j, (x, y) => beast(ctx, x, y, 'cow', k % 2 ? 1 : -1));
        }
        if (!alp) {
          L.run();
          L.clear();
          mist(ctx, f, 12, 80, 170, 260, 90);
        }
      }
    }
    L.run();
  }, fr, 3);
}
/** Lombardy poplar in autumn or summer. */
function poplar(ctx: C2, x: number, y: number, h: number, c: string) {
  stamp(ctx, `po${h}${c}`, x, y, 12, h + 4, 6, h + 2, (k) => {
    px(k, 5.5, h - 2, 1, 4, '#5d4636');
    const cl: [number, number, number][] = [];
    for (let v = 0; v < h - 4; v += 2.5) cl.push([6, h - 2 - v, Math.max(1, 3.4 * Math.sin(Math.min(1, (v + 3) / h) * 2.9))]);
    leaves(k, cl, c, h);
  });
}
/** Black Sea highland house: stone base, chestnut boards and a tin roof. */
function yaylaHouse(s: Sc, i: number, j: number, k: number) {
  const { ctx, gx, gy, land } = s;
  const z = land.at(i + 4, j + 4);
  const wood = ['#7a5234', '#8f6440', '#6a4830'][k % 3];
  B(ctx, gx, gy, i, j, z, 9, 8, 5, { top: '#8f887c', left: '#6a645a', right: '#9c9488' });
  B(ctx, gx, gy, i - 0.5, j - 0.5, z + 5, 10, 9, 9, { top: wood, left: shade(wood, 0.72), right: wood });
  const face = (u0: number, lit: number) => (u: number, v: number) => { const w = (u - u0) % 3.3; return w > 1 && w < 2.5 && v > z + 8 && v < z + 12 ? (w < 1.3 || w > 2.2 ? shade('#e9e0cc', lit) : '#f0d488') : (v - z) % 1.5 < 0.5 ? shade(wood, lit * 0.8) : null; };
  paintY(ctx, gx, gy, j + 8.5, i, i + 9.5, z + 5, z + 14, face(i, 0.76));
  paintX(ctx, gx, gy, i + 9.5, j, j + 8.5, z + 5, z + 14, face(j, 1));
  roofX(ctx, gx, gy, i - 1.5, j - 1.5, z + 14, 12, 11, 6, k % 3 ? '#8a6a5c' : '#7f868a');
}

// ---------------------------------------------------------------- entry

export function spritesB(p: Params): LandmarkSprite | null {
  switch (p.arch) {
    case 'peak': return peakScene(p);
    case 'beach': return beachScene(p);
    case 'lake': return lakeScene(p);
    case 'seaCliffs': return seaCliffScene(p);
    case 'dunes': return dunesScene(p);
    case 'savanna': return savannaScene(p);
    case 'forest': return forestScene(p);
    case 'valley': return valleyScene(p);
  }
  return null;
}
