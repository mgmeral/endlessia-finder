/**
 * Genghis Khan Equestrian Statue (Tsonjin Boldog, Mongolia): a 40 m stainless-steel horseman on top
 * of a round two-storey visitor centre ringed by columns, alone on the green steppe. The horse is
 * turned head to the left, so horse and rider read at a glance.
 */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { h2 } from '../raster';
import { free, head, horseHead, limb, loft, pleat, pose, sweep } from '../real/modern-figure';
import { ashlar, cloudy, hx, meshProp, mirror, mix, mul, worn, type Mat, type MatO, type Mesh, type V3 } from '../real/modern-mesh';

const TAU = Math.PI * 2;
const fl = Math.floor;

/** Welded stainless plates: seams on a loose grid, each plate a touch different. */
const plates = (c: string, nu: number, nv: number, seam = 0.8): MatO => {
  const base = hx(c);
  return {
    spec: 0.4, soft: 1, fill: 0.08,
    c: (q) => {
      const r = fl(q.v * nv), a = q.u * nu + (r & 1) * 0.5, k = fl(a);
      const tone = mix(base, mirror(q, 0x87966c), 0.24);
      return mul(tone, a - k < 0.09 || q.v * nv - r < 0.09 ? seam : [0.96, 1, 1.04][h2(k % nu, r, 3) % 3]);
    },
  };
};

/** Horse and rider, `s` px per unit; the rider's hat tops out near 9.6 units. */
function horseman(m: Mesh, ci: number, cj: number, z: number, s: number) {
  pose(m, ci, cj, z, s, 122);
  const coat = plates('#bcc5cc', 12, 9);
  const steel: MatO = { spec: 0.45, soft: 1, c: (q) => mix(0xc0c8ce, mirror(q, 0x87966c), 0.25) };
  const shade: MatO = { spec: 0.3, soft: 1, c: (q) => mix(0x8f9aa3, mirror(q, 0x6d7a5a), 0.18) };
  const dark: Mat = '#434c54';
  const gold: MatO = { spec: 0.6, soft: 1, c: 0xd9a52e };

  // trunk: round croup, barrel, deep chest
  sweep(m, [[-2.72, 4.2, 0.05, 0.1, 0.1], [-2.55, 4.3, 0.62, 0.52, 0.7], [-1.9, 4.35, 0.92, 0.8, 1.05], [-0.9, 4.2, 0.88, 0.72, 1.0], [0.1, 4.12, 0.94, 0.74, 1.08], [1.1, 4.2, 0.9, 0.84, 1.1], [1.9, 4.3, 0.76, 0.85, 1.0], [2.4, 4.3, 0.5, 0.5, 0.7], [2.62, 4.3, 0.04, 0.05, 0.08]], coat, 40, 36);
  // legs: [hip or elbow], knee or hock, fetlock, hoof
  const leg = (x: number, p: [number, number][], r: number[]) => {
    limb(m, p.map(([y, h]) => [x, y, h] as V3), r, steel, 22, 14);
    const [y, h] = p[p.length - 1];
    m.surf(14, 2, (u, v) => { const a = u * TAU, k = 0.33 - v * 0.09; return [x + Math.sin(a) * k, y + 0.08 + Math.cos(a) * k * 1.15, h - 0.28 + v * 0.42]; }, dark, true);
    m.ball([x, p[p.length - 3][0], p[p.length - 3][1]], [0.23, 0.26, 0.3], steel, 10, 8);
  };
  leg(0.5, [[1.7, 3.9], [1.85, 2.7], [1.85, 1.75], [1.85, 0.9], [2.0, 0.28]], [0.52, 0.34, 0.21, 0.16, 0.2]);
  leg(-0.5, [[1.7, 3.9], [2.15, 2.85], [2.45, 1.95], [2.25, 1.0], [2.3, 0.28]], [0.52, 0.34, 0.21, 0.16, 0.2]);
  leg(0.52, [[-1.85, 4.1], [-1.5, 3.25], [-1.75, 2.5], [-2.15, 1.85], [-2.05, 0.95], [-1.9, 0.28]], [0.76, 0.58, 0.36, 0.23, 0.17, 0.2]);
  leg(-0.52, [[-1.85, 4.1], [-1.65, 3.25], [-2.05, 2.5], [-2.55, 1.85], [-2.5, 0.95], [-2.35, 0.28]], [0.76, 0.58, 0.36, 0.23, 0.17, 0.2]);
  // tail
  for (const x of [-0.14, 0.02, 0.16]) limb(m, [[x * 0.4, -2.5, 4.75], [x, -3.05, 4.4], [x * 1.4, -3.3, 3.2], [x * 0.8, -3.15, 1.9]], [0.18, 0.24, 0.26, 0.05], shade, 14, 8);
  // neck, head, mane
  const neck = [[1.5, 4.5, 0.66, 0.8, 0.95], [2.05, 5.2, 0.54, 0.72, 0.82], [2.55, 5.95, 0.42, 0.6, 0.66], [3.0, 6.6, 0.32, 0.42, 0.46], [3.25, 6.95, 0.22, 0.2, 0.2]];
  sweep(m, neck, coat, 32, 18);
  const at = horseHead(m, [2.95, 7.0], [4.75, 5.35], steel, dark, steel, 0.1);
  for (let k = 0; k < 11; k++) {
    const t = 0.12 + k * 0.082;
    const y0 = 1.5 + 1.75 * t, z0 = 4.5 + 2.45 * t;
    for (const x of [-1, 1]) limb(m, [[x * 0.04, y0 - 0.62 + t * 0.35, z0 + 0.42 - t * 0.1], [x * 0.32, y0 - 0.5 + t * 0.3, z0 + 0.3], [x * (0.56 - t * 0.15), y0 - 0.38, z0 - 0.35], [x * (0.6 - t * 0.2), y0 - 0.45, z0 - 0.75]], [0.14, 0.17, 0.14, 0.03], shade, 8, 6);
  }
  // bridle and reins
  for (const x of [-1, 1]) {
    limb(m, [at(0.05, x * 0.11, 0.03), at(0.35, x * 0.125, -0.06), at(0.76, x * 0.09, -0.03)], [0.035, 0.035, 0.035], gold, 8, 6);
    limb(m, [at(0.78, x * 0.09, -0.04), [x * 0.5, 2.7, 5.35], [x * 0.3, 1.15, 5.95]], [0.035, 0.035, 0.035], dark, 14, 6);
  }
  limb(m, [at(0.72, -0.085, 0.02), at(0.72, 0, 0.09), at(0.72, 0.085, 0.02)], [0.035, 0.035, 0.035], gold, 6, 6);
  // breast strap, saddle cloth and saddle
  limb(m, [[-0.92, 0.9, 4.5], [-0.78, 1.95, 4.35], [0, 2.7, 4.2], [0.78, 1.95, 4.35], [0.92, 0.9, 4.5]], [0.07, 0.07, 0.07, 0.07, 0.07], gold, 20, 6);
  m.surf(18, 6, (u, v) => {
    const a = (u - 0.5) * 3.7;
    return [Math.sin(a) * 1.03, -0.95 + v * 1.9, 4.16 + Math.cos(a) * (Math.cos(a) > 0 ? 0.88 : 1.12)];
  }, { soft: 1, spec: 0.3, c: (q) => (Math.min(q.u, 1 - q.u, q.v / 3, (1 - q.v) / 3) < 0.05 ? 0xd9a52e : (fl(q.u * 24) + fl(q.v * 8)) % 2 ? 0x8f9aa3 : 0x9ca7af) });
  for (const y of [-0.85, 0.75]) limb(m, [[-0.55, y, 4.9], [0, y * 1.12, 5.4], [0.55, y, 4.9]], [0.12, 0.16, 0.12], shade, 8, 8);

  // rider: long coat over the thighs, armoured chest, belt
  const deel = plates('#c8d0d6', 14, 7, 0.86);
  loft(m, [[4.85, 0, -0.1, 0.72, 0.68], [5.3, 0, -0.1, 0.74, 0.62], [5.75, 0, -0.08, 0.6, 0.46], [6.3, 0, -0.05, 0.74, 0.52], [6.95, 0, -0.05, 0.86, 0.5], [7.25, 0, -0.05, 0.55, 0.36], [7.6, 0, 0, 0.24, 0.24]], deel, undefined, 40, 28);
  m.surf(28, 2, (u, v) => { const a = u * TAU; return [Math.sin(a) * 0.66, -0.08 + Math.cos(a) * 0.52, 5.62 + v * 0.28]; }, gold, true);
  m.ball([0, 0.47, 6.6], [0.24, 0.07, 0.24], gold, 12, 8);
  for (const x of [-1, 1]) {
    // thigh under the coat skirt, shin, boot in the stirrup
    limb(m, [[x * 0.42, 0, 5.15], [x * 0.95, 0.62, 4.75], [x * 1.12, 0.85, 4.35]], [0.42, 0.38, 0.27], deel, 12, 12);
    limb(m, [[x * 1.12, 0.85, 4.35], [x * 1.14, 0.6, 3.6], [x * 1.12, 0.45, 2.95]], [0.27, 0.25, 0.19], shade, 10, 12);
    limb(m, [[x * 1.12, 0.4, 2.85], [x * 1.14, 0.8, 2.75], [x * 1.14, 1.12, 2.88]], [0.2, 0.18, 0.06], dark, 8, 10);
    m.surf(4, 4, (u, v) => [x * (0.62 + 0.42 * Math.sin(u * 1.5)) + x * v * 0.14, 0.3 - u * 0.1 + (u - 0.3) * -1.1, 5.3 - v * 1.35 - u * 0.2], deel);
    m.ball([x * 0.88, -0.05, 6.95], [0.32, 0.36, 0.3], shade, 14, 10); // shoulder guard
  }
  // left hand on the reins, right hand forward with the golden whip
  limb(m, [[-0.92, -0.05, 6.85], [-1.12, 0.1, 6.15], [-0.4, 1.05, 5.95]], [0.28, 0.24, 0.15], deel, 14, 12);
  m.ball([-0.32, 1.13, 5.97], [0.18, 0.2, 0.17], steel, 10, 8);
  limb(m, [[0.92, -0.05, 6.85], [1.1, 0.55, 6.25], [0.62, 1.55, 6.65]], [0.28, 0.24, 0.15], deel, 14, 12);
  m.ball([0.58, 1.66, 6.72], [0.18, 0.2, 0.19], steel, 10, 8);
  limb(m, [[0.62, 1.4, 6.2], [0.55, 1.75, 7.0], [0.45, 2.3, 8.2]], [0.09, 0.1, 0.08], gold, 10, 8);
  // cloak falling from the shoulders over the croup
  m.surf(26, 18, (u, v) => {
    const a = (u - 0.5) * 2;
    const w = 0.72 + v * 0.42;
    return [a * w, -0.42 - v ** 1.3 * 1.5 - (1 - a * a) * 0.2 + 0.07 * v * Math.sin(u * 30), 7.25 - v * 2.35 - Math.abs(a) * 0.12 - 0.2 * v * a * a];
  }, { soft: 1, spec: 0.3, c: (q) => (q.v > 0.93 ? 0xc79a35 : mix(0x98a3ab, mirror(q, 0x6d7a5a), 0.16)) });
  // head: long moustache and beard, fur-brimmed hat
  head(m, [0, 0.05, 8.2], 1.35, steel, { hair: 'none', beard: 0.12, turn: -0.75 });
  for (const [x, y] of [[-0.5, 0.33], [-0.22, 0.58]]) m.ball([x, y, 8.27], [0.075, 0.075, 0.05], dark, 8, 6);
  limb(m, [[-0.32, 0.36, 7.8], [-0.38, 0.42, 7.45], [-0.34, 0.4, 7.1]], [0.2, 0.15, 0.03], shade, 8, 8);
  for (const x of [-1, 1]) limb(m, [[-0.43 + x * 0.04, 0.5, 8.02], [-0.42 + x * 0.16, 0.48 + x * 0.12, 7.92], [-0.36 + x * 0.2, 0.42 + x * 0.16, 7.66]], [0.05, 0.05, 0.015], shade, 6, 6);
  m.surf(28, 8, (u, v) => { const a = u * TAU, b = v * TAU, r = 0.55 + 0.17 * Math.cos(b); return [Math.sin(a) * r, Math.cos(a) * r * 1.08, 8.8 + 0.2 * Math.sin(b) + 0.03 * Math.sin(a * 13)]; }, shade, true);
  loft(m, [[8.75, 0, 0, 0.54, 0.58], [9.08, 0, 0, 0.47, 0.5], [9.36, 0, 0, 0.26, 0.28], [9.5, 0, 0, 0.1, 0.1], [9.72, 0, 0, 0.02, 0.02]], steel, (a) => 0.05 * pleat(a * 4), 32, 12);
  free(m);
}

export function genghis(_p: Params): LandmarkSprite {
  const C = 40;
  return meshProp(80, 80, (m) => {
    const wall = ashlar('#ddd6c8', 4, 3, 0.05, 0.9);
    const pave = ashlar('#bdb5a4', 3, 3, 0.06, 0.88);
    // paved terrace with a planted ring round the building
    m.drum(C, C, 0, 39.6, 1.5, worn('#8f8a78'), (q) => {
      const r = Math.hypot(q.i - C, q.j - C);
      const a = Math.atan2(q.j - C, q.i - C);
      if (r > 34.5 && r < 38.2 && Math.abs(Math.sin(a * 2)) > 0.3) return cloudy(q.i, q.j, 5) > 0.55 ? 0x6f9a48 : 0x7fab55;
      return pave(q);
    }, 72);
    for (const [r, z] of [[33.2, 1.5], [32.2, 3], [31.2, 4.5]]) m.drum(C, C, z, r, 1.5, '#b3ab9b', '#d6cebf', 64);
    // glazed drum behind the ring of columns
    m.drum(C, C, 6, 26.5, 27, (q) => {
      const a = q.u * 72, k = fl(a);
      if (q.z < 8 || q.z > 30 || (q.z > 18.5 && q.z < 20.5)) return wall(q);
      return a - k < 0.16 ? 0xd9d3c6 : mul(0x4b6272, cloudy(k * 0.7, q.z / 9, 2) > 0.6 ? 1.25 : 1);
    }, wall, 72);
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * TAU;
      const i = C + Math.cos(a) * 29.4, j = C + Math.sin(a) * 29.4;
      m.drum(i, j, 6, 1.15, 1.5, '#cfc7b8', '#e6dfd2', 10);
      m.lathe(i, j, [[0.82, 7.5], [0.7, 28.5], [1.15, 30.5]], '#eee8dc', 10);
    }
    // entablature, roof terrace with a parapet, upper drum, plinth
    m.lathe(C, C, [[30.4, 30.5], [30.4, 34], [31.2, 34.4], [31.2, 36], [29.9, 36], [29.9, 34.6]], (q) => (q.z < 34.2 && fl(q.u * 144) % 2 && q.z > 31.6 && q.z < 33.2 ? 0xb99a55 : 0xddd6c8), 72);
    m.lathe(C, C, [[29.9, 34.6], [0, 34.6]], pave, 64);
    m.drum(C, C, 34.6, 21, 6.5, (q) => (q.z > 37 && q.z < 39.6 && fl(q.u * 60) % 3 ? 0x51636f : wall(q)), pave, 60);
    m.drum(C, C, 41.1, 19.5, 1.6, '#a7a093', '#c9c1b2', 60);
    // stairs up to the doors, toward the front corner
    for (let n = 0; n < 4; n++) m.box(C + 23 - 1.2 * n + 2.2, C + 12, 1.5, 8, 8, 1.2 + n * 1.1, '#b9b1a1', '#dcd5c7');
    horseman(m, C + 1, C - 1, 42.7, 16.4);
  });
}
