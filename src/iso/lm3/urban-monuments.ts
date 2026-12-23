/**
 * Triumphal arches and gates, keeps, minarets and the Hollywood hill. Openings are cut right through
 * (see `tunnel` in the kit), so vaults show their depth and whatever lies behind.
 */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { h2 } from '../raster';
import {
  LEFT, RIGHT, ashlar, brick, curve, front, letters, masonry, noise, pick, plain, planks, plaster, rocky, rubble, scene, shade, strata, tunnel,
  type Brush, type Paint, type V3,
} from './urban-kit';
import { asphalt, block, flag as turkishFlag, setts, terrace } from './urban-street';
import { lawn, plaza } from './urban-towers';

const TAU = Math.PI * 2;
export const inArch = (u: number, v: number, a: number, b: number, spring: number, rise: number, grow = 0) => {
  const r = (b - a) / 2 + grow;
  const x = Math.abs(u - (a + b) / 2);
  return x < r && v < spring + rise * (1 + grow / 4) * Math.sqrt(Math.max(0, 1 - (x / r) ** 2));
};
/** Colour of an arched passage at (u, v), or undefined when the point is on solid wall. */
const passage = (u: number, v: number, a: number, b: number, z: number, spring: number, rise: number, depth: number, c: string, ground: string): string | null | undefined =>
  inArch(u, v, a, b, spring, rise)
    ? tunnel(u, v, a, z, depth, (d, h) => (h > spring ? ((Math.floor(d / 1.6) + Math.floor((h - spring) / 4)) % 2 ? shade(c, 0.62) : shade(c, 0.74)) : h % 5 < 0.5 || (d + (Math.floor(h / 5) % 2) * 1.5) % 3 < 0.2 ? shade(c, 0.68) : shade(c, 0.86)), (_i, j) => shade(ground, 0.7 + Math.min(0.2, j * 0.02)))
    : undefined;
/** Pair of raised wings, feathers sweeping up and out from the shoulders. */
const wings = (g: Brush, i: number, j: number, z: number, h: number, c: string) => {
  for (const d of [-1, 1]) for (let y = 0; y < h; y += 0.5) {
    const t = y / h;
    const a = 1 + t * h * 0.45;
    const w = (1 - t) * 2.5 + 1;
    for (let x = 0; x < w; x += 0.5) g.dot(i, j, z + y, d < 0 ? -a - x : a + x, 0, 0.5, 0.5, shade(c, (d < 0 ? 0.8 : 1) * ((x + y) % 2 < 0.5 ? 0.8 : 1)));
  }
};
/** Striped flag streaming to the right; `col(x 0..1, y 0..1)`. */
export const flag = (g: Brush, i: number, j: number, z: number, h: number, f: number, w: number, d: number, col: (x: number, y: number) => string) => {
  g.rod([i, j, z], [i, j, z + h], '#c9cdd0', 1);
  for (let x = 0; x < w; x += 0.5) {
    const s = Math.sin(x * 0.6 + f * 2.4) * 0.8 * Math.min(1, x / 3);
    for (let y = 0; y < d; y += 0.5) g.dot(i, j, z + h, 1 + x, Math.round((y + s) * 2) / 2, 0.5, 0.5, shade(col(x / w, y / d), 0.92 + 0.12 * Math.cos(x * 0.6 + f * 2.4)));
  }
};

// ---------------------------------------------------------------- arches and gates

const arc = (): LandmarkSprite => scene(64, 36, 2, 2, (g) => {
  const c = '#ddd0b4';
  const [i0, j0, a, b] = [5, 4, 52, 23];
  const H = 146;
  // the star of the Étoile
  g.floor(0, 0, 0, 64, 36, (u, v) => { const an = Math.atan2(v - 16, u - 31); const n = ((an / TAU) * 24 + 48) % 2; return Math.abs(n - 1) < 0.14 ? '#d8d0c0' : setts('#a09a8e', 1.6, 1.2)(u, v); });
  const face = (k: number, u0: number, len: number, o0: number, o1: number, spring: number, rise: number, depth: number): Paint => {
    const st = ashlar(shade(c, k), 4, 4.6, 3.4);
    const L = (f: number) => shade(c, k * f);
    return (u, v) => {
      const x = u - u0;
      const p = passage(u, v, o0, o1, 0, spring, rise, depth, c, '#a09a8e');
      if (p !== undefined) return p;
      // archivolt, keystone, spandrel Fames
      if (inArch(u, v, o0, o1, spring, rise, 0.9) && v > spring) return v > spring + rise - 1 && Math.abs(u - (o0 + o1) / 2) < 0.9 ? L(1.16) : L(((Math.atan2(v - spring, (u - (o0 + o1) / 2) * 2.4) * 14) % 1) < 0.16 ? 0.8 : 1.1);
      if (v < 8) return v > 7 ? L(1.14) : st(u, v);
      if (Math.abs(v - spring) < 1.1 && !(u > o0 && u < o1)) return L(v > spring ? 1.14 : 0.8);
      // cornices, sculptured frieze, attic with shields
      if (v > H - 2) return L(1.16);
      if (v > H - 3) return L(0.66);
      if (v > H - 20) {
        const s = (x % 4) - 2;
        const y = v - H + 11;
        if (Math.hypot(s, y / 2.45) < 1.35) return Math.hypot(s, y / 2.45) < 0.9 ? L(0.9) : L(1.16);
        return Math.abs(s) > 1.85 ? L(1.12) : L(0.94);
      }
      if (v > H - 23) return L(v > H - 21.6 ? 1.16 : 0.62);
      if (v > H - 33) return L(h2(Math.floor(u * 1.8), Math.floor(v / 3), 7) % 3 === 0 ? 0.7 : (Math.floor(u * 3.4) % 2 ? 1.08 : 0.9));
      if (v > H - 35.4) return L(v > H - 34.4 ? 1.16 : 0.66);
      // framed battle reliefs above the impost
      const cx = u < (o0 + o1) / 2 ? (u0 + o0) / 2 : (o1 + u0 + len) / 2;
      if (len > 30 && Math.abs(u - cx) < 6 && v > spring + 4 && v < H - 40) return Math.abs(u - cx) > 5.5 || v < spring + 5 || v > H - 41 ? L(1.12) : L(noise(u * 1.4, v / 3.4, 9) > 0.12 ? 1.1 : noise(u * 1.4 + 0.3, v / 3.4 - 0.3, 9) > 0 ? 0.66 : 0.86);
      if (v > spring + rise * 0.3 && Math.abs(u - (o0 + o1) / 2) < (o1 - o0) * 0.62 && v < spring + rise + 4) return L(noise(u * 1.8, v / 2.4, 5) > 0.2 ? 1.12 : 0.88);
      return st(u, v);
    };
  };
  const [ai, bi] = [i0 + 17.4, i0 + 34.6];
  const [aj, bj] = [j0 + 7.2, j0 + 15.8];
  g.solid(i0, j0, 0, a, b, H, { top: shade(c, 1.02), left: face(0.8, i0, a, ai, bi, 66, 22, b), right: face(1, j0, b, aj, bj, 46, 13, a) });
  g.solid(i0 - 0.9, j0 - 0.9, H - 24, a + 1.8, b + 1.8, 2, { top: '', left: shade(c, 0.9), right: shade(c, 1.12) });
  g.solid(i0 - 0.6, j0 - 0.6, H - 1, a + 1.2, b + 1.2, 2.4, { top: shade(c, 0.96), left: shade(c, 0.9), right: shade(c, 1.12) });
  g.solid(i0 + 3, j0 + 3, H + 1.4, a - 6, b - 6, 3, { top: '#c4b89c', left: '#9a8e74', right: '#c4b696' });
  // the four great groups: La Marseillaise and Le Triomphe on their pedestals
  for (const [m, s] of [[i0 + 8.7, 1], [i0 + 43.3, 2]]) {
    g.solid(m - 5.4, j0 + b, 0, 10.8, 2.4, 14, masonry(c, s, 4, 3));
    for (let q = 0; q < 8; q++) {
      const n = h2(q, s, 13);
      g.statue(m - 4 + q * 1.15, j0 + b + 0.6 + (q % 3) * 0.6, 14 + (q > 2 && q < 6 ? 6 : 0) + (n % 3), 17 + (n >> 4) % 5, '#e4d8bc', pick(['none', 'out', 'staff', 'none'] as const, n >> 8));
    }
    // winged Victory crying above them
    g.statue(m, j0 + b + 0.8, 36, 19, '#ece0c6', 'both');
    wings(g, m, j0 + b + 0.6, 45, 11, '#ece0c6');
  }
  // chains and bollards round the tomb of the Unknown Soldier
  for (let i = 4; i < 60; i += 4) g.solid(i, 31.4, 0, 0.8, 0.8, 3.4, plain('#8a8478'));
}, (g, f) => {
  // the great tricolour hangs in the vault on feast days
  g.wallY(20, 26, 36, 30, 72, (u, v) => (v > 71 ? '#c9cdd0' : shade((u + Math.sin(v * 0.2 + f) * 0.3 - 26) / 10 < 0.34 ? '#26407e' : (u + Math.sin(v * 0.2 + f) * 0.3 - 26) / 10 < 0.67 ? '#eeece6' : '#c4322c', 0.86 + 0.08 * Math.sin(u * 2 + v * 0.1 + f))));
  for (let y = 0; y < 5; y += 0.5) g.dot(31, 25, 1 + y, -1.5 + y * 0.25 + (f ? 0.5 : 0), 0, 3 - y * 0.5, 0.5, y < 2 ? '#ffe07a' : '#f0902c');
  g.crowd(1, 28, 62, 6, 20, 201, 0, f);
});
const brandenburg = (): LandmarkSprite => scene(64, 36, 1, 1, (g) => {
  const c = '#d8c6a0';
  g.floor(0, 0, 0, 64, 36, setts('#aaa497', 2.4, 1.8));
  const T = 66;
  // side pavilions like little temples
  const lodge = (i: number) => {
    g.solid(i, 9, 0, 9, 14, 30, { top: c, left: (u, v) => (v > 5 && v < 22 && Math.abs(u - i - 4.5) < 1.5 ? '#6a5c46' : ashlar(shade(c, LEFT), 3, 4, 2.6)(u, v)), right: ashlar(shade(c, RIGHT), 4, 4, 2.6) });
    for (let q = 0; q < 4; q++) g.turn(i + 1.2 + q * 2.2, 24, 0, 28, (v) => 0.75 - v * 0.004, '#e4d4b0', (az) => ((az * 14) % 1 < 0.2 ? '#bfae88' : null));
    for (let q = 0; q < 6; q++) g.turn(i + 10, 10.4 + q * 2.4, 0, 28, (v) => 0.7 - v * 0.004, '#e4d4b0', (az) => ((az * 14) % 1 < 0.2 ? '#bfae88' : null));
    g.solid(i - 0.5, 8.6, 28, 11.6, 16.6, 5, { top: c, left: (u, v) => (v < 30 ? shade(c, 0.88) : v < 31.6 ? ((u * 1.4) % 1 < 0.4 ? shade(c, 0.6) : shade(c, 0.85)) : shade(c, 0.94)), right: (u, v) => (v < 30 ? c : v < 31.6 ? ((u * 1.4) % 1 < 0.4 ? shade(c, 0.72) : shade(c, 1.02)) : shade(c, 1.1)) });
    g.gableY(i - 0.5, 8.6, 33, 11.6, 16.6, 6, '#8a9a8c', { tile: 'metal', gable: shade(c, 0.84), trim: shade(c, 0.95) });
  };
  lodge(0.5);
  // six rows of Doric columns with walls between them
  const cols = [12, 19.4, 26.8, 37.2, 44.6, 52];
  const colm = (i: number, j: number) => g.turn(i, j, 0, T, (v) => (v > T - 3 ? 1.8 : v < 2 ? 1.7 : 1.45 - v * 0.004), '#e4d4b0', (az, v) => (v > 2 && v < T - 3 && (az * 18) % 1 < 0.26 ? '#bba981' : null));
  for (const i of cols) {
    colm(i, 9.6);
    g.solid(i - 0.6, 10.6, 0, 1.2, 10, T, { top: c, left: shade(c, 0.7), right: ashlar(shade(c, 0.82), 5, 5, 3) });
  }
  for (const i of cols) colm(i, 21.8);
  // entablature with triglyphs and Lapith metopes, attic, steps, quadriga
  const ent = (k: number, u0: number): Paint => (u, v) => {
    const y = v - T;
    if (y < 3.4) return shade(c, k * 0.96);
    if (y < 4) return shade(c, k * 0.66);
    if (y < 9.6) { const s = ((u - u0) % 2.6) / 2.6; return s < 0.42 ? ((s * 7.1) % 1 < 0.4 ? shade(c, k * 0.66) : shade(c, k * 1.08)) : h2(Math.floor(u * 3), Math.floor(y / 1.5), 5) % 3 ? shade(c, k * 0.9) : shade(c, k * 1.12); }
    return y < 10.4 ? shade(c, k * 0.62) : shade(c, k * 1.12);
  };
  g.solid(9.4, 7.4, T, 45.2, 16.6, 13, { top: shade(c, 0.96), left: ent(0.82, 9.4), right: ent(1.02, 7.4) });
  g.solid(8.8, 6.8, T + 11, 46.4, 17.8, 2.4, plain(shade(c, 1.06)));
  g.solid(18, 9, T + 13.4, 28, 13, 12, { top: '#b0b4a0', left: (u, v) => (v > T + 24 || v < T + 15 ? shade(c, 0.92) : Math.abs(u - 32) < 12 && v < T + 22.6 && v > T + 16 ? (noise(u * 1.6, v / 2, 6) > 0.1 ? shade(c, 0.98) : shade(c, 0.68)) : shade(c, 0.82)), right: ashlar(shade(c, 1), 6, 4, 3) });
  for (let k = 0; k < 3; k++) g.solid(22 + k * 2, 10 + k, T + 25.4 + k * 2, 20 - k * 4, 11 - k * 2, 2, { top: '#8fa89a', left: '#5f7a6c', right: '#7f9a8c' });
  const z = T + 31.4;
  const cu = '#4f8a74';
  // horses four abreast, chariot, Victoria with her eagle standard
  g.turn(30, 14, z, 7, () => 2, cu, (_a, v) => (v > 5.6 ? '#7ab09a' : null), shade(cu, 0.5));
  g.statue(30, 14, z + 3, 26, '#5a9a82', 'staff');
  wings(g, 30, 14, z + 14, 14, '#6aa890');
  g.dot(30, 14, z + 33, 4, -3, 3.5, 3.5, '#c9a23a');
  g.dot(30, 14, z + 33, 3, -4.5, 5.5, 1.5, '#d8b44a');
  for (let q = 0; q < 4; q++) {
    const at: V3 = [31.6 + q * 2, 18.6 - q * 0.1, z];
    const [h, d] = [shade(cu, 1 + q * 0.06), shade(cu, 0.66)];
    g.dot(...at, -4, -9, 6, 4, h);
    g.dot(...at, -4, -6, 6, 1.5, d);
    for (const [x, l] of [[-4, 5], [-2.5, 5], [1, 5], [2.5, 3]]) g.dot(...at, x, -5, 1, l, d);
    for (let y = 0; y < 5; y += 0.5) g.dot(...at, 1.5 + y * 0.3, -9 - y, 2, 0.5, h);
    g.dot(...at, 3, -14.5, 3, 1.5, h);
  }
  lodge(54);
  g.crowd(3, 26, 58, 8, 24, 202, 0);
  for (const i of [6, 58]) g.lampPost(i, 29, 0, 22);
});
const frame = (): LandmarkSprite => scene(64, 36, 1, 1, (g) => {
  const gold = '#d0a23a';
  plaza(g, 64, 36, { pave: '#c9c2b2', trees: 4.4, rim: 7, tree: '#5f8c46' });
  g.floor(12, 25, 0.1, 40, 7, '#4a98b4');
  const [i0, j0, H, L, W] = [5, 11, 216, 53, 7.6];
  // overlapping rings of the Expo emblem in gold steel over glass
  const ring = (k: number): Paint => (u, v) => {
    for (const [oy, s] of [[0, 1], [6.5, 0.5]] as [number, number][]) {
      const x = ((u / 3.2 + s) % 1) - 0.5;
      const y = ((v + oy) / 13) % 1 - 0.5;
      const d = Math.hypot(x, y) * 2;
      if (Math.abs(d - 0.82) < 0.13) return shade(gold, k * 1.16);
      if (Math.abs(d - 0.36) < 0.12) return shade(gold, k * 0.95);
    }
    return (Math.floor(v / 3) + Math.floor(u)) % 5 === 0 ? shade('#7a6a4a', k) : shade('#4f4a40', k);
  };
  const leg = (i: number) => {
    g.solid(i - 1, j0 - 1, 0, W + 2, W + 2, 9, { top: '#d8d2c2', left: (u, v) => (v < 7 && u % 1.6 > 0.3 ? '#5a7480' : '#c4bca8'), right: (u, v) => (v < 7 && u % 1.6 > 0.3 ? '#8aa8b4' : '#e0d8c6') });
    const e = (k: number, u0: number): Paint => { const r = ring(k); return (u, v) => { const x = u - u0; return x < 0.4 || x > W - 0.4 ? shade(gold, k * 1.2) : r(x, v); }; };
    g.solid(i, j0, 9, W, W, H - 30, { top: gold, left: e(0.78, i), right: e(1.04, j0) });
  };
  leg(i0);
  leg(i0 + L - W);
  const sky = (k: number, u0: number): Paint => { const r = ring(k); return (u, v) => { const y = v - (H - 21); return y > 20 || y < 1 ? shade(gold, k * 1.22) : y > 7.5 && y < 13.5 ? ((u - u0) % 2 < 0.25 ? shade(gold, k) : Math.sin(u * 0.5) > 0.4 ? shade('#9cc4d4', k + 0.1) : shade('#4f7488', k + 0.1)) : r(u - u0, v); }; };
  g.solid(i0, j0, H - 21, L, W, 21, { top: (u, v) => (Math.min(u - i0, v - j0, i0 + L - u, j0 + W - v) < 0.6 ? shade(gold, 1.2) : (u % 4 < 0.4 ? '#8a7440' : '#a89058')), left: sky(0.8, i0), right: sky(1.06, j0) });
  for (let k = 0; k < 13; k++) for (let y = 0; y < 8 + (k % 3) * 2; y += 0.5) g.dot(14 + k * 3, 28.5, y, -0.5, 0, 1, 0.5, y > 6 ? 'rgba(255,255,255,0.7)' : '#e8f6fa');
  for (const i of [4, 60]) g.palm(i, 31, 0, 26);
  g.crowd(12, 32.4, 42, 2.6, 13, 203, 0);
});
const azadi = (): LandmarkSprite => scene(64, 36, 1, 1, (g) => {
  const w = '#e8e2d4';
  g.floor(0, 0, 0, 64, 36, (u, v) => { const r = Math.hypot((u - 32) / 1.6, v - 18); const a = Math.atan2(v - 18, (u - 32) / 1.6); return r < 17 ? (Math.abs(((a / TAU) * 16 + r * 0.09 + 32) % 1 - 0.5) < 0.12 ? lawn()(u, v) : r % 5 < 0.5 ? '#d8ccb0' : lawn()(u, v)) : setts('#bdb6a8', 2, 1.6)(u, v); });
  const [ci, cj, H] = [32, 17, 176];
  const A = curve([[0, 25], [16, 20.4], [34, 16.6], [56, 13.2], [80, 11], [110, 10], [150, 10], [176, 10.4]]);
  const B = curve([[0, 13.4], [30, 10.4], [60, 8.6], [100, 7.8], [176, 7.8]]);
  const marble = (k: number, u: number, z: number, len: number): string => {
    // cut marble slabs fanning from the arch, tall slots, turquoise in the recesses
    const x = Math.abs(u - len / 2) / (len / 2);
    if (z > 166) return z > 173 ? shade(w, k * 1.08) : (u * 1.2) % 1 < 0.4 ? '#4a6a78' : shade(w, k);
    if (z > 128 && x < 0.62 && z < 162) return Math.abs((x * 5) % 1 - 0.5) < 0.2 ? shade('#4a5a64', k + 0.1) : shade(w, k * 1.05);
    return z % 6 < 0.5 ? shade(w, k * 0.8) : (u + (Math.floor(z / 6) % 2) * 1.3) % 2.6 < 0.2 ? shade(w, k * 0.86) : shade(w, k * [1, 0.96, 1.05][h2(Math.floor(u / 2.6), Math.floor(z / 6), 3) % 3]);
  };
  g.loft(0, H, (t) => { const a = A(t * H); const b = B(t * H); return [[ci - a, cj + b], [ci + a, cj + b], [ci + a, cj - b]]; }, (s, u, z, len) => {
    if (s === 0) {
      const x = u - len / 2;
      // Sasanian parabola below, pointed Islamic arch above it, ribbed vault between
      const out = 86 * (1 - (Math.abs(x) / 21.4) ** 1.7);
      const inn = 60 * (1 - (Math.abs(x) / 17.6) ** 2.3);
      if (z < inn) {
        const d = x + 17.6 * Math.max(0, 1 - z / 60) ** 0.43;
        const tf = z / 2;
        if (Math.min(d, tf) > B(z) * 2) return null;
        return d < tf ? ((z * 0.5 + d) % 3 < 0.5 ? '#4a8a98' : shade(w, 0.6)) : '#a49c8a';
      }
      if (z < out) { const n = (Math.atan2(z, x * 2.4) * 9) % 1; return n < 0.24 ? '#3f8a9c' : Math.abs((z / 6 + x) % 2) < 0.4 ? '#7ab0b8' : shade(w, 0.66 + 0.2 * ((z - inn) / Math.max(1, out - inn))); }
      if (z < out + 3) return shade(w, 1);
      return marble(0.8, u, z, len);
    }
    const x = u - len / 2;
    if (z < 44 * (1 - (Math.abs(x) / 7) ** 2)) return z < 40 * (1 - (Math.abs(x) / 6) ** 2) ? '#5a5a54' : shade(w, 0.72);
    return marble(1.02, u, z, len);
  });
  g.plane([ci - 10.4, cj - 7.8, H], [20.8, 0, 0], [0, 15.6, 0], 20.8, 15.6, (u, v) => (Math.min(u, v, 20.8 - u, 15.6 - v) < 1 ? shade(w, 1.06) : '#b8b2a4'));
  g.dome(ci, cj, H, 4.4, 8, '#5a9aa8', { ribs: 12 });
  g.crowd(4, 31, 56, 4, 20, 204, 0);
});
const india = (): LandmarkSprite => scene(64, 36, 1, 1, (g) => {
  const c = '#d2a868';
  g.floor(0, 0, 0, 64, 31, setts('#bdb09a', 2.4, 1.8));
  g.water(0, 31, 64, 5, 0, '#5a8486');
  g.solid(0, 30.4, 0, 64, 1, 1.6, plain('#a89a80'));
  const [j0, d] = [8, 15];
  const wall = (k: number, u0: number, u1: number, h: number, arches: [number, number, number, number][], depth: number): Paint => {
    const s = ashlar(shade(c, k), 5, 3.4, 2.4);
    return (u, v) => {
      for (const [a, b, sp, rise] of arches) {
        const p = passage(u, v, a, b, 0, sp, rise, depth, c, '#a89878');
        if (p !== undefined) return p;
        if (inArch(u, v, a, b, sp, rise, 0.7)) return shade(c, k * ((v * 0.5) % 1.4 < 0.3 ? 0.82 : 1.16));
        if (Math.abs(u - (a + b) / 2) < (b - a) / 2 + 1.5 && v < sp + rise + 5) return Math.abs(u - (a + b) / 2) > (b - a) / 2 + 1.2 || v > sp + rise + 4.2 ? shade(c, k * 1.14) : shade(c, k * 0.9);
      }
      const y = h - v;
      if (y < 1.2) return shade(c, k * 1.12);
      if (y < 6) return (u * 1.3) % 1 < 0.36 ? shade(c, k * 0.62) : shade(c, k * 1.02);
      if (y < 7.4) return shade(c, k * 1.16);
      if (y < 8.4) return shade(c, k * 0.66);
      // pierced jali panels between corbelled bands
      if (y > 13 && y < 22 && (u - u0) % 4.4 > 1 && (u - u0) % 4.4 < 3.4) return (Math.floor(u * 3) + Math.floor(v)) % 2 ? '#6a4e30' : shade(c, k * 1.04);
      if (y > 24 && y < 25.4) return shade(c, k * 1.12);
      return u1 - u < 0.4 || u - u0 < 0.4 ? shade(c, k * 1.1) : s(u, v);
    };
  };
  g.solid(1, j0 + 1.5, 0, 14, d - 3, 46, { top: shade(c, 0.94), left: wall(0.78, 1, 15, 46, [[2.4, 7, 22, 9], [8.8, 13.4, 22, 9]], d - 3), right: wall(1, j0, j0 + d, 46, [], 14) });
  g.solid(49, j0 + 1.5, 0, 14, d - 3, 46, { top: shade(c, 0.94), left: wall(0.78, 49, 63, 46, [[50.4, 55, 22, 9], [56.8, 61.4, 22, 9]], d - 3), right: wall(1, j0 + 1.5, j0 + d - 1.5, 46, [[j0 + 5, j0 + 10, 22, 9]], 14) });
  g.solid(15, j0, 0, 34, d, 78, { top: shade(c, 0.94), left: wall(0.8, 15, 49, 78, [[24.4, 39.6, 36, 20], [16.6, 21, 26, 9], [43, 47.4, 26, 9]], d), right: wall(1.02, j0, j0 + d, 78, [[j0 + 5, j0 + 10, 26, 9]], 10) });
  g.dome(32, j0 + d / 2, 78, 8, 13, shade(c, 0.95), { ribs: 16 });
  // four turrets with chhatri tops
  for (const [i, j] of [[16.6, j0 + 1.6], [47.4, j0 + 1.6], [16.6, j0 + d - 1.4], [47.4, j0 + d - 1.4]]) {
    g.turn(i, j, 60, 32, () => 2, c, (az, v) => (v > 24 && v < 25.6 ? '#ecca90' : v % 8 < 0.7 ? '#a8804a' : v > 17 && v < 23 && (az * 6) % 1 < 0.4 ? '#5a4028' : null));
    g.turn(i, j, 92, 9, () => 1.5, c, (az, v) => (v < 7.4 && (az * 6) % 1 > 0.3 ? '#4a3420' : null));
    g.dome(i, j, 101, 2.1, 7, '#dcb272', { ribs: 8 });
    g.dot(i, j, 108, 0, -3, 0.5, 4, '#c9a23a');
  }
  g.crowd(1, 24.4, 62, 5, 32, 205, 0);
  for (let k = 0; k < 20; k++) g.dot(4 + (h2(k, 9) % 56), 25 + (h2(k, 10) % 5), k % 4 ? 0 : 22, 0, -1, 1.5, 1, '#6f767c');
  g.hull(8, 34, 12, 2.4, 2, '#e8e2d2', { stripe: '#c0503a', deck: '#a8865c' });
  g.hull(38, 34, 12, 2.4, 2, '#3a78a8', { stripe: '#f0ece0', deck: '#a8865c' });
});
const stLouis = (): LandmarkSprite => scene(64, 36, 1, 1, (g) => {
  const lw = lawn();
  g.floor(0, 0, 0, 64, 36, (u, v) => (Math.abs(v - 17 - 9 * Math.cos((u - 32) / 11)) < 0.9 || Math.abs(v - 17 + 9 * Math.cos((u - 32) / 11)) < 0.9 ? '#d0c6b0' : Math.abs(v - 17) < 2.6 ? setts('#c4bcab', 2, 1.6)(u, v) : lw(u, v)));
  // the Old Courthouse under its green dome, seen through the arch
  const w = '#d8cdb4';
  g.solid(23, 2, 0, 18, 8, 17, { top: '#8f9a90', left: front({ wall: plaster(shade(w, 0.8), 3), u0: 23, u1: 41, z0: 0, z1: 17, h: 4, w: 0.4, pitch: 2, floor: 7.5, sill: 2.4, cornice: '#e8dfc8' }), right: plaster(w, 4) });
  g.gableY(28.5, 2, 17, 7, 9, 5, '#8f9a90', { gable: shade(w, 0.86), tile: 'metal' });
  g.turn(32, 5.4, 19, 11, () => 3.2, w, (az, v) => ((az * 14) % 1 < 0.4 && v > 2 && v < 9 ? '#6a6252' : null));
  g.dome(32, 5.4, 30, 3.5, 12, '#5f9a84', { ribs: 12 });
  g.dot(32, 5.4, 42, -0.5, -4, 1, 5, '#e8dfc8');
  for (const [i, j] of [[5, 4], [12, 3], [50, 3], [58, 5]]) g.tree(i, j, 0, 6, '#5f8c46');
  // weighted catenary in steel plate: equilateral section tapering to the crown
  const H = 192;
  const N = 1500;
  const pt = (t: number): [number, number] => {
    const x = (t - 0.5) * 2;
    return [x * 27.6, H * (1 - (Math.cosh(x * 2.6) - 1) / (Math.cosh(2.6) - 1))];
  };
  for (let k = 0; k <= N; k++) {
    const t = k / N;
    const [x, z] = pt(t);
    const [x2, z2] = pt(Math.min(1, t + 0.002));
    const r = 1.3 + 2.5 * (1 - z / H);
    const l = Math.hypot((x2 - x) * 2.2, z2 - z) || 1;
    const nx = (z2 - z) / l;
    const nz = (-(x2 - x) * 2.2) / l;
    const seam = Math.floor(t * 130) !== Math.floor((t - 1 / N) * 130);
    for (let q = -r; q <= r; q += 0.2) {
      // lit outer face, bright ridge, shaded inner face
      const s = q / r;
      const right = x > 0 ? s < 0.1 : s > -0.1;
      const c = seam ? '#a8b2b8' : Math.abs(s) < 0.1 ? '#ffffff' : right ? (z > H * 0.8 ? '#e4ecf0' : '#d4dfe4') : z > H * 0.7 ? '#94a4ae' : '#7f909a';
      g.dot(32 + x + nx * q * 0.9, 17, Math.max(0, z + nz * q * 2.2), -0.5, -0.5, 1, 1, c);
    }
  }
  for (const [i, j] of [[8, 28], [18, 31], [28, 27], [42, 31], [54, 27], [60, 30]]) g.tree(i, j, 0, 5, i % 4 ? '#5f8c46' : '#7a9f4c');
  g.crowd(6, 15.4, 52, 3.4, 16, 206, 0);
});
const antigua = (): LandmarkSprite => scene(64, 36, 1, 1, (g) => {
  // Volcán de Agua over the rooftops: gullied, forested to the shoulder, cloud at its waist
  g.backdrop(8, 220, (x) => { const d = Math.abs(x - 128); return Math.max(14, 148 * Math.exp(-((d / 74) ** 1.25)) + (d < 9 ? -3 : 0)); }, (t, r) => {
    return t > 0.72 ? (r > 0.7 ? '#8f9a8a' : '#6f8078') : r > 0.76 ? '#7a9a78' : r > 0.58 ? '#567c62' : '#456a56';
  }, { seed: 4, scale: 15 });
  g.floor(0, 0, 0, 64, 36, setts('#9a948a', 1.4, 1.1));
  const H = (o: Partial<Parameters<typeof block>[1]> & { i: number; j: number; w: number; d: number; wall: string; seed: number }) => block(g, { h: 21, win: { h: 9, w: 0.7, pitch: 4.4, floor: 30, sill: 5, frame: '#f0e8d6', glass: '#4a3a2c' }, cornice: '#f0e8d6', roof: 'pitch', roofC: '#a8583a', ...o });
  H({ i: 0, j: 2, w: 17, d: 14, wall: '#b8503a', seed: 3 });
  H({ i: 47, j: 2, w: 17, d: 14, wall: '#4f7f9c', seed: 4 });
  // Arco de Santa Catalina: ochre walls, white trim, clock and cupola
  const c = '#e2a52e';
  const [i0, i1, j0, d] = [17, 47, 10, 7];
  const f: Paint = (u, v) => {
    const p = passage(u, v, 24, 40, 0, 24, 15, d, '#f0e4c4', '#9a948a');
    if (p !== undefined) return p;
    if (inArch(u, v, 24, 40, 24, 15, 0.8)) return shade('#f6f0e0', 0.86);
    if (v > 54.4 || Math.abs(v - 43) < 0.8) return shade('#f6f0e0', 0.88);
    if (v > 44) { const x = ((u - i0) % 5) - 2.5; return Math.abs(x) < 1 && v < 52 ? (Math.abs(x) > 0.75 || v > 51 || v < 45 ? shade('#f6f0e0', 0.86) : '#5a4430') : Math.abs(x) > 2.1 ? shade('#f6f0e0', 0.84) : plaster(shade(c, 0.8), 3)(u, v); }
    if (Math.abs(u - 20.5) > 2.9 && u < 24) return shade('#f6f0e0', 0.84);
    return plaster(shade(c, 0.8), 3)(u, v);
  };
  g.solid(i0, j0, 0, i1 - i0, d, 56, { top: '#c98a6a', left: f, right: (u, v) => (v > 54.4 || Math.abs(v - 43) < 0.8 ? '#f6f0e0' : plaster(c, 4)(u, v)) });
  g.gableX(i0, j0, 56, i1 - i0, d, 4, '#a8583a', { gable: plaster(c, 4) });
  g.solid(28.4, j0 - 0.4, 56, 7.2, 7.2, 17, { top: '#f6f0e0', left: (u, v) => (v > 71.6 || Math.abs(u - 28.4) < 0.5 || Math.abs(u - 35.6) < 0.5 ? shade('#f6f0e0', 0.86) : shade(c, 0.82)), right: (u, v) => (v > 71.6 || u > 16 || u < 10.2 ? '#f6f0e0' : Math.abs(u - 13.2) < 0.9 && v > 60 && v < 68 ? '#5a4430' : c) });
  g.clockOn('y', j0 + 6.8, 32, 64.6, 4.4);
  g.turn(32, j0 + 3.2, 73, 9, () => 2.7, '#f6f0e0', (az, v) => ((az * 6) % 1 < 0.44 && v > 1 && v < 7.4 ? '#8a6a3c' : null));
  g.dome(32, j0 + 3.2, 82, 3, 8, '#e0b04a', { ribs: 8 });
  g.dot(32, j0 + 3.2, 90, 0, -5, 0.5, 6, '#4a4034');
  g.dot(32, j0 + 3.2, 90, -1.5, -3.5, 3.5, 0.5, '#4a4034');
  H({ i: 0, j: 17, w: 17, d: 11, wall: '#e8d8b4', seed: 5 });
  H({ i: 47, j: 17, w: 17, d: 11, wall: '#c9643c', seed: 7 });
  for (const [i, c2] of [[4, '#d060a0'], [11, '#d8803a'], [51, '#d060a0'], [59, '#c04a7a']] as [number, string][]) g.tree(i, 29, 0, 3, c2);
  g.crowd(18, 20, 28, 13, 15, 207, 0);
  // a painted camioneta
  g.solid(4, 31, 1, 16, 3.4, 11, { top: '#d8d4c8', left: (u, v) => (v < 2.4 ? '#1c1d20' : v > 6.4 && v < 10.4 && u % 2 > 0.4 ? '#3f5462' : v > 4 && v < 5 ? '#e8c040' : '#b0302a'), right: (_u, v) => (v < 2.4 ? '#1c1d20' : v > 6.4 && v < 10.4 ? '#8fb0be' : '#d0403a') });
  for (const i of [6.6, 16]) g.turn(i, 34.6, 0, 3, () => 0.8, '#1c1d20');
});
const hadrian = (): LandmarkSprite => scene(64, 36, 1, 1, (g) => {
  g.floor(0, 0, 0, 64, 36, setts('#b0a898', 2.4, 1.8));
  // old Kaleiçi houses and palms beyond the wall
  terrace(g, 12, 52, 11, 2, 33, (i, w, hv) => ({ i, j: 0, w: w - 0.6, d: 8, h: 26 + (hv % 8), wall: pick(['#e8dcc0', '#d8b48a', '#e4c8a8'], hv), win: { h: 6, w: 0.55, pitch: 2.8, floor: 11, shutter: '#6a4a30' }, roof: 'pitch', roofC: '#b0623e', seed: hv % 97 }));
  for (const i of [20, 34, 46]) g.palm(i, 9.6, 0, 46);
  const c = '#dcd2bc';
  const tower = (i: number, w: number, h: number, s: number) => {
    const t = '#b8966a';
    g.solid(i, 9, 0, w, 15, h, { top: shade(t, 1.05), left: rubble(shade(t, LEFT), s), right: rubble(shade(t, RIGHT), s + 1) });
    for (const z of [h * 0.6]) { g.wallY(24.1, i + w * 0.3, i + w * 0.44, z, z + 7, () => '#3a2c1e'); g.wallX(i + w + 0.05, 13, 14.4, z, z + 7, () => '#4a3826'); }
    g.merlons(i, 9, h, w, 15, t, 2.4, 5);
  };
  tower(1, 11, 76, 3);
  // three coffered arches of Hadrian's marble gate
  const [i0, i1, j0, d] = [12, 51, 12, 7];
  const ar: [number, number][] = [[15.4, 23.4], [27.5, 35.5], [39.6, 47.6]];
  g.solid(i0, j0, 0, i1 - i0, d, 60, { top: shade(c, 0.98), left: (u, v) => {
    for (const [a, b] of ar) {
      const p = passage(u, v, a, b, 0, 27, 10, d, c, '#a89f8e');
      if (p !== undefined) return p;
      if (inArch(u, v, a, b, 27, 10, 0.8)) return v > 27 ? shade(c, (v * 0.8) % 1.6 < 0.3 ? 0.78 : 0.98) : shade(c, 0.92);
    }
    const y = v - 43;
    if (y > 15.6) return shade(c, 0.98);
    if (y > 13) return (u * 1.7) % 1 < 0.45 ? shade(c, 0.62) : shade(c, 0.9);
    if (y > 5 && y < 12) return Math.sin(u * 2.4) * Math.sin(v * 1.1) > 0.25 ? shade(c, 0.98) : shade(c, 0.74);
    if (y > 0) return y % 2 < 0.4 ? shade(c, 0.66) : shade(c, 0.88);
    return ashlar(shade(c, LEFT), 5, 4, 2.6)(u, v);
  }, right: ashlar(shade(c, RIGHT), 6, 4, 2.6) });
  // four granite columns on plinths, entablature breaking forward over them
  for (const i of [13.6, 25.4, 37.6, 49.4]) {
    g.solid(i - 1.3, 21, 0, 2.6, 2.6, 9, masonry('#e4dcc8', 3, 4, 2));
    g.turn(i, 22.2, 9, 32, (v) => (v < 1.6 || v > 30.6 ? 1.1 : v > 26 ? 0.9 + (v - 26) * 0.05 : 0.85), '#b8b0a4', (az, v) => (v > 26 ? ((az * 14) % 1 < 0.4 ? '#a89f8a' : '#ece4d0') : h2(Math.floor(az * 20), Math.floor(v), 3) % 7 === 0 ? '#9a9288' : null));
    g.solid(i - 1.3, 19, 41, 2.6, 4.4, 18, { top: '#e8e0cc', left: (_u, v) => (v % 4 < 0.5 ? shade(c, 0.7) : shade(c, 0.92)), right: (_u, v) => (v % 4 < 0.5 ? shade(c, 0.84) : shade(c, 1.06)) });
  }
  tower(51, 12, 88, 7);
  for (const i of [4, 60]) g.palm(i, 29, 0, 40);
  for (const i of [9, 55]) g.tree(i, 28, 0, 3.4, '#d0588f');
  g.crowd(12, 25, 42, 8, 18, 208, 0);
});
const canakkale = (): LandmarkSprite => scene(64, 36, 2, 2, (g) => {
  const c = '#cdbfa8';
  g.floor(0, 0, 0, 64, 36, (u, v) => (u > 8 && u < 56 && v > 1 && v < 35 ? setts('#c4b8a4', 2.4, 1.8)(u, v) : lawn()(u, v)));
  for (let k = 0; k < 3; k++) g.solid(13 + k, 1.4 + k * 0.6, k * 2, 38 - 2 * k, 31.6 - k * 1.2, 2, masonry('#d4c8b2', k, 2, 3));
  const H = 142;
  // four cyclopean piers and the slab, all in rough-faced stone
  const pier = (i: number, j: number) => g.solid(i, j, 6, 8.4, 8.4, H - 26, { top: c, left: ashlar(shade(c, 0.74), 3, 5, 2.8), right: ashlar(shade(c, 0.98), 4, 5, 2.8) });
  const [a0, a1, b0, b1] = [18, 38, 3.6, 22];
  pier(a0, b0);
  g.floor(28, 12, 6.1, 8, 8, '#b8433a');
  g.solid(30, 14, 6, 4, 4, 7, masonry('#e4dcc8', 4, 3, 2));
  pier(a1, b0);
  pier(a0, b1);
  pier(a1, b1);
  const cap = (k: number): Paint => { const s = ashlar(shade(c, k), 6, 5, 2.8); return (u, v) => (v > H - 1.4 ? shade(c, k * 1.12) : v < H - 18.6 ? shade(c, k * 0.72) : s(u, v)); };
  // the ceiling mosaic of the flag shows only as a red rim from above
  g.solid(a0 - 1.4, b0 - 1.4, H - 20, 31.2, 29.6, 20, { top: (u, v) => (Math.min(u - a0 + 1.4, v - b0 + 1.4, a0 + 29.8 - u, b0 + 28.2 - v) < 1 ? shade(c, 1.12) : setts('#c9bda8', 3, 2.6)(u, v)), left: cap(0.78), right: cap(1) });
  for (const i of [3, 60]) for (const j of [6, 16, 27]) g.cypress(i, j, 0, 30, '#34583a');
}, (g, f) => {
  const z = 60;
  g.rod([54, 31, 0], [54, 31, z], '#d4d8da', 1);
  for (let x = 0; x < 19; x += 0.5) for (let y = 0; y < 12.5; y += 0.5) {
    const s = Math.sin(x * 0.45 + f * 2.6) * 0.9 * Math.min(1, x / 4);
    const m = Math.hypot(x - 6.4, y - 6.2) < 3.3 && Math.hypot(x - 7.4, y - 6.2) >= 2.7;
    const st = Math.hypot(x - 11, y - 6.2) < 1.4 && (Math.abs(x - 11) < 0.5 || Math.abs(y - 6.2) < 0.5);
    g.dot(54, 31, z, 1 + x, Math.round((y + s) * 2) / 2, 0.5, 0.5, shade(m || st ? '#ffffff' : '#d8202a', 0.92 + 0.1 * Math.cos(x * 0.45 + f * 2.6)));
  }
  g.crowd(10, 32.4, 42, 2.6, 15, 209, 0, f);
});
const ARCHES: Record<string, () => LandmarkSprite> = { arc, hadrian, canakkale, brandenburg, frame, azadi, gatewayIndia: india, gateway: stLouis, antigua };
export const triumphArch = (p: Params): LandmarkSprite => (ARCHES[String(p.style ?? '')] ?? arc)();

// ---------------------------------------------------------------- keeps, minarets, towers

const K = 52;
const kizilkule = (): LandmarkSprite => scene(K, K, 2, 2, (g) => {
  g.floor(0, 0, 0, K, K, '#2f7ca0');
}, (g, f) => {
  g.water(0, 0, K, K, f);
  const c = '#b0563a';
  // harbour wall climbing away, quay of old masonry
  g.solid(0, 6, 0, 30, 5, 30, { top: '#b8a07a', left: rubble('#8f7850', 3), right: rubble('#b8a07a', 4) });
  g.merlons(0, 6, 30, 30, 5, '#b8a07a', 2.4, 5);
  g.turn(26, 25, -1, 8, () => 17, '#a8967a', (az, v) => { const r = Math.floor(v / 2.6); return v % 2.6 < 0.5 || (az * 60 + (r % 2) * 0.5) % 1 < 0.12 ? '#857558' : null; }, '#c4b494');
  g.floor(12, 12, 7.1, 28, 28, (u, v) => (Math.hypot(u - 26, v - 25) < 16.4 ? setts('#c4b494', 1.8, 1.4)(u, v) : null));
  // the octagon: pale ashlar to a third, brick-red above, slits and machicolations
  const R = 11.4;
  const oct = (r: number) => { const l: [number, number][] = []; for (let k = 0; k < 8; k++) { const a = ((k + 0.5) / 8) * TAU; l.push([26 + (Math.cos(a) * r) / 0.96, 24 + (Math.sin(a) * r) / 0.96]); } return [l[4], l[3], l[2], l[1], l[0], l[7], l[6]].slice(1, 6) as [number, number][]; };
  const lit = [0.72, 0.82, 0.94, 1.04, 0.98];
  const body = (z0: number, h: number, r: number, low: boolean) => {
    const br = lit.map((k, s) => brick(shade(c, k), s + 3));
    const st = lit.map((k, s) => ashlar(shade('#cdb692', k), s + 3, 4, 2.4));
    g.loft(z0, h, () => oct(r), (s, u, z, len) => {
      const y = z - z0;
      const x = u - len / 2;
      if (u < 0.3) return shade(low && y < 34 ? '#cdb692' : c, lit[s] * 1.1);
      if (low && y < 7.4 && s === 1 && Math.abs(x) < 1.3) return '#2f2018';
      for (const q of low ? [46, 70] : [14]) if (Math.abs(x) < 0.36 && y > q && y < q + 8) return '#2a1a14';
      if (y > h - 9) return y > h - 2 ? shade(c, lit[s] * 1.12) : (u * 0.9) % 1 < 0.4 ? shade(c, lit[s] * 0.58) : shade(c, lit[s] * 1.02);
      return low && y < 34 ? st[s](u, z) : br[s](u, z);
    });
    const top = z0 + h;
    g.loft(top, 6, () => oct(r + 0.2), (s, u) => ((u * 0.42) % 1 < 0.6 ? shade(c, lit[s] * 1.08) : null));
  };
  const deck = (z: number, r: number) => g.plane([26 - r - 2, 24 - r - 2, z], [2 * r + 4, 0, 0], [0, 2 * r + 4, 0], 2 * r + 4, 2 * r + 4, (u, v) => (Math.max(Math.abs(u - r - 2), Math.abs(v - r - 2), (Math.abs(u - r - 2) + Math.abs(v - r - 2)) * 0.707) < r * 0.963 ? shade(c, 1.12) : null));
  deck(114, R);
  body(7, 107, R, true);
  deck(114, R - 0.6);
  body(114, 26, 6, false);
  deck(140, 5.4);
  turkishFlag(g, 26, 24, 140, 30);
  for (let k = 0; k < 4; k++) g.hull(4 + k * 11 + f * 0.6, 45 + (k % 2) * 4, 8, 2.2, 2, pick(['#f0ece0', '#3a78a8', '#c0503a'], k), { stripe: '#2f6cb0', deck: '#b08a5c' });
  g.crowd(16, 37, 18, 2.4, 9, 211, 7, f);
  for (const [i, j] of [[12, 27], [39, 19]]) g.palm(i, j, 7, 24);
}, true);
const whiteTower = (): LandmarkSprite => scene(K, K, 2, 2, (g) => {
  const lw = lawn();
  g.floor(0, 0, 0, K, K, (u, v) => (Math.abs(v - 38) < 2 || Math.abs(u - 41) < 1.6 ? setts('#b0a898', 1.8, 1.4)(u, v) : lw(u, v)));
  const s = '#d4ccb8';
  // Kentish rag with pale Caen quoins; round-headed windows in pairs
  const wall = (k: number, u0: number, len: number): Paint => {
    const r = rubble(shade(s, k), 5, 2.4);
    const q = shade('#ece6d4', k + 0.03);
    return (u, v) => {
      const x = u - u0;
      if (v < 6) return shade(s, k * 0.88);
      if (v > 84) return q;
      if (x < 0.8 || len - x < 0.8 || (x % 7.2) < 0.9) return v % 5 < 0.4 ? shade(q, 0.88) : q;
      const y = v % 21;
      const c = (x % 7.2) - 4;
      const rise = Math.sqrt(Math.max(0, 1 - (c / 0.95) ** 2)) * 2.2;
      if (Math.abs(c) < 0.95 && y > 8 && y < 15 + rise) return Math.abs(c) < 0.12 ? q : '#3a3c3e';
      if (Math.abs(c) < 1.4 && y > 7 && y < 16.4 + rise) return q;
      return r(u, v);
    };
  };
  const turret = (i: number, j: number, round = false) => {
    const f = (k: number, u0: number): Paint => { const r = rubble(shade(s, k), 7, 2.4); return (u, v) => { const x = u - u0; return x < 0.7 || x > 5.3 ? shade('#ece6d4', k) : Math.abs(x - 3) < 0.6 && v % 24 > 9 && v % 24 < 16 ? '#3a3c3e' : v > 106 ? shade('#ece6d4', k) : r(u, v); }; };
    if (round) g.turn(i + 3, j + 3, 0, 108, () => 3.4, s, (az, v) => (v % 2.4 < 0.5 || h2(Math.floor(az * 26), Math.floor(v / 2.4), 3) % 6 === 0 ? shade(s, 0.88) : (az * 6) % 1 < 0.13 && v % 24 > 9 && v % 24 < 16 ? '#3a3c3e' : null), shade(s, 1.05));
    else g.solid(i, j, 0, 6, 6, 108, { top: s, left: f(LEFT, i), right: f(RIGHT, j) });
    if (!round) g.merlons(i, j, 108, 6, 6, s, 1.8, 3.5);
    // lead onion cap and gilded vane
    g.turn(i + 3, j + 3, 108, 17, (v) => (v < 9 ? 2.5 + 0.5 * Math.sin((v / 9) * Math.PI) - v * 0.09 : 2 * Math.max(0, 1 - (v - 9) / 8.4) ** 1.6), '#8a949c', (az) => ((az * 10) % 1 < 0.16 ? '#6a747c' : null));
    g.rod([i + 3, j + 3, 125], [i + 3, j + 3, 134], '#c9a23a', 0.5);
    g.dot(i + 3, j + 3, 134, -1.5, 0, 3.5, 1.5, '#d8b04a');
  };
  for (const [i, j] of [[4, 5], [46, 6], [47, 14]]) g.tree(i, j, 0, 6.5, '#5f8c46');
  turret(10, 6, true);
  turret(34, 6);
  turret(10, 28);
  g.solid(12, 8, 0, 26, 24, 86, { top: '#a4a49a', left: wall(LEFT, 12, 26), right: wall(RIGHT, 8, 24) });
  g.merlons(12, 8, 86, 26, 24, s, 2.2, 5);
  g.gableX(14, 12, 86, 22, 16, 6, '#8a949c', { tile: 'metal', gable: shade(s, 0.9) });
  // timber stair to the first-floor door
  g.solid(26, 32, 0, 4, 4, 22, { top: planks('#8a6a48', 3), left: (u, v) => (Math.abs(u - 28) < 1.4 && v < 18 ? '#4a3826' : '#6a5036'), right: '#8a6a48' });
  g.wallY(32.1, 26.6, 29.4, 22, 33, (u, v) => (inArch(u, v, 26.8, 29.2, 28, 4) ? '#2a2018' : null));
  turret(34, 28);
  // curtain wall with its gate, moat lawn before it
  const w = '#a89c84';
  g.solid(1, 43, 0, 44, 3, 21, { top: shade(w, 1.05), left: (u, v) => (inArch(u, v, 20, 25, 9, 6) ? (u % 0.9 < 0.25 || v % 2.4 < 0.5 ? '#4a4034' : '#1e1a14') : u % 9 > 4 && u % 9 < 4.5 && v > 9 && v < 15 ? '#2a241c' : rubble(shade(w, LEFT), 8)(u, v)), right: rubble(shade(w, RIGHT), 9) });
  g.merlons(1, 43, 21, 44, 3, w, 2.2, 4.5);
  for (const [i, h] of [[1.4, 30], [45, 33]]) {
    g.turn(i + 1.6, 45, 0, h, () => 3.6, w, (az, v) => (v % 2.6 < 0.5 || h2(Math.floor(az * 26), Math.floor(v / 2.6), 3) % 5 === 0 ? shade(w, 0.86) : null), shade(w, 1.08));
    for (let k = 0; k < 10; k++) g.solid(i + 1.2 + Math.cos(k * 0.63) * 3, 44.6 + Math.sin(k * 0.63) * 3, h, 0.8, 0.8, 4, plain(w));
  }
}, (g, f) => {
  flag(g, 24, 20, 90, 34, f, 13, 8, (x, y) => (Math.abs(x - 0.5) < 0.07 || Math.abs(y - 0.5) < 0.11 ? '#c8202c' : Math.abs(x - 0.5) < 0.13 || Math.abs(y - 0.5) < 0.2 || Math.abs(x - y) < 0.09 || Math.abs(x + y - 1) < 0.09 ? '#f2f0ea' : '#25397a'));
  for (const [i, j] of [[18, 38], [30, 38.4], [33, 48], [12, 48]]) {
    // Yeoman Warders in scarlet and gold
    g.dot(i, j, 0, -1.5, -7, 3.5, 7, '#a81c24');
    g.dot(i, j, 0, -1.5, -7, 1, 7, '#7a141a');
    g.dot(i, j, 0, 0, -6, 0.5, 5, '#e0b03a');
    g.dot(i, j, 0, -1, -9, 2.5, 2, '#d8a880');
    g.dot(i, j, 0, -1.5, -10, 3.5, 1, '#1c1c20');
    g.dot(i, j, 0, -1, -11.5, 2.5, 1.5, '#1c1c20');
  }
  for (let k = 0; k < 6; k++) {
    const n = h2(k, 77);
    const at: V3 = [6 + (n % 40), 39.5 + (n % 3), 0];
    g.dot(...at, 0, -2 - ((k + f) % 2) * 0.5, 2.5, 1.5, '#17181c');
    g.dot(...at, 2, -3, 1.5, 1, '#17181c');
  }
  g.crowd(3, 47, 46, 4, 12, 212, 0, f);
});
const pisa = (): LandmarkSprite => scene(K, K, 1, 1, (g) => {
  const m = '#ece6d8';
  g.floor(0, 0, 0, K, K, (u, v) => (Math.abs(v - 42) < 2.2 || Math.abs(u - 43) < 2 ? setts('#cfc6b4', 2, 1.6)(u, v) : lawn()(u, v)));
  // apse of the cathedral closes the lawn behind
  g.solid(1, 4, 0, 13, 17, 46, { top: '#a8a49c', left: (u, v) => arcade(u, v, 0.8), right: (u, v) => arcade(u, v, 1) });
  g.gableX(1, 4, 46, 13, 17, 13, '#8f9698', { tile: 'metal', gable: (u, v) => arcade(u, v, 1) });
  // the tower: sunken base ring, blind arcade, six loggias, belfry, four degrees out of true
  const [ci, cj] = [28, 26];
  const R = 9.4;
  g.turn(ci, cj, -2, 2.4, () => R + 4.4, '#cfc8b8', undefined, '#a8a294');
  const lean = (z: number): [number, number] => { const t = z / 230; const s = 17 * t - 3 * t * t; return [ci + s * 0.72, cj - s * 0.72]; };
  const ring = (z: number, h: number, r: number, fn: (az: number, v: number) => string | null | undefined, c = m, cap?: string) => {
    // each storey is turned about its own, slightly shifted, centre
    const n = Math.ceil(h / 4);
    for (let q = 0; q < n; q++) {
      const [i, j] = lean(z + q * 4);
      const hh = Math.min(4, h - q * 4);
      g.turn(i, j, z + q * 4, hh, () => r, c, (az, v) => fn(az, v + q * 4), q === n - 1 ? cap : undefined);
    }
  };
  const grey = '#b0aca4';
  ring(0, 36, R, (az, v) => {
    const s = (az * 15) % 1;
    const x = Math.abs(s - 0.5) * 2;
    if (v < 3) return '#d4cdbd';
    if (x > 0.84) return '#f8f4e8';
    if (x > 0.74) return '#a8a296';
    const top = 26 + Math.sqrt(Math.max(0, 1 - (x / 0.74) ** 2)) * 6;
    if (Math.abs(v - top) < 1) return '#f8f4e8';
    if (v < top && Math.abs(v - 21) / 5 + x / 0.46 < 1) return Math.abs(v - 21) / 5 + x / 0.46 < 0.55 ? '#5a7480' : '#8f9a98';
    if (Math.abs((az * 15) % 15 - 4) < 0.24 && v < 17) return '#5a4632';
    return Math.floor(v / 2.4) % 4 === 0 ? grey : '#dcd5c5';
  });
  let z = 36;
  const slab = (zz: number, r: number) => { const [i, j] = lean(zz); g.turn(i, j, zz, 1.8, (v) => r + v * 0.24, '#f8f4e8', undefined, '#d8d1c0'); };
  for (let k = 0; k < 6; k++) {
    slab(z, R + 0.1);
    z += 1.8;
    // wall seen through thirty slender columns with round arches
    ring(z, 21, R - 2, (az, v) => (v > 15 ? '#8a857a' : (az * 12 + k * 0.3) % 1 < 0.13 && v < 12 ? '#4a463e' : v % 5 < 0.6 ? '#8f8a80' : '#a8a296'), '#a8a296');
    ring(z, 21, R, (az, v) => {
      const s = (az * 30) % 1;
      const x = Math.abs(s - 0.5) * 2;
      if (v < 1.2) return '#d8d1c0';
      if (x > 0.7) return v > 12.4 && v < 14 ? '#fffaf0' : v > 14 ? '#ece6d8' : '#f8f4e8';
      const top = 14 + Math.sqrt(Math.max(0, 1 - (x / 0.72) ** 2)) * 4;
      return v < top ? '' : v < top + 1 ? '#fffaf0' : v > 19.6 ? '#f8f4e8' : '#d4cdbd';
    });
    z += 21;
  }
  slab(z, R + 0.1);
  z += 1.8;
  g.turn(...lean(z), z, 3.4, () => R - 0.2, '#e4decf', (az, v) => (v > 2.6 ? '#f8f4e8' : (az * 60) % 1 < 0.45 ? '' : null));
  // belfry with its bells
  ring(z, 24, 7, (az, v) => {
    const s = (az * 6 + 0.25) % 1;
    const x = Math.abs(s - 0.5) * 2;
    const top = 13 + Math.sqrt(Math.max(0, 1 - (x / 0.42) ** 2)) * 4;
    if (x < 0.42 && v < top && v > 2) return Math.abs(v - 9) < 3 && x < 0.24 ? '#8a7a3c' : '#4a463e';
    if (x < 0.5 && v < top + 1.4) return Math.floor(v / 1.6) % 2 ? '#8f8a80' : '#f8f4e8';
    return v > 22 ? '#fffaf0' : Math.floor(v / 3) % 3 === 0 ? grey : v > 19 && (az * 48) % 1 < 0.4 ? '#a8a296' : null;
  }, m, '#cfc8b8');
  const [ti, tj] = lean(z + 24);
  g.rod([ti, tj, z + 24], [ti + 0.6, tj - 0.6, z + 42], '#c9cdd0', 1);
  g.dot(ti + 0.6, tj - 0.6, z + 42, 1, 0, 9, 5, '#c8303a');
  g.dot(ti + 0.6, tj - 0.6, z + 42, 4, 1.5, 3, 2, '#f0ece2');
  for (const [i, j] of [[5, 34], [47, 6], [48, 14]]) g.cypress(i, j, 0, 26, '#34583a');
  // visitors propping it up
  for (const [i, j, c] of [[13, 41, '#b8443a'], [22, 43, '#3a78a8'], [33, 42, '#d99a3a']] as [number, number, string][]) {
    g.person(i, j, 0, c);
    g.dot(i, j, 0, 1.5, -7, 2.5, 0.5, '#e0ac69');
    g.dot(i, j, 0, 1.5, -5.5, 2.5, 0.5, '#e0ac69');
  }
  g.crowd(2, 40, 44, 5, 14, 213, 0);
});
/** Pisan striped marble with a blind arcade, for the cathedral apse. */
const arcade = (u: number, v: number, k: number): string => {
  const x = Math.abs((u % 3.2) - 1.6);
  const y = v % 16;
  if (y < 1) return shade('#f8f4e8', k);
  if (x > 1.3) return shade('#f4eedf', k);
  if (y < 11 + Math.sqrt(Math.max(0, 1.7 - x * x)) * 2.2) return x < 0.4 && y > 3 && y < 9 ? '#5a6468' : y % 5 < 1.2 ? shade('#a8b0ac', k) : shade('#dcd5c5', k);
  return shade('#ece6d8', k);
};
const belem = (): LandmarkSprite => scene(K, K, 1, 1, (g) => {
  g.water(0, 0, K, K, 0);
  const c = '#e0d4b8';
  g.floor(0, 0, 0.1, 18, 10, '#c9b896');
  g.solid(4, 6, 1, 5, 12, 2.4, { top: planks('#a08a64', 3), left: '#5a4a34', right: '#7a664a' });
  // hexagonal bastion with bartizans; embrasures at the waterline
  const face = (k: number, u0: number): Paint => { const a = ashlar(shade(c, k), 4, 3.4, 2.6); return (u, v) => { const x = (u - u0) % 6; return v < 3 ? shade('#8a8a6c', k) : v > 25 && v < 26.6 ? shade(c, k * 1.14) : v > 26.6 ? shade(c, k) : v > 7 && v < 13 && x > 2.4 && x < 4 ? '#3a342a' : Math.abs(v - 17) < 0.8 ? (Math.floor(u * 2.4) % 2 ? shade(c, k * 0.72) : shade(c, k * 1.1)) : a(u, v); }; };
  g.solid(10, 24, 0, 32, 22, 28, { top: setts('#d8ccb0', 2, 1.6), left: face(LEFT, 10), right: face(RIGHT, 24) });
  // shields of the Order of Christ along the battlements
  const shields = (k: number): Paint => (u, v) => { const x = u % 2.4; const y = v - 28; return x > 2 && y > 4 ? null : y > 5.6 - Math.abs(x - 1.1) * 1.2 ? null : Math.abs(x - 1) < 0.2 || Math.abs(y - 3.2) < 0.4 ? shade('#b0403a', k) : x > 1.9 ? shade(c, k * 0.7) : shade('#ece2ca', k); };
  g.wallX(41.6, 24, 46, 28, 34, shields(0.7));
  g.wallY(24.4, 10, 42, 28, 34, shields(0.7));
  // the tower: loggia with twisted columns, royal arms, armillary spheres, corbelled walk
  const T = 108;
  const tw = (k: number, u0: number): Paint => {
    const a = ashlar(shade(c, k), 6, 3.4, 2.6);
    return (u, v) => {
      const x = u - u0;
      if (v > 98) return v > 106 ? shade(c, k * 1.12) : (x * 1.1) % 1 < 0.4 ? shade(c, k * 0.62) : shade(c, k * 1.06);
      if (Math.abs(v - 78) < 1 || Math.abs(v - 34) < 0.8) return Math.floor(u * 2.4) % 2 ? shade(c, k * 0.76) : shade(c, k * 1.14);
      const s = Math.abs(x - 8.5);
      if (v > 82 && v < 92 + Math.sqrt(Math.max(0, 1 - (Math.abs(s - 2.4) / 1.1) ** 2)) * 2.4 && Math.abs(s - 2.4) < 1.1) return '#4a4234';
      if (v > 60 && v < 73 && s < 2.4) return s > 2 || v < 61 || v > 72 ? shade(c, k * 1.14) : (Math.abs(s) < 1.2 && v > 63 && v < 70 ? shade('#c4b48c', k) : shade(c, k * 0.86));
      if (v < 34 && v > 28) return shade(c, k * 0.94);
      return a(u, v);
    };
  };
  g.solid(14, 8, 0, 17, 17, T, { top: setts('#d8ccb0', 2, 1.6), left: tw(LEFT, 14), right: tw(RIGHT, 8) });
  const log = (at: number, u0: number, k: number) => {
    g.wallY(at, u0, u0 + 12, 40, 58, (u, v) => { const x = (u - u0) % 1.72; const y = v - 40; return y < 5 ? (y > 4.2 || x < 0.3 ? shade('#f0e6ce', k) : (Math.floor(u * 4) + Math.floor(v)) % 2 ? shade(c, k * 0.7) : shade('#f0e6ce', k)) : x < 0.4 ? (Math.floor(v * 1.4 + u * 4) % 2 ? shade('#f0e6ce', k) : shade(c, k * 0.78)) : y < 12 + Math.sqrt(Math.max(0, 0.45 - (x - 1.06) ** 2)) * 3 ? '#4a4234' : shade('#ece2ca', k); });
  };
  g.solid(16.5, 25, 36, 12, 2, 4, plain(shade(c, 0.95)));
  g.solid(16.5, 25, 40, 12, 2, 18, { top: '#b89a7a', left: shade(c, 0.8), right: shade(c, 0.95) });
  log(27.1, 16.5, 0.86);
  g.gableX(16.5, 25, 58, 12, 2, 2, '#c4a27a');
  g.merlons(13.6, 7.6, T, 17.8, 17.8, c, 1.8, 6);
  const pepper = (i: number, j: number, z: number, h: number, r: number) => {
    g.turn(i, j, z - 6, 6, (v) => r * (0.3 + (v / 6) * 0.7), shade(c, 0.92), (_a, v) => (Math.floor(v) % 2 ? null : shade(c, 0.8)));
    g.turn(i, j, z, h, () => r, c, (az, v) => (v < 1 || v > h - 1 ? '#f4ead2' : (az * 7) % 1 < 0.16 && v > h * 0.4 && v < h * 0.8 ? '#4a4234' : v % 3.4 < 0.5 ? shade(c, 0.88) : null));
    g.dome(i, j, z + h, r * 1.02, r * 3.2, '#ece2ca', { ribs: 12 });
    g.dot(i, j, z + h + r * 3.2, -0.5, -2.5, 1.5, 3, c);
  };
  for (const [i, j] of [[14, 8], [31, 8], [14, 25], [31, 25]]) pepper(i, j, 100, 14, 2);
  g.solid(17, 11, T, 11, 11, 20, { top: '#cbbd9c', left: (u, v) => (inArch(u, v, 20.8, 24.2, T + 9, 4) && v > T + 3 ? '#4a4234' : ashlar(shade(c, LEFT), 8, 3.4, 2.6)(u, v)), right: ashlar(shade(c, RIGHT), 9, 3.4, 2.6) });
  g.merlons(17, 11, T + 20, 11, 11, c, 1.8, 5);
  g.floor(15.6, 34, 28.2, 18, 7, (u, v) => (Math.min(u - 15.6, v - 34, 33.6 - u, 41 - v) < 0.8 ? '#efe5cd' : '#5a5242'));
  g.statue(24, 43, 28, 15, '#efe5cd', 'none');
  g.wallY(46, 10, 42, 28, 34, shields(0.86));
  g.wallX(42, 24, 46, 28, 34, shields(1.04));
  for (const [i, j] of [[10, 45.6], [41.6, 24.4], [41.6, 45.6]]) pepper(i, j, 28, 12, 2.2);
  for (let k = 0; k < 30; k++) g.dot(10 + k * 1.1, 46.2, 0, -1, 0, 3, 0.5, '#d4e8ee');
  g.crowd(12, 27, 28, 6, 9, 214, 28.2);
  g.sail(5, 40, 0, 26, 13, '#f4efe2');
  g.hull(1, 40, 9, 2.4, 2, '#8a5a3a', { stripe: '#e8dfc8' });
});
const malwiya = (): LandmarkSprite => scene(K, K, 1, 1, (g) => {
  const c = '#cba470';
  g.floor(0, 0, 0, K, K, (u, v) => (h2(Math.floor(u * 1.5), Math.floor(v * 1.5), 3) % 5 === 0 ? '#c4a878' : noise(u / 7, v / 6, 3) > 0.25 ? '#dcc496' : '#d2b888'));
  // buttressed wall of the great mosque behind
  g.solid(0, 2, 0, 50, 3, 22, { top: '#d8b888', left: brick('#9a7848', 3), right: brick('#c49a64', 4) });
  for (let i = 3; i < 50; i += 7) g.turn(i, 5.2, 0, 24, () => 1.6, c, (_a, v) => (v % 1.6 < 0.5 ? '#ad8652' : null), '#dcbc8c');
  const [ci, cj] = [26, 27];
  for (const [r, z] of [[20, 0], [18.4, 4]]) g.solid(ci - r, cj - r, z, 2 * r, 2 * r, 4, { top: '#d8bc8c', left: brick('#9a7848', 5), right: brick('#c49a64', 6) });
  g.turn(ci, cj, 116, 60, () => 5, c, (_a, v) => (v % 1.6 < 0.5 ? '#b08a56' : null));
  // solid spiral: the ramp rises anticlockwise in five turns, each tighter and steeper
  const H = 158;
  const Z = (n: number) => 8 + H * (n / 5) ** 0.94; // height of the ramp after n turns
  const Rad = (z: number) => 16.4 - 11.4 * ((z - 8) / H);
  const N = 5 * 300;
  const br = brick(c, 3);
  for (let q = 0; q < N; q++) {
    const n = q / 300;
    const a = (n % 1) * TAU + Math.PI * 1.25;
    const z1 = Z(n);
    const z0 = Math.max(8, Z(n - 1));
    const r = Rad(z1);
    const vis = Math.cos(a) + Math.sin(a) > -0.15;
    if (!vis) continue;
    const l = 0.72 + 0.32 * Math.max(0, Math.min(1, 0.5 + (Math.cos(a) - Math.sin(a)) * 0.5));
    const [i, j] = [ci + Math.cos(a) * r, cj + Math.sin(a) * r];
    // parapet edge and tread, then the brick face below it
    for (let d = 0; d < 2.4; d += 0.4) g.dot(i - Math.cos(a) * d, j - Math.sin(a) * d, z1, 0, -0.5, 0.5, 1, shade('#e4c896', d < 0.4 ? 1.06 : 0.94));
    for (let z = z1; z > z0 - 2; z -= 0.5) {
      const u = n * 60 * (r / 16);
      const niche = z1 - z > 5 && z1 - z < 13 && (u * 0.5) % 1 < 0.3;
      g.dot(i, j, z, 0, 0, 0.5 + (r * TAU) / 300, 1, niche ? shade('#8a6438', l) : shade(br(u, z) ?? c, l));
    }
  }
  g.turn(ci, cj, 8 + H - 4, 16, () => 4.6, c, (az, v) => (v > 14.6 ? '#e4c896' : (az * 8) % 1 < 0.42 && v > 4 && v < 12 ? '#7a5630' : v % 1.6 < 0.5 ? '#b08a56' : null), '#dcbc8c');
  // straight ramp up to the start of the spiral
  for (let k = 0; k < 16; k++) g.solid(ci - 2.4, cj + 18.4 + (k * 6) / 16, 0, 5, 0.5, 8 - k * 0.5, { top: '#dcc094', left: '#a8804c', right: '#c49a64' });
  for (const [i, j] of [[4, 44], [46, 44], [48, 12]]) g.palm(i, j, 0, 26);
  g.crowd(4, 46, 42, 4, 12, 215, 0);
  g.crowd(22, 28, 1, 12, 2, 216, 8);
});
const djenne = (): LandmarkSprite => scene(K, K, 1, 1, (g) => {
  const c = '#c08a5a';
  g.floor(0, 0, 0, K, K, (u, v) => (h2(Math.floor(u * 1.5), Math.floor(v * 1.5), 3) % 6 === 0 ? '#b89468' : noise(u / 6, v / 6, 4) > 0.3 ? '#d4b284' : '#c9a678'));
  const mud = (k: number, s: number): Paint => { const p = plaster(shade(c, k), s); return (u, v) => (noise(u * 0.7, v / 9, s) > 0.42 ? shade(c, k * 1.07) : p(u, v)); };
  g.solid(1, 2, 0, 49, 40, 7, { top: '#cda274', left: mud(0.74, 3), right: mud(0.94, 4) });
  // prayer hall: buttressed flanks with cones along the parapet
  g.solid(4, 5, 7, 42, 26, 40, { top: (u, v) => ((u + 1) % 4 < 0.9 && (v + 1) % 4 < 0.9 ? '#8a5a34' : mud(1.08, 5)(u, v)), left: mud(0.74, 5), right: mud(0.96, 6) });
  const toron = (at: number, u: number, z: number, d: 'y' | 'x') => {
    const p: V3 = d === 'y' ? [u, at, z] : [at, u, z];
    const q: V3 = d === 'y' ? [u, at + 1.7, z + 0.6] : [at + 1.7, u, z + 0.6];
    g.rod(p, q, '#5a3a22', 1);
    g.dot(...q, -0.5, -0.5, 0.5, 0.5, '#8a6038');
  };
  const cone = (i: number, j: number, z: number, r: number, h: number) => g.turn(i, j, z, h, (v) => r * (1 - v / h) ** 0.7, shade(c, 1.05), (_a, v) => (v % 4 < 0.5 ? shade(c, 0.9) : null));
  for (let k = 0; k < 6; k++) {
    const j = 6.6 + k * 4.4;
    g.solid(46, j, 7, 1.6, 1.6, 43, { top: shade(c, 1.1), left: mud(0.78, 7), right: mud(1.02, 8) });
    cone(46.8, j + 0.8, 50, 0.9, 7);
    for (const z of [18, 27, 36, 44]) toron(46.1, j + 2.9, z, 'x');
  }
  for (let k = 0; k < 11; k++) cone(5.4 + k * 4, 5.8, 47, 0.9, 7);
  // qibla wall with three tapering towers, ostrich eggs on their spires
  const cols = [4, 9.4, 14.8, 20.2, 25.6, 31, 36.4, 41.8];
  for (const i of cols) {
    g.solid(i, 31, 7, 2, 1.8, 46, { top: shade(c, 1.1), left: mud(0.8, 9), right: mud(1.04, 10) });
    cone(i + 1, 31.9, 53, 1.1, 9);
  }
  for (const i of [7.4, 12.8, 34.4, 39.8]) for (const z of [17, 26, 35, 43]) toron(31.2, i, z, 'y');
  for (const [i, h, w] of [[8, 66, 7.4], [21, 78, 8.6], [35, 66, 7.4]]) {
    const f = (k: number): Paint => { const p = mud(k, i); return (u, v) => (Math.abs(u - w / 2) < 0.55 && v < h * 0.72 ? shade(c, k * 0.66) : Math.abs(u - w / 2) < 0.8 && v < h * 0.74 ? shade(c, k * 0.86) : p(u, v)); };
    g.spire(i, 30.6, 7, w, h, f(0.79), f(1.02), w * 0.74);
    for (let z = 20; z < h; z += 10) for (let q = 0; q < 4; q++) {
      toron(30.6 + w - (z / h) * w * 0.13, i + 0.9 + q * (w / 4.4), z, 'y');
      toron(i + w - (z / h) * w * 0.13, 31.4 + q * (w / 4.4), z, 'x');
    }
    const m = i + w / 2;
    const n = 30.6 + w / 2;
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cone(m + a * w * 0.3, n + b * w * 0.3, 7 + h, 1, 8);
    cone(m, n, 7 + h, 2.2, 19);
    g.dot(m, n, 25 + h, -1, -2, 2, 2.5, '#f6f0e2');
  }
  g.wallY(33, 17, 19, 7, 20, (u, v) => (inArch(u, v, 17.1, 18.9, 15, 4) ? '#4a2e1a' : null));
  for (let k = 0; k < 4; k++) g.solid(14, 42 + k * 0.9, 0, 22, 0.9, 7 - k * 1.7, { top: '#d4aa7c', left: '#94683e', right: '#b88a58' });
  // Monday market
  for (let k = 0; k < 5; k++) {
    const i = 3 + k * 9.6;
    for (const [a, b] of [[0, 0], [5, 0], [0, 3], [5, 3]]) g.rod([i + a, 46 + b, 0], [i + a, 46 + b, 9], '#6a4a2e', 0.5);
    g.floor(i - 0.4, 45.6, 9, 6, 4, (u, v) => (Math.floor(u * 1.4 + v) % 3 ? pick(['#d8b878', '#c98a4a', '#5a7a9a'], k) : '#e8d4a4'));
  }
  g.crowd(1, 44, 50, 7, 30, 217, 0);
});
const potala = (): LandmarkSprite => scene(K, K, 1, 1, (g) => {
  // Marpo Ri: bare rock under the palace
  const zf = (i: number, j: number) => { const d = Math.hypot((i - 25) / 27, (j - 18) / 22); return Math.max(0, 60 * Math.min(1, Math.max(0, 1.18 - d) * 1.7) + noise(i / 4, j / 4, 5) * 5 * Math.min(1, Math.max(0, 1.18 - d) * 5)); };
  g.terrain(0, 0, K, K, zf, (i, j, z, s) => {
    const n = h2(Math.floor(i * 2), Math.floor(j * 2), 3) % 8;
    if (z < 1.5) return n < 3 ? '#7f9a54' : '#8fa862';
    return s > 0.6 ? (Math.floor(z / 5) % 2 ? '#9a8468' : '#86725a') : n < 3 ? '#8a9458' : '#a89874';
  });
  const W = '#ece6da';
  const R = '#8e2c26';
  /** Battered wall with black-trimmed trapezoid windows, maroon penbey frieze under the parapet. */
  const hall = (i: number, j: number, a: number, b: number, z: number, h: number, c: string, o: { fl?: number; win?: number } = {}) => {
    const f = (k: number, u0: number, len: number): Paint => {
      const p = plaster(shade(c, k), Math.round(u0));
      const fl = o.fl ?? 9;
      const pt = o.win ?? 2.9;
      const n = Math.max(1, Math.floor((len - 0.8) / pt));
      return (u, v) => {
        const y = z + h - v;
        if (y < 1) return shade('#e8dcc0', k);
        if (y < 5) return y < 1.6 || y > 4.4 ? shade('#e8dcc0', k) : (Math.floor(u * 4) + Math.floor(v)) % 2 ? shade('#6a201c', k) : shade('#7f2a24', k);
        const x = (((u - u0) / len) * n) % 1;
        const w = Math.abs(x - 0.5) * (len / n);
        const q = (y - 5) % fl;
        if (h - y > 13 && q > 1.6 && q < 7) return w < 0.5 && q > 2.6 && q < 6.4 ? (Math.abs(w) < 0.1 ? '#c9a45a' : '#2a2420') : w < 0.85 - (7 - q) * 0.03 ? (q < 2.6 ? shade('#d8b45a', k) : '#231d1a') : p(u, v);
        return p(u, v);
      };
    };
    g.loft(z, h, (t) => { const e = 1.2 * (1 - t); return [[i - e, j + b + e], [i + a + e, j + b + e], [i + a + e, j - e]]; }, (s, u, zz, len) => (s ? f(0.99, j, b)(j + (1 - u / len) * b, zz) : f(0.8, i, a)(i + (u / len) * a, zz)));
    g.floor(i, j, z + h, a, b, (u, v) => (Math.min(u - i, v - j, i + a - u, j + b - v) < 0.6 ? '#e8dcc0' : '#b8a080'));
  };
  hall(3, 10, 12, 13, 44, 62, W);
  hall(37, 9, 11, 14, 44, 66, W);
  hall(14, 6, 24, 17, 50, 92, R, { fl: 8.6 });
  // yellow chapel, gilded roofs, banners on the Red Palace
  hall(32, 10, 7, 10, 52, 74, '#d8a43c');
  for (const [i, j, a, b] of [[17, 8.4, 7, 5], [27, 8, 8, 5.4], [21, 15, 9, 5]]) {
    g.solid(i + 0.8, j + 0.8, 142, a - 1.6, b - 1.6, 5, { top: '#8e2c26', left: (u) => (u % 1.2 < 0.4 ? '#c98f2c' : '#6a201c'), right: (u) => (u % 1.2 < 0.4 ? '#e4b03c' : '#8e2c26') });
    g.sweepRoof(i, j, 147, a, b, 8, '#d8a62c', { curl: 3, tile: 'barrel', ridge: '#f0cc5a' });
  }
  for (const [i, j] of [[14.4, 22.6], [25.6, 22.6], [37.4, 22.6], [37.4, 7]]) g.turn(i, j, 142, 9, (v) => 0.9 - (v > 6 ? (v - 6) * 0.26 : 0), '#d8a62c', (_a, v) => (v > 3 && v < 4 ? '#2a2420' : null));
  g.wallY(24.3, 22, 30, 78, 126, (u, v) => (u < 22.4 || u > 29.6 || v < 78.8 || v > 125 ? '#c9b88c' : Math.abs(u - 26) < 2.6 && Math.abs(v - 104) < 10 && (Math.abs(Math.hypot((u - 26) * 2.2, v - 104) - 4.4) < 0.7 || (Math.hypot((u - 26) * 2.2, v - 104) < 4 && (Math.abs(u - 26) < 0.25 || Math.abs(v - 104) < 0.5))) ? '#2f4f8a' : '#efe8d6'));
  // lower white works and the zigzag stairs
  hall(7, 25, 36, 6, 20, 40, W, { fl: 11, win: 4.4 });
  const stair = (x0: number, z0: number, x1: number, z1: number, j: number) => {
    const n = Math.ceil(Math.abs(x1 - x0) * 1.6);
    for (let q = 0; q < n; q++) {
      const t = q / n;
      const i = x0 + (x1 - x0) * t;
      const z = z0 + (z1 - z0) * t;
      g.solid(Math.min(i, i + (x1 - x0) / n), j, 0, Math.abs(x1 - x0) / n + 0.05, 2.2, z, { top: '#d8ccb4', left: (_u, v) => (v > z - 1.6 ? '#f0eadc' : v > z - 4 ? '#8e2c26' : v % 6 < 0.5 ? shade(W, 0.7) : shade(W, 0.78)), right: '#e0d8c6' });
    }
  };
  stair(12, 20, 25, 42, 32);
  stair(40, 20, 27, 42, 32);
  stair(30, 2, 12, 20, 35);
  stair(22, 2, 40, 20, 38);
  // village of Shöl and the prayer-flag poles on the square
  for (let k = 0; k < 5; k++) hall(2 + k * 9.6, 42, 7.4, 4, 0, 13 + (k % 2) * 3, W, { fl: 8 });
  for (const i of [6, 25, 44]) {
    g.rod([i, 48.6, 0], [i, 48.6, 44], '#a8302a', 1);
    for (let y = 0; y < 38; y += 0.5) g.dot(i, 48.6, 4 + y, 0.5, 0, 1.5 + Math.sin(y * 0.6) * 0.8, 0.5, pick(['#3a6ab0', '#f0ece2', '#c8342c', '#3f8a4a', '#e0b030'], Math.floor(y / 3)));
  }
  g.crowd(1, 48, 50, 3, 16, 218, 0);
});
const genbaku = (): LandmarkSprite => scene(K, K, 1, 1, (g) => {
  g.floor(0, 0, 0, K, K, (u, v) => (v > 42 ? '#6a7f7a' : v > 36 ? setts('#b8b0a2', 2, 1.6)(u, v) : (u > 4 && u < 44 && v > 6 && v < 34 && h2(Math.floor(u * 1.5), Math.floor(v * 1.5), 5) % 4 === 0 ? '#a89a84' : lawn()(u, v))));
  const c = '#c9b79c';
  // shell walls: ragged tops, empty windows, brick showing where the render has gone
  const ruin = (k: number, h: number, s: number, pitch = 3.4): Paint => (u, v) => {
    const top = h * (0.62 + 0.38 * Math.max(-1, Math.min(1, noise(u / 3.4, s, s) * 1.4 + 0.45))) + noise(u * 1.6, 3, s) * 3;
    if (v > top) return null;
    const x = Math.abs((u % pitch) - pitch / 2);
    const y = v % 17;
    if (x < 0.8 && y > 4 && y < 13) return x > 0.62 || y < 4.8 ? shade(c, k * 0.72) : null;
    if (noise(u / 1.7, v / 5, s + 4) > 0.24) return brick(shade('#a8603f', k), s)(u, v);
    if (v > top - 1.4) return shade('#a8603f', k);
    return y < 1 ? shade(c, k * 1.12) : h2(Math.floor(u * 2), Math.floor(v / 3), s) % 9 === 0 ? shade(c, k * 0.84) : shade(c, k);
  };
  const inner = (k: number, h: number, s: number, p?: number): Paint => { const r = ruin(k, h, s, p); return (u, v) => { const q = r(u, v); return q && shade(q, 0.72); }; };
  g.wallY(9, 5, 44, 0, 44, inner(0.7, 42, 3));
  g.wallX(6, 9, 32, 0, 38, inner(0.86, 36, 5));
  // core of the hall: elliptical stair tower with the bare steel dome
  const [ci, cj] = [25, 20];
  g.turn(ci, cj, 0, 74, () => 8.4, c, (az, v) => {
    const s = (az * 14) % 1;
    const x = Math.abs(s - 0.5) * 2;
    const y = v % 18;
    if (v > 72 - noise(az * 20, 1, 3) * 4) return '';
    if (y < 1.2) return '#e0d0b4';
    if (x < 0.5 && y > 4 && y < 13.4) return x > 0.4 ? '#8f7f68' : '#3a342c';
    return noise(az * 22, v / 6, 7) > 0.3 ? (v % 1.6 < 0.5 ? '#8a4c34' : '#a8603f') : h2(Math.floor(az * 50), Math.floor(v / 3), 3) % 8 === 0 ? '#b0a088' : null;
  });
  const D = (a: number, t: number): V3 => [ci + Math.cos(a) * 8 * Math.cos(t), cj + Math.sin(a) * 8 * Math.cos(t), 73 + Math.sin(t) * 25];
  for (const near of [false, true]) {
    const col = near ? '#3a3632' : '#6a645c';
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU + 0.1;
      if (Math.cos(a) + Math.sin(a) > 0 !== near) continue;
      for (let t = 0; t < 1.45; t += 0.015) g.dot(...D(a, t), 0, 0, near ? 1 : 0.5, 1, col);
    }
    for (const t of [0.02, 0.34, 0.66, 0.96, 1.2]) for (let a = 0; a < TAU; a += 0.05) if (Math.cos(a) + Math.sin(a) > 0 === near) g.dot(...D(a, t), 0, 0, 0.5, near ? 1 : 0.5, col);
  }
  g.turn(ci, cj, 97, 5, () => 1, '#4a4540');
  // front and side walls stand lower
  g.wallX(44, 9, 32, 0, 36, ruin(0.98, 32, 7));
  g.wallY(32, 5, 19, 0, 40, ruin(0.8, 38, 8));
  g.wallY(32, 31, 44, 0, 36, ruin(0.8, 34, 9));
  g.wallX(19.2, 28, 32, 0, 30, ruin(0.98, 26, 11));
  for (let k = 0; k < 44; k++) {
    const n = h2(k, 97);
    const [i, j] = [6 + (n % 37), 28 + ((n >>> 8) % 7)];
    g.solid(i, j, 0, 0.7 + (n >> 14) % 2, 0.8, 1 + (n >> 17) % 3, rocky(n % 2 ? '#b0a088' : '#a8684a', k));
  }
  g.wallY(35.4, 1, 50, 0, 5, (u, v) => (v > 4.2 || u % 1.3 < 0.25 ? '#4a4e4a' : null));
  g.solid(0, 41.4, 0, K, 1.2, 2, { top: '#c4bcac', left: ashlar('#8f8878', 3, 2, 2), right: '#aaa292' });
  g.water(0, 42.6, K, 9.4, 0, '#56786f');
  for (const i of [4, 13, 38, 48]) g.tree(i, 38.4, 0, 6, i % 3 ? '#e8b8c4' : '#d8a0b0');
  g.crowd(16, 38, 20, 2.6, 7, 219, 0);
  for (let k = 0; k < 6; k++) g.dot(8 + k * 7, 47 + (k % 2) * 2, 0, 0, -2, 2.5, 2.5, pick(['#e8b03a', '#d8584a', '#e8dcc0'], k));
});
const hawa = (): LandmarkSprite => scene(K, K, 1, 1, (g) => {
  const c = '#d07a5a';
  const w = '#f4e4d2';
  g.floor(0, 0, 0, K, K, (u, v) => (v > 41 ? asphalt('#5a5854')(u, v) : setts('#b8a890', 2, 1.6)(u, v)));
  // courtyards behind, then the honeycomb screen: five storeys of jharokhas
  g.solid(2, 2, 0, 46, 20, 30, { top: '#d8a084', left: '#a05c42', right: front({ wall: plaster(shade(c, 0.98), 4), u0: 2, u1: 22, z0: 0, z1: 30, h: 7, w: 0.5, pitch: 3, floor: 14, arch: true, frame: w, glass: '#5a342a', cornice: w }) });
  const bay = (i: number, z: number, s: number, j: number) => {
    // half-octagon oriel: lattice windows, white tracery, domed cap
    const F = (k: number): Paint => (u, v) => {
      const y = v - z;
      const x = u;
      if (y < 1.4 || y > 14.4) return shade(w, k);
      if (y < 5.4) return (Math.floor(x * 5) + Math.floor(v * 1.3)) % 2 ? shade(c, k * 0.8) : shade(w, k * 0.94);
      if (Math.abs(x - s / 2) < s * 0.27 && y < 11 + Math.sqrt(Math.max(0, 1 - (Math.abs(x - s / 2) / (s * 0.27)) ** 2)) * 2) return (Math.floor(x * 6) + Math.floor(v)) % 3 ? '#6a3426' : shade(c, k * 0.7);
      return Math.abs(x - s / 2) < s * 0.36 && y < 14 ? shade(w, k) : shade(c, k);
    };
    const [a, b, d] = [F(0.72), F(0.86), F(1.02)];
    const q = 1.2;
    g.loft(z, 15, () => [[i, j], [i + q, j + q], [i + s - q, j + q], [i + s, j]], (side, u, zz, len) => (side === 0 ? a : side === 1 ? b : d)((u / len) * s, zz));
    g.turn(i + s / 2, j - 0.4, z + 15, 5.4, (v) => (s / 2) * 1.02 * Math.sqrt(Math.max(0, 1 - (v / 5.4) ** 2)), shade(c, 1.08), (az) => ((az * 16) % 1 < 0.2 ? shade(w, 0.96) : null));
    g.dot(i + s / 2, j - 0.4, z + 20, 0, -3, 0.5, 4, '#d8b04a');
  };
  const rows: [number, number, number][] = [[0, 2, 48], [22, 2, 48], [44, 6, 40], [66, 12, 28], [87, 18, 16]];
  rows.forEach(([z, i0, len], r) => {
    const d = 26 - r * 1.2;
    const h = r === 0 ? 22 : 21;
    g.solid(i0, 22 - r * 0.6, z, len, d - 22 + r * 0.6, h, { top: '#dc9474', left: r === 0 ? (u, v) => { const x = Math.abs(((u - i0) % 5.3) - 2.65); return v < 13 + Math.sqrt(Math.max(0, 1 - (x / 1.7) ** 2)) * 4 && x < 1.7 ? (x > 1.4 ? shade(w, 0.86) : '#4a2a20') : v > 20.4 ? shade(w, 0.86) : plaster(shade(c, 0.8), 3)(u, v); } : (u, v) => (v > z + h - 1.2 ? shade(w, 0.86) : shade(c, 0.76)), right: (u, v) => (v > z + h - 1.2 ? w : plaster(shade(c, 1), 5)(u, v)) });
    if (r) {
      const n = Math.round(len / 5.33);
      const s = len / n;
      for (let k = 0; k < n; k++) bay(i0 + k * s + 0.25, z, s - 0.5, d);
    }
  });
  for (let k = 0; k < 4; k++) g.dome(20 + k * 4, 21, 108, 1.7, 6, shade(c, 1.1), { ribs: 8 });
  g.wallY(26.2, 1, 51, 15, 19, (u, v) => (v < 15.4 + (u % 2) ? null : Math.floor(u / 3) % 2 ? '#d8b04a' : '#e8dcc0'));
  for (let k = 0; k < 6; k++) {
    // bazaar stalls and an auto-rickshaw
    g.solid(2 + k * 8, 27, 0, 4, 2, 4, { top: pick(['#e0a030', '#c8483a', '#5a8a4a'], k), left: '#7a5238', right: '#a0704c' });
  }
  for (const [i, col] of [[8, '#3f8a4a'], [30, '#3f8a4a']] as [number, string][]) {
    g.solid(i, 44, 1, 6, 3, 8, { top: '#e8c030', left: (u, v) => (v < 5 ? shade(col, 0.8) : u - i < 1 || v > 8 ? '#c49a20' : '#2a2c2e'), right: (_u, v) => (v < 5 ? col : '#a9c0c8') });
    for (const d of [0.9, 4.8]) g.turn(i + d, 47.2, 0, 2.4, () => 0.6, '#1c1d20');
  }
  g.crowd(1, 29, 50, 11, 30, 220, 0);
});
const qutub = (): LandmarkSprite => scene(K, K, 1, 1, (g) => {
  const red = '#b45a3c';
  const buff = '#d8b48a';
  g.floor(0, 0, 0, K, K, (u, v) => (Math.hypot(u - 26, v - 26) < 16 ? setts('#c4a888', 2, 1.6)(u, v) : Math.abs(v - 44) < 2 ? setts('#b8a288', 2, 1.6)(u, v) : lawn()(u, v)));
  // ruined screen of the Quwwat-ul-Islam mosque
  g.solid(1, 4, 0, 34, 3, 48, { top: '#c08058', left: (u, v) => { for (const [a, b, sp, r] of [[3, 9, 18, 14], [12, 22, 26, 18], [25, 31, 18, 14]]) if (inArch(u, v, a, b, sp, r)) return null; const top = 44 + noise(u / 3, 1, 5) * 9; return v > top ? null : inArch(u, v, 12, 22, 26, 18, 0.7) || inArch(u, v, 3, 9, 18, 14, 0.7) || inArch(u, v, 25, 31, 18, 14, 0.7) ? shade(buff, 0.84) : (Math.floor(u * 2.4) + Math.floor(v / 2)) % 3 === 0 ? shade(red, 0.62) : ashlar(shade(red, 0.78), 3, 3.4, 2)(u, v); }, right: ashlar(red, 4, 3.4, 2) });
  // five storeys: alternate round and angular flutes, lettered bands, honeycomb balconies
  const S: [number, number, number, 'mix' | 'round' | 'star' | 'marble'][] = [[82, 9.6, 7.8, 'mix'], [50, 7.3, 6.1, 'round'], [40, 5.6, 4.8, 'star'], [24, 4.4, 3.9, 'marble'], [22, 3.6, 2.9, 'marble']];
  let z = 0;
  g.turn(26, 26, 0, 3, () => 11.4, '#c09070', undefined, '#cfa284');
  z = 3;
  S.forEach(([h, r0, r1, kind], k) => {
    const n = kind === 'marble' ? 0 : 24;
    g.turn(26, 26, z, h, (v) => r0 - ((r0 - r1) * v) / h, kind === 'marble' ? '#e8dcc4' : red, (az, v) => {
      const b = v % (h / (k ? 3 : 5));
      if (b < 3.4 && v > 4) return b < 0.6 || b > 2.8 ? buff : (Math.floor(az * 130 + (Math.floor(b) % 2)) + Math.floor(b * 2)) % 3 === 0 ? '#7a3424' : '#cf8a62';
      if (kind === 'marble') return v % 7 < 1.8 ? red : (az * 20) % 1 < 0.12 ? '#c9bb9e' : null;
      const s = (az * n) % 1;
      const round = kind === 'round' || (kind === 'mix' && Math.floor(az * n) % 2 === 0);
      if (Math.abs(((az - 0.3) * 24)) < 0.24 && v < 11 && k === 0) return '#3a2018';
      return round ? (s < 0.16 ? '#7f3a28' : s < 0.4 ? '#a04c32' : s > 0.8 ? '#a04c32' : '#cc7450') : s < 0.5 ? '#a04c32' : s > 0.94 ? '#e09a72' : '#c86c4a';
    });
    z += h;
    // stalactite corbels under the gallery
    const R = r1;
    g.turn(26, 26, z, 5, (v) => R + 0.2 + (v / 5) * 1.7, buff, (az, v) => ((az * 40 + Math.floor(v / 1.4) * 0.5) % 1 < 0.45 ? '#8f5a3c' : null));
    g.turn(26, 26, z + 5, 1.4, () => R + 2.2, '#e4c49a', undefined, '#c89a74');
    g.turn(26, 26, z + 6.4, 2.6, () => R + 2, '#d8a880', (az, v) => (v > 2 || (az * 40) % 1 < 0.3 ? null : ''));
    z += 6.4;
  });
  g.turn(26, 26, z, 5, () => 2, '#d8a880', (az, v) => ((az * 6) % 1 < 0.4 && v < 4 ? '#5a3024' : null));
  g.dot(26, 26, z + 5, -0.5, -3, 1, 4, '#8a8478');
  // the iron pillar, broken colonnade
  g.turn(9, 24, 0, 24, () => 0.8, '#4a4844', (_a, v) => (v > 20 ? '#5f5c56' : null));
  for (let k = 0; k < 5; k++) g.solid(3 + k * 4, 34, 0, 1.6, 1.6, 12 + (h2(k, 5) % 9), masonry('#c08058', k, 3, 1.4));
  for (const [i, j] of [[46, 8], [47, 18], [44, 40]]) g.tree(i, j, 0, 6, '#5f8a42');
  g.crowd(3, 42, 44, 4, 16, 221, 0);
});
const kalyan = (): LandmarkSprite => scene(K, K, 1, 1, (g) => {
  const c = '#cda56c';
  g.floor(0, 0, 0, K, K, setts('#cdb48c', 2, 2));
  // Mir-i-Arab portal with its turquoise domes behind
  g.solid(2, 3, 0, 46, 12, 38, { top: '#d8b682', left: (u, v) => { const x = Math.abs(((u - 2) % 7.6) - 3.8); return v > 35.6 ? '#3a8a9a' : x < 2.5 && v > 3 && v < 21 + (1 - (x / 2.5) ** 1.6) * 9 ? (x > 2.2 ? '#3a7a9a' : v > 20 ? '#a87c48' : '#6a4c2c') : brick(shade(c, 0.78), 3)(u, v); }, right: brick(shade(c, 0.98), 4) });
  const pish = (u: number, v: number): string => { const x = Math.abs(u - 25); const t = 22 + (1 - Math.min(1, x / 6) ** 1.7) * 22; return x < 6 && v < t ? (v > t - 1.6 || x > 5.6 ? '#2f7a9a' : v > 24 ? ((Math.floor(u * 1.4) + Math.floor(v / 2.4)) % 2 ? '#d0b484' : '#7fa8a8') : v < 14 && x < 2 ? '#4a3420' : '#a88050') : x > 8.6 || v > 55 ? ((Math.floor(u * 2.4) + Math.floor(v / 1.6)) % 3 ? '#2a6a94' : '#e8dcc0') : (Math.floor(u * 3 + v) % 4 === 0 ? '#3a98a4' : shade(c, 0.84)); };
  g.solid(15, 10, 0, 20, 7, 58, { top: '#d8b682', left: pish, right: brick(c, 5) });
  for (const i of [9, 41]) {
    g.drum(i, 9, 38, 5, 13, c, (az, v) => (v > 3 && v < 11 ? ((Math.floor(az * 60) + Math.floor(v / 2)) % 3 ? '#e8dcc0' : '#2a6a94') : (az * 24) % 1 < 0.4 ? '#3a98a4' : null));
    g.dome(i, 9, 51, 5.4, 17, '#3fa0ac', { ribs: 28 });
  }
  // the minaret: fourteen bands of brickwork, no two alike, lantern of sixteen arches
  const H = 176;
  g.turn(27, 31, 0, 7, () => 8.6, c, (_a, v) => (v % 1.6 < 0.5 ? '#a8824c' : null), '#d8b682');
  const r = (v: number) => 7 - (v / H) * 2.6;
  g.turn(27, 31, 7, H, r, c, (az, v) => {
    const k = Math.floor(v / 12.6);
    const y = v % 12.6;
    if (y < 1.4) return y < 0.5 ? '#a07a46' : '#e0bc84';
    if (k === 11) return (Math.floor(az * 40) + Math.floor(v / 1.4)) % 3 === 0 ? '#e8dcc0' : '#2f94a4';
    const u = az * 40;
    const q = Math.floor(v / 1.3);
    let m = 0;
    switch (k % 5) {
      case 0: m = (Math.floor(u) + q) % 2; break;
      case 1: m = (Math.floor(u + q * 0.5) % 3 === 0 ? 1 : 0); break;
      case 2: m = Math.abs((u % 4) - 2) + Math.abs((q % 6) - 3) * 0.7 < 1.7 ? 1 : 0; break;
      case 3: m = (Math.floor(u * 0.5) + Math.floor(q / 2)) % 2 ? 1 : 0; break;
      default: m = Math.abs(((u + q) % 5) - 2.5) < 0.8 || Math.abs(((u - q + 200) % 5) - 2.5) < 0.8 ? 1 : 0;
    }
    return m ? '#e0bc84' : q % 1 === 0 && h2(Math.floor(u), q, 3) % 5 === 0 ? '#a8824c' : '#b8905a';
  });
  g.turn(27, 31, 183, 11, (v) => 4.4 + (v / 11) * 2.4, '#e0bc84', (az, v) => ((az * 26 + Math.floor(v / 2.2) * 0.5) % 1 < 0.48 ? '#94703e' : null));
  g.turn(27, 31, 194, 17, () => 6.1, c, (az, v) => { const x = Math.abs(((az * 12) % 1) - 0.5) * 2; return v < 1.4 || v > 15 ? '#e0bc84' : x < 0.52 && v > 2 && v < 9 + (1 - (x / 0.52) ** 1.6) * 4 ? '#4a3420' : null; });
  g.turn(27, 31, 211, 8, (v) => 6.2 + v * 0.22, '#e0bc84', (az, v) => ((az * 30 + Math.floor(v / 2) * 0.5) % 1 < 0.48 ? '#94703e' : null), '#cda56c');
  g.turn(27, 31, 219, 9, (v) => 2.6 * (1 - v / 9.4), c, (_a, v) => (v % 1.8 < 0.5 ? '#a8824c' : null));
  for (const i of [6, 45]) g.tree(i, 36, 0, 6, '#6a9048');
  g.crowd(2, 40, 48, 10, 22, 222, 0);
  for (let k = 0; k < 3; k++) g.floor(8 + k * 13, 45, 0.2, 7, 4, (u, v) => (Math.min(u - 8 - k * 13, v - 45, 15 + k * 13 - u, 49 - v) < 0.6 ? '#e4cfa4' : (Math.floor(u * 2) + Math.floor(v * 2)) % 3 ? pick(['#9a2f2a', '#2f4f7a', '#8a4a2a'], k) : '#d8b060'));
});
const kalta = (): LandmarkSprite => scene(K, K, 1, 1, (g) => {
  const c = '#d2b07c';
  g.floor(0, 0, 0, K, K, setts('#d2b98e', 2, 2));
  // mud-brick wall of Itchan Kala with its bulging bastions
  const mud = '#c49a68';
  g.solid(0, 2, 0, 50, 4, 34, { top: '#d8b484', left: plaster('#97744a', 3), right: plaster('#c0945f', 4) });
  for (let i = 4; i < 50; i += 10) g.turn(i, 6, 0, 38, (v) => 3 - v * 0.028, mud, (_a, v) => (h2(Math.floor(v / 4), i) % 4 === 0 ? '#b88c5a' : null), '#d8b484');
  g.merlons(0, 2, 34, 50, 4, mud, 1.8, 5);
  // Muhammad Amin Khan madrasah beside it
  const f: Paint = (u, v) => { const x = Math.abs(((u - 27) % 5.4) - 2.7); const y = v % 21; return v > 40.4 ? '#2f8a9c' : x < 1.9 && y > 3 && y < 12 + (1 - (x / 1.9) ** 1.7) * 6 ? (x > 1.6 ? '#2a6a94' : y < 9 && x < 0.8 ? '#5a3a20' : '#a88050') : x > 2.3 ? ((Math.floor(v / 1.6)) % 2 ? '#3a98a4' : '#d8c094') : brick(shade(c, 0.8), 3)(u, v); };
  g.solid(27, 9, 0, 22, 14, 42, { top: '#dcbc8a', left: f, right: brick(shade(c, 0.98), 4) });
  for (const [i, j] of [[27.6, 22.6], [48.4, 22.6]]) {
    g.turn(i, j, 0, 48, (v) => 1.5 - v * 0.008, c, (az, v) => ((Math.floor(az * 14) + Math.floor(v / 2)) % 3 === 0 ? '#3a98a4' : null));
    g.dome(i, j, 48, 1.7, 6, '#3fa0ac');
  }
  // the short, fat, unfinished minaret in glazed bands
  const H = 128;
  g.turn(17, 27, 0, 4, () => 14.2, c, (_a, v) => (v % 1.6 < 0.5 ? '#a8824c' : null), '#dcbc8a');
  const T = ['#2f94a4', '#e8dcc0', '#2a5f94', '#3f9a7a', '#7fc0c4'];
  g.turn(17, 27, 4, H, (v) => 13.4 - (v / H) * 2.8, '#3a98a4', (az, v) => {
    const k = Math.floor(v / 10.6);
    const y = v % 10.6;
    const u = az * 72;
    if (v < 8) return Math.floor(v / 1.6 + u) % 2 ? '#c49a62' : '#a8824c';
    if (y < 0.8 || y > 9.8) return '#e8dcc0';
    if (y < 1.6) return '#24508a';
    const q = Math.floor(y / 1.1);
    switch (k % 5) {
      case 0: return (Math.floor(u) + q) % 2 ? T[0] : T[4];
      case 1: { const x = Math.abs((u % 4) - 2); return x + Math.abs(y - 5.6) * 0.5 < 1.3 ? T[1] : x + Math.abs(y - 5.6) * 0.5 < 2 ? T[2] : T[0]; }
      case 2: return (Math.floor(u + q * 0.5) % 3 === 0) ? T[1] : T[3];
      case 3: return Math.abs(((u + y) % 4) - 2) < 0.6 || Math.abs(((u - y + 200) % 4) - 2) < 0.6 ? T[1] : T[2];
      default: return (Math.floor(u * 0.5) + Math.floor(q / 2)) % 2 ? T[4] : T[3];
    }
  }, '#c49a62');
  g.turn(17, 27, 131.5, 0.5, () => 8, '#8a6438', undefined, '#7a5630');
  for (const [i, j] of [[44, 34], [5, 45]]) g.tree(i, j, 0, 5.5, '#7a9a50');
  // carpets and hats laid out
  for (let k = 0; k < 4; k++) g.floor(14 + k * 9, 42, 0.2, 6.4, 5, (u, v) => (Math.min(u - 14 - k * 9, v - 42, 20.4 + k * 9 - u, 47 - v) < 0.6 ? '#e4cfa4' : (Math.floor(u * 2) + Math.floor(v * 2)) % 3 ? pick(['#9a2f2a', '#2f4f7a', '#8a4a2a'], k) : '#d8b060'));
  g.crowd(2, 38, 48, 12, 22, 223, 0);
});
const rocket = (): LandmarkSprite => scene(K, K, 1, 1, (g) => {
  g.floor(0, 0, 0, K, K, (u, v) => (Math.abs(u - 26) < 5 || Math.abs(v - 47) < 3 ? '#a49c8c' : u % 8 < 0.2 || v % 8 < 0.2 ? '#8f897c' : '#b4aea0'));
  // launch platform over the flame trench
  g.solid(6, 9, 0, 38, 28, 9, { top: '#8f9296', left: (u, v) => (Math.abs(u - 26) < 5 && v < 8 ? '#2a2826' : (u % 4 < 0.4 ? '#5a5e62' : '#6f7478')), right: (u) => (u % 4 < 0.4 ? '#7a7e82' : '#8f9498') });
  g.floor(6, 9, 9.1, 38, 28, (u, v) => (u % 5 < 0.25 || v % 5 < 0.25 ? '#7a7e82' : Math.hypot(u - 28, v - 25) < 6.4 ? '#3a3a3a' : null));
  // red umbilical tower: open floors, crossed braces, hammerhead crane
  const red = '#b8382c';
  const [i0, j0, s, H] = [9, 12, 10, 232];
  const F = 19;
  const lvl = (z: number) => {
    const br = (k: number, back: string): Paint => (u, v) => { const x = (u % s) / s; const y = (v - z) / F; return x < 0.07 || x > 0.93 || y < 0.07 || Math.abs(x - y) < 0.05 || Math.abs(x + y - 1) < 0.05 ? shade(red, k) : back; };
    g.wallY(j0 + s, i0, i0 + s, z, z + F, (u, v) => br(0.78, (Math.abs(u - i0 - 5) < 1.6 ? '#4a3a38' : '#5f3a34'))(u - i0, v));
    g.wallX(i0 + s, j0, j0 + s, z, z + F, (u, v) => br(1.05, (Math.abs(u - j0 - 5) < 1.6 ? '#6a4a44' : '#7f4a40'))(u - j0, v));
    g.solid(i0 - 0.6, j0 - 0.6, z + F - 1.4, s + 1.2, s + 1.2, 1.4, { top: '#c4685c', left: shade(red, 0.62), right: shade(red, 0.9) });
  };
  for (let z = 9; z < H - F; z += F) lvl(z);
  g.solid(i0 + 3, j0 + 3, H - 13, 3, 3, 13, plain(red));
  g.rod([i0 + 1, j0 + 1, H], [i0 + 22, j0 + 12, H], red, 2.5);
  g.rod([i0 + 4.5, j0 + 4.5, H + 9], [i0 + 20, j0 + 11, H], '#8a2a20', 0.5);
  // Saturn V: true 1:11 slenderness, black roll patterns
  const [ci, cj] = [28.6, 25];
  const w = '#f0eee8';
  const roll = (az: number, v: number, a: number, b: number) => (v > a && v < b && Math.floor(az * 4 + 0.5) % 2 === 0 ? '#2a2c30' : null);
  for (const a of [0.1, 1.67, 3.24]) for (let y = 0; y < 13; y += 0.5) g.dot(ci + Math.cos(a) * 4.1, cj + Math.sin(a) * 4.1, 14 + y, -1 - (13 - y) * 0.2, 0, 2 + (13 - y) * 0.4, 0.5, y > 9 ? '#d8d6d0' : '#e8e6e0');
  for (const a of [0.8, 2.36, -0.76]) g.turn(ci + Math.cos(a) * 2.3, cj + Math.sin(a) * 2.3, 9, 7, (v) => 1.5 - v * 0.1, '#6a6660', (_az, v) => (v % 2 < 0.6 ? '#4a4844' : null));
  g.turn(ci, cj, 15, 80, () => 4, w, (az, v) => roll(az, v, 4, 20) ?? roll(az + 0.25, v, 50, 62) ?? (v > 34 && v < 38 ? '#d8d6d0' : (az * 36) % 1 < 0.2 && ((v > 24 && v < 32) || v > 66) ? '#d0cec6' : v < 1 ? '#8a8880' : null));
  for (let k = 0; k < 3; k++) g.dot(ci, cj, 74 - k * 6, 4.5, 4, 2.5, 4, '#c0342c');
  g.dot(ci, cj, 92, 4, 3, 5, 3.5, '#b8342c');
  g.dot(ci, cj, 92, 4, 3, 2, 1.5, '#2a3f74');
  g.turn(ci, cj, 95, 46, () => 4, w, (az, v) => roll(az, v, 0, 7) ?? (v > 38 && (az * 36) % 1 < 0.2 ? '#d0cec6' : v % 23 < 0.6 ? '#c9c7c0' : null));
  g.turn(ci, cj, 141, 11, (v) => 4 - (v / 11) * 1.3, w, (az, v) => roll(az, v, 0, 11));
  g.turn(ci, cj, 152, 28, () => 2.7, w, (az, v) => (v > 24 ? '#2a2c30' : v > 21 ? '#b8b6b0' : (az * 26) % 1 < 0.2 && v < 6 ? '#d0cec6' : null));
  g.turn(ci, cj, 180, 11, (v) => 2.7 - (v / 11) * 1.1, '#f6f4ee');
  g.turn(ci, cj, 191, 6, () => 1.6, '#c4c8ca');
  g.turn(ci, cj, 197, 6, (v) => 1.6 * (1 - v / 7), '#f0eee8');
  for (let z = 202; z < 216; z += 0.5) g.dot(ci, cj, z, -0.5, 0, 1.5, 0.5, z % 3 < 0.6 ? '#c9c7c0' : '#e8e6e0');
  g.dot(ci, cj, 219, 0, 0, 0.5, 3, '#c4c8ca');
  // swing arms
  for (const [z, l] of [[40, 0], [88, 0], [128, 0], [168, 1.2], [194, 2.2]]) {
    const e = ci - 3.6 + l;
    g.wallY(21, i0 + s, e, z, z + 5, (u, v) => (v < z + 1 || v > z + 4.2 || Math.abs(((u - i0) % 2) - (v - z) / 2.5) < 0.24 ? shade(red, 0.95) : '#6a3028'));
    g.floor(i0 + s, 19.4, z + 5, e - i0 - s, 1.6, '#c4685c');
  }
  // venting oxygen, tanks and service vehicles
  for (let k = 0; k < 60; k++) { const n = h2(k, 3); g.dot(ci, cj, 60 + (n % 90), 8 + ((n >> 8) % 9), 0, 2.5, 1.5, 'rgba(255,255,255,0.4)'); }
  g.ball(46.5, 10, 9, 3.4, '#ece8de', (_a, v) => (Math.abs(v - 8.3) < 0.5 ? '#b0aca4' : null));
  for (let k = 0; k < 4; k++) g.rod([44 + k * 1.7, 12.4, 0], [44 + k * 1.7, 12.4, 6], '#8a8e92', 0.5);
  g.solid(8, 45, 1, 9, 3, 5, { top: '#f0eee8', left: (u, v) => (v > 3.4 && u > 14 ? '#4a5a66' : v < 2 ? '#1c1d20' : '#d0cec8'), right: '#a9c0c8' });
  g.crowd(18, 41, 28, 7, 9, 224, 0);
  g.solid(36, 41, 0, 13, 1, 9, { top: '#2a2c30', left: letters('USA 11', 13, 9, '#1f2226', '#ffb84a'), right: '#3a3e42' });
});
const alamo = (): LandmarkSprite => scene(K, K, 2, 2, (g) => {
  const c = '#d8bf94';
  g.floor(0, 0, 0, K, K, (u, v) => (v > 32 ? (Math.abs(u - 24) < 6 ? setts('#c9b392', 2, 1.6)(u, v) : lawn()(u, v)) : setts('#c4ae8c', 2, 1.6)(u, v)));
  const st = (k: number, s: number) => rubble(shade(c, k), s, 3);
  g.tree(5, 6, 0, 8, '#5a7f3c');
  // long barrack and convento arches at the side
  g.solid(2, 12, 0, 12, 9, 20, { top: '#b8a27c', left: (u, v) => (inArch(u, v, 4, 7, 9, 5) || inArch(u, v, 9, 12, 9, 5) ? '#4a3a28' : st(LEFT, 3)(u, v)), right: st(RIGHT, 4) });
  // church: nave with barrel roof behind the famous curved gable
  g.solid(14, 4, 0, 24, 22, 34, { top: '#b0a084', left: st(LEFT, 5), right: (u, v) => (v > 14 && v < 22 && (u % 7) > 3 && (u % 7) < 4.4 ? '#4a3a28' : st(RIGHT, 6)(u, v)) });
  g.gableY(16, 4, 34, 20, 21, 7, '#8f8a7c', { tile: 'metal' });
  const top = (x: number) => { const a = Math.abs(x); return a < 5 ? 58 - 4 * (a / 5) ** 2 : a < 6.4 ? 54 - (a - 5) * 8 : 42; };
  const carved = shade(c, 0.95);
  const fc = (u: number, v: number): string | null => {
    const x = u - 26;
    const a = Math.abs(x);
    const h = top(x);
    if (v > h) return null;
    if (v > h - 1.6) return shade(c, 0.98);
    if (inArch(u, v, 24, 28, 15, 6)) return a < 0.14 ? '#2a1c12' : Math.floor(v / 4) % 2 && a > 1.3 ? '#4a3220' : '#5a3e28';
    if (inArch(u, v, 24, 28, 15, 6, 0.8)) return carved;
    // twisted columns and shell niches either side of the door
    for (const p of [3.6, 7.4]) if (Math.abs(a - p) < 0.55 && v > 3 && v < 27) return Math.floor(v * 0.8 + u * 3) % 2 ? carved : shade(c, 0.62);
    if (Math.abs(a - 5.5) < 1 && ((v > 5 && v < 14 + (1 - Math.abs(a - 5.5)) * 3) || (v > 18 && v < 25))) return Math.abs(a - 5.5) > 0.8 ? carved : shade(c, 0.5);
    if (Math.abs(v - 28) < 1) return carved;
    if (a < 1.5 && v > 33 && v < 44) return a > 1.2 || v > 43 || v < 34 ? carved : '#4a3a28';
    if (Math.abs(a - 5) < 0.9 && v > 33 && v < 40) return '#4a3a28';
    return st(0.8, 7)(u, v);
  };
  for (let q = 1.8; q > 0; q -= 0.4) g.wallY(26 + 1.9 - q, 13, 39, 0, 60, (u, v) => (v < top(u - 26) ? shade(c, 1.02) : null));
  g.wallY(28, 13, 39, 0, 60, fc);
  g.wallX(39, 26, 28, 0, 42, st(RIGHT, 9));
  for (const [i, j] of [[44, 7], [47, 18]]) g.tree(i, j, 0, 8, '#5a7f3c');
  g.solid(40, 24, 0, 11, 2, 11, { top: shade(c, 1.05), left: st(LEFT, 11), right: st(RIGHT, 12) });
  for (const [i, j, r] of [[5, 38, 2.4], [43, 38, 2.4]]) g.bushes(i, j, 6, 4, 0, 16, '#8aa06a', r);
  g.tree(44, 32, 0, 7.5, '#4f7a38');
  // cannon on the forecourt
  g.turn(11, 34, 0, 5, () => 1.2, '#5a4430');
  g.rod([10, 34, 4], [15, 35, 6], '#2a2c2e', 2);
}, (g, f) => {
  flag(g, 41, 30, 0, 66, f, 17, 11, (x, y) => (x < 0.33 ? (Math.hypot((x - 0.165) * 3.4, (y - 0.5) * 2.2) < 0.2 || (Math.hypot((x - 0.165) * 3.4, (y - 0.5) * 2.2) < 0.44 && Math.cos(5 * Math.atan2(x - 0.165, (0.5 - y) * 0.65)) > 0.55) ? '#ffffff' : '#25397a') : y < 0.5 ? '#f2f0ea' : '#c0282e'));
  g.crowd(14, 32, 24, 16, 17, 225, 0, f);
});
const KEEPS: Record<string, () => LandmarkSprite> = { kizilkule, whiteTower, pisa, belem, spiral: malwiya, djenne, potala, genbaku, hawa, qutub, kalyan, kalta, rocket, alamo };
export const keep = (p: Params): LandmarkSprite => (KEEPS[String(p.style ?? '')] ?? whiteTower)();

// ---------------------------------------------------------------- Hollywood

export const sign = (): LandmarkSprite => {
  const S = 128;
  const zf = (i: number, j: number) => {
    const t = Math.max(0, 1 - j / 58);
    return Math.max(0, 118 * t ** 1.25 * (0.72 + 0.28 * Math.sin(i / 25 + 0.4)) + noise(i / 9, j / 7, 5) * 12 * t ** 0.5 + noise(i / 3.4, j / 3, 7) * 4 * t ** 0.4 - 7 * Math.max(0, Math.sin(i / 6.4 + j / 14)) ** 3 * t ** 0.3);
  };
  return scene(S, 60, 2, 1, (g) => {
    // chaparral on Mount Lee: dry gullies, fire roads, scrub thicker in the folds
    g.terrain(0, 0, S, 60, zf, (i, j, z, s) => {
      const n = h2(Math.floor(i * 1.6), Math.floor(j * 1.6), 3) % 10;
      const road = Math.abs(z - 34 - 8 * Math.sin(i / 19)) < 1.3 && s < 0.72;
      if (road) return '#d8c096';
      const m = noise(i / 5, j / 4, 9);
      if (s > 0.86) return n < 5 ? '#a88a5e' : '#94784e';
      return m > 0.16 ? (n < 4 ? '#5f7440' : '#6f8248') : n < 3 ? '#8a8a50' : n < 7 ? '#b39a62' : '#a08c56';
    });
    g.wallX(S, 0, 60, 0, 130, (u, v) => (v < zf(S, u) ? strata('#a88a5e', 3, 6)(u, v) : null));
    // radio mast and its hut on the crest
    const [ti, tj] = [84, 2];
    const tz = zf(ti, tj);
    g.solid(ti - 4, tj - 1, tz - 2, 6, 3, 8, { top: '#c4beb0', left: '#8f897c', right: '#b0aa9c' });
    for (let y = 0; y < 62; y += 0.5) {
      const w = 5 * (1 - y / 70);
      const x = (y / 5) % 1;
      const c = Math.floor(y / 9) % 2 ? '#e4e0d8' : '#c8463c';
      g.dot(ti + 1, tj + 1, tz + y, -w, 0, 0.5, 0.5, shade(c, 0.8));
      g.dot(ti + 1, tj + 1, tz + y, w, 0, 0.5, 0.5, c);
      g.dot(ti + 1, tj + 1, tz + y, -w + 2 * w * x, 0, 1, 0.5, c);
      g.dot(ti + 1, tj + 1, tz + y, w - 2 * w * x, 0, 1, 0.5, c);
    }
    for (const [y, d] of [[24, -4], [38, 2.5]]) g.dot(ti + 1, tj + 1, tz + y, d, -2, 3, 4, '#eceae4');
    // letters 45 ft high on steel frames, each standing at its own level on the slope
    const word = 'HOLLYWOOD';
    const W = 9.4;
    const H = 34;
    const lift = [0, 2, 1, 0, 3, 1, 2, 1, 0];
    for (let k = 0; k < 9; k++) {
      const i = 20 + k * 10.6;
      const j = 17 + (k % 2) * 0.6;
      const z = Math.max(zf(i, j), zf(i + W, j), zf(i + W / 2, j)) + 3 + lift[k];
      const ch = word[k];
      const on = (u: number, v: number): boolean => {
        const x = u / W;
        const y = v / H;
        const b = 0.24;
        const h = 0.17;
        switch (ch) {
          case 'H': return x < b || x > 1 - b || Math.abs(y - 0.5) < h / 2;
          case 'L': return x < b || y < h;
          case 'O': return Math.hypot((x - 0.5) * 2, (y - 0.5) * 2) < 1 && Math.hypot((x - 0.5) / (0.5 - b), (y - 0.5) / (0.5 - h)) > 1;
          case 'D': return x < b || (Math.hypot(x, (y - 0.5) * 2) < 1 && Math.hypot(x / (1 - b), (y - 0.5) / (0.5 - h)) > 1);
          case 'Y': return y < 0.46 ? Math.abs(x - 0.5) < b / 2 : Math.abs(Math.abs(x - 0.5) - (y - 0.46) * 0.72) < b * 0.62 && x > 0 && x < 1;
          default: return x < b * 0.8 || x > 1 - b * 0.8 || (y < 0.62 && Math.abs(Math.abs(x - 0.5) - (0.62 - y) * 0.52) < b * 0.42);
        }
      };
      for (const p of [0.8, W / 2, W - 0.8]) {
        g.rod([i + p, j, zf(i + p, j) - 1], [i + p, j, z + H * 0.5], '#5a564c', 0.5);
        g.rod([i + p, j - 2.6, zf(i + p, j - 2.6)], [i + p, j, z + H * 0.75], '#6a665a', 0.5);
      }
      g.wallY(j - 0.4, i, i + W, z, z + H, (u, v) => (on(u - i, v - z) ? '#a8a8a2' : null));
      g.wallY(j, i, i + W, z, z + H, (u, v) => (on(u - i, v - z) ? ((v - z) % 5.6 < 0.5 ? '#d8d8d2' : (u - i) % 2.4 < 0.2 ? '#e4e4de' : '#fbfbf7') : null));
    }
    // scrub, then the villas of Beachwood Canyon under palms
    const B: [number, number, number][] = [];
    for (let k = 0; k < 230; k++) { const n = h2(k, 57); B.push([1 + (n % 1260) / 10, 4 + ((n >>> 11) % 540) / 10, n >>> 21]); }
    B.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
    for (const [i, j, n] of B) {
      if (j > 13 && j < 22) continue;
      if (j > 44 && n % 3 === 0) {
        const z = zf(i, j);
        const w = 4 + (n % 3);
        const c = pick(['#f0e6d2', '#e4c8a4', '#f4f0e6', '#d8b494'], n);
        g.solid(i, j, z - 2, w, 3.4, 8, { top: c, left: (u, v) => (Math.abs(((u - i) % 1.8) - 0.9) < 0.45 && v > z + 1.4 && v < z + 4.4 ? '#4a5a64' : shade(c, 0.8)), right: c });
        g.gableX(i, j, z + 6, w, 3.4, 2.4, '#b0623e', { gable: c });
        if (n % 2) g.palm(i + w + 1, j + 2, z, 18 + (n % 7));
      } else g.tree(i, j, zf(i, j), 1.6 + (n % 3) * 0.5, pick(['#5a7038', '#6f8248', '#4a6434', '#7a8448'], n));
    }
  }, (g, f) => {
    const z = zf(84, 2) + 62;
    g.dot(85, 3, z, -1, -1, 2, 2, f ? '#ff5a4a' : '#8a2018');
    for (let k = 0; k < 3; k++) g.dot(30 + k * 28 + f, 8, 150 + k * 9, 0, 0, 3, 0.5, '#2a2c2e');
  });
};
