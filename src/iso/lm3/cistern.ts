/**
 * Basilica Cistern (Yerebatan Sarnıcı, İstanbul): a forest of reused marble columns joined by brick
 * arches, standing in dark water lit amber from below. Brick walls close the back, a wooden walkway
 * with railings crosses the hall, fish swim between the columns, and at the far corner the two
 * Medusa heads (one on its side, one upside down) carry column bases. The "Hen's Eye" (weeping)
 * column stands near the walkway. Drawn as a cutaway: the near walls, the vault and the arches of
 * the near rows are left off.
 */
import { P, type LandmarkSprite } from '../landmarkProps';
import { RES, canvas, h2, px, type C2 } from '../raster';
import { along, cloudy, hx, meshProp, mix, mul, type Mat, type Mesh, type Paint, type V3 } from '../real/modern-mesh';

const TAU = Math.PI * 2;
const fl = Math.floor;
const A = 116;
const Bw = 88;
const STEP = 14;
const COL_H = 54;
const WALL_H = 74;
const AMBER = 0xffa348;
/** Column grid; the last column of the two back rows stands on a Medusa head. */
const COLS: [number, number][] = [];
for (let i = 10; i < A; i += STEP) for (let j = 9; j < Bw; j += STEP) COLS.push([i, j]);
const MEDUSA: [number, number, 1 | 2][] = [[108, 9, 1], [108, 23, 2]];
/** Arches are drawn up to this depth (i + j), so the near half of the hall stays open. */
const CUT = 92;
const WJ = 42.5; // walkway along i at this j, and a branch toward the front at i = WI
const WI = 99;

/** Thin Roman bricks in thick pale mortar, lit amber from the water up. */
const brick = (glow: number): Paint => {
  const base = hx('#a5644a');
  return (q) => {
    const flat = q.nz > 0.8;
    const y = flat ? q.j : q.z / 1.5;
    const r = fl(y), a = (flat ? q.i : along(q)) / 1.7 + (r & 1) * 0.5, k = fl(a);
    const n = h2(k, r, 5) % 9;
    const damp = cloudy((q.i - q.j) * 0.16, q.z * 0.05, 3);
    let c = y - r < 0.3 || a - k < 0.12 ? 0xb08c70 : mul(base, 0.84 + n * 0.036);
    c = mul(c, 0.72 + damp * 0.42);
    return flat ? c : mix(c, AMBER, glow * Math.max(0, 1 - q.z / 46) * (0.55 + 0.45 * Math.cos((along(q) - 10) * (TAU / STEP))));
  };
};

/** Reused marble block at (ci, cj) with a Gorgon's face carved toward the front right; rot 1 = on its side, 2 = upside down. */
function medusa(m: Mesh, ci: number, cj: number, rot: 1 | 2) {
  const R = 4.4, h = 19, z0 = 0.5;
  const base = (q: { i: number; j: number; z: number }) => mix(mul(cloudy((q.i - q.j) * 0.5, q.z * 0.15, 4) > 0.64 ? 0xa3a88c : 0xc9c2aa, 0.97), AMBER, 0.3 * Math.max(0, 1 - q.z / 14));
  const snakes = (c: number, t: number, r: number) => {
    // scaly bodies winding round the face
    const w = Math.sin(t * 7 + Math.sin(r * 9) * 1.2);
    return Math.abs(w) < 0.3 ? mul(c, 0.5) : w > 0.75 ? mul(c, 1.12) : mul(c, (r * 14 + t * 3) % 1 < 0.3 ? 0.78 : 0.9);
  };
  const carved: Paint = (q) => {
    const c = base(q);
    const sx = (cj - q.j) / R, sy = ((q.z - z0) / h - 0.5) * 2;
    const [x, y] = rot === 1 ? [sy, -sx] : [-sx, -sy];
    const f = (x / 0.56) ** 2 + ((y + 0.02) / 0.8) ** 2;
    if (f > 1) return f < 1.18 ? mul(c, 0.5) : snakes(c, Math.atan2(y, x), Math.hypot(x, y));
    const ax = Math.abs(x);
    if (Math.abs(y - 0.33 + (ax - 0.25) ** 2 * 1.6) < 0.05 && ax > 0.06 && ax < 0.45) return mul(c, 0.6); // brows
    const e = ((ax - 0.25) / 0.15) ** 2 + ((y - 0.17) / 0.085) ** 2;
    if (e < 1) return e < 0.22 ? mul(c, 0.42) : mul(c, 1.14);
    if (e < 1.7) return mul(c, 0.62);
    if (ax < 0.09 && y > -0.2 && y < 0.3) return mul(c, x > 0.03 ? 0.74 : 1.12); // nose
    if (ax < 0.13 && Math.abs(y + 0.23) < 0.035) return mul(c, 0.6);
    if (ax < 0.21 - Math.abs(y + 0.43) && Math.abs(y + 0.43) < 0.09) return Math.abs(y + 0.43) < 0.025 ? mul(c, 0.45) : mul(c, 0.86); // lips
    return mul(c, f > 0.72 ? 0.88 : 1.06);
  };
  const k = R * 0.72;
  const o: [number, number][] = [[-R, -k], [-k, -R], [k, -R], [R, -k], [R, k], [k, R], [-k, R], [-R, k]];
  m.prism(o.map(([i, j]) => [ci + i, cj + j]), z0, z0 + h, (q) => snakes(base(q), (q.i + q.j * 0.3) * 0.28 + q.z * 0.05, q.z * 0.05), (q) => mul(base(q), 0.95), carved);
}

/** One reused column: plinth, shaft (plain, fluted or carved with weeping eyes), Corinthian or plain capital. */
function column(m: Mesh, i: number, j: number, z0: number) {
  const n = h2(i, j, 3);
  const eye = i === 38 && j === 51;
  const tone = eye ? 0x9fae92 : [0xd2c6b0, 0xc3b8a4, 0xb9ada0, 0xd9cfbb, 0xb3aa96][n % 5];
  const fluted = !eye && n % 7 === 0;
  const top = COL_H - 7;
  const shaft: Paint = (q) => {
    let c = mul(tone, 0.94 + (cloudy(q.u * 5 + q.z * 0.05, q.z * 0.11, n % 50) - 0.5) * 0.2);
    if (eye) {
      // Hen's Eye: carved teardrops with a pupil, in staggered columns
      const r = fl(q.z / 5.5), a = q.u * 9 + (r & 1) * 0.5;
      const d = Math.hypot((a - fl(a) - 0.5) * 1.15, (q.z / 5.5 - r - 0.5) * 0.95);
      c = d < 0.13 ? mul(c, 0.5) : d < 0.27 ? mul(c, 1.12) : d < 0.4 ? mul(c, 0.58) : c;
    } else if (fluted && (q.u * 16) % 1 < 0.3) c = mul(c, 0.8);
    else if (Math.abs(q.z - 27 - (n % 9)) < 0.5 && n % 3 === 0) c = mul(c, 0.72); // iron clamp or patched break
    const w = Math.max(0, 1 - (q.z - z0) / 36);
    return mix(mul(c, 0.86 + 0.14 * w), AMBER, 0.68 * w * w);
  };
  m.box(i - 2.2, j - 2.2, z0 - 2, 4.4, 4.4, 3.4, (q) => mix(0xb7a88e, AMBER, 0.45));
  m.lathe(i, j, [[1.95, z0 + 1.4], [1.95, z0 + 2.4], [1.55, z0 + 3.2]], (q) => mix(tone, AMBER, 0.5), 18);
  m.lathe(i, j, [[1.42, z0 + 3.2], [1.24, top]], shaft, 18);
  const leaf: Paint = (q) => {
    const r = q.v < 0.5 ? 0 : 0.5;
    const e = (q.u * 10 + r) % 1;
    return mul(mix(tone, 0xe8dcc4, 0.35), n % 4 === 1 ? 0.98 : e < 0.2 || (q.v * 2) % 1 < 0.12 ? 0.68 : 1.02);
  };
  m.lathe(i, j, [[1.5, top], [1.5, top + 0.8], [1.35, top + 0.8], [1.6, top + 3], [1.75, top + 3.2], [2.3, top + 6]], leaf, 20);
  m.box(i - 2.1, j - 2.1, top + 6, 4.2, 4.2, 1.2, '#cfc2a8');
  m.box(i - 1.9, j - 1.9, top + 7.2, 3.8, 3.8, 2.8, brick(0));
}

/** Brick arch from one impost to the next, with its spandrels filled to a flat springing line for the vault. */
function arch(m: Mesh, i: number, j: number, alongI: boolean) {
  const z0 = COL_H + 3, half = 1.35, r0 = 1.3, span = STEP - 2 * r0, rise = 10, top = z0 + rise + 2.4;
  const at = (s: number, d: number, z: number): V3 => (alongI ? [i + s, j + d, z] : [i + d, j + s, z]);
  const curve = (u: number) => z0 + Math.sin(Math.PI * u) ** 0.75 * rise;
  const fill = brick(0);
  const face: Paint = (q) => {
    // a ring of upright voussoirs along the curve, flat courses above it
    const u = (along(q) - (alongI ? i : j) - r0) / span;
    if (q.z - curve(Math.max(0, Math.min(1, u))) < 2.1) return (u * 19 + 40) % 1 < 0.24 ? 0xc0a083 : h2(fl(u * 19), 2) % 2 ? 0xb06c4d : 0x9c5a40;
    return fill(q);
  };
  for (const d of [-half, half]) m.surf(16, 1, (u, v) => at(r0 + u * span, d, v ? top : curve(u)), face);
  m.surf(16, 1, (u, v) => at(r0 + u * span, (v - 0.5) * 2 * half, curve(u)), (q) => mix(0x7e4a36, AMBER, 0.16));
  m.surf(1, 1, (u, v) => at(r0 + u * span, (v - 0.5) * 2 * half, top), fill);
}

/** Dark water: columns and lamps mirrored in it, broken up by ripples that shift with the frame. */
function water(ctx: C2, gx: number, gy: number, f: number) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const img = new ImageData(W, H);
  const out = new Uint32Array(img.data.buffer);
  const line = new Map<number, [number, number][]>(); // columns by i - j: one screen column each
  for (const c of COLS) line.set(c[0] - c[1], [...(line.get(c[0] - c[1]) ?? []), c]);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const e = ((x + 0.5) / RES - gx) / 2, s = (y + 0.5) / RES - gy;
      const i = (s + e) / 2, j = (s - e) / 2;
      if (i < 3 || j < 3 || i > A - 1 || j > Bw - 1) continue;
      const wave = Math.sin(s * 1.9 + e * 0.35 + f * 2.1) + Math.sin(s * 0.83 - e * 0.6 - f * 2.1);
      const d0 = e + wave * 0.18;
      let c = mix(0x123a43, 0x1d525a, cloudy(i * 0.16, j * 0.16, 6));
      // lamp pools on the bed round each foot, then the mirrored shaft under it
      let pool = 0, shaft = 0;
      const ci = 10 + STEP * Math.round((i - 10) / STEP), cj = 9 + STEP * Math.round((j - 9) / STEP);
      const r = Math.hypot(i - ci, j - cj);
      if (r < 6 && ci < A && cj < Bw) pool = (1 - r / 6) ** 1.3;
      const key = 1 + STEP * Math.round((d0 - 1) / STEP), de = Math.abs(d0 - key);
      if (de < 1.2)
        for (const [a, b] of line.get(key) ?? []) {
          const ds = s - a - b;
          if (ds > 2 && ds < COL_H) shaft = Math.max(shaft, (1 - ds / COL_H) * (de < 0.75 ? 1 : 0.6));
        }
      c = mix(c, 0xd9853a, shaft * 0.62 * (wave > 0.9 ? 0.35 : 1));
      c = mix(c, 0xffb257, pool * 0.78);
      if (wave > 1.62 && h2(fl(i * 1.4), fl(j * 1.4), f) % 5 < 2) c = mix(c, 0xbfe0d8, 0.4);
      out[y * W + x] = 0xff000000 | ((c & 255) << 16) | (c & 0xff00) | (c >> 16);
    }
  const cv = canvas(W, H);
  cv.getContext('2d')!.putImageData(img, 0, 0);
  ctx.drawImage(cv, 0, 0, W / RES, H / RES);
  // carp drifting between the columns
  for (let k = 0; k < 13; k++) {
    const h = h2(k, 31, 9);
    const i = 7 + (h % (A - 18)) + f * 1.5, j = 7 + ((h >>> 8) % (Bw - 14));
    const q = P(gx, gy, i, j, 0);
    const [back, fin] = k % 3 ? ['#66756f', '#3f4e4b'] : ['#e58a34', '#fbe3c0'];
    // body tapering along +i, tail wagging
    for (let e = 0; e < 14; e++) {
      const t = e / 13, w = Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.8)) * 1.1 + 0.3;
      px(ctx, q.x - 3.5 + e * 0.5, q.y - 1.75 + e * 0.25 - w / 2, 0.5, w + 0.5, '#0f2c33');
      px(ctx, q.x - 3.5 + e * 0.5, q.y - 2.25 + e * 0.25 - w / 2, 0.5, w, e > 3 && e < 8 && k % 3 === 0 ? fin : back);
    }
    px(ctx, q.x - 5, q.y - 3 + (f % 2) * 0.5, 1.5, 0.5, back);
    px(ctx, q.x - 5, q.y - 1.5 - (f % 2) * 0.5, 1.5, 0.5, back);
  }
}

export function cistern3(): LandmarkSprite {
  return meshProp(A, Bw, (m) => {
    const wall = brick(0.5);
    const cap = brick(0);
    m.box(0, 0, 0, A, 3, WALL_H, wall, cap);
    m.box(0, 3, 0, 3, Bw - 3, WALL_H, wall, cap, wall);
    // wall piers carrying blind arches, in line with the columns
    const blind = (k: number, alongI: boolean) => {
      const at = (s: number, d: number, z: number): V3 => (alongI ? [k + s, 3 + d, z] : [3 + d, k + s, z]);
      m.surf(18, 1, (u, v) => {
        const a = Math.PI * u, r = v ? 6.9 : 5.6;
        return at(STEP / 2 - Math.cos(a) * r, 0.6, COL_H + 2 + Math.sin(a) * r * 1.75);
      }, (q) => ((q.u * 22) % 1 < 0.22 ? 0xc0a083 : fl(q.u * 22) % 2 ? 0xb06c4d : 0x9c5a40));
    };
    for (let i = 10; i < A; i += STEP) {
      m.box(i - 1.5, 3, 0, 3, 1.1, COL_H + 2, wall, cap);
      m.box(i - 1.7, 3, COL_H + 0.5, 3.4, 1.4, 1.5, '#cbbd9f');
      if (i + STEP < A) blind(i, true);
    }
    for (let j = 9; j < Bw; j += STEP) {
      m.box(3, j - 1.5, 0, 1.1, 3, COL_H + 2, wall, cap, wall);
      m.box(3, j - 1.7, COL_H + 0.5, 1.4, 3.4, 1.5, '#cbbd9f');
      if (j + STEP < Bw) blind(j, false);
    }
    // low kerb where the near walls are cut away
    m.box(0, Bw - 1.2, 0, A, 1.2, 2.4, cap);
    m.box(A - 1.2, 0, 0, 1.2, Bw - 1.2, 2.4, cap);
    for (const [i, j] of COLS) {
      const on = MEDUSA.find((q) => q[0] === i && q[1] === j);
      column(m, i, j, on ? 20 : 0.5);
      // brick pier between the arches that spring from this capital
      if (i + j < CUT + STEP && !on) m.box(i - 1.35, j - 1.35, COL_H + 3, 2.7, 2.7, i + j < CUT ? 12.4 : 5, brick(0));
      if (on) medusa(m, i + 0.4, j, on[2]);
      if (i + STEP < A && i + j < CUT) arch(m, i, j, true);
      if (j + STEP < Bw && i + j < CUT) arch(m, i, j, false);
    }
    // walkway: planked deck on posts, steel rails
    const deck = (cross: boolean): Paint => (q) => {
      const s = cross ? q.j : q.i, k = fl(s / 1.1);
      return s / 1.1 - k < 0.2 ? 0x4a2f1c : mul(0xa06f45, 0.88 + (h2(k, 4) % 5) * 0.06);
    };
    const rail: Mat = { spec: 0.4, c: 0x6d6a66 };
    m.box(4, WJ, 5, A - 5.5, 4.6, 1.2, '#6b4529', deck(false));
    m.box(WI, WJ + 4.6, 5, 4.6, Bw - WJ - 6, 1.2, '#6b4529', deck(true));
    const run = (a: V3, b: V3, n: number) => {
      for (const z of [3.2, 6.6]) m.tube([[a[0], a[1], a[2] + z], [b[0], b[1], b[2] + z]], z > 5 ? 0.2 : 0.11, rail, 5);
      for (let k = 0; k <= n; k++) {
        const i = a[0] + ((b[0] - a[0]) * k) / n, j = a[1] + ((b[1] - a[1]) * k) / n;
        m.tube([[i, j, 0], [i, j, a[2] + 6.6]], 0.17, rail, 5);
      }
    };
    const z = 6.2;
    run([4.5, WJ + 0.2, z], [A - 2, WJ + 0.2, z], 18);
    run([4.5, WJ + 4.4, z], [WI, WJ + 4.4, z], 15);
    run([WI + 4.6, WJ + 4.4, z], [A - 2, WJ + 4.4, z], 2);
    run([WI + 0.2, WJ + 4.6, z], [WI + 0.2, Bw - 2, z], 6);
    run([WI + 4.4, WJ + 4.6, z], [WI + 4.4, Bw - 2, z], 6);
  }, 3, 1, undefined, water);
}
