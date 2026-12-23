/**
 * Lattice towers, big wheels, clock towers, observation towers, lighthouses and columns.
 * Same scene helpers as the towns; proportions follow the real heights and widths.
 */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { h2 } from '../raster';
import {
  turf,
  LEFT, RIGHT, ashlar, curtain, curve, farSides, front, letters, masonry, nearSides, noise, pick, plain, planks, plaster, rendered, scene, shade, tiles,
  type Brush, type Paint, type V3,
} from './urban-kit';
import { asphalt, block, setts } from './urban-street';

const TAU = Math.PI * 2;

/** Lawn with mown texture. */
export const lawn = (): Paint => turf;
/** Paved square with grass corners, trees and people: the ground most towers stand on. */
export function plaza(g: Brush, a: number, b: number, o: { pave?: string; grass?: string; trees?: number; rim?: number; tree?: string } = {}) {
  const rim = o.rim ?? 7;
  const lw = lawn();
  const pv = setts(o.pave ?? '#b5ada0', 2, 1.6);
  g.floor(0, 0, 0, a, b, (u, v) => {
    const du = Math.min(u, a - u);
    const dv = Math.min(v, b - v);
    const inBed = du > 1.4 && dv > 1.4 && du < rim && dv < rim * 2.2 ? true : dv > 1.4 && dv < rim && du < rim * 2.2 && du > 1.4;
    return inBed ? lw(u, v) : pv(u, v);
  });
  if (o.trees) for (const [i, j] of [[4, 4], [a - 4, 4], [4, b - 4], [a - 4, b - 4], [11, 3.5], [3.5, 11]]) if (i > 8 || j > 8 || a > 0) g.tree(i, j, 0, o.trees, o.tree ?? '#5f8c46');
}
/** Aircraft warning light. */
const beaconLight = (g: Brush, i: number, j: number, z: number, f: number) => g.dot(i, j, z, -1, -2, 2, 2, f % 2 ? '#ff5a4a' : '#8a2018');

/** Riveted lattice: chords at the edges, crossed braces and struts between, dark inside behind. */
function lattice(c: string, cell: number, o: { back?: string | null; bays?: number; w?: number } = {}) {
  const [l, r] = [shade(c, 0.74), shade(c, 1.02)];
  const back = o.back === undefined ? shade(c, 0.42) : o.back;
  const w = o.w ?? 0.14;
  return (side: number, u: number, z: number, len: number): string | null => {
    const k = side % 2 ? r : l;
    const e = Math.min(u, len - u);
    if (e < 0.32) return side % 2 ? shade(r, 1.1) : k;
    const n = o.bays ?? Math.max(1, Math.round((len * 2.45) / cell));
    const x = ((u / len) * n) % 1;
    const y = (z % cell) / cell;
    if (y < 0.12) return k;
    if (Math.abs(x - y) < w || Math.abs(x + y - 1) < w) return k;
    return back;
  };
}

// ---------------------------------------------------------------- lattice towers

function eiffel(): LandmarkSprite {
  const C = 22;
  const c = '#96714f';
  const W = curve([[0, 20], [12, 17.4], [28, 14], [45, 11.3], [68, 8.4], [92, 6.3], [125, 4.5], [165, 3], [205, 1.9], [236, 1.3]]);
  const L = curve([[0, 7.6], [45, 4.9], [92, 3.5], [132, 4.2]]);
  return scene(44, 44, 2, 1, (g) => {
    const lw = lawn();
    const sand = setts('#cfc2a4', 3, 2.6);
    g.floor(0, 0, 0, 44, 44, (u, v) => (Math.abs(u - C) < 8 || Math.abs(v - C) < 8 ? sand(u, v) : lw(u, v)));
    g.tree(15, 3, 0, 4.6, '#5f8c46');
    g.tree(3, 15, 0, 4.6, '#4f7f3c');
    // masonry footings
    const feet: [number, number][] = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (const [si, sj] of feet) g.solid(C + si * 16.2 - 4.6, C + sj * 16.2 - 4.6, 0, 9.2, 9.2, 4, masonry('#cabd9e', 3, 2, 1.8));
    const braces = lattice(c, 9);
    const leg = (si: number, sj: number, z0: number, z1: number) => g.loft(z0, z1 - z0, (t) => {
      const z = z0 + (z1 - z0) * t;
      const r = L(z) / 2;
      return nearSides(C + si * (W(z) - r), C + sj * (W(z) - r), r);
    }, braces);
    // the great arches hang between the legs under the first floor
    const arch = (far: boolean) => g.loft(8, 37, (t) => (far ? farSides : nearSides)(C, C, W(8 + 37 * t)), (s, u, z, len) => {
      const gap = len / 2 - L(z);
      const x = Math.abs(u - len / 2);
      if (x > gap + 0.2) return null;
      const G = 20 - 7.2;
      const top = 40 - 30 * (1 - Math.sqrt(Math.max(0, 1 - (x / G) ** 2)));
      const k = far ? 0.5 : (s % 2) ? 1.04 : 0.76;
      if (z > 41.5) return shade(c, k);
      if (z > top + 0 || z < top - 5) return null;
      return z > top - 1 || z < top - 4 || (u * 1.4) % 1 < 0.35 ? shade(c, k) : shade(c, k * 0.55);
    });
    arch(true);
    for (const [si, sj] of feet) leg(si, sj, 3, 46);
    arch(false);
    const deck = (z: number, r: number, h: number, bay: number) => {
      const f = (k: number, u0: number): Paint => (u, v) => {
        const y = v - z;
        if (y < 1 || y > h - 0.6) return shade(c, k * 1.12);
        if (y > h - 2.4) return (u * 2) % 1 < 0.35 ? shade(c, k * 1.1) : shade(c, k * 0.6);
        const x = ((u - u0) % bay) / bay;
        return x < 0.22 || (y > h - 3.4) ? shade(c, k) : Math.abs(x - 0.61) < 0.3 && y < h * 0.5 ? shade(c, k * 0.42) : shade(c, k * 0.85);
      };
      g.solid(C - r, C - r, z, 2 * r, 2 * r, h, { top: shade(c, 0.86), left: f(0.76, C - r), right: f(1.02, C - r) });
      g.floor(C - r + 1.6, C - r + 1.6, z + h + 0.1, 2 * r - 3.2, 2 * r - 3.2, shade(c, 0.62));
    };
    deck(44, 12.3, 6.5, 1.5);
    for (const [si, sj] of feet) leg(si, sj, 50, 93);
    deck(91, 7.2, 5.5, 1.2);
    for (const [si, sj] of feet) leg(si, sj, 96, 132);
    g.loft(130, 90, (t) => nearSides(C, C, W(130 + 90 * t)), lattice(c, 7, { bays: 1, w: 0.16 }));
    // third floor, campanile, mast
    deck(218, 2.7, 6, 0.9);
    g.turn(C, C, 224, 6, (v) => 1.9 * Math.sqrt(Math.max(0.15, 1 - (v / 7) ** 2)), c);
    g.rod([C, C, 230], [C, C, 262], '#6a5038', 1.5);
    g.rod([C, C, 238], [C, C, 256], '#a98662', 0.5);
    for (const z of [236, 243, 249]) g.dot(C, C, z, -2, 0, 4.5, 1, '#6a5038');
    for (const [i, j] of [[24, 42], [42, 24]]) g.tree(i, j, 0, 3.6, '#5f8c46');
  }, (g, f) => {
    g.crowd(15, 34, 14, 8, 12, 151, 0, f);
    g.crowd(35, 15, 8, 14, 8, 152, 0, f);
    beaconLight(g, C, C, 263, f);
  });
}
function tokyoTower(): LandmarkSprite {
  const C = 22;
  const W = curve([[0, 15.5], [20, 12.2], [50, 8.8], [90, 6], [120, 4.6], [160, 3.2], [198, 2.1], [226, 1.4]]);
  const L = curve([[0, 5], [50, 3.6], [100, 3]]);
  const bands = [0, 26, 50, 74, 96, 116, 142, 164, 184, 206, 226];
  const col = (z: number) => {
    let k = 0;
    while (k < bands.length - 1 && z >= bands[k + 1]) k++;
    return k % 2 ? '#ece8e0' : '#e2542c';
  };
  const lat = { a: lattice('#ece8e0', 8, { back: '#8a8078' }), b: lattice('#e2542c', 8, { back: '#6a2414' }) };
  const steel = (s: number, u: number, z: number, len: number) => (col(z) === '#e2542c' ? lat.b : lat.a)(s, u, z, len);
  return scene(44, 44, 2, 1, (g) => {
    plaza(g, 44, 44, { trees: 5, rim: 6, pave: '#b0aaa0' });
    const feet: [number, number][] = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    const leg = (si: number, sj: number) => g.loft(0, 100, (t) => {
      const z = 100 * t;
      const r = L(z) / 2;
      return nearSides(C + si * (W(z) - r), C + sj * (W(z) - r), r);
    }, steel);
    for (const [si, sj] of feet.slice(0, 3)) leg(si, sj);
    // Foot Town between the legs
    const wall = (k: number, u0: number) => front({ wall: plaster(shade('#d8d2c8', k), 3), u0, u1: u0 + 19, z0: 0, z1: 22, h: 3, w: 0.95, pitch: 2.1, floor: 5.5, sill: 1.6, glass: shade('#5f7a8a', k + 0.1), frame: undefined, cornice: shade('#e2542c', k) });
    g.solid(C - 9.5, C - 9.5, 0, 19, 19, 22, { top: '#b0aaa0', left: wall(0.8, C - 9.5), right: wall(1, C - 9.5) });
    g.solid(C - 7, C - 7, 22, 6, 5, 4, { top: '#9a9a98', left: '#6f7274', right: '#8c8f90' });
    // cross girders between the legs, then the near leg
    g.loft(24, 76, (t) => nearSides(C, C, W(24 + 76 * t)), (s, u, z, len) => {
      const e = Math.min(u, len - u);
      if (e < L(z)) return null;
      const y = z % 25;
      return y < 5 ? steel(s, u, z * 1.6, len) : null;
    });
    leg(1, 1);
    g.loft(98, 100, (t) => nearSides(C, C, W(98 + 100 * t)), steel);
    const deck = (z: number, r: number, h: number) => {
      const f = (k: number): Paint => (u, v) => {
        const y = (v - z) % 6;
        return v - z < 0.8 || y > 4.6 ? shade('#f4f0e8', k) : (u % 1) < 0.18 ? shade('#c9c4ba', k) : shade(y > 3 ? '#7ea2b4' : '#4f7488', k);
      };
      g.solid(C - r, C - r, z, 2 * r, 2 * r, h, { top: '#d8d4cc', left: f(0.8), right: f(1.02) });
    };
    deck(116, 6.4, 13);
    deck(196, 3, 6);
    g.loft(202, 26, (t) => nearSides(C, C, 1.5 - t * 0.7), lattice('#e2542c', 5, { back: '#6a2414', bays: 1 }));
    for (let z = 228; z < 268; z += 0.5) g.dot(C, C, z, z < 248 ? -1 : -0.5, 0, z < 248 ? 2 : 1, 0.5, Math.floor((z - 228) / 8) % 2 ? '#ece8e0' : '#e2542c');
  }, (g, f) => {
    g.crowd(6, 38, 30, 5, 11, 153, 0, f);
    beaconLight(g, C, C, 269, f);
  });
}
export const latticeTower = (p: Params): LandmarkSprite => (p.style === 'tokyo' ? tokyoTower() : eiffel());

// ---------------------------------------------------------------- big wheels

interface Wheel {
  ci: number;
  cj: number;
  z: number;
  r: number;
  n: number;
  /** Half thickness of the rim along Y. */
  d: number;
  rim: string;
  spoke: string;
  /** Spokes per cabin. */
  sp?: number;
  truss?: boolean;
  cab: (g: Brush, i: number, j: number, z: number, k: number) => void;
}
/** Wheel standing along X, seen three-quarter: far rim, spokes, hub, near rim, cabins. */
function bigWheel(g: Brush, w: Wheel, ang: number) {
  const at = (a: number, r: number, dj: number): V3 => [w.ci + Math.cos(a) * r, w.cj + dj, w.z + Math.sin(a) * r * 2.45];
  const hoop = (r: number, dj: number, c: string, t: number) => {
    const n = Math.ceil(r * 16);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU;
      const lit = 0.86 + 0.22 * Math.sin(a) + 0.08 * Math.cos(a);
      g.dot(...at(a, r, dj), -t / 2, -t / 2, t, t, shade(c, Math.round(lit * 12) / 12));
    }
  };
  const step = TAU / w.n;
  const sp = w.sp ?? 1;
  hoop(w.r, -w.d, shade(w.rim, 0.7), 1);
  if (w.truss) hoop(w.r - 2.2, -w.d, shade(w.rim, 0.7), 1);
  for (let k = 0; k < w.n * sp; k++) {
    const a = ang + (k / sp) * step;
    g.rod(at(a, 0.6, -w.d), at(a, w.r, -w.d), shade(w.spoke, 0.7), 0.5);
    g.rod(at(a, 0.6, w.d), at(a + (k % 2 ? 0.5 : -0.5) * step * 0.12, w.r, w.d), w.spoke, 0.5);
  }
  g.rod([w.ci, w.cj - w.d * 1.6, w.z], [w.ci, w.cj + w.d * 1.6, w.z], shade(w.spoke, 0.7), 5);
  g.rod([w.ci, w.cj + w.d * 1.2, w.z], [w.ci, w.cj + w.d * 1.6, w.z], shade(w.spoke, 1.1), 3.5);
  for (let k = 0; k < w.n * 2; k++) {
    const a = ang + (k / 2) * step;
    g.rod(at(a, w.r, -w.d), at(a, w.r, w.d), shade(w.rim, 0.8), 0.5);
    if (w.truss) {
      g.rod(at(a, w.r - 2.2, w.d), at(a + step / 4, w.r, w.d), shade(w.rim, 0.9), 0.5);
      g.rod(at(a + step / 4, w.r, w.d), at(a + step / 2, w.r - 2.2, w.d), shade(w.rim, 0.9), 0.5);
    }
  }
  if (w.truss) hoop(w.r - 2.2, w.d, w.rim, 1);
  hoop(w.r, w.d, w.rim, 1.5);
  const order = Array.from({ length: w.n }, (_, k) => k).sort((a, b) => Math.cos(ang + a * step) - Math.cos(ang + b * step));
  for (const k of order) {
    const [i, j, z] = at(ang + k * step, w.r + 0.4, 0);
    w.cab(g, i, j, z, k);
  }
}
/** Two splayed steel legs from the ground to the hub. */
const splay = (g: Brush, i: number, j: number, z: number, di: number, dj: number, c: string, w: number, z0 = 0) => {
  for (const s of [-1, 1]) {
    g.rod([i + s * di, j + dj, z0], [i, j + dj * 0.25, z], shade(c, 0.72), w);
    g.rod([i + s * di, j + dj, z0], [i, j + dj * 0.25, z], shade(c, s > 0 ? 1.02 : 0.88), w * 0.5);
  }
};
const WHEELS: Record<string, () => LandmarkSprite> = {
  eye: () => {
    const w: Wheel = {
      ci: 30, cj: 13, z: 92, r: 34, n: 32, d: 0.9, rim: '#eef1f3', spoke: '#c4ccd2', truss: true,
      cab: (g, i, j, z) => {
        // ovoid glass capsule in its two mounting rings
        for (let x = -3; x < 3; x += 0.5) {
          const h = 1.9 * Math.sqrt(1 - ((x + 0.25) / 3) ** 2);
          g.dot(i, j + 1.6, z, x, -h, 0.5, 2 * h, x < -1.5 ? '#5f8296' : x < 1 ? '#8fb4c6' : '#d4eaf2');
          g.dot(i, j + 1.6, z, x, h * 0.3, 0.5, 0.5, '#3a4a56');
        }
        for (const x of [-1.5, 1.5]) g.dot(i, j + 1.6, z, x, -2, 0.5, 4, '#f4f6f7');
      },
    };
    return scene(60, 24, 4, 3, (g) => {
      g.floor(0, 0, 0, 60, 12, setts('#b8b0a2', 2, 1.6));
      g.solid(0, 11.4, -0.1, 60, 0.8, 2, { top: '#d0c8b8', left: ashlar('#9a9080', 3, 2, 2), right: '#b8ae9c' });
      for (let i = 4; i < 60; i += 9) if (i < 20 || i > 40) g.tree(i, 3, 0, 5, '#5f8c46');
      for (let i = 8; i < 60; i += 9) g.lampPost(i, 10.4, 0, 14);
      // legs lean out from the bank, stayed back by cables
      for (const i of [18, 42]) {
        g.solid(i - 1.5, 2, 0, 3, 3, 3, plain('#c4bcae'));
        g.rod([i, 3.5, 2], [30, 11.4, 92], '#9aa4ac', 4);
        g.rod([i + 0.3, 3.5, 2], [30.2, 11.4, 92], '#eef1f3', 2);
      }
      for (const i of [26, 28.6, 31.4, 34]) g.rod([i, 0.6, 0], [30, 11, 92], '#8a949c', 0.5);
    }, (g, f) => {
      g.water(0, 12.2, 60, 11.8, f);
      // boarding deck and piers standing in the river
      g.solid(14, 12.6, 0, 32, 5.4, 3.4, { top: planks('#a08a6c', 3, true), left: '#6a7278', right: '#8c959b' });
      g.wallY(18.1, 14, 46, 3.4, 6.4, (u, v) => (v > 5.8 || u % 1.6 < 0.3 ? '#dfe4e7' : null));
      g.crowd(16, 13.4, 28, 3, 9, 154, 3.4, f);
      bigWheel(g, w, (f / 4) * (TAU / 32));
      g.hull((f * 1.4 + 2) % 40, 21.4, 15, 2.8, 2, '#eceae2', { stripe: '#2f6cb0', deck: '#c9c2b2' });
      g.solid(((f * 1.4 + 2) % 40) + 3, 20.6, 2, 8, 1.6, 2, { top: '#f4f2ea', left: '#3f5462', right: '#a4c0cc' });
    });
  },
  classic: () => {
    const c = '#a83226';
    const w: Wheel = { ci: 30, cj: 12, z: 74, r: 27, n: 15, d: 1.6, rim: c, spoke: '#7a2a22', truss: true, cab: (g, i, j, z) => {
      // wooden cabins the size of a garden shed, six windows and a pitched lid
      g.solid(i - 1.9, j - 1.3, z - 9, 3.8, 2.6, 7, { top: '#6a1c16', left: (u, v) => (v > z - 6 && v < z - 3.4 && (u - i + 1.9) % 1.27 > 0.35 ? '#4a5a64' : v > z - 6.6 && v < z - 6 ? '#e8d8b8' : shade(c, 0.78)), right: (_u, v) => (v > z - 6 && v < z - 3.4 ? '#8fa8b4' : '#c23c2e') });
      g.solid(i - 2.1, j - 1.5, z - 2, 4.2, 3, 0.8, plain('#5a1a14'));
    } };
    return scene(60, 24, 4, 3, (g) => {
      plaza(g, 60, 24, { trees: 5.5, rim: 6, pave: '#bdb3a2' });
      for (const i of [54, 45]) g.tree(i, 3, 0, 6.5, '#4f7f3c');
      splay(g, 30, 12, 74, 9, -7.5, '#8a2c22', 3);
      g.rod([24.6, 5.4, 30], [35.4, 5.4, 30], '#7a261e', 1);
    }, (g, f) => {
      bigWheel(g, w, (f / 4) * (TAU / 15));
      splay(g, 30, 12, 74, 9, 7.5, '#a83226', 3);
      g.rod([24.6, 18.4, 30], [35.4, 18.4, 30], '#8a2c22', 1);
      g.rod([22, 19, 10], [38, 19, 10], '#8a2c22', 1);
      block(g, { i: 38, j: 14, w: 15, d: 7, h: 13, wall: '#e4d4b0', win: { h: 6, w: 0.6, pitch: 3, floor: 20, sill: 3, arch: true }, cornice: '#f4ead0', roof: 'pitch', roofC: '#4f6a4a', seed: 3 });
      g.signY(40, 21.1, 9.4, 11, 3, '#8a2c22', 'PRATER', '#f0d890');
      g.crowd(2, 18, 34, 5, 11, 155, 0, f);
    });
  },
  abandoned: () => {
    const w: Wheel = { ci: 30, cj: 12, z: 62, r: 23.5, n: 20, d: 1.3, rim: '#b8922a', spoke: '#8f7430', truss: true, cab: (g, i, j, z, k) => {
      if (k === 7) return;
      // yellow tubs, paint flaking to rust
      const tilt = k % 5 === 0 ? 0.5 : 0;
      for (let y = 0; y < 5; y += 0.5) {
        const q = y < 1 ? 3 : y < 2.5 ? 0 : 2.8 - Math.max(0, y - 3.5) * 0.6;
        if (q) for (let x = -q; x < q; x += 0.5) g.dot(i, j, z, x + tilt * y, y, 0.5, 0.5, h2(Math.round(x * 2) + k * 9, Math.round(y * 2)) % 5 === 0 ? '#8a5228' : x > 0 ? '#e4bc38' : '#a8841f');
        else for (const x of [-2.4, 2]) g.dot(i, j, z, x + tilt * y, y, 0.5, 0.5, '#8a6a28');
      }
    } };
    return scene(60, 24, 1, 1, (g) => {
      const conc = setts('#9c988a', 3.4, 3);
      g.floor(0, 0, 0, 60, 24, (u, v) => (noise(u / 5, v / 4, 3) > 0.34 ? (h2(Math.floor(u * 2), Math.floor(v * 2), 5) % 3 ? '#76844c' : '#8f8a52') : noise(u / 2, v / 2, 8) > 0.55 ? '#6f7a48' : conc(u, v)));
      for (const [i, h] of [[4, 44], [11, 34], [49, 40], [56, 48]]) {
        // birches come back through the paving
        g.rod([i, 3, 0], [i + 0.6, 3, h], '#e4e0d4', 1.5);
        for (let k = 0; k < 7; k++) g.dot(i, 3, (k * h) / 7, 0, 0, 1, 0.5, '#3a3632');
        for (let k = 0; k < 60; k++) {
          const n = h2(k, i);
          const t = (n % 100) / 100;
          g.dot(i, 3, h * 0.35 + t * h * 0.75, (((n >>> 8) % 100) / 50 - 1) * 8 * (1.1 - t), 0, 1.5, 1, pick(['#8a9a48', '#a8a850', '#6f8040'], n >>> 16));
        }
      }
      splay(g, 30, 12, 62, 8, -6.5, '#a8862c', 2.5);
      bigWheel(g, w, 0.1);
      splay(g, 30, 12, 62, 8, 6.5, '#c9a030', 2.5);
      g.solid(19, 14, 0, 22, 8, 2, { top: planks('#8a8272', 3), left: '#6a6456', right: '#857e6e' });
      g.solid(42, 15, 0, 6, 5, 11, { top: '#7a5a3c', left: planks('#5f7a78', 4, true), right: planks('#7f9c98', 5, true) });
      g.wallY(20.1, 43.4, 46.6, 5, 9, () => '#22282a');
      for (let k = 0; k < 90; k++) {
        const n = h2(k, 71);
        g.dot(n % 60, 1 + ((n >>> 8) % 22), 0, 0, -1.5 - (n % 3), 0.5, 2 + (n % 3), pick(['#7a8a44', '#a89c58', '#5f7038'], n >>> 16));
      }
    });
  },
  tivoli: () => {
    const cols = ['#d8483a', '#e8b030', '#3a88b8', '#4a9a5c', '#8a5aa8', '#e07a34'];
    const w: Wheel = { ci: 30, cj: 10, z: 50, r: 18.5, n: 12, d: 1.1, rim: '#f0ece2', spoke: '#d8d2c4', cab: (g, i, j, z, k) => {
      // balloon over a basket
      const c = pick(cols, k);
      for (let x = -3; x < 3; x += 0.5) {
        const h = 3 * Math.sqrt(1 - ((x + 0.25) / 3) ** 2);
        g.dot(i, j, z, x, -h - 0.5, 0.5, 2 * h, Math.floor(x + 3) % 2 ? '#f4eedc' : shade(c, x < -1 ? 0.76 : x > 1 ? 1.1 : 0.95));
      }
      g.dot(i, j, z, -1.5, 2.5, 0.5, 2.5, '#5a4632');
      g.dot(i, j, z, 1, 2.5, 0.5, 2.5, '#5a4632');
      g.dot(i, j, z, -2, 5, 4, 2.5, '#a8743c');
      g.dot(i, j, z, 0, 5, 2, 2.5, '#c48e50');
    } };
    return scene(60, 24, 4, 3, (g) => {
      const lw = lawn();
      const pv = setts('#c0b49e', 1.6, 1.2);
      g.floor(0, 0, 0, 60, 24, (u, v) => (v > 13 && v < 19 ? pv(u, v) : v >= 19 && Math.sin(u * 1.1) > 0.2 && v > 20 && v < 23 ? pick(['#d8587a', '#e8c040', '#f0e8dc', '#c0483c'], Math.floor(u / 5.7)) : lw(u, v)));
      for (let i = 3; i < 60; i += 8) g.tree(i, 3 + (i % 3), 0, 8, pick(['#4f7f3c', '#5f8f46', '#3f6f38'], i));
      splay(g, 30, 10, 50, 6, -5, '#e4dfd2', 2);
      // Moorish pavilion with its bulbs
      g.solid(43, 6, 0, 13, 7, 15, { top: '#f0e6cc', left: (u, v) => { const x = Math.abs(((u - 43) % 3.25) - 1.62); return v > 13.6 ? '#d8a83c' : x < 1.1 && v < 9 + Math.sqrt(Math.max(0, 1.2 - x * x)) * 2.4 ? '#3f6a7a' : '#d8ccae'; }, right: '#f4ecd6' });
      g.turn(49.5, 9.5, 15, 13, (v) => (v < 9 ? 3.6 * Math.sqrt(Math.max(0, 1 - ((v - 3.4) / 6.4) ** 2)) : 0.4), '#3f8a7a', (az, v) => ((az * 12) % 1 < 0.2 || v > 9 ? '#e0b848' : null));
    }, (g, f) => {
      bigWheel(g, w, (f / 4) * (TAU / 12));
      for (let k = 0; k < 48; k++) {
        const a = (k / 48) * TAU;
        g.dot(30 + Math.cos(a) * 18.5, 11.1, 50 + Math.sin(a) * 18.5 * 2.45, -0.5, -0.5, 1, 1, (k + f) % 3 ? '#fff0b0' : '#ffb84a');
      }
      splay(g, 30, 10, 50, 6, 5, '#f4f0e4', 2);
      g.solid(21, 11, 0, 18, 3, 2, { top: planks('#a8865c', 3, true), left: '#8a2c30', right: '#b03a3c' });
      // festoon lights along the path
      for (let k = 0; k < 5; k++) {
        const i = 4 + k * 13;
        g.rod([i, 19.4, 0], [i, 19.4, 17], '#3a4a40', 1);
        if (k < 4) for (let q = 0; q <= 13; q++) {
          const z = 16.5 - Math.sin((q / 13) * Math.PI) * 4;
          g.dot(i + q, 19.4, z, 0, 0, 1, 1, pick(['#ffe08a', '#ff9a5a', '#a8e0a0', '#ff8aa8'], q + f));
        }
      }
      g.crowd(1, 14, 58, 5, 18, 157, 0, f);
    });
  },
  pier: () => {
    const cols = ['#d8483a', '#e8b030', '#3a88b8', '#4a9a5c', '#e07a34'];
    const deck = 11;
    const w: Wheel = { ci: 21, cj: 9, z: 61, r: 19.5, n: 20, d: 1.1, rim: '#d8404a', spoke: '#e8e4dc', truss: true, cab: (g, i, j, z, k) => {
      const c = pick(cols, k);
      g.dot(i, j, z, -3, 0.5, 6, 1, c);
      g.dot(i, j, z, -2.5, 0, 5, 0.5, shade(c, 1.2));
      for (const x of [-2.5, 2]) g.dot(i, j, z, x, 1.5, 0.5, 2, '#e8e4dc');
      g.dot(i, j, z, -2.5, 3.5, 5, 2.5, shade(c, 0.76));
      g.dot(i, j, z, 0, 3.5, 2.5, 2.5, c);
    } };
    const rail = (i: number) => deck + 11 + 8 * Math.sin(i / 4.2) + 5 * Math.sin(i / 2.3 + 1);
    return scene(60, 24, 4, 3, () => {}, (g, f) => {
      g.water(0, 0, 60, 24, f);
      for (let i = 2; i < 60; i += 4.6) for (const j of [18, 4]) g.rod([i, j, 0], [i, j, deck - 2], j > 10 ? '#5a4632' : '#3a2e24', 2);
      for (let k = 0; k < 13; k++) g.dot(2 + k * 4.6, 18, 0, -2.5, 0, 5, 0.5, '#d4ecf4');
      g.solid(0, 2, deck - 2, 60, 17, 2, { top: planks('#b09670', 3, true, 1), left: planks('#6a5238', 4), right: planks('#8a6c4a', 5) });
      g.wallX(60, 2, 19, deck, deck + 4, (u, v) => (v > deck + 3.2 || u % 1.8 < 0.35 ? '#e4e0d4' : null));
      splay(g, 21, 9, 61, 6.5, -5, '#dcd8ce', 2, deck);
      // steel coaster looping behind and beside the wheel
      for (let i = 33; i < 59; i += 1.3) {
        const z = rail(i);
        for (const j of [6, 14]) g.rod([i, j, deck], [i, j, z - (j > 10 ? 3 : 0)], j > 10 ? '#d8d2c6' : '#a8a296', 0.5);
      }
      for (const [j, d] of [[6, 0], [14, 3]]) for (let i = 33; i < 58.6; i += 0.25) {
        g.dot(i, j, rail(i) - d, 0, 0, 1, 1, '#e0b030');
        g.dot(i, j + 1.2, rail(i) - d, 0, 0, 1, 1, '#c4942a');
      }
      for (let k = 0; k < 4; k++) {
        const i = 38 + f * 3.4 + k * 1.8;
        g.dot(i, 14.6, rail(i) - 3, -2, -4, 4, 3.5, k ? '#c0342c' : '#e8d040');
        g.dot(i, 14.6, rail(i) - 3, -1, -5.5, 1.5, 1.5, '#d8a880');
      }
      bigWheel(g, w, (f / 4) * (TAU / 20));
      splay(g, 21, 9, 61, 6.5, 5, '#f4f0e6', 2, deck);
      for (const [i, c] of [[3, '#3a88b8'], [46, '#d8483a'], [52.5, '#e8b030']] as [number, string][]) {
        g.solid(i, 15, deck, 5, 3, 7, { top: c, left: (u, v) => (v > deck + 5.4 ? (Math.floor(u * 2) % 2 ? c : '#f4eee0') : v > deck + 2.4 && v < deck + 5 ? '#4a3a30' : '#e8dfc8'), right: '#f4ecd8' });
      }
      g.wallY(19, 0, 60, deck, deck + 4, (u, v) => (v > deck + 3.2 || u % 1.8 < 0.35 ? '#f0ece0' : null));
      g.crowd(1, 16, 44, 2.4, 13, 158, deck, f);
      for (const i of [11, 34]) g.palm(i, 17.6, deck, 24);
      for (let k = 0; k < 4; k++) g.dot(8 + k * 15, 21, 34 + (k % 3) * 9 + (f % 2), 0, 0, 3, 0.5, '#f4f4f0');
    });
  },
};
export const ferrisWheel = (p: Params): LandmarkSprite => (WHEELS[String(p.style ?? '')] ?? WHEELS.eye)();

// ---------------------------------------------------------------- clock towers

function bigBen(): LandmarkSprite {
  const c = '#d0b076';
  const i0 = 19;
  const j0 = 19;
  const S = 13;
  const gold = '#d8a838';
  /** Perpendicular Gothic panelling: thin buttress ribs, traceried lancets, string courses. */
  const shaft = (k: number, u0: number): Paint => {
    const base = shade(c, k);
    const [hi, lo, dk, wn] = [shade(c, k * 1.12), shade(c, k * 0.84), shade(c, k * 0.62), shade('#4a4236', k + 0.1)];
    return (u, v) => {
      const x = u - u0;
      const e = Math.min(x, S - x);
      const y = v % 24;
      if (y < 1.2) return hi;
      if (y < 2) return dk;
      if (e < 1.6) return e < 0.3 || Math.abs(e - 1.4) < 0.2 ? hi : (v % 6 < 1 ? lo : base);
      const s = ((x - 1.6) % 1.4) / 1.4;
      if (s < 0.2) return hi;
      if (s < 0.32) return dk;
      if (y > 20 && y < 23) return (Math.floor(x * 4) + Math.floor(v)) % 2 ? lo : hi;
      if (y > 5 && y < 18 - Math.abs(s - 0.66) * 8) return Math.abs(s - 0.66) < 0.24 ? wn : lo;
      return base;
    };
  };
  return scene(40, 40, 1, 1, (g) => {
    g.floor(0, 0, 0, 40, 40, setts('#a59f93', 2, 1.6));
    // the Palace of Westminster runs off behind the tower
    const wing = (i: number, j: number, a: number, b: number, h: number) => {
      const f = (k: number, u0: number): Paint => (u, v) => {
        const x = (u - u0) % 3.2;
        const y = v % 15;
        if (v > h - 1) return shade(c, k * 1.1);
        if (x < 0.6) return shade(c, x < 0.2 ? k * 1.14 : k * 0.9);
        if (y < 1) return shade(c, k * 1.08);
        if (y > 3 && y < 12 - Math.abs(x - 1.9) * 2) return Math.abs(x - 1.9) < 0.14 || Math.abs(y - 7) < 0.4 ? shade(c, k * 1.05) : Math.abs(x - 1.9) < 0.95 ? shade('#4a4c4c', k + 0.12) : shade(c, k * 0.82);
        return shade(c, k * ((Math.floor(u * 3) + Math.floor(v)) % 5 === 0 ? 0.92 : 1));
      };
      g.solid(i, j, 0, a, b, h, { top: '#6f746e', left: f(0.78, i), right: f(1, j) });
      g.gableX(i + 0.6, j + 1, h, a - 0.6, b - 2, b * 0.55, '#5f6a68', { tile: 'metal', gable: f(1, j) });
      for (let u = i + 0.2; u < i + a; u += 3.2) for (let y = 0; y < 7; y += 0.5) g.dot(u + 0.2, j + b, h, -0.75 + y * 0.08, -y - 0.5, 1.5 - y * 0.16, 0.5, shade(c, 0.95));
    };
    wing(0, 14, 19, 14, 46);
    wing(24, 0, 9, 20, 46);
    g.solid(i0 - 1, j0 - 1, 0, S + 2, S + 2, 5, masonry(c, 3, 2.5, 2));
    g.solid(i0, j0, 5, S, S, 153, { top: c, left: shaft(LEFT, i0), right: shaft(RIGHT + 0.03, j0) });
    // the corbelled clock stage
    for (let k = 0; k < 4; k++) g.solid(i0 - k * 0.3, j0 - k * 0.3, 156 + k * 1.5, S + k * 0.6, S + k * 0.6, 1.5, plain(k % 2 ? shade(c, 0.9) : '#e0c48c'));
    const o = 1.1;
    const face = (k: number, u0: number): Paint => (u, v) => {
      const x = u - u0 - S / 2;
      const y = (v - 176) / 2.45;
      const r = Math.hypot(x, y);
      if (r < 4.7) {
        // opal glass dial, gilt frame, Roman figures as ticks, twenty-five to eleven
        if (r > 4.35) return shade(gold, k + 0.1);
        const a = Math.atan2(y, x);
        const n = (((a / TAU) * 12 + 12.02) % 1 + 1) % 1;
        if (r > 3.4 && r < 4.1) return n < 0.2 || n > 0.86 ? '#26303c' : '#f4efde';
        const hand = (ang: number, len: number, w: number) => { const d = x * Math.cos(ang) + y * Math.sin(ang); return d > -0.6 && d < len && Math.abs(-x * Math.sin(ang) + y * Math.cos(ang)) < w; };
        if (hand(Math.PI * 0.5 + 0.92, 2.5, 0.34) || hand(Math.PI * 0.5 - 1.05, 3.7, 0.2)) return '#1f2a38';
        return r < 0.5 ? '#1f2a38' : Math.abs(r - 3.2) < 0.12 ? '#8a94a0' : shade('#f8f4e6', k > 0.9 ? 1 : 0.9);
      }
      if (Math.abs(x) < 5.4 && Math.abs(y) < 5.2) return (Math.floor(u * 3) + Math.floor(v * 0.8)) % 3 === 0 ? shade(gold, k) : shade('#4a4a3a', k + 0.1);
      if (Math.abs(x) > 6.2 || Math.abs(y) > 5.8) return (v % 5 < 0.6) ? shade(c, k * 0.8) : shade(c, k * 1.08);
      return shade(gold, k * 0.95);
    };
    g.solid(i0 - o, j0 - o, 162, S + 2 * o, S + 2 * o, 29, { top: shade(c, 1.05), left: face(0.8, i0), right: face(1.02, j0) });
    // belfry arcade
    const bel = (k: number, u0: number): Paint => (u, v) => { const x = (u - u0) % 1.9; return v > 206 ? shade(gold, k) : x > 0.5 && v > 193 && v < 204 - Math.abs(x - 1.2) * 4 ? '#2a261e' : shade(c, k * (x < 0.2 ? 1.14 : 1)); };
    g.solid(i0 - 0.4, j0 - 0.4, 191, S + 0.8, S + 0.8, 16, { top: c, left: bel(0.8, i0), right: bel(1.02, j0) });
    // cast-iron roof in two stages with the Ayrton light between
    const roof = (k: number): Paint => { const t = tiles(shade('#5a626c', k), 'slate', 3); return (u, v) => (v % 11 > 7 && v < 232 && (u % 3.2) > 1.2 && (u % 3.2) < 2.2 ? shade(gold, k) : t(u, 300 - v)); };
    g.spire(i0 - 0.8, j0 - 0.8, 207, S + 1.6, 25, roof(0.74), roof(1.02), 7.4);
    const li = i0 + S / 2 - 3.4;
    g.solid(li, li, 232, 6.8, 6.8, 9, { top: gold, left: (u, v) => (v > 239.6 || v < 233 ? shade(gold, 0.8) : u % 1.1 < 0.4 ? shade(c, 0.84) : '#3a3426'), right: (u, v) => (v > 239.6 || v < 233 ? gold : u % 1.1 < 0.4 ? c : '#4a4230') });
    g.spire(li - 0.5, li - 0.5, 241, 7.8, 21, roof(0.74), roof(1.02), 0.4);
    const m = i0 + S / 2;
    g.dot(m, m, 262, -0.5, -5, 1.5, 6, gold);
    g.dot(m, m, 266, -2, 0, 4.5, 0.5, gold);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let y = 0; y < 13; y += 0.5) g.dot(m + a * 7.4, m + b * 7.4, 191, -1.5 + y * 0.11, -y - 0.5, 3 - y * 0.22, 0.5, y > 9 ? gold : shade(c, y % 3 < 0.5 ? 0.7 : 0.98));
    // Parliament Street with a red bus and black cab
    g.floor(34.4, 0, 0.1, 5.6, 40, asphalt('#55575b'));
    g.crowd(2, 34, 30, 5, 10, 161, 0);
    g.solid(35.6, 24, 1, 3, 9, 13, { top: '#d8d4c8', left: (u, v) => (v < 2 ? '#1c1d20' : (v > 4 && v < 7) || (v > 9 && v < 12) ? '#3f5462' : '#98221c'), right: (u, v) => (v < 2 ? '#1c1d20' : ((v > 4 && v < 7) || (v > 9 && v < 12)) && u % 1.4 > 0.25 ? '#8fb0be' : v > 7.4 && v < 8.4 ? '#f0e4c0' : '#cc2e24') });
    for (const j of [4, 38]) g.lampPost(33.6, j, 0, 20);
  });
}
function izmirClock(): LandmarkSprite {
  const c = '#e8dcc0';
  const C = 20;
  /** Octagonal storey with horseshoe arches between slim columns. */
  const storey = (g: Brush, z: number, r: number, h: number, o: { arch?: number; clock?: boolean; n?: number } = {}) => {
    const n = o.n ?? 8;
    g.turn(C, C, z, h, () => r, c, (az, v) => {
      const s = (az * n + 0.5) % 1;
      const x = Math.abs(s - 0.5) * 2;
      if (v < 1 || v > h - 1.2) return '#f6eed8';
      if (v > h - 3) return Math.floor(az * 90) % 2 ? '#c4b48e' : '#f0e6cc';
      if (x > 0.86) return '#f6eed8';
      if (x > 0.78) return '#b8a884';
      const top = h * 0.62 + Math.sqrt(Math.max(0, 1 - (x / 0.62) ** 2)) * h * 0.16;
      if (o.clock && Math.floor(az * n + 0.5) % 2 === 1) {
        const d = Math.hypot(x * r * 0.9, (v - h * 0.5) / 2.45);
        return d < 1.5 ? (d > 1.2 ? '#c9a23a' : Math.abs(x) < 0.05 || (Math.abs(v - h * 0.5) < 0.6 && s > 0.5 && s < 0.62) ? '#22282e' : '#fbf8ee') : null;
      }
      if (x < 0.62 && v < top && v > 2) return x > 0.5 || v > top - 1.2 ? '#cdbd96' : x > 0.4 ? '#8a7a5c' : '#5a4e3a';
      return (Math.floor(az * 120) + Math.floor(v / 1.5)) % 4 === 0 ? '#dccfae' : null;
    });
    g.turn(C, C, z + h, 1.6, (v) => r + 0.5 + v * 0.35, '#f6eed8', undefined, '#efe4c8');
  };
  return scene(40, 40, 2, 2, (g) => {
    g.floor(0, 0, 0, 40, 40, (u, v) => {
      const r = Math.hypot(u - C, v - C);
      const a = Math.atan2(v - C, u - C);
      return r < 17.4 && r > 16.6 ? '#8a5a4a' : Math.abs(((a / TAU) * 16 + 16) % 1 - 0.5) < 0.06 && r < 17 ? '#b08a72' : setts('#c4b8a2', 1.8, 1.4)(u, v);
    });
    for (const [i, j] of [[4, 4], [36, 4], [4, 36]]) g.palm(i, j, 0, 40);
    for (let k = 0; k < 4; k++) g.turn(C, C, k * 1.8, 1.8, () => 12.4 - k * 1.2, k % 2 ? '#d8ccae' : '#e4d8ba', undefined, '#eee3c8');
    // four little şadırvans on the diagonals
    const kiosk = (a: number) => {
      const i = C + Math.cos(a) * 9.4;
      const j = C + Math.sin(a) * 9.4;
      g.turn(i, j, 7, 4, () => 2.4, c, undefined, '#7cc0d0');
      for (let k = 0; k < 6; k++) g.rod([i + Math.cos(k * 1.05) * 2, j + Math.sin(k * 1.05) * 2, 11], [i + Math.cos(k * 1.05) * 2, j + Math.sin(k * 1.05) * 2, 20], k < 3 ? '#efe4c8' : '#c4b48e', 1);
      g.turn(i, j, 20, 2.4, () => 2.6, '#f0e6cc', (az) => ((az * 14) % 1 < 0.5 ? '#d0c09a' : null));
      g.dome(i, j, 22.4, 2.7, 7, '#7d9aa0', { ribs: 8 });
      g.dot(i, j, 30, 0, -2, 0.5, 3, '#c9a23a');
    };
    const back = [Math.PI * 1.25, Math.PI * 0.75, Math.PI * 1.75];
    for (const a of back) kiosk(a);
    storey(g, 7, 6.6, 34, {});
    storey(g, 42.6, 5.4, 36);
    storey(g, 80.2, 4.6, 24, { clock: true });
    storey(g, 105.8, 4, 24);
    g.turn(C, C, 131.4, 9, () => 3.2, c, (az, v) => ((az * 12) % 1 < 0.45 && v > 1 && v < 7.4 ? '#5a4e3a' : null));
    g.dome(C, C, 140.4, 3.6, 12, '#8aa0a4', { ribs: 12 });
    g.dot(C, C, 152, -0.5, -6, 1, 7, '#c9a23a');
    g.dot(C, C, 159, -1.5, 0, 1, 2.5, '#c9a23a');
    g.dot(C, C, 160, -1, -0.5, 2, 0.5, '#c9a23a');
    g.dot(C, C, 157, -1, 0.5, 2, 0.5, '#c9a23a');
    kiosk(Math.PI * 0.25);
  }, (g, f) => {
    for (const a of [0.25, 0.75, 1.75]) {
      const i = C + Math.cos(a * Math.PI) * 9.4;
      const j = C + Math.sin(a * Math.PI) * 9.4;
      for (let y = 0; y < 5; y += 0.5) g.dot(i, j, 11 + y, 0, 0, 0.5, 0.5, (y * 2 + f) % 3 < 1 ? '#a8d8e8' : '#ffffff');
    }
    g.crowd(2, 32, 34, 7, 12, 162, 0, f);
    g.crowd(33, 6, 6, 24, 6, 163, 0, f);
    for (let k = 0; k < 9; k++) {
      // the pigeons of Konak
      const n = h2(k, 5);
      const up = (k + f) % 3 === 0 ? 5 : 0;
      g.dot(5 + (n % 28), 33 + ((n >>> 8) % 6), up, 0, -1, 1.5, 1, '#7a828a');
    }
  });
}
export const clockTower = (p: Params): LandmarkSprite => (p.style === 'bigben' ? bigBen() : izmirClock());

// ---------------------------------------------------------------- observation towers

const O = 18;
/** Ring of glass between two white rims: the usual pod. */
const pod = (g: Brush, z: number, h: number, r: number, c = '#e8e6e0', glass = '#4a6a7c', n = 40) => g.turn(O, O, z, h, () => r, c, (az, v) => (v < 0.8 || v > h - 0.8 ? null : (az * n) % 1 < 0.14 ? shade(c, 0.85) : Math.sin(az * 25) > 0.55 ? shade(glass, 1.5) : glass), shade(c, 0.96));
const mast = (g: Brush, z0: number, z1: number, w: number, a: string, b: string, seg = 6) => {
  for (let z = z0; z < z1; z += 0.5) {
    const t = (z - z0) / (z1 - z0);
    const ww = Math.max(0.5, Math.round(w * (1 - t * 0.75) * 2) / 2);
    const c = Math.floor((z - z0) / seg) % 2 ? b : a;
    g.dot(O, O, z, -ww / 2, -0.5, ww, 0.5, shade(c, 0.8));
    if (ww > 0.5) g.dot(O, O, z, 0, -0.5, ww / 2, 0.5, c);
  }
};
const OBS: Record<string, () => LandmarkSprite> = {
  ball: () => scene(36, 36, 2, 1, (g) => {
    plaza(g, 36, 36, { pave: '#b8b4aa', trees: 4.5, rim: 6 });
    // folded concrete pavilions at the foot
    for (let k = 0; k < 9; k++) {
      const a = 4 + (k % 2) * 3;
      g.solid(6 + k * 2.6, 24, 0, 2.6, 5, 7 + a, { top: k % 2 ? '#e8e6e0' : '#cfccc4', left: (u, v) => (v < 6 ? '#4f6874' : '#c4c1b8'), right: '#dedbd2' });
    }
    g.turn(O, O, 0, 8, (v) => 7.2 - v * 0.1, '#d8d5cc', (az, v) => (v < 5 && (az * 30) % 1 > 0.2 ? '#4f6874' : null), '#c9c6bc');
    g.turn(O, O, 0, 162, (v) => 2.1 + 3.4 * Math.max(0, 1 - v / 30) ** 2.2 - v * 0.0022, '#d4d0c6', (az, v) => (v % 12 < 0.5 ? '#bdb9ae' : h2(Math.floor(az * 9), Math.floor(v / 14), 2) % 5 === 0 ? '#c9c5ba' : null));
    // the faceted steel sphere with its band of windows
    g.ball(O, O, 172, 5.7, '#aeb8be', (az, v) => {
      const h = 5.7 * 2.45;
      const t = v / (2 * h);
      if (t > 0.4 && t < 0.5) return (az * 44) % 1 < 0.2 ? '#8a949a' : Math.sin(az * 19) > 0.5 ? '#6f8c9a' : '#2f4450';
      if (t > 0.54 && t < 0.6) return (az * 44) % 1 < 0.2 ? '#8a949a' : '#3a505c';
      const a = (az * 36) % 1;
      const b = (v / 2.2) % 1;
      return a < 0.12 || b < 0.2 ? '#8f9aa1' : Math.abs(a - b) < 0.14 ? '#cfd8dc' : null;
    });
    // the "Pope's revenge": a cross of sunlight
    for (let y = -8; y < 9; y += 0.5) g.dot(O, O, 180, 5, y, 0.5, 0.5, '#f8fbfc');
    for (let x = 1.5; x < 9; x += 0.5) g.dot(O, O, 180, x, (x - 5) * 0.2, 0.5, 0.5, '#f8fbfc');
    g.turn(O, O, 185, 6, (v) => 2 - v * 0.16, '#c4c8ca');
    mast(g, 191, 262, 3, '#e8e4dc', '#c8342c', 9);
  }, (g, f) => {
    g.crowd(3, 30, 30, 5, 11, 171, 0, f);
    beaconLight(g, O, O, 262, f);
  }),
  pearl: () => scene(36, 36, 2, 1, (g) => {
    plaza(g, 36, 36, { pave: '#b8b2a6', trees: 4.5, rim: 6 });
    const P = '#b03a68';
    const orb = (z: number, r: number, i = O, j = O) => g.ball(i, j, z, r, P, (az, v) => {
      const t = v / (r * 4.9);
      if (Math.abs(t - 0.5) < 0.07) return (az * 40) % 1 < 0.2 ? '#d8d4cc' : '#3a4452';
      return (az * 26 + Math.floor(v / 3) * 0.5) % 1 < 0.14 || v % 3 < 0.5 ? '#8f2c54' : h2(Math.floor(az * 26), Math.floor(v / 3), 3) % 7 === 0 ? '#e07a9c' : null;
    });
    g.turn(O, O, 0, 7, () => 12, '#cfcac0', (az, v) => (v < 5.4 && (az * 40) % 1 > 0.2 ? '#4f6874' : null), '#bdb7ab');
    const col = (a: number, r: number) => [O + Math.cos(a) * r, O + Math.sin(a) * r] as const;
    const legs = [Math.PI * 1.25, Math.PI * 0.58, Math.PI * 1.92];
    for (const a of legs) {
      const [i, j] = col(a, 11.5);
      const [p, q] = col(a, 2.4);
      g.rod([i, j, 7], [p, q, 62], '#a8a8a6', 4);
      g.rod([i + 0.3, j, 7], [p + 0.3, q, 62], '#e4e4e0', 2);
      orb(9, 1.6, i, j);
    }
    for (const a of legs) {
      const [i, j] = col(a, 3);
      g.turn(i, j, 7, 156, () => 1.5, '#d4d4d0', (_z, v) => (v % 9 < 0.5 ? '#b4b4b0' : null));
    }
    orb(66, 7.4);
    for (const z of [94, 108, 122, 136, 148]) for (const a of legs) {
      const [i, j] = col(a, 1.6);
      orb(z, 1.5, i, j);
    }
    orb(170, 5.2);
    g.turn(O, O, 180, 26, () => 1.4, '#d4d4d0');
    orb(207, 2.3);
    mast(g, 212, 264, 2.5, '#d8d8d4', '#b0b0ac', 9);
  }, (g, f) => {
    g.crowd(2, 30, 32, 5, 11, 172, 0, f);
    beaconLight(g, O, O, 264, f);
  }),
  canton: () => scene(36, 36, 2, 1, (g) => {
    plaza(g, 36, 36, { pave: '#b4b0a6', trees: 4.5, rim: 6 });
    g.solid(8, 8, 0, 20, 20, 5, { top: lawn(), left: '#8a8478', right: '#a8a194' });
    g.turn(O, O, 5, 208, () => 1.6, '#c4c0b6', (_a, v) => (v % 4 < 0.5 ? '#a49f94' : null));
  }, (g, f) => {
    // hyperboloid of straight inclined tubes, tight-waisted and twisted
    const H = 206;
    const rr = (t: number) => 3 + 5.6 * Math.abs(t - 0.62) ** 1.5 * (t < 0.62 ? 2 : 2.6);
    const at = (a: number, t: number): V3 => [O + Math.cos(a) * rr(t), O + Math.sin(a) * rr(t) * 0.86, 5 + H * t];
    const hue = (t: number, k: number) => pick(['#e0508a', '#e0803a', '#e8c040', '#5ab86a', '#3aa8c8', '#7a6ad0'], Math.floor(t * 6 + f * 0.5 + k * 0));
    const N = 24;
    for (const near of [false, true]) {
      if (near) for (const [z, h] of [[18, 16], [62, 20], [112, 14], [146, 18], [186, 24]]) g.turn(O, O, z, h, (v) => rr((z + v - 5) / H) * 0.72, '#5a6e7c', (az, v) => (v % 3.4 < 0.6 ? '#8a9aa4' : (az * 22) % 1 < 0.15 ? '#40505c' : Math.sin(az * 14 + v * 0.1) > 0.5 ? '#8fb0c0' : null));
      for (let k = 0; k < N; k++) for (let t = 0; t < 1; t += 0.5 / H) {
        const a = (k / N) * TAU + t * 1.75;
        if (Math.sin(a) + Math.cos(a) > 0 !== near) continue;
        const c = hue(t, k);
        g.dot(...at(a, t), 0, 0, near ? 1 : 0.5, 0.5, near ? (Math.cos(a) > 0 ? '#e8ecee' : '#a8b2ba') : shade(c, 0.6));
      }
      for (let q = 0; q < 46; q++) {
        const t = q / 46;
        for (let a = 0; a < TAU; a += 0.045) if (Math.sin(a) + Math.cos(a) > 0 === near) g.dot(...at(a, t + 0.02 * Math.sin(a + 1)), 0, 0, 0.5, 0.5, near ? (Math.floor(a * 24) % 3 === 0 ? hue(t, 0) : '#b8c2c8') : '#5f6870');
      }
    }
    g.turn(O, O, 211, 2, () => 5.4, '#d8dcde', undefined, '#a8aeb2');
    mast(g, 213, 264, 3, '#e4e4e0', '#c8463c', 11);
    g.crowd(2, 30, 32, 5, 11, 173, 0, f);
    beaconLight(g, O, O, 264, f);
  }),
  skytree: () => scene(36, 36, 2, 1, (g) => {
    plaza(g, 36, 36, { pave: '#b0aca4', trees: 4.5, rim: 5 });
    // Solamachi podium
    g.solid(5, 6, 0, 26, 9, 15, { top: '#b4b8ba', left: curtain('#6f8a98', 3, 4, 1.4), right: curtain('#94b0be', 4, 4, 1.4) });
    const c = '#c4d2dc';
    const R = curve([[0, 7.6], [40, 5.4], [90, 4.1], [140, 3.4], [190, 2.6], [214, 2.2]]);
    g.turn(O, O, 0, 212, (v) => R(v) * 0.6, '#8fa0ac', (_a, v) => (v % 5 < 0.5 ? '#73848f' : null));
    // diagrid of white tubes, denser with height
    g.turn(O, O, 0, 212, (v) => R(v), c, (az, v) => {
      const n = 14;
      const u = az * n;
      const y = v / (5 + 9 * (1 - v / 212));
      const a = ((u + y) % 1 + 1) % 1;
      const b = ((u - y) % 1 + 1) % 1;
      return a < 0.17 || b < 0.17 ? null : (u % 1) < 0.12 ? '#eef4f8' : v % 9 < 0.6 ? '#a8b8c4' : '#6f818e';
    });
    // Tembo deck and galleria: inverted cones of glass
    g.turn(O, O, 134, 12, (v) => 3.5 + v * 0.26, '#d8e2e8', (az, v) => (v % 4 < 1 ? null : (az * 48) % 1 < 0.16 ? '#c4d0d8' : Math.sin(az * 17) > 0.4 ? '#8fb4c8' : '#4a6a7e'), '#b8c4cc');
    g.turn(O, O, 178, 9, (v) => 2.9 + v * 0.17, '#d8e2e8', (az, v) => (v % 4 < 1 ? null : (az * 40) % 1 < 0.16 ? '#c4d0d8' : '#54788c'), '#b8c4cc');
    g.turn(O, O, 212, 18, () => 1.5, '#d0dae0', (az, v) => (v % 3 < 0.6 || (az * 8) % 1 < 0.2 ? null : '#8a9aa6'));
    mast(g, 230, 265, 2.5, '#dfe6ea', '#b8c4cc', 5);
  }, (g, f) => {
    g.crowd(2, 29, 32, 6, 12, 174, 0, f);
    beaconLight(g, O, O, 265, f);
  }),
  bayterek: () => scene(36, 36, 2, 1, (g) => {
    plaza(g, 36, 36, { pave: '#c4bfb4', trees: 4, rim: 7 });
    g.turn(O, O, 0, 5, () => 9.5, '#d8d4c8', (az, v) => (v > 1 && v < 4 && (az * 30) % 1 > 0.25 ? '#5a7480' : null), '#c9c4b8');
  }, (g, f) => {
    const H = curve([[0, 7.4], [16, 4.6], [50, 2.7], [100, 2.7], [130, 5], [152, 8.2], [172, 9.8], [190, 8.6], [206, 6.6]]);
    const rods = (near: boolean) => {
      for (let k = 0; k < 20; k++) {
        const a = (k / 20) * TAU + 0.1;
        if (Math.sin(a) + Math.cos(a) > 0 !== near) continue;
        for (let z = 5; z < 206; z += 0.5) g.dot(O + Math.cos(a) * H(z), O + Math.sin(a) * H(z), z, 0, 0, near ? 1.5 : 1, 0.5, near ? (Math.cos(a) > 0.2 ? '#f4f3ee' : '#b8b8b4') : '#8f908e');
      }
      for (const z of [18, 34, 50, 66, 82, 98, 116, 134, 150]) for (let a = 0; a < TAU; a += 0.06) if (Math.sin(a) + Math.cos(a) > 0 === near) g.dot(O + Math.cos(a) * H(z), O + Math.sin(a) * H(z), z, 0, 0, 0.5, 1, near ? '#dcdcd6' : '#8a8b89');
    };
    rods(false);
    g.turn(O, O, 5, 152, () => 1.6, '#a8b4b8', (_a, v) => (v % 6 < 0.6 ? '#8a969a' : null));
    g.ball(O, O, 178, 7.4, '#e0a82c', (az, v) => {
      const a = (az * 24 + Math.floor(v / 3.4) * 0.5) % 1;
      return v % 3.4 < 0.5 || a < 0.1 ? '#b8821c' : h2(Math.floor(az * 24), Math.floor(v / 3.4) + f, 3) % 9 === 0 ? '#fbe08a' : null;
    });
    rods(true);
    g.crowd(2, 29, 32, 6, 12, 175, 0, f);
  }),
  needle: () => scene(36, 36, 2, 1, (g) => {
    plaza(g, 36, 36, { pave: '#b4b0a6', trees: 5, rim: 7 });
    const c = '#ece8de';
    const H = curve([[0, 9], [40, 5.4], [90, 3], [130, 2.6], [170, 4], [196, 6.8]]);
    // three paired legs pinched at the waist, round a slim core
    const legs = [Math.PI * 1.3, Math.PI * 0.62, Math.PI * 1.95];
    const leg = (a: number) => {
      for (const d of [-0.16, 0.16]) for (let z = 0; z < 196; z += 0.5) {
        const r = H(z);
        const i = O + Math.cos(a + (d * 9) / (r + 3)) * r;
        const j = O + Math.sin(a + (d * 9) / (r + 3)) * r;
        g.dot(i, j, z, -1.5, -0.5, 1.5, 0.5, '#a8a49a');
        g.dot(i, j, z, 0, -0.5, 1.5, 0.5, c);
      }
    };
    leg(legs[0]);
    g.turn(O, O, 0, 196, () => 1.4, '#b8b8b2', (_a, v) => (v % 5 < 0.6 ? '#94948e' : null));
    g.turn(O, O, 44, 5, () => 6.2, c, (az, v) => (v > 1 && v < 4 && (az * 30) % 1 > 0.2 ? '#4f6874' : null), '#c9c5ba');
    leg(legs[1]);
    leg(legs[2]);
    // the saucer: sunburst fins under a white disc, glass, halo, gold roof
    g.turn(O, O, 192, 9, (v) => 3 + v * 0.95, '#d8d4ca', (az) => ((az * 48) % 1 < 0.35 ? '#8a867c' : null));
    g.turn(O, O, 201, 2.4, () => 12.6, '#f6f3ea', undefined, '#e4e0d4');
    pod(g, 203.4, 7, 9.6, '#f0ece2');
    g.turn(O, O, 210.4, 1.6, () => 11, '#f6f3ea', undefined, '#e4e0d4');
    pod(g, 212, 4.6, 8.4, '#f0ece2');
    g.turn(O, O, 216.6, 9, (v) => 8.8 * (1 - v / 10) ** 1.3, '#d8923a', (az) => ((az * 24) % 1 < 0.14 ? '#b06c22' : null));
    g.turn(O, O, 224, 10, (v) => 1.6 - v * 0.08, '#ece8de');
    mast(g, 234, 262, 1.5, '#ece8de', '#ece8de');
  }, (g, f) => {
    g.crowd(2, 29, 32, 6, 12, 176, 0, f);
    beaconLight(g, O, O, 262, f);
  }),
  namsan: () => scene(36, 36, 2, 1, (g) => {
    // N Seoul Tower on wooded Namsan
    const zf = (i: number, j: number) => 62 * Math.max(0, 1 - Math.hypot((i - O) / 20, (j - O) / 20) ** 1.7) + noise(i / 4, j / 4, 3) * 2.5;
    g.terrain(0, 0, 36, 36, (i, j) => Math.max(0, zf(i, j)), (i, j, _z, s) => (s > 0.75 ? '#8a8068' : h2(Math.floor(i * 2), Math.floor(j * 2), 3) % 3 ? '#528a3c' : '#62a046'));
    const T: [number, number, number][] = [];
    for (let k = 0; k < 190; k++) {
      const n = h2(k, 41);
      T.push([1 + (n % 340) / 10, 1 + ((n >>> 10) % 340) / 10, n >>> 20]);
    }
    T.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
    const wood = (near: boolean) => {
      for (const [i, j, n] of T) if (Math.hypot(i - O, j - O) > 6.4 && i + j > 2 * O === near) g.tree(i, j, zf(i, j), 2.6 + (n % 4) * 0.4, pick(['#4a7a3a', '#5f8f46', '#3f6a34', '#c08a3a', '#7a9a48'], n >> 2));
    };
    wood(false);
    const z0 = 58;
    g.turn(O, O, z0, 4, () => 6.4, '#c4beb0', undefined, '#b8b1a2');
    g.turn(O, O, z0 + 4, 9, () => 4.8, '#d8d4c8', (az, v) => (v > 2 && v < 7 && (az * 26) % 1 > 0.2 ? '#4f6874' : null), '#b8b4a8');
    g.turn(O, O, z0 + 13, 76, () => 1.7, '#dedad0', (_a, v) => (v % 12 < 0.5 ? '#bfbbb0' : null));
    g.turn(O, O, z0 + 80, 8, (v) => 1.8 + v * 0.4, '#cfcbc0');
    pod(g, z0 + 88, 8, 5.4);
    pod(g, z0 + 96, 6, 4.6);
    g.turn(O, O, z0 + 102, 4, () => 5, '#d8d4c8', undefined, '#a8a498');
    pod(g, z0 + 106, 5, 3.4);
    g.turn(O, O, z0 + 111, 24, () => 1.3, '#d8d4ca', (az, v) => (v % 4 < 0.6 || (az * 8) % 1 < 0.2 ? null : '#8a8a86'));
    mast(g, z0 + 135, 258, 2.5, '#e4e0d8', '#c8463c', 9);
    wood(true);
  }, (g, f) => {
    // cable car to the summit
    g.rod([36, 30, 14], [23, 21, 66], '#3a3e42', 0.5);
    const t = f ? 0.42 : 0.36;
    g.dot(36 - 13 * t, 30 - 9 * t, 14 + 52 * t, -3, 1, 6, 5, '#c8463c');
    g.dot(36 - 13 * t, 30 - 9 * t, 14 + 52 * t, -2.5, 2, 5, 2, '#8fb0be');
    beaconLight(g, O, O, 258, f);
  }),
  cn: () => scene(36, 36, 2, 1, (g) => {
    plaza(g, 36, 36, { pave: '#b0aca2', trees: 4.5, rim: 6 });
    const c = '#cfcabd';
    // hexagonal core with three tapering fins
    const F = curve([[0, 9.2], [30, 6.4], [80, 4], [130, 2.6], [160, 1.9]]);
    const fins = [Math.PI * 1.25, Math.PI * 0.58, Math.PI * 1.92];
    const fin = (a: number, lit: number) => {
      for (let z = 0; z < 164; z += 0.5) {
        const r = F(z);
        const w = 1.6 - z * 0.005;
        for (let q = 1; q < r; q += 0.2) g.dot(O + Math.cos(a) * q, O + Math.sin(a) * q, z, -w, 0, 2 * w, 1, z % 11 < 0.5 ? shade(c, lit * 0.9) : shade(c, lit));
        g.dot(O + Math.cos(a) * r, O + Math.sin(a) * r, z, -w, 0, 2 * w, 1, shade(c, lit * 1.08));
      }
    };
    fin(fins[0], 0.7);
    g.turn(O, O, 0, 164, (v) => 2.4 - v * 0.004, c, (_a, v) => (v % 11 < 0.5 ? shade(c, 0.86) : null));
    fin(fins[2], 1.02);
    fin(fins[1], 0.8);
    for (let z = 4; z < 160; z += 0.5) g.dot(O + 1.2, O + 1.2, z, 0, 0, 1.5, 0.5, z % 3 < 1 ? '#6f8896' : '#4a5e6a');
    // SkyPod: the white radome under decks of glass
    g.turn(O, O, 160, 7, (v) => 2.6 + 4 * Math.sin((v / 7) * 1.57), '#ece8de');
    g.turn(O, O, 167, 6, (v) => 6.8 - Math.max(0, v - 4) * 0.2, '#f2efe6');
    pod(g, 173, 7, 7.2, '#dcd8cc', '#34444e');
    pod(g, 180, 5, 6.4, '#dcd8cc', '#34444e');
    g.turn(O, O, 185, 4, () => 4.4, '#c8463c', (az, v) => (v < 2 ? '#dcd8cc' : (az * 20) % 1 < 0.2 ? '#a8342c' : null), '#b8b4a8');
    g.turn(O, O, 189, 22, (v) => 1.7 - v * 0.02, c);
    pod(g, 208, 5, 2.8, '#dcd8cc', '#34444e', 20);
    mast(g, 213, 265, 3, '#ece8e0', '#c8342c', 8);
  }, (g, f) => {
    g.crowd(2, 29, 32, 6, 12, 177, 0, f);
    beaconLight(g, O, O, 265, f);
  }),
  sky: () => scene(36, 36, 2, 1, (g) => {
    plaza(g, 36, 36, { pave: '#b0aca2', trees: 4.5, rim: 5 });
    g.solid(4, 4, 0, 27, 12, 20, { top: '#a8aeb2', left: curtain('#6a8492', 3, 4, 1.4), right: curtain('#90acba', 4, 4, 1.4) });
    for (const a of [Math.PI * 0.5, 0, Math.PI, Math.PI * 1.5]) g.rod([O + Math.cos(a) * 7, O + Math.sin(a) * 7, 0], [O + Math.cos(a) * 1.8, O + Math.sin(a) * 1.8, 40], '#b4b8ba', 3);
    g.turn(O, O, 0, 156, (v) => 2.5 + 1 * Math.max(0, 1 - v / 34), '#cfd2d2', (_a, v) => (v % 13 < 0.5 ? '#b0b4b4' : null));
    g.turn(O, O, 148, 10, (v) => 2.6 + v * 0.36, '#bcc2c4');
    pod(g, 158, 7, 6.2, '#d4d8d8', '#2f4654');
    pod(g, 165, 7, 6.8, '#d4d8d8', '#2f4654');
    pod(g, 172, 6, 5.8, '#d4d8d8', '#2f4654');
    g.turn(O, O, 178, 5, (v) => 5 - v * 0.5, '#c4c8c8', (az) => ((az * 24) % 1 < 0.15 ? '#a0a6a6' : null));
    pod(g, 183, 5, 2.6, '#d4d8d8', '#2f4654', 18);
    g.turn(O, O, 188, 28, (v) => 1.6 - v * 0.03, '#d8dada', (az, v) => (v % 4 < 0.6 || (az * 8) % 1 < 0.2 ? null : '#94999a'));
    mast(g, 216, 265, 2, '#e4e6e6', '#c4c8c8', 7);
  }, (g, f) => {
    g.crowd(2, 29, 32, 6, 12, 178, 0, f);
    beaconLight(g, O, O, 265, f);
  }),
};
export const obsTower = (p: Params): LandmarkSprite => (OBS[p.hill ? 'namsan' : String(p.style ?? '')] ?? OBS.needle)();

// ---------------------------------------------------------------- lighthouses

/** Gallery, glazed lantern with its lens, domed cap. */
function lantern(g: Brush, i: number, j: number, z: number, r: number, cap: string, f: number) {
  g.turn(i, j, z, 1.4, () => r + 1, '#3a3e42', undefined, '#5a5e62');
  g.turn(i, j, z + 1.4, 3, () => r + 0.9, '#d8d4ca', (az, v) => (v > 2.4 || (az * 18) % 1 < 0.2 ? null : ''));
  g.turn(i, j, z + 1.4, 8, () => r * 0.8, '#f4dc8a', (az, v) => ((az * 10) % 1 < 0.16 || v > 7.2 || Math.abs(v - 4) < 0.3 ? '#3a3e42' : (Math.floor(v) + f) % 2 ? '#fff4c0' : '#f0c85a'));
  g.dome(i, j, z + 9.4, r * 0.95, 5, cap, { ribs: 8 });
  g.dot(i, j, z + 14, 0, -3, 0.5, 4, '#2a2c2e');
}
const cape = (): LandmarkSprite => {
  const zf = (i: number, j: number) => {
    // a ridge running back inland, sheer on the sea side, gullies down the flanks
    const t = Math.max(0, Math.min(1, (i + j - 14) / 24));
    const d = Math.hypot((i - 7 - 12 * t) / 17, (j - 7 - 12 * t) / 17) * (1 + 0.32 * noise(Math.atan2(j - 19, i - 19) * 2.6, 1, 6));
    const r = Math.max(0, 1 - d ** 1.35);
    return r > 0 ? (72 + 18 * t) * r ** 0.72 + noise(i / 3.4, j / 3.4, 6) * 8 + noise(i / 1.3, j / 1.3, 8) * 3 : -4;
  };
  return scene(44, 44, 2, 2, () => {}, (g, f) => {
    g.water(0, 0, 44, 44, f);
    g.terrain(1, 1, 42, 42, (i, j) => zf(i, j), (i, j, z, s) => {
      const n = h2(Math.floor(i * 2), Math.floor(j * 2), 3) % 8;
      if (z < 0) return '';
      if (z < 4) return n < 4 ? '#dcecf0' : '#6a6458';
      if (s > 0.8) return Math.floor(z / 6 + noise(i / 3, j / 3, 2)) % 2 ? '#9a8a72' : '#83745f';
      if (s > 0.5) return n < 4 ? '#8f8068' : '#6f7a4a';
      return n < 3 ? '#5f7440' : n < 6 ? '#74884a' : '#8c9458';
    });
    // the zigzag path with its walls
    for (let k = 0; k < 4; k++) for (let q = 0; q <= 60; q++) {
      const t = (k + q / 60) / 4;
      const i = 21 + t * 10 + (k % 2 ? 5 - q / 6 : q / 6 - 5) * (0.4 + t * 0.5);
      const j = 21 + t * 10 - (k % 2 ? 5 - q / 6 : q / 6 - 5) * (0.4 + t * 0.5);
      if (zf(i, j) > 26) g.dot(i, j, zf(i, j), 0, -0.5, 1.5, 1, '#d8caa8');
    }
    const z = zf(19, 19) - 2;
    g.solid(14.6, 14.4, z - 3, 4, 3.6, 9, rendered('#ece6d8', 3));
    g.gableX(14.6, 14.4, z + 6, 4, 3.6, 3, '#a83c30');
    g.turn(19, 19, z - 3, 26, (v) => 2.5 - v * 0.018, '#f4f0e6', (az, v) => (Math.abs(((az - 0.25) * 15) - 0.4) < 0.4 && v % 10 > 5 && v % 10 < 8 ? '#3a4a54' : v < 4 ? '#d4cdbd' : null));
    lantern(g, 19, 19, z + 23, 2.4, '#b83a30', f);
    for (let k = 0; k < 14; k++) {
      // surf at the foot of the cliff
      const a = 0.1 + k * 0.12;
      const i = 19 + Math.cos(a) * (18.4 + ((k + f) % 2) * 0.7);
      const j = 19 + Math.sin(a) * (20.4 + ((k + f) % 2) * 0.7);
      if (i < 43 && j < 43) g.dot(i, j, 0, -3, 0, 6, 1, '#e8f4f8');
    }
    for (let k = 0; k < 5; k++) g.dot(6 + k * 8, 30 - k * 4, 60 + (k % 3) * 12 + f, 0, 0, 3, 0.5, '#f4f4f0');
  });
};
const ushuaia = (): LandmarkSprite => {
  const zf = (i: number, j: number) => {
    const a = Math.hypot((i - 21) / 14.5, (j - 21) / 12.5) + noise(i / 4, j / 4, 9) * 0.16;
    const b = Math.hypot((i - 36) / 5, (j - 33) / 4);
    return Math.max(a < 1 ? 17 * (1 - a) ** 0.45 + noise(i / 1.6, j / 1.6, 5) * 2.4 : -3, b < 1 ? 7 * (1 - b) ** 0.5 : -3);
  };
  return scene(44, 44, 2, 2, () => {}, (g, f) => {
    g.water(0, 0, 44, 44, f);
    g.terrain(4, 5, 38, 34, zf, (i, j, z, s) => {
      const n = h2(Math.floor(i * 2), Math.floor(j * 2), 3) % 9;
      if (z < 0) return '';
      if (z < 2) return n < 3 ? '#e0ecee' : '#3e403e';
      return s > 0.6 ? (n < 4 ? '#4a4a48' : '#5c5c58') : n < 2 ? '#dcd8cc' : n < 4 ? '#8a8878' : n < 6 ? '#7a7452' : '#64645e';
    });
    const z = 15;
    g.turn(21, 20, z, 4, () => 4.2, '#8a8680', (az, v) => (v % 2 < 0.4 || (az * 20) % 1 < 0.1 ? '#6a6660' : null), '#a09c94');
    g.turn(21, 20, z + 4, 58, (v) => 3.6 - v * 0.022, '#c8362c', (az, v) => {
      const w = v > 19 && v < 39;
      if (Math.abs((az - 0.25) * 22 - 0.4) < 0.7 && v < 7) return '#2a2c30';
      if (Math.abs((az - 0.25) * 22 - 0.4) < 0.4 && v % 16 > 10 && v % 16 < 13) return '#2a2c30';
      const b = v % 2 < 0.4 || (az * 24 + (Math.floor(v / 2) % 2) * 0.5) % 1 < 0.08;
      return w ? (b ? '#d8d4c8' : '#f4f0e6') : b ? '#a82a22' : null;
    });
    lantern(g, 21, 20, z + 62, 3, '#2a2c30', f);
    for (let k = 0; k < 44; k++) {
      // cormorants on the ledges
      const n = h2(k, 19);
      const i = 9 + (n % 240) / 10;
      const j = 11 + ((n >>> 9) % 200) / 10;
      const h = zf(i, j);
      if (h < 4 || Math.hypot(i - 21, j - 20) < 5) continue;
      g.dot(i, j, h, 0, -3, 1.5, 3, '#1c1e20');
      g.dot(i, j, h, 0.5, -2.5, 1, 2, '#f0eee6');
      g.dot(i, j, h, 0.5, -4, 1, 1, '#1c1e20');
    }
    for (const [i, j] of [[27, 30], [31, 26], [22, 32], [36, 33], [12, 27]]) {
      // sea lions hauled out
      const h = zf(i, j);
      g.dot(i, j, h, -4, -2.5, 7, 2.5, '#7a5436');
      g.dot(i, j, h, -3, -3, 5, 0.5, '#a07450');
      g.dot(i, j, h, 2, -5.5, 2.5, 4, '#8a6040');
      g.dot(i, j, h, 3.5, -5.5, 1.5, 1, '#3a2a1e');
    }
    for (let k = 0; k < 4; k++) g.dot(8 + k * 9, 12 + k * 3, 60 + (k % 3) * 14 + f, 0, 0, 3, 0.5, '#e8ecec');
  }, true);
};
export const beacon = (p: Params): LandmarkSprite => (p.style === 'cape' ? cape() : ushuaia());

// ---------------------------------------------------------------- columns

const nelson = (): LandmarkSprite => scene(36, 36, 1, 1, (g) => {
  const c = '#b8b2a4';
  g.floor(0, 0, 0, 36, 36, setts('#aaa598', 3, 2.4));
  for (const [i, j] of [[4, 6], [31, 5]]) {
    g.turn(i, j, 0, 3, () => 4, c, undefined, '#5aa0b4');
    for (let y = 0; y < 10; y += 0.5) g.dot(i, j, 3 + y, -0.5 - y * 0.05, 0, 1 + y * 0.1, 0.5, '#e8f6fa');
  }
  for (let k = 0; k < 3; k++) g.solid(7 + k, 7 + k, k * 2, 22 - 2 * k, 22 - 2 * k, 2, masonry(c, k, 2, 3));
  const lion = (i: number, j: number) => {
    g.solid(i - 3, j - 2, 0, 7, 4, 8, masonry('#c4beb0', 5, 3, 2));
    const b = '#4a4a42';
    const at: V3 = [i, j, 8];
    g.dot(...at, -7, -5.5, 12, 4.5, b);
    g.dot(...at, -6, -6, 10, 1, '#7a7a6c');
    g.dot(...at, -7.5, -4, 4, 4, shade(b, 0.8));
    g.dot(...at, 3, -11, 6, 8, shade(b, 0.8));
    g.dot(...at, 5, -10.5, 4.5, 6, '#5f5f54');
    g.dot(...at, 6, -11.5, 3, 1, '#7a7a6c');
    g.dot(...at, 8, -8, 2.5, 2.5, '#6a6a5e');
    g.dot(...at, 5, -1.5, 6, 1.5, '#5f5f54');
  };
  lion(9.4, 9.4);
  lion(27, 8.6);
  // granite pedestal with cast bronze reliefs
  const ped = (k: number, u0: number): Paint => { const a = ashlar(shade(c, k), 4, 4, 2.4); return (u, v) => { const x = u - u0; return x > 2 && x < 8 && v > 13 && v < 30 ? (x < 2.4 || x > 7.6 || v < 14 || v > 29 ? shade('#5a5a4c', k) : h2(Math.floor(u * 2.4), Math.floor(v / 2.2), 7) % 3 ? shade('#6a6654', k) : shade('#8f8a70', k)) : v > 35 ? shade(c, k * 1.1) : a(u, v); }; };
  g.solid(13, 13, 6, 10, 10, 31, { top: c, left: ped(LEFT, 13), right: ped(RIGHT, 13) });
  g.solid(14, 14, 37, 8, 8, 5, masonry(c, 6, 2.5, 2));
  g.solid(12.4, 12.4, 36, 11.2, 11.2, 1.4, plain('#c9c3b5'));
  g.turn(18, 18, 42, 4, (v) => 3.4 - v * 0.2, '#c4beb0');
  g.turn(18, 18, 46, 152, (v) => 2.7 - (v / 152) * 0.4, c, (az, v) => ((az * 20) % 1 < 0.3 ? '#8f897c' : v % 11 < 0.5 ? '#a39d90' : null));
  // bronze Corinthian capital
  g.turn(18, 18, 198, 11, (v) => 2.3 + v * 0.12 + (v > 8 ? 0.5 : 0), '#5a5a48', (az, v) => ((az * 16 + Math.floor(v / 4) * 0.5) % 1 < 0.42 ? '#8a8668' : null));
  g.solid(14.6, 14.6, 209, 6.8, 6.8, 2.4, plain('#9a9484'));
  g.turn(18, 18, 211.4, 7, () => 1.7, c);
  g.statue(18, 18, 218.4, 24, '#b0aa9a', 'none');
  g.dot(18, 18, 242, -3.5, -0.5, 7, 1.5, '#4f4c44');
  g.dot(18, 18, 243, -1.5, -1.5, 3.5, 2, '#5f5c52');
  g.dot(18, 18, 219, 3, -11, 0.5, 11, '#6a665a');
  lion(9.4, 27);
  lion(27, 27);
  g.crowd(1, 31, 34, 4, 14, 181, 0);
  for (let k = 0; k < 14; k++) g.dot(3 + (h2(k, 3) % 30), 31 + (h2(k, 4) % 4), 0, 0, -1, 1.5, 1, '#6f767c');
});
const obelisco = (): LandmarkSprite => scene(36, 36, 1, 1, (g) => {
  const w = '#ece8de';
  g.floor(0, 0, 0, 36, 36, (u, v) => {
    const r = Math.hypot(u - 18, v - 18);
    if (r > 17.4) return (r - 17.4) % 6 < 0.3 ? '#dcd8cc' : asphalt('#5a5c60')(u, v);
    if (r > 16) return '#c4bdae';
    if (Math.abs(u - 18) < 2 || Math.abs(v - 18) < 2) return setts('#cfc7b6', 1.6, 1.2)(u, v);
    return lawn()(u, v);
  });
  for (const [i, j] of [[6, 6], [30, 6], [6, 13]]) g.tree(i, j, 0, 4.4, '#8a6aa8');
  const face = (k: number): Paint => { const a = ashlar(shade(w, k), 3, 9, 3); return (u, v) => (v < 22 && Math.abs(u - 5) < 1 && v < 18 ? (Math.abs(u - 5) < 0.75 && v < 17 ? '#4a4c4c' : shade(w, k * 0.8)) : a(u, v)); };
  g.solid(11.4, 11.4, 0, 13.2, 13.2, 4, masonry('#d8d2c4', 3, 2, 3));
  g.spire(13, 13, 4, 10, 224, face(0.76), face(0.98), 6);
  for (const s of ['y', 'x'] as const) for (const q of [-1, 0, 1]) (s === 'y' ? g.wallY : g.wallX)(21.2, 18 + q * 1.5 - 0.4, 18 + q * 1.5 + 0.4, 214, 221, () => '#4a5054');
  g.spire(15, 15, 228, 6, 24, () => shade(w, 0.8), () => shade(w, 1.03));
  g.dot(18, 18, 252, 0, -4, 0.5, 5, '#8a8e90');
  // the hedge letters B A on the lawn
  for (const [t, i] of [['B', 7], ['A', 24]] as [string, number][]) {
    const l = letters(t, 5, 13, () => null, '#3f7a34');
    for (let z = 0; z < 3; z += 0.5) g.plane([i, 23, z], [5, 0, 0], [0, 6.5, 0], 5, 13, (u, v) => (l(u, 13 - v) ? (z > 2 ? (h2(Math.floor(u * 4), Math.floor(v * 2)) % 3 ? '#5a9a48' : '#6fae58') : '#35662c') : null));
  }
  g.tree(30, 14, 0, 4.4, '#8a6aa8');
  g.crowd(16, 26, 4, 9, 5, 182, 0);
  g.car(3, 32.4, '#1f2328', 7, true, 0.1);
  g.dot(8, 36, 0, -6, -6.5, 6, 1, '#e8c030');
  g.car(26, 32.4, '#e4e2dc', 7, true, 0.1);
});
const equator = (): LandmarkSprite => scene(36, 36, 1, 1, (g) => {
  const c = '#b89a6c';
  g.floor(0, 0, 0, 36, 36, (u, v) => (Math.abs(v - 18) < 0.8 ? '#e8c030' : Math.abs(v - 18) < 1.2 ? '#a8432c' : setts('#c4b496', 2, 1.6)(u, v)));
  g.solid(6, 6, 0, 24, 24, 4, { top: (u, v) => (Math.abs(v - 18) < 0.8 ? '#e8c030' : setts('#cdbd9e', 2, 1.6)(u, v)), left: ashlar(shade(c, 0.7), 3, 2, 2), right: ashlar(shade(c, 0.9), 4, 2, 2) });
  const f = (k: number, t: string, flip = false): Paint => {
    const a = ashlar(shade(c, k), 5, 5, 2.6);
    const l = letters(t, 7, 16, () => null, '#33261a', flip);
    return (u, v) => (Math.abs(u - 8) < 1.1 && v < 17 ? (Math.abs(u - 8) < 0.85 && v < 16 ? '#2f2a24' : shade(c, k * 1.2)) : v > 82 && v < 98 && u > 4.5 && u < 11.5 ? l(u - 4.5, v - 82) ?? a(u, v) : Math.abs(u - 8) < 0.4 && v > 30 && v < 78 ? shade('#4a4234', 1) : a(u, v));
  };
  g.spire(10, 10, 4, 16, 102, f(0.74, 'S'), f(0.98, 'E', true), 10.4);
  g.solid(12.2, 12.2, 106, 11.6, 11.6, 3, masonry('#cbb184', 6, 3, 3));
  g.turn(18, 18, 109, 5, () => 2.4, c);
  g.ball(18, 18, 124, 5, '#3f78a4', (az, v) => {
    const t = v / 24.5;
    if (Math.abs(t - 0.5) < 0.03) return '#e8c030';
    return noise(az * 9 + 3, v / 5, 4) > 0.12 ? (t > 0.86 || t < 0.1 ? '#e8ece8' : noise(az * 20, v / 3, 6) > 0 ? '#6f9a50' : '#a89a5c') : t > 0.93 ? '#e8ece8' : null;
  });
  for (const [i, j] of [[33, 3], [3, 33], [33, 30]]) g.tree(i, j, 0, 4, '#5f8c46');
  for (const i of [9, 26]) g.statue(i, 30.6, 4, 9, '#8a7a5c');
  g.crowd(2, 31, 32, 4, 13, 183, 0);
});
export const column = (p: Params): LandmarkSprite => (p.style === 'nelson' ? nelson() : p.style === 'obelisk' ? obelisco() : equator());
