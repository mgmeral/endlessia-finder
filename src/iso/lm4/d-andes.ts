/** South America in part D: Andean hills, Inca and Chachapoya stonework, cities on slopes, theatres and tombs. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { beast } from './d-beasts';
import {
  CLOTH, RA, RB, SKIN, bands, block, brick, bush, cable, cactus, car, clamp, cobbles, cross, crowd, cupola, dist, earth, ell, falls, fbm, fence, flat, foam, gableX, gableY,
  gondola, grass, ground, h2, inlay, land, layer, line, massif, mix, mist, palm, paving, person, pick, planks, plaster, plume, poly, px, ramp, recess, relief, rock, rubble, scene,
  shade, shingles, stairs, stone, strata, taper, tex, thatch, topOf, tree, turned, vn, wallX, wallY, water, windowed, alpineSoil,
  type Mat, type Sc, pace, hyp, tide, dots,
} from './d-kit';
import { alp, forest } from './d-meso';

const sty = (p: Params, d: string) => String(p.style ?? d);
const WHITE = '#f2f0e9';
const hex = (r: number, g: number, b: number) => `#${((1 << 24) | (clamp(r, 0, 255) << 16) | (clamp(g, 0, 255) << 8) | clamp(b, 0, 255)).toString(16).slice(1)}`;

export function niteroi(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const P = 26;
    const edge = (i: number, j: number) => Math.min(i - 32 - Math.sin(j * 0.12) * 3, j - 18 - Math.sin(i * 0.1) * 3, 122 - i + Math.sin(j * 0.2) * 2) + (fbm(i * 0.15, j * 0.15, 3) - 0.5) * 5;
    const G = s.once(() => relief((i, j) => {
      const e = edge(i, j);
      // Sugarloaf with Urca at its knee, Corcovado farther off, across Guanabara Bay
      const loaf = (ci: number, cj: number, a: number, b: number, h: number) => {
        const d = dist(i, j, ci, cj, a, b) + (fbm(i * 0.15, j * 0.15, 6) - 0.5) * 0.2;
        return d < 1 ? h * (1 - Math.max(0, d) ** 2.6) ** 0.8 : 0;
      };
      const shore = j < 11 && i > 48 ? 2.5 : 0;
      const far = Math.max(shore, loaf(34, 6, 10, 8, 68), loaf(47, 6, 9, 5, 34), loaf(8, 14, 10, 10, 52), loaf(10, 38, 9, 12, 26), loaf(20, 7, 12, 5, 26));
      return Math.max(far, P * ramp(-1, 5, e));
    }));
    const bay = water('#3f7fa4', f);
    tide(s, (i, j) => (G.h(i, j) < 0.6 ? 0 : NaN), (_, i, j) => bay(i, j));
    s.still((t) => {
      const cliff = strata(['#8d7f6c', '#a0917c', '#7c6f5e'], 7);
      const g = grass('#5f8f48', 3);
      const plaza = paving('#d6d0c2', 3);
      const gneiss = ['#7a7468', '#8d877a', '#6a655a', '#99927f'];
      land(t, G, (i, j, z, st) => {
        if (z < 0.6) return null;
        if (i > 28 && j > 16 && edge(i, j) > -2 && !(j < 14)) return st > 1.6 ? cliff(i, j, z, st) : edge(i, j) < 7 ? g(i, j) : plaza(i, j);
        return st > 2.4 && vn((i - j) * 0.6, z * 0.05, 4) > 0.36 ? pick(gneiss, (vn((i - j) * 0.8, z * 0.04, 5) * 4) | 0) : pick(['#4a7a3a', '#3d6b34', '#5a8a44'], h2(i | 0, j | 0));
      });
      const L = layer();
      // the city along the far shore
      for (let k = 0; k < 26; k++) {
        const i = 52 + (h2(k, 1) % 70);
        const j = 2 + (h2(k, 2) % 8);
        L.add(i + j, () => {
          const h = 7 + (h2(k, 3) % 17);
          block(t, i, j, 2.5, 3, 2.6, h, { mat: (u, z) => (z % 2.6 < 1 || u % 1.2 < 0.4 ? pick(['#e6e0d2', '#d3cdc0', '#c9d0d4'], k) : '#6d7a84'), top: '#b9b4a8' });
        });
      }

      for (let k = 0; k < 46; k++) {
        const i = 34 + (h2(k, 5) % 90);
        const j = 20 + (h2(k, 6) % 62);
        const e = edge(i, j);
        if (e < 3 || e > 8) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          k % 3 ? bush(t.ctx, q.x, q.y, 3, '#4f8a40') : palm(t.ctx, q.x, q.y, 16, 2, '#4a8f40', 0.75);
        });
      }
      L.run();
    });
    // the reflecting pool under the stem
    const [ci, cj] = [80, 50];
    ground(s, (i, j) => {
      const d = dist(i, j, ci, cj, 11, 11);
      return d > 1 ? null : d > 0.94 ? '#eceae2' : water('#5aa4be', f, 0.4)(i, j);
    }, 66, 36, 94, 64, P);
    s.still((t) => {
      // Niemeyer's saucer: a slender stem opening into a cup, a dark ribbon of glass, a flat white lid
      const conc = (az: number, z: number) => (vn(az * 60, z * 0.05, 3) > 0.7 ? '#e6e3d9' : WHITE);
      turned(t, ci, cj, P, 58, (z) => (z < 13 ? 3.6 : z < 34 ? 3.6 + 9.4 * ((z - 13) / 21) ** 0.72 : z < 47 ? 13 + (z - 34) * 0.23 : z < 54 ? 16 + (z - 47) * 0.12 : 16.8 - (z - 54) * 0.5), (az, z) => {
        if (z > 36 && z < 45) return z < 36.8 || z > 44.2 ? '#cfccc2' : (az * 48) % 1 < 0.08 ? '#dcd9cf' : (az * 11 + z * 0.02) % 1 < 0.2 ? '#7f98a6' : '#35444f';
        return z > 52.6 && z < 53.4 ? '#cfccc2' : conc(az, z);
      }, '#e9e6dd');
      const top = t.q(ci, cj, P + 58);
      ell(t.ctx, top.x, top.y, 36, 18, '#dedbd1');
      ell(t.ctx, top.x, top.y + 0.5, 34, 16.6, '#f0eee7');
      ell(t.ctx, top.x, top.y + 1, 11, 5, '#cfd8da');
      // the red ramp winds up to the door
      const pts: number[][] = [];
      for (let k = 0; k <= 90; k++) {
        const u = k / 90;
        const a = 1.5 - u * 4.6;
        const r = 9 + Math.sin(u * 3.14) * 3;
        const [bi, bj] = u < 0.62 ? [107 + Math.cos(a) * r * 0.9, 62 + Math.sin(a) * r * 0.9] : [0, 0];
        if (u < 0.62) pts.push([bi, bj, P + u * 26]);
      }
      const e = pts[pts.length - 1];
      for (let k = 1; k <= 24; k++) pts.push([e[0] + ((ci + 13.4 - e[0]) * k) / 24, e[1] + ((cj + 4 - e[1]) * k) / 24, e[2] + ((P + 36 - e[2]) * k) / 24]);
      const seg = pts.slice(1).map((b, k) => ({ a: pts[k], b, d: b[0] + b[1] }));
      seg.sort((x, y) => x.d - y.d);
      for (const { a, b } of seg) {
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const l = hyp(dx, dy) || 1;
        const [nx, ny] = [(-dy / l) * 1.7, (dx / l) * 1.7];
        const c = (p: number[], g: number, z = 0): [number, number] => {
          const q = t.q(p[0] + nx * g, p[1] + ny * g, p[2] + z);
          return [q.x, q.y];
        };
        const front = nx + ny > 0 ? 1 : -1;
        poly(t.ctx, [c(a, -front, 3), c(b, -front, 3), c(b, -front), c(a, -front)], '#8f2a22');
        poly(t.ctx, [c(a, -1), c(b, -1), c(b, 1), c(a, 1)], '#d8574a');
        poly(t.ctx, [c(a, front, 3), c(b, front, 3), c(b, front, -2.5), c(a, front, -2.5)], front * nx > front * ny ? '#c43e32' : '#a5332a');
      }
      crowd(t, 40, 66, 78, 14, 18, 4, P);
    });
    const b = s.q(20 + (f % 2) * 0.6, 60, 0);
    poly(ctx, [[b.x - 7, b.y - 2], [b.x + 8, b.y - 2], [b.x + 5, b.y + 1], [b.x - 5, b.y + 1]], WHITE);
    poly(ctx, [[b.x, b.y - 22], [b.x, b.y - 3], [b.x + 8, b.y - 3]], '#fbfaf5');
    poly(ctx, [[b.x - 1, b.y - 19], [b.x - 1, b.y - 3], [b.x - 6, b.y - 3]], '#dcdad2');
  }, 2, 2);
}

export function purmamarca(): LandmarkSprite {
  return scene((s) => {
    const { ctx } = s;
    // the Hill of Seven Colours: tilted marine beds, rose, white, brown, purple, red, green and mustard
    const cols = ['#c0563c', '#dba08c', '#efe2c8', '#8f7a9a', '#a8432f', '#8f9f78', '#d9a94c', '#b87a5c', '#e8c8a8', '#7a5a6a'];
    const m = massif([{ i: 20, j: 4, h: 132, r: 46, p: 0.95, spurs: 9, cut: 0.4 }, { i: 60, j: 0, h: 110, r: 40, p: 1, spurs: 8, cut: 0.4 }, { i: 100, j: 0, h: 74, r: 36, p: 1.05, spurs: 7 }, { i: 0, j: 42, h: 66, r: 30, p: 1.05, spurs: 7 }], 9, 0.2);
    const G = relief((i, j) => m(i, j) * ramp(44, 24, j + (i < 14 ? -20 : 0)) + 1.5 + fbm(i * 0.1, j * 0.1, 3) * 1.5);
    const dust = earth('#c9a07c', 4);
    const road = earth('#dcbd98', 5);
    land(s, G, (i, j, z, st) => {
      if (z < 5) return Math.abs(j - 58) < 3 || Math.abs(i - 48 - Math.sin(j * 0.1) * 2) < 2.4 ? road(i, j) : dust(i, j);
      const v = z * 0.9 + i * 0.75 - j * 0.5 + (fbm(i * 0.05, j * 0.05, 7) - 0.5) * 34 + (vn(i * 0.5, j * 0.5, 2) - 0.5) * 3;
      const k = Math.floor(v / 11 + 40);
      const e = v / 11 + 40 - k;
      const c = pick(cols, h2(k, 3) % 3 ? k : k + 4);
      return shade(c, (e < 0.12 ? 0.86 : e > 0.82 ? 1.08 : 1) * (st > 3.4 ? 0.95 : 1));
    });
    const L = layer();
    const adobe = '#c4946c';
    const mud = plaster(adobe, 4);
    const hut = (i: number, j: number, a: number, b: number, h: number, n: number) => L.add(i + j + b, () => {
      const c = n % 4 === 1 ? plaster('#eee2cc', n) : n % 4 === 2 ? brick('#b98660', n) : mud;
      const w = windowed(c, a, h, { du: 4.6, w: 1.4, h: 3.6, z0: 4, dz: 40, frame: '#7a5438', glass: '#3f3a34' }, n);
      const front = inlay(w, a * 0.4, a * 0.4 + 2, 0, 7, planks(n % 2 ? '#5f8aa0' : '#7a4f34', 0.6));
      block(s, i, j, 2, a, b, h, { mat: front, matX: w, top: earth('#b58a64', n) });
      // cane and mud parapet, rafters sticking out
      wallY(s, i, j + b + 0.1, h - 0.4, a, 1.4, (u) => (u % 2 < 0.6 ? '#6a4a30' : null), 0.9);
    });
    for (let n = 0; n < 7; n++) hut(55 + n * 10.4, 42, 9.6, 10, 10 + (n % 3) * 1.5, n);
    for (let n = 0; n < 4; n++) hut(6 + n * 10.2, 44 + (n % 2), 9.4, 10, 10, n + 2);
    for (let n = 0; n < 5; n++) hut(6 + n * 11, 66, 10, 11, 10 + (n % 2) * 2, n + 1);
    // Santa Rosa de Lima, 1648: thick white walls, cardon-wood door, a single stubby tower
    L.add(150, () => {
      const wh = plaster('#f4eedf', 2);
      block(s, 66, 65, 2, 24, 11, 15, { mat: windowed(wh, 24, 15, { du: 8, w: 1.6, h: 4, z0: 7, dz: 40, frame: null }), matX: inlay(wh, 3.6, 7.4, 0, 9, planks('#7a5438', 0.7), 'round') });
      gableX(s, 65.6, 64.6, 17, 24.8, 11.8, 9, thatch('#a58658', 3), wh, 0.4);
      block(s, 87, 74, 2, 6, 6, 24, { mat: recess(wh, 1.7, 4.3, 16, 22, 1.4, { back: '#4a4034' }, 'round'), cornice: '#fbf7ea', top: '#e6dcc8' });
      cupola(s, 90, 77, 26, 2.6, 7, '#f4eedf', 0);
      const q = s.q(90, 77, 33);
      cross(ctx, q.x, q.y, 5, '#4a3a2a');
    });
    // the seven-hundred-year-old carob
    L.add(166, () => {
      const q = s.q(101, 66, 2);
      poly(ctx, [[q.x - 3, q.y], [q.x + 3, q.y], [q.x + 1.5, q.y - 12], [q.x + 6, q.y - 19], [q.x + 4, q.y - 19], [q.x, q.y - 14], [q.x - 6, q.y - 18], [q.x - 7, q.y - 17], [q.x - 1.5, q.y - 11]], '#6d5038');
      tree(ctx, q.x, q.y - 9, 15, '#6f8a48', 'flat');
    });
    const wool = ['#c0392b', '#e0a83c', '#3f78a4', '#8a4f8a', '#4f8f5c', '#e0668a'];
    for (let n = 0; n < 6; n++) L.add(176 + n, () => {
      // the weavers' stalls round the square
      const i = 92 + (n % 3) * 11;
      const j = 74 - ((n / 3) | 0) * 20;
      block(s, i, j, 2, 9, 4, 4, { mat: (u, z) => pick(wool, Math.floor(z * 1.4) + Math.floor(u / 3) + n), top: (u, v) => pick(wool, Math.floor(u * 1.6) + (Math.floor(v * 2) % 2) * 3) });
      wallY(s, i, j, 5, 9, 9, (u, z) => (u % 3 < 0.15 ? null : Math.abs(((u % 3) - 1.5) * 2) + Math.abs((z % 4) - 2) < 1.2 ? '#f0e2c4' : pick(wool, Math.floor(u / 3) * 2 + (Math.floor(z / 1.3) % 3) + n)));
      for (const u of [0, 9]) {
        const q = s.q(i + u, j + 4.6, 2);
        px(ctx, q.x - 0.25, q.y - 14, 0.75, 14, '#6a4a30');
      }
      tex(s, [i - 0.5, j - 0.6, 16], [10, 0, 0], [0, 5.6, -2], 1, (u) => (u % 1.6 < 0.8 ? pick(wool, n) : '#efe4cc'));
    });
    for (let k = 0; k < 34; k++) {
      const i = (h2(k, 1) % 504) / 4;
      const j = 22 + (h2(k, 2) % 40);
      const z = G.h(i, j);
      if ((z < 5 && (j > 40 || i > 52)) || z > 46) continue;
      L.add(i + j, () => {
        const q = s.q(i, j, z);
        cactus(ctx, q.x, q.y, 11 + (k % 4) * 3, '#6f8f58');
      });
    }
    L.run();
    crowd(s, 90, 60, 34, 12, 15, 5, 2);
    crowd(s, 4, 57, 80, 4, 10, 3, 2);
  });
}

export function recoleta(): LandmarkSprite {
  return scene((s) => {
    const { ctx } = s;
    // Recoleta: a city of marble and granite vaults along paved lanes, angels, domes, cypresses and cats
    const lane = paving('#bdb5a4', 1.6);
    const ave = paving('#d0c8b6', 2.4);
    ground(s, (i, j) => (i % 32 < 6 || Math.abs(j - 42) < 4 ? ave(i, j) : lane(i, j)));
    const L = layer();
    const tone = ['#e6e2d6', '#c9c1b0', '#8f8a80', '#d8cdb6', '#6f6c68', '#b8b0a2', '#f0ede4'];
    const vault = (i: number, j: number, w: number, d: number, k: number) => L.add(i + j + w + d - 2, () => {
      const c = pick(tone, k);
      const lt = shade(c, 1.1);
      const h = 14 + (h2(k, 2) % 13);
      const st = k % 3 === 2 ? flat(c) : stone(c, 3, 1.8, k);
      const door = (len: number): Mat => {
        const m = len / 2;
        const f = inlay(st, m - 1.35, m + 1.35, 1, 10.5, (u, z) => (u < 0.4 || u > 2.3 ? lt : z > 8.6 ? '#b8a05a' : (u * 1.8) % 1 < 0.3 || (z > 4.4 && z < 5) ? '#8a8d86' : '#23282b'), k % 2 ? 'round' : undefined);
        return bands((u, z) => (u < 0.55 || u > len - 0.55 ? lt : f(u, z)), [[0, 1.2, shade(c, 0.74)], [h - 2.6, h - 1.8, lt], [h - 1, h, lt]]);
      };
      block(s, i, j, 0, w, d, h, { mat: door(w), matX: door(d), cornice: lt, top: shade(c, 0.94) });
      const [ci, cj] = [i + w / 2, j + d / 2];
      const q = s.q(ci, cj, h);
      const kind = h2(k, 7) % 6;
      if (kind === 0) {
        turned(s, ci, cj, h, 4, () => w * 0.36, (az) => ((az * 8) % 1 < 0.35 ? '#3f4a50' : c), c);
        cupola(s, ci, cj, h + 4, w * 0.38, w * 0.85, k % 2 ? '#7f9a8c' : shade(c, 0.95), 8);
        cross(ctx, q.x, q.y - 4 - w * 0.85, 5, lt);
      } else if (kind === 1) {
        gableX(s, i, j, h, w, d, 5, flat(shade(c, 0.9)), (u, z) => (z < 0.7 || z > 5 * (1 - Math.abs(u - d / 2) / (d / 2)) - 0.9 ? lt : shade(c, 0.84)), 0.3);
        cross(ctx, s.q(i + w, cj, h + 5).x, s.q(i + w, cj, h + 5).y, 5, lt);
      } else if (kind === 2) {
        // a marble angel
        block(s, ci - 1.2, cj - 1.2, h, 2.4, 2.4, 3, { mat: flat(lt) });
        const y = q.y - 3;
        poly(ctx, [[q.x - 2, y], [q.x + 2, y], [q.x + 1, y - 8], [q.x - 1, y - 8]], '#f2efe6');
        poly(ctx, [[q.x - 2, y], [q.x - 0.5, y], [q.x - 0.5, y - 8], [q.x - 1, y - 8]], '#c4c0b4');
        poly(ctx, [[q.x - 0.5, y - 7], [q.x - 5, y - 12], [q.x - 4.5, y - 5], [q.x - 1.5, y - 2.5]], '#d6d2c6');
        poly(ctx, [[q.x + 0.5, y - 7], [q.x + 5, y - 12], [q.x + 4.5, y - 5], [q.x + 1.5, y - 2.5]], '#fbf9f2');
        px(ctx, q.x - 1, y - 10.5, 2, 2.5, '#f6f3ea');
      } else if (kind === 3) {
        for (let n = 0; n < 3; n++) block(s, i + 0.6 + n * 0.9, j + 0.6 + n * 0.9, h + n * 1.8, w - 1.2 - n * 1.8, d - 1.2 - n * 1.8, 1.8, { mat: flat(n % 2 ? c : lt), top: lt });
        cross(ctx, q.x, q.y - 5.4, 7, lt);
      } else if (kind === 4) {
        taper(s, ci - 1.1, cj - 1.1, h, 2.2, 2.2, 15, 0.7, flat(lt), lt);
      } else {
        block(s, ci - 1.6, cj - 1, h, 3.2, 2, 2.4, { mat: flat(lt), top: c });
        ell(ctx, q.x, q.y - 4.6, 2, 2.4, shade(c, 0.88));
        ell(ctx, q.x + 0.5, q.y - 4.8, 1.2, 1.7, lt);
        px(ctx, q.x - 1, q.y - 8, 2, 1.5, c);
      }
    });
    let k = 0;
    for (let bi = 0; bi < 4; bi++) for (const [j0, rows] of [[1.5, 4], [48, 4]]) for (let n = 0; n < 3; n++) for (let m = 0; m < rows; m++) {
      const w = 6.6 + (h2(k, 9) % 3) * 0.5;
      vault(7 + bi * 32 + n * 8.6, j0 + m * 9, w, 7, k++);
    }
    for (let i = 3; i < RA; i += 32) for (const j of [6, 24, 58, 78]) L.add(i + j, () => {
      const q = s.q(i, j);
      for (let y = 0; y < 30; y += 0.5) {
        const w = 3.2 * Math.sin(Math.min(1, (y + 2) / 30) * 2.7 + 0.35);
        for (let x = -w; x < w; x += 0.5) px(ctx, q.x + x, q.y - y - 2, 0.5, 0.5, h2((x * 2) | 0, y * 2, i | 0) % 5 === 0 ? '#4d7a48' : x > w * 0.2 ? '#3d6a40' : '#274a30');
      }
    });
    for (let n = 0; n < 7; n++) L.add(60 + n * 16, () => {
      const q = s.q(4 + n * 19, 41 + (n % 2) * 4);
      beast(ctx, q.x, q.y, 'cat', n % 2 ? 1 : -1);
    });
    L.add(108, () => {
      // Cristo by Zonza Briano at the crossing
      const i = 67;
      block(s, i - 1.6, 40.4, 0, 3.4, 3.4, 9, { mat: stone('#8f8a80', 3), cornice: '#b8b0a2', top: '#b8b0a2' });
      const q = s.q(i, 42, 9);
      px(ctx, q.x - 1.5, q.y - 11, 3, 11, '#4f5a4c');
      px(ctx, q.x + 0.5, q.y - 11, 1, 11, '#6f7d68');
      px(ctx, q.x - 1, q.y - 13.5, 2, 2.5, '#5f6c5a');
    });
    L.run();
    crowd(s, 1, 39, 126, 6, 16, 3);
    crowd(s, 33, 50, 4, 32, 4, 6);
  });
}

export function colon(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const [ci, cj, ra, rb] = [92, 42, 88, 39];
    const T = 21;
    s.still((t) => {
      // Teatro Colon seen from its stage: seven gilded tiers in a horseshoe, red velvet, the painted dome
      ground(t, (i, j) => {
        if (i > 97) return planks('#8a5f3c', 1.4, 3)(j, i * 3);
        if (dist(i, j, ci, cj, ra, rb) > 1) return '#5f1a18';
        return Math.abs(j - cj) < 2.4 ? '#8d1f22' : '#6f2420';
      });
      const N = 84;
      const at = (a: number, k = 1) => [ci + Math.cos(a) * ra * k, cj + Math.sin(a) * rb * k];
      let arc = 0;
      const segs: { a: number[]; b: number[]; u: number; l: number; h: number }[] = [];
      for (let n = 0; n < N; n++) {
        const a0 = Math.PI * 1.5 - (n / N) * Math.PI;
        const a1 = Math.PI * 1.5 - ((n + 1) / N) * Math.PI;
        const a = at(a0);
        const b = at(a1);
        const l = hyp(b[0] - a[0], b[1] - a[1]);
        // the near side is cut away so the hall can be seen
        const x = n / N;
        segs.push({ a, b, u: arc, l, h: x < 0.62 ? 7 * T + 12 : x < 0.8 ? Math.max(T, (7 - Math.floor((x - 0.62) * 40)) * T) : 9 });
        arc += l;
      }
      segs.sort((p, q) => p.a[0] + p.a[1] - q.a[0] - q.a[1]);
      const box: Mat = (u, z) => {
        const k = Math.floor(z / T);
        const v = z - k * T;
        if (z > 7 * T) return v < 1.6 ? '#e8c566' : (u % 6 < 0.5 ? '#c99c3c' : v < 9 ? pick(['#b8a888', '#c9b894', '#a8b4b0', '#d0a890'], (vn(u * 0.3, z * 0.1, 4) * 4) | 0) : '#e8c566');
        const x = u % 6;
        if (v < 0.9) return '#7d5a20';
        if (v < 6.6) {
          // moulded gilt parapet
          if (v < 1.7 || v > 5.8) return '#efcf74';
          const y = Math.abs(x - 3);
          return y < 1.9 && v > 2.4 && v < 5.2 ? (y > 1.6 || v < 2.8 || v > 4.8 ? '#a57a2c' : (h2(Math.floor(u * 2), Math.floor(v), k) % 3 ? '#e3bd5c' : '#fae6a4')) : '#cfa244';
        }
        if (v < 7.4) return '#b8262c';
        if (x < 0.55 || x > 5.45) return x < 0.55 ? '#e8c566' : '#a57a2c';
        if (v > T - 2.4) return '#d9b04c';
        const y = Math.abs(x - 3);
        // drapes, then the lamp-lit back of the box with its audience
        if (k < 5 && y > 1.6 + (T - v) * 0.02 && v > 9) return y > 2.1 ? '#8d1a1e' : '#b8262c';
        if (v < 11.4 && h2(Math.floor(u / 1.5), k, 8) % 3) {
          const w = Math.abs((u % 1.5) - 0.75);
          if (v > 9.4 ? w < 0.34 : w < 0.55) return v > 9.4 ? pick(SKIN, h2(Math.floor(u / 1.5), k, 2)) : pick(['#23242a', '#3a2a3c', '#e6e0d4', '#5a2030', '#2a3a4c'], h2(Math.floor(u / 1.5), k, 3));
        }
        return v > 15 && y < 0.5 ? '#ffe6a4' : v > 13 && y < 1.2 ? '#a8552c' : '#5f1c18';
      };
      for (const g of segs) {
        const f0 = 0.84 + 0.2 * clamp((g.b[1] - g.a[1]) / g.l);
        if (g.h > 9) tex(t, [g.a[0], g.a[1], 0], [g.b[0] - g.a[0], g.b[1] - g.a[1], 0], [0, 0, g.h], f0, (u, z) => box(g.u + u, z));
      }
      // raked stalls, aisles left clear
      for (let r = 0; r < 23; r++) {
        const i = 18 + r * 3;
        const z = (23 - r) * 0.35;
        for (let j = 6; j < 79; j += 1.5) {
          if (dist(i, j, ci, cj, ra * 0.9, rb * 0.86) > 1 || Math.abs(j - cj) < 2.6) continue;
          const q = t.q(i, j, z);
          px(t.ctx, q.x - 1.25, q.y - 3.5, 2.5, 3.5, '#7a171b');
          px(t.ctx, q.x - 1.25, q.y - 4, 2.5, 1, '#c9343a');
          if (h2(r, j * 2) % 5 < 3) {
            px(t.ctx, q.x - 1, q.y - 5.5, 2, 2, pick(['#23242a', '#5a2030', '#e6e0d4', '#2a3a4c', '#7a3a5a'], h2(j * 2, r)));
            px(t.ctx, q.x - 0.5, q.y - 7, 1.25, 1.5, pick(SKIN, h2(r, j * 2, 3)));
          }
        }
      }
      for (const g of segs) if (g.h <= 9) tex(t, [g.a[0], g.a[1], 0], [g.b[0] - g.a[0], g.b[1] - g.a[1], 0], [0, 0, g.h], 0.7, (u, z) => (z > 7.8 ? '#e8c566' : (g.u + u) % 6 < 0.4 ? '#a57a2c' : '#6f1a1c'));
      // the pit, then the stage with its footlights
      ground(t, (i, j) => (Math.abs(i - 93) < 4.4 && Math.abs(j - 42) < 30 ? '#2a1c16' : null), 88, 10, 98, 76);
      for (let k = 0; k < 34; k++) {
        const q = t.q(90 + (k % 2) * 3.6, 14 + k * 1.7);
        person(t.ctx, q.x, q.y + 1, '#1e2024', pick(SKIN, k));
        if (k % 3) line(t.ctx, q.x + 1, q.y - 3, q.x + 3.5, q.y - 6, '#a5602c', 1);
        else px(t.ctx, q.x + 2, q.y - 6, 2, 1.5, '#f1ede0');
      }
      block(t, 98, 2, 0, 30, 80, 8, { mat: planks('#6d4830', 1), top: (u, v) => planks('#a8764a', 1.6, 3)(v, u * 3) });
      for (let j = 4; j < 80; j += 3) {
        const q = t.q(98.6, j, 8);
        px(t.ctx, q.x, q.y - 1.5, 1.5, 1.5, '#fff2c0');
      }
      // gold proscenium pier and the drawn curtain on the far side
      block(t, 98, 1, 8, 5, 4, 146, { mat: (u, z) => (z % 24 < 2 || u < 0.6 || u > 3.4 ? '#f0d27c' : h2(Math.floor(u * 2), Math.floor(z / 2), 4) % 3 ? '#cfa244' : '#a57a2c'), top: '#e8c566' });
      wallY(t, 103, 3, 8, 22, 132, (u, z) => {
        const w = 22 - 9 * Math.sin(clamp(z / 132) * 2.6);
        if (u > w) return null;
        const fold = Math.sin(u * 2.6 + z * 0.01) + Math.sin(u * 5.1) * 0.35;
        return z < 5 ? (Math.floor(u * 3) % 2 ? '#e8c566' : '#a57a2c') : fold > 0.5 ? '#d0343a' : fold > -0.4 ? '#a8242a' : '#6f1418';
      });
    });
    // dancers
    for (let k = 0; k < 7; k++) {
      const q = s.q(108 + (k % 2) * 8, 16 + k * 8.4, 8);
      const up = (k + f) % 2;
      ell(ctx, q.x, q.y - 5 - up, 4.5, 1.6, k === 3 ? '#f2c4d0' : '#f6f4ee');
      px(ctx, q.x - 1, q.y - 9 - up, 2, 4, k === 3 ? '#e08aa0' : '#e6e8ee');
      px(ctx, q.x - 0.75, q.y - 11.5 - up, 1.75, 2.25, pick(SKIN, k));
      line(ctx, q.x - 0.5, q.y - 4 - up, q.x - 0.5, q.y, '#f0c8a0', 0.75);
      line(ctx, q.x + 0.5, q.y - 4 - up, q.x + (up ? 5 : 1.5), q.y - (up ? 3 : 0), '#f0c8a0', 0.75);
      line(ctx, q.x + 1, q.y - 8.5 - up, q.x + 4, q.y - 13 - up, '#f0c8a0', 0.75);
      line(ctx, q.x - 1, q.y - 8.5 - up, q.x - 4, q.y - 13 + up, '#f0c8a0', 0.75);
    }
    // the seven-metre chandelier, seven hundred bulbs
    const c = s.q(52, 42, 138);
    line(ctx, c.x, c.y - 26, c.x, c.y, '#a5803a', 0.75);
    ell(ctx, c.x, c.y + 6, 30, 13, 'rgba(255,238,180,0.13)');
    for (let r = 0; r < 4; r++) {
      const [w, h] = [[21, 7.5], [16, 5.6], [10.5, 3.6], [5, 1.8]][r];
      const y = c.y + r * 5;
      for (let k = 0; k < 64; k++) {
        const a = (k / 64) * 6.283;
        px(ctx, c.x + Math.cos(a) * w, y + Math.sin(a) * h, 1, 1, Math.sin(a) > 0 ? '#e8c566' : '#a57a2c');
        if (k % 3 === 0) px(ctx, c.x + Math.cos(a) * w, y + Math.sin(a) * h - 1.5, 1, 1.5, (k / 3 + f + r) % 4 ? '#fff4c8' : '#ffffff');
        if (k % 4 === 0 && r < 3) line(ctx, c.x + Math.cos(a) * w, y + Math.sin(a) * h + 1, c.x + Math.cos(a) * w * 0.72, y + 5 + Math.sin(a) * h * 0.7, 'rgba(255,248,220,0.6)', 0.5);
      }
    }
  }, 2, 2);
}

export function kuelap(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const Z = 54;
    // the fortress follows its ridge: an uneven oval of coursed limestone, twenty metres high
    const ring = (i: number, j: number) => (((Math.abs(i - 58) / 50) ** 3.4 + (Math.abs(j - 38) / 27) ** 3.4) ** (1 / 3.4) - 1) * 27 + (fbm(i * 0.05, j * 0.05, 5) - 0.5) * 7;
    const G = s.once(() => relief((i, j) => {
      const d = ring(i, j);
      const hill = 16 * ramp(26, 0, d) + fbm(i * 0.08, j * 0.08, 3) * 8;
      // one slot in the wall: the funnel gate, wide outside, one person wide within
      const gate = Math.abs(i - 62 - (j - 60) * 0.1) < 1.1 + ramp(50, 66, j) * 2 && j > 46;
      if (d < 0) return gate ? Math.max(hill, mix(hill, Z, ramp(62, 46, j))) : Z + (dist(i, j, 34, 34, 20, 14) < 1 ? 14 : 0);
      return hill;
    }));
    s.still((t) => {
      const lime = stone('#c4b698', 3, 1.7, 4);
      const g = grass('#86a052', 3);
      const wild = grass('#58843f', 4);
      const cut = earth('#7d6246', 3);
      land(t, G, (i, j, z, st) => {
        if (i > 127.4 || j > 83.4) return cut(i + j, z);
        if (st > 1.4 && ring(i, j) < 3) return vn((i - j) * 0.4, z * 0.05, 6) > 0.74 ? '#8f9660' : vn((i - j) * 0.15, z * 0.04, 9) > 0.7 ? shade(lime((i - j) * 0.8 + 200, z) ?? '', 0.86) : lime((i - j) * 0.8 + 200, z);
        return ring(i, j) < 0 ? g(i, j) : wild(i, j);
      });
      const L = layer();
      // round houses: footings with zigzag friezes, one raised again under tall thatch
      for (let k = 0; k < 34; k++) {
        const i = 15 + (k % 9) * 10.6 + (h2(k, 1) % 4);
        const j = 19 + ((k / 9) | 0) * 11 + (h2(k, 2) % 3);
        if (ring(i, j) > -5 || (Math.abs(i - 62) < 6 && j > 44)) continue;
        L.add(i + j, () => {
          const z = G.h(i, j);
          const full = k === 23;
          const h = full ? 13 : 4 + (h2(k, 3) % 5);
          const r = full ? 4.4 : 3.6;
          const w = rubble('#b8a98a', 1.1, k);
          turned(t, i, j, z, h, () => r, (az, v) => (full && az > 0.1 && az < 0.17 && v < 9 ? '#2f281e' : v > h * 0.5 && v < h * 0.5 + 2.2 && h > 5 && Math.abs(((az * 30) % 1) - 0.5) * 2 > (v - h * 0.5) / 2.2 ? '#e6dcc0' : w(az * r * 6.3, v)), full ? '#b8a98a' : '#8a7a5c');
          if (full) turned(t, i, j, z + h - 2, 27, (v) => 5.6 * (1 - v / 27.5), (az, v) => thatch('#b0925a', 4)(az * 30, v), '#b0925a');
          else {
            const q = t.q(i, j, z + h);
            ell(t.ctx, q.x, q.y, r * 2.83 - 2, r * 1.41 - 1, '#6f8a48');
          }
        });
      }
      L.add(90, () => {
        // El Tintero, the inverted cone
        turned(t, 98, 34, Z, 13, (z) => 4.4 + z * 0.13, (az, z) => rubble('#b8a98a', 1.2, 4)(az * 32, z), '#8f9a62');
      });
      for (let k = 0; k < 170; k++) {
        const i = (h2(k, 5) % 508) / 4;
        const j = (h2(k, 6) % 332) / 4;
        const d = ring(i, j);
        if ((d < 2 && d > -3) || (d < 0 && k % 5) || !G.see(i, j) || (Math.abs(i - 63) < 6 && j > 58)) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          tree(t.ctx, q.x, q.y, 5 + (k % 4), pick(['#4a7a38', '#3a6a34', '#628f46', '#547f3e'], k), k % 4 ? 'round' : 'tall');
        });
      }
      L.run();
      crowd(t, 24, 26, 80, 26, 9, 4, (i, j) => G.h(i, j));
      const q = t.q(63, 70, G.h(63, 70));
      person(t.ctx, q.x, q.y, '#c94f43');
      beast(t.ctx, q.x - 16, q.y + 2, 'llama', 1);
    });
    const c0 = s.q(127, 80, 22);
    const c1 = s.q(114, 26, G.h(114, 26) + 24);
    for (const [q, h] of [[c0, 22 - G.h(127, 80)], [c1, 24]] as const) {
      px(ctx, q.x - 1, q.y, 2, h, '#7d868c');
      px(ctx, q.x - 3, q.y, 6, 1, '#5d666c');
    }
    cable(ctx, c0.x, c0.y, c1.x, c1.y, 5);
    for (const k of [0, 1]) {
      const u = (k + (f % 3) / 3) / 2;
      gondola(ctx, c0.x + (c1.x - c0.x) * u, c0.y + (c1.y - c0.y) * u + 20 * u * (1 - u), '#e0ae3c');
    }
  }, 3, 2);
}


export function sacsay(): LandmarkSprite {
  return scene((s) => {
    const { ctx } = s;
    // Sacsayhuaman: three ramparts in saw teeth, fitted boulders up to 120 tonnes, Cusco in the valley
    const tooth = (i: number, k: number) => Math.abs((((i + k * 5) % 21) / 21) * 2 - 1) * 9;
    const H = [70, 49, 27];
    const line0 = [6, 19, 33];
    const town = (i: number, j: number) => ramp(-3, 7, i - 100 + (j < 46 ? j * 0.3 - 24 : -10 + (j - 46) * 0.3) + 6);
    const G = relief((i, j) => {
      let z = 6;
      for (let k = 2; k >= 0; k--) {
        const e = line0[k] + tooth(i, k) - j;
        if (e > 0 && i < 112) z = H[k] * Math.min(1, 0.86 + e * 0.12);
      }
      return z * (1 - town(i, j)) + fbm(i * 0.1, j * 0.1, 3) * 1.5 * ramp(6, 5, z);
    });
    const g = grass('#8aa650', 3);
    const cusco = earth('#a8957c', 4);
    const cut = strata(['#8d7f6c', '#a0917c'], 6);
    const w1 = rubble('#a59f90', 4.6, 3);
    const w2 = rubble('#9c9586', 3.4, 5);
    const w3 = rubble('#a8a294', 2.6, 7);
    land(s, G, (i, j, z, st) => {
      if (st > 8 && (i > 127.4 || j > 83.4)) return cut(i, j, z, st);
      if (town(i, j) > 0.96) return cusco(i, j);
      if (st > 1.2 && j < 46 && i < 114) {
        // each face of a tooth keeps its own run of stones
        const k = z > 50 ? 0 : z > 29 ? 1 : 2;
        const u = ((i + k * 5) % 21) / 21;
        const v = (u < 0.5 ? -i * 1.25 : i * 1.25) + 300;
        return (k === 2 ? w1 : k === 1 ? w2 : w3)(v, z - (k === 2 ? 6 : k === 1 ? 27 : 49)) ?? '#6a655a';
      }
      return st > 1.6 ? cut(i, j, z, st) : fbm(i * 0.08, j * 0.08, 5) > 0.62 && z < 9 ? '#b5a878' : g(i, j);
    });
    const L = layer();
    // Muyuqmarca: the footings of a round tower
    L.add(30, () => {
      for (const [r, h] of [[6.6, 3], [4.6, 5], [2.4, 7]]) turned(s, 58, 6, 70, h, () => r, (az, z) => rubble('#a8a294', 1.4, 3)(az * r * 6.3, z), '#8d9a5c');
    });
    for (let k = 0; k < 9; k++) L.add(60 + k, () => {
      const i = 12 + k * 9;
      const j = 54 + (h2(k, 3) % 22);
      const q = s.q(i, j, G.h(i, j));
      beast(ctx, q.x, q.y, 'llama', k % 2 ? 1 : -1);
    });
    for (let a = 0; a < 11; a++) for (let b = 0; b < 17; b++) {
      const i = 98 + a * 2.9;
      const j = 4 + b * 4.7;
      if (town(i, j) < 0.9 || i > 125 || (Math.abs(i - 113) < 6 && Math.abs(j - 58) < 7) || h2(a, b) % 9 === 0) continue;
      L.add(i + j + 6, () => {
        const c = pick(['#efe6d4', '#e3d2b4', '#f4efe2', '#d9c09a'], h2(a, b, 3));
        block(s, i, j, 0, 2.4, 3.8, 4.4, { mat: windowed(flat(c), 3, 4.4, { du: 1.5, w: 0.5, h: 1.6, z0: 1.6, dz: 9, frame: null }) });
        gableY(s, i, j, 4.4, 2.4, 3.8, 2.4, shingles(pick(['#b8603f', '#a8543a', '#c4704a'], h2(b, a)), 2), flat(c), 0.3);
      });
    }
    L.add(178, () => {
      // the cathedral on the Plaza de Armas
      block(s, 108, 53, 0, 11, 9, 8, { mat: stone('#a88a6c', 3), top: '#b8603f' });
      for (const j of [53, 59.6]) {
        block(s, 117, j, 0, 2.6, 2.6, 13, { mat: stone('#a88a6c', 3), top: '#c4a484' });
        cupola(s, 118.3, j + 1.3, 13, 1.2, 4, '#c4a484');
      }
    });
    L.run();
    const c = s.q(92, 12, G.h(92, 12));
    px(ctx, c.x - 1, c.y - 14, 2, 14, '#f4f1e8');
    px(ctx, c.x - 5, c.y - 12, 10, 1.75, '#f4f1e8');
    crowd(s, 10, 46, 76, 34, 22, 6, (i, j) => G.h(i, j));
  });
}

export function moray(): LandmarkSprite {
  return scene((s) => {
    const { ctx } = s;
    const B = 58;
    const back = massif([{ i: 18, j: 0, h: 88, r: 34, p: 1.05 }, { i: 64, j: 0, h: 66, r: 32, p: 1.1 }, { i: 106, j: 0, h: 76, r: 30, p: 1.05 }], 11);
    const sink = (i: number, j: number) => {
      const d = hyp(i - 68, (j - 48) * 1.12);
      // the great bowl opens into a longer ellipse on one side
      const e = hyp((i - 40) * 0.86, (j - 48) * 1.3);
      return Math.min(d, Math.max(e, 21));
    };
    const G = relief((i, j) => {
      const d = sink(i, j) + (fbm(i * 0.1, j * 0.1, 4) - 0.5) * 0.8;
      const lip = B + fbm(i * 0.06, j * 0.06, 5) * 9;
      const m = back(i, j) * ramp(22, 8, j);
      if (d > 33) return lip + m;
      const k = Math.floor((d - 6) / 3.4);
      const e = (d - 6) / 3.4 - k;
      const z = d < 6 ? 0 : (k + Math.min(1, e / 0.22)) * 6.6;
      return Math.min(lip, 4 + z);
    });
    const wall = rubble('#a5906c', 1.3, 4);
    const lawn = grass('#83a84e', 3);
    const dry = grass('#b3a55c', 4);
    const field = ['#c4a05c', '#a5743f', '#b8b060', '#8fa050'];
    const cut = strata(['#a5663f', '#b87a50', '#94583a'], 8);
    const rk = alpineSoil('#8d7a68', 128, '#8f8f58', 84);
    land(s, G, (i, j, z, st) => {
      if (st > 8 && (i > 127.4 || j > 83.4)) return cut(i, j, z, st);
      if (sink(i, j) < 33.4 && z < B + 8) return st > 0.9 ? wall((i - j) * 0.8 + Math.atan2(j - 48, i - 68) * 14 + 200, z) : lawn(i, j);
      if (z > B + 14) return rk(i, j, z, st);
      return st > 1.8 ? cut(i, j, z, st) : fbm(i * 0.05, j * 0.05, 8) > 0.55 ? pick(field, Math.floor(i / 13) + Math.floor(j / 9) * 2) : dry(i, j);
    });
    // stepping stones set in the walls, and an irrigation spout
    for (let k = 0; k < 7; k++) for (let n = 0; n < 4; n++) {
      const d = 6 + k * 3.4 + n * 0.2;
      const q = s.q(68 - d * 0.5 + n * 0.5, 48 - d * 0.78, 4 + k * 6.6 + n * 1.5);
      px(ctx, q.x - 1, q.y - 0.5, 2.5, 1, '#d8c8a0');
    }
    const L = layer();
    for (let k = 0; k < 46; k++) {
      const i = (h2(k, 1) % 508) / 4;
      const j = (h2(k, 2) % 330) / 4;
      if (sink(i, j) < 35 || !G.see(i, j) || G.h(i, j) > B + 22) continue;
      L.add(i + j, () => {
        const q = s.q(i, j, G.h(i, j));
        k % 3 ? bush(ctx, q.x, q.y, 2.4, pick(['#8a9a4c', '#a59a50'], k)) : tree(ctx, q.x, q.y, 5, '#6f8f48');
      });
    }
    for (const [i, j] of [[14, 30], [20, 76], [112, 74]]) L.add(i + j, () => {
      const q = s.q(i, j, G.h(i, j));
      beast(ctx, q.x, q.y, 'llama', i < 40 ? 1 : -1);
    });
    L.run();
    crowd(s, 6, 78, 100, 4, 13, 5, (i, j) => G.h(i, j));
    crowd(s, 50, 36, 34, 24, 8, 3, (i, j) => G.h(i, j));
  });
}

export function laPaz(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const G = s.once(() => {
      const ill = massif([{ i: 30, j: 2, h: 176, r: 40, p: 0.92, spurs: 8, cut: 0.3 }, { i: 48, j: 0, h: 188, r: 40, p: 0.94, spurs: 7, cut: 0.3 }, { i: 68, j: 0, h: 168, r: 38, p: 0.95, spurs: 8, cut: 0.3 }], 5, 0.16);
      return relief((i, j) => {
        // the bowl: the city climbs both sides from the river
        const c = 50 + Math.sin(i * 0.05) * 5;
        const up = Math.abs(j - c);
        const bowl = 4 + (j < c ? up * 1.15 : up * 0.35) + (fbm(i * 0.07, j * 0.07, 4) - 0.5) * 8 + ramp(40, 0, i) * 18;
        return j < 34 ? Math.max(bowl, ill(i, j) * ramp(34, 22, j)) : bowl;
      });
    });
    s.still((t) => {
      const snow = alpineSoil('#7f7c80', 92, '#a08a68', 44);
      const clay = earth('#b5835c', 4);
      const cut = strata(['#a87450', '#bf8c64', '#946244'], 7);
      land(t, G, (i, j, z, st) => (st > 8 && (i > 127.4 || j > 83.4) ? cut(i, j, z, st) : z > 50 && j < 34 ? snow(i, j, z, st) : clay(i, j)));
      const L = layer();
      const raw = brick('#b5653f', 3);
      const raw2 = brick('#a5583a', 5);
      // bare-brick houses, one storey always waiting to be finished
      for (let a = 0; a < 27; a++) for (let b = 0; b < 13; b++) {
        const i = 0.6 + a * 4.7 + (b % 2) * 1.2;
        const j = 18 + b * 5;
        const hv = h2(a, b, 5);
        const z = Math.min(G.h(i, j + 4), G.h(i + 4, j + 4), G.h(i + 4, j)) - 1;
        const river = Math.abs(j + 2 - 50 - Math.sin(i * 0.05) * 5);
        if (hv % 13 === 0 || G.h(i, j) > 52 || !G.see(i + 2, j + 2) || i > 123 || river < 2.4) continue;
        const mid = river < 14 && i > 50 && i < 110 && hv % 3 === 0;
        L.add(i + j + 6, () => {
          const h = mid ? 24 + (hv % 26) : 8 + (hv % 4) * 3.4;
          const c = pick(['#d8d0c0', '#8fa4b0', '#c9b89c', '#b0b8bc'], hv >> 3);
          const m: Mat = mid ? (u, zz) => (zz % 3.4 < 1.3 || u % 1.3 < 0.3 ? c : '#4f626e') : windowed(hv % 7 === 1 ? plaster(pick(['#4f8fc0', '#5fa06a', '#e0b04c', '#d8708a'], hv >> 5), 2) : hv % 2 ? raw : raw2, 4, h, { du: 2, dz: 3.8, w: 0.9, h: 1.9, z0: 1.4, frame: null, glass: '#4a5a66' }, hv);
          block(t, i, j, z, 4, 4.2, h, { mat: m, top: mid ? shade(c, 0.85) : hv % 3 ? '#a8a29a' : '#b87a58' });
          if (!mid && hv % 4 === 0) for (const [u, v] of [[0.3, 0.3], [3.6, 0.3], [0.3, 3.8], [3.6, 3.8]]) {
            const q = t.q(i + u, j + v, z + h);
            px(t.ctx, q.x, q.y - 2.5, 0.5, 2.5, '#8d8478');
          }
          if (!mid && hv % 5 === 2) {
            const q = t.q(i + 2, j + 2, z + h);
            px(t.ctx, q.x - 1, q.y - 2.5, 2.25, 2.5, pick(['#2a2c30', '#3f78a4'], hv >> 4));
          }
        });
      }
      L.run();
    });
    // Mi Teleferico: a line for every colour of the city
    const T: [string, number[], number[]][] = [['#c9372c', [4, 26, 96], [122, 34, 84]], ['#e8b82c', [30, 80, 58], [92, 20, 104]], ['#3f9a50', [2, 58, 74], [126, 66, 52]]];
    T.forEach(([c, p0, p1], n) => {
      const a = s.q(p0[0], p0[1], p0[2]);
      const b = s.q(p1[0], p1[1], p1[2]);
      const at = (u: number) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u + 10 * Math.abs(Math.sin(u * 9.42)) });
      for (const u of [0, 1 / 3, 2 / 3, 1]) {
        const q = at(u);
        const i = p0[0] + (p1[0] - p0[0]) * u;
        const j = p0[1] + (p1[1] - p0[1]) * u;
        const y = s.q(i, j, G.h(i, j)).y;
        px(ctx, q.x - 0.75, q.y, 2, Math.max(4, y - q.y), '#a9b0b4');
        px(ctx, q.x + 0.5, q.y, 0.75, Math.max(4, y - q.y), '#d6dadc');
        px(ctx, q.x - 4, q.y - 0.5, 8.5, 1.5, '#8a9298');
      }
      for (const o of [-1.5, 1.5]) for (let k = 0; k < 48; k++) {
        const q = at(k / 48);
        const r = at((k + 1) / 48);
        line(ctx, q.x + o, q.y, r.x + o, r.y, '#2f353c', 0.5);
      }
      for (let k = 0; k < 9; k++) {
        const u = (k / 9 + (f * 0.111) / 4 + n * 0.04) % 1;
        const q = at(u);
        gondola(ctx, q.x + (k % 2 ? 1.5 : -1.5), q.y, c, 0.8);
      }
    });
  }, 4, 2);
}

export function yungas(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const Z = 104;
    const e0 = (i: number) => 26 + Math.sin(i * 0.075 + 0.6) * 9;
    const G = s.once(() => relief((i, j) => {
      const e = j - e0(i);
      const n = fbm(i * 0.07, j * 0.07, 4);
      if (e < -5) return Math.min(166 + n * 12, Z + 6 + (-5 - e) * 5.5 * (0.6 + n * 0.8));
      if (e < 4) return Z + (e < -4 ? 2 : 0);
      return Math.max(3 + n * 14, Z - (e - 4) * (4.6 + n * 5.5) - Math.floor(n * 5) * 4);
    }));
    s.still((t) => {
      // the North Yungas "Death Road": three metres of mud and gravel, 600 m of air, waterfalls overhead
      const cliff = strata(['#8a7558', '#9c8666', '#75634c', '#6a6650'], 7);
      const road = earth('#b8946a', 4);
      const g = grass('#4a7f38', 3);
      land(t, G, (i, j, z, st) => {
        const e = j - e0(i);
        if (Math.abs(e) < 4.4 && st < 1.4) return Math.abs(e - 1.6) < 0.4 || Math.abs(e + 1.6) < 0.4 ? '#94744f' : road(i, j);
        if (st > 2.6 && vn((i - j) * 0.3, z * 0.05, 6) > (e > 0 ? 0.42 : 0.56)) return cliff(i, j, z, st);
        return st > 1.2 ? pick(['#3f7034', '#4d823c', '#356030', '#5c9244'], h2((i * 1.5) | 0, (j * 1.5) | 0, (z / 3) | 0)) : g(i, j);
      }, 0.8);
      const L = forest(t, 420, 5, G.h, (i, j) => Math.abs(j - e0(i)) > 7 && G.see(i, j) && Math.abs(i - 58) > 3);
      L.run();
      for (let i = 2; i < RA; i += 3.4) {
        const q = t.q(i, e0(i) + 3.6, Z);
        rock(t.ctx, q.x, q.y, 1.4, 1.8, i % 3 < 1 ? '#e6e0d2' : '#a89a84');
      }
      for (const i of [34, 92]) {
        // white crosses at the bends
        const q = t.q(i, e0(i) + 3, Z);
        px(t.ctx, q.x - 0.5, q.y - 9, 1.25, 9, '#f6f4ec');
        px(t.ctx, q.x - 2.5, q.y - 7, 5.25, 1.25, '#f6f4ec');
      }
    });
    // San Juan falls onto the road and over the edge
    const j0 = e0(58) - 5;
    const w = falls(f, 4, '#cfe2e6');
    wallY(s, 55.6, j0, Z, 5, 52, (u, z) => (Math.abs(u - 2.5) < 0.9 + vn(z * 0.1, 3, 5) * 1.5 ? w(u, z) : null), 1.04);
    const q0 = s.q(58, j0 + 1, Z);
    foam(ctx, q0.x, q0.y, 9, f, 12);
    wallY(s, 56.6, j0 + 9.4, 44, 3, Z - 44, (u, z) => (Math.abs(u - 1.5) < 0.5 + vn(z * 0.12, 7, 6) ? w(u, z) : null), 0.98);
    const L = layer();
    for (let k = 0; k < 5; k++) L.add(20 + k * 12, () => {
      const i = 14 + k * 9 + (f % 3) * 3;
      const q = s.q(i, e0(i) + 0.8 + (k % 2) * 1.4, Z);
      for (const x of [-2.75, 2.75]) {
        ell(ctx, q.x + x, q.y - 1 + x * 0.3, 1.75, 1.75, '#23262b');
        ell(ctx, q.x + x, q.y - 1 + x * 0.3, 1, 1, '#a89a84');
      }
      line(ctx, q.x - 2.5, q.y - 2, q.x + 2.5, q.y - 2.5, '#e8e4da', 0.75);
      person(ctx, q.x, q.y - 2, '#e8902c', '#e0ac69', '#23262b');
    });
    L.add(150, () => {
      const i = 104 - pace(f, 3) * 1.4;
      car(s, i, e0(i) - 2.4, '#c23f33', { len: 11, h: 8, z: Z, bus: true });
      const q = s.q(i + 5, e0(i), Z + 11);
      for (let k = 0; k < 4; k++) px(ctx, q.x - 6 + k * 3, q.y - 2 - k * 0.5, 2.5, 3, pick(['#d9b04c', '#6d8a4c', '#c9a27a'], k));
    });
    L.run();
    mist(ctx, s.q(30, 78, 26).x - 40, s.q(30, 78, 26).y - 6, 160, 7, 4, f, 0.42);
    mist(ctx, s.q(96, 60, 40).x - 50, s.q(96, 60, 40).y, 80, 4, 8, f, 0.36);
  }, 3, 3);
}

export function swing(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const Z = 52;
    const lip = (i: number) => 56 + Math.sin(i * 0.09) * 3 + (vn(i * 0.2, 2, 4) - 0.5) * 4;
    const G = s.once(() => {
      const tung = massif([{ i: 24, j: 4, h: 176, r: 46, p: 1.12, spurs: 11, cut: 0.22 }, { i: 88, j: 0, h: 74, r: 34, p: 1.2 }], 7, 0.13);
      return relief((i, j) => {
        const e = j - lip(i);
        const n = fbm(i * 0.08, j * 0.08, 5);
        const top = Z + n * 5;
        const crater = dist(i, j, 24, 4, 4.4, 4.4) < 1 ? 158 : 999;
        return Math.max(e < 0 ? top : Math.max(2 + n * 12, top - e * (5 + n * 5)), Math.min(crater, tung(i, j) * ramp(46, 26, j)));
      });
    });
    s.still((t) => {
      // Casa del Arbol above Banos: a swing over the void with Tungurahua smoking behind
      const cone = alpineSoil('#6f675f', 134, '#5f8a48', 104);
      const cliff = strata(['#84705a', '#97826a', '#6f5e4c'], 7);
      const g = grass('#72a048', 3);
      land(t, G, (i, j, z, st) => {
        if (z > Z + 9) return cone(i, j, z, st);
        if (st > 1.6) return vn((i - j) * 0.3, z * 0.06, 6) > 0.44 ? cliff(i, j, z, st) : pick(['#4a7a38', '#5a8c42'], h2(i | 0, z | 0));
        return Math.abs(j - 44 - Math.sin(i * 0.08) * 4) < 1.6 ? '#b8986a' : g(i, j);
      });
      forest(t, 170, 6, G.h, (i, j) => ((j < 36 && G.h(i, j) < 96) || j > lip(i) + 12) && G.see(i, j) && Math.abs(i - 66) > 7).run();
      fence(t, 30, 52, 56, 52, Z + 2, 5, '#8a6a48', 3);
      crowd(t, 34, 40, 60, 10, 11, 4, (i, j) => G.h(i, j));
    });
    const v = s.q(24, 4, 164);
    plume(ctx, v.x, v.y, f, 46, 13, [168, 164, 160], 0.55);
    // the old tree and its house on stilts
    const t0 = s.q(70, 49, Z + 2);
    s.still((t) => {
      const c = t.ctx;
      const trunk: [number, number][] = [[t0.x - 5, t0.y], [t0.x + 4, t0.y], [t0.x + 3, t0.y - 30], [t0.x + 9, t0.y - 52], [t0.x + 6, t0.y - 53], [t0.x + 0.5, t0.y - 36], [t0.x - 11, t0.y - 52], [t0.x - 13, t0.y - 50], [t0.x - 3, t0.y - 30]];
      poly(c, trunk, '#6d5038');
      poly(c, [[t0.x + 1, t0.y], [t0.x + 4, t0.y], [t0.x + 3, t0.y - 30], [t0.x + 9, t0.y - 52], [t0.x + 1.5, t0.y - 32]], '#8a6a4a');
      for (let k = 0; k < 18; k++) px(c, t0.x - 3 + (k % 5) * 1.2, t0.y - 3 - k * 1.7, 0.5, 3, '#4a3626');
      tree(c, t0.x - 17, t0.y - 45, 13, '#4f8a3c');
      const HZ = Z + 34;
      for (const [i, j] of [[59, 39], [71, 39], [59, 49], [71, 49]]) {
        const q = t.q(i, j, Z + 2);
        px(c, q.x - 0.75, q.y - 32, 1.75, 32, '#6a4c34');
      }
      block(t, 57.6, 37.6, HZ - 2, 15, 13, 2, { mat: planks('#8a6242', 1), top: '#b08a60' });
      const pl = planks('#a5784e', 0.8, 3);
      block(t, 59, 39, HZ, 11, 9, 13, { mat: inlay(windowed(pl, 11, 13, { du: 5.5, w: 2, h: 5, z0: 4, dz: 40, frame: '#5f4229' }), 4.4, 6.8, 0, 9, planks('#5f4229', 0.6)), matX: windowed(pl, 9, 13, { du: 4.5, w: 2, h: 5, z0: 4, dz: 40, frame: '#5f4229' }) });
      gableX(t, 58, 38, HZ + 13, 13, 11, 9, shingles('#8f4f38', 2), pl, 1);
      fence(t, 57.6, 50.6, 72.6, 50.6, HZ, 4, '#c9a474', 1.6);
      fence(t, 72.6, 37.6, 72.6, 50.6, HZ, 4, '#c9a474', 1.6);
      stairs(t, 72.8, 40, Z + 2, 9, 3.4, 31, 12, '#a07a52');
      tree(c, t0.x + 3, t0.y - 62, 15, '#5c9a44');
      // the beam reaches out past the lip
      const b0 = t.q(66, 52, HZ + 14);
      const b1 = t.q(66, 66, HZ + 14);
      line(c, b0.x, b0.y, b1.x, b1.y, '#5a4230', 2.5);
      line(c, b0.x, b0.y - 0.75, b1.x, b1.y - 0.75, '#8a6a4a', 0.75);
      const st = t.q(66, 53, Z + 2);
      line(c, st.x, st.y, t.q(66, 60, HZ + 13).x, t.q(66, 60, HZ + 13).y, '#6d5038', 1.75);
    });
    const p = s.q(66, 65, Z + 48);
    const a = Math.sin((f / 6) * Math.PI * 2) * 0.85;
    const x = p.x - Math.sin(a) * 46;
    const y = p.y + Math.cos(a) * 46;
    line(ctx, p.x - 1.5, p.y, x - 2.5, y, '#e6dcc0', 0.5);
    line(ctx, p.x + 1.5, p.y, x + 2.5, y, '#e6dcc0', 0.5);
    px(ctx, x - 3.5, y, 7, 1.5, '#8a6242');
    person(ctx, x, y + 0.5, '#d9483c', '#c68642');
    line(ctx, x, y - 1, x - Math.sin(a) * 5 - 1, y + 2 - Math.abs(Math.sin(a)) * 2, '#3c4a5c', 1.5);
    mist(ctx, s.q(40, 80, 14).x - 40, s.q(40, 80, 14).y - 6, 150, 5, 5, f, 0.35);
  }, 6, 4);
}

export function cano(): LandmarkSprite {
  return scene((s) => {
    const { f } = s;
    const mid = (i: number) => 44 + Math.sin(i * 0.05 + 0.4) * 12;
    const wid = (i: number) => 13 + Math.sin(i * 0.11) * 3;
    const bank = (i: number, j: number) => Math.abs(j - mid(i)) - wid(i) + (fbm(i * 0.14, j * 0.14, 4) - 0.5) * 7;
    // three rock sills: the river drops from pool to pool
    const lev = (i: number, j: number) => {
      const k = i + Math.sin(j * 0.3) * 2 + (vn(j * 0.4, 3, 2) - 0.5) * 3;
      return k < 36 ? 26 : k < 72 ? 15 : k < 104 ? 6 : 0;
    };
    const G = s.once(() => relief((i, j) => {
      const b = bank(i, j);
      const z = lev(i, j);
      if (b < 0) return z;
      return z + 2 + Math.round(ramp(0, 5, b) * 3) * 1.8 + (fbm(i * 0.08, j * 0.08, 7) * 14 + (j < mid(i) ? 16 : 0)) * ramp(3, 20, b);
    }));
    s.still((t) => {
      // Cano Cristales: Macarenia clavigera in crimson beds, yellow sand, green moss, black Precambrian rock
      const rk = strata(['#6f675c', '#857b6c', '#5c554c'], 4);
      const g = grass('#7a9a48', 3);
      const weed = ['#c21a48', '#e0305c', '#a8123c', '#f0587c'];
      const cut = strata(['#8a7458', '#9c8568', '#766248'], 6);
      land(t, G, (i, j, z, st) => {
        if (st > 8 && (i > 127.4 || j > 83.4)) return cut(i, j, z, st);
        const b = bank(i, j);
        if (b < 0) {
          if (st > 2) return rk(i, j, z, st);
          const n = fbm(i * 0.1, j * 0.16, 9);
          const m = vn(i * 0.9, j * 0.9, 5);
          if (n > 0.54) return weed[(m * 4) | 0];
          if (n > 0.49) return m > 0.5 ? '#e0305c' : '#7fa23c';
          if (n > 0.42) return m > 0.6 ? '#e8c84a' : '#cfae3c';
          if (n > 0.36) return '#4f8a4a';
          return m > 0.55 ? '#2f7a98' : '#286a88';
        }
        if (b < 6 + (vn(i * 0.3, j * 0.3, 6) - 0.5) * 5) return st > 0.8 ? rk(i, j, z, st) : pick(['#8f8576', '#7d7466', '#9c9282'], (vn(i * 0.7, j * 0.7, 3) * 3) | 0);
        return g(i, j);
      }, 0.4);
      const L = forest(t, 190, 6, G.h, (i, j) => bank(i, j) > 9 && G.see(i, j) && j < 80);
      for (let k = 0; k < 40; k++) {
        const i = h2(k, 4) % 126;
        const j = mid(i) + ((h2(k, 5) % 30) - 15);
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          rock(t.ctx, q.x, q.y, 2 + (k % 4), 2 + (k % 3), pick(['#4a4640', '#6a645a', '#57524a'], k));
        });
      }
      L.run();
      for (let k = 0; k < 11; k++) {
        const i = 12 + k * 10;
        const j = mid(i) + (k % 2 ? 1 : -1) * (wid(i) + 3);
        const q = t.q(i, j, G.h(i, j));
        person(t.ctx, q.x, q.y, pick(CLOTH, k), pick(SKIN, k), k % 3 ? undefined : '#e4d2a4');
      }
    });
    // clear water over the colours: only ripples and the white of the sills move
    const w = water('#4f98b4', f, 0.6);
    for (const [a, b, z] of [[0, 40, 26], [32, 77, 15], [67, 109, 6], [99, RA, 0]]) tide(s, (i, j) => (bank(i, j) > -0.4 || lev(i, j) !== z ? NaN : 0), (_, i, j) => {
      const v = vn(i * 0.5 - f * 0.5, j * 1.1, 6);
      return v > 0.86 ? '#e8f6f8' : v < 0.2 ? w(i, j) : null;
    }, a, 14, b, 72, z + 0.6);
    for (const [c, z, h] of [[36, 15, 11], [72, 6, 9], [104, 0, 6]]) {
      const m = falls(f, c, '#a8d0da');
      for (let j = 20; j < 70; j += 1) {
        let i = c - 6;
        while (i < c + 7 && lev(i, j + 0.5) > z) i += 0.25;
        if (bank(i, j) > -1 || vn(j * 0.35, c, 3) < 0.2) continue;
        wallX(s, i + 0.2, j, z, 1.05, h, (u, v) => m(u + j, v), 1.04);
        if (j % 3 === 0) {
          const q = s.q(i + 1, j, z);
          foam(s.ctx, q.x, q.y, 4, f + j, 3);
        }
      }
    }
  }, 3, 3);
}

export function cave(p: Params): LandmarkSprite {
  return sty(p, 'waitomo') === 'zipaquira' ? zipaquira() : waitomo();
}
function zipaquira(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const H = 158;
    s.still((t) => {
      // the Salt Cathedral of Zipaquira: naves hewn from halite, a sixteen-metre cross of light
      const salt = paving('#6d6f7a', 5);
      ground(t, (i, j) => {
        const d = dist(i, j, 64, 10, 34, 40);
        const c = vn(i * 0.6, j * 0.6, 4) > 0.8 ? '#b8bcc8' : salt(i, j) ?? '#6d6f7a';
        return d < 1 ? shade(c, 1 + Math.round((1 - d) * 40) * 0.015) : Math.abs(j - 46) < 0.6 ? '#8f93a0' : c;
      });
      const hew: Mat = (u, z) => {
        // pick marks and bands of white salt in dark marl
        const v = z * 0.16 + Math.sin(u * 0.16) * 1.6 + fbm(u * 0.1, z * 0.03, 4) * 4;
        const e = v - Math.floor(v);
        const n = vn(u * 0.7, z * 0.3, 6);
        const w = e < 0.4 ? vn(u * 0.12, z * 0.03, 9) : 0;
        return e < 0.14 && w > 0.42 ? (n > 0.5 ? '#a8adbc' : '#858a9a') : e < 0.4 && w > 0.6 ? '#6d7080' : n > 0.72 ? '#5f616e' : n > 0.3 ? '#4f515e' : '#43454f';
      };
      const lit = (u: number, z: number, cu: number, cz: number, r: number, c: [number, number, number], m: string) => {
        const d = hyp(u - cu, (z - cz) / 2.45) / r;
        if (d > 1) return m;
        // forty steps of light, each mixed once per tone of the wall
        const step = Math.round((1 - d) ** 1.5 * 40);
        const id = `${m}${c[0]}`;
        let row = glow.get(id);
        if (!row) glow.set(id, (row = []));
        return (row[step] ??= glowing(m, c, step / 40));
      };
      const glow = new Map<string, string[]>();
      const glowing = (m: string, c: [number, number, number], k: number) => {
        const n = parseInt(m.slice(1), 16);
        const ch = (sh: number, v: number) => Math.min(255, Math.round(((n >> sh) & 255) * (1 - k * 0.45) + v * k * 0.9));
        return hex(ch(16, c[0]), ch(8, c[1]), ch(0, c[2]));
      };
      const back: Mat = (u, z) => {
        const x = Math.abs(u - 60);
        const y = z - 26;
        if (y > 0 && y < 100 && (x < 3.2 || (y > 62 && y < 74 && x < 13))) return x < 2.2 && y > 2 && y < 98 ? '#f4f9ff' : (y > 64 && y < 72 && x < 12 ? '#f4f9ff' : '#bcd6ff');
        return lit(u, z, 60, 88, 40, [120, 168, 255], hew(u, z)!);
      };
      wallY(t, 4, 4, 0, RA - 4, H, back, 0.98);
      const arch = (m: Mat, u0: number, c: [number, number, number]): Mat => recess((u, z) => lit(u, z, u0 + 7, 22, 15, c, m(u, z)!), u0, u0 + 14, 0, 56, 6, { back: (u, z) => lit(u, z, 7, 8, 15, c, '#23263a'), side: hex(c[0] * 0.62, c[1] * 0.62, c[2] * 0.62), floor: '#3a3f58' }, 'round');
      let side: Mat = hew;
      side = arch(side, 8, [70, 110, 255]);
      side = arch(side, 33, [170, 80, 255]);
      side = arch(side, 58, [70, 200, 255]);
      wallX(t, 4, 4, 0, RB - 4, H, side, 1);
      topOf(t, 0, 0, H, RA, 4, flat('#33343e'));
      topOf(t, 0, 4, H, 4, RB - 4, flat('#33343e'));
      wallX(t, RA, 0, 0, 4, H, flat('#4a4c58'));
      wallY(t, 0, RB, 0, 4, H, flat('#3d3f4a'));
      const L = layer();
      // four huge columns, the Evangelists
      for (const [i, j] of [[26, 24], [102, 24]]) L.add(i + j, () => {
        turned(t, i, j, 0, 92, (z) => 4.6 + Math.abs(z - 46) * 0.018, (az, z) => {
          const c = hew(az * 32 + i, z)!;
          return az > 0.02 && az < 0.12 ? shade(c, 1.4) : c;
        }, '#5f616e');
      });
      for (let r = 0; r < 6; r++) for (const j0 of [28, 52]) L.add(46 + r * 9 + j0, () => {
        if (j0 === 52 || r > -1) block(t, 40 + r * 9, j0, 0, 2.6, 17, 4, { mat: planks('#6a4a34', 1), top: '#8a6448' });
      });
      L.add(70, () => {
        for (let k = 0; k < 3; k++) block(t, 46 + k * 2, 8 + k, k * 2, 36 - k * 4, 13 - k * 3, 2, { mat: stone('#8f93a0', 4), top: '#a8acba' });
        block(t, 57, 12, 6, 14, 4, 7, { mat: stone('#d6dae4', 4), top: '#eef1f6' });
      });
      // kneeling figures cut from pure salt
      for (const [i, j] of [[20, 62], [108, 62], [84, 72]]) L.add(i + j, () => {
        block(t, i - 2, j - 2, 0, 5, 5, 5, { mat: stone('#8f93a0', 3), top: '#a8acba' });
        const q = t.q(i, j, 6);
        poly(t.ctx, [[q.x - 5, q.y], [q.x + 5, q.y], [q.x + 3, q.y - 12], [q.x - 1, q.y - 14], [q.x - 4, q.y - 6]], '#dfe4ee');
        poly(t.ctx, [[q.x - 5, q.y], [q.x - 1, q.y], [q.x - 1, q.y - 14], [q.x - 4, q.y - 6]], '#a9afc0');
        ell(t.ctx, q.x + 1, q.y - 16, 2.2, 2.6, '#e8ecf4');
        poly(t.ctx, [[q.x + 2, q.y - 11], [q.x + 6, q.y - 13], [q.x + 6, q.y - 11.5], [q.x + 3, q.y - 9]], '#f4f7fb');
      });
      L.run();
      crowd(t, 10, 50, 110, 30, 20, 5);
      for (let r = 0; r < 6; r++) for (let k = 0; k < 7; k++) if (h2(r, k) % 5 < 2) {
        const q = t.q(41 + r * 9, 30 + (k % 4) * 4 + (k > 3 ? 24 : 0), 4);
        px(t.ctx, q.x - 1, q.y - 4, 2.25, 4, pick(CLOTH, r + k));
        px(t.ctx, q.x - 0.75, q.y - 6, 1.75, 2, pick(SKIN, k));
      }
    });
    const c = s.q(64, 4, 74);
    const k = [0.05, 0.08, 0.11, 0.08, 0.05][f % 5];
    for (const r of [52, 38, 24]) ell(ctx, c.x, c.y, r, r * 1.3, `rgba(150,190,255,${k})`);
    for (let n = 0; n < 16; n++) {
      const q = s.q(10 + ((n * 29) % 108), 5, 8 + (h2(n, 3) % 130));
      if ((n + f) % 5 < 2) px(ctx, q.x, q.y, 1, 1, '#ffffff');
    }
  }, 5, 2);
}
function waitomo(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const H = 150;
    const riv = (i: number, j: number) => {
      const d = Math.abs(j - 46 - Math.sin(i * 0.06) * 7) - 12;
      return d < -1.6 || d > 3.6 ? d : d + (vn(i * 0.2, j * 0.2, 3) - 0.5) * 3;
    };
    const dark = water('#14303c', f, 0.8);
    // the river mirrors the galaxy overhead
    tide(s, (i, j) => (riv(i, j) > 0 ? NaN : h2(Math.floor(i * 1.2), Math.floor(j * 1.2), 7) % 34), (g, i, j) =>
      (g === 0 ? ((Math.floor(i) + f) % 3 ? '#3fa8b8' : '#7ae4e8') : dark(i, j)));
    s.still((t) => {
      // Waitomo: limestone grotto, stalactites, thousands of Arachnocampa lights
      const fl = earth('#4a4238', 4);
      ground(t, (i, j) => (riv(i, j) > 0 ? (riv(i, j) < 1 ? '#2a2620' : fl(i, j)) : null));
      const flow: Mat = (u, z) => {
        const r = Math.sin(u * 0.5 + Math.sin(z * 0.03) * 1.4) + (vn(u * 0.7, z * 0.04, 3) - 0.5) * 1.8;
        // glow from above, dark toward the water
        return damp[r > 0.9 ? 0 : r > 0.2 ? 1 : r > -0.6 ? 2 : 3][z > 86 ? Math.round(z - 86) : 0];
      };
      const damp = ['#7d6e5c', '#64584a', '#4c4338', '#352f28'].map((c) => {
        const n = parseInt(c.slice(1), 16);
        return Array.from({ length: 66 }, (_, h) => {
          const k = h / 64;
          const m = (sh: number, v: number) => Math.round(((n >> sh) & 255) * (0.8 - k * 0.25) + v * k * 0.4);
          return hex(m(16, 40), m(8, 150), m(0, 170));
        });
      });
      wallY(t, 5, 5, 0, RA - 5, H, flow, 0.9);
      wallX(t, 5, 5, 0, RB - 5, H, flow, 1.05);
      topOf(t, 0, 0, H, RA, 5, rubble('#3a342c', 3));
      topOf(t, 0, 5, H, 5, RB - 5, rubble('#3a342c', 3));
      wallX(t, RA, 0, 0, 5, H, strata2);
      wallY(t, 0, RB, 0, 5, H, strata2);
      const spike = (i: number, j: number, z: number, len: number, r: number, up: boolean) => {
        const q = t.q(i, j, z);
        dots(t.ctx, q.x - r - 2, up ? q.y - len - 1 : q.y - 1, 2 * r + 4, len + 2, (put) => {
          for (let y = 0; y < len; y += 0.5) {
            const w = r * (1 - y / len) ** 0.8 + 0.35 + Math.sin(y * 0.7 + i) * 0.2;
            for (let x = -w; x < w; x += 0.5) put(q.x + x, q.y + (up ? -y : y), x > w * 0.35 ? '#b09c80' : x > -w * 0.3 ? '#8a7862' : '#54493c');
          }
        });
      };
      for (let k = 0; k < 54; k++) {
        const y = k % 3 === 0;
        const u = 7 + (h2(k, 1) % (y ? 74 : 118));
        spike(y ? 5.4 + (k % 2) * 3 : u, y ? u : 5.4 + (k % 4) * 2, H - 2 - (k % 3) * 6, 12 + (h2(k, 9) % 38), 1.6 + (k % 4) * 0.8, false);
      }
      for (let k = 0; k < 26; k++) {
        const i = 8 + (h2(k, 5) % 114);
        const j = k % 2 ? 66 + (h2(k, 6) % 15) : 9 + (h2(k, 6) % 18);
        if (riv(i, j) > 2) spike(i, j, 0, 7 + (h2(k, 7) % 20), 2 + (k % 3), true);
      }
      // one joined column
      for (const [i, j] of [[20, 14], [112, 16]]) turned(t, i, j, 0, 126, (z) => 1.7 + 2.2 * Math.abs(z / 63 - 1) ** 2, (az, z) => (Math.sin(az * 60 + z * 0.04) > 0.3 ? '#9c8a70' : '#6d5f4e'), '#6d5f4e');
      block(t, 88, 68, 0, 24, 5, 3, { mat: planks('#6a5038', 1), top: '#8a6c4c' });
      fence(t, 88, 73, 112, 73, 3, 4, '#a5835c', 3);
      crowd(t, 90, 69, 20, 3, 6, 3, 3);
    });
    for (let k = 0; k < 720; k++) {
      const hv = h2(k, 4);
      const d = (hv % 100) / 100;
      const z = H - 3 - d * d * 84;
      const q = k % 5 < 3 ? s.q(6 + ((hv >>> 8) % 484) / 4, 5, z) : s.q(5, 6 + ((hv >>> 8) % 304) / 4, z);
      const tw = (k + f) % 5 === 0;
      if (k % 9 === 0) {
        px(ctx, q.x, q.y + 1, 0.5, 3 + (hv % 7), 'rgba(150,230,236,0.4)');
        ell(ctx, q.x + 0.5, q.y + 0.5, 2, 2, 'rgba(90,220,235,0.25)');
      }
      px(ctx, q.x, q.y, tw ? 1 : 0.75, tw ? 1 : 0.75, tw ? '#d8fff8' : k % 3 ? '#4fd4e0' : '#8af0ec');
    }
    const i = 44 + pace(f, 5) * 1.6;
    const j = 43 + Math.sin((i + 9) * 0.06) * 7;

    block(s, i, j, 0, 19, 6, 3.4, { mat: planks('#5f4836', 1), top: '#3d2e22' });
    for (let k = 0; k < 12; k++) {
      const q = s.q(i + 2.4 + (k % 6) * 2.7, j + (k < 6 ? 1.6 : 4.4), 2.4);
      person(ctx, q.x, q.y, pick(['#4a5f84', '#7a4f4f', '#4f7a62', '#8a7a4a'], k), pick(['#c8a080', '#a57a58'], k));
    }
    const g = s.q(i + 18, j + 3, 3);
    person(ctx, g.x, g.y, '#d8743c', '#8d5524');
    line(ctx, g.x, g.y - 6, g.x + 5, g.y - 24, '#a89a84', 0.5);
    cable(ctx, s.q(6, 46, 34).x, s.q(6, 46, 34).y, s.q(126, 40, 20).x, s.q(126, 40, 20).y, 4, '#a89a84');
  }, 5, 2);
}
const strata2: Mat = (u, z) => (vn(u * 0.5, z * 0.1, 3) > 0.5 ? '#4a4238' : '#3a342c');

export function cocora(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const G = s.once(() => {
      const m = massif([{ i: 12, j: 2, h: 108, r: 44, p: 1.25 }, { i: 62, j: 0, h: 78, r: 38, p: 1.3 }, { i: 108, j: 0, h: 92, r: 36, p: 1.2 }], 8, 0.16);
      return relief((i, j) => 3 + fbm(i * 0.045, j * 0.045, 4) * 26 * ramp(84, 40, j) + m(i, j) * ramp(40, 18, j));
    });
    const wax = (t: Sc, i: number, j: number, k: number) => {
      // Ceroxylon quindiuense: sixty metres of pale waxy trunk ringed with old leaf scars
      const q = t.q(i, j, G.h(i, j));
      const h = 84 + (h2(k, 3) % 62);
      const lean = ((h2(k, 4) % 9) - 4) * 0.8;
      const at = (y: number) => q.x + lean * (y / h) ** 2;
      ell(t.ctx, q.x + 5, q.y + 0.5, 7, 1.6, 'rgba(30,60,20,0.25)');
      for (let y = 0; y < h; y += 0.5) {
        const x = at(y);
        const ring = y % 4.5 < 0.5;
        px(t.ctx, x - 1, q.y - y, 0.75, 0.5, ring ? '#7d776a' : '#a8a292');
        px(t.ctx, x - 0.25, q.y - y, 0.75, 0.5, ring ? '#a09a8a' : '#d9d4c4');
        px(t.ctx, x + 0.5, q.y - y, 0.5, 0.5, ring ? '#b8b2a2' : '#f0ecdf');
      }
      const [x, y] = [at(h), q.y - h];
      for (let r = 0; r < 15; r++) {
        const a = (r / 15) * 6.283 + k;
        const [dx, dy] = [Math.cos(a) * 9, Math.sin(a) * 4];
        const c = dy < -1 ? '#4a7a3c' : dx > 0 ? '#7aa850' : '#5c9044';
        const [mx, my] = [x + dx * 0.55, y - 5 + dy * 0.7];
        line(t.ctx, x, y, mx, my, c, 1);
        line(t.ctx, mx, my, x + dx, y - 0.5 + dy, c, 0.75);
        for (let n = 1; n < 6; n++) px(t.ctx, mx + (dx * 0.45 * n) / 6, my + ((y - 0.5 + dy - my) * n) / 6, 0.5, 2, shade(c, 0.86));
      }
      ell(t.ctx, x, y, 1.6, 1.2, '#8a8a5c');
    };
    s.still((t) => {
      const g = grass('#79ab4c', 3);
      const g2 = grass('#69993f', 4);
      const hill = alp('#5f8f44', '#8a7f5c');
      const cut = earth('#8a6242', 4);
      land(t, G, (i, j, z, st) => {
        if (st > 8 && (i > 127.4 || j > 83.4)) return cut(i, z);
        if (Math.abs(j - 68 - Math.sin(i * 0.06) * 5) < 2) return '#b8986a';
        // cattle terraces ripple the pasture
        return z > 44 ? hill(i, j, z, st) : Math.floor(z * 0.7 + fbm(i * 0.1, j * 0.1, 5) * 3) % 3 ? g(i, j) : g2(i, j);
      });
      const L = forest(t, 150, 6, G.h, (i, j) => j < 26 && G.h(i, j) < 88 && G.see(i, j));
      for (let k = 0; k < 34; k++) {
        const i = 3 + (h2(k, 1) % 121);
        const j = 14 + (h2(k, 2) % 66);
        if (Math.abs(j - 68 - Math.sin(i * 0.06) * 5) < 3) continue;
        L.add(i + j, () => wax(t, i, j, k));
      }
      for (const [i, j] of [[30, 50], [44, 58], [96, 48], [80, 76]]) L.add(i + j, () => {
        const q = t.q(i, j, G.h(i, j));
        beast(t.ctx, q.x, q.y, 'cow', i % 4 ? 1 : -1);
      });
      L.add(108, () => fence(t, 4, 72, 60, 74, 4, 4, '#8a6f52', 4));
      L.run();
      const h = t.q(74, 66, G.h(74, 66));
      beast(t.ctx, h.x, h.y, 'horse', 1);
      person(t.ctx, h.x, h.y - 6, '#e9e6de', '#c68642', '#dcc489');
    });
    mist(ctx, s.q(24, 24, 66).x - 50, s.q(24, 24, 66).y, 120, 6, 4, f, 0.42);
    mist(ctx, s.q(96, 18, 54).x - 50, s.q(96, 18, 54).y, 90, 4, 9, f, 0.36);
    // a Willys jeep full of standing passengers
    const i = 44 + (f % 2) * 1.2;
    const j = 66.6 + Math.sin(i * 0.06) * 5;
    const z = G.h(i, j);
    car(s, i, j, '#3f8a5c', { len: 8, h: 6, z });
    for (let k = 0; k < 3; k++) {
      const q = s.q(i + 1 + k * 1.4, j + 1.5, z + 6);
      person(ctx, q.x, q.y, pick(CLOTH, k), pick(SKIN, k), '#dcc489');
    }
    crowd(s, 84, 66, 38, 14, 8, 4, (a, b) => G.h(a, b), f);
    const b = s.q(104, 72, 46);
    px(ctx, b.x - 1, b.y, 3, 1.5, '#2f9a6a');
    px(ctx, b.x + 2, b.y - 0.75, 1.5, 1.25, '#4a5fc0');
    px(ctx, b.x + 3.5, b.y - 0.5, 2.5, 0.5, '#23262b');
    line(ctx, b.x, b.y, b.x - 2, b.y + (f % 2 ? 2.5 : -3), '#8ad8b0', 1);
  }, 2, 3);
}

export function comuna(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const G = s.once(() => relief((_i, j) => 2 + 104 * ramp(68, 0, j) ** 1.05));
    const spray = ['#e04a3c', '#f0c23c', '#3f86c8', '#4fae5c', '#e0609a', '#8a55b0', '#f08a34', '#2fa89a', '#23262b', '#f4f1e6'];
    /** Street mural: big overlapping shapes, a face or a bird, outlined in black. */
    const mural = (n: number, len: number, h: number): Mat => (u, z) => {
      const [x, y] = [u - len / 2, (z - h * 0.5) / 2.45];
      const r = hyp(x, y);
      const R0 = Math.min(len, h / 2.45) * 0.42;
      if (n % 3 === 0 && r < R0) {
        if (r > R0 - 0.3) return '#23262b';
        if (Math.abs(Math.abs(x) - R0 * 0.36) < 0.45 && Math.abs(y - R0 * 0.18) < 0.25) return '#f4f1e6';
        if (Math.abs(x) < R0 * 0.34 && Math.abs(y + R0 * 0.45) < 0.2) return '#c8322a';
        return y > R0 * 0.45 ? pick(spray, n + 3) : x > 0 ? pick(['#a5603c', '#7a4528', '#d8946a'], n) : pick(['#8a4c30', '#5f361f', '#b87a54'], n);
      }
      if (n % 3 === 1) {
        const a = Math.atan2(y, x);
        const p = Math.abs(Math.sin(a * 3 + r * 0.8));
        return r < 0.5 ? '#f4f1e6' : r < R0 * (0.5 + p * 0.6) ? pick(spray, n + (r > R0 * 0.55 ? 1 : 0)) : pick(spray, n + 5);
      }
      const v = vn(u * 0.35 + n, z * 0.12, n);
      return Math.abs(v - 0.5) < 0.035 ? '#23262b' : pick(spray, n + Math.floor(v * 5));
    };
    s.still((t) => {
      // Comuna 13: brick homes piled up the slope of San Javier, painted from kerb to roof
      const con = earth('#a59a8c', 4);
      const cut = strata(['#a8805c', '#b8906a', '#94704f'], 8);
      land(t, G, (i, j, z, st) => (st > 8 ? cut(i, j, z, st) : j > 68 ? cobbles('#b3aa9c', 3)(i, j) : con(i, j)));
      const L = layer();
      const br = [brick('#b8643f', 3), brick('#a8573a', 4), brick('#c4744c', 5)];
      for (let r = 0; r < 6; r++) for (let c = 0; c < 13; c++) {
        const i = 0.6 + c * 9.8;
        if (i > 47 && i < 66) continue;
        const j = 2 + r * 11;
        const hv = h2(c, r, 5);
        const z = G.h(i, j + 9.6);
        L.add(i + j + 10, () => {
          const h = 19 + (hv % 3) * 5;
          const a = 9.4;
          const b = 9.4;
          const paint = hv % 3 !== 0;
          const win = { du: 3.4, dz: 11, w: 1.5, h: 4.6, z0: 12.4, frame: '#e6e0d2', glass: '#3f4c56' };
          const w = windowed(paint ? plaster(pick(spray, hv >> 3 & 7), 2) : pick(br, hv), a, h, win, hv);
          const mu = mural(hv >> 2, a, 11.4);
          const face: Mat = (u, v) => (v < 11.4 ? (r > 1 || paint ? (u > a - 2.4 && u < a - 0.7 && v < 7.4 ? planks('#5a4a3c', 0.6)(u, v) : mu(u, v)) : u > 1 && u < 2.8 && v < 7.4 ? '#5a4a3c' : pick(br, hv)(u, v)) : v < 12.2 ? '#c4bcae' : w(u, v));
          block(t, i, j, z, a, b, h, { mat: face, matX: windowed(pick(br, hv + 1), b, h, { ...win, z0: 3.6 }, hv + 2), top: hv % 2 ? seamsTin : '#a8a095' });
          const q = t.q(i + 3, j + 3, z + h);
          if (hv % 4 === 1) {
            px(t.ctx, q.x - 2, q.y - 5, 4.5, 5, '#24404f');
            px(t.ctx, q.x + 0.5, q.y - 5, 2, 5, '#355a6c');
          }
          if (hv % 4 === 2) for (let k = 0; k < 6; k++) px(t.ctx, q.x - 6 + k * 2.4, q.y - 4 + k * 1.2, 1.75, 2.5, pick(CLOTH, hv + k));
          if (hv % 5 === 3) bush(t.ctx, q.x + 3, q.y + 1, 2.4, '#5a9a48');
        });
      }
      // the escalators: six flights under orange roofs, 384 m in all
      for (let k = 0; k < 5; k++) L.add(57 + 8 + k * 13 + 12, () => {
        const j0 = 3 + k * 13;
        const j1 = j0 + 10.6;
        const [za, zb] = [G.h(56, j0) + 2, G.h(56, j1) + 1];
        block(t, 48, j0 - 2.4, 0, 17, 2.4, za, { mat: flat('#b3aa9c'), top: paving('#c9c0b0', 2) });
        for (const [i, c] of [[50, '#4a5056'], [57.6, '#4a5056']] as [number, string][]) {
          tex(t, [i, j1, zb], [5.4, 0, 0], [0, j0 - j1, za - zb], 1, (u, v) => (u < 0.6 || u > 4.8 ? '#8d959a' : v % 1.4 < 0.4 ? '#e0b83c' : c));
          for (let u = 0; u < 4; u++) {
            const q = t.q(i + 2.6, j0 + 1.6 + u * 2.6, za + ((zb - za) * (1.6 + u * 2.6)) / 10.6);
            if ((u + k + (i | 0)) % 3) person(t.ctx, q.x, q.y, pick(CLOTH, u * 3 + k), pick(SKIN, u + k));
          }
        }
        for (const i of [49.4, 63.6]) for (const u of [0.1, 0.9]) {
          const q = t.q(i, j0 + (j1 - j0) * u, za + (zb - za) * u);
          px(t.ctx, q.x - 0.25, q.y - 13, 0.75, 13, '#d8dcdc');
        }
        tex(t, [49, j1, zb + 13], [15, 0, 0], [0, j0 - j1, za - zb], 1, (u, v) => (u % 5 < 0.4 || v < 0.6 ? '#c85a1c' : v % 3 < 0.25 ? '#d96a24' : '#f08a34'));
      });
      L.run();

      crowd(t, 72, 73, 50, 9, 11, 6, 2);
    });
    // Metrocable
    const a = s.q(0, 16, 128);
    const b = s.q(127, 12, 134);
    for (const u of [0.02, 0.5, 0.98]) {
      const q = { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
      px(ctx, q.x - 1, q.y, 2.5, 34, '#b8bec2');
      px(ctx, q.x - 4, q.y - 0.5, 8.5, 1.5, '#8a9298');
    }
    line(ctx, a.x, a.y, b.x, b.y, '#2f353c', 0.75);
    for (let k = 0; k < 4; k++) {
      const u = (k / 4 + (f % 4) / 16) % 1;
      gondola(ctx, a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, '#3f9a50', 1.1);
    }
    // breakdancers with a ring of friends
    for (let k = 0; k < 4; k++) {
      const q = s.q(34 + k * 7, 77 + (k % 2) * 2, 2);
      if ((k + f) % 2) person(ctx, q.x, q.y, pick(CLOTH, k), '#8d5524', '#c0392b');
      else {
        // freeze: on one hand, legs in the air
        ell(ctx, q.x, q.y - 1.5, 1.4, 1.4, '#8d5524');
        line(ctx, q.x + 1, q.y, q.x + 2, q.y - 4, '#8d5524', 0.75);
        px(ctx, q.x - 1, q.y - 6.5, 3, 3.5, pick(CLOTH, k));
        line(ctx, q.x, q.y - 6.5, q.x - 4, q.y - 10, '#3c4a5c', 1.5);
        line(ctx, q.x + 1, q.y - 6.5, q.x + 5, q.y - 8, '#3c4a5c', 1.5);
      }
    }
    crowd(s, 26, 72, 36, 2.4, 9, 3, 2, f);
  }, 4, 3);
}
const seamsTin: Mat = (u) => (u % 1.2 < 0.3 ? '#8d959a' : '#b3babd');
