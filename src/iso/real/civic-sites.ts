/** Big sites seen from above: the Pool of Abraham, the Panama locks, Istanbul Airport. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { RES, px, type C2 } from '../raster';
import { Scene, ZP, mix, rnd, sh, still, vn, type Tex, type V } from './civic-scene';
import {
  ashlar, clay, column, cupola, curtain, cypress, drum, finial, folk, framed, hip, keep, lawn, paving, plaster, ripples, rock, tree, windows, type Row,
} from './civic-kit';

const F = Math.floor;
const mod = (a: number, b: number) => ((a % b) + b) % b;
const at = (s: Scene, i: number, j: number, z: number): [number, number] => [s.gx + 2 * (i - j), s.gy + i + j - z];
/** Sun glints on water, shifting between frames. */
function glints(ctx: C2, s: Scene, f: number, [i, j, a, b]: [number, number, number, number], z: number, n: number) {
  for (let k = 0; k < n; k++) {
    const [x, y] = [i + rnd(k, 1 + f * 7, i) * a, j + rnd(k, 2 + f * 7, j) * b];
    if (s.sees(x, y, z)) px(ctx, ...at(s, x, y, z), 1 + (k % 3) * 0.5, 0.5, 'rgba(232,246,252,0.7)');
  }
}
const turk = (u: number, q: number) => (Math.hypot(u - 1.6, (q - 3) / ZP) < 0.75 && Math.hypot(u - 1.95, (q - 3) / ZP) > 0.55 ? 0xffffff : Math.hypot(u - 2.7, (q - 3) / ZP) < 0.25 ? 0xffffff : 0xe30a17);

// ---------------------------------------------------------------- Balıklıgöl

/** Halil-ür Rahman pool in Urfa: the Rizvaniye mosque's arcade mirrored in water thick with carp, the castle's two columns above. */
function fishPool(): LandmarkSprite {
  const POOL: [number, number, number, number] = [3, 30, 94, 22];
  const Z = 2.6;
  return still(100, 70, (s) => {
    const stone = 0xdcc69e;
    const st = ashlar(stone, 5, 2.8, 1.7, 0.09);
    const T = 0xf0e0bc;
    s.box(0, 0, 0, 100, 70, 0.8, 0xb39c74, paving(0xd6c39c, 1.8));
    // the castle rock, its wall, and the two Corinthian columns
    const hill = (i: number, j: number) => { const e = Math.min(i + 1, 101 - i) / 12; return (54 + 12 * vn(i / 12, 1, 3)) * Math.min(1, Math.max(0, (13.5 - j) / 9 + (vn(i / 4, j / 3, 3) - 0.5) * 0.3)) ** 0.6 * Math.min(1, Math.max(0, e)) ** 0.5; };
    s.terrain(0, 0, 100, 14, 1, hill, rock(0xc2a273, { grass: 0x9c9a56, flat: 0.84, bed: 5, tilt: 0.1 }));
    const cw = ashlar(0xcbb083, 6, 3, 1.8, 0.14);
    curtain(s, 10, 4, 90, 4, 46, 20, cw, 2, true);
    for (const i of [12, 30, 70, 87]) keep(s, i - 3, 2, 44, 6, 5, 30, cw);
    for (const i of [46, 55]) { s.box(i - 1.8, 2.4, 56, 3.6, 3.6, 8, cw, T); s.lathe(i, 4.2, 64, [[1.6, 0], [1.3, 1.6], [1.15, 42], [1.5, 43], [2, 49], [2.1, 50]], (az, q) => (q > 43 ? (mod(az * 12, 1) < 0.5 ? T : 0xb59a6c) : mod(q, 6) < 0.6 ? 0xb99d70 : T), { seg: 16 }); }
    s.line([20, 4, 66], [20, 4, 90], 0xd5d9dc, 1); s.wall(20, 4, 24, 4, 84, 90, turk);
    // the mosque: prayer hall with three domes, long arcade on the water, minaret
    const rows: Row[] = [{ b: 5, t: 13, w: 0.6, arch: 2 }, { b: 18, t: 22, w: 0.4, arch: 1 }];
    s.box(4, 15, 0.8, 92, 9, 17, windows(framed(st, T, 2, 2, 0.6), 4, [rows[0]], T), paving(0xcdb78e, 1.4));
    s.box(30, 13, 0.8, 36, 11, 27, windows(framed(st, T, 2, 2, 0.6), 4, rows, T), paving(0xcdb78e, 1.4));
    for (const [i, r] of [[37, 4.6], [48, 5.4], [59, 4.6]] as const) { drum(s, i, 18.6, 27.8, r, 5, stone, 8); cupola(s, i, 18.6, 32.8, r + 0.2, r * 2.2, 0x9aa6ae); finial(s, i, 18.6, 32 + r * 2.2, 5); }
    // arcade
    const P = 4;
    for (let k = 0; k <= 23; k++) column(s, 4 + k * P, 27.6, 0.8, 0.5, 9.6, 0xe9d8b2);
    s.wall(4, 27.9, 96, 27.9, 7, 18, (u, q) => { const v = Math.abs(mod(u, P) - P / 2); return q > 9.6 ? sh(T, 1.05) : q > 9 ? sh(stone, 0.72) : q < 3 + 5.4 * Math.sqrt(Math.max(0, 1 - (v / 1.95) ** 2)) + 0.4 ? (F(u * 2.6) % 2 ? 0xb98a5a : T) : st(u, q, 9, 9); }, { cut: (u, q) => { const v = Math.abs(mod(u, P) - P / 2); return v < 1.5 && q < 3 + 4.4 * Math.sqrt(1 - (v / 1.5) ** 2); } });
    s.wall(96, 24, 96, 27.9, 0.8, 18, st, { cut: (u, q) => u > 0.8 && u < 3.2 && q < 13 }); s.flat(4, 24, 18, 92, 3.9, paving(0xd2bd94, 1.4));
    for (let k = 0; k < 11; k++) cupola(s, 8.2 + k * 8.36, 25.9, 18, 1.7, 4, 0x9aa6ae);
    // minaret, square foot, one balcony
    s.box(88, 15, 17, 6, 6, 9, framed(st, T, 1, 1.4, 0.5), T);
    s.lathe(91, 18, 26, [[2.2, 0], [1.7, 4], [1.6, 38], [2.8, 41], [2.8, 45], [1.4, 45.2], [1.35, 58], [1.8, 58.6], [0.1, 74]], (az, q) => (q > 58.4 ? 0x8f9ca6 : q > 41 && q < 45 ? (mod(az * 20, 1) < 0.5 ? T : 0xb99a6a) : mod(q, 12) < 1 ? T : st(az * 10, q, 9, 9)), { seg: 20 }); finial(s, 91, 18, 98, 6);
    // pool: dressed rim, green water with the arcade hanging upside down in it
    const [i, j, a, b] = POOL;
    s.box(i - 2, j - 1.6, 0.8, a + 4, b + 3.4, 2.4, [st, st], paving(0xeadab4, 1.6));
    s.flat(i, j, Z + 0.7, a, b, (u, q) => {
      const d = q / ZP;
      const x = mod(u - d + Math.sin(q * 1.1) * 0.35 + 1, P) - P / 2;
      const w = ripples(0x3f8580)(u, q, 1, 1);
      if (d < 0.5) return sh(0x2f5f5c, 0.9);
      if (d < 5.6) return mix(w, Math.abs(x) > 1.45 || d > 4 ? 0xdcc69e : 0x3a4a40, 0.42 - d * 0.03);
      return mix(w, 0x2f6a58, 0.2 + 0.3 * vn(u / 9, q / 16, 5));
    });
    // promenade: plane trees, rose beds, families feeding the fish, tea tables
    for (let k = 0; k < 6; k++) { const x = 9 + k * 16.4; s.box(x - 2.4, 60.4, 0.8, 4.8, 4.8, 1.6, T, lawn(0x79a850)); tree(s, x, 62.8, 2, 2.7, k % 2 ? 0x6b9a48 : 0x5a8a40, k); for (let q = 0; q < 6; q++) s.mark(x - 2 + q * 0.8, 65, 2.4, [0xe0324a, 0xf06a9a, 0xf5f6fa][q % 3], 2, 2); }
    for (let k = 0; k < 20; k++) folk(s, 5 + rnd(k, 1) * 90, 54.6 + rnd(k, 2) * 2.4, 0.8, k);
    for (let k = 0; k < 14; k++) folk(s, 5 + rnd(k, 3) * 90, 58 + rnd(k, 4) * 10, 0.8, k + 40);
    for (let k = 0; k < 5; k++) { const x = 17 + k * 16.4; s.box(x, 58.4, 0.8, 2.6, 1.8, 3, 0x7a5236, 0xb98a5a); s.mark(x + 1.3, 59.4, 4, 0xc0392b, 2, 2); s.lathe(x + 5, 60, 0.8, [[0.15, 0], [0.15, 8], [2.4, 8.2], [0.1, 11]], (az) => (mod(az * 8, 1) < 0.5 ? 0xf5f1e6 : 0xc0392b), { seg: 16 }); }
    for (const x of [2, 98]) cypress(s, x, 66, 0.8, 1.2, 24, 0x3f6236, x);
  }, (ctx, s, f) => {
    const [i, j, a, b] = POOL;
    // carp: loose shoals drifting, dense boils where people throw feed
    for (let k = 0; k < 150; k++) {
      const swarm = k < 78;
      const c = swarm ? 12 + (k % 5) * 18 : 0;
      const ang = rnd(k, 5) * 6.28 + f * 0.5;
      const r = 0.5 + rnd(k, 6) * 4;
      const x = swarm ? c + Math.cos(ang) * r * 1.3 : i + 2 + mod(rnd(k, 1) * a + f * (k % 2 ? 1.1 : -1.1), a - 4);
      const y = swarm ? j + b - 3.6 + Math.sin(ang) * Math.min(r, 3) : j + 5 + rnd(k, 2) * (b - 7);
      if (!s.sees(x, y, Z + 0.7)) continue;
      const [X, Y] = at(s, x, y, Z + 0.7);
      const col = k % 7 === 0 ? '#f0e6d2' : k % 3 === 0 ? '#e08a3a' : '#5a5038';
      px(ctx, X, Y, 1.5, 0.5, col);
      px(ctx, X + (k % 2 ? 1.5 : -0.5), Y + (k % 2 ? 0.5 : -0.5), 0.5, 0.5, col);
    }
    glints(ctx, s, f, POOL, Z + 0.7, 34);
  }, 3, 2);
}

// ---------------------------------------------------------------- Panama Canal

const STEPS: [number, number, number][] = [[0, 42, 25], [42, 43, 15], [85, 43, 5]]; // chamber: from i, length, water level
const LANES: [number, number][] = [[12, 20], [42, 20]]; // j, width
/** Loaded container ship along X, bow toward +i. */
function ship(s: Scene, i: number, j: number, z: number, len: number, w: number, hull: number, seed: number, name: number) {
  const H = 11;
  const plan: [number, number][] = [[i, j + 1], [i, j + w - 1], [i + 1.4, j + w], [i + len - 6, j + w], [i + len - 2, j + w * 0.76], [i + len, j + w / 2], [i + len - 2, j + w * 0.24], [i + len - 6, j], [i + 1.4, j]];
  const paint: Tex = (u, q) => (q < 1.6 ? 0x9a3226 : q < 2.2 ? 0xe9e6dc : q > H - 0.7 ? 0xe9e6dc : W4(u, q, len) ? name : sh(hull, 0.92 + (vn(u / 4, q / 5, seed) - 0.5) * 0.2));
  s.prism(plan, z, z + H, paint, 0x8a4a3a);
  const cols = [0xb5392c, 0x2a6fa8, 0x2f8a55, 0xd98a2a, 0x7a4a8a, 0x1f8a80, 0xc8602a, 0x8a9296, 0xe6e2d6];
  const n = F((len - 16) / 3.2);
  for (let k = 0; k < n; k++) {
    const x = i + 8.4 + k * 3.2;
    for (let l = 0; l < 7; l++) {
      const bw = (w - 1.2) / 7;
      const h = Math.min(4, 2 + F(rnd(k, l >> 1, seed) * 3)) - (k === n - 1 ? 1 : 0);
      const c = (q: number) => cols[F(rnd(k * 9 + F(q / 3), l, seed) * 8.99)];
      s.box(x, j + 0.6 + l * bw, z + H, 2.95, bw - 0.08, h * 3, (u, q) => (mod(q, 3) < 0.5 ? sh(c(q), 0.66) : mod(u, 0.5) < 0.25 ? sh(c(q), 0.86) : c(q)), (u) => (mod(u, 0.5) < 0.25 ? sh(c(h * 3 - 1), 0.88) : c(h * 3 - 1)));
    }
  }
  // accommodation block aft, bridge wings, funnel, foremast
  s.box(i + 3, j + 1.4, z + H, 4.4, w - 2.8, 17, (u, q) => (q > 13 && q < 15.6 ? 0x2c3a48 : mod(q, 3.4) > 1.4 && mod(q, 3.4) < 2.6 && mod(u, 1.1) < 0.55 ? 0x4a5a68 : 0xf4f4ee), 0xd9ded9);
  s.box(i + 4.6, j - 0.2, z + H + 13, 2.8, w + 0.4, 3.4, (_u, q) => (q > 1 && q < 2.8 ? 0x2c3a48 : 0xf4f4ee), 0xe9ece6);
  s.box(i + 1, j + w / 2 - 1.5, z + H, 1.8, 3, 18, (_u, q) => (q > 15.4 ? 0x23282c : q > 11 ? name : hull), 0x23282c);
  s.line([i + 5.4, j + w / 2, z + H + 17], [i + 5.4, j + w / 2, z + H + 26], 0xe9e6dc, 1); s.line([i + len - 3, j + w / 2, z + H], [i + len - 3, j + w / 2, z + H + 13], 0xe9e6dc, 1);
}
/** Blocky company name on the hull side. */
const W4 = (u: number, q: number, len: number) => { const x = u - len * 0.34; return q > 4 && q < 8 && x > 0 && x < 9 && mod(x, 1.5) < 1 && (mod(x, 1.5) < 0.35 || F(q - 4 + F(x / 1.5)) % 2 === 0); };

/** Miraflores Locks: two lanes of chambers stepping down, mitre gates, ships and the silver mules towing them. */
function canalLocks(): LandmarkSprite {
  return still(128, 84, (s) => {
    const con = (c: number, seed: number): Tex => (u, q) => sh(c, (mod(u, 6) < 0.25 || mod(q, 7) < 0.5 ? 0.86 : 1) * (0.92 + vn(u / 2, q / 9, seed) * 0.16) * (vn(u * 1.6, q / 22, seed + 5) > 0.76 ? 0.88 : 1));
    const face = con(0xb9b4a6, 3);
    const deck: Tex = (u, q) => sh(0xcdc9bc, (mod(u, 5) < 0.25 ? 0.88 : 1) * (0.94 + vn(u / 3, q / 5, 6) * 0.12));
    // forested hills of the canal zone
    s.terrain(0, 0, 128, 8, 1, (i, j) => (16 + 22 * vn(i / 13, 1, 4) + 8 * vn(i / 5, 2, 7)) * Math.min(1, (8.4 - j) / 5) * Math.min(1, (129 - i) / 7), (i, j) => sh(0x3f7a3a, 0.7 + rnd(i * 2, j * 2, 4) * 0.4));
    for (let k = 0; k < 44; k++) { const i = 2 + rnd(k, 1) * 122; const j = 1 + rnd(k, 2) * 5.6; s.ball(i, j, 13 + rnd(k, 3) * 8 + (6 - j), 2.2 + rnd(k, 4), 4.6, (a, b, z) => sh([0x3f7a3a, 0x55913f, 0x2f6a38][k % 3], 0.68 + rnd(a * 2, b * 2 + F(z) * 5, k) * 0.5), 0.14); }
    s.box(0, 70, 0, 128, 14, 1, 0x5d8a40, lawn(0x79ad50));
    STEPS.forEach(([i0, a, lvl], q) => {
      const top = lvl + 8;
      for (const [j, b] of [[7, 5], [32, 10], [62, 8]] as const) {
        s.box(i0, j, 0, a, b, top, face, deck);
        // rack track and rails for the mules
        for (const y of b > 8 ? [1.4, 8] : j < 10 ? [3] : [1.4]) for (const g of [0, 0.9]) s.flat(i0, j + y + g, top + 0.1, a, 0.25, 0x6a655c);
        if (q) for (let k = 0; k < 6; k++) s.box(i0 - 1 - k * 0.9, j, top, 1, b, 10 - k * 1.7, face, deck); // ramp up to the higher wall
      }
      for (const [j, b] of LANES) s.box(i0, j, 0, a, b, lvl, 0x6a7a70, (u, v) => mix(ripples(0x3f7f78)(u, v, 1, 1), 0x24504c, v < 7 ? 0.45 : 0.08));
      // mitre gates, a V pointing at the higher water
      if (q) for (const [j, b] of LANES) for (const back of [0, 3.4]) {
        const m: V = [i0 + back - 2.4, j + b / 2, 0];
        for (const [x, y] of [[i0 + back, j], [i0 + back, j + b]] as const) {
          s.wall(x, y, m[0], m[1], lvl - 2, top + 9, (u, v, w) => (v < 3 ? 0x4a5a48 : mod(v, 4) < 0.6 || mod(u, 2.4) < 0.3 || u > w - 0.4 ? 0x5a5f5c : 0x7a7f78));
          s.wall(x, y, m[0], m[1], top + 9, top + 11.6, 0xd9b43a, { cut: (u, v) => v < 2 && mod(u, 1) > 0.25 });
        }
      }
    });
    ship(s, 44.5, 13.6, 15, 36, 16.6, 0x2c3e50, 3, 0xf4f4ee);
    ship(s, 1.5, 43.8, 25, 37, 16.6, 0x1f4a8a, 8, 0xf4f4ee);
    // mules with their cables
    const mule = (i: number, j: number, z: number, to: V) => { s.box(i, j, z, 6, 1.9, 3, (u, q) => (q < 0.8 ? 0x33383c : mod(u, 2) < 0.3 ? 0x8a9296 : 0xc9ced0), 0xd9dedf); s.box(i + 0.4, j + 0.1, z + 3, 1.8, 1.7, 2.4, 0x2c3a48, 0xe0b23a); s.box(i + 3.8, j + 0.1, z + 3, 1.8, 1.7, 2.4, 0x2c3a48, 0xe0b23a); s.line([i + 3, j + 1, z + 3], to, 0x2a2c30, 1, 0.7); };
    mule(74, 33.3, 23, [79, 29, 25]); mule(48, 33.3, 23, [46, 29.6, 25]); mule(75, 9.8, 23, [79, 16, 25]);
    mule(30, 39.9, 33, [35, 45, 35]); mule(6, 39.9, 33, [3, 45, 35]); mule(30, 63.3, 33, [36, 59, 35]); mule(5, 63.3, 33, [3, 59.6, 35]);
    // the 1913 control house on the centre wall, red tiled
    const wh = plaster(0xf4efe0, 4);
    s.box(88, 33.4, 13, 17, 7.4, 13, windows(framed(wh, 0xffffff, 1.4, 1.4, 0.5), 2.6, [{ b: 2, t: 8, w: 0.6, arch: 1 }], 0xffffff)); hip(s, 88, 33.4, 26, 17, 7.4, 5, clay(0xb5532f, 4), 2, 1); s.box(92, 34.6, 29, 9, 5, 8, windows(wh, 1.7, [{ b: 1.6, t: 6, w: 0.62 }], 0xffffff)); hip(s, 92, 34.6, 37, 9, 5, 5, clay(0xb5532f, 5), 2.45, 1);
    // light masts
    for (const [i, z] of [[14, 33], [38, 33], [62, 23], [112, 13], [124, 13]] as const) { s.line([i, 37, z], [i, 37, z + 30], 0x9aa2a6, 1); s.box(i - 1.4, 36.6, z + 30, 2.8, 0.8, 1, 0xf6f0d0); }
    // visitor centre: four decks of balconies facing the locks, full of people
    s.box(8, 72, 1, 40, 9, 26, [(u, q, w) => (mod(q, 6.5) < 1.3 ? 0xf4f4ee : u < 0.8 || u > w - 0.8 || mod(u, 5) < 0.4 ? 0xd9ded9 : mod(q, 6.5) < 2.6 ? 0x5a6a74 : sh(0x6f9ab8, 0.85 + rnd(u / 1.25, q / 6.5, 3) * 0.4)), (u, q) => (mod(q, 6.5) < 1.3 ? 0xf4f4ee : mod(u, 2.2) < 0.4 ? 0xd9ded9 : 0x6f9ab8)], 0xd6d9d4);
    s.box(10, 72.4, 32, 24, 7, 1, 0xf4f4ee, 0xe9ece6); for (const [i, j] of [[11, 73], [33, 73], [11, 78.6], [33, 78.6], [22, 78.6]] as const) s.line([i, j, 27], [i, j, 32], 0x9aa2a6, 1);
    s.wall(8, 81, 48, 81, 27, 29.6, 0xe9ece6, { cut: (u, q) => q < 2 && mod(u, 0.75) > 0.25 });
    for (let k = 0; k < 16; k++) folk(s, 34 + rnd(k, 1) * 13, 73 + rnd(k, 2) * 7, 27, k);
    s.line([45, 79, 27], [45, 79, 52], 0xd5d9dc, 1);
    s.wall(45, 79, 51, 79, 43, 52, (u, q) => { const [a, b] = [u < 3, q > 4.5]; const star = Math.hypot(mod(u, 3) - 1.5, (mod(q, 4.5) - 2.25) / ZP) < 0.45; return a && b ? (star ? 0x1f4f9a : 0xf5f6fa) : !a && !b ? (star ? 0xc8202f : 0xf5f6fa) : a ? 0x1f4f9a : 0xc8202f; });
    const palm = (i: number, j: number, h: number) => { s.line([i, j, 1], [i + 0.5, j, h], 0x8a6d4c, 2); for (let k = 0; k < 11; k++) { const a = k * 0.571; const [x, y] = [i + 0.5 + Math.cos(a) * 1.6, j + Math.sin(a) * 1.6]; s.line([i + 0.5, j, h], [x, y, h + 1.6], 0x4f8a3c, 2); s.line([x, y, h + 1.6], [i + 0.5 + Math.cos(a) * 3, j + Math.sin(a) * 3, h - 2], 0x3f7a34, 2); } };
    for (let k = 0; k < 7; k++) palm(56 + k * 10.4, 76 + (k % 2) * 3, 20 + rnd(k, 2) * 6);
    for (const i of [62, 82, 103, 123]) tree(s, i, 80, 1, 2, 0x55913f, i);
    for (let k = 0; k < 4; k++) { const i = 54 + k * 7; s.box(i, 72.4, 1.4, 5, 2.2, 2, [0xf5f6fa, 0xc0392b, 0x2f6f9a, 0xe0b23a][k]); s.box(i + 1.2, 72.6, 3.4, 2.6, 1.8, 1.6, 0x2c3a48, 0xe9ece6); }
  }, (ctx, s, f) => { for (const [i0, a, z] of STEPS) for (const [j, b] of LANES) glints(ctx, s, f, [i0 + 1, j + 1, a - 4, b - 2], z, 26); }, 3, 2);
}

// ---------------------------------------------------------------- Istanbul Airport

/** Airliner of length L: `to` maps (along the nose, across, up) onto the floor. */
function airliner(s: Scene, to: (x: number, y: number, z: number) => V, L: number, tail: number, body = 0xf7f8fa) {
  const R = L * 0.058;
  const prof: [number, number, number][] = [[0, 0.12, 0.9], [0.1, 0.42, 0.55], [0.28, 1, 0], [0.8, 1, 0], [0.9, 0.86, -0.06], [0.96, 0.56, -0.2], [1, 0.12, -0.3]]; // along, radius, lift
  const N = 10;
  const zc = R * 1.9 * ZP;
  const ring = ([t, r, up]: [number, number, number], k: number): V => { const a = (k / N) * 6.283; return to(t * L, Math.cos(a) * r * R, zc + (Math.sin(a) * r + up) * R * ZP); };
  for (let q = 0; q + 1 < prof.length; q++) for (let k = 0; k < N; k++) s.face([ring(prof[q], k), ring(prof[q + 1], k), ring(prof[q + 1], k + 1), ring(prof[q], k + 1)], q === 0 ? tail : q === 1 ? mix(tail, body, 0.55) : body);
  for (const g of [1, -1]) {
    // cabin windows, cockpit
    for (let k = 0; k < L * 1.1; k++) { const p = to(L * (0.24 + (0.6 * k) / (L * 1.1)), g * R * 0.98, zc + R * 0.5); s.mark(p[0], p[1], p[2], 0x3a4a5a); }
    const c = to(L * 0.955, g * R * 0.42, zc + R * 0.9); s.mark(c[0], c[1], c[2], 0x26303a, 2, 1);
    // swept wing, tailplane, engine
    s.face([to(L * 0.6, g * R * 0.6, zc - 0.8), to(L * 0.42, g * R * 0.6, zc - 0.8), to(L * 0.26, g * L * 0.46, zc + 1), to(L * 0.33, g * L * 0.46, zc + 1)], (u) => (u < 0.4 ? 0xaab2b8 : 0xd3d9dd));
    s.wall(...two(to(L * 0.33, g * L * 0.46, 0), to(L * 0.26, g * L * 0.46, 0)), zc + 1, zc + 3, tail);
    s.face([to(L * 0.13, 0, zc + 1.4), to(L * 0.03, 0, zc + 1.4), to(-L * 0.02, g * L * 0.17, zc + 2), to(L * 0.04, g * L * 0.17, zc + 2)], 0xc9d0d5);
    const e = to(L * 0.52, g * L * 0.17, zc - R * 1.9); s.ball(e[0], e[1], e[2], R * 0.62, R * 1.3, 0xe3e7ea);
  }
  s.face([to(L * 0.17, 0, zc + R * 2), to(L * 0.02, 0, zc + R * 2), to(-L * 0.01, 0, zc + L * 0.44), to(L * 0.06, 0, zc + L * 0.44)], tail);
  const m = to(L * 0.045, 0, zc + L * 0.27); s.mark(m[0], m[1], m[2], 0xffffff, 2, 2);
}
const two = (a: V, b: V): [number, number, number, number] => [a[0], a[1], b[0], b[1]];
/** The jet that takes off, painted once and then moved along the runway. */
let flyer: HTMLCanvasElement | null = null;

/** Runway, taxiways, stands, the vaulted terminal and the tulip tower. */
function airportAerial(): LandmarkSprite {
  return still(128, 90, (s) => {
    const grass = lawn(0x86ad58);
    const asphalt = (c: number): Tex => (u, q) => sh(c, 0.92 + vn(u / 5, q / 7, 4) * 0.12 + (rnd(u * 2, q, 5) > 0.9 ? 0.05 : 0));
    const [dark, slab] = [asphalt(0x4a4d52), asphalt(0xb4b6b4)];
    s.box(0, 0, 0, 128, 90, 1, 0x7a8a50, (u, q) => {
      const j = q / ZP;
      if (j > 2 && j < 16) { // runway
        const v = j - 9;
        if (Math.abs(Math.abs(v) - 6.4) < 0.2) return 0xf0f0ea;
        if ((u > 2 && u < 9) || (u > 119 && u < 126)) return mod(v, 1.6) < 0.8 && Math.abs(v) < 5.6 ? 0xf0f0ea : dark(u, q, 1, 1);
        if (Math.abs(v) < 0.25 && mod(u, 7) < 4 && u > 14 && u < 114) return 0xf0f0ea;
        if (((u > 20 && u < 26) || (u > 102 && u < 108)) && Math.abs(Math.abs(v) - 2.8) < 0.9) return 0xf0f0ea;
        const rubber = Math.abs(v) < 2.6 && (u < 46 || u > 88) ? 0.86 + vn(u / 9, j * 2, 3) * 0.12 : 1;
        return sh(dark(u, q, 1, 1), rubber);
      }
      const link = [16, 62, 108].some((x) => Math.abs(u - x - (j - 18) * 0.5) < 2.4);
      if ((j > 20 && j < 25.4) || (link && j >= 16 && j <= 20)) return Math.abs(j - 22.7) < 0.2 || (link && j < 21 && [16, 62, 108].some((x) => Math.abs(u - x - (j - 18) * 0.5) < 0.2)) ? 0xe6b92e : asphalt(0x63666a)(u, q, 1, 1);
      if (j >= 25.4 && j < 58) { // apron with lead-in lines
        if (mod(u, 5) < 0.25 || mod(j, 5) < 0.2) return 0xa2a4a2;
        return Math.abs(mod(u, 26) - 9) < 0.2 && j > 27 ? 0xe6b92e : slab(u, q, 1, 1);
      }
      if (j > 80 && j < 88.6) return Math.abs(j - 84.3) < 0.25 ? 0xe9e6dc : Math.abs(j - 82.2) < 0.12 || Math.abs(j - 86.4) < 0.12 ? (mod(u, 3) < 1.5 ? 0xe9e6dc : dark(u, q, 1, 1)) : dark(u, q, 1, 1);
      if (j >= 77 && j <= 80) return paving(0xd3cec2, 1.4)(u, q, 1, 1);
      return grass(u, q, 1, 1);
    });
    // terminal: rows of shallow vaults, each lit by a pointed skylight, over a glass wall
    const roofZ = (i: number, j: number) => 14 + 3.6 * Math.abs(Math.sin(((i - 8) / 8) * Math.PI)) * (0.6 + 0.4 * Math.abs(Math.sin(((j - 57) / 7) * Math.PI)));
    s.terrain(8, 57, 104, 21, 0.5, roofZ, (i, j, z, up) => {
      if (up === 0) { // the glass façade
        const t = j > 77 ? i : j;
        if (z > 12.6) return 0xeef1f2;
        if (z < 4.4) return z > 3.8 ? 0xeef1f2 : mod(t, 4) < 0.5 ? 0xc9cfd3 : 0x3f5262;
        return mod(t, 8) < 0.5 ? 0xf1f3f4 : mod(t, 2) < 0.25 || mod(z, 3) < 0.4 ? 0x9fb6c4 : sh(0x5f93b8, 0.8 + rnd(t / 2, z / 3, 4) * 0.45);
      }
      const [x, y] = [Math.abs(mod(i - 8, 8) - 4), Math.abs(mod(j - 57, 7) - 3.5)];
      if (x / 1.5 + y / 3 < 1) return x / 1.5 + y / 3 > 0.72 ? 0xf6f7f7 : 0x6f9fc0;
      return x > 3.75 ? 0xb9c1c6 : sh(0xe6e9ea, 0.97 + rnd(i, j, 3) * 0.05);
    });
    s.box(8, 78, 9, 104, 2.6, 1, 0xf4f5f5, 0xe2e6e8); for (let k = 0; k < 14; k++) s.line([10 + k * 7.7, 80.2, 1], [10 + k * 7.7, 80.2, 9], 0xaab2b8, 1); // kerb canopy
    // piers with air bridges
    for (const i of [22, 48, 74, 100]) {
      s.box(i, 38, 1, 5, 19.4, 9, [(u, q) => (q > 7.4 ? 0xeef1f2 : q < 2 ? 0xaab2b8 : mod(u, 1.25) < 0.25 ? 0xe2e6e8 : 0x5f93b8), (u, q) => (q > 7.4 ? 0xeef1f2 : q < 2.6 ? (mod(u, 5) < 1.4 ? 0x3f4a54 : 0xaab2b8) : mod(u, 1.6) < 0.25 ? 0xe2e6e8 : sh(0x5f93b8, 0.85 + rnd(u / 1.6, 1, 3) * 0.4))], (u) => (Math.abs(u - 2.5) < 0.7 ? 0x6f9fc0 : 0xe2e6e8));
    }
    const TH = 0xc8202f; // red tails of the home carrier
    const stands: [number, number][] = [[9, TH], [35, TH], [61, 0x1f3f8a], [87, TH], [113, 0xe6952a]];
    stands.forEach(([i, c], k) => { const x = Math.min(i + 1.4, 116); airliner(s, (a, y, z) => [x - y, 37.6 + a, 1 + z], 17, c); if (k < 4) { s.box(x + 1.2, 52, 5, 11.6 - 1.4, 1.5, 3.4, (u, q) => (q > 2.6 || mod(u, 1) < 0.3 ? 0xeef1f2 : 0x7f8b94), 0xdfe4e6); s.box(x + 2, 52.4, 1, 0.8, 0.8, 4, 0x7a838a); } });
    for (const [i, c] of [[24.5, TH], [76.5, TH], [102.5, 0x2a7f8a]] as const) airliner(s, (a, y, z) => [i - y, 25.8 + a, 1 + z], 11, c);
    airliner(s, (a, y, z) => [40 + a, 22.7 + y, 1 + z], 13, TH); // taxiing
    // baggage trains, fuel trucks
    for (let k = 0; k < 10; k++) { const [i, j] = [6 + rnd(k, 1) * 112, 33 + rnd(k, 2) * 3]; for (let q = 0; q < 3; q++) s.box(i + q * 1.5, j, 1, 1.2, 0.9, 1.2, q ? 0x8a9296 : 0xe6b92e); }
    for (const i of [15, 41, 67, 93]) { s.box(i + 3.6, 46, 1, 1.6, 3.6, 2.4, 0xf4f5f5); s.box(i + 3.6, 49.6, 1, 1.6, 1, 2, 0xe6952a); }
    // the tulip tower
    s.lathe(120, 70, 1, [[5, 0], [5, 5], [4.6, 5.4], [2.3, 7], [1.7, 26], [1.9, 40], [3, 52], [4.6, 62], [5, 66]], (az, q) => (q < 5 ? (mod(az * 16, 1) < 0.2 ? 0xeef1f2 : 0x5f93b8) : mod(az * 6 + q / 60, 1) < 0.1 ? 0xb9c4cb : 0xeceff1), { seg: 28 });
    s.lathe(120, 70, 67, [[4.8, 0], [5.3, 5], [5, 5.4]], (az, q) => (q < 0.8 || q > 4.4 ? 0xf6f7f7 : mod(az * 20, 1) < 0.16 ? 0xeef1f2 : 0x3f6f94), { seg: 28 });
    s.lathe(120, 70, 72.4, [[5, 0], [4.6, 4], [3, 9], [0.8, 13]], (az) => (mod(az * 6, 1) < 0.08 ? 0xb9c4cb : 0xf4f6f7), { seg: 28, cut: (az, q) => q > 3 + 9 * (1 - Math.abs(mod(az * 6, 1) - 0.5) * 2) ** 0.8 + 0.6 });
    s.line([120, 70, 72], [120, 70, 92], 0xd5d9dc, 1); s.mark(120, 70, 92, 0xe30a17, 2, 2);
    // forecourt trees and the flag
    for (let k = 0; k < 15; k++) if (k !== 7) tree(s, 4 + k * 8.6, 89, 1, 1.2, k % 2 ? 0x5f8f3e : 0x6f9a48, k);
    s.line([61, 79.4, 1], [61, 79.4, 36], 0xe2e6e8, 1); s.face([[61, 79.4, 24], [69, 79.4, 24], [69, 79.4, 36], [61, 79.4, 36]], (u, q) => turk(u / 2, q / 2));
    for (let k = 0; k < 18; k++) folk(s, 10 + rnd(k, 1) * 100, 78.4 + rnd(k, 2) * 1.4, 1, k);
    if (!flyer) { const t = new Scene(110, 86, 50, 40); airliner(t, (a, y, z) => [a, y, z], 20, TH); flyer = t.render(); }
  }, (ctx, s, f) => {
    // the departing jet: rolling, then climbing away from its shadow
    const [i, lift] = [8 + f * 28, [0, 0, 9, 26][f]];
    const [X, Y] = at(s, i, 9, 1);
    for (let t = 0; t < 20; t += 0.25) { const [x, y] = at(s, i + t + lift * 0.1, 9 - lift * 0.05, 1); px(ctx, x, y - 0.5, 1, 1.5, 'rgba(20,24,34,0.32)'); }
    for (let t = -9; t < 9; t += 0.25) { const [x, y] = at(s, i + 10.4 - Math.abs(t) * 0.5, 9 + t, 1); px(ctx, x, y - 0.5, 2, 1, 'rgba(20,24,34,0.26)'); }
    if (flyer) ctx.drawImage(flyer, X - 50, Y - 40 - lift, flyer.width / RES, flyer.height / RES);
    // traffic on the approach road
    const paint = ['#c0392b', '#f5f6fa', '#2d3436', '#f1c40f', '#2980b9'];
    for (let k = 0; k < 13; k++) {
      const east = k % 2 === 0;
      const x = mod(k * 9.8 + (east ? f : -f) * 3.4 + rnd(k, 2) * 4, 123);
      const y = east ? 85.6 + (k % 4) * 0.5 : 81.6 + (k % 3) * 0.4;
      if (!s.sees(x + 1, y, 2)) continue;
      for (let t = 0; t < 3; t += 0.25) { const [u, v] = at(s, x + t, y, 1); px(ctx, u, v - 1.5, 1, 1.5, paint[k % 5]); if (t > 0.7 && t < 2.2) px(ctx, u, v - 2.5, 1, 1, '#2c3a48'); }
    }
  }, 4, 2);
}

export const sites: Record<string, (p: Params) => LandmarkSprite | null> = { fishPool, canalLocks, airportAerial };
