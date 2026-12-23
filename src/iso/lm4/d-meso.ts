/** Mexico, Central America and the Caribbean in part D: Maya cities, canals, travertine pools, colonial squares. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { beast } from './d-beasts';
import {
  CLOTH, RA, RB, SKIN, clamp, mix, bands, block, boat, bush, cable, cactus, car, clap, cobbles, column, cross, crowd, cupola, dist, earth, ell, falls, fbm, fence, flat, foam, gableX,
  gableY, grass, ground, h2, hip, house, inlay, lamp, land, layer, lettering, line, massif, mist, palm, pantiles, paving, person, pick, planks, plaster, poly, px, ramp,
  recess, relief, rubble, sand, scene, shade, shingles, spire, stairs, stone, strata, taper, tex, thatch, topOf, tree, turned, vn, wallX, wallY, water, windowed,
  type Mat, type Sc, type Soil, pace, hyp, tide,
} from './d-kit';

const sty = (p: Params, d: string) => String(p.style ?? d);
const JUNGLE = ['#3f7a36', '#2f6a30', '#548a3e', '#356f3c', '#6a9444'];

/** Rain forest: broad crowns, tall boles and palms, standing where `ok` allows. */
export function forest(s: Sc, n: number, seed: number, z: (i: number, j: number) => number, ok: (i: number, j: number) => boolean, L = layer()) {
  for (let k = 0; k < n; k++) {
    const i = 1 + (h2(k, seed, 1) % 504) / 4;
    const j = 1 + (h2(k, seed, 2) % 328) / 4;
    if (!ok(i, j)) continue;
    L.add(i + j, () => {
      const q = s.q(i, j, z(i, j));
      const hv = h2(k, seed, 3);
      if (hv % 6 === 0) palm(s.ctx, q.x, q.y, 15 + (hv % 8), 2, '#4a8a3c', 0.8);
      else tree(s.ctx, q.x, q.y, 7 + (hv % 6), pick(JUNGLE, hv >> 4), hv % 4 === 1 ? 'tall' : hv % 4 === 2 ? 'flat' : 'round');
    });
  }
  return L;
}
/** Coursed masonry on steep terrain, `top` on the flats. */
function masonry(c: string, top: Soil, ch = 3.4, lo = 0.9): Soil {
  const m = stone(c, ch, 1.8, 5);
  return (i, j, z, st) => (st < lo ? top(i, j, z, st) : m((i - j) * 0.8 + 200, z));
}

export function uxmal(): LandmarkSprite {
  return scene((s) => {
    // Uxmal: the oval Pyramid of the Magician, its stair on the west, the Governor's Palace with its mosaic frieze
    const [ci, cj] = [40, 32];
    const oval = (i: number, j: number) => ((Math.abs(i - ci) / 27) ** 2.6 + (Math.abs(j - cj) / 22) ** 2.6) ** (1 / 2.6);
    const R = relief((i, j) => {
      const d = oval(i, j);
      const z = d > 1 ? 0 : d > 0.96 ? 46 * ((1 - d) / 0.04) * 0.4 : d > 0.79 ? 18 + 34 * ((0.96 - d) / 0.17) : d > 0.72 ? 52 : d > 0.5 ? 52 + 48 * ((0.72 - d) / 0.22) : 100;
      // the long stepped platform of the palace
      const p = Math.min(i - 66, 124 - i, j - 50, 72 - j);
      return Math.max(z, p > 2.6 ? 12 : p > 0 ? 6 : 0);
    });
    const lawn = grass('#7fa24c', 3);
    const dirt = earth('#c4b48c', 4);
    const court = paving('#c9bd9f', 3);
    const lime = '#cbbd9c';
    land(s, R, masonry(lime, (i, j, z) => (z > 1 ? court(i, j) : i + j > 70 && fbm(i * 0.07, j * 0.07, 5) > 0.5 ? dirt(i, j) : lawn(i, j))));
    forest(s, 130, 3, () => 0, (i, j) => (j < 7 || i < 8 || (j > 74 && i % 3 < 1)) && i + j < 190 && R.see(i, j)).run();
    stairs(s, ci + 13, cj - 6, 0, 17, 12, 99, 34, '#d6c9a8');
    // masks of Chaac step up both sides of the stair
    for (let k = 0; k < 7; k++) {
      const q = s.q(ci + 27 - k * 1.9, cj + 7.4, 12 + k * 12);
      px(s.ctx, q.x - 2.5, q.y - 3, 5, 4.5, '#a89870');
      px(s.ctx, q.x - 1.75, q.y - 2.25, 1, 1, '#4a4030');
      px(s.ctx, q.x + 0.75, q.y - 2.25, 1, 1, '#4a4030');
      px(s.ctx, q.x - 0.25, q.y - 1.5, 1.75, 0.75, '#e2d6b6');
    }
    // temples: the Chenes mouth halfway up, the plain house on top
    const fr: Mat = (u, z) => {
      // stepped frets and lattice, cut stone by stone
      const a = Math.floor(u * 2.2);
      const b = Math.floor(z / 1.6);
      const m = ((a % 12) + 12) % 12;
      return m < 6 ? ((a + b) % 2 ? '#e2d6b6' : '#8d7e5c') : Math.abs(m - 9) + b % 5 < 4 && Math.abs(m - 9) + (b % 5) > 1 ? '#efe4c6' : '#a4946e';
    };
    const st = stone(lime, 3, 1.8, 6);
    const dark = { back: '#2f281c', side: '#6d6248', dark: 0.7 };
    const temple = recess(st, 6, 9, 0, 9.5, 0.9, dark);
    block(s, ci - 7, cj - 7, 99, 17, 14, 17, { mat: bands(temple, [[10.5, 11.3, '#e8dcbc']]), matX: recess(bands(st, [[10.5, 11.3, '#e8dcbc']]), 5.4, 8.6, 0, 9.5, 0.9, dark), cornice: '#e0d4b4', top: '#b9ab88' });
    const long = 52;
    const face = (u: number, z: number) => (z < 11 ? st(u, z) : z < 12 || z > 21 ? '#ece0c2' : fr(u, z - 12));
    let m: Mat = face;
    for (let k = 0; k < 6; k++) m = recess(m, 3 + k * 8.4, 5.8 + k * 8.4, 0, 9.5, 0.9, dark);
    block(s, 69, 54, 12, long, 11, 23, { mat: m, matX: face, top: '#bdb08c' });
    stairs(s, 88, 69.4, 0, 6, 14, 12, 6, '#d6c9a8', 'y');
    // the two-headed jaguar throne
    block(s, 93, 76.5, 0, 4, 3, 3, { mat: rubble('#b3a582', 1), top: '#cdbf9c' });
    const q = s.q(95, 78, 3);
    px(s.ctx, q.x - 5, q.y - 3, 10, 2, '#b8aa86');
    px(s.ctx, q.x - 6.5, q.y - 4.5, 2.5, 2.5, '#cfc19e');
    px(s.ctx, q.x + 4, q.y - 4.5, 2.5, 2.5, '#cfc19e');
    for (let k = 0; k < 5; k++) {
      const p = s.q(20 + k * 13, 74 + (k % 2) * 4);
      beast(s.ctx, p.x, p.y, 'iguana', k % 2 ? 1 : -1);
    }
    crowd(s, 26, 58, 38, 18, 15, 6);
  });
}

export function xochimilco(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const canal = (i: number, j: number) => (j > 25 && j < 64) || (Math.abs(i - 96) < 5 && j <= 25);
    const green = water('#5d7f60', f, 0.7);
    tide(s, (i, j) => (canal(i, j) ? 0 : NaN), (_, i, j) => green(i, j), 0, 0, RA, 64);
    s.still((t) => {
      // the chinampas: raised garden beds fenced by ahuejote willows
      const soil = earth('#7a5a3c', 3);
      const g = grass('#6f9a48', 4);
      ground(t, (i, j) => (canal(i, j) ? null : j > 75 ? cobbles('#b3a48c', 3)(i, j) : j > 64 ? (j < 66 ? '#5f4a34' : g(i, j)) : j > 24 ? '#5f4a34' : (j * 1.1) % 2.4 < 1 ? soil(i, j) : g(i, j)));
      const L = layer();
      for (let k = 0; k < 260; k++) {
        const i = (h2(k, 1) % 508) / 4;
        const row = 1 + (h2(k, 2) % 9) * 2.2;
        if (canal(i, row) || Math.abs(i - 96) < 7) continue;
        L.add(i + row, () => {
          const q = t.q(i, row);
          const bed = Math.floor(i / 16) % 4;
          px(t.ctx, q.x - 1, q.y - 2.5, 2.5, 2.5, '#3f7a36');
          px(t.ctx, q.x - 0.5, q.y - 3.5, 1.5, 1.5, pick([['#f08a2c', '#f6a53c'], ['#d9436a', '#e8648a'], ['#8fc45a', '#a8d46a'], ['#e8c43a', '#f4dc6a']][bed], k));
        });
      }
      // a farmer's hut
      L.add(60, () => house(t, 40, 4, 13, 9, 11, '#d8a878', { roof: thatch('#a58a54'), rh: 10, win: { du: 4, w: 1.4, h: 4, z0: 4 }, door: '#6a4a30' }));
      for (let i = 2; i < RA; i += 6.2) {
        if (Math.abs(i - 96) < 6) continue;
        for (const j of [23.6, 66]) if (j < 30 || i % 4 < 2.6) L.add(i + j, () => {
          const q = t.q(i, j);
          const h = 27 + (h2(i | 0, j | 0) % 11);
          for (let y = 0; y < h; y += 0.5) px(t.ctx, q.x + Math.sin(y * 0.2) * 0.6, q.y - y, 1.25, 0.5, y % 5 < 1 ? '#5f4a34' : '#7d644a');
          for (let k = 0; k < 74; k++) {
            const y = 8 + ((h2(k, i | 0) % 100) / 100) * (h - 4);
            const w = 3.6 * Math.sin(Math.min(1, (y - 6) / (h - 6)) * 2.6 + 0.4);
            const x = ((h2(k, i | 0, 3) % 100) / 50 - 1) * w;
            px(t.ctx, q.x + x, q.y - y, 1, 2.5, x > 0.8 ? '#8fb04e' : x > -1.4 ? '#6d963f' : '#4a7534');
          }
        });
      }
      L.run();
      for (let k = 0; k < 7; k++) {
        // market stalls along the landing
        const i = 6 + k * 18;
        block(t, i, 71, 0, 7, 4, 5, { mat: planks('#8a6242', 1), top: pick(['#e0783c', '#d9b03c', '#7da84a'], k) });
        tex(t, [i - 0.5, 71, 13], [8, 0, 0], [0, 5, -2], 1, (u) => (u % 1.6 < 0.8 ? pick(['#d9436a', '#3f7fb5', '#e8b03a'], k) : '#f6f0e0'));
        for (const x of [0, 7]) {
          const q = t.q(i + x, 75.6);
          px(t.ctx, q.x, q.y - 11, 0.5, 11, '#6a4a30');
        }
      }
    });
    // trajineras: flat punts with a painted arch of flowers and a woman's name
    const names = ['LUPITA', 'ROSA', 'MARIA', 'XOCHITL', 'FRIDA'];
    const arch = ['#e0457c', '#f0b82c', '#3f86c8', '#e8742c', '#3f9a5c'];
    const L = layer();
    const punt = (n: number, i: number, j: number) => L.add(i + j + 8, () => {
      const c = pick(arch, n);
      const d = pick(arch, n + 2);
      boat(s, i, j, 25, 7, c, { h: 3.4, inside: '#8a6242', bow: 0.25 });
      for (let k = 0; k < 6; k++) {
        const q = s.q(i + 4.6 + k * 2.9, j + 1.7, 3);
        person(ctx, q.x, q.y, pick(CLOTH, n * 3 + k), pick(SKIN, n + k));
      }
      block(s, i + 4, j + 3, 3, 16, 1.4, 3, { mat: flat(d), top: '#f6f0e0' });
      for (let k = 0; k < 6; k++) {
        const q = s.q(i + 4.6 + k * 2.9, j + 6, 3);
        person(ctx, q.x, q.y, pick(CLOTH, n * 5 + k + 1), pick(SKIN, n + k + 1));
      }
      for (const u of [3, 12, 21]) for (const v of [0.6, 6.4]) {
        const q = s.q(i + u, j + v, 3);
        px(ctx, q.x - 0.25, q.y - 15, 1, 15, d);
      }
      // barrel canopy
      tex(s, [i + 2, j + 7, 17], [20.5, 0, 0], [0, -3.4, 4.4], 0.96, (u) => (u % 2.6 < 0.4 ? shade(c, 0.8) : c));
      tex(s, [i + 2, j + 3.6, 21.4], [20.5, 0, 0], [0, -3.4, -1.6], 1.1, (u) => (u % 2.6 < 0.4 ? shade(c, 0.85) : c));
      // portada: the flowered arch on the bow
      wallX(s, i + 22.6, j - 0.4, 4, 7.8, 23, (u, z) => {
        const x = Math.abs(u - 3.9);
        const top = 21 - (x * x) * 0.55;
        if (z > top || (x < 3 && z < 11.5)) return null;
        if (z > 12.6 && z < 18 && x < 3.3) return '#fbf3dc';
        const h = h2(Math.floor(u * 2.6), Math.floor(z * 1.1), n) % 6;
        return h < 2 ? c : h < 4 ? d : h === 4 ? '#f6f0e0' : '#3f8a44';
      }, 1.02);
      const nm = lettering(pick(names, n), 0.75, shade(d, 0.72), null, true);
      wallX(s, i + 22.8, j + 3.5 - nm.len / 2, 17.2, nm.len, nm.h, nm.m, 1.05);
      const q = s.q(i - 0.5, j + 3.5, 3);
      person(ctx, q.x, q.y, '#f1ece0', '#c68642', '#d8bf7c');
      line(ctx, q.x + 1.5, q.y - 13, q.x - 5, q.y + 6, '#a58a5c', 0.75);
    });
    for (let n = 0; n < 5; n++) punt(n, 6 + ((n * 37) % 95) + pace(f, 4) * 1.2 * (n % 2 ? 1 : -1), 27.5 + (n % 3) * 11.4);
    L.run();
    // mariachis between the punts, and a flower seller in a canoe
    const mi = 74 - pace(f, 4) * 0.8;
    boat(s, mi, 60.4, 13, 3.2, '#7a5638', { h: 2, inside: '#5f4229' });
    for (let k = 0; k < 4; k++) {
      const q = s.q(mi + 2 + k * 2.8, 62, 2);
      person(ctx, q.x, q.y, '#24262b', '#c68642');
      ell(ctx, q.x, q.y - 9, 3.2, 1.2, '#c9a24a');
      ell(ctx, q.x, q.y - 9.8, 1.4, 1, '#e3c06a');
      if (k % 2) ell(ctx, q.x + 1.5, q.y - 4, 1.5, 1.1, '#a5602c');
      else line(ctx, q.x + 1, q.y - 6.5, q.x + 4.5, q.y - 7, '#e3c06a', 0.75);
    }
    const fi = 14 + pace(f, 4) * 0.8;
    boat(s, fi, 61, 9, 2.6, '#6d4c33', { h: 1.6, inside: '#4f3826' });
    for (let k = 0; k < 26; k++) {
      const q = s.q(fi + 1.5 + (h2(k, 2) % 40) / 10, 61.4 + (h2(k, 3) % 16) / 10, 2 + (k % 3));
      px(ctx, q.x, q.y - 1, 1.5, 1.5, pick(['#e0457c', '#f0b82c', '#f6f0e0', '#e8742c', '#4f9a4a'], k));
    }
    const p = s.q(fi + 7.4, 62.2, 1.6);
    person(ctx, p.x, p.y, '#e0457c', '#8d5524');
    crowd(s, 4, 77, 118, 6, 20, 3);
  }, 4, 2);
}

export function casaAzul(): LandmarkSprite {
  return scene((s) => {
    const { ctx } = s;
    // Casa Azul in Coyoacan: cobalt walls, red bands, green windows round a garden with a painted pyramid
    const blue = '#2459bb';
    const red = '#b5382c';
    const lawn = grass('#6f9a44', 3);
    const tile = paving('#b8694a', 2);
    ground(s, (i, j) => (i > 24 && i < 102 && j > 24 && j < 66 ? (Math.abs(j - 58) < 3 || Math.abs(i - 36) < 3 || dist(i, j, 80, 44, 17, 15) < 1 ? tile(i, j) : lawn(i, j)) : j > 72 ? (j < 77 ? paving('#bcb4a4', 2.5)(i, j) : cobbles('#8d8678', 3)(i, j)) : lawn(i, j)));
    const coat = plaster(blue, 4);
    const mat = (len: number, h: number): Mat => (u, z) => {
      if (z < 3) return red;
      if (z > h - 2) return z > h - 0.8 ? shade(red, 1.15) : red;
      const x = (u - 2) % 8;
      if (u > 2 && u < len - 3 && x >= 0 && x < 3.4 && z > 5 && z < h - 4.5) {
        if (x < 0.4 || x > 3 || z < 6 || z > h - 5.5) return red;
        return Math.abs(x - 1.7) < 0.2 ? '#2a6a4a' : x % 0.7 < 0.25 ? '#3f8a62' : z % 6 < 0.6 ? '#2a6a4a' : '#34424c';
      }
      return coat(u, z);
    };
    const wing = (i: number, j: number, a: number, b: number, h: number) => {
      block(s, i, j, 0, a, b, h, { mat: mat(a, h), matX: mat(b, h), top: paving('#b9775a', 1.4) });
      block(s, i, j + b - 0.8, h, a, 0.8, 1.6, { mat: flat(red) });
      block(s, i + a - 0.8, j, h, 0.8, b, 1.6, { mat: flat(red) });
    };
    wing(14, 8, 96, 14, 25);
    // the studio Juan O'Gorman added: volcanic stone, big steel windows
    block(s, 70, 7, 25, 32, 15, 17, { mat: windowed(rubble('#6d655c', 1.4), 32, 17, { du: 7.6, w: 6, h: 10, z0: 3, dz: 40, frame: red, glass: '#a9c0c8' }), cornice: '#8a8074', top: '#a89c8c' });
    wing(12, 22, 11, 46, 21);
    wing(103, 22, 11, 26, 21);
    // garden
    const L = layer();
    L.add(118, () => {
      for (let k = 0; k < 4; k++) block(s, 70 + k * 2.6, 34 + k * 2.6, k * 6, 21 - k * 5.2, 21 - k * 5.2, 6, { mat: (u, z) => (z > 4.6 ? '#e0a83c' : z < 0.8 ? '#7d2a20' : plaster('#b4452f', k)(u, z)), top: k % 2 ? '#c05a3c' : '#a83f2c' });
      stairs(s, 91, 41, 0, 3, 7, 6, 4, '#c9694a');
      for (const [i, j, z] of [[72, 53, 0], [88, 36, 0], [77, 48, 12], [86, 40, 12], [80.5, 44.5, 24]]) {
        const q = s.q(i, j + 1, z);
        block(s, i, j, z, 1.6, 1.4, 5, { mat: rubble('#7d7364', 0.8), top: '#9a8f7e' });
        ell(ctx, q.x + 1, q.y - 7, 1.8, 2, '#93887a');
        px(ctx, q.x, q.y - 7.5, 0.75, 0.75, '#3a332a');
        px(ctx, q.x + 1.75, q.y - 7.5, 0.75, 0.75, '#3a332a');
      }
    });
    for (let k = 0; k < 34; k++) {
      const i = 26 + (h2(k, 1) % 74);
      const j = 25 + (h2(k, 2) % 38);
      if (dist(i, j, 80, 44, 16, 15) < 1 || Math.abs(j - 58) < 3.6 || Math.abs(i - 36) < 3.6) continue;
      L.add(i + j, () => {
        const q = s.q(i, j);
        if (k % 6 === 0) palm(ctx, q.x, q.y, 24, 2, '#4a8a3c');
        else if (k % 6 === 1) cactus(ctx, q.x, q.y, 14, '#4a7f42');
        else if (k % 6 === 2) for (let r = -4; r < 5; r++) line(ctx, q.x, q.y, q.x + r * 1.2, q.y - 6 + Math.abs(r) * 0.8, r > 0 ? '#9dbcaa' : '#6f9484', 0.75);
        else if (k % 6 === 3) tree(ctx, q.x, q.y, 8, '#4a7f3c');
        else bush(ctx, q.x, q.y, 3.4, pick(['#4f8a3f', '#d9436a', '#6a9a44', '#e8862c'], k));
      });
    }
    L.run();
    crowd(s, 28, 56, 68, 5, 10, 7);
    // the street front, its door and the patient queue
    block(s, 12, 68, 0, 102, 4, 19, { mat: inlay(mat(102, 19), 45, 50, 0, 14, (u, z) => (u < 0.6 || u > 4.4 || z > 13 ? red : planks('#2f7a54', 1)(u, z)), 'round'), matX: mat(4, 19), top: '#b9775a' });
    const sg = lettering('MUSEO FRIDA KAHLO', 0.75, '#f4efe0', null);
    wallY(s, 53, 72.1, 14, sg.len, sg.h, sg.m, 1.1);
    for (let k = 0; k < 24; k++) {
      const q = s.q(56 + k * 2.4, 75 + (k % 2) * 0.7);
      person(ctx, q.x, q.y, pick(CLOTH, k * 3), pick(SKIN, k), k % 5 === 0 ? '#e4d2a4' : undefined);
    }
    for (const i of [8, 38, 120]) {
      const q = s.q(i, 77.4);
      tree(ctx, q.x, q.y, 10, '#4a7f3c');
    }
  });
}

/** A river stepping down toward +i: rounded travertine tiers, pools and small falls, redrawn each frame. */
interface Tiers { i0: number; run: number; j0: number; seg: number; n: number; zs: number[] }
const offs = (k: number, n: number) => ((h2(k, n, 6) % 30) / 10) + Math.sin(n * 1.3 + k * 2) * 1.6;
function tierZ(o: Tiers, i: number, n: number): number {
  let z = o.zs[0];
  for (let k = 1; k < o.zs.length; k++) if (i > o.i0 + k * o.run + offs(k, n)) z = o.zs[k];
  return z;
}
function cascade(s: Sc, o: Tiers, col: string[], fall: string) {
  const { f } = s;
  for (let k = 0; k < o.zs.length; k++) for (let n = 0; n < o.n; n++) {
    const a = k ? o.i0 + k * o.run + offs(k, n) : o.i0;
    const last = k + 1 === o.zs.length;
    const b = last ? RA : o.i0 + (k + 1) * o.run + offs(k + 1, n);
    const j = o.j0 + n * o.seg;
    const w = water(pick(col, k), f, 0.5);
    const deep = water(shade(pick(col, k), 0.82), f, 0.5);
    ground(s, (i, jj) => (i > b - 0.9 && !last ? '#e8efe2' : dist(i, jj, (a + b) / 2, o.j0 + (o.n * o.seg) / 2, o.run * 0.36, o.n * o.seg * 0.36) < 1 ? deep(i, jj) : w(i, jj)), a, j, b, j + o.seg, o.zs[k]);
    const nx = o.zs[k + 1];
    if (nx === undefined) continue;
    const h = o.zs[k] - nx;
    const m = falls(f, k * 9 + n, fall);
    wallX(s, b, j, nx, o.seg + 0.1, h, (u, z) => (vn((j + u) * 0.8, z * 0.05 + k, 5) > 0.56 ? (z > h - 1 ? '#efe6cf' : vn(u, z * 0.3, 3) > 0.5 ? '#cdbf9e' : '#b9aa88') : m(u, z)), 1.04);
    if (n + 1 === o.n || offs(k + 1, n) > offs(k + 1, n + 1)) wallY(s, b - Math.max(0.2, offs(k + 1, n) - offs(k + 1, n + 1)), j + o.seg, nx, Math.max(0.2, offs(k + 1, n) - offs(k + 1, n + 1)), h, (u, z) => m(u, z), 0.86);
    const q = s.q(b + 0.8, j + o.seg / 2, nx);
    foam(s.ctx, q.x, q.y, 5, f + n, 4);
  }
}

export function terraceWater(p: Params): LandmarkSprite {
  const style = sty(p, 'semuc');
  if (style === 'hierve') return hierve();
  const dunns = style === 'dunns';
  const o: Tiers = dunns ? { i0: 6, run: 9.6, j0: 28, seg: 4, n: 8, zs: [92, 82, 72, 61, 50, 40, 28, 15, 0] } : { i0: 10, run: 16, j0: 26, seg: 4.4, n: 8, zs: [40, 34, 29, 23, 17, 11, 0] };
  return scene((s) => {
    const { ctx, f } = s;
    const j1 = o.j0 + o.n * o.seg;
    const G = s.once(() => relief((i, j) => {
      const n = Math.floor((j - o.j0) / o.seg);
      if (n >= 0 && n < o.n && i > o.i0) return tierZ(o, i, n) - 1;
      // the banks fall evenly beside the stepped bed
      const u = clamp((i - o.i0) / o.run, 0, o.zs.length - 1);
      const k = Math.min(o.zs.length - 2, u | 0);
      const lev = mix(o.zs[k], o.zs[k + 1], u - k) + 3;
      const beach = dunns ? ramp(82, 94, i) : 0;
      if (beach === 1) return 1.5 * ramp(118, 108, i);
      const g = fbm(i * 0.08, j * 0.08, 4);
      if (dunns) {
        const e = Math.max(0, n < 0 ? o.j0 - j : j - j1);
        return (1 - beach) * (lev + 3 + g * 8 * ramp(0, 6, e) + (n < 0 ? e * 0.5 : -e * 1.2 * (lev / 92))) + beach * 1.5 * ramp(118, 108, i);
      }
      // Semuc: jungle ridges close the gorge on both sides
      if (i <= o.i0) return lev + 4 + g * 18;
      const e = n < 0 ? o.j0 - j : j - j1;
      return n < 0 ? lev + 2 + 96 * ramp(2, 26, e) * (0.55 + g * 0.7) : Math.max(0, lev + 2 + g * 6 - e * 0.6);
    }));
    const sea = (i: number, j: number) => i - 110 - Math.sin(j * 0.1) * 2;
    const near = water('#6fd0cc', f);
    const off = water('#2f9fb8', f);
    if (dunns) tide(s, (i, j) => (sea(i, j) > -0.6 || (i > 92 && j > o.j0 && j < j1) ? sea(i, j) : NaN), (e, i, j) => {
      const d = e + (f % 3) * 0.3;
      return d < 0 && !(i > 92 && j > o.j0 && j < j1) ? null : d > 0 && d < 1 ? '#f6fafa' : (d < 5 ? near : off)(i, j);
    }, 90, 0, RA, RB);
    s.still((t) => {
      const wall = strata(['#a89c80', '#b9ad90', '#93886e'], 6);
      const g = grass('#5f9440', 3);
      const sd = sand('#ecd9ac', 4);
      land(t, G, (i, j, z, st) => {
        if (dunns && ((i > 107 && sea(i, j) > -0.3) || (i > 92 && j > o.j0 && j < j1))) return null;
        if (dunns && i > 84 && i > 84 + fbm(j * 0.2, 1, 3) * 6) return sd(i, j);
        return st > 2.4 ? wall(i, j, z, st) : g(i, j);
      });
      const clear = (i: number, j: number) => j < o.j0 - 3 && (!dunns || i < 84) && G.see(i, j);
      forest(t, dunns ? 130 : 230, 5, G.h, clear).run();
    });
    cascade(s, o, dunns ? ['#8ed0cc', '#a4dcd4'] : ['#4fc4b4', '#3aaeac', '#6ad2bc', '#48b8c0'], '#d8eef0');
    s.still((t) => {
      const back = (i: number, j: number) => j > j1 + 2.5 && (!dunns || i < 82) && (dunns || h2(i | 0, j | 0) % 3 > 0);
      const L = forest(t, dunns ? 90 : 90, 8, (i, j) => G.h(i, j), back);
      if (dunns) for (let k = 0; k < 6; k++) L.add(96 + k * 16, () => {
        const q = t.q(94 + (k % 2) * 7, 4 + k * 15, 1);
        if (k < 2 || k > 3) palm(t.ctx, q.x, q.y, 30, 5, '#4a963c', 1.1);
      });
      else L.add(200, () => {
        // the lookout deck
        block(t, 56, 72, G.h(60, 76), 12, 7, 6, { mat: planks('#7a5a3c', 1), top: '#a88560' });
        fence(t, 56, 79, 68, 79, G.h(60, 76) + 6, 4, '#8a6844', 1.5);
        crowd(t, 57, 73, 10, 5, 5, 3, G.h(60, 76) + 6);
      });
      L.run();
    });
    if (dunns) {
      // the human chain climbs hand in hand
      let prev: { x: number; y: number } | null = null;
      for (let k = 0; k < 13; k++) {
        const i = 12 + k * 6.6;
        const n = 3 + (k % 3);
        const q = s.q(i, o.j0 + n * o.seg + 2, tierZ(o, i, n));
        if (prev) line(ctx, prev.x + 1, prev.y - 5, q.x - 1, q.y - 6, pick(SKIN, k), 0.75);
        person(ctx, q.x, q.y, pick(CLOTH, k * 3 + 1), pick(SKIN, k + 1));
        prev = q;
      }
      crowd(s, 96, 4, 11, 20, 8, 3, 1);
      crowd(s, 95, 64, 12, 16, 8, 5, 1);
      return;
    }
    for (let k = 0; k < 13; k++) {
      const i = 14 + ((k * 23) % 96);
      const n = 1 + (h2(k, 4) % 6);
      const q = s.q(i, o.j0 + n * o.seg, tierZ(o, i, n));
      const c = pick(SKIN, k);
      ell(ctx, q.x, q.y + 1, 3.4, 1, 'rgba(230,250,246,0.6)');
      px(ctx, q.x - 1, q.y - 2 + ((f + k) % 2) * 0.5, 2.5, 2.5, pick(CLOTH, k));
      px(ctx, q.x - 0.5, q.y - 4 + ((f + k) % 2) * 0.5, 1.5, 2, c);
    }
    mist(ctx, s.q(118, 40).x - 20, s.q(118, 40).y - 6, 40, 3, 4, f, 0.35);
  }, 3, 4);
}

function hierve(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const H = 66;
    const pools: [number, number, number, number][] = [[82, 32, 13, 8], [106, 28, 8, 6], [58, 27, 9, 6]];
    const G = s.once(() => {
      const far = massif([{ i: 14, j: 2, h: 60, r: 40, p: 1.1 }, { i: 62, j: 0, h: 40, r: 34, p: 1.2 }, { i: 112, j: 0, h: 34, r: 26, p: 1.2 }], 4);
      return relief((i, j) => {
        // petrified falls: calcite curtains swell out from the lip in overlapping flutes
        const w = ramp(48, 54, i) * ramp(120, 114, i);
        const fl = Math.abs(Math.sin(i * 0.36 + Math.sin(i * 0.13) * 1.4)) ** 0.5;
        const e = 42 + (fbm(i * 0.09, 2, 4) - 0.5) * 7 * (1 - w);
        const run = w ? 3 + fl * 10 : 3;
        const d = (j - e) / run;
        const top = H + far(i, j) * ramp(22, 8, j) + fbm(i * 0.1, j * 0.1, 2) * 3 * ramp(30, 20, j);
        const low = 3 + fbm(i * 0.08, j * 0.08, 6) * 10 * ramp(84, 60, j);
        return d < 0 ? top : Math.max(low, H * (1 - Math.min(1, d) ** (w ? 1.7 : 0.8)));
      });
    });
    s.still((t) => {
      // Hierve el Agua: springs full of lime have built a waterfall of stone over the Oaxacan valley
      const cl = strata(['#93836a', '#a5947a', '#7f715a'], 6);
      const dry = grass('#a3a05c', 3);
      const calc = sand('#e6dfc8', 4);
      const sierra = alp('#7d8a5a', '#8f7d60');
      land(t, G, (i, j, z, st) => {
        const w = i > 50 + vn(j, 2, 3) * 4 && i < 118;
        if (z > H + 4) return sierra(i, j, z, st);
        if (w && j > 16 && j < 58 && (z > 6 || st > 1)) {
          if (st < 0.8) return z > H - 2 && j < 42 ? (fbm(i * 0.12, j * 0.12, 4) > 0.62 ? '#c9b98a' : calc(i, j)) : '#d9d0b6';
          const s1 = vn((i - j) * 0.9, z * 0.03, 7);
          return s1 > 0.76 ? '#b9a27c' : s1 > 0.6 ? '#d3c7a8' : s1 > 0.3 ? '#eee8d6' : '#fbf8ec';
        }
        return st > 1.3 ? cl(i, j, z, st) : dry(i, j);
      });
      const L = layer();
      for (let k = 0; k < 120; k++) {
        const i = (h2(k, 1) % 500) / 4;
        const j = (h2(k, 2) % 330) / 4;
        if ((i > 48 && i < 120 && j > 16 && j < 60) || !G.see(i, j) || (j > 38 && j < 48) || G.h(i, j) > H + 20) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          if (k % 5 === 0) cactus(t.ctx, q.x, q.y, 13, '#5f8a4c');
          else if (k % 5 === 1) for (let r = -3; r < 4; r++) line(t.ctx, q.x, q.y, q.x + r * 1.2, q.y - 5 + Math.abs(r) * 0.7, '#8fae9a', 0.75);
          else tree(t.ctx, q.x, q.y, 4 + (k % 4), pick(['#6d8a44', '#7f9450', '#587a3a'], k));
        });
      }
      L.run();
      for (const [i, j, a, b] of pools) ground(t, (x, y) => (dist(x, y, i, j, a + 1.2, b + 1) < 1 ? '#f4efde' : null), i - a - 2, j - b - 2, i + a + 2, j + b + 2, H);
      crowd(t, 12, 62, 100, 16, 13, 4, (i, j) => G.h(i, j));
      crowd(t, 60, 38, 50, 3, 8, 7, H);
    });
    for (const [i, j, a, b] of pools) {
      const w = water('#5fc0b0', f, 0.5);
      tide(s, (x, y) => {
        const d = dist(x, y, i, j, a, b) + (vn(x * 0.4, y * 0.4, 3) - 0.5) * 0.12;
        return d < 0.7 ? 0 : d < 1 ? 1 : NaN;
      }, (k, x, y) => (k ? shade(w(x, y)!, 1.25) : w(x, y)), i - a - 1, j - b - 1, i + a + 1, j + b + 1, H);
    }
    for (const [i, j, k] of [[78, 31, 1], [86, 34, 2], [104, 28, 3], [60, 27, 4], [84, 28, 6]]) {
      const q = s.q(i, j, H + ((f + k) % 2) * 0.5);
      ell(ctx, q.x + 0.5, q.y + 0.5, 3.5, 1.1, '#c4ece2');
      px(ctx, q.x - 1, q.y - 2.5, 2.5, 2.5, pick(CLOTH, k));
      px(ctx, q.x - 0.5, q.y - 4.5, 1.5, 2, pick(SKIN, k));
    }
  }, 3, 4);
}
/** Dry sierra: scrub on the slopes, bare rock where they steepen. */
const alp = (g: string, r: string): Soil => (i, j, z, st) => (st > 2.2 ? pick([r, shade(r, 1.1), shade(r, 0.88)], (vn(i * 0.4, z * 0.12, 5) * 3) | 0) : pick([g, shade(g, 1.1), shade(g, 0.88)], (fbm(i * 0.3, j * 0.3, 6, 3) * 3) | 0));

// ---------------------------------------------------------------- colonial towns

const LIME = '#f4efe3';
interface Front { door?: string; trim?: string; bal?: boolean; grille?: boolean; roof?: string | null; rh?: number; z?: number }
/** Colonial town house facing +Y: tall framed doors and windows, iron balconies, tiled roof or parapet. */
function casa(s: Sc, i: number, j: number, a: number, b: number, h: number, c: string, o: Front = {}) {
  const trim = o.trim ?? LIME;
  const door = o.door ?? '#5d4632';
  const coat = plaster(c, (i * 3 + j) | 0);
  const two = h > 19;
  const fl = two ? h / 2 : h;
  const n = Math.max(2, Math.round(a / 4.4));
  const face = (len: number, m: number): Mat => (u, z) => {
    if (z < 1.6) return shade(c, 0.62);
    if (z > h - 1.6) return z > h - 0.6 ? shade(trim, 0.86) : trim;
    const w = len / m;
    const k = Math.floor(u / w);
    const x = u - (k + 0.5) * w;
    const up = two && z > fl;
    const v = up ? z - fl : z;
    if (two && Math.abs(z - fl) < 0.5) return trim;
    const isDoor = !up && k === (m >> 1);
    const top = fl - 3.4;
    const bot = isDoor || (up && o.bal) ? 0.8 : 3;
    const hw = isDoor ? 1.15 : 0.85;
    if (v > bot && v < top + 1 && Math.abs(x) < hw + 0.4) {
      if (v > top || Math.abs(x) > hw || (!isDoor && v < bot + 0.7)) return trim;
      if (isDoor) return Math.abs(x) < 0.12 ? shade(door, 0.6) : planks(door, 0.6)(u, z);
      if (o.grille && !up) return (x + 9) % 0.55 < 0.22 ? trim : '#39332c';
      return Math.abs(x) < 0.14 || Math.abs(v - (bot + top) / 2) < 0.3 ? door : x < 0 ? '#3b4852' : '#56656f';
    }
    return coat(u, z);
  };
  const z = o.z ?? 0;
  block(s, i, j, z, a, b, h, { mat: face(a, n), matX: face(b, Math.max(1, Math.round(b / 5))), top: shade(c, 0.9) });
  if (two && o.bal) {
    // a running balcony on brackets
    block(s, i + 0.8, j + b, z + fl - 0.6, a - 1.6, 1.6, 0.9, { mat: flat('#8a8074'), top: '#b3a898' });
    wallY(s, i + 0.8, j + b + 1.6, z + fl, a - 1.6, 3.4, (u, v) => (v > 2.8 || v < 0.4 || u % 0.6 < 0.24 ? '#2f3338' : null), 1);
  }
  if (o.roof !== null) {
    const r = pantiles(o.roof ?? '#b5623f', i | 0);
    hip(s, i, j, z + h, a, b, o.rh ?? 6, r, 0.9);
  }
}
/** Baroque church facing +X: curved gable, bell towers with cupolas, optional crossing dome. */
interface Iglesia { c: string; trim: string; tower: number; twin?: boolean; roof: string; dome?: string; cap?: string; z?: number; side?: boolean }
function iglesia(s: Sc, i: number, j: number, a: number, b: number, h: number, o: Iglesia) {
  const z = o.z ?? 0;
  const { c, trim } = o;
  const coat = plaster(c, 5);
  const tw = b * 0.3;
  const wall = bands(windowed(coat, a, h, { du: 6, w: 1.5, h: 6, z0: h * 0.45, dz: 90, frame: trim, glass: '#4a5560', arch: true }), [[0, 2, shade(trim, 0.75)], [h - 1.6, h, trim]]);
  block(s, i, j, z, a, b, h, { mat: wall, matX: flat(c) });
  gableX(s, i, j, z + h, a - 1, b, b * 0.42, pantiles(o.roof, 4), coat, 0.7);
  if (o.dome) {
    const [ci, cj] = [i + a * 0.32, j + b / 2];
    turned(s, ci, cj, z + h + 1, 8, () => b * 0.29, (az, v) => (v > 7 || v < 1 ? trim : (az * 8) % 1 > 0.34 && (az * 8) % 1 < 0.66 && v < 6 ? '#46525e' : c));
    cupola(s, ci, cj, z + h + 9, b * 0.29, b * 0.75, o.dome, 8);
    const q = s.q(ci, cj, z + h + 9 + b * 0.75);
    turned(s, ci, cj, z + h + 8 + b * 0.75, 4, () => 0.6, trim);
    cross(s.ctx, q.x, q.y - 3, 5);
  }
  const tower = (tj: number) => {
    const H = h + o.tower;
    const ty = i + a - tw;
    const bell = recess(coat, tw * 0.3, tw * 0.7, h + 2, H - 4, 1.4, { back: '#3a332c', side: trim }, 'round');
    block(s, ty, tj, z, tw, tw, H, { mat: bands(bell, [[h - 1.4, h, trim], [H - 2, H, trim]]), cornice: trim, top: trim });
    const q = s.q(ty + tw / 2, tj + tw / 2, z + h + 6);
    ell(s.ctx, q.x + 1.5, q.y + 1.5, 1, 1.2, '#b08a3c');
    if (o.cap === 'spire') spire(s, ty + tw / 2, tj + tw / 2, z + H, tw * 0.62, tw * 3.2, o.roof);
    else cupola(s, ty + tw / 2, tj + tw / 2, z + H, tw * 0.46, tw * 1.5, o.cap ?? c, 8);
    const t = s.q(ty + tw / 2, tj + tw / 2, z + H + (o.cap === 'spire' ? tw * 3.2 : tw * 1.5));
    cross(s.ctx, t.x, t.y - 1, 5);
  };
  tower(j);
  // the front: portal, choir window, pilasters and a scrolled gable
  const w0 = j + tw;
  const w = o.twin ? b - 2 * tw : b - tw;
  const mid = w / 2;
  let m: Mat = (u, v) => (v > h ? (v < h + 1.2 ? trim : Math.abs(u - mid) < mid * Math.sqrt(Math.max(0, 1 - ((v - h) / (b * 0.55)) ** 1.3)) + (Math.abs(((v - h) / (b * 0.55)) - 0.45) < 0.12 ? 0.5 : 0) ? (Math.abs(u - mid) > mid * Math.sqrt(Math.max(0, 1 - ((v - h) / (b * 0.55)) ** 1.3)) - 0.6 ? trim : coat(u, v)) : null) : u < 0.5 || u > w - 0.5 || Math.abs(v - h * 0.52) < 0.5 || v < 1.4 ? trim : coat(u, v));
  m = inlay(m, mid - 1.9, mid + 1.9, 0, h * 0.46, (u, v) => (u < 0.55 || u > 3.25 || v > h * 0.46 - 1.8 ? trim : Math.abs(u - 1.9) < 0.12 ? '#2f2018' : planks('#5f4229', 0.7)(u, v)), 'round');
  m = inlay(m, mid - 1.1, mid + 1.1, h * 0.62, h * 0.9, (u, v) => (u < 0.4 || u > 1.8 || v > h * 0.28 - 1 ? trim : '#46525e'), 'round');
  wallX(s, i + a + 0.1, w0, z, w, h + b * 0.55, m, 1.02);
  const q = s.q(i + a, w0 + mid, z + h + b * 0.55);
  cross(s.ctx, q.x, q.y + 0.5, 5);
  if (o.twin) tower(j + b - tw);
}
/** The Parroquia of San Miguel: pink cantera drawn up into neo-Gothic needles. */
function parroquia(s: Sc, i: number, j: number) {
  const pink = '#d89a80';
  const lt = '#eab79c';
  const st = stone(pink, 4, 2, 4);
  block(s, i, j + 3, 0, 24, 16, 34, { mat: windowed(plaster('#d9a06a', 3), 24, 34, { du: 7, w: 1.6, h: 9, z0: 16, dz: 90, frame: lt, glass: '#4a4650', arch: true }), cornice: lt, top: '#b98468' });
  turned(s, i + 7, j + 11, 34, 10, () => 5.4, (az, z) => (z > 8.6 || z < 1 ? lt : (az * 10) % 1 < 0.36 ? '#4a4650' : pink), pink);
  cupola(s, i + 7, j + 11, 44, 5.4, 15, '#d8a45c', 10);
  const top = s.q(i + 7, j + 11, 59);
  cross(s.ctx, top.x, top.y, 6);
  const gothic = (len: number, h: number, n: number, z0 = 3): Mat => {
    let m: Mat = (u, z) => (z > h - 1.4 || z < 1 ? lt : u % (len / n) < 0.45 || u > len - 0.45 ? lt : st(u, z));
    for (let k = 0; k < n; k++) m = recess(m, (len / n) * (k + 0.24), (len / n) * (k + 0.8), z0, h - 3, 0.9, { back: '#4b3a38', side: lt }, 'point');
    return m;
  };
  const needle = (x: number, y: number, z: number, h: number, r = 0.7) => {
    block(s, x - r, y - r, z - 4, 2 * r, 2 * r, 6, { mat: st, cornice: lt });
    spire(s, x, y, z + 2, r * 1.1, h, lt);
  };
  const x = i + 22;
  // porch storey with three pointed doors, then ever slimmer stages
  for (const y of [j + 0.7, j + 21.3]) needle(x + 1, y, 30, 15);
  block(s, x, j, 0, 9, 22, 32, { mat: gothic(9, 32, 2, 0), matX: gothic(22, 32, 3, 0), top: '#c98a70' });
  for (const y of [1, 7.6, 14.4, 21]) needle(x + 8.4, j + y, 32, y > 5 && y < 16 ? 13 : 17);
  block(s, x + 0.6, j + 4, 32, 7.4, 14, 22, { mat: gothic(7.4, 22, 1), matX: gothic(14, 22, 3), top: '#c98a70' });
  for (const [a, b] of [[1, 4.4], [7.4, 4.4], [1, 17.6], [7.4, 17.6]]) needle(x + a, j + b, 54, 14);
  block(s, x + 1.2, j + 6.6, 54, 6, 9, 21, { mat: gothic(6, 21, 1), matX: gothic(9, 21, 2), top: '#c98a70' });
  for (const [a, b] of [[1.6, 7], [6.8, 7], [1.6, 15.2], [6.8, 15.2]]) needle(x + a, j + b, 75, 11, 0.55);
  block(s, x + 1.9, j + 8.4, 75, 4.6, 5.4, 13, { mat: gothic(4.6, 13, 1), matX: gothic(5.4, 13, 1), top: '#c98a70' });
  spire(s, x + 4.2, j + 11.1, 88, 2.9, 32, pink);
  const q = s.q(x + 4.2, j + 11.1, 119);
  cross(s.ctx, q.x, q.y, 7);
}

export function colonial(p: Params): LandmarkSprite {
  const style = sty(p, 'trinidad');
  if (style === 'chiloe') return chiloe();
  if (style === 'willemstad') return willemstad();
  if (style === 'ouroPreto') return ouroPreto();
  if (style === 'sanMiguel') return scene((s) => {
    const { f } = s;
    s.still((t) => {
      // San Miguel de Allende: the pink Parroquia over the clipped laurels of El Jardin
      const cob = cobbles('#a89c88', 3);
      const flag = paving('#c9a48a', 2.4);
      ground(t, (i, j) => (i > 42 && i < 108 && j > 34 && j < 70 ? flag(i, j) : cob(i, j)));
      const cols = ['#d8963c', '#b84f38', '#e6bc6a', '#c96a4a', '#eed6a0', '#a8433a'];
      const L = layer();
      L.add(36, () => parroquia(t, 4, 6));
      for (let n = 0; n < 6; n++) L.add(48 + n * 14, () => casa(t, 43 + n * 14.2, 4, 13.6, 15, 24 + (n % 3) * 3, pick(cols, n), { bal: n % 2 === 0, roof: null, trim: '#eadcc0', door: '#5a3d28' }));
      for (let n = 0; n < 3; n++) L.add(50 + n * 14, () => casa(t, 4, 36 + n * 14, 16, 13, 22 + (n % 2) * 4, pick(cols, n + 3), { bal: true, roof: null, trim: '#eadcc0' }));
      for (let k = 0; k < 15; k++) {
        const i = 48 + (k % 5) * 13.5;
        const j = 39 + ((k / 5) | 0) * 13;
        if (k === 7) continue;
        L.add(i + j, () => {
          // laurels cut into drums
          const q = t.q(i, j);
          px(t.ctx, q.x - 1, q.y - 9, 2, 9, '#7d6248');
          turned(t, i, j, 8, 9, (z) => 3.3 + Math.sin((z / 9) * 3) * 0.5, (az, z) => pick(['#3f7034', '#4f8440', '#34602c'], h2(Math.floor(az * 60), Math.floor(z), k)), '#5f9448');
        });
      }
      L.add(75 + 52, () => {
        for (let k = 0; k < 2; k++) turned(t, 75, 52, k * 1.6, 1.6, () => 6.4 - k, '#c98a70', '#e0b094');
        for (let k = 0; k < 8; k++) column(t, 75 + Math.cos(k * 0.785 + 0.3) * 4.6, 52 + Math.sin(k * 0.785 + 0.3) * 4.6, 3, 0.22, 14, '#4a5a50', 3);
        cupola(t, 75, 52, 16, 5.6, 8, '#6f8a78', 8);
      });
      L.run();
      for (const [i, j] of [[44, 71], [70, 71], [98, 71]]) lamp(t, i, j, 16);
      for (let k = 0; k < 6; k++) {
        const q = t.q(82 + k * 3.4, 66);
        person(t.ctx, q.x, q.y, '#22242a', '#c68642');
        ell(t.ctx, q.x, q.y - 9.2, 3.2, 1.2, '#c9a24a');
        ell(t.ctx, q.x, q.y - 10, 1.4, 1, '#e3c06a');
        ell(t.ctx, q.x + 1.4, q.y - 4, 1.4, 1.1, '#a5602c');
      }
    });
    crowd(s, 26, 25, 90, 9, 14, 2, 0, f);
    crowd(s, 26, 71, 92, 11, 16, 5, 0, f);
  }, 2, 2);
  if (style === 'trinidad') return scene((s) => {
    const { ctx, f } = s;
    s.still((t) => {
      // Trinidad de Cuba: low pastel houses with turned grilles, the San Francisco bell tower, a '57 Chevy
      const cob = cobbles('#a39a88', 3);
      const g = grass('#74a04c', 3);
      const walk = paving('#d3c8b0', 2);
      const inP = (i: number, j: number, m: number) => i > 32 + m && i < 88 - m && j > 32 + m && j < 62 - m;
      ground(t, (i, j) => (inP(i, j, 0) ? (!inP(i, j, 1) || Math.abs(i - 60) < 2.4 || Math.abs(j - 47) < 2.4 || dist(i, j, 60, 47, 7, 7) < 1 ? walk(i, j) : g(i, j)) : cob(i, j)));
      const cols = ['#8fc4dc', '#f0c860', '#e89a9c', '#9cd0a4', '#f1e9d4', '#e6a874', '#b8a8d8'];
      const L = layer();
      for (let n = 0; n < 6; n++) L.add(26 + n * 16, () => casa(t, 3 + n * 15.6, 6, 15, 16, 16, pick(cols, n), { grille: true, rh: 8, door: pick(['#3f6f94', '#5f8a5a', '#7a4a34'], n) }));
      for (let n = 0; n < 3; n++) L.add(44 + n * 15, () => casa(t, 3, 27 + n * 15, 16, 14, 16, pick(cols, n + 3), { grille: true, rh: 8, door: '#4a6a8a' }));
      L.add(136, () => {
        iglesia(t, 98, 24, 20, 13, 21, { c: '#ecc04a', trim: '#f8f2e0', tower: 6, roof: '#b5623f' });
        // the tower: three yellow stages and a dome
        const y = plaster('#ecc04a', 6);
        const base = inlay(inlay(y, 2.6, 6.4, 0, 13, '#f8f2e0', 'round'), 3.2, 5.8, 0, 12, planks('#5f4229', 0.7), 'round');
        block(t, 108, 38, 0, 9, 9, 20, { mat: bands(base, [[18.6, 20, '#f8f2e0']]) });
        for (let k = 0; k < 3; k++) {
          const w = 9 - k * 1.5;
          const m = recess(y, w * 0.32, w * 0.68, 3, 13, 1.6, { back: '#40372c', side: '#f8f2e0' }, 'round');
          block(t, 108 + k * 0.75, 38 + k * 0.75, 20 + k * 17, w, w, 17, { mat: bands(k ? m : m, [[15.4, 17, '#f8f2e0'], [0, 1, '#f8f2e0']]), cornice: '#f8f2e0', top: '#d8ac40' });
        }

        cupola(t, 112.5, 42.5, 71, 2.8, 9, '#c9503a', 8);
        const q = t.q(112.5, 42.5, 80);
        cross(t.ctx, q.x, q.y, 5);
      });
      for (const [i, j] of [[40, 38], [80, 38], [40, 57], [80, 57], [50, 36], [70, 58]]) L.add(i + j, () => {
        const q = t.q(i, j);
        palm(t.ctx, q.x, q.y, 34, 2, '#4a8f40', 1.05);
      });
      // white wrought-iron benches, urns and the statue of Terpsichore
      L.add(107, () => {
        block(t, 58.6, 45.6, 0, 2.8, 2.8, 8, { mat: stone('#e6dfcc', 3), top: '#f4efe0' });
        const q = t.q(60, 47, 8);
        px(t.ctx, q.x - 1.25, q.y - 8, 2.5, 8, '#f4f1e8');
        px(t.ctx, q.x - 1, q.y - 10, 2, 2, '#fbf9f2');
        line(t.ctx, q.x + 1, q.y - 7, q.x + 3.5, q.y - 10, '#fbf9f2', 0.75);
      });
      for (const [a, b, c, d] of [[33, 32, 57, 32], [63, 32, 87, 32], [33, 62, 57, 62], [63, 62, 87, 62]]) L.add((a + b + c + d) / 2, () => fence(t, a, b, c, d, 0, 4, '#f6f4ec', 0.9));
      L.run();
      for (let k = 0; k < 4; k++) {
        const q = t.q(92 + k * 3.4, 58);
        person(t.ctx, q.x, q.y, '#f4f1e6', '#8d5524', '#dcc489');
        ell(t.ctx, q.x + 1.4, q.y - 4, 1.4, 1.1, k % 2 ? '#a5602c' : '#c98a3c');
      }
      crowd(t, 36, 34, 48, 25, 9, 5);
    });
    car(s, 54 + (f % 2) * 2, 76, '#e86a94', { len: 9, h: 5 });
    car(s, 100, 70, '#4fb0b8', { len: 9, h: 5 });
    const q = s.q(34 - (f % 2) * 1.4, 70);
    beast(ctx, q.x, q.y, 'horse', 1);
    line(ctx, q.x - 5, q.y - 5, q.x - 10, q.y - 5, '#5d4632', 0.75);
    poly(ctx, [[q.x - 21, q.y - 9], [q.x - 9, q.y - 9], [q.x - 10, q.y - 4], [q.x - 20, q.y - 4]], '#8f6a44');
    ell(ctx, q.x - 15, q.y - 2, 3.4, 3.4, '#4a3828');
    ell(ctx, q.x - 15, q.y - 2, 2.2, 2.2, '#a5835c');
    person(ctx, q.x - 14, q.y - 8, '#f4f1e6', '#8d5524', '#dcc489');
    crowd(s, 24, 64, 30, 16, 8, 5, 0, f);
  }, 2, 2);
  return pelourinho();
}

function pelourinho(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const Z = (i: number) => 26 * ramp(112, 14, i);
    const R = s.once(() => relief((i) => Z(i)));
    s.still((t) => {
      // Largo do Pelourinho: the sloping square of Salvador, baroque fronts in every colour, the blue Rosario
      const cob = cobbles('#a29a90', 4);
      land(t, R, (i, j, _z, st) => (st > 8 ? stone('#8d857a', 3)(i - j + 200, _z) : cob(i, j)));
      const cols = ['#5aa4d4', '#eebc3c', '#e08aa0', '#7cba78', '#e8893c', '#a88ac8', '#dc6450', '#f0dca4'];
      const L = layer();
      for (let n = 0; n < 7; n++) L.add(26 + n * 12, () => {
        const i = 3 + n * 11.6;
        casa(t, i, 4, 11.4, 18, 30 + (n % 3) * 5, pick(cols, n), { bal: true, z: Z(i + 11.4), rh: 8, door: pick(['#3f6f94', '#6d4632', '#3f7a5a'], n) });
      });
      L.add(120, () => iglesia(t, 88, 4, 32, 18, 31, { c: '#4f86c4', trim: '#f6f1e2', tower: 17, twin: true, roof: '#b5623f', cap: '#e9e2d0' }));
      for (let n = 0; n < 3; n++) L.add(54 + n * 14, () => casa(t, 3, 38 + n * 13.6, 16, 13.4, 31 + (n % 2) * 4, pick(cols, n + 4), { bal: true, z: Z(19), rh: 8 }));
      L.run();
      for (const [i, j] of [[40, 30], [70, 30], [96, 30]]) {
        const q = t.q(i, j, Z(i));
        px(t.ctx, q.x - 0.5, q.y - 16, 1.25, 16, '#2f353c');
        ell(t.ctx, q.x, q.y - 18, 2, 2.4, '#ffeab0');
        px(t.ctx, q.x - 1.5, q.y - 21, 3, 1, '#2f353c');
      }
      // strings of festival ribbons across the square
      for (const [i, j] of [[34, 26], [58, 26], [82, 26]]) {
        const a = t.q(i, j, Z(i) + 34);
        const b = t.q(i + 10, 80, Z(i + 10) + 28);
        cable(t.ctx, a.x, a.y, b.x, b.y, 7, '#8d8478', 0.5);
        for (let k = 1; k < 22; k++) {
          const u = k / 22;
          px(t.ctx, a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u + 28 * u * (1 - u), 1.5, 3, pick(cols, k + i));
        }
      }
    });
    // the capoeira ring with its berimbaus
    const [ri, rj] = [66, 56];
    const L = layer();
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * 6.283;
      const i = ri + Math.cos(a) * 8.5;
      const j = rj + Math.sin(a) * 8.5;
      L.add(i + j, () => {
        const q = s.q(i, j, Z(i));
        person(ctx, q.x, q.y, k % 4 ? '#f4f2ea' : '#e8c23c', pick(['#8d5524', '#6a3f1e', '#a5672f'], k));
        if (k > 9 && k < 13) {
          line(ctx, q.x + 2, q.y - 1, q.x + 4.5, q.y - 8, '#7a5638', 0.75);
          line(ctx, q.x + 4.5, q.y - 8, q.x + 3, q.y - 15, '#7a5638', 0.75);
          ell(ctx, q.x + 3, q.y - 3, 1.2, 1.2, '#c98a3c');
        }
      });
    }
    L.add(ri + rj, () => {
      const q = s.q(ri, rj, Z(ri));
      const up = f % 2;
      person(ctx, q.x - 5, q.y + up, '#f4f2ea', '#6a3f1e');
      // a wheeling kick, hands on the stones
      line(ctx, q.x + 3, q.y, q.x + 5, q.y - 5, '#8d5524', 1);
      line(ctx, q.x + 5, q.y - 5, q.x + 1 + up * 3, q.y - 11, '#f4f2ea', 1.5);
      line(ctx, q.x + 5, q.y - 5, q.x + 10, q.y - 8 + up * 3, '#f4f2ea', 1.5);
      ell(ctx, q.x + 3.4, q.y - 2, 1.1, 1.1, '#5a3418');
    });
    for (let k = 0; k < 3; k++) L.add(120 + k * 8, () => {
      // baianas in white lace by their trays
      const q = s.q(48 + k * 9, 72, Z(48 + k * 9));
      poly(ctx, [[q.x - 5, q.y + 0.5], [q.x + 5, q.y + 0.5], [q.x + 1.5, q.y - 6], [q.x - 1.5, q.y - 6]], '#f4f2ea');
      poly(ctx, [[q.x - 5, q.y + 0.5], [q.x - 1, q.y + 0.5], [q.x - 0.5, q.y - 6], [q.x - 1.5, q.y - 6]], '#d6d6d2');
      px(ctx, q.x - 1.5, q.y - 9, 3, 3.5, '#ffffff');
      px(ctx, q.x - 1, q.y - 11.5, 2, 2.5, '#6a3f1e');
      ell(ctx, q.x, q.y - 12.4, 2, 1.4, '#ffffff');
      px(ctx, q.x + 6, q.y - 4, 7, 3, '#b8643c');
      px(ctx, q.x + 6.5, q.y - 5.5, 6, 1.5, '#e8a83c');
    });
    L.run();
    crowd(s, 24, 28, 86, 12, 14, 8, (i) => Z(i), f);
    crowd(s, 80, 48, 40, 30, 10, 3, (i) => Z(i), f);
  }, 2, 2);
}

function ouroPreto(): LandmarkSprite {
  return scene((s) => {
    const { f } = s;
    const G = s.once(() => {
      const far = massif([{ i: 6, j: 2, h: 96, r: 34, p: 1.1 }, { i: 46, j: 0, h: 74, r: 30, p: 1.2 }, { i: 92, j: 0, h: 58, r: 30, p: 1.2 }], 6);
      return relief((i, j) => {
        const roll = 42 * Math.exp(-(((i - 26) / 24) ** 2) - ((j - 26) / 17) ** 2) + 26 * Math.exp(-(((i - 100) / 22) ** 2) - ((j - 28) / 13) ** 2) + 10 * Math.exp(-(((i - 60) / 20) ** 2) - ((j - 62) / 14) ** 2);
        const flatA = ramp(1.25, 0.95, dist(i, j, 28, 27, 20, 11));
        const flatB = ramp(1.25, 0.95, dist(i, j, 101, 27, 19, 10));
        const base = roll + 3 + (fbm(i * 0.06, j * 0.06, 4) - 0.5) * 6;
        return Math.max(far(i, j) * ramp(24, 12, j), base * (1 - flatA) * (1 - flatB) + 42 * flatA + 27 * flatB);
      });
    });
    const lane = (i: number, j: number) => Math.min(Math.abs(j - 54 - Math.sin(i * 0.07) * 6), Math.abs(i - 66 - Math.sin(j * 0.1) * 6) * (j > 30 ? 1 : 9));
    s.still((t) => {
      // Ouro Preto: soapstone churches on their hills, white houses with bright frames on lanes too steep for carts
      const g = grass('#6d9a48', 3);
      const cob = cobbles('#a59a8a', 4);
      const hill = alp('#5f8a46', '#8d7a5a');
      const cut = earth('#9a7452', 4);
      land(t, G, (i, j, z, st) => (st > 8 ? cut(i, z) : lane(i, j) < 2.8 ? cob(i, j) : dist(i, j, 28, 27, 20, 11) < 1 || dist(i, j, 101, 27, 19, 10) < 1 ? paving('#c9bda6', 2)(i, j) : j < 14 ? hill(i, j, z, st) : g(i, j)));
      const L = layer();
      L.add(58, () => {
        // Sao Francisco de Assis: round towers behind a curved front, by Aleijadinho
        const Z = 42;
        iglesia(t, 12, 18, 26, 14, 25, { c: LIME, trim: '#b3946a', tower: 1, roof: '#a8603f', z: Z });
        for (const y of [18.6, 31.4]) {
          turned(t, 36, y, Z, 37, () => 2.5, (az, z) => (z > 35 || Math.abs(z - 25) < 0.7 ? '#b3946a' : z > 27 && z < 34 && (az * 4) % 1 > 0.3 && (az * 4) % 1 < 0.7 ? '#4a4038' : plaster(LIME, 3)(az * 16, z)));
          cupola(t, 36, y, Z + 37, 2.5, 9, '#8a7d6c', 8);
          const q = t.q(36, y, Z + 46);
          cross(t.ctx, q.x, q.y, 5);
        }
      });
      L.add(128, () => iglesia(t, 88, 21, 24, 13, 22, { c: LIME, trim: '#c0935a', tower: 13, twin: true, roof: '#a8603f', z: 27, cap: '#8a7d6c' }));
      const fr = ['#3f78b4', '#4a8f5c', '#b5433a', '#e0ae3c', '#3f78b4'];
      const spots: number[][] = [];
      for (let k = 0; k < 9; k++) spots.push([3 + k * 13.6, 40 + Math.sin((3 + k * 13.6) * 0.07) * 6 - 1]);
      for (let k = 0; k < 8; k++) spots.push([6 + k * 15, 60 + Math.sin((6 + k * 15) * 0.07) * 6]);
      spots.forEach(([i, j], n) => {
        if (Math.abs(i + 5.5 - 66 - Math.sin(j * 0.1) * 6) < 8.5) return;
        L.add(i + j + 11, () => {
          const z = Math.min(G.h(i, j + 9), G.h(i + 11, j + 9), G.h(i + 11, j));
          const d = Math.max(G.h(i, j + 9), G.h(i + 11, j + 9)) - z;
          block(t, i, j, z - 1, 11, 9, d + 2, { mat: rubble('#8f8474', 1.4) });
          casa(t, i, j, 11, 9, (n % 3 ? 24 : 15), n % 5 === 3 ? '#f0dfb0' : LIME, { z: z + d, trim: pick(fr, n), door: shade(pick(fr, n), 0.8), rh: 7, bal: n % 3 === 1 });
        });
      });
      forest(t, 90, 5, G.h, (i, j) => (j < 16 ? h2(i | 0, j | 0) % 3 === 0 && !(i < 44 && j > 12) : j > 74 || (j > 32 && j < 38)) && lane(i, j) > 4 && G.see(i, j), L);
      L.run();
    });
    crowd(s, 6, 50, 116, 8, 40, 3, (i, j) => G.h(i, j), f);
  }, 2, 2);
}

function willemstad(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    ground(s, (i, j) => (j > 36 && j < 71 ? water('#2f7fae', f)(i, j) : null), 0, 36, RA, 71);
    s.still((t) => {
      // Willemstad: the Handelskade's Dutch gables in Caribbean colours along St Anna Bay
      const q0 = paving('#d3c8b2', 2.4);
      ground(t, (i, j) => (j < 36 ? (j > 35 ? '#8f8676' : q0(i, j)) : j > 71 ? (j < 72.4 ? '#8f8676' : q0(i, j)) : null));
      const cols = ['#eebc3c', '#4aa8c8', '#e07898', '#7cb85c', '#e8893c', '#c04a3c', '#8cc4d8', '#f0b4b8', '#d8a05a'];
      const trim = '#fbf8ee';
      const L = layer();
      for (let n = 0; n < 11; n++) L.add(20 + n * 11.4, () => {
        const i = 1.4 + n * 11.4;
        const a = 11;
        const h = 28 + (h2(n, 3) % 3) * 5;
        const c = pick(cols, n);
        const coat = plaster(c, n);
        const win = windowed(coat, a, h, { du: 3.4, dz: 9.4, w: 1.5, h: 5.6, z0: 11, frame: trim, glass: '#4a5a66' }, n);
        const arcade: Mat = (u, z) => (z < 9.4 ? ((u + 0.2) % 3.6 < 0.9 || z > 8.4 ? trim : z < 1 ? '#8a7a66' : (u * 0.9) % 1.2 < 0.12 ? '#5a4a3c' : '#4c5a62') : z > h - 1.4 ? trim : win(u, z));
        block(t, i, 6, 0, a, 24, h, { mat: arcade, matX: windowed(coat, 24, h, { du: 5, dz: 9.4, w: 1.4, h: 5, z0: 11, frame: trim }) });
        gableY(t, i, 6, h, a, 24, 13, pantiles('#b8573a', n), coat, 0.1);
        // the scrolled gable stands proud of the roof
        const kind = n % 3;
        const half = (v: number) => {
          const u = v / 17;
          if (u > 1) return -1;
          return kind === 0 ? (u < 0.3 ? 5.5 - u * 2 : u < 0.62 ? 3.7 + Math.sin((u - 0.3) * 9.8) * 0.7 : 3.2 * Math.sqrt(Math.max(0, 1 - ((u - 0.62) / 0.38) ** 2))) : kind === 1 ? [5.5, 4.4, 3.3, 2.2, 1.1][Math.min(4, Math.floor(u * 5))] : 1.6 + 3.9 * (1 - u) ** 1.7;
        };
        wallY(t, i, 30.2, h - 0.6, a, 18, (u, z) => {
          const x = Math.abs(u - a / 2);
          const w = half(z);
          return x > w ? null : x > w - 0.6 || half(z + 1.4) < x ? trim : z > 5 && z < 10 && x < 0.8 ? (x > 0.5 || z < 5.7 || z > 9.3 ? trim : '#4a5a66') : coat(u, z);
        }, 0.98);
        const q = t.q(i + a / 2, 30.2, h + 17);
        px(t.ctx, q.x - 0.5, q.y - 3, 1, 3, trim);
        ell(t.ctx, q.x, q.y - 3.5, 1, 1, trim);
      });
      L.run();
      for (let k = 0; k < 7; k++) {
        const q = t.q(8 + k * 19, 34);
        palm(t.ctx, q.x, q.y, 22, 2, '#4a8f40', 0.8);
      }
      // cafe parasols along the quay
      for (let k = 0; k < 13; k++) {
        const q = t.q(3 + k * 9.6, 33);
        px(t.ctx, q.x, q.y - 6, 0.5, 6, '#e6dcc4');
        poly(t.ctx, [[q.x - 4.5, q.y - 5.5], [q.x + 4.5, q.y - 5.5], [q.x, q.y - 8.5]], pick(['#f6f1e4', '#d9483c', '#3f7fb5'], k));
      }
      crowd(t, 4, 31.6, 120, 3, 18, 5);
    });
    // a cruise ferry crosses; the Queen Emma swings on her pontoons beyond it
    const L = layer();
    for (let n = 0; n < 9; n++) L.add(100 + 38 + n * 3.7, () => {
      const j = 36.4 + n * 3.8;
      const z = ((n + f) % 2) * 0.5;
      boat(s, 92, j, 11, 2.2, '#7d868c', { h: 3 + z, inside: '#5a6268' });
    });
    L.add(170, () => {
      topOf(s, 95, 36, 5, 5, 35, (_u, v) => (v % 1 < 0.2 ? '#7d6a54' : '#a58c6e'));
      wallX(s, 100, 36, 3.6, 35, 1.6, flat('#c9ccc8'));
      for (const i of [95, 100]) fence(s, i, 36, i, 71, 5, 3.4, '#e6e4dc', 2);
      for (let n = 0; n < 6; n++) {
        const a = s.q(95, 39 + n * 5.8, 5);
        const b = s.q(100, 39 + n * 5.8, 5);
        for (const q of [a, b]) px(ctx, q.x - 0.25, q.y - 13, 0.75, 13, '#e6e4dc');
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        for (let k = 0; k <= 16; k++) {
          const u = k / 8 - 1;
          px(ctx, mx + (u * (b.x - a.x)) / 2, my + (u * (b.y - a.y)) / 2 - 13 - 5 * Math.sqrt(Math.max(0, 1 - u * u)), 0.75, 0.75, k % 2 ? pick(['#ffd95a', '#ff7a5a', '#7fd0ff', '#8fe08a'], n + k) : '#e6e4dc');
        }
      }
      crowd(s, 96, 38, 3.4, 31, 10, 5, 5, f);
    });
    L.add(120, () => {
      const i = 22 + (f % 2) * 0.8;
      const j = 49;
      boat(s, i, j, 48, 12, '#f4f3ee', { h: 9, inside: '#c9c4b4', bow: 0.2 });
      wallY(s, i + 1, j + 12, 1, 36, 2, flat('#2f6fa8'));
      const cab: Mat = (u, z) => (z > 6.4 ? '#ffffff' : z > 2 && z < 5.4 && u % 2.6 > 0.7 ? '#3f5464' : '#eceae2');
      block(s, i + 4, j + 1.6, 9, 30, 8.8, 7.4, { mat: cab, top: '#dcd8cc' });
      block(s, i + 7, j + 2.4, 16.4, 24, 7.2, 7.4, { mat: cab, top: '#dcd8cc' });
      block(s, i + 25, j + 2.4, 23.8, 5, 7.2, 5, { mat: cab, top: '#f4f3ee' });
      turned(s, i + 14, j + 6, 23.8, 11, () => 1.9, (_a, z) => (z > 8 ? '#23262b' : z > 3 && z < 6 ? '#f4f3ee' : '#2f6fa8'), '#1c1e22');
      crowd(s, i + 9, j + 3, 14, 6, 7, 3, 23.8);
    });
    L.run();
    crowd(s, 4, 73, 120, 9, 22, 7, 0, f);
  }, 2, 2);
}

function chiloe(): LandmarkSprite {
  return scene((s) => {
    const { f } = s;
    const flatTide = (i: number, j: number) => fbm(i * 0.1, j * 0.1, 7) * 6 - (j - 46) * 0.2 > 2.6;
    ground(s, (i, j) => (j > 40 ? (flatTide(i, j) ? null : water('#4f7684', f, 0.7)(i, j)) : null), 0, 40, RA, RB);
    s.still((t) => {
      // Castro, Chiloe: palafitos on stilts over the tide, larch shingles, the yellow church of San Francisco
      const g = grass('#6d9a4c', 3);
      const mud = earth('#7a7664', 4);
      const road = cobbles('#8d8a82', 4);
      ground(t, (i, j) => (j < 40 ? (Math.abs(j - 29) < 3 ? road(i, j) : g(i, j)) : flatTide(i, j) ? mud(i, j) : null));
      forest(t, 34, 4, () => 0, (i, j) => j < 24 && (i < 20 || i > 78 || j < 4)).run();
      // tin and timber, two violet-capped towers
      const Y = '#e8bc3c';
      const V = '#9a7ab4';
      block(t, 26, 5, 0, 34, 17, 22, { mat: windowed(clap(Y, 3), 34, 22, { du: 5, w: 1.8, h: 8, z0: 8, dz: 60, frame: V, glass: '#4a5560', arch: true }), cornice: V });
      gableX(t, 26, 5, 22, 34, 17, 11, shingles('#8d8f94', 4), clap(Y), 0.6);
      for (const j of [3.6, 17.4]) {
        const m = inlay(clap(Y, 5), 1.7, 4.3, 26, 38, V, 'point');
        block(t, 56, j, 0, 6, 6, 44, { mat: bands(inlay(m, 2, 4, 6, 15, '#4a5560', 'point'), [[20, 21.4, V], [42.6, 44, V]]), cornice: V });
        spire(t, 59, j + 3, 44, 4, 26, V);
        const q = t.q(59, j + 3, 70);
        cross(t.ctx, q.x, q.y, 5);
      }
      wallX(t, 62.1, 9.6, 0, 7.8, 36, (u, z) => (z > 24 + (3.9 - Math.abs(u - 3.9)) * 3 ? null : z < 13 && Math.abs(u - 3.9) < 2 - Math.max(0, z - 9) * 0.45 ? '#6a4a7a' : hyp(u - 3.9, (z - 21) / 2.45) < 1.5 ? '#4a5560' : Math.abs(u - 3.9) > 3.4 ? V : clap(Y)(u, z)), 1.02);
      const cols = ['#b8432f', '#3f78a4', '#e0ae3c', '#4f8f5c', '#d8743c', '#7f5a94', '#3f8f8a', '#c9c2ae', '#a8583f'];
      const L = layer();
      for (let n = 0; n < 9; n++) L.add(60 + n * 13.8, () => {
        const i = 3 + n * 13.8;
        const c = pick(cols, n);
        const h = 15 + (n % 3) * 3;
        for (let u = 0; u < 5; u++) for (let v = 0; v < 4; v++) {
          const q = t.q(i + 0.8 + u * 2.7, 41 + v * 5.4);
          px(t.ctx, q.x - 0.5, q.y - 14, 1.25, 14.5, v === 3 ? '#6d5642' : '#4f3e30');
          if (u < 4 && v === 3) {
            const r = t.q(i + 3.5 + u * 2.7, 57.2);
            line(t.ctx, q.x, q.y - 2, r.x, r.y - 12, '#5d4938', 0.5);
          }
        }
        // back half on the shore, front half over the water, a terrace at the end
        block(t, i, 34, 14, 12, 24, 1.4, { mat: flat('#5f4a38'), top: planks('#9a8468', 1) });
        const sh = n % 2 ? clap(c, n) : shingles(c, n);
        const win = { du: 4, w: 2.2, h: 6, z0: 5, dz: 40, frame: '#f4f0e2', glass: '#50626e' };
        block(t, i, 34, 15.4, 12, 20, h, { mat: windowed(sh, 12, h, win, n), matX: windowed(sh, 20, h, { ...win, du: 6.4, w: 1.8 }, n) });
        gableY(t, i, 34, 15.4 + h, 12, 20, 9, n % 3 ? shingles('#7d7f84', n) : clap('#a8583f'), inlay(sh, 5, 7, 2, 5.6, '#50626e'), 0.8);
        fence(t, i, 58, i + 12, 58, 15.4, 3.4, '#e6decb', 1);
        const q = t.q(i + 9.6, 40, 15.4 + h + 7);
        px(t.ctx, q.x - 0.5, q.y - 8, 1.75, 8, '#6d7074');
      });
      L.run();
      for (const [i, j] of [[20, 74], [70, 76], [104, 72]]) if (flatTide(i, j)) {
        const q = t.q(i, j);
        beast(t.ctx, q.x, q.y, 'bird', 1);
      }
      crowd(t, 10, 27, 112, 4, 9, 4);
    });
    for (let k = 0; k < 5; k++) {
      const z = ((f + k) % 2) * 0.5;
      const i = 10 + k * 24;
      const j = 66 + (h2(k, 3) % 11);
      if (flatTide(i + 5, j + 2)) continue;
      boat(s, i, j, 11, 4, pick(['#b8432f', '#3f78a4', '#f1ede0', '#e0ae3c'], k), { h: 3.4 + z });
      if (k % 2) block(s, i + 2, j + 1, 3 + z, 3.4, 2.2, 5, { mat: windowed(flat('#f1ede0'), 3.4, 5, { du: 3.4, w: 2.2, h: 1.8, z0: 2, frame: null }), top: pick(['#b8432f', '#3f78a4'], k) });
    }
  }, 2, 2);
}

export function copan(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    s.still((t) => {
      // Copan: the Hieroglyphic Stairway up Temple 26, the ball court with macaw markers, stelae of the kings
      const lawn = grass('#74a048', 3);
      const dirt = earth('#c4b38a', 4);
      ground(t, (i, j) => (fbm(i * 0.06, j * 0.06, 9) > 0.6 && j > 40 ? dirt(i, j) : lawn(i, j)));
      forest(t, 110, 9, () => 0, (i, j) => (j < 8 || i < 7 || (i > 92 && j < 26)) && i + j < 170).run();
      const c = '#9a9a80';
      const st = stone(c, 3.4, 1.9, 4);
      const moss: Mat = (u, z) => (vn(u * 0.4, z * 0.1, 8) > 0.68 ? '#7f8c58' : st(u, z));
      for (let k = 0; k < 9; k++) taper(t, 10 + k * 2.1, 8 + k * 2.1, k * 9.4, 50 - k * 4.2, 36 - k * 4.2, 9.4, 0.7, moss, k % 2 ? '#a3a37f' : '#8f9a66');
      block(t, 29.6, 26, 84.6, 11, 1.8, 13, { mat: recess(st, 4, 7, 0, 9, 1.5, { back: '#332e22' }), top: '#a8a88c' });
      // the stairway: 62 risers, more than two thousand glyphs; a seated king every twelfth step
      const W = 14;
      const x0 = 28;
      const run = 18.6;
      tex(t, [x0 - 2, 46.6, 0], [W + 4, 0, 0], [0, -run, 86], 0.86, (u, v) => {
        if (u < 2 || u > W + 2) return (Math.floor(v / 5) + (u > 2 ? 1 : 0)) % 2 ? '#b6b698' : '#8a8a70';
        const row = Math.floor(v / 2.6);
        const e = v - row * 2.6;
        if (e > 1.9) return '#c9c8aa';
        const g = h2(Math.floor((u - 2) * 1.6), row, 5) % 7;
        const x = ((u - 2) * 1.6) % 1;
        return x < 0.16 ? '#6d6d56' : g < 3 && Math.abs(x - 0.55) < 0.2 ? '#6d6d56' : g < 5 ? '#a8a88a' : '#94947a';
      });
      for (let k = 0; k < 5; k++) {
        const v = 12 + k * 16;
        const q = t.q(x0 + W / 2, 46.6 - (run * v) / 86, v);
        px(t.ctx, q.x - 2, q.y - 7, 4.5, 7, '#b9b99c');
        px(t.ctx, q.x - 2, q.y - 7, 1.5, 7, '#85856a');
        px(t.ctx, q.x - 1, q.y - 9.5, 2.5, 2.5, '#c9c8aa');
        px(t.ctx, q.x - 2, q.y - 11, 4.5, 1.5, '#a0a084');
      }
      // ball court: sloping benches facing across a plaster alley
      for (const j of [52, 70]) {
        block(t, 66, j - 5, 0, 46, 5, 15, { mat: recess(moss, 6, 9, 0, 0, 0), top: lawnTop });
        if (j === 52) tex(t, [66, 57.6, 1], [46, 0, 0], [0, -5.6, 10], 0.94, (u, v) => (v > 9.6 ? '#c9c8aa' : st(u, v)));
        else tex(t, [66, 65, 11], [46, 0, 0], [0, -3.4, -9], 1.02, (u, v) => st(u, v));
        for (const i of [72, 88, 104]) {
          const q = t.q(i, j === 52 ? 52 : 66, 15);
          px(t.ctx, q.x - 1.5, q.y - 5, 3.5, 5, '#8d8d72');
          px(t.ctx, q.x - 1, q.y - 7, 3, 2.5, '#b9b99c');
          px(t.ctx, q.x + 1.5, q.y - 6, 2, 1, '#6d6d56');
        }
      }
      topOf(t, 66, 57.6, 0, 46, 4, (u, v) => (dist(u % 15, v, 7.5, 2, 1.1, 1.1) < 1 ? '#a8987a' : sand('#d6c8a4', 5)(u, v)));
      // stelae: a king in full regalia, cut almost in the round
      for (const [i, j] of [[12, 60], [30, 66], [46, 74], [62, 78], [116, 30], [118, 48]]) {
        block(t, i - 1.4, j - 1.2, 0, 6.8, 5, 2.4, { mat: rubble('#a09f86', 1), top: '#b9b99c' });
        const face: Mat = (u, z) => {
          const x = Math.abs(u - 2);
          if (z > 27 || z < 1) return '#b4b394';
          if (z > 19 && z < 23 && x < 0.8) return z > 21.4 && z < 22 && x > 0.25 ? '#4f4a38' : z < 20 && x < 0.4 ? '#6d6650' : '#cbb79a';
          if (z > 23 && z < 27) return (Math.floor(x * 3) + Math.floor(z)) % 2 ? '#c2c1a2' : '#777760';
          if (z > 11 && z < 14 && x < 1.4) return '#c2c1a2';
          return h2(Math.floor(x * 2.6), Math.floor(z / 1.3), 6) % 3 ? '#a5a488' : '#77765c';
        };
        block(t, i, j, 2.4, 4, 2.6, 28, { mat: face, matX: (u, z) => (Math.floor(z / 2.6) % 2 && u > 0.4 && u < 2.2 ? '#8d8d72' : '#b9b99c'), top: '#c2c1a2' });
        tex(t, [i - 1.2, j + 3, 33], [6.4, 0, 0], [0, -4, 3], 1, thatch('#b39a5c', i));
        for (const u of [-1, 5]) {
          const q = t.q(i + u, j + 3.2);
          px(t.ctx, q.x, q.y - 34, 0.5, 34, '#7a6244');
        }
      }
    });
    const spots = [[24, 12, 96], [58, 8, 60], [84, 20, 70], [104, 40, 52]];
    spots.forEach(([i, j, z], k) => {
      const q = s.q(i + pace(f + k, 3) * 2, j, z + pace(f + k, 3) * 4);
      beast(ctx, q.x, q.y, 'macaw', 1);
    });
    crowd(s, 34, 50, 26, 22, 11, 4);
    crowd(s, 68, 76, 48, 6, 7, 6);
  }, 3, 3);
}
const lawnTop: Mat = (u, v) => grass('#8a9a5c', 4)(u, v);

export function monteverde(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const G = s.once(() => relief((i, j) => 6 + 62 * ramp(74, 6, i * 0.5 + j) * (0.6 + fbm(i * 0.05, j * 0.05, 4) * 0.7) + fbm(i * 0.1, j * 0.1, 7) * 8));
    const A = [[8, 34, 62], [58, 46, 52], [112, 62, 44]];
    s.still((t) => {
      // Monteverde: cloud forest on the divide, mossed boles, tree ferns, hanging bridges through the crowns
      const floor = grass('#3f6a30', 3);
      const cut = earth('#6d5038', 4);
      land(t, G, (i, j, z, st) => (st > 8 ? cut(i, z) : floor(i, j)));
      const L = layer();
      for (let k = 0; k < 250; k++) {
        const i = 1 + (h2(k, 1) % 504) / 4;
        const j = 1 + (h2(k, 2) % 328) / 4;
        const hv = h2(k, 3);
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          if (hv % 5 === 0) {
            // tree fern
            px(t.ctx, q.x - 0.5, q.y - 13, 1.25, 13, '#5a4632');
            for (let r = 0; r < 11; r++) {
              const a = (r / 10) * Math.PI;
              const [x, y] = [Math.cos(a) * 9, -14 - Math.sin(a) * 3.4 + Math.abs(Math.cos(a)) * 4.4];
              line(t.ctx, q.x, q.y - 14, q.x + x * 0.55, q.y - 16.5 - Math.sin(a) * 1.4, x > 0 ? '#86b84c' : '#5f9440', 1);
              line(t.ctx, q.x + x * 0.55, q.y - 16.5 - Math.sin(a) * 1.4, q.x + x, q.y + y, x > 0 ? '#74a844' : '#4f8438', 0.75);
            }
          } else if (hv % 5 < 3) {
            const h = 16 + (hv % 13);
            for (let y = 0; y < h; y += 0.5) px(t.ctx, q.x - 1, q.y - y, 2.5, 0.5, h2(y * 2, k) % 4 === 0 ? '#7a8f4a' : '#75624a');
            px(t.ctx, q.x - 1, q.y - h, 0.75, h, '#4a3e30');
            tree(t.ctx, q.x, q.y - h + 4, 10 + (hv % 4), pick(JUNGLE, hv >> 5), 'flat');
            for (let v = 0; v < 4; v++) px(t.ctx, q.x - 8 + v * 5, q.y - h - 2, 0.5, 6 + (h2(v, k) % 8), '#7f9a52');
            // bromeliads and orchids on the branches
            if (hv % 3 === 0) px(t.ctx, q.x + 3, q.y - h - 3, 1.5, 1.5, pick(['#d9483c', '#e8a0c0', '#e8b83c'], hv >> 3));
          } else tree(t.ctx, q.x, q.y, 6 + (hv % 5), pick(JUNGLE, hv >> 4), hv % 2 ? 'tall' : 'round');
        });
      }
      L.run();
    });
    mist(ctx, s.q(20, 12, 50).x - 60, s.q(20, 12, 50).y, 90, 5, 4, f, 0.35);
    // the bridges
    for (let b = 0; b < 2; b++) {
      const p0 = s.q(A[b][0], A[b][1], A[b][2]);
      const p1 = s.q(A[b + 1][0], A[b + 1][1], A[b + 1][2]);
      const at = (u: number, y = 0) => ({ x: p0.x + (p1.x - p0.x) * u, y: p0.y + (p1.y - p0.y) * u + 22 * u * (1 - u) - y });
      for (let k = 0; k <= 90; k++) {
        const q = at(k / 90);
        px(ctx, q.x - 1, q.y, 2.5, 1.25, k % 2 ? '#a58a64' : '#7d6646');
        if (k % 3 === 0) px(ctx, q.x, q.y - 6 + (k % 9 ? 1 : 0), 0.5, 6, '#c9ccc4');
      }
      for (const y of [6, 3]) for (let k = 0; k < 40; k++) {
        const a = at(k / 40, y);
        const c = at((k + 1) / 40, y);
        line(ctx, a.x, a.y, c.x, c.y, '#dfe2da', 0.5);
      }
      for (const u of [0.24, 0.32, 0.62, 0.7]) {
        const q = at(u + pace(f, 4) * 0.012);
        person(ctx, q.x, q.y, pick(CLOTH, (u * 40) | 0), pick(SKIN, (u * 30) | 0));
      }
    }
    for (const [i, j, z] of A) {
      // platforms round the biggest trunks
      const q = s.q(i, j, z);
      px(ctx, q.x - 2, q.y - 26, 4.5, 26 + 24, '#75624a');
      px(ctx, q.x - 2, q.y - 26, 1.5, 26 + 24, '#4a3e30');
      ell(ctx, q.x, q.y, 9, 3.4, '#5f4a34');
      ell(ctx, q.x, q.y - 1, 9, 3.4, '#a58a64');
      tree(ctx, q.x, q.y - 20, 15, '#3f7a36', 'flat');
    }
    // the zip line runs between two platform towers inside the forest
    const ends = [[10, 66, 96], [116, 20, 66]].map(([i, j, z]) => {
      const q = s.q(i, j, z);
      const foot = z - G.h(i, j);
      for (const d of [-3, 3]) {
        px(ctx, q.x + d - 0.75, q.y - 9, 1.75, foot + 9 + Math.abs(d) * 0.3, d < 0 ? '#5a4632' : '#8a6d4c');
        for (let y = 10; y < foot - 8; y += 11) line(ctx, q.x + d, q.y + y, q.x - d, q.y + y + 9, '#6f583e', 0.75);
      }
      ell(ctx, q.x, q.y + 4.5, 7, 2.8, '#5f4a34');
      ell(ctx, q.x, q.y + 3.5, 7, 2.8, '#a58a64');
      poly(ctx, [[q.x - 7, q.y - 7], [q.x, q.y - 13], [q.x, q.y - 5]], '#5f7a44');
      poly(ctx, [[q.x + 7, q.y - 7], [q.x, q.y - 13], [q.x, q.y - 5]], '#86a05c');
      return q;
    });
    const [z0, z1] = ends;
    line(ctx, z0.x, z0.y - 4, z1.x, z1.y - 4, '#2d3436', 0.75);
    for (const k of [0, 1]) {
      const u = 0.04 + (k + (f % 4) / 4) * 0.46;
      const [x, y] = [z0.x + (z1.x - z0.x) * u, z0.y - 4 + (z1.y - z0.y) * u];
      px(ctx, x - 1, y - 0.5, 2.5, 1.25, '#8a9298');
      line(ctx, x, y, x, y + 5, '#2d3436', 0.5);
      line(ctx, x - 1.5, y + 6, x, y + 1, '#e0ac69', 0.75);
      px(ctx, x - 1.5, y + 5, 3, 2.25, '#c0392b');
      px(ctx, x - 1, y + 7, 2.25, 2, '#e0ac69');
      px(ctx, x - 1.5, y + 9, 3, 4, '#e8902c');
      line(ctx, x, y + 13, x - 4, y + 14.5, '#3c4a5c', 1.25);
    }
    const tc = s.q(92, 40, 74);
    beast(ctx, tc.x, tc.y, 'toucan', -1);
    mist(ctx, s.q(70, 62, 26).x - 60, s.q(70, 62, 26).y, 120, 4, 9, f, 0.32);
  }, 4, 2);
}

export function vinales(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const G = s.once(() => {
      const mog: [number, number, number, number, number][] = [[14, 8, 25, 16, 104], [46, 6, 16, 12, 78], [74, 9, 19, 12, 98], [104, 6, 20, 12, 72], [6, 40, 13, 14, 62], [120, 22, 9, 9, 40]];
      return relief((i, j) => {
        const n = (fbm(i * 0.09, j * 0.09, 5) - 0.5) * 0.5 + (vn(i * 0.4, j * 0.4, 7) - 0.5) * 0.08;
        let z = 1 + fbm(i * 0.05, j * 0.05, 3) * 3;
        for (const [ci, cj, a, b, h] of mog) {
          const d = dist(i, j, ci, cj, a, b) + n;
          if (d < 1) z = Math.max(z, h * (1 - Math.max(0, d) ** 5) ** 0.75 * (0.84 + fbm(i * 0.14, j * 0.14, 9) * 0.32));
        }
        return z;
      });
    });
    const field = (i: number, j: number) => j > 42 && !(i < 22 && j < 56) && fbm(i * 0.03, j * 0.03, 8) < 0.66;
    s.still((t) => {
      // Vinales: limestone mogotes, sheer and wooded, standing up from red tobacco fields
      const g = grass('#74a04a', 3);
      const red = earth('#a5502f', 4);
      const rockC = ['#b3aa98', '#9d9484', '#c9c0ae', '#857c6e'];
      land(t, G, (i, j, z, st) => {
        if (st > 8 && z < 7 + (vn(i * 0.2, j * 0.2, 3) - 0.5) * 5) return red(i, j);
        if (z < 7) return j > 72 && Math.abs(j - 76 - Math.sin(i * 0.08) * 2) < 1.8 ? '#c98a5c' : field(i, j) ? red(i, j) : g(i, j);
        const w = vn((i - j) * 0.35, z * 0.045, 6);
        if (st > 2 && w > 0.42) return w > 0.62 && w < 0.66 ? '#5f574c' : pick(rockC, (vn((i - j) * 0.9, z * 0.09, 4) * 4) | 0);
        return pick(['#4a7a36', '#3a682c', '#5c8c40', '#447232'], h2((i * 1.6) | 0, (j * 1.6) | 0, (z / 3) | 0));
      }, 1);
      const L = layer();
      for (let k = 0; k < 330; k++) {
        const i = (h2(k, 1) % 508) / 4;
        const j = (h2(k, 2) % 210) / 4;
        const z = G.h(i, j);
        if (z < 10 || !G.see(i, j)) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, z);
          k % 3 ? bush(t.ctx, q.x, q.y, 2.6 + (k % 3), pick(JUNGLE, k)) : tree(t.ctx, q.x, q.y, 4 + (k % 3), pick(JUNGLE, k));
        });
      }
      // tobacco in rows
      for (let r = 0; r < 14; r++) for (let k = 0; k < 62; k++) {
        const i = 1 + k * 2.05;
        const j = 43.6 + r * 2.1;
        if (!field(i, j) || j > 72 || G.h(i, j) > 7 || (i > 60 && i < 92 && j > 60)) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          const c = pick(['#5c9a42', '#4c883a', '#74ac50'], h2(k, r));
          line(t.ctx, q.x, q.y - 1, q.x - 2, q.y - 2.5, shade(c, 0.75), 1);
          line(t.ctx, q.x, q.y - 1, q.x + 2, q.y - 2.5, c, 1);
          px(t.ctx, q.x - 0.75, q.y - 4, 1.75, 3, shade(c, 1.12));
        });
      }
      L.add(74, () => {
        // casa de tabaco: palm thatch almost to the ground, leaves drying inside
        const z = G.h(40, 36);
        block(t, 30, 27, z, 22, 13, 7, { mat: planks('#7d5c40', 1), top: '#5f4632', matX: inlay(planks('#7d5c40', 1), 4.6, 8.4, 0, 6.4, '#2f241a') });
        gableX(t, 28.6, 25.6, z + 5, 24.8, 15.8, 27, thatch('#ab9258', 3), (u, v) => (v < 12 && u % 1.3 < 0.75 && v > 2 ? pick(['#8f7a34', '#a58a3c', '#6f7a34'], h2(Math.floor(u), 3)) : planks('#8a6848', 1)(u, v)), 1);
      });
      for (let k = 0; k < 11; k++) {
        const i = [58, 66, 76, 86, 96, 108, 24, 118, 60, 104, 4][k];
        const j = [32, 38, 33, 40, 34, 39, 50, 44, 72, 74, 74][k];
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          palm(t.ctx, q.x, q.y, 34 + (h2(k, 6) % 12), 1, '#4a8f40', 0.95);
        });
      }
      L.add(176, () => house(t, 98, 62, 13, 9, 11, '#5f9ab0', { win: { du: 4, w: 1.6, h: 5, z0: 3, frame: '#f4f0e2' }, roof: thatch('#ab9258', 5), rh: 10, door: '#e6dcc4', z: 2 }));
      L.run();
    });
    // the guajiro and his team
    const i = 68 + (f % 2) * 1.4;
    const z = 2.4;
    const a = s.q(i + 6, 64, z);
    const b = s.q(i + 6, 66.6, z);
    beast(ctx, a.x, a.y, 'ox', 1);
    beast(ctx, b.x, b.y, 'ox', 1);
    line(ctx, a.x + 6, a.y - 8, b.x + 6, b.y - 8, '#6d4c33', 1.25);
    const m = s.q(i - 5, 65.4, z);
    line(ctx, b.x + 2, b.y - 6, m.x + 4, m.y - 2, '#6d4c33', 0.75);
    line(ctx, m.x + 6, m.y + 1, m.x + 1.5, m.y - 5, '#8a6242', 1);
    person(ctx, m.x, m.y, '#f1ead6', '#8d5524', '#dcc489');
    px(ctx, m.x + 1.5, m.y - 7, 2, 0.75, '#5a3a24');
    px(ctx, m.x + 3.5 + (f % 2) * 0.5, m.y - 9 - (f % 2), 1, 1, 'rgba(230,230,226,0.8)');
    crowd(s, 24, 73, 70, 6, 7, 6, 2);
  }, 2, 2);
}
export { alp,   };
