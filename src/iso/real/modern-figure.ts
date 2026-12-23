/**
 * Sculpture kit: heads with faces, draped robes and muscled bodies, modelled in "head" units
 * (a standing figure is about 8 high). x runs toward the figure's right hand, y forward, z up.
 */
import { h2 } from '../raster';
import { Mesh, ZS, hx, mix, mul, type Mat, type MatO, type V3 } from './modern-mesh';

const g = (x: number, s: number) => Math.exp(-(x * x) / (s * s));
const TAU = Math.PI * 2;

/** Place the following shapes on (ci, cj, z0), `s` px per unit, facing `yaw` degrees (45 = the viewer, less = more to the right). */
export function pose(m: Mesh, ci: number, cj: number, z0: number, s: number, yaw = 34) {
  const a = (yaw * Math.PI) / 180;
  const c = Math.cos(a);
  const n = Math.sin(a);
  const k = s / ZS;
  m.xf = (x, y, z) => [ci + k * (y * c - x * n), cj + k * (y * n + x * c), z0 + s * z];
}
export const free = (m: Mesh) => (m.xf = null);

// ---------------------------------------------------------------- materials

/** Bronze or copper: base tone, thin pale verdigris runs, a little dirt. */
export function metal(c: string, run: string, spec = 0.25, amount = 0.2): MatO {
  const a = hx(c);
  const b = hx(run);
  return {
    spec, soft: 1,
    c: (q) => {
      const n = h2(Math.floor((q.i - q.j) * 2), Math.floor(q.z / 13 + (Math.floor((q.i - q.j) * 2) % 3) * 0.4), 3) % 9;
      return n < 2 ? mix(a, b, amount) : n === 8 ? mul(a, 0.95) : a;
    },
  };
}
export function marble(c: string, soft = 1): MatO {
  const a = hx(c);
  return { soft, spec: 0.06, c: (q) => (h2(Math.floor((q.i - q.j) * 2), Math.floor(q.z / 11), 8) % 11 === 0 ? mul(a, 0.97) : a) };
}

// ---------------------------------------------------------------- shapes

/** Smooth interpolation through rows of numbers at t in 0..1. */
export function spline(rows: number[][], t: number): number[] {
  const n = rows.length - 1;
  const k = Math.min(n - 1, Math.floor(t * n));
  const f = t * n - k;
  const p0 = rows[Math.max(0, k - 1)], p1 = rows[k], p2 = rows[k + 1], p3 = rows[Math.min(n, k + 2)];
  return p1.map((_, d) => {
    const a = p1[d], b = p2[d];
    return a + 0.5 * f * (b - p0[d] + f * (2 * p0[d] - 5 * a + 4 * b - p3[d] + f * (3 * (a - b) + p3[d] - p0[d])));
  });
}
/** Body or robe through cross-sections [z, cx, cy, half width, half depth]; angle 0 is the front. */
export function loft(m: Mesh, secs: number[][], mat: Mat, fold?: (a: number, z: number, t: number) => number, nu = 64, nv = 36) {
  m.surf(nu, nv, (u, v) => {
    const [z, x, y, rx, ry] = spline(secs, v);
    const a = u * TAU;
    const k = fold ? 1 + fold(a > Math.PI ? a - TAU : a, z, v) : 1;
    return [x + Math.sin(a) * rx * k, y + Math.cos(a) * ry * k, z];
  }, mat, true);
}
/** Rounded pleats: sharp valleys between soft ridges. */
export const pleat = (x: number) => Math.abs(Math.sin(x)) ** 0.7 - 0.6;
/** Limb through points with a radius at each, rounded ends included in the radii. */
export function limb(m: Mesh, pts: V3[], rad: number[], mat: Mat, n = 14, seg = 12) {
  const path: V3[] = [];
  const r: number[] = [];
  for (let k = 0; k <= n; k++) {
    const q = spline(pts.map((p, i) => [...p, rad[i]]), k / n);
    path.push([q[0], q[1], q[2]]);
    r.push(Math.max(0.01, q[3]));
  }
  // round the ends off so that no limb shows a hollow
  for (const end of [0, 1]) {
    const e = end ? path.length - 1 : 0;
    const a = path[e], b = path[end ? e - 1 : e + 1];
    const l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) || 1;
    const R = r[e];
    const at = (d: number): V3 => [a[0] + ((a[0] - b[0]) / l) * d, a[1] + ((a[1] - b[1]) / l) * d, a[2] + ((a[2] - b[2]) / l) * d];
    for (const [d, k] of [[0.45, 0.88], [0.72, 0.6], [0.82, 0.02]]) {
      if (end) { path.push(at(R * d)); r.push(R * k); } else { path.unshift(at(R * d)); r.unshift(R * k); }
    }
  }
  m.tube(path, r, mat, seg);
}
/** Flat slab: centre, two half axes and a half thickness vector. */
export function slab(m: Mesh, c: V3, u: V3, v: V3, w: V3, mat: Mat) {
  const at = (a: number, b: number, d: number): V3 => [c[0] + u[0] * a + v[0] * b + w[0] * d, c[1] + u[1] * a + v[1] * b + w[1] * d, c[2] + u[2] * a + v[2] * b + w[2] * d];
  const uv: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]];
  for (const s of [-1, 1]) {
    m.face([at(-1, -1, s), at(1, -1, s), at(1, 1, s), at(-1, 1, s)], mat, uv);
    m.face([at(-1, s, -1), at(1, s, -1), at(1, s, 1), at(-1, s, 1)], mat, uv);
    m.face([at(s, -1, -1), at(s, 1, -1), at(s, 1, 1), at(s, -1, 1)], mat, uv);
  }
}

interface HeadO {
  /** Turn (radians, toward the figure's right) and nod (forward). */
  turn?: number;
  nod?: number;
  beard?: number;
  /** 'long' falls to the shoulders, 'curls' is a thick curly cap, 'buns' the snail curls of a Buddha, 'bun' a knot at the back. */
  hair?: 'none' | 'short' | 'long' | 'curls' | 'buns' | 'bun';
  hairMat?: Mat;
  ears?: number;
}
/** A head `s` high centred on c: brow, eye sockets, nose, lips, chin, ears and hair. */
export function head(m: Mesh, c: V3, s: number, mat: Mat, o: HeadO = {}) {
  const ct = Math.cos(o.turn ?? 0), st = Math.sin(o.turn ?? 0);
  const cn = Math.cos(o.nod ?? 0), sn = Math.sin(o.nod ?? 0);
  const put = (x: number, y: number, z: number): V3 => {
    const y1 = y * cn + z * sn;
    const z1 = z * cn - y * sn;
    return [c[0] + s * (x * ct + y1 * st), c[1] + s * (y1 * ct - x * st), c[2] + s * z1];
  };
  const globe = (nu: number, nv: number, fn: (x: number, y: number, z: number, a: number) => V3, mt: Mat) =>
    m.surf(nu, nv, (u, v) => {
      const a = (u - 0.5) * TAU;
      const f = v * Math.PI - Math.PI / 2;
      const q = fn(Math.sin(a) * Math.cos(f), Math.cos(a) * Math.cos(f), Math.sin(f), a);
      return put(q[0], q[1], q[2]);
    }, mt, true);
  globe(44, 34, (dx, dy, dz) => {
    let x = dx * 0.36;
    let y = dy * 0.43;
    const z = dz * 0.5;
    if (z < -0.12) x *= 1 - 0.9 * (-0.12 - z);
    if (dy > 0) {
      const w = Math.min(1, dy * 2);
      y += w * (0.13 * g(x, 0.06) * Math.max(0, z < -0.1 ? 1 - (-0.1 - z) / 0.05 : 1 - (z + 0.1) / 0.26)
        - 0.065 * g(Math.abs(x) - 0.15, 0.08) * g(z - 0.045, 0.055) + 0.03 * g(Math.abs(x) - 0.15, 0.05) * g(z - 0.03, 0.03)
        + 0.02 * g(z - 0.15, 0.04) * g(x, 0.26)
        + 0.045 * g(x, 0.1) * g(z + 0.235, 0.045) - 0.05 * g(x, 0.12) * g(z + 0.24, 0.014)
        + 0.08 * g(x, 0.12) * g(z + 0.41, 0.07));
      if (o.beard) y += w * o.beard * g(z + 0.42, 0.16) * g(x, 0.26) * (0.8 + 0.25 * Math.sin(x * 60 + z * 25));
    }
    return [x, y, z];
  }, mat);
  for (const k of [-1, 1]) m.ball(put(k * 0.36, -0.02, -0.02 - 0.05 * (o.ears ?? 0)), [0.05 * s, 0.09 * s, (0.11 + 0.1 * (o.ears ?? 0)) * s], mat, 8, 6);
  const hair = o.hair ?? 'short';
  const hm = o.hairMat ?? mat;
  if (hair === 'none') return;
  const lump = hair === 'curls' ? 0.09 : hair === 'buns' ? 0.05 : 0.03;
  const F = hair === 'buns' ? 9 : hair === 'curls' ? 7 : 12;
  globe(48, 30, (dx, dy, dz, a) => {
    const n = lump * (hair === 'short' || hair === 'long' || hair === 'bun' ? Math.sin(a * F) * (1 - dz * dz) : Math.sin(a * F) * Math.sin(dz * F * 1.3));
    const r = (hair === 'curls' ? 1.2 : 1.09) + n;
    // the hairline: the cap sinks into the skull over the face
    const face = dy > 0.1 && dz < 0.5 ? Math.min(1, (0.5 - dz) * 5) * Math.min(1, (dy - 0.1) * 5) : 0;
    const k = r - 0.4 * face;
    return [dx * 0.37 * k, dy * 0.42 * k - 0.03, Math.max(dz, -0.75) * 0.5 * k + 0.02];
  }, hm);
  if (hair === 'long') for (const k of [-1, 1]) limb(m, [put(k * 0.3, -0.08, 0.2), put(k * 0.4, -0.08, -0.25), put(k * 0.42, 0, -0.75)], [0.12 * s, 0.17 * s, 0.09 * s], hm, 8, 8);
  if (hair === 'long' || hair === 'bun') m.ball(put(0, -0.42, hair === 'bun' ? -0.05 : -0.3), [0.26 * s, 0.16 * s, (hair === 'bun' ? 0.2 : 0.4) * s], hm, 10, 8);
  if (hair === 'buns') m.ball(put(0, -0.04, 0.55), [0.18 * s, 0.18 * s, 0.14 * s], hm, 12, 8);
}

/**
 * Body part swept through a side profile: rows of [y, z, half width, depth above, depth below], the
 * sections standing across the path. "Above" is the back of a trunk, the crest of a neck, the brow of a head.
 */
export function sweep(m: Mesh, rows: number[][], mat: Mat, nu = 36, nv = 30, x0 = 0) {
  m.surf(nu, nv, (u, v) => {
    const [y, z, w, up, dn] = spline(rows, v);
    const p = spline(rows, Math.max(0, v - 0.02)), q = spline(rows, Math.min(1, v + 0.02));
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const a = u * TAU, c = Math.cos(a);
    const h = c > 0 ? c * up : c * dn;
    return [x0 + Math.sin(a) * w, y - ((q[1] - p[1]) / l) * h, z + ((q[0] - p[0]) / l) * h];
  }, mat, true);
}
/** Horse's head from the poll to the lips (points [y, z]): round jowl, eyes, nostrils, mouth and pricked ears. */
export function horseHead(m: Mesh, poll: [number, number], lips: [number, number], mat: Mat, dark: Mat, plate: Mat = mat, earBack = 0.06) {
  const L = Math.hypot(lips[0] - poll[0], lips[1] - poll[1]);
  const ay = (lips[0] - poll[0]) / L, az = (lips[1] - poll[1]) / L;
  /** t along the head, x sideways, h toward the brow, all in head lengths. */
  const at = (t: number, x: number, h: number): V3 => [x * L, poll[0] + (ay * t - az * h) * L, poll[1] + (az * t + ay * h) * L];
  const secs = [[-0.04, 0.03, 0.03, 0.04], [0.04, 0.11, 0.095, 0.22], [0.15, 0.135, 0.115, 0.3], [0.27, 0.135, 0.115, 0.31], [0.4, 0.112, 0.1, 0.25], [0.56, 0.09, 0.088, 0.19], [0.72, 0.084, 0.086, 0.165], [0.86, 0.096, 0.098, 0.185], [0.95, 0.084, 0.078, 0.17], [1, 0.05, 0.034, 0.1], [1.02, 0.004, 0, 0.01]];
  sweep(m, secs.map(([t, w, up, dn]) => { const q = at(t, 0, 0); return [q[1], q[2], w * L, up * L, dn * L]; }), plate, 36, 36);
  for (const k of [-1, 1]) {
    // jowl: a round plate standing proud of the head, with a shadow line round it
    m.ball(at(0.2, k * 0.05, -0.135), [0.094 * L, 0.186 * L, 0.186 * L], dark, 24, 12);
    m.ball(at(0.2, k * 0.055, -0.13), [0.104 * L, 0.176 * L, 0.176 * L], mat, 24, 12);
    m.ball(at(0.33, k * 0.116, 0.034), [0.022 * L, 0.036 * L, 0.028 * L], dark, 12, 8);
    limb(m, [at(0.26, k * 0.118, 0.072), at(0.335, k * 0.128, 0.072), at(0.41, k * 0.108, 0.05)], [0.014 * L, 0.018 * L, 0.008 * L], mat, 6, 6);
    m.ball(at(0.925, k * 0.076, 0.022), [0.022 * L, 0.03 * L, 0.034 * L], dark, 10, 8);
    limb(m, [at(0.995, k * 0.044, -0.06), at(0.9, k * 0.089, -0.078), at(0.79, k * 0.084, -0.07)], [0.009 * L, 0.011 * L, 0.005 * L], dark, 6, 6);
    // ears: pricked leaves, open to the front and outside
    const b = at(0.03, k * 0.062, 0.05), e = at(0.03 - earBack, k * 0.088, 0.3);
    for (const [r, off, mt] of [[1, 0, mat], [0.62, 0.5, dark]] as [number, number, Mat][])
      m.surf(14, 10, (u, v) => {
        const w = 0.05 * L * Math.sin(Math.PI * Math.min(1, 0.28 + 0.72 * v)) ** 0.8;
        const a = u * TAU, f = off * w * 1.05;
        return [b[0] + (e[0] - b[0]) * v + (Math.sin(a) * w * 0.8 * r) + k * f * 0.55, b[1] + (e[1] - b[1]) * v + (Math.cos(a) * w * r + f * 0.8) * 0.9, b[2] + (e[2] - b[2]) * (off ? 0.12 + v * 0.8 : v)];
      }, mt, true);
  }
  return at;
}

/** Hand: palm and grouped fingers from the wrist along d. */
export function hand(m: Mesh, w: V3, d: V3, s: number, mat: Mat) {
  const l = Math.hypot(...d) || 1;
  const e: V3 = [(d[0] / l) * s, (d[1] / l) * s, (d[2] / l) * s];
  limb(m, [w, [w[0] + e[0] * 0.45, w[1] + e[1] * 0.45, w[2] + e[2] * 0.45], [w[0] + e[0], w[1] + e[1], w[2] + e[2]]], [s * 0.2, s * 0.3, s * 0.12], mat, 6, 8);
}

export interface Joints {
  pelvis: V3; chest: V3; neck: V3;
  /** Right then left. */
  sh: [V3, V3]; el: [V3, V3]; wr: [V3, V3]; hip: [V3, V3]; kn: [V3, V3]; an: [V3, V3]; toe: [V3, V3];
}
/** Muscled body on a skeleton: torso, chest, limbs with calves and forearms, hands and feet. */
export function nude(m: Mesh, j: Joints, mat: Mat, k = 1, female = false) {
  const mid = (a: V3, b: V3, t: number, dy = 0): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + dy, a[2] + (b[2] - a[2]) * t];
  const [pl, ch, nk] = [j.pelvis, j.chest, j.neck];
  const w = mid(pl, ch, 0.45);
  loft(m, [
    [pl[2] - 0.42, pl[0], pl[1], 0.3 * k, 0.3 * k],
    [pl[2], pl[0], pl[1], 0.66 * k, 0.46 * k],
    [w[2], w[0], w[1], (female ? 0.5 : 0.64) * k, 0.4 * k],
    [ch[2] - 0.15, ch[0], ch[1], (female ? 0.72 : 0.84) * k, 0.5 * k],
    [ch[2] + 0.4, ch[0], ch[1] - 0.02, (female ? 0.76 : 0.92) * k, 0.44 * k],
    [nk[2] - 0.12, nk[0], nk[1] - 0.05, 0.34 * k, 0.28 * k],
    [nk[2] + 0.35, nk[0], nk[1], 0.2 * k, 0.22 * k],
  ], mat, (a, z, t) => {
    // belly line and the ridges of the stomach
    const front = Math.cos(a) > 0 ? Math.cos(a) : 0;
    return t > 0.2 && t < 0.55 ? -0.09 * g(Math.sin(a), 0.1) * front + 0.05 * front * Math.sin(z * 9) * g(Math.sin(a), 0.5) : t >= 0.5 ? -0.08 * g(Math.sin(a), 0.1) * front : 0;
  }, 40, 26);
  for (const s of [0, 1] as const) {
    const sx = s ? -1 : 1;
    if (female) m.ball([ch[0] + sx * 0.33 * k, ch[1] + 0.36 * k, ch[2] + 0.1], [0.27 * k, 0.24 * k, 0.26 * k], mat, 12, 8);
    else m.ball([ch[0] + sx * 0.38 * k, ch[1] + 0.31 * k, ch[2] + 0.28], [0.42 * k, 0.17 * k, 0.3 * k], mat, 14, 8);
    limb(m, [[nk[0], nk[1] - 0.08, nk[2] + 0.02], mid(nk, j.sh[s], 0.55, -0.04), j.sh[s]], [0.2 * k, 0.26 * k, 0.27 * k], mat, 6, 10); // trapezius and collar
    limb(m, [j.sh[s], mid(j.sh[s], j.el[s], 0.35), j.el[s]], [0.3 * k, 0.26 * k, 0.17 * k], mat);
    limb(m, [j.el[s], mid(j.el[s], j.wr[s], 0.3), j.wr[s]], [0.16 * k, 0.19 * k, 0.1 * k], mat);
    limb(m, [mid(pl, j.hip[s], 0.8), mid(j.hip[s], j.kn[s], 0.35), j.kn[s]], [0.4 * k, 0.37 * k, 0.21 * k], mat);
    m.ball(j.kn[s], 0.215 * k, mat, 10, 8);
    limb(m, [j.kn[s], mid(j.kn[s], j.an[s], 0.35, -0.06), j.an[s]], [0.2 * k, 0.225 * k, 0.11 * k], mat);
    const f = j.toe[s];
    limb(m, [[j.an[s][0], j.an[s][1] - 0.08, j.an[s][2] - 0.08], mid(j.an[s], f, 0.55), f], [0.14 * k, 0.15 * k, 0.08 * k], mat, 6, 8);
  }
}

/** A ring of lotus petals: radius r, height h, in the current transform. */
export function petals(m: Mesh, c: V3, r: number, h: number, n: number, mat: Mat, flare = 0.25) {
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU;
    m.surf(6, 6, (u, v) => {
      const w = (u - 0.5) * 2;
      const half = (Math.PI / n) * 1.15 * Math.sqrt(Math.max(0, 1 - (v * 1.02 - 0.02) ** 4));
      const rr = r * (0.86 + flare * Math.sin(v * 1.9) + 0.08 * (1 - w * w));
      const t = a + w * half;
      return [c[0] + Math.sin(t) * rr, c[1] + Math.cos(t) * rr, c[2] + v * h];
    }, mat);
  }
}
;
