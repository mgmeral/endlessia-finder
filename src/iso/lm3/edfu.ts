/**
 * Temple of Edfu (Egypt): the best-preserved Ptolemaic temple, dedicated to Horus. Its huge battered
 * pylon faces the visitor with sunk reliefs of the king smiting his enemies before Horus, a winged
 * sun disc over the gate and two black granite Horus falcons in front. Behind it lie the colonnaded
 * court, the columned hypostyle front and the lower sanctuary, all inside a tall girdle wall.
 * The temple axis runs along i, with the pylon at the high-i end facing the viewer.
 */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { h2 } from '../raster';
import { free, limb, loft, pose } from '../real/modern-figure';
import { along, cloudy, meshProp, mul, type Frag, type MatO, type Mesh, type Paint, type V3 } from '../real/modern-mesh';

const TAU = Math.PI * 2;
const fl = Math.floor;
const SAND = 0xd6b482;
/** Pylon height, and how far its faces lean back by the top. */
const H = 124;
const BAT = 4;

/** Weathered sandstone in big courses; `t` shifts the tone. */
const stone = (t = 1, h = 4, w = 4.5): Paint => (q) => {
  const flat = q.nz > 0.8;
  const r = flat ? fl(q.j / w) : fl(q.z / h);
  const a = (flat ? q.i : along(q)) / w + (r & 1) * 0.5;
  const k = fl(a);
  const c = mul(SAND, t * (0.965 + (h2(k, r, 7) % 5) * 0.015 + Math.sin((q.i - q.j) * 0.31 + Math.sin(q.z * 0.13)) * Math.sin(q.z * 0.17 + q.i * 0.23) * 0.045));
  return (flat ? q.j - r * w < 0.25 : q.z - r * h < 0.5) || (a - k) * w < 0.2 ? mul(c, 0.9) : c;
};

/** Silhouette of one pylon tower's reliefs, u across (0..32, 0 = outer edge), v up (0..100). */
function carved(u: number, v: number): boolean {
  const seg = (x0: number, y0: number, x1: number, y1: number, w: number, w1 = w) => {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy)));
    const a = u - x0 - t * dx, b = (v - y0 - t * dy) * 1.15, r = w + (w1 - w) * t;
    return a * a + b * b < r * r;
  };
  const disc = (x: number, y: number, r: number) => (u - x) ** 2 + ((v - y) * 1.15) ** 2 < r * r;
  if (v < 5) return v > 1 && v < 4.4 && (fl(u * 1.4) % 3 !== 0 || v > 3.4); // papyrus band at the foot
  if (v < 63) {
    // the king: striding legs, kilt, chest, double crown, mace swung up behind him
    if (u < 21) {
      if (seg(12.6, 30, 9, 8, 1.7, 0.8) || seg(13.6, 30, 18, 8, 1.7, 0.8) || seg(9, 7.6, 11.4, 7.2, 0.7) || seg(18, 7.6, 20.4, 7.2, 0.7)) return true;
      if (v > 24 && v < 32 && Math.abs(u - 13.2) < 3.4 - (v - 24) * 0.12) return fl(u * 1.6 + v * 0.4) % 4 !== 0;
      if (v >= 32 && v < 45 && Math.abs(u - 13) < 1.7 + (v - 32) * 0.13) return !(v > 33 && v < 34);
      if (disc(13.4, 49, 2) || seg(13.2, 50.5, 12.4, 58, 1.8, 0.5) || seg(14.4, 51, 15.2, 54, 0.6)) return true;
      if (seg(10.4, 44, 7, 50, 0.95) || seg(7, 50, 10, 56, 0.85) || seg(8, 52.6, 11.6, 60, 0.4) || disc(11.8, 60.4, 1.2)) return true;
    }
    if (u > 14 && u < 26 && v < 46) {
      // the bunch of enemies he holds by the hair, kneeling with raised arms
      if (seg(16, 43, 20, 36, 0.9)) return true;
      for (let k = 0; k < 3; k++) {
        const x = 19.6 + k * 1.7;
        if (disc(x, 33.5 - k * 0.7, 1.05) || seg(x, 31, x + 0.4, 22, 0.62) || seg(x, 29, x + 1.6, 33.5, 0.32) || seg(x + 0.4, 21, x + 2, 15, 0.5) || seg(x + 2, 15, x - 0.6, 12, 0.4)) return true;
      }
    }
    if (u < 24.5) return false;
    // Horus, falcon-headed under the double crown, with his sceptre
    if (seg(28.2, 30, 27, 8, 1.1, 0.6) || seg(28.8, 30, 30.4, 8, 1.1, 0.6)) return true;
    if (v > 25 && v < 44 && Math.abs(u - 28.6) < 1.5 + Math.max(0, v - 32) * 0.06) return !(v > 31 && v < 32);
    if (disc(28.4, 47.6, 1.7) || seg(27.4, 47.6, 26.2, 46.6, 0.5) || seg(28.7, 49, 28.9, 55, 1.4, 0.5)) return true;
    return seg(27.4, 41, 25.4, 36, 0.5) || seg(25.4, 8, 25.4, 40, 0.28);
  }
  // two registers of gods in file above, between ruled lines
  const row = v < 79 ? 0 : 1;
  const y = v - (row ? 80 : 65);
  if (v > 95.5) return false;
  if (y < 0) return y > -0.9;
  const c = (u + row * 1.6) % 4, n = h2(fl((u + row * 1.6) / 4), row, 6) % 4;
  if (y < 1) return false;
  if (y < 6) return Math.abs(c - 1.7) < 0.35 || Math.abs(c - 2.5) < 0.35 || (y > 4 && Math.abs(c - 2.1) < 0.8);
  if (y < 9.6) return Math.abs(c - 2.1) < 0.75 || (y < 8 && y > 7.2 && c < 2) || c < 0.28;
  if (y < 12) return Math.hypot(c - 2.1, (y - 10.8) * 0.9) < 0.8 || (n === 1 && y < 11 && c > 0.9 && c < 2) || c < 0.28;
  return y < 13.8 && (n < 2 ? Math.abs(c - 2.1) < 0.4 : Math.abs(Math.abs(c - 2.1) - 0.5) < 0.28);
}
/** Sunk carving: the edge nearest the light throws a line of shade, the far edge catches it. */
function sunk(c: number, hit: (u: number, v: number) => boolean, u: number, v: number, flip: boolean): number {
  if (!hit(u, v)) return c;
  const d = flip ? -0.45 : 0.45;
  if (!hit(u + d, v + 0.75)) return mul(c, 0.56);
  if (!hit(u - d, v - 0.75)) return mul(c, 1.16);
  return mul(c, 0.84);
}
/** Columns of small hieroglyphs for walls and shafts: cell size w steps by 3 px. */
const glyph = (x: number, z: number): boolean => {
  const a = x / 1.5, b = z / 3.2, k = fl(a), r = fl(b);
  const n = h2(k, r, 11), u = fl((a - k) * 5), v = fl((b - r) * 5);
  return u > 0 && u < 4 && v > 0 && v < 5 && ((n >>> ((v - 1) * 3 + u)) & 1) === 1;
};
/** Wall covered in ruled scenes: figures in file with text over them. */
const scenes = (t: number, z0: number, step: number): Paint => {
  const base = stone(t);
  return (q) => {
    if (q.nz > 0.8) return base(q);
    const c = base(q), x = along(q), y = (q.z - z0) % step, r = fl((q.z - z0) / step);
    if (q.z < z0) return c;
    if (y < 0.6) return mul(c, 0.8);
    const u = (x + r * 1.7) % 4.6, t0 = y / step;
    const body = t0 < 0.3 ? Math.abs(u - 1.75) < 0.3 || Math.abs(u - 2.65) < 0.3 : t0 < 0.42 ? Math.abs(u - 2.2) < 0.62 : t0 < 0.58 ? Math.abs(u - 2.2) < 0.5 || (t0 > 0.5 && u < 2.2 && u > 0.9) : t0 < 0.74 ? Math.hypot(u - 2.2, (t0 - 0.66) * 7) < 0.55 : false;
    return body || (t0 > 0.4 && u > 3.4 && glyph(x, q.z)) || (t0 > 0.82 && glyph(x, q.z)) ? mul(c, 0.86) : c;
  };
};

/** One battered pylon tower from j0 to j0 + 32, front face at i = 104; the king strides toward the gate. */
function tower(m: Mesh, j0: number, flip: boolean) {
  const wall = stone(1, 4, 4);
  const ring = (z: number): V3[] => {
    const o = (z / H) * BAT;
    return [[94 + o * 0.3, j0 + o, z], [104 - o, j0 + o, z], [104 - o, j0 + 32 - o, z], [94 + o * 0.3, j0 + 32 - o, z]];
  };
  const front: Paint = (q) => {
    const c = wall(q);
    const s = q.u * 32, v = q.v * 100;
    const u = flip ? 32 - s : s;
    // flagpole grooves with their square clamp windows
    for (const g of [7, 25]) {
      if (v > 64 && v < 97 && Math.abs(s - g) < 0.8) return mul(c, v > 80 && v < 84 ? 0.3 : 0.62);
    }
    return sunk(c, carved, u, v, flip);
  };
  const side: Paint = (q) => {
    const c = wall(q), s = q.u * 10, v = q.v * 100;
    const u = 14 + s * 0.98;
    if (v < 62) return sunk(c, (a, b) => b > 6 && b < 62 && carved(8.6 + ((a - 14) % 10), b), u, v, false);
    return sunk(c, carved, u, v, false);
  };
  const a = ring(1), b = ring(H);
  const uv: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]];
  m.face([a[1], a[2], b[2], b[1]], front, uv);
  m.face([a[3], a[2], b[2], b[3]], side, uv);
  m.face([a[0], a[3], b[3], b[0]], wall, uv);
  m.face([a[0], a[1], b[1], b[0]], wall, uv);
  // torus rolls on the corners and under the cornice
  const roll = stone(1.06, 2, 90);
  for (const k of [1, 2, 3]) m.tube([a[k], b[k]], 0.42, roll, 8);
  m.tube([b[1], b[2], b[3]], 0.45, roll, 8);
  cavetto(m, b[0][0], b[0][1], b[1][0] - b[0][0], b[2][1] - b[1][1], H, 7, 1.7);
}

/** Egyptian cornice: a hollow curve carved with upright leaves, under a flat fillet. */
function cavetto(m: Mesh, i: number, j: number, a: number, b: number, z: number, h: number, out: number) {
  const leaf: Paint = (q) => mul(SAND, fl(along(q) * 1.15) % 2 ? 0.93 : 1.05);
  const lip = stone(1.08, 9, 5);
  const o = (v: number) => out * v ** 2.6;
  for (const f of [0, 1])
    m.surf(1, 6, (u, v) => (f
      ? [i + a + o(v), j - o(v) + u * (b + 2 * o(v)), z + v * h * 0.76]
      : [i + a + o(v) - u * (a + 2 * o(v)), j + b + o(v), z + v * h * 0.76]), leaf);
  m.box(i - out, j - out, z + h * 0.76, a + out * 2, b + out * 2, h * 0.24, lip);
}

/** Black granite Horus falcon wearing the double crown, on a pedestal at (i, j). */
function falcon(m: Mesh, i: number, j: number) {
  m.box(i - 3.4, j - 3.4, 1, 6.8, 6.8, 2, stone(0.92, 3, 3));
  m.box(i - 2.8, j - 2.8, 3, 5.6, 5.6, 6, (q) => (q.nz < 0.5 && q.z > 4 && q.z < 8 && glyph(along(q), q.z) ? mul(SAND, 0.68) : mul(SAND, 0.88)));
  const gran: MatO = { spec: 0.4, soft: 1, c: (q) => (h2(fl(q.i * 4), fl(q.j * 4), fl(q.z * 2)) % 13 === 0 ? 0x484b55 : 0x3b3e47) };
  const wing: MatO = { spec: 0.3, soft: 1, c: (q) => ((q.v * 9) % 1 < 0.2 || (q.u * 7) % 1 < 0.14 ? 0x24262d : 0x434751) };
  pose(m, i, j, 9, 5.2, 14);
  loft(m, [[0, 0, -0.5, 0.55, 0.5], [0.6, 0, -0.2, 0.92, 0.86], [1.7, 0, 0.1, 1.08, 1.02], [2.7, 0, 0.26, 0.92, 0.86], [3.4, 0, 0.3, 0.6, 0.6], [3.9, 0, 0.32, 0.6, 0.66], [4.45, 0, 0.3, 0.5, 0.56], [4.72, 0, 0.25, 0.1, 0.1]], gran, undefined, 28, 24);
  for (const x of [-1, 1]) {
    // folded wings crossing over the tail
    m.surf(10, 12, (u, v) => {
      const a = 0.5 + u * 1.9, r = 1.13 - 0.2 * v;
      return [x * Math.sin(a) * r * (1 - v * 0.35), Math.cos(a) * r - 0.1 - v * 0.7, 3 - v * 3.1 + 0.3 * Math.sin(u * 3)];
    }, wing);
    limb(m, [[x * 0.42, 0.5, 0.8], [x * 0.44, 0.72, 0.2], [x * 0.46, 1.15, 0.05]], [0.3, 0.2, 0.12], gran, 6, 8);
    m.ball([x * 0.42, 0.7, 4.05], [0.12, 0.14, 0.13], '#d6a63c', 8, 6);
  }
  limb(m, [[0, 0.82, 4.05], [0, 1.18, 3.92], [0, 1.22, 3.66]], [0.24, 0.17, 0.03], gran, 6, 8);
  limb(m, [[0, -0.75, 0.9], [0, -1.35, 0.1]], [0.42, 0.26], wing, 6, 8);
  // pschent: flared red crown with its tall back plate, the white crown rising from it
  loft(m, [[4.4, 0, 0.25, 0.5, 0.54], [5.05, 0, 0.22, 0.62, 0.66]], '#a5402f', undefined, 20, 3);
  m.surf(4, 3, (u, v) => [(u - 0.5) * 0.7, -0.42 - v * 0.14, 4.9 + v * 1.3], '#a5402f');
  loft(m, [[4.9, 0, 0.2, 0.42, 0.44], [5.5, 0, 0.12, 0.37, 0.39], [6.0, 0, 0.02, 0.2, 0.21], [6.2, 0, 0, 0.19, 0.19], [6.4, 0, 0, 0.04, 0.04]], '#ece6d6', undefined, 16, 12);
  free(m);
}

/** Column with carved bands on the shaft and an opened plant capital. */
function column(m: Mesh, i: number, j: number, z: number, h: number, r: number, kind: number) {
  const shaft: Paint = (q) => {
    const y = (q.z - z) / h;
    const c = mul(SAND, 1.02 + (cloudy(q.u * 6, q.z * 0.2, i) - 0.5) * 0.1);
    if (y < 0.09 || (y > 0.72 && y < 0.78)) return fl(q.z) % 2 ? mul(c, 0.82) : c;
    const d = q.u * TAU * r;
    return y < 0.72 && (glyph(d * 1.1, q.z) || fl(q.z - z) % 9 === 0) ? mul(c, 0.82) : c;
  };
  m.drum(i, j, z, r * 1.35, 1.3, '#c3a172', '#d9b988', 14);
  m.lathe(i, j, [[r, z + 1.3], [r * 0.92, z + h * 0.8]], shaft, 16);
  const cap: Paint = (q) => {
    const n = fl(q.u * (kind ? 16 : 10) + (q.v > 0.5 ? 0.5 : 0));
    return mul(kind ? 0xb9a565 : 0xc79f6c, n % 2 ? 0.84 : 1.06);
  };
  m.lathe(i, j, [[r * 0.94, z + h * 0.8], [r * 1.12, z + h * 0.86], [r * (kind ? 1.75 : 1.55), z + h * 0.95], [r * 1.5, z + h * 0.965]], cap, 20, true);
  m.lathe(i, j, [[r * 1.6, z + h * 0.955], [0, z + h * 0.955]], '#c3a172', 20);
  m.box(i - r * 0.8, j - r * 0.8, z + h * 0.95, r * 1.6, r * 1.6, h * 0.05, stone(0.98, 9, 9));
}

/** Date palm: ringed trunk and a double crown of drooping fronds. */
function datePalm(m: Mesh, i: number, j: number, h: number, lean: number) {
  const top: V3 = [i + lean, j + lean * 0.4, 1 + h];
  m.tube([[i, j, 1], [i + lean * 0.35, j + lean * 0.1, 1 + h * 0.5], top], [0.75, 0.5, 0.48], (q) => (fl(q.z / 1.2) % 2 ? 0x8d6f4d : 0x755a3d), 8);
  for (let k = 0; k < 17; k++) {
    const a = (k / 17) * TAU * 3 + (k % 3) * 0.2, up = 1 - (k % 3) * 0.55, len = 4.3 + (h2(k, fl(i)) % 8) / 8;
    m.surf(4, 9, (u, v) => {
      const w = (u - 0.5) * 1.9 * Math.sin(0.35 + v * 2.6), d = v * len;
      return [top[0] + Math.cos(a) * d - Math.sin(a) * w, top[1] + Math.sin(a) * d + Math.cos(a) * w, top[2] + up * 9 * v - 13 * v * v - Math.abs(u - 0.5) * 3];
    }, { cut: true, c: (q) => (q.v > 0.18 && Math.abs(q.u - 0.5) > 0.12 && (q.v * 13 + Math.abs(q.u - 0.5) * 3) % 1 < 0.22 ? -1 : mul([0x4f8138, 0x5f9341, 0x74a54b][k % 3], Math.abs(q.u - 0.5) < 0.1 ? 1.15 : 1)) });
  }
  for (let k = 0; k < 4; k++) m.ball([top[0] + Math.cos(k * 1.6) * 0.8, top[1] + Math.sin(k * 1.6) * 0.8, top[2] - 1.5], [0.4, 0.4, 1.4], '#a65f2c', 6, 5);
}

export function edfu(_p: Params): LandmarkSprite {
  return meshProp(120, 76, (m) => {
    const wall = stone();
    const roof: Paint = (q: Frag) => {
      // long roofing slabs, sand gathered along the joints
      const r = fl(q.j / 4), e = q.j - r * 4 < 0.3 || (q.i + (r & 1) * 5) % 10 < 0.25;
      return mul(SAND, (e ? 0.86 : 1.03) + (cloudy(q.i * 0.25, q.j * 0.25, 3) - 0.5) * 0.12);
    };
    const paving = stone(1.05, 4, 4);
    m.box(0, 0, 0, 120, 76, 1, wall, (q) => (q.i > 96 && Math.abs(q.j - 38) < 5 ? paving(q) : mul(0xe2c48f, 1 + (cloudy(q.i * 0.3, q.j * 0.3, 8) - 0.5) * 0.14)));
    // girdle wall: scenes on its inner faces, low where it would hide the temple
    const inner = scenes(0.98, 4, 11);
    m.box(0, 0, 1, 94, 4, 38, inner, roof);
    m.box(0, 4, 1, 4, 72, 38, inner, roof, inner);
    m.box(4, 71, 1, 90, 4, 9, wall, roof);
    // sanctuary with its chapels, then the taller hypostyle halls
    const hall = scenes(1, 5, 12);
    m.box(7, 18, 1, 26, 40, 30, hall, roof);
    cavetto(m, 7, 18, 26, 40, 31, 4, 1);
    m.box(13, 30, 35, 12, 16, 5, wall, roof);
    m.box(33, 13, 1, 26, 50, 41, hall, roof);
    cavetto(m, 33, 13, 31, 50, 42, 6, 1.4);
    // light slots in the hall roof
    for (let i = 38; i < 58; i += 5) for (const j of [24, 32, 43, 51]) m.box(i, j, 47.9, 1.8, 1.8, 0.35, '#4b3a28');
    // pronaos: a dark hall behind six great columns joined by screen walls
    m.box(59, 13, 1, 5.5, 3.5, 41, hall);
    m.box(59, 59.5, 1, 5.5, 3.5, 41, hall);
    m.face([[59.2, 16, 1], [59.2, 60, 1], [59.2, 60, 42], [59.2, 16, 42]], (q) => mul(0x6b5236, 0.6 + cloudy(q.j * 0.4, q.z * 0.1, 2) * 0.4));
    [20, 27, 34, 42, 49, 56].forEach((j, k) => {
      column(m, 62.4, j, 1, 41, 1.9, k % 2);
      if (k < 5 && k !== 2) {
        m.box(61.4, j + 1.6, 1, 1.4, 4, 16, scenes(1.04, 2, 12));
        cavetto(m, 61.4, j + 1.6, 1.4, 4, 17, 2, 0.35);
      }
    });
    // court: pavement, porticoes on both long sides
    m.box(64, 15, 1, 30, 47, 0.6, wall, paving);
    m.box(64, 11, 1, 30, 2.5, 27, scenes(1, 3, 11), roof);
    for (let i = 67; i < 94; i += 5) column(m, i, 19, 1.6, 26, 1.35, fl(i / 5) % 2);
    m.box(64, 11, 27.6, 30, 9.5, 3.4, wall, roof);
    for (let i = 67; i < 94; i += 5) column(m, i, 57.5, 1.6, 26, 1.35, fl(i / 5) % 2);
    m.box(64, 63, 1, 30, 1.8, 7, wall, roof); // near portico cut open to show the court
    // the pylon: two battered towers and the gate between them
    tower(m, 2, false);
    tower(m, 42, true);
    const jamb: Paint = (q) => {
      const c = wall(q), y = q.z;
      const d = Math.abs(q.j - 38);
      if (y < 60 && d < 2.5) return y > 57 ? 0x2a2018 : mul(0x4a3826, 0.65 + 0.35 * cloudy(q.j, y * 0.2, 2));
      if (y < 61.5 && d < 3) return mul(c, 0.72);
      return d >= 3 && y > 4 && y < 60 && glyph(q.j, y) ? mul(c, 0.7) : c;
    };
    m.box(96, 34, 1, 6.4, 8, 75, wall, roof, jamb);
    // winged sun disc in the hollow of the gate cornice
    cavetto(m, 96, 33.6, 6.6, 8.8, 76, 8, 1.6);
    m.surf(26, 3, (u, v) => {
      const s = (u - 0.5) * 2;
      return [103.5 + v * 1.0, 38 + s * 4.3, 77.4 + v * 4.6 * (1 - 0.35 * Math.abs(s)) + 0.8 * Math.abs(s)];
    }, (q) => (q.v > 0.62 ? 0x3f7f94 : fl(q.u * 26) % 2 ? 0xc99a3e : 0x9c4b34));
    m.ball([104.5, 38, 79.8], [0.6, 1.05, 2.2], '#c4452c', 14, 10);
    falcon(m, 111, 29);
    falcon(m, 111, 48);
    datePalm(m, 113, 7, 31, 0.8);
    datePalm(m, 114, 70, 25, -0.8);
  });
}
