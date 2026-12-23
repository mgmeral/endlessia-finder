/**
 * Skyscrapers and skylines on a city corner: real slenderness, setbacks and curtain walls.
 */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { h2 } from '../raster';
import {
  LEFT, RIGHT, ashlar, curtain, curve, glazed, nearSides, noise, pick, plain, roofTop, scene, shade,
  type Brush, type Paint,
} from './urban-kit';
import { asphalt, block, setts } from './urban-street';

const A = 56;
const TAXI = '#e8b830';
type Ground = { road?: string; cars?: string[]; trees?: string; kerb?: number };
/** Street corner: pavement round the tower, a road along each near side. */
function corner(g: Brush, o: Ground = {}) {
  const e = o.kerb ?? 45;
  const pv = setts('#b4aea2', 2, 1.6);
  const rd = asphalt(o.road ?? '#54565a');
  g.floor(0, 0, 0, A, A, (u, v) => {
    if (u < e && v < e) return u > e - 0.6 || v > e - 0.6 ? '#d0cabd' : pv(u, v);
    if (u > e && v > e) return rd(u, v);
    // zebra at the corner, dashed centre line
    const [t, w] = u > e ? [v, u - e] : [u, v - e];
    if (t > e - 4 && t < e - 0.6 && w % 1.8 < 0.9) return '#e4e0d4';
    if (Math.abs(w - (A - e) / 2) < 0.2 && t % 5 < 2.6 && t < e - 5) return '#e4dfce';
    return rd(u, v);
  });
}
const traffic = (g: Brush, f: number, cars: string[], e = 45) => {
  for (let k = 0; k < 3; k++) g.car((k * 18 + f * 2) % 40, e + 5.6, pick(cars, k), 7, true, 0.1);
  g.crowd(2, e - 3.4, 38, 2.6, 13, 191, 0, f);
  g.crowd(e - 3, 4, 2.4, 34, 9, 192, 0, f);
};
/** Limestone piers with dark window strips and spandrels between: the New York setback style. */
const piers = (c: string, k: number, o: { bay?: number; floor?: number; stone?: number; glass?: string; span?: string } = {}): Paint => {
  const bay = o.bay ?? 1.5;
  const fl = o.floor ?? 3;
  const [hi, mid, lo] = [shade(c, k * 1.08), shade(c, k), shade(c, k * 0.84)];
  const gl = [shade(o.glass ?? '#46525e', k + 0.05), shade(o.glass ?? '#46525e', k * 0.75), shade(o.glass ?? '#46525e', k * 1.5)];
  const sp = shade(o.span ?? c, k * 0.72);
  return (u, v) => {
    const n = Math.floor(u / bay);
    const x = u - n * bay;
    const st = o.stone ?? 0.55;
    if (x < 0.25) return hi;
    if (x < st * bay) return h2(n, Math.floor(v / 7), 3) % 6 === 0 ? lo : mid;
    if (x < st * bay + 0.25) return lo;
    const y = v % fl;
    if (y < 1) return sp;
    const h = h2(n, Math.floor(v / fl), 5) % 9;
    return h === 0 ? '#e8cf8a' : gl[h < 3 ? 1 : h > 7 ? 2 : 0];
  };
};
/** Stone box with piers, light coping and a flat roof. */
function mass(g: Brush, ci: number, cj: number, z: number, a: number, b: number, h: number, c: string, o: Parameters<typeof piers>[2] & { top?: string } = {}) {
  const l = piers(c, LEFT, o);
  const r = piers(c, RIGHT + 0.03, o);
  const t = z + h;
  g.solid(ci - a / 2, cj - b / 2, z, a, b, h, { top: o.top ?? shade(c, 0.86), left: (u, v) => (v > t - 1.4 ? shade(c, LEFT * 1.12) : v > t - 2 ? shade(c, LEFT * 0.8) : l(u, v)), right: (u, v) => (v > t - 1.4 ? shade(c, 1.08) : v > t - 2 ? shade(c, 0.8) : r(u, v)) });
}
const light = (g: Brush, i: number, j: number, z: number, f: number) => g.dot(i, j, z, -1, -1.5, 2, 2, f % 2 ? '#ff5a4a' : '#8a2018');
/** Plain neighbours that give the scale; drawn behind the tower. */
const neighbours = (g: Brush, seed: number, walls: string[], l: [number, number, number, number, number][]) => l.forEach(([i, j, w, d, h], k) => block(g, { i, j, w, d, h, wall: pick(walls, k + seed), mat: k % 2 ? 'brick' : 'stone', win: { h: 4.5, w: 0.5, pitch: 2, floor: 7 }, ground: 10, cornice: '#d8ccb4', roof: 'flat', seed: seed + k * 3 }));

// ---------------------------------------------------------------- New York and Chicago

const empire = (): LandmarkSprite => scene(A, A, 2, 1, (g) => {
  const c = '#cfc4b0';
  const C = 24;
  corner(g);
  neighbours(g, 3, ['#9a6a50', '#c4b8a0', '#a88a6c'], [[1, 1, 9, 10, 48], [31, 1, 11, 9, 58]]);
  // five-storey base, then the long shaft stepping in
  mass(g, C, C, 0, 38, 36, 15, c, { bay: 2, floor: 5 });
  mass(g, C, C, 15, 31, 28, 22, c);
  mass(g, C, C, 37, 27, 22, 18, c);
  // the shaft: central bays recessed between corner blocks
  const a = 21;
  const b = 16;
  mass(g, C, C, 55, a, b, 133, c, { bay: 1.4 });
  for (const s of [-1, 1]) {
    g.wallY(C + b / 2 + 0.1, C + s * 3.6 - 0.3, C + s * 3.6 + 0.3, 55, 176, () => shade(c, 0.6));
    g.wallX(C + a / 2 + 0.1, C + s * 2.8 - 0.3, C + s * 2.8 + 0.3, 55, 176, () => shade(c, 0.74));
  }
  mass(g, C, C, 188, 17, 12.6, 11, c, { bay: 1.4 });
  mass(g, C, C, 199, 13, 9.6, 7, c, { bay: 1.4 });
  // observation deck, winged mooring mast, antenna
  g.solid(C - 5, C - 4, 206, 10, 8, 6, { top: '#b8ae9c', left: (u, v) => (v > 208 && v < 211 && u % 1 > 0.25 ? '#5a6a76' : shade(c, 0.8)), right: (u, v) => (v > 208 && v < 211 && u % 1 > 0.25 ? '#8aa0ac' : c) });
  g.turn(C, C, 212, 20, (v) => 2.6 - v * 0.02, '#b8bcbc', (az, v) => ((az * 8) % 1 < 0.34 ? '#e4e6e4' : v % 3 < 0.8 ? '#8a9296' : '#5f7480'));
  g.turn(C, C, 232, 3, (v) => 2.9 - v * 0.3, '#c9cccc');
  g.turn(C, C, 235, 9, (v) => 2.1 * Math.sqrt(Math.max(0, 1 - v / 9.5)), '#b0b6b8', (_a, v) => (v % 2 < 0.5 ? '#8a9296' : null));
  g.rod([C, C, 243], [C, C, 274], '#9aa0a4', 1.5);
  for (let z = 246; z < 268; z += 5) g.dot(C, C, z, -1.5, 0, 3.5, 0.5, '#c4c8ca');
}, (g, f) => {
  traffic(g, f, [TAXI, '#2f3338', TAXI, '#e4e2dc']);
  light(g, 24, 24, 275, f);
});
const chrysler = (): LandmarkSprite => scene(A, A, 2, 1, (g) => {
  const c = '#dcd8ce';
  const C = 24;
  corner(g);
  neighbours(g, 5, ['#b09a7c', '#8f5a46', '#c9bca4'], [[1, 1, 9, 10, 52], [32, 1, 10, 9, 44]]);
  const opt = { bay: 1.5, floor: 3, span: '#6a6a68' };
  mass(g, C, C, 0, 36, 34, 26, c, opt);
  mass(g, C, C, 26, 29, 26, 26, c, opt);
  mass(g, C, C, 52, 23, 21, 20, c, opt);
  const s = 16;
  const shaft = (k: number, u0: number): Paint => {
    const p = piers(c, k, { ...opt, bay: 1.45 });
    return (u, v) => {
      const x = u - u0;
      const e = Math.min(x, s - x);
      // white brick corners banded in grey, black frieze with hubcaps at the 31st floor
      if (v > 118 && v < 124) return (Math.floor(x * 1.2) + Math.floor(v / 3)) % 2 ? shade('#5a5a5a', k) : shade(c, k);
      if (e < 4) return v % 3 < 1.3 && e > 0.6 ? ((x * 1.6) % 1 < 0.6 ? shade('#5f6a72', k) : shade(c, k * 0.94)) : shade(c, k * (v % 6 < 3 ? 1.04 : 0.96));
      return p(u, v);
    };
  };
  g.solid(C - s / 2, C - s / 2, 72, s, s, 98, { top: c, left: shaft(LEFT, C - s / 2), right: shaft(RIGHT + 0.03, C - s / 2) });
  // radiator caps and eagles at the corners
  for (const z of [124, 170]) for (const [a, b] of [[-1, 1], [1, 1], [1, -1]]) {
    g.dot(C + a * 8, C + b * 8, z, a - b < 0 ? -5 : a - b > 0 ? 0 : -1.5, -1, a - b ? 5 : 3, 1.5, '#e4eaee');
    g.dot(C + a * 8, C + b * 8, z, a - b < 0 ? -5 : a - b > 0 ? 3.5 : -0.5, -2, 1.5, 1.5, '#a8b2b8');
  }
  // the crown: seven nested steel arches with triangular lights, on each face
  const steel = (k: number): string[] => [0.62, 0.86, 1.02, 1.2].map((f) => shade('#c4ccd2', f * k));
  const H = curve([[0, 8], [16, 7.6], [34, 6.2], [52, 4], [66, 1.7], [74, 0.7]]);
  const [sl, sr] = [steel(0.84), steel(1.04)];
  g.loft(170, 74, (t) => nearSides(C, C, H(74 * t)), (side, u, z, len) => {
    const pal = side ? sr : sl;
    const y = z - 170;
    const x = Math.abs(u - len / 2);
    // arches rising one behind the other
    for (let q = 0; q < 7; q++) {
      const w = 7.2 - q * 0.86;
      const base = q * 7.6;
      const top = base + 15 * Math.sqrt(Math.max(0, 1 - (x / w) ** 2));
      if (x < w && y < top) {
        const d = Math.min(w - x, (top - y) / 2.6);
        if (d < 0.3) return pal[3];
        if (d < 0.55) return pal[0];
        const an = Math.atan2(y - base, x * 2.4);
        const s2 = (an / Math.PI) * 14;
        if (d > 0.7 && d < 1.9 && an > 0.15) return Math.abs((s2 % 1) - 0.5) < 0.42 - (d - 0.7) * 0.32 ? (side ? '#fff0b8' : '#d8c890') : pal[1];
        return d < 2.1 ? pal[2] : pal[1];
      }
    }
    return (u * 1.6) % 1 < 0.3 ? pal[3] : pal[1];
  });
  g.turn(C, C, 242, 34, (v) => 0.9 * (1 - v / 36), '#dfe6ea');
}, (g, f) => {
  traffic(g, f, [TAXI, '#8a2a24', TAXI, '#2f3338']);
  light(g, 24, 24, 276, f);
});
const wtc = (): LandmarkSprite => scene(A, A, 2, 1, (g) => {
  const C = 24;
  corner(g, { kerb: 46 });
  g.floor(1, 1, 0.1, 44, 44, (u, v) => (Math.min(u, v) < 9 && (u + v) % 7 > 1 ? (h2(Math.floor(u * 2), Math.floor(v * 2)) % 3 ? '#7aa050' : '#6f9446') : null));
  for (const [i, j] of [[4, 5], [12, 3], [20, 4], [4, 14], [3, 24], [32, 4], [4, 34]]) g.tree(i, j, 0, 4.6, '#6a9a4a');
  const r = 10;
  // glass-finned podium, then eight tall triangles turning the square through 45 degrees
  const fin = (k: number): Paint => (u, v) => (v > 28 ? shade('#e4eaec', k) : (u * 1.5) % 1 < 0.4 ? shade('#d8e2e6', k) : (u * 1.5 + v * 0.08) % 1 < 0.7 ? shade('#8fa6b2', k) : shade('#6f8896', k));
  g.solid(C - r, C - r, 0, 2 * r, 2 * r, 30, { top: '#8aa0ac', left: fin(0.78), right: fin(1) });
  const cl = curtain('#4a7296', 3, 3, 1.3);
  const cm = curtain('#8fbcd8', 6, 3, 1.3);
  const cr = curtain('#6f9ec2', 9, 3, 1.3);
  g.loft(30, 186, (t) => {
    const m = r * (1 - t);
    const q = r * 0.98;
    // left triangle narrows to a point, the corner one opens
    return [[C - m, C + q], [C + m, C + q], [C + q, C + m], [C + q, C - m]];
  }, (side, u, z, len) => (side !== 1 && (u < 0.25 || len - u < 0.25) ? '#dcecf4' : (side === 0 ? cl : side === 1 ? cm : cr)(u + (side - 1) * 12, z)));
  // rotated parapet, ring and spire
  const d = r * 0.98;
  g.plane([C - d, C, 216], [d, d, 0], [d, -d, 0], 10, 10, (u, v) => (Math.min(u, v, 10 - u, 10 - v) < 0.5 ? '#dce8ee' : '#8a9aa4'));
  g.turn(C, C, 216, 5, () => 5.4, '#c4ccd0', (az, v) => ((az * 26) % 1 < 0.2 || v > 4 ? null : ''));
  g.turn(C, C, 216, 5, () => 2, '#a8b0b4');
  g.turn(C, C, 221, 54, (v) => 1.2 * (1 - v / 60), '#e4e8ea', (_a, v) => (v % 9 < 0.6 ? '#a8b0b4' : null));
}, (g, f) => {
  traffic(g, f, [TAXI, '#e4e2dc', '#2f3338', TAXI], 46);
  light(g, 24, 24, 276, f);
});
const willis = (): LandmarkSprite => scene(A, A, 2, 1, (g) => {
  corner(g);
  const w = 6.2;
  const o = 14.5;
  // nine bundled tubes that stop at the 50th, 66th and 90th floors
  const H = [[112, 200, 150], [200, 244, 200], [150, 244, 112]];
  const skin = (k: number): Paint => (u, v) => {
    const m = v % 66;
    if (m > 58 && v > 30) return (v * 2) % 2 < 1 ? shade('#1e2023', k + 0.2) : shade('#34373b', k);
    const x = (u - o) % 1.24;
    if (v % 2.6 < 0.9) return shade('#2f3236', k);
    if (x < 0.3) return shade('#4a4e53', k);
    const n = h2(Math.floor(u / 1.24), Math.floor(v / 2.6), 5) % 14;
    return n === 0 ? '#d8b868' : shade(Math.sin(u * 0.4 + v * 0.05) > 0.5 ? '#7a6a54' : '#4f4a44', k + 0.05);
  };
  g.solid(o - 3, o - 3, 0, 3 * w + 6, 3 * w + 6, 12, { top: '#4a4e52', left: curtain('#5a6a74', 3, 4, 1.6), right: curtain('#8a9ca6', 4, 4, 1.6) });
  const [l, r] = [skin(0.8), skin(1.15)];
  for (let s = 0; s < 5; s++) for (let a = 0; a < 3; a++) {
    const b = s - a;
    if (b < 0 || b > 2) continue;
    g.solid(o + a * w, o + b * w, 0, w, w, H[b][a], { top: '#54585c', left: l, right: r });
    g.solid(o + a * w + 1.4, o + b * w + 1.4, H[b][a], 3, 3, 3, plain('#6a6e72'));
  }
  for (const [i, j] of [[o + 1.5 * w, o + 1.3 * w], [o + 1.5 * w, o + 2.6 * w]]) {
    const z0 = 246;
    for (let z = z0; z < 268 + (j < 26 ? 8 : 0); z += 0.5) g.dot(i, j, z, z < z0 + 10 ? -1 : -0.5, 0, z < z0 + 10 ? 2 : 1, 0.5, z % 6 < 0.6 ? '#a8acb0' : '#e8eaea');
  }
}, (g, f) => {
  traffic(g, f, ['#2f3338', '#e4e2dc', TAXI, '#3a5a7a']);
  // the elevated Loop train crosses the corner
  for (let i = 2; i < 45; i += 7) g.rod([i, 47, 0], [i, 47, 13], '#4a5a50', 1.5);
  g.solid(0, 46, 13, 46, 4, 1.6, { top: '#6a6458', left: '#3f4c44', right: '#5a685e' });
  for (let k = 0; k < 3; k++) {
    const i = 2 + k * 12 + f * 2;
    g.solid(i, 46.6, 14.6, 11.4, 2.6, 7, { top: '#c4c8ca', left: (u, v) => (v > 17.6 && v < 20 && (u - i) % 1.9 > 0.4 ? '#3f5462' : v < 15.4 ? '#4a4e52' : '#aab0b4'), right: (_u, v) => (v > 17.6 && v < 20 ? '#5f7a88' : '#d0d4d6') });
  }
  light(g, 23.8, 22.6, 275, f);
});
const flatiron = (): LandmarkSprite => scene(A, A, 2, 1, (g) => {
  const c = '#d4bd94';
  // Broadway and Fifth Avenue meet at the prow
  const pv = setts('#b4aea2', 2, 1.6);
  const rd = asphalt('#55575b');
  g.floor(0, 0, 0, A, A, (u, v) => (u + v < 78 && Math.abs(u - v) < 26 - (u + v - 40) * 0.24 + 9 && u + v > 0 ? pv(u, v) : Math.abs(Math.abs(u - v) - 30) < 0.4 && (u + v) % 6 < 3 ? '#e4dfce' : rd(u, v)));
  neighbours(g, 2, ['#b89a78', '#a06a50'], [[0, 0, 10, 9, 60], [11, 0, 10, 6, 48]]);
  const H = 196;
  const tip: [number, number] = [36, 36];
  const z0 = 0;
  // left and right flanks run from the rounded prow back to the 22nd Street wall
  const bays = (side: number, u: number, z: number, len: number): string => {
    const k = side === 0 ? 0.78 : side === 2 ? 1.02 : 0.92;
    const base = (f: number) => shade(c, k * f);
    if (z > H - 3) return base(1.12);
    if (z > H - 7) return (u * 1.3) % 1 < 0.45 ? base(1.05) : base(0.55);
    if (z > H - 9) return base(1.1);
    if (z < 14) return z > 12.6 ? base(1.12) : (u % 3) < 0.9 ? base(1) : z > 9.6 ? base(0.8) : shade('#46525c', k + 0.1);
    if (Math.abs(z - 34) < 0.8 || Math.abs(z - 160) < 0.9) return base(1.14);
    const y = (z - 14) % 7.8;
    const n = Math.max(1, Math.round(len / 2.1));
    const x = ((u / len) * n) % 1;
    if (y > 1.8 && y < 6.2 && Math.abs(x - 0.5) < 0.24) return Math.abs(x - 0.5) < 0.04 || Math.abs(y - 4) < 0.3 ? base(1.1) : h2(Math.floor((u / len) * n), Math.floor(z / 7.8), 4) % 8 === 0 ? '#e8cf8a' : shade('#46525c', k + 0.05);
    if (y > 1.2 && y < 1.8 && Math.abs(x - 0.5) < 0.34) return base(1.14);
    if (z < 34) return z % 2.4 < 0.5 ? base(0.8) : base(0.98);
    // glazed terracotta ornament between the windows
    if (z > 160) return (Math.floor(u * 3) + Math.floor(z / 1.6)) % 3 === 0 ? base(0.8) : base(1.03);
    return y < 0.6 ? base(0.84) : (Math.floor(u * 4) + Math.floor(z)) % 5 === 0 ? base(0.88) : base(1);
  };
  const flare = (t: number) => { const z = t * H; return z > H - 9 ? 0.4 + (z - H + 9) * 0.16 : z > 33 && z < 35 ? 0.4 : 0; };
  g.loft(z0, H, (t) => {
    const e = flare(t);
    return [[9 - e, 30 + e], [tip[0] - 2.4, tip[1] + 0.4 + e], [tip[0] + 0.4 + e, tip[1] - 2.4], [30 + e, 9 - e]];
  }, bays);
  // roof following the wedge
  const e = 1.8;
  g.plane([0, 0, H], [A, 0, 0], [0, A, 0], A, A, (u, v) => {
    const l = (v - (30 + e)) - ((u - (9 - e)) * 8.6) / 26;
    const r = (u - (30 + e)) - ((v - (9 - e)) * 8.6) / 26;
    const back = 39 - u - v;
    if (l > 0 || r > 0 || back > 0 || u + v > 74) return null;
    return Math.max(l, r, back) > -0.8 ? shade(c, 1.12) : h2(Math.floor(u / 2), Math.floor(v / 2)) % 5 ? '#a89a80' : '#9c8e76';
  });
  g.solid(23, 23, H, 7, 7, 7, { top: '#8f8a80', left: ashlar('#8a7a60', 3), right: ashlar('#b0a080', 4) });
  g.rod([33, 33, H], [33, 33, H + 22], '#c9cdd0', 1);
}, (g, f) => {
  // the flag at the prow
  for (let x = 0; x < 13; x += 0.5) {
    const y = Math.sin(x * 0.7 + f * 2) * 0.7;
    for (let v = 0; v < 8; v += 0.5) g.dot(33, 33, 218, 1 + x, y + v, 0.5, 0.5, x < 5.5 && v < 4.4 ? ((x * 2 + v * 2) % 3 < 1 ? '#f0f0ec' : '#2a3f74') : Math.floor(v / 1.2) % 2 ? '#f0ece2' : '#c0342c');
  }
  for (let k = 0; k < 3; k++) g.car(4 + ((k * 15 + f * 2) % 34), 49, pick([TAXI, '#2f3338', '#e4e2dc'], k), 7, true, 0.1);
  g.crowd(12, 33, 18, 4, 9, 193, 0, f);
  g.crowd(37, 37, 4, 4, 5, 194, 0, f);
  for (const [i, j] of [[40, 30], [30, 40]]) g.lampPost(i, j, 0, 20);
});

// ---------------------------------------------------------------- glass towers

const shard = (): LandmarkSprite => scene(A, A, 2, 1, (g) => {
  corner(g);
  const C = 24;
  // brick warehouses and the station canopy at its feet
  neighbours(g, 4, ['#9a5a44', '#a8765a', '#8a5040'], [[1, 1, 12, 9, 34], [14, 1, 10, 7, 28], [33, 1, 11, 9, 30], [1, 12, 8, 10, 26]]);
  const H = 262;
  const R0 = 13;
  const at = (t: number, k = 1) => R0 * (1 - t * 0.965) * k;
  const gl = curtain('#6f93ac', 2, 3, 1.1, '#5f7a8c');
  const gr = curtain('#a9cbdc', 7, 3, 1.1, '#93b0be');
  const gm = curtain('#8fb2c6', 4, 3, 1.1, '#7a98a8');
  // eight planes that never quite meet, open at the joints and torn at the top
  const top = [252, 262, 246, 258];
  g.loft(0, H, (t) => {
    const r = at(t);
    const n = r * 0.26;
    return [[C - r, C + r - n], [C - r + n, C + r], [C + r - n * 0.8, C + r + 0.1], [C + r + 0.1, C + r - n], [C + r, C - r + n]];
  }, (s, u, z, len) => {
    if (z > top[s % 4] - (u / Math.max(0.1, len)) * 9) return null;
    if (u < 0.25 && s > 0) return '#e4f2f8';
    // the pointed crown is an open frame
    if (z > 222) return (z % 3 < 0.8) || (u % 1.1) < 0.3 ? shade('#c4d6e0', s > 1 ? 1 : 0.8) : z > 238 ? null : shade('#8fa8b6', 0.8);
    const p = s === 0 ? gl(u - 6, z) : s === 1 ? gl(u, z) : s === 2 ? gm(u, z) : gr(u, z);
    return p && z % 42 < 1.6 ? shade(p, 0.8) : p;
  });
  g.solid(33, 30, 0, 11, 13, 10, { top: '#b8c4ca', left: curtain('#5f7a88', 3, 4, 1.4), right: curtain('#9ab4c0', 4, 4, 1.4) });
}, (g, f) => {
  g.crowd(3, 41.6, 38, 2.6, 13, 191, 0, f);
  g.car(4 + f * 2, 50.4, '#1f2328', 7, true, 0.1);
  g.solid(22 + f * 2, 49.4, 1, 10, 3, 13, { top: '#d8d4c8', left: (_u, v) => (v < 2 ? '#1c1d20' : (v > 4 && v < 7) || (v > 9 && v < 12) ? '#3f5462' : '#98221c'), right: (_u, v) => (v < 2 ? '#1c1d20' : (v > 4 && v < 7) || (v > 9 && v < 12) ? '#8fb0be' : '#cc2e24') });
  light(g, 24, 24, 263, f);
});
const pyramid = (): LandmarkSprite => scene(A, A, 2, 1, (g) => {
  corner(g);
  const C = 25;
  const R0 = 19;
  g.solid(4, 4, 0, 40, 40, 5, { top: '#b0b4b4', left: '#8a8e8e', right: '#a4a8a8' });
  const [gl, gm, gr] = [curtain('#5f86a4', 2, 3, 1.2), curtain('#7ea6c0', 5, 3, 1.2), curtain('#98bed4', 8, 3, 1.2)];
  // three wings: one straight at the viewer, its flanks steeper than the ridges
  g.loft(5, 200, (t) => {
    const r = R0 * (1 - t * 0.86);
    const n = r * 0.62;
    return [[C - r, C + n], [C - n * 0.2, C + n * 0.55], [C + n * 0.5, C + r], [C + r, C + n * 0.5], [C + n * 0.55, C - n * 0.2], [C + n, C - r]];
  }, (s, u, z, len) => {
    if (s !== 1 && s !== 3 && u < 0.3) return '#dcebf2';
    if (len - u < 0.3 && (s === 1 || s === 2)) return '#c9dde8';
    const p = [gl, gm, gm, gl, gr][s](u, z);
    return p ? shade(p, [0.86, 1.06, 0.94, 0.76, 1.06][s]) : p;
  });
  // the stacked circular restaurant levels and cone
  for (let k = 0; k < 7; k++) g.turn(C, C, 196 + k * 6, 6, () => 4.6 - k * 0.42, '#c4ccd0', (az, v) => (v > 1.6 && v < 5 ? ((az * 28) % 1 < 0.18 ? '#a8b4ba' : '#4f6e84') : null), '#b0babf');
  g.turn(C, C, 238, 26, (v) => 1.9 * (1 - v / 27), '#d0d6d8', (_a, v) => (v % 4 < 0.6 ? '#a4aeb2' : null));
  for (const [i, j] of [[7, 41], [15, 42], [40, 9], [42, 17]]) g.tree(i, j, 5, 4, '#5f8c46');
}, (g, f) => {
  g.crowd(3, 46, 40, 2.6, 10, 195, 0, f);
  g.car(8 + f * 2, 50.6, '#2f3338', 7, true, 0.1);
  light(g, 25, 25, 265, f);
});
const cluster = (): LandmarkSprite => scene(A, A, 2, 1, (g) => {
  g.floor(0, 0, 0, A, A, setts('#aeaaa2', 2, 1.6));
  g.floor(0, 50, 0.1, A, 6, '#4a7488');
  const tower = (i: number, j: number, a: number, b: number, h: number, c: string, s: number, frame?: string) => {
    g.solid(i, j, 0, a, b, h, glazed(c, s, 3, 1.3, frame));
    roofTop(g, i, j, h, a, b, shade(c, 1.2), s);
  };
  // Federation: two sail-topped blades; OKO; Eurasia; Mercury in copper glass; City of Capitals blocks
  tower(3, 6, 11, 10, 176, '#4f6c86', 2);
  g.loft(0, 236, (t) => { const b = 7 * Math.sqrt(1 - t * 0.72); return [[17, 17], [30, 17 + 0.1], [30.1, 17 - b * 1.6]]; }, (s, u, z) => shade((s ? curtain('#6f94b0', 7, 3, 1.2) : curtain('#3f5f7c', 5, 3, 1.2))(u, z) ?? '#3f5f7c', 1));
  g.plane([17, 11.1, 236], [13, 0, 0], [0, 5.9, 0], 13, 6, () => '#8aa8bc');
  g.rod([29, 12, 236], [29, 12, 262], '#d8dcde', 1);
  tower(33, 4, 10, 10, 198, '#5f86a4', 4);
  g.solid(36, 7, 198, 5, 5, 12, glazed('#7ea6c0', 6));
  // City of Capitals: stacked, shifted cubes
  for (let k = 0; k < 5; k++) {
    const d = k % 2 ? 0.9 : 0;
    g.solid(4 + d, 22 - d, k * 30, 11, 11, 29, { top: '#d8d4c8', left: curtain('#8a8478', 3 + k, 3, 1.1), right: curtain('#c4bdae', 4 + k, 3, 1.1) });
  }
  // Mercury: orange-gold glass stepping back
  const mc = curtain('#b8703a', 3, 3, 1.1, '#8a5228');
  const mr = curtain('#e09a52', 6, 3, 1.1, '#b87a3e');
  for (const [k, z, h] of [[0, 0, 92], [1, 92, 46], [2, 138, 36], [3, 174, 26]]) g.solid(22 + k * 0.9, 22 + k * 0.9, z, 12 - k * 1.8, 12 - k * 1.8, h, { top: '#c98a48', left: mc, right: mr });
  g.spire(24.8, 24.8, 200, 6.4, 24, mc, mr, 2);
  tower(38, 20, 10, 12, 122, '#5a7f98', 8);
  // Evolution: the twisted one
  g.loft(0, 158, (t) => {
    const a = -0.35 + t * 1.75;
    const l: [number, number][] = [];
    for (let k = 0; k < 4; k++) l.push([43 + Math.cos(a + (k * Math.PI) / 2) * 6, 40 + Math.sin(a + (k * Math.PI) / 2) * 6]);
    l.sort((p, q) => p[0] - p[1] - q[0] + q[1]);
    const front = l.slice(1, 3).sort((p, q) => q[0] + q[1] - p[0] - p[1])[0];
    return [l[0], front, l[3]];
  }, (s, u, z) => (z % 3 < 0.9 ? (s ? '#eef4f6' : '#b8c6ce') : u < 0.3 ? '#dfe8ec' : Math.sin(u * 0.5 + z * 0.06) > 0.3 ? shade('#9cc4d8', s ? 1.05 : 0.8) : shade('#5f8aa4', s ? 1.05 : 0.8)));
  tower(20, 40, 12, 8, 46, '#6f92a8', 3);
  g.solid(3, 39, 0, 14, 8, 22, glazed('#86a6b6', 5, 4, 1.4));
}, (g, f) => {
  g.water(0, 50, A, 6, f, undefined, 0.1);
  g.crowd(1, 47.4, 54, 2, 12, 196, 0, f);
  light(g, 29, 12, 263, f);
});
const sail = (): LandmarkSprite => {
  const J = 33;
  const I = 16;
  const H = 214;
  const W = curve([[0, 25], [30, 25.6], [70, 24.6], [110, 21.6], [150, 16.6], [180, 11.4], [200, 6.6], [214, 1.6]]);
  return scene(A, A, 2, 1, (g) => {
    g.floor(0, 0, 0, A, A, '#2f86b0');
  }, (g, f) => {
    g.water(0, 0, A, A, f);
    // the artificial island with its rock armour, and the causeway
    for (const [r, z, c] of [[25, 0, '#a89a80'], [23.4, 2, '#c9bc9c']] as [number, number, string][]) g.turn(28, 28, z, 2.4, () => r, c, (az) => (h2(Math.floor(az * 130), z) % 3 === 0 ? shade(c, 0.82) : null), z ? '#dccfae' : '#8f8268');
    g.solid(42, 8, 1, 14, 4, 2.6, { top: '#c4bca8', left: '#8a8270', right: '#a89f8a' });
    g.floor(12, 12, 4.5, 34, 32, (u, v) => (Math.hypot(u - 28, v - 28) < 20 ? (Math.abs(Math.hypot(u - 28, v - 31) - 15) < 1.4 ? '#5a5c60' : h2(Math.floor(u), Math.floor(v), 4) % 5 ? '#d8cba8' : '#86a458') : null));
    // dark atrium wing behind, then the white wing facing us, exoskeleton outside
    const gl = curtain('#4f7f9c', 3, 4, 1.6, '#e4e8ea');
    const gr = curtain('#8fb8cc', 6, 4, 1.6, '#f2f4f4');
    g.loft(4, H, (t) => {
      const w = W(t * H);
      return [[I, J], [I + w, J], [I + w * 0.62, J - w * 0.62]];
    }, (s, u, z, len) => {
      if (s === 0) return u < 1 ? '#c9cfd2' : len - u < 0.8 ? '#f4f6f6' : z % 4 < 1.2 ? '#d8dee0' : gl(u, z);
      // teflon-coated fabric between the two wings, in tall panels
      const x = u / Math.max(1, len);
      return u < 0.7 ? '#ffffff' : z % 26 < 1 ? '#c9ced0' : Math.abs((x * 4) % 1 - 0.5) > 0.46 ? '#d8dcdc' : x > 0.8 ? '#dfe4e4' : (gr(u, z) && x < 0.12) ? '#f8faf9' : '#f2f3ef';
    });
    // curved steel bow and its diagonal braces
    for (let z = 4; z < H + 4; z += 0.5) {
      const w = W(z - 4);
      g.dot(I + w + 1.2, J + 1, z, -0.5, 0, 2, 1, '#ffffff');
      g.dot(I + w + 1.2, J + 1, z, -0.5, 0, 0.5, 1, '#a8b0b4');
    }
    for (let k = 0; k < 3; k++) {
      const [a, b] = [14 + k * 62, 66 + k * 62];
      g.rod([I, J + 0.6, a], [I + W(b), J + 0.6, b], '#f4f6f6', 1.5);
      g.rod([I + W(a), J + 0.6, a], [I, J + 0.6, b], '#dfe4e6', 1);
    }
    // sky restaurant cantilevered off the core, helipad, mast
    g.solid(I - 5, J - 1.4, 176, 12, 3, 9, { top: '#e4e8e8', left: (u, v) => (v > 178 && v < 183 && u % 1.3 > 0.3 ? '#3f6278' : '#d8dee0'), right: '#f4f6f6' });
    g.turn(I + 12, J - 3, 196, 3, (v) => 2.4 + v * 0.8, '#c4c9c8');
    g.turn(I + 12, J - 3, 199, 1.6, () => 5, '#e4e8e6', undefined, '#5f8a6a');
    g.dot(I + 12, J - 3, 201, -2, -0.5, 0.5, 2, '#f4f6f4');
    g.dot(I + 12, J - 3, 201, 1.5, -0.5, 0.5, 2, '#f4f6f4');
    g.dot(I + 12, J - 3, 201, -1.5, 0.5, 3, 0.5, '#f4f6f4');
    g.rod([I - 0.5, J, 4], [I - 0.5, J, 224], '#e8ecee', 2.5);
    g.rod([I - 0.5, J, 224], [I - 0.5, J, 262], '#dfe4e6', 1);
    for (const [i, j] of [[13, 38], [20, 43], [29, 45], [38, 42], [44, 35], [46, 27]]) g.palm(i, j, 4.5, 15);
    g.solid(24, 34.5, 4.5, 14, 4, 5, { top: '#eef0ee', left: (u, v) => (v < 8 && u % 1.6 > 0.3 ? '#3f6278' : '#d8dee0'), right: '#f4f6f6' });
    g.hull(6 + f * 1.5, 51, 11, 2.4, 2, '#f4f2ea', { stripe: '#2f6cb0', deck: '#d8d0bc' });
    g.dot(10 + f * 1.5, 51, 2, -2, -4, 5, 2.5, '#e4e8ea');
    light(g, I - 0.5, J, 263, f);
  });
};
const flame = (): LandmarkSprite => scene(A, A, 3, 4, (g) => {
  corner(g, { kerb: 47 });
  g.solid(4, 4, 0, 40, 40, 7, { top: lawnTop, left: curtain('#6f8896', 3, 3.5, 1.4), right: curtain('#9cb4be', 4, 3.5, 1.4) });
}, (g, f) => {
  const tower = (ci: number, cj: number, h: number, r: number, s: number, lean: number) => {
    // belly low, tip swept to one side
    const w = curve([[0, 0.84], [0.16, 0.97], [0.34, 1], [0.55, 0.86], [0.75, 0.58], [0.9, 0.28], [1, 0.03]]);
    const gl = curtain('#2f5470', s, 3, 1.2);
    const gr = curtain('#5f90ae', s + 4, 3, 1.2);
    g.loft(7, h, (t) => {
      const q = r * w(t);
      const o = lean * t ** 2.2;
      const [i, j] = [ci + o, cj - o];
      return [[i - q, j + q * 0.3], [i - q * 0.35, j + q], [i + q * 0.6, j + q * 0.75], [i + q, j - q * 0.1], [i + q * 0.55, j - q * 0.8]];
    }, (side, u, z, len) => {
      const t = (z - 7) / h;
      const x = side * 6 + u;
      // LED flames licking up the glass: bright at the root of each tongue
      const y = z / 26 - f / 3;
      const n = noise(x / 3.2, y * 2.4 + s * 7, 5 + s) + 0.5 * noise(x / 1.5, y * 5, 9) + 0.34 - Math.max(0, t - 0.5) * 0.5;
      const lit = side > 1 ? 1.05 : 0.82;
      if (z % 3 < 0.6) return n > 0.3 ? shade('#8a3418', lit) : side > 1 ? '#7fa6bc' : '#28455c';
      if (n > 0.95) return shade('#ffe07a', lit);
      if (n > 0.62) return shade('#ffab3a', lit);
      if (n > 0.3) return shade('#e8602a', lit);
      if (len - u < 0.25) return '#a8cadc';
      return (side > 1 ? gr : gl)(x, z);
    });
  };
  tower(14, 16, 190, 8, 1, 4);
  tower(33, 14, 218, 8.6, 2, -2);
  tower(23, 32, 162, 7.6, 3, 3);
  for (const [i, j] of [[6, 41], [13, 42], [33, 41], [41, 33], [42, 22]]) g.tree(i, j, 7, 3.8, '#4f7f3c');
  traffic(g, f, ['#2f3338', '#e4e2dc', '#8a2a24'], 47);
});
const lawnTop: Paint = (u, v) => ((u + v) % 11 < 1.6 || (u - v + 60) % 13 < 1.4 ? '#cfc6b2' : h2(Math.floor(u * 2), Math.floor(v * 2), 3) % 3 ? '#7aa050' : '#6f9446');

// ---------------------------------------------------------------- Hong Kong

const harbour = (): LandmarkSprite => scene(A, A, 2, 1, (g) => {
  // Victoria Peak and its ridge behind the towers
  g.backdrop(4, 220, (x) => 96 + 26 * Math.sin(x / 34 + 0.6) + 12 * Math.sin(x / 13) - Math.abs(x - 118) * 0.38, (t, r) => (r > 0.82 ? '#8a9468' : r > 0.62 ? '#5f8648' : t > 0.8 ? '#6f8f54' : '#44703a'), { seed: 6, scale: 20 });
  g.floor(0, 0, 0, A, 44, setts('#a8a49a', 2, 1.6));
  // Mid-Levels: pencil towers up the slope
  for (let k = 0; k < 13; k++) {
    const n = h2(k, 23);
    const i = 1 + k * 4.2;
    const h = 62 + (n % 52);
    g.solid(i, 1 + (n % 3), 0, 3, 3.4, h, { top: '#d0c8b8', left: (u, v) => (v % 3 < 1.2 ? shade(pick(['#c9b8a0', '#b8c0bc', '#d0b0a0'], k), 0.76) : (u * 2) % 1 < 0.4 ? '#a09888' : '#5a6870'), right: (u, v) => (v % 3 < 1.2 ? pick(['#dccbb2', '#ccd4d0', '#e4c4b4'], k) : (u * 2) % 1 < 0.4 ? '#c4bcac' : '#7a8c94') });
  }
  const box = (i: number, j: number, a: number, b: number, h: number, c: string, s: number, fr?: string) => {
    g.solid(i, j, 0, a, b, h, glazed(c, s, 3, 1.2, fr));
    roofTop(g, i, j, h, a, b, shade(c, 1.15), s);
  };
  box(2, 9, 8, 8, 104, '#7f98a6', 3);
  // Two IFC: tapering shaft with a crown of claws
  for (const [k, z, h] of [[0, 0, 150], [1, 150, 38], [2, 188, 22], [3, 210, 12]]) g.solid(13 + k * 0.7, 9 + k * 0.7, z, 11 - k * 1.4, 11 - k * 1.4, h, glazed('#a4b6be', 4 + k, 3, 1.1, '#d8e0e2'));
  for (let q = 0; q < 6; q++) {
    g.rod([15.2 + q * 1.3, 17.9, 222], [15.6 + q * 1.2, 17.4, 236], '#eef2f2', 1);
    g.rod([21.9, 11.2 + q * 1.3, 222], [21.4, 11.6 + q * 1.2, 236], '#f8fafa', 1);
  }
  box(27, 8, 9, 9, 118, '#5f7f96', 7);
  // Central Plaza: triangular plan, gold and silver, glass pyramid, mast
  g.solid(44, 8, 0, 9, 9, 150, { top: '#c9b06a', left: curtain('#9a8a5c', 5, 3, 1.1), right: curtain('#d8c484', 8, 3, 1.1) });
  g.spire(44, 8, 150, 9, 22, curtain('#6a7a80', 3, 3, 1.1), curtain('#a8b8bc', 4, 3, 1.1), 1);
  g.rod([48.5, 12.5, 172], [48.5, 12.5, 204], '#e4e6e4', 1);
  // Bank of China: prisms stepping back within a white cross-braced frame
  const S = 10;
  const bi = 29;
  const bj = 21;
  const brace = (k: number, u0: number): Paint => {
    const c = curtain(shade('#456f92', k), 5 + k, 3, 1.25);
    return (u, v) => {
      const x = (u - u0) / S;
      const y = (v % 36) / 36;
      return x < 0.05 || x > 0.95 || Math.abs(x - y) < 0.045 || Math.abs(x + y - 1) < 0.045 || y < 0.03 ? shade('#eef4f6', k) : c(u, v);
    };
  };
  g.solid(bi, bj, 0, S, S, 108, { top: '#8fb0c4', left: brace(0.8, bi), right: brace(1.1, bj) });
  g.loft(108, 72, (t) => (t < 0.5 ? [[bi, bj + S], [bi + S * (1 - t * 0.9), bj + S * (1 - t * 0.2)], [bi + S, bj]] : [[bi, bj + S * 0.9], [bi + S * (0.62 - (t - 0.5) * 1.1), bj + S * (0.7 - (t - 0.5))], [bi + S * 0.8, bj]]), (s, u, z, len) => {
    const y = ((z % 36) / 36) * len;
    return u < 0.4 || len - u < 0.4 || Math.abs(u - y) < 0.4 ? (s ? '#f2f6f8' : '#c4d2da') : curtain(s ? '#6f9cc0' : '#3f6586', 6 + s, 3, 1.25)(u, z);
  });
  for (const i of [31.4, 34]) g.rod([i, 23, 176], [i, 23, 212], '#f2f4f4', 1);
  // HSBC: suspension trusses over grey glass
  g.solid(16, 25, 0, 11, 8, 74, { top: '#a8aeb0', left: (u, v) => { const y = v % 18; const x = Math.abs(((u - 16) % 11) - 5.5); return y > 14 ? (Math.abs(x - (18 - y) * 1.3) < 0.5 || y > 17 ? '#c9ced0' : '#3f4a50') : x > 5 || x < 0.4 ? '#b0b6b8' : (v % 3 < 0.7 ? '#7a8488' : '#4a5a62'); }, right: (u, v) => (v % 18 > 16 || (u - 25) % 2.6 < 0.5 ? '#e4e8e8' : v % 3 < 0.7 ? '#a0aaae' : '#6f828c') });
  box(3, 24, 9, 9, 66, '#b49a62', 5, '#d8c08a');
  box(43, 21, 9, 8, 84, '#6a8a9c', 9);
  // convention centre: winged roof over the water
  g.solid(33, 35, 0, 20, 8, 11, glazed('#8fa8b2', 4, 4, 1.4));
  for (let q = 0; q < 3; q++) g.loft(11 + q * 3, 5, (t) => [[32 + q * 2.6 + t * 2, 44 - q * 1.6 - t * 3], [54 - q * 2.6 - t * 2, 44 - q * 1.6 - t * 3], [54.6 - q * 2.6 - t * 2, 36]], (s, u) => (u % 1.6 < 0.3 ? '#a8b0b2' : s ? '#f0f2f0' : '#cfd4d4'));
  g.solid(0, 43, 0, A, 1.6, 2, { top: '#c4bdae', left: '#7f7a6e', right: '#a49e90' });
  g.tree(4, 40, 0, 4, '#5f8c46');
  g.tree(12, 40, 0, 4, '#4f7f3c');
}, (g, f) => {
  g.water(0, 44.6, A, A - 44.6, f);
  // Star Ferry and a red-sailed junk
  const i = 4 + f * 1.6;
  g.hull(i, 48.6, 15, 3, 3, '#2f5a44', { stripe: '#f0ece0', deck: '#c9bfa8', bow: 0.2 });
  g.solid(i + 2, 47.6, 3, 11, 2.2, 3.4, { top: '#e8e4d8', left: (u, v) => (v > 4 && v < 5.6 && (u - i) % 1.4 > 0.4 ? '#3f4c50' : '#dcd8ca'), right: '#f4f2ea' });
  g.dot(i + 7, 48.6, 6.6, -1, -4, 2, 4, '#2a2c2e');
  g.hull(34 - f, 52, 12, 3, 2.6, '#6a4028', { deck: '#a07a50', bow: 0.35 });
  for (const [d, h, w] of [[8, 25, 10], [3.4, 19, 9]]) for (let y = 0; y < h; y += 0.5) {
    const q = w * (0.55 + 0.45 * Math.sin((y / h) * 2.4 + 0.3));
    g.dot(34 - f + d, 52, 3 + y, -q * 0.6, 0, q, 0.5, y % 5 < 0.6 ? '#7a2018' : y % 5 < 3 ? '#b8382a' : '#a03024');
  }
  g.crowd(0, 42, 32, 1.4, 8, 197, 0, f);
});

const TOWERS: Record<string, () => LandmarkSprite> = { shard, cluster, sail, hk: harbour, pyramid, flame, chrysler, wtc, willis, flatiron, artdeco: empire };
export const highrise = (p: Params): LandmarkSprite => (TOWERS[String(p.style ?? '')] ?? empire)();
