/** The Merlion and the Kelpies. */
import type { LandmarkSprite } from '../landmarkProps';
import { h2, px } from '../raster';
import { free, horseHead, limb, marble, pose, spline, sweep } from './modern-figure';
import { ashlar, cloudy, hx, meshProp, mirror, mix, mul, worn, type MatO, type Mesh, type Paint } from './modern-mesh';

const TAU = Math.PI * 2;
const fl = Math.floor;

/** Merlion: lion's head on a scaled fish body riding a wave, spouting into the bay. */
function merlion(): LandmarkSprite {
  const C = 18;
  const base = hx('#e9e6dc');
  const skin: MatO = { ...marble('#e9e6dc'), fill: 0.2 };
  const scales: MatO = {
    soft: 1, fill: 0.2,
    c: (q) => {
      // overlapping scales: arcs with a shaded lower edge
      const r = fl(q.v * 17);
      const x = ((q.u * 16 + (r & 1) * 0.5) % 1) - 0.5;
      const d = Math.hypot(x * 1.15, (1 - ((q.v * 17) % 1)) * 0.72);
      return d > 0.74 ? mul(base, 0.68) : d > 0.6 ? mul(base, 0.87) : base;
    },
  };
  let mouth = { x: 0, y: 0 };
  return meshProp(36, 36, (m) => {
    // round pier and the curling waves the figure stands on
    m.drum(C, C, 0, 17.2, 5, ashlar('#9d968a', 2.5, 3), ashlar('#cdc5b6', 3, 2.4, 0.05, 0.9), 48);
    m.drum(C, C, 5, 11, 4, ashlar('#b5ada0', 2, 2.4), worn('#d5cec0'), 40);
    const s = 12.4;
    pose(m, C, C, 9, s, 8);
    const foam: MatO = { soft: 1, fill: 0.2, c: (q) => ((q.v * 5 + Math.sin(q.u * 25) * 0.2) % 1 < 0.22 ? 0xc3d3d6 : 0xe6ebe8) };
    for (let k = 0; k < 11; k++) {
      const a = (k / 11) * TAU;
      const r = 1.5 + (k % 2) * 0.18;
      const x = Math.sin(a), y = Math.cos(a);
      limb(m, [[x * r * 0.7, y * r * 0.7, 0.1], [x * r * 1.15, y * r * 1.15, 0.7 + (k % 3) * 0.14], [x * r * 0.92, y * r * 0.92, 1.25 + (k % 2) * 0.25], [x * r * 0.62, y * r * 0.62, 1.1]], [0.5, 0.4, 0.26, 0.1], foam, 10, 10);
    }
    // body: the fish swells at the chest, its tail sweeping up behind
    const secs = [[0.3, 0, -0.25, 1.05, 1.1], [1.4, 0, -0.1, 1.14, 1.2], [2.8, 0, 0.12, 1.1, 1.14], [4, 0, 0.2, 0.96, 0.98], [5, 0, 0.12, 0.9, 0.9], [5.6, 0, 0.1, 0.9, 0.9]];
    m.surf(44, 30, (u, v) => {
      const [z, x, y, rx, ry] = spline(secs, v);
      return [x + Math.sin(u * TAU) * rx, y + Math.cos(u * TAU) * ry, z];
    }, scales, true);
    limb(m, [[0, -0.7, 0.6], [0.1, -1.75, 0.9], [0.2, -2.3, 1.9], [0.1, -2.1, 3]], [0.85, 0.6, 0.36, 0.2], scales, 14, 14);
    for (const k of [-1, 1]) m.surf(8, 8, (u, v) => [k * v * 0.95 * (0.4 + u * 0.6) + 0.1, -2.1 - 0.35 * v + 0.12 * Math.sin(u * 9), 2.9 + u * 1.5 * v ** 0.7 + 0.1], skin);
    // dorsal fin down the back
    m.surf(14, 4, (u, v) => [0, -0.95 - v * (0.55 + 0.12 * Math.sin(u * 26)) * Math.sin(u * 3), 1.4 + u * 3.2], skin);
    // mane: rows of locks sweeping back from the face
    for (let r = 0; r < 5; r++)
      for (let k = 0; k < 15; k++) {
        const a = 0.55 + (k / 14) * (TAU - 1.1) + (r % 2) * 0.12;
        const x = Math.sin(a), y = Math.cos(a);
        const z = 7.1 - r * 0.42, w = 0.78 + r * 0.075;
        limb(m, [[x * w * 0.75, 0.05 + y * w * 0.8, z + 0.25], [x * (w + 0.18), 0.02 + y * (w + 0.2), z - 0.15], [x * (w + 0.12), y * (w + 0.12), z - 0.7]], [0.2, 0.25, 0.05], skin, 5, 6);
      }
    m.ball([0, 0.05, 6.8], [0.92, 0.95, 1.0], skin, 24, 16);
    m.ball([0, 0.1, 7.45], [0.62, 0.72, 0.5], skin, 16, 10);
    // face: brow, muzzle, open jaws, nose, ears
    m.ball([0, 0.72, 6.95], [0.58, 0.42, 0.56], skin, 18, 12);
    for (const k of [-1, 1]) {
      m.ball([k * 0.27, 1.12, 6.72], [0.29, 0.34, 0.23], skin, 12, 10);
      m.ball([k * 0.34, 1.04, 7.22], [0.24, 0.16, 0.12], skin, 10, 8);
      m.ball([k * 0.33, 1.12, 7.08], [0.11, 0.08, 0.09], '#3a3f42', 8, 6);
      m.ball([k * 0.66, 0.2, 7.72], [0.2, 0.13, 0.27], skin, 10, 8);
    }
    limb(m, [[0, 0.95, 7.3], [0, 1.3, 7.0], [0, 1.46, 6.88]], [0.17, 0.15, 0.13], skin, 6, 8);
    m.ball([0, 1.52, 6.87], [0.17, 0.09, 0.1], '#8f8a80', 8, 6);
    m.ball([0, 1.0, 6.4], [0.36, 0.38, 0.24], '#4a3a36', 12, 8);
    m.ball([0, 0.98, 6.14], [0.38, 0.4, 0.17], skin, 12, 8);
    const q = m.xf!(0, 1.38, 6.42);
    mouth = { x: 2 * (q[0] - q[1]), y: q[0] + q[1] - q[2] };
    free(m);
  }, 3, 8, (ctx, gx, gy, f) => {
    // the jet: a thick arc breaking into drops, with spray where it lands
    const x0 = gx + mouth.x, y0 = gy + mouth.y;
    const X = 42;
    for (let k = 0; k <= X * 2; k++) {
      const x = k / 2;
      const y = 0.45 * x - 0.55 * x + (x * x) / 20;
      const w = 2.5 + x * 0.07;
      for (let e = 0; e < w; e += 0.5) {
        const n = h2(k - f * 4, fl(e * 2), 3) % 9;
        if (x > 21 && n < 3) continue;
        px(ctx, x0 + x, y0 + y + e, 0.5, 0.5, n < 4 ? '#ffffff' : e > w - 1 ? '#8fc4e4' : '#cfeafa');
      }
    }
    const lx = x0 + X, ly = y0 - 0.1 * X + (X * X) / 20;
    for (let k = 0; k < 26; k++) {
      const n = h2(k, f, 9);
      px(ctx, lx - 6 + (n % 26) / 2, ly - ((n >>> 6) % 14) / 2 + 2, 1, 0.5 + (n % 2) * 0.5, n % 3 ? '#e6f5fd' : '#ffffff');
    }
  });
}

/** The Kelpies: thirty-metre horse heads of riveted steel plates, one tossed up, one bowed. */
function kelpies(): LandmarkSprite {
  /** Plated skin: long strips of steel laid along the muscles, with slim shadow gaps. */
  const plate = (nu: number, nv: number): MatO => ({
    spec: 0.4, soft: 2, fill: 0.12,
    c: (q) => {
      const k = q.u * nu + 0.35 * Math.sin(q.v * 7);
      const n = fl(k);
      const w = q.v * nv + (h2(((n % nu) + nu) % nu, 5) % 10) / 10;
      const e = w - fl(w), d = k - n;
      if (d < 0.1 || e < 0.07) return 0x72808a;
      const c = mix(0xc3cdd3, mirror(q, 0x9aa294), 0.22);
      return mul(c, [0.94, 1, 1.05, 1.14][h2(n, fl(w), 7) % 4]);
    },
  });
  const steel: MatO = { spec: 0.45, soft: 1, c: (q) => mix(0xbcc6cc, mirror(q, 0x8f9a86), 0.3) };
  const dark: MatO = { c: 0x39444c, soft: 1 };
  /** Mane: overlapping blades that leave the crest and trail behind it, pale and mid steel in turn. */
  const blades: MatO[] = [0xd3dce1, 0xaab6be].map((c) => ({ spec: 0.45, soft: 1, c: (q: Parameters<Paint>[0]) => (q.u < 0.1 || q.u > 0.92 ? 0x66747e : mix(c, mirror(q, 0x8f9a86), 0.2)) }));
  /** Head and neck in profile along +y; `bow` tucks the chin toward the chest. */
  const horse = (m: Mesh, ci: number, cj: number, s: number, yaw: number, bow: boolean) => {
    pose(m, ci, cj, 3, s, yaw);
    // neck rows: [y, z, half width, crest, throat]
    const neck = bow
      ? [[-0.5, 0, 1.12, 1.5, 1.5], [-0.75, 1.5, 0.92, 1.15, 1.25], [-0.8, 3, 0.8, 1.0, 1.15], [-0.5, 4.6, 0.66, 0.88, 1.0], [0.1, 5.8, 0.54, 0.75, 0.8], [0.8, 6.5, 0.4, 0.5, 0.4]]
      : [[-0.4, 0, 1.12, 1.5, 1.5], [-0.65, 1.6, 0.92, 1.15, 1.25], [-0.7, 3.4, 0.78, 1.0, 1.1], [-0.5, 5.2, 0.62, 0.85, 0.92], [-0.1, 6.7, 0.5, 0.68, 0.7], [0.35, 7.6, 0.38, 0.4, 0.4]];
    sweep(m, neck, plate(14, 4), 48, 36);
    const at = bow ? horseHead(m, [0.65, 6.75], [2.75, 3.3], steel, dark, plate(12, 4), 0.16) : horseHead(m, [0.05, 7.75], [3.75, 7.95], steel, dark, plate(12, 4), 0.05);
    for (let k = 0; k < 10; k++) {
      const t = 0.24 + (k / 9) * 0.72;
      const [y, z, , up] = spline(neck, t);
      const q = spline(neck, Math.min(1, t + 0.03)), p = spline(neck, t - 0.03);
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const ty = (q[0] - p[0]) / l, tz = (q[1] - p[1]) / l; // along the crest, upward
      const len = 1.5 + 0.35 * Math.sin(k * 2.1), w = 0.72;
      for (const x of [-1, 1])
        m.surf(4, 8, (u, v) => {
          // leaves the crest at right angles, then falls away downward to a point
          const o = up * 0.72 + len * 0.62 * Math.sin(v * 1.7);
          const d = (u - 0.5) * w * (1 - v ** 2.2) - len * 0.62 * v ** 1.6;
          return [x * (0.1 + 0.26 * Math.sin(v * 2.6) + (k % 2) * 0.05), y - tz * o + ty * d, z + ty * o + tz * d];
        }, blades[k % 2]);
    }
    // forelock between the ears
    for (const x of [-1, 0, 1]) limb(m, [at(-0.02, x * 0.02, 0.09), at(0.1, x * 0.04, 0.125), at(0.22, x * 0.05, 0.105)], [0.16, 0.13, 0.03], blades[x & 1], 6, 6);
    free(m);
  };
  return meshProp(56, 40, (m) => {
    m.box(0.5, 0.5, 0, 55, 39, 3, ashlar('#8d887d', 2, 4), ashlar('#c4bcac', 3, 3, 0.05, 0.9));
    // the canal basin and lock between them, grass on either side
    m.box(24.5, 1, 3, 7, 38, 0.8, '#d6cfc0', (q) => (q.i < 25.3 || q.i > 30.7 ? 0xdcd5c6 : cloudy(q.i, q.j * 0.7, 4) > 0.64 ? 0x9cc6da : 0x3f7f9f));
    for (const i of [2, 34]) m.box(i, 2, 3, 20, 36, 0.4, '#6f9a4c', (q: Parameters<Paint>[0]) => (cloudy(q.i, q.j, 3) > 0.6 ? 0x6a9a48 : 0x7dac57));
    for (const [i, j] of [[11, 27], [44, 12]]) m.drum(i, j, 3, 9.4, 1.2, worn('#a8a294'), ashlar('#cfc7b8', 2, 2), 36);
    horse(m, 11, 27, 15, 118, false);
    horse(m, 44, 12, 15, -28, true);
  });
}

export const beasts: Record<string, () => LandmarkSprite> = { merlion, kelpies };
