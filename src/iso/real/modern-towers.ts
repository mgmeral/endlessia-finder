/** Famous towers and skyscrapers, massed from their real plans and setbacks. */
import { P, type LandmarkSprite, type Params } from '../landmarkProps';
import { h2, px, type C2 } from '../raster';
import { ZS, along, ashlar, cloudy, hx, meshProp, mix, mul, worn, type Mat, type MatO, type Mesh, type Paint, type V3 } from './modern-mesh';

const TAU = Math.PI * 2;
const fl = Math.floor;
type Pt = [number, number];

/** Prism whose outline changes size from bottom to top (outline given for size 1). */
export function flare(m: Mesh, o: Pt[], ci: number, cj: number, z0: number, r0: number, z1: number, r1: number, mat: Mat, top: Mat | null = null) {
  const at = (p: Pt, r: number, z: number): V3 => [ci + p[0] * r, cj + p[1] * r, z];
  o.forEach((p, k) => {
    const q = o[(k + 1) % o.length];
    m.face([at(p, r0, z0), at(q, r0, z0), at(q, r1, z1), at(p, r1, z1)], mat, [[0, 0], [1, 0], [1, 1], [0, 1]]);
  });
  if (top) m.prism(o.map((p) => [ci + p[0] * r1, cj + p[1] * r1] as Pt), z1 - 0.01, z1, top, top);
}
/** Curtain wall: floors `fh` px, mullions `mw` steps, panes that catch different bits of sky. */
export function curtain(glass: string, frame: string, fh = 3, mw = 1.2, bandShare = 0.34): MatO {
  const g = hx(glass);
  const e = hx(frame);
  return {
    spec: 0.25,
    c: (q) => {
      const r = fl(q.z / fh);
      const a = along(q) / mw;
      const k = fl(a);
      if (q.nz > 0.7) return e;
      if (q.z - r * fh < fh * bandShare) return e;
      if ((a - k) * mw < 0.26) return mul(e, 0.86);
      const n = h2(k, r, 4) % 10;
      return mix(mul(g, n < 2 ? 0.8 : n > 7 ? 1.18 : 1), 0xbfdcee, cloudy(a * 0.4, q.z / 26, 3) * 0.45);
    },
  };
}
/** Round leafy crown on a short trunk. */
export function bush(m: Mesh, i: number, j: number, z: number, r: number, c = '#4f8a3c', trunk = 0) {
  const g = hx(c);
  const leaf: Paint = (q) => mul(g, [0.78, 0.95, 1, 1.18][h2(fl(q.i * 2.6), fl(q.z / 1.2), fl(q.j * 2.6)) % 4]);
  if (trunk) m.tube([[i, j, z], [i, j, z + trunk + r]], r * 0.17, '#6b4c35', 6);
  m.surf(12, 8, (u, v) => {
    const a = u * TAU, f = v * Math.PI - Math.PI / 2;
    const k = 1 + 0.12 * Math.sin(a * 3 + i * 5) + 0.1 * Math.sin(a * 5 + v * 7 + j);
    return [i + Math.cos(a) * Math.cos(f) * r * k, j + Math.sin(a) * Math.cos(f) * r * k, z + trunk + r * 2 + Math.sin(f) * r * 2.3 * k];
  }, leaf, true);
}
function palm(m: Mesh, i: number, j: number, z: number, h: number) {
  m.tube([[i, j, z], [i + 0.1, j, z + h * 0.5], [i, j, z + h]], [0.28, 0.2, 0.18], '#8a6d4c', 6);
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * TAU;
    m.surf(1, 4, (u, v) => {
      const d = v * 2.1;
      return [i + Math.cos(a) * d - Math.sin(a) * (u - 0.5) * 0.7 * (1 - v * 0.7), j + Math.sin(a) * d + Math.cos(a) * (u - 0.5) * 0.7 * (1 - v * 0.7), z + h + 1.6 * Math.sin(v * 2.6) - v * v * 3.4];
    }, k % 2 ? '#4f8f3e' : '#639f47');
  }
}
/** Shallow pool with a pale rim. */
export function pool(m: Mesh, i: number, j: number, a: number, b: number, z = 0.6, c = 0x3f8fbf) {
  m.box(i - 0.5, j - 0.5, 0, a + 1, b + 1, z + 0.5, '#d9d2c4');
  m.face([[i, j, z + 0.6], [i + a, j, z + 0.6], [i + a, j + b, z + 0.6], [i, j + b, z + 0.6]], (q) => mix(c, 0xcfe8f5, cloudy(q.i * 0.9 - q.j * 0.4, q.j * 1.6, 6) > 0.66 ? 0.5 : 0.08));
}
const paving = (c = '#cfc7b8'): Paint => ashlar(c, 3, 3, 0.05, 0.9);

// ---------------------------------------------------------------- Dubai, Taipei, Kuala Lumpur, Singapore

/** Burj Khalifa: three winged Y-plan whose bays stop one after another in a rising spiral. */
function burj(): LandmarkSprite {
  const C = 18;
  const steel = hx('#c3cfd8');
  const glass = hx('#6f8ba3');
  const skin: MatO = {
    spec: 0.35,
    c: (q) => {
      if (q.nz > 0.7) return 0xb4bfc8;
      const y = q.z % 33;
      if (q.z > 20 && y < 3) return 0x46545f; // plant floors
      const k = fl(q.u * 34);
      if (fl(q.z / 1.5) % 2 === 0) return mix(steel, 0xffffff, 0.15);
      return k % 2 ? steel : mix(glass, 0xbfdcee, cloudy(q.u * 9, q.z / 30, 2) * 0.55);
    },
  };
  return meshProp(36, 36, (m) => {
    m.drum(C, C, 0, 17.6, 1.5, ashlar('#b9b0a0', 2, 3), paving('#d8d0c0'), 48);
    // crescent pools and gardens between the wings
    for (const a of [70, 190, 310]) {
      const t = (a / 180) * Math.PI;
      m.surf(16, 2, (u, v) => {
        const b = t + (u - 0.5) * 1.5;
        const r = 12.6 + v * 3.6;
        return [C + Math.cos(b) * r, C + Math.sin(b) * r, 1.8];
      }, (q) => (cloudy(q.i, q.j * 2, 3) > 0.62 ? 0x9fd0e6 : 0x3f8fbf));
      for (let k = -2; k <= 2; k++) bush(m, C + Math.cos(t + k * 0.3) * 10.8, C + Math.sin(t + k * 0.3) * 10.8, 1.5, 0.8, k % 2 ? '#5a9443' : '#477f38');
    }
    const angs = [10, 130, 250].map((d) => (d / 180) * Math.PI);
    const tops = [[164, 134, 98, 56], [154, 122, 84, 42], [145, 110, 70, 30]];
    angs.forEach((a, w) => {
      const ca = Math.cos(a), sa = Math.sin(a);
      tops[w].forEach((h, k) => {
        const d = 2.4 + k * 2.2;
        const r = 2.15 - k * 0.12;
        m.drum(C + ca * d, C + sa * d, 1.5, r, h, skin, '#aab6bf', 22);
        // each bay ends in a slim mast and a lit parapet
        m.tube([[C + ca * (d + 0.6), C + sa * (d + 0.6), h], [C + ca * (d + 0.6), C + sa * (d + 0.6), h + 7]], 0.13, '#dfe8ee', 5);
        const p = (x: number, y: number): Pt => [C + ca * x - sa * y, C + sa * x + ca * y];
        m.prism([p(0, -r * 0.94), p(d, -r * 0.94), p(d, r * 0.94), p(0, r * 0.94)], 1.5, h + 1, skin, '#aab6bf', skin);
      });
      // glazed entrance pavilion at the foot of each wing
      m.drum(C + ca * 11, C + sa * 11, 1.5, 2.6, 7, curtain('#6f97b5', '#e6ecef', 7, 1), '#dfe6ea', 20);
    });
    m.lathe(C, C, [[2.6, 1.5], [2.6, 176], [1.9, 176], [1.9, 188], [1.35, 188], [1.3, 199], [0.8, 199], [0.7, 210], [0.35, 210], [0.2, 226], [0, 226]], skin, 20);
  });
}

/** Square with doubly notched corners, half width 1. */
const NOTCH: Pt[] = (() => {
  const q: Pt[] = [[1, 0.72], [0.86, 0.72], [0.86, 0.86], [0.72, 0.86], [0.72, 1]];
  const out: Pt[] = [];
  for (let k = 0; k < 4; k++) for (const [x, y] of q) out.push(k === 0 ? [x, y] : k === 1 ? [-y, x] : k === 2 ? [-x, -y] : [y, -x]);
  return out;
})();
/** Taipei 101: a tapering base, eight flaring pagoda-like modules, a stepped crown and the spire. */
function taipei(): LandmarkSprite {
  const g = curtain('#4c8f86', '#7fb8ab', 2.5, 0.9, 0.3);
  const rim = worn('#b7d6c8', 0.04);
  const gold = metalGold();
  return meshProp(36, 36, (m) => {
    m.box(0.5, 0.5, 0, 35, 35, 1.5, ashlar('#b5ab9b', 2, 3), paving());
    // the mall wrapped round the foot of the tower
    m.box(2, 2, 1.5, 32, 15, 22, curtain('#5f8f95', '#d2cdbf', 5.5, 2), worn('#b9b4a6'));
    m.box(4, 4, 23.5, 10, 8, 3, '#a7a294');
    m.box(24, 5, 23.5, 7, 6, 4, '#a7a294');
    const c = 20;
    flare(m, NOTCH, c, c, 1.5, 9.6, 58, 7.2, g, rim);
    // great portal and the round coins above it
    for (const x of [true, false]) {
      const at = (u: number, d: number, z: number): V3 => (x ? [c + u, c + d, z] : [c + d, c + u, z]);
      m.face([at(-3, 9.75, 1.5), at(3, 9.75, 1.5), at(3, 9.4, 12), at(-3, 9.4, 12)], (q) => (fl(q.z / 3) % 2 && along(q) % 1 > 0.2 ? 0xffe2a0 : 0x35555a));
      m.face([at(-3.8, 11, 12), at(3.8, 11, 12), at(3.8, 9, 14), at(-3.8, 9, 14)], rim);
      const r = 2;
      m.surf(24, 1, (u, v) => {
        const a = u * TAU;
        return at(Math.cos(a) * r * (0.3 + v * 0.7), 7.55, 53 + Math.sin(a) * r * ZS * (0.3 + v * 0.7));
      }, gold, true);
    }
    let z = 58;
    for (let k = 0; k < 8; k++) {
      flare(m, NOTCH, c, c, z, 6.1, z + 14, 7.5, g);
      flare(m, NOTCH, c, c, z + 14, 7.8, z + 15.2, 7.9, rim, rim);
      // ruyi clouds in the middle of each module, sharp at the corners
      for (const x of [true, false]) {
        const at = (u: number, d: number, y: number): V3 => (x ? [c + u, c + d, z + y] : [c + d, c + u, z + y]);
        m.ball(at(0, 7.75, 12.6), x ? [1, 0.3, 1.9] : [0.3, 1, 1.9], '#dcebe2', 10, 6);
      }
      for (const [a, b] of [[1, -1], [1, 1], [-1, 1]]) m.ball([c + a * 6.9, c + b * 6.9, z + 13.6], [0.5, 0.5, 1.6], '#dcebe2', 8, 6);
      z += 15.2;
    }
    flare(m, NOTCH, c, c, z, 5.2, z + 8, 4.8, g, rim);
    flare(m, NOTCH, c, c, z + 8, 3.8, z + 15, 3.4, g, rim);
    flare(m, NOTCH, c, c, z + 15, 2.4, z + 21, 2.8, g, rim);
    m.lathe(c, c, [[1.6, z + 21], [1.4, z + 25], [1.0, z + 25], [0.7, z + 34], [0.95, z + 35], [0.4, z + 36], [0.16, z + 46], [0, z + 46]], { c: 0xc4d3d2, spec: 0.4 }, 12);
  });
}
const metalGold = (): MatO => ({ c: 0xd9b45a, spec: 0.4 });

/** Petronas Towers: eight-pointed star plans filled out with round lobes, steel bands, the skybridge. */
function petronas(): LandmarkSprite {
  const steel = hx('#d3dade');
  const glass = hx('#5d7486');
  const skin: MatO = {
    spec: 0.4,
    c: (q) => {
      if (q.nz > 0.75) return 0xb8c2c8;
      const y = q.z % 3;
      return y < 1 ? mul(steel, 1.12) : y < 1.5 ? mul(steel, 0.8) : mix(glass, 0xc6dfee, cloudy(q.u * 14, q.z / 22, 5) * 0.4);
    },
  };
  /** Star of two squares with a round bay in every notch. */
  const plan = (u: number) => {
    const t = (u * 16) % 2;
    return t < 1 ? 1 - 0.32 * Math.min(t, 1 - t) * 1.1 : 0.9 + 0.07 * Math.sin((t - 1) * Math.PI);
  };
  return meshProp(64, 40, (m) => {
    m.box(0.5, 0.5, 0, 63, 39, 1.5, ashlar('#b0a898', 2, 3), paving());
    // the shopping podium behind, the fountain pool in front
    m.box(2, 2, 1.5, 60, 14, 13, curtain('#6d8697', '#d6d2c6', 6, 2.4), worn('#b5b2a8'));
    pool(m, 24, 30, 16, 6.5, 1.6);
    for (const [i, j] of [[4, 34], [10, 36], [57, 35], [61, 31], [45, 36], [20, 36]]) bush(m, i, j, 1.5, 1.5, '#4b8a3f', 3);
    const tower = (ci: number, cj: number, side: 1 | -1) => {
      const tiers: [number, number, number][] = [[6.6, 1.5, 122], [5.9, 122, 146], [5.1, 146, 164], [4.1, 164, 178], [3, 178, 188]];
      for (const [r, z0, z1] of tiers) {
        m.surf(96, 1, (u, v) => {
          const a = u * TAU + 0.2;
          return [ci + Math.cos(a) * r * plan(u), cj + Math.sin(a) * r * plan(u), v ? z1 : z0];
        }, skin, true);
        m.lathe(ci, cj, [[r * 0.98, z1], [0, z1]], '#aeb9c0', 24);
        m.lathe(ci, cj, [[r * 1.03, z1 - 1.6], [r * 1.05, z1], [r * 0.9, z1 + 0.5]], { c: 0xe6ecef, spec: 0.3 }, 32);
      }
      // the 44-storey annex tower
      m.drum(ci - side * 5.4, cj + 4.6, 1.5, 3.4, 78, skin, '#aeb9c0', 26);
      m.lathe(ci, cj, [[2.6, 188], [2.0, 198], [1.1, 204], [0.9, 206]], skin, 20, true);
      m.lathe(ci, cj, [[0.5, 204], [0.42, 214]], '#c9d3d9', 8);
      m.ball([ci, cj, 215], [0.95, 0.95, 2.1], { c: 0xdfe7eb, spec: 0.5 }, 12, 8);
      m.tube([[ci, cj, 216], [ci, cj, 227]], [0.22, 0.08], '#dfe7eb', 5);
    };
    tower(14, 18, 1);
    tower(48, 18, -1);
    // double-deck skybridge on its splayed legs
    m.box(20, 16.8, 80, 22, 2.6, 8, (q) => (q.nz > 0.7 ? 0xcfd8dd : q.z % 4 < 1.4 ? 0xd9e1e5 : 0x4d6478));
    for (const s of [-1, 1]) m.tube([[31 + s * 1, 18.1, 80], [31 + s * 10.4, 18.1, 50]], 0.55, { c: 0xcdd6db, spec: 0.3 }, 8);
    m.ball([31, 18.1, 79], [1.3, 1.3, 2.4], '#b7c2c9', 10, 6);
  });
}

/** Marina Bay Sands: three towers of two leaning slabs each, carrying the ship-like SkyPark. */
function mbs(): LandmarkSprite {
  const H = 146;
  const west: MatO = {
    spec: 0.3,
    c: (q) => {
      const r = fl(q.z / 2.75);
      const a = q.i / 1.5;
      const k = fl(a);
      if (q.z % 2.75 < 0.9) return 0xdfe7ea;
      const n = h2(k, r, 9) % 9;
      return mix(n < 2 ? 0x4b7189 : 0x648ba3, 0xcfe6f2, cloudy(a * 0.35, q.z / 30, 8) * 0.55 + ((a - k) < 0.2 ? 0.25 : 0));
    },
  };
  const end: Paint = (q) => (q.z % 2.75 < 1 ? 0xe9edee : 0xb4c1c8);
  return meshProp(110, 40, (m) => {
    m.box(0.5, 0.5, 0, 109, 39, 3, ashlar('#a59d8e', 3, 4), paving('#d6cebf'));
    for (const i of [6, 42, 78]) {
      const w = 23;
      const lean = (z: number) => 15 * (1 - z / H) ** 2.1; // the front slab sweeps out at its foot
      const jf = (z: number) => 17 + lean(z);
      const slabAt = (j0: (z: number) => number, d: number) => {
        m.surf(1, 24, (u, v) => [i + u * w, j0(v * H) + d, 3 + v * H], west);
        m.surf(1, 24, (u, v) => [i + w, j0(v * H) + u * d, 3 + v * H], end);
        m.surf(1, 24, (u, v) => [i + u * w, j0(v * H), 3 + v * H], '#6f8796');
      };
      slabAt(() => 9, 5.4);
      slabAt((z) => jf(z) - 4, 5.4);
      // glazed atrium between the two slabs
      m.surf(1, 24, (u, v) => [i + w - 1.4, 14.4 + u * (jf(v * H) - 18.4), 3 + v * H], (q) => (q.z % 5.5 < 1 ? 0x8fa6b2 : 0x3d566a));
      m.box(i + 1, 9.5, H + 3, w - 2, 12, 5, '#5d717e');
    }
    // the SkyPark: a hull tapering to the north, cantilevered far past the last tower
    const hull = (t: number) => 6.6 * Math.min(1, ((1 - t) * 3.4) ** 0.6 + 0.05) * Math.min(1, 0.5 + t * 5);
    const bend = (t: number) => 15.5 + 2.2 * Math.sin(t * Math.PI);
    const z0 = H + 8;
    m.surf(60, 8, (u, v) => {
      const a = v * Math.PI;
      return [1.5 + u * 107, bend(u) + Math.cos(a) * hull(u), z0 + 7 - Math.sin(a) ** 0.7 * 7];
    }, { spec: 0.2, c: (q) => (fl(q.u * 90) % 3 === 0 ? 0xc7d0d4 : 0xe9eef0) });
    m.surf(60, 6, (u, v) => [1.5 + u * 107, bend(u) + (v * 2 - 1) * hull(u), z0 + 7], (q) => {
      if (q.u > 0.16 && q.u < 0.72 && q.v > 0.6 && q.v < 0.93) return cloudy(q.i * 0.8, q.j * 2, 1) > 0.65 ? 0xa9e2f5 : 0x3fb4dc; // the infinity pool
      if (q.u > 0.86) return 0xd9c9a4;
      return q.v < 0.35 && cloudy(q.i * 0.5, q.j, 4) > 0.35 ? 0x6fa552 : 0xd9cfb8;
    });
    for (let k = 0; k < 17; k++) palm(m, 8 + k * 5.4, bend((6.5 + k * 5.4) / 107) - 2.6 + (k % 2), z0 + 7, 5.5);
    m.box(62, 11.5, z0 + 7, 8, 5, 6, (q) => (q.z % 3 < 1 ? 0xe9eef0 : 0x6d8ea3), '#dfe5e8');
    m.drum(97, bend(0.89), z0 + 7, 2.4, 2, '#e9eef0', '#c9b893', 16);
    for (let k = 0; k < 15; k++) palm(m, 4 + k * 7.3, 36.6, 3, 8);
  });
}

// ---------------------------------------------------------------- Istanbul

const inArc = (u: number, z: number, w: number, zb: number, zs: number) => Math.abs(u) < w && z > zb && (z < zs || (u / w) ** 2 + ((z - zs) / (w * ZS)) ** 2 < 1);

/** Galata Tower: rubble masonry drum, arcaded lookout storeys, balcony and the lead cone. */
function galata(): LandmarkSprite {
  const C = 18;
  const R = 10.4;
  const base = hx('#b8a78b');
  const per = R * TAU;
  const rubble: Paint = (q) => {
    const r = fl(q.z / 2.8);
    const a = (q.u * per) / 1.9 + (h2(r, 1) % 10) / 10;
    const k = fl(a);
    const n = h2(k, r, 3) % 12;
    if (q.z - r * 2.8 < 0.5 || a - k < 0.16) return mul(base, 0.83);
    return n === 0 ? 0xa98463 : n < 3 ? mul(base, 0.88) : n > 9 ? mul(base, 1.18) : mul(base, 1 + (n - 6) * 0.018);
  };
  const body: Paint = (q) => {
    // slit windows with pale surrounds, one column per eighth of the drum
    const s = ((q.u * 8 + 0.5) % 1 - 0.5) * (per / 8);
    for (const zb of [26, 48, 70, 90]) {
      if (inArc(s, q.z, 0.62, zb, zb + 6)) return 0x322c28;
      if (inArc(s, q.z, 1.15, zb - 1.2, zb + 6)) return mul(base, 1.22);
    }
    if (Math.abs(q.z - 40) < 1 || Math.abs(q.z - 100) < 1) return mul(base, 1.12);
    return mul(rubble(q), q.z < 14 ? 0.93 : 1);
  };
  /** Ring of tall round-headed windows. */
  const arcade = (n: number, zb: number, zs: number, r: number): Paint => (q) => {
    const s = ((q.u * n) % 1 - 0.5) * ((r * TAU) / n);
    if (inArc(s, q.z, 0.95, zb, zs)) return Math.abs(s) < 0.14 || Math.abs(q.z - zb - 5) < 0.4 ? 0x8a7a66 : mix(0x33404d, 0x7f9db3, cloudy(q.u * 20, q.z / 6, 2) * 0.7);
    if (inArc(s, q.z, 1.45, zb - 1, zs)) return 0xe2d6bd;
    return rubble(q);
  };
  return meshProp(36, 36, (m) => {
    m.drum(C, C, 0, 17.4, 1.5, ashlar('#a89e8d', 2, 2.5), paving('#c9c0b0'), 48);
    m.lathe(C, C, [[R + 1.5, 1.5], [R + 1.2, 7], [R, 12], [R, 108]], body, 72);
    // corbel table under the lookout
    m.lathe(C, C, [[R, 106], [R + 1.1, 110], [R + 1.1, 112], [R + 0.2, 112]], (q) => ((q.u * 60) % 1 < 0.45 && q.z < 110 ? 0x8d7d66 : 0xd6c9ae), 72);
    m.lathe(C, C, [[R + 0.2, 112], [R + 0.2, 131]], arcade(14, 115, 123, R), 72);
    // the open balcony with its iron rail
    m.lathe(C, C, [[R + 0.2, 129], [R + 1.8, 132.5], [R + 1.8, 134], [R - 1.4, 134]], (q) => ((q.u * 56) % 1 < 0.4 && q.z < 132 ? 0x9b8b72 : 0xddd1b8), 72);
    m.lathe(C, C, [[R - 1.3, 134], [R - 1.3, 149]], arcade(14, 135, 142, R - 1.3), 64);
    m.lathe(C, C, [[R + 1.6, 134], [R + 1.6, 138]], { cut: true, c: (q) => (q.z > 137.3 || (q.u * 110) % 1 < 0.28 ? 0x3a3d42 : -1) }, 72);
    m.lathe(C, C, [[R - 1.3, 148], [R - 0.2, 150], [R - 0.2, 151.5]], '#cfc2a8', 64);
    const lead = hx('#8b98a3');
    m.lathe(C, C, [[R + 0.1, 151], [R - 3.4, 170], [2.5, 192], [0.5, 203], [0, 203]], (q) => {
      const n = q.z < 180 ? 36 : 18;
      return (q.u * n) % 1 < 0.13 ? mul(lead, 0.8) : (q.z + (fl(q.u * n) % 2) * 5) % 10 < 0.7 ? mul(lead, 0.86) : mul(lead, 1 + (h2(fl(q.u * n), fl(q.z / 10)) % 5) * 0.03);
    }, 64);
    // little gabled dormers low on the cone
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + 0.39;
      m.ball([C + Math.cos(a) * 7.9, C + Math.sin(a) * 7.9, 161], [0.8, 0.8, 2.6], '#7a8792', 8, 6);
    }
    m.ball([C, C, 204.5], [0.8, 0.8, 1.9], metalGold(), 10, 8);
    m.tube([[C, C, 205], [C, C, 214]], [0.2, 0.08], metalGold(), 5);
    // steps and the arched door
    for (let k = 0; k < 4; k++) m.box(C - 2.5, C + R + 1 - k * 0.1, 1.5, 5, 4 - k, 1.6 + k * 1.6, worn('#c6bba6'));
    m.surf(10, 8, (u, v) => {
      const x = (u - 0.5) * 3.2;
      return [C + x, C + R + 1.25, 7.6 + v * (8 + 4 * Math.sqrt(Math.max(0, 1 - (x / 1.6) ** 2)))];
    }, '#4a3324');
  });
}

/** Waving Turkish flag. */
function trFlag(ctx: C2, x: number, y: number, f: number, w = 17, h = 11) {
  for (let k = 0; k < w * 2; k++) {
    const u = k / 2;
    const dy = Math.sin(u * 0.55 + f * Math.PI) * 1.1 * Math.min(1, u / 5);
    px(ctx, x + u, y + dy, 0.5, h, Math.cos(u * 0.55 + f * Math.PI) > 0.3 ? '#c40812' : '#e30a17');
    for (let v = 0; v < h * 2; v++) {
      const a = u - w * 0.36, b = v / 2 - h / 2;
      const moon = Math.hypot(a, b) < h * 0.27 && Math.hypot(a - h * 0.075, b) > h * 0.215;
      const star = Math.hypot(a - h * 0.42, b) < h * 0.11;
      if (moon || star) px(ctx, x + u, y + v / 2 + dy, 0.5, 0.5, '#ffffff');
    }
  }
}
/** Maiden's Tower on its islet: low walled fort, square white tower, lantern room and lead cap. */
function maiden(): LandmarkSprite {
  const white = '#e6e0d2';
  const lead = hx('#8494a2');
  const ct = 18.5, tw = 4.7;
  let top = { x: 0, y: 0 };
  return meshProp(44, 44, (m) => {
    // boulders round the quay
    for (let k = 0; k < 40; k++) {
      const a = (k / 40) * TAU;
      const r = 19.2 + (h2(k, 3) % 20) / 10;
      const s = 1.5 + (h2(k, 5) % 10) / 10;
      m.ball([22 + Math.cos(a) * r, 22 + Math.sin(a) * r, 0.6], [s, s, s * 1.7], (q) => mul(0x8b857a, q.z < 1.6 ? 0.66 : [0.86, 1, 1.12][h2(fl(q.i * 1.5), fl(q.j * 1.5), k) % 3]), 9, 6);
    }
    const quay = Array.from({ length: 24 }, (_, k) => {
      const a = (k / 24) * TAU;
      const c = Math.cos(a), s = Math.sin(a);
      const r = 19 / (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** 0.2;
      return [22 + c * Math.min(r, 20.5), 22 + s * Math.min(r, 20.5)] as Pt;
    });
    m.prism(quay, 0, 6, ashlar('#a59c8a', 2.6, 3), paving('#cbc3b3'), ashlar('#a59c8a', 2.6, 3));
    // the low fort with its arched windows, parapet and lead roof
    const wall: Paint = (q) => {
      const u = ((along(q) - 1) % 3.6) - 1.8;
      if (inArc(u, q.z, 0.75, 11, 15.5)) return Math.abs(u) < 0.13 ? 0xb9ad97 : 0x3c4a57;
      if (inArc(u, q.z, 1.15, 10, 15.5)) return 0xf5f0e4;
      return ashlar(white, 3, 2.4, 0.05, 0.92)(q);
    };
    m.box(9, 10, 6, 27, 23, 18, wall);
    m.box(8.6, 9.6, 23, 27.8, 23.8, 1.8, worn('#f0eadc'));
    for (let k = 0; k < 10; k++) {
      m.box(9 + k * 2.85, 32.2, 24.8, 1.5, 1, 3.4, worn('#e9e3d5'));
      if (k < 9) m.box(35.2, 10 + k * 2.7, 24.8, 1, 1.5, 3.4, worn('#e9e3d5'));
    }
    const seams: Paint = (q) => (along(q) % 1.7 < 0.25 ? mul(lead, 0.82) : mul(lead, 1.05));
    const r0 = 24.8, r1 = 33;
    m.face([[10, 32, r0], [35, 32, r0], [28, 22, r1], [17, 22, r1]], seams);
    m.face([[35, 11, r0], [35, 32, r0], [28, 22, r1], [28, 21, r1]], (q) => (q.j % 1.7 < 0.25 ? mul(lead, 0.82) : mul(lead, 1.05)));
    // tower: string courses, windows with pale frames
    const tz = 84;
    const face: Paint = (q) => {
      const u = along(q) - ct;
      for (const zb of [40, 56, 70]) {
        if (inArc(u, q.z, 0.85, zb, zb + 6)) return Math.abs(u) < 0.14 ? 0xcfc6b3 : 0x3c4a57;
        if (inArc(u, q.z, 1.35, zb - 1.1, zb + 6)) return 0xfaf6ec;
      }
      return Math.abs(u) > tw - 0.8 ? ashlar('#cfc6b2', 3.4, 1.6, 0.05, 0.86)(q) : ashlar(white, 3.4, 2, 0.04, 0.94)(q);
    };
    m.box(ct - tw, ct - tw, 6, tw * 2, tw * 2, tz - 6, face);
    for (const z of [35, 52, 67]) m.box(ct - tw - 0.25, ct - tw - 0.25, z, tw * 2 + 0.5, tw * 2 + 0.5, 1.2, worn('#f3eee1'));
    m.box(ct - tw - 0.8, ct - tw - 0.8, tz - 2.4, tw * 2 + 1.6, tw * 2 + 1.6, 1.4, worn('#d8cfbd'));
    m.box(ct - tw - 1.5, ct - tw - 1.5, tz - 1, tw * 2 + 3, tw * 2 + 3, 1.8, worn('#f0eadc'));
    const e = tw + 1.4;
    const rail: MatO = { cut: true, c: (q) => (q.z > tz + 4.2 || along(q) % 0.9 < 0.32 ? 0xf5f0e4 : -1) };
    const Z = tz + 0.8;
    // lantern room: eight sides of tall windows
    const oct = (r: number): Pt[] => Array.from({ length: 8 }, (_, k) => [ct + Math.cos(((k + 0.5) / 8) * TAU) * r, ct + Math.sin(((k + 0.5) / 8) * TAU) * r]);
    m.prism(oct(4), Z, Z + 13, (q) => {
      const s = (q.u % 3.06) - 1.53;
      return inArc(s, q.v, 0.95, 1.8, 8.5) ? (Math.abs(s) < 0.13 || Math.abs(q.v - 6) < 0.35 ? 0xe9e3d5 : 0x3f5263) : hx(white);
    }, null, (q) => {
      const s = (q.u % 3.06) - 1.53;
      return inArc(s, q.v, 0.95, 1.8, 8.5) ? (Math.abs(s) < 0.13 || Math.abs(q.v - 6) < 0.35 ? 0xe9e3d5 : 0x4b6276) : hx(white);
    });
    m.face([[ct - e, ct + e, Z], [ct + e, ct + e, Z], [ct + e, ct + e, Z + 4.2], [ct - e, ct + e, Z + 4.2]], rail);
    m.face([[ct + e, ct - e, Z], [ct + e, ct + e, Z], [ct + e, ct + e, Z + 4.2], [ct + e, ct - e, Z + 4.2]], rail);
    m.lathe(ct, ct, [[4.9, Z + 12.5], [5, Z + 13.6], [4.5, Z + 17], [3.4, Z + 21], [2, Z + 24], [1.2, Z + 27], [0.6, Z + 32], [0, Z + 33]], (q) => ((q.u * 24) % 1 < 0.14 ? mul(lead, 0.8) : lead), 40, true);
    m.ball([ct, ct, Z + 33.5], [0.6, 0.6, 1.5], metalGold(), 8, 6);
    m.tube([[ct, ct, Z + 33], [ct, ct, Z + 64]], [0.2, 0.12], '#dfe4e8', 5);
    top = { x: 0, y: 2 * ct - Z - 64 };
    // landing stage and lamps
    m.box(24, 40, 0, 8, 3.8, 4, (q) => (q.nz > 0.7 ? (q.i % 1 < 0.2 ? 0x6b4c35 : 0x9b7450) : 0x5d4230));
    for (const [i, j] of [[12, 37], [37, 36], [38, 14]]) {
      m.tube([[i, j, 6], [i, j, 14]], 0.2, '#3a3d42', 5);
      m.ball([i, j, 15], [0.6, 0.6, 1.4], { c: 0xffeec2, glow: true }, 8, 6);
    }
  }, 2, 2, (ctx, gx, gy, f) => trFlag(ctx, gx + top.x + 0.5, gy + top.y + 1, f));
}

/** Çamlıca Tower: a white tulip stem that swells round the observation decks, then the mast. */
function camlica(): LandmarkSprite {
  const C = 18;
  const white = hx('#e4e8ea');
  const prof: Pt[] = [[12, 5], [8.2, 12], [6, 24], [4.9, 42], [4.4, 62], [4.5, 78], [5.6, 92], [7, 104], [7.8, 114], [7.7, 124], [6.7, 134], [5.1, 143], [3.4, 152], [2.2, 160], [1.6, 166]];
  return meshProp(36, 36, (m) => {
    m.lathe(C, C, [[17.4, 0], [17, 2.5], [0, 2.5]], (q) => {
      const r = Math.hypot(q.i - C, q.j - C);
      return r > 14 ? (cloudy(q.i, q.j, 2) > 0.5 ? 0x79a955 : 0x6a9a48) : ashlar('#cbc4b6', 3, 2.4, 0.05, 0.9)(q);
    }, 48);
    m.lathe(C, C, [[13.4, 2.5], [13.2, 7], [11.6, 7.6]], (q) => (q.v > 0.9 || (q.u * 40) % 1 < 0.14 ? 0xe9edef : 0x4d6b80), 48);
    for (let k = 0; k < 9; k++) bush(m, C + Math.cos(k * 0.7 + 0.3) * 15.6, C + Math.sin(k * 0.7 + 0.3) * 15.6, 2.5, 1, k % 2 ? '#4f8a3c' : '#639a48', 1.5);
    // the shell wraps the shaft in two overlapping petals: a slow twist runs up the seams
    m.surf(72, 56, (u, v) => {
      const t = v * (prof.length - 1);
      const k = Math.min(prof.length - 2, fl(t));
      const f = t - k;
      const s = f * f * (3 - 2 * f) * 0.35 + f * 0.65;
      const r = prof[k][0] + (prof[k + 1][0] - prof[k][0]) * s;
      const z = prof[k][1] + (prof[k + 1][1] - prof[k][1]) * f;
      const a = u * TAU;
      const rr = r * (1 + 0.075 * Math.cos(3 * a - z * 0.035));
      return [C + Math.cos(a) * rr, C + Math.sin(a) * rr, z];
    }, {
      spec: 0.3,
      c: (q) => {
        const seam = (q.u * 3 - (q.z * 0.035) / TAU + 3.1) % 1;
        if (q.z > 98 && q.z < 131 && q.z % 5.5 > 2.4 && seam > 0.1) return (q.u * 60) % 1 < 0.16 ? 0xb9c6ce : mix(0x35536a, 0x9cc4dc, cloudy(q.u * 14, q.z / 9, 4) * 0.8);
        if (seam < 0.05) return 0x66747e;
        if (seam < 0.1) return 0xf7f9fa;
        return (q.u * 30) % 1 < 0.08 ? mul(white, 0.88) : q.z % 8 < 0.6 ? mul(white, 0.92) : white;
      },
    }, true);
    // lattice mast in warning colours, then the whip
    m.lathe(C, C, [[1.6, 165], [1.25, 176], [0.95, 190], [0.7, 206], [0.3, 207], [0.16, 226], [0, 226]], (q) => (fl((q.z - 165) / 8) % 2 ? 0xf0f2f3 : 0xd2443c), 14);
    for (const z of [170, 180, 192]) for (let k = 0; k < 4; k++) m.box(C + Math.cos(k * 1.57 + 0.4) * 1.6 - 0.4, C + Math.sin(k * 1.57 + 0.4) * 1.6 - 0.4, z, 0.8, 0.8, 4, '#dfe4e7');
  }, 2, 1, (ctx, gx, gy, f) => {
    const q = P(gx, gy, C, C, 226);
    px(ctx, q.x - 1, q.y - 1, 2, 2, f ? '#ff4757' : '#7f1d1d');
    for (const k of [-1, 1]) px(ctx, q.x + k * 3 - 0.5, q.y + 60, 1.5, 1.5, f ? '#7f1d1d' : '#ff6b6b');
  });
}

export const towers: Record<string, (p: Params) => LandmarkSprite | null> = {
  skyscraper: (p) => (p.style === 'pagoda' ? taipei() : burj()),
  twinTowers: petronas,
  mbs,
  tower: galata,
  maidenTower: maiden,
  tvTower: camlica,
};
