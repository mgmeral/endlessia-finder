/** Central Asia and the Caucasus: tiled mausoleums, marble, towers and monasteries. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { beast } from './d-beasts';
import {
  CLOTH, RA, RB, alpineSoil, bands, basin, block, brick, bush, cable, car, cobbles, column, cross, crowd, cupola, earth, ell, fbm, fence, finial, flag, flat, furry, gableX,
  gondola, grass, ground, h2, hip, house, inlay, land, layer, line, massif, palm, paving, person, pick, pine, planks, px, ramp, recess, relief,
  rock, rubble, scene, shade, shingles, spire, stairs, stone, strata, taper, topOf, tree, turned, vn, wallX, wallY, water, windowed, type C2, type Mat, type Sc, pace, hyp, tide,
} from './d-kit';

/** Banna'i brickwork: a lattice of glazed bricks with a glazed knot in every diamond. */
const bannai = (m: Mat, a: string, b: string, size = 6): Mat => (u, z) => {
  const x = u + z / 2.45;
  const y = u - z / 2.45 + 600;
  const p = x % size;
  const q = y % size;
  if (p < 0.55 || q < 0.55) return a;
  const c = size / 2 + 0.25;
  return Math.abs(p - c) < 1 && Math.abs(q - c) < 1 ? b : m(u, z);
};
/** Glazed mosaic faience: eight-pointed stars and leaves in white, gold and turquoise on blue. */
const faience = (blue = '#1f5fa0', size = 2.4): Mat => {
  const deep = shade(blue, 0.72);
  return (u, z) => {
    const x = (u % size) / size - 0.5;
    const y = ((z / 2.45) % size) / size - 0.5;
    const r = hyp(x, y);
    const a = Math.atan2(y, x);
    const st = r * (1 + 0.32 * Math.cos(a * 8));
    return st < 0.1 ? '#e2b64a' : st < 0.2 ? '#f1efe2' : st < 0.27 ? deep : r > 0.56 ? '#35b0b4' : Math.abs(r - 0.42) < 0.05 ? '#5fc4c4' : blue;
  };
};
/** Tiled gate (pishtaq) facing +Y: framed bands round a deep pointed iwan with a door at its back. */
function pishtaq(s: Sc, i: number, j: number, z: number, a: number, b: number, h: number, body: Mat, tile: Mat, o: { deep?: number; frame?: string; head?: number; side?: Mat } = {}) {
  const { deep = 3, frame = '#e6e2d2', head = 0.8 } = o;
  const inner: Mat = inlay(tile, (a * 0.64) / 2 - 1, (a * 0.64) / 2 + 1, 0, h * 0.26, planks('#5f3f28', 0.5), 'point');
  let m: Mat = (u, v) => {
    const e = Math.min(u, a - u, (h - v) / 2.45);
    return e < 0.35 ? frame : e < a * 0.1 ? tile(u, v) : e < a * 0.1 + 0.3 ? frame : tile(u + 1.1, v + 2);
  };
  m = recess(m, a * 0.18, a * 0.82, 0, h * head, deep, { back: inner, side: tile, floor: '#cbb894', dark: 0.82 }, 'point');
  wallY(s, i, j + b, z, a, h, m, 0.86);
  wallX(s, i + a, j, z, b, h, o.side ?? body);
  topOf(s, i, j, z + h, a, b, flat('#c9ae84'));
}
const dome = (s: Sc, i: number, j: number, z: number, r: number, dh: number, h: number, c: string, ribs: number, drum: Mat, bulb = 0.06) => {
  turned(s, i, j, z, dh, () => r * 0.93, (az, v) => drum(az * 6.283 * r, v));
  cupola(s, i, j, z + dh, r, h, c, ribs, bulb);
  const q = s.q(i, j, z + dh + h);
  finial(s.ctx, q.x, q.y + 1, 6);
};

function zinda(): LandmarkSprite {
  return scene((s) => {
    // Shah-i-Zinda, Samarkand: a stair climbs to a lane of tiled mausoleums with blue melon domes
    s.still((t) => {
      const brk = brick('#c9a273', 3);
      const lane = paving('#d6c19a', 2, 2);
      const dust = earth('#c2a878', 4);
      const scrub = grass('#9aa05c', 5);
      ground(t, (i, j) => (j > 34 && j < 50 ? lane(i, j) : fbm(i * 0.1, j * 0.1, 6) > 0.58 ? scrub(i, j) : dust(i, j)));
      block(t, 0, 0, 0, 100, RB, 20, { mat: strata2('#b08e62'), top: (u, v) => (v > 34 && v < 50 ? lane(u, v) : dust(u, v)) });
      stairs(t, 100, 35, 0, 24, 14, 20, 12, '#d8c49e');
      const L = layer();
      const blues = ['#1f5fa0', '#1a7f9a', '#27509a', '#1c6f8c', '#2a62ac', '#177d92'];
      for (let n = 0; n < 6; n++) L.add(n * 16, () => {
        const i = 3 + n * 16;
        const h = 32 + (h2(n, 3) % 3) * 7;
        const c = blues[n];
        block(t, i, 12, 20, 13.5, 20, h, { mat: brk, matX: bannai(brk, '#2f7fa6', '#d8e6e6'), cornice: '#d8bd8e', top: '#c4a878' });
        if (n !== 2) dome(t, i + 6.7, 21, 20 + h, 5.8, 8 + (n % 3) * 3, 15, ['#2aa3b4', '#2c7fb4', '#2f9fb0'][n % 3], 18, faience(c, 2));
        pishtaq(t, i - 0.4, 31, 20, 14.4, 3.4, h + 13, brk, faience(c, 2 + (n % 2) * 0.6), { deep: 3 });
      });
      for (let n = 0; n < 5; n++) L.add(n * 18 + 60, () => {
        const i = 6 + n * 18.4;
        block(t, i, 52, 20, 14, 19, 23 + (n % 2) * 6, { mat: bannai(brk, '#2f7fa6', '#e8e4d0', 7), cornice: '#d8bd8e', top: '#c4a878' });
        dome(t, i + 7, 61, 43 + (n % 2) * 6, 6, 9, 14, n % 2 ? '#2aa3b4' : '#2c7fb4', 18, faience(blues[n], 2));
      });
      for (let k = 0; k < 20; k++) {
        const i = 5 + (h2(k, 31) % 88);
        L.add(i + 48, () => {
          const q = t.q(i, 37 + (h2(k, 32) % 11), 20);
          person(t.ctx, q.x, q.y, pick(CLOTH, k), pick(['#e0ac69', '#f0c8a0', '#c68642'], k));
        });
      }
      // the entrance gate at the top of the stair
      L.add(132, () => {
        for (const j of [32.5, 49]) block(t, 95, j, 20, 5, 3, 34, { mat: bannai(brk, '#2f7fa6', '#e8e4d0'), cornice: '#e6e2d2' });
        wallX(t, 100, 32.5, 20, 19.5, 46, (u, z) => {
          const d = Math.abs(u - 9.75);
          if (d < 6.2 && z < 20 + Math.sqrt(1 - (d / 6.2) ** 2) * 13) return null;
          const e = Math.min(u, 19.5 - u, (46 - z) / 2.45);
          return e < 0.4 ? '#e6e2d2' : d < 6.8 && z < 35 ? '#e6e2d2' : faience('#1f5fa0', 2.2)(u, z);
        });
        topOf(t, 95, 32.5, 66, 5, 19.5, flat('#c9ae84'));
      });
      for (let k = 0; k < 9; k++) L.add(200, () => {
        const q = t.q(104 + (h2(k, 1) % 22), k % 2 ? 58 + (h2(k, 2) % 22) : 4 + (h2(k, 2) % 26));
        tree(t.ctx, q.x, q.y, 6 + (k % 3), '#4f7a44', k % 3 ? 'tall' : 'round');
      });
      L.run();
    });

    crowd(s, 104, 52, 20, 6, 6, 9, 0, s.f);
    for (const k of [2, 5, 8]) {
      const q = s.q(101 + k * 2, 38 + k, 20 - (k + 0.5) * 1.67);
      person(s.ctx, q.x, q.y, pick(CLOTH, k));
    }
  }, 2, 1);
}
/** Rammed-earth bank with washed-out streaks. */
const strata2 = (c: string): Mat => (u, z) => shade(c, 0.86 + Math.round(24 * vn(u * 0.5, z * 0.2, 3)) / 100 - (z % 7 < 0.6 ? 0.1 : 0));

function yesevi(): LandmarkSprite {
  return scene((s) => {
    const { ctx } = s;
    s.still((t) => {
      // Yasawi mausoleum, Turkistan: a fired-brick block, its giant portal never finished, the ribbed turquoise dome
      const dust = earth('#d2b888', 3);
      const walk = paving('#d9cba8', 3);
      ground(t, (i, j) => (i > 48 && i < 76 && j > 59 ? walk(i, j) : fbm(i * 0.08, j * 0.08, 7) > 0.62 ? grass('#a8a564', 4)(i, j) : dust(i, j)));
      const mud = strata2('#b8925f');
      const wall = (i: number, j: number, a: number, b: number) => {
        block(t, i, j, 0, a, b, 15, { mat: mud, top: '#c9a775' });
        for (let k = 0; k < Math.max(a, b); k += 3) block(t, a > b ? i + k : i, a > b ? j : j + k, 15, a > b ? 1.9 : b > a ? a : 1.9, a > b ? b : 1.9, 3.5, { mat: mud, top: '#d4b483' });
      };
      wall(0, 0, RA, 3.5);
      wall(0, 3.5, 3.5, RB - 3.5);
      for (const [i, j] of [[3, 3], [42, 3], [84, 3], [124, 3], [3, 42], [3, 79]]) turned(t, i, j, 0, 24, (z) => 4.6 - z * 0.04, (az, z) => mud(az * 28, z), '#c9a775');
      const brk = brick('#c79a66', 5);
      const glaze = bands(bannai(brk, '#2f8fb0', '#e9e4d0', 8), [[0, 5, '#b08a5c'], [52, 53, '#e9e4d0'], [53, 57, '#1f5fa0'], [57, 58, '#e9e4d0']]);
      const kufic: Mat = (u, z) => (z > 52.8 && z < 57.2 && ((Math.floor(u * 1.6) * 7) ^ Math.floor(z)) % 3 === 0 ? '#f1efe2' : glaze(u, z));
      block(t, 26, 14, 0, 70, 40, 62, { mat: kufic, winX: null, matX: windowed(kufic, 40, 62, { du: 10, w: 2.4, h: 9, z0: 24, dz: 40, arch: true, frame: '#1f5fa0', glass: '#3a2a20' }), top: '#c9a878', cornice: '#d9ba88' });
      // the plain great dome over the cauldron hall, then the ribbed one over the tomb
      dome(t, 50, 31, 62, 10.5, 7, 21, '#4aa9a8', 0, brk, 0);
      dome(t, 80, 27, 62, 8, 20, 25, '#22a7b0', 30, (u, z) => (z < 4 || z > 17 ? '#e9e4d0' : z > 10 ? faience('#1f5fa0', 2)(u, z) : bannai(brk, '#1f5fa0', '#35b0b4', 3)(u, z)), 0.09);
      for (const [i, j] of [[96, 14], [26, 54], [96, 54]]) turned(t, i, j, 0, 70, (z) => 3 - z * 0.008, (az, z) => bannai(brk, '#2f8fb0', '#1f5fa0', 4)(az * 18, z), '#d9ba88');
      // portal, taller than all: bare brick bristling with scaffold timbers
      const raw = brick('#bd9060', 8);
      const holes: Mat = (u, z) => (z > 12 && Math.floor(z) % 11 === 0 && u % 4 < 0.8 ? '#5d4330' : raw(u, z));
      const back = inlay(inlay(raw, 6, 18, 24, 46, '#7d5c3e', 'point'), 9, 15, 0, 20, planks('#4f3422', 0.6), 'point');
      wallY(t, 40, 64, 0, 42, 104, recess(holes, 8, 34, 0, 88, 8, { back, side: raw, floor: '#cdb287', dark: 0.72 }, 'point'), 0.82);
      wallX(t, 82, 53, 0, 11, 104, holes);
      topOf(t, 40, 53, 104, 42, 11, flat('#cfa674'));
      block(t, 46, 55, 104, 30, 3, 5, { mat: raw });
      for (const i of [40.5, 81.5]) turned(t, i, 63.5, 0, 110, (z) => 3.4 - z * 0.012, (az, z) => holes(az * 21, z), '#cfa674');
      for (let k = 0; k < 7; k++)
        for (const i of [44.5, 77]) {
          const b = t.q(i, 64, 24 + k * 11);
          line(t.ctx, b.x, b.y, b.x - 3, b.y + 1.5, '#5d4330', 1);
        }
      for (let k = 0; k < 11; k++) {
        const b = t.q(45 + k * 3.2, 64, 96);
        line(t.ctx, b.x, b.y, b.x - 3.5, b.y + 1.75, '#5d4330', 1);
        const u = Math.abs(k - 5) / 5;
        const c = t.q(48 + k * 2.6, 60, 82 - u * u * 26);
        line(t.ctx, c.x, c.y, c.x - 4, c.y + 2, '#4a3424', 0.75);
      }
      for (let k = 0; k < 7; k++) {
        const q = t.q(100 + (h2(k, 1) % 24), 20 + (h2(k, 2) % 58));
        k % 2 ? tree(t.ctx, q.x, q.y, 6, '#5f8a4c', 'tall') : bush(t.ctx, q.x, q.y, 3, '#8f9a5c');
      }
    });
    crowd(s, 46, 66, 34, 16, 16, 2, 0, s.f);
    for (let k = 0; k < 4; k++) {
      const q = s.q(100 + k * 6, 62 + (k % 2) * 6);
      person(ctx, q.x, q.y, '#f1efe6', '#c68642', '#f1efe6');
    }
  }, 2, 1);
}
export const timurid = (p: Params) => (String(p.style ?? 'yesevi') === 'zinda' ? zinda() : yesevi());

export function ashgabat(): LandmarkSprite {
  return scene((s) => {
    const { f } = s;
    const gold = '#e0b440';
    s.still((t) => {
      // Ashgabat: marble ministries with gilded domes, the Independence Monument, fountains along the boulevard
      const slab = paving('#ebe9e2', 4);
      const road = earth('#54585e', 6);
      ground(t, (i, j) => (j >= 46 && j < 58 ? (Math.abs(j - 52) < 0.3 && i % 6 < 3 ? '#f1f1ec' : road(i, j)) : j > 44.6 && j < 59.4 ? '#c9c6bd' : (j > 74 && i % 30 > 6) || (j < 6) ? grass('#5f9a4c', 3)(i, j) : slab(i, j)));
      const mar = stone('#f1f0ea', 4, 3);
      for (let k = 0; k < 20; k++) {
        const q = t.q(3 + k * 6.4, 3);
        pine(t.ctx, q.x, q.y, 16 + (k % 3) * 3, '#3f6a48');
      }
      for (let n = 0; n < 4; n++) {
        const i = 2 + n * 23;
        const h = 58 + (n % 2) * 24;
        block(t, i, 10, 0, 20, 22, h, { mat: mar, win: { du: 2.6, dz: 9, w: 1.3, h: 6, z0: 26, z1: h - 5, frame: gold, glass: '#4f6a80' }, cornice: gold, top: '#e4e2da' });
        // giant-order portico with a gilded pediment
        for (let k = 0; k < 6; k++) column(t, i + 1.6 + k * 3.35, 35, 3, 0.75, 21, '#f4f3ee', 10);
        block(t, i, 31, 0, 20, 5.5, 2.5, { mat: flat('#dedcd4') });
        for (let k = 0; k < 6; k++) column(t, i + 1.6 + k * 3.35, 35.4, 2.5, 0.75, 21, '#f4f3ee', 10);
        block(t, i, 31, 23.5, 20, 5.5, 4, { mat: bands(mar, [[3, 4, gold]]), top: '#e4e2da' });
        dome(t, i + 10, 21, h, 6.4, 9, 14, gold, 14, windowed(flat('#f1f0ea'), 40, 9, { du: 2.5, w: 1, h: 5, z0: 2, dz: 20, arch: true, frame: gold, glass: '#4f6a80' }));
      }
      // Independence Monument: gilded dome at the foot, white shaft, golden crescent crown
      block(t, 97, 14, 0, 26, 26, 5, { mat: mar, top: '#f0efe8' });
      stairs(t, 104, 40, 0, 4, 12, 5, 4, '#e6e4dc', 'y');
      turned(t, 110, 27, 5, 9, () => 10, (az) => ((az * 24) % 1 < 0.3 ? '#f4f3ee' : '#5b6d80'), '#f0efe8');
      cupola(t, 110, 27, 14, 9, 17, gold, 20);
      turned(t, 110, 27, 28, 118, (z) => 3 - z * 0.012, (az, z) => (z % 24 < 1.4 ? gold : (az * 10) % 1 < 0.2 ? '#cfd0cc' : '#f4f3ee'));
      turned(t, 110, 27, 146, 9, (z) => 1.7 + z * 0.16, (az, z) => (z > 5 && (az * 9) % 1 > 0.6 ? null : gold), '#f0cc62');
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * 6.283 + 0.4;
        const q = t.q(110 + Math.cos(a) * 11.4, 27 + Math.sin(a) * 11.4, 5);
        px(t.ctx, q.x - 1, q.y - 4, 2.5, 4, '#e4e2da');
        px(t.ctx, q.x - 1, q.y - 13, 2, 9, gold);
        px(t.ctx, q.x + 0.5, q.y - 12, 0.5, 8, '#f6dc84');
        px(t.ctx, q.x - 0.5, q.y - 15, 1.5, 2, gold);
      }
      const c = t.q(110, 27, 155);
      finial(t.ctx, c.x, c.y, 16, gold);
      ell(t.ctx, c.x, c.y - 17, 3, 3, gold);
      ell(t.ctx, c.x + 1.2, c.y - 17.5, 2.4, 2.4, '#1b2035');
      for (let i = 4; i < RA; i += 12) for (const j of [44.8, 59.6]) {
        const q = t.q(i, j);
        px(t.ctx, q.x, q.y - 17, 0.75, 17, gold);
        for (const d of [-2, 0, 2]) ell(t.ctx, q.x + 0.25 + d, q.y - 18 + Math.abs(d) * 0.4, 1, 1, '#fff6d6');
      }
    });
    for (let k = 0; k < 7; k++) car(s, (((k * 19 + f * 4 * (k % 2 ? 1 : -1)) % 120) + 120) % 120, k % 2 ? 47.6 : 53.4, '#f2f2ee');
    for (const i of [24, 64, 104]) basin(s, i, 69, 7, f, { jet: 26, ring: 8, c: '#e6e4dc', rim: 3 });
    crowd(s, 6, 61, 116, 20, 12, 5);
  }, 2, 2);
}

export function sheki(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    s.still((t) => {
      // Palace of the Shaki Khans: a painted summer palace of 1762, stained-glass shebeke set without nails
      const M = massif([{ i: 6, j: 0, h: 76, r: 26 }, { i: 40, j: 0, h: 92, r: 24 }, { i: 74, j: 0, h: 82, r: 24 }, { i: 108, j: 0, h: 96, r: 27 }], 6, 0.2);
      const G = relief((i, j) => M(i, j) * ramp(24, 12, j));
      const lawn = grass('#6c9a4c', 3);
      const gravel = earth('#cdbf9f', 4);
      const pave = paving('#cfc5ae', 3);
      land(t, G, (i, j, z) => (z > 1.5 ? ['#2f5a34', '#3a6a3a', '#467a42', '#528548'][(fbm(i * 0.6, j * 0.6 + z * 0.05, 3, 2) * 4) | 0] : j > 47 && j < 69 && i > 24 && i < 104 ? pave(i, j) : (j > 41 && j < 48) || Math.abs(i - 64) < 4 ? gravel(i, j) : lawn(i, j)));
      for (let k = 0; k < 110; k++) {
        const i = (h2(k, 1) % 508) / 4;
        const j = 1 + (k / 110) * 17;
        const q = t.q(i, j, G.h(i, j));
        tree(t.ctx, q.x, q.y, 5 + (k % 3), pick(['#2f5a34', '#3a6a3a', '#4a7a42', '#5a8648'], h2(k, 3)));
      }
      const H = 40;
      const paint = (seed: number): Mat => (u, z) => {
        // tempera panels: vases of flowers, birds and rosettes on cream inside coloured frames
        const x = u % 4;
        const y = z % 10;
        if (x < 0.35 || y < 0.9) return y < 0.9 ? '#2f5a94' : '#a5423a';
        const r = hyp(x - 2.15, (y - 5.6) / 2.45);
        if (y < 3.4 && Math.abs(x - 2.15) < 0.5) return '#3f6fa0';
        if (r < 1.5 && vn(u * 2.6, z * 1.1, seed) > 0.54) return pick(['#c94f43', '#3f7a4c', '#d99a3c', '#5a7fb0', '#b0506e'], h2(Math.floor(u * 1.5), Math.floor(z / 2.5), seed));
        return '#efe4c8';
      };
      const shebeke: Mat = (u, z) => {
        const x = u + z / 2.45;
        const y = u - z / 2.45 + 90;
        if (x % 1.4 < 0.3 || y % 1.4 < 0.3) return '#5a3d28';
        const p = Math.floor(x / 1.4) % 4;
        const q = Math.floor(y / 1.4) % 4;
        return p === 0 && q === 0 ? '#e8b83a' : p === q ? '#b8433c' : (p + q) % 4 === 0 ? '#3f8a5a' : (p + q) % 2 ? '#35639c' : '#d9d2bc';
      };
      let m = bands(paint(3), [[0, 3, '#a89c84'], [18.6, 20.4, '#b0453c'], [H - 2, H, '#5f4a36']]);
      for (const [u0, u1] of [[4, 19], [61, 76]]) for (const z of [3, 21]) m = inlay(m, u0, u1, z, z + 15, (u, v) => (u < 0.4 || u > 14.6 || v < 0.8 || v > 14.2 || Math.abs((u % 5) - 0.2) < 0.25 ? '#6a4a30' : shebeke(u, v)));
      // two deep mirrored iwans and the great central window
      for (const [u0, u1] of [[21.5, 28.5], [51.5, 58.5]]) for (const z of [3, 21]) m = recess(m, u0, u1, z, z + 15.5, 2.4, { back: inlay(flat('#e9e4d6'), 1, 5.6, 0, 11, shebeke), side: paint(5), floor: '#b9a888', dark: 0.86 }, 'point');
      m = inlay(m, 31, 49, 3, 37, (u, v) => (u < 0.4 || u > 17.6 || Math.abs(v - 16.5) < 1 || u % 4.4 < 0.35 ? '#6a4a30' : shebeke(u, v)));
      wallY(t, 24, 38, 0, 80, H, m, 0.94);
      wallX(t, 104, 20, 0, 18, H, windowed(brick('#c0906a', 3), 18, H, { du: 6, dz: 18, w: 2.4, h: 9, z0: 6, arch: true, frame: '#e9e4d6' }));
      hip(t, 24, 20, H, 80, 18, 13, shingles('#8d6a4e', 2), 2.6);
      // chinar planes, planted in 1530
      for (const [i, j] of [[13, 47], [113, 41]]) {
        const q = t.q(i, j);
        for (let k = 0; k < 44; k += 0.5) px(t.ctx, q.x - 3.4 + k * 0.03, q.y - k, 7 - k * 0.07, 0.5, vn(k * 0.3, i) > 0.5 ? '#a59a80' : '#8d8068');
        for (let k = 0; k < 44; k += 0.5) px(t.ctx, q.x - 3.4 + k * 0.03, q.y - k, 2, 0.5, '#6e6450');
        for (const d of [-1, 1]) for (let k = 0; k < 16; k++) px(t.ctx, q.x + d * k, q.y - 36 - k * 0.8, 2, 3 - k * 0.1, '#8d8068');
        for (let k = 0; k < 15; k++) tree(t.ctx, q.x - 22 + (h2(k, i) % 44), q.y - 34 - (h2(k, j) % 30), 9 + (k % 3), pick(['#4a7a3a', '#5a8a44', '#6a984c'], k));
      }
      for (let k = 0; k < 26; k++) {
        const q = t.q(k % 2 ? 26 + (h2(k, 5) % 32) : 70 + (h2(k, 5) % 32), 41.5 + (k % 2) * 0.8);
        bush(t.ctx, q.x, q.y, 2.5, k % 3 ? '#4f8a44' : '#c0566a');
      }
    });
    const w = water('#4f9aa8', f, 0.8);
    block(s, 30, 50, 0, 66, 14, 2, { mat: stone('#d8ccb4', 2), top: '#e0d6c0' });
    ground(s, w, 31.2, 51.2, 94.8, 62.8, 1.4);
    for (let n = 0; n < 5; n++) {
      const q = s.q(38 + n * 12.5, 57, 1.4);
      const h = 11 + ((f + n) % 2) * 3;
      for (let k = 0; k < 46; k++) {
        const t = (h2(k, n, f) % 100) / 100;
        const a = ((h2(k, n, f + 9) % 100) / 50 - 1) * (0.3 + 2.4 * t * t);
        px(ctx, q.x + a, q.y - h * (1 - (1 - t) ** 2) * (1 - Math.abs(a) * 0.12), 0.5, 1, a > 0 ? '#ffffff' : '#cfe6ee');
      }
      ell(ctx, q.x, q.y, 3.4, 1.4, 'rgba(236,246,250,0.6)');
    }
    crowd(s, 40, 66, 50, 15, 11, 2);
  }, 2, 2);
}

export function bakuTower(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    ground(s, water('#2f6f94', f), 0, 0, RA, 12);
    const at = { i: 60, j: 50 };
    const H = 112;
    s.still((t) => {
      // Baku: Icheri Sheher's walls, flat-roofed old town and the Maiden Tower beside the Caspian
      const lime = '#cfb98e';
      const pave = cobbles('#c8b792', 3);
      const lawn = grass('#6f9a50', 3);
      ground(t, (i, j) => (j < 12 ? null : j < 13 ? '#a59a80' : j < 18 ? (i % 14 < 9 ? lawn(i, j) : paving('#d8d0bc', 3)(i, j)) : pave(i, j)));
      for (let i = 6; i < RA; i += 14) {
        const q = t.q(i, 15);
        palm(t.ctx, q.x, q.y, 17 + (i % 3), i % 4 ? 2 : -2, '#4f8a42');
      }
      const ash = stone(lime, 3, 2, 4);
      block(t, 0, 20, 0, RA, 4.5, 24, { mat: ash, top: '#d8c69c' });
      for (let i = 0.5; i < RA; i += 3.4) block(t, i, 23.3, 24, 2.2, 1.2, 4.5, { mat: ash });
      for (const i of [12, 50, 98]) {
        turned(t, i, 25, 0, 32, (z) => 4.8 - z * 0.02, (az, z) => ash(az * 28, z), '#d8c69c');
        for (let k = 0; k < 12; k++) {
          const q = t.q(i + Math.cos(k * 0.524) * 4, 25 + Math.sin(k * 0.524) * 4, 32);
          px(t.ctx, q.x - 1, q.y - 3, 2, 3, k > 1 && k < 7 ? '#b09d76' : '#d2be94');
        }
      }
      const L = layer();
      // carved, glazed timber balconies hang from the old houses
      const old = (i: number, j: number, a: number, b: number, h: number, n: number) => L.add(i + j + b, () => {
        house(t, i, j, a, b, h, pick(['#dccba4', '#d3bf95', '#e2d4b2'], n), { mat: stone(pick(['#dccba4', '#d3bf95', '#e2d4b2'], n), 3, 1.8, n), win: { du: 5, dz: 11, w: 1.5, h: 6, z0: 5, arch: true, frame: '#c0ab7e', glass: '#43392f' }, door: '#6a452c' });
        const wood = windowed(planks(pick(['#7d5638', '#5f7a70', '#8a6240'], n), 0.6), a * 0.62, 9, { du: 1.4, w: 0.9, h: 5, z0: 2.4, dz: 30, frame: null, glass: '#46525c' });
        block(t, i + a * 0.18, j + b, h * 0.48, a * 0.62, 1.8, 9, { mat: wood, top: '#6a4a32' });
      });
      old(4, 30, 18, 13, 26, 0);
      old(24, 28, 14, 11, 21, 1);
      old(5, 50, 16, 17, 30, 2);
      old(90, 29, 17, 13, 27, 1);
      old(110, 32, 16, 14, 20, 0);
      old(108, 52, 17, 9, 24, 2);
      L.add(at.i + at.j + 4, () => {
        // the solid fin joins the drum on its seaward side
        const fin = stone('#cbb385', 2.5, 1.8, 7);
        block(t, at.i + 7, at.j - 4.5, 0, 14, 7.5, H - 16, { mat: fin, top: '#dcc89a' });
        const skin = stone('#cbb385', 2.5, 1.8, 8);
        turned(t, at.i, at.j, 0, H, (z) => (z < 44 ? 10.4 : 10.1 + (z % 5 < 2.6 ? 0.35 : 0)), (az, z) => {
          const u = az * 65;
          for (const [a, b] of [[0.28, 34], [0.16, 58], [0.36, 72], [0.22, 92]]) if (Math.abs(az - a) < 0.011 && Math.abs(z - b) < 4) return '#33281e';
          if (Math.abs(az - 0.25) < 0.03 && z < 13 + Math.sqrt(Math.max(0, 1 - ((az - 0.25) / 0.03) ** 2)) * 3) return Math.abs(az - 0.25) > 0.024 ? '#e0cf9f' : '#4a3626';
          if (z > 44 && z % 5 >= 2.6) return shade(skin(u, z) ?? lime, 0.78);
          return skin(u, z);
        }, '#d4bf90');
        for (let k = 0; k < 26; k++) {
          const a = k * 0.2417;
          const q = t.q(at.i + Math.cos(a) * 9.6, at.j + Math.sin(a) * 9.6, H);
          px(t.ctx, q.x - 1.25, q.y - 4, 2, 4, Math.sin(a) + Math.cos(a) < 0 ? '#a8936a' : Math.cos(a) > Math.sin(a) ? '#dcc89a' : '#bda678');
        }
      });
      L.add(168, () => {
        house(t, 92, 66, 24, 9, 19, '#dccba4', { mat: stone('#dccba4', 3, 1.8, 5), win: { du: 30, w: 0.1, h: 0.1 } });
        const rug = (c: string, d: string): Mat => (u, z) => {
          const e = Math.min(u, 4.2 - u, z / 2.45, (13 - z) / 2.45);
          const m = Math.abs(u - 2.1) / 1.2 + Math.abs(z - 6.5) / 5;
          return e < 0.25 ? '#e9dcc0' : e < 0.7 ? ((Math.floor(u * 3) + Math.floor(z)) % 2 ? d : c) : m < 0.4 ? '#e2b04a' : m < 0.75 ? d : m < 0.9 ? '#e9dcc0' : c;
        };
        for (let n = 0; n < 4; n++) wallY(t, 93.5 + n * 5.6, 75.1, 3, 4.2, 13, rug(['#a0302a', '#2c4278', '#7d2844', '#a0302a'][n], ['#2c4278', '#a0302a', '#d99a3c', '#3f6a4c'][n]), 0.95);
      });
      L.run();
    });
    const q = s.q(at.i, at.j, H);
    flag(ctx, q.x, q.y, 27, ['#19a7d4', '#d8323c', '#4a9a3c'], f);
    crowd(s, 28, 64, 60, 17, 15, 4, 0, f);
  }, 2, 2);
}

/** Ali or Nino: a steel figure built of spaced plates, feet at (x, y). */
function plateFigure(ctx: C2, x: number, y: number, h: number, woman: boolean, turn: number) {
  for (let z = 0; z < h; z += 2.5) {
    const t = z / h;
    const w = t > 0.88 ? 4 * Math.sqrt(Math.max(0.06, 1 - ((t - 0.94) / 0.065) ** 2))
      : t > 0.84 ? 1.9
        : woman ? (t < 0.5 ? 10.5 - t * 11 : t < 0.6 ? 5 : t < 0.8 ? 5 + Math.sin((t - 0.6) * 15.7) * 2.6 : 5.4)
          : t < 0.46 ? 4.6 + t * 2.4 : t < 0.58 ? 5.6 : t < 0.8 ? 5.6 + (t - 0.58) * 15 : 7.5;
    const ox = Math.sin(t * 3 + turn) * 1.4;
    const cy = y - z;
    ell(ctx, x + ox, cy + 0.75, w, w * 0.36 + 0.4, '#5c6c7a');
    ell(ctx, x + ox, cy, w, w * 0.36 + 0.4, '#8fa3b2');
    ell(ctx, x + ox + w * 0.25, cy - 0.25, w * 0.66, w * 0.22 + 0.2, '#c3d2dc');
    if (t > 0.5 && t < 0.79) for (const d of [-1, 1]) {
      const a = w + 1.4 + (0.79 - t) * 3;
      ell(ctx, x + ox + d * a, cy + 0.5, 1.4, 0.9, d > 0 ? '#a9bac6' : '#6f808e');
    }
  }
}
export function aliNino(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    ground(s, water('#2c6f98', f % 2), 0, 0, RA, 18);
    s.still((t) => {
      // Batumi seafront: the Alphabetic Tower with its two DNA bands of Georgian letters, palms, shingle beach
      const peb = earth('#a8a296', 5);
      const deck = paving('#d8d0c0', 3);
      const lawn = grass('#6a9a4e', 3);
      ground(t, (i, j) => (j < 17 + vn(i * 0.2, 1) * 2 ? null : j < 25 ? peb(i, j) : j < 26 ? '#b8b0a0' : (j < 31 && i % 16 > 3) ? lawn(i, j) : (i * i * 0 + hyp(i - 56, j - 50) % 6 < 0.4) ? '#b9ae9a' : deck(i, j)));
      for (let i = 4; i < RA; i += 16) if (Math.abs(i - 104) > 5) {
        const q = t.q(i, 28.5);
        palm(t.ctx, q.x, q.y, 21, i % 3 ? 3 : -3, '#4a8c42');
      }
      const q = t.q(104, 32);
      const lat = (back: boolean) => {
        for (let z = 6; z < 172; z += 0.5) for (const o of [0, Math.PI]) {
          const a = z * 0.062 + o;
          if (Math.sin(a) > 0 === back) continue;
          const x = q.x + Math.cos(a) * 13;
          const y = q.y - z + Math.sin(a) * 6;
          px(t.ctx, x - 1.5, y, 3, 3.5, back ? '#8a939b' : '#dfe5e9');
          if (!back && Math.floor(z * 2) % 11 < 5) px(t.ctx, x - 0.75, y + 1, 1.5, 1.5, h2(Math.floor(z / 5), 3) % 3 ? '#c23a34' : '#d99a2c');
        }
      };
      turned(t, 104, 32, 0, 7, () => 7, windowed(flat('#dfe3e6'), 44, 7, { du: 2, w: 1.4, h: 4, z0: 1.5, frame: null }) as (a: number, z: number) => string | null, '#c8cdd2');
      lat(true);
      for (let z = 5; z < 172; z += 0.5) {
        px(t.ctx, q.x - 5, q.y - z, 0.75, 0.5, '#8d979f');
        px(t.ctx, q.x + 4.5, q.y - z, 0.75, 0.5, '#e4e9ec');
        const u = ((z % 16) / 16) * 9.5;
        px(t.ctx, q.x - 5 + u, q.y - z, 0.75, 0.5, '#aab4bb');
        px(t.ctx, q.x + 4.5 - u, q.y - z, 0.75, 0.5, '#c6ced3');
        px(t.ctx, q.x - 1.25, q.y - z, 2.5, 0.5, '#7f8b95');
        if (z % 16 === 0) px(t.ctx, q.x - 5, q.y - z, 10, 0.75, '#dfe5e9');
      }
      lat(false);
      turned(t, 104, 32, 168, 19, (z) => 5 * Math.sqrt(Math.max(0.02, 1 - ((z - 9.5) / 9.8) ** 2)), (az, z) => ((az * 16) % 1 < 0.12 || z % 4.6 < 0.6 ? '#b9c3ca' : z > 8 && z < 13 ? '#5f7f98' : '#a8c4d4'));
      const c = t.q(56, 50);
      turned(t, 56, 50, 0, 2.5, () => 13, '#9aa0a4', '#b9bec1');
      ell(t.ctx, c.x, c.y - 2.5, 30, 14, '#8d9498');
      ell(t.ctx, c.x, c.y - 2.5, 28.5, 13.2, '#aeb4b7');
      for (const j of [66, 76]) for (let i = 10; i < 120; i += 22) block(t, i, j, 0, 6, 1.8, 2.6, { mat: planks('#a5794e', 1) });
    });
    // the two figures glide toward each other, pass through one another and part (8-frame cycle)
    const ph = Math.sin((f / 8) * Math.PI * 2);
    const c = s.q(56, 50, 2.5);
    const sep = Math.round(26 * ph);
    const a = () => plateFigure(ctx, c.x - sep, c.y - 3 + Math.cos((f / 8) * Math.PI * 2) * 3, 100, false, f * 0.8);
    const n = () => plateFigure(ctx, c.x + sep, c.y - 3 - Math.cos((f / 8) * Math.PI * 2) * 3, 92, true, f * 0.8 + 2);
    if (Math.cos((f / 8) * Math.PI * 2) > 0) (n(), a());
    else (a(), n());
    crowd(s, 20, 65, 80, 16, 15, 5);
  }, 8, 3);
}

/** Svan defence tower: battered rubble shaft, arched machicolation crown and slate gable. */
function svanTower(s: Sc, i: number, j: number, h: number, z = 0) {
  const m = stone('#9d9484', 2.5, 1.1, (i + j) | 0);
  const slit = (seed: number): Mat => (u, v) => ([0.42, 0.66].some((t) => Math.abs(v - h * t) < 2.4 && Math.abs(u - 4 + (seed % 2)) < 0.45) ? '#2b2620' : m(u, v));
  taper(s, i, j, z, 8, 8, h, 0.9, slit(1), '#8a8172', slit(2));
  const crown: Mat = (u, v) => (v < 4 && u % 2 < 1.3 && v < 1.6 + Math.sqrt(Math.max(0, 1 - ((u % 2) / 0.65 - 1) ** 2)) * 2.4 ? '#3d362e' : v > 6 && v < 9.5 && u % 3 > 1 && u % 3 < 1.9 ? '#2b2620' : m(u, v));
  block(s, i + 0.3, j + 0.3, z + h - 1, 7.4, 7.4, 11, { mat: crown, top: '#6a635a' });
  gableX(s, i + 0.3, j + 0.3, z + h + 10, 7.4, 7.4, 6, shingles('#5f5a54', i | 0), m, 0.5);
}
export function svan(): LandmarkSprite {
  return scene((s) => {
    const { ctx } = s;
    // Ushguli, Svaneti: medieval towers under Shkhara's five-kilometre ice wall
    const M = massif([{ i: 22, j: 0, h: 168, r: 38, p: 0.95, spurs: 7, cut: 0.25 }, { i: 48, j: 0, h: 150, r: 32, spurs: 7, cut: 0.25 }, { i: 4, j: 4, h: 140, r: 34 }, { i: 74, j: 0, h: 122, r: 28 }, { i: 100, j: 0, h: 88, r: 24 }, { i: 0, j: 34, h: 58, r: 20 }], 9, 0.24);
    const wall = relief((i, j) => (j > 50 ? 0 : M(i, j) * ramp(36, 16, j)));
    const G = relief((i, j) => (j > 50 ? 0 : M(i, j) * ramp(36, 16, j - Math.max(0, 14 - i))) + fbm(i * 0.06, j * 0.06, 3) * 9 * ramp(80, 40, j) + 11 * Math.exp(-(((i - 20) / 11) ** 2) - ((j - 36) / 9) ** 2));
    const al = alpineSoil('#747b86', 34, '#6f8f48', 26);
    const mead = grass('#7da04c', 3);
    const dirt = earth('#a8946e', 4);
    const river = (i: number, j: number) => Math.abs(j - 76 - Math.sin(i * 0.08) * 3);
    const path = (i: number, j: number) => Math.abs(i - 58 - Math.sin(j * 0.12) * 5);
    const w = water('#7fa3a8', 0);
    land(s, G, (i, j, z, st) => (wall.h(i, j) > 5 ? al(i, j, z, st) : river(i, j) < 2 ? w(i, j) : river(i, j) < 3.4 ? '#a8a294' : path(i, j) < 1.8 ? dirt(i, j) : mead(i, j)));
    const z = (i: number, j: number) => G.h(i, j);
    const L = layer();
    L.add(54, () => {
      const m = stone('#a89c86', 2.5, 1.2, 3);
      const k = z(20, 36);
      block(s, 14, 32, k - 2, 11, 8, 13, { mat: inlay(m, 4.5, 6.4, 0, 8, '#33291f', 'round') });
      gableX(s, 14, 32, k + 11, 11, 8, 6, shingles('#6a625a'), m);
      const c = s.q(24, 36, k + 17);
      cross(ctx, c.x, c.y, 4);
    });
    L.add(62, () => svanTower(s, 27, 27, 38, z(31, 31) - 1));
    for (const [i, j, h] of [[48, 26, 62], [66, 30, 72], [43, 46, 58], [84, 25, 66], [96, 44, 62], [70, 53, 54], [111, 30, 58]]) L.add(i + j + 8, () => svanTower(s, i, j, h, z(i + 4, j + 4) - 1));
    for (const [i, j, a, b, n] of [[54, 38, 13, 9, 1], [76, 38, 12, 11, 2], [38, 60, 16, 10, 3], [95, 60, 14, 10, 4], [112, 45, 13, 11, 5], [82, 64, 13, 9, 6], [104, 22, 11, 9, 7], [57, 26, 9, 8, 8]]) L.add(i + j + a / 2 + 4, () => {
      const m = stone(pick(['#a0957f', '#94897a', '#aa9d86'], n), 2.5, 1.2, n);
      house(s, i, j, a, b, 14, '#a0957f', { mat: m, z: z(i + a / 2, j + b / 2) - 1, roof: n % 3 ? shingles('#67605a', n) : seams2('#8d8f90'), rh: 6, door: '#5a4430', win: { du: 5, w: 1.1, h: 3.5, z0: 6, frame: '#6a5a48' } });
    });
    for (let k = 0; k < 9; k++) {
      const i = 6 + (h2(k, 7) % 116);
      L.add(i + 73, () => {
        const q = s.q(i, 73, z(i, 73));
        k % 3 ? bush(ctx, q.x, q.y, 3, '#5f8a42') : rock(ctx, q.x, q.y, 4, 4, '#9a948a');
      });
    }
    for (let k = 0; k < 6; k++) L.add(200, () => {
      const i = 14 + k * 15 + (h2(k, 2) % 6);
      const j = 68 + (h2(k, 3) % 4);
      const q = s.q(i, j, z(i, j));
      beast(ctx, q.x, q.y, 'cow', k % 2 ? 1 : -1);
    });
    fence(s, 34, 72, 54, 72, z(44, 72), 3, '#8f7a5c', 3);
    L.run();
    crowd(s, 54, 48, 9, 18, 4, 3, z);
  });
}
const seams2 = (c: string): Mat => (u, z) => (u % 1.6 < 0.3 ? shade(c, 0.86) : vn(u, z * 0.2, 4) > 0.7 ? '#a5785a' : c);

export function tatev(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const edge = (i: number) => 47 + (fbm(i * 0.07, 2, 5) - 0.5) * 9;
    const G = s.once(() => relief((i, j) => {
      const d = j - edge(i);
      const cliff = 64 * ramp(3.5, -0.5, d) ** 0.8 + (d < -2 ? fbm(i * 0.06, j * 0.06, 3) * 4 * ramp(-2, -30, d) : 0);
      const slope = d < 22 ? 34 * (1 - Math.max(0, d) / 22) ** 1.2 * (0.7 + fbm(i * 0.12, j * 0.12, 4) * 0.7) : 0;
      return Math.max(cliff, slope, j > 76 ? 24 * ramp(76, 84, j) * fbm(i * 0.08, j * 0.1, 8) : 0);
    }));
    const riv = (i: number, j: number) => Math.abs(j - 73 - Math.sin(i * 0.1) * 3);
    const stream = water('#5f98a0', f);
    tide(s, (i, j) => (riv(i, j) < 2.2 ? 0 : NaN), (_, i, j) => stream(i, j), 0, 66, RA, 80);
    s.still((t) => {
      const basalt = (() => {
        const st = strata(['#766c62', '#86796c', '#6a6058', '#92867a'], 12);
        return (i: number, j: number, z: number, k: number) => (Math.floor((i - j) * 1.1) % 3 === 0 && z > 24 && vn((i - j) * 0.2, 2, 6) > 0.4 ? '#574e47' : st(i, j, z, k));
      })();
      const mead = grass('#86a052', 3);
      const wood = ['#345f38', '#3f6f3e', '#4b7d46', '#568a4c'];
      land(t, G, (i, j, z, st) => (riv(i, j) < 2 && z < 2 ? null : (i > 127.4 || j > 83.4) && z < G.h(i, j) - 1.5 ? basalt(i, j, z, 1) : (st > 1.7 && z > 16) || (st === 9 && j < edge(i)) ? basalt(i, j, z, st) : j < 42 || (j < 52.1 && j < edge(i) + 0.5) ? mead(i, j) : wood[(fbm(i * 0.5, j * 0.5, 4, 2) * 4) | 0]));
      const L = layer();
      for (let k = 0; k < 210; k++) {
        const i = (h2(k, 1) % 504) / 4;
        const j = 48 + (h2(k, 2) % 140) / 4;
        const z = G.h(i, j);
        if (z > 40 || riv(i, j) < 3.4 || !G.see(i, j)) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, z);
          tree(t.ctx, q.x, q.y, 4.5 + (k % 4), pick(wood, h2(k, 4)));
        });
      }
      L.run();
      // the fortified monastery on the brink: Saints Paul and Peter (906), its umbrella dome, the bell tower gate
      const c = '#a3917c';
      const ash = stone(c, 3.5, 2, 4);
      const wallM = rubble('#8d7f6e', 1.4, 5);
      const Z = 65;
      const arcade: Mat = (u, z) => (u % 6 < 0.35 && z < 22 ? shade(c, 0.8) : ash(u, z));
      const roof = shingles('#8a6f5c', 3);
      block(t, 28, 5, Z, 74, 2.4, 14, { mat: wallM, top: '#a59a88' });
      block(t, 28, 7, Z, 2.4, 30, 14, { mat: wallM, top: '#a59a88' });
      house(t, 33, 9, 14, 9, 15, '#97897a', { mat: wallM, z: Z, roof, rh: 5 });
      block(t, 50, 14, Z, 28, 16, 27, { mat: windowed(arcade, 28, 27, { du: 7, w: 1.1, h: 8, z0: 9, dz: 40, arch: true, frame: shade(c, 1.12), glass: '#2f2924' }), matX: windowed(arcade, 16, 27, { du: 8, w: 1.1, h: 9, z0: 9, dz: 40, arch: true, frame: shade(c, 1.12), glass: '#2f2924' }), cornice: shade(c, 1.08) });
      gableX(t, 50, 14, Z + 27, 28, 16, 10, roof, ash, 0.8);
      const drum: (az: number, z: number) => string | null = (az, z) => (z > 4 && z < 15 && (az * 12) % 1 > 0.36 && (az * 12) % 1 < 0.62 ? '#2f2924' : z > 16 ? shade(c, 1.12) : (az * 12) % 1 < 0.12 ? shade(c, 0.8) : ash(az * 40, z));
      block(t, 58, 17, Z + 27, 10, 10, 9, { mat: ash, cornice: shade(c, 1.08), top: '#8a6f5c' });
      turned(t, 63, 22, Z + 35, 21, () => 4, drum);
      spire(t, 63, 22, Z + 56, 4.7, 25, '#8a6f5c');
      const d = t.q(63, 22, Z + 80);
      cross(t.ctx, d.x, d.y + 1, 6);
      block(t, 84, 22, Z, 9, 9, 24, { mat: recess(ash, 2, 7, 0, 13, 5, { back: '#3a3028', side: ash }, 'round'), cornice: shade(c, 1.08) });
      for (const [a, b] of [[84.8, 22.8], [92.2, 22.8], [84.8, 30.2], [92.2, 30.2]]) column(t, a, b, Z + 24, 0.7, 11, c, 6);
      spire(t, 88.5, 26.5, Z + 35, 5.2, 20, '#8a6f5c');
      const b = t.q(88.5, 26.5, Z + 54);
      cross(t.ctx, b.x, b.y + 1, 5);
      block(t, 99.6, 7, Z, 2.4, 32, 14, { mat: wallM, top: '#a59a88' });
      block(t, 28, 36.6, Z, 74, 2.4, 13, { mat: inlay(wallM, 35, 38, 0, 9, planks('#5a4430', 0.5), 'round'), top: '#a59a88' });
      turned(t, 30, 38, Z, 18, () => 3.4, (az, z) => wallM(az * 21, z), '#a59a88');
      turned(t, 101, 38, Z, 18, () => 3.4, (az, z) => wallM(az * 21, z), '#a59a88');
      const m = t.q(64, 41, G.h(64, 41));
      person(t.ctx, m.x, m.y, '#25232a', '#e0b48a', '#25232a');
      crowd(t, 70, 40, 26, 4, 5, 3, (i, j) => G.h(i, j));
      const p = t.q(118, 26, G.h(118, 26));
      block(t, 112, 20, G.h(116, 24) - 1, 12, 9, 14, { mat: windowed(flat('#c9c4ba'), 12, 14, { du: 1.6, w: 1.3, h: 9, z0: 2, frame: null, glass: '#4f6478' }), top: '#8d9296', cornice: '#b0382e' });
      px(t.ctx, p.x, p.y - 2, 0.5, 0.5, '#b0382e');
    });
    // Wings of Tatev: the ropeway leaves the station, clears the gorge and hangs on a lattice pylon by the river
    const a = s.q(9, 78, 118);
    const b = s.q(113, 28, G.h(116, 24) + 12);
    const foot = 118 - G.h(9, 78);
    for (const d of [-1, 1]) line(ctx, a.x + d, a.y, a.x + d * 4, a.y + foot, d < 0 ? '#6d757b' : '#a4acb0', 1);
    for (let y = 4; y < foot - 8; y += 9) for (const d of [-1, 1]) line(ctx, a.x + d * (1 + (3 * y) / foot), a.y + y, a.x - d * (1 + (3 * (y + 8)) / foot), a.y + y + 8, '#848c92', 0.5);
    px(ctx, a.x - 6, a.y - 1, 12, 2, '#c0392b');
    cable(ctx, a.x, a.y, b.x, b.y, 12);
    cable(ctx, a.x, a.y + 3, b.x, b.y + 3, 12, '#565c62');
    const t = 0.3 + pace(f, 4) * 0.05;
    gondola(ctx, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t + 12 * 4 * t * (1 - t), '#c0392b', 1.3);
  }, 4, 2);
}

export function cascade(): LandmarkSprite {
  return scene((s) => {
    const { f } = s;
    const T = 5;
    s.still((t) => {
      // Yerevan Cascade: limestone terraces climbing the hill, sculpture garden below, Ararat over the city
      const M = massif([{ i: 6, j: 2, h: 200, r: 44, p: 1.05, spurs: 9, cut: 0.16 }, { i: 58, j: 0, h: 124, r: 27, p: 1.12, spurs: 8, cut: 0.14 }], 5, 0.12);
      const rise = relief((i, j) => (j < 30 ? M(i, j) * ramp(30, 18, j) : 0));
      const G = relief((i, j) => rise.h(i, j) + (j > 60 || j < 30 ? 90 * ramp(88, 6, i) * ramp(j > 45 ? 84 : 10, j > 45 ? 62 : 28, j) * 0.8 : 0));
      const al = alpineSoil('#8d8078', 78, '#a39a6a', 20);
      const lawn = grass('#6f9a4c', 3);
      const slab = paving('#dcd2bc', 3);
      land(t, G, (i, j, z, st) => (rise.h(i, j) > 3 ? al(i, j, z, st) : i > 98 && j > 24 && j < 68 ? slab(i, j) : lawn(i, j)));
      const lime = '#e6d9be';
      const m = stone(lime, 4, 3, 4);
      const L = layer();
      for (let k = T - 1; k >= 0; k--) {
        const i = 100 - (k + 1) * 18;
        const z = (k + 1) * 23;
        // each landing: arched niches either side of the stair, planters and a pool on top
        const niche = (o: number): Mat => (u, v) => (v < z - 23 ? m(u, v) : recess(m, o + 2, o + 8, z - 19, z - 4, 2.2, { back: k % 2 ? '#6f8290' : '#a8987c', side: m, floor: '#cfc2a4' }, 'round')(u, v));
        const face: Mat = (u, v) => {
          if (u > 12 && u < 22) return m(u, v);
          return (u < 17 ? niche(1.2) : niche(22.6))(u, v);
        };
        const side: Mat = (u, v) => (v > z - 2 ? shade(lime, 1.05) : v < z - 2 && v > z - 4 ? shade(lime, 0.7) : u > 3 && u < 15 && v < z - 7 && u % 4 < 0.6 ? shade(lime, 0.82) : v < z - 23 && u % 9 < 0.8 ? shade(lime, 1.06) : u % 9 < 1.1 && v < z - 23 ? shade(lime, 0.74) : vn(u * 0.35 + k * 9, v * 0.05, 5) * 40 > v + 6 ? '#7f9a5c' : m(u, v));
        block(t, i, 28, 0, 18, 34, z, { mat: side, matX: face, top: (u, v) => (Math.abs(v - 17) < 5 ? '#efe6d0' : slab(u, v)) });
        // the flight coming down onto this landing from the one above
        if (k < T - 1) stairs(t, i, 40, z, 5.5, 10, 23, 9, '#e0d2b2');
        for (const j of [30, 51]) block(t, i + 3, j, z, 12, 8.5, 2.5, { mat: m, top: (u, v) => (h2(Math.floor(u * 2), Math.floor(v * 2), k) % 5 === 0 ? pick(['#d9534a', '#e8c04a', '#f1ece0', '#c96aa0'], h2(Math.floor(u * 2), Math.floor(v * 2), 9)) : lawn(u, v)) });
      }
      L.run();
      stairs(t, 100, 40, 0, 5.5, 10, 23, 9, '#e0d2b2');
      for (let k = 0; k < 24; k++) {
        if (k >= 12 && k < 21) continue;
        const q0 = [8 + (k % 12) * 8, k < 12 ? 68 + (h2(k, 2) % 12) : 22 - (h2(k, 2) % 4)];
        const q = t.q(q0[0], q0[1], G.h(q0[0], q0[1]));
        k % 3 ? tree(t.ctx, q.x, q.y, 6, '#4f8040', k % 2 ? 'tall' : 'round') : pine(t.ctx, q.x, q.y, 14, '#3a6444');
      }
      // Botero's black cat, his smoking woman, and a bronze figure
      block(t, 107, 42, 0, 9, 7, 4, { mat: stone('#b8b0a0', 2), top: '#c9c2b2' });
      const c = t.q(111.5, 45.5, 4);
      furry(t.ctx, c.x, c.y, 'cat', [[-6, 11, 9.5], [4, 11, 9], [9, 19, 7, 3], [-13, 14, 3], [-14, 20, 2.4], [6, 25, 2], [12, 25, 2]], [[-10, 5, 7], [6, 5, 7]], '#34353a');
      block(t, 112, 28, 0, 12, 6, 3, { mat: stone('#b8b0a0', 2), top: '#c9c2b2' });
      const w = t.q(118, 31, 3);
      furry(t.ctx, w.x, w.y, 'woman', [[-14, 6, 5], [-6, 7, 6.5], [3, 8, 7], [10, 13, 5.5, 2], [13, 20, 4, 3], [-20, 7, 3.4]], [], '#5a4636');
      const g = t.q(118, 62);
      block(t, 116, 60, 0, 4, 4, 4, { mat: stone('#b8b0a0', 2) });
      furry(t.ctx, g.x, g.y - 4, 'bronze', [[0, 12, 5], [0, 20, 5.6], [0, 28, 4.4], [0, 36, 3.4]], [[-4, 3, 12], [1, 3, 12]], '#9a7446');
      for (const j of [27, 66]) for (const i of [103, 114, 124]) {
        const q = t.q(i, j);
        bush(t.ctx, q.x, q.y, 3.5, '#4f8a44');
      }
    });
    for (let k = T - 1; k >= 0; k--) for (const j of [44.9]) basin(s, 100 - (k + 1) * 18 + 9, j, 3.6, f + k, { z: (k + 1) * 23, jet: 8, rim: 2, c: '#e0d4ba' });
    crowd(s, 103, 30, 22, 34, 15, 6, 0, f);
  }, 2, 2);
}
