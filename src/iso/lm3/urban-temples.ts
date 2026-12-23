/**
 * Halls, pagodas, torii and stupas of Asia. Timber halls share bays, bracket sets and swept roofs;
 * stupas and prangs are turned bodies with their bands, petals and tiles.
 */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { h2 } from '../raster';
import {
  turf,
  LEFT, RIGHT, ashlar, brick, curve, masonry, noise, pick, plain, plaster, rendered, rocky, scene, shade, strata, tiles,
  type Brush, type Paint, type Tile, type V3,
} from './urban-kit';
import { setts } from './urban-street';
import { lawn } from './urban-towers';

const TAU = Math.PI * 2;
const GOLD = '#dba92e';
const LEAF = ['#c0432c', '#d8782c', '#e0a236', '#5f8c46', '#4a7a3c', '#b8542c'];

// ---------------------------------------------------------------- timber construction

interface Bays { wall: string; post: string; lat: string; pane?: string; doors?: number }
/** Wall of a timber hall: round posts, dado, latticed windows and doors, shade under the eave. */
const bays = (u0: number, len: number, z: number, h: number, n: number, k: number, o: Bays): Paint => (u, v) => {
  const w = len / n;
  const b = Math.floor((u - u0) / w);
  const x = u - u0 - b * w;
  const y = (v - z) / h;
  const s = k * (y > 0.7 ? 0.76 : y > 0.55 ? 0.9 : 1);
  if (x < 0.42 || x > w - 0.42) return shade(o.post, s * (x < 0.2 || x > w - 0.14 ? 1.12 : 0.86));
  if (y > 0.88) return shade(o.wall, s * 0.8);
  const door = Math.abs(b - (n - 1) / 2) <= (o.doors ?? 0);
  if (x < 0.8 || x > w - 0.8 || Math.abs(x - w / 2) < 0.14) return shade(o.lat, s * 0.82);
  if (y < (door ? 0.34 : 0.28)) return y < 0.05 || y > (door ? 0.3 : 0.24) ? shade(o.lat, s * 0.7) : shade(o.wall, s);
  return (Math.floor(u * 4) + Math.floor(v / 1.1)) % 2 ? shade(o.lat, s) : o.pane ?? '#3a2418';
};
interface Roof { over: number; h: number; c: string; tile?: Tile; curl?: number; gablet?: number; ridge?: string; beam?: string; block?: string; br?: number; trim?: string; sag?: number }
/** Bracket sets and the roof on them. Returns the roof height at a given distance inside the walls. */
function eave(g: Brush, i: number, j: number, z: number, a: number, b: number, o: Roof): (ins: number) => number {
  const br = o.br ?? o.over + 2.5;
  g.brackets(i - 0.5, j - 0.5, z, a + 1, b + 1, br, o.beam ?? '#2f6f74', o.block ?? '#c79a3c');
  const v = o.over;
  g.sweepRoof(i - v, j - v, z + br, a + 2 * v, b + 2 * v, o.h, o.c, { curl: o.curl ?? 3, tile: o.tile, gablet: o.gablet, ridge: o.ridge, trim: o.trim, sag: o.sag });
  const s = Math.min(a, b) / 2 + v;
  return (ins) => { const d = Math.min(1, (v + ins) / s); return z + br + o.h * (d * 0.65 + d ** 2.4 * 0.35) - 1; };
}
/** Owl-tail ornaments on both ends of a ridge along X. */
const shibi = (g: Brush, i0: number, i1: number, j: number, z: number, c: string, s = 1) => {
  for (const [i, d] of [[i0, 1], [i1, -1]]) for (let y = 0; y < 5 * s; y += 0.5) g.dot(i, j, z + 1 + y, -1 * s + d * (y * y) * 0.05, 0, (2.4 - y * 0.2) * s, 0.5, shade(c, y % 2 < 0.5 ? 0.8 : 1.1));
};
/** Balustrade along the two visible sides of a terrace. */
const rail = (g: Brush, i: number, j: number, z: number, a: number, b: number, c: string, h = 3, gap?: [number, number]) => {
  const f = (k: number, u0: number, open?: [number, number]): Paint => (u, v) => {
    if (open && u > open[0] && u < open[1]) return null;
    const x = (u - u0) % 2.4;
    const y = v - z;
    return x < 0.5 ? shade(c, k * 1.08) : y > h - 1.4 && y < h - 0.6 ? shade(c, k) : y < h * 0.55 ? shade(c, k * (y < 0.6 || x > 1.3 && x < 1.6 ? 0.98 : 0.8)) : null;
  };
  g.wallY(j + b, i, i + a, z, z + h, f(0.84, i, gap));
  g.wallX(i + a, j, j + b, z, z + h, f(1.02, j));
};
/** Flight of steps falling toward +Y from height z. */
const steps = (g: Brush, i: number, j: number, w: number, z: number, c: string, run = 0.7) => {
  const n = Math.max(2, Math.round(z / 1.6));
  for (let s = 0; s < n; s++) g.solid(i, j + s * run, 0, w, run, z * (1 - (s + 1) / (n + 1)), { top: shade(c, 1.08), left: shade(c, 0.74), right: shade(c, 0.94) });
};
/** Storeyed pagoda on a square plan. Returns the height of the last ridge. */
function storeys(g: Brush, ci: number, cj: number, z: number, n: number, s0: number, ds: number, h: number, o: Bays & { roof: string; over: number; tile?: Tile }): number {
  let top = z;
  for (let k = 0; k < n; k++) {
    const s = s0 - k * ds;
    const [i, j] = [ci - s / 2, cj - s / 2];
    g.solid(i, j, z, s, s, h, { top: o.wall, left: bays(i, s, z, h, 3, 0.78, o), right: bays(j, s, z, h, 3, 1, o) });
    const last = k === n - 1;
    const at = eave(g, i, j, z + h, s, s, { over: o.over, h: last ? 13 : 11, c: o.roof, tile: o.tile ?? 'barrel', curl: 2.6, br: o.over + 1, beam: shade(o.post, 0.7), block: shade(o.post, 1.25) });
    z = at(ds / 2 + 0.2);
    top = at(99);
    if (!last) rail(g, i + ds / 2 - 0.6, j + ds / 2 - 0.6, z, s - ds + 1.2, s - ds + 1.2, o.post, 2);
  }
  return top;
}
/** Bronze sorin: nine rings on a mast. */
const sorin = (g: Brush, i: number, j: number, z: number, h: number, c = '#a88a3c') => {
  g.turn(i, j, z - 1, 4, (v) => 1.6 - v * 0.2, c);
  g.rod([i, j, z], [i, j, z + h], shade(c, 0.8), 0.5);
  for (let k = 0; k < 9; k++) { const w = 2.6 - k * 0.14; const y = z + h * 0.2 + (k * h * 0.56) / 9; g.dot(i, j, y, -w, 0, 2 * w, 1, shade(c, 1.1)); g.dot(i, j, y, -w, 0.5, w, 0.5, shade(c, 0.66)); }
  g.dot(i, j, z + h, -1, -1, 2, 2, shade(c, 1.4));
};
/** Many-sided roof with upturned corners. */
function polyRoof(g: Brush, ci: number, cj: number, z: number, h: number, r0: number, r1: number, n: number, c: string, o: { curl?: number; ridge?: string; trim?: string; rot?: number } = {}) {
  const N = Math.ceil((r0 - r1) * 3.2 + h * 2.2);
  const rib = shade(c, 0.7);
  const pts: [number, number][] = [];
  for (let k = 0; k <= n; k++) { const a = ((k + (o.rot ?? 0.5)) / n) * TAU; pts.push([Math.cos(a), Math.sin(a)]); }
  for (let q = 0; q <= N; q++) {
    const t = q / N;
    const r = r1 + (r0 - r1) * t;
    const zz = z + h * ((1 - t) * 0.6 + (1 - t) ** 2.2 * 0.4);
    for (let k = 0; k < n; k++) {
      const [a, b] = [pts[k], pts[k + 1]];
      const m = (a[0] + b[0] + a[1] + b[1]) / 2;
      if (m < -0.75) continue;
      const l = 0.66 + 0.36 * Math.max(0, Math.min(1, 0.55 + ((a[0] + b[0] - a[1] - b[1]) / 2) * 0.5));
      const len = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * r * 5));
      for (let s = 0; s <= len; s++) {
        const u = s / len;
        const e = Math.abs(2 * u - 1);
        const col = e > 0.97 ? o.ridge ?? shade(c, 1.2) : q >= N - 1 ? o.trim ?? shade(c, 0.6) : Math.floor(u * len * 0.45) % 2 ? shade(c, l) : shade(rib, l + 0.12);
        g.dot(ci + (a[0] + (b[0] - a[0]) * u) * r, cj + (a[1] + (b[1] - a[1]) * u) * r, zz + (o.curl ?? 2) * t ** 3 * e ** 5, -0.25, -0.5, 0.5, 1, col);
      }
    }
  }
}
/** Roof with a sagging ridge along X and concave slopes, gable toward +X; gold trim, chofa finials. */
function sweepGable(g: Brush, i: number, j: number, z: number, a: number, b: number, h: number, c: string, o: { trim: string; border?: string; gable?: Paint; sag?: number }) {
  const m = j + b / 2;
  const zr = (t: number) => (o.sag ?? 0.35) * h * 0.4 * (2 * t - 1) ** 2;
  const fall = (d: number) => h * ((1 - d) * 0.45 + (1 - d) ** 2 * 0.55);
  const pf = tiles(shade(c, 0.84), 'slate', 3);
  for (let d = 0; d < 1; d += 0.02) g.wallX(i + 0.2, m - (d + 0.02) * (b / 2), m - d * (b / 2), z, z + fall(d), () => shade(c, 0.6));
  // gable board and its field
  for (const s of [-1, 1]) for (let d = 0; d < 1; d += 0.5 / b) {
    const y = m + (s * d * b) / 2;
    const top = z + fall(d) + zr(1);
    g.wallX(i + a - 0.8, Math.min(y, y + (s * 0.25)), Math.max(y, y + s * 0.25), z, top, (u, v) => (o.gable ? o.gable(u - m, v - z) : shade(c, 0.9)));
  }
  const n = Math.ceil((b / 2 + h) * 2);
  for (let q = 0; q <= n; q++) {
    const d = q / n;
    const v = d * (b / 2 + h);
    const y = m + (d * b) / 2;
    for (let u = 0; u < a; u += 0.25) {
      const t = u / a;
      const edge = Math.min(u, a - u) < 1.6 || d > 0.93;
      const col = d > 0.975 || Math.min(u, a - u) < 0.5 ? shade(o.trim, 0.9) : edge && o.border ? shade(o.border, 0.86) : pf(u, v) ?? c;
      g.dot(i + u, y, z + fall(d) + zr(t) * (1 - d * 0.5), 0, -0.5, 0.5, Math.max(0.5, (b / 2 + h) / n + 0.5), col);
    }
  }
  // lit far slope seen as a sliver, ridge and bargeboards
  for (let u = 0; u <= a; u += 0.25) g.dot(i + u, m, z + h + zr(u / a), 0, -1.5, 0.5, 1.5, shade(o.trim, 1.05));
  for (const s of [-1, 1]) for (let d = 0; d < 1; d += 0.01) g.dot(i + a, m + (s * d * b) / 2, z + fall(d) + zr(1), -0.5, -1, 1.5, 1.5, o.trim);
  for (const [u, dir] of [[0, -1], [a, 1]]) for (let y = 0; y < 6; y += 0.5) g.dot(i + u, m, z + h + zr(1) + y, dir * Math.sin(y * 0.6) * 1.4 - 0.5, -1, 1, 0.5, shade(o.trim, 1.15));
}
const deer = (g: Brush, i: number, j: number, graze: boolean) => {
  const c = '#a8743e';
  for (const x of [-3, -1.5, 1.5, 2.5]) g.dot(i, j, 0, x, -3, 0.5, 3, shade(c, 0.66));
  g.dot(i, j, 0, -3, -5.5, 6, 3, c);
  g.dot(i, j, 0, -3, -5.5, 6, 0.5, shade(c, 1.25));
  g.dot(i, j, 0, -3.5, -5, 1, 1.5, '#f4ede0');
  for (let k = 0; k < 3; k++) g.dot(i, j, 0, -2 + k * 1.5, -4.5, 0.5, 0.5, '#e8d4b0');
  if (graze) { g.dot(i, j, 0, 2.5, -4, 1.5, 2, c); g.dot(i, j, 0, 3.5, -2.5, 2, 1.5, shade(c, 0.9)); }
  else { g.dot(i, j, 0, 2.5, -8.5, 1, 4, c); g.dot(i, j, 0, 2.5, -9.5, 2.5, 1.5, shade(c, 1.1)); g.dot(i, j, 0, 2, -12, 0.5, 2.5, '#5a4028'); g.dot(i, j, 0, 3.5, -12, 0.5, 2.5, '#5a4028'); }
};
/** Pond boulders. */
const rocks = (g: Brush, i: number, j: number, s: number, c = '#8f8a7e', seed = 1) => {
  for (let k = 0; k < 6; k++) { const n = h2(k, seed, 17); g.turn(i + ((n % 100) / 100 - 0.5) * s * 1.6, j + (((n >> 7) % 100) / 100 - 0.5) * s, 0, s * (0.7 + (n % 4) * 0.35), (v) => s * 0.34 * Math.sqrt(Math.max(0, 1 - v / (s * 1.9))), c, (az, v) => (noise(az * 9, v / 2, seed + k) > 0.2 ? shade(c, 0.76) : null), shade(c, 1.12)); }
};
/** Trained garden pine: leaning trunk with cloud pads. */
const niwaki = (g: Brush, i: number, j: number, z: number, h: number, c = '#3a6a44') => {
  for (let y = 0; y < h; y += 0.5) g.dot(i, j, z + y, Math.sin(y / 5) * 2, 0, 1.5, 0.5, '#5a4232');
  for (const [dx, t, r] of [[-5, 0.45, 4], [5, 0.62, 4], [-2, 0.8, 4.2], [2, 1, 3.6]]) for (let k = 0; k < 40; k++) { const n = h2(k, Math.round(dx * 3 + i), 5); const a = ((n % 628) / 100); const d = ((n >> 10) % 100) / 100; g.dot(i, j, z + h * t, dx + Math.cos(a) * d * r * 1.3 - 1, Math.sin(a) * d * r * 0.45 - 1, 2, 1, shade(c, Math.sin(a) > 0.2 ? 0.72 : Math.cos(a) > 0.2 ? 1.3 : 1)); }
};

// ---------------------------------------------------------------- halls and pagodas

const IMPERIAL: Bays = { wall: '#a8322a', post: '#a02c24', lat: '#b8462e', pane: '#5a1c16', doors: 1 };
const imperialHall = (g: Brush, i: number, j: number, z: number, a: number, b: number, h: number, n: number, roof: Omit<Roof, 'over' | 'h'>, o: Bays, gablet: number, up = 19) => {
  g.solid(i, j, z, a, b, h, { top: o.wall, left: bays(i, a, z, h, n, 0.8, o), right: bays(j, b, z, h, Math.max(3, Math.round((n * b) / a)), 1.02, o) });
  const at = eave(g, i, j, z + h, a, b, { over: 5, h: 19, ...roof });
  const q = 3.4;
  const z1 = at(q);
  g.solid(i + q, j + q, z1, a - 2 * q, b - 2 * q, 4.5, { top: o.wall, left: shade(o.wall, 0.7), right: shade(o.wall, 0.9) });
  const top = eave(g, i + q, j + q, z1 + 3, a - 2 * q, b - 2 * q, { over: 5.4, h: up, ...roof, gablet });
  return { top: top(99) + 1, ends: [i + q - 5.4 + (b / 2 - q + 5.4) * (1 - gablet), i + a - q + 5.4 - (b / 2 - q + 5.4) * (1 - gablet)] };
};
function hall(p: Params): LandmarkSprite {
  const wood = !!p.wood;
  const kor = !!p.korean;
  return scene(80, 64, p.deer ? 2 : 1, 1, (g) => {
    const terr = wood ? '#b8ae9a' : kor ? '#cdc6b6' : '#e8e4da';
    if (kor) {
      // Bugaksan: granite dome over pine slopes
      g.backdrop(24, 312, (x) => 26 + 128 * Math.exp(-(((x - 126) / 62) ** 2)) + 62 * Math.exp(-(((x - 236) / 46) ** 2)), (t, r) => (t > 0.62 && r > 0.6 ? (r > 0.74 ? '#c4bcae' : '#a09a8e') : r > 0.74 ? '#7a9a5a' : r > 0.55 ? '#58804a' : '#44683e'), { seed: 6, scale: 17 });
    }
    g.floor(0, 0, 0, 80, 64, wood ? (u, v) => (Math.abs(u - 40) < 7 ? setts('#bdb29c', 2.2, 1.6)(u, v) : v > 50 ? lawn()(u, v) : setts('#c4b99f', 1.4, 1.1)(u, v)) : setts(kor ? '#bfb6a4' : '#a8a296', kor ? 2.6 : 1.8, kor ? 1.6 : 0.9));
    const n = wood ? 1 : kor ? 2 : 3;
    const th = wood ? 5 : 5.6;
    for (let k = 0; k < n; k++) {
      const [i, j, a, b] = [6 + k * 3, 4 + k * 2.6, 68 - k * 6, 50 - k * 5.6];
      g.solid(i, j, k * th, a, b, th, { top: setts(shade(terr, 0.98), 2, 1.6), left: (u, v) => { const y = v - k * th; return y > th - 1 ? shade(terr, 0.92) : y < 1 ? shade(terr, 0.7) : u % 2.4 < 0.3 ? shade(terr, 0.86) : shade(terr, 0.76); }, right: (u, v) => { const y = v - k * th; return y > th - 1 ? shade(terr, 1.08) : u % 2.4 < 0.3 ? shade(terr, 1.04) : shade(terr, 0.94); } });
      if (!wood) rail(g, i, j, (k + 1) * th, a, b, terr, 3, [33, 47]);
    }
    const z = n * th;
    const jf = 4 + (n - 1) * 2.6 + 50 - (n - 1) * 5.6;
    for (const [i, w] of wood ? [[33, 14]] : [[34, 3.4], [38, 4], [42.6, 3.4]]) steps(g, i, jf, w, z, i === 38 ? shade(terr, 0.94) : terr, wood ? 0.8 : 0.62);
    const [hi, hj, ha, hb] = [14, 12, 52, 26];
    const w: Bays = wood ? { wall: '#e8dfca', post: '#5f4030', lat: '#6a4a36', pane: '#2a1c14', doors: 1 } : kor ? { wall: '#a8402e', post: '#96382a', lat: '#4f8a74', pane: '#2a4a40', doors: 1 } : IMPERIAL;
    const c = wood ? '#59636a' : kor ? '#5f6b70' : '#d79c2a';
    const top = imperialHall(g, hi, hj, z, ha, hb, wood ? 32 : 21, wood ? 7 : kor ? 5 : 11, { c, tile: 'barrel', ridge: wood ? '#434c52' : kor ? '#d8d4c8' : '#b87a1c', beam: wood ? '#4a3226' : kor ? '#3a8070' : '#2f6a86', block: wood ? '#8a6248' : kor ? '#c8563a' : '#5aa07a', curl: wood ? 3 : kor ? 4.4 : 4 }, w, kor ? 0.42 : 0, wood ? 24 : 20);
    shibi(g, top.ends[0], top.ends[1], hj + hb / 2, top.top, wood ? GOLD : kor ? '#6f7a7e' : '#c98a22', wood ? 1.5 : 1.1);
    if (wood) {
      // cusped gable over the entrance, octagonal bronze lantern
      for (let x = -7; x <= 7; x += 0.25) { const y = 5 * Math.cos((x / 7) * 1.5) ** 1.4; for (let d = 0; d < 6; d += 0.5) g.dot(40 + x, 42 - d, 45 + y + d * 0.7, 0, -1, 0.5, 1, shade(c, d < 0.5 ? 1.25 : 0.84)); g.wallY(42.05, 40 + x, 40.25 + x, 43, 44 + y, () => '#4a3226'); }
      g.turn(40, 60, 0, 3, () => 1.8, '#9a917e');
      g.turn(40, 60, 3, 6, () => 0.7, '#5f6a5a');
      g.turn(40, 60, 9, 5, () => 1.8, '#6a7a66', (az) => ((az * 8) % 1 < 0.2 ? '#46524a' : (az * 30) % 1 < 0.4 ? '#8a9a7a' : null));
      polyRoof(g, 40, 60, 14, 4, 2.8, 0.3, 8, '#56645a', { curl: 1 });
      for (const [i, j] of [[3, 40], [76, 8]]) g.tree(i, j, 0, 7, '#4a7038');
    } else {
      // guardian beasts, incense tripods, the tablet over the door
      for (const [i, s] of [[29, 1], [50, -1]]) { g.solid(i, 60, 0, 2.6, 2.4, 3, masonry('#d8d0bc', 2, 2, 1.4)); const d = kor ? '#a8a294' : '#8a6a34'; g.turn(i + 1.3, 61.2, 3, 7, (v) => (v < 4 ? 1 - v * 0.08 : v < 4.6 ? 0.6 : 0.9), d, (az, v) => ((az * 12 + v * s) % 1 < 0.3 ? shade(d, 0.7) : null)); }
      for (let k = 0; k < 8; k++) if (Math.abs(k - 3.5) > 1) g.turn(12 + k * 8, 58, 0, 5, (v) => (v < 1.5 ? 0.6 : v < 4 ? 1.1 : 0.8), kor ? '#9a9486' : '#5a5038');
      g.wallY(hj + hb + 0.2, 38.4, 41.6, z + 15.6, z + 20.4, (u, v) => (u < 38.8 || u > 41.2 || v < z + 16.2 || v > z + 19.8 ? '#d8a83a' : (u * 2) % 1 < 0.4 ? '#e8c860' : '#1f3a6a'));
      if (kor) for (let k = 0; k < 10; k++) for (const i of [34, 46]) g.solid(i, 52 + k * 1.2, 0, 0.6, 0.6, 2.4, plain('#aaa492'));
    }
    g.crowd(4, 57, 72, 6, 24, 301, 0);
  }, (g, f) => {
    if (p.deer) for (const [i, j, k] of [[8, 57, 0], [18, 61, 1], [27, 58, 0], [52, 61, 1], [60, 57, 0], [71, 61, 1], [74, 50, 0]]) deer(g, i, j, (k + f) % 2 === 0);
  });
}
const heaven = (): LandmarkSprite => scene(80, 64, 1, 1, (g) => {
  g.floor(0, 0, 0, 80, 64, (u, v) => (Math.abs(u - 40) < 4 || Math.abs(v - 32) < 4 || Math.hypot(u - 40, v - 32) < 31 ? setts('#b8b1a2', 2, 1.2)(u, v) : lawn()(u, v)));
  for (const [i, j] of [[5, 5], [12, 3], [74, 6], [76, 16], [5, 56], [74, 58]]) g.cypress(i, j, 0, 20, '#3a5a3a');
  const m = '#ece9e0';
  // three marble terraces with balustrades and dragon-head spouts
  for (let k = 0; k < 3; k++) {
    const r = 28 - k * 4.4;
    const z = k * 6;
    g.turn(40, 32, z, 6, () => r, m, (az, v) => (v > 5 ? null : v > 4.2 ? '#c9c4b6' : (az * 60) % 1 < 0.1 ? '#cfcabc' : v < 1 ? '#d6d1c4' : null), '#dedacd');
    // balustrade, open where the stairs come up
    for (const near of [false, true]) for (let q = 0; q < 720; q++) {
      const t = (q / 720) * TAU;
      const [x, y] = [Math.cos(t) * (r - 0.4), Math.sin(t) * (r - 0.4)];
      if (x + y > 0 !== near || (Math.min(Math.abs(x), Math.abs(y)) < 3.2 && x + y > 0)) continue;
      const post = q % 13 < 3;
      const l = 0.84 + 0.16 * Math.max(0, Math.min(1, 0.5 + (x - y) / r / 2));
      g.dot(40 + x, 32 + y, z + 6, 0, post ? -4 : -3, 0.5, post ? 4 : 3, shade(post ? '#fffdf6' : near ? '#e6e2d5' : '#d2cdbf', l));
      if (!post) g.dot(40 + x, 32 + y, z + 6, 0, -2.5, 0.5, 0.5, shade('#b4afa0', l));
    }
  }
  for (const s of [0, 1]) for (let k = 0; k < 14; k++) { const z = 18 * (1 - k / 14); const d = 19 + k * 0.72; if (s) g.solid(40 + d, 29, 0, 0.72, 6, z, { top: '#f2efe6', left: '#b0ab9d', right: Math.abs(k % 2) ? '#d8d4c6' : '#e6e2d6' }); else g.solid(37, 32 + d, 0, 6, 0.72, z, { top: '#f2efe6', left: k % 2 ? '#b0ab9d' : '#bdb8aa', right: '#d8d4c6' }); }
  const blue = '#2c4f8c';
  const drum = (z: number, h: number, r: number, low: boolean) => {
    g.turn(40, 32, z, h, () => r, '#a8322a', (az, v) => { const x = (az * 24) % 1; return x < 0.16 ? '#c04434' : x > 0.92 ? '#74201a' : v > h - 5 ? (v > h - 1 ? '#c79a3c' : (Math.floor(az * 110) + Math.floor(v)) % 2 ? '#2f7a86' : '#d0a040') : low && v > 5 ? ((Math.floor(az * 150) + Math.floor(v / 1.1)) % 2 ? '#c98a3a' : '#5a2018') : '#8f2a22'; });
    g.turn(40, 32, z + h, 4, (v) => r + v * 0.7, '#2f6a74', (az, v) => ((az * 48) % 1 < 0.3 + v * 0.1 ? '#c79a3c' : null));
  };
  const roof = (z: number, h: number, r: number, r1: number) => {
    g.turn(40, 32, z, 1.2, () => r, '#c79a3c', (az) => ((az * 90) % 1 < 0.5 ? '#2a4a80' : null));
    g.turn(40, 32, z + 1.2, h, (v) => { const t = v / h; return r1 + (r - r1) * (1 - t) ** 1.55; }, blue, (az, v) => { const x = (az * 74) % 1; return x < 0.3 ? '#1e3a6c' : x > 0.76 ? '#5a80b8' : v < 1.2 ? '#4a70a8' : null; });
  };
  g.turn(40, 32, 18, 2, () => 15.6, m, undefined, '#e4e0d4');
  drum(20, 24, 13, true);
  roof(47, 13, 19.4, 11);
  drum(57, 9, 10.6, false);
  roof(69, 12, 16.4, 8.6);
  drum(78.6, 8, 8.2, false);
  roof(89.6, 26, 13.6, 1.6);
  g.turn(40, 32, 116, 3, () => 1.8, '#b88a24');
  g.ball(40, 32, 122, 2.2, '#e8bc3c');
  g.turn(40, 32, 126, 4, (v) => 0.6 * (1 - v / 5), '#e8bc3c');
  g.crowd(33, 54, 14, 8, 14, 302, 0);
  g.crowd(4, 28, 7, 8, 5, 303, 0);
  g.crowd(68, 28, 10, 8, 8, 304, 0);
});
const incense = (): LandmarkSprite => scene(80, 64, 2, 1, (g) => {
  // Longevity Hill: pine slope with the axis of terraces up to the Tower of Buddhist Incense
  const zf = (i: number, j: number) => { const d = Math.max(0, 1 - Math.hypot((i - 40) / 42, (j - 16) / 26) ** 1.6); return j > 43 ? 0 : d * 76 * Math.min(1, (43 - j) / 8) + noise(i / 5, j / 5, 3) * 5 * d; };
  g.terrain(0, 0, 80, 44, zf, (i, j, z) => (z < 1 ? '#a8a08e' : h2(Math.floor(i * 2), Math.floor(j * 2), 3) % 5 < 2 ? '#528a3c' : '#62a046'));
  const T: V3[] = [];
  for (let k = 0; k < 90; k++) { const n = h2(k, 71); T.push([2 + (n % 760) / 10, 1 + ((n >>> 10) % 400) / 10, n >>> 20]); }
  T.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  const plant = (from: number, to: number) => { for (const [i, j, n] of T) if (i + j >= from && i + j < to && !(Math.abs(i - 40) < 14 && j > 6)) (n % 3 ? g.tree(i, j, zf(i, j) - 1, 3.4 + (n % 3) * 0.6, pick(['#4f7a3e', '#5f8c46', '#44683a'], n)) : g.cypress(i, j, zf(i, j) - 1, 14, '#355a38')); };
  plant(0, 50);
  const st = '#c4b498';
  g.solid(27, 8, 0, 26, 22, 78, { top: setts('#cfc4ae', 2, 1.6), left: (u, v) => { const x = Math.abs(u - 40); const y = v; return Math.abs(x - (76 - y) * 0.16) < 0.9 && y > 34 ? '#e8e0ce' : Math.abs(x - (76 - y) * 0.16) < 1.5 && y > 34 ? '#7a6c54' : ashlar(shade(st, LEFT), 3, 5, 3)(u, v); }, right: ashlar(shade(st, RIGHT), 4, 5, 3) });
  rail(g, 27, 8, 78, 26, 22, '#e8e4da', 3);
  // octagonal tower, four eaves in yellow and green glaze
  let z = 79;
  const [ci, cj] = [40, 18.4];
  g.turn(ci, cj, z, 2, () => 10.4, '#e0dccf', undefined, '#d4cfc0');
  z += 2;
  const o8 = (r: number): [number, number][] => { const l: [number, number][] = []; for (let k = 0; k < 8; k++) { const a = ((k + 0.5) / 8) * TAU; l.push([ci + Math.cos(a) * r, cj + Math.sin(a) * r]); } return [l[3], l[2], l[1], l[0], l[7], l[6]]; };
  [9.2, 8, 7, 5.8].forEach((r, k) => {
    const h = [22, 18, 16, 8][k];
    g.loft(z, h, () => o8(r), (s, u, zz, len) => { const l = [0.7, 0.8, 0.94, 1.06, 1][s]; const x = Math.min(u, len - u); const y = zz - z; return x < 0.4 ? shade('#b03a2c', l * 1.1) : y > h - 4 ? ((Math.floor(u * 3) + Math.floor(y)) % 2 ? shade('#3a8070', l) : shade('#c79a3c', l)) : y < 4 ? (y > 3 ? shade('#d8cfb8', l) : shade('#8a2c22', l)) : (Math.floor(u * 4) + Math.floor(zz)) % 2 ? shade('#b8462e', l) : '#4a1c16'; });
    const last = k === 3;
    polyRoof(g, ci, cj, z + h + 1, last ? 17 : 8, r + 4.4, last ? 0.6 : r - 1.6, 8, k % 2 ? '#3f8a5c' : '#d79c2a', { curl: 3, trim: k % 2 ? '#d79c2a' : '#3f8a5c', ridge: k % 2 ? '#d8a83a' : '#4a9a6a' });
    z += h + (last ? 18 : 8);
  });
  g.turn(ci, cj, z - 1, 9, (v) => (v < 3 ? 1.2 : v < 6 ? 0.8 : 0.4), '#d8a83a');
  plant(50, 200);
  // Hall that Dispels the Clouds, the Long Corridor along the shore
  imperialHall(g, 32, 33, 3, 16, 7, 9, 5, { c: '#d79c2a', beam: '#2f6a86', block: '#5aa07a', br: 5, curl: 2 }, IMPERIAL, 0.3, 9);
  g.solid(1, 42, 0, 78, 5, 1.6, masonry('#d8d2c2', 5, 2, 2));
  for (const [i, a] of [[2, 30], [48, 30]]) { g.solid(i, 43, 1.6, a, 2.4, 9, { top: '#6a4a3a', left: (u, v) => ((u - i) % 1.8 < 0.36 ? '#3a7a5a' : v > 8.6 ? ((Math.floor(u * 2) % 3) ? '#3a70a0' : '#c8563a') : v < 4 ? '#8a2c22' : '#4a5a5a'), right: '#3a7a5a' }); g.gableX(i, 43, 10.6, a, 2.4, 2.6, '#6a7478', { gable: '#a8322a' }); }
  g.solid(38, 47, 0, 4, 1, 1.6, masonry('#e4dece', 5, 2, 2));
  for (const i of [36, 43]) g.solid(i, 45.6, 1.6, 0.8, 0.8, 13, plain('#b03a2c'));
  g.solid(35.6, 45.4, 12, 9, 1.2, 4, { top: '#2f6a86', left: (u) => (Math.floor(u * 2) % 2 ? '#3a8070' : '#c79a3c'), right: '#c79a3c' });
  g.gableX(35.6, 45.4, 16, 9, 1.2, 3, '#d79c2a', { gable: '#a8322a' });
}, (g, f) => {
  g.water(0, 48, 80, 16, f);
  g.crowd(4, 45.6, 72, 1, 14, 305, 1.6, f);
  const i = 14 + f * 3;
  g.hull(i, 56, 15, 4, 3, '#a8402e', { stripe: '#d8a83a', deck: '#c4a878' });
  g.solid(i + 3, 54.8, 3, 8, 2.6, 6, { top: '#a8322a', left: (u) => ((u - i) % 1.6 < 0.4 ? '#b8462e' : '#e8d8a8'), right: '#c8563a' });
  g.sweepRoof(i + 2, 53.8, 9, 10, 4.6, 4, '#d79c2a', { curl: 1.6 });
  for (let k = 0; k < 7; k++) g.dot(50 + (k % 4) * 6, 51 + k * 1.6, 0, 0, -1, 4, 1, '#7aa84a');
});
const senso = (): LandmarkSprite => scene(80, 64, 1, 1, (g) => {
  g.floor(0, 0, 0, 80, 64, setts('#bdb5a6', 2, 1.6));
  const red = '#b8402c';
  const roof = '#66757a';
  const w: Bays = { wall: '#ece4d4', post: red, lat: '#a8382a', pane: '#e8dcc4', doors: 1 };
  for (const [i, j] of [[3, 3], [3, 36], [77, 4], [77, 34]]) g.tree(i, j, 0, 6, i > 70 ? '#e4b4c4' : '#5f8c46');
  // main hall under its steep tiled roof
  g.solid(4, 5, 0, 38, 24, 7, masonry('#c9c1b0', 3, 3, 2.4));
  rail(g, 4, 5, 7, 38, 24, red, 3, [17, 29]);
  steps(g, 18, 29, 10, 7, '#cfc7b6');
  g.solid(8, 9, 7, 30, 16, 17, { top: red, left: bays(8, 30, 7, 17, 7, 0.82, w), right: bays(9, 16, 7, 17, 4, 1, w) });
  eave(g, 8, 9, 24, 30, 16, { over: 5, h: 27, c: roof, gablet: 0.36, curl: 4, beam: '#8a2c20', block: '#d8b060', ridge: '#4a565a' });
  shibi(g, 13, 33, 17, 58, GOLD, 1.1);
  // five-storey pagoda
  g.solid(52, 6, 0, 22, 22, 5, masonry('#c9c1b0', 4, 3, 2.4));
  const t = storeys(g, 63, 17, 5, 5, 12.4, 0.8, 12, { ...w, roof, over: 4.2 });
  sorin(g, 63, 17, t, 34);
  // Nakamise: two rows of stalls with red shutters, striped awnings
  for (const j of [34, 45]) for (let k = 0; k < 7; k++) {
    const i = 16 + k * 6.6;
    g.solid(i, j, 0, 6.2, 4, 9, { top: '#8f8a80', left: (u, v) => (v > 7 ? '#a8382a' : v > 1 && v < 6.4 ? pick(['#e8c070', '#d8584a', '#6a9ab0', '#e8dcc4'], h2(Math.floor(u * 1.6), Math.floor(v / 2), k)) : '#5a3a2a'), right: '#d8cdb8' });
    g.gableX(i - 0.2, j, 9, 6.6, 4, 3, '#6a7478', { gable: '#ece4d4' });
    g.floor(i, j + 4, 7, 6.2, 1.4, (u) => (Math.floor(u * 1.6) % 2 ? '#c8402e' : '#f0ead8'));
  }
  g.crowd(12, 39, 52, 5, 34, 306, 0);
  // Kaminarimon with the great paper lantern
  const [gi, gj] = [28, 53];
  g.solid(gi, gj, 0, 5.4, 5, 25, { top: red, left: (u, v) => (u - gi < 0.8 || u - gi > 4.6 || v > 22 ? shade(red, 0.82) : v < 2 ? '#8f8a80' : v > 5 && v < 18 && u - gi > 1.4 && u - gi < 4 ? (v > 13 ? '#3a8a7a' : '#2f6a5a') : '#4a2018'), right: shade(red, 1) });
  g.solid(gi + 16.6, gj, 0, 5.4, 5, 25, { top: red, left: (u, v) => (u - gi < 17.4 || u - gi > 21.2 || v > 22 ? shade(red, 0.82) : v < 2 ? '#8f8a80' : v > 5 && v < 18 && u - gi > 18 && u - gi < 20.6 ? (v > 13 ? '#d8c8a8' : '#b8402c') : '#4a2018'), right: shade(red, 1) });
  g.solid(gi, gj, 21, 22, 5, 5, { top: red, left: (u, v) => (v > 25 ? '#d8b060' : u % 2 < 0.4 ? '#8a2c20' : shade(red, 0.82)), right: red });
  eave(g, gi, gj, 25, 22, 5, { over: 4, h: 15, c: roof, gablet: 0.34, curl: 3.4, beam: '#8a2c20', block: '#d8b060', ridge: '#4a565a' });
  g.turn(gi + 11, gj + 5, 3, 18, (v) => 2.7 + 0.8 * Math.sin((v / 18) * Math.PI), '#cc3424', (az, v) => (v < 1.6 || v > 16.4 ? '#1f1c1a' : v % 1.8 < 0.5 ? '#a8281c' : null));
  for (const [x, y, w2, h] of [[-2.5, 7, 5, 1], [-0.5, 5, 1, 9], [-2, 11, 4, 1], [-2.5, 14, 5, 1], [-2.5, 14, 1, 3], [1.5, 14, 1, 3]]) g.dot(gi + 13.4, gj + 7.4, 22, x, y, w2, h, '#1f1c1a');
  // jinrikisha and visitors in the forecourt
  g.crowd(4, 59.6, 72, 3.6, 22, 307, 0);
});
const fiveStorey = (): LandmarkSprite => scene(80, 64, 1, 1, (g) => {
  g.floor(0, 0, 0, 80, 64, (u, v) => (Math.abs(u - 40) < 4 ? setts('#bdb29c', 2, 1.6)(u, v) : (u + Math.sin(v / 5)) % 1.6 < 0.3 ? '#c4baa2' : '#d2c9b2'));
  for (const [i, j] of [[8, 8], [24, 4], [70, 8], [76, 24], [6, 30]]) g.tree(i, j, 0, 7, pick(LEAF, i + j));
  g.solid(26, 18, 0, 28, 28, 6, masonry('#bfb6a4', 3, 3, 2.4));
  steps(g, 36, 46, 8, 6, '#c4bba8');
  const t = storeys(g, 40, 32, 6, 5, 17, 1.5, 16, { wall: '#e8dfca', post: '#6a4434', lat: '#5f4030', roof: '#4f585e', over: 6 });
  sorin(g, 40, 32, t, 44);
  for (const [i, j] of [[10, 54], [70, 54]]) { rocks(g, i, j, 5, '#8f8a7e', i); niwaki(g, i + 3, j + 2, 0, 16); }
  g.crowd(30, 50, 20, 12, 10, 308, 0);
});
const kinkaku = (): LandmarkSprite => scene(80, 64, 2, 2, (g) => {
  g.backdrop(24, 312, (x) => 44 + 20 * Math.sin(x / 40 + 1) + 10 * Math.sin(x / 17), (_t, r) => (r > 0.72 ? '#6f9450' : r > 0.55 ? '#4f7a42' : '#3a5f38'), { seed: 3, scale: 9 });
  g.floor(0, 0, 0, 80, 64, '#3f6f62');
}, (g, f) => {
  g.water(0, 0, 80, 64, f, '#4a7a6c');
  g.solid(0, 0, 0, 80, 9, 4, { top: '#7a9450', left: rocky('#8f8a78', 3).left, right: rocky('#8f8a78', 4).right });
  for (let k = 0; k < 16; k++) (k % 3 ? g.pine : g.tree)(3 + k * 5, 3 + (k % 3) * 2, 4, k % 3 ? 26 + (h2(k, 4) % 12) : 7, k % 3 ? '#3a6440' : pick(LEAF, k));
  // mirror image, broken by ripples
  for (let y = 0; y < 46; y += 0.5) {
    const n = h2(Math.floor(y * 2) + f * 7, 3);
    if (n % 4 === 0) continue;
    const w = y < 14 ? 44 : y < 30 ? 38 : 26 * (1 - (y - 30) / 17);
    const x0 = Math.max(-w * 0.62 + ((n >> 4) % 5) * 0.5, 2 * (y - 39));
    if (x0 < w * 0.6) g.dot(41, 39, 0, x0, y + 10, w * 0.6 - x0, 0.5, y < 12 ? 'rgba(180,150,100,0.35)' : y < 32 ? 'rgba(222,176,56,0.42)' : 'rgba(80,64,44,0.4)');
  }
  g.solid(28, 18, 0, 27, 22, 3, masonry('#a8a290', 3, 2, 2));
  // Hosui-in: open veranda, unpainted posts and white plaster
  const [i, j, a, b] = [31, 21, 20, 15];
  g.solid(i - 1.6, j - 1.6, 4, a + 3.2, b + 3.2, 0.8, plain('#7a5a40'));
  g.solid(i, j, 3, a, b, 15, { top: '#5a4636', left: (u, v) => { const x = (u - i) % 4; return x < 0.4 ? '#5a4030' : v > 14 ? '#5a4030' : v > 11 ? '#d8cfba' : v < 4.4 ? '#6a4c36' : (Math.floor(u * 3) % 4 === 0 ? '#8a6a4a' : '#3a2c22'); }, right: (u, v) => { const x = (u - j) % 3.75; return x < 0.4 ? '#7a5840' : v > 11 || x > 2 ? '#f0e8d6' : v < 4.4 ? '#8a6448' : '#4a3a2c'; } });
  rail(g, i - 1.6, j - 1.6, 4.8, a + 3.2, b + 3.2, '#8a6448', 2.6);
  // fishing deck to the west
  g.solid(23, 31, 3, 7, 5, 8, { top: '#5a4636', left: (u) => ((u - 23) % 2.2 < 0.4 ? '#5a4030' : '#2f2620'), right: '#4a382c' });
  g.sweepRoof(21.6, 29.6, 11, 10, 8, 6, '#6a5444', { tile: 'thatch', curl: 1.4 });
  const leaf = (k: number, u0: number, len: number, z: number, h: number, n: number): Paint => (u, v) => {
    const w = len / n;
    const x = (u - u0) % w;
    const y = v - z;
    if (x < 0.34 || y > h - 1.4) return shade('#c8942a', k);
    if (y < 3.6) return y > 3 || x % 0.8 < 0.2 ? shade('#e8bc48', k) : shade('#b8862a', k);
    return Math.floor((u - u0) / w) % 2 ? shade((Math.floor(u * 2.4) % 2 ? '#e4b440' : '#d8a636'), k) : y > 4.6 && y < h - 2.4 ? ((Math.floor(u * 3.4) + Math.floor(v / 1.2)) % 2 ? shade('#f0cc60', k) : shade('#a87a24', k)) : shade('#e4b440', k);
  };
  g.brackets(i, j, 18, a, b, 3, '#c8942a', '#e8bc48');
  g.solid(i - 1.6, j - 1.6, 20, a + 3.2, b + 3.2, 0.8, plain('#e0b040'));
  g.solid(i, j, 21, a, b, 14, { top: GOLD, left: leaf(0.84, i, a, 21, 14, 5), right: leaf(1.06, j, b, 21, 14, 4) });
  rail(g, i - 1.6, j - 1.6, 20.8, a + 3.2, b + 3.2, '#e0b040', 2.8);
  eave(g, i, j, 35, a, b, { over: 4.4, h: 15, c: '#7a604c', tile: 'thatch', curl: 2.6, beam: '#c8942a', block: '#f0cc60', ridge: '#5a4434' });
  g.solid(i + 4, j + 3, 47, 12, 9, 13, { top: GOLD, left: leaf(0.84, i + 4, 12, 47, 13, 3), right: leaf(1.06, j + 3, 9, 47, 13, 3) });
  rail(g, i + 3, j + 2, 47, 14, 11, '#e0b040', 2.6);
  eave(g, i + 4, j + 3, 60, 12, 9, { over: 4, h: 15, c: '#7a604c', tile: 'thatch', curl: 2.6, beam: '#c8942a', block: '#f0cc60', ridge: '#5a4434' });
  // the bronze phoenix
  g.turn(41, 28.5, 80, 4, () => 0.9, GOLD);
  for (const [x, y, w, h] of [[-1, -5, 3, 2.5], [1.5, -8, 1, 3.5], [1.5, -8.5, 2, 1], [-4.5, -8, 1, 4], [-3.5, -7, 1, 3.5], [-2.5, -6, 1.5, 2.5], [-0.5, -3, 0.5, 3], [1, -3, 0.5, 3]]) g.dot(41, 28.5, 84, x, y, w, h, x < -2 ? '#c8942a' : '#f0cc60');
  for (const [u, v, s] of [[10, 30, 5], [67, 24, 5], [16, 53, 4], [66, 52, 5]]) { rocks(g, u, v, s, '#8f8a7e', u); niwaki(g, u, v, 2, 15); }
});
const kiyomizu = (): LandmarkSprite => scene(80, 64, 2, 2, (g) => {
  const zf = (i: number, j: number) => { const e = j < 24 ? 1 : Math.max(0, 1 - (j - 24) / 17); return 46 * e * e * (3 - 2 * e) + (j < 12 ? (12 - j) * 2.2 : 0) + noise(i / 6, j / 5, 3) * 3 * (e > 0.95 && i > 14 && i < 64 ? 0.1 : 1); };
  g.terrain(0, 0, 80, 64, (i, j) => Math.max(0, zf(i, j)), (i, j, _z, s) => (s > 0.62 ? '#8a7a5c' : Math.abs(j - 57 - 2 * Math.sin(i / 9)) < 1.8 ? '#cdbd9c' : h2(Math.floor(i * 2), Math.floor(j * 2), 3) % 5 < 2 ? '#5c9a42' : '#69aa4b'));
  g.wallX(80, 0, 64, 0, 90, (u, v) => (v < zf(80, u) ? strata('#8a7a5c', 3, 5)(u, v) : null));
  for (let k = 0; k < 46; k++) { const n = h2(k, 41); const i = 1 + (k % 16) * 5 + (n % 3); const j = 1 + Math.floor(k / 16) * 3.4 + ((n >> 4) % 2); g.tree(i, j, zf(i, j) - 1, 5 + (n % 3), pick(LEAF, n >> 6)); }
  // three-storey vermilion pagoda up the slope
  const t = storeys(g, 71, 15, zf(71, 21) - 2, 3, 9.6, 1, 11, { wall: '#ece4d4', post: '#c8482e', lat: '#b8402c', roof: '#5f6b70', over: 3.6 });
  sorin(g, 71, 15, t, 26);
  // main hall: vast cypress-bark roof
  const [hi, hj, ha, hb, hz] = [15, 9, 42, 17, 47];
  const w: Bays = { wall: '#d8ccb4', post: '#6a4a34', lat: '#5a3e2c', pane: '#2a1e16', doors: 3 };
  g.solid(hi, hj, hz, ha, hb, 15, { top: '#5a4030', left: bays(hi, ha, hz, 15, 9, 0.84, w), right: bays(hj, hb, hz, 15, 4, 1, w) });
  // the stage on its keyed zelkova pillars
  const D = 22;
  const S0 = 27;
  const depth = (j: number) => Math.max(0, zf(30, j) - 1);
  for (let r = 0; r < 5; r++) {
    const j = S0 + r * (D / 4.2);
    for (let i = 17; i <= 57; i += 5) g.turn(i, j, depth(j), 45 - depth(j), () => 0.55, '#8a6242', (az, v) => ((az * 6 + v * 0.03) % 1 < 0.2 ? '#6a4a30' : null));
    for (let z = 8; z < 44; z += 9) if (z > depth(j)) g.solid(16, j - 0.2, z, 42.4, 0.5, 1.4, { top: '#a87c56', left: '#6a4a30', right: '#9a7048' });
    for (let i = 17; r < 4 && i <= 57; i += 5) for (let z = 12; z < 44; z += 9) if (z > depth(j) + 4) g.solid(i - 0.2, j, z, 0.5, D / 4.2, 1.4, { top: '#a87c56', left: '#6a4a30', right: '#94683f' });
  }
  g.solid(14, 25, 45, 46, 25, 2, { top: (u, v) => (v % 1.1 < 0.16 ? '#a8845c' : Math.floor(u / 6 + Math.floor(v / 1.1) * 0.4) % 3 ? '#c8a478' : '#d0ae84'), left: '#8a6444', right: '#b48a5c' });
  eave(g, hi, hj, hz + 15, ha, hb, { over: 6, h: 33, c: '#7a5e4a', tile: 'thatch', curl: 3.6, beam: '#5a4030', block: '#a07850', ridge: '#54402f', br: 7, sag: 0.5 });
  g.sweepRoof(12, 25, 62, 13, 10, 11, '#7a5e4a', { tile: 'thatch', curl: 2, gablet: 0.4 });
  g.sweepRoof(47, 25, 62, 13, 10, 11, '#7a5e4a', { tile: 'thatch', curl: 2, gablet: 0.4 });
  for (const i of [13.6, 23.2, 48.6, 58]) g.turn(i, 34, 47, 14, () => 0.5, '#7a5638');
  rail(g, 14, 25, 47, 46, 25, '#a07850', 4);
  g.crowd(16, 38, 42, 10, 20, 309, 47);
  for (let k = 0; k < 24; k++) { const n = h2(k, 43); const i = 2 + (n % 76); const j = k % 3 ? 52 + ((n >> 7) % 10) : 40 + ((n >> 7) % 10); if (i > 11 && i < 62 && j < 54) continue; g.tree(i, j, Math.max(0, zf(i, j)) - 0.5, 4.4 + (n % 3), pick(LEAF, n >> 5)); }
}, (g, f) => {
  // Otowa spring falling in three threads
  g.solid(66, 43, 0, 8, 2, 22, { top: '#9a9484', left: ashlar('#7a7566', 3, 4, 2.4), right: ashlar('#9a9484', 4, 4, 2.4) });
  for (let k = 0; k < 3; k++) for (let y = 0; y < 20; y += 0.5) g.dot(68 + k * 2, 46, y, 0, 0, 1, 0.5, (y * 2 + f * 3 + k) % 6 < 2 ? '#ffffff' : '#c4e0ea');
  g.floor(65, 46, 0.4, 10, 3.4, '#6aa0b0');
  g.crowd(4, 55, 70, 5, 10, 310, 0, f);
});
const tiananmen = (): LandmarkSprite => scene(80, 64, 2, 2, (g) => {
  g.floor(0, 0, 0, 80, 64, setts('#b4aea2', 2.4, 1.8));
  const red = '#a83228';
  // vermilion platform with five vaults over a marble plinth
  const [i0, j0, a, b, H] = [5, 6, 70, 26, 38];
  const arcs: [number, number, number][] = [[14, 3, 16], [25, 3.4, 18], [40, 4.4, 22], [55, 3.4, 18], [66, 3, 16]];
  const pw = plaster(shade(red, 0.8), 3);
  g.solid(i0, j0, 0, a, b, H, { top: setts('#b0a898', 2, 2), left: (u, v) => {
    for (const [c, r, h] of arcs) { const x = Math.abs(u - c); const t = h - r * 2.45 + Math.sqrt(Math.max(0, 1 - (x / r) ** 2)) * r * 2.45; if (x < r && v < t) return x > r - 0.5 || v > t - 1.4 ? '#8a261e' : u - c < 0 - r * 0.35 ? '#6a4038' : '#241812'; if (x < r + 0.6 && v < t + 1.6) return '#bf5a4a'; }
    if (v < 3) return '#d0cabc';
    if (v > H - 2) return '#c98a22';
    if (v > H - 4) return u % 1 < 0.5 ? '#8a5a18' : '#c98a22';
    return pw(u, v);
  }, right: (u, v) => (v < 3 ? '#e8e2d4' : v > H - 2 ? '#e4a834' : plaster(red, 4)(u, v)) });
  rail(g, i0 + 0.5, j0 + 0.5, H, a - 1, b - 1, '#e8e4da', 3.4);
  // slogans and portrait stay unlettered shapes at this size
  for (const [u0, u1] of [[17.5, 33], [47, 62.5]]) g.wallY(j0 + b + 0.1, u0, u1, 25, 31, (u, v) => (v < 25.8 || v > 30.2 || u < u0 + 0.4 || u > u1 - 0.4 ? '#d8b060' : (u * 1.1) % 1.6 < 1 && h2(Math.floor(u * 3), Math.floor(v * 1.4), 5) % 3 ? '#a83228' : '#f2ece0'));
  g.wallY(j0 + b + 0.1, 38.2, 41.8, 24, 34, (u, v) => (u < 38.6 || u > 41.4 || v < 25 || v > 33 ? '#c9a040' : Math.hypot((u - 40) * 2.4, v - 30) < 1.6 ? '#c89a78' : v < 28.4 && Math.abs(u - 40) < 1 ? '#6a7480' : '#a8b8b4'));
  // gate tower, nine bays
  const w: Bays = { ...IMPERIAL, doors: 0 };
  const top = imperialHall(g, 14, 10, H, 52, 17, 15, 9, { c: '#d79c2a', ridge: '#b87a1c', beam: '#2f6a86', block: '#5aa07a', curl: 4 }, w, 0.36, 17);
  shibi(g, top.ends[0], top.ends[1], 18.5, top.top, '#c98a22', 1.1);
  for (let k = 0; k < 8; k++) { const i = 17 + k * 6.6; g.turn(i, 28.4, H + 3, 6.6, (v) => 0.5 + 0.9 * Math.sin((v / 6.6) * Math.PI), '#d8301f', (az, v) => (v < 0.8 || v > 5.8 ? '#e0b040' : (az * 14) % 1 < 0.25 ? '#a82016' : null)); }
  for (let k = 0; k < 8; k++) for (const [i, j] of [[6 + k * 9.7, j0 + b]]) { g.rod([i, j, H], [i, j, H + 17], '#c9cdd0', 0.5); for (let x = 0; x < 6; x += 0.5) g.dot(i, j, H + 17, 0.5 + x, Math.sin(x) * 0.5, 0.5, 4, x < 2 ? '#e04a30' : '#d02a20'); }
}, (g, f) => {
  // moat and marble bridges
  g.water(0, 38, 80, 8, f, '#5a8a94');
  for (const j of [37.4, 46]) { g.solid(0, j, 0, 80, 0.6, 1.4, plain('#e4dfd2')); }
  for (const [c, r] of [[14, 2.2], [25, 2.6], [40, 3.8], [55, 2.6], [66, 2.2]]) {
    for (let q = 0; q < 11; q += 0.5) { const z = 4 * Math.sin((q / 11) * Math.PI); g.solid(c - r, 36.6 + q, z > 2.4 ? z - 2.4 : 0, 2 * r, 0.5, Math.min(z, 2.4) + 0.4, { top: '#dcd6c8', left: '#b0aa9a', right: '#e4dfd2' }); }
    for (const s of [-r, r - 0.3]) for (let q = 0; q < 11; q += 0.25) { const z = 4 * Math.sin((q / 11) * Math.PI); g.dot(c + s, 36.6 + q, z + 0.4, 0, -3, 0.5, q % 1.5 < 0.4 ? 3.5 : 2.5, q % 1.5 < 0.4 ? '#fffdf4' : '#d8d2c4'); }
  }
  g.crowd(3, 49, 74, 13, 40, 311, 0, f);
  // huabiao columns with cloud boards
  for (const i of [20, 60]) {
    g.solid(i - 2, 48, 0, 4, 4, 4, masonry('#ece8dc', 2, 2, 1.4));
    g.turn(i, 50, 4, 36, () => 1.1, '#f0ece0', (az, v) => ((az * 2 + v * 0.07) % 1 < 0.22 ? '#c4beb0' : null));
    g.wallY(50, i - 3.6, i + 3, 31, 35, (u, v) => (v < 32 + Math.abs(u - i) * 0.5 ? null : '#e0dbcd'));
    g.turn(i, 50, 40, 2, () => 1.9, '#e4dfd2');
    g.turn(i, 50, 42, 5, (v) => 0.9 - v * 0.1, '#d8d2c4');
  }
  g.solid(38.6, 56, 0, 3, 3, 2, masonry('#e4dfd2', 2, 2, 1.4));
  g.rod([40, 57.4, 0], [40, 57.4, 54], '#d4d8da', 1);
  for (let x = 0; x < 15; x += 0.5) for (let y = 0; y < 10; y += 0.5) { const s = Math.sin(x * 0.5 + f * 2.6) * 0.8 * Math.min(1, x / 4); g.dot(40, 57.4, 54, 1 + x, Math.round((y + s) * 2) / 2, 0.5, 0.5, Math.hypot(x - 2.8, y - 2.8) < 1.4 || [[5.5, 1], [6.5, 2.2], [6.5, 3.8], [5.5, 5]].some(([p, q]) => Math.hypot(x - p, y - q) < 0.5) ? '#ffde3a' : shade('#d8201c', 0.92 + 0.1 * Math.cos(x * 0.5 + f * 2.6))); }
});
const yuyuan = (): LandmarkSprite => scene(80, 64, 4, 3, (g) => {
  // whitewashed dragon wall, rockery and bamboo behind the pond
  g.solid(0, 0, 0, 80, 2.4, 24, { top: '#5a6468', left: (u, v) => { const x = (u % 13) - 6.5; return Math.hypot(x, (v - 13) / 2.45) < 2 ? (Math.hypot(x, (v - 13) / 2.45) > 1.7 ? '#8a8478' : (Math.floor(u * 3) + Math.floor(v / 1.4)) % 2 ? '#c4bcae' : '#6a7a62') : plaster('#dcd6ca', 3)(u, v); }, right: '#f2eee4' });
  for (let i = 0; i < 80; i += 0.5) g.solid(i, -0.4, 24 + 2 * Math.sin(i / 6.4), 0.5, 3.2, 3, { top: '#6a7478', left: Math.floor(i * 2) % 3 ? '#4a5458' : '#36403f', right: '#5a6468' });
  g.floor(0, 2.4, 0, 80, 7, '#8a9a68');
  g.floor(0, 9, 0, 80, 55, '#4a7a6c');
}, (g, f) => {
  g.water(0, 9, 80, 55, f, '#4f8070');
  for (const [i, j, s] of [[8, 7, 8], [16, 6, 9], [66, 7, 7], [73, 8, 6]]) rocks(g, i, j, s, '#b0a998', i);
  for (let k = 0; k < 7; k++) g.tree(26 + k * 6, 5, 0, 5, pick(['#6a9a4a', '#5f8c46', '#c0632c'], k));
  for (let k = 0; k < 26; k++) { const n = h2(k, 61); g.floor(2 + (n % 24), 14 + ((n >> 6) % 14), 0.1, 1.3, 1.1, n % 3 ? '#6a9a52' : '#5a8a48'); if (n % 5 === 0) g.dot(2.6 + (n % 24), 14.6 + ((n >> 6) % 14), 0, -1, -2.5, 2.5, 2, '#f0a8bc'); }
  // nine-turn bridge: granite slabs, red rail
  const seg = (pts: [number, number][]) => {
    const cells: [number, number][] = [];
    for (let k = 0; k + 1 < pts.length; k++) { const [a, b] = pts[k]; const [c, d] = pts[k + 1]; const n = Math.max(Math.abs(c - a), Math.abs(d - b)); for (let s = 0; s < n; s++) cells.push([a + Math.sign(c - a) * s, b + Math.sign(d - b) * s]); }
    const has = new Set(cells.map(([a, b]) => `${a},${b}`));
    cells.sort((p, q) => p[0] + p[1] - q[0] - q[1]);
    for (const [i, j] of cells) {
      g.solid(i, j, 1.6, 3, 3, 1.6, { top: setts('#cfc7b6', 1.5, 1.5), left: '#8f887a', right: '#b8b0a0' });
      for (const [di] of [[0, 3], [3, 0]]) {
        // the rail stands only on the open edge
        const open = di ? !has.has(`${i + 1},${j}`) && !has.has(`${i + 3},${j}`) : !has.has(`${i},${j + 1}`) && !has.has(`${i},${j + 3}`);
        if (!open) continue;
        const p: Paint = (u, v) => (u % 1.5 < 0.35 || v > 6 ? (di ? '#c8482e' : '#a0382a') : v > 4.2 && v < 4.8 ? '#a0382a' : null);
        if (di) g.wallX(i + 3, j, j + 1, 3.2, 7, p); else g.wallY(j + 3, i, i + 1, 3.2, 7, p);
      }
    }
  };
  seg([[56, 26], [64, 26], [64, 33], [71, 33], [71, 41], [77, 41]]);
  // Huxinting: two storeys of steep, fly-away eaves
  for (let k = 0; k < 18; k++) g.turn(30 + (k % 6) * 4.6, 20 + Math.floor(k / 6) * 7.4, 0, 4, () => 0.7, '#a8a08e');
  g.solid(28, 18, 4, 28, 19, 2, masonry('#bdb5a4', 3, 2, 2));
  const w: Bays = { wall: '#8a3a2a', post: '#7a2e22', lat: '#7a3626', pane: '#e8c880', doors: 9 };
  const body = (i: number, j: number, z: number, a: number, b: number, h: number, n: number, m: number) => g.solid(i, j, z, a, b, h, { top: '#5a2a20', left: bays(i, a, z, h, n, 0.86, w), right: bays(j, b, z, h, m, 1.06, w) });
  const roof = { c: '#5f696d', beam: '#5a2a20', block: '#a86a44', ridge: '#d0ccc0', curl: 8, sag: 0.5 };
  body(31, 21, 6, 21, 13, 13, 7, 4);
  const at = eave(g, 31, 21, 19, 21, 13, { over: 4, h: 12, ...roof });
  body(34, 23.4, at(3), 15, 8.4, 9, 5, 3);
  eave(g, 34, 23.4, at(3) + 9, 15, 8.4, { over: 4, h: 15, ...roof, gablet: 0.3 });
  body(33, 31, 6, 8, 8, 12, 3, 3);
  polyRoof(g, 37, 35, 20, 17, 9.4, 0.5, 6, '#5f696d', { curl: 7, ridge: '#d0ccc0', rot: 0.25 });
  g.turn(37, 35, 37, 6, (v) => (v < 3 ? 1.1 : 0.7 * (1 - (v - 3) / 3.4)), '#8a8478');
  rail(g, 28.4, 18.4, 6, 27, 18.4, '#a0382a', 3.4);
  seg([[38, 37], [38, 43], [30, 43], [30, 50], [21, 50], [21, 56], [11, 56], [11, 61]]);
  for (const [i, j] of [[38, 40], [32, 44], [31, 48], [25, 51], [22, 54], [16, 57], [66, 27], [65, 31], [72, 36]]) g.person(i + 1.6, j + 1.4, 3.2, pick(['#b8443a', '#3a78a8', '#d99a3a', '#e4e2dc', '#4a8a58'], i + j));
  // koi
  for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU + f * 0.22; const r = 4 + (k % 4) * 2; const [i, j] = [50 + Math.cos(a) * r * 1.4, 50 + Math.sin(a) * r * 0.8]; g.dot(i, j, 0, -1.5, 0, 3.5, 1.5, k % 3 ? '#f07a30' : '#f8f2e6'); g.dot(i, j, 0, -0.5, 0, 1.5, 1, k % 3 ? '#f8e8d0' : '#e8502c'); }
  // willows
  for (const [i, j] of [[4, 34], [72, 58]]) { g.tree(i, j, 0, 7.4, '#7aa650'); for (let k = 0; k < 22; k++) { const x = -9 + k * 0.85; const l = 8 + (h2(k, i) % 7); for (let y = 0; y < l; y += 0.5) g.dot(i, j, 16, x + Math.sin(y * 0.3 + f * 0.8) * 0.5, y - Math.sqrt(Math.max(0, 81 - x * x)) * 0.4, 0.5, 0.5, y % 2 < 1 ? '#8fba5c' : '#6a9644'); } }
});
const wat = (p: Params): LandmarkSprite => scene(80, 64, p.monks ? 4 : 1, 3, (g) => {
  g.backdrop(24, 312, (x) => 52 + 30 * Math.exp(-(((x - 90) / 46) ** 2)) + 40 * Math.exp(-(((x - 230) / 40) ** 2)), (_t, r) => (r > 0.74 ? '#8aa860' : r > 0.56 ? '#628a4c' : '#4a7040'), { seed: 8, scale: 14 });
  g.floor(0, 0, 0, 80, 64, (u, v) => (v > 53 && v < 61 ? setts('#cdb79a', 2, 1.6)(u, v) : u > 7 && u < 73 && v > 9 && v < 53 ? setts('#c8bca8', 2, 1.6)(u, v) : lawn()(u, v)));
  for (const [i, j, h] of [[4, 5, 44], [14, 4, 36], [72, 5, 42], [5, 26, 38]]) g.palm(i, j, 0, h);
  // red chapel stupa behind, white-and-gold spires
  g.turn(70, 15, 0, 34, curve([[0, 4], [6, 3.6], [8, 2.6], [20, 2], [24, 1.2], [34, 0.3]]), '#e8e0d0', (_a, v) => (v > 20 ? GOLD : v % 6 < 0.7 ? '#c4baa6' : null));
  g.solid(9, 12, 0, 60, 34, 5, { top: setts('#e0d8c8', 2, 1.6), left: (u, v) => (v > 4 ? '#c9c0ae' : ashlar('#b8ae9c', 3, 2.5, 2)(u, v)), right: '#e0d8c8' });
  // walls stencilled in gold on black and red
  const [i, j, a, b, z, h] = [16, 18, 46, 22, 5, 15];
  const st = (k: number, u0: number): Paint => (u, v) => {
    const x = (u - u0) % 6.6;
    const y = v - z;
    if (x < 0.8) return y < 1.4 || y > 12.6 ? shade('#e8bc48', k) : (Math.floor(u * 4) + Math.floor(v / 1.4)) % 2 ? shade('#c8942a', k) : '#5a1c14';
    if (y < 1.6) return shade('#d8cdb8', k);
    if (x > 2.6 && x < 5 && y < 10 + (1 - Math.abs(x - 3.8) / 1.2) * 3) return x < 2.9 || x > 4.7 || y > 9.4 ? shade('#e8bc48', k) : (Math.floor(u * 5) + Math.floor(v)) % 3 ? shade('#8a5a1c', k) : shade('#e8bc48', k);
    const q = Math.hypot(((u * 1.2) % 2) - 1, ((v / 2.2) % 2) - 1);
    return q < 0.42 || (q > 0.72 && q < 0.84) ? shade('#d8a83a', k) : '#2c1812';
  };
  g.solid(i, j, z, a, b, h, { top: '#5a2018', left: st(0.86, i), right: st(1.08, j) });
  // front porch columns
  g.solid(i + a, j + 2, z, 8, b - 4, 0.8, plain('#d8cdb8'));
  for (const jj of [j + 3, j + 8.6, j + 13.4, j + b - 3]) g.turn(i + a + 7, jj, z, 19, () => 0.8, '#7a2418', (az, v) => (v > 15 || v < 2 ? '#e8bc48' : (Math.floor(az * 14) + Math.floor(v / 2)) % 3 === 0 ? '#d8a83a' : null));
  // sweeping roofs in three overlapping tiers, almost to the ground
  const pend = (w2: number): Paint => (u, v) => (Math.abs(u) > w2 ? null : v < 1.6 ? '#e8bc48' : Math.hypot(u, (v - 7) / 2.2) < 2 && Math.hypot(u, (v - 7) / 2.2) > 1.2 ? '#f0cc60' : (Math.floor(u * 3) + Math.floor(v / 1.3)) % 2 ? '#b8862a' : '#6a2018');
  const T = (di: number, dj: number, z0: number, hh: number, c: string) => sweepGable(g, i - 5 + di, j - 6 + dj, z0, a + 16 - di * 2, b + 12 - dj * 2, hh, c, { trim: '#d8a83a', border: '#a86a30', gable: pend((b + 12) / 2 - dj), sag: 0.6 });
  T(0, 0, 15, 30, '#8a3a2a');
  T(6, 3, 24, 27, '#93402c');
  T(12, 6, 33, 23, '#9c4630');
  // dok so fa: cluster of tiny parasols on the ridge
  for (let k = -4; k <= 4; k++) { const hh = 13 - Math.abs(k) * 2.2; g.dot(i + 24 + k * 1.1, j + 11, 57, 0, -hh, 0.5, hh, '#e8bc48'); g.dot(i + 24 + k * 1.1, j + 11, 57, -1, -hh, 2.5, 1, '#f4d878'); g.dot(i + 24 + k * 1.1, j + 11, 57, -0.5, -hh - 2, 1.5, 0.5, '#f4d878'); }
  g.tree(4, 48, 0, 5, '#e8a0b0');
  g.palm(76, 50, 0, 36);
  for (const u of [12, 30, 48]) { g.solid(u, 47.4, 0, 1.6, 1.6, 3, plain('#d8cdb8')); g.turn(u + 0.8, 48.2, 3, 3, () => 0.9, '#c8783c', () => null, '#6a9a4a'); g.dot(u + 0.8, 48.2, 6, -2, -3.5, 4, 3, '#e07a9a'); }
}, (g, f) => {
  if (!p.monks) return;
  // morning alms: a file of saffron robes past kneeling givers
  for (let k = 0; k < 7; k++) g.dot(6 + k * 10, 61, 0, -1.5, -4.5, 3, 4.5, pick(['#e4e2dc', '#7d5a94', '#4a8a58', '#3a78a8'], k)), g.dot(6 + k * 10, 61, 0, -1, -6.5, 2, 2, '#c99872'), g.dot(6 + k * 10, 61, 0, -1, -7, 2, 1, '#241c18');
  for (let k = 0; k < 8; k++) {
    const i = 3 + ((k * 5.6 + 4 + f * 1.4) % 74);
    const s = (k + f) % 2;
    g.dot(i, 57, 0, -1, -2, 1, 2 - s * 0.5, '#a8683a');
    g.dot(i, 57, 0, 0.5, -2, 1, 1.5 + s * 0.5, '#a8683a');
    g.dot(i, 57, 0, -1.5, -8.5, 3.5, 7, '#d8701c');
    g.dot(i, 57, 0, -1.5, -8.5, 1, 7, '#a84e14');
    for (let y = 0; y < 6; y += 1.5) g.dot(i, 57, 0, -0.5 + y * 0.3, -8 + y, 1, 0.5, '#f09a48');
    g.dot(i, 57, 0, 1, -5.5, 2, 2, '#4a4440');
    g.dot(i, 57, 0, -1, -11, 2.5, 2.5, '#b8845c');
  }
});
export function pagoda(p: Params): LandmarkSprite {
  switch (p.style) {
    case 'hall': return hall(p);
    case 'heaven': return heaven();
    case 'golden': return kinkaku();
    case 'stage': return kiyomizu();
    case 'gate': return tiananmen();
    case 'garden': return yuyuan();
    case 'wat': return wat(p);
    default: return p.lake ? incense() : p.lantern ? senso() : fiveStorey();
  }
}

// ---------------------------------------------------------------- torii

const VERMILION = '#d8542c';
/** Gate spanning Y at i: tapering posts, tie beam, curved lintel with its black cap. */
function gate(g: Brush, i: number, j0: number, j1: number, z: number, h: number, r: number, o: { legs?: boolean; cap?: string; text?: boolean } = {}) {
  const c = VERMILION;
  const cap = o.cap ?? '#2c2a2a';
  const post = (j: number) => {
    const leg = (di: number) => { if (!o.legs) return; g.turn(i + di, j, z, h * 0.42, () => r * 0.55, c, (_a, v) => (v < 3 ? '#4a4a44' : null), '#5a4a3a'); };
    leg(-r * 4.4);
    g.turn(i, j, z, h * 0.86, (v) => r * (1.12 - (v / h) * 0.26), c, (az, v) => (v < h * 0.09 ? '#2c2a2a' : o.text && Math.abs(az - 0.02) < 0.05 && v > h * 0.24 && v < h * 0.72 && v % 3 < 2 ? '#4a1c12' : null));
    if (o.legs) for (const f of [0.14, 0.32]) g.solid(i - r * 5, j - 0.4, z + h * f, r * 10, 0.8, 1.6, plain(c));
    leg(r * 4.4);
  };
  post(j0);
  const s = r * 1.6;
  const L = j1 - j0;
  g.solid(i - r * 0.4, j0 - s * 1.3, z + h * 0.68, r * 0.8, L + s * 2.6, Math.max(1.5, h * 0.055), plain(c));
  g.solid(i - r * 0.4, (j0 + j1) / 2 - r * 0.7, z + h * 0.72, r * 0.8, r * 1.4, h * 0.14, { top: c, left: '#6a5a2a', right: o.legs ? '#d8b04a' : shade(c, 0.95) });
  post(j1);
  const e = s * 2.4;
  const n = Math.ceil((L + 2 * e) * 4);
  for (let q = 0; q <= n; q++) {
    const j = j0 - e + (q / 4);
    const t = Math.abs(j - (j0 + j1) / 2) / (L / 2 + e);
    const up = h * 0.075 * t ** 2.4;
    const z1 = z + h * 0.86 + up;
    const d = r * 0.9;
    for (let x = -d; x <= d; x += 0.25) g.dot(i + x, j, z1 + h * 0.125, 0, -0.5, 0.5, 1, shade(cap, 1.3));
    g.dot(i + d, j, z1, 0, -h * 0.07, 0.5, h * 0.07, shade(c, 1.04));
    g.dot(i + d, j, z1, 0, -h * 0.125, 0.5, h * 0.058, shade(cap, 1.05));
    if (q === n) for (let x = -d; x <= d; x += 0.25) { g.dot(i + x, j, z1, 0, -h * 0.07, 0.5, h * 0.07, shade(c, 0.74)); g.dot(i + x, j, z1, 0, -h * 0.125, 0.5, h * 0.058, shade(cap, 0.8)); }
  }
}
const inari = (): LandmarkSprite => scene(100, 80, 1, 1, (g) => {
  // the mountain path: twin tunnels of gates climbing through cedars
  const zf = (i: number, j: number) => { const p = Math.max(0, (92 - i) * 0.62); const on = j > 25 && j < 55 ? 0 : Math.min(1, Math.min(Math.abs(j - 25), Math.abs(j - 55)) / 14); return Math.max(0, p + on * noise(i / 8, j / 8, 3) * 9 + (j < 25 ? (25 - j) * 0.7 : 0) - (j > 55 ? (j - 55) * 0.4 * Math.min(1, p / 12) : 0)); };
  const path = (j: number) => (j > 27.5 && j < 38.5) || (j > 41.5 && j < 52.5);
  g.terrain(0, 0, 100, 80, zf, (i, j) => (path(j) ? (Math.floor(i / 1.2) % 2 ? '#b8ae9c' : '#a89e8c') : h2(Math.floor(i * 2), Math.floor(j * 2), 3) % 6 < 2 ? '#5c9440' : h2(Math.floor(i), Math.floor(j), 7) % 7 === 0 ? '#8a7a52' : '#68a648'));
  g.wallY(80, 0, 100, 0, 64, (u, v) => (v < zf(u, 80) ? strata(shade('#8a7454', 0.8), 3, 5)(u, v) : null));
  const L: [number, () => void][] = [];
  for (let k = 0; k < 120; k++) {
    const n = h2(k, 83);
    const [i, j] = [2 + (n % 960) / 10, 1 + ((n >>> 10) % 770) / 10];
    if (j > 22 && j < 58) continue;
    if (j > 58 && n % 3 === 0) continue;
    L.push([i + j, () => (n % 4 ? g.pine(i, j, zf(i, j) - 1, 26 + (n % 16), pick(['#3a6440', '#44704a', '#34583a'], n >> 3)) : g.tree(i, j, zf(i, j) - 1, 6 + (n % 2), pick(['#5f8c46', '#4f7a3e', '#c0632c'], n >> 5)))]);
  }
  for (let q = 0; q < 24; q++) { const i = 6 + q * 3.5; for (const [a, b] of [[28.6, 37.4], [42.6, 51.4]]) L.push([i + (a + b) / 2, () => { gate(g, i, a, b, zf(i, 40), 25 + (h2(q, 5) % 3), 0.75, { text: q % 2 === 0 }); if (q % 4 === 1) g.person(i + 1.8, (a + b) / 2, zf(i + 1.8, 40), pick(['#b8443a', '#3a78a8', '#e4e2dc', '#d99a3a'], q)); }]); }
  for (let q = 0; q < 7; q++) { const i = 12 + q * 12; L.push([i + 40, () => { const z = zf(i, 40); g.solid(i - 0.6, 39.4, z, 1.2, 1.2, 6, plain('#a8a290')); g.solid(i - 1, 39, z + 6, 2, 2, 3.4, { top: '#b8b2a0', left: '#e8c870', right: '#f4dc90' }); g.sweepRoof(i - 1.6, 38.4, z + 9.4, 3.2, 3.2, 3, '#9a9482', { curl: 1, tile: 'slate' }); }]); }
  L.sort((a, b) => a[0] - b[0]);
  for (const [, f] of L) f();
  // foxes with red bibs at the foot of the path
  for (const j of [25.4, 54.6]) {
    g.solid(93, j - 1.6, 0, 3.4, 3.4, 9, masonry('#a8a290', 3, 3, 2));
    const at: V3 = [94.7, j, 9];
    const c = '#ece8dc';
    for (let y = 0; y < 8; y += 0.5) g.dot(...at, -2 + y * 0.12, -y, 4 - y * 0.24, 0.5, y < 4 ? shade(c, 0.86) : c);
    g.dot(...at, -1.5, -7, 3.5, 1.5, '#c8302a');
    g.dot(...at, -1, -11, 3.5, 3, c);
    g.dot(...at, 2, -10, 2, 1, c);
    g.dot(...at, -1, -13, 1, 2, c);
    g.dot(...at, 1, -13, 1, 2, c);
    for (let y = 0; y < 9; y += 0.5) g.dot(...at, -4 - Math.sin(y * 0.4), -y - 1, 1.5, 0.5, shade(c, 0.78));
  }
  g.crowd(93, 28, 6, 24, 12, 312, 0);
});
const itsukushima = (): LandmarkSprite => scene(100, 80, 3, 2, (g) => {
  // Mount Misen under virgin forest
  g.backdrop(24, 384, (x) => 30 + 96 * Math.exp(-(((x - 150) / 58) ** 2)) + 58 * Math.exp(-(((x - 262) / 52) ** 2)), (t, r) => (t > 0.8 && r > 0.72 ? '#b0a894' : r > 0.74 ? '#7fa05a' : r > 0.56 ? '#5a824a' : '#426a40'), { seed: 5, scale: 13 });
}, (g, f) => {
  g.water(0, 0, 100, 80, f);
  g.floor(0, 0, 0.2, 100, 3, '#cdbd98');
  for (let k = 0; k < 14; k++) g.tree(3 + k * 7, 1.6, 0, 4.4, pick(['#5f8c46', '#4f7a3e', '#c0632c'], k));
  // the shrine: cypress-bark roofs and red corridors on piles
  const w: Bays = { wall: '#f2ece0', post: VERMILION, lat: '#c8482e', pane: '#4a2a20', doors: 1 };
  const deck = (i: number, j: number, a: number, b: number) => { for (let u = i + 0.6; u < i + a; u += 3) g.rod([u, j + b - 0.3, 0], [u, j + b - 0.3, 6], '#8a3a24', 1); for (let v = j + 0.6; v < j + b; v += 3) g.rod([i + a - 0.3, v, 0], [i + a - 0.3, v, 6], '#a8482c', 1); g.solid(i, j, 5, a, b, 1.6, { top: (_u, v) => (v % 1.2 < 0.2 ? '#a88c68' : '#c4a880'), left: '#8a6a4a', right: '#a8845c' }); };
  const house = (i: number, j: number, a: number, b: number, h: number, n: number, rh: number) => { g.solid(i, j, 6.6, a, b, h, { top: '#c8482e', left: bays(i, a, 6.6, h, n, 0.88, w), right: bays(j, b, 6.6, h, 3, 1.05, w) }); eave(g, i, j, 6.6 + h, a, b, { over: 3.6, h: rh, c: '#7f6350', tile: 'thatch', gablet: 0.4, curl: 2.6, beam: '#a8382a', block: '#e8d8b8', ridge: '#8a3a2a', br: 5 }); };
  deck(4, 5, 74, 5);
  deck(30, 6, 32, 20);
  house(6, 6, 20, 8, 10, 6, 16);
  house(68, 6, 9, 7, 9, 3, 13);
  house(33, 7, 26, 13, 13, 7, 23);
  deck(41, 26, 9, 14);
  rail(g, 41, 26, 6.6, 9, 14, VERMILION, 3);
  rail(g, 4, 5, 6.6, 26, 5, VERMILION, 3);
  rail(g, 62, 5, 6.6, 16, 5, VERMILION, 3);
  for (const [i, j] of [[31, 25], [61, 25]]) g.turn(i, j, 6.6, 8, (v) => (v < 5 ? 0.4 : v < 7 ? 1.1 : 1.6 - (v - 7)), '#5a6a5a');
  g.crowd(42, 27, 7, 12, 7, 313, 6.6, f);
  // five-storey pagoda on the knoll
  g.turn(88, 13, 0, 9, (v) => 8.4 - v * 0.3, '#7f9a56', (az, v) => (noise(az * 20, v / 3, 3) > 0.2 ? '#6a8648' : null));
  sorin(g, 88, 13, storeys(g, 88, 13, 9, 5, 7.6, 0.5, 8, { ...w, roof: '#7f6350', over: 2.8, tile: 'thatch' }), 22);
  // the great gate at high tide with its reflection
  const [i, j0, j1] = [70, 42, 64];
  for (let y = 0; y < 30; y += 0.5) { const n = h2(Math.floor(y * 2), f, 9); if (n % 3 === 0) continue; for (const j of [j0, j1]) g.dot(i, j, 0, -3 + (n % 4) * 0.5, y + 2, 5, 0.5, 'rgba(216,84,44,0.42)'); }
  gate(g, i, j0, j1, 0, 66, 1.7, { legs: true, cap: '#6a5444' });
  for (const j of [j0, j1]) for (let a = 0; a < 20; a++) g.dot(i + Math.cos(a * 0.31) * 3, j + Math.sin(a * 0.31) * 3, 0, 0, 0, 1.5, 0.5, a % 3 === f ? '#eef8fb' : '#8ab8cc');
  g.hull(18 + f, 58, 14, 3.2, 3, '#8a5a3a', { stripe: '#e8dfc8', deck: '#b08a5c' });
  for (let k = 0; k < 4; k++) g.person(22 + k * 2.2 + f, 58, 2, pick(['#e4e2dc', '#b8443a', '#3a78a8'], k));
});
export const torii = (p: Params): LandmarkSprite => (p.style === 'sea' ? itsukushima() : inari());

// ---------------------------------------------------------------- stupas

/** Leafed bell-shaped chedi: moulded base, bell, throne, ringed spire. */
const chedi = (g: Brush, i: number, j: number, z: number, r: number, h: number, c: string) => g.turn(i, j, z, h, (v) => r * curve([[0, 1], [0.04, 1], [0.05, 0.9], [0.09, 0.9], [0.1, 0.8], [0.14, 0.8], [0.15, 0.7], [0.18, 0.72], [0.3, 0.62], [0.38, 0.48], [0.43, 0.3], [0.44, 0.34], [0.48, 0.34], [0.49, 0.22], [0.66, 0.12], [0.86, 0.04], [1, 0.02]])(v / h), c, (az, v) => { const t = v / h; return t > 0.49 && t < 0.86 ? ((v * 0.55) % 1 < 0.34 ? shade(c, 0.72) : null) : t < 0.17 ? (v % 2 < 0.5 ? shade(c, 0.7) : null) : t > 0.44 && t < 0.48 ? ((az * 24) % 1 < 0.3 ? shade(c, 0.6) : null) : (az * 40 + v * 0.2) % 1 < 0.05 ? shade(c, 0.88) : null; });
/** Prang: corn-cob tower, bands of niches encrusted with porcelain flowers. */
const prang = (g: Brush, i: number, j: number, z: number, r: number, h: number) => {
  const prof = curve([[0, 1], [0.08, 0.98], [0.09, 0.84], [0.2, 0.8], [0.21, 0.72], [0.34, 0.66], [0.35, 0.56], [0.5, 0.56], [0.62, 0.52], [0.76, 0.44], [0.88, 0.28], [0.95, 0.12], [1, 0.05]]);
  g.turn(i, j, z, h, (v) => r * prof(v / h), '#dcd2bc', (az, v) => {
    const t = v / h;
    const u = (az * 28) % 1;
    const b = v % 6.4;
    if (b < 0.9) return '#8a7c66';
    if (b < 1.8) return '#f0e8d4';
    if (u < 0.1) return '#a0927a';
    if (t > 0.21 && t < 0.34 && Math.abs(((az * 8) % 1) - 0.5) < 0.1 && t > 0.23) return '#5a4c3e';
    const n = h2(Math.floor(az * 84), Math.floor(v / 1.7), 7) % 15;
    return n === 0 ? '#5a8fb4' : n === 1 ? '#c87a6a' : n === 2 ? '#6fa06a' : n === 3 ? '#d8b858' : n === 4 ? '#7a9ab8' : n < 7 ? '#c4b8a0' : null;
  });
  g.rod([i, j, z + h - 1], [i, j, z + h + r * 0.7], '#b8963c', 1);
  for (const q of [0.25, 0.5]) g.dot(i, j, z + h + r * q, -r * 0.12, 0, r * 0.24 + 0.5, 1, '#d8b04a');
};
const watArun = (): LandmarkSprite => scene(72, 72, 2, 2, (g) => {
  g.floor(0, 0, 0, 72, 66, setts('#cfc5b0', 2, 1.6));
  const c = '#ddd3be';
  const wall = (k: number, z: number): Paint => (u, v) => { const y = v - z; return y > 8.6 ? shade('#f4ecd8', k) : y < 1.4 ? shade(c, k * 0.8) : u % 3 < 1.4 && y > 2 && y < 7.4 ? (Math.abs((u % 3) - 0.7) < 0.36 && y < 6 ? shade('#6f8a6a', k) : shade('#a89a80', k)) : [shade(c, k), shade('#c8a86a', k), shade('#8aa8b0', k)][h2(Math.floor(u * 2), Math.floor(v / 2), 3) % 9 === 0 ? 1 : h2(Math.floor(u * 2), Math.floor(v / 2), 5) % 9 === 0 ? 2 : 0]; };
  g.solid(3, 3, 0, 60, 60, 4, masonry('#d0c6b0', 3, 2, 2.4));
  prang(g, 10, 10, 4, 5.6, 66);
  const T: [number, number][] = [[14, 38], [18.4, 29.2], [22, 22]];
  T.forEach(([o, s], k) => {
    const z = 4 + k * 10;
    g.solid(o, o, z, s, s, 10, { top: setts('#d8ceba', 1.6, 1.4), left: wall(0.8, z), right: wall(1.02, z) });
    rail(g, o, o, z + 10, s, s, '#e8dfca', 2.6);
  });
  // very steep stairs on both visible sides
  for (let q = 0; q < 24; q++) { const z = 34 * (1 - q / 24); g.solid(30.4, 44 + q * 0.42, 0, 5, 0.42, z, { top: '#ece4d0', left: q % 2 ? '#a89e88' : '#c4baa4', right: '#d8ceba' }); g.solid(44 + q * 0.42, 30.4, 0, 0.42, 5, z, { top: '#ece4d0', left: '#a89e88', right: q % 2 ? '#c4baa4' : '#e4dac4' }); }
  prang(g, 33, 33, 33, 11.6, 168);
  // Indra's niches on the four faces
  for (const [di, dj] of [[0, 1], [1, 0]]) { const at: V3 = [33 + di * 8.6, 33 + dj * 8.6, 70]; g.solid(at[0] - 1.8, at[1] - 1.8, 66, 3.6, 3.6, 13, { top: '#ece4d0', left: (u, v) => (Math.abs(u - at[0]) < 0.9 && v < 76 ? '#4a4034' : '#b8ac94'), right: (u, v) => (Math.abs(u - at[1]) < 0.9 && v < 76 ? '#5a4e40' : '#e0d6c0') }); g.spire(at[0] - 1.8, at[1] - 1.8, 79, 3.6, 12, () => '#b0a48c', () => '#e4dac4'); }
  prang(g, 58, 10, 4, 5.6, 66);
  prang(g, 10, 57, 4, 5.6, 66);
  prang(g, 57, 57, 4, 5.6, 66);
  for (const [i, j] of [[33, 58], [58, 33]]) { g.solid(i - 3, j - 3, 4, 6, 6, 9, { top: '#e8dfca', left: (u, v) => (Math.abs(u - i) < 1 && v < 11 ? '#5a4030' : '#b8ac94'), right: (u, v) => (Math.abs(u - j) < 1 && v < 11 ? '#5a4030' : '#e0d6c0') }); sweepGable(g, i - 4, j - 4, 13, 8, 8, 7, '#5a8a5c', { trim: '#d8a83a', border: '#c8783c', gable: () => '#c8942a' }); }
  g.crowd(16, 62.4, 40, 2.6, 14, 314, 0);
  g.crowd(26, 53, 14, 3, 5, 315, 4);
}, (g, f) => {
  g.water(0, 66, 72, 6, f, '#8a8260');
  g.hull(12 + f, 69.4, 18, 2.6, 2.6, '#7a4a2c', { stripe: '#c8483a', deck: '#c4a070' });
  g.solid(18 + f, 68.6, 3, 8, 1.6, 0.6, plain('#d8b04a'));
});
const grandPalace = (): LandmarkSprite => scene(72, 72, 1, 1, (g) => {
  const w = '#f2ede2';
  g.floor(0, 0, 0, 72, 72, setts('#cfc8b8', 2, 1.6));
  g.solid(1, 1, 0, 70, 1.4, 11, plain(w));
  g.solid(1, 1, 0, 1.4, 70, 11, plain(w));
  g.wallY(2.4, 1, 71, 11, 14.6, (u) => (u % 1.8 < 1.1 ? shade(w, 0.84) : null));
  g.wallX(2.4, 1, 71, 11, 14.6, (u) => (u % 1.8 < 1.1 ? w : null));
  // Phra Si Rattana chedi in gold mosaic, Phra Mondop with its needle spire
  g.solid(6, 6, 0, 24, 24, 5, masonry('#ece6d8', 3, 2.5, 2));
  chedi(g, 18, 18, 5, 10.6, 118, GOLD);
  g.solid(34, 7, 0, 18, 18, 7, masonry('#ece6d8', 3, 2.5, 2));
  g.solid(37, 10, 7, 12, 12, 19, { top: GOLD, left: (u, v) => ((u - 37) % 2.4 < 0.7 ? '#b8862a' : v > 9 && (Math.floor(u * 4) + Math.floor(v)) % 2 ? '#2f6a4a' : '#8a6420'), right: (u, v) => ((u - 10) % 2.4 < 0.7 ? '#f0cc60' : (Math.floor(u * 4) + Math.floor(v)) % 2 ? '#3a7a58' : '#c8942a') });
  for (let k = 0; k < 6; k++) g.sweepRoof(35.4 + k * 1.1, 8.4 + k * 1.1, 26 + k * 6, 15.2 - k * 2.2, 15.2 - k * 2.2, 8, k % 2 ? '#c8942a' : '#4a8a5a', { curl: 1.6, trim: '#e8bc48', ridge: '#e8bc48' });
  g.turn(43, 16, 62, 44, (v) => 1.7 * (1 - v / 44) ** 0.8 + 0.2, '#e8bc48', (_a, v) => (v % 3 < 0.7 ? '#a87a24' : null));
  prang(g, 60, 9, 0, 3.6, 52);
  prang(g, 66, 20, 0, 3.6, 52);
  // Temple of the Emerald Buddha
  const [i, j] = [34, 31];
  g.solid(i - 2, j - 2, 0, 34, 18, 4, masonry('#ece6d8', 4, 2, 2));
  g.solid(i, j, 4, 28, 13, 17, { top: GOLD, left: (u, v) => { const x = (u - i) % 4; const y = v - 4; return x < 0.6 ? (y % 2 < 0.6 ? '#a87a24' : '#dcae40') : x > 1.4 && x < 3 && y > 3 && y < 12 ? (x < 1.7 || x > 2.7 || y > 11 ? '#e8bc48' : '#2c3a5a') : (Math.floor(u * 4) + Math.floor(v)) % 2 ? '#a88440' : '#6a5a8a'; }, right: (u, v) => (Math.abs(u - j - 6.5) < 1.2 && v < 16 ? (Math.abs(u - j - 6.5) > 0.9 ? '#f4d878' : '#3a2a4a') : (u - j) % 3.2 < 0.6 ? '#f4d878' : (Math.floor(u * 4) + Math.floor(v)) % 2 ? '#d8b04a' : '#7a6aa0') });
  const ped = (w2: number): Paint => (u, v) => (Math.abs(u) > w2 ? null : (Math.floor(u * 3) + Math.floor(v / 1.4)) % 2 ? '#e8bc48' : '#3a4a8a');
  ([[-3, 20, 14, 7.6], [0, 26, 13, 6.4], [3, 32, 12, 5.2]] as [number, number, number, number][]).forEach(([d, z, h, hw]) => sweepGable(g, i + d, j + 6.5 - hw - 1.6, z, 28 - d * 1, 2 * hw + 3.2, h + 4, '#c8702e', { trim: '#e8bc48', border: '#3f7a4c', gable: ped(hw + 1), sag: 0.2 }));
  g.crowd(6, 33, 22, 16, 18, 316, 0);
  // Chakri throne hall: European walls under three Thai spires
  g.solid(8, 53, 0, 48, 12, 25, { top: '#e8e0d0', left: (u, v) => { const x = Math.abs(((u - 8) % 3.2) - 1.6); const y = v % 12; return v > 23.6 || Math.abs(v - 12.4) < 0.7 ? shade(w, 0.94) : x < 0.7 && y > 3 && y < 8 + Math.sqrt(Math.max(0, 0.49 - x * x)) * 2.4 ? '#4a6a5a' : x < 1 && y > 2.4 && y < 10 ? shade(w, 0.92) : plaster(shade('#ecdcc0', 0.84), 3)(u, v); }, right: (u, v) => { const x = Math.abs(((u - 53) % 3) - 1.5); const y = v % 12; return v > 23.6 || Math.abs(v - 12.4) < 0.7 ? w : x < 0.7 && y > 3 && y < 9 ? '#4a6a5a' : '#ecdcc0'; } });
  for (const [ci, s] of [[14, 1], [32, 1.3], [50, 1]]) {
    const cj = 59;
    g.solid(ci - 4 * s, cj - 4, 25, 8 * s, 8, 6 * s, { top: w, left: (u) => (u % 1.6 < 0.7 ? '#4a6a5a' : shade(w, 0.84)), right: w });
    sweepGable(g, ci - 7 * s, cj - 4.6, 28 + 2 * s, 14 * s, 9.2, 10 * s, '#c8702e', { trim: '#e8bc48', border: '#3f7a4c', gable: ped(4), sag: 0.2 });
    for (let k = 0; k < 5; k++) { const q = (4.4 - k * 0.7) * s; g.sweepRoof(ci - q, cj - q, 37 + (s - 1) * 14 + k * 4 * s, 2 * q, 2 * q, 6 * s, k % 2 ? '#3f7a4c' : '#c8702e', { curl: 1.4, trim: '#e8bc48', ridge: '#e8bc48' }); }
    g.turn(ci, cj, 56 + (s - 1) * 28, 26 * s, (v) => 1.4 * s * (1 - v / (26 * s)) + 0.15, '#e8bc48', (_a, v) => (v % 3 < 0.7 ? '#a87a24' : null));
  }
  g.solid(1, 69.6, 0, 70, 1.4, 11, { top: w, left: plaster(shade(w, 0.8), 3), right: w });
  g.solid(69.6, 1, 0, 1.4, 70, 11, { top: w, left: shade(w, 0.8), right: plaster(shade(w, 0.98), 5) });
  g.wallY(71, 1, 71, 11, 14.6, (u) => (u % 1.8 < 1.1 ? shade(w, 0.84) : null));
  g.wallX(71, 1, 71, 11, 14.6, (u) => (u % 1.8 < 1.1 ? w : null));
});
const ayutthaya = (): LandmarkSprite => scene(72, 72, 1, 1, (g) => {
  g.floor(0, 0, 0, 72, 72, (u, v) => (h2(Math.floor(u), Math.floor(v * 1.5), 3) % 13 === 0 ? '#b0826a' : Math.abs(v - 58) < 2.6 || Math.abs(u - 58) < 2 ? brick('#b88a70', 3)(u, v * 2) : lawn()(u, v)));
  const c = '#a8623f';
  const br = brick(c, 5);
  /** Brick core with the last of its stucco; the top lost above `cut`. */
  const ruin = (i: number, j: number, r: number, h: number, cut: number, seed: number) => {
    g.solid(i - r - 1, j - r - 1, 0, 2 * r + 2, 2 * r + 2, 5, { top: '#b87a58', left: brick(shade(c, LEFT), seed), right: brick(shade(c, RIGHT), seed + 1) });
    const pf = curve([[0, 1], [0.08, 1], [0.09, 0.88], [0.16, 0.88], [0.17, 0.74], [0.22, 0.76], [0.36, 0.62], [0.42, 0.4], [0.43, 0.42], [0.49, 0.42], [0.5, 0.26], [0.8, 0.12], [1, 0.03]]);
    g.turn(i, j, 5, h * cut, (v) => r * pf(v / h) * (1 + 0.035 * noise(v / 5, seed, 3)), c, (az, v) => {
      if (v > h * cut - 6 * (0.5 + 0.5 * noise(az * 14, seed, 5))) return '';
      if (v / h > 0.5 && (v * 0.5) % 1 < 0.3) return '#7a4028';
      const n = noise(az * 12, v / 9, seed);
      if (n > 0.3) return noise(az * 40, v / 3, 7) > 0.3 ? '#b8ac94' : '#cdc2aa';
      if (n < -0.5) return '#7a8248';
      return br(az * r * 6, v);
    }, '#8a4e34');
  };
  for (const [i, j] of [[4, 6], [68, 5], [5, 66]]) g.tree(i, j, 0, 7.4, '#5a8040');
  g.solid(3, 14, 0, 1.6, 40, 7, { top: '#b87a58', left: brick(shade(c, LEFT), 3), right: (u, v) => (v < 4 + 3 * Math.abs(noise(u / 3, 1, 4)) ? brick(shade(c, RIGHT), 4)(u, v) : null) });
  ruin(18, 16, 9, 128, 0.96, 3);
  ruin(42, 13, 8, 116, 0.8, 5);
  ruin(14, 41, 8, 116, 0.66, 9);
  // the great prang, its crown fallen
  for (let k = 0; k < 3; k++) g.solid(30 + k * 1.8, 30 + k * 1.8, k * 7, 23 - k * 3.6, 23 - k * 3.6, 7, { top: '#b87a58', left: brick(shade(c, LEFT), k + 3), right: brick(shade(c, RIGHT), k + 5) });
  for (let q = 0; q < 18; q++) g.solid(39, 49 + q * 0.4, 0, 5, 0.4, 21 * (1 - q / 18), { top: '#c08a68', left: q % 2 ? '#7a4830' : '#8f583a', right: '#a8623f' });
  g.turn(41.5, 41.5, 21, 84, (v) => curve([[0, 8], [18, 7.6], [19, 6.8], [44, 6.6], [66, 5.6], [84, 4.2]])(v) * (1 + 0.03 * noise(v / 4, 2, 3)), c, (az, v) => {
    if (v > 84 - 12 * (0.5 + 0.5 * noise(az * 10, 2, 5))) return '';
    if (Math.abs(((az * 4) % 1) - 0.25) < 0.05 && v < 14) return '#3a2018';
    if (v > 19 && v % 7 < 1) return '#7a4028';
    if (v > 19 && (az * 28) % 1 < 0.14) return '#8a4c34';
    return noise(az * 12, v / 8, 4) > 0.34 ? '#c4b8a0' : noise(az * 9, v / 9, 8) < -0.5 ? '#7a8248' : br(az * 44, v);
  }, '#8a4e34');
  // headless Buddhas in a row, saffron sashes
  for (let k = 0; k < 7; k++) {
    const i = 8 + k * 6.4;
    g.solid(i, 55, 0, 3.6, 2.6, 3, { top: '#b87a58', left: brick(shade(c, LEFT), k), right: brick(shade(c, RIGHT), k) });
    const at: V3 = [i + 1.8, 57, 3];
    for (let y = 0; y < 8; y += 0.5) { const w = y < 2 ? 4 : 2.6 - (y > 6 ? (y - 6) * 0.5 : 0); for (let x = -w; x < w; x += 0.5) g.dot(...at, x, -y, 0.5, 0.5, Math.abs(x * 0.6 + y - 4.4) < 0.7 && k % 2 ? '#e0902c' : shade('#a8a08e', x < -w * 0.3 ? 0.72 : x > w * 0.4 ? 1.12 : 0.94)); }
    if (k === 3) { g.dot(...at, -1, -11, 2.5, 3, '#a8a08e'); g.dot(...at, -0.5, -12.5, 1.5, 2, '#8a8474'); }
  }
  // the Buddha head held by fig roots
  g.tree(64, 48, 0, 8.6, '#4f7a3a');
  for (let k = 0; k < 17; k++) for (let y = 0; y < 12; y += 0.5) g.dot(64.6, 48.6, y, -7 + k * 0.85 + Math.sin(y * 0.5 + k * 1.7) * 1.1 * (1 - y / 14) + (k - 8) * (12 - y) * 0.03, 0, 1, 0.5, k % 3 ? '#8a7458' : '#6a5640');
  for (let y = 0; y < 6; y += 0.5) { const w = 2.2 * Math.sin(((y + 1.2) / 7.2) * Math.PI); g.dot(64.6, 48.6, 1 + y, -w, 0, 2 * w, 0.5, y > 4 ? '#8a8474' : '#b8b09c'); g.dot(64.6, 48.6, 1 + y, w * 0.4, 0, w * 0.6, 0.5, '#d0c8b4'); }
  for (const x of [-1.5, 0.5]) g.dot(64.6, 48.6, 4, x, 0, 1, 0.5, '#5a5446');
  for (const [i, j] of [[62, 24], [28, 64], [64, 66]]) g.tree(i, j, 0, 6.4, '#6a8f48');
  g.crowd(8, 59.4, 44, 3, 13, 317, 0);
});
const eyes = (p: Params): LandmarkSprite => scene(72, 72, 2, 2, (g) => {
  const hill = !!p.hill;
  const [ci, cj] = [36, 36];
  const z0 = hill ? 74 : 0;
  const R = hill ? 15 : 24;
  const top = hill ? 21 : 30;
  const zf = (i: number, j: number) => { const d = Math.hypot(i - 36, j - 36) / 35; const t = Math.max(0, Math.min(1, (1.02 - d) / 0.44)); return z0 * t * t * (3 - 2 * t) + noise(i / 5, j / 5, 3) * 4 * t * (1 - t) * 4; };
  if (hill) {
    g.floor(0, 0, 0, 72, 72, turf);
    g.terrain(0, 0, 72, 72, zf, (i, j, z, s) => (z < 0.6 ? '' : s > 0.8 && noise(i / 5, j / 5, 6) > 0.35 ? '#8a7a58' : h2(Math.floor(i * 2), Math.floor(j * 2), 3) % 5 < 2 ? '#58923e' : '#66a048'));
    const T: V3[] = [];
    for (let k = 0; k < 330; k++) { const n = h2(k, 91); const a = ((n % 628) / 100); const r = 21 + ((n >>> 10) % 15); T.push([36 + Math.cos(a) * r, 36 + Math.sin(a) * r, n >>> 20]); }
    T.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
    const plant = (near: boolean) => { for (const [i, j, n] of T) if (i + j > 72 === near && i < 71 && j < 71 && i > 1 && j > 1 && !(j > 50 && Math.abs(i - 36) < 4.4)) g.tree(i, j, zf(i, j) - 1, 3.6 + (n % 3) * 0.7, pick(['#4f7a3e', '#5f8c46', '#44683a', '#6a944c'], n)); };
    plant(false);
    plant(true);
    // 365 steps straight up the east side
    for (let q = 0; q < 60; q++) { const j = 53 + q * 0.3; const z = Math.max(0, zf(36, j)) + 1; g.solid(33.6, j, Math.max(0, z - 5), 4.8, 0.3, 5, { top: '#d8d0bc', left: q % 2 ? '#9a917c' : '#bdb49e', right: '#b0a690' }); }
    g.turn(ci, cj, z0 - 4, 5, () => 20, '#d8d0be', (az, v) => (v % 2.4 < 0.5 || h2(Math.floor(az * 70), Math.floor(v / 2.4), 3) % 5 === 0 ? '#b8ae98' : null), '#ddd6c6');
  } else {
    g.floor(0, 0, 0, 72, 72, setts('#bdb09c', 2, 1.6));
    // mandala terraces with twenty-cornered plan
    for (let k = 0; k < 3; k++) {
      const [z, s] = [k * 7, 32 - k * 4.4];
      const wl = (f: number): Paint => (u, v) => (v - z > 5.8 ? shade('#fdfaf0', f) : u % 3 < 0.9 && v - z > 1.6 && v - z < 4.6 ? shade('#c4a878', f) : plaster(shade('#ece6d8', f), k)(u, v));
      for (const [a, b] of [[s, s * 0.62], [s * 0.62, s], [s * 0.84, s * 0.84]]) g.solid(ci - a, cj - b, z, 2 * a, 2 * b, 7, { top: '#e4dece', left: wl(0.8), right: wl(1) });
    }
    for (let q = 0; q < 16; q++) g.solid(33, 54.4 + q * 0.8, 0, 6, 0.8, 21 * (1 - q / 16), { top: '#f0eadc', left: q % 2 ? '#a8a08e' : '#c0b8a6', right: '#d8d0be' });
  }
  const z = hill ? z0 + 1 : 21;
  if (hill) for (const [i, j, h] of [[20, 26, 46], [46, 20, 46]]) { g.solid(i - 2.4, j - 2.4, z, 4.8, 4.8, 8, rendered('#ece6d8', 3)); g.turn(i, j, z + 8, h - 8, curve([[0, 2.2], [14, 2], [26, 1.4], [38, 0.3]]), '#e8e0d0', (_a, v) => (v % 5 < 0.8 ? '#b8ae98' : v > 32 ? GOLD : null)); }
  // drum with prayer niches, white dome washed with saffron
  g.turn(ci, cj, z, 5, () => R, '#e8e2d2', (az, v) => ((az * 54) % 1 < 0.4 && v > 1 && v < 4 ? '#a8783c' : null));
  g.turn(ci, cj, z + 5, top * 1.18, (v) => R * 0.97 * Math.sqrt(Math.max(0, 1 - (v / (top * 1.32)) ** 2.2)), '#f6f2e8', (az, v) => { const t = v / top; const x = Math.abs(((az * 12) % 1) - 0.5) * 2; return Math.abs(t - 0.74 + x * x * 0.36) < 0.035 ? '#e0a03c' : t > 0.8 && noise(az * 30, v / 5, 3) > 0.3 ? '#ecd8a8' : noise(az * 14, v / 12, 5) > 0.42 ? '#e4decf' : null; });
  // harmika with the all-seeing eyes
  const hz = z + top + 2;
  const s = hill ? 4.6 : 5.4;
  const H = 17;
  const face = (k: number, m: number): Paint => (u, v) => {
    const x = (u - m) / s;
    const y = (v - hz) / H;
    const e = Math.abs(x) - 0.47;
    if (y > 0.92) return shade('#c8942a', k);
    if (Math.abs(x) > 0.92) return shade('#e8bc48', k);
    if (Math.abs(y - 0.76 + e * e * 1.1) < 0.045 && Math.abs(e) < 0.36) return '#2a3448';
    if (Math.abs(e) < 0.34) { const up = 0.6 - e * e * 0.9; if (y < up && y > 0.44 + e * e * 0.3) return y > up - 0.07 ? '#2f4f8a' : Math.abs(e) < 0.12 ? '#1c2230' : '#fffdf4'; }
    if (Math.abs(x) < 0.07 && Math.abs(y - 0.8) < 0.05) return '#c8302a';
    if (y > 0.16 && y < 0.36 && Math.abs(Math.hypot(x * 1.1, (y - 0.26) * 2.6) - 0.16) < 0.06 && !(x > 0 && y < 0.26)) return '#c8482e';
    return shade('#f2e2b0', k);
  };
  g.solid(ci - s, cj - s, hz, 2 * s, 2 * s, H, { top: '#e0b040', left: face(0.88, ci), right: face(1.04, cj) });
  for (const k of [0, 1]) g.solid(ci - s - 0.7 - k * 0.5, cj - s - 0.7 - k * 0.5, hz + H + k * 1.6, 2 * s + 1.4 + k, 2 * s + 1.4 + k, 1.6, plain(k ? '#e8bc48' : '#b8862a'));
  // thirteen steps to enlightenment, parasol
  const y0 = hz + H + 3;
  if (hill) g.turn(ci, cj, y0, 34, (v) => 5.4 - (Math.floor(v / 2.6) * 2.6 * 4) / 34, '#d8a434', (_a, v) => (v % 2.6 < 0.8 ? '#8a6420' : v % 2.6 > 2 ? '#f0cc60' : null));
  else for (let k = 0; k < 13; k++) { const q = 4.8 - k * 0.32; g.solid(ci - q, cj - q, y0 + k * 2.5, 2 * q, 2 * q, 2.5, { top: '#f0cc60', left: (_u, v) => ((v - y0) % 2.5 > 1.8 ? '#d8a434' : '#a87a24'), right: (_u, v) => ((v - y0) % 2.5 > 1.8 ? '#f4d878' : '#d8a434') }); }
  g.turn(ci, cj, y0 + 35, 4, (v) => 3.6 - v * 0.3, '#e0b040', (az, v) => (v < 1.6 && (az * 24) % 1 < 0.4 ? '#a87a24' : null), '#f0cc60');
  g.turn(ci, cj, y0 + 39, 9, (v) => 1.3 * (1 - v / 9.5), '#f0cc60');
  if (hill) for (const [i, j] of [[24, 48], [49, 26]]) { g.solid(i - 1.6, j - 1.6, z, 3.2, 3.2, 6, rendered('#ece6d8', 3)); g.turn(i, j, z + 6, 16, curve([[0, 1.6], [6, 1.4], [8, 0.8], [16, 0.2]]), '#e8e0d0', (_a, v) => (v > 7 ? GOLD : null)); }
}, (g, f) => {
  const hill = !!p.hill;
  const z = hill ? 156 : 111;
  // strings of prayer flags, blue white red green yellow; on the hill they are tied to poles among the trees
  const str = (i: number, j: number, zz: number, sag: number) => {
    const n = 420;
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const at: V3 = [36 + (i - 36) * t, 36 + (j - 36) * t, z + (zz - z) * t - sag * Math.sin(Math.PI * t)];
      g.dot(...at, 0, 0, 0.5, 0.5, '#6a6258');
      const m = Math.floor(k / 9);
      if (k % 9 < 6 && t > 0.03) g.dot(...at, 0, 0.5, 0.5, 3 + ((m + f) % 2) * 0.5, pick(['#3a70b0', '#f0ece2', '#c8382c', '#3f8a4a', '#e0b030'], m));
    }
  };
  if (hill) for (const a of [0.05, 0.42, 1.15, 1.52, 2.5, -0.9]) { const [i, j] = [36 + Math.cos(a) * 21, 36 + Math.sin(a) * 21]; g.rod([i, j, 58], [i, j, 78], '#7a6a54', 0.5); str(i, j, 78, 7); }
  else for (const [i, j] of [[3, 34], [34, 3], [4, 66], [66, 4], [36, 69], [69, 36]]) str(i, j, 8, 14);
  if (!hill) { g.crowd(2, 65, 68, 5, 24, 318, 0, f); g.crowd(66, 6, 5, 52, 10, 319, 0, f); for (let k = 0; k < 30; k++) { const n = h2(k, 6 + f); g.dot(48 + (n % 20), 66 + ((n >> 6) % 4), n % 4 === 0 ? 14 + (n % 16) : 0, 0, -1, 1.5, 1, '#7d848a'); } }
  else g.crowd(34, 54, 4, 15, 7, 320, 4, f);
  if (p.monkeys) for (let k = 0; k < 6; k++) {
    const a = [0.45, 0.8, 1.15, 1.75, 2, 0.1][k] + f * 0.05;
    const at: V3 = [36 + Math.cos(a) * 19, 36 + Math.sin(a) * 19, 75];
    const c = '#9a7650';
    g.dot(...at, -2, -3.5, 4, 2, c);
    g.dot(...at, -2, -2, 1, 2, shade(c, 0.7));
    g.dot(...at, 1, -2, 1, 2, shade(c, 0.7));
    g.dot(...at, 1.5, -5.5, 2.5, 2.5, shade(c, 1.1));
    g.dot(...at, 2.5, -4.5, 1.5, 1, '#d8a890');
    for (let y = 0; y < 4; y += 0.5) g.dot(...at, -2.5 - Math.sin(y + f) * 0.7, -3.5 - y, 0.5, 0.5, c);
  }
});
const prambanan = (): LandmarkSprite => scene(72, 72, 1, 1, (g) => {
  const c = '#847d72';
  g.floor(0, 0, 0, 72, 72, (u, v) => (Math.min(u, v, 72 - u, 72 - v) < 2.4 ? lawn()(u, v) : setts('#a49c8c', 2, 1.6)(u, v)));
  /** Candi: stepped plinth, cella with niches, five receding storeys ringed with ratna finials. */
  const candi = (ci: number, cj: number, s: number, h: number, big: boolean) => {
    const face = (k: number, m: number, w: number, z0: number, hh: number, door: boolean): Paint => {
      const a = ashlar(shade(c, k), Math.round(m), 2.6, 1.6);
      return (u, v) => {
        const x = Math.abs(u - m);
        const y = (v - z0) / hh;
        if (y < 0.12 || y > 0.88) return shade(c, k * (y > 0.94 || (y > 0.06 && y < 0.12) ? 1.2 : 0.72));
        if (door && x < w * 0.2 && y < 0.72 - x * 0.02) return x > w * 0.14 ? shade(c, k * 1.14) : '#2a2622';
        for (const q of [0.62]) if (Math.abs(x - w * q) < w * 0.12 && y > 0.24 && y < 0.7) return Math.abs(x - w * q) < w * 0.06 ? shade(c, k * 1.16) : shade(c, k * 0.56);
        return (x / w) % 0.31 < 0.03 ? shade(c, k * 0.7) : a(u, v);
      };
    };
    const ratna = (i: number, j: number, z: number, r: number) => { g.turn(i, j, z, r * 5, (v) => r * curve([[0, 0.8], [0.12, 1], [0.4, 0.8], [0.5, 0.45], [0.56, 0.55], [1, 0.08]])(v / (r * 5)), shade(c, 1.1), (az, v) => ((az * 10) % 1 < 0.2 || v < 0.6 ? shade(c, 0.78) : null)); };
    let z = 0;
    const stepz = (w: number, hh: number, door: boolean) => {
      // redented plan: a cross of two boxes over a square
      for (const [a, b] of [[w, w * 0.7], [w * 0.7, w], [w * 0.86, w * 0.86]]) g.solid(ci - a, cj - b, z, 2 * a, 2 * b, hh, { top: shade(c, 1.04), left: face(0.74, ci, a, z, hh, door && b === w), right: face(0.98, cj, b, z, hh, door && a === w) });
      z += hh;
    };
    stepz(s * 1.32, h * 0.07, false);
    if (big) for (let q = 0; q < 10; q++) g.solid(ci - s * 0.3, cj + s * 1.32 + q * 0.5, 0, s * 0.6, 0.5, h * 0.07 * (1 - q / 10), { top: shade(c, 1.15), left: shade(c, q % 2 ? 0.6 : 0.76), right: shade(c, 0.9) });
    stepz(s, h * 0.2, true);
    for (let k = 0; k < (big ? 6 : 4); k++) {
      const n = big ? 6 : 4;
      const w = s * (1 - ((k + 0.4) / (n + 0.6)) ** 1.15);
      const hh = (h * 0.52) / n;
      const ring = w * 0.98;
      const m = k < 2 ? 4 : k < 4 ? 3 : 2;
      for (let q = 0; q <= m; q++) { const d = -ring + (2 * ring * q) / m; ratna(ci + d, cj - ring, z, s * 0.095); ratna(ci - ring, cj + d, z, s * 0.095); }
      stepz(w * 0.82, hh, false);
      z -= hh;
      for (let q = 0; q <= m; q++) { const d = -ring + (2 * ring * q) / m; ratna(ci + d, cj + ring, z, s * 0.095); if (q < m) ratna(ci + ring, cj + d, z, s * 0.095); }
      z += hh;
    }
    ratna(ci, cj, z - 1, s * 0.22);
  };
  g.solid(3, 3, 0, 66, 66, 3, { top: setts('#aca494', 2, 1.6), left: ashlar(shade(c, LEFT), 3, 3, 2), right: ashlar(shade(c, RIGHT), 4, 3, 2) });
  candi(17, 17, 7, 118, true);
  candi(55, 12, 5, 62, false);
  candi(12, 55, 5, 62, false);
  candi(33, 33, 10, 206, true);
  candi(57, 32, 5, 70, false);
  candi(32, 57, 5, 70, false);
  candi(54, 54, 7, 118, true);
  for (let k = 0; k < 6; k++) { const n = h2(k, 21); g.solid(6 + k * 3.4, 65 + (n % 3), 3, 1.4, 1.2, 1.6 + (n % 2), masonry(c, k, 2, 2)); }
  g.crowd(8, 63.6, 36, 4, 9, 321, 3);
  g.crowd(63, 12, 5, 34, 6, 322, 3);
});
const shwedagon = (): LandmarkSprite => scene(72, 72, 3, 2, (g) => {
  g.floor(0, 0, 0, 72, 72, setts('#e4ded0', 2.4, 2));
  const G = '#dca92c';
  // pavilions with carved pyatthat roofs at the four approaches
  const taz = (i: number, j: number, c: string) => {
    g.solid(i, j, 0, 8, 8, 9, { top: G, left: (u) => ((u - i) % 2.6 < 0.7 ? '#b8862a' : '#5a3a20'), right: (u) => ((u - j) % 2.6 < 0.7 ? '#f0cc60' : '#7a5028') });
    for (let k = 0; k < 5; k++) { const q = 5.2 - k * 0.95; g.solid(i + 4 - q * 0.8, j + 4 - q * 0.8, 9 + k * 5, q * 1.6, q * 1.6, 3, plain(k % 2 ? '#b8862a' : '#a83a28')); g.sweepRoof(i + 4 - q, j + 4 - q, 11 + k * 5, 2 * q, 2 * q, 5, k % 2 ? '#4a8a5a' : c, { curl: 1.8, trim: '#f0cc60', ridge: '#f0cc60' }); }
    g.turn(i + 4, j + 4, 36, 15, (v) => 0.9 * (1 - v / 15.4), '#f0cc60', (_a, v) => (v % 2 < 0.6 ? '#a87a24' : null));
  };
  taz(5, 5, '#b8462e');
  taz(32, 2, '#b8462e');
  taz(2, 32, '#b8462e');
  const small = (near: boolean) => { for (let k = 0; k < 28; k++) { const a = ((k + 0.5) / 28) * TAU; if (Math.sin(a) + Math.cos(a) > 0 !== near) continue; chedi(g, 36 + Math.cos(a) * 26.4, 36 + Math.sin(a) * 26.4, 6, k % 7 === 0 ? 3.4 : 2.2, k % 7 === 0 ? 44 : 27, G); } };
  g.turn(36, 36, 0, 6, () => 29, '#ece6d8', (_a, v) => (v > 5 ? null : v % 2 < 0.4 ? '#cdc5b2' : null), '#e4dccb');
  small(false);
  // octagonal terraces, bell, lotus bands, banana bud
  const o8 = (r: number): [number, number][] => { const l: [number, number][] = []; for (let k = 0; k < 8; k++) { const a = ((k + 0.5) / 8) * TAU; l.push([36 + Math.cos(a) * r, 36 + Math.sin(a) * r]); } return [l[3], l[2], l[1], l[0], l[7], l[6]]; };
  const L = [0.66, 0.78, 0.94, 1.08, 1];
  for (let k = 0; k < 6; k++) { const r = 22.4 - k * 1.9; g.loft(6 + k * 7, 7, () => o8(r), (s, _u, z) => { const y = (z - 6) % 7; return shade(G, L[s] * (y > 5.6 ? 1.18 : y < 1 ? 0.62 : y > 2.6 && y < 3.4 ? 0.8 : 0.98)); }); g.turn(36, 36, 13 + k * 7, 0.5, () => r * 0.93, '#e8bc48', undefined, '#e8bc48'); }
  g.turn(36, 36, 48, 214, (v) => curve([[0, 12.4], [6, 12.4], [7, 11.4], [12, 11.4], [13, 10.6], [18, 10.6], [20, 9.8], [32, 9], [46, 7.6], [58, 5.8], [64, 5], [66, 5.4], [84, 3.9], [86, 4.4], [90, 4.8], [94, 4.2], [98, 4], [102, 4.5], [106, 3.4], [110, 2.7], [124, 3], [138, 2.6], [158, 1.3], [176, 0.8], [178, 2.3], [184, 1.9], [192, 1.1], [196, 0.4], [214, 0.15]])(v), G, (az, v) => {
    if (v < 18) return v % 3 < 0.6 ? '#9a7020' : null;
    if (v > 26 && v < 30) return (az * 16) % 1 < 0.5 ? '#f4d878' : '#b8862a';
    if (v > 64 && v < 85) return (v * 0.42) % 1 < 0.3 ? '#9a7020' : null;
    if (v > 85 && v < 106) return Math.abs(((az * 20) % 1) - 0.5) * 2 < Math.abs(Math.sin(v * 0.4)) ? '#f0cc60' : '#a87a24';
    if (v > 176 && v < 192) return (az * 16) % 1 < 0.3 || v % 3 < 0.7 ? '#a87a24' : '#f8e4a0';
    return (Math.floor(az * 46) + Math.floor(v / 4)) % 9 === 0 ? shade(G, 1.1) : null;
  });
  small(true);
  taz(60, 32, '#b8462e');
  taz(32, 60, '#b8462e');
  taz(59, 59, '#b8462e');
  // chinthe guardians
  for (const [i, j] of [[27, 67], [67, 27]]) { g.solid(i - 1.6, j - 1.6, 0, 3.2, 3.2, 3, plain('#e8e0d0')); g.turn(i, j, 3, 13, curve([[0, 1.5], [5, 1.2], [7, 1], [8, 1.6], [11, 1.4], [13, 0.4]]), '#f0e8d6', (az, v) => (v > 7 && (az * 16) % 1 < 0.4 ? '#d8a434' : v > 6 && v < 7 ? '#b8402c' : null)); }
}, (g, f) => {
  g.crowd(6, 64, 24, 6, 10, 323, 0, f);
  g.crowd(42, 65, 16, 5, 8, 324, 0, f);
  g.crowd(65, 40, 5, 18, 7, 325, 0, f);
  // sun glints travelling over the gold, diamond bud on the vane
  for (let k = 0; k < 9; k++) { const n = h2(k, f, 5); const v = 60 + (n % 120); const at: V3 = [36, 36, v]; const w = v < 90 ? 16 : v < 130 ? 9 : 4; const x = ((n >> 8) % (w * 2)) - w * 0.4; g.dot(...at, x, -0.5, 0.5, 1.5, '#fffbe6'); g.dot(...at, x - 0.5, 0, 1.5, 0.5, '#fffbe6'); }
  g.dot(36, 36, 262, -1, -1.5, 2.5, 2.5, pick(['#ffffff', '#bfe8ff', '#ffe0a0'], f));
});
const STUPAS: Record<string, (p: Params) => LandmarkSprite> = { prang: watArun, thai: grandPalace, brick: ayutthaya, eyes, prambanan };
export const stupa = (p: Params): LandmarkSprite => (STUPAS[String(p.style ?? '')] ?? shwedagon)(p);
