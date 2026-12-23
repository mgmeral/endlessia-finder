/** Famous statues, each sculpted from its real pose, dress and base. */
import { S, ell, type LandmarkSprite, type Params } from '../landmarkProps';
import { h2, shade, type C2 } from '../raster';
import { free, hand, head, limb, loft, marble, metal, nude, petals, pleat, pose, slab, spline, type Joints } from './modern-figure';
import { ZS, along, ashlar, cloudy, hx, meshProp, mul, worn, type Mat, type Mesh, type Paint, type V3 } from './modern-mesh';

const A = 32;
const C = A / 2;
const fl = Math.floor;

/** Square block with sloping sides, half widths h0 at the bottom and h1 at the top. */
function taper(m: Mesh, h0: number, z0: number, h1: number, z1: number, mat: Mat, top: Mat = mat, c = C) {
  const q = (h: number, z: number): V3[] => [[c - h, c - h, z], [c + h, c - h, z], [c + h, c + h, z], [c - h, c + h, z]];
  const a = q(h0, z0);
  const b = q(h1, z1);
  for (let k = 0; k < 4; k++) m.face([a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k]], mat);
  m.face(b, top);
}
const slabs = (m: Mesh, list: [number, number, number][], mat: Mat, top: Mat = mat) => {
  for (const [h, z0, z1] of list) taper(m, h, z0, h, z1, mat, top);
};

/** Torch flame, two frames. */
function flame(ctx: C2, x: number, y: number, s: number, f: number) {
  const w = f ? 0.9 : 1.1;
  ell(ctx, x, y - s * 0.7, s * w, s * 1.1, '#f39c12');
  ell(ctx, x + (f ? 0.5 : -0.5), y - s * 1.7, s * 0.55, s * 1.1, '#f6b93b');
  ell(ctx, x, y - s * 0.5, s * 0.5, s * 0.7, '#fff3c4');
}

// ---------------------------------------------------------------- Statue of Liberty

function liberty(p: Params): LandmarkSprite {
  const c = S(p.c, '#6fb3a0');
  const s = Number(p.h ?? 120) / 11.4;
  const cu = metal(c, '#a5d6c4', 0.1, 0.45);
  const Z = 84;
  let tip = { x: 0, y: 0 };
  return meshProp(A, A, (m) => {
    // eleven-pointed Fort Wood, then the stepped foundation
    const fort: [number, number][] = [];
    for (let k = 0; k < 22; k++) {
      const a = (k / 22) * Math.PI * 2 + 0.1;
      const r = k % 2 ? 12.3 : 15.8;
      fort.push([C + Math.cos(a) * r, C + Math.sin(a) * r]);
    }
    m.prism(fort, 0, 9, ashlar('#b3a893', 3, 3), worn('#8fae6a'));
    taper(m, 10.5, 9, 9.6, 15, ashlar('#b9ab92', 3, 3), worn('#d1c6b0'));
    // Hunt's granite pedestal: rusticated base, shields, columned loggia, balcony
    const granite = ashlar('#cbb994', 4, 2.6);
    taper(m, 8.4, 15, 7.4, 45, (q) => {
      const u = along(q) - C;
      if (q.z < 27 && q.z > 16 && Math.abs(u) < 1.3 && q.z < 25 + (1.3 - Math.abs(u))) return 0x4a4438;
      return granite(q);
    }, granite);
    slabs(m, [[8, 45, 47.5]], worn('#d8c9a6'));
    for (let k = -3; k <= 3; k++) {
      m.ball([C + 8, C + k * 2.1, 46.2], [0.3, 0.75, 1.7], worn('#b7a680'), 8, 6);
      m.ball([C + k * 2.1, C + 8, 46.2], [0.75, 0.3, 1.7], worn('#b7a680'), 8, 6);
    }
    slabs(m, [[5.2, 47.5, 66]], worn('#6d6250'));
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(C + a * 5.6 - 1.4, C + b * 5.6 - 1.4, 47.5, 2.8, 2.8, 18.5, granite);
    for (const k of [-2.5, 0, 2.5]) {
      m.drum(C + 6.3, C + k, 47.5, 0.62, 18.5, worn('#d8c9a6'), undefined, 10);
      m.drum(C + k, C + 6.3, 47.5, 0.62, 18.5, worn('#d8c9a6'), undefined, 10);
    }
    slabs(m, [[7.2, 66, 69], [6.9, 69, 74], [7.7, 74, 76.5], [6.6, 76.5, 80], [5.4, 80, Z]], granite, worn('#d8c9a6'));

    pose(m, C, C, Z, s, 36);
    // stola: deep vertical folds to the sandals
    loft(m, [[0, 0, 0, 1.42, 1.2], [0.5, 0, 0, 1.34, 1.12], [2.2, 0, 0, 1.2, 1], [4, 0, 0, 1.06, 0.86], [4.9, 0, 0, 0.96, 0.76], [5.7, 0, 0.04, 1, 0.76], [6.35, 0, 0, 0.98, 0.58], [6.75, 0, -0.02, 0.6, 0.42], [7.05, 0, 0, 0.25, 0.27]], cu,
      (a, z) => 0.17 * pleat(a * 6.5 + Math.sin(z) * 0.3) * Math.max(0.15, 1 - z / 6.4), 110, 34);
    // palla: thrown over the left shoulder, its hem falling across the knees
    m.surf(90, 24, (u, v) => {
      const a = (u - 0.5) * Math.PI * 2;
      const lo = 2.6 - 1.1 * Math.sin(a) - 0.4 * Math.cos(a);
      const hi = 5.35 - 1.05 * Math.sin(a);
      const z = lo + (hi - lo) * v;
      const w = spline([[1.3, 1.08], [1.26, 1.04], [1.14, 0.92], [1.06, 0.82], [1.1, 0.76], [1.0, 0.62]], Math.max(0, Math.min(1, (z - 1.2) / 5.2)));
      const k = 1.05 + 0.11 * pleat((z + Math.sin(a) * 1.3) * 3.2 + a * 0.6);
      return [Math.sin(a) * w[0] * k, Math.cos(a) * w[1] * k, z];
    }, cu, true);
    // left arm cradling the tablet
    limb(m, [[-0.85, 0, 6.35], [-1.22, 0.1, 5.4], [-1.2, 0.65, 4.95], [-0.95, 1.05, 5.15]], [0.4, 0.42, 0.3, 0.16], cu);
    slab(m, [-1.22, 0.78, 5.75], [0.42, 0.42, 0.05], [-0.12, -0.14, 0.95], [0.08, -0.08, 0], cu);
    // right arm raised with the torch, the sleeve slipped to the shoulder
    limb(m, [[0.72, 0, 6.25], [1.05, 0.05, 6.85], [1.22, 0.1, 7.7]], [0.42, 0.42, 0.3], cu);
    limb(m, [[1.15, 0.1, 7.3], [1.3, 0.12, 8.2], [1.38, 0.16, 9.1]], [0.25, 0.23, 0.15], cu);
    hand(m, [1.38, 0.16, 9.05], [0, 0.1, 1], 0.42, cu);
    limb(m, [[1.38, 0.2, 8.9], [1.38, 0.2, 9.5], [1.38, 0.2, 9.75]], [0.08, 0.13, 0.3], cu);
    m.lathe(1.38, 0.2, [[0.36, 9.75], [0.4, 9.9], [0.36, 9.98], [0.2, 9.98]], cu, 14);
    head(m, [0, 0.06, 7.55], 1.14, cu, { hair: 'bun' });
    // diadem and seven rays
    m.lathe(0, 0.02, [[0.44, 7.72], [0.5, 7.98], [0.42, 8]], cu, 24);
    for (let k = -3; k <= 3; k++) {
      const t = k * 0.42;
      limb(m, [[Math.sin(t) * 0.42, 0.05, 7.8 + Math.cos(t) * 0.2], [Math.sin(t) * 0.8, 0.04, 7.8 + Math.cos(t) * 0.58], [Math.sin(t) * 1.2, 0.02, 7.8 + Math.cos(t) * 0.98]], [0.1, 0.07, 0.02], cu, 4, 6);
    }
    const q = m.xf!(1.38, 0.2, 10);
    tip = { x: 2 * (q[0] - q[1]), y: q[0] + q[1] - q[2] };
    free(m);
  }, 2, 3, (ctx, gx, gy, f) => flame(ctx, gx + tip.x, gy + tip.y, 2.6, f));
}

// ---------------------------------------------------------------- Christ the Redeemer

/** Rock summit with forest climbing its flanks. */
function peak(m: Mesh, h: number, r: number, rock: string, green: string | null, flat = 5) {
  const a = hx(rock);
  const b = hx(green ?? rock);
  m.surf(80, 30, (u, v) => {
    const t = u * Math.PI * 2;
    const n = 0.09 * Math.sin(t * 5 + 1) + 0.06 * Math.sin(t * 11 + v * 9) + 0.05 * Math.sin(t * 3 - v * 12);
    const rr = Math.min(C - 0.2, flat + (r - flat) * (1 - v) ** 0.75 * (1 + n));
    return [C + Math.cos(t) * rr, C + Math.sin(t) * rr, h * v];
  }, (q) => {
    const n = h2(fl((q.i - q.j) * 1.4), fl((q.i + q.j - q.z) / 1.6), 9) % 10;
    if (green && q.z < h * 0.72 + n * 0.8 - 3 && q.nz > 0.12) return mul(b, n < 3 ? 0.78 : n > 7 ? 1.16 : 0.95);
    return mul(a, (fl(q.z / 3.2 + Math.sin(q.i * 0.7)) & 1 ? 0.93 : 1.03) * (n < 2 ? 0.86 : 1));
  }, true);
  m.lathe(C, C, [[flat, h], [0, h]], worn(rock));
}
function christ(p: Params): LandmarkSprite {
  const c = S(p.c, '#e6e2d8');
  const s = Number(p.h ?? 110) / 8;
  const st: Mat = marble(c);
  return meshProp(A, A, (m) => {
    peak(m, 52, 16, '#8c8378', '#4f7a3c', 9);
    m.drum(C, C, 52, 8, 3, ashlar('#bdb5a5', 3, 2), worn('#cfc8b8'));
    slabs(m, [[4.6, 55, 57]], worn('#8f887c'));
    taper(m, 3.9, 57, 3.7, 69, ashlar('#6f6a63', 4, 3), worn('#a19a8e'));
    pose(m, C, C, 69, s, 38);
    // straight robe with long folds and the mantle crossing it
    loft(m, [[0, 0, 0, 0.74, 0.62], [0.3, 0, 0, 0.7, 0.58], [2.5, 0, 0, 0.72, 0.56], [4.4, 0, 0, 0.78, 0.55], [5.7, 0, 0, 0.88, 0.55], [6.5, 0, 0, 0.8, 0.46], [6.85, 0, 0, 0.36, 0.3], [7.1, 0, 0.02, 0.22, 0.22]], st,
      (a, z) => 0.13 * pleat(a * 5.5) * Math.max(0.1, 1.05 - z / 6.2), 90, 30);
    m.surf(70, 18, (u, v) => {
      const a = (u - 0.5) * Math.PI * 2;
      const lo = 2.3 + 1.2 * Math.sin(a);
      const hi = 5.6 - 0.7 * Math.sin(a);
      const z = lo + (hi - lo) * v;
      const w = 0.8 + 0.08 * (z / 6);
      const k = 1.02 + 0.08 * pleat((z - Math.sin(a) * 1.5) * 2.8);
      return [Math.sin(a) * w * k, Math.cos(a) * 0.62 * k, z];
    }, st, true);
    // arms wide open: sleeves hang from them, wide at the shoulder and at the cuff
    for (const k of [-1, 1]) {
      m.surf(24, 22, (u, v) => {
        const a = u * Math.PI * 2;
        const [x, up, down, dep] = spline([[0.3, 6.62, 5.2, 0.42], [1, 6.6, 5.45, 0.36], [2, 6.52, 5.72, 0.27], [2.9, 6.46, 5.75, 0.26], [3.1, 6.42, 5.8, 0.24]], v);
        const mid = (up + down) / 2;
        const fold = 1 + 0.12 * Math.sin(v * 26) * (Math.sin(a) < 0 ? 1 : 0.2);
        return [k * x, Math.cos(a) * dep, mid + Math.sin(a) * (up - mid) * fold];
      }, st, true);
      limb(m, [[k * 2.8, 0, 6.22], [k * 3.2, 0.02, 6.24], [k * 3.55, 0.04, 6.26], [k * 3.95, 0.06, 6.25]], [0.16, 0.13, 0.18, 0.05], st, 8, 8);
      limb(m, [[k * 3.4, 0.05, 6.3], [k * 3.55, 0.14, 6.5]], [0.07, 0.04], st, 3, 6);
    }
    head(m, [0, 0.12, 7.5], 1.1, st, { hair: 'long', beard: 0.14, nod: 0.22 });
    free(m);
  });
}


// ---------------------------------------------------------------- nude marble and bronze

const STAND: Joints = {
  pelvis: [0, 0, 4.3], chest: [0, 0, 5.7], neck: [0, 0, 6.65],
  sh: [[0.92, 0, 6.25], [-0.92, 0, 6.3]], el: [[1.2, -0.05, 4.95], [-1.2, -0.05, 4.95]], wr: [[1.15, 0.2, 3.8], [-1.15, 0.2, 3.8]],
  hip: [[0.38, 0, 4.1], [-0.38, 0, 4.05]], kn: [[0.42, 0.08, 2.25], [-0.42, 0.08, 2.25]], an: [[0.4, -0.05, 0.3], [-0.42, -0.05, 0.3]], toe: [[0.5, 0.6, 0.1], [-0.5, 0.6, 0.1]],
};
/** Moulded block pedestal with a sunk panel on each face. */
function plinth(m: Mesh, z: number, h: number, w: number, c: string, dark = 0.86) {
  const st = worn(c, 0.04);
  const col = hx(c);
  slabs(m, [[w + 2.2, z, z + 2.5], [w + 1.2, z + 2.5, z + 5], [w, z + 5, z + h - 4]], (q: Parameters<Paint>[0]) => {
    const u = Math.abs(along(q) - C);
    const inset = q.z > z + 7.5 && q.z < z + h - 6.5 && u < w - 1.4;
    const rim = q.z > z + 6.8 && q.z < z + h - 5.8 && u < w - 1;
    return q.nz < 0.5 && rim ? (inset ? mul(col, dark) : mul(col, 0.74)) : st(q);
  }, st);
  slabs(m, [[w + 0.7, z + h - 4, z + h - 2.5], [w + 1.5, z + h - 2.5, z + h]], st);
}
function david(p: Params): LandmarkSprite {
  const s = Number(p.h ?? 70) / 7;
  const st = marble(shade(S(p.c, '#f1eee6'), 0.92));
  return meshProp(A, A, (m) => {
    slabs(m, [[13, 0, 2], [11.5, 2, 4]], worn('#b5ab99'), ashlar('#cfc6b4', 3, 4));
    plinth(m, 4, 30, 7, '#cdc5b6');
    pose(m, C, C, 34, s, 40);
    m.ball([0.05, -0.1, 0.02], [1.3, 1.05, 0.2], st, 16, 6);
    nude(m, {
      ...STAND, pelvis: [0.08, 0, 4.3], chest: [-0.05, 0, 5.7], neck: [-0.02, 0.02, 6.65],
      sh: [[0.9, 0, 6.18], [-0.95, 0, 6.34]], el: [[1.22, -0.1, 4.95], [-1.45, 0.12, 5.2]], wr: [[1.1, 0.12, 3.8], [-1.12, 0.62, 6.1]],
      kn: [[0.46, 0.08, 2.25], [-0.55, 0.38, 2.28]], an: [[0.42, -0.05, 0.35], [-0.86, 0.02, 0.4]], toe: [[0.52, 0.6, 0.18], [-1.1, 0.55, 0.18]],
    }, st);
    hand(m, [1.1, 0.12, 3.85], [-0.05, 0.25, -1], 0.85, st);
    hand(m, [-1.12, 0.62, 6.05], [0.3, -0.35, 0.7], 0.6, st);
    // the sling over his shoulder, and the tree stump behind the right leg
    limb(m, [[-0.98, 0.5, 6.4], [-0.6, -0.1, 6.6], [-0.1, -0.5, 5.8], [0.9, -0.35, 4.2]], [0.1, 0.1, 0.09, 0.08], st, 12, 6);
    limb(m, [[0.72, -0.5, 0], [0.66, -0.48, 1.2], [0.6, -0.42, 2.4]], [0.42, 0.3, 0.24], st, 8, 8);
    m.ball([0, 0.4, 4.0], [0.13, 0.14, 0.2], st, 8, 6);
    head(m, [-0.06, 0.12, 7.5], 1.16, st, { hair: 'curls', turn: -0.55 });
    free(m);
  });
}
function thinker(p: Params): LandmarkSprite {
  const s = Number(p.h ?? 50) / 4.9;
  const c = S(p.c, '#4b4f45');
  const br = metal(c, '#8aa08c', 0.45, 0.25);
  return meshProp(A, A, (m) => {
    slabs(m, [[14, 0, 2], [12.4, 2, 4]], worn('#a9a08e'), ashlar('#c9c0ae', 3, 4));
    plinth(m, 4, 42, 7.2, '#c4b9a3');
    pose(m, C - 1, C - 1, 46, s, 24);
    // the rock he sits on
    const rock = (q: V3, r: V3) => m.surf(22, 12, (u, v) => {
      const a = u * Math.PI * 2, f = v * Math.PI - Math.PI / 2;
      const k = 1 + 0.1 * Math.sin(a * 5 + v * 7) + 0.06 * Math.sin(a * 9 - v * 11);
      return [q[0] + Math.cos(a) * Math.cos(f) * r[0] * k, q[1] + Math.sin(a) * Math.cos(f) * r[1] * k, Math.max(0, q[2] + Math.sin(f) * r[2])];
    }, metal(c, '#77806c', 0.1, 0.3), true);
    rock([0, -0.25, 0.7], [1.25, 1.2, 1.6]);
    rock([0, 0.7, 0], [1.3, 1.1, 0.5]);
    nude(m, {
      pelvis: [0, -0.25, 2.55], chest: [0, 0.35, 3.85], neck: [0, 0.8, 4.6],
      sh: [[0.88, 0.45, 4.2], [-0.92, 0.4, 4.25]], el: [[-0.25, 1.55, 3.2], [-1.25, 1.05, 3.35]], wr: [[0.05, 1.5, 4.4], [-0.45, 1.85, 3.02]],
      hip: [[0.42, 0, 2.45], [-0.42, 0, 2.45]], kn: [[0.62, 1.65, 2.55], [-0.55, 1.7, 2.8]], an: [[0.6, 1.0, 0.75], [-0.55, 1.35, 0.85]], toe: [[0.7, 1.6, 0.45], [-0.6, 1.95, 0.5]],
    }, br, 1.08);
    m.ball([0.05, 1.45, 4.55], [0.22, 0.2, 0.2], br, 10, 8);
    hand(m, [-0.45, 1.85, 3.0], [0.6, 0.35, -0.4], 0.65, br);
    head(m, [0.02, 1.22, 5.12], 1.12, br, { hair: 'curls', nod: 0.6 });
    free(m);
  });
}
function rhodes(p: Params): LandmarkSprite {
  const s = Number(p.h ?? 120) / 8.2;
  const br = metal(S(p.c, '#c98a4b'), '#8fae93', 0.4, 0.14);
  let tip = { x: 0, y: 0 };
  return meshProp(A, A, (m) => {
    // two harbour moles, one under each foot
    for (const [i, j] of [[23.3, 8.7], [8.7, 23.3]]) {
      m.prism([[i - 7.5, j - 7.5], [i + 7.5, j - 7.5], [i + 7.5, j + 7.5], [i - 7.5, j + 7.5]], 0, 6, ashlar('#9d9482', 3, 4), worn('#b9b09c'));
      m.box(i - 6, j - 6, 6, 12, 12, 16, ashlar('#d6ccb6', 4, 3), worn('#e2d9c4'));
      m.box(i - 6.7, j - 6.7, 21, 13.4, 13.4, 2.5, worn('#e0d6c0'));
    }
    pose(m, C, C, 23.5, s, 45);
    nude(m, {
      ...STAND, sh: [[0.92, 0, 6.35], [-0.92, 0, 6.25]], el: [[1.5, 0.1, 7.05], [-1.4, 0.05, 5.1]], wr: [[1.45, 0.25, 8.2], [-1.15, 0.75, 4.55]],
      hip: [[0.42, 0, 4.1], [-0.42, 0, 4.1]], kn: [[1.05, 0.12, 2.3], [-1.05, 0.12, 2.3]], an: [[1.68, -0.05, 0.35], [-1.68, -0.05, 0.35]], toe: [[1.9, 0.6, 0.12], [-1.9, 0.6, 0.12]],
    }, br);
    // cloth about the hips and over the left arm
    loft(m, [[3.0, 0, 0.02, 0.95, 0.6], [3.5, 0, 0.02, 0.88, 0.58], [4.2, 0, 0, 0.76, 0.54], [4.75, 0, 0, 0.62, 0.44]], br, (a, z) => 0.13 * pleat(a * 6 + z), 70, 12);
    loft(m, [[2.3, -1.3, 0.35, 0.2, 0.42], [3.4, -1.3, 0.35, 0.24, 0.4], [4.7, -1.28, 0.4, 0.26, 0.4], [4.95, -1.28, 0.4, 0.1, 0.2]], br, (a) => 0.25 * pleat(a * 4), 40, 12);
    hand(m, [-1.15, 0.75, 4.6], [0.1, 0.7, -0.2], 0.6, br);
    hand(m, [1.45, 0.25, 8.15], [0, 0.1, 1], 0.5, br);
    limb(m, [[1.45, 0.3, 7.95], [1.45, 0.3, 8.7], [1.45, 0.3, 9]], [0.1, 0.14, 0.34], br);
    head(m, [0, 0.1, 7.5], 1.16, br, { hair: 'curls' });
    for (let k = -4; k <= 4; k++) {
      const t = k * 0.36;
      limb(m, [[Math.sin(t) * 0.42, 0.02, 7.75 + Math.cos(t) * 0.3], [Math.sin(t) * 1, 0, 7.75 + Math.cos(t) * 0.88]], [0.09, 0.02], br, 3, 6);
    }
    const q = m.xf!(1.45, 0.3, 9.1);
    tip = { x: 2 * (q[0] - q[1]), y: q[0] + q[1] - q[2] };
    free(m);
  }, 2, 3, (ctx, gx, gy, f) => flame(ctx, gx + tip.x, gy + tip.y, 4, f));
}
/** A heap of rounded boulders. */
function boulders(m: Mesh, list: [number, number, number, number, number][], c: string) {
  const a = hx(c);
  const mat: Paint = (q) => {
    const n = h2(fl((q.i - q.j) * 1.3), fl((q.z - q.i - q.j) / 2), 4) % 9;
    const wet = q.z < 3 ? 0.72 : 1;
    return mul(a, wet * (n < 2 ? 0.86 : n === 8 ? 1.1 : 1));
  };
  for (const [i, j, z, r, h] of list)
    m.surf(28, 14, (u, v) => {
      const t = u * Math.PI * 2, f = v * Math.PI - Math.PI / 2;
      const k = 1 + 0.09 * Math.sin(t * 4 + i) + 0.06 * Math.sin(t * 7 + v * 9 + j);
      const w = Math.sign(Math.cos(f)) * Math.abs(Math.cos(f)) ** 0.7;
      return [i + Math.cos(t) * w * r * k, j + Math.sin(t) * w * r * k, Math.max(0, z + Math.sin(f) * h)];
    }, mat, true);
}
function mermaid(p: Params): LandmarkSprite {
  const s = Number(p.h ?? 40) / 3.4;
  const br = metal(S(p.c, '#4a6a5a'), '#93b9a5', 0.4, 0.3);
  return meshProp(A, A, (m) => {
    boulders(m, [[8, 9, 0, 6.5, 9], [23, 8, 0, 6, 8], [9, 24, 0, 5.5, 7], [25, 23, 0, 5, 7], [20, 26, 0, 4.5, 5], [16, 16, 8, 10.5, 24]], '#9a8f82');
    pose(m, C, C, 31, s, 30);
    m.ball([-0.2, 0.1, -0.1], [1.35, 1, 0.35], worn('#9a8f82'), 16, 8);
    nude(m, {
      pelvis: [0, 0, 0.6], chest: [0.05, 0.02, 1.85], neck: [0.02, 0.1, 2.62],
      sh: [[0.68, 0, 2.3], [-0.68, 0.08, 2.32]], el: [[0.98, -0.2, 1.3], [-0.85, 0.35, 1.4]], wr: [[1.0, 0, 0.35], [-0.6, 1.0, 0.95]],
      hip: [[0.35, 0.05, 0.5], [-0.35, 0.1, 0.45]], kn: [[-0.35, 1.45, 0.55], [-0.95, 1.15, 0.4]], an: [[-1.55, 0.75, 0.15], [-1.75, 0.4, 0.05]], toe: [[-2.1, 0.45, -0.1], [-2.25, 0.05, -0.15]],
    }, br, 0.84, true);
    hand(m, [1.0, 0, 0.35], [0.15, 0.4, -0.5], 0.5, br);
    // the tail fin trailing down the stone
    for (const k of [0, 1]) limb(m, [[-1.9, 0.5 - k * 0.4, 0], [-2.35, 0.5 - k * 0.7, -0.3], [-2.6, 0.7 - k * 1.1, -0.75]], [0.12, 0.2, 0.03], br, 6, 8);
    head(m, [-0.04, 0.18, 3.28], 0.98, br, { hair: 'bun', turn: -0.35, nod: 0.18 });
    free(m);
  });
}

// ---------------------------------------------------------------- draped colossi

function motherland(p: Params): LandmarkSprite {
  const s = Number(p.h ?? 140) / 10.6;
  const st = marble(S(p.c, '#c9c5bb'));
  return meshProp(A, A, (m) => {
    peak(m, 12, 15.8, '#9b9484', '#6f9a4c', 8);
    slabs(m, [[6.6, 12, 14.5]], ashlar('#b9b3a6', 3, 3), worn('#c9c3b5'));
    pose(m, C, C, 14.5, s, 40);
    // the chiton pressed to the striding body by the wind
    loft(m, [[0.15, 0.05, -0.25, 1.05, 1.2], [1, 0.05, -0.15, 0.98, 1.05], [2.4, 0, 0, 0.86, 0.8], [4, 0, 0, 0.82, 0.62], [4.8, 0, 0, 0.62, 0.48], [5.7, 0, 0.1, 0.82, 0.6], [6.35, 0, 0, 0.84, 0.46], [6.7, 0, 0, 0.36, 0.3], [7, 0, 0.04, 0.2, 0.21]], st,
      (a, z) => (0.17 * Math.max(0.12, 1 - z / 6) + 0.02) * pleat(a * 5 + z * 0.55), 100, 34);
    limb(m, [[-0.42, 0.1, 4], [-0.45, 0.65, 2.4], [-0.45, 0.6, 0.6]], [0.5, 0.42, 0.34], st); // the forward leg shows through
    for (const k of [-1, 1]) {
      m.ball([k * 0.36, 0.5, 5.75], 0.28, st, 12, 8);
      limb(m, [[k * 0.45, k < 0 ? 0.6 : 0.1, 0.25], [k * 0.5, k < 0 ? 1.25 : 0.7, 0.08]], [0.2, 0.12], st, 4, 8);
    }
    // scarf and hem streaming out behind the left shoulder
    m.surf(30, 14, (u, v) => {
      const w = Math.sin(u * 9 + v * 3) * 0.2 * u;
      return [-0.4 - u * 2.9, -0.45 - u * 1.4 + w, 6.4 - u * 1.3 - v * (1.1 + 0.7 * u - 1.5 * u * u * u) + w * 1.4 + 0.1 * Math.sin(v * 14) * u];
    }, st);
    // left arm flung open, calling the others on
    limb(m, [[-0.8, 0, 6.25], [-1.75, -0.05, 6.45], [-2.85, 0.1, 6.75]], [0.27, 0.2, 0.12], st);
    hand(m, [-2.85, 0.1, 6.75], [-1, 0.1, 0.2], 0.7, st);
    // right arm raised with the sword
    limb(m, [[0.78, 0, 6.3], [1.15, 0.05, 7.2], [1.3, 0.12, 8.35]], [0.29, 0.22, 0.13], st);
    hand(m, [1.3, 0.12, 8.3], [0.05, 0.05, 1], 0.55, st);
    slab(m, [1.33, 0.14, 8.95], [0.42, 0.05, 0], [0, 0, 0.07], [0, 0.09, 0], marble('#aeb4b6'));
    limb(m, [[1.3, 0.13, 8.3], [1.33, 0.14, 8.9]], [0.09, 0.09], st, 3, 6);
    m.face([[1.18, 0.14, 9], [1.5, 0.16, 9], [1.82, 0.16, 13.2], [1.9, 0.16, 13.9], [1.68, 0.15, 13.2]], { c: 0xdfe5e8, spec: 0.3 });
    m.face([[1.34, 0.2, 9], [1.5, 0.12, 9], [1.82, 0.12, 13.2], [1.9, 0.16, 13.9]], { c: 0xa9b3b9 });
    head(m, [0, 0.14, 7.52], 1.14, st, { hair: 'bun', turn: -0.4 });
    free(m);
  });
}
function unity(p: Params): LandmarkSprite {
  const s = Number(p.h ?? 150) / 8.1;
  const c = S(p.c, '#8a6d4b');
  const br = metal(c, '#a98b62', 0.22, 0.3);
  const cloth = metal('#6f5539', '#8a6e48', 0.15, 0.3);
  return meshProp(A, A, (m) => {
    // star-shaped fort base, then the tapering plinth
    const star = (r0: number, r1: number) => Array.from({ length: 16 }, (_, k) => {
      const a = (k / 16) * Math.PI * 2;
      const r = k % 2 ? r1 : r0;
      return [C + Math.cos(a) * r, C + Math.sin(a) * r] as [number, number];
    });
    m.prism(star(15.8, 12.4), 0, 5, ashlar('#a89a86', 2.5, 3), worn('#c2b6a2'));
    m.prism(star(12.6, 10.6), 5, 10, ashlar('#b5a792', 2.5, 3), worn('#cbbfab'));
    taper(m, 7.6, 10, 6.9, 27, (q) => (fl(along(q) * 1.1) % 2 ? 0xa3937d : 0xb7a78f), worn('#c4b8a4'));
    pose(m, C, C, 27, s, 38);
    // dhoti in folds over both legs, sandalled feet
    for (const k of [-1, 1]) {
      loft(m, [[0.25, k * 0.42, 0, 0.4, 0.44], [1.4, k * 0.43, 0.02, 0.46, 0.48], [2.7, k * 0.4, 0.02, 0.52, 0.52], [3.6, k * 0.34, 0, 0.52, 0.5]], cloth, (a, z) => 0.13 * pleat(a * 4 + z * 1.7 * k), 44, 16);
      limb(m, [[k * 0.44, -0.12, 0.14], [k * 0.46, 0.4, 0.16], [k * 0.52, 0.8, 0.07]], [0.2, 0.2, 0.11], br, 6, 8);
    }
    // long kurta
    loft(m, [[2.35, 0, 0, 0.98, 0.66], [3.2, 0, 0, 0.94, 0.64], [4.4, 0, 0.02, 0.88, 0.62], [5.6, 0, 0.02, 0.94, 0.62], [6.3, 0, -0.02, 0.9, 0.5], [6.65, 0, -0.03, 0.5, 0.36], [6.9, 0, 0, 0.27, 0.28]], br,
      (a, z) => 0.05 * pleat(a * 5 + z * 0.5) * Math.max(0.2, 1 - z / 7) - 0.05 * Math.exp(-(a * a) / 0.004), 80, 24);
    for (let z = 4.6; z < 6.5; z += 0.42) m.ball([0, 0.63, z], 0.045, cloth, 6, 4);
    // arms straight at his sides
    for (const k of [-1, 1]) {
      limb(m, [[k * 0.88, -0.02, 6.2], [k * 1.14, -0.05, 5], [k * 1.14, 0.1, 3.75]], [0.32, 0.27, 0.2], br);
      hand(m, [k * 1.14, 0.1, 3.8], [-k * 0.05, 0.12, -1], 0.75, br);
    }
    // the shawl over both shoulders, open at the front
    m.surf(60, 16, (u, v) => {
      const a = 0.42 + u * (Math.PI * 2 - 0.84);
      const side = Math.abs(Math.sin(a));
      const lo = Math.cos(a) > 0 ? 2.2 + 1.6 * side : 2.8 + side * 1.2;
      const z = lo + (6.55 - lo) * v;
      const w = spline([[1.2, 0.8], [1.3, 0.78], [1.34, 0.74], [1.24, 0.66], [0.6, 0.42]], Math.max(0, Math.min(1, (z - 2.2) / 4.35)));
      const k = 1 + 0.07 * pleat(a * 7 + z * 0.4);
      return [Math.sin(a) * w[0] * k, Math.cos(a) * w[1] * k, z];
    }, cloth);
    head(m, [0, 0.08, 7.48], 1.15, br, { hair: 'none', ears: 0.4 });
    free(m);
  });
}

/** Robed standing Buddha: U-shaped folds, wide sleeves, one hand raised, one lowered. */
function buddhaStand(p: Params): LandmarkSprite {
  const gold = p.k !== 'ushiku';
  const s = Number(p.h ?? 140) / 8.6;
  const c = S(p.c, '#d9a93a');
  const br = gold ? metal(c, '#f3d57a', 0.35, 0.25) : metal(c, '#c3cbc4', 0.08, 0.3);
  return meshProp(A, A, (m) => {
    let z = 0;
    if (gold) {
      // three terraces, then the golden lotus throne
      slabs(m, [[15.6, 0, 4], [13.4, 4, 8], [11.4, 8, 12]], ashlar('#d8d0c0', 2, 3), worn('#e8e2d4'));
      m.drum(C, C, 12, 9.4, 15, (q) => {
        const k = (q.u * 24) % 1;
        const y = q.z - 12;
        return y > 12.5 || y < 2 ? 0xc98f2e : k < 0.2 ? 0xe8bf56 : y < 9 && k > 0.4 && k < 0.8 ? 0x7c3a22 : 0xb2472f;
      }, worn('#d9a93a'));
      z = 27;
    } else {
      m.lathe(C, C, [[15.8, 0], [15.2, 2], [0, 2]], worn('#86a860', 0.08, 2));
      m.drum(C, C, 2, 11.6, 5, ashlar('#b9b7ae', 2.5, 2.5), worn('#cbc9c0'));
      z = 7;
    }
    pose(m, C, C, z, s, 40);
    m.lathe(0, 0, [[1.2, 0], [1.34, 0.5], [1.26, 0.68], [0, 0.68]], br, 40);
    petals(m, [0, 0, -0.05], 1.42, 0.62, 12, br, 0.3);
    petals(m, [0, 0, 0.08], 1.3, 0.66, 12, br, 0.12);
    const b = 0.68; // the feet stand on the lotus
    loft(m, [[b, 0, 0, 0.94, 0.62], [b + 0.5, 0, 0, 0.96, 0.62], [2.6, 0, 0, 1.0, 0.68], [4.2, 0, 0.02, 1.02, 0.7], [5.5, 0, 0.02, 1.06, 0.66], [6.45, 0, -0.02, 1.02, 0.54], [6.85, 0, -0.03, 0.55, 0.38], [7.1, 0, 0.02, 0.29, 0.29]], br,
      (a, t) => (Math.cos(a) > -0.2 ? 0.075 : 0.05) * pleat((t - 1.25 * (1 - Math.cos(a)) * (0.6 + t * 0.07)) * (t > 5.6 ? 3.6 : 2.7)) * (t < 6.7 ? 1 : 0), 72, 70);
    for (const k of [-1, 1]) limb(m, [[k * 0.36, 0.3, b + 0.12], [k * 0.38, 0.72, b + 0.08]], [0.2, 0.14], br, 4, 8);
    // wide sleeves falling from the forearms
    for (const k of [-1, 1]) {
      const up = k > 0;
      const el: V3 = [k * 1.32, 0.12, 4.75];
      const wr: V3 = up ? [1.2, 0.95, 5.55] : [-1.2, 0.95, 4.2];
      limb(m, [[k * 0.92, 0, 6.3], [k * 1.24, 0, 5.5], el], [0.38, 0.42, 0.4], br);
      limb(m, [el, [(el[0] + wr[0]) / 2, 0.55, (el[2] + wr[2]) / 2], wr], [0.36, 0.3, 0.16], br);
      loft(m, [[2.1, k * 1.3, 0.3, 0.14, 0.3], [3, k * 1.32, 0.34, 0.22, 0.44], [4, k * 1.32, 0.36, 0.28, 0.5], [4.9, k * 1.3, 0.34, 0.3, 0.44]], br, (a) => 0.2 * pleat(a * 4), 36, 12);
      hand(m, wr, up ? [-0.02, 0.12, 1] : [0, 0.35, -1], 0.85, br);
    }
    m.surf(12, 14, (u, v) => { // bare chest above the neckline
      const a = (u - 0.5) * 1.3;
      return [Math.sin(a) * 0.72, Math.cos(a) * 0.62, 6 + v * 0.75 - 0.35 * Math.cos(a * 2)];
    }, br);
    head(m, [0, 0.1, 7.75], 1.36, br, { hair: 'buns', ears: 1, hairMat: gold ? metal('#c2902a', '#d9a93a', 0.2) : metal('#7d8784', '#9aa3a0', 0.05) });
    free(m);
  });
}

/** Tian Tan Buddha: cross-legged on a lotus, right hand raised, on its round altar. */
function buddhaSeated(p: Params): LandmarkSprite {
  const s = Number(p.h ?? 90) / 5.5;
  const c = S(p.c, '#5f7f6a');
  const br = metal(c, '#86a78e', 0.3, 0.25);
  return meshProp(A, A, (m) => {
    // altar in three rings with balustrades and the long flight of steps
    let z = 0;
    for (const [r, h] of [[15.8, 9], [13.4, 9], [11.2, 8]]) {
      m.drum(C, C, z, r, h, (q) => {
        const y = q.v * h;
        return y > h - 1.4 ? 0xe9e3d6 : (q.u * 64) % 1 < 0.16 ? 0xb8b0a0 : y > h - 4.5 && (q.u * 64) % 1 > 0.35 ? 0x9b9382 : 0xd3cbbb;
      }, ashlar('#d9d2c4', 2, 3), 56);
      for (let k = 0; k < 40; k++) {
        const a = (k / 40) * Math.PI * 2;
        m.box(C + Math.cos(a) * (r - 0.5) - 0.2, C + Math.sin(a) * (r - 0.5) - 0.2, z + h, 0.4, 0.4, 2.2, '#f0ebdf');
      }
      z += h;
    }
    for (let k = 0; k < 13; k++) {
      const d = 6.5 + (13 - k) * 0.42;
      m.prism([[C + d - 2, C + d + 2], [C + d + 2, C + d - 2], [C + d - 4, C + d - 8], [C + d - 8, C + d - 4]], k * 2, k * 2 + 2, worn('#e6dfd0'));
    }
    pose(m, C, C, z, s, 45);
    m.lathe(0, 0, [[1.3, 0], [1.5, 0.45], [1.42, 0.56], [0, 0.56]], br, 40);
    petals(m, [0, 0, -0.04], 1.62, 0.52, 14, br, 0.3);
    petals(m, [0, 0, 0.12], 1.5, 0.52, 14, br, 0.14);
    const b = 0.55;
    const robe = (a: number, t: number) => 0.055 * pleat((t - 1.0 * (1 - Math.cos(a + 0.35))) * 4);
    // folded legs under the robe
    m.surf(60, 14, (u, v) => {
      const a = (u - 0.5) * Math.PI * 2;
      const f = v * Math.PI - Math.PI / 2;
      const k = 1 + 0.03 * Math.sin(a * 9);
      return [Math.sin(a) * Math.cos(f) * 1.78 * k, 0.28 + Math.cos(a) * Math.cos(f) * 1.05 * k, b + 0.42 + Math.sin(f) * 0.42];
    }, br, true);
    for (const k of [-1, 1]) {
      m.ball([k * 1.3, 0.5, b + 0.5], [0.55, 0.6, 0.45], br, 14, 10);
      limb(m, [[k * 1.35, 0.85, b + 0.42], [k * 0.4, 1.3, b + 0.38], [-k * 0.5, 1.2, b + 0.45]], [0.33, 0.27, 0.16], br);
    }
    m.surf(26, 8, (u, v) => { // the robe's hem spilling over the lotus
      const a = (u - 0.5) * 1.5;
      return [Math.sin(a) * 1.25, 0.4 + Math.cos(a) * (1.05 + v * 0.12) + 0.05 * Math.sin(u * 40), b + 0.4 - v * 0.45 * (1 - (2 * u - 1) ** 2)];
    }, br);
    loft(m, [[b + 0.3, 0, 0, 1.12, 0.78], [b + 1, 0, 0, 0.98, 0.72], [b + 2, 0, 0.02, 1.06, 0.72], [b + 2.75, 0, -0.02, 1.12, 0.6], [b + 3.15, 0, -0.03, 0.62, 0.42], [b + 3.5, 0, 0.02, 0.3, 0.3]], br, (a, t) => (t > b + 3 ? 0 : robe(a, t)), 70, 44);
    m.surf(12, 10, (u, v) => {
      const a = (u - 0.42) * 1.5;
      return [Math.sin(a) * 0.86, Math.cos(a) * 0.68, b + 1.95 + v * 0.95 + Math.abs(u - 0.5) * 0.7];
    }, br);
    // right hand raised (no fear), left hand open on the knee (giving)
    limb(m, [[1.0, 0, b + 2.7], [1.34, 0.05, b + 1.9], [1.34, 0.4, b + 1.4]], [0.36, 0.38, 0.32], br);
    limb(m, [[1.34, 0.4, b + 1.4], [1.25, 0.8, b + 1.75], [1.18, 1.05, b + 2.2]], [0.32, 0.24, 0.15], br);
    hand(m, [1.18, 1.05, b + 2.2], [-0.02, 0.1, 1], 0.8, br);
    limb(m, [[-1.0, 0, b + 2.7], [-1.36, 0.05, b + 1.9], [-1.34, 0.4, b + 1.3]], [0.36, 0.38, 0.32], br);
    limb(m, [[-1.34, 0.4, b + 1.3], [-1.2, 0.9, b + 1.05], [-1.0, 1.3, b + 0.95]], [0.32, 0.24, 0.16], br);
    hand(m, [-1.0, 1.3, b + 0.95], [0.12, 0.9, -0.3], 0.75, br);
    head(m, [0, 0.1, b + 4.1], 1.32, br, { hair: 'buns', ears: 1 });
    free(m);
  });
}

/** Legs of a robed figure on a seat: lap, knees and the folds falling between the shins. */
function seatedRobe(m: Mesh, mat: Mat, seat: number, w = 0.55, reach = 1.7) {
  m.ball([0, reach * 0.45, seat + 0.1], [w + 0.5, reach * 0.62, 0.42], mat, 24, 10);
  for (const k of [-1, 1]) {
    limb(m, [[k * 0.4, 0, seat + 0.1], [k * w, reach * 0.55, seat + 0.2], [k * w, reach, seat + 0.05]], [0.5, 0.45, 0.4], mat);
    m.ball([k * w, reach, seat + 0.02], 0.41, mat, 14, 10);
  }
  loft(m, [[0.12, 0, reach + 0.02, w + 0.5, 0.42], [seat * 0.5, 0, reach, w + 0.42, 0.38], [seat - 0.1, 0, reach - 0.05, w + 0.36, 0.38], [seat + 0.15, 0, reach - 0.25, w + 0.1, 0.25]], mat, (a, z) => 0.13 * pleat(a * 6) * (1.1 - z / (seat * 1.3)), 70, 16);
}
/** Tiny frieze figures: head, body and stride in one cell. */
function relief(u: number, v: number): boolean {
  const x = Math.abs(((u % 1) + 1) % 1 - 0.5);
  return v > 0.78 ? x < 0.12 : v > 0.35 ? x < 0.2 || (v > 0.55 && v < 0.68 && x < 0.36) : x > 0.06 && x < 0.24;
}
function zeus(p: Params): LandmarkSprite {
  const s = Number(p.h ?? 70) / 5.6;
  const gold = metal(S(p.c, '#e8c66a'), '#fff0b8', 0.4, 0.2);
  const ivory = marble(S(p.c2, '#f3e7d3'));
  const ebony = hx('#5a3a26');
  const g1 = hx(S(p.c, '#e8c66a'));
  return meshProp(A, A, (m) => {
    slabs(m, [[15.4, 0, 3], [13.8, 3, 6]], ashlar('#d8cfbc', 3, 4), worn('#e6decc'));
    // black Eleusinian stone with gilded reliefs
    m.box(3.5, 3.5, 6, 25, 25, 13, (q) => (q.z < 8 || q.z > 17.3 ? g1 : q.z > 9.6 && q.z < 15.8 && relief(along(q) * 0.62, (q.z - 9.6) / 6.2) ? 0xd9b45a : 0x3a3c46), worn('#4a4c57'));
    pose(m, C - 2.6, C - 2.6, 19, s, 40);
    // throne: legs, seat, arm rests and the tall back with its panels
    const wood: Paint = (q) => (h2(fl(q.u * 5), fl(q.v * 7), 6) % 4 === 0 || q.u < 0.08 || q.u > 0.92 || q.v < 0.05 || q.v > 0.95 ? g1 : ebony);
    slab(m, [0, -0.15, 1.0], [1.5, 0, 0], [0, 1.15, 0], [0, 0, 1.0], wood);
    slab(m, [0, -1.15, 3.5], [1.5, 0, 0], [0, 0, 3.0], [0, 0.16, 0], wood);
    slab(m, [0, -1.15, 6.62], [1.7, 0, 0], [0, 0, 0.14], [0, 0.24, 0], gold);
    for (const k of [-1, 1]) {
      slab(m, [k * 1.42, -0.1, 3.1], [0.16, 0, 0], [0, 1.15, 0], [0, 0, 0.16], gold);
      limb(m, [[k * 1.42, 0.95, 0], [k * 1.42, 0.95, 1.5], [k * 1.42, 0.95, 3]], [0.17, 0.13, 0.19], gold, 8, 8);
      m.ball([k * 1.5, -1.15, 6.95], 0.24, gold, 8, 8);
    }
    slab(m, [0, 1.65, 0.12], [1, 0, 0], [0, 0.75, 0], [0, 0, 0.14], gold);
    seatedRobe(m, gold, 2.15);
    for (const k of [-1, 1]) limb(m, [[k * 0.5, 1.9, 0.38], [k * 0.52, 2.3, 0.32]], [0.18, 0.12], ivory, 4, 8);
    // bare chest, the himation over the left shoulder
    nudeTop(m, ivory, [0, -0.1, 2.3], [0, -0.05, 3.7], [0, 0, 4.6]);
    m.surf(14, 24, (u, v) => {
      const t = v * 3.1;
      const x = -0.95 + u * 0.75 + v * 0.5 * (v > 0.5 ? 1 : 0.6);
      return [x, 0.12 + Math.sin(Math.min(1, v * 1.8) * 1.57) * 0.55 + 0.05 * Math.sin(u * 22), 4.45 - t * 0.72];
    }, gold);
    limb(m, [[-0.95, -0.05, 4.2], [-1.35, 0.1, 3.6], [-1.55, 0.7, 4.0]], [0.3, 0.24, 0.13], ivory);
    m.ball([-1.55, 0.72, 4.05], 0.19, ivory, 8, 8);
    limb(m, [[-1.55, 0.78, 0.05], [-1.55, 0.78, 3], [-1.55, 0.78, 6]], [0.075, 0.075, 0.075], gold, 6, 6);
    m.ball([-1.55, 0.78, 6.2], [0.32, 0.18, 0.2], gold, 10, 6); // the eagle
    limb(m, [[-1.95, 0.8, 6.5], [-1.55, 0.78, 6.25], [-1.15, 0.76, 6.5]], [0.04, 0.12, 0.04], gold, 6, 6);
    limb(m, [[0.95, -0.05, 4.2], [1.35, 0.2, 3.35], [1.4, 1.25, 3.4]], [0.3, 0.24, 0.13], ivory);
    hand(m, [1.4, 1.25, 3.4], [0, 1, 0.05], 0.45, ivory);
    // winged Nike on his palm
    loft(m, [[3.55, 1.4, 1.5, 0.22, 0.2], [4.2, 1.4, 1.5, 0.15, 0.13], [4.55, 1.4, 1.5, 0.17, 0.12], [4.75, 1.4, 1.5, 0.06, 0.06]], gold, (a) => 0.2 * pleat(a * 4), 24, 8);
    m.ball([1.4, 1.52, 4.88], 0.14, ivory, 8, 6);
    for (const k of [-1, 1]) m.face([[1.4, 1.42, 4.55], [1.4 + k * 0.5, 1.3, 4.95], [1.4 + k * 0.45, 1.3, 4.1]], gold);
    head(m, [0, 0.12, 5.25], 1.2, ivory, { hair: 'long', beard: 0.2, hairMat: gold });
    m.lathe(0, 0.08, [[0.47, 5.5], [0.53, 5.6], [0.47, 5.7]], metal('#8fa04a', '#c2cf7a', 0.2), 20);
    free(m);
  });
}
/** Torso of a seated bare-chested figure. */
function nudeTop(m: Mesh, mat: Mat, pl: V3, ch: V3, nk: V3) {
  loft(m, [[pl[2], pl[0], pl[1], 0.68, 0.5], [(pl[2] + ch[2]) / 2, pl[0], (pl[1] + ch[1]) / 2, 0.64, 0.46], [ch[2], ch[0], ch[1], 0.86, 0.54], [ch[2] + 0.5, ch[0], ch[1], 0.88, 0.46], [nk[2] - 0.1, nk[0], nk[1], 0.36, 0.3], [nk[2] + 0.3, nk[0], nk[1], 0.22, 0.24]], mat, undefined, 40, 20);
  for (const k of [-1, 1]) {
    m.ball([ch[0] + k * 0.4, ch[1] + 0.33, ch[2] + 0.22], [0.4, 0.2, 0.28], mat, 12, 8);
    m.ball([k * 0.92, ch[1], ch[2] + 0.5], 0.33, mat, 12, 8);
  }
}
/** Leshan: carved out of the red cliff, hands on its knees, feet at the river. */
function leshan(p: Params): LandmarkSprite {
  const s = Number(p.h ?? 110) / 6.6;
  const st = metal(shade(S(p.c, '#a5735a'), 1.22), '#d9b494', 0, 0.3);
  const rock = hx('#9a5f46');
  const leaf = hx('#4f7d3a');
  const cliff: Paint = (q) => {
    const wob = Math.sin((q.i + q.j) * 0.35) * 1.6;
    const band = fl((q.z + wob) / 5);
    const n = h2(fl((q.i - q.j) * 1.2), fl(q.z / 2.5), 2) % 11;
    if (q.nz > 0.6 || cloudy((q.i - q.j) / 3, q.z / 9, 12) + n * 0.012 > 0.84) return mul(leaf, n < 4 ? 0.8 : n > 8 ? 1.15 : 1);
    return mul(rock, [0.92, 1.05, 0.98, 1.1, 0.86][((band % 5) + 5) % 5] * (n < 2 ? 0.84 : 1) * ((q.z + wob) % 5 < 0.6 ? 0.78 : 1));
  };
  return meshProp(A, A, (m) => {
    /** Rough rock wall along one back side, height varying along it. */
    const wall = (x: boolean) => {
      const H = (t: number) => (t < 0.62 ? 124 : 124 - (t - 0.62) * 170) + 5 * Math.sin(t * 17);
      const dep = (t: number, z: number) => 7.5 + 1.1 * Math.sin(t * 13 + z * 0.09) + 0.7 * Math.sin(t * 29 - z * 0.2);
      const put = (t: number, d: number, z: number): V3 => (x ? [t * A, d, z] : [d, t * A, z]);
      m.surf(40, 44, (u, v) => put(u, dep(u, v * H(u)), v * H(u)), cliff);
      m.surf(40, 4, (u, v) => put(u, dep(u, H(u)) * v, H(u)), cliff);
      m.surf(6, 20, (u, v) => put(1, u * dep(1, v * H(1)), v * H(1)), cliff);
    };
    wall(true);
    wall(false);
    for (let k = 0; k < 44; k++) {
      const t = 0.8 + (k >> 1) * 1.4;
      const d = 2 + (h2(k, 4) % 50) / 10;
      const at: [number, number] = k & 1 ? [t, d] : [d, t];
      const r = 1.2 + (h2(k, 9) % 12) / 10;
      m.ball([at[0], at[1], 124 - Math.max(0, t - 19.5) * 5.4 + 3], [r, r, r * 2.6], (q) => mul(leaf, h2(fl(q.i * 2.5), fl(q.z / 1.5), fl(q.j * 2.5)) % 4 ? 0.92 : 1.22), 12, 8);
    }
    m.box(6, 6, 0, 25, 25, 5, cliff, worn('#b98a6c'));
    pose(m, 12.4, 12.4, 5, s, 45);
    slab(m, [0, -0.4, 1.1], [1.35, 0, 0], [0, 0.9, 0], [0, 0, 1.1], cliff);
    seatedRobe(m, st, 2.3, 0.62, 1.55);
    for (const k of [-1, 1]) limb(m, [[k * 0.55, 1.7, 0.2], [k * 0.58, 2.25, 0.14]], [0.26, 0.2], st, 4, 8);
    loft(m, [[2.2, 0, -0.1, 0.95, 0.66], [3.2, 0, -0.08, 0.95, 0.62], [4.3, 0, -0.05, 1.1, 0.6], [4.9, 0, -0.08, 0.98, 0.5], [5.2, 0, -0.05, 0.4, 0.36], [5.5, 0, 0, 0.32, 0.32]], st, (a, z) => (z < 4.9 ? 0.06 * pleat((z - 0.9 * (1 - Math.cos(a))) * 3.4) : 0), 64, 34);
    for (const k of [-1, 1]) {
      limb(m, [[k * 0.98, -0.08, 4.65], [k * 1.28, 0.1, 3.7], [k * 1.02, 0.95, 2.95]], [0.36, 0.34, 0.24], st);
      hand(m, [k * 1.0, 0.95, 2.9], [-k * 0.35, 1, -0.2], 0.9, st);
    }
    head(m, [0, 0.08, 6.02], 1.42, st, { hair: 'buns', ears: 1, hairMat: metal('#6d5246', '#836455', 0, 0.3) });
    free(m);
  });
}

/** Batu Caves: golden Murugan with crown and spear, beside the rainbow stairs up the limestone. */
function murugan(p: Params): LandmarkSprite {
  const s = Number(p.h ?? 120) / 9.3;
  const g = metal(S(p.c, '#e1b12c'), '#ffe07a', 0.4, 0.25);
  const deep = metal('#b9861d', '#d9a93a', 0.3, 0.3);
  const lime = hx('#b3ada0');
  const leaf = hx('#4f8a3c');
  const rock: Paint = (q) => {
    const n = h2(fl((q.i - q.j) * 1.4), fl(q.z / 4), 6) % 10;
    if (q.nz > 0.55 || (q.z > 22 && cloudy((q.i - q.j) / 2.6, q.z / 10, 1) + n * 0.012 > 0.74)) return mul(leaf, n % 3 ? 0.95 : 0.76);
    return mul(lime, n < 2 ? 0.72 : n === 9 ? 1.12 : fl(q.i - q.j) % 5 === 0 ? 0.84 : 1);
  };
  const RAIN = ['#d8453e', '#e88b2e', '#f0c93a', '#4fae57', '#3f8fd0', '#7a5bb8', '#d66a9c'].map(hx);
  const top = (u: number) => 68 + 11 * Math.sin(u * 9) + 6 * Math.sin(u * 21);
  return meshProp(A, A, (m) => {
    m.surf(50, 26, (u, v) => {
      const H = top(u);
      return [u * A, 5.4 + 1.3 * Math.sin(u * 19 + v * 6) - v * 2.4, v * H];
    }, rock);
    m.surf(50, 3, (u, v) => [u * A, (3 + 1.3 * Math.sin(u * 19 + 6)) * v, top(u)], rock);
    m.surf(4, 14, (u, v) => [A, u * (5.4 + 1.3 * Math.sin(19 + v * 6) - v * 2.4), v * top(1)], rock);
    // the cave mouth at the head of the stairs
    m.ball([26.5, 4.4, 47], [3.6, 1.5, 11], { c: 0x3a3533 }, 16, 10);
    const N = 24;
    for (let k = 0; k < N; k++) m.box(21.8, A - 1 - (k + 1) * 1.05, 0, 9.4, 1.05, (k + 1) * 1.75, (q) => (h2(fl(q.i / 2.3), k, 3) % 5 ? RAIN[(k + fl(q.i / 2.35)) % 7] : 0xf0e9da), (q) => (fl(q.i * 0.43) % 2 ? 0xe9dfcd : 0xd8cdb8), '#c9c0b0');
    for (const i of [21.4, 30.8]) m.face([[i, A - 1, 3], [i, A - 1 - N * 1.05, N * 1.75 + 3], [i, A - 1 - N * 1.05, N * 1.75 - 1], [i, A - 1, 0]], '#f3ead8');
    const ci = 11, cj = 20;
    m.drum(ci, cj, 0, 10.2, 5, (q) => ((q.u * 40) % 1 < 0.5 ? 0xd9c9a4 : 0xb9a57c), worn('#e0d3b4'));
    m.drum(ci, cj, 5, 8.2, 7, (q) => (q.v > 0.8 || q.v < 0.15 ? 0xf0c75a : (q.u * 26) % 1 < 0.6 ? 0xa8382f : 0xd9a93a), worn('#d9a93a'));
    pose(m, ci, cj, 12, s, 40);
    petals(m, [0, 0, -0.05], 1.25, 0.4, 12, g, 0.25);
    m.lathe(0, 0, [[1.2, 0.3], [0, 0.3]], g);
    // pleated dhoti with its hanging sash, bare torso with garlands
    for (const k of [-1, 1]) {
      loft(m, [[0.55, k * 0.42, 0, 0.34, 0.36], [1.8, k * 0.42, 0.04, 0.42, 0.42], [3.2, k * 0.38, 0.03, 0.52, 0.5], [4.3, k * 0.28, 0, 0.5, 0.46]], g, (a, z) => 0.1 * pleat((z - 0.7 * (1 - Math.cos(a))) * 3.4), 40, 30);
      limb(m, [[k * 0.42, -0.05, 0.45], [k * 0.46, 0.35, 0.42], [k * 0.5, 0.72, 0.36]], [0.18, 0.18, 0.1], g, 6, 8);
    }
    loft(m, [[0.7, 0, 0.42, 0.16, 0.08], [2.5, 0, 0.5, 0.2, 0.1], [4.4, 0, 0.46, 0.26, 0.1]], deep, (a) => 0.3 * pleat(a * 5), 30, 10);
    loft(m, [[4.2, 0, 0, 0.74, 0.52], [4.4, 0, 0, 0.8, 0.58], [4.62, 0, 0, 0.72, 0.52]], deep, undefined, 32, 6);
    nudeTop(m, g, [0, 0, 4.4], [0, 0.02, 5.55], [0, 0.02, 6.5]);
    for (const [w, d] of [[0.42, 1.0], [0.62, 1.7]]) limb(m, [[-w, 0.1, 6.45], [-w * 0.8, 0.5, 6.4 - d * 0.6], [0, 0.62, 6.35 - d], [w * 0.8, 0.5, 6.4 - d * 0.6], [w, 0.1, 6.45]], [0.07, 0.09, 0.12, 0.09, 0.07], deep, 16, 6);
    limb(m, [[1.0, 0, 6.1], [1.4, 0.05, 5.15], [1.5, 0.8, 5.45]], [0.3, 0.25, 0.15], g);
    m.ball([1.52, 0.86, 5.5], 0.2, g, 8, 8);
    limb(m, [[-1.0, 0, 6.1], [-1.5, -0.05, 5.1], [-0.95, 0.45, 4.6]], [0.3, 0.25, 0.15], g);
    for (const k of [-1, 1]) m.ball([k * 1.2, 0.02, 5.6], [0.33, 0.33, 0.14], deep, 10, 6);
    // the vel
    limb(m, [[1.55, 0.95, 0.35], [1.55, 0.95, 4], [1.55, 0.95, 8.4]], [0.07, 0.07, 0.07], g, 4, 6);
    m.surf(10, 12, (u, v) => {
      const w = 0.4 * Math.sin(Math.min(1, v * 1.5) * Math.PI * 0.62) * (1 - v) ** 0.5 * 1.3;
      return [1.55 + (u * 2 - 1) * w, 0.95 + 0.1 * (1 - Math.abs(u * 2 - 1)), 8.3 + v * 1.7];
    }, { c: 0xf6dc7c, spec: 0.4 });
    head(m, [0, 0.1, 7.2], 1.12, g, { hair: 'none', ears: 0.9 });
    // tall tiered crown
    loft(m, [[7.42, 0, 0.02, 0.46, 0.5], [7.65, 0, 0, 0.52, 0.54], [7.9, 0, 0, 0.42, 0.44], [8.05, 0, 0, 0.46, 0.46], [8.35, 0, 0, 0.32, 0.32], [8.5, 0, 0, 0.35, 0.35], [8.8, 0, 0, 0.18, 0.18], [9.05, 0, 0, 0.1, 0.1], [9.3, 0, 0, 0.01, 0.01]], deep, (a) => 0.05 * Math.sin(a * 12), 40, 30);
    free(m);
  });
}

/** Clothed man in a long coat, for the bronze groups. */
function man(m: Mesh, x: number, y: number, mat: Mat, o: { hat?: boolean; arm?: 'up' | 'down' | 'out'; coat?: number; gun?: boolean } = {}) {
  const w = m.xf!;
  m.xf = (a, b, c) => w(x + a, y + b, c);
  for (const k of [-1, 1]) {
    limb(m, [[k * 0.3, 0, 3.8], [k * 0.36, 0.1, 2], [k * 0.38, 0, 0.3]], [0.4, 0.3, 0.22], mat, 8, 8);
    limb(m, [[k * 0.38, -0.1, 0.18], [k * 0.46, 0.55, 0.12]], [0.2, 0.13], mat, 3, 6);
  }
  loft(m, [[o.coat ?? 2.2, 0, 0, 0.88, 0.62], [4.2, 0, 0, 0.7, 0.5], [5.6, 0, 0, 0.92, 0.56], [6.4, 0, 0, 0.84, 0.44], [6.75, 0, 0, 0.3, 0.28]], mat, (a, z) => 0.07 * pleat(a * 4) * Math.max(0, 1 - z / 5), 30, 12);
  limb(m, [[-0.88, 0, 6.2], [-1.15, 0, 4.9], [-0.95, 0.35, 3.8]], [0.3, 0.25, 0.17], mat, 8, 8);
  limb(m, o.arm === 'up' ? [[0.88, 0, 6.2], [1.35, 0.4, 7], [1.5, 0.8, 8.2]] : o.arm === 'out' ? [[0.88, 0, 6.2], [1.35, 0.5, 5.5], [1.3, 1.5, 5.9]] : [[0.88, 0, 6.2], [1.15, 0, 4.9], [0.95, 0.35, 3.8]], [0.3, 0.25, 0.17], mat, 8, 8);
  if (o.gun) limb(m, [[1.2, 0.5, 0.2], [1.1, 0.5, 6.8]], [0.12, 0.07], mat, 4, 6);
  head(m, [0, 0.08, 7.4], 1.15, mat, { hair: o.hat ? 'none' : 'short' });
  if (o.hat) m.ball([0, 0, 7.85], [0.46, 0.5, 0.36], mat, 12, 8);
  m.xf = w;
}
/** Taksim Republic Monument: a pink and green marble portal with bronze groups in its arches. */
function taksim(p: Params): LandmarkSprite {
  const br = metal(S(p.c, '#5f6f5a'), '#9db59a', 0.3, 0.2);
  const pink = ashlar('#cfa394', 4, 2.6, 0.08, 0.86);
  const green = ashlar('#7f9484', 4, 2.6, 0.08, 0.86);
  const H = 92;
  return meshProp(A, A, (m) => {
    // round garden with its kerb, then the stepped base
    m.drum(C, C, 0, 15.8, 3, ashlar('#c9c0b0', 3, 2), (q) => {
      const r = Math.hypot(q.i - C, q.j - C);
      const n = h2(fl(q.i * 1.7), fl(q.j * 1.7), 5) % 12;
      return r > 14.7 ? 0xd9d1c2 : r > 12.4 ? (n < 4 ? [0xd8453e, 0xf0c93a, 0xf5efe6, 0xd8453e][n] : 0x5f9145) : n < 3 ? 0x6fa050 : 0x7cae5a;
    }, 56);
    slabs(m, [[11, 3, 5.5], [9.6, 5.5, 8], [8.4, 8, 14]], ashlar('#b9a79a', 3, 3), worn('#cdbdb0'));
    const bi = 9.4, bj = 10.4, wa = 13.2, wb = 11.2;
    /** Arch opening in a wall of half width w0 about c. */
    const hole = (u: number, z: number, c: number, w0: number) => Math.abs(u - c) < w0 && z > 14 && (z < 52 || ((u - c) / w0) ** 2 + ((z - 52) / (w0 * ZS)) ** 2 < 1);
    const face = (c: number, w0: number): Paint => (q) => {
      const u = along(q);
      if (hole(u, q.z, c, w0)) return -1;
      if (hole(u, q.z, c, w0 + 0.9)) return q.z > 52 && fl(Math.atan2(q.z - 52, (u - c) * ZS) * 7) & 1 ? 0xb98c7e : 0xe3c3b5;
      return (Math.abs(u - c) > w0 + 1.7 && q.z < 74 ? green : pink)(q);
    };
    const fy = face(bi + wa / 2, 4.1);
    const fx = face(bj + wb / 2, 3.3);
    m.face([[bi, bj + wb, 14], [bi + wa, bj + wb, 14], [bi + wa, bj + wb, 78], [bi, bj + wb, 78]], { c: fy, cut: true });
    m.face([[bi + wa, bj, 14], [bi + wa, bj + wb, 14], [bi + wa, bj + wb, 78], [bi + wa, bj, 78]], { c: fx, cut: true });
    m.box(bi + 0.6, bj + 0.6, 14, wa - 5, wb - 5, 63, '#8b7468');
    m.box(bi, bj, 14, 1, wb, 63, pink);
    m.box(bi, bj, 14, wa, 1, 63, pink);
    // reveal of the arches
    for (const [c, w0, x] of [[bi + wa / 2, 4.1, true], [bj + wb / 2, 3.3, false]] as const) {
      m.surf(24, 1, (u, v) => {
        const t = u * Math.PI;
        const a = c + Math.cos(t) * w0;
        const z = 52 + Math.sin(t) * w0 * ZS;
        return x ? [a, bj + wb - v * 4.4, z] : [bi + wa - v * 4.4, a, z];
      }, '#a98577');
      for (const k of [-1, 1]) m.face(x ? [[c + k * w0, bj + wb, 14], [c + k * w0, bj + wb - 4.4, 14], [c + k * w0, bj + wb - 4.4, 52], [c + k * w0, bj + wb, 52]] : [[bi + wa, c + k * w0, 14], [bi + wa - 4.4, c + k * w0, 14], [bi + wa - 4.4, c + k * w0, 52], [bi + wa, c + k * w0, 52]], pink);
    }
    for (const [o, z0, z1] of [[0.9, 77, 79.5], [0.2, 79.5, 84], [1.3, 84, 86.5], [-1, 86.5, H]] as const) m.box(bi - o, bj - o, z0, wa + 2 * o, wb + 2 * o, z1 - z0, pink, worn('#dcb8aa'));
    for (let k = 0; k < 2; k++) m.ball(k ? [bi + wa + 0.1, bj + wb / 2, 70] : [bi + wa / 2, bj + wb + 0.1, 70], k ? [0.4, 1.2, 3] : [1.2, 0.4, 3], br, 12, 8);
    // the groups: Atatürk stepping out in front of his companions
    const s = 4.1;
    pose(m, bi + wa / 2, bj + wb - 0.6, 14, s, 90);
    man(m, 1.6, -0.6, br, { hat: true, gun: true });
    man(m, -1.7, -0.6, br, { hat: true });
    pose(m, bi + wa / 2, bj + wb - 0.2, 14, s * 1.12, 80);
    man(m, 0, 1.2, br, { coat: 1.6 });
    pose(m, bi + wa - 0.6, bj + wb / 2, 14, s, 0);
    man(m, 1.3, -0.6, br, { hat: true });
    pose(m, bi + wa - 0.2, bj + wb / 2, 14, s * 1.1, 12);
    man(m, -0.7, 0.9, br, { arm: 'up', coat: 1.8, hat: true });
    free(m);
  });
}

export function statues(p: Params): LandmarkSprite | null {
  switch (p.k) {
    case 'liberty': return liberty(p);
    case 'christRedeemer': return christ(p);
    case 'david': return david(p);
    case 'thinker': return thinker(p);
    case 'rhodes': return rhodes(p);
    case 'littleMermaid': return mermaid(p);
    case 'motherland': return motherland(p);
    case 'statueOfUnity': return unity(p);
    case 'springTemple':
    case 'ushiku': return buddhaStand(p);
    case 'greatBuddha': return buddhaSeated(p);
    case 'zeus': return zeus(p);
    case 'leshan': return leshan(p);
    case 'batuCaves': return murugan(p);
    case 'taksim': return taksim(p);
  }
  return null;
}
