/** Water and green places: waterfalls, Pamukkale, geyser, sandstone pillars, rice terraces, dragon trees, Tianmen. */
import { FINE, h2, px, shade } from '../raster';
import { B, R, line, type LandmarkSprite, type Params } from '../landmarkProps';
import { UMB, boat, boulders, bush, cloudPine, folk, hipRoof, layer, leaves, mist, on, palm, pine, roll, scatter, scene, stamp, tree, walkers, type Sc } from '../lm3/nature';
import { Dots, clamp, crest, fbm, groundMat, inset, len2, massif, memo, ramp, rockMat, smooth, towers, vn, type LandOpts, type Mat } from './nature-terrain';

type Pt3 = [number, number];

/** A curtain of falling water along a lip line, from height z0 to z1, breaking into spray at the foot. */
function curtain(s: Sc, dots: Dots, lip: Pt3[], z0: number, z1: number, o: { full?: number; tint?: string; mid?: string; seed?: number; out?: number } = {}) {
  const { f } = s;
  const { full = 0.75, tint = '#a9cbd8', mid = '#dcecf2', seed = 0, out = 1.2 } = o;
  let run = 0;
  for (let k = 0; k + 1 < lip.length; k++) {
    const [i0, j0] = lip[k];
    const [i1, j1] = lip[k + 1];
    const n = Math.ceil(Math.max(Math.abs(i1 - i0), Math.abs(j1 - j0)) * 4);
    for (let m = 0; m < n; m++, run += 0.25) {
      const i = i0 + ((i1 - i0) * m) / n;
      const j = j0 + ((j1 - j0) * m) / n;
      const thick = vn(run * 0.16 + seed, 3 + seed) * 0.8 + vn(run * 0.5, seed) * 0.2;
      if (thick > full) continue;
      const a = s.q(i - 0.6, j - 0.6, z0 + 1);
      const b = s.q(i + out * 0.6, j + out, z1);
      const h = b.y - a.y;
      for (let y = 0; y < h; y += FINE) {
        const t = y / h;
        // strands stretch as they speed up
        const v = vn(run * 1.5 + seed, Math.sqrt(y) * 1.5 - f * 0.9) * 0.6 + vn(run * 3.4, y * 0.12 - f * 1.9) * 0.4;
        if (thick > full - 0.14 && v < 0.42) continue;
        dots.px(a.x + (b.x - a.x) * t, a.y + y, 1.5, FINE, v > 0.52 - t * 0.12 ? '#ffffff' : v > 0.34 ? mid : tint);
      }
    }
  }
}
/** Spray boiling up where the falls land. */
function spray(s: Sc, dots: Dots, x: number, y: number, w: number, h: number, seed: number, a = 0.5) {
  const { f } = s;
  for (let dy = 0; dy < h; dy += FINE)
    for (let dx = -w; dx < w; dx += FINE) {
      const t = dy / h;
      const e = 1 - (dx / w) ** 2 - t * t;
      if (e <= 0) continue;
      const v = vn((x + dx) * 0.13 + seed, (y - dy) * 0.16 + f * 0.7) * 0.7 + vn((x + dx) * 0.4, (y - dy) * 0.4 + f) * 0.3;
      const g = (v - 0.24) * e * 3.4 * a;
      if (g > 0.06) dots.px(x + dx, y - dy, FINE, FINE, '#f8fcff', Math.min(0.75, g));
    }
}
/** Rainbow standing in the mist. */
function bow(s: Sc, x: number, y: number, r: number) {
  const c = ['230,80,70', '240,150,60', '245,220,90', '100,200,110', '80,150,230', '130,90,200'];
  for (let k = 0; k < 6; k++)
    for (let a = 3.3; a < 5.9; a += 0.4 / r) {
      const e = Math.sin(((a - 3.3) / 2.6) * Math.PI);
      px(s.ctx, x + Math.cos(a) * (r - k * 1.2), y + Math.sin(a) * (r - k * 1.2), 1, 1, `rgba(${c[k]},${(0.3 * e).toFixed(2)})`);
    }
}

interface Fall { H: number; lips: Pt3[][]; edge: (i: number) => number; mat: Mat; river: (i: number, j: number) => boolean; base?: (i: number, j: number) => number; full?: number; water: [string, string]; rough: number; seed: number }
/** Signature water: each falls has its own lip line, rock and river. */
export function waterfall(p: Params): LandmarkSprite {
  const A = 128;
  const B0 = 40;
  const k = String(p.k ?? '');
  const jungle = !!p.jungle;
  const cfg = ((): Fall => {
    const line0 = (e: (i: number) => number, a: number, b: number): Pt3[] => { const r: Pt3[] = []; for (let i = a; i <= b; i += 1) r.push([i, e(i)]); return r; };
    switch (k) {
      case 'niagara': {
        // the Horseshoe, Goat Island, then the American Falls on their boulders
        const e = (i: number) => (i < 34 ? 20 + Math.sin(i / 3) : i < 44 ? 24 : i < 112 ? 24 - 17 * Math.sqrt(Math.max(0, 1 - ((i - 78) / 34) ** 2)) : 24);
        return { H: 82, edge: e, lips: [line0(e, 4, 30), line0(e, 44.5, 111.5)], river: (i) => i < 31 || (i > 44 && i < 112), mat: rockMat({ rock: '#86796a', rock2: '#6a6056', band: 8, dip: 0, scree: '#7f8a60', grass: '#5f9040', green: 999 }), full: 0.86, water: ['#7fc4b8', '#2f7f88'], rough: 6, seed: 1 };
      }
      case 'victoria': {
        const e = (i: number) => 15 + Math.sin(i / 7) * 1.5 + fbm(i * 0.2, 2, 2) * 2;
        return { H: 132, edge: e, lips: [line0(e, 2, 30), line0(e, 34, 70), line0(e, 75, 104), line0(e, 108, 127)], river: () => true, mat: rockMat({ rock: '#6a5548', rock2: '#55443a', band: 13, dip: 0, scree: '#5f7a44', wood: '#3f7038', woodTop: 34 }), base: (i, j) => (j > 33 + fbm(i * 0.14, 5, 2) * 3 ? 9 + roll(i, j, 4) : -99), full: 0.72, water: ['#8fb8b0', '#3f7f80'], rough: 7, seed: 2 };
      }
      case 'iguazu': {
        const e = (i: number) => 12 + Math.abs(Math.sin(i / 13)) * 5 + fbm(i * 0.2, 2, 2) * 3;
        return { H: 104, edge: e, lips: [line0(e, 3, 18), line0(e, 23, 40), line0(e, 45, 58), line0(e, 62, 86), line0(e, 92, 104), line0(e, 109, 124)], river: () => true, mat: rockMat({ rock: '#6d4a38', rock2: '#573a2e', band: 9, dip: 0, scree: '#5f8a40', wood: '#3a7a34', woodTop: 999 }), base: (i, j) => 46 * smooth(e(i) + 12 + fbm(i * 0.15, 3, 2) * 4, e(i) + 9 + fbm(i * 0.15, 3, 2) * 4, j) - 5, full: 0.7, water: ['#a3b8a4', '#6f9484'], rough: 8, seed: 3 };
      }
      case 'dettifoss': {
        const e = (i: number) => 17 + Math.sin(i / 9) * 1.2 + fbm(i * 0.25, 2, 2) * 2;
        return { H: 92, edge: e, lips: [line0(e, 26, 104)], river: (i) => i > 26 && i < 104, mat: rockMat({ rock: '#57534f', rock2: '#403d3c', band: 10, dip: 0, scree: '#6f6a62' }), full: 0.84, water: ['#a8a89c', '#6f746c'], rough: 9, seed: 4 };
      }
      case 'gullfoss': {
        const e = (i: number) => 11 + i * 0.06 + Math.sin(i / 8) * 1.4;
        return { H: 76, edge: e, lips: [line0(e, 14, 108)], river: (i) => i > 14 && i < 108, mat: rockMat({ rock: '#5f5850', rock2: '#48433e', band: 8, dip: 0, scree: '#7f8a50', grass: '#86a04c', green: 999 }), base: (i, j) => 36 * smooth(e(i) + 11 + Math.sin(i / 5) * 1.5, e(i) + 9.5 + Math.sin(i / 5) * 1.5, j) - 5, full: 0.82, water: ['#a8c8cc', '#5f909c'], rough: 6, seed: 5 };
      }
      case 'angelFalls': {
        const e = (i: number) => 14 + Math.sin(i / 11) * 3 + Math.sin(i / 4) * 1 + fbm(i * 0.16, 2, 3) * 4;
        return { H: 196, edge: e, lips: [line0(e, 62, 66.5)], river: (i) => i > 61 && i < 67, mat: rockMat({ rock: '#b08870', rock2: '#8f6a58', band: 17, dip: 0.02, scree: '#5f8044', wood: '#356a34', woodTop: 46, grass: '#4f7a3c', green: 999 }), base: (i, j) => 34 * smooth(e(i) + 13, e(i) + 2, j) * (Math.abs(i - 64) < 4 ? 0.3 : 1) - 5, full: 1, water: ['#8f8a5c', '#4f6a50'], rough: 12, seed: 6 };
      }
      default: {
        // Skogafoss: one square curtain between mossy walls
        const e = (i: number) => 14 + (Math.abs(i - 64) < 13 ? -4 : Math.min(9, (Math.abs(i - 64) - 13) * 0.35)) + fbm(i * 0.2, 2, 2) * 2;
        return { H: 128, edge: e, lips: [line0(e, 52, 76)], river: (i) => i > 52 && i < 76, mat: rockMat({ rock: '#5f574c', rock2: '#48423a', band: 11, dip: 0.03, scree: '#7f9a48', grass: '#6f9a40', green: 999, wood: '#7a9a44', woodTop: 90 }), base: (i, j) => 26 * smooth(9, 0, j - e(i)) * smooth(14, 22, Math.abs(i - 64)) - 5, full: 0.95, water: ['#9fc0c0', '#5f8a90'], rough: 9, seed: 7 };
      }
    }
  })();
  const { H, edge, river } = cfg;
  const flow = ramp(cfg.water[0]);
  const deepR = ramp(shade(cfg.water[0], 0.8));
  const land: LandOpts = {
    h: (i, j) => {
      const d = j - edge(i);
      if (d < 0) return H + (river(i, j) ? 0 : roll(i, j, 3) + 2);
      const t = cfg.base ? cfg.base(i, j) : -5;
      const foot = river(i, j) ? 0 : 0.2 * H * clamp(1 - d / 7) ** 1.4;
      const bank = k === 'dettifoss' || k === '' || k === 'icelandFalls' ? smooth(14, 26, Math.abs(i - 64) - 14 + (j - 20) * -0.3) * 9 - 5 : -5;
      return Math.max(t, foot > 1 ? foot : -5, bank);
    },
    sharp: true, rough: cfg.rough, soft: 1.1, shadow: 0.55, water: { shallow: cfg.water[0], deep: cfg.water[1], d: 7, surf: 0.8, mirror: 0.1, glint: 0.7 },
    mat: (q) => {
      if (q.z > H - 2 && q.st < 0.5 && river(q.i, q.j) && q.j < edge(q.i)) {
        // river gathering speed toward the lip
        const v = vn(q.i * 0.9, q.j * 0.35 + 7);
        q.t += v > 0.7 ? 4 : v > 0.55 ? 1.5 : 0;
        return v < 0.35 ? deepR : flow;
      }
      return cfg.mat(q);
    },
  };
  return scene(A, B0, land, (s) => {
    const { ctx, f } = s;
    const L = layer();
    const two = k === 'iguazu' || k === 'gullfoss';
    const mid = k === 'iguazu' ? 41 : 31;
    const q0 = s.q(0, B0, H);
    const dots = new Dots(q0.x, q0.y - B0 - 12, 2 * (A + B0), H + A + B0 + 20);
    for (const lip of cfg.lips) {
      const tint = p.grey ? '#a8a99e' : k === 'niagara' ? '#7fc0bc' : '#a9cbd8';
      const o = { full: cfg.full, tint, mid: p.grey ? '#d8d8ce' : '#dcecf2', seed: cfg.seed };
      if (two) {
        const at = (di: number): Pt3[] => lip.map(([i]) => [i, edge(i) + di + (k === 'iguazu' ? fbm(i * 0.15, 3, 2) * 4 : Math.sin(i / 5) * 1.5)]);
        curtain(s, dots, lip, H, mid, { ...o, out: 2 });
        curtain(s, dots, at(k === 'iguazu' ? 10 : 10), mid, 0, { ...o, seed: cfg.seed + 5, out: 2 });
      } else curtain(s, dots, lip, H, 0, o);
    }
    if (k === 'angelFalls') { const q = s.q(66, 20, 40); spray(s, dots, q.x, q.y + 20, 16, 80, 3, 0.5); }
    for (const lip of cfg.lips)
      for (let n = 3; n < lip.length; n += 8) {
        const [i, j] = lip[n];
        const q = s.q(i, j + (two ? 12 : 2), 0);
        spray(s, dots, q.x, q.y + 4, 13, Math.min(46, H * (p.tall ? 0.3 : 0.36)), n + i, k === 'victoria' ? 0.6 : 0.5);
      }
    if (k === 'victoria') for (let n = 0; n < 5; n++) { const q = s.q(14 + n * 25, 14, H); spray(s, dots, q.x, q.y + 26, 17, 62, n, 0.3); }
    dots.draw(ctx);
    const c = ['#3a7a34', '#4f9040', '#2f6430'];
    if (jungle) {
      scatter(s, L, 260, 4, (i, j, z) => (z > H - 3 && j < edge(i) - 1 && (k === 'angelFalls' ? Math.abs(i - 64) > 4 : vn(i * 0.13, j * 0.3) > 0.62)) || (z > 5 && z < 60 && j > edge(i) + 3), (x, y, n) => (n % 6 === 0 && k !== 'angelFalls' ? palm(ctx, x, y, 15, 3) : tree(ctx, x, y, 3 + (n % 3), c[n % 3])));
    } else if (k === 'niagara') scatter(s, L, 90, 4, (i, j, z) => z > H - 1 && i > 31 && i < 44 && j < 23, (x, y, n) => tree(ctx, x, y, 3 + (n % 2), c[n % 3]));
    else scatter(s, L, 26, 5, (i, j, z, sl) => z > 2 && z < 12 && sl < 3, (x, y) => bush(ctx, x, y, 2, '#8a9a50'));
    if (p.boat) {
      const q = s.q(70 + ((f * 2) % 3), 31);
      L.add(101, () => {
        // Maid of the Mist, her decks full of blue ponchos
        boat(ctx, q.x, q.y, 'canoe', f, '#e8ecee');
        px(ctx, q.x - 13, q.y - 5, 26, 5, '#e9edf0');
        px(ctx, q.x - 13, q.y - 1.5, 26, 1.5, '#2f4a7a');
        px(ctx, q.x - 9, q.y - 9, 18, 4, '#c8d0d6');
        px(ctx, q.x - 10, q.y - 10, 20, 1, '#ffffff');
        for (let n = 0; n < 17; n++) { px(ctx, q.x - 9 + n * 1.1, q.y - 12 + (n % 2) * 0.5, 1, 2, n % 3 ? '#3f7fd0' : '#5f9ae0'); px(ctx, q.x - 9 + n * 1.1, q.y - 13 + (n % 2) * 0.5, 1, 1, '#e4b894'); }
        for (let n = 0; n < 12; n++) px(ctx, q.x - 9 + n * 1.6, q.y - 7.5, 1, 1.5, '#3f7fd0');
        for (let n = -15; n < 15; n += 1) px(ctx, q.x + n, q.y + (h2(n + 20, f) % 3) * 0.5, 1, FINE, '#ffffff');
      });
    } else if (k !== 'angelFalls' && k !== 'victoria') walkers(s, L, 5, 8, 2, 30, 40, 9);
    L.run();
    if (p.rainbow) { const q = s.q(k === 'gullfoss' ? 84 : 76, 26); bow(s, q.x, q.y + 6, 44); }
  }, 3, 8);
}

/** Pamukkale: scalloped travertine basins brimming down a white hillside. */
export function pamukkale(_p: Params): LandmarkSprite {
  const A = 96;
  const B0 = 80;
  const N = 9;
  const lvl = (i: number, j: number) => {
    // each basin bulges outward between its neighbours
    const v0 = (B0 + 4 - (j + i * 0.14 + fbm(i * 0.05, j * 0.05, 2) * 12)) / 8.6;
    const k = Math.floor(v0);
    const w = 11 + (h2(k + 5, 3) % 5);
    const u = ((i + (h2(k + 5, 7) % 11)) / w) % 1;
    return v0 + (Math.sin(Math.abs(u) * Math.PI) - 0.6) * 0.55;
  };
  const white = [ramp('#f6f4ee'), ramp('#e9e8e4'), ramp('#ece2cf'), ramp('#d9cbb0')];
  const pool = ['#9fe0ea', '#74c8dc', '#c4eef2'].map(ramp);
  const grass = groundMat('#a5a468', '#93965c', '#b8b47c');
  const at = (i: number, j: number) => { const v = lvl(i, j); return [Math.min(N, Math.floor(v)), v - Math.floor(v)]; };
  const wet = (i: number, j: number) => { const [k, u] = at(i, j); return k >= 0 && k < N && u > 0.2 && u < 0.88 && h2(k, Math.floor((i + (h2(k + 5, 7) % 11)) / (11 + (h2(k + 5, 3) % 5))), 9) % 6 > 0; };
  return scene(A, B0, {
    h: (i, j) => {
      const [k, u] = at(i, j);
      if (k < 0) return 0.8;
      const z = k * 9.5 + (u < 0.2 ? 1.2 : 0) + 1;
      return (z + (k === N ? roll(i, j, 5) : 0)) * smooth(-1, 5, A - i);
    },
    sharp: true, rough: 1.5, soft: 0.95, shadow: 0.2,
    mat: (q) => {
      const [k, u] = at(q.i, q.j);
      if (k >= N) return q.n > 0.4 ? grass(q) : white[2];
      if (q.st > 0.34) {
        // dripping flutes and little stalactites
        const v = vn((q.i - q.j) * 1.5, q.z * 0.1);
        q.t += v > 0.6 ? 2.6 : v < 0.3 ? 0.6 : 1.8;
        return v < 0.2 ? white[2] : white[q.n > 0.62 ? 2 : v > 0.5 ? 0 : 1];
      }
      if (wet(q.i, q.j)) { q.t = u > 0.72 ? -1 : 1; return pool[u < 0.36 ? 2 : u < 0.62 ? 0 : 1]; }
      return white[0];
    },
  }, (s) => {
    const { ctx, f } = s;
    const L = layer();
    for (let n = 0; n < 420; n++) {
      const i = (h2(n, 5) % (A * 4)) / 4;
      const j = (h2(n, 6) % (B0 * 4)) / 4;
      if (!wet(i, j) || !s.land.seen(i, j) || (h2(n, f, 3) % 3)) continue;
      const q = s.g(i, j);
      px(ctx, q.x - 1, q.y, 2 + (n % 2), FINE, '#ffffff');
    }
    scatter(s, L, 26, 7, (i, j, z, sl) => z > 8 && sl < 2 && !wet(i, j), (x, y, k) => folk(ctx, x, y, k));
    L.run();
  }, 3, 2);
}

/** Zhangjiajie: quartz-sandstone pillars standing free, pines on every ledge, cloud between them. */
export function pillars(_p: Params): LandmarkSprite {
  const A = 128;
  const B0 = 80;
  const list: [number, number, number, number][] = [[10, 10, 8, 190], [26, 6, 6, 206], [40, 13, 5, 176], [54, 5, 7, 200], [70, 11, 5, 214], [84, 6, 6, 184], [100, 11, 6, 168], [115, 7, 6, 142], [8, 32, 5.5, 158], [21, 26, 4, 134], [34, 34, 6, 170], [51, 27, 4, 142], [64, 34, 5.5, 152], [82, 28, 4, 124], [96, 34, 5, 128], [112, 28, 4, 100], [14, 52, 4.5, 104], [44, 52, 4, 98], [76, 52, 4.5, 104], [104, 52, 4, 74], [28, 66, 3, 48], [60, 66, 3, 52], [90, 68, 3, 40]];
  const t = towers(list, 7, 0.45, 5);
  const rock = rockMat({ rock: '#b59a80', rock2: '#93765f', band: 8, dip: 0, scree: '#5f8a48', grass: '#4f8240', green: 999, wood: '#3f7038', woodTop: 24 });
  return scene(A, B0, { h: (i, j) => Math.max(t(i, j), 1 + 20 * smooth(80, 10, j) * smooth(0, 14, A - i) + roll(i, j, 3)), sharp: true, rough: 9, soft: 1, tall: 1, mat: rock }, (s) => {
    const { ctx, f } = s;
    const L = layer();
    const c = ['#3a6a38', '#4f8240', '#2f5a34'];
    list.forEach(([i, j, r], n) => {
      for (let k = 0; k < 5; k++) {
        const a = k * 1.26 + n;
        const di = i + Math.cos(a) * r * 0.5;
        const dj = j + Math.sin(a) * r * 0.5;
        on(s, L, di, dj, (x, y) => (k % 2 ? cloudPine(ctx, x, y, 6, k) : tree(ctx, x, y, 3 + (k % 3), c[(k + n) % 3])));
      }
    });
    scatter(s, L, 420, 5, (_i, _j, z, sl) => z < 30 || (z > 40 && sl < 14), (x, y, k) => (k % 3 ? tree(ctx, x, y, 3 + (k % 3), c[k % 3]) : pine(ctx, x, y, 9, '#2f5a36')));
    // cloud lies in banks between the rows
    for (let d = 40; d < 170; d += 22) L.add(d, () => mist(ctx, f, 3, 60 + ((d * 37) % 230), 80 + d, 90, 60));
    L.run();
  }, 3, 1);
}

/** Fly Geyser: three steaming cones stained by algae above their stepped pools. */
export function geyser(_p: Params): LandmarkSprite {
  const A = 50;
  const cones: [number, number, number, number][] = [[18, 18, 6.5, 50], [31, 16, 5.5, 38], [20, 31, 5.5, 34]];
  const mound = (i: number, j: number) => {
    let v = 0;
    for (const [ci, cj, r, h] of cones) {
      const d = len2(i - ci, j - cj) / (r * (1 + fbm(i * 0.3, j * 0.3, 2) * 0.3));
      if (d < 1.6) v = Math.max(v, 12 + (h - 12) * (1 - d / 1.6) ** 0.9 - (d < 0.14 ? 3 : 0));
    }
    return v;
  };
  const terr = (i: number, j: number) => {
    const d = len2(i - 24, j - 23) + fbm(i * 0.13, j * 0.13, 3) * 5 + Math.abs(Math.sin(Math.atan2(j - 23, i - 24) * 6)) * 1.8;
    return clamp((25 - d) / 3.4, 0, 5);
  };
  const c = ['#c4522c', '#dc8a34', '#6f9a3c', '#a83a28', '#e2b44c', '#4f8a4a'].map(ramp);
  const water = ['#a8d8d4', '#7fc0c0'].map(ramp);
  const pan = groundMat('#cdbb98', '#bfab88', '#d8c8a6');
  return scene(A, A, {
    h: (i, j) => { const v = terr(i, j); const k = Math.floor(v); return Math.max(mound(i, j), k * 2.8 + (k > 0 && v - k < 0.22 ? 1.2 : 0)) + 0.6; },
    sharp: true, rough: 5, soft: 0.9,
    mat: (q) => {
      const v = terr(q.i, q.j);
      if (mound(q.i, q.j) > 10) {
        const u = vn((q.i - q.j) * 0.9, q.z * 0.05);
        q.t += u > 0.66 ? 1.4 : u < 0.3 ? -1.4 : 0;
        const w = q.n * 1.4 + (q.z - 14) / 60 + (u - 0.5) * 0.9;
        return w > 1.15 ? c[4] : w > 0.92 ? c[1] : w > 0.62 ? c[0] : w > 0.42 ? c[3] : c[2];
      }
      if (v <= 0.05) return pan(q);
      const u = v - Math.floor(v);
      if (q.st < 0.3 && u > 0.26 && v < 5) { q.t += q.m > 0.86 ? 2.5 : 0.5; return water[u > 0.6 ? 1 : 0]; }
      return c[q.n > 0.6 ? 1 : q.n > 0.42 ? 4 : 0];
    },
  }, (s) => {
    const { ctx, f } = s;
    const L = layer();
    cones.forEach(([i, j, , h], n) => L.add(i + j, () => {
      const q = s.q(i, j, h - 2);
      const H = [78, 58, 50][n];
      const lean = [0, 0.5, -0.45][n];
      for (let v = 0; v < H; v += FINE) {
        const t = v / H;
        const w = 1.4 + t * 7;
        for (let u = -w; u < w; u += FINE) {
          const r = vn((u + 20) * 0.8 + n * 9, v * 0.2 - f * 1.5);
          if (r < 0.28 + t * 0.34 + (Math.abs(u) / w) * 0.2) continue;
          px(ctx, q.x + u + lean * v * t, q.y - v, FINE, FINE, t < 0.35 ? (r > 0.55 ? '#ffffff' : '#cfe4ee') : `rgba(246,250,252,${(0.95 - t * 0.55).toFixed(2)})`);
        }
      }
      for (let k = 0; k < 20; k++) {
        const a = (h2(k, n, f) % 100) / 100;
        px(ctx, q.x + (a - 0.5) * 22 + lean * 6, q.y - H * 0.6 * (1 - (a * 2 - 1) ** 2) + (h2(k, f) % 12), FINE, 1, '#e8f4fa');
      }
    }));
    scatter(s, L, 24, 4, (i, j, z) => z < 1.6 && terr(i, j) < 0.01, (x, y) => bush(ctx, x, y, 2, '#8f9a58'));
    L.run();
  }, 3, 6);
}

/** Socotra's dragon's-blood tree: a bare trunk forking and forking again under a tight umbrella. */
function dragonTree(s: Sc, x: number, y: number, h: number, k: number) {
  const v = k % 3;
  stamp(s.ctx, `dr${h}${v}`, x, y, 60, h + 18, 30, h + 15, (c) => {
    const by = h + 15;
    const wood = (x0: number, y0: number, x1: number, y1: number, w: number) => {
      const n = Math.ceil(len2(x1 - x0, y1 - y0) * 2);
      for (let t = 0; t <= n; t++) {
        const px0 = x0 + ((x1 - x0) * t) / n;
        const py0 = y0 + ((y1 - y0) * t) / n;
        px(c, px0 - w / 2, py0, w / 2, 1, '#7a6a5c');
        px(c, px0, py0, w / 2, 1, '#b8a694');
      }
    };
    const top = by - h * 0.5;
    wood(30, by, 30, top, 6);
    px(c, 27, by - 1.5, 6, 2, '#8a7a6a');
    const R0 = h * 0.52;
    const tip: Pt3[] = [];
    const fork = (x0: number, y0: number, a: number, l: number, d: number) => {
      const x1 = x0 + Math.sin(a) * l * 1.25;
      const y1 = y0 - Math.cos(a) * l;
      wood(x0, y0, x1, y1, d + 0.5);
      if (d > 0.6) { fork(x1, y1, a - 0.34 + v * 0.03, l * 0.62, d * 0.62); fork(x1, y1, a + 0.32, l * 0.62, d * 0.62); } else tip.push([x1, y1]);
    };
    for (const a of [-1.02, -0.52, 0, 0.5, 1]) fork(30, top + 1, a, h * 0.2, 1.8);
    // the crown: a shallow dome of stiff rosettes, dense above and flat below
    const cy = by - h * 0.8;
    const cl: [number, number, number][] = [];
    for (let u = -1; u <= 1; u += 0.1) for (let r = 0; r < 3; r++) cl.push([30 + u * R0, cy - (1 - u * u) ** 0.5 * h * 0.3 * (1 - r * 0.36) + (h2(R(u * 10) + 20, r, v) % 3) * 0.5, 2.6]);
    leaves(c, cl, ['#5f8a4c', '#547f48', '#6a9450'][v], k, 0.6);
    for (let u = -R0; u < R0; u += 1) if (h2(R(u) + 60, v) % 2) px(c, 30 + u, cy + 1.5, FINE, 1.5, '#3f6038');
  });
}
export function dragonTrees(_p: Params): LandmarkSprite {
  const A = 100;
  const B0 = 76;
  const m = massif(A, B0, [[[0, 34, 50], [4, 18, 96], [14, 6, 130], [30, 2, 104], [50, 0, 124], [72, 0, 80], [98, 0, 40]]], 5, { amp: 0.28, freq: 0.09, hollow: 0.6 });
  const rocks0 = memo(A, B0, boulders([[24, 58, 3.5, 7], [70, 40, 4, 9], [52, 66, 3, 6], [84, 60, 3.5, 7], [40, 34, 3, 7], [12, 48, 3, 6]]));
  const rock = rockMat({ rock: '#a09488', rock2: '#877b72', band: 0, scree: '#b8a890', grass: '#8f9458', green: 70, floor: '#c4a47c', floorTop: 6 });
  const soil = groundMat('#c8a47a', '#ba946c', '#a59a64', '#d2b28a');
  return scene(A, B0, { h: (i, j) => Math.max(m(i, j), rocks0(i, j), 1 + roll(i, j, 5) * inset(i, j, A, B0, 8)), sharp: true, rough: 8, soft: 1.4, tall: 0.9, mat: (q) => (rocks0(q.i, q.j) > 1.5 || q.z > 9 ? rock(q) : soil(q)) }, (s) => {
    const L = layer();
    const at: [number, number, number][] = [[18, 34, 58], [42, 24, 64], [66, 22, 56], [88, 24, 48], [28, 56, 54], [56, 46, 66], [82, 46, 52], [12, 66, 44], [46, 68, 46], [72, 66, 54], [92, 68, 40]];
    at.forEach(([i, j, h], k) => on(s, L, i, j, (x, y) => dragonTree(s, x, y, h, k)));
    scatter(s, L, 110, 6, (_i, _j, z) => z < 9, (x, y, k) => bush(s.ctx, x, y, 2, k % 3 ? '#8f9a52' : '#6f8448'));
    on(s, L, 36, 48, (x, y) => folk(s.ctx, x, y, 2));
    on(s, L, 60, 62, (x, y) => folk(s.ctx, x, y, 5));
    L.run();
  });
}

/** Tianmen: a gate through the summit wall, and 999 steps climbing to it. */
export function mountainGate(_p: Params): LandmarkSprite {
  const A = 128;
  const B0 = 70;
  const gi = 60;
  const e = (i: number) => 24 + Math.sin(i / 9) * 3 + fbm(i * 0.12, 3, 3) * 6 - Math.abs(i - gi) * 0.06;
  const H = (i: number) => (208 - Math.abs(i - gi) * 0.55 + (vn(i * 0.12, 4) - 0.5) * 34) * smooth(-2, 12, A - i);
  const open = (i: number) => Math.abs(i - gi) < 15;
  const ramp0 = (i: number, j: number) => { const t = clamp((B0 - 5 - j) / (B0 - 5 - 20)); return 74 * t * smooth(26, 5, Math.abs(i - gi) + fbm(i * 0.1, j * 0.1, 2) * 5); };
  const stair = (i: number, j: number) => Math.abs(i - gi) < 4.2 && j > 19 && j < B0 - 5;
  const rock = rockMat({ rock: '#a89c8c', rock2: '#857a6e', band: 13, dip: 0.04, scree: '#6f8f50', grass: '#5a8840', green: 999, wood: '#3f7038', woodTop: 72 });
  const step = [ramp('#d9d2c4'), ramp('#bdb5a6')];
  const slabTop = (i: number, j: number) => H(i) + roll(i, j, 6);
  /** The summit here is a wall, not a block: daylight shows through the gate. */
  const behind = (i: number, j: number) => i > gi - 36 && i < gi + 14 && j < e(i) - 4.5;
  return scene(A, B0, {
    h: (i, j) => {
      const d = j - e(i);
      const r = ramp0(i, j);
      if (behind(i, j)) return 30;
      if (d < 0 && !open(i)) return slabTop(i, j);
      const st = stair(i, j) ? 74 * clamp((B0 - 5 - j) / (B0 - 25)) : -9;
      return Math.max(1, r + (r > 3 ? roll(i, j, 3) : 0) - (stair(i, j) ? 99 : 0), st, open(i) && d < 0 ? 74 : 0, d < 9 && !open(i) ? 44 * (1 - d / 9) ** 1.4 : 0);
    },
    slab: (i, j) => {
      if (Math.abs(i - gi) > 16 || j > e(i) || j < e(i) - 5) return null;
      const u = (i - gi) / 15;
      const lo = Math.abs(u) < 1 ? 74 + 84 * (1 - Math.abs(u) ** 2.6) ** 0.5 : 70;
      return [lo, slabTop(i, j)];
    },
    sharp: true, rough: 7, soft: 1.1, shadow: 0.6,
    mat: (q) => {
      if (stair(q.i, q.j) && q.z < 80) { if (Math.abs(q.i - gi) > 3.5) { q.t += 1; return step[0]; } return step[(q.j * 1.6) % 1 < 0.5 ? 0 : 1]; }
      return rock(q);
    },
    slabMat: rock,
  }, (s) => {
    const { ctx } = s;
    const L = layer();
    const c = ['#3a6a36', '#4f8440', '#2f5a32'];
    scatter(s, L, 460, 5, (i, j, z, sl) => !stair(i, j) && Math.abs(i - gi) > 5.5 && z > 1 && (z < 80 ? sl < 9 : sl < 5), (x, y, k) => (k % 3 ? tree(ctx, x, y, 3 + (k % 3), c[k % 3]) : pine(ctx, x, y, 10, '#2f5a36')));
    for (let j = 20; j < B0 - 4; j += 0.5) L.add(gi + j + 0.2, () => {
      // the stair itself, flight by flight between its parapets
      const z = 74 * clamp((B0 - 5 - j) / (B0 - 25)) + 1;
      const a = s.q(gi - 4, j, z);
      const landing = j % 9 < 1.5;
      for (let u = 0; u < 16; u += FINE) px(ctx, a.x + u, a.y + u / 2, FINE, 2.5, u < 1.5 || u > 14.5 ? '#efe8da' : landing ? '#cfc7b8' : (j * 2) % 2 ? '#a39b8d' : '#d6cebf');
    });
    for (let n = 0; n < 16; n++) {
      const j = 24 + n * 2.6;
      on(s, L, gi - 2 + (h2(n, 4) % 5), j, (x, y) => folk(ctx, x, y, n));
    }
    L.add(200, () => {
      // cable car across the valley
      const a = s.q(100, 66, 6);
      const b = s.q(108, 18, 186);
      line(ctx, a.x, a.y, b.x, b.y, '#4a4f54', FINE);
      for (const t of [0.25, 0.5, 0.75]) { const x = a.x + (b.x - a.x) * t; const y = a.y + (b.y - a.y) * t; px(ctx, x, y, FINE, 3, '#4a4f54'); px(ctx, x - 2, y + 3, 4.5, 4, '#c8503c'); px(ctx, x - 1.5, y + 4, 3.5, 1.5, '#bcd8e4'); }
    });
    L.run();
  });
}

/** Rice terraces: every contour of the hill walled and flooded or green. */
export function riceTerraces(p: Params): LandmarkSprite {
  const A = 128;
  const B0 = 84;
  const k = String(p.k ?? '');
  const bali = k === 'tegallalang';
  const longji = k === 'longji';
  const sapa = k === 'sapa';
  const STEP = bali ? 8 : longji ? 5.5 : 7;
  const hill = (i: number, j: number) => {
    const w = fbm(i * 0.03 + k.length, j * 0.03, 3) * 16;
    if (bali) return Math.max(0, 78 - (j + w) * 0.9 + 12 * Math.sin((i + j * 0.4) / 13) - 10) + 26 * smooth(30, 4, len2(i - 100, j - 34));
    if (longji) return Math.max(crest(i + w * 0.4, j + w * 0.4, [[2, 6, 124], [26, 20, 104], [50, 22, 92], [70, 38, 66], [96, 46, 44], [116, 66, 14]], 2.1), crest(i, j, [[60, 0, 122], [92, 10, 92], [122, 24, 40]], 2.3), crest(i, j, [[2, 40, 84], [26, 58, 48], [44, 76, 14]], 2.1));
    return Math.max(crest(i + w * 0.5, j + w * 0.5, [[0, 0, sapa ? 120 : 150], [40, 4, sapa ? 108 : 138], [86, 2, 116], [126, 6, 60]], 1.7), crest(i + w * 0.5, j, [[20, 4, 128], [30, 34, 78], [38, 66, 22]], 1.8), crest(i, j + w * 0.4, [[86, 2, 116], [84, 34, 70], [90, 64, 20]], 1.9));
  };
  const body = (i: number, j: number) => hill(i, j) * smooth(0, 14, A - i) * smooth(0, 11, B0 - j) + 1;
  const tops = bali ? 999 : longji ? 118 : sapa ? 104 : 124;
  const lv = memo(A, B0, (i: number, j: number) => body(i, j) / STEP);
  const cols = (sapa ? ['#c9b84c', '#a8b04a', '#dcc860', '#86a444'] : longji ? ['#7fae4c', '#9abb54', '#6a9a44'] : bali ? ['#6fb044', '#86c050', '#5a9a3c'] : ['#7fae48', '#6a9a40', '#94bc54']).map(ramp);
  const sky = ['#b8d4e0', '#93bcd0'].map(ramp);
  const wall = ramp(k === 'banaue' ? '#8a8070' : '#8f7450');
  const lip = ramp('#5f8a38');
  const wood = rockMat({ rock: '#7f7a68', wood: '#2f6434', woodTop: 999, grass: '#4f8a3c', green: 999 });
  const plot = (i: number, n: number) => h2(n + 3, Math.floor((i + (h2(n + 3, 5) % 13)) / 15), 6) % 10;
  return scene(A, B0, {
    h: (i, j) => {
      const v = lv(i, j);
      const z = v * STEP;
      if (z > tops) return z;
      const n = Math.floor(v);
      return n * STEP + (v - n < 0.16 ? 0.9 : 0) + 0.6;
    },
    sharp: true, soft: 0.95, rough: 0, shadow: 0.5,
    mat: (q) => {
      const v = lv(q.i, q.j);
      if (v * STEP > tops) return wood(q);
      if (q.st > 0.3) { if (vn(q.i * 1.2, q.z * 0.5 + q.j) > 0.62) return lip; return wall; }
      const n = Math.floor(v);
      const u = v - n;
      if (u < 0.16) return lip;
      const g = plot(q.i - q.j * 0.3, n);
      if (g < (longji ? 6 : k === 'banaue' ? 3 : bali ? 2 : 1)) { q.t = 1 + (q.m > 0.92 ? 2 : 0) - (u < 0.3 ? 1.5 : 0); return sky[(q.n + u) % 1 > 0.5 ? 0 : 1]; }
      // rows of rice
      q.t += Math.sin((q.i + q.j * 0.3) * 5) > 0.4 ? 0.9 : -0.3;
      return cols[g % cols.length];
    },
  }, (s) => {
    const { ctx, gx, gy, f } = s;
    const L = layer();
    const c = ['#3a7034', '#4f8a40', '#2f6030'];
    if (!bali) scatter(s, L, 420, 4, (i, j, z) => z > tops - 3 || vn(i * 0.09 + 4, j * 0.09) > 0.76, (x, y, n) => (n % 3 ? tree(ctx, x, y, 3 + (n % 3), c[n % 3]) : pine(ctx, x, y, 11, '#2f5e36')));
    else scatter(s, L, 90, 4, (i, j, z) => z > 1 && vn(i * 0.09 + 4, j * 0.09) > 0.55, (x, y, n) => (n % 4 ? palm(ctx, x, y, 22 + (n % 4) * 4, n % 2 ? 6 : -6) : bush(ctx, x, y, 4, '#4f9a3c')));
    const homes: [number, number][] = k === 'banaue' ? [[34, 44], [42, 48], [36, 52], [88, 44], [96, 48], [62, 62]] : longji ? [[48, 28], [56, 30], [52, 35], [60, 37], [44, 33]] : bali ? [[24, 40], [98, 32]] : [[36, 46], [84, 50], [92, 56], [60, 58]];
    homes.forEach(([i, j], n) => {
      const z = s.land.at(i + 3, j + 3);
      L.add(i + j + 8, () => {
        if (k === 'banaue') {
          // Ifugao hut: a cube on four posts under a steep thatched pyramid
          for (const [a, b] of [[0.5, 0.5], [5, 0.5], [0.5, 5], [5, 5]]) { const q = s.q(i + a, j + b, z); px(ctx, q.x - FINE, q.y - 5, 1, 5, '#5a4230'); }
          B(ctx, gx, gy, i, j, z + 5, 6, 6, 4, { top: '#8a6a48', left: '#5f4630', right: '#86664a' });
          hipRoof(ctx, gx, gy, i - 1.5, j - 1.5, z + 8, 9, 9, 13, '#a88a5a');
        } else if (bali) {
          for (const [a, b] of [[0.5, 0.5], [6, 0.5], [0.5, 5], [6, 5]]) { const q = s.q(i + a, j + b, z); px(ctx, q.x - FINE, q.y - 8, 1, 8, '#7a5a3c'); }
          B(ctx, gx, gy, i, j, z + 1, 7, 6, 1.5, '#b08a5c');
          hipRoof(ctx, gx, gy, i - 1, j - 1, z + 8, 9, 8, 7, '#a08a58');
        } else {
          B(ctx, gx, gy, i, j, z, 8, 6, 9, { top: '#8a6444', left: '#6a4a32', right: '#96704e' });
          for (let u = 1; u < 7; u += 2) { const q = s.q(i + u, j + 6, z + 4); px(ctx, q.x, q.y - 2, 1.5, 2, '#e0c078'); }
          hipRoof(ctx, gx, gy, i - 1, j - 1, z + 9, 10, 8, 6, longji ? '#5f5a58' : n % 2 ? '#8a7a68' : '#a08a5c');
        }
      });
    });
    scatter(s, L, 26, 8, (i, j, z, sl) => z > 6 && z < 90 && sl < 1.5 && j > 24 && i > 4, (x, y, n) => {
      folk(ctx, x, y, n);
      px(ctx, x - 1.5, y - 7.5, 3.5, 1, '#d8c080'); // conical straw hat
      if (n % 5 === 0 && !longji) px(ctx, x + 3, y - 4, FINE, 4, UMB[n % 5]);
    });
    if (longji || sapa) mist(ctx, f, 6, 90, 110, 260, 70);
    L.run();
  }, 2, 1);
}
