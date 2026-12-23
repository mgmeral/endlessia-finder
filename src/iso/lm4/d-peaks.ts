/** Mountain and lake panoramas of part D: relief peaks along the back of the room, the lake and its life in front. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { beast } from './d-beasts';
import {
  RA, RB, alpineSoil, block, boat, bush, cable, car, clamp, clap, crowd, dist, earth, ell, falls, fbm, flat, gableX, gableY, gondola, grass, h2, hip,
  house, land, layer, line, massif, mist, pantiles, person, pick, pine, planks, plaster, plume, poly, px, ramp, relief, rock, rubble, scene, seams, shade,
  shingles, stars, stone, tent, tree, vn, wallX, wallY, water, inlay, type Sc, type Soil, pace, crag, jointed, hyp, tide,
} from './d-kit';

type Lake = [ci: number, cj: number, ri: number, rj: number];
const shore = (l: Lake, seed: number) => (i: number, j: number) => {
  const d = dist(i, j, l[0], l[1], l[2], l[3]);
  // only the band round the shore needs its noise
  return d < 0.6 || d > 1.8 ? d : d + (fbm(i * 0.07, j * 0.07, seed, 3) - 0.5) * 0.45;
};
/** Lake water under the land layer: only the lake's own rectangle is repainted per frame. */
function lakeWater(s: Sc, l: Lake, c: string, edge: (i: number, j: number) => number, shallow?: string) {
  const w = water(c, s.f, 0.8);
  const w2 = water(shallow ?? shade(c, 1.18), s.f, 0.8);
  tide(s, (i, j) => {
    const d = edge(i, j);
    return d > 1.03 ? NaN : d > 0.88 ? 1 : 0;
  }, (k, i, j) => (k ? w2(i, j) : w(i, j)), Math.max(0, Math.floor(l[0] - l[2] * 1.4)), Math.max(0, Math.floor(l[1] - l[3] * 1.4)), Math.min(RA, Math.ceil(l[0] + l[2] * 1.4)), Math.min(RB, Math.ceil(l[1] + l[3] * 1.4)));
}
/** Meadow with a pebble beach round a lake (null in the water, so it shows through). */
function lakeSoil(edge: (i: number, j: number) => number, up: Soil, meadow: (i: number, j: number) => string | null, beach = '#a9a393'): Soil {
  const peb = earth(beach, 5);
  return (i, j, z, st) => {
    if (z >= 3) return up(i, j, z, st);
    const d = edge(i, j);
    if (d < 1 && z < 1.5) return null;
    return d < 1.07 ? peb(i, j) : meadow(i, j);
  };
}
/** Flatten a height field to 0 inside a lake and along its beach. */
const basin = (H: (i: number, j: number) => number, edge: (i: number, j: number) => number) => (i: number, j: number) => {
  const k = ramp(1.02, 1.5, edge(i, j));
  return k ? H(i, j) * k : 0;
};

function denali(): LandmarkSprite {
  return scene((s) => {
    const { f } = s;
    // the white massif above autumn tundra, a braided river, the green park bus, moose and a grizzly
    const M = massif([
      { i: 34, j: 4, h: 214, r: 50, p: 1.1, spurs: 8, cut: 0.42 }, { i: 10, j: 14, h: 158, r: 38, spurs: 7 }, { i: 4, j: 44, h: 78, r: 26 },
      { i: 70, j: 4, h: 118, r: 36, spurs: 6 }, { i: 100, j: 2, h: 62, r: 26 }, { i: 122, j: 0, h: 38, r: 18 },
    ], 3, 0.3);
    const river = (i: number) => 47 + Math.sin(i * 0.09) * 4;
    const G = s.once(() => relief((i, j) => M(i, j) * ramp(46, 34, j) + (j > 58 ? (fbm(i * 0.05, j * 0.05, 8) - 0.35) * 9 * ramp(58, 70, j) : 0)));
    const tundra = [grass('#b0602f', 2), grass('#8f8f46', 3), grass('#a8843c', 4), grass('#6d7f3e', 5)];
    const gravel = earth('#a8a296', 4);
    const water1 = water('#8fb0bd', f);
    tide(s, (i, j) => (Math.abs(j - river(i)) < 6 ? 0 : NaN), (_, i, j) => water1(i, j), 0, 36, RA, 58);
    s.still((t) => {
      const up = alpineSoil('#75757e', 22, '#6d7340', 12);
      land(t, G, (i, j, z, st) => {
        if (z > 3) return up(i, j, z, st);
        const d = j - river(i);
        if (Math.abs(d) < 6) {
          // shallow braids between gravel bars
          const b = Math.abs(d + Math.sin(i * 0.23) * 2.4);
          if (b < 0.9 || Math.abs(d - 2.6 - Math.sin(i * 0.17 + 2) * 1.8) < 0.7) return null;
          return gravel(i, j);
        }
        if (Math.abs(j - 60 - Math.sin(i * 0.06) * 3) < 1.6) return earth('#bfae8c', 3)(i, j);
        return tundra[(fbm(i * 0.09, j * 0.09, 12, 3) * 5.5) | 0 & 3 || 0]?.(i, j) ?? tundra[1](i, j);
      });
      for (let k = 0; k < 34; k++) {
        const i = 3 + (h2(k, 3) % 122);
        const j = 34 + (h2(k, 4) % 48);
        if (Math.abs(j - river(i)) < 7 || Math.abs(j - 60) < 5 || G.h(i, j) > 12) continue;
        const q = t.q(i, j, G.h(i, j));
        if (k % 3) pine(t.ctx, q.x, q.y, 13 + (h2(k, 5) % 9), '#2f4a34');
        else bush(t.ctx, q.x, q.y, 2.5, '#a8452c');
      }
      for (let k = 0; k < 3; k++) {
        const q = t.q(100 + k * 8, 73 + (k % 2) * 4, G.h(100 + k * 8, 73));
        tent(t.ctx, q.x, q.y, pick(['#d9762c', '#3f8f5a', '#3f78a8'], k));
      }
      const q = t.q(84, 68, G.h(84, 68));
      beast(t.ctx, q.x, q.y, 'moose', -1);
      const b = t.q(30, 70, G.h(30, 70));
      beast(t.ctx, b.x, b.y, 'bear', 1);
    });
    const bi = 34 + pace(f, 3) * 2;
    car(s, bi, 58.5 + Math.sin(bi * 0.06) * 3, '#4f7a42', { len: 9, bus: true });
      }, 3, 3);
}

function louise(): LandmarkSprite {
  return scene((s) => {
    const { f } = s;
    // Lake Louise: glacier-green water under Mount Victoria, forest on both shores, the chateau, red canoes
    const l: Lake = [58, 40, 36, 19];
    const edge = shore(l, 3);
    const M = massif([
      { i: 8, j: 8, h: 150, r: 44, p: 0.85, spurs: 5, cut: 0.25 }, { i: 26, j: 0, h: 148, r: 36, p: 0.95, spurs: 6 }, { i: 0, j: 44, h: 134, r: 40, spurs: 7, p: 1 },
      { i: 60, j: 0, h: 112, r: 32, spurs: 5 }, { i: 88, j: 0, h: 148, r: 34, spurs: 6, p: 1 }, { i: 122, j: 0, h: 112, r: 32, p: 1 },
    ], 6, 0.3);
    const G = s.once(() => relief(basin(M, edge)));
    lakeWater(s, l, '#3aa79f', edge, '#69c4b8');
    s.still((t) => {
      const up = alpineSoil('#77736f', 96, '#33553a', 46);
      const ice = ['#eef6fb', '#d8e8f2', '#c2d8e6'];
      land(t, G, lakeSoil(edge, (i, j, z, st) => {
        // Victoria Glacier hangs in the bowl between the two back summits
        const g = fbm(i * 0.13, j * 0.13, 4, 3) * 60 + Math.abs(i - 12 - j * 0.8) * 1.6;
        if (z > 30 + g && i < 36 && j < 32) return ice[(vn((i + j) * 0.8, (i - j) * 0.2, 5) * 3) | 0];
        return up(i, j, z, st);
      }, grass('#5b8a45', 2)));
      const L = layer();
      for (let k = 0; k < 150; k++) {
        const i = 2 + (h2(k, 1) % 122);
        const j = 2 + (h2(k, 2) % 80);
        const z = G.h(i, j);
        if (edge(i, j) < 1.1 || z > 40 || (i > 86 && j > 44) || (j > 60 && k % 3) || !G.see(i, j)) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, z);
          pine(t.ctx, q.x, q.y, 15 + (h2(k, 5) % 9), k % 4 ? '#274f38' : '#35613f');
        });
      }
      L.add(170, () => {
        // Chateau Lake Louise: pale walls, rows of windows, steep copper-green roofs
        const w = plaster('#e6dcc6', 4);
        const win = { du: 2.6, dz: 8, w: 1.2, h: 4.4, z0: 4, frame: '#f7f2e4', glass: '#44586a' };
        const cu = seams('#4b8573', 1.5);
        block(t, 100, 50, 0, 15, 22, 46, { mat: w, win, plinth: '#8d8577' });
        gableY(t, 100, 50, 46, 15, 22, 13, cu, w);
        block(t, 90, 66, 0, 32, 13, 34, { mat: w, win, plinth: '#8d8577' });
        gableX(t, 90, 66, 34, 32, 13, 11, cu, w);
        block(t, 110, 63, 0, 10, 17, 54, { mat: w, win, plinth: '#8d8577', cornice: '#cfc4ab' });
        hip(t, 110, 63, 54, 10, 17, 17, cu);
        for (let k = 0; k < 4; k++) {
          block(t, 93 + k * 4.4, 78, 36, 2, 1, 5, { mat: inlay(w, 0.4, 1.6, 1, 4, '#44586a') });
          gableY(t, 93 + k * 4.4, 76, 41, 2, 3, 3, cu, w, 0.4);
        }
      });
      L.run();
      crowd(t, 72, 66, 12, 14, 8, 4);
    });
    for (let k = 0; k < 4; k++) {
      const i = 40 + k * 8 + pace(f, 3) * 0.6;
      const j = 34 + (k % 2) * 10;
      boat(s, i, j, 5, 1.6, '#c23a2e', { h: 1.4, inside: '#d8b98a' });
      for (const d of [1.5, 3]) {
        const q = s.q(i + d, j + 0.8, 1.5);
        person(s.ctx, q.x, q.y + 2, d > 2 ? '#e0b13c' : '#3f7fb5');
      }
    }
  }, 3, 3);
}

function cotopaxi(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    // Cotopaxi: a near-perfect snow cone smoking over the paramo, the refuge, llamas, a chagra on horseback
    const l: Lake = [100, 68, 15, 7];
    const edge = shore(l, 5);
    const cone = massif([{ i: 24, j: 16, h: 216, r: 66, p: 1.32, spurs: 15, cut: 0.13 }, { i: 112, j: 0, h: 60, r: 28 }, { i: 90, j: 2, h: 34, r: 20 }], 4, 0.1);
    const G = s.once(() => relief(basin((i, j) => {
      const d = hyp(i - 24, j - 16);
      return Math.min(cone(i, j), d < 5 ? 178 + d * 2.2 : 1e9) + (fbm(i * 0.06, j * 0.06, 3) - 0.3) * 7 * ramp(38, 62, j);
    }, edge)));
    lakeWater(s, l, '#56798c', edge);
    s.still((t) => {
      const ash = ['#5c4a41', '#6d584b', '#7b6555', '#87705e'];
      const snow = ['#f6f9fc', '#e6edf4', '#d3dfea'];
      const par = [grass('#a99a5c', 3), grass('#948d50', 4), grass('#b8a86c', 5)];
      land(t, G, lakeSoil(edge, (i, j, z, st) => {
        const a = z > 26 ? Math.atan2(j - 16, i - 24) : 0;
        if (z > 74 && hyp(i - 24, j - 16) < 74 && z > 74 + vn(a * 9, 3, 7) * 46 + vn(a * 26, 1, 9) * 14) return snow[(vn(a * 30, z * 0.05, 4) * 3) | 0];
        if (z < 26 + vn(i * 0.2, j * 0.2, 6) * 26) return par[(vn(i * 0.1, j * 0.1, 2) * 3) | 0](i, j);
        return st > 9 ? ash[1] : ash[(vn((z > 26 ? a : Math.atan2(j - 16, i - 24)) * 22, z * 0.03, 8) * 4) | 0];
      }, (i, j) => par[(vn(i * 0.1, j * 0.1, 2) * 3) | 0](i, j)), 0.8);
      block(t, 42, 38, G.h(44, 41), 6, 3.4, 5, { mat: stone('#d9d0be', 2.5, 1.4), win: { du: 2, w: 0.8, h: 2.4, z0: 1.2, dz: 9 } });
      gableX(t, 42, 38, G.h(44, 41) + 5, 6, 3.4, 4, seams('#c0452f'), plaster('#d9d0be'));
      const L = layer();
      for (let k = 0; k < 60; k++) {
        const i = h2(k, 3) % RA;
        const j = 48 + (h2(k, 4) % 35);
        if (edge(i, j) < 1.12 || G.h(i, j) > 26) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          for (let a = -3; a < 4; a++) line(t.ctx, q.x, q.y, q.x + a * 0.8, q.y - 4 + Math.abs(a) * 0.5, a > 0 ? '#d9c98c' : '#a89858', 0.5);
        });
      }
      for (let k = 0; k < 8; k++) {
        const i = 54 + (h2(k, 1) % 56);
        const j = 56 + (h2(k, 2) % 24);
        if (edge(i, j) < 1.1) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          beast(t.ctx, q.x, q.y, 'llama', k % 2 ? 1 : -1);
        });
      }
      L.add(154, () => {
        const q = t.q(76, 78, G.h(76, 78));
        beast(t.ctx, q.x, q.y, 'horse', -1);
        person(t.ctx, q.x, q.y - 5, '#b5382c', '#c68642', '#2d3436');
      });
      L.run();
    });
    const c = s.q(24, 16, 184);
    plume(ctx, c.x + 2, c.y - 2, f, 38, 11, [226, 226, 228], 0.55);
  }, 3, 3);
}

function atitlan(): LandmarkSprite {
  return scene((s) => {
    const { f } = s;
    // Lake Atitlan: three forested volcanoes across the water, lakeside villages, lanchas, a weaver in her huipil
    const l: Lake = [62, 46, 50, 22];
    const edge = shore(l, 7);
    const M = massif([
      { i: 10, j: 18, h: 152, r: 36, p: 1.3, spurs: 12, cut: 0.16 }, { i: 48, j: 0, h: 178, r: 42, p: 1.25, spurs: 13, cut: 0.16 },
      { i: 98, j: 0, h: 132, r: 34, p: 1.3, spurs: 12, cut: 0.16 }, { i: 0, j: 60, h: 54, r: 24 }, { i: 124, j: 6, h: 50, r: 24 },
    ], 5, 0.1);
    const G = s.once(() => relief(basin((i, j) => M(i, j) + (j > 62 ? (fbm(i * 0.08, j * 0.08, 4) - 0.35) * 14 * ramp(64, 76, j) : 0), edge)));
    lakeWater(s, l, '#2f6f98', edge, '#4a94ac');
    s.still((t) => {
      const fo = [shade('#3f6b3f', 0.8), '#3f6b3f', '#4d7a45', '#5b8a4c'];
      const field = ['#7f9a4e', '#9aa85a', '#6f9048'];
      land(t, G, lakeSoil(edge, (i, j, z, st) => {
        // milpa plots on the lower slopes, cloud forest above, bare ash near the summits
        if (z > 128) return pick(['#6d6256', '#7a6d5e', '#5f564c'], h2(i * 2, z / 3, 2));
        if (z < 34 && st < 2.6 && h2(Math.floor(i / 4), Math.floor(z / 7), 3) % 3 === 0) return field[h2(Math.floor(i / 4), Math.floor(z / 7), 5) % 3];
        return fo[(fbm(i * 0.5, j * 0.5 + z * 0.1, 6, 2) * 4) | 0];
      }, grass('#5f9048', 4), '#b3a487'));
      const L = layer();
      const wall = ['#eee6d6', '#d99a86', '#8fb4c9', '#dfb455', '#a9c08a'];
      for (let k = 0; k < 60; k++) {
        const i = 2 + (h2(k, 1) % 120);
        const j = 14 + (h2(k, 2) % 66);
        const e = edge(i, j);
        const z = G.h(i, j);
        if (e < 1.12 || e > 1.42 || z > 24) continue;
        if (k % 3) L.add(i + j, () => {
          const h = 6 + (k % 3) * 2;
          house(t, i, j, 5, 4.4, h, pick(wall, k), { z, roof: k % 4 ? pantiles('#a8573a') : seams('#a7abab'), rh: 2.5, win: { du: 2.5, w: 1, h: 2.6, z0: 2 } });
        });
        else L.add(i + j, () => {
          const q = t.q(i, j, z);
          tree(t.ctx, q.x, q.y, 6, '#3f7a3a');
        });
      }
      L.add(172, () => {
        const w = plaster('#efe9da', 2);
        block(t, 104, 66, 4, 11, 7, 14, { mat: w, plinth: '#a39a88' });
        gableX(t, 104, 66, 18, 11, 7, 6, pantiles('#a8573a'), w);
        wallX(t, 115, 65.5, 4, 8, 21, inlay(inlay(w, 2.6, 5.4, 0, 9, '#5a3a24', 'round'), 3, 5, 13, 18, '#4a3a2c', 'round'));
      });
      L.run();
      const q = t.q(92, 80, G.h(92, 80));
      person(t.ctx, q.x, q.y, '#b5382c', '#8d5524');
      px(t.ctx, q.x - 1, q.y - 5, 2.5, 0.5, '#e0b13c');
      px(t.ctx, q.x - 1, q.y - 3.5, 2.5, 1.5, '#2f4f8f');
      poly(t.ctx, [[q.x + 2, q.y - 6], [q.x + 9, q.y - 3], [q.x + 9, q.y - 1.5], [q.x + 2, q.y - 4.5]], '#c94f43');
      line(t.ctx, q.x + 2, q.y - 5.5, q.x + 9, q.y - 2.5, '#e0b13c', 0.5);
    });
    for (let k = 0; k < 4; k++) {
      const i = 34 + k * 15 + (f % 2) * 0.8;
      const j = 42 + (k % 2) * 10;
      boat(s, i, j, 8, 2.4, pick(['#e8e6df', '#3f7fb5', '#c94f43'], k), { h: 2 });
      for (const [a, b] of [[1.5, 0.4], [5, 0.4], [1.5, 2], [5, 2]]) {
        const q = s.q(i + a, j + b, 2);
        px(s.ctx, q.x, q.y - 5, 0.5, 5, '#5a5048');
      }
      block(s, i + 1, j + 0.1, 7, 4.6, 2.2, 0.8, { mat: flat('#e6e0d0'), top: '#f2ede0' });
    }
    mist(s.ctx, s.q(40, 16, 96).x - 80, s.q(40, 16, 96).y, 200, 6, 4, f, 0.35);
  }, 2, 3);
}

function fitzroy(): LandmarkSprite {
  return scene((s) => {
    // Fitz Roy: a blocky granite tower between lesser needles, hanging glaciers, Laguna de los Tres, El Chalten
    const l: Lake = [52, 42, 20, 10];
    const edge = shore(l, 9);
    const base = massif([{ i: 24, j: 8, h: 108, r: 48, p: 0.9 }, { i: 0, j: 50, h: 70, r: 34 }, { i: 74, j: 4, h: 88, r: 34 }, { i: 110, j: 0, h: 58, r: 28 }], 4, 0.3);
    const towers = crag([[24, 8, 206, 14, 11], [43, 5, 170, 8, 8], [8, 17, 152, 8, 9], [55, 4, 136, 8, 7], [3, 31, 122, 7, 8], [69, 4, 124, 8, 6], [82, 3, 98, 7, 6]], 5, 0.42, 8);
    const G = s.once(() => relief(basin((i, j) => {
      return Math.max(base(i, j), towers(i, j)) + (j > 56 ? (fbm(i * 0.07, j * 0.07, 6) - 0.4) * 12 * ramp(56, 70, j) : 0);
    }, edge)));
    lakeWater(s, l, '#3f9fb0', edge, '#74c3c6');
    s.still((t) => {
      const wall = jointed(['#a39180', '#b09d8a', '#bdaa95', '#cab7a1'], 8, 26, 7);
      const scree = earth('#8b857b', 6);
      const snow = ['#f4f8fb', '#e3ecf3', '#cfdde8'];
      land(t, G, lakeSoil(edge, (i, j, z, st) => {
        // steep granite in broad jointed walls; snow and ice on everything that can hold it
        if (st > 2.6 && z > 60) return wall(i, j, z, st);
        const n = fbm(i * 0.2, j * 0.2, 9, 3);
        if (z > 52 + (n - 0.5) * 50) return n > 0.62 && z < 110 ? '#b9d3e2' : snow[(n * 3) | 0];
        return scree(i, j);
      }, grass('#7d8a4a', 6), '#a39d90'));
      const L = layer();
      for (let k = 0; k < 8; k++) {
        const i = 80 + (k % 4) * 11;
        const j = 60 + ((k / 4) | 0) * 11;
        L.add(i + j, () => house(t, i, j, 7, 6, 7, pick(['#eee6d6', '#b5503a', '#cdb68e', '#7f97a6'], k), {
          z: G.h(i + 3, j + 3), mat: clap(pick(['#eee6d6', '#b5503a', '#cdb68e', '#7f97a6'], k), k), roof: seams(pick(['#b0402f', '#44617a', '#5f7060'], k)), rh: 5, win: { du: 3.4, w: 1.3, h: 3.2, z0: 2 }, door: '#5a4030',
        }));
      }
      for (let k = 0; k < 46; k++) {
        const i = h2(k, 3) % RA;
        const j = 54 + (h2(k, 4) % 30);
        if (edge(i, j) < 1.2 || (i > 76 && i < 120 && j > 56 && j < 80)) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          if (k % 3) tree(t.ctx, q.x, q.y, 4 + (k % 3), pick(['#5a7a3a', '#a8602c', '#c08a35'], h2(k, 6)));
          else rock(t.ctx, q.x, q.y, 3, 3, '#948d82');
        });
      }
      L.run();
      crowd(t, 40, 56, 30, 5, 9, 6, (i, j) => G.h(i, j));
    });
  }, 2, 3);
}


function roraima(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    // Mount Roraima: a sheer-walled table mountain, falls off the rim, cloud at its foot, a camp in the savanna
    const rim = (i: number, j: number) => {
      const n = (fbm(i * 0.09, j * 0.09, 3) - 0.5) * 12;
      return Math.min(Math.max(i - 30 - n, j - 50 - n), j - 18 - n + Math.max(0, i - 96) * 0.6);
    };
    const G = s.once(() => relief((i, j) => {
      const d = rim(i, j);
      const talus = 58 * clamp(1 - Math.max(0, d) / 24) ** 1.4 * (0.8 + fbm(i * 0.12, j * 0.12, 5) * 0.4);
      const wall = (168 + (fbm(i * 0.14, j * 0.14, 7) - 0.5) * 16) * ramp(0.8, -0.8, d + (vn(i * 0.7, j * 0.7, 9) - 0.5) * 2.4);
      return Math.max(wall, talus) + (d > 24 ? (fbm(i * 0.06, j * 0.06, 4) - 0.35) * 8 : 0);
    }));
    s.still((t) => {
      const wall = ['#5c4a45', '#75605a', '#8d746b', '#a88a7d'];
      const wood = ['#35553a', '#41663f', '#4e7544'];
      const sav = [grass('#a6a052', 3), grass('#8f9a4a', 4)];
      land(t, G, (i, j, z, st) => {
        const d = rim(i, j);
        if (d < 0.9 && st < 1.4) return pick(['#6d6f5e', '#5a6a48', '#7f7a6c'], (fbm(i * 0.5, j * 0.5, 6) * 3) | 0);
        if (d < 1.6 && z > 52) {
          // pink quartzite: bedding planes, vertical streaks of black algae
          if (Math.abs((z + vn(i * 0.1, j * 0.1, 2) * 8) % 19) < 0.8) return '#4a3b37';
          if (vn((i - j) * 0.7, 2, 8) > 0.7 && z > 70) return '#4c403d';
          return wall[(vn((i - j) * 0.8, z * 0.05, 5) * 4) | 0];
        }
        if (d < 25) return wood[(fbm(i * 0.6, j * 0.6, 3, 2) * 3) | 0];
        return sav[(vn(i * 0.1, j * 0.1, 5) * 2) | 0](i, j);
      });
      const L = layer();
      for (let k = 0; k < 110; k++) {
        const i = h2(k, 1) % RA;
        const j = h2(k, 2) % RB;
        const d = rim(i, j);
        if (d < 2.5 || d > (k % 6 ? 24 : 60) || !G.see(i, j)) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          tree(t.ctx, q.x, q.y, 4 + (k % 3), pick(['#355a38', '#456b3c', '#527a42'], k));
        });
      }
      for (let k = 0; k < 4; k++) L.add(140 + k, () => {
        const q = t.q(74 + k * 9, 68 + (k % 2) * 6, G.h(74 + k * 9, 68));
        tent(t.ctx, q.x, q.y, pick(['#d9762c', '#3f8f5a', '#e0b13c', '#3f78a8'], k));
      });
      L.run();
      crowd(t, 62, 62, 44, 18, 7, 3, (i, j) => G.h(i, j));
    });
    for (const [i, w, len] of [[46, 1.4, 118], [66, 1, 126], [86, 1.2, 112]]) {
      let j = 6;
      while (j < 40 && G.h(i, j) > 120) j += 0.25;
      wallY(s, i, j + 1, 166 - len, w, len, falls(f, i));
      const q = s.q(i, j + 2, 166 - len);
      foam(ctx, q.x, q.y, 5, f, 7);
    }
    const c = s.q(40, 34, 40);
    mist(ctx, c.x - 130, c.y - 14, 330, 13, 5, f, 0.45);
  }, 3, 3);
}
function foam(ctx: Sc['ctx'], x: number, y: number, w: number, f: number, n: number) {
  for (let k = 0; k < n; k++) ell(ctx, x - w + (h2(k, f, 3) % (2 * w)), y - (h2(k, f, 4) % 5), 2.4, 1.4, 'rgba(240,248,252,0.6)');
}

function cradle(): LandmarkSprite {
  return scene((s) => {
    // Cradle Mountain: the saddle between two jagged dolerite summits, Dove Lake, the boatshed, buttongrass, wombats
    const l: Lake = [58, 45, 36, 16];
    const edge = shore(l, 4);
    const base = massif([{ i: 20, j: 8, h: 96, r: 46, p: 0.8 }, { i: 62, j: 2, h: 90, r: 40, p: 0.85 }, { i: 0, j: 50, h: 58, r: 32 }, { i: 108, j: 0, h: 60, r: 34 }], 8, 0.28);
    // summit ridge along the back: high at both ends, dipping in the middle like a cradle
    const crown = crag([[14, 9, 140, 9, 8], [24, 7, 120, 9, 8], [5, 20, 104, 8, 9], [36, 6, 98, 9, 7], [48, 6, 104, 8, 7], [60, 7, 130, 9, 8], [71, 6, 106, 8, 7]], 4, 0.3, 3);
    const G = s.once(() => relief(basin((i, j) => Math.max(base(i, j), crown(i, j)) + (j > 62 ? (fbm(i * 0.07, j * 0.07, 6) - 0.4) * 12 * ramp(62, 74, j) : 0), edge)));
    lakeWater(s, l, '#33526b', edge, '#5a7680');
    s.still((t) => {
      const dol = ['#5c5753', '#69635e', '#78716a', '#878077'];
      const face = jointed(dol, 5, 13, 4);
      const heath = [grass('#7c7a3c', 3), grass('#94884a', 4), grass('#5d6d3a', 5)];
      land(t, G, lakeSoil(edge, (i, j, z, st) => {
        if (st > 2.1 && z > 56) return face(i, j, z, st);
        if (z > 70) return vn(i * 0.4, j * 0.4, 6) > 0.66 ? '#dfe7ec' : dol[(vn(i * 0.7, j * 0.7, 5) * 4) | 0];
        return heath[(fbm(i * 0.14, j * 0.14, 7) * 3.6) | 0]?.(i, j) ?? heath[0](i, j);
      }, (i, j) => heath[(fbm(i * 0.12, j * 0.12, 7) * 3.6) | 0]?.(i, j) ?? heath[1](i, j), '#c9c0ac'));
      const path = (i: number) => 70 + Math.sin(i * 0.1) * 2.5;
      for (let i = 4; i < 122; i += 0.8) block(t, i, path(i), G.h(i, path(i)), 0.6, 2.2, 0.8, { mat: flat('#8a7358'), top: pick(['#a08868', '#948060', '#ab9372'], h2(i * 5, 2)) });
      const L = layer();
      L.add(152, () => {
        // the grey King Billy pine boatshed with its slipway
        const w = planks('#8a7a68', 0.7);
        block(t, 90, 54, 0, 10, 7, 8, { mat: inlay(w, 1.5, 7.5, 0, 6.5, '#2f2822') });
        gableX(t, 90, 54, 8, 10, 7, 6, shingles('#7f7468'), w);
        for (let k = 0; k < 7; k++) block(t, 92, 61 + k * 0.9, 0, 5, 0.6, 0.8, { mat: flat('#8a7358') });
      });
      for (let k = 0; k < 90; k++) {
        const i = h2(k, 1) % RA;
        const j = 18 + (h2(k, 2) % 66);
        if (edge(i, j) < 1.14 || G.h(i, j) > 60 || Math.abs(j - path(i) - 1) < 3 || (i > 84 && i < 104 && j > 48 && j < 70) || !G.see(i, j)) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          if (k % 5 === 0) pine(t.ctx, q.x, q.y, 11, '#3a5238');
          else if (k % 5 === 1) rock(t.ctx, q.x, q.y, 2.5, 2.5, '#7d776f');
          else for (let a = -3; a < 4; a++) line(t.ctx, q.x, q.y, q.x + a, q.y - 3.5 + Math.abs(a) * 0.5, a > 0 ? '#c2a65a' : '#8e7c40', 0.5);
        });
      }
      L.run();
      for (const [i, j, d] of [[62, 78, 1], [36, 79, -1]]) {
        const q = t.q(i, j, G.h(i, j));
        beast(t.ctx, q.x, q.y, 'wombat', d);
      }
      crowd(t, 24, 70, 60, 2, 6, 5, (i) => G.h(i, path(i)) + 1);
    });
      }, 2, 3);
}

function tekapo(): LandmarkSprite {
  return scene((s) => {
    // Lake Tekapo: the little stone church on its knoll, lupins in flower, milky turquoise water, the Alps under stars
    const m = s.q(0, 0);
    s.still((t) => stars(t.ctx, m.x - 150, m.y - 214, 380, 110, 130, 9));
    const l: Lake = [60, 38, 50, 20];
    const edge = shore(l, 5);
    const M = massif([
      { i: 8, j: 8, h: 132, r: 34 }, { i: 34, j: 0, h: 148, r: 34, spurs: 8 }, { i: 0, j: 38, h: 96, r: 30 }, { i: 66, j: 0, h: 112, r: 30 }, { i: 94, j: 0, h: 124, r: 32 }, { i: 124, j: 0, h: 92, r: 28 },
    ], 9, 0.3);
    const knoll = (i: number, j: number) => 9 * ramp(24, 8, hyp(i - 98, (j - 64) * 1.2));
    const G = s.once(() => relief(basin((i, j) => M(i, j) + knoll(i, j) + (j > 60 ? fbm(i * 0.08, j * 0.08, 3) * 5 : 0), edge)));
    lakeWater(s, l, '#56b6c4', edge, '#8ad2d4');
    s.still((t) => {
      land(t, G, lakeSoil(edge, alpineSoil('#6d6f78', 58, '#8a8a52', 20), grass('#8f9a52', 5), '#b8b2a2'));
      const L = layer();
      L.add(158, () => {
        const w = rubble('#a3937c', 1.1, 3);
        const z = 9;
        block(t, 90, 59, z, 14, 8, 10, { mat: windowed2(w, 14), plinth: '#7d705e' });
        gableX(t, 90, 59, z + 10, 14, 8, 9, shingles('#75675a'), w, 0.8);
        block(t, 101, 66, z, 4, 4, 9, { mat: inlay(w, 1, 3, 0, 7, '#4a3526', 'point') });
        gableY(t, 101, 65, z + 9, 4, 5, 4.5, shingles('#75675a'), w, 0.4);
        const b = t.q(104, 63, z + 19);
        px(t.ctx, b.x - 0.5, b.y - 5, 1, 5, '#6b5c4c');
        px(t.ctx, b.x - 2, b.y - 3.5, 4, 1, '#6b5c4c');
      });
      const lup = ['#7d4fa8', '#c65a9a', '#8f86d8', '#e393b4', '#efeaf2'];
      for (let k = 0; k < 260; k++) {
        const i = (h2(k, 1) % 256) / 2;
        const j = 50 + (h2(k, 2) % 66) / 2;
        if (edge(i, j) < 1.1 || G.h(i, j) > 18 || (i > 86 && i < 108 && j > 56 && j < 72)) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          const c = pick(lup, h2(k, 3) >> 2);
          px(t.ctx, q.x - 1, q.y - 1.5, 2.5, 1.5, '#4f7a3e');
          px(t.ctx, q.x - 0.5, q.y - 6, 1, 5, c);
          px(t.ctx, q.x - 1, q.y - 3.5, 2, 2, shade(c, 0.84));
          px(t.ctx, q.x, q.y - 6.5, 0.5, 4, shade(c, 1.2));
        });
      }
      L.run();
      crowd(t, 74, 72, 26, 9, 6, 3, (i, j) => G.h(i, j));
    });
  }, 2, 3);
}
const windowed2 = (m: (u: number, z: number) => string | null, len: number) => {
  let w = m;
  for (let k = 0; k < 3; k++) w = inlay(inlay(w, len * (0.17 + k * 0.3) - 0.2, len * (0.17 + k * 0.3) + 1.6, 2, 8.4, '#cbbd9f', 'point'), len * (0.17 + k * 0.3) + 0.15, len * (0.17 + k * 0.3) + 1.25, 2.6, 7.4, '#33414f', 'point');
  return w;
};

function queenstown(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    // Queenstown: Lake Wakatipu under the Remarkables, the Skyline gondola, the TSS Earnslaw, bungy over the Kawarau
    const l: Lake = [48, 42, 40, 19];
    const edge = shore(l, 6);
    const M = massif([
      { i: 40, j: 0, h: 136, r: 32, spurs: 9, cut: 0.45 }, { i: 62, j: 0, h: 166, r: 34, spurs: 9, cut: 0.45 }, { i: 86, j: 0, h: 148, r: 32, spurs: 9, cut: 0.45 },
      { i: 110, j: 0, h: 120, r: 28, spurs: 7 }, { i: 10, j: 2, h: 96, r: 32 }, { i: 0, j: 52, h: 104, r: 32, p: 0.95, spurs: 5 },
    ], 7, 0.32);
    const gorge = (i: number, j: number) => Math.abs(i - 106 - Math.sin(j * 0.12) * 3);
    const G = s.once(() => relief((i, j) => {
      const shelf = 30 * ramp(84, 92, i) * ramp(20, 40, j);
      return Math.max(M(i, j) * ramp(1.02, 1.5, edge(i, j)), shelf * ramp(4.5, 7.5, gorge(i, j)));
    }));
    lakeWater(s, l, '#2f78a6', edge, '#58a3bb');
    const riv = water('#4aa39f', f);
    tide(s, (i, j) => (gorge(i, j) < 6 ? 0 : NaN), (_, i, j) => riv(i, j), 94, 34, 118, RB);
    s.still((t) => {
      const up = alpineSoil('#77716a', 98, '#4f6a3c', 40);
      const cliff = earth('#8a7a66', 5);
      const g = grass('#6f9a4c', 3);
      const pines = ['#2f5238', '#38603c', '#274733'];
      land(t, G, (i, j, z, st) => {
        if (edge(i, j) < 1 && z < 1.5) return null;
        if (i > 82 && j > 30 && z < 34) return gorge(i, j) < 4.7 && z < 3 ? null : st > 0.8 ? cliff(i - j, z * 0.6) : g(i, j);
        if (edge(i, j) < 1.07 && z < 3) return '#b3ab9a';
        // plantation firs cover Bob's Peak
        if (i < 30 && j > 26) return pines[(fbm(i * 0.8, j * 0.8, 5, 2) * 3) | 0];
        return z < 3 ? g(i, j) : up(i, j, z, st);
      });
      const L = layer();
      for (let k = 0; k < 70; k++) {
        const i = h2(k, 1) % 34;
        const j = 30 + (h2(k, 2) % 54);
        if (edge(i, j) < 1.1 || !G.see(i, j)) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          pine(t.ctx, q.x, q.y, 9 + (k % 4), pick(pines, k));
        });
      }
      for (let k = 0; k < 18; k++) {
        const i = 26 + (k % 9) * 6.4;
        const j = 66 + ((k / 9) | 0) * 9;
        if (edge(i, j) < 1.1) continue;
        L.add(i + j, () => house(t, i, j, 4.8, 5, 6 + (k % 3) * 3, pick(['#e8e2d4', '#c9b79a', '#8d9aa2', '#b98a6a'], k), { roof: seams(pick(['#6a7480', '#8a5a48', '#55606a'], k)), rh: 3, win: { du: 2.4, w: 1.1, h: 2.8, z0: 2, dz: 6 } }));
      }
      L.run();
      block(t, 5, 50, G.h(8, 52) - 2, 8, 5, 7, { mat: flat('#d9d5ca'), win: { du: 2, w: 1.6, h: 3.4, z0: 2, frame: '#8a8f94' }, top: '#e9e6de' });
    });
    const a = s.q(30, 66, 6);
    const b = s.q(12, 53, G.h(8, 52) + 4);
    cable(ctx, a.x, a.y, b.x, b.y, 5, '#30363c');
    for (let k = 0; k < 3; k++) {
      const u = (k + (f % 3) / 3) / 3;
      gondola(ctx, a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u + 20 * u * (1 - u), '#c23a2e', 0.7);
    }
    // the coal-fired steamer
    const si = 44 + (f % 2) * 0.5;
    boat(s, si, 38, 16, 3.6, '#2b3036', { h: 3, inside: '#c9b48c' });
    block(s, si + 2, 38.6, 3, 9, 2.4, 4, { mat: flat('#f0ede4'), win: { du: 1.6, w: 0.9, h: 2, z0: 1, frame: null }, top: '#e6e0d2' });
    const fu = s.q(si + 6, 39.8, 7);
    px(ctx, fu.x - 1.5, fu.y - 9, 3, 9, '#c23a2e');
    px(ctx, fu.x - 1.5, fu.y - 9, 3, 1.5, '#23272b');
    plume(ctx, fu.x, fu.y - 10, f, 18, 4, [110, 108, 106], 0.5);
    // the 1880 suspension bridge and a jumper on the cord
    const z = 30;
    for (const i of [98, 114]) for (const j of [57, 61]) block(s, i, j, z, 1.4, 1.4, 17, { mat: stone('#9c9080', 3, 1) });
    for (let i = 99; i < 114; i += 0.8) block(s, i, 58, z, 0.6, 3.6, 1, { mat: flat('#7a634a'), top: '#9a8062' });
    for (const j of [57.6, 61.6]) {
      const p = s.q(98.7, j, z + 17);
      const q = s.q(114.7, j, z + 17);
      cable(ctx, p.x, p.y, q.x, q.y, 3.4, '#4a4038');
      for (let k = 1; k < 12; k++) {
        const t = k / 12;
        const x = p.x + (q.x - p.x) * t;
        px(ctx, x, p.y + (q.y - p.y) * t + 13.6 * t * (1 - t), 0.5, 17 - 13.6 * t * (1 - t), '#5a4e44');
      }
    }
    const drop = [6, 17, 25][f % 3];
    const jp = s.q(106, 62, z);
    line(ctx, jp.x, jp.y, jp.x, jp.y + drop, '#e6dfcf', 0.5);
    person(ctx, jp.x, jp.y + drop + 7, '#c94f43');
    crowd(s, 86, 50, 9, 30, 9, 5, z);
  }, 3, 3);
}

function aoraki(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    // Aoraki / Mount Cook over the Hooker Glacier, its milky lake with icebergs, a swing bridge on the track
    const l: Lake = [48, 44, 24, 11];
    const edge = shore(l, 8);
    const M = massif([
      { i: 24, j: 4, h: 224, r: 40, p: 1.05, spurs: 6, cut: 0.42 }, { i: 36, j: 2, h: 190, r: 34, spurs: 6 }, { i: 4, j: 26, h: 146, r: 34 }, { i: 62, j: 0, h: 122, r: 32 },
      { i: 92, j: 0, h: 138, r: 34 }, { i: 0, j: 56, h: 96, r: 28 }, { i: 122, j: 0, h: 98, r: 28 },
    ], 10, 0.3);
    const river = (i: number, j: number) => Math.abs(i - 78 - (j - 50) * 0.55 - Math.sin(j * 0.22) * 2.5);
    const G = s.once(() => relief((i, j) => {
      const e = edge(i, j);
      if (e < 1.02) return 0;
      const moraine = e > 1.8 ? 0 : 9 * Math.exp(-(((e - 1.35) / 0.16) ** 2)) * (0.6 + fbm(i * 0.2, j * 0.2, 4) * 0.8);
      return (M(i, j) + moraine) * ramp(1.02, 1.4, e) * (j > 40 ? ramp(2.5, 6, river(i, j)) : 1);
    }));
    lakeWater(s, l, '#93aeb4', edge, '#a9c0c2');
    const riv = water('#8fb1b6', f);
    tide(s, (i, j) => (river(i, j) < 3.6 && edge(i, j) > 1 ? 0 : NaN), (_, i, j) => riv(i, j), 58, 42, 108, RB);
    s.still((t) => {
      const up = alpineSoil('#6e6e76', 48, '#7a7f4e', 16);
      const gr = earth('#9a968c', 5);
      const tus = grass('#9a9a58', 4);
      land(t, G, (i, j, z, st) => {
        const e = edge(i, j);
        if (e < 1 && z < 1.5) return null;
        const r = j > 40 ? river(i, j) : 9;
        if (r < 3.6 && z < 2 && e > 1 && r < 2.6 + vn(i * 0.5, j * 0.5, 3)) return null;
        if (r < 6) return gr(i, j);
        // the glacier snout: broken blue ice running down to the lake
        if (Math.abs(i - 26 - j * 0.25) < 9 && j > 12 && j < 36 && z < 74) return vn((i + j) * 1.1, i * 0.3, 7) > 0.62 ? '#a9c6d6' : vn(i * 0.5, j * 0.5, 9) > 0.6 ? '#8f8f8c' : '#dfeaf0';
        if (e < 1.5) return gr(i, j);
        return z < 3 ? (Math.abs(j - 70 - Math.sin(i * 0.1) * 3) < 1 && i < 76 ? '#c2b494' : tus(i, j)) : up(i, j, z, st);
      });
      for (let k = 0; k < 7; k++) {
        const q = t.q(38 + (h2(k, 1) % 20), 40 + (h2(k, 2) % 9));
        rock(t.ctx, q.x, q.y, 3 + (k % 3), 3 + (k % 4), '#dcebf2');
      }
      for (let k = 0; k < 60; k++) {
        const i = h2(k, 5) % RA;
        const j = 50 + (h2(k, 6) % 34);
        if (river(i, j) < 6 || edge(i, j) < 1.5 || Math.abs(j - 70) < 5) continue;
        const q = t.q(i, j, G.h(i, j));
        if (k % 4 === 0) rock(t.ctx, q.x, q.y, 3 + (k % 3), 3, '#8f8b84');
        else for (let a = -3; a < 4; a++) line(t.ctx, q.x, q.y, q.x + a * 0.8, q.y - 4 + Math.abs(a) * 0.5, a > 0 ? '#d8c884' : '#a59a58', 0.5);
      }
      crowd(t, 16, 68, 50, 4, 8, 6);
    });
    // the swing bridge over the Hooker River
    for (const i of [80, 98]) for (const j of [68, 71]) block(s, i, j, 0, 0.8, 0.8, 14, { mat: flat('#7d7f80') });
    for (let i = 80; i < 98.5; i += 0.8) block(s, i, 68.6, 4.4 - 6 * ((i - 80) / 18) * (1 - (i - 80) / 18), 0.6, 2.4, 0.6, { mat: flat('#8a7358'), top: '#b09a78' });
    for (const j of [68.4, 71.4]) {
      const p = s.q(80, j, 14);
      const q = s.q(98.6, j, 14);
      cable(ctx, p.x, p.y, q.x, q.y, 2, '#55595c');
      cable(ctx, p.x, p.y + 6, q.x, q.y + 6, 1.8, '#7d8184');
    }
    const pq = s.q(89, 70, 3);
    person(ctx, pq.x, pq.y, '#d07a35');
  }, 2, 3);
}

export function alpine(p: Params): LandmarkSprite {
  switch (String(p.style ?? 'denali')) {
    case 'louise': return louise();
    case 'cotopaxi': return cotopaxi();
    case 'atitlan': return atitlan();
    case 'fitzroy': return fitzroy();
    case 'roraima': return roraima();
    case 'cradle': return cradle();
    case 'tekapo': return tekapo();
    case 'queenstown': return queenstown();
    case 'aoraki': return aoraki();
  }
  return denali();
}
