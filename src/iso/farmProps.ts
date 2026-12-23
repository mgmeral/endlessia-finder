/** Isometric props for the farm: buildings, tractor, hay and livestock. */
import type { IsoItem } from '../../shared/world/iso/types';
import { h2, px, shade } from './raster';
import { ZS, cells, creature, grit, noise, pick, propMaker, wood, type Hit, type Kit, type KitSprite, type V3 } from './scenery-kit';

type FarmSprite = KitSprite;
const prop = propMaker(140, 12);
/** Livestock stands over the edge of its small footprint. */
const beast = propMaker(140, 24, 10);

/** Tractor pointing +X: ribbed tyres, grille, glazed cab with the farmer, a mounted plough behind. */
function tractor(it: IsoItem): FarmSprite {
  const col = String(it.p.c ?? '#c0392b');
  return propMaker(140, 30)(18, 10, (k, f) => {
    const z = f % 2 ? 0.4 : 0;
    // tyre with chunky lugs, turning between the frames
    const wheel = (i: number, j: number, r: number, w: number) => k.wheel('j', i, j, r * ZS, r, w, (h) => {
      if (h.f === 0) {
        const d = Math.hypot(h.u, h.v) / r;
        const an = Math.atan2(h.v, h.u) + f * 0.35;
        if (d > 0.9) return (an * r * 1.6 + 20) % 1 < 0.45 ? '#3a4045' : '#1d2124';
        if (d > 0.62) return '#2a2e32';
        if (d > 0.54) return '#c98f1f';
        return d < 0.16 ? '#8b979d' : (an * 0.955 + 6) % 1 < 0.2 && d < 0.44 && d > 0.24 ? '#7a5512' : '#e8b53a';
      }
      return ((h.u + f * 0.35) * r * 1.6 + Math.abs(h.v - w / 2) * 0.8 + 20) % 1 < 0.45 ? '#3f464b' : '#1d2124';
    });
    wheel(4.4, 1, 3.4, 2);
    wheel(14.8, 1.4, 2, 1.3);
    k.box(3, 3, 6 + z, 13.4, 4, 4, '#3a4147');
    k.rod([4.4, 1, 8.4], [4.4, 9, 8.4], 0.6, '#30363b');
    k.rod([14.8, 1.4, 5], [14.8, 8.6, 5], 0.4, '#30363b');
    // bonnet with louvres, grille and lamps
    k.loft('i', 5, [[8, 2, 9 + z, 19.4 + z, 0.4], [15.6, 1.9, 9 + z, 18.4 + z, 0.35], [17, 1.6, 9.4 + z, 16.6 + z, 0.3]], (h) => {
      if (h.i > 16.7) return (h.j * 3) % 1 < 0.4 ? '#59646b' : '#1d2124';
      if (h.nj > 0.5 && h.i > 10 && h.i < 14.6 && h.z > 12 + z && h.z < 15.4 + z) return (h.i * 2) % 1 < 0.45 ? '#23272b' : shade(col, 0.9);
      return h.nj > 0.4 && h.z > 15.8 + z && h.z < 16.6 + z ? '#f4efe2' : col;
    }, { gloss: true });
    for (const j of [3.7, 6.3]) k.ell(17.1, j, 15 + z, 0.3, 0.55, 1.2, '!#fff3c0');
    k.rod([12.4, 3.6, 18 + z], [12.4, 3.6, 28 + z], 0.32, '#474f56');
    for (let n = 0; n < 4; n++) k.ell(12.2 - n * 0.7 - f * 0.3, 3.4, 30 + z + n * 2.4, 0.4 + n * 0.16, 0.4 + n * 0.16, 1 + n * 0.4, '#b9bcbb', { alpha: 0.5 - n * 0.1 });
    // cab: floor, seat, farmer, posts, glass, roof
    k.box(2, 1.8, 9 + z, 6.4, 6.4, 2.4, shade(col, 0.8));
    k.box(2.4, 3.4, 11 + z, 1, 3.2, 8, '#23272b', { soft: 0.4 });
    k.ell(4, 5, 16 + z, 1.1, 1.3, 4.6, (h) => (h.nz < 0.6 && Math.abs(h.v) > 0.35 && Math.abs(h.v) < 0.6 ? '#2f5f9a' : '#d9d2c0'));
    k.ell(4.2, 5, 22.4 + z, 0.85, 0.85, 2.1, '#e6b48c');
    k.tube(4.2, 5, 23.2 + z, 1.5, 0.6, '#d9b56c');
    k.tube(4.2, 5, 23.8 + z, 0.8, 1.7, '#d9b56c');
    k.rod([4.4, 6, 17 + z], [6.8, 5.6, 16 + z], 0.3, '#d9d2c0');
    k.tube(7, 5, 16 + z, 0.95, 0.5, '#23272b');
    const roofZ = 28 + z;
    for (const [i, j] of [[2.2, 2], [2.2, 7.8], [7.8, 2], [7.8, 7.8]]) k.rod([i, j, 11 + z], [i, j, roofZ], 0.26, '#30363b');
    const g = { alpha: 0.22 };
    k.quad([2.2, 7.9, 13 + z], [7.8, 7.9, 13 + z], [7.8, 7.9, roofZ], [2.2, 7.9, roofZ], (h) => ((h.u + h.v * 0.6) % 0.8 < 0.12 ? '#ffffff' : '#bfe3ef'), g);
    k.quad([7.9, 2, 15 + z], [7.9, 7.8, 15 + z], [7.9, 7.8, roofZ], [7.9, 2, roofZ], '#bfe3ef', g);
    k.box(1.4, 1.2, roofZ, 7.4, 7.6, 1.8, shade(col, 1.05), { soft: 0.6 });
    k.ell(2.4, 7.4, roofZ + 2.6, 0.5, 0.5, 1.2, f ? '!#ffb13b' : '#c9792a');
    wheel(4.4, 9.2, 3.4, 2);
    wheel(14.8, 8.8, 2, 1.3);
    k.skin(10, 3, (u, v) => { const an = 0.5 + u * 2.3; return [4.4 + Math.cos(an) * 3.9, 7.8 + v * 2.6, 8.4 + Math.sin(an) * 3.9 * ZS + z]; }, shade(col, 1.02));
    // three-furrow plough on its linkage
    k.rod([2, 4, 8], [-2, 4, 7], 0.3, '#59646b');
    k.rod([2, 6, 8], [-2, 6, 7], 0.3, '#59646b');
    k.rod([-1.6, 1, 7], [-10.4, 9, 7], 0.5, '#2f6fb5');
    for (let n = 0; n < 3; n++) {
      const i = -3.4 - n * 3;
      const j = 2.6 + n * 2.7;
      k.rod([i, j, 7], [i - 0.6, j, 2], 0.32, '#2f6fb5');
      k.skin(6, 6, (u, v) => [i - 1.6 + u * 2.6, j + 0.2 + v * v * 1 + u * 0.5, 0.2 + v * 4.2], '#c3ccd0', { gloss: true });
      k.ell(i - 0.4, j + 1.6, 0, 1.4, 0.9, 1.6, grit('#6d4a30', 0.14, 3));
    }
  }, 2, 4);
}
/** Straw: a round bale showing its spiral, or two stacked square ones with twine. */
function hayBale(it: IsoItem): FarmSprite {
  const straw = (h: Hit) => pick(['#d9b04f', '#e8c56a', '#c99c3c', '#f0d484', '#d9b04f'], h2(Math.floor(h.u * (h.f === 0 ? 3 : 1.4)), Math.floor(h.v * 2.2), h.f));
  return prop(8, 8, (k) => {
    if (it.p.round) {
      k.wheel('i', 4, 4, 3.5 * ZS, 3.6, 7, (h) => {
        if (h.f === 0) { const d = Math.hypot(h.u, h.v); return (d * 1.5 + Math.atan2(h.v, h.u) / 6.283 + 2) % 1 < 0.26 ? '#a87f2c' : pick(['#d9b04f', '#e8c56a', '#c99c3c'], h2(Math.floor(h.u * 3), Math.floor(h.v * 3))); }
        return h.v % 1.4 < 0.12 ? '#f4ecd2' : pick(['#d9b04f', '#e8c56a', '#c99c3c', '#f0d484'], h2(Math.floor(h.u * 26), Math.floor(h.v * 1.2)));
      });
    } else {
      const bale = (i: number, j: number, z: number, a: number, b: number) => k.box(i, j, z, a, b, 8.4, (h) => {
        const x = h.f === 2 ? h.u / a : h.f === 1 ? -1 : h.u / a;
        return Math.abs(x - 0.27) < 0.02 || Math.abs(x - 0.73) < 0.02 ? '#c8452f' : straw(h);
      }, { soft: 0.4 });
      bale(0, 0.2, 0, 8, 3.7);
      bale(0, 4.1, 0, 8, 3.7);
      bale(0.6, 1.8, 8.2, 7, 4);
    }
    for (let n = 0; n < 34; n++) {
      const hv = h2(n, 9);
      const i = (hv % 100) / 11 - 0.6;
      const j = 7.4 + ((hv >> 8) % 20) / 10;
      k.wire([i, j, 0], [i + ((hv >> 12) % 9) / 7 - 0.5, j + ((hv >> 15) % 7) / 8, 0.4], pick(['#e8c56a', '#c99c3c'], n), 1);
    }
  });
}
/** Scarecrow: patched coat on a cross pole, straw at the cuffs, sack head and a felt hat. */
function scarecrow(): FarmSprite {
  return propMaker(140, 20)(4, 4, (k, f) => {
    const s = f ? 0.5 : -0.2;
    k.rod([2, 2, 0], [2, 2, 32], 0.36, '#7a5233');
    const arm = (d: number, dz: number): V3 => [2 + d * 3, 2 - d * 3, 25 + dz];
    k.rod(arm(-1.2, -s), arm(1.2, s), 0.28, '#7a5233');
    const coat = (h: Hit) => (h2(Math.floor(h.i * 1.1), Math.floor(h.z / 4), 2) % 7 === 0 ? '#c9803a' : (h.i - h.j + 40) % 1.2 < 0.25 || h.z % 3 < 0.6 ? '#7d2f28' : '#a5423a');
    for (const d of [-1, 1]) {
      k.rod([2, 2, 25], arm(d, d * s), 1, coat, 0.75);
      for (let n = 0; n < 9; n++) { const p = arm(d, d * s); k.wire(p, [p[0] + d * (0.8 + (n % 3) * 0.3), p[1] - d * (0.8 + (n % 4) * 0.2), p[2] - 3 + n * 0.8], n % 2 ? '#e8c56a' : '#c99c3c', 1); }
    }
    k.turn(2, 2, [[10, 1.9], [17, 1.5], [25, 1.45], [27.6, 0.7]], coat);
    for (const [i, j] of [[1.4, 2.6], [2.8, 1.6]]) k.rod([i, j, 11], [i, j, 4], 0.62, '#3f5f86');
    for (let n = 0; n < 12; n++) { const i = 1.1 + (n % 6) * 0.4; k.wire([i, 3.2 - (n % 6) * 0.35, 4], [i, 3.4 - (n % 6) * 0.35, 1 + (n % 3)], '#e8c56a', 1); }
    k.ell(2, 2, 31, 1.25, 1.25, 3.2, grit('#d8bd8a', 0.1, 4));
    k.dot(2.9, 1.9, 32, 2, 2, '#23272b');
    k.dot(1.9, 2.9, 32, 2, 2, '#23272b');
    k.rod([2.9, 2.9, 31], [3.6, 3.6, 30.4], 0.26, '#e07a2c', 0.1);
    for (let n = -2; n <= 2; n++) k.dot(2.9 + n * 0.22, 2.9 - n * 0.22, 29 + Math.abs(n) * 0.35, 1, 2, '#5a3a24');
    k.tube(2, 2, 33, 2.4, 0.8, '#5b4330');
    k.tube(2, 2, 33.8, 1.35, 4.6, (h) => (h.f && h.v < 1.2 ? '#a5423a' : '#6b4f38'), { r2: 1.05 });
  }, 2, 1);
}
/** Crows wheeling overhead, wings up and down. */
function crows(): FarmSprite {
  return propMaker(140, 24)(10, 10, (k, f) => {
    for (const [n, [i, j, z]] of [[1, 5, 32], [6, 1, 40], [8, 8, 36]].entries()) {
      const up = (f + n) % 2 ? 1 : -0.35;
      const C = '#2a2f36';
      k.rod([i - 1, j, z], [i + 1, j, z + 0.6], 0.5, C, 0.42);
      k.rod([i + 1.3, j, z + 1], [i + 2, j, z + 0.7], 0.2, '#8b8f92', 0.06);
      k.quad([i - 1, j - 0.2, z], [i - 1, j + 0.2, z], [i - 2.2, j + 0.6, z - 0.4], [i - 2.2, j - 0.6, z - 0.4], C);
      for (const s of [-1, 1]) {
        const mid: V3 = [i + 0.1, j + s * 1.7, z + 0.8 + up * 3];
        k.quad([i + 0.7, j, z + 0.8], [i - 0.7, j, z + 0.6], [mid[0] - 0.8, mid[1], mid[2]], [mid[0] + 0.6, mid[1], mid[2]], '#3a414a');
        k.quad([mid[0] + 0.6, mid[1], mid[2]], [mid[0] - 0.8, mid[1], mid[2]], [i - 1.4, j + s * 3.3, z + 0.8 + up * 3.6], [i - 0.7, j + s * 3.3, z + 0.8 + up * 3.6], C);
      }
    }
  }, 2, 4, false);
}
/** Red gambrel barn: board siding, white trim, X-braced doors, hayloft and shingles. */
function barn(it: IsoItem): FarmSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    const W = 30;
    const R = '#a5352b';
    const T = '#efe9dc';
    k.box(-0.3, -0.3, 0, a + 0.6, b + 0.6, 2, grit('#9b9a93', 0.1, 1.5));
    const board = (u: number, z: number) => {
      const n = Math.floor(u / 1.1);
      if (u % 1.1 < 0.14) return shade(R, 0.68);
      const c = shade(R, 0.93 + (h2(n, 4) % 5) * 0.035);
      return z < 5 + (h2(n, 7) % 4) ? shade(c, 0.82) : h2(n, Math.floor(z / 3), 5) % 13 === 0 ? shade(c, 0.88) : c;
    };
    const door = (u: number, z: number, w: number, hh: number) => {
      // u from -w..w, z 0..hh; two leaves with an X each
      const x = Math.abs(u);
      if (x < 0.14) return '#3a1512';
      const t = x / w;
      if (x < 0.8 || x > w - 0.6 || z < 1.4 || z > hh - 1.4) return T;
      const y = z / hh;
      return Math.abs(t - y) < 0.075 || Math.abs(t - 1 + y) < 0.075 ? T : u % 0.9 < 0.12 ? shade(R, 0.6) : shade(R, 0.84);
    };
    k.box(0, 0, 2, a, b, W - 2, (h) => {
      if (h.f === 0) return R;
      if (h.f === 2) {
        const u = h.u - a / 2;
        if (Math.abs(u) < 7 && h.v < 22) return door(u, h.v, 7, 22);
        if (Math.abs(u) < 7.7 && h.v < 23.6) return T;
        for (const c of [6.4, a - 6.4]) { const x = Math.abs(h.u - c); const y = Math.abs(h.v - 14); if (x < 2.3 && y < 4.6) return x > 1.8 || y > 3.6 || x < 0.2 || y < 0.4 ? T : x + y * 0.3 < 1.4 ? '#7fa3b3' : '#3f5966'; }
        if (h.u < 0.7 || h.u > a - 0.7) return T;
      } else {
        for (const c of [7, b - 7]) { const x = Math.abs(h.u - c); const y = Math.abs(h.v - 14); if (x < 2.3 && y < 4.6) return x > 1.8 || y > 3.6 || x < 0.2 || y < 0.4 ? T : '#4b6876'; }
        if (h.u < 0.7 || h.u > b - 0.7) return T;
      }
      return board(h.u, h.v);
    });
    // gable end on +X with the loft hatch
    const prof: [number, number][] = [[0, W], [b * 0.17, W + 11], [b / 2, W + 17], [b * 0.83, W + 11], [b, W]];
    const top = (j: number) => { for (let n = 1; n < prof.length; n++) if (j <= prof[n][0]) { const [p, q] = [prof[n - 1], prof[n]]; return p[1] + ((q[1] - p[1]) * (j - p[0])) / (q[0] - p[0]); } return W; };
    k.skin(56, 10, (u, v) => [a, u * b, W + (top(u * b) - W) * v], (h) => {
      const x = h.j - b / 2;
      const z = h.z - W;
      if (Math.abs(x) < 3 && z > -1 && z < 10) return Math.abs(x) > 2.4 || z > 8.8 || z < 0 ? T : z < 3.4 + noise(h.j, 1) * 2 ? pick(['#d9b04f', '#e8c56a'], h2(Math.floor(h.j * 3), Math.floor(z))) : '#2b1a16';
      return top(h.j) - h.z < 1.6 ? T : board(h.j, 20);
    });
    k.box(a, b / 2 - 0.4, W + 13, 3, 0.8, 1.6, '#6d4a30');
    k.wire([a + 2.6, b / 2, W + 13], [a + 2.6, b / 2, W + 6], '#d9c9a0', 1);
    // shingled gambrel roof with an overhang
    const o = 1.2;
    const roof = (h: Hit) => {
      const u = h.i;
      const w = h.v * 9;
      if (h.i < -o + 0.5 || h.i > a + o - 0.5) return '#d9d2c2';
      const row = Math.floor(w);
      const c = pick(['#5d6166', '#666b70', '#54585d', '#70757a', '#5d5a58'], h2(Math.floor((u + (row % 2) * 0.7) / 1.4), row, h.f));
      return w % 1 < 0.2 ? shade(c, 0.68) : (u + (row % 2) * 0.7) % 1.4 < 0.14 ? shade(c, 0.8) : c;
    };
    const p = [[-o, W - 3], ...prof.slice(1, 4), [b + o, W - 3]] as [number, number][];
    for (let n = 0; n < 4; n++) k.quad([-o, p[n][0], p[n][1] + 1], [a + o, p[n][0], p[n][1] + 1], [a + o, p[n + 1][0], p[n + 1][1] + 1], [-o, p[n + 1][0], p[n + 1][1] + 1], roof);
    k.rod([-o, b / 2, W + 17.8], [a + o, b / 2, W + 17.8], 0.3, '#474b50');
    // cupola with a weathervane
    const c = a * 0.36;
    k.box(c, b / 2 - 2.4, W + 14, 4.8, 4.8, 12, (h) => (h.f && h.v > 5.6 && h.v < 11 && h.u > 0.8 && h.u < 4 ? (h.v % 1.2 < 0.5 ? '#8f8a7e' : T) : T));
    for (const [q, r] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { const e = [[-0.6, -3], [5.4, -3], [5.4, 3], [-0.6, 3]]; k.quad([c + 2.4, b / 2, W + 33], [c + 2.4, b / 2, W + 33], [c + e[r][0], b / 2 + e[r][1], W + 26], [c + e[q][0], b / 2 + e[q][1], W + 26], '#5d6166'); }
    const vane = (i: number, z: number): V3 => [c + 2.4 + i, b / 2, W + z];
    k.wire(vane(0, 33), vane(0, 40), '#30363b', 1);
    k.wire(vane(-1.8, 37), vane(1.8, 37), '#30363b', 1);
    k.quad(vane(1.4, 38), vane(1.4, 38), vane(2.4, 37), vane(1.4, 36), '#30363b');
    k.rod(vane(-0.7, 41.4), vane(0.5, 41.4), 0.45, '#30363b'); // rooster
    k.rod(vane(0.5, 41.4), vane(0.8, 43.4), 0.3, '#30363b', 0.2);
    k.rod(vane(-0.7, 41.4), vane(-1.6, 43.8), 0.35, '#30363b', 0.15);
  });
}
/** Galvanised silo: corrugated rings, vertical seams, domed cap and a caged ladder. */
function silo(): FarmSprite {
  return prop(12, 12, (k) => {
    k.tube(6, 6, 0, 5.9, 3, grit('#a3a19a', 0.08, 1.5));
    k.tube(6, 6, 3, 5.4, 60, (h) => {
      if (h.f === 0) return '#c3ccd0';
      if (h.v % 10 < 0.7) return '#8b979d';
      if (Math.abs((h.u * 9 + Math.floor(h.v / 10) * 0.5) % 1) < 0.03) return '#9aa6ac';
      // rust runs down from the ring bolts
      const run = h2(Math.floor(h.u * 90), Math.floor(h.v / 10), 5);
      if (run % 9 === 0 && 10 - (h.v % 10) < 1 + (run >> 5) % 7) return '#b9a48f';
      return h.v % 2 < 0.8 ? '#b1bcc1' : '#cdd6d9';
    });
    k.turn(6, 6, [[62.4, 5.7], [64, 5.5], [69, 4], [73, 2], [75, 0.8]], (h) => ((h.u * 14) % 1 < 0.08 ? '#8b979d' : '#c3cdd1'), { gloss: true });
    k.tube(6, 6, 74.6, 0.9, 3, '#8b979d');
    const at = (d: number, r: number, z: number): V3 => { const an = 0.55 + d; return [6 + Math.cos(an) * r, 6 + Math.sin(an) * r, z]; };
    for (const d of [-0.14, 0.14]) k.rod(at(d, 5.8, 3), at(d, 5.8, 66), 0.18, '#e0e6e8');
    for (let z = 5; z < 65; z += 2.8) k.wire(at(-0.14, 5.8, z), at(0.14, 5.8, z), '#e0e6e8', 1);
    for (let z = 20; z < 66; z += 7) k.path([at(-0.2, 5.8, z), at(-0.18, 7, z), at(0, 7.5, z), at(0.18, 7, z), at(0.2, 5.8, z)], 0.13, '#a5b0b5');
    k.box(4, 10.4, 3, 4, 1.2, 9, (h) => (h.f === 2 && (h.u < 0.4 || h.u > 3.6 || h.v > 8.2) ? '#59646b' : '#8b979d'));
  });
}
/** Plank trough on trestles, full of water with the sky in it. */
function trough(): FarmSprite {
  return prop(16, 5, (k) => {
    for (const i of [1.6, 13.4]) k.box(i, 0.2, 0, 1.2, 4.6, 3, '#6d4a30');
    const w = wood('#a07850', 'i', 2.6);
    k.box(0.6, 0.6, 2.4, 14.8, 3.8, 1, w);
    k.box(0, 0, 3, 16, 0.7, 5.6, w);
    k.box(0, 0, 3, 0.7, 5, 5.6, wood('#a07850', 'j', 2.6));
    k.box(0.7, 0.7, 3, 14.6, 3.6, 4.2, (h) => (noise(h.u / 2, h.v * 1.6, 3) > 0.66 ? '#d5eef7' : noise(h.u, h.v, 5) > 0.7 ? '#4f93b5' : '#6fb0cd'), { gloss: true });
    k.box(15.3, 0, 3, 0.7, 5, 5.6, wood('#a07850', 'j', 2.6));
    k.box(0, 4.3, 3, 16, 0.7, 5.6, (h) => (h.f === 2 && (Math.abs(h.u - 2) < 0.3 || Math.abs(h.u - 14) < 0.3) ? '#59646b' : w(h)));
  });
}

// ---------------------------------------------------------------- livestock

/** Draw an animal around the middle of its 8x8 plot; odd variants face the other way. */
function herd(it: IsoItem, fps: number, draw: (c: ReturnType<typeof creature>, f: number, v: number, k: Kit) => void): FarmSprite {
  const v = Number(it.p.v ?? 0);
  return beast(8, 8, (k, f) => draw(creature(k, 4, 4, v % 2 === 1), f, v, k), 2, fps);
}
const cow = (it: IsoItem) => herd(it, 1, (c, f, v) => {
  const breed = v % 3;
  const [base, patch] = [['#f1eee6', '#2b2a2c'], ['#f1eee6', '#8a4a2b'], ['#a9693f', '#c58a5c']][breed];
  const hide = (x: number, y: number, z: number, h: Hit) => (noise(x * 0.42 + v, y * 0.4 + z * 0.13 + h.nz, 6 + v) > 0.52 ? patch : base);
  for (const [x, y] of [[-3.8, -1.1], [2.6, -1.1], [-3.4, 1.2], [3, 1.2]]) {
    c.limb([x, y * 0.9, 12], [x, y, 6], 1, 0.55, breed === 2 ? base : hide);
    c.limb([x, y, 6], [x, y, 1], 0.5, 0.52, (_x, _y, z) => (z < 1.8 ? '#3a3230' : base));
  }
  c.ball(-2.7, 0, 16, 2.6, 2, 5.6, hide);
  c.ball(0, 0, 15.6, 3.2, 2.1, 5.8, hide);
  c.ball(2.5, 0, 16.4, 2.1, 1.8, 5.4, hide);
  c.ball(-2, 0.6, 10.4, 1.2, 1, 1.9, '#eeb0a8');
  // head: grazing on the second frame
  const [hx, hz] = f ? [6.2, 7] : [5.7, 21];
  c.limb([3.6, 0, 18], [hx - 0.5, 0, hz], 1.35, 0.95, hide);
  c.limb([hx - 0.3, 0, hz + 1], f ? [hx + 0.9, 0, hz - 4.6] : [hx + 1.8, 0, hz - 3], 1.02, 0.72, (x, y, z) => (f ? (z < hz - 3.4 ? '#e9b3a8' : Math.abs(y) < 0.4 ? '#f7f4ec' : patch) : x > hx + 1.4 ? '#e9b3a8' : Math.abs(y) < 0.4 ? '#f7f4ec' : patch));
  for (const s of [-1, 1]) {
    c.limb([hx - 0.5, s * 0.8, hz + 1.8], [hx - 0.9, s * 2, hz + 1.4], 0.42, 0.2, patch);
    c.limb([hx - 0.5, s * 0.5, hz + 2.6], [hx - 0.2, s * 1, hz + 5.2], 0.24, 0.12, '#e9dfc6');
    c.dot(hx + 0.4, s * 0.95, hz + 0.6, 2, 2, '#15110f');
  }
  c.wire([-5.2, 0.2, 19], [-5.7, 0.4 + f * 0.5, 9], base, 2);
  c.ball(-5.7, 0.4 + f * 0.5, 8, 0.4, 0.4, 1.5, patch);
});
const sheep = (it: IsoItem) => herd(it, 1, (c, f, v) => {
  const dark = v % 4 === 3;
  const face = dark ? '#3a3431' : ['#2f2b2a', '#e3d3bd'][v % 2];
  const wool = dark ? ['#6b5f57', '#7d7067', '#584e47'] : ['#f1ecdf', '#fbf8ef', '#ddd5c4'];
  for (const [x, y] of [[-1.9, -0.8], [1.5, -0.8], [-1.6, 0.9], [1.8, 0.9]]) c.limb([x, y, 7], [x, y, 0.8], 0.42, 0.34, face);
  const curl = (x: number, y: number, z: number) => { const d = cells(x * 1.5 + 9, y * 1.5 + z * 0.52 + 9, 3); return d < 0.13 ? wool[2] : d > 0.55 ? wool[1] : wool[0]; };
  c.ball(-0.8, 0, 9.6, 2.5, 1.9, 5, curl);
  c.ball(1, 0, 9.8, 1.9, 1.75, 4.7, curl);
  for (let n = 0; n < 11; n++) { const an = n * 0.571; c.ball(-0.2 + Math.cos(an) * 2.5, Math.sin(an) * 1.5, 9.4 + (n % 3) * 1, 0.75, 0.7, 1.9, curl); }
  const hz = f ? 4.4 : 13;
  const hx = f ? 3.8 : 3.2;
  c.limb([2, 0, 11], [hx, 0, hz], 1, 0.75, curl);
  c.limb([hx, 0, hz], [hx + 1.1, 0, hz - 2.2], 0.8, 0.5, face);
  c.ball(hx - 0.2, 0, hz + 1.6, 0.75, 0.75, 1.4, curl);
  for (const s of [-1, 1]) { c.limb([hx - 0.1, s * 0.7, hz + 0.6], [hx - 0.3, s * 1.6, hz - 0.2], 0.3, 0.16, face); c.dot(hx + 0.6, s * 0.7, hz, 1, 1, face === '#e3d3bd' ? '#15110f' : '#f0e6c8'); }
});
const pig = (it: IsoItem) => herd(it, 1, (c, f, v, k) => {
  const P = ['#eba9a4', '#e39a92', '#d9a68e'][v % 3];
  const spots = v % 3 === 2;
  const skin = (x: number, y: number, z: number) => (spots && noise(x * 0.8 + v, y * 0.7 + z * 0.2, 9) > 0.64 ? '#4a3a36' : z < 4.4 ? shade(P, 0.86) : noise(x, z * 0.5, 2) > 0.76 ? shade(P, 1.08) : P);
  for (const [x, y] of [[-2, -0.8], [1.8, -0.8], [-1.7, 0.95], [2.1, 0.95]]) c.limb([x, y, 5], [x, y, 0.8], 0.62, 0.42, (_x, _y, z) => (z < 1.4 ? '#6b4a44' : P));
  c.ball(-1.2, 0, 7.4, 2.4, 1.75, 4.6, skin);
  c.ball(0.9, 0, 7.4, 2.3, 1.7, 4.5, skin);
  const z = f ? -2 : 0;
  c.ball(3.2, 0, 8.4 + z, 1.45, 1.25, 3.3, skin);
  c.limb([4, 0, 7.6 + z], [5, 0, 7.2 + z], 0.62, 0.55, (x) => (x > 5.2 ? shade(P, 0.82) : shade(P, 1.05)));
  for (const s of [-1, 1]) {
    c.dot(5.6, s * 0.22, 7.4 + z, 1, 2, '#7a3f3a');
    c.dot(4.1, s * 0.8, 9.6 + z, 1, 2, '#1d1514');
    c.limb([3, s * 0.8, 11 + z], [3.9, s * 1.2, 10.6 + z], 0.5, 0.18, shade(P, 0.86));
  }
  const t: V3[] = [];
  for (let n = 0; n <= 10; n++) t.push(c.at(-3.6 - n * 0.09, Math.cos(n * 0.9) * 0.3, 9 + Math.sin(n * 0.9 + f) * 0.8 + n * 0.08));
  k.path(t, 0.17, shade(P, 0.86));
});
const chicken = (it: IsoItem) => herd(it, 3, (c, f, v, k) => {
  const col = String(it.p.c ?? ['#f4f1e8', '#b5652f', '#3a3230'][v % 3]);
  const feather = (x: number, _y: number, z: number, h: Hit) => ((x * 2.2 + Math.floor(z / 1.1) * 0.5 + 20) % 1 < 0.24 ? shade(col, 0.8) : h.nz > 0.5 ? shade(col, 1.06) : col);
  for (const s of [-0.4, 0.4]) { c.wire([0, s, 3], [0.2, s, 0.4], '#d99a2c', 1); c.wire([-0.2, s, 0.3], [0.8, s, 0.3], '#d99a2c', 1); }
  c.ball(-0.1, 0, 5, 1.5, 1.1, 2.7, feather);
  c.ball(-0.2, 0.75, 5.2, 1, 0.45, 1.7, shade(col, 0.88));
  for (let n = 0; n < 5; n++) c.limb([-1.1, (n - 2) * 0.16, 5.6], [-2.2 - (n % 2) * 0.2, (n - 2) * 0.3, 8 + (n % 3) * 0.6], 0.36, 0.14, n % 2 ? shade(col, 0.74) : shade(col, 0.9));
  const [hx, hz] = f ? [2.3, 2.6] : [1.6, 9.6];
  c.limb([0.8, 0, 6], [hx, 0, hz], 0.8, 0.5, feather);
  c.ball(hx, 0, hz, 0.62, 0.6, 1.4, col);
  c.limb(f ? [hx + 0.3, 0, hz - 0.8] : [hx + 0.5, 0, hz], f ? [hx + 0.7, 0, 0.8] : [hx + 1.1, 0, hz - 0.3], 0.2, 0.06, '#e8a92c');
  for (let n = 0; n < 3; n++) c.ball(hx - 0.4 + n * 0.36, 0, hz + 1.5 + (n === 1 ? 0.6 : 0), 0.24, 0.16, 0.9, '#d6352b');
  c.ball(hx + 0.5, 0, hz - 1.2, 0.2, 0.26, 0.7, '#d6352b');
  c.dot(hx + 0.2, 0.55, hz + 0.3, 1, 1, '#15110f');
  if (f) k.after((ctx) => { const p = k.at(...c.at(hx + 1.2, 0.4, 0)); for (let n = 0; n < 3; n++) px(ctx, p.x + n * 2 - 2, p.y + (n % 2), 1, 1, '#e8c56a'); });
});

export function farmSprite(it: IsoItem): FarmSprite | null {
  switch (it.kind) {
    case 'tractor': return tractor(it);
    case 'hayBale': return hayBale(it);
    case 'scarecrow': return scarecrow();
    case 'crows': return crows();
    case 'barn': return barn(it);
    case 'silo': return silo();
    case 'trough': return trough();
    case 'cow': return cow(it);
    case 'sheep': return sheep(it);
    case 'pig': return pig(it);
    case 'chicken': return chicken(it);
    default: return null;
  }
}
