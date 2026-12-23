/**
 * Famous streets, bazaars and crossings: real facades along the back, the traffic, trams, boats and
 * crowds that make each place known in front of them. The unmoving part of a sprite is drawn once.
 */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { h2 } from '../raster';
import {
  LEFT, RIGHT, ashlar, brick, curtain, front, letters, masonry, noise, pick, plain, planks, plaster, rocky, roofTop, rubble, scene, shade, tiles,
  type Brush, type Front, type Paint, type Win,
} from './urban-kit';

const CLOTH = ['#b8443a', '#3a78a8', '#4a8a58', '#d99a3a', '#7d5a94', '#3a4048', '#e4e2dc', '#c06a34'];
const A = 128;

// ---------------------------------------------------------------- shared street furniture

interface Block {
  i: number;
  j: number;
  w: number;
  d: number;
  h: number;
  z?: number;
  wall: string;
  mat?: 'plaster' | 'stone' | 'brick' | 'board';
  win?: Win;
  shop?: string;
  sign?: [string, string, string];
  ground?: number;
  cornice?: string;
  band?: string;
  roof?: 'flat' | 'mansard' | 'pitch' | 'none';
  roofC?: string;
  /** Flat roof of an old town: no tanks or plant. */
  bare?: boolean;
  iron?: string;
  seed: number;
  /** Hidden by the next house: skip the side wall. */
  blind?: boolean;
}
/** One town building with its shop, storeys, balconies and roof. */
export function block(g: Brush, o: Block) {
  const z = o.z ?? 0;
  const top = z + o.h;
  const mat = (k: number, s: number): Paint => {
    const c = shade(o.wall, k);
    return o.mat === 'brick' ? brick(c, s) : o.mat === 'stone' ? ashlar(c, s, 3, 1.8) : o.mat === 'board' ? planks(c, s, false, 1.5) : plaster(c, s);
  };
  const w: Win = { h: 6, w: 0.5, pitch: 2.4, floor: 9, sill: 2, glass: '#46525c', frame: '#efe8da', bars: true, ...o.win };
  const gr = o.ground ?? (o.shop ? 10 : 0);
  const fr: Front = { ...w, wall: mat(LEFT, o.seed), u0: o.i, u1: o.i + o.w, z0: z, z1: top, ground: gr, seed: o.seed, shop: o.shop ? { c: o.shop, glass: '#56666e' } : undefined, cornice: o.cornice && shade(o.cornice, 0.86), band: o.band && shade(o.band, 0.84), frame: w.frame && shade(w.frame, 0.9) };
  g.wallY(o.j + o.d, o.i, o.i + o.w, z, top, front(fr));
  if (!o.blind) g.wallX(o.i + o.w, o.j, o.j + o.d, z, top, front({ ...fr, wall: mat(RIGHT, o.seed + 1), u0: o.j, u1: o.j + o.d, pitch: (w.pitch ?? 2.4) * 1.6, shop: undefined, frame: w.frame, cornice: o.cornice, band: o.band }));
  g.floor(o.i, o.j, top, o.w, o.d, o.bare ? shade(o.wall, 1.04) : o.roof === 'flat' || !o.roof ? '#a8a296' : o.wall);
  if (o.cornice) g.solid(o.i, o.j + o.d, top - 1.8, o.w, 0.6, 1.2, plain(o.cornice));
  if (o.iron) for (let k = z + gr + 1.4; k + (w.floor ?? 9) <= top; k += w.floor ?? 9) if (h2(o.seed, Math.round(k)) % 3) g.balconyY(o.i + 1, o.j + o.d, k, o.w - 2, o.iron, 'iron', 0.9);
  if (o.shop) {
    if (o.sign) g.signY(o.i + 0.6, o.j + o.d + 0.05, z + gr - 2.6, o.w - 1.2, 3.6, o.sign[0], o.sign[1], o.sign[2]);
    // striped awning on some of the shops
    if (o.seed % 3 === 0) {
      const c = pick(['#a83c34', '#3f6a5a', '#35506e', '#b98a3a'], o.seed >> 2);
      g.plane([o.i + 0.8, o.j + o.d, z + gr - 2.6], [o.w - 1.6, 0, 0], [0, 1.8, -2.4], o.w - 1.6, 4, (u, v) => (v > 3.4 ? shade(c, 0.7) : u % 1.2 < 0.6 ? c : '#efe8da'));
    }
  }
  if (o.roof === 'mansard') {
    const c = o.roofC ?? '#5a626a';
    const t = tiles(shade(c, 0.86), 'slate', o.seed);
    g.plane([o.i, o.j + o.d - 2, top + 9], [o.w, 0, 0], [0, 2, -9], o.w, 9, (u, v) => {
      const s = ((u / o.w) * Math.max(1, Math.round(o.w / 3.4))) % 1;
      return Math.abs(s - 0.5) < 0.2 && v > 2 && v < 8 ? (Math.abs(s - 0.5) < 0.12 && v > 3 ? '#46525c' : '#e4dccb') : v < 0.8 ? shade(c, 1.2) : t(u, v);
    });
    if (!o.blind) g.wallX(o.i + o.w, o.j, o.j + o.d, top, top + 9, (u, v) => (u < o.j + o.d - ((v - top) / 9) * 2 ? mat(RIGHT, o.seed)(u, v) : null));
    g.floor(o.i, o.j, top + 9, o.w, o.d - 2, '#8a8f92');
    g.solid(o.i + o.w * 0.7, o.j + o.d * 0.4, top + 9, 1.4, 2.4, 6, { top: '#5a3a2c', left: brick('#8a5a46', 2), right: brick('#a87058', 3) });
  } else if (o.roof === 'pitch') g.gableX(o.i, o.j, top, o.w, o.d, o.d * 0.4, o.roofC ?? '#a5532f', { gable: mat(RIGHT, o.seed + 1), seed: o.seed });
  else if (o.roof !== 'none') roofTop(g, o.i, o.j, top, o.w, o.d, shade(o.wall, 0.98), o.seed, o.bare);
}
/** Terrace of buildings i0..i1 made by `make`; returns what was built. */
export function terrace(g: Brush, i0: number, i1: number, w0: number, wv: number, seed: number, make: (i: number, w: number, hv: number, k: number) => Block | null): Block[] {
  const l: Block[] = [];
  let i = i0;
  for (let k = 0; i < i1 - 0.5; k++) {
    const hv = h2(k, seed, 5);
    let w = w0 + ((hv % 100) / 100) * wv;
    if (i + w > i1 - w0 * 0.6) w = i1 - i;
    const o = make(i, w, hv >>> 7, k);
    if (o) l.push(o);
    i += w;
  }
  l.forEach((o, k) => {
    const n = l[k + 1];
    block(g, { ...o, blind: !!n && n.i - o.i - o.w < 0.1 && n.h + (n.z ?? 0) >= o.h + (o.z ?? 0) && n.d + n.j >= o.d + o.j && n.j <= o.j });
  });
  return l;
}
/** Asphalt with patches, kerb lines and lane dashes; or setts. */
export const asphalt = (c = '#55565a', dash = 0, dashC = '#e6e0cc', j0 = 0): Paint => {
  const t = [shade(c, 0.93), c, c, shade(c, 1.06)];
  return (i, j) => (dash && Math.abs(j - j0 - dash) < 0.2 && i % 6 < 3 ? dashC : t[h2(Math.floor(i / 2.5), Math.floor(j / 2), 3) % 4]);
};
export const setts = (c: string, a = 1.2, b = 0.8): Paint => {
  const t = [0.86, 0.94, 1, 1.05, 0.98].map((f) => shade(c, f));
  const gap = shade(c, 0.72);
  return (i, j) => {
    const r = Math.floor(j / b);
    const s = i / a + (r % 2) * 0.5;
    return j - r * b < 0.2 || (s - Math.floor(s)) * a < 0.2 ? gap : t[h2(Math.floor(s), r, 7) % 5];
  };
};
const slabs = (c = '#b5aea0') => setts(c, 3, 2.4);
/** Rails with polished heads. */
function rails(g: Brush, j: number, z = 0.6, i1 = A) {
  for (const jj of [j, j + 3.2]) {
    g.rod([0, jj, z], [i1, jj, z], '#4a4c50', 1);
    g.rod([0, jj, z + 0.5], [i1, jj, z + 0.5], '#b8bcc0', 0.5);
  }
}
/** Old four-wheel tram: panelled body, sash windows, clerestory roof, trolley pole. */
function tram(g: Brush, i: number, j: number, len: number, c: string, top: string, z = 0, o: { pole?: boolean; name?: string; dz?: number } = {}) {
  const dz = o.dz ?? 0;
  const at = (u: number) => z - (u - i) * dz;
  const w = 4;
  // sheared along the slope when the street climbs
  const face: Paint = (u, v) => {
    const du = u - i;
    if (v < 1.4) return Math.min(Math.abs(du - len * 0.25), Math.abs(du - len * 0.75)) < 1 ? '#1c1d20' : '#33363a';
    if (v < 2) return '#26282b';
    if (v > 14) return shade(top, 0.8);
    if (v > 7.5 && v < 13) return du % 2.1 < 0.45 ? shade(top, 0.84) : v > 11.4 ? '#a9bfc8' : (du % 2.1) + v * 0.08 > 1.9 ? '#8fa9b5' : '#4f6470';
    if (Math.abs(v - 6.6) < 0.4 || Math.abs(v - 3) < 0.3) return shade('#d9b45a', 0.9);
    return du % 4.2 < 0.25 ? shade(c, 0.6) : shade(c, 0.78);
  };
  const end: Paint = (u, v) => {
    const du = u - j;
    if (v < 2) return '#33363a';
    if (v > 14) return top;
    if (v > 7.5 && v < 13) return Math.abs((du % 1.33) - 0.1) < 0.16 ? top : v + du > 13 ? '#b9d2db' : '#7f98a4';
    if (Math.hypot((du - 2) * 2, v - 5) < 1.1) return '#fff3c4';
    return c;
  };
  g.plane([i, j + w, at(i)], [len, 0, -len * dz], [0, 0, 15], len, 15, (u, v) => face(u + i, v));
  g.plane([i + len, j, at(i + len)], [0, w, 0], [0, 0, 15], w, 15, (u, v) => end(u + j, v));
  g.plane([i - 0.4, j - 0.2, at(i) + 15], [len + 0.8, 0, -(len + 0.8) * dz], [0, w + 0.4, 0], len + 0.8, w + 0.4, (_u, v) => (v > 1.2 && v < 3.2 ? shade(top, 1.05) : shade(top, 0.92)));
  g.plane([i + 1, j + 3, at(i + 1) + 15], [len - 2, 0, -(len - 2) * dz], [0, 0, 1.6], len - 2, 1.6, (u) => (u % 1.4 < 0.8 ? '#6f8590' : shade(top, 0.75)));
  if (o.pole !== false) g.rod([i + len * 0.5, j + 2, at(i + len / 2) + 16], [i + len * 0.2, j + 2, at(i) + 24], '#2a2c2e', 0.5);
  if (o.name) g.signY(i + len * 0.28, j + w + 0.05, at(i + len / 2) + 13, len * 0.44, 3, '#26282b', o.name, '#f0e6c8');
}
const blinkC = (k: number, f: number) => ((k + f) % 3 === 0 ? 0.62 : 1);
const NEON = ['#ff4fa8', '#46dcf0', '#ffe14a', '#ff6a3d', '#7de85a', '#a874ff'];
/** Lit vertical blade sign. */
function blade(g: Brush, i: number, j: number, z: number, h: number, c: string, f: number, k: number) {
  const on = shade(c, blinkC(k, f));
  g.solid(i, j, z, 0.8, 2.6, h, { top: '#2a2a2e', left: '#2a2a2e', right: (u, v) => (u - j < 0.3 || u - j > 2.3 || v < z + 0.6 || v > z + h - 0.6 ? shade(on, 1.3) : Math.floor(v - z) % 4 < 2.6 && Math.abs(u - j - 1.3) < 0.7 && h2(Math.floor((u - j) * 4), Math.floor(v), k) % 5 < 3 ? '#fffdf0' : shade(on, 0.7)) });
}
/** Lit advertising screen: `k` picks the picture. Bezel included. */
function advert(k: number, w: number, h: number, f: number, word = ''): Paint {
  const c = NEON[(k * 5 + 1) % 6];
  const d = pick(['#14202e', '#7a1626', '#0f3a5a', '#2a1440', '#e9e4da', '#123a2a'], k);
  const kind = (k + (f >> 1)) % 6;
  const text = word && (kind < 2 || kind === 4) ? letters(word, w * 0.86, Math.min(h * 0.4, 12), () => null, kind === 4 ? '#b0201a' : '#ffffff') : null;
  return (u, v) => {
    const s = u / w;
    const t = v / h;
    if (u < 0.25 || u > w - 0.25 || v < 0.6 || v > h - 0.6) return '#1a1b1f';
    if (text) {
      const q = text(u - w * 0.07, v - h * 0.12);
      if (q) return q;
    }
    switch (kind) {
      case 0: { // a face in profile light
        const r = Math.hypot((s - 0.55) * 1.4, (t - 0.62) * 1.5);
        return r < 0.3 ? (s > 0.6 ? '#f0c8a4' : s > 0.45 ? '#c98f6a' : '#7a4a3a') : r < 0.4 && t > 0.55 ? '#2a1a18' : t < 0.3 && Math.abs(s - 0.55) < 0.34 ? shade(c, 0.8) : shade(d, 1 + t * 0.3);
      }
      case 1: // sweeping light
        return Math.sin(s * 7 + t * 5 + f) > 0.4 ? c : Math.sin(s * 7 + t * 5 + f) > 0 ? shade(c, 0.7) : d;
      case 2: { // a bottle
        const x = Math.abs(s - 0.5);
        const bw = t < 0.55 ? 0.17 : t < 0.7 ? 0.17 - (t - 0.55) * 0.7 : 0.065;
        return t > 0.08 && t < 0.92 && x < bw ? (t > 0.2 && t < 0.42 ? '#f6f1e4' : s > 0.54 ? '#d85a4a' : '#8a1a1a') : shade('#c9302c', 1 + 0.25 * Math.sin(s * 9));
      }
      case 3: // city at dusk
        return t < 0.2 + (h2(Math.floor(s * 9), k) % 40) / 100 ? (h2(Math.floor(u * 2), Math.floor(v), k) % 3 ? '#1a2234' : '#ffd97a') : ['#ff9a5a', '#e8648a', '#7a4a9a'][Math.min(2, Math.floor((t - 0.2) * 3.6))] ?? '#7a4a9a';
      case 4: // white board, coloured disc
        return Math.hypot((s - 0.5) * w * 2, (t - 0.68) * h) < Math.min(w, h) * 0.34 ? c : '#efece4';
      default: // equaliser
        return t < 0.15 + 0.7 * Math.abs(Math.sin(Math.floor(s * 12) * 1.7 + f)) && (s * 12) % 1 > 0.25 ? (t > 0.6 ? '#ffe14a' : c) : d;
    }
  };
}
export const flag = (g: Brush, i: number, j: number, z: number, h: number) => {
  g.rod([i, j, z], [i, j, z + h], '#c9cdd0', 1);
  g.dot(i, j, z + h, 1, 0, 15, 10, '#d4202a');
  g.dot(i, j, z + h, 1, 9, 15, 1, '#a3161e');
  for (let x = 0; x < 6; x += 0.5) for (let y = 0; y < 6; y += 0.5) if (Math.hypot(x - 3, y - 3) < 2.6 && Math.hypot(x - 3.9, y - 3) >= 2.1) g.dot(i, j, z + h, 3 + x, 2 + y, 0.5, 0.5, '#ffffff');
  g.dot(i, j, z + h, 10, 4.5, 2, 1, '#ffffff');
  g.dot(i, j, z + h, 10.5, 4, 1, 2, '#ffffff');
};

// ---------------------------------------------------------------- streets

const STREETS: Record<string, () => LandmarkSprite> = {
  istiklal: () =>
    scene(A, 84, 4, 3, (g) => {
      const walls = ['#e4d8c0', '#d8c4a2', '#dcc0b2', '#cfc6b2', '#c4ae90', '#e6dfd0', '#b9a68c'];
      terrace(g, 0, A, 11, 4, 21, (i, w, hv, k) => {
        if (i < 62 && i + w > 46) return null;
        return { i, j: 4, w, d: 26, h: 50 + (hv % 24), wall: pick(walls, hv >> 4), mat: hv % 3 ? 'plaster' : 'stone', shop: pick(['#3a4a44', '#5a2a24', '#2f3f52', '#4a3a2c'], hv >> 5), sign: [pick(['#7a2a24', '#23364a', '#1f5a4a', '#4a2f5a', '#2a2a2c'], hv >> 3), pick(['KAFE', 'KİTAP', 'LOKUM', 'SİMİT', 'BANKA', 'SİNEMA', 'PASAJ'], k), '#f6ecd0'], cornice: '#e9dfc8', band: hv % 2 ? '#e9dfc8' : undefined, win: { arch: hv % 4 === 0, h: 6.5, w: 0.45, pitch: 2.1 }, iron: '#2c3034', roof: hv % 2 ? 'mansard' : 'flat', seed: hv % 97 };
      });
      // St Anthony of Padua: red Venetian Gothic front set back between the blocks
      const c = '#a5563f';
      g.solid(46, 6, 0, 16, 23, 54, { top: '#8a4a38', left: (u, v) => {
        const x = Math.abs(u - 54);
        if (x < 1.9 && v < 13 - x * x * 0.9) return x < 1.5 && v < 11 - x * x ? '#3a2620' : '#efe4cc';
        if (Math.hypot(x * 2, v - 27) < 6) return Math.hypot(x * 2, v - 27) > 5 ? '#efe4cc' : Math.floor(Math.atan2(v - 27, x) * 4 + 9) % 2 ? '#3f4a66' : '#c8b88a';
        for (const o of [5.2]) if (Math.abs(x - o) < 1 && v > 8 && v < 30 - (x - o) ** 2 * 4) return Math.abs(x - o) < 0.6 && v < 28 - (x - o) ** 2 * 6 ? '#3f3a4a' : '#efe4cc';
        return Math.abs(x - 7.6) < 0.4 || Math.abs(x - 2.9) < 0.25 || Math.abs(v - 17) < 0.7 || Math.abs(v - 38) < 0.8 ? '#e4d6ba' : (Math.floor(v / 3) % 4 === 0 ? brick(shade(c, 0.95), 3) : brick(shade(c, 0.8), 3))(u, v);
      }, right: brick(c, 4) });
      g.gableY(46, 6, 54, 16, 23, 15, '#7a4a3a', { trim: '#efe4cc', over: 0.1, gable: (u, v) => (Math.hypot((u - 54) * 2, v - 59) < 2 ? '#efe4cc' : Math.floor((v - 54) / 2) % 3 === 0 ? '#efe4cc' : brick(shade(c, 0.8), 5)(u, v)) });
      for (const i of [46, 60.6]) g.spire(i, 27.6, 54, 1.6, 16, () => shade(c, 0.8), () => '#d8c8a8');
      g.floor(0, 30, 0.5, A, 6, slabs('#aaa294'));
      g.floor(0, 36, 0.5, A, 27, setts('#8f897e', 1.4, 1));
      rails(g, 46);
      g.floor(0, 63, 0.5, A, 21, slabs('#a59d8f'));
      for (let i = 9; i < A; i += 22) g.lampPost(i, 34, 0.5, 24);
      for (const i of [18, 56, 96]) {
        // planters with young trees and a chestnut cart
        g.solid(i, 68, 0.5, 3, 3, 2.6, masonry('#a39c8e', 3, 1.5, 1));
        g.tree(i + 1.5, 69.5, 3, 5.5, '#5f8c46');
      }
      g.solid(74, 66, 2, 5, 3, 4, plain('#a83a30'));
      g.solid(73.4, 65.4, 13, 6.2, 4.2, 1, { top: (u) => (u % 1.6 < 0.8 ? '#c0342c' : '#f0e8d8'), left: '#8a2a24', right: '#b8362e' });
      for (const [u, v] of [[74, 69], [79, 69], [79, 66]]) g.rod([u, v, 6], [u, v, 13], '#5a4a3a', 0.5);
      flag(g, 120, 72, 0, 44);
    }, (g, f) => {
      g.crowd(0, 34, A, 10, 36, 11, 0.5, f);
      tram(g, 38 + f * 3, 45.6, 21, '#b0342a', '#ece2cc', 0.5, { name: 'TÜNEL TAKSİM' });
      g.crowd(0, 52, A, 12, 44, 12, 0.5, f);
    }),
  lisbon: () => {
    const zi = (i: number) => (A - i) * 0.42;
    const slope = (g: Brush, j: number, b: number, dz: number, c: Paint) => g.plane([0, j, zi(0) + dz], [A, 0, -A * 0.42], [0, b, 0], A, b, (u, v) => c(u, v + j));
    return scene(A, 84, 4, 3, (g) => {
      const walls = ['#e4c35e', '#efe8d8', '#d98a78', '#8fb0c0', '#c9d3b4', '#dfa77c', '#e8dcc0'];
      terrace(g, 0, A, 7, 2, 33, (i, w, hv) => {
        const tile = hv % 3 === 0;
        return { i, j: 4, w, d: 25, z: zi(i + w) - 1, h: 34 + (hv % 14), wall: tile ? pick(['#9db6c8', '#a9c0a4', '#c4c8a8'], hv) : pick(walls, hv >> 4), mat: tile ? 'brick' : 'plaster', win: { h: 7, w: 0.45, pitch: 2.2, floor: 10, sill: 1 }, iron: '#2f3a38', roof: 'pitch', roofC: '#b0603c', seed: hv % 97, cornice: '#ece2ce' };
      });
      // the embankment under the climbing street
      g.wallY(66, 0, A, 0, zi(0) + 1, (u, v) => (v < zi(u) ? rubble('#8f887a', 4)(u, v) : null));
      slope(g, 29, 5, 0.6, slabs('#c9c2b2'));
      slope(g, 34, 26, 0.3, setts('#7f7a72', 1.1, 0.8));
      slope(g, 60, 6, 0.6, (u, v) => (Math.sin(u * 0.9 + Math.sin(v * 1.6) * 1.2) > 0.75 ? '#4f4e4c' : setts('#d0c9ba', 1, 1)(u, v)));
      for (const jj of [40, 43.2]) {
        g.rod([0, jj, zi(0) + 0.8], [A, jj, 0.8], '#46484c', 1);
        g.rod([0, jj, zi(0) + 1.3], [A, jj, 1.3], '#c0c4c8', 0.5);
      }
      g.rod([0, 42, zi(0) + 27], [A, 42, 27], '#2a2c2e', 0.5);
      for (let i = 10; i < A; i += 28) {
        g.lampPost(i, 32, zi(i), 20);
        g.rod([i, 61, zi(i)], [i, 61, zi(i) + 28], '#3a4a44', 1);
        g.rod([i, 61, zi(i) + 28], [i, 42, zi(i) + 27], '#3a4a44', 0.5);
      }
      // the square below: mosaic paving, jacarandas, a kiosk
      g.floor(0, 66, 0.4, A, 18, (u, v) => (Math.sin(u / 1.6 + Math.sin(v / 1.4) * 1.5) > 0.6 ? '#55534f' : setts('#d6cfc0', 1, 1)(u, v)));
      for (let k = 0; k < 7; k++) g.tree(8 + k * 19, 71 + (k % 2) * 4, 0, 6.5, k % 2 ? '#8f78b8' : '#6a9a4e');
      g.solid(60, 76, 0, 5, 5, 11, { top: '#3a6a5a', left: (u, v) => (v > 4 && v < 9 ? '#d9c89a' : '#2f5a4c'), right: (u, v) => (v > 4 && v < 9 ? '#efe0b0' : '#3f7462') });
      g.spire(59, 75, 11, 7, 6, () => '#2a4f44', () => '#44806c');
    }, (g, f) => {
      const ti = 34 + f * 5;
      tram(g, ti, 39.4, 15, '#e0ad2c', '#efe8d6', zi(ti) + 0.8, { dz: 0.42, name: '28 GRAÇA' });
      g.crowd(0, 74, A, 8, 18, 21, 0.4, f);
    });
  },
  pub: () =>
    scene(A, 84, 2, 3, (g) => {
      const l = terrace(g, 0, A, 12, 3, 45, (i, w, hv) => (i < 82 && i + w > 44 ? null : { i, j: 6, w, d: 25, h: 36 + (hv % 12), wall: pick(['#8a4a38', '#d8b46a', '#5a7a6a', '#d9cfba', '#6a4a5a', '#46607a'], hv >> 3), mat: hv % 2 ? 'brick' : 'plaster', shop: pick(['#1f3a4a', '#2a4a34', '#5a1f24', '#3a2a1f'], hv), sign: [pick(['#1f3a4a', '#2a4a34', '#5a1f24'], hv), pick(['ALE HOUSE', 'MUSIC', 'OYSTERS', 'WHISKEY'], hv >> 2), '#e9c46a'], cornice: '#d9cfba', roof: 'pitch', roofC: '#565b62', seed: hv % 97 }));
      const e = l.filter((o) => o.i < 44).reduce((m, o) => Math.max(m, o.i + o.w), 0);
      const w = 82 - e;
      // the red corner pub: panelled front, gilt fascia, hanging baskets
      const red = '#b3271f';
      g.solid(e, 6, 0, w, 26, 42, { top: '#7d7a74', left: front({ wall: plaster(shade(red, 0.82), 3), u0: e, u1: e + w, z0: 0, z1: 42, ground: 17, floor: 11, h: 7, w: 0.6, pitch: 3.4, sill: 2.4, frame: '#efe6d2', bars: true, glass: '#48545c', cornice: '#e9dcc0' }), right: front({ wall: plaster(red, 3), u0: 6, u1: 32, z0: 0, z1: 42, ground: 17, floor: 11, h: 7, w: 0.6, pitch: 5, sill: 2.4, frame: '#fbf4e4', bars: true, glass: '#5a6870', cornice: '#efe4cc' }) });
      const shopF = (u0: number, k: number): Paint => (u, v) => {
        const s = (u - u0) % 3.8;
        if (v < 2.4) return shade('#5a1512', k);
        if (s < 0.6) return s < 0.25 ? shade('#d9a83c', k) : shade('#8a1a15', k);
        if (v > 11) return s > 0.8 ? (Math.floor(u * 2) % 2 ? shade('#c98a3a', k) : shade('#3a6a4a', k)) : shade('#8a1a15', k);
        return s > 1 && s < 3.4 && v > 3.4 ? (v > 8 ? '#f6d88a' : '#e0a850') : shade('#8a1a15', k);
      };
      g.wallY(32, e, e + w, 0, 13, shopF(e, 0.85));
      g.wallX(82, 6, 32, 0, 13, shopF(6, 1));
      g.solid(e - 0.3, 32, 13, w + 0.6, 0.8, 4.6, { top: '#7a1712', left: (u, v) => letters('THE TEMPLE BAR', w + 0.6, 4.6, '#1c1a18', '#e9bf4e')(u - e + 0.3, v - 13), right: '#2a2622' });
      g.gableX(e, 6, 42, w, 26, 9, '#565b62', { tile: 'slate', gable: plaster(red, 4) });
      g.floor(0, 31, 0.5, A, 7, slabs('#a59d90'));
      g.floor(0, 38, 0.4, A, 46, setts('#77726a', 1.3, 0.9));
      for (const i of [22, 66, 108]) g.lampPost(i, 40, 0.4, 24);
      for (let k = 0; k < 5; k++) {
        // barrels as tables
        g.turn(12 + k * 26, 47 + (k % 2) * 14, 0.4, 6, (v) => 1.3 + 0.35 * Math.sin((v / 6) * Math.PI), '#8a5a34', (_a, v) => (Math.abs(v - 1.4) < 0.4 || Math.abs(v - 4.6) < 0.4 ? '#3a3a3c' : null), '#a87a4a');
      }
    }, (g, f) => {
      for (let k = 0; k < 8; k++) {
        const u = 48 + k * 4.4;
        g.dot(u, 33.2, 21, -2, 0, 5, 2, k % 2 ? '#4f8a3c' : '#5f9a46');
        for (let q = 0; q < 7; q++) g.dot(u, 33.2, 21, -2.5 + (h2(q, k) % 6), -2 + (h2(q, k, 3) % 4), 1, 1, pick(['#d8487e', '#e8a0c0', '#c9302c', '#f0e4f0'], q + k));
      }
      g.crowd(0, 40, A, 26, 52, 31, 0.4, f);
      g.crowd(0, 70, A, 12, 16, 37, 0.4, f);
    }),
  dotonbori: () =>
    scene(A, 84, 4, 3, (g) => {
      terrace(g, 0, A, 13, 4, 55, (i, w, hv) => ({ i, j: 2, w, d: 23, h: 48 + (hv % 34), wall: pick(['#6a6f74', '#8a8478', '#55595e', '#9a938a', '#7a5f50'], hv), win: { frame: undefined, glass: '#e8cf8a', w: 0.8, h: 4, pitch: 2.4, floor: 7 }, ground: 11, shop: '#3a2a24', roof: 'flat', seed: hv % 97 }));
      g.solid(0, 25, 0, A, 6, 2, { top: slabs('#a59d90'), left: ashlar('#6f695f', 3), right: '#8a8378' });
      g.water(0, 31, A, 29, 0, '#27425e');
      g.solid(0, 60, 0, A, 24, 3, { top: slabs('#a59d90'), left: '#6f695f', right: '#8a8378' });
      for (let i = 2; i < A; i += 9) g.rod([i, 60.4, 3], [i, 60.4, 8], '#3a3e42', 0.5);
      g.rod([0, 60.4, 8], [A, 60.4, 8], '#4a4e52', 0.5);
      for (let k = 0; k < 6; k++) g.tree(6 + k * 22, 66, 3, 6, '#5a8a4a');
    }, (g, f) => {
      g.water(0, 31, A, 29, f, '#27425e');
      // the lights lie broken on the canal
      g.floor(0, 31, 0, A, 29, (u, v) => {
        const c = NEON[h2(Math.floor((u - v + 40) / 5), 3) % 6];
        const n = h2(Math.floor((u - v) / 1.5), Math.floor((u + v + f * 1.5) / 1.5), 9) % 12;
        const near = 1 - (v - 31) / 40;
        return n === 0 && near > 0.5 ? shade(c, 0.5 * near) : n < 2 ? shade(c, 0.32 * near) : null;
      });
      const words = ['KANI', 'SUSHI', 'TAKO', 'RAMEN', 'UDON', 'BAR', 'PACHI', 'YAKI'];
      for (let k = 0; k < 9; k++) {
        const i = 1.5 + k * 14;
        if (k !== 4) {
          const h = 17 + (k % 3) * 4;
          const ad = advert(k + 1, 11, h, f, words[k % 8]);
          g.wallY(25.1, i, i + 11, 16, 16 + h, (u, v) => ad(u - i, v - 16));
        }
        blade(g, i + 12, 25, 14, 26, NEON[k % 6], f, k);
        for (let q = 0; q < 6; q++) g.dot(i + 1 + q * 1.8, 25.6, 11, 0, 0, 1.5, 2.5, (q + f) % 4 ? '#e8543a' : '#a83424');
      }
      // the running man in front of his track
      const run: Paint = (u, v) => {
        const x = (u - 65) * 2;
        const y = v - 34;
        const inn = (cx: number, cy: number, rx: number, ry: number) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
        const seg = (x0: number, y0: number, x1: number, y1: number, r: number) => {
          const t = Math.max(0, Math.min(1, ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2)));
          return Math.hypot(x - x0 - t * (x1 - x0), y - y0 - t * (y1 - y0)) < r;
        };
        if (inn(0, 34, 2.4, 3)) return y > 35 ? '#2a1c16' : '#e8b48a';
        if (seg(-2, 28, -9, 36, 1.2) || seg(2, 28, 9, 36, 1.2)) return '#e8b48a';
        if (seg(0, 29, 0, 20, 3)) return Math.abs(y - 25) < 1.6 ? '#c9302c' : '#ffffff';
        if (seg(0, 19, 0, 16, 3)) return '#2f6ac0';
        if (seg(-1, 16, -4, 5, 1.3) || seg(1, 16, 6, 13, 1.4) || seg(6, 13, 2, 7, 1.2)) return '#e8b48a';
        if (y < 7) return Math.floor((x + 40) / 3) % 2 ? '#c9583a' : '#d8704a';
        return y < 17 ? '#7ab0d8' : (f + Math.floor(y / 4)) % 5 === 0 ? '#5a9ae0' : '#3f78c8';
      };
      g.wallY(25.4, 57.4, 72.6, 32, 74, (u, v) => (u < 58 || u > 72 || v < 33 || v > 73 ? '#e8eef2' : run(u, v)));
      // the giant crab over its restaurant
      const cq = [21, 26.5, 44] as const;
      for (const s of [-1, 1]) {
        for (let k = 0; k < 4; k++) {
          const a = (k - 1) * 3;
          g.rod([cq[0] + s * 2.4, cq[1], cq[2] + 1 - k], [cq[0] + s * 6, cq[1] + 0.5, cq[2] + 3 - a + (f % 2)], '#b8301f', 1.5);
          g.rod([cq[0] + s * 6, cq[1] + 0.5, cq[2] + 3 - a + (f % 2)], [cq[0] + s * 7.6, cq[1] + 0.5, cq[2] - 5 - a], '#d84a34', 1);
        }
        g.ball(cq[0] + s * 5.4, cq[1] + 1, cq[2] + 9 + ((f + (s > 0 ? 1 : 0)) % 2) * 1.5, 1.2, '#e2553c');
      }
      g.turn(cq[0], cq[1] + 1, cq[2] - 3, 7, (v) => 3.2 * Math.sqrt(Math.max(0, 1 - ((v - 3.5) / 3.5) ** 2)), '#e04a34', (az, v) => (h2(Math.floor(az * 30), Math.floor(v), 2) % 6 === 0 ? '#f08a6a' : null));
      g.crowd(0, 25, A, 5, 30, 41, 2, f);
      // Ebisu bridge with its balustrade
      g.solid(86, 30, 8, 13, 31, 2.5, { top: slabs('#b5ad9f'), left: '#7a7468', right: (_u, v) => (v > 9.8 ? '#d8d0c0' : '#a39b8c') });
      g.wallX(99, 30, 61, 0, 8, (u, v) => ((u - 45.5) ** 2 / 190 + v ** 2 / 50 > 1 ? ashlar('#948c7e', 3)(u, v) : (u - 45.5) ** 2 / 190 + v ** 2 / 50 > 0.8 ? '#5a554c' : null));
      g.crowd(87, 31, 11, 28, 22, 42, 10.5, f);
      g.wallX(99, 30, 61, 10.5, 14.5, (u, v) => (v > 13.6 || u % 1 < 0.35 ? '#c9c0b0' : null));
      const b = 26 + f * 5;
      g.hull(b, 46, 17, 3.6, 2.4, '#e8e2d4', { stripe: '#c0342c', deck: '#7a5a3c' });
      for (let k = 0; k < 6; k++) g.person(b + 2.5 + k * 2, 46, 2, pick(CLOTH, k));
      g.crowd(0, 62, A, 20, 26, 44, 3, f);
    }),
  akiba: () =>
    scene(A, 84, 4, 3, (g) => {
      terrace(g, 0, A, 14, 4, 66, (i, w, hv) => ({ i, j: 2, w, d: 26, h: 66 + (hv % 40), wall: pick(['#c4c8ca', '#9aa2a8', '#6d757c', '#d8d6d0', '#b0a89c'], hv), win: { frame: undefined, glass: '#5f7a8a', w: 1, h: 4.4, pitch: 2.5, floor: 7, sill: 1.4 }, ground: 11, shop: '#33383e', roof: 'flat', seed: hv % 97 }));
      g.solid(0, 28, 0, A, 5, 1.2, { top: slabs('#b0aa9e'), left: '#7d776c', right: '#948d80' });
      g.floor(0, 33, 0.2, A, 28, asphalt('#4c4e52', 14, '#e6e0cc', 33));
      for (let i = 100; i < 112; i += 2) g.floor(i, 33, 0.4, 1.2, 28, '#e4e0d4');
      g.solid(0, 61, 0, A, 23, 1.2, { top: slabs('#b0aa9e'), left: '#7d776c', right: '#948d80' });
      for (let i = 8; i < A; i += 24) {
        g.lampPost(i, 63, 1.2, 26);
        g.tree(i + 10, 65, 1.2, 6, '#6a9a4a');
      }
      // vending machines
      for (let k = 0; k < 4; k++) g.solid(36 + k * 3, 76, 1.2, 2.6, 2.4, 9, { top: '#e8e8e4', left: (u, v) => (v > 5 && (u * 2) % 1 > 0.4 && v % 1.6 > 0.5 ? pick(NEON, Math.floor(u * 2)) : k % 2 ? '#a83a34' : '#d8dadc'), right: k % 2 ? '#c4453e' : '#f0f0ec' });
    }, (g, f) => {
      const words = ['ANIME', 'GAMES', 'MANGA', 'RADIO', 'MAID', 'PC PARTS', 'FIGURE', 'ARCADE'];
      for (let k = 0; k < 8; k++) {
        const i = 1 + k * 16;
        const h = 24 + (k % 3) * 5;
        const ad = advert(k, 12, h, f);
        g.wallY(28.1, i, i + 12, 24, 24 + h, (u, v) => ad(u - i, v - 24));
        g.signY(i, 28.2, 13, 11.6, 8, pick(['#c0342c', '#e0a020', '#2f6ab0', '#d8487e'], k), words[k], '#ffffff');
        blade(g, i + 14.4, 28, 16, 40, NEON[(k + 2) % 6], f, k);
      }
      g.crowd(0, 28, A, 4, 26, 50, 1.2, f);
      for (let k = 0; k < 5; k++) g.car((k * 27 + f * 6) % 122, 37 + (k % 2) * 12, pick(['#e8e8e4', '#2f3338', '#a83a34', '#3a6a9a', '#d0b040'], k), 8);
      g.crowd(100, 34, 11, 26, 20, 52, 0.4, f);
      g.crowd(0, 64, A, 18, 40, 51, 1.2, f);
    }),
  floating: () => floating('damnoen'),
  hanoi: () =>
    scene(A, 84, 4, 3, (g) => {
      const walls = ['#dcb95e', '#8fb0b8', '#d9a08c', '#b0c4a0', '#cf8f58', '#e0d6bc', '#c98a78'];
      const row = (j: number, d: number, h0: number, s: number) =>
        terrace(g, 0, A, 7, 2.4, s, (i, w, hv) => ({ i, j, w, d, h: h0 + (hv % Math.round(h0 * 0.6)), wall: pick(walls, hv), win: { h: 6.5, w: 0.55, pitch: 2.4, floor: 10, sill: 1.4, frame: '#5a7a68', shutter: hv % 2 ? '#4a7462' : undefined }, iron: '#4a4a44', roof: hv % 3 ? 'flat' : 'pitch', roofC: '#8f5a44', seed: hv % 97, ground: 9, shop: pick(['#4a5a48', '#5a3a2c', '#3a4a5a'], hv) }));
      row(6, 24, 36, 71);
      g.floor(0, 30, 0, A, 26, (u, v) => (v < 34 || v > 49 ? setts('#9a9284', 1.6, 1.2)(u, v) : h2(Math.floor(u * 2), Math.floor(v * 2), 4) % 4 ? '#7a746a' : h2(Math.floor(u * 2), Math.floor(v * 2), 5) % 2 ? '#948d80' : '#5f5a52'));
      for (let i = 0; i < A; i += 2.2) g.solid(i, 37, 0, 1, 9, 0.8, plain('#6a5648'));
      rails(g, 39.4, 1);
      // tangles of cable, potted plants and washing on the balconies
      for (let k = 0; k < 6; k++) g.rod([0, 30.4, 26 + k * 0.8], [A, 30.4, 24 + k * 1.2], '#26282a', 0.5);
      for (let i = 3; i < A; i += 7) {
        g.solid(i, 31, 0, 1.4, 1.4, 1.8, plain('#a8603c'));
        g.tree(i + 0.7, 31.8, 1.4, 2.4, '#4f8a40');
      }
      row(62, 22, 13, 73);
    }, (g, f) => {
      const x0 = -40 + f * 7;
      for (let c = 0; c < 6; c++) {
        const s0 = Math.max(0, x0 + c * 25);
        const s1 = Math.min(A, x0 + c * 25 + 24);
        if (s1 - s0 < 2) continue;
        const loco = c === 5;
        g.solid(s0, 38.6, 1.6, s1 - s0, 5.2, 17, { top: (_u, v) => (Math.abs(v - 41.2) < 1.2 ? '#8a9096' : '#73797f'), left: (u, v) => (v < 4 ? '#25272a' : v > 9 && v < 14.5 && (u - x0 - c * 25) % 3 > 0.7 && !loco ? ((u + v * 0.1) % 3 > 2.2 ? '#8fa9b5' : '#3a4650') : v > 7 && v < 8.4 ? '#d8d2c4' : loco && v > 11 ? '#a83028' : v > 15 ? '#8f2a24' : '#2f4a74'), right: (u, v) => (v < 4 ? '#25272a' : v > 10 && v < 15 && Math.abs(u - 41.2) > 0.3 ? '#9fb8c4' : Math.hypot((u - 41.2) * 2, v - 7) < 1.4 ? '#fff2b8' : '#c43a30') });
      }
      for (let i = 4; i < A; i += 8) {
        g.solid(i, 54, 0, 1.6, 1.6, 2, plain(pick(['#c0443a', '#3a6aa8', '#3f8a5a'], i)));
        g.person(i + 2.6, 55, 0, pick(CLOTH, i), undefined, f * ((i / 8) % 2 ? 1 : 0));
      }
    }),
  times: () => timesSquare(),
  vegas: () =>
    scene(A, 84, 4, 3, (g) => {
      const tower = (i: number, w: number, h: number, c: string, s: number) => g.solid(i, 2, 0, w, 20, h, { top: shade(c, 0.9), left: curtain(shade(c, 0.76), s, 3, 1, shade(c, 0.6)), right: curtain(c, s + 1, 3, 1, shade(c, 0.8)) });
      tower(0, 21, 132, '#c9a04a', 3);
      tower(24, 8, 104, '#b8a68e', 4);
      tower(32, 12, 118, '#c8b8a0', 5);
      // a glass pyramid between the towers
      g.spire(46, 3, 0, 24, 66, (u, v) => (Math.abs(((u + v * 0.18) % 2) - 1) < 0.14 || v % 5 < 0.5 ? '#3a4a5a' : '#1c2632'), (u, v) => (Math.abs(((u - v * 0.18 + 99) % 2) - 1) < 0.14 || v % 5 < 0.5 ? '#56687a' : noise(u / 4, v / 14, 3) > 0.2 ? '#33465a' : '#263444'));
      tower(98, 30, 112, '#d8d2c4', 7);
      tower(110, 18, 146, '#a89478', 8);
      // half-size Eiffel
      const L = '#8f7a5c';
      for (const [sx, k] of [[-1, 0.7], [1, 1]] as const) for (let z = 0; z < 92; z += 0.5) {
        const o = 7 * Math.exp(-z / 26) + 0.4;
        g.dot(86, 14, z, sx * o * 2 - 1, 0, z < 28 ? 3 : 2, 0.5, shade(L, k * (Math.floor(z / 2) % 2 ? 0.86 : 1.04)));
        if (z > 14 && Math.floor(z / 3) % 2) g.dot(86, 14, z, -o * 2, 0, o * 4, 0.5, shade(L, 0.7));
      }
      for (const z of [14, 40]) g.solid(86 - 7 * Math.exp(-z / 26), 14 - 7 * Math.exp(-z / 26), z, 14 * Math.exp(-z / 26), 14 * Math.exp(-z / 26), 2, plain('#a89070'));
      g.solid(0, 22, 0, A, 12, 1, { top: slabs('#bdb4a2'), left: '#8a8274', right: '#a39a8a' });
      g.water(44, 24, 40, 9, 0, '#2f86b0', 1.4);
      g.floor(0, 34, 0.2, A, 34, asphalt('#4a4b50', 17, '#e0b83c', 34));
      g.solid(0, 68, 0, A, 16, 1, { top: (u, v) => (h2(Math.floor(u), Math.floor(v), 3) % 6 ? '#c9b48c' : '#b59f78'), left: '#8a7a5c', right: '#a8946e' });
      for (const i of [5, 22, 40, 100, 116]) g.palm(i, 72, 1, 30);
      for (const i of [12, 38, 92, 122]) g.palm(i, 30, 1, 24);
    }, (g, f) => {
      const crown = (i: number, w: number, z: number, h: number, word: string, k: number) => {
        const c = NEON[k % 6];
        g.signY(i, 22.2, z, w, h, (u, v) => (u < 0.4 || u > w - 0.4 || v < 0.8 || v > h - 0.8 ? ((Math.floor(u * 2) + Math.floor(v) + f) % 2 ? '#fff3b0' : '#b07a2a') : shade(c, 0.45)), word, '#fff8e0');
      };
      crown(1, 19, 116, 12, 'GOLD', 2);
      crown(33, 10, 104, 9, 'LUX', 0);
      crown(100, 9, 98, 9, 'ACE', 3);
      crown(111, 16, 130, 12, 'PALACE', 5);
      for (const [i, w, k] of [[1, 19, 1], [26, 16, 0], [99, 28, 3]]) {
        const ad = advert(k + 2, w, 15, f, pick(['SHOW', 'MAGIC', 'JACKPOT', 'LIVE'], k));
        g.wallY(22.3, i, i + w, 6, 21, (u, v) => ad(u - i, v - 6));
      }
      // the dancing fountains
      for (let k = 0; k < 13; k++) {
        const h = 9 + 13 * Math.abs(Math.sin(k * 0.8 + f * 1.3));
        for (let z = 0; z < h; z += 0.5) g.dot(47 + k * 2.8, 28, z + 1.4, -0.5 - z * 0.02 * (k % 2 ? 1 : -1), 0, 1 + (1 - z / h), 0.5, z > h - 3 ? 'rgba(255,255,255,0.7)' : z % 3 < 1 ? '#cfe8f4' : '#f4fbff');
      }
      for (let k = 0; k < 8; k++) g.car((k * 16 + f * 4) % 120, 38 + (k % 3) * 9, pick(['#e8e6e0', '#a83a34', '#2c3036', '#d8b03c', '#5a4a7a'], k), 8);
      // the welcome sign
      const s = [80, 78, 1] as const;
      for (const x of [-9, 8]) g.dot(...s, x, -26, 1.5, 26, x < 0 ? '#6a7a8a' : '#93a3b3');
      for (let y = 0; y < 27; y += 0.5) {
        const w = y < 13.5 ? 8 + y * 1.35 : 8 + (27 - y) * 1.35;
        for (let x = -w; x < w; x += 0.5) {
          const e = w - Math.abs(x);
          g.dot(...s, x, -46 + y, 0.5, 0.5, e < 1.5 ? ((Math.floor(x / 1.5) + Math.floor(y / 1.5) + f) % 2 ? '#ffd85a' : '#c0342c') : '#f4efe2');
        }
      }
      const word = letters('VEGAS', 16, 12, () => null, '#c0302a');
      for (let x = 0; x < 32; x += 0.5) for (let y = 0; y < 12; y += 0.5) if (word(x / 2 + 0.1, 12 - y - 0.2)) g.dot(...s, x - 16, -38 + y, 0.5, 0.5, '#c0302a');
      const wel = letters('WELCOME', 9, 4, () => null, '#2a5aa0');
      for (let x = 0; x < 18; x += 0.5) for (let y = 0; y < 4; y += 0.5) if (wel(x / 2 + 0.1, 4 - y - 0.2)) g.dot(...s, x - 9, -42 + y, 0.5, 0.5, '#2a5aa0');
      for (let k = 0; k < 8; k++) {
        const an = (k * Math.PI) / 4;
        for (let r = 1; r < 6; r += 0.5) g.dot(...s, Math.cos(an) * r, -52 + Math.sin(an) * r, 0.5, 0.5, (k + f) % 2 ? '#ffd85a' : '#e0502c');
      }
      g.crowd(0, 74, A, 9, 16, 77, 1, f);
    }),
  lombard: () => {
    const zj = (j: number) => 74 * Math.max(0, 1 - j / 80);
    // the brick road folds back on itself eight times inside a 48-step bed
    const wave = (j: number) => 60 + 19 * Math.sin((j / 80) * Math.PI * 8);
    const dist = (i: number, j: number) => {
      const sl = Math.abs(19 * Math.cos((j / 80) * Math.PI * 8) * ((Math.PI * 8) / 80));
      return Math.abs(i - wave(j)) / Math.sqrt(1 + sl * sl);
    };
    return scene(A, 84, 2, 3, (g) => {
      const terr = (col: (i: number, j: number) => string) => g.terrain(0, 0, A, 83, (_i, j) => zj(j), (i, j) => col(i, j));
      terr((i, j) => {
        if (i < 34 || i > 86) return i < 30 || i > 90 ? '#7d9a5a' : Math.floor(j / 0.8) % 2 ? '#b8b0a2' : '#a0988a';
        const d = dist(i, j);
        if (d < 2.3) return (Math.floor(i * 1.6) + Math.floor(j * 2)) % 3 ? '#a85a42' : '#93492f';
        if (d < 2.9) return '#d0c6b4';
        const n = h2(Math.floor(i * 1.3), Math.floor(j * 1.3), 5) % 14;
        return n < 2 ? '#c9789f' : n < 3 ? '#8f86c4' : n < 9 ? '#4f8a40' : '#3f7436';
      });
      g.wallX(A, 0, 83, 0, 76, (u, v) => (v < zj(u) ? rubble('#a39a88', 4)(u, v) : null));
      const houses = (i: number, s: number) => {
        for (let k = 0; k < 5; k++) {
          const j = 1 + k * 16;
          block(g, { i, j, w: 24, d: 13.5, z: zj(j + 13), h: 25 + (h2(k, s) % 8), wall: pick(['#e9e2d2', '#dccba0', '#a9bcc4', '#d8b0a0', '#c4ccb0'], k + s), win: { h: 6.5, w: 0.6, pitch: 3.4, floor: 10 }, cornice: '#f2ece0', roof: k % 2 ? 'pitch' : 'flat', roofC: '#8a6a58', seed: k * 7 + s });
          const f = P0(j + 13.6);
          g.tree(i + 3, j + 14.4, f, 3.6, '#4f8a40');
          g.tree(i + 20, j + 14.4, f, 3.2, '#6a9a4a');
        }
      };
      const P0 = (j: number) => zj(j);
      houses(4, 2);
      // hedges and hydrangeas stand up from the beds
      for (let j = 2; j < 80; j += 2.5) for (let i = 36; i < 86; i += 3) if (dist(i, j) > 4) g.tree(i, j, zj(j), 1.8, pick(['#4f8a40', '#c9709c', '#4a8040', '#5f9a48', '#8f86c4', '#558f44'], h2(Math.round(i), Math.round(j)) % 6));
      houses(100, 5);
    }, (g, f) => {
      for (const [k, c] of [[14, '#3a6fa0'], [36, '#c4453a'], [56, '#e4e2dc']] as const) {
        const j = k + f * 4;
        const i = wave(j);
        g.solid(i - 2.6, j - 1, zj(j) + 0.8, 5.2, 2.6, 2.4, { top: shade(c, 1.1), left: (u, v) => (v < zj(j) + 1.6 && Math.abs(Math.abs(u - i) - 1.7) < 0.6 ? '#1c1d20' : shade(c, 0.78)), right: c });
        g.solid(i - 1.4, j - 0.8, zj(j) + 3.2, 2.8, 2.2, 1.8, { top: shade(c, 1.12), left: '#46565f', right: '#8fa9b5' });
      }
      g.crowd(30, 80, 60, 3, 12, 88, 0, f);
    });
  },
  havana: () =>
    scene(A, 84, 4, 3, (g) => {
      terrace(g, 0, A, 11, 3, 91, (i, w, hv) => ({ i, j: 2, w, d: 24, h: 33 + (hv % 13), wall: pick(['#d9a59a', '#7fb8ac', '#e0c878', '#a4bccb', '#d99a70', '#c0b0cc', '#e4dcc8'], hv), win: { h: 7, w: 0.5, pitch: 2.8, floor: 11, sill: 1.2, shutter: pick(['#4a7a8a', '#6a8a5a', '#8a6a4a'], hv >> 3), arch: hv % 3 === 0 }, iron: '#3a4a4a', cornice: '#efe6d2', ground: 12, roof: 'flat', seed: hv % 97 }));
      // peeling plaster and a deep arcade on the pavement
      g.wallY(26.05, 0, A, 0, 46, (u, v) => (noise(u / 3, v / 6, 4) > 0.62 && v > 13 ? '#b8a48a' : null));
      g.wallY(26.1, 0, A, 0, 13, (u, v) => {
        const x = Math.abs((u % 3.6) - 1.8);
        return v < 8.5 + Math.sqrt(Math.max(0, 1.7 - x * x)) * 2 && x < 1.3 ? '#3a3630' : v > 11.6 ? '#efe6d2' : null;
      });
      g.solid(0, 26, 0, A, 5, 1, { top: slabs('#c0b8a8'), left: '#8a8274', right: '#a39a8a' });
      g.floor(0, 31, 0.2, A, 24, asphalt('#54565a', 12, '#e6e0cc', 31));
      g.water(0, 60, A, 24, 0);
    }, (g, f) => {
      const cols = ['#d9789a', '#5fb0a4', '#b83a30', '#e0c050', '#4f8ab8', '#ece6d8', '#8a5a9a'];
      for (let k = 0; k < 7; k++) {
        // American classics: long bodies, chrome and white-wall tyres
        const i = (k * 18.3 + f * 4.5) % 116;
        const j = k % 2 ? 34 : 45;
        g.car(i, j, cols[k], 11, k % 3 !== 0, 0.2);
        g.wallY(j + 3.62, i, i + 11, 1.6, 2.3, () => '#e8ecee');
        g.solid(i, j + 0.1, 3.8, 1.8, 0.5, 1.4, plain(shade(cols[k], 0.9)));
      }
      // Malecón wall, spray and the sea
      g.solid(0, 55, 0, A, 4, 6, { top: slabs('#cfc6b2'), left: rubble('#8f8878', 5), right: '#b5ac9a' });
      g.crowd(0, 55, A, 3, 16, 71, 6, 0);
      g.water(0, 59, A, 25, f);
      for (let k = 0; k < 26; k++) {
        const n = h2(k, f, 9);
        g.dot(n % A, 59 + ((n >>> 8) % 20) / 10, 0, 0, -((n >>> 12) % 9), 3, 1, 'rgba(255,255,255,0.75)');
      }
      for (let k = 0; k < 3; k++) g.hull(10 + k * 42 + f, 70 + k * 3, 8, 2.2, 2, pick(['#e4e0d4', '#3a7a9a', '#c06a3a'], k), { stripe: '#c0342c' });
    }),
  route66: () =>
    scene(A, 84, 4, 3, (g) => {
      const rock = (t: number, r: number, _x: number, h: number) => (t > 0.93 ? '#c98a5c' : t < 0.42 ? (r > 0.7 ? '#b87248' : '#c98656') : Math.floor(h / 7) % 3 === 0 ? '#8f4a30' : '#b0603c');
      const butte = (x: number, c: number, w: number, h: number) => {
        const d = Math.abs(x - c) / w;
        return d < 0.5 ? h : d < 1 ? h * 0.42 * (1 - (d - 0.5) * 2) ** 0.8 + 0.1 : 0;
      };
      g.backdrop(24, 420, (x) => 5 + Math.max(butte(x, 130, 70, 74), butte(x, 215, 34, 96), butte(x, 330, 76, 66)), rock, { seed: 6, scale: 20 });
      g.floor(0, 0, 0, A, 84, (u, v) => {
        const n = h2(Math.floor(u * 2), Math.floor(v * 2), 3) % 14;
        return n === 0 ? '#a87850' : n < 3 ? '#d0a070' : noise(u / 9, v / 6, 4) > 0.3 ? '#bd8c5e' : '#c69868';
      });
      // stainless-steel diner with neon bands
      g.solid(13, 8, 0, 42, 19, 3, plain('#8a8478'));
      const din = (u0: number, k: number): Paint => (u, v) => (v < 8 ? (Math.floor((u - u0) * 4) % 2 ? shade('#aeb6bc', k) : shade('#d4dade', k)) : v < 9.4 ? shade('#c0342c', k) : v < 15 ? ((u - u0) % 3 < 0.4 ? shade('#d4dade', k) : (u - u0) % 3 > 2.2 ? '#f6dc96' : '#e8bc62') : v < 16.4 ? shade('#c0342c', k) : shade('#d4dade', k));
      g.solid(14, 9, 3, 40, 17, 17, { top: '#c4ccd0', left: din(14, 0.82), right: din(9, 1) });
      g.solid(18, 12, 20, 32, 11, 3, plain('#c9d0d4'));
      g.solid(30, 26, 3, 6, 1.6, 12, { top: '#c0342c', left: (u, v) => (Math.abs(u - 33) < 1.6 && v < 12 ? (Math.abs(u - 33) < 0.15 ? '#c4ccd0' : '#5a7480') : '#aeb6bc'), right: '#d4dade' });
      // filling station: canopy and two old pumps
      g.solid(64, 10, 0, 18, 13, 13, { top: '#d8d0c0', left: front({ wall: plaster('#c4bca8', 3), u0: 64, u1: 82, z0: 0, z1: 13, h: 6, w: 1.2, pitch: 5, glass: '#5a7480', frame: '#b03a30', door: { u: 73, w: 0.8, h: 9, c: '#b03a30' } }), right: plaster('#efe8d6', 4) });
      for (const i of [66, 80]) g.rod([i, 31, 0], [i, 31, 16], '#e4dfd2', 1.5);
      g.solid(63, 22, 16, 20, 11, 2, { top: '#e4dfd2', left: '#b03a30', right: '#c9453a' });
      for (const i of [70, 75]) {
        g.solid(i, 29, 0, 1.6, 1.4, 9, { top: '#efe8d8', left: (_u, v) => (v > 5.6 && v < 8 ? '#efe8d8' : '#a83428'), right: '#c9453a' });
        g.ball(i + 0.8, 29.7, 11, 0.8, '#f4eede');
      }
      g.floor(0, 36, 0.1, A, 20, (u, v) => {
        if (Math.abs(v - 45.6) < 0.22 || Math.abs(v - 46.4) < 0.22) return '#e0b038';
        if (Math.abs(v - 36.8) < 0.2 || Math.abs(v - 55.2) < 0.2) return '#e4e0d4';
        if (Math.abs(u - 74) < 6.5 && v > 47.2 && v < 54.5) {
          const s = letters('66', 6, 11, () => null, '#e8e4d8')(u - 71, (54 - v) * 1.7);
          const w = v < 53 ? 5.2 : 5.2 * Math.max(0, (54.5 - v) / 1.5);
          if (s) return s;
          if (Math.abs(Math.abs(u - 74) - w) < 0.4) return '#e8e4d8';
        }
        return noise(u / 2.2, v / 1.5, 6) > 0.75 ? '#3e3f43' : asphalt('#56575a')(u, v);
      });
      for (const [i, j, h] of [[8, 66, 22], [38, 76, 17], [112, 70, 24], [118, 18, 20], [94, 12, 16], [62, 72, 12]]) saguaro(g, i, j, h);
      for (let k = 0; k < 20; k++) {
        const n = h2(k, 5);
        const j = (n >>> 8) % 84;
        if (j > 31 && j < 58) continue;
        g.tree(n % A, j, 0, 1.6 + (n % 3) * 0.4, k % 2 ? '#8a8a56' : '#a39a62');
      }
      for (let k = 0; k < 7; k++) g.solid(6 + k * 18, 60 + (k % 3) * 7, 0, 2 + (k % 2), 1.6, 1.6 + (k % 3), rocky('#a8683f', k));
    }, (g, f) => {
      g.signY(20, 23.2, 23, 28, 9, (u, v) => (u < 0.4 || u > 27.6 || v < 0.8 || v > 8.2 ? (f % 2 ? '#ff7a5a' : '#c0342c') : '#33231f'), 'DINER', f % 2 ? '#fff6d8' : '#ffc850');
      g.car((f * 32 + 8) % 118, 39, '#a83228', 12, false, 0.1);
      g.car((f * 32 + 78) % 118, 49, '#5fa89c', 11, true, 0.1);
      // roadside shield
      g.rod([92, 61, 0], [92, 61, 20], '#7a6a54', 1.5);
      for (let y = 0; y < 24; y += 0.5) {
        const w = y < 3 ? 9.5 + (y % 3 < 1.5 ? 0.5 : 0) : y < 15 ? 10 : 10 * Math.sqrt(Math.max(0, 1 - ((y - 15) / 9) ** 2));
        for (let x = -w; x < w; x += 0.5) g.dot(92, 61, 41, x, y, 0.5, 0.5, w - Math.abs(x) < 1 || y < 1 ? '#1e1e20' : Math.abs(y - 7.5) < 0.5 ? '#1e1e20' : '#f2eee2');
      }
      for (const [t, y, h, wd] of [['US', 2, 5, 8], ['66', 9, 11, 7]] as const) {
        const l = letters(t, wd, h, () => null, '#1e1e20');
        for (let x = 0; x < wd * 2; x += 0.5) for (let yy = 0; yy < h; yy += 0.5) if (l(x / 2 + 0.1, h - yy - 0.2)) g.dot(92, 61, 41, x - wd, y + yy, 0.5, 0.5, '#1e1e20');
      }
    }),
};
function saguaro(g: Brush, i: number, j: number, h: number) {
  const c = '#5f7f4a';
  const col = (di: number, z0: number, hh: number, r: number) => g.turn(i + di, j - di, z0, hh, (v) => r * Math.min(1, Math.sqrt(Math.max(0, (hh - v) / 1.5))), c, (az) => ((az * 14) % 1 < 0.3 ? '#48633a' : null));
  col(-1.6, h * 0.42, h * 0.32, 0.55);
  g.rod([i, j, h * 0.42], [i - 1.6, j + 1.6, h * 0.42], '#4f6b3e', 2);
  col(0, 0, h, 0.85);
  g.rod([i, j, h * 0.55], [i + 1.6, j - 1.6, h * 0.55], '#6a8a54', 2);
  col(1.6, h * 0.55, h * 0.3, 0.55);
}
/** Floating markets: stilt houses and vendors' boats (Thailand), or the big river market (Mekong). */
function floating(k: string): LandmarkSprite {
  const mekong = k === 'caiRang';
  return scene(A, 84, 4, 3, (g) => {
    g.water(0, 0, A, 84, 0, mekong ? '#8a8258' : '#5f7a62');
    if (mekong) {
      g.backdrop(24, 420, (x) => 15 + 5 * Math.sin(x / 13) + 4 * Math.sin(x / 5), (t, r) => (r > 0.7 ? '#5f8a48' : t < 0.3 ? '#3a5a34' : '#4a7440'), { seed: 3, scale: 9 });
      for (let i = 4; i < A; i += 13) g.palm(i, 2, 0, 24 + (i % 4) * 3);
    } else for (let i = 2; i < A; i += 9) g.palm(i, 2, 0, 34 + (i % 5) * 3);
    if (!mekong) for (let n = 0; n < 9; n++) {
      const i = n * 14 + 1;
      for (let u = i + 0.5; u < i + 13; u += 2.8) for (const j of [10, 18, 25]) g.rod([u, j, 0], [u, j, 9], '#4a3828', 1.5);
      g.solid(i, 5, 8, 13, 21, 1.4, { top: planks('#8a6844', 3), left: '#5a4028', right: '#6f5236' });
      g.solid(i + 0.6, 6, 9.4, 11.8, 14, 13, { top: '#5a4028', left: (u, v) => (v < 20 && (u - i) % 5.6 > 1.2 && v > 10 ? (h2(Math.floor(u * 2), Math.floor(v), 4) % 4 === 0 ? pick(['#c0843a', '#a84a34', '#6a8a4a'], Math.floor(u * 2)) : '#33241a') : planks('#7a5a3e', n)(u, v)), right: planks('#96704c', n + 1) });
      g.gableX(i, 5.4, 22, 13, 15, 8, pick(['#8a5a44', '#7d8488', '#96664a'], n), { tile: n % 3 === 1 ? 'metal' : 'pan', gable: planks('#8a6646', 2), seed: n });
      g.plane([i, 20, 21], [13, 0, 0], [0, 6, -4], 13, 6, (u, v) => (v > 5.4 ? '#5a4634' : tiles(n % 2 ? '#8f8a7a' : '#a06a4c', 'metal')(u, v)));
      for (const u of [i + 0.6, i + 12.4]) g.rod([u, 25.6, 9.4], [u, 25.6, 17], '#5a4028', 1);
      g.signY(i + 2, 25.8, 14, 9, 3.6, '#7a2a20', pick(['FRUIT', 'SOUP', 'TEA', 'NOODLE', 'COCONUT'], n), '#f0d890');
      for (let u = 0; u < 6; u++) g.solid(i + 1.2 + u * 1.9, 22.6, 9.4, 1.5, 1.5, 1.4, plain(pick(['#d99a3a', '#b8443a', '#6a9a4a', '#d8c060', '#8a5a9a'], u + n)));
    }
  }, (g, f) => {
    const j0 = mekong ? 10 : 27;
    g.water(0, j0, A, 84 - j0, f, mekong ? '#8a8258' : '#5f7a62');
    const list: [number, number, number][] = [];
    for (let k = 0; k < (mekong ? 9 : 13); k++) list.push([(k * (mekong ? 29 : 23.7) + f * (k % 2 ? 1.5 : -1.5) + 128) % 112, j0 + 6 + ((k * 13) % (76 - j0)), k]);
    list.sort((p, q) => p[0] + p[1] - q[0] - q[1]);
    for (const [i, j, k] of list) {
      if (mekong && k % 2 === 0) {
        // wooden merchantman with painted eyes, its goods hung on the pole
        g.hull(i, j, 18, 5, 5, '#6a4a34', { stripe: '#b03a2c', deck: '#8a6a48', bow: 0.35 });
        g.dot(i + 15.4, j + 2, 4, 0, -1, 2, 2, '#f4efe2');
        g.dot(i + 15.4, j + 2, 4, 0.5, -0.5, 1, 1, '#1c1c1e');
        g.solid(i + 2, j - 1.8, 5, 8, 3.8, 6.5, { top: '#9a8a6a', left: (u, v) => (v > 7.4 && v < 10 && (u - i) % 2.4 > 0.8 ? '#33302a' : planks('#5f7a74', 2)(u, v)), right: '#8aa49c' });
        for (let u = 0; u < 9; u++) g.ball(i + 11 + (u % 4) * 0.9, j - 0.9 + Math.floor(u / 4) * 0.9, 6 + Math.floor(u / 4) * 0.6, 0.6, pick(['#8aa84a', '#d9a43a', '#c9703a'], k));
        g.rod([i + 12, j, 6], [i + 12, j, 30], '#a88a5a', 0.5);
        for (let q = 0; q < 4; q++) g.dot(i + 12, j, 29 - q * 3, -1, 0, 2.5, 2, pick(['#8aa84a', '#d9a43a', '#c9703a', '#a84a7a'], k + q));
        g.person(i + 13, j + 0.6, 5, pick(CLOTH, k), undefined, f);
        continue;
      }
      g.hull(i, j, 11, 2.2, 1.9, k % 3 ? '#6f5038' : '#8a6444', { bow: 0.42, deck: '#4a3626' });
      const goods = [['#d99a3a', '#e8bc4a'], ['#b8342c', '#d85a44'], ['#6a9a3a', '#8ab84a'], ['#d8c050', '#f0dc7a'], ['#8a4a80', '#b070a0'], ['#e0d8c0', '#c9a878']][k % 6];
      for (let q = 0; q < 16; q++) g.dot(i + 2.4 + (q % 8) * 0.7, j - 0.3 + (q >> 3) * 0.6, 2.2, 0, -(h2(q, k) % 3) * 0.5, 1.5, 1.5, goods[q % 2]);
      const u = i + 1.6;
      g.person(u, j, 1.6, pick(['#3a5a7a', '#7a3a4a', '#4a6a4a', '#8a6a3a'], k));
      // straw hat
      for (let y = 0; y < 2.5; y += 0.5) g.dot(u, j, 1.6, 0.2 - y * 1.4 - 0.5, -9.5 + y, 2.8 * y + 1, 0.5, y < 1.5 ? '#e6d3a0' : '#c4ac74');
      if (k % 4 === 0) {
        g.rod([i + 6, j, 2], [i + 6, j, 12], '#6a5a44', 0.5);
        for (let y = 0; y < 3; y += 0.5) g.dot(i + 6, j, 14, -2.5 * y, y, 5 * y + 1, 0.5, Math.floor(y * 2) % 2 ? '#c0443a' : '#d8705a');
      }
      g.rod([u, j + 0.6, 6], [u - 1.5, j + 2.6, 0], '#8a6a44', 0.5);
    }
    if (!mekong) for (const i of [10, 60, 104]) g.palm(i, 83, 0, 26);
  });
}
/** Times Square: One Times Square with its ball between canyons of screens, TKTS steps in front. */
function timesSquare(): LandmarkSprite {
  return scene(A, 84, 4, 3, (g) => {
    const B: [number, number, number, number, string, number][] = [
      [0, 15, 0, 118, '#8a7f72', 1], [15, 14, 0, 160, '#6a7b88', 0], [29, 14, 0, 128, '#9a8a78', 1],
      [58, 13, 0, 150, '#56697a', 0], [71, 15, 0, 190, '#8896a2', 0], [86, 14, 0, 134, '#a3958a', 1], [100, 14, 0, 168, '#5f7280', 0], [114, 14, 0, 112, '#94877a', 1],
    ];
    for (const [i, w, , h, c, st] of B) {
      const d = 22;
      const f1 = (u0: number, k: number): Paint =>
        st ? front({ wall: ashlar(shade(c, k), i, 3, 2), u0, u1: u0 + (k < 0.9 ? w : d), z0: 0, z1: h, h: 4, w: 0.4, pitch: 1.7, floor: 6, sill: 1, glass: '#3c4650', cornice: shade(c, k * 1.2), lit: '#f0d490', seed: i }) : curtain(shade(c, k), i, 3, 1);
      g.solid(i, 2, 0, w, d, h, { top: shade(c, 0.8), left: f1(i, 0.72), right: f1(2, 0.95) });
      roofTop(g, i, 2, h, w, d, shade(c, 0.9), i);
      if (st === 0) {
        g.solid(i + 3, 6, h, w - 6, 10, 14, { top: shade(c, 0.8), left: curtain(shade(c, 0.66), i + 3, 3, 1), right: curtain(shade(c, 0.9), i + 4, 3, 1) });
        if (h < 180) g.rod([i + w / 2, 11, h + 14], [i + w / 2, 11, h + 34], '#b8bec4', 1);
      }
    }
    // One Times Square: the slim tower at the head of the square
    g.solid(44, 8, 0, 13, 22, 150, { top: '#8f8f8c', left: ashlar('#8f8a80', 3), right: ashlar('#b0a99c', 4) });
    g.solid(47, 14, 150, 7, 9, 10, plain('#a8a498'));
    g.rod([50.5, 18, 160], [50.5, 18, 196], '#c9ced2', 1.5);
    g.floor(0, 24, 0.3, A, 9, slabs('#a59f94'));
    g.floor(0, 33, 0.2, A, 31, asphalt('#46474c', 15.5, '#e4dfd2', 33));
    for (let i = 24; i < 36; i += 2) g.floor(i, 33, 0.4, 1.2, 31, '#dcd8cc');
    g.floor(0, 64, 0.4, A, 20, setts('#8f8b86', 2.4, 1.6));
  }, (g, f) => {
    const words = ['', 'COLA', '', 'SHOW', 'MUSICAL', '', 'LIVE', 'NEWS'];
    const side = [0, 15, 29, 58, 71, 86, 100, 114];
    const wd = [15, 14, 14, 13, 15, 14, 14, 14];
    side.forEach((i, k) => {
      let z = 12;
      for (let s = 0; s < 4; s++) {
        const h = 14 + (h2(k, s, 3) % 13);
        const in0 = s % 2 ? 1.6 : 0.6;
        const ad = advert(k * 3 + s * 2 + 1, wd[k] - 2 * in0, h, f, words[(k + s * 3) % 8]);
        g.wallY(24.15 + (s % 2) * 0.6, i + in0, i + wd[k] - in0, z, z + h, (u, v) => ad(u - i - in0, v - z));
        z += h + 1.5;
      }
      // glowing shop fronts
      g.wallY(24.2, i + 0.4, i + wd[k] - 0.4, 0.4, 11, (u, v) => (v > 7.5 ? shade(NEON[(k + 3) % 6], blinkC(k, f)) : (u - i) % 2.4 < 0.3 ? '#3a3c40' : v > 5 ? '#fff0c0' : '#e0b870'));
    });
    // the tower's stacked screens face the square
    let z = 10;
    for (let s = 0; s < 6; s++) {
      const h = [22, 18, 24, 20, 26, 18][s];
      const ad = advert(s * 5 + 2, 12, h, f, ['NYC', '', 'JAZZ', '', '', '2026'][s]);
      g.wallY(30.2, 44.5, 56.5, z, z + h, (u, v) => ad(u - 44.5, v - z));
      const a2 = advert(s * 5 + 3, 20, h, f);
      g.wallX(57.2, 9, 29, z, z + h, (u, v) => a2(u - 9, v - z));
      z += h + 1.2;
    }
    g.wallY(30.4, 44, 57, 5, 9.6, (u, v) => letters('TIMES SQ NEWS', 13, 4.6, '#1a1a1c', f % 2 ? '#ffb43c' : '#ffd070')(u - 44, v - 5));
    g.ball(50.5, 18, 182, 2.1, '#cfe4f0', (az, v) => ((Math.floor(az * 16) + Math.floor(v / 1.6) + f) % 3 === 0 ? '#ffffff' : (Math.floor(az * 16) + Math.floor(v / 1.6)) % 3 === 1 ? '#8fb8e0' : '#d8a0d0'));
    g.crowd(0, 25, A, 7, 34, 60, 0.3, f);
    for (let k = 0; k < 9; k++) {
      const i = (k * 14.6 + f * 4) % 120;
      const j = 36 + (k % 3) * 9;
      const c = k % 4 === 3 ? '#e4e2dc' : '#e6b02a';
      g.car(i, j, c, 7.6, true, 0.2);
      if (c === '#e6b02a') g.solid(i + 2.8, j + 1.2, 6.5, 1.6, 1.2, 1.1, plain('#fff4c8'));
    }
    g.crowd(24, 34, 11, 28, 18, 62, 0.4, f);
    g.crowd(0, 65, A, 6, 26, 63, 0.4, f);
    // the red TKTS steps, glowing from below, with people sitting on them
    for (let s = 0; s < 9; s++) {
      g.solid(54, 66 + s * 1.7, 0.4, 24, 1.7, 17 - s * 1.9, { top: '#d8342a', left: (_u, v) => (v % 1.9 < 0.6 ? '#ff7a5a' : '#a8221c'), right: (u, v) => (h2(Math.floor(u), Math.floor(v / 2), 3) % 5 ? '#c02a22' : '#d84a3a') });
      if (s % 2 === 0) for (let q = 0; q < 6; q++) if (h2(q, s) % 3) g.person(55.5 + q * 4 + (s % 3), 67 + s * 1.7, 15.5 - s * 1.9, pick(CLOTH, q * 3 + s));
    }
    g.crowd(0, 74, 50, 9, 18, 64, 0.4, f);
    g.crowd(82, 74, 44, 9, 16, 65, 0.4, f);
  });
}
export function street(p: Params): LandmarkSprite {
  if (p.style === 'floating') return floating(String(p.k ?? ''));
  return (STREETS[String(p.style ?? '')] ?? STREETS.istiklal)();
}

// ---------------------------------------------------------------- bazaars

/** Market stall: counter with goods in crates under a striped or plain awning on four poles. */
function stall(g: Brush, i: number, j: number, c: string, goods: string[], seed: number, z = 0) {
  for (const u of [i, i + 8]) g.rod([u, j, z], [u, j, z + 16], '#5a4634', 1);
  g.solid(i + 0.4, j + 2, z, 7.2, 4, 5, { top: '#6a5038', left: planks('#7a5a3c', seed), right: planks('#96704a', seed + 1) });
  for (let k = 0; k < 7; k++) for (let q = 0; q < 4; q++) g.dot(i + 0.9 + k, j + 2.6 + q * 0.9, z + 5.5, -0.5, -(h2(k, q, seed) % 3) * 0.5, 2, 1.5, shade(pick(goods, k + seed), q % 2 ? 0.86 : 1.05));
  for (const u of [i, i + 8]) g.rod([u, j + 6.6, z], [u, j + 6.6, z + 13], '#6a543e', 1);
  g.plane([i - 0.6, j - 0.6, z + 17], [9.2, 0, 0], [0, 7.8, -4], 9.2, 8, (u, v) => (v > 7.4 ? shade(c, 0.6) : u % 1.6 < 0.8 ? c : seed % 2 ? shade(c, 1.35) : '#efe6d4'));
  g.wallY(j + 7.2, i - 0.6, i + 8.6, z + 11.4, z + 13, (u, v) => (v > z + 12 || Math.abs(((u - i + 0.6) % 1.6) - 0.8) < 0.5 ? shade(c, 0.78) : null));
}
const lamp = (g: Brush, x: [number, number, number], c: string, on: boolean) => {
  g.dot(...x, 0, 0, 0.5, 2, '#4a3a2a');
  g.dot(...x, -1.5, 2, 3.5, 4, shade(c, on ? 1 : 0.6));
  g.dot(...x, -1, 1.5, 2.5, 5, shade(c, on ? 1.1 : 0.7));
  g.dot(...x, -0.5, 2.5, 1.5, 2.5, on ? '#fff2b8' : shade(c, 0.9));
  g.dot(...x, 0, 6.5, 0.5, 1.5, '#c9a040');
};
const BAZAARS: Record<string, () => LandmarkSprite> = {
  square: () =>
    scene(100, 70, 2, 2, (g) => {
      const c = '#c98f64';
      g.floor(0, 0, 0, 100, 70, (u, v) => (h2(Math.floor(u), Math.floor(v), 3) % 7 === 0 ? '#b09880' : noise(u / 12, v / 9, 2) > 0.2 ? '#bca48a' : '#b59c82'));
      // the Koutoubia: rose stone, every face with its own arches, tiled band, lantern with three gilt balls
      const f = (u0: number, k: number): Paint => {
        const w = rubble(shade('#c08860', k), 4, 2.5);
        return (u, v) => {
          const x = u - u0;
          const m = Math.abs(x - 6.5);
          if (v > 104) return v > 106 && v < 110 ? ((Math.floor(x * 2) + Math.floor(v)) % 2 ? shade('#3f9a94', k) : shade('#d8e4dc', k)) : shade('#d0a078', k);
          for (const [z, h] of [[18, 12], [44, 14], [72, 16]]) {
            const a = v - z;
            if (a > 0 && a < h) {
              const s = Math.abs((x % 4.33) - 2.16);
              if (a < h - 3 - s * s * 1.2 && s < 1.1) return s < 0.7 ? '#4a2e20' : shade('#d8b08a', k);
              if (m < 6 && (a > h - 1.5 || a < 1)) return shade('#d8b08a', k);
            }
          }
          return w(u, v);
        };
      };
      g.solid(4, 1, 0, 13, 13, 114, { top: c, left: f(4, LEFT), right: f(1, RIGHT) });
      g.merlons(4, 1, 114, 13, 13, c, 1.6, 3.5);
      g.solid(8, 5, 114, 5, 5, 17, { top: c, left: (u, v) => (Math.abs(u - 10.5) < 1.1 && v < 125 ? '#4a2e20' : shade(c, LEFT)), right: (u, v) => (Math.abs(u - 7.5) < 1.1 && v < 125 ? '#5a3a28' : shade(c, RIGHT)) });
      g.dome(10.5, 7.5, 131, 2.5, 7, c, { ribs: 12 });
      for (const [z, r] of [[139, 1.1], [143.5, 0.85], [147, 0.6]]) g.ball(10.5, 7.5, z, r, '#d8aa3c');
      terrace(g, 20, 100, 11, 4, 31, (i, w, hv) => ({ i, j: 2, w, d: 12, h: 17 + (hv % 10), wall: pick(['#c9805a', '#b8704a', '#d09a70', '#c08a66'], hv), win: { arch: true, h: 6, w: 0.5, frame: '#e4c9a4', glass: '#4a3024', pitch: 3, floor: 11 }, ground: 9, shop: '#5a3a28', roof: 'flat', seed: hv % 97, cornice: '#d8a884' }));
    }, (g, f) => {
      g.crowd(18, 16, 82, 6, 20, 32, 0, f);
      let n = 0;
      for (let j = 23; j < 50; j += 13) for (let i = 12; i < 92; i += 13) {
        n++;
        stall(g, i, j, pick(['#e8dcc4', '#b8483a', '#d8a23c', '#4a7a6a'], n), pick([['#d99a3a', '#e8b84a'], ['#a8462c', '#c8783a'], ['#8a5a34', '#b88a50'], ['#6a8a3a', '#c0a040']], n), n);
        for (let k = 0; k < 9; k++) g.dot(i + 4, j + 3, 20 + k * 2.4, Math.sin(k * 0.8 + f * 2 + n) * (1 + k * 0.3) - 1, 0, 2 + k * 0.35, 2, `rgba(240,236,226,${0.55 - k * 0.055})`);
        if (n % 2) lamp(g, [i + 7, j + 7, 12], '#e8b84a', true);
      }
      // orange juice carts with pyramids of fruit
      for (const i of [8, 72]) {
        g.solid(i, 54, 2, 9, 4, 6, { top: '#5a7a4a', left: (u, v) => (v > 6.6 ? '#e8dcc4' : '#3f6a44'), right: '#5a8a54' });
        for (const u of [i + 1.5, i + 7.5]) g.turn(u, 58.2, 0, 3.4, () => 0.5, '#3a2a20');
        for (let r = 0; r < 3; r++) for (let u = 0; u < 7 - r * 1.5; u++) g.ball(i + 1.4 + r * 0.6 + u, 56, 9 + r * 1.7, 0.55, '#e8902a');
        g.person(i + 4.5, 53, 0, '#e8e4dc');
      }
      // the snake charmer and his cobra on a rug
      g.floor(40, 57, 0.2, 14, 7, (u, v) => (u < 40.6 || u > 53.4 || v < 57.6 || v > 63.4 ? '#d8b86a' : (Math.floor(u * 1.5) + Math.floor(v * 1.5)) % 3 ? '#9a3a30' : '#3a4a6a'));
      g.figure(43, 61, 0.2, 13, 'seated', '#e4dcc8', '#a8443a');
      g.turn(50, 60, 0.2, 4, (v) => 1.3 + 0.3 * Math.sin((v / 4) * Math.PI), '#a87a4a', (_a, v) => (Math.floor(v * 2) % 2 ? '#8a5f38' : null), '#3a2a1c');
      for (let k = 0; k < 13; k += 0.5) g.dot(50, 60, 4 + k, Math.sin(k / 2.4 + f * 2.4) * 1.8 - 0.5, 0, k > 9 && k < 12.5 ? 3 : 1.5, 0.5, k > 9 ? '#6a6238' : Math.floor(k) % 2 ? '#3a3a2a' : '#5a5634');
      g.crowd(0, 64, 100, 6, 26, 33, 0, f);
    }),
  lanterns: () =>
    scene(100, 70, 2, 2, (g) => {
      // the minaret and dome of al-Hussein behind the alley
      const m = '#cdb68e';
      g.solid(76, 0, 0, 7, 7, 62, masonry(m, 3, 3, 1.8));
      g.turn(79.5, 3.5, 62, 60, (v) => (v < 3 || (v > 30 && v < 33) ? 3.6 : v < 30 ? 2.6 : v < 52 ? 1.7 : 1.9 * (1 - (v - 52) / 9)), m, (az, v) => (v > 52 ? '#8f8c84' : v < 30 && v > 6 && v < 24 && (az * 8) % 1 > 0.35 && (az * 8) % 1 < 0.65 ? '#4a3a2a' : v % 6 < 0.6 ? '#b09a72' : null));
      g.drum(18, 4, 40, 6, 12, m, (az, v) => (v > 3 && v < 9 && (az * 16) % 1 < 0.35 ? '#4a3a2a' : null));
      g.dome(18, 4, 52, 6.2, 17, m, { ribs: 24 });
      g.solid(8, 0, 0, 20, 8, 40, masonry(m, 5, 3, 1.8));
      terrace(g, 0, 100, 12, 3, 41, (i, w, hv) => ({ i, j: 5, w, d: 20, h: 36 + (hv % 16), wall: pick(['#b8946a', '#a5845c', '#c8a87a', '#977852'], hv), mat: 'stone', win: { arch: true, h: 7, w: 0.5, glass: '#33241a', frame: '#d8bc8c', pitch: 3.2, floor: 12, sill: 3 }, ground: 15, roof: 'flat', seed: hv % 97, cornice: '#c9ae80' }));
      for (let n = 0; n < 7; n++) {
        const i = 2 + n * 14.4;
        // mashrabiya bay on brackets
        const z = 21 + (n % 2) * 5;
        const lat: Paint = (u, v) => {
          const a = (Math.floor(u * 4) + Math.floor(v * 2)) % 2;
          return v % 5 < 0.6 || (u * 1) % 2.5 < 0.25 ? '#6a4630' : a ? '#2a1a12' : '#7a5238';
        };
        g.solid(i, 25, z, 8, 2.6, 13, { top: '#5a3a28', left: lat, right: (u, v) => (lat(u, v) === '#2a1a12' ? '#3a261a' : '#94694a') });
        for (const u of [i + 0.6, i + 7]) g.rod([u, 25, z - 4], [u, 27.4, z], '#5a3a28', 1.5);
        // open shops: arched, glowing, brass and glass
        g.wallY(25.05, i - 1, i + 9.4, 0.6, 14, (u, v) => {
          const x = Math.abs(((u - i + 1) % 5.2) - 2.6);
          if (v > 9 + Math.sqrt(Math.max(0, 4.4 - x * x)) * 1.9 || x > 2.1) return x < 2.4 && v < 9.6 + Math.sqrt(Math.max(0, 5.8 - x * x)) * 1.9 ? '#d8bc8c' : null;
          const q = h2(Math.floor(u * 2), Math.floor(v), n) % 9;
          return q < 1 ? '#3f8a8a' : q < 3 ? '#e8b84a' : q < 4 ? '#b8443a' : q < 6 ? '#c98a3a' : '#5a3420';
        });
      }
      g.floor(0, 25, 0.4, 100, 45, setts('#a0937e', 2, 1.4));
    }, (g, f) => {
      g.crowd(0, 28, 100, 20, 38, 43, 0.4, f);
      for (let r = 0; r < 6; r++) {
        const i = 6 + r * 17;
        for (let k = 0; k <= 16; k++) {
          const t = k / 16;
          const p: [number, number, number] = [i, 26 + 24 * t, 36 - 10 * t - Math.sin(t * Math.PI) * 6];
          g.dot(...p, 0, 0, 1.5, 0.5, '#3a2c22');
          if (k % 3 === 1) lamp(g, p, pick(['#e8b84a', '#c9443a', '#2f8a80', '#7a4a94', '#d97a34', '#3a6ab0'], k + r * 2), (k + r + f) % 3 !== 0);
        }
      }
      for (let n = 0; n < 8; n++) stall(g, 1 + n * 12.4, 53, pick(['#a83c30', '#2f5f8a', '#d09a34', '#3f7a5a'], n), [['#e8b84a', '#c98a3a'], ['#c9443a', '#e07a4a'], ['#3f9a90', '#7ac0b0'], ['#d8c8a0', '#a8794a']][n % 4], n, 0.4);
      g.crowd(0, 62, 100, 8, 16, 44, 0.4, f);
    }),
  covered: () =>
    scene(100, 70, 2, 2, (g) => {
      // the halls: rows of small lead domes on vaulted streets, two brick bedestens above them
      const c = '#cbbd9f';
      g.solid(4, 2, 0, 92, 46, 21, { top: '#a9a294', left: front({ wall: rubble(shade(c, LEFT), 3, 2.5), u0: 4, u1: 96, z0: 0, z1: 21, arch: true, h: 6, w: 0.5, pitch: 4, sill: 11, floor: 30, glass: '#3a342c', cornice: '#b8aa8c' }), right: rubble(shade(c, RIGHT), 4, 2.5) });
      const lead = '#8f969c';
      for (let j = 6; j < 46; j += 8) for (let i = 8; i < 94; i += 8) {
        if (i > 34 && i < 66 && j > 10 && j < 34) continue;
        g.drum(i, j, 21, 3.3, 1.5, '#b8ab90');
        g.dome(i, j, 22.5, 3.4, 5.5, lead, { ribs: 12 });
        g.dot(i, j, 28, 0, -1.5, 0.5, 2, '#c9a040');
      }
      g.solid(35, 11, 21, 30, 22, 11, { top: '#a0988a', left: front({ wall: brick('#a06a50', 3), u0: 35, u1: 65, z0: 21, z1: 32, arch: true, h: 5, w: 0.6, pitch: 4, sill: 3.4, floor: 20, glass: '#3a342c', frame: '#c98a6a', cornice: '#8a5a44' }), right: brick('#c08468', 4) });
      for (let j = 15; j < 32; j += 7.2) for (let i = 39; i < 64; i += 7.2) {
        g.drum(i, j, 32, 3, 2, '#b07a60');
        g.dome(i, j, 34, 3.2, 7, lead, { ribs: 14 });
        g.dot(i, j, 41, 0, -2, 0.5, 2.5, '#d8b040');
      }
      // shops with awnings along the outer wall
      for (let n = 0; n < 9; n++) {
        const i = 5 + n * 10.2;
        if (i > 32 && i < 62) continue;
        g.wallY(48.05, i, i + 8.6, 1, 11, (u, v) => ((u - i) % 4.3 < 0.4 || v > 10 ? '#5a4634' : h2(Math.floor(u * 2), Math.floor(v), n) % 5 < 2 ? pick(['#a83c30', '#2f5f8a', '#d8aa3c', '#7a4a80', '#3f8a6a'], h2(Math.floor(u * 2), Math.floor(v), 3)) : '#e0b870'));
        g.plane([i - 0.3, 48, 12.6], [9.2, 0, 0], [0, 3, -3], 9.2, 4, (u, v) => (v > 3.5 ? '#6a2a24' : u % 1.6 < 0.8 ? pick(['#a83c30', '#3a5a7a', '#4a7a5a'], n) : '#e8dcc4'));
      }
      // the monumental gate with the Ottoman arms above the arch
      const s = '#e0d4b8';
      const gate: Paint = (u, v) => {
        const x = Math.abs(u - 49);
        const arch = 13 + 5 * Math.sqrt(Math.max(0, 1 - (x / 4.4) ** 2)) + (x < 1 ? 1 - x : 0);
        if (x < 4.4 && v < arch) return x < 3.8 && v < arch - 1.6 ? (v < 9 && x > 2.6 ? '#6a4a30' : '#2a1e16') : '#c9a860';
        if (x < 5.4 && v < arch + 2 && v > 1) return Math.floor(Math.atan2(v - 13, u - 49) * 5) % 2 ? '#a85a44' : '#efe4c8';
        if (v > 21 && v < 27.4 && x < 8.6) return letters('KAPALIÇARŞI', 17.2, 6.4, x > 8.3 || v < 21.6 || v > 26.8 ? '#c9a040' : '#1f4a3a', '#ecc85a')(u - 40.4, v - 21);
        if (v > 28.6 && v < 34.6 && x < 2.6) return Math.hypot(x * 2, v - 31.6) < 2.4 ? '#c0342c' : Math.hypot(x * 2, v - 31.6) < 3.6 ? '#d8b040' : (Math.floor(x * 4) + Math.floor(v)) % 2 ? '#3f7a4a' : '#d8b040';
        return x > 9.6 && x < 10.8 ? '#f0e6cc' : ashlar(shade(s, LEFT + 0.03), 5, 3, 1.8)(u, v);
      };
      g.solid(37, 45, 0, 24, 5, 36, { top: s, left: gate, right: ashlar(shade(s, RIGHT), 6, 3, 1.8) });
      g.solid(36.4, 44.6, 36, 25.2, 5.8, 1.6, plain('#ece0c4'));
      g.gableY(41, 46, 37.6, 16, 4, 5, '#8f969c', { over: 0.2, gable: '#d0c2a0' });
      g.solid(0, 50, 0, 100, 20, 0.6, { top: slabs('#ada492'), left: '#857c6c', right: '#9a9180' });
      flag(g, 34, 50, 0.6, 40);
    }, (g, f) => {
      for (let k = 0; k < 7; k++) lamp(g, [42.4 + k * 2.2, 50.6, 18 + (k % 2) * 2], pick(['#c9443a', '#3a78b8', '#e8b84a', '#3f8a6a', '#8a4a94'], k), (k + f) % 3 !== 0);
      for (const [i, n] of [[1, 0], [13, 1], [25, 2], [66, 3], [78, 4], [90, 5]]) {
        // carpets, lamps, copper and spices
        stall(g, i, 54, pick(['#a83c30', '#2f5f8a', '#d09a34'], n), [['#a83c30', '#2f4a7a'], ['#e8b84a', '#c98a3a'], ['#b87a4a', '#e0a868'], ['#c0542c', '#d8a030'], ['#7a3a5a', '#3f7a6a'], ['#c9a050', '#8a4a3a']][n], n, 0.6);
        if (n % 2 === 0) for (let k = 0; k < 4; k++) lamp(g, [i + 1 + k * 2, 61, 13], pick(['#c9443a', '#3a78b8', '#e8b84a', '#3f8a6a'], k + n), (k + f) % 2 === 0);
      }
      g.crowd(0, 62, 100, 7, 26, 35, 0.6, f);
      g.crowd(38, 52, 24, 9, 12, 36, 0.6, f);
    }),
};
export const bazaar = (p: Params): LandmarkSprite => (BAZAARS[String(p.style ?? '')] ?? BAZAARS.covered)();

// ---------------------------------------------------------------- crossings

function shibuya(): LandmarkSprite {
  return scene(A, 84, 2, 2, (g) => {
    const road = asphalt('#4b4d51');
    g.floor(0, 0, 0.1, A, 84, (u, v) => {
      const inI = v > 30 && v < 54;
      const inJ = u > 51 && u < 75;
      if (!inI && !inJ) return slabs('#b0aa9e')(u, v);
      const W = '#e6e3da';
      if (inI && inJ) {
        // the diagonal scramble
        const a = u - 63;
        const b = v - 42;
        for (const [d, l] of [[(a - b) * 0.707, (a + b) * 0.707], [(a + b) * 0.707, (a - b) * 0.707]]) if (Math.abs(d) < 3.6 && ((l + 60) % 2.6) < 1.3) return W;
        return road(u, v);
      }
      if (inI && ((u > 42 && u < 50) || (u > 76 && u < 84)) && v % 2.6 < 1.3) return W;
      if (inJ && ((v > 21 && v < 29) || (v > 55 && v < 63)) && u % 2.6 < 1.3) return W;
      if (inI && Math.abs(v - 42) < 0.2 && u % 6 < 3) return W;
      return road(u, v);
    });
    terrace(g, 0, 50, 16, 2, 51, (i, w, hv) => ({ i, j: 2, w, d: 25, h: 78 + (hv % 34), wall: pick(['#8f979c', '#b0aca4', '#6a737a'], hv), win: { frame: undefined, glass: '#6a8494', w: 1, h: 4.4, pitch: 2.4, floor: 7, sill: 1.4 }, ground: 11, shop: '#33383e', roof: 'flat', seed: hv % 97 }));
    g.solid(76, 2, 0, 42, 26, 92, { top: '#a8b2b8', left: curtain('#5f8094', 5, 4, 1.4), right: curtain('#86a8ba', 6, 4, 1.4) });
    roofTop(g, 76, 2, 92, 42, 26, '#c4ccd0', 3);
    // Hachikō on his plinth, under the station trees
    g.solid(24, 68, 0, 8, 6, 6, masonry('#9a948a', 3, 2, 1.4));
    const d = '#7a6a4c';
    g.turn(27, 71, 6, 9, (v) => (v < 6 ? 1.5 - v * 0.06 : 1.1), d);
    g.turn(28.6, 71.4, 6, 5, () => 0.5, shade(d, 1.1));
    g.ball(28, 71, 16.5, 1.2, d);
    g.dot(28, 71, 17, 1.5, 0, 2, 1.5, shade(d, 1.1));
    g.dot(28, 71, 20.5, -1.5, 0, 1.5, 2, shade(d, 0.8));
    g.dot(28, 71, 20.5, 1.5, 0.5, 1.5, 2, shade(d, 1.1));
    for (const i of [6, 14, 40]) g.tree(i, 72, 0, 7, '#5f8f48');
    for (const [i, j] of [[49, 29], [77, 56]]) {
      g.rod([i, j, 0], [i, j, 24], '#6a7076', 1);
      g.solid(i - 2, j - 0.4, 22, 4, 0.8, 3, { top: '#33373b', left: '#33373b', right: '#33373b' });
      g.dot(i, j, 24.5, -2.5, 0.5, 1.5, 1.5, '#4ad08a');
    }
  }, (g, f) => {
    const big = advert(1, 34, 46, f, 'SHIBUYA');
    g.wallY(28.1, 80, 114, 30, 76, (u, v) => big(u - 80, v - 30));
    for (let k = 0; k < 4; k++) {
      const ad = advert(k + 3, 11, 20, f);
      g.wallX(118.1, 4 + (k % 2) * 12, 15 + (k % 2) * 12, 24 + (k >> 1) * 24, 44 + (k >> 1) * 24, (u, v) => ad(u - 4 - (k % 2) * 12, v - 24 - (k >> 1) * 24));
    }
    for (const [i, w, z, h, k] of [[1, 14, 40, 24, 2], [17, 15, 30, 34, 0], [34, 15, 44, 22, 5]]) {
      const ad = advert(k, w, h, f, pick(['MUSIC', '', 'COFFEE'], k));
      g.wallY(27.2, i, i + w, z, z + h, (u, v) => ad(u - i, v - z));
      blade(g, i + w, 27, 14, 24, NEON[k], f, k);
    }
    g.signY(82, 28.2, 13, 30, 8, '#1f5a44', 'BOOKS COFFEE', '#f4f0e4');
    for (const [i, j] of [[6, 34], [96, 45], [112, 34]]) g.car(i, j, pick(['#e4e2dc', '#2f3338', '#d8a83c'], i), 9, true, 0.1);
    g.crowd(0, 28, 50, 3, 10, 52, 0.1, f);
    g.crowd(42, 30, 42, 24, 74, 53, 0.1, f * 2);
    g.crowd(52, 20, 22, 44, 34, 54, 0.1, f * 2);
    g.crowd(34, 62, 94, 20, 40, 55, 0.1, f);
  });
}
function abbeyRoad(): LandmarkSprite {
  return scene(A, 84, 2, 2, (g) => {
    terrace(g, 60, A, 13, 3, 57, (i, w, hv) => ({ i, j: 4, w, d: 20, h: 35 + (hv % 6), wall: pick(['#9a5a44', '#8a4c3a', '#a86a50'], hv), mat: 'brick', win: { h: 7.5, w: 0.6, pitch: 3.2, floor: 11, sill: 2.4, lintel: '#efe6d4' }, roof: 'pitch', roofC: '#5d626a', cornice: '#efe6d4', seed: hv % 97 }));
    // the white Georgian studio behind its forecourt wall
    const w = '#ece7da';
    g.solid(10, 4, 0, 44, 20, 38, { top: '#a8a49a', left: front({ wall: plaster(shade(w, 0.82), 3), u0: 10, u1: 54, z0: 0, z1: 38, h: 7.5, w: 0.65, pitch: 4.4, floor: 12, sill: 3, frame: '#f6f2e8', bars: true, glass: '#48545c', cornice: '#d8d2c2', plinth: '#bdb7a8', door: { u: 32, w: 1.1, h: 10, c: '#2f3338', surround: '#f6f2e8' } }), right: front({ wall: plaster(w, 4), u0: 4, u1: 24, z0: 0, z1: 38, h: 7.5, w: 0.65, pitch: 5, floor: 12, sill: 3, frame: '#ffffff', bars: true, glass: '#5a6870', cornice: '#efe9da' }) });
    g.gableX(10, 4, 38, 44, 20, 7, '#5d626a', { tile: 'slate', gable: plaster(w, 4) });
    for (let k = 0; k < 4; k++) g.solid(29, 24, 0, 6, 3.2 - k * 0.8, 1 + k * 0.9, plain('#d0c9ba'));
    for (const i of [20, 44]) g.solid(i, 9, 40, 2, 3, 13, { top: '#4a3a30', left: brick('#7a4c3a', 2), right: brick('#9a6450', 3) });
    g.solid(0, 27, 0, A, 6, 1.4, { top: slabs('#b5ada0'), left: '#8a8276', right: '#a0988a' });
    // the wall everyone writes on
    g.solid(8, 26.6, 1.4, 48, 1, 4.5, { top: '#dcd6c8', left: (u, v) => (h2(Math.floor(u * 3), Math.floor(v * 2), 4) % 7 === 0 ? pick(['#3a4a7a', '#7a3a3a', '#3a3a3c'], Math.floor(u)) : '#d0cabc'), right: '#e8e2d4' });
    for (const [i, j] of [[4, 29], [60, 29], [82, 29], [104, 29], [124, 29]]) g.tree(i, j, 1.4, 9.5, pick(['#4f7f3c', '#5f8c46', '#46743a'], i));
    g.floor(0, 33, 0.1, A, 25, (u, v) => {
      const W = '#e9e6dd';
      if (u > 55 && u < 71 && (v - 33.4) % 3 < 1.5) return W;
      if (u > 51.5 && u < 74.5 && (u < 53 || u > 73) && v % 2 < 0.8) return W;
      if (Math.abs(v - 45.5) < 0.2 && (u < 50 || u > 76) && u % 4 < 2.4) return W;
      return asphalt('#585a5e')(u, v);
    });
    g.solid(0, 58, 0, A, 26, 1.4, { top: (u, v) => (v < 66 ? slabs('#b5ada0')(u, v) : h2(Math.floor(u * 2), Math.floor(v * 2), 3) % 5 ? '#6f9a4e' : '#5f8a42'), left: '#8a8276', right: '#a0988a' });
    g.solid(0, 67, 1.4, A, 1, 4, { top: '#b0a898', left: brick('#7a4a3a', 3), right: brick('#96604a', 4) });
    for (let k = 0; k < 6; k++) g.tree(6 + k * 23, 73, 1.4, 8.5, k % 2 ? '#4f7f3c' : '#5f8c46');
  }, (g, f) => {
    // Belisha beacons
    for (const [i, j] of [[53, 32], [73, 59]]) {
      for (let z = 0; z < 22; z += 4) g.rod([i, j, 1.4 + z], [i, j, 5 + z], (z / 4) % 2 ? '#f2efe6' : '#1c1d20', 1.5);
      g.ball(i, j, 26, 1.2, f % 2 ? '#ffb43c' : '#c9742a');
    }
    // the parked white Beetle
    g.car(80, 34, '#ebe8de', 8, false, 0.1);
    g.turn(84, 35.8, 3, 4, (v) => 2.6 * Math.sqrt(Math.max(0, 1 - (v / 4) ** 2)), '#ebe8de', (az, v) => (v > 0.8 && v < 3 && (az * 5) % 1 > 0.2 ? '#56666e' : null));
    g.car(18, 48, '#2f4a66', 9, true, 0.1);
    g.car(104, 48, '#6a2a2a', 9, true, 0.1);
    // four walkers in step
    const W = [['#f0ede4', '#f0ede4', '#6a4a30'], ['#23252a', '#1c1d20', '#2a1c14'], ['#5a6470', '#5a6470', '#2a1c14'], ['#46628a', '#3f5a80', '#3a281c']];
    W.forEach(([c, t, hair], k) => {
      const at = [63 + (f % 2) * 0.5, 36.5 + (3 - k) * 5.4, 0.2] as const;
      const s = f % 2 ? 1 : -1;
      for (let q = 0; q < 7; q += 0.5) {
        g.dot(...at, -0.5 - s * (q / 7) * 2.2, -7 + q, 1.5, 0.5, shade(t, 0.8));
        g.dot(...at, -0.5 + s * (q / 7) * 2.2, -7 + q, 1.5, 0.5, t);
      }
      g.dot(...at, -1.5, -13.5, 3.5, 7, c);
      g.dot(...at, -1.5, -13.5, 1, 7, shade(c, 0.78));
      g.dot(...at, -2.5, -13, 1, 5, shade(c, 0.7));
      g.dot(...at, 2, -13, 1, 5, shade(c, 1.1));
      g.dot(...at, -1, -16.5, 2.5, 3, '#e2b48e');
      g.dot(...at, -1.5, -17.5, 3.5, 1.5, hair);
      g.dot(...at, -1.5, -16.5, 1, 3, hair);
      if (k !== 1) g.dot(...at, 0, -14.5, 1.5, 1, hair);
    });
    g.crowd(0, 59, A, 6, 9, 58, 1.4, f);
  });
}
export const crossing = (p: Params): LandmarkSprite => (p.style === 'shibuya' ? shibuya() : abbeyRoad());
