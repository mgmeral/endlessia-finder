/**
 * Stonehenge, rock-cut tombs and carved cliffs, aqueducts, viaducts, a dam and a steel arch,
 * the sculptural museums of our own time and the Terracotta Army.
 */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { h2 } from '../raster';
import {
  turf,
  LEFT, RIGHT, ashlar, brick, curtain, curve, letters, masonry, noise, pick, plain, plaster, ridged, rocky, rubble, scene, shade, strata, tunnel,
  type Brush, type Paint, type V3,
} from './urban-kit';
import { flag, inArch } from './urban-monuments';
import { asphalt, block, setts } from './urban-street';
import { lawn } from './urban-towers';

const TAU = Math.PI * 2;

// ---------------------------------------------------------------- Stonehenge

/** Weathered upright or lying block, turned by `an`; base at z. */
function sarsen(g: Brush, ci: number, cj: number, z: number, an: number, w: number, d: number, h: number, seed: number, taper = 0.12, c = '#a9a598') {
  const [ux, uy] = [Math.cos(an), Math.sin(an)];
  const ring = (t: number): [number, number][] => {
    const k = 1 - taper * t * t;
    const wob = 0.18 * noise(t * 4, seed, 3);
    const p = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([a, b]): [number, number] => { const [x, y] = [a * (w / 2) * k + wob, b * (d / 2) * k]; return [ci + ux * x - uy * y, cj + uy * x + ux * y]; });
    let l = 0;
    let r = 0;
    p.forEach((q, k2) => { if (q[0] - q[1] < p[l][0] - p[l][1]) l = k2; if (q[0] - q[1] > p[r][0] - p[r][1]) r = k2; });
    // the chain from the leftmost to the rightmost corner that passes nearer the viewer
    const walk = (dir: number) => { const o = [p[l]]; for (let q = l; q !== r;) { q = (q + dir + 4) % 4; o.push(p[q]); } return o; };
    const [a, b] = [walk(1), walk(-1)];
    const near = (o: [number, number][]) => o.reduce((s, q) => s + q[0] + q[1], 0) / o.length;
    return near(a) > near(b) ? a : b;
  };
  const base = ring(0);
  const lit = base.slice(1).map((q, k) => { const [x, y] = [q[0] - base[k][0], q[1] - base[k][1]]; const l = Math.hypot(x, y) || 1; return 0.82 + 0.2 * ((-y - x) / l) * -1 * (x > 0 && y > 0 ? 0 : 1) + 0.16 * (-y / l); });
  g.loft(z, h, ring, (s, u, zz, len) => {
    const e = Math.min(u, len - u);
    const y = zz - z;
    if (y > h - 1.6 * (0.5 + 0.5 * noise(u * 1.4, seed, 5))) return null;
    const n = noise(u * 1.5 + s * 9, y / 5, seed);
    const gr = noise(u * 3 + s * 5, y / 16, seed + 2);
    const l = lit[s] * (gr < -0.4 ? 0.76 : gr > 0.45 ? 1.1 : 1) * (e < 0.25 ? 1.08 : 1) * (y < 1.4 ? 0.72 : 1);
    if (n > 0.55) return shade('#bdb98c', l); // lichen
    if (n < -0.62) return shade('#86847a', l);
    return shade(c, l);
  });
  const k = 1 - taper;
  const o: V3 = [ci - (ux * w - uy * d) * 0.5 * k, cj - (uy * w + ux * d) * 0.5 * k, z + h - 1];
  g.plane(o, [ux * w * k, uy * w * k, 0], [-uy * d * k, ux * d * k, 0], w, d, (u, v) => (Math.min(u, v, w - u, d - v) < 0.14 ? null : shade(c, noise(u, v, seed) > 0.2 ? 1.18 : 1.08)));
}
export const stoneCircle = (): LandmarkSprite => scene(76, 76, 2, 1, (g) => {
  const lw = lawn();
  // Salisbury Plain: worn turf, the ring ditch and bank, the Avenue
  g.floor(0, 0, 0, 76, 76, (u, v) => {
    const r = Math.hypot(u - 38, v - 38);
    const av = Math.abs(v - 38 + (u - 38) * 0.02) < 5 && u > 66;
    if (!av && r > 33.4 && r < 35) return shade('#5f9a42', (u - v) / r > 0 ? 0.82 : 1.06);
    if (!av && r > 35 && r < 36.6) return shade('#7ab458', (u - v) / r > 0 ? 1.1 : 0.88);
    if (r > 27.4 && r < 29 && v > 38) return '#b8a884';
    return noise(u / 5, v / 5, 4) > 0.42 && Math.min(u, v, 76 - u, 76 - v) > 3.5 ? (h2(Math.floor(u * 2), Math.floor(v * 2), 5) % 4 ? '#86a856' : '#9aa65e') : lw(u, v);
  });
  const L: [number, () => void][] = [];
  const add = (i: number, j: number, f: () => void) => L.push([i + j, f]);
  const shadow = (i: number, j: number, w: number, h: number) => g.floor(i - h * 0.32 - w / 2, j - 0.6, 0.1, h * 0.32 + w / 2, 2.2, 'rgba(30,44,20,0.3)');
  // outer ring: thirty places, some empty, some stumps; lintels on the north-east arc
  const R = 23;
  const H = 27;
  const at = (k: number): [number, number, number] => { const a = (k / 30) * TAU + 0.1; return [38 + Math.cos(a) * R, 38 + Math.sin(a) * R, a + Math.PI / 2]; };
  const gone = new Set([5, 8, 9, 11, 12, 14, 15, 17]);
  const stump = new Set([6, 13]);
  for (let k = 0; k < 30; k++) {
    if (gone.has(k)) continue;
    const [i, j, a] = at(k);
    const hh = stump.has(k) ? 9 : H + (h2(k, 3) % 3) - 1;
    shadow(i, j, 3, hh);
    add(i, j, () => sarsen(g, i, j, 0, a, 3.5 + (h2(k, 4) % 3) * 0.2, 1.8, hh, k + 3, stump.has(k) ? 0.3 : 0.1));
  }
  for (const k of [20, 21, 22, 23, 26, 27, 0, 1]) {
    const [i0, j0] = at(k);
    const [i1, j1] = at(k + 1);
    const [i, j] = [(i0 + i1) / 2, (j0 + j1) / 2];
    add(Math.max(i0 + j0, i1 + j1) + 0.2, 0, () => sarsen(g, i, j, H - 1.4, Math.atan2(j1 - j0, i1 - i0), 4.9, 2, 7, k + 50, 0.04));
  }
  // horseshoe of trilithons, the great one tallest
  ([[-14, -7, 36], [-14.4, 6.6, 36], [-3, -13.6, 34], [-2, 13.6, 34], [-19, 0, 42]] as [number, number, number][]).forEach(([x, y, h], k) => {
    const [i, j] = [38 + x * 0.78, 38 + y * 0.8];
    const a = Math.atan2(y, x) + Math.PI / 2;
    const [c, s] = [Math.cos(a) * 2.7, Math.sin(a) * 2.7];
    const whole = k !== 4 && k !== 1;
    shadow(i, j, 6, h);
    add(i - c, j - s, () => sarsen(g, i - c, j - s, 0, a, 4, 2.2, h, k + 70, 0.14));
    if (k !== 1) add(i + c, j + s, () => sarsen(g, i + c, j + s, 0, a, 4, 2.2, whole ? h : h * 0.36, k + 80, 0.14));
    if (whole) add(i + Math.abs(c), j + Math.abs(s) + 0.2, () => sarsen(g, i, j, h - 1.6, a, 9.2, 2.7, 8, k + 90, 0.04));
  });
  // fallen stones, bluestones, altar stone
  for (const [i, j, a, w] of [[27, 33, 0.5, 8], [30, 46, -0.4, 8], [34, 52, 0.9, 7], [20, 44, 1.2, 6], [46, 57, 0.2, 6.6], [38, 38, 1.4, 7]] as number[][]) add(i, j, () => sarsen(g, i, j, 0, a, w, 3, 5, Math.round(i + j), 0.1));
  for (let k = 0; k < 15; k++) { const a = (k / 15) * TAU; const [i, j] = [38 + Math.cos(a) * 17.6, 38 + Math.sin(a) * 17.6]; if (h2(k, 9) % 4) add(i, j, () => sarsen(g, i, j, 0, a + 1.5, 1.5, 1.1, 8 + (h2(k, 6) % 6), k + 30, 0.35, '#8f9698')); }
  add(71, 40, () => sarsen(g, 71, 40, 0, 0.6, 3.4, 2.6, 17, 7, 0.4));
  L.sort((a, b) => a[0] - b[0]);
  for (const [, f] of L) f();
  for (let q = 0; q < 24; q++) { const a = 0.3 + (q / 24) * 2; g.dot(38 + Math.cos(a) * 30, 38 + Math.sin(a) * 30, 0, 0, -2.5, 0.5, 2.5, '#5a5040'); }
  g.crowd(26, 65.6, 22, 3, 12, 401, 0);
  g.crowd(58, 52, 4, 9, 6, 402, 0);
}, (g, f) => {
  for (const [i, j, k] of [[8, 58, 0], [12, 63, 1], [5, 66, 0], [66, 12, 1], [70, 18, 0]]) {
    const e = (k + f) % 2;
    g.dot(i, j, 0, -2.5, -4.5, 5, 3, '#ece6d8');
    g.dot(i, j, 0, -2.5, -2.5, 5, 1, '#c4bcaa');
    for (const x of [-2, -1, 1, 1.5]) g.dot(i, j, 0, x, -1.5, 0.5, 1.5, '#3a3632');
    g.dot(i, j, 0, 2.5, e ? -3 : -5, 1.5, 1.5, '#3a3632');
  }
  for (let k = 0; k < 6; k++) { const n = h2(k, 3); const [i, j] = [28 + (n % 26), 30 + ((n >>> 6) % 20)]; g.dot(i, j, 58 + (n % 22), f * 1.5, 0, 1, 0.5, '#24262a'); g.dot(i, j, 58 + (n % 22), f * 1.5 - 1, -0.5, 3, 0.5, '#24262a'); }
});

// ---------------------------------------------------------------- cliffs

/** Weathered cliff toward +Y (or +X with `right`): relief shading from ridged noise, ledges, overlay for what is carved in it. */
function crag(g: Brush, at: number, i0: number, i1: number, height: (u: number) => number, c: string, o: { seed?: number; bed?: number; k?: number; scale?: number; right?: boolean; over?: (u: number, v: number, rock: string) => string | null | undefined } = {}) {
  let top = 0;
  for (let u = i0; u <= i1; u++) top = Math.max(top, height(u));
  const nu = Math.ceil((i1 - i0) * 2) + 3;
  const nv = Math.ceil(top) + 6;
  const sd = o.seed ?? 3;
  const sc = o.scale ?? 1;
  const m = new Float32Array(nu * (nv + 2));
  for (let q = 0; q < nv + 1; q += 2) for (let k = 0; k < nu; k++) m[q * nu + k] = ridged((k / 2 + q * 0.12) / (9 * sc), q / (26 * sc), sd) * 7 * sc;
  // every other row is worked out, those between are blended
  for (let q = 1; q < nv; q += 2) for (let k = 0; k < nu; k++) m[q * nu + k] = (m[(q - 1) * nu + k] + m[(q + 1) * nu + k]) / 2;
  const bed = o.bed ?? 9;
  // the painter walks down one column at a time, so what depends on u alone is kept
  let was = NaN;
  let h = 0;
  let sag = 0;
  const paint: Paint = (u, v) => {
    if (u !== was) {
      was = u;
      h = height(u);
      sag = 3 * noise(u / 9, 1, sd);
    }
    if (v > h) return null;
    const k = Math.max(0, Math.min(nu - 2, Math.floor((u - i0) * 2)));
    const q = Math.max(0, Math.min(nv - 4, Math.floor(v)));
    const p = m[q * nu + k];
    const l = (p - m[q * nu + k + 1]) * 1.5 + (p - m[(q + 3) * nu + k]) * 0.42;
    const led = (v + sag) % bed;
    let f = l > 0.7 ? 1.2 : l > 0.25 ? 1.08 : l > -0.2 ? 0.98 : l > -0.65 ? 0.84 : 0.7;
    if (led < 0.7) f *= 0.8;
    else if (led > bed - 0.8) f *= 1.08;
    if (h - v < 1.2) f *= 1.1;
    const rock = shade(c, Math.round(f * (o.k ?? 0.92) * 40) / 40);
    const r = o.over?.(u, v, rock);
    return r === undefined ? rock : r;
  };
  if (o.right) g.wallX(at, i0, i1, 0, top + 1, paint);
  else g.wallY(at, i0, i1, 0, top + 1, paint);
}
/** Lycian house tomb copied from timber: frames, sunk panels, round beam ends, maybe a gable. */
const tomb = (u: number, v: number, x0: number, z0: number, w: number, h: number, kind: number, c: string): string | undefined => {
  const x = u - x0;
  const y = v - z0;
  if (x < 0 || x > w || y < 0) return undefined;
  const gab = kind === 1 ? h * 0.26 * (1 - Math.abs((x / w) * 2 - 1)) : 0;
  if (y > h + gab) return undefined;
  const L = (f: number) => shade(c, f);
  if (y > h) return y > h + gab - 1.4 ? L(1.16) : Math.abs(x - w / 2) < 0.6 && y < h + 5 ? L(0.6) : L(0.86);
  if (x < 0.5 || y > h - 1.4) return L(1.14);
  if (w - x < 0.5) return L(0.72);
  if (y > h - 4) return (x * 1.1) % 1 < 0.55 ? L(1.08) : L(0.52);
  if (y > h - 5) return L(0.6);
  if (kind === 2) {
    // temple front: two columns before a dark porch
    for (const p of [0.33, 0.67]) if (Math.abs(x - w * p) < 0.55) return y > h - 7.4 ? L(1.18) : L(1.02 - (x - w * p) * -0.2);
    return Math.abs(x - w / 2) < w * 0.12 && y < h * 0.6 ? '#1c1512' : L(0.42);
  }
  const n = w > 7 ? 3 : 2;
  const cw = (w - 1) / n;
  const px = (x - 0.5) % cw;
  const r = Math.floor((x - 0.5) / cw);
  const ch = (h - 5) / 2;
  const py = y % ch;
  if (px < 0.4 || px > cw - 0.3) return L(px < 0.4 ? 1.12 : 0.84);
  if (py < 1.2) return L(1.12);
  if (py > ch - 1) return L(0.6);
  if (r === (kind === 0 ? 0 : 1) && y < ch) return '#1c1512';
  return px < 0.75 || py > ch - 2.2 ? L(0.5) : L(0.78);
};
/** Plateau behind a cliff edge. */
const plateau = (g: Brush, a: number, b: number, height: (u: number) => number, col: (i: number, j: number) => string, fall = 0.8) => g.terrain(0, 0, a, b, (i, j) => Math.max(0, height(Math.max(0, Math.min(a, i))) - (b - j) * fall + noise(i / 5, j / 5, 6) * 2), (i, j) => col(i, j));
const myra = (): LandmarkSprite => scene(128, 40, 1, 2, (g) => {
  const c = '#c4a47c';
  const H = (u: number) => 118 + 34 * Math.sin(u / 19 + 0.6) + 12 * noise(u / 7, 1, 4) + 4 * noise(u / 2, 1, 5) - Math.max(0, u - 104) * 1.2;
  plateau(g, 128, 20, H, (i, j) => (h2(Math.floor(i * 2), Math.floor(j * 2), 3) % 5 < 2 ? '#8a8a52' : '#b89c74'));
  const T: [number, number, number, number, number][] = [
    [6, 14, 8, 26, 0], [16, 22, 9, 30, 1], [27, 12, 7, 24, 0], [36, 20, 10, 34, 2], [48, 10, 8, 27, 0], [58, 16, 11, 36, 1], [71, 12, 8, 26, 0], [81, 18, 9, 30, 2], [92, 10, 8, 26, 0], [102, 18, 9, 28, 1], [113, 10, 8, 24, 0],
    [9, 52, 7, 24, 1], [18, 62, 7, 22, 0], [28, 48, 8, 26, 0], [39, 64, 8, 26, 1], [50, 48, 7, 24, 0], [60, 64, 8, 26, 0], [71, 50, 9, 28, 1], [83, 58, 7, 22, 0], [94, 48, 8, 25, 0], [105, 56, 7, 22, 1],
    [22, 94, 7, 20, 0], [34, 104, 7, 20, 1], [47, 84, 7, 22, 0], [16, 110, 6, 18, 0], [92, 82, 6, 19, 0],
  ];
  crag(g, 20, 0, 128, H, c, { seed: 4, bed: 15, over: (u, v, rock) => { for (const [x, z, w, h, k] of T) { if (u < x - 0.8 || u > x + w || v < z - 1 || v > z + h * 1.27 + 3) continue; const r = tomb(u, v, x, z, w, h, k, c); if (r) return r; if (u > x - 0.8 && u < x + w && v > z - 1 && v < z + h + (k === 1 ? h * 0.27 : 2.4)) return shade(rock, 0.66); } return undefined; } });
  crag(g, 128, 0, 20, (u) => H(128) - (20 - u) * 0.8, c, { seed: 5, bed: 15, k: 1.1, right: true });
  // scree, Roman masks fallen from the theatre, carob trees
  g.floor(0, 20, 0, 128, 20, (u, v) => (v < 24 && h2(Math.floor(u * 1.4), Math.floor(v * 1.4), 5) % 3 ? '#b89a72' : Math.abs(v - 33) < 2.6 ? '#d4bf98' : noise(u / 5, v / 4, 4) > 0.1 ? '#a4a464' : '#c0aa7c'));
  for (let k = 0; k < 34; k++) { const n = h2(k, 23); g.solid(2 + (n % 122), 21 + ((n >>> 7) % 6), 0, 1 + (n % 3), 1 + ((n >>> 4) % 2), 2 + ((n >>> 9) % 5), rocky('#c4a47c', k)); }
  for (const i of [20, 32, 78]) { g.solid(i, 27, 0, 6, 2.4, 9, { top: '#dccaa4', left: (u, v) => { const x = u - i - 3; return Math.hypot(x * 1.8, v - 5) < 4 ? (Math.abs(Math.abs(x) - 0.7) < 0.3 && Math.abs(v - 6) < 0.8 ? '#4a3a28' : Math.hypot(x * 2, v - 3) < 1.2 ? '#3a2c1e' : v > 7 ? '#a89470' : '#d4c09a') : '#b49c74'; }, right: '#ccb88e' }); }
  for (const [i, j, r] of [[8, 30, 5], [48, 28, 5], [64, 36, 4.4], [98, 29, 5.4], [118, 34, 4.6], [30, 37, 4]]) g.tree(i, j, 0, r, '#6f8a48');
  g.crowd(4, 31.4, 118, 4, 22, 403, 0);
});
const amasya = (river: boolean): LandmarkSprite => scene(128, 40, river ? 2 : 1, 2, (g) => {
  const c = '#9c8c78';
  const H = (u: number) => 158 + 34 * Math.sin(u / 22 - 0.4) + 14 * noise(u / 8, 1, 7) + 5 * noise(u / 2.4, 1, 8) - Math.max(0, u - 92) * 1.4;
  plateau(g, 128, 16, H, (i, j) => (h2(Math.floor(i * 2), Math.floor(j * 2), 3) % 5 < 2 ? '#8a9058' : '#a09078'));
  // Harşena castle along the crest
  const w = '#b0a08a';
  for (let i = 18; i < 78; i += 6) { const z = Math.min(H(i), H(i + 6)) - 6; g.solid(i, 12, z, 6, 2, 13, { top: w, left: rubble(shade(w, LEFT), i), right: rubble(shade(w, RIGHT), i) }); g.merlons(i, 12, z + 13, 6, 2, w, 1.6, 3); if (i % 18 === 0) { g.solid(i, 11, z, 5, 4.4, 24, { top: w, left: rubble(shade(w, LEFT), i + 1), right: rubble(shade(w, RIGHT), i + 2) }); g.merlons(i, 11, z + 24, 5, 4.4, w, 1.6, 3); } }
  flag(g, 38, 13, H(38) + 14, 20, 0, 10, 6.5, (x, y) => ((Math.hypot((x - 0.36) * 10, (y - 0.5) * 6.5) < 1.9 && Math.hypot((x - 0.42) * 10, (y - 0.5) * 6.5) > 1.5) || Math.hypot((x - 0.62) * 10, (y - 0.5) * 6.5) < 0.7 ? '#ffffff' : '#d8202a'));
  // tombs of the Pontic kings: tall niches cut free of the rock, joined by a ledge path
  const N: [number, number, number, number][] = [[14, 78, 11, 44], [32, 92, 13, 52], [51, 86, 13, 52], [76, 66, 11, 42], [94, 58, 10, 36]];
  crag(g, 16, 0, 128, H, c, { seed: 9, bed: 13, over: (u, v, rock) => {
    for (const [x, z, a, h] of N) {
      if (u < x - 0.7 || u > x + a + 0.7 || v < z - 3 || v > z + h + 8) continue;
      const sp = h - a * 1.1;
      if (inArch(u, v - z, x, x + a, sp, a * 1.1)) {
        // the block left standing inside its trench
        const m = 1.7;
        if (inArch(u, v - z, x + m, x + a - m * 0.5, sp - 2, a * 0.9)) { const q = u - x - a / 2 - 0.4; const y = v - z; if (y < 6) return Math.floor(y / 1.5) % 2 ? shade(c, 0.86) : shade(c, 1.02); if (Math.abs(q) < 1.3 && y > 10 && y < h * 0.56) return Math.abs(q) > 1 ? shade(c, 1.18) : '#1a1614'; return ashlar(shade(c, 0.98), 5, 9, 4)(u, v) ?? rock; }
        return u - x < m + 0.4 ? '#3f362e' : '#544a3f';
      }
      if (inArch(u, v - z, x, x + a, sp, a * 1.1, 0.6) && v > z) return shade(c, 1.16);
      if (v < z && v > z - 1.6) return shade(c, 1.2);
      if (v < z - 1.6) return shade(c, 0.66);
    }
    if (u > 25 && u < 76) { const p = 78 + 8 * Math.sin(u / 9); if (Math.abs(v - p) < 0.9) return shade('#cbbba4', 1); if (v < p && v > p - 2.4) return shade(c, 0.6); }
    return undefined;
  } });
  crag(g, 128, 0, 16, (u) => H(128) - (16 - u) * 0.8, c, { seed: 10, bed: 13, k: 1.1, right: true });
  g.floor(0, 16, 0, 128, 24, '#8f9a5c');
  for (let k = 0; k < 40; k++) { const n = h2(k, 31); g.tree(1 + k * 3.2, 17.2 + (n % 3), 6 + ((n >>> 5) % 12), 2.8 + (n % 2), pick(['#6a8a48', '#5a7a40', '#8a9450'], n)); }
  // Ottoman yalı houses jettied over the old river wall
  g.solid(0, 27, 0, 128, 1.6, 13, { top: '#b0a48e', left: ashlar('#857a68', 3, 3.2, 2.4), right: '#a89c86' });
  const col = ['#f2ece0', '#ead8b8', '#e4c4a4', '#f0e4d0', '#d8dcd4', '#eedcc4'];
  for (let k = 0; k < 11; k++) {
    const n = h2(k, 37);
    const i = 1 + k * 11.4;
    const a = 10.6;
    const h = 24 + (n % 3) * 3;
    const wl = col[k % 6];
    const wd = '#6a4630';
    const wall = (kk: number, u0: number, len: number): Paint => { const p = plaster(shade(wl, kk), k + 3); return (u, v) => { const x = (u - u0) % 2.6; const y = (v - 13) % 14; if (Math.min(u - u0, u0 + len - u) < 0.3 || y < 1.2) return shade(wd, kk); if (Math.abs(x - 1.3) < 0.66 && y > 4 && y < 11.6) return Math.abs(x - 1.3) > 0.44 || y < 4.8 || y > 10.8 ? shade(wd, kk) : Math.abs(x - 1.3) < 0.1 || Math.abs(y - 8) < 0.4 ? '#efe8da' : '#4a5a64'; return x < 0.24 ? shade(wd, kk * 1.1) : p(u, v); }; };
    g.solid(i, 21, 13, a, 8, h, { top: wl, left: wall(0.86, i, a), right: wall(1.04, 21, 8) });
    // oriel on struts
    if (n % 3) { for (const q of [2.6, 7.4]) g.rod([i + q, 29, 22], [i + q, 31, 28], wd, 1); g.solid(i + 2, 29, 28, 6.4, 2, h - 16, { top: wl, left: wall(0.9, i + 2, 6.4), right: shade(wl, 1.04) }); }
    g.sweepRoof(i - 1, 19.6, 13 + h, a + 2, n % 3 ? 12.6 : 11, 9, '#b0603e', { curl: 0, tile: 'pan', sag: 0 });
    if (n % 2) g.solid(i + 6, 22.6, 17 + h, 1.4, 1.4, 9, plain('#cdbfa8'));
  }
}, (g, f) => {
  if (river) {
    g.water(0, 28.6, 128, 11.4, f, '#5a8a7c');
    for (let y = 0; y < 8; y++) for (let k = 0; k < 11; k++) if ((y + f + k) % 3) g.dot(6 + k * 11.4, 29, 0, -9, 2 + y * 1.5, 18, 0.5, 'rgba(240,230,212,0.24)');
    g.hull(20 + f, 36, 12, 2.6, 2.4, '#3a78a8', { stripe: '#f0ece0', deck: '#c4a070' });
  } else g.floor(0, 28.6, 0, 128, 11.4, setts('#b8ae9a', 2, 1.6));
  // lamp posts of the promenade
  for (let i = 6; i < 128; i += 13) g.lampPost(i, 28.2, 13, 13);
});
/** Seated colossus of Ramses carved from the cliff: throne, kilt, hands on knees, nemes, beard and double crown. */
const colossus = (g: Brush, i: number, j: number, z: number, h: number, c: string, broken = false) => {
  const s = h / 91;
  const W = 7.6; // half the throne
  // round-fronted lump at (cx, cz), standing out from c0 by up to r
  const lump = (x: number, zz: number, cx: number, cz: number, rx: number, rz: number, c0: number, r: number) => { const q = ((x - cx) / rx) ** 2 + ((zz - cz) / rz) ** 2; return q < 1 ? c0 + r * Math.sqrt(1 - q) : 0; };
  const body = curve([[30, 3.7], [38, 3.3], [46, 4.3], [51, 5.5], [55, 5.9], [57, 4.4], [59, 2]]);
  const cloth = curve([[46, 4.2], [52, 5.2], [57, 5.8], [62, 5.5], [67, 4.4], [71, 3.5]]);
  const crown = curve([[70, 3.6], [74, 3.7], [78, 4.2], [78.2, 2.9], [82, 2.6], [86, 1.6], [87.5, 1.1], [89, 1.4], [90.5, 0.8]]);
  const depth = (x0: number, z0: number): number => {
    const x = x0 / s - W;
    const zz = z0 / s;
    const a = Math.abs(x);
    let d = zz < 31 && a < 6.7 ? 5.4 : zz < 49 && a < 5 ? 2 : 0;
    const put = (v: number) => { if (v > d) d = v; };
    // plinth, feet with toes, shins, knees, thighs, the kilt's apron between them
    if (zz < 2.4) put(14.6);
    else if (zz < 5.4 && Math.abs(a - 2.7) < 1.7) put(14 - (zz - 2.4) * 0.8 - ((a * 2.4) % 1 < 0.24 ? 0.5 : 0));
    put(lump(x, 14, Math.sign(x) * 2.7, 14, 1.95 + 0.25 * Math.sin((zz - 4) / 6.4), 40, 8.4, 2.4) * (zz > 5 && zz < 29 ? 1 : 0));
    put(lump(x, zz, Math.sign(x) * 2.7, 27.6, 2.25, 4.6, 9, 2.5));
    put(lump(x, zz, Math.sign(x) * 2.6, 29.4, 2.6, 4.4, 9.6, 1));
    if (zz > 17 && zz < 31 && a < 1.5) put(8.8 + (zz - 17) * 0.06);
    // children of the king beside and between the legs
    if (zz < 18) for (const q of [0, 6.3, -6.3]) { put(lump(x, zz, q, 7, 0.95, 9, 9.6, 1.1)); put(lump(x, zz, q, 15, 0.8, 2.6, 10, 1.1)); }
    // the second colossus broke above the waist in an earthquake
    if (broken && zz > 37 + 3 * noise(x * 0.9, 2, 4) + x * 0.35) return zz < 66 && a < 4.4 ? Math.max(0, 1.4 + noise(x, zz / 5, 6)) : 0;
    if (zz >= 29 && zz < 59) { const w = body(zz); const t = x / w; if (a < w) put(3.2 + 2.9 * Math.sqrt(1 - t * t) + 0.7 * Math.exp(-(((zz - 49.5) / 3.6) ** 2) - ((a - 2.2) / 1.7) ** 2) - (zz < 40 && a < 0.35 && zz > 37 ? 0.5 : 0)); }
    // upper arms down to the elbows, forearms and flat hands along the thighs
    if (zz > 34 && zz < 57) put(lump(x, zz, Math.sign(x) * (5.6 + 0.02 * (57 - zz)), zz > 52 ? 52 : zz, 1.6, 5.2, 3.5, 2));
    put(lump(x, zz, Math.sign(x) * 4.4, 35.4, 1.75, 2.9, 8.4, 1.6));
    put(lump(x, zz, Math.sign(x) * 3.3, 33.6, 1.7, 1.7, 10.6, 1.3));
    if (zz >= 46 && zz < 72) {
      // headcloth: flaring behind the face, lappets on the chest, pleated all over
      const w = cloth(zz);
      if (zz > 54 && a < w) put(4.2 + 2.4 * Math.sqrt(1 - (x / w) ** 2));
      if (zz <= 58 && a > 2 && a < 3.9) put(6.5);
      if (zz > 67 && a < 3.4) put(4.2 + 3.6 * Math.sqrt(1 - (x / 3.4) ** 2) + (zz > 69.4 ? 0.2 : 0));
      // face: brow, eyes, straight nose, full lips; false beard; cobra on the brow
      const f = lump(x, zz, 0, 61.5, 3.2, 8.4, 4.9, 3.1);
      if (f) {
        const eye = Math.exp(-(((a - 1.35) / 0.65) ** 2) - ((zz - 63.6) / 1) ** 2);
        put(f - 0.75 * eye + 0.3 * Math.exp(-(((zz - 65.6) / 0.7) ** 2)) + (zz > 59.6 && zz < 65 ? (0.35 + (65 - zz) * 0.16) * Math.exp(-((x / 0.45) ** 2)) : 0) + 0.45 * Math.exp(-(((zz - 58) / 0.9) ** 2) - (x / 1.1) ** 2) - (Math.abs(zz - 58) < 0.25 && a < 1.2 ? 0.55 : 0));
      }
      if (zz < 55.5 && a < 0.8) put(7.6 + (56 - zz) * 0.05 - ((zz * 0.8) % 1 < 0.3 ? 0.2 : 0));
      if (zz > 67.4 && a < 0.5) put(8.7);
      for (const q of [-1, 1]) put(lump(x, zz, q * 3.1, 63, 0.6, 2.3, 5.6, 0.9)); // ears
    }
    if (zz >= 70 && zz < 90.5) { const w = crown(zz); if (a < w) put(4.6 + w * 0.92 * Math.sqrt(1 - (x / w) ** 2)); }
    return d * s;
  };
  // head and crown stand clear of the cliff, the back rests on a pillar
  const back = (x: number, v: number) => { const zz = v / s; const a = Math.abs(x / s - W); const w = zz > 70 ? crown(zz) : cloth(zz); return zz > 57 ? (4.5 - w * 0.75 * Math.sqrt(Math.max(0, 1 - (a / w) ** 2))) * s : zz > 33 && a > 3.6 ? 2 * s : 0; };
  g.carving(i - W * s, j, z, 2 * W * s, h, depth, back, (x, v, d) => {
    const zz = v / s;
    const a = Math.abs(x / s - W);
    // darker beds of sandstone, incised kilt and throne reliefs
    let k = noise(x * 0.6, v / 9, 5) > 0.42 ? 0.9 : noise(x * 2, v / 2, 8) > 0.55 ? 1.06 : 1;
    if (Math.abs((v + noise(x / 5, 1, 3) * 2) % 17 - 1) < 0.35) k *= 0.88;
    if (zz > 25 && zz < 31 && d < 12 * s && a < 1.5 && (x * 1.9) % 1 < 0.3) k *= 0.86;
    // pleats of the headcloth, eyes and mouth
    if (zz > 45 && zz < 69 && d > 3.6 * s && (zz <= 55 ? a > 2 && a < 4 : a > 3) && (zz * 0.4) % 1 < 0.42) k *= 0.76;
    if (Math.abs(zz - 58) < 0.45 && a < 1.2 && d > 7 * s) k *= 0.74;
    if (zz < 29 && a > 4.8 && d < 6 * s && h2(Math.floor(x * 2.4), Math.floor(v / 1.6), 7) % 3 === 0) k *= 0.8;
    if (zz > 62.8 && zz < 64.4 && Math.abs(a - 1.35) < 0.75 && d > 6 * s) k *= 0.6;
    return shade(c, k);
  });
};
const abuSimbel = (): LandmarkSprite => scene(128, 40, 1, 1, (g) => {
  const c = '#cfa06c';
  const H = (u: number) => 142 + 20 * Math.cos((u - 58) / 26) + 7 * noise(u / 7, 1, 4) + 2 * noise(u / 2, 1, 5) - Math.max(0, u - 104) * 1.6 - Math.max(0, 14 - u) * 2;
  plateau(g, 128, 14, H, () => '#d8ae7a', 1.6);
  const [a, b, top] = [21, 95, 118];
  crag(g, 14, 0, 128, H, c, { seed: 6, bed: 17, over: (u, v, rock) => {
    const e = v * 0.045;
    if (u < a + e - 1 || u > b - e + 1 || v > top + 1) return undefined;
    if (u < a + e || u > b - e || v > top) return shade(rock, 0.6);
    if (v > top - 9) { const x = (u - a) % 3.3; const y = v - top + 9; return Math.hypot((x - 1.6) * 1.8, y - 4.6) < 3.4 ? (y > 5.6 ? shade(c, 1.12) : Math.abs(x - 1.6) < 0.4 ? shade(c, 0.66) : shade(c, 1.02)) : shade(c, 0.56); }
    if (v > top - 11) return shade(c, 1.14);
    if (v > top - 21) return h2(Math.floor(u * 1.5), Math.floor(v / 2.2), 7) % 3 ? shade(c, 0.94) : shade(c, 0.6);
    if (v > top - 23) return shade(c, 1.14);
    const x = u - 58;
    if (Math.abs(x) < 3 && v < 42) return Math.abs(x) > 2.3 || v > 39 ? shade(c, 1.1) : '#1e140c';
    // Ra-Horakhty in his niche
    if (Math.abs(x) < 2.6 && v > 50 && v < 82) return Math.abs(x) < 1.1 && v < 76 ? (v > 70 ? shade(c, 1.14) : shade(c, 0.98)) : shade(c, 0.42);
    return shade(c, noise(u, v / 6, 3) > 0.3 ? 0.78 : 0.86);
  } });
  crag(g, 128, 0, 14, (u) => H(128) - (14 - u) * 1.6, c, { seed: 7, bed: 17, k: 1.1, right: true });
  g.floor(0, 14, 0, 128, 26, (u, v) => (noise(u / 6, v / 5, 4) > 0.2 ? '#dcb684' : h2(Math.floor(u * 1.6), Math.floor(v * 1.6), 3) % 6 === 0 ? '#c8a06c' : '#d4ac78'));
  g.solid(20, 14, 0, 76, 13, 9, { top: setts('#d8b080', 3, 2), left: (u, v) => (u > 55 && u < 61 ? '#8a6640' : v > 8 ? shade(c, 1) : ashlar(shade(c, LEFT), 3, 4, 3)(u, v)), right: ashlar(shade(c, RIGHT), 4, 4, 3) });
  for (const [i, br] of [[30.4, 0], [46.4, 1], [69.6, 0], [85.6, 0]]) colossus(g, i, 14, 11, 92, c, !!br);
  // fallen head and shoulders of the second colossus
  g.turn(46, 29, 0, 8, (v) => 3.2 * Math.sqrt(Math.max(0, 1 - (v / 9) ** 2)), c, (az, v) => ((az * 9 + v * 0.3) % 1 < 0.3 ? shade(c, 0.76) : null));
  g.solid(49, 28, 0, 5, 3, 5, rocky(c, 3));
  for (let k = 0; k < 9; k++) { g.solid(21 + k * 8.6, 27.4, 0, 1.2, 1.2, 6 + (k % 2) * 2, masonry(c, k, 3, 2)); if (k !== 4) g.turn(21.6 + k * 8.6, 28, 6 + (k % 2) * 2, 5, (v) => 0.8 - v * 0.1, shade(c, 1.05)); }
  for (let q = 0; q < 6; q++) g.solid(55, 27 + q * 0.8, 0, 6, 0.8, 9 * (1 - (q + 1) / 7), { top: '#e4c08e', left: '#a87c4c', right: '#cfa06c' });
  // Nefertari's smaller temple farther along
  for (let k = 0; k < 4; k++) g.statue(102 + k * 5.6, 14.8, 0, 38 - k * 2, shade(c, 1.05), 'none');
  g.water(0, 36.4, 128, 3.6, 0);
  g.crowd(18, 30, 84, 5, 28, 404, 0);
  for (const i of [8, 112, 120]) g.palm(i, 33, 0, 24);
});
const valleyKings = (): LandmarkSprite => scene(128, 40, 2, 2, (g) => {
  const c = '#d8b484';
  const H = (u: number) => 74 + 96 * Math.exp(-(((u - 46) / 17) ** 2)) + 30 * Math.exp(-(((u - 96) / 19) ** 2)) + 9 * noise(u / 6, 1, 4) + 3 * noise(u / 2, 1, 5);
  crag(g, 9, 0, 128, H, c, { seed: 12, bed: 12, k: 0.96, scale: 0.9 });
  crag(g, 128, 0, 9, (u) => H(128) - (9 - u) * 2, c, { seed: 13, bed: 12, k: 1.12, right: true });
  // talus fans running down to the paths
  const zf = (i: number, j: number) => { const t = Math.max(0, 1 - (j - 9) / (13 + 5 * Math.sin(i / 8))); return t * t * (44 + 14 * Math.sin(i / 6.4)) + noise(i / 4, j / 4, 8) * 3 * t; };
  g.terrain(0, 9, 128, 31, zf, (i, j, z) => (z < 0.7 ? (Math.abs(j - 32 - 2 * Math.sin(i / 14)) < 3.4 ? '#ecd8b2' : '#dfc292') : h2(Math.floor(i * 2), Math.floor(j * 2), 3) % 6 === 0 ? '#c49e6c' : '#dcb888'));
  // tomb mouths: battered stone frames, steps down, lamp glow
  const door = (i: number, j: number, w: number) => {
    const s = '#d8c4a0';
    const z = Math.max(0, zf(i + w / 2, j)) * 0.4;
    g.solid(i - 2, j - 1, z, w + 4, 5, 17, { top: '#e0cca8', left: (u, v) => { const x = Math.abs(u - i - w / 2); const y = v - z; return x < w / 2 - 0.5 && y < 13 ? (y < 4 ? '#e0b060' : x < w / 2 - 1.2 && y < 11 ? '#2a1c10' : '#6a4c2c') : x < w / 2 && y < 14 ? shade(s, 1) : ashlar(shade(s, LEFT), 3, 3, 2.4)(u, v); }, right: ashlar(shade(s, RIGHT), 4, 3, 2.4) });
    for (const d of [-2.6, w + 1.6]) g.solid(i + d, j + 4, 0, 1, 7, 6, { top: '#e0cca8', left: shade(s, 0.8), right: ashlar(s, 3, 2.4, 2) });
    g.floor(i - 1.4, j + 4, 0.2, w + 2.8, 7, (_u, v) => (v % 1 < 0.3 ? '#b89c72' : '#dcc69e'));
    g.solid(i + w + 3, j + 6, 0, 0.4, 0.4, 7, plain('#5a4a34'));
    g.wallY(j + 6.5, i + w + 1.6, i + w + 5, 7, 11, (u, v) => (v < 7.6 || v > 10.4 ? '#3a4a5a' : (u * 3) % 1 < 0.6 ? '#f2ece0' : '#3a4a5a'));
  };
  door(12, 19, 6);
  door(36, 21, 7);
  door(62, 20, 7);
  door(88, 21, 6);
  door(110, 19, 6);
  for (let k = 0; k < 40; k++) { const n = h2(k, 51); g.solid(2 + (n % 123), 24 + ((n >>> 7) % 14), 0, 1 + (n % 2), 1, 1.5 + ((n >>> 9) % 3), rocky('#d0ac7c', k)); }
  g.crowd(4, 30, 118, 5, 26, 405, 0);
}, (g, f) => {
  // visitor shuttle
  const i0 = 28 + f * 4;
  for (let k = 0; k < 3; k++) { const i = i0 + k * 7.4; g.solid(i, 36, 1.4, 6.6, 2.8, 3, { top: '#3a78a8', left: '#2f6088', right: '#4a8ab8' }); for (const u of [0.3, 3.2, 6]) g.rod([i + u, 38.8, 4], [i + u, 38.8, 10], '#e8e4da', 0.5); for (let q = 0; q < 3; q++) g.dot(i + 1.4 + q * 2, 37.6, 4.4, -1, -3.5, 2, 3.5, pick(['#b8443a', '#e4e2dc', '#d99a3a', '#4a8a58'], q + k)), g.dot(i + 1.4 + q * 2, 37.6, 4.4, -0.5, -5, 1.5, 1.5, '#e0ac69'); g.solid(i - 0.2, 35.8, 10, 7, 3.2, 1, plain('#f0ece2')); for (const u of [1, 5.4]) g.turn(i + u, 38.9, 0, 2, () => 0.55, '#1c1d20'); }
  // balloons over the West Bank
  for (const [i, j, z, a, b, r] of [[86, 6, 172, '#d8482e', '#f0c040', 5.4], [112, 4, 196, '#3a78a8', '#f0ece2', 4.2], [8, 4, 176, '#4a8a58', '#e8dcc0', 4.6]] as [number, number, number, string, string, number][]) {
    const zz = z + f * 2;
    g.turn(i, j, zz, r * 5.2, curve([[0, r * 0.22], [r * 1.2, r * 0.62], [r * 2.6, r * 0.96], [r * 3.4, r], [r * 4.4, r * 0.76], [r * 5, r * 0.36], [r * 5.2, 0.1]]), a, (az, v) => (Math.floor(az * 16) % 2 ? b : v > r * 2.6 && v < r * 3.2 ? b : null));
    g.solid(i - 0.7, j - 0.7, zz - 7, 1.4, 1.4, 3, plain('#8a6440'));
    for (const d of [-1.5, 1]) g.dot(i, j, zz - 4, d, -4, 0.5, 4, '#4a3a2a');
  }
});
const rushmore = (): LandmarkSprite => scene(128, 40, 1, 1, (g) => {
  const c = '#cbc3b6';
  const H = (u: number) => 158 + 22 * Math.sin(u / 21 + 0.7) + 11 * noise(u / 7, 1, 4) + 4 * noise(u / 2, 1, 5) - Math.max(0, u - 100) * 1.7 - Math.max(0, 12 - u) * 3;
  plateau(g, 128, 14, H, (i, j) => (noise(i / 3, j / 3, 5) > 0.2 ? '#7f8a5c' : '#bdb5a8'), 1.4);
  // Every head is a height field over the cliff face, y -1 at the chin to 1.2 at the crown. Features sit on the
  // turned skull by longitude, so a turned face foreshortens on its far side.
  const G = (t: number, s: number) => Math.exp(-((t / s) ** 2));
  const ramp = (t: number) => Math.max(0, Math.min(1, t));
  type Head = { at: [number, number, number, number]; turn: number; half: [number, number][]; line: (l: number) => number; side: (l: number, y: number) => number; lock: (l: number, y: number) => number; hair: number; brow: number; eye: number; nose: number; mouth: number; cheek: number; more?: (l: number, y: number) => number };
  const HEADS: Head[] = [
    // Washington: long calm oval, high brow, hair drawn back into rolls over the ears, firm wide mouth, heavy jaw
    { at: [29, 98, 12.6, 46], turn: 0.16, half: [[-1.02, 0.2], [-0.95, 0.46], [-0.7, 0.66], [-0.4, 0.78], [-0.2, 0.98], [0.1, 1.02], [0.4, 0.94], [0.66, 0.86], [0.86, 0.7], [0.98, 0.5], [1.05, 0.26], [1.08, 0]],
      line: (l) => 0.66 - 0.12 * G(l, 0.24) + 0.02 * Math.cos(l * 9), side: (l, y) => ramp((l - 0.92 - 0.1 * y) / 0.1) * ramp((y + 0.36) / 0.08), hair: 0.1,
      lock: (l, y) => (Math.abs(l) > 0.92 && y < 0.36 ? 0.075 * Math.sin(y * 19 + Math.abs(l) * 3) : 0.032 * Math.sin(l * 15 + 1.5 * noise(l * 3, y * 4, 3))),
      brow: 0.12, eye: 0.3, nose: 0.4, mouth: 0.36, cheek: 0.05, more: (_l, y) => 0.06 * G(y + 0.86, 0.12) },
    // Jefferson: younger and slimmer, chin lifted, thick waving hair over brow and ears, pointed chin
    { at: [53, 95, 11.2, 40], turn: -0.36, half: [[-1.02, 0.1], [-0.93, 0.32], [-0.7, 0.54], [-0.4, 0.7], [-0.25, 0.92], [0.05, 1.04], [0.45, 1.06], [0.8, 0.94], [1.05, 0.66], [1.2, 0.34], [1.25, 0]],
      line: (l) => 0.56 + 0.1 * Math.sin(l * 4 + 0.6), side: (l, y) => ramp((l - 0.8 + 0.06 * Math.sin(y * 12)) / 0.1) * ramp((y + 0.34) / 0.08), hair: 0.17,
      lock: (l, y) => 0.075 * Math.sin(l * 8 + y * 9 + 2.6 * noise(l * 2.4, y * 3.2, 5)), brow: 0.07, eye: 0.22, nose: 0.34, mouth: 0.24, cheek: 0.03, more: (l, y) => 0.12 * G(y + 0.84, 0.1) * G(l, 0.2) },
    // Roosevelt: broad and square, cropped hair, pinched spectacles, bristling moustache, ears showing
    { at: [71.6, 82, 11.4, 38], turn: 0.1, half: [[-1.03, 0.3], [-0.95, 0.6], [-0.7, 0.84], [-0.3, 0.94], [0.1, 0.97], [0.5, 0.92], [0.8, 0.78], [1, 0.54], [1.1, 0.26], [1.13, 0]],
      line: (l) => 0.7 + 0.08 * G(l - 0.5, 0.2) + 0.08 * G(l + 0.5, 0.2), side: (l, y) => ramp((l - 1.06) / 0.08) * ramp((y - 0.12) / 0.06), hair: 0.045,
      lock: (l, y) => 0.02 * Math.sin(l * 22 + y * 8), brow: 0.17, eye: 0.3, nose: 0.36, mouth: 0, cheek: 0.13,
      more: (l, y) => {
        const e = Math.abs(l) - 0.36;
        const ring = Math.abs(Math.hypot(e * 1.05, (y - 0.12) * 1.25) - 0.2);
        const stache = -0.36 - 0.12 * Math.abs(l) - 0.1 * l * l;
        return (ring < 0.032 ? 0.12 : 0) + (Math.abs(y - 0.15) < 0.026 && Math.abs(l) < 0.17 ? 0.13 : 0) + 0.34 * G(y - stache, 0.085) * ramp((0.62 - Math.abs(l)) / 0.14) * (1 + 0.16 * Math.sin(l * 34)) - 0.16 * G(y + 0.6, 0.035) * G(l, 0.24) + 0.09 * G(Math.abs(l) - 1.16, 0.07) * G(y + 0.02, 0.16);
      } },
    // Lincoln: gaunt, heavy brow, sunken cheeks, tousled hair parted on one side, beard along the jaw and no moustache
    { at: [92, 84, 11.4, 44], turn: -0.3, half: [[-1.1, 0.16], [-1.02, 0.44], [-0.8, 0.68], [-0.5, 0.82], [-0.1, 0.86], [0.2, 0.92], [0.5, 1.0], [0.8, 0.94], [1.02, 0.66], [1.16, 0.36], [1.2, 0]],
      line: (l) => 0.64 + 0.14 * G(l - 0.42, 0.16) - 0.07 * G(l + 0.3, 0.3) + 0.03 * Math.sin(l * 13), side: (l, y) => ramp((l - 0.94) / 0.08) * ramp((y + 0.1) / 0.06), hair: 0.15,
      lock: (l, y) => 0.06 * Math.sin((l < 0.42 ? l * 9 - y * 11 : l * 9 + y * 11) + 3 * noise(l * 3, y * 4, 9)) - 0.12 * G(l - 0.42 - (y - 0.7) * 0.2, 0.05), brow: 0.21, eye: 0.4, nose: 0.42, mouth: 0.3, cheek: 0.14,
      more: (l, y) => {
        const a = Math.abs(l);
        const beard = Math.max(ramp((-0.63 + 0.14 * a + 0.03 * Math.sin(l * 21) - y) / 0.07), ramp((a - 0.74) / 0.1) * ramp((0.04 - y) / 0.1));
        return beard * (0.13 + 0.05 * Math.sin(l * 19 + 2.4 * noise(l * 3, y * 5, 4)) + 0.1 * G(y + 0.9, 0.18) * G(l, 0.34)) - 0.17 * G(a - 0.6, 0.15) * G(y + 0.24, 0.17);
      } },
  ];
  const across = (half: [number, number][], y: number) => { for (let k = 1; k < half.length; k++) if (y <= half[k][0]) { const [a, b] = [half[k - 1], half[k]]; const t = ramp((y - a[0]) / (b[0] - a[0])); return a[1] + (b[1] - a[1]) * t; } return 0; };
  const depth = (h: Head, x: number, y: number, W: number): number => {
    const t = x / W;
    if (W <= 0.02 || Math.abs(t) >= 1) return -1;
    const l = Math.asin(t) - h.turn;
    const a = Math.abs(l);
    const e = a - 0.36;
    let d = 1.1 * Math.sqrt(1 - t * t) ** 0.85 * Math.sqrt(Math.max(0.02, 1 - (Math.max(0, y - 0.25) / 1.02) ** 2.4)) - 0.1 * Math.max(0, -y - 0.55);
    // brow ridge, sockets, lids and pupils cut deep
    d += h.brow * G(y - 0.3 + 0.12 * (e * 2) ** 2, 0.08) * G(l, 0.62) - h.eye * G(e, 0.17) * G(y - 0.13, 0.095);
    d += 0.17 * G(e, 0.14) * G(y - 0.12, 0.055) + 0.06 * G(e, 0.17) * G(y - 0.19, 0.022) - (Math.hypot(e * 1.1, y - 0.115) < 0.04 ? 0.12 : 0);
    // nose with bridge, ball and wings
    if (y > -0.32 && y < 0.32) { const q = (0.32 - y) / 0.6; d += (0.1 + h.nose * q) * G(l, 0.07 + 0.05 * q) * ramp((y + 0.32) / 0.08) + 0.1 * G(a - 0.13, 0.06) * G(y + 0.2, 0.06); }
    d += h.cheek * G(a - 0.55, 0.16) * G(y + 0.03, 0.12) - 0.07 * G(a - 0.3 - (-0.2 - y) * 0.4, 0.05) * G(y + 0.34, 0.14);
    // lips parted by a shadow line, chin
    d += 0.09 * G(y + 0.43, 0.04) * G(l, 0.24) - h.mouth * G(y + 0.495, 0.022) * G(l, 0.3) + 0.1 * G(y + 0.555, 0.045) * G(l, 0.18) - 0.08 * G(y + 0.65, 0.04) * G(l, 0.22) + 0.15 * G(y + 0.8, 0.11) * G(l, 0.24);
    const hair = Math.max(ramp((y - h.line(l) - 0.05 * noise(l * 7, y * 3, 6)) / 0.16), h.side(a, y));
    return d + hair * (h.hair + h.lock(l, y)) + (h.more?.(l, y) ?? 0);
  };
  // brightness of every head on a grid: light from the upper right, brow, nose and hair throwing shadows
  const lit = HEADS.map((hd) => {
    const [, , w, h] = hd.at;
    const [nu, nv] = [Math.ceil(w * 2.2 * 4) + 2, Math.ceil(h * 2.4 * 2) + 2];
    const m = new Float32Array(nu * (nv + 2)).fill(-1);
    for (let q = 0; q < nv + 1; q += 2) {
      const y = (q / 2 - h * 1.12) / h;
      const W = across(hd.half, y);
      for (let e = 0; e < nu; e++) m[q * nu + e] = depth(hd, (e / 4 - w * 1.1) / w, y, W);
    }
    for (let q = 1; q < nv; q += 2) for (let e = 0; e < nu; e++) { const [a, b] = [m[(q - 1) * nu + e], m[(q + 1) * nu + e]]; m[q * nu + e] = a < 0 || b < 0 ? Math.max(a, b) : (a + b) / 2; }
    const out = new Float32Array(nu * nv).fill(-1);
    for (let q = 0; q < nv - 4; q++)
      for (let e = 0; e < nu - 3; e++) {
        const d = m[q * nu + e];
        if (d < 0) continue;
        const dx = ((d - m[q * nu + e + 2]) * w * 4) / 2;
        const dy = ((d - m[(q + 3) * nu + e]) * h * 2) / 3 * 0.8;
        let l = 0.36 + ((dx * 0.55 + dy * 0.55 + 0.95) / Math.sqrt(dx * dx + dy * dy + 1.3)) * 0.8;
        for (let s = 2; s < 13; s += 2) { const p = (q + s * 2) * nu + e + s; if (p < m.length && e + s < nu && m[p] > d + s * 0.024 + 0.02) { l -= 0.17; break; } }
        out[q * nu + e] = Math.max(0.38, Math.min(1.2, l));
      }
    return (u: number, v: number): number => out[Math.round((v + h * 1.12) * 2) * nu + Math.round((u + w * 1.1) * 4)];
  });
  crag(g, 14, 0, 128, H, c, { seed: 8, bed: 40, over: (u, v) => {
    for (const k of [0, 3, 1, 2]) {
      const [ci, cz, w, h] = HEADS[k].at;
      if (Math.abs(u - ci) > 1.09 * w || v < cz - 1.11 * h || v > cz + 1.22 * h) continue;
      const q = lit[k](u - ci, v - cz);
      if (q < 0) continue;
      return shade('#dcd4c6', (Math.round(q * 18) / 18) * (h2(Math.floor(u * 2), Math.floor(v / 2), 5) % 13 === 0 ? 0.95 : 1));
    }
    // Washington's coat blocked out below his chin
    if (u > 17 && u < 42 && v > 26 && v < 58) { const x = u - 29; const lap = Math.abs(Math.abs(x) - (58 - v) * 0.16 - 1); if (Math.abs(x) < 12 - (v - 26) * 0.06) return lap < 0.5 ? shade(c, 0.66) : Math.abs(x) < (58 - v) * 0.16 + 1 ? shade(c, 0.94) : noise(u / 2, v / 7, 6) > 0.1 ? shade(c, 1.04) : shade(c, 0.9); }
    return undefined;
  } });
  crag(g, 128, 0, 14, (u) => H(128) - (14 - u) * 1.4, c, { seed: 9, bed: 40, k: 1.1, right: true });
  // blasted talus, ponderosa pines, avenue of flags and the terrace
  const zf = (i: number, j: number) => { const t = Math.max(0, 1 - (j - 14) / 13); return t * (33 + 7 * Math.sin(i / 9)) + noise(i / 3, j / 3, 8) * 4 * t; };
  g.floor(0, 14, 0, 128, 26, turf);
  g.terrain(0, 14, 128, 26, zf, (i, j, z) => (z < 0.8 ? '' : h2(Math.floor(i * 1.4), Math.floor(j * 1.4), 3) % 3 ? (h2(Math.floor(i * 1.4), Math.floor(j * 1.4), 5) % 2 ? '#c4bcae' : '#aca496') : '#8f8a7e'));
  crag(g, 128, 14, 40, (u) => zf(128, u) - 0.8, '#aca496', { seed: 11, bed: 9, right: true });
  for (let k = 0; k < 60; k++) { const n = h2(k, 61); const i = 1 + k * 2.1; const j = 23 + (n % 5); g.pine(i, j, zf(i, j), 20 + ((n >>> 5) % 14), pick(['#3f6a42', '#4a764a', '#355c3a'], n >>> 8)); }
  g.solid(40, 31, 0, 48, 8, 5, { top: setts('#cdc5b6', 2, 1.6), left: ashlar('#968e80', 3, 2.4, 2), right: ashlar('#b8b0a2', 4, 2.4, 2) });
  for (let k = 0; k < 8; k++) { const i = 43 + k * 6; g.solid(i, 32, 5, 1.4, 1.4, 12, masonry('#b8b0a2', k, 3, 2)); g.rod([i + 0.7, 32.7, 17], [i + 0.7, 32.7, 25], '#c9cdd0', 0.5); g.dot(i + 0.7, 32.7, 25, 0.5, 0, 6, 4, pick(['#b8443a', '#3a5a94', '#4a8a58', '#e0b040'], k)); g.dot(i + 0.7, 32.7, 25, 0.5, 1.5, 6, 1, '#f0ece2'); }
  g.crowd(41, 34, 46, 4, 18, 406, 5);
  for (const [i, j] of [[8, 34], [18, 36], [28, 33], [98, 34], [108, 36], [120, 33]]) g.pine(i, j, 0, 30, '#44704a');
});
export function rockTombs(p: Params): LandmarkSprite {
  switch (p.style) {
    case 'amasya': return amasya(!!p.river);
    case 'abuSimbel': return abuSimbel();
    case 'valley': return valleyKings();
    case 'rushmore': return rushmore();
    default: return myra();
  }
}

// ---------------------------------------------------------------- aqueducts and bridges

/** Face of an arcade: piers and arches cut through `depth`, voussoirs and imposts in dressed stone. */
const arcadeFace = (st: Paint, c: string, k: number, i0: number, z: number, h: number, bay: number, pier: number, depth: number, ground: string, sp: number, off = 0): Paint => (u, v) => {
  const x = ((u - i0 - off) % bay + bay) % bay;
  const a = u - x + pier / 2;
  const w = bay - pier;
  const y = v - z;
  if (x > pier / 2 && x < bay - pier / 2) {
    const r = w / 2;
    const q = Math.abs(u - a - r);
    const t = sp + Math.sqrt(Math.max(0, 1 - (q / r) ** 2)) * r * 2.3;
    if (y < t) return tunnel(u, v, a, z, depth, (d, hh) => (hh - z > sp ? ((d * 0.7) % 1 < 0.2 ? shade(c, 0.62) : shade(c, 0.74)) : (hh % 4 < 0.5 || (d + (Math.floor(hh / 4) % 2)) % 2.4 < 0.2 ? shade(c, 0.88) : shade(c, 1.02))), () => ground);
    if (y < t + 2.6) return (Math.atan2(y - sp, (u - a - r) * 2.3) * r * 1.5) % 1 < 0.2 ? shade(c, k * 0.72) : shade(c, k * 1.12);
  }
  if (Math.abs(y - sp) < 0.8 && (x < pier / 2 + 0.6 || x > bay - pier / 2 - 0.6)) return shade(c, k * 1.18);
  if (y > h - 1.6) return shade(c, k * 1.16);
  if (y > h - 2.4) return shade(c, k * 0.68);
  return st(u, v);
};
const pontDuGard = (): LandmarkSprite => scene(128, 22, 1, 1, (g) => {
  const c = '#d4b47c';
  // the Gardon between pebble banks and garrigue
  g.floor(0, 0, 0, 128, 22, (u, v) => { const w = 7 * Math.sin(v / 6); return u > 36 + w && u < 92 + w ? '#3f7d97' : u > 26 + w && u < 102 + w ? (h2(Math.floor(u * 2), Math.floor(v * 2), 3) % 3 ? '#e0d4b8' : '#cbbd9e') : noise(u / 4, v / 4, 4) > 0 ? '#93a45c' : '#b8ac74'; });
  for (let k = 0; k < 60; k++) { const n = h2(k, 5); g.dot(38 + (n % 50), (n >>> 7) % 22, 0, 0, 0, 3 + (n % 4), 0.5, n % 2 ? '#a8d0c8' : '#3f7f7a'); }
  for (let k = 0; k < 16; k++) g.tree(2 + k * 8.2, 1.6, 0, 6 + (k % 3), pick(['#6a8a48', '#5a7a3e', '#7f9450'], k));
  const t = (j: number, b: number, z: number, h: number, bay: number, pier: number, sp: number, off: number, gr: string) => g.solid(0, j, z, 128, b, h, { top: setts(shade(c, 1.06), 2.4, 1.6), left: arcadeFace(ashlar(shade(c, 0.8), 3, 3.6, 2.6), c, 0.82, 0, z, h, bay, pier, b, gr, sp, off), right: ashlar(shade(c, 1), 4, 3.6, 2.6) });
  t(5, 10, 0, 48, 21.3, 5, 14, 0, '#b8a884');
  for (let k = 0; k < 7; k++) g.solid(k * 21.3 - 2.5 + (k ? 0 : 2.5), 15, 0, 5 - (k ? 0 : 2.5) - (k === 6 ? 2.4 : 0), 2, 11, masonry(c, k, 3, 2.4));
  t(6.4, 7, 48, 46, 21.3 / 1.5, 3.8, 15, 0, shade(c, 0.9));
  t(7.6, 4.4, 94, 18, 21.3 / 4.5, 1.7, 6, 0, shade(c, 0.9));
  g.solid(0, 7.2, 112, 128, 5.2, 4, { top: setts('#dcc498', 3, 5), left: ashlar(shade(c, 0.78), 5, 4, 3.4), right: shade(c, 1) });
  // scaffold bosses the Romans left sticking out
  for (let k = 0; k < 60; k++) { const n = h2(k, 9); g.dot(2 + (n % 124), 13.6, 56 + ((n >>> 8) % 34), 0, 0, 1, 1, shade(c, 1.2)); }
  g.crowd(4, 13.6, 120, 1, 14, 407, 48);
  for (let k = 0; k < 3; k++) { const i = 46 + k * 13; g.hull(i, 19.4 - (k % 2), 7, 1.6, 1.4, pick(['#d8482e', '#e8b030', '#3a78a8'], k), { deck: '#4a4038' }); g.dot(i + 3.4, 19.4 - (k % 2), 1, -1, -5, 2, 4, '#e4e2dc'); }
  for (const [i, j] of [[8, 19], [17, 20], [108, 19], [120, 20]]) g.tree(i, j, 0, 6, '#6a8a48');
  g.crowd(18, 18, 14, 3, 6, 408, 0);
});
const segovia = (): LandmarkSprite => scene(128, 22, 1, 1, (g) => {
  const c = '#b0a596';
  g.floor(0, 0, 0, 128, 22, setts('#b4aa9a', 2, 1.4));
  let i = 0;
  for (let k = 0; i < 122; k++) { const n = h2(k, 13); const w = 10 + (n % 5); block(g, { i, j: 0, w: Math.min(w, 128 - i) - 0.5, d: 5.4, h: 26 + (n % 14), wall: pick(['#e0c89c', '#d8b48a', '#e8dcc0', '#c99a72'], n), win: { h: 7, w: 0.55, pitch: 2.8, floor: 12, sill: 3, shutter: n % 2 ? '#6a4a34' : undefined }, roof: 'pitch', roofC: '#b0623e', cornice: '#efe4cc', seed: k + 3 }); i += w; }
  // unmortared granite, piers narrowing storey by storey
  const st = (k: number, s: number): Paint => { const a = ashlar(shade(c, k), s, 4.4, 2.2); return (u, v) => (noise(u / 3, v / 9, 6) > 0.5 ? shade('#8f8576', k) : a(u, v)); };
  const [j, b] = [9, 6];
  const bay = 9.14;
  g.solid(0, j, 0, 128, b, 88, { top: shade(c, 1.05), left: (u, v) => {
    const x = (u % bay) - bay / 2;
    const p = v < 26 ? 1.75 : v < 52 ? 1.45 : 1.15;
    const r = bay / 2 - 1.15;
    if (Math.abs(x) < bay / 2 - p) { const t = 70 + Math.sqrt(Math.max(0, 1 - (x / r) ** 2)) * r * 2.4; if (v < t) return tunnel(u, v, u - x - bay / 2 + p, 0, b, (_d, hh) => (hh % 4.4 < 0.5 ? shade(c, 0.82) : shade(c, 0.98)), () => '#968c7e'); if (v < t + 2.6) return (Math.floor(Math.atan2(v - 70, x * 2.4) * 7)) % 2 ? shade(c, 0.92) : shade(c, 0.8); }
    if (Math.abs(v - 26) < 0.9 || Math.abs(v - 52) < 0.9 || Math.abs(v - 70) < 0.8) return shade(c, 0.98);
    return st(0.76, 3)(u, v);
  }, right: st(0.98, 4) });
  g.solid(0, j - 0.4, 88, 128, b + 0.8, 3, masonry(shade(c, 1.05), 6, 3, 3));
  g.solid(0, j + 0.6, 91, 128, b - 1.2, 30, { top: shade(c, 1.05), left: arcadeFace(st(0.76, 5), c, 0.8, 0, 91, 30, bay, 2.4, b - 1.2, shade(c, 0.95), 14, bay / 2 * 2), right: st(0.98, 7) });
  // cartouche and niche of the Virgin over the tallest arches
  g.solid(59, j + 0.4, 91, 10, b - 0.4, 12, { top: c, left: (u, v) => (v > 101.4 || v < 92 ? shade(c, 1) : (u * 1.8) % 1 < 0.6 && v % 2.4 < 1.2 ? '#7f7668' : shade(c, 0.86)), right: shade(c, 1) });
  g.solid(0, j + 0.2, 121, 128, b - 0.6, 8, masonry(c, 8, 4, 3));
  g.solid(0, j + 1.6, 129, 128, b - 3.4, 0.4, plain('#8f8576'));
  // Azoguejo square: terraces, visitors
  for (let k = 0; k < 7; k++) { const u = 12 + k * 17; g.solid(u - 0.2, 18, 0, 0.4, 0.4, 9, plain('#8a8a88')); g.turn(u, 18.2, 8, 3, (v) => 2.6 * (1 - v / 3.2), k % 2 ? '#ece4d0' : '#b8443a', (az) => (Math.floor(az * 12) % 2 ? shade(k % 2 ? '#ece4d0' : '#b8443a', 0.84) : null)); }
  g.crowd(2, 16.4, 124, 5, 38, 409, 0);
});
/** Railway coach along X. */
const coach = (g: Brush, i: number, j: number, z: number, len: number, body: string, band: string, roof: string) => {
  g.solid(i, j, z + 1.6, len, 3.4, 8.4, { top: roof, left: (u, v) => { const y = v - z; const x = (u - i) % 1.9; return y < 2.6 ? '#22242a' : y > 5.4 && y < 8.4 && x > 0.4 && u - i > 0.8 && len - (u - i) > 0.8 ? (x < 1 ? '#56707e' : '#2f424e') : Math.abs(y - 4.2) < 0.5 ? band : shade(body, 0.84); }, right: (_u, v) => (v - z > 5.4 && v - z < 8.4 ? '#7f9aa6' : body) });
  g.solid(i + 0.2, j + 0.4, z + 10, len - 0.4, 2.6, 1, plain(roof));
  for (const u of [1.2, 2.6, len - 2.6, len - 1.2]) g.dot(i + u, j + 3.4, z, -1, -1.5, 1.5, 1.5, '#17181c');
};
const viaduct = (p: Params): LandmarkSprite => {
  const scot = p.k === 'glenfinnan';
  const D = 92; // deck height
  const J = 9;
  const land = (i: number) => { const e = Math.max(0, 1 - Math.min(i, 128 - i) / 24); return D * Math.min(1, e * e * (3 - 2 * e) * 1.24); };
  const zf = (i: number, j: number) => { const t = land(i); return Math.max(0, t - Math.max(0, j - 14) * 1.4 * (t / D) + noise(i / 5, j / 4, scot ? 4 : 7) * 4 * Math.min(1, t / 20) * (t > D * 0.97 ? 0 : 1)) + (scot ? 0 : 2 * noise(i / 3, j / 3, 2)); };
  const col = scot ? (i: number, j: number) => (h2(Math.floor(i * 2), Math.floor(j * 2), 3) % 6 < 2 ? '#8f8a4e' : noise(i / 6, j / 5, 5) > 0.25 ? '#8a6a5c' : '#7f9450') : (i: number, j: number) => (h2(Math.floor(i * 2), Math.floor(j * 2), 3) % 6 < 2 ? '#58983e' : '#66a848');
  const bank = scot ? '#7d7448' : '#6a6a3c';
  return scene(128, 22, 4, 2, (g) => {
    if (scot) g.backdrop(24, 300, (x) => 60 + 62 * Math.exp(-(((x - 92) / 52) ** 2)) + 74 * Math.exp(-(((x - 222) / 44) ** 2)), (t, r) => (r > 0.76 ? (t > 0.6 ? '#a8a294' : '#8f9458') : r > 0.55 ? '#7a8450' : t > 0.5 ? '#6f6a5c' : '#5f7044'), { seed: 11, scale: 15 });
    else g.backdrop(24, 300, (x) => 80 + 30 * Math.sin(x / 34) + 14 * Math.sin(x / 13), (_t, r) => (r > 0.74 ? '#74a84a' : r > 0.56 ? '#4f8038' : '#38642f'), { seed: 14, scale: 9 });
    const draw = (j0: number, b: number) => g.terrain(0, j0, 128, b, zf, col);
    draw(0, J);
    const c = scot ? '#b4b0a6' : '#a08a74';
    g.floor(0, J, 0.2, 128, 22 - J, (u, v) => (scot && Math.abs(u - 62 - v * 0.6) < 4 ? '#5a7a84' : col(u, v)));
    const n = scot ? 12 : 9;
    const [i0, i1] = [15, 113];
    const bay = (i1 - i0) / n;
    const st = scot ? (k: number): Paint => { const q = plaster(shade(c, k), 5); return (u, v) => (v % 9 < 0.5 ? shade(c, k * 0.86) : noise(u, v / 14, 4) > 0.48 ? shade('#8f8c80', k) : q(u, v)); } : (k: number): Paint => { const q = brick(shade(c, k), 5); return (u, v) => (noise(u / 2, v / 12, 4) > 0.5 ? shade('#6f7a54', k) : q(u, v)); };
    g.solid(0, J, 0, 128, 5, D - 6, { top: c, left: (u, v) => {
      if (u < i0 - 1.2 || u > i1 + 1.2) return st(0.78)(u, v);
      const x = ((u - i0) % bay + bay) % bay;
      const pr = (scot ? 1.5 : 1.9) + (1 - v / D) * 0.7;
      const r = bay / 2 - (scot ? 1.5 : 1.9);
      const q = x - bay / 2;
      const sp = D - 14 - r * 2.4;
      if (Math.abs(q) < bay / 2 - pr) { const t = sp + Math.sqrt(Math.max(0, 1 - (q / r) ** 2)) * r * 2.4; if (v < t) return tunnel(u, v, u - x + pr, 0, 5, (_d, hh) => st(0.98)(_d, hh), () => col(u, 14)); if (v < t + 2.4) return scot ? shade(c, 0.94) : Math.floor(Math.atan2(v - sp, q * 2.4) * 9) % 2 ? shade('#b89a80', 0.9) : shade('#8a705a', 0.9); }
      if (Math.abs(v - sp) < 0.8) return shade(c, 0.98);
      return st(0.78)(u, v);
    }, right: st(1) });
    g.solid(0, J - 0.5, D - 6, 128, 6, 6, { top: (_u, v) => (v < J || v > J + 5 ? shade(c, 1.1) : Math.floor(_u * 1.6) % 3 === 0 ? '#5a4a3c' : '#8a8276'), left: (u, v) => (v > D - 1.2 ? shade(c, 1) : v < D - 5 ? shade(c, 0.6) : u % 3 < 0.24 ? shade(c, 0.68) : shade(c, 0.84)), right: c });
    for (const j of [J + 1.4, J + 3.4]) g.solid(0, j, D, 128, 0.25, 0.6, plain('#9aa0a4'));
    draw(J + 5.5, 16.5 - J);
    crag(g, 22, 0, 128, (u) => zf(u, 22) - 1.4, bank, { seed: 5, bed: 11, k: 0.84 });
    for (const [a, b] of [[0, J], [J + 5, 22]]) crag(g, 128, a, b, (u) => zf(128, u) - 1.4, bank, { seed: 6, bed: 11, k: 1.06, right: true });
    if (scot) { for (let k = 0; k < 11; k++) { const n2 = h2(k, 71); const i = pick([3, 8, 13, 112, 117, 122, 20, 107, 5, 119, 125], k); const j = 15.4 + (n2 % 6); g.pine(i, j, zf(i, j) - 1, 16 + (n2 % 9), '#44683e'); } for (let k = 0; k < 9; k++) { const i = 26 + k * 8.4; g.dot(i, 18 + (k % 3), 0, -1.5, -3.5, 4, 2.5, '#e8e2d4'); g.dot(i, 18 + (k % 3), 0, 2, -4, 1.5, 1.5, '#2c2a28'); } }
    else {
      for (let k = 0; k < 150; k++) { const n2 = h2(k, 73); const i = 1 + (k * 0.84); const j = 15 + (n2 % 60) / 10; g.tree(i, j, zf(i, j) - 0.5, k % 9 === 0 ? 6 : 2 + (n2 % 2), pick(['#4f8a3a', '#6aa044', '#3f7432', '#78ac4c'], n2 >>> 4)); }
      for (const i of [7, 20, 108, 121]) g.palm(i, 19, zf(i, 19), 34);
    }
  }, (g, f) => {
    if (p.train === false) return;
    if (scot) {
      // the Jacobite: black engine, maroon coaches, steam blown back
      const i = 54 + f * 5;
      for (let k = 0; k < 4; k++) coach(g, i - 46 + k * 11.4, J + 0.8, D, 10.8, '#7a2a28', '#d8b060', '#8f9294');
      g.solid(i, J + 0.8, D + 1.6, 4.4, 3.4, 7, plain('#24282c'));
      g.solid(i + 4.8, J + 0.6, D + 1.6, 3.4, 3.6, 10, { top: '#1c1f22', left: (_u, v) => (v > D + 7 && v < D + 10 ? '#d8a860' : '#20262a'), right: '#30383e' });
      g.solid(i + 8.2, J + 1, D + 3, 8.6, 2.8, 6, { top: '#3a4248', left: (u, v) => ((u - i) % 2.4 < 0.24 ? '#c8a040' : v > D + 6.6 ? '#4a545c' : '#1c2226'), right: '#16181a' });
      g.turn(i + 15.4, J + 2.4, D + 9, 4, () => 0.7, '#1c1f22');
      g.dot(i + 16.8, J + 2.6, D + 6, -1, -2, 3, 3, '#b0302a');
      for (let q = 0; q < 6; q++) g.dot(i + 6 + q * 2, J + 4, D, -1.5, -3, 3, 3, '#a8302a'), g.dot(i + 6 + q * 2, J + 4, D, -0.5, -2, 1, 1, '#2a2c30');
      for (let k = 0; k < 70; k++) { const n = h2(k, f, 7); const t = k / 70; g.dot(i + 15 - t * 34, J + 2, D + 14 + Math.sin(t * 2.4) * 15 + (n % 6), (n >>> 5) % 6 - 3, 0, 4 + t * 3, 3, `rgba(250,250,250,${(0.72 * (1 - t * 0.8)).toFixed(2)})`); }
    } else {
      const i = 34 + f * 5;
      for (let k = 0; k < 4; k++) coach(g, i - 28 + k * 11.6, J + 0.8, D, 11, k === 3 ? '#2f68b4' : '#3a78c4', k % 2 ? '#e8c040' : '#c8402e', '#c9cdd0');
      g.dot(i + 17.8, J + 3, D + 4, 0, 0, 1.5, 1.5, '#fff4c0');
      for (let k = 0; k < 5; k++) g.dot(i - 24 + k * 8, J + 4.3, D + 8, 0, -1, 1.5, 2, pick(['#e4e2dc', '#d99a3a', '#b8443a'], k)), g.dot(i - 24 + k * 8, J + 4.3, D + 8, 0, -2, 1.5, 1, '#8d5524');
    }
    g.crowd(100, 19, 20, 2.4, 5, 410, zf(108, 19), f);
  });
};
const hooverDam = (): LandmarkSprite => {
  const H = 138;
  const jc = (i: number) => 3.4 + ((i - 64) / 52) ** 2 * 5.4; // crest, curved toward the lake
  return scene(128, 22, 2, 2, (g) => {
    const rock = '#a86a48';
    // Lake Mead behind the crest
    g.floor(14, 0, H - 22, 100, 9, (u, v) => ((u + v * 2) % 9 < 1.4 ? '#6aa8c4' : '#3f86ac'));
    for (const i of [36, 50, 78, 92]) {
      g.turn(i, 2.4, H - 22, 44, () => 2.4, '#d8d0be', (az, v) => ((az * 12) % 1 < 0.3 ? '#b0a894' : v % 8 < 0.7 ? '#c0b8a4' : null));
      g.turn(i, 2.4, H + 22, 5, (v) => 2.8 - v * 0.24, '#c4bca8', undefined, '#8f8a7c');
    }
    // arch-gravity wall: curved in plan, flaring toward the foot
    const c = '#d6ccb6';
    for (let i = 12; i < 116; i += 0.25) {
      const l = 0.8 + ((i - 64) / 52) * -0.1;
      let y1 = 0;
      for (let z = 0; z <= H; z += 0.5) {
        const j = jc(i) + (1 - z / H) ** 1.9 * 11;
        const col = z > H - 5 ? shade(c, l * (z > H - 1 ? 1.16 : 1.04)) : z % 11 < 0.6 ? shade(c, l * 0.88) : (i + 0.1) % 6.5 < 0.25 ? shade(c, l * 0.84) : noise(i / 2, z / 26, 5) > 0.42 ? shade(c, l * 0.92) : noise(i / 1.4, z / 40, 7) > 0.6 ? shade(c, l * 1.08) : shade(c, l);
        const y = i + j - z;
        g.dot(i, j, z, 0, -1, 1, z ? Math.max(1.5, y1 - y + 1) : 1, col);
        y1 = y;
      }
      for (let q = 0; q < 4.6; q += 0.25) g.dot(i, jc(i) - q, H, 0, -0.5, 0.5, 1, q < 0.4 || q > 4.2 ? '#ece4d2' : q > 2.1 && q < 2.4 && Math.floor(i) % 4 < 2 ? '#f0d060' : '#6a6a6c');
    }
    for (const i of [44, 57, 71, 84]) { g.solid(i - 2, jc(i) - 0.6, H - 14, 4, 1.6, 27, { top: '#ece4d2', left: (u, v) => (Math.abs(u - i) < 0.9 && v < H + 9 && v > H ? '#6a6250' : u % 1 < 0.24 ? shade(c, 0.74) : shade(c, 0.88)), right: shade(c, 1.06) }); }
    // Black Canyon walls
    const zf = (i: number, _j: number) => { const e = Math.max(0, 1 - Math.min(i, 128 - i) / 21); return Math.min(1, e * 2.1) * (158 + 14 * noise(i / 6, 2, 4)); };
    const edge = (i: number, j: number) => Math.max(0, zf(i, j) - Math.max(0, j - 6) * 2.2 * noise(i / 4, j / 6, i < 64 ? 5 : 8) - Math.max(0, j - 12) * 2 + 7 * noise(i / 3, j / 3, i < 64 ? 7 : 10));
  const wall = (a: number, b: number) => g.terrain(a, 0, b, 22, edge, (i, j, z, s) => { const b2 = (z + 3 * noise(i / 5, j / 5, 3)) % 13; return b2 < 1.6 ? shade(rock, 0.72) : b2 < 5 ? shade(rock, 1.12) : s < 0.4 ? '#c08a60' : noise(i, z / 8, 6) > 0.3 ? shade(rock, 0.86) : rock; });
    wall(0, 20);
    wall(108, 20);
    for (const [a, b] of [[0, 20], [108, 128]]) crag(g, 22, a, b, (u) => edge(u, 22), rock, { seed: 6, bed: 13, k: 0.86 });
  crag(g, 128, 0, 22, (u) => edge(128, u), rock, { seed: 7, bed: 13, k: 1.08, right: true });
    // powerhouse wings at the toe
    g.solid(28, 15.4, 0, 72, 3.4, 20, { top: '#c4bca8', left: (u, v) => { const x = (u - 28) % 2.4; return v > 18.6 ? shade(c, 1) : x > 0.8 && v > 4 && v < 16 ? (v % 3 < 0.5 ? shade(c, 0.6) : '#4a5a64') : shade(c, 0.82); }, right: c });
    for (let i = 32; i < 98; i += 6) g.solid(i, 16, 20, 2, 2, 3, plain('#9aa0a4'));
  }, (g, f) => {
    g.water(14, 18.8, 102, 3.2, f, '#3f7f84');
    for (let i = 30; i < 98; i += 5) for (let k = 0; k < 5; k++) g.dot(i + k * 0.5, 19 + ((k * 7 + f * 3) % 5) * 0.3, 0, 0, 0, 2.5, 0.5, k % 2 ? '#ffffff' : '#c4e0dc');
    const [a, b] = [36 + f * 4, 88 - f * 4];
    for (const [i, col] of [[a, '#c8402e'], [a + 22, '#e4e2dc'], [b, '#3a78a8']] as [number, string][]) { const j = jc(i) - 1.8; g.solid(i, j, H + 0.4, 3.6, 1.4, 1.6, plain(col)); g.solid(i + 0.7, j + 0.1, H + 2, 1.9, 1.2, 1.4, { top: col, left: '#2f424e', right: '#8fb0be' }); }
    flag(g, 64, 3, H + 2, 26, f, 12, 7, (x, y) => (x < 0.42 && y < 0.54 ? (Math.floor(x * 14) + Math.floor(y * 8)) % 2 ? '#25397a' : '#dfe4f0' : Math.floor(y * 9) % 2 ? '#f2f0ea' : '#c0282e'));
  });
};
const harbourBridge = (): LandmarkSprite => scene(128, 22, 2, 2, (g) => {
  g.water(0, 0, 128, 22, 0);
}, (g, f) => {
  g.water(0, 0, 128, 22, f);
  const st = '#6f7a80';
  const D = 62;
  const [i0, i1] = [17, 111];
  const pylon = (i: number, j: number) => {
    const c = '#d4c4a4';
    const w = (k: number): Paint => { const a = ashlar(shade(c, k), 3, 4.4, 2.4); return (u, v) => (v > 122 ? shade(c, k * 1.1) : v > 118 ? shade(c, k * 0.74) : v > 84 && v < 104 && Math.abs(u - (k < 0.9 ? i + 4 : j + 2.6)) < 0.6 ? '#4a4236' : a(u, v)); };
    g.solid(i - 0.7, j - 0.5, 0, 9.4, 6.2, D - 6, { top: c, left: w(0.76), right: w(0.96) });
    g.solid(i, j, D - 6, 8, 5.2, 126 - D + 6, { top: c, left: w(0.8), right: w(1) });
    g.solid(i + 1.4, j + 1, 126, 5.2, 3.2, 5, masonry(c, 5, 3, 2));
  };
  // two-hinged truss: lower chord springs from the bearings, upper chord deep at the ends
  const lo = (t: number) => 22 + 116 * (1 - (2 * t - 1) ** 2);
  const up = (t: number) => { const x = Math.abs(2 * t - 1); return 158 - 58 * x * x - (x > 0.8 ? (x - 0.8) * 30 : 0); };
  const N = 26;
  const truss = (j: number, k: number) => {
    const c = shade(st, k);
    for (let q = 0; q < N; q++) {
      const [a, b] = [q / N, (q + 1) / N];
      const I = (t: number) => i0 + (i1 - i0) * t;
      for (const fn of [lo, up]) { g.rod([I(a), j, fn(a)], [I(b), j, fn(b)], shade(c, 0.72), 3); g.rod([I(a), j, fn(a) + 0.8], [I(b), j, fn(b) + 0.8], shade(c, 1.22), 1); }
      g.rod([I(a), j, lo(a)], [I(a), j, up(a)], c, 1.5);
      g.rod(a < 0.5 ? [I(a), j, up(a)] : [I(a), j, lo(a)], a < 0.5 ? [I(b), j, lo(b)] : [I(b), j, up(b)], shade(c, 1.08), 1);
      if (lo(a) > D + 4) g.rod([I(a), j, D], [I(a), j, lo(a)], shade(c, 1.2), 0.5);
      else if (lo(a) < D - 4) g.rod([I(a), j, lo(a)], [I(a), j, D], c, 1);
    }
  };
  pylon(8, 0.4);
  pylon(112, 0.4);
  truss(5.4, 0.78);
  // deck: eight lanes, trains on the west side
  g.solid(0, 5.6, D - 5, 128, 11, 5, { top: (u, v) => { const y = v - 5.6; return y < 0.6 || y > 10.4 ? '#a8b0b4' : y > 7.6 ? (Math.floor(u * 2) % 3 === 0 ? '#5a4a3c' : '#7f786c') : Math.abs((y % 1.9) - 0.95) < 0.12 && Math.floor(u) % 4 < 2 ? '#e8e2d0' : '#55565a'; }, left: (u, v) => (v > D - 1.4 || v < D - 4.2 ? shade(st, 1) : Math.abs((u % 3) - (v - D + 5) * 0.6) < 0.4 ? shade(st, 0.9) : shade(st, 0.5)), right: st });
  for (const [u, y, c] of [[22, 6.4, '#e8c040'], [48, 6.4, '#e4e2dc'], [80, 8.3, '#b8443a'], [100, 6.4, '#3a78a8'], [36, 10.2, '#4a8a58'], [66, 10.2, '#e8c040'], [90, 10.2, '#e4e2dc']] as [number, number, string][]) { const i = u + (y > 9 ? -f : f) * 2; g.solid(i, y, D + 0.4, 3.4, 1.3, 1.6, plain(c)); g.solid(i + 0.7, y + 0.1, D + 2, 1.8, 1.1, 1.3, { top: c, left: '#2f424e', right: '#8fb0be' }); }
  for (let k = 0; k < 3; k++) { const i = 38 + k * 10.4 + f * 3; g.solid(i, 13.4, D + 0.6, 10, 2.4, 6.4, { top: '#c9cdd0', left: (u, v) => (v > D + 3 && v < D + 5.4 && (u - i) % 1.6 > 0.4 ? '#3a4a54' : v < D + 1.6 ? '#e8b830' : '#aab0b4'), right: '#e8b830' }); }
  truss(16.8, 1.04);
  // cross-bracing between the ribs over the crown
  for (let q = 5; q <= N - 5; q += 1) { const t = q / N; const i = i0 + (i1 - i0) * t; g.rod([i, 5.4, up(t)], [i, 16.8, up(t)], shade(st, 0.9), 0.5); }
  pylon(8, 16.4);
  pylon(112, 16.4);
  const jack = (x: number, y: number) => (x < 0.5 && y < 0.52 ? (Math.abs(x - 0.25) < 0.05 || Math.abs(y - 0.26) < 0.08 ? '#c8202c' : Math.abs(x - 0.25) < 0.09 || Math.abs(y - 0.26) < 0.15 || Math.abs(x - y) < 0.06 || Math.abs(x + y - 0.52) < 0.06 ? '#f2f0ea' : '#25397a') : [[0.25, 0.78], [0.76, 0.2], [0.68, 0.48], [0.86, 0.44], [0.76, 0.8]].some(([p, q]) => Math.hypot((x - p) * 14, (y - q) * 8) < 0.9) ? '#ffffff' : '#25397a');
  flag(g, 64, 11, up(0.5), 26, f, 14, 8, jack);
  // green and cream ferry, a yacht
  const i = 46 + f * 2;
  g.hull(i, 19.6, 17, 3.2, 3.6, '#2f6a4a', { stripe: '#e8c040', deck: '#d8cdb0' });
  g.solid(i + 2, 18.4, 3.6, 11, 2.4, 4, { top: '#ece4cc', left: (u) => ((u - i) % 1.4 > 0.4 ? '#4a5a5c' : '#ece4cc'), right: '#f4eed8' });
  g.solid(i + 4, 18.6, 7.6, 7, 2, 3.4, { top: '#ece4cc', left: (u) => ((u - i) % 1.4 > 0.4 ? '#4a5a5c' : '#ece4cc'), right: '#f4eed8' });
  g.turn(i + 8, 19.6, 11, 5, () => 0.7, '#2f6a4a', (_a, v) => (v > 3.4 ? '#1c1f22' : null));
  g.sail(86 - f, 20, 0, 24, 12, '#f6f4ec');
  g.hull(83 - f, 20, 7, 2, 1.8, '#f0ece2', { stripe: '#25397a' });
  for (let k = 0; k < 14; k++) g.dot(i - 1 - k * 0.8, 20.4, 0, 0, (k % 3) * 0.5, 2, 0.5, '#d8ecf2');
}, true);
export function aqueduct(p: Params): LandmarkSprite {
  switch (p.style) {
    case 'viaduct': return viaduct(p);
    case 'dam': return hooverDam();
    case 'steelArch': return harbourBridge();
    default: return Number(p.tiers ?? 2) >= 3 ? pontDuGard() : segovia();
  }
}

// ---------------------------------------------------------------- sculptural museums

const W = 90;
const B = 70;
const pompidou = (): LandmarkSprite => scene(W, B, 1, 1, (g) => {
  g.floor(0, 0, 0, W, B, (u, v) => (v > 48 ? setts('#b0a89c', 2, 1.6)(u, v) : asphalt('#6a6a6c')(u, v)));
  const [i0, j0, a, b, H] = [9, 9, 66, 36, 102];
  const steel = '#f0efea';
  const F = H / 6;
  const glass = (k: number, u0: number): Paint => { const cw = curtain(shade('#6f8f9c', k), 5, F, 1.4, shade('#dfe4e4', k)); return (u, v) => { const y = v % F; if (y < 1.6) return shade('#e8e8e2', k); if (y < 4 && (u - u0) % 1.4 < 0.6) return shade('#5a7480', k); return cw(u, v); }; };
  g.solid(i0, j0, 0, a, b, H, { top: setts('#a8aaa8', 4, 4), left: glass(0.8, i0), right: glass(1.02, j0) });
  // gerberettes: outer tension rods, storey trusses, crossed braces
  const frame = (k: number, u0: number, bay: number): Paint => (u, v) => { const x = (u - u0) % bay; const y = v % F; if (x < 0.5) return shade(steel, k * 1.04); if (y < 1.2) return shade(steel, k); const t = x / bay; const q = y / F; return Math.abs(t - q) < 0.035 || Math.abs(t + q - 1) < 0.035 ? shade(steel, k * 0.96) : null; };
  for (let z = F; z <= H; z += F) { for (let u = 0; u <= 6; u++) g.solid(i0 + u * 11 - 0.3, j0 + b, z - 2, 0.7, 4, 1.6, plain(steel)); g.solid(i0, j0 + b + 0.2, z - 0.6, a, 2.4, 0.6, plain('#c9cdca')); }
  // rue du Renard side: blue air, green water, yellow power, red lifts
  const pipes: [number, number, string][] = [];
  for (let k = 0; k < 15; k++) pipes.push([j0 + 1.6 + k * 2.4, 0.75 + (h2(k, 3) % 3) * 0.18, pick(['#2f6cb8', '#3a78c4', '#3f9a5a', '#e0b83a', '#2f6cb8', '#c8402e', '#3a78c4'], k)]);
  for (const [j, r, c] of pipes) { g.turn(i0 + a + 1.8, j, 2, H - 4 + (h2(Math.round(j), 5) % 14), () => r, c, (_az, v) => (v % 9 < 0.8 ? shade(c, 0.66) : v % 9 < 1.4 ? shade(c, 1.24) : null)); }
  for (const [z, c, r] of [[24, '#3a78c4', 3], [52, '#3f9a5a', 2.4], [78, '#3a78c4', 3]] as [number, string, number][]) for (let y = 0; y < r * 2; y += 0.5) g.wallX(i0 + a + 3 + Math.sin((y / (r * 2)) * Math.PI), j0 + 2, j0 + b - 2, z + y, z + y + 0.5, (u) => shade(c, (y < r * 0.7 ? 0.7 : y > r * 1.4 ? 1.2 : 1) * (u % 5 < 0.4 ? 0.7 : 1)));
  g.wallX(i0 + a + 4.4, j0, j0 + b, 0, H, frame(1, j0, 9));
  // escalator in its perspex tube climbing the piazza front
  const jt = j0 + b + 4;
  g.wallY(jt - 0.4, i0, i0 + a, 0, H, frame(0.88, i0, 11));
  const zt = (u: number) => { const t = (i0 + a - 3 - u) / (a - 8); const s = Math.max(0, Math.min(0.9999, t)) * 5; const q = s % 1; return Math.floor(s) * F + F * Math.max(0, Math.min(1, (q - 0.24) / 0.76)) + 3; };
  for (let u = i0 + 4; u < i0 + a - 2; u += 0.25) { const z = zt(u); for (let y = 0; y < 11; y += 0.5) { const s = Math.sin((y / 11) * Math.PI); g.dot(u, jt + s * 1.8, z + y, 0, 0, 0.5, 1, y < 2.4 ? '#c8302a' : y < 3 ? '#8a201c' : u % 2.5 < 0.3 ? '#f4f4ee' : y > 9 ? '#eef6f6' : y > 6 ? '#b8d0d6' : '#8fa8b0'); } if (Math.floor(u * 4) % 13 === 0) g.dot(u, jt + 1.8, z + 3, 0, -3.5, 1.5, 3.5, pick(['#b8443a', '#e4e2dc', '#2f3a44', '#d99a3a'], Math.floor(u))); }
  g.wallY(jt + 1.2, 30, 50, 66, 84, (u, v) => letters('POMPIDOU', 20, 18, () => '#ece8de', '#c8302a')(u - 30, v - 66));
  // roof plant
  for (let k = 0; k < 6; k++) { g.solid(i0 + 6 + k * 10, j0 + 6, H, 6, 9, 8, { top: '#d8dcda', left: (_u, v) => (v % 1.6 < 0.7 ? '#7a8488' : '#a8b0b2'), right: '#c9cdca' }); g.turn(i0 + 9 + k * 10, j0 + 24, H, 12, () => 1.9, pick(['#3a78c4', '#f0efea', '#3a78c4'], k), (_a, v) => (v > 10.6 ? '#2a3a4a' : null), '#24303a'); }
  // white ventilation funnels on the piazza
  for (const [i, j] of [[18, 56], [24, 60], [76, 56], [70, 61]]) { g.turn(i, j, 0, 15, () => 1.5, '#f0efea', (_a, v) => (v % 5 < 0.5 ? '#c4c8c6' : null)); for (let y = 0; y < 7; y += 0.5) { const w = 4.2 * Math.sqrt(Math.max(0, 1 - ((y - 3.5) / 3.6) ** 2)); g.dot(i, j, 21, -w, y - 3, 2 * w, 0.5, '#f4f3ee'); g.dot(i, j, 21, -w * 0.68, y - 3, w * 1.36, 0.5, Math.abs(y - 3.5) < 2.6 ? '#2a3a44' : '#d8dcda'); } }
  g.crowd(6, 52, 78, 15, 46, 411, 0);
});
const valencia = (): LandmarkSprite => scene(W, B, 2, 2, (g) => {
  g.floor(0, 0, 0, W, B, setts('#e4e2da', 3, 2));
  const w = '#f4f3ee';
  // Príncipe Felipe science museum: a whale's skeleton in white concrete
  const n = 17;
  const [i0, j0, a, b, H] = [4, 5, 80, 17, 40];
  g.solid(i0, j0, 0, a, b, H, { top: (u, v) => (Math.abs(((u - i0) % (a / n)) - a / n / 2) > a / n / 2 - 0.3 ? w : v % 2 < 0.2 ? '#c4d0d4' : '#dfe6e6'), left: curtain('#6a98ac', 4, 5, 1, '#c4d4d8'), right: curtain('#9cc0cc', 5, 5, 1, '#e4ecec') });
  for (let k = 0; k <= n; k++) {
    // branching buttress: leaning leg, forked top, spike
    const i = i0 + (k * a) / n;
    g.rod([i, j0 + b + 6, 0], [i, j0 + b + 0.6, H], w, 2);
    g.rod([i + 0.3, j0 + b + 6, 0], [i + 0.3, j0 + b + 0.6, H], shade(w, 0.72), 0.5);
    for (const d of [-1, 1]) g.rod([i, j0 + b + 3, H * 0.6], [i + (d * a) / n / 2, j0 + b + 0.4, H], shade(w, d < 0 ? 0.86 : 1), 1);
    g.rod([i, j0 + b, H], [i, j0 + b + 5, H + 13], w, 1);
  }
  g.solid(i0, j0 + b, H - 1, a, 1.4, 3, plain(w));
  for (let k = 0; k < 9; k++) g.palm(4 + k * 10, 30.6, 0, 18);
  g.crowd(3, 28.4, 84, 1.6, 16, 412, 0);
  g.floor(2, 32, 0.1, 86, 36, '#4aa0c0');
}, (g, f) => {
  g.water(2, 32, 86, 36, f, '#4aa4c4');
  const w = '#f6f5f0';
  // Hemisfèric: the eye, its iris the domed cinema, mirrored in the pool
  const [ci, cj] = [25, 50];
  for (const s of [-1, 1]) for (let x = -20; x <= 20; x += 0.25) {
    const t = x / 20;
    const y = 7.6 * (1 - t * t);
    if (s < 0) for (let q = -y; q < y; q += 0.4) g.dot(ci + x, cj + q, 0.4, 0, 0, 0.5, 1, '#d8e0e0');
    const z = 27 * (1 - t * t) ** 0.8;
    if (s < 0) {
      // rear shell with its ribs
      for (let q = 0; q <= 1; q += 0.02) g.dot(ci + x, cj - y * (1 - q), z * Math.sin((q * Math.PI) / 2), 0, -0.5, 0.5, 1.5, Math.floor((x + 20) * 1.1) % 3 === 0 ? '#d8dcd8' : '#7fa4b0');
    }
  }
  g.turn(ci, cj, 1, 20, (v) => 7.4 * Math.sqrt(Math.max(0, 1 - (v / 20) ** 2)), '#7f98a4', (az, v) => ((az * 24) % 1 < 0.14 || v % 5 < 0.6 ? '#c4d4d8' : noise(az * 6, v / 6, 3) > 0.2 ? '#a4bcc6' : null));
  for (let x = -20; x <= 20; x += 0.25) { const t = x / 20; const y = 7.6 * (1 - t * t); const z = 27 * (1 - t * t) ** 0.8; g.dot(ci + x, cj, z, 0, -1, 0.5, 2.5, w); g.dot(ci + x, cj, z, 0, 1, 0.5, 0.5, '#b4bcbc'); g.dot(ci + x, cj + y, 0.6, 0, -1.5, 0.5, 2.5, w); if (Math.floor((x + 20) * 1.1) % 3 === 0 && x % 0.5 === 0) for (let q = 0; q < 0.34; q += 0.03) g.dot(ci + x, cj + y * (1 - q * 0.5), z * Math.sin(q * 1.5), 0, 0, 0.5, 1, '#eceeea'); }
  // Palau de les Arts: helmet shells and the long floating plume
  const [pi, pj] = [66, 48];
  g.solid(pi - 16, pj - 6, 0.4, 32, 13, 3, plain('#e8e8e2'));
  for (let k = 0; k < 4; k++) g.solid(pi - 9 + k * 1.2, pj - 4, 3.4 + k * 9, 18 - k * 2.4, 9, 9, { top: '#e4e8e6', left: (_u, v) => (v % 9 > 6 ? shade(w, 0.9) : (_u * 1.2) % 1 < 0.2 ? '#c4d4d8' : '#4f7888'), right: (_u, v) => (v % 9 > 6 ? w : '#7fa8b8') });
  const shell = (side: number) => { for (let q = 0; q < 1; q += 0.004) { const s = q * Math.PI; const z = 60 * Math.sin(s) ** 0.72; const x = -15 * Math.cos(s); for (let v = 0; v < 1; v += 0.03) { const zz = z * (1 - v * 0.62); if (zz < 3 || v > 0.36 + 0.64 * Math.abs(Math.cos(s))) continue; const j = pj + side * (1.5 + 6 * Math.sin(v * 1.5)); g.dot(pi + x * (1 + v * 0.06), j, zz, 0, -0.5, 1, 2, shade(w, (side > 0 ? 0.86 : 0.72) + 0.16 * (q > 0.5 ? 1 : 0.2) - v * 0.1)); } } };
  shell(-1);
  shell(1);
  for (let q = 0; q < 1; q += 0.003) { const x = -24 + 46 * q; const z = 64 + 18 * Math.sin(q * 2.4) - 10 * q; const h = 1.2 + 4 * Math.sin(q * Math.PI) ** 0.7; g.dot(pi + x, pj, z, 0, -h, 0.5, h, w); g.dot(pi + x, pj, z, 0, 0, 0.5, 1.5, '#b4bcbc'); }
  for (let y = 0; y < 14; y++) { if ((y + f) % 3 === 0) continue; g.dot(ci, cj + 7.6, 0, -26 + y * 1.6, 3 + y, 52 - y * 3.2, 0.5, 'rgba(255,255,255,0.32)'); g.dot(pi, pj + 9, 0, -20 + y, 3 + y, 40 - y * 2, 0.5, 'rgba(255,255,255,0.28)'); }
});
const elbe = (): LandmarkSprite => scene(W, B, 2, 2, (g) => {
  g.floor(0, 0, 0, W, B, setts('#a49e94', 2, 1.6));
  const [i0, j0, a, b] = [8, 6, 70, 46];
  const bk = '#8f4a34';
  const crest = (i: number, j: number) => { const x = (i - i0) / a; const y = (j - j0) / b; return 128 + 34 * Math.abs(Math.cos(x * 5.2 + 0.1)) ** 1.5 * (1 - 0.34 * x) + 17 * Math.abs(Math.cos(y * 3.4)) ** 1.4 - 8 * y; };
  // tent roof: concave white shells spangled with sequins
  g.terrain(i0, j0, a, b, crest, (i, j) => (Math.hypot((i % 1.6) - 0.8, (j % 1.6) - 0.8) < 0.42 ? '#ffffff' : '#dce4e6'), { gain: 0.7 });
  const wall = (k: number, u0: number): Paint => { const p = brick(shade(bk, k), 5); return (u, v) => { const x = (u - u0) % 3.5; const y = v % 7.6; return v < 3 ? shade('#7a6a5c', k) : Math.abs(x - 1.75) < 0.5 && y > 2 && y < 5.4 ? '#241a18' : v > 56 ? shade(bk, k * 1.12) : p(u, v); }; };
  g.solid(i0, j0, 0, a, b, 58, { top: () => null, left: wall(0.82, i0), right: wall(1.04, j0) });
  // the Plaza gap, then the glass crown with curved, dotted panes
  g.solid(i0 + 1.6, j0 + 1.6, 58, a - 3.2, b - 3.2, 6, { top: () => null, left: (u) => (u % 5 < 0.5 ? '#c4c0b8' : '#3a4a54'), right: (u) => (u % 5 < 0.5 ? '#e4e0d8' : '#5a7480') });
  const gl = (k: number, right: boolean): Paint => { const cw = curtain(shade('#8fb0c0', k), 7, 6.4, 1.7, shade('#c4d8e0', k)); return (u, v) => {
    const top = right ? crest(i0 + a, u) : crest(u, j0 + b);
    if (v > top) return null;
    if (v > top - 1.6) return '#ffffff';
    const [cx, cy] = [Math.floor(u / 1.7), Math.floor(v / 6.4)];
    const n = h2(cx, cy, 9) % 11;
    const x = (u % 1.7) / 1.7 - 0.5;
    const y = (v % 6.4) / 6.4 - 0.5;
    // tuning-fork loggias and bubble windows
    if (n === 0) return Math.hypot(x * 1.2, y) < 0.36 ? (Math.hypot(x * 1.2, y - 0.1) < 0.22 ? '#26343e' : '#f4f8f8') : cw(u, v);
    if (n === 1 && !right) return y < 0.1 - Math.abs(x) * 0.4 ? '#26343e' : '#f4f8f8';
    if (h2(Math.floor(u * 3), Math.floor(v / 1.6), 4) % 9 === 0) return shade('#e4eef0', k);
    return cw(u, v);
  }; };
  g.wallY(j0 + b, i0, i0 + a, 64, 190, gl(0.84, false));
  g.wallX(i0 + a, j0, j0 + b, 64, 190, gl(1.06, true));
  // old harbour cranes on the quay
  for (const i of [16, 34, 52]) { for (const [d, e] of [[0, 0], [4, 0], [0, 3], [4, 3]]) g.rod([i + d, 54 + e, 0], [i + 1 + d * 0.5, 55 + e * 0.4, 20], '#5f7f74', 1); g.solid(i + 0.8, 54.6, 20, 3.2, 2.6, 6, { top: '#7a9a8e', left: '#4a665c', right: '#6a8a7e' }); g.rod([i + 3, 56, 24], [i + 12, 57, 46], '#5f7f74', 1); g.rod([i + 2, 56, 28], [i + 12, 57, 46], '#5f7f74', 0.5); g.dot(i + 12, 57, 46, 0, 0, 0.5, 22, '#3a3e40'); }
  g.solid(0, 58, 0, W, 1, 1, plain('#8a8478'));
}, (g, f) => {
  g.water(0, 59, W, 11, f);
  g.crowd(4, 53, 80, 4, 20, 413, 0, f);
  const i = 28 + f * 2;
  g.hull(i, 64, 24, 4.4, 4, '#24303a', { stripe: '#c8302a', deck: '#c4b48c' });
  g.solid(i + 5, 62.4, 4, 13, 3, 4.4, { top: '#f0ece0', left: (u) => ((u - i) % 1.7 > 0.4 ? '#4a5a64' : '#ece6d8'), right: '#f4f0e4' });
  g.solid(i + 14, 62.8, 8.4, 3, 2.4, 4, { top: '#f0ece0', left: '#4a5a64', right: '#9cb8c2' });
});
const dancing = (): LandmarkSprite => scene(W, B, 1, 1, (g) => {
  g.floor(0, 0, 0, W, B, (u, v) => (v > 62 ? '#5a7a80' : v > 50 ? asphalt('#5f5f62')(u, v) : setts('#b8b0a2', 2, 1.6)(u, v)));
  // nineteenth-century neighbours along the embankment
  block(g, { i: 2, j: 6, w: 15, d: 28, h: 74, wall: '#e0c49a', win: { h: 9, w: 0.7, pitch: 3.4, floor: 17, sill: 4, frame: '#f6eedc' }, cornice: '#f0e4cc', roof: 'pitch', roofC: '#a8583c', seed: 5 });
  block(g, { i: 17, j: 6, w: 16, d: 28, h: 80, wall: '#c8d0b4', win: { h: 9, w: 0.7, pitch: 3.2, floor: 17, sill: 4, frame: '#f6f2e6' }, cornice: '#f0ece0', roof: 'pitch', roofC: '#a8583c', seed: 8 });
  // the stone body: windows slipping up and down between wavy mouldings
  const c = '#dccdb0';
  const [i0, j0, a, b, H] = [36, 8, 40, 28, 92];
  const wave = (s: number) => 2.6 * Math.sin(s / 3.1) + 1.4 * Math.sin(s / 1.7 + 1);
  const wall = (k: number, s0: number): Paint => { const p = plaster(shade(c, k), 5); return (u, v) => {
    const s = u + s0;
    const w = wave(s);
    if (v < 13) return v > 11.6 ? shade('#efe4cc', k) : u % 4 < 0.9 ? shade('#a89a80', k) : '#33424c';
    if (v > H - 2) return shade('#efe4cc', k);
    const m = (v - w * 0.7) % 6.6;
    if (m < 0.7 && m >= 0) return shade(c, k * 0.82);
    const cx = Math.floor(s / 4);
    const x = (((s % 4) + 4) % 4) - 2;
    const y = (v - 13 - wave(cx * 4 + 2) * 1.3 - ((cx % 2) + 2) % 2 * 1.6) % 13;
    if (Math.abs(x) < 1.2 && y > 2.4 && y < 11) return Math.abs(x) > 0.95 || y < 3.2 || y > 10.2 ? shade('#f4ead4', k) : Math.abs(x) < 0.12 ? '#efe8d8' : x > 0.3 && y > 6 ? '#7f9aa6' : '#3f5460';
    if (Math.abs(x) < 1.5 && y > 1.4 && y < 2.4) return shade(c, k * 0.64);
    return p(u, v);
  }; };
  g.solid(i0, j0, 0, a, b, H, { top: '#c4b89e', left: wall(0.82, 0), right: wall(1.02, 7) });
  // "Fred": the round stone corner tower topped by the Medusa of steel mesh
  const [fi, fj] = [i0 + a - 2, j0 + b - 2];
  g.turn(fi, fj, 17, H - 11, (v) => 8 + (v / H) * 1.3, c, (az, v) => { const w = wall(1, 0)(az * 58, v + 17); return w; }, '#c4b89e');
  for (let k = 0; k < 7; k++) { const an = (k / 7) * TAU + 0.3; g.turn(fi + Math.cos(an) * 6.4, fj + Math.sin(an) * 6.8, 0, 18, () => 0.9, '#b8aa90'); }
  for (const near of [false, true]) for (let k = 0; k < 18; k++) for (let q = -1.3; q < 1.3; q += 0.02) { const an = (k / 18) * TAU + q * 0.5; const [x, y] = [Math.cos(an) * Math.cos(q), Math.sin(an) * Math.cos(q)]; if (x + y > 0 !== near) continue; g.dot(fi + x * 7.6, fj + y * 7.6, H + 17 + Math.sin(q) * 15, 0, 0, near ? 1 : 0.5, 1, near ? (x - y > 0 ? '#c4ccd0' : '#8a949a') : '#6a747a'); if (k % 3 === 0 && Math.abs(q % 0.4) < 0.02) for (let e = 0; e < 3; e++) g.dot(fi + x * (7.6 + e * 0.4), fj + y * (7.6 + e * 0.4), H + 17 + Math.sin(q) * 15, 0, 0, 1, 0.5, '#a8b2b6'); }
  g.rod([fi, fj, H + 5], [fi, fj, H + 42], '#a8b2b6', 0.5);
  // "Ginger": glass tower, waist drawn in, leaning on her partner, on splayed legs
  const gc = (v: number): [number, number] => { const t = v / 100; const s = Math.sin(t * Math.PI) * 3 + t * 2.4; return [52 + s, 40 - s * 0.4]; };
  for (let k = 0; k < 9; k++) { const an = (k / 9) * TAU + 0.2; const [x, y] = [Math.cos(an), Math.sin(an)]; g.rod([52 + x * 7.8, 40 + y * 7.8, 0], [52.4 + x * 5.4, 40 + y * 5.4, 17], x + y > 0 ? '#c4b498' : '#8a7c66', 2); }
  const rr = curve([[0, 7.4], [14, 7], [34, 5.7], [52, 5.3], [70, 5.9], [88, 7.4], [92, 7.8]]);
  for (let v = 0; v < 90; v += 2) { const [i, j] = gc(v); g.turn(i, j, 15 + v, 2, (y) => rr(v + y), '#7fa8b4', (az, y) => { const z = v + y; return z % 9 < 1.2 ? '#e4ecea' : (az * 26) % 1 < 0.14 ? '#dfe8e8' : noise(az * 7, z / 14, 5) > 0.2 ? '#b8d4da' : (az * 26 + z / 9) % 3 < 0.5 ? '#5a8290' : null; }, v > 87 ? '#dfe6e4' : undefined); }
  const jj = 57;
  for (const j of [54.6, 56, 58.4, 59.8]) g.floor(0, j, 0.2, W, 0.3, '#b0b4b6');
  // red and cream Prague tram, embankment wall
  for (let k = 0; k < 2; k++) { const i = 14 + k * 17; g.solid(i, jj - 2.6, 1.4, 16, 3, 11, { top: '#d8d4c8', left: (u, v) => (v < 2.6 ? '#24262a' : v > 6 && v < 10.6 && (u - i) % 2.1 > 0.4 ? '#3f5462' : v > 5.4 ? '#ece4d0' : '#b0302a'), right: (_u, v) => (v < 2.6 ? '#24262a' : v > 6 && v < 10.6 ? '#8fb0be' : v > 5.4 ? '#f4ecd8' : '#c8382e') }); }
  g.rod([30, 55.6, 12], [33, 55.6, 19], '#3a3e40', 0.5);
  g.water(0, 62, W, 8, 0, '#5a7a80');
  g.solid(0, 61, 0, W, 1, 4, masonry('#b8ac98', 4, 2, 2.4));
  for (let k = 0; k < 6; k++) g.lampPost(8 + k * 15, 61.4, 4, 16);
  g.crowd(6, 45, 80, 4, 24, 414, 0);
});
const louvre = (): LandmarkSprite => scene(W, B, 2, 2, (g) => {
  g.water(0, 0, W, B, 0);
}, (g, f) => {
  g.water(0, 0, W, B, f);
  // white museum city standing in the sea
  const w = '#f2efe8';
  g.solid(8, 8, 0, 74, 54, 4, { top: setts('#e4dfd2', 3, 2.4), left: '#b4aea0', right: '#d4cec0' });
  const L: [number, number, number, number, number][] = [];
  for (let q = 0; q < 6; q++) for (let k = 0; k < 8; k++) { const n = h2(k, q, 5); if (n % 7 === 0 || (q === 5 && k % 3 === 1)) continue; L.push([9 + k * 9 + (n % 2), 9 + q * 8.8 + ((n >>> 3) % 2), 7 + ((n >>> 5) % 3), 6.4 + ((n >>> 7) % 3) * 0.6, 12 + ((n >>> 9) % 14)]); }
  L.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  const spots = (k: number): Paint => (u, v) => (noise(u * 1.5, v / 2.4, 9 + f) > 0.46 ? shade('#fff8dc', k * 1.04) : u % 3.4 < 0.12 || v % 6 < 0.35 ? shade(w, k * 0.9) : shade(w, k * 0.96));
  for (const [i, j, a, b, h] of L) g.solid(i, j, 4, a, b, h, { top: spots(0.98), left: (u, v) => (Math.abs(u - i - a / 2) < 0.8 && v < 11 && h > 18 ? '#5a6a70' : spots(0.76)(u, v)), right: spots(0.92) });
  g.crowd(12, 60, 66, 1.4, 14, 415, 4, f);
  // slender piers, then the 180 m lace dome: eight layers of stars
  for (const [i, j] of [[22, 60], [70, 60], [78, 22]]) g.solid(i, j, 4, 2.4, 1.6, 52, plain('#dcd8ce'));
  const [ci, cj, Z, R, S] = [45, 35, 56, 41, 24];
  const star = (x: number, y: number, s: number): number => { const a = Math.abs(((x / s) % 1 + 1) % 1 - 0.5); const b = Math.abs(((y / s) % 1 + 1) % 1 - 0.5); return Math.min(Math.abs(a - b), Math.abs(a + b - 0.5), Math.min(a, b) + 0.02) * s; };
  for (let s = -2 * R; s <= 2 * R; s += 0.5) for (let d0 = -2 * R; d0 <= 2 * R; d0 += 0.5) {
    const [i, j] = [(s + d0) / 2, (s - d0) / 2];
    const r = Math.hypot(i, j) / R;
    if (r > 1) continue;
    const jj = j * (B / W) * 1.08;
    const ii = i * 1.02;
    const z = Z + S * (1 - r * r);
    const l = 0.84 + 0.16 * r * ((i - j) / R) * 0.7 + 0.1 * (1 - r);
    const d = Math.min(star(i + 90, j + 90, 11), star(i * 0.7 + j * 0.7 + 90, j * 0.7 - i * 0.7 + 90, 8) * 1.1);
    const col = r > 0.975 ? '#dfe4e4' : d < 0.4 ? shade('#f0f2f0', l) : d < 0.8 ? shade('#c0c8ca', l) : d > 1.4 ? '#56646c' : shade('#8f9a9e', l);
    g.dot(ci + ii, cj + jj, z, 0, -0.5, 1, 1.5, col);
  }
  for (let q = 0; q < 1400; q++) { const an = (q / 1400) * TAU; const [x, y] = [Math.cos(an), Math.sin(an)]; if (x + y < -0.1) continue; g.dot(ci + x * R * 1.02, cj + y * R * (B / W) * 1.08, Z, 0, 0, 1, 3, x - y > 0 ? '#c9cfcf' : '#8f999c'); }
  g.sail(6, 64, 0, 24, 13, '#f6f0e0');
  g.hull(2 + f, 64, 10, 2.6, 2.4, '#7a5234', { stripe: '#e8dfc8' });
});
const mia = (): LandmarkSprite => scene(W, B, 2, 2, (g) => {
  g.floor(0, 0, 0, W, B, setts('#dccfb4', 3, 2));
  const c = '#ead9b6';
  const wall = (k: number): Paint => { const a = ashlar(shade(c, k), 5, 4, 3); return (u, v) => a(u, v); };
  const box = (i: number, j: number, z: number, a: number, b: number, h: number, win?: (x: number, y: number) => boolean) => g.solid(i, j, z, a, b, h, { top: shade(c, 1.06), left: (u, v) => (win?.(u - i - a / 2, v - z) ? '#4a4234' : v > z + h - 0.8 ? shade(c, 0.94) : wall(0.74)(u, v)), right: (u, v) => (win?.(u - j - b / 2, v - z) ? '#5a503e' : v > z + h - 0.8 ? shade(c, 1.16) : wall(1)(u, v)) });
  const arch = (w: number, y0: number, y1: number) => (x: number, y: number) => Math.abs(x) < w && y > y0 && y < y1 + Math.sqrt(Math.max(0, 1 - (x / w) ** 2)) * w * 2.3;
  for (const [i, j, h] of [[5, 5, 22], [14, 3, 26], [80, 5, 24], [84, 14, 20], [4, 20, 20]]) g.palm(i, j, 0, h);
  // I. M. Pei: cubes and octagons stepping up to the central tower
  box(14, 12, 0, 62, 36, 8);
  box(18, 15, 8, 54, 30, 20, (x, y) => Math.abs(Math.abs(x) - 17) < 1 && y > 5 && y < 15);
  const oct = (z: number, r: number, h: number, win?: (x: number, y: number) => boolean) => {
    const e = r * 0.414;
    const p: [number, number][] = [[45 - r, 30 + e], [45 - e, 30 + r], [45 + e, 30 + r], [45 + r, 30 + e], [45 + r, 30 - e], [45 + e, 30 - r]];
    const L = [0.66, 0.76, 0.9, 1.02, 1.06];
    g.loft(z, h, () => p, (s, u, zz, len) => (win?.(u - len / 2, zz - z) ? '#453c2e' : zz > z + h - 0.8 ? shade(c, L[s] * 1.14) : wall(L[s])(u, zz)));
    g.plane([45 - r, 30 - r, z + h], [2 * r, 0, 0], [0, 2 * r, 0], 2 * r, 2 * r, (u, v) => (Math.abs(u - r) + Math.abs(v - r) < r + e ? shade(c, 1.08) : null));
  };
  box(26, 17, 28, 38, 26, 16, arch(2, 2, 7));
  oct(44, 14.6, 15);
  box(35, 20, 59, 20, 20, 15, arch(1.6, 2, 6));
  oct(74, 9.4, 11, (x, y) => Math.abs(x) < 1.6 && y > 3 && y < 8);
  // the tower with its eye-slits, like a veil
  const eye = (x: number, y: number) => (Math.abs(Math.abs(x) - 2.6) < 1.5 && Math.abs(y - 15) < 3.4 && Math.hypot((Math.abs(x) - 2.6) / 1.5, (y - 15) / 3.6) < 1) || (Math.abs(x) < 0.4 && y > 4 && y < 9);
  box(37.4, 22.4, 85, 15.2, 15.2, 23, eye);
  oct(108, 5, 5);
  // glazed atrium window toward the bay, entrance bridge between palms
  g.wallY(45.1, 40.4, 49.6, 8, 27, (u, v) => (v < 25 - Math.abs(u - 45) * 0.6 ? (Math.abs((u % 1.6) - 0.8) < 0.1 || v % 4 < 0.4 ? '#dfd8c4' : v > 17 ? '#8fb4c0' : '#4f7480') : null));
  g.solid(38, 48, 0, 14, 10, 2, masonry('#dccfb4', 3, 2, 3));
  for (let k = 0; k < 9; k++) for (const j of [51, 55]) if (k !== 4) g.palm(6 + k * 9.8, j, 0, 25);
}, (g, f) => {
  g.water(0, 58, W, 12, f);
  g.solid(0, 57.4, 0, W, 1, 1.6, plain('#d8cbb0'));
  g.crowd(4, 52, 82, 4, 22, 416, 0, f);
  for (const [i, j, k] of [[14, 63, 1], [58, 65, -1]]) { const u = i + f * k; g.hull(u, j, 17, 4, 4, '#6a4428', { stripe: '#d8b060', deck: '#a88458' }); g.solid(u + 1, j - 1.4, 4, 4.4, 2.8, 4, { top: '#e8dcc0', left: '#7a5434', right: '#9a7048' }); g.rod([u + 9, j, 4], [u + 7, j, 30], '#5a3e28', 1); g.sail(u + 8, j, 4, 24, 15, '#f4ecd8'); }
});
const hands = (): LandmarkSprite => scene(W, B, 3, 2, (g) => {
  g.backdrop(24, 344, (x) => 40 + 34 * Math.exp(-(((x - 90) / 50) ** 2)) + 52 * Math.exp(-(((x - 260) / 54) ** 2)), (_t, r) => (r > 0.74 ? '#7aa064' : r > 0.55 ? '#527f50' : '#3f6848'), { seed: 7, scale: 12 });
  const zf = (i: number, j: number) => { const t = Math.max(0, 1 - j / 58); return 74 * t ** 1.3 + noise(i / 7, j / 6, 4) * 8 * (0.3 + t) + 4; };
  g.terrain(0, 0, W, B, zf, (i, j) => (h2(Math.floor(i * 2), Math.floor(j * 2), 3) % 5 < 2 ? '#4a7a40' : '#5f8f4a'));
  g.wallY(B, 0, W, 0, 30, (u, v) => (v < zf(u, B) ? strata('#7a6a54', 3, 5)(u, v) : null));
  g.wallX(W, 0, B, 0, 100, (u, v) => (v < zf(W, u) ? strata('#8f7e64', 4, 5)(u, v) : null));
  const T: V3[] = [];
  for (let k = 0; k < 230; k++) { const n = h2(k, 81); T.push([1 + (n % 880) / 10, 1 + ((n >>> 10) % 680) / 10, n >>> 20]); }
  T.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  const Z = 104;
  const I = (t: number) => 6 + 78 * t;
  const J = (t: number) => 30 + 15 * Math.cos(Math.PI * (t * 1.1 - 0.05));
  const tree = ([i, j, n]: V3) => g.tree(i, j, zf(i, j) - 1, 4 + (n % 3), pick(['#4f8a44', '#3f7440', '#6a9a4c', '#35643a'], n));
  for (const t of T) if (t[1] < 26) tree(t);
  // moss-streaked stone arms rising from the slope, palms up
  const c = '#a4a294';
  const skin = (sd: number) => (az: number, v: number) => { const n = noise(az * 9, v / 9, sd); return n > 0.44 ? '#7f8f62' : n < -0.42 ? '#7f7d70' : noise(az * 30, v / 26, sd + 3) > 0.42 ? '#8f8d80' : null; };
  const limb = (pts: V3[], r0: number, r1: number, sd: number) => {
    // chain of short drums along a bent path
    const n = 60;
    for (let q = 0; q <= n; q++) { const s = (q / n) * (pts.length - 1); const k = Math.min(pts.length - 2, Math.floor(s)); const u = s - k; const [a, b] = [pts[k], pts[k + 1]]; const e = q > n - 5 ? Math.sqrt(Math.max(0.05, 1 - ((q - n + 5) / 5.4) ** 2)) : 1; const r = (r0 + (r1 - r0) * (q / n)) * e; g.turn(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, 1.6, () => r, c, (az, v) => (Math.abs(q - n * 0.38) < 0.8 || Math.abs(q - n * 0.7) < 0.8 ? '#86847a' : skin(sd)(az, v + a[2] + q)), shade(c, 1.1)); }
  };
  const hand = (t: number, sd: number, back: boolean) => {
    const [i, j] = [I(t), J(t)];
    if (back) {
      const z0 = zf(i, j) - 4;
      g.turn(i - 1, j + 2, z0, Z - z0 - 12, (v) => { const q = v / (Z - z0 - 12); return 5.6 - 1.4 * Math.sin(q * 2.6) + (q > 0.72 ? (q - 0.72) * 9 : 0); }, c, skin(sd));
      g.turn(i, j + 1, Z - 13, 8, (v) => 6.4 + Math.sin((v / 8) * 1.6) * 1.8, c, skin(sd + 1), shade(c, 1.06));
      // fingers behind the deck
      for (let k = 0; k < 4; k++) limb([[i - 5.4 + k * 3.4, j - 3.4, Z - 8], [i - 5.8 + k * 3.6, j - 5.6, Z + 2], [i - 5.6 + k * 3.6, j - 5, Z + 15 - Math.abs(k - 1.4) * 3]], 1.7, 1.15, sd + k);
    } else limb([[i + 5, j + 4, Z - 10], [i + 7, j + 6, Z - 1], [i + 6.4, j + 5.4, Z + 9]], 2, 1.3, sd + 7);
  };
  for (const t of T) if (t[1] >= 26 && t[1] < 44) tree(t);
  hand(0.3, 3, true);
  hand(0.68, 9, true);
  // the golden ribbon: timber deck, gilt stainless rails
  for (let q = 0; q <= 1400; q++) {
    const t = q / 1400;
    const [i, j] = [I(t), J(t)];
    for (let d = -2.2; d <= 2.2; d += 0.25) g.dot(i, j + d, Z, 0, -0.5, 0.5, 1, Math.abs(d) > 1.9 ? '#f0c84a' : Math.floor(q / 9) % 2 ? '#a07850' : '#b48a5e');
    g.dot(i, j - 2.2, Z, 0, -5.5, 0.5, q % 22 < 3 ? 5.5 : 1, '#c8982c');
  }
  for (let k = 0; k < 16; k++) { const t = 0.05 + (k / 16) * 0.9; g.person(I(t), J(t) + ((k % 3) - 1) * 0.9, Z, pick(['#b8443a', '#e4e2dc', '#3a78a8', '#d99a3a', '#7d5a94'], k)); }
  for (let q = 0; q <= 1400; q++) { const t = q / 1400; const [i, j] = [I(t), J(t) + 2.2]; g.dot(i, j, Z, 0, 0, 0.5, 2.5, '#d8a434'); g.dot(i, j, Z, 0, 2, 0.5, 0.5, '#8a6420'); g.dot(i, j, Z, 0, -5.5, 0.5, q % 22 < 3 ? 5.5 : 1, '#f0c84a'); if (q % 11 === 0) g.dot(i, j, Z, 0, -4, 1, 0.5, '#e0b040'); }
  hand(0.3, 3, false);
  hand(0.68, 9, false);
  for (const t of T) if (t[1] >= 44) tree(t);
}, (g, f) => {
  // drifting cloud in the valley
  for (let k = 0; k < 46; k++) { const n = h2(k, 91); const i = ((n % 900) / 10 + f * 1.6) % W; const j = 40 + ((n >>> 10) % 290) / 10; const l = 8 + (n % 14); g.dot(i, j, 22 + ((n >>> 16) % 26), -l / 2, 0, l, 1.5, 'rgba(244,248,248,0.42)'); g.dot(i, j, 22 + ((n >>> 16) % 26), -l / 3, -1, l * 0.66, 1, 'rgba(255,255,255,0.5)'); }
});
const jewel = (): LandmarkSprite => scene(W, B, 2, 3, (g) => {
  g.floor(0, 0, 0, W, B, (u, v) => (Math.hypot((u - 45) / 43, (v - 35) / 33.4) < 1 ? setts('#d0ccc2', 2, 1.6)(u, v) : v > 60 ? asphalt('#5f6064')(u, v) : lawn()(u, v)));
  for (let k = 0; k < 20; k++) { const a = (k / 20) * TAU; const [i, j] = [45 + Math.cos(a) * 42, 35 + Math.sin(a) * 32.4]; if (i + j < 80) g.tree(i, j, 0, 4.4, '#4f8a44'); }
  const [ci, cj, A, Bb, H] = [45, 35, 38, 29, 78];
  // torus-like shell: rises from the rim, dips to the oculus where the rain falls in
  const prof = (r: number) => (r > 0.3 ? H * Math.sqrt(Math.max(0, 1 - ((r - 0.42) / 0.58) ** 2)) : H * 0.978 - 24 * ((0.3 - r) / 0.3) ** 1.7);
  // terraces of the Forest Valley and the pool, seen through the glass
  const inside = (an: number, z: number): string => { const t = z % 8; const n = noise(an * 34, z / 2.6, 9); return t < 0.9 ? '#d8d2c2' : n > 0.35 ? '#7ab45c' : n > 0 ? '#569a4c' : n > -0.4 ? '#3f7a3e' : '#2f6236'; };
  const pane = (r: number, an: number, z: number, high: number) => {
    const e = 0.015;
    const slope = (prof(Math.max(0.05, r - e)) - prof(Math.min(0.999, r + e))) / (2 * e * 33);
    const [ni, nj] = [Math.cos(an) * slope, Math.sin(an) * slope];
    if (ni + nj + 2 < 0) return; // turned away from the viewer
    const l = 0.8 + (0.34 * (ni * 0.5 - nj * 0.24 + 1.47)) / Math.hypot(ni, nj, 2.45);
    // triangulated steel grid
    const u = (an / TAU) * 52;
    const v = Math.asin(Math.min(1, z / H)) * (r > 0.42 ? 7 : -5) + 20;
    const grid = Math.max(Math.abs(((u + v / 2 + 90) % 1) - 0.5) - 0.02, Math.abs(((u - v / 2 + 90) % 1) - 0.5) - 0.02, Math.abs((v % 1) - 0.5) + 0.01);
    const c = grid > 0.42 ? '#f0f4f4' : z < 34 && r > 0.6 && noise(an * 14, z / 9, 5) > (z - 24) / 14 ? inside(an, z) : Math.sin(an * 3 + z * 0.05) > 0.55 ? '#d4eaf0' : '#8fbccc';
    g.dot(ci + Math.cos(an) * r * A, cj + Math.sin(an) * r * Bb, z, 0, -0.5, 0.5, high || 1 + Math.abs(slope) * 0.7, shade(c, l));
  };
  // the crown is walked across its plan, the steep skirt round its rim
  const Z = 46;
  for (let s = -(A + Bb); s < A + Bb; s += 0.5) for (let d = -(A + Bb); d < A + Bb; d += 0.25) {
    const [i, j] = [(s + d) / 2 / A, (s - d) / 2 / Bb];
    const r = Math.hypot(i, j);
    if (r > 1 || r < 0.05) continue;
    const z = prof(r);
    if (z > Z - 1 || r < 0.3) pane(r, Math.atan2(j, i), z, 0);
  }
  for (let z = 0; z < Z; z += 0.5) for (let an = -1; an < 2.6; an += 0.006) pane(0.42 + 0.58 * Math.sqrt(1 - (z / H) ** 2), an, z, 1);
}, (g, f) => {
  // Rain Vortex dropping through the oculus
  const [ci, cj, H] = [45, 35, 78];
  for (let q = 0; q < 40; q++) { const n = h2(q, f, 12); g.dot(ci, cj, 60 + (n % 13), ((n >>> 5) % 17) - 8, 0, 0.5, 3, n % 3 ? '#ffffff' : '#c4e4ee'); }
  for (const [w, o] of [[12, 0.3], [7, 0.4]]) g.dot(ci, cj, 8, -w / 2, -44, w, 44, `rgba(240,250,255,${o})`);
  for (let q = 0; q < 110; q++) { const n = h2(q, f, 11); const x = ((n % 21) - 10) / 2; const t = ((n >>> 5) % 100) / 100; g.dot(ci, cj, H - 28 - t * 40, x, 0, 0.5, 3 + (n % 4), `rgba(255,255,255,${(0.7 - t * 0.5).toFixed(2)})`); }
  // entrance canopy, taxis
  g.solid(36, 62, 0, 18, 3, 9, { top: '#f0f2f0', left: (u, v) => (v > 7.6 ? '#dfe4e2' : u % 3 < 0.4 ? '#c9cdca' : '#4a6470'), right: '#a8c4cc' });
  for (const [i, c] of [[8, '#3a78c4'], [24, '#e8c030'], [62, '#e4e2dc'], [76, '#c8402e']] as [number, string][]) g.car(i + f, 66, c, 7);
  g.crowd(28, 63, 34, 2, 14, 417, 0, f);
});
const wave = (): LandmarkSprite => scene(W, B, 2, 2, (g) => {
  g.floor(0, 0, 0, W, B, (u, v) => (v > 57 || (u + v > 112 && v > 40) ? lawn()(u, v) : setts('#dcdad2', 4, 3)(u, v)));
  // one continuous white skin: curls out of the plaza, crests, dives and swells again
  const G = (x: number, w: number) => Math.exp(-((x / w) ** 2));
  const zf = (i: number, j: number) => {
    const fall = Math.max(0, Math.min(1, (56 - j - 5 * Math.sin(i / 11)) / 6));
    const back = Math.max(0, Math.min(1, (j - 5) / 10));
    const ends = Math.max(0, Math.min(1, (i - 4) / 9)) * Math.max(0, Math.min(1, (86 - i) / 8));
    const y = j - 32;
    const h = 96 * G(i - 60 - y * 0.24, i > 60 + y * 0.24 ? 12.5 : 19) * (0.76 + 0.24 * Math.cos(y / 15)) + 47 * G(i - 24 + y * 0.12, 13) * (0.8 + 0.2 * Math.cos((y + 8) / 12)) + 12;
    return h * fall ** 0.6 * (back * back * (3 - 2 * back)) * ends ** 0.7;
  };
  g.terrain(3, 3, 84, 60, zf, (i, j, z) => { if (z < 0.8) return ''; const s = (i + zf(i, j) * 0.13) % 5; const t = (j + zf(i, j) * 0.05) % 6.4; return s < 0.22 || t < 0.18 ? '#cfd4d4' : '#f6f7f4'; }, { gain: 0.8 });
  // glass fronts tucked under the two crests
  const glz = (i0: number, i1: number, h: (t: number) => number, jj: (u: number) => number) => { for (let u = i0; u < i1; u += 0.25) { const t = (u - i0) / (i1 - i0); const H = h(t); const j = jj(u); g.wallY(j, u, u + 0.25, 0, H, (_x, v) => (v > H - 1.4 ? '#ffffff' : u % 2.6 < 0.3 ? '#dfe6e6' : v % 8 < 0.6 ? '#c4d0d2' : v < 8 ? '#3a4c56' : (Math.sin(u / 4 + v / 14) > 0.3 ? '#7fa2b0' : '#4f7080'))); } };
  glz(43, 72, (t) => 46 * Math.sin(t * Math.PI) ** 0.62 + 2, (u) => 55 - 5 * Math.sin(u / 11));
  glz(14, 33, (t) => 24 * Math.sin(t * Math.PI) ** 0.62 + 2, (u) => 55 - 5 * Math.sin(u / 11));
  // stairs and paths zigzagging through the lawn
  for (let k = 0; k < 5; k++) g.solid(6, 59 + k * 2.2, 0, 78, 0.5, 1.4, plain('#eceae2'));
  for (const [i, j] of [[8, 62], [26, 66], [48, 63], [66, 67], [82, 61]]) g.tree(i, j, 0, 4.4, '#6a9a4c');
}, (g, f) => {
  g.crowd(6, 56.6, 74, 1.8, 20, 418, 0, f);
  g.water(30, 64, 26, 4.4, f, '#6ab4c8');
});
const crown = (): LandmarkSprite => scene(W, B, 2, 2, (g) => {
  g.floor(0, 0, 0, W, B, (u, v) => (Math.abs(u - 45) < 4 && v > 50 ? '#3a3a3a' : setts('#d8d2c2', 4, 3)(u, v)));
}, (g, f) => {
  const [ci, cj] = [43, 33];
  const w = '#f2f1ea';
  // reflecting pool
  for (let j = -29; j < 29; j += 0.5) { const a = Math.sqrt(29 * 29 - j * j); g.floor(ci - a, cj + j, 0.2, 2 * a, 0.5, (u, v) => ((h2(Math.floor((u + f) * 1.2), Math.floor(v * 2), 3) % 11 === 0) ? '#a8d4e0' : Math.hypot(u - ci, v - cj) > 28.4 ? '#eceae0' : '#4f9ab4')); }
  const H = 128;
  const r = (t: number) => (t < 0.7 ? 5.6 + 13.4 * ((0.7 - t) / 0.7) ** 1.9 : 5.6 + 7.4 * ((t - 0.7) / 0.3) ** 1.7);
  const N = 16;
  const rib = (k: number) => {
    const a = ((k + 0.5) / N) * TAU;
    const [x, y] = [Math.cos(a), Math.sin(a)];
    const lit = 0.76 + 0.26 * Math.max(0, Math.min(1, 0.5 + (x - y) * 0.42));
    for (let z = 0; z < H; z += 0.5) {
      const t = z / H;
      const rr = r(t);
      const wd = 1.7 + 1.6 * Math.sin(Math.min(1, t * 1.25) * Math.PI) * 0.6;
      const [i, j] = [ci + x * rr, cj + y * rr];
      // tapering boomerang section: front edge and its shaded flank
      for (let q = -wd; q < wd; q += 0.5) g.dot(i, j, z, q, 0, 0.5, 1, shade(w, q < -wd * 0.4 ? lit * 0.8 : q > wd * 0.5 ? lit * 1.08 : lit));
    }
  };
  const order = Array.from({ length: N }, (_, k) => k).sort((p, q) => Math.cos(((p + 0.5) / N) * TAU) + Math.sin(((p + 0.5) / N) * TAU) - Math.cos(((q + 0.5) / N) * TAU) - Math.sin(((q + 0.5) / N) * TAU));
  for (const k of order.slice(0, N / 2)) rib(k);
  // stained glass in blue, green, white and brown waves
  g.turn(ci, cj, 2, H * 0.72, (v) => r(v / H) * 0.93, '#6fa8bc', (az, v) => { const u = az * N * 4; const s = Math.sin(az * 19 + v * 0.07) + 0.6 * Math.sin(az * 43 - v * 0.05); return u % 1 < 0.12 || v % 5 < 0.5 ? '#e4ecea' : s > 0.9 ? '#3f7fa8' : s > 0.25 ? '#74b0a4' : s > -0.4 ? '#d4e6e4' : s > -1 ? '#8fc0cc' : '#a88a5c'; }, '#e8ecea');
  g.turn(ci, cj, H * 0.72 + 1, 1.6, () => 6.4, w, undefined, '#e0e0d8');
  for (const k of order.slice(N / 2)) rib(k);
  g.rod([ci, cj, H * 0.72], [ci, cj, H + 18], '#5a5e60', 1);
  g.dot(ci, cj, H + 14, -3, 0, 7, 1, '#5a5e60');
  // the four evangelists, bell tower, baptistery egg
  for (let k = 0; k < 4; k++) { const i = 32 + k * 7 + (k > 1 ? 6 : 0); g.solid(i - 1, 64, 0, 2.4, 2, 2, plain('#c4bcaa')); g.statue(i, 65, 2, 22, '#6f6450', pick(['none', 'staff', 'none', 'out'] as const, k)); }
  g.turn(81, 14, 0, 15, (v) => 5.4 * Math.sqrt(Math.max(0, 1 - ((v - 5) / 10.4) ** 2)), w, (az, v) => ((az * 24) % 1 < 0.05 || v < 0.8 ? '#cfccc0' : null));
  for (const d of [0, 7.2]) g.solid(77 + d, 47, 0, 1, 1.4, 74, plain(w));
  g.solid(75.4, 47, 66, 12, 1.4, 2, plain(w));
  for (let k = 0; k < 4; k++) { g.rod([78.8 + k * 1.8, 47.6, 66], [78.8 + k * 1.8, 47.6, 60], '#5a4a34', 0.5); g.turn(78.8 + k * 1.8, 47.6, 53 - (k % 2) * 2, 7, (v) => 0.86 - v * 0.08, '#8a6a34'); }
  g.crowd(26, 60, 40, 3, 13, 419, 0, f);
});
const FUTURE: Record<string, () => LandmarkSprite> = { valencia, elbe, dancing, saucerDome: louvre, mia, hands, jewel, wave, crown };
export const futurist = (p: Params): LandmarkSprite => (FUTURE[String(p.style ?? '')] ?? pompidou)();

// ---------------------------------------------------------------- Terracotta Army

export const army = (): LandmarkSprite => scene(110, 80, 1, 1, (g) => {
  const e = '#a87848';
  const tc = ['#c0ab94', '#b49c84', '#c8b49c', '#a89482', '#bca286'];
  const D = 13; // depth of the trenches
  const earth = (k: number, s: number): Paint => { const p = plaster(shade(e, k), s); return (u, v) => (v % 2.6 < 0.4 ? shade(e, k * 0.86) : noise(u / 2, v / 5, s) > 0.46 ? shade(e, k * 1.1) : p(u, v)); };
  g.floor(0, 0, 0, 110, 80, (u, v) => (h2(Math.floor(u * 1.6), Math.floor(v * 1.6), 3) % 7 === 0 ? '#5f4228' : (u % 1.4 < 0.12 || v % 0.8 < 0.12) ? '#604428' : '#6e4f32'));
  g.solid(0, 0, 0, 110, 3, D + 3, { top: '#c4a47c', left: earth(0.78, 3), right: earth(1, 4) });
  g.solid(0, 3, 0, 3, 74, D + 3, { top: '#c4a47c', left: earth(0.78, 5), right: earth(1, 6) });
  const man = (i: number, j: number, n: number) => {
    const c = pick(tc, n);
    const [d, m, l] = [shade(c, 0.62), shade(c, 0.86), shade(c, 1.1)];
    // square plinth, trousers, long coat, armour plates, crossed hands, topknot
    g.dot(i, j, 0, -2.5, -0.5, 5, 1, d);
    g.dot(i, j, 0, -1.5, -4, 1, 4, d);
    g.dot(i, j, 0, 0.5, -4, 1.5, 4, m);
    g.dot(i, j, 0, -2.5, -8, 5, 4, m);
    g.dot(i, j, 0, -2.5, -8, 1.5, 4, d);
    g.dot(i, j, 0, 1.5, -8, 1, 4, l);
    g.dot(i, j, 0, -2.5, -12.5, 5, 4.5, m);
    g.dot(i, j, 0, -3, -12, 1.5, 5, d);
    g.dot(i, j, 0, 1.5, -12, 1.5, 5, l);
    if (n % 3) for (let y = -12; y < -8; y += 1.5) g.dot(i, j, 0, -1, y, 2.5, 0.5, d);
    else g.dot(i, j, 0, -0.5, -10, 2, 1.5, l);
    if (n % 37 === 0) return; // some still lack their heads
    g.dot(i, j, 0, -1.5, -15.5, 3, 3, m);
    g.dot(i, j, 0, 0.5, -15.5, 1, 3, l);
    g.dot(i, j, 0, -1.5, -16.5, 3, 1, d);
    g.dot(i, j, 0, n % 2 ? 0 : -1, -18, 1.5, 1.5, d);
    g.dot(i, j, 0, -0.5, -14, 0.5, 0.5, d);
    g.dot(i, j, 0, 1, -14, 0.5, 0.5, d);
  };
  const horse = (i: number, j: number, n: number) => {
    const c = pick(tc, n);
    const [d, m, l] = [shade(c, 0.6), shade(c, 0.86), shade(c, 1.1)];
    for (const [x, k] of [[-5, d], [-3, m], [2, d], [4, m]] as [number, string][]) g.dot(i, j, 0, x, -7, 1.5, 7, k);
    g.dot(i, j, 0, -5.5, -12, 11, 5.5, m);
    g.dot(i, j, 0, -5.5, -12, 11, 1, l);
    g.dot(i, j, 0, -5.5, -7.5, 11, 1, d);
    for (let y = 0; y < 7; y += 0.5) { g.dot(i, j, 0, 3 + y * 0.35, -12 - y, 3.5, 0.5, m); g.dot(i, j, 0, 3 + y * 0.35, -12 - y, 1, 0.5, d); }
    g.dot(i, j, 0, 5, -20, 5, 3, m);
    g.dot(i, j, 0, 5, -20, 5, 0.5, l);
    g.dot(i, j, 0, 8.5, -18.5, 2, 2, m);
    g.dot(i, j, 0, 5.5, -21.5, 1, 1.5, l);
    g.dot(i, j, 0, 7, -19, 0.5, 0.5, d);
    g.dot(i, j, 0, -6.5, -11, 1, 5, d);
  };
  const lanes = 7;
  const P = 10.4;
  for (let q = 0; q < lanes; q++) {
    const j0 = 3 + q * P;
    // brick-paved trench: columns four abreast, chariot teams near the front
    for (let i = 7; i < 104; i += 4.4) for (let r = 0; r < 3; r++) {
      const j = j0 + 1.9 + r * 2.5;
      const n = h2(Math.round(i * 10), q, r);
      const car = q % 2 === 1 && i > 74 && i < 97;
      if (car) continue;
      if (n % 19 === 0) { g.dot(i, j, 0, -4, -2, 8, 2, shade(tc[0], 0.8)); g.dot(i, j, 0, -3, -3, 4, 1.5, tc[2]); continue; }
      if (q === 5 && i < 30 && n % 3) { g.solid(i - 1, j - 0.6, 0, 2, 1, 1 + (n % 3), rocky(e, n % 9)); continue; }
      man(i, j, n);
    }
    if (q % 2 === 1) {
      g.solid(75, j0 + 2.6, 3, 7, 5, 4, { top: '#8a6a48', left: '#5f4630', right: '#7a5c40' });
      for (const j of [j0 + 2, j0 + 8]) for (let a = 0; a < 40; a++) g.dot(78.5 + Math.cos(a * 0.157) * 2.6, j, 5.6 + Math.sin(a * 0.157) * 5.6, 0, 0, 1, 1, '#6a5038');
      for (let r = 0; r < 4; r++) horse(90 - (r % 2) * 0.4, j0 + 1.8 + r * 2, r + q);
      man(84, j0 + 4.6, 5);
    }
    // rammed-earth ridge with the prints of its lost roof beams
    if (q < lanes - 1) g.solid(3, j0 + P - 2, 0, 104, 2, D, { top: (u) => (u % 3 < 1.3 ? '#a88458' : '#c4a47c'), left: earth(0.76, q + 7), right: earth(0.98, q + 9) });
  }
  // kerb, walkway and visitors looking in
  g.solid(107, 0, 0, 3, 80, D + 3, { top: '#c9c2b4', left: '#8f897c', right: ashlar('#b8b0a0', 5, 4, 3) });
  g.solid(0, 76.4, 0, 110, 3.6, 7, { top: setts('#c9c2b4', 2.4, 1.8), left: ashlar('#8f897c', 3, 4, 3), right: ashlar('#b8b0a0', 4, 4, 3) });
  g.crowd(3, 77.6, 100, 1.6, 34, 420, 7);
  g.wallY(79.8, 0, 110, 7, 12, (u, v) => (v > 11.2 || Math.abs(v - 9.2) < 0.3 || u % 3 < 0.24 ? '#6a7074' : null));
});
