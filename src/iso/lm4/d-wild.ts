/** Wild places of part D: geysers and volcanoes, hoodoos, deserts, big trees, wetlands, red rock and ice. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { beast } from './d-beasts';
import {
  CLOTH, RA, RB, SKIN, alpineSoil, bison, block, boat, bush, cactus, car, clamp, crowd, dist, earth, ell, fbm, fence, flat, foam, gableX, gondola,
  grass, ground, h2, inlay, land, layer, line, massif, palm, person, pick, pine, planks, plates, plume, polarBear, poly, px, ramp, relief, ridged, rock,
  sand, scene, shade, shingles, signY, stars, stone, strata, tent, tex, topOf, tree, turned, vn, wallX, wallY, water, windowed, cable, plaster, type Mat, type Sc, pace, hyp, tide,
} from './d-kit';

const style = (p: Params, d: string) => String(p.style ?? d);
const sway = (v: number) => Math.sin(v);

// ---------------------------------------------------------------- mud, springs and lava

function mudVolcanoes(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    // Gobustan: grey mud cones with bubbling craters and wet flows on a cracked plateau, the Caspian behind
    const cones: [number, number, number, number][] = [[42, 28, 17, 30], [70, 16, 12, 20], [88, 44, 19, 35], [58, 58, 10, 15], [108, 18, 9, 14], [26, 54, 8, 11], [112, 66, 7, 9]];
    const G = s.once(() => relief((i, j) => {
      let z = fbm(i * 0.07, j * 0.07, 3) * 5 * ramp(24, 40, i + j);
      for (const [ci, cj, r, h] of cones) {
        if (hyp(i - ci, j - cj) > r * 1.18) continue;
        const a = Math.atan2(j - cj, i - ci);
        const d = hyp(i - ci, j - cj) / (r * (0.98 + vn(Math.cos(a) * 1.6 + 9, Math.sin(a) * 1.6 + ci, 4) * 0.2));
        if (d < 1) z = Math.max(z, Math.min(h * (1 - d) ** 1.25 * (0.9 + ridged(a * 3, d * 2, ci, 2) * 0.2), h * 0.78 - Math.max(0, 0.17 - d) * 12));
      }
      return z;
    }));
    const sea = water('#3f7d9c', f);
    ground(s, (i, j) => (i + j < 30 ? sea(i, j) : null), 0, 0, 30, 30);
    s.still((t) => {
      const mud = plates('#9c9588', 3.2, '#857e72', 4);
      const wet = ['#5f5b53', '#6d685f', '#79746a'];
      const dry = ['#8f897d', '#a09a8d', '#aaa497'];
      land(t, G, (i, j, z) => {
        if (i + j < 27 + vn(i * 0.2, j * 0.2) * 3) return null;
        if (i + j < 32) return '#c6b68f';
        for (const [ci, cj, r, h] of cones) {
          const d = hyp(i - ci, j - cj);
          if (d > r * 1.5) continue;
          const a = Math.atan2(j - cj, i - ci);
          const run = d < r * 1.4 ? vn(a * 3.2 + ci, 1, 6) : 0;
          if (run > 0.5 && d < r * (0.35 + run * 1.05)) return wet[(vn(a * 14, d * 0.4, 5) * 3) | 0];
          if (z > h * 0.1 && d < r) return dry[(vn(a * 11, d * 0.5, 8) * 3) | 0];
        }
        return mud(i, j);
      });
      const L = layer();
      for (let k = 0; k < 26; k++) {
        const i = h2(k, 1) % 124;
        const j = h2(k, 2) % 82;
        if (i + j < 40 || cones.some((c) => hyp(i - c[0], j - c[1]) < c[2])) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          if (k % 2) bush(t.ctx, q.x, q.y, 2, '#8a8a58');
          else rock(t.ctx, q.x, q.y, 2.5 + (k % 3), 2 + (k % 3), '#a89a80');
        });
      }
      L.run();
      // rock-art boulders: horned goats, hunters and a reed boat
      const a = t.q(14, 74, 3);
      rock(t.ctx, a.x, a.y, 19, 22, '#b39f80');
      for (let k = 0; k < 3; k++) {
        const x = a.x - 11 + k * 8;
        const y = a.y - 7 - (k % 2) * 3;
        const c = '#6a4a30';
        px(t.ctx, x, y - 4, 5, 1.5, c);
        for (const d of [0, 1.5, 3.5]) px(t.ctx, x + d, y - 3, 0.5, 3, c);
        px(t.ctx, x + 4.5, y - 5.5, 1.5, 1.5, c);
        line(t.ctx, x + 5, y - 6, x + 2.5, y - 8, c, 0.5);
      }
      const b = t.q(116, 78, 2);
      rock(t.ctx, b.x, b.y, 14, 15, '#b39f80');
      poly(t.ctx, [[b.x - 8, b.y - 6], [b.x + 5, b.y - 6], [b.x + 7, b.y - 9], [b.x - 10, b.y - 9]], '#6a4a30');
      for (let k = 0; k < 6; k++) px(t.ctx, b.x - 7 + k * 2.2, b.y - 11, 0.5, 2, '#6a4a30');
      crowd(t, 58, 68, 34, 12, 9, 3, (i, j) => G.h(i, j));
    });
    for (const [ci, cj, r, h] of cones) {
      const q = s.q(ci, cj, h * 0.66);
      const b = (f + ci) % 3;
      const w = r * 0.42;
      ell(ctx, q.x, q.y, w, w * 0.5, '#57534b');
      ell(ctx, q.x + 0.5, q.y - 0.5, w * 0.7, w * 0.3, '#6d685f');
      ell(ctx, q.x + b - 1, q.y - 1 - b * 0.5, 1 + b * 0.7, 0.8 + b * 0.6, '#8f897d');
      px(ctx, q.x + b - 0.5, q.y - 2 - b * 0.7, 1, 0.5, '#c4beb2');
    }
  }, 3, 4);
}

function prismatic(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    // Grand Prismatic: a deep blue eye in rings of bacterial colour, orange runoff fingers, steam over the boardwalk
    const ringAt = (i: number, j: number) => {
      const a = Math.atan2((j - 38) / 30, (i - 60) / 40);
      const d = dist(i, j, 60, 38, 40, 30);
      return d + (fbm(i * 0.12, j * 0.12, 4, 3) - 0.5) * 0.1 - Math.max(0, d - 0.6) * (fbm(Math.cos(a) * 4 + 9, Math.sin(a) * 4 + 9, 6, 3) - 0.3) * 1.1;
    };
    const eye = water('#1d56a4', f, 0.7);
    const mid = water('#2b8fc4', f, 0.7);
    tide(s, (i, j) => (ringAt(i, j) < 0.38 ? ringAt(i, j) : NaN), (d, i, j) => (d < 0.24 ? eye(i, j) : mid(i, j)), 34, 18, 86, 58);
    s.still((t) => {
      const crust = earth('#d9d0ba', 5);
      const bands: [number, string[]][] = [[0.44, ['#58b4b0', '#6cc0ae']], [0.5, ['#9ccc96', '#b2d18a']], [0.57, ['#e4d25c', '#ecdc78']], [0.68, ['#e0a236', '#e8b04a']], [0.82, ['#cf7a2c', '#d98a38']], [0.98, ['#a95427', '#b8632d', '#9a4a24']], [1.12, ['#b98a62', '#c79c74']]];
      ground(t, (i, j) => {
        const d = ringAt(i, j);
        if (d < 0.38) return null;
        const w = d + (h2(Math.floor(i * 2), Math.floor(j * 2), 3) & 7) * 0.004;
        for (const [lim, cs] of bands) if (w < lim) return cs[Math.floor(fbm(i * 0.5, j * 0.5, 7, 2) * cs.length * 0.99)];
        // hot runoff braids away toward the river
        const run = Math.abs(j - 46 - (i - 88) * 0.35 - sway(i * 0.18) * 3);
        if (i > 84 && (run < 3 || Math.abs(run - 6) < 1.2)) return vn(i * 0.6, j * 0.6, 3) > 0.5 ? '#d08a3c' : '#b3622c';
        return j < 9 ? grass('#7f8f55', 3)(i, j) : crust(i, j);
      });
      for (let k = 0; k < 34; k++) {
        const i = (k * 3.8 + (h2(k, 2) % 3)) % 126;
        const q = t.q(i, 1 + (k % 3) * 2.6);
        pine(t.ctx, q.x, q.y, 22 + (h2(k, 4) % 14), pick(['#264a34', '#2f5a3c', '#3a6340'], k));
      }
      // raised boardwalk along the near side
      for (const i of [4, 24, 44, 64, 84, 104, 124]) for (const j of [73, 77]) block(t, i, j, 0, 0.6, 0.6, 3, { mat: flat('#6b5138') });
      const deck: Mat = (u) => (u % 1 < 0.25 ? '#7d6348' : pick(['#a98d6a', '#b29673', '#9f8361'], h2(Math.floor(u), 3)));
      wallY(t, 0, 78, 2, RA, 1.4, flat('#8a6f50'));
      topOf(t, 0, 73, 3.4, RA, 5, deck);
      fence(t, 0, 73, RA, 73, 3.4, 4, '#a58a66', 5);
    });
    crowd(s, 8, 74, 108, 3, 15, 6, 3.4, f);
    const b = s.q(108, 60);
    bison(ctx, b.x, b.y, -1);
    const c = s.q(118, 66);
    bison(ctx, c.x, c.y, 1);
    for (let k = 0; k < 7; k++) {
      const q = s.q(42 + k * 6, 30 + (k % 3) * 7);
      plume(ctx, q.x, q.y, f + k, 34, 13, [246, 249, 252], 0.2);
    }
  }, 3, 4);
}

function rotorua(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    // Te Puia: Pohutu geyser on silica terraces, plopping mud pools, a hot blue spring, the carved meeting house
    const G = s.once(() => relief((i, j) => {
      const d = dist(i, j, 32, 30, 24, 20) + (fbm(i * 0.12, j * 0.12, 3) - 0.5) * 0.3;
      // sinter steps, each with its own lip
      const x = clamp(1 - d) * 6;
      return (Math.floor(x) + ramp(0.6, 1, x % 1)) * 3.6 + fbm(i * 0.08, j * 0.08, 5) * 2;
    }));
    const pools: [number, number, number, number][] = [[88, 60, 12, 8], [108, 46, 8, 6]];
    const spring = water('#4fb0bd', f, 0.7);
    s.still((t) => {
      const sinter = ['#efe9da', '#ddd5c2', '#cfc4ad', '#c9b48e'];
      const g = grass('#6d9650', 3);
      const bare = earth('#c4b89c', 4);
      land(t, G, (i, j, z, st) => {
        const d = dist(i, j, 32, 30, 24, 20) + (fbm(i * 0.12, j * 0.12, 3) - 0.5) * 0.3;
        if (d < 1) return st > 0.8 ? sinter[2 + (h2(i, j, 1) & 1)] : vn(i * 0.5, j * 0.5, 7) > 0.72 ? '#d9b27c' : sinter[(vn(i * 0.9, j * 0.9, 2) * 2.6) | 0];
        for (const p of pools) if (dist(i, j, ...p) < 1.18) return dist(i, j, ...p) < 1 ? (vn(i * 0.7, j * 0.7, 6) > 0.5 ? '#8c8377' : '#7f766b') : '#a99c84';
        const e = dist(i, j, 64, 32, 10, 7);
        if (e < 1) return null;
        if (e < 1.2) return '#d7a25a';
        return fbm(i * 0.06, j * 0.06, 9) > 0.56 || d < 1.25 ? bare(i, j) : g(i, j);
      });
      for (let k = 0; k < 34; k++) {
        const q = t.q((h2(k, 1) % 126), (k % 4) * 2.4);
        tree(t.ctx, q.x, q.y, 6 + (k % 4), pick(['#3a6a3e', '#2f5a3a', '#4d7a44'], k));
      }
      for (let k = 0; k < 12; k++) {
        const q = t.q(3 + (h2(k, 6) % 122), 72 + (h2(k, 7) % 11));
        // tree ferns
        px(t.ctx, q.x - 0.5, q.y - 8, 1.5, 8, '#5a4636');
        for (let a = 0; a < 9; a++) line(t.ctx, q.x, q.y - 8, q.x + Math.cos(a * 0.7) * 7, q.y - 9 + Math.sin(a * 0.7) * 3 + 1.5, a % 2 ? '#4f8a45' : '#3a6f3a', 0.75);
      }
      // wharenui: carved barge boards meeting at the tekoteko, a deep porch, red-ochre carvings
      const red = '#8f2f22';
      const wall = planks('#6d3f2e', 1);
      block(t, 76, 12, 0, 24, 20, 11, { mat: wall });
      gableX(t, 76, 12, 11, 24, 20, 13, shingles('#6a6156'), flat('#2c1a14'), 1.2);
      block(t, 76, 12, 0, 28, 1.4, 11, { mat: carved(red) });
      block(t, 76, 30.6, 0, 28, 1.4, 11, { mat: carved(red) });
      wallX(t, 100, 12, 0, 20, 11, inlay(inlay(carved('#7d2a1e'), 8.4, 11.2, 0, 9, '#1d120e'), 13.5, 16.5, 3, 8, '#e0cda2'));
      const roofs = (at: number) => {
        for (const d of [0, 1]) tex(t, [at, 22, 23.8], [0, (d ? 1 : -1) * 11.6, -15], [0, 0, 3.4], d ? 0.92 : 1.05, (u, z) => ((Math.floor(u * 1.4) + Math.floor(z)) % 3 === 0 ? '#e6d6b4' : z < 0.6 ? '#3a1510' : red));
      };
      roofs(104);
      for (const j of [11.6, 31]) block(t, 104, j, 0, 1.2, 1.6, 11, { mat: carved('#a5382a') });
      const tk = t.q(105, 22, 25);
      px(t.ctx, tk.x - 1.5, tk.y - 7, 3, 7, red);
      px(t.ctx, tk.x - 1, tk.y - 6, 0.5, 0.5, '#bfe6df');
      px(t.ctx, tk.x + 0.5, tk.y - 6, 0.5, 0.5, '#bfe6df');
      crowd(t, 48, 62, 28, 18, 10, 7);
    });
    tide(s, (i, j) => (dist(i, j, 64, 32, 10, 7) < 1 && G.see(i, j) ? 0 : NaN), (_, i, j) => spring(i, j), 53, 24, 75, 40);
    for (const [pi, pj, ri, rj] of pools)
      for (let k = 0; k < 5; k++) {
        const q = s.q(pi - ri * 0.6 + ((h2(k, pi) % 10) / 10) * ri * 1.2, pj - rj * 0.5 + ((h2(pi, k) % 10) / 10) * rj);
        const r = 1 + ((f + k) % 3) * 1.1;
        ell(ctx, q.x, q.y, r + 0.75, (r + 0.75) * 0.5, '#6d655a');
        ell(ctx, q.x, q.y - 0.25, r, r * 0.5, '#a89e8f');
        if ((f + k) % 3 === 2) ell(ctx, q.x, q.y - 1.5, 1.2, 1.2, '#b8ad9c');
      }
    // Pohutu: a ragged column of boiling water inside its own steam
    const g = s.q(32, 30, 20);
    plume(ctx, g.x + 5, g.y - 24, f, 96, 22, [240, 244, 248], 0.42);
    const hh = 92 + (f % 3) * 7;
    for (let k = 0; k < 900; k++) {
      // droplets thrown up in three uneven jets, falling back in a skirt
      const t = ((h2(k, f, 2) % 1000) / 1000) ** 0.8;
      const jet = [[0, 1], [-3.5, 0.72], [4, 0.6]][k % 5 === 0 ? 1 : k % 5 === 1 ? 2 : 0];
      const w = 1.4 + 4.6 * t ** 1.5;
      const n = ((h2(k, f, 5) % 200) + (h2(k, f, 6) % 200)) / 200 - 1;
      const big = t < 0.75 && Math.abs(n) < 0.5 ? 1.5 : 1;
      px(ctx, g.x + jet[0] * t + n * w, g.y - t * hh * jet[1] - 1, big, big * 1.5, n < -0.25 ? '#c4dbe8' : n < 0.1 ? '#e6f1f7' : '#ffffff');
    }
    foam(ctx, g.x, g.y + 1, 9, f, 12);
  }, 3, 4);
}
/** Maori carving read at this size: spirals and notches in ochre, dark and cream. */
const carved = (c: string): Mat => {
  const lo = shade(c, 0.62);
  return (u, z) => {
    const a = u % 2 - 1;
    const b = (z % 5) / 2.5 - 1;
    const r = hyp(a, b);
    return Math.abs(r - 0.7) < 0.14 ? lo : r < 0.2 ? '#e0cda2' : u % 2 < 0.2 ? lo : c;
  };
};

function kilauea(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    // Kilauea: a lava lake far down in Halema'uma'u, stepped crater walls, ropy flows, watchers on the rim
    const rim = (i: number, j: number) => dist(i, j, 54, 34, 42, 30) + (fbm(i * 0.08, j * 0.08, 3) - 0.5) * 0.28;
    const G = s.once(() => relief((i, j) => {
      const d = rim(i, j);
      const terrace = 13 * ramp(0.62, 0.68, d) + 15 * ramp(0.97, 1.03, d);
      return terrace + Math.max(0, d - 1) * 9 + ridged(i * 0.16, j * 0.16, 4) * 4 * ramp(0.6, 0.8, d) - 5 * ramp(1.5, 2.4, d);
    }));
    tide(s, (i, j) => (rim(i, j) > 0.66 ? NaN : rim(i, j)), (d, i, j) => {
      // dark crust plates drifting on the melt, bright in the cracks
      const x = i + f * 0.7;
      const y = j + f * 0.3;
      const n = Math.abs(vn(x * 0.17, y * 0.22, 5) - 0.5) + Math.abs(vn(x * 0.34, y * 0.4, 9) - 0.5) * 0.6;
      const e = n < 0.045 ? '#fff0a6' : n < 0.09 ? '#ffb43c' : n < 0.15 ? '#ee6a1c' : d > 0.6 ? '#ff9a34' : n < 0.2 ? '#8c2f16' : vn(i, j, 3) > 0.5 ? '#3a221d' : '#2c1b19';
      return e;
    }, 22, 10, 86, 58);
    const flow = (i: number, j: number) => Math.abs(j - 40 - (i - 96) * 0.75 - sway(i * 0.35) * 2.5);
    s.still((t) => {
      const ropy = ['#2b2827', '#363231', '#433e3c', '#4f4845'];
      land(t, G, (i, j, z, st) => {
        const d = rim(i, j);
        if (d < 0.645 && z < 2.5) return null;
        // thin lava flows stacked in the walls
        if (st > 0.9) return (z + vn((i - j) * 0.12, 2, 5) * 4) % 4.6 < 0.7 ? '#2f2826' : pick(['#51443f', '#5e4c43', '#483d3a', '#66524a'], h2(Math.floor((z + vn((i - j) * 0.12, 2, 5) * 4) / 4.6), 3));
        if (i > 94 && flow(i, j) < 2.6) return null;
        const w = vn(i * 0.2, j * 0.2, 6);
        if (d > 1.06 && w > 0.8) return '#9a8f3e';
        return ropy[Math.floor(((Math.sin(i * 1.1 + w * 14) + Math.sin(j * 0.9 + w * 17)) * 0.25 + 0.5) * 3.99)];
      });
      for (let k = 0; k < 16; k++) {
        const i = h2(k, 1) % 126;
        const j = h2(k, 2) % 82;
        if (rim(i, j) < 1.15 || flow(i, j) < 5) continue;
        const q = t.q(i, j, G.h(i, j));
        if (k % 3) rock(t.ctx, q.x, q.y, 4, 4, '#4a4341');
        else {
          tree(t.ctx, q.x, q.y, 4, '#55703c');
          px(t.ctx, q.x + 1, q.y - 9, 1, 1, '#d0402c');
        }
      }
      fence(t, 6, 74, 78, 74, G.h(40, 74), 4, '#a4927a', 5);
      crowd(t, 8, 76, 66, 6, 14, 8, (i, j) => G.h(i, j));
    });
    tide(s, (i, j) => (flow(i, j) > 2.7 ? NaN : 0), (_, i, j) => {
      const n = Math.abs(vn(i * 0.5 - f * 0.4, j * 0.5, 7) - 0.5);
      return n < 0.07 ? '#ffe08a' : n < 0.18 ? '#f5862a' : n < 0.3 ? '#cf4418' : '#54241b';
    }, 95, 34, RA, 68, Math.max(0, G.h(112, 50)));
    for (let k = 0; k < 4; k++) {
      const q = s.q(38 + k * 10, 26 + (k % 2) * 9, 2);
      plume(ctx, q.x, q.y, f + k, 78, 17, [236, 222, 208], 0.24);
    }
  }, 3, 4);
}

export function geo(p: Params): LandmarkSprite {
  const k = style(p, 'mud');
  return k === 'prismatic' ? prismatic() : k === 'rotorua' ? rotorua() : k === 'kilauea' ? kilauea() : mudVolcanoes();
}

// ---------------------------------------------------------------- hoodoos, pinnacles and beehives

/** Beds shared by a whole amphitheatre: colour depends only on height. */
const bed = (cols: string[], th: number, seed: number) => (z: number) => cols[h2(Math.floor((z + vn(z * 0.3, seed) * 2) / th), seed) % cols.length];

function bryce(): LandmarkSprite {
  return scene((s) => {
    const { ctx } = s;
    // Bryce Canyon: pine-topped rim, eroded fins and a forest of banded hoodoos with snow in their shade
    const cols = ['#dd7a42', '#e8935a', '#f0b684', '#f6dcc0', '#cf6636', '#e5854c'];
    const at = bed(cols, 6, 4);
    const G = relief((i, j) => {
      const e = Math.min(i * 1.15, j) + (fbm(i * 0.1, j * 0.1, 3) - 0.5) * 9;
      const wall = 78 * ramp(20, 9, e);
      // fins run out from the rim into the bowl
      const fin = Math.abs(((((i - j) * 0.085 + vn(i * 0.05, j * 0.05, 6)) % 1) + 1) % 1 * 2 - 1);
      const run = clamp(1 - (e - 8) / 34);
      return Math.max(wall, 58 * run * ramp(0.4, 0.82, fin) * (0.7 + vn(i * 0.35, j * 0.35, 8) * 0.5)) + 16 * clamp(1 - e / 60) + fbm(i * 0.1, j * 0.1, 7) * 5;
    });
    land(s, G, (i, j, z, st) => {
      const e = Math.min(i * 1.15, j) + (fbm(i * 0.1, j * 0.1, 3) - 0.5) * 9;
      if (e < 11 && st < 1.2) return vn(i * 0.4, j * 0.4, 5) > 0.45 ? '#eef2f6' : '#c9a07c';
      if (st < 0.75) return fbm(i * 0.18, j * 0.18, 2) > 0.6 ? '#f1f4f8' : vn(i * 0.8, j * 0.8, 4) > 0.5 ? '#d98a5c' : '#cf7c4e';
      return z % 6 < 0.6 ? '#b95c34' : at(z + (vn(i * 0.1, j * 0.1, 9) - 0.5) * 5);
    });
    const L = layer();
    const trail = (j: number) => 40 + j * 0.9 + sway(j * 0.25) * 6;
    for (let k = 0; k < 120; k++) {
      const i = 16 + (h2(k, 1) % 440) / 4;
      const j = 14 + (h2(k, 2) % 270) / 4;
      const e = Math.min(i * 1.15, j);
      if (Math.abs(i - trail(j)) < 4 || !G.see(i, j)) continue;
      const z0 = G.h(i, j) - 2;
      const h = (16 + (h2(k, 3) % 18)) * (e < 34 ? 1.5 : 1);
      const r = 1.3 + (h2(k, 4) % 5) * 0.22;
      if (k % 7 === 6) L.add(i + j, () => {
        const q = s.q(i, j, G.h(i, j));
        pine(ctx, q.x, q.y, 13 + (k % 6), '#3a5a38');
      });
      else L.add(i + j, () => {
        // knobbly column, narrow neck, rounded caprock
        const cap = 3 + (k % 3);
        turned(s, i, j, z0, h, (z) => {
          const t = z / h;
          if (z > h - cap) return r * 0.95 * Math.sqrt(Math.max(0.03, 1 - ((z - h + cap * 0.55) / (cap * 0.6)) ** 2));
          return r * (1.35 - 0.85 * t) * (0.62 + 0.75 * vn(z * 0.32, k, 5));
        }, (az, z) => (z > h - 1.2 && k % 3 === 0 ? '#f3f6fa' : z > h - cap ? '#d8bfa2' : vn(az * 12, z * 0.12, k) < 0.2 ? '#a9542f' : at(z + z0)), k % 3 === 0 ? '#f3f6fa' : '#e2ccb0');
      });
    }
    for (let k = 0; k < 8; k++) {
      const j = 26 + k * 7;
      L.add(trail(j) + j, () => {
        const q = s.q(trail(j), j, G.h(trail(j), j));
        person(ctx, q.x, q.y, pick(CLOTH, k), pick(SKIN, k));
      });
    }
    L.run();
    for (let k = 0; k < 46; k++) {
      const onI = k % 3 === 0;
      const u = h2(k, 7) % (onI ? 82 : 126);
      const i = onI ? 1 + (k % 4) * 1.6 : u;
      const j = onI ? u : 1 + (k % 4) * 1.6;
      if (G.h(i, j) < 60) continue;
      const q = s.q(i, j, G.h(i, j));
      pine(ctx, q.x, q.y, 13 + (h2(k, 9) % 8), pick(['#2f5236', '#3b6140'], k));
    }
  }, 1, 4);
}

function pinnacles(): LandmarkSprite {
  return scene((s) => {
    const { f } = s;
    // Pinnacles Desert at sundown: limestone teeth in yellow sand, long shadows, the loop drive, kangaroos
    const road = (i: number) => 60 + sway(i * 0.05) * 8;
    s.still((t) => {
      const m = t.q(0, 0);
      for (const [r, a] of [[34, 0.1], [27, 0.16], [21, 0.28]]) ell(t.ctx, m.x + 66, m.y - 58, r, r, `rgba(255,196,96,${a})`);
      ell(t.ctx, m.x + 66, m.y - 58, 15, 15, '#ffd57e');
      ell(t.ctx, m.x + 66, m.y - 58, 13, 13, '#ffeab4');
      const G = relief((i, j) => fbm(i * 0.05, j * 0.05, 4) * 15 * ramp(9, 16, Math.abs(j - road(i))) + 22 * ramp(16, 0, Math.min(i, j)) * fbm(i * 0.08, j * 0.08, 6));
      const sd = sand('#e2bb62', 3);
      const tr = earth('#c29d5e', 4);
      land(t, G, (i, j) => (Math.abs(j - road(i)) < 3 ? tr(i, j) : sd(i, j)));
      const list: [number, number, number, number, number][] = [];
      for (let k = 0; k < 105; k++) {
        const i = 2 + (h2(k, 1) % 496) / 4;
        const j = 2 + (h2(k, 2) % 320) / 4;
        if (Math.abs(j - road(i)) < 6) continue;
        list.push([i, j, 0.9 + (h2(k, 3) % 5) * 0.28, 8 + (h2(k, 4) % 26), k]);
      }
      list.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
      for (const [i, j, r, h, k] of list) {
        const z = G.h(i, j) - 1;
        const a = t.q(i, j, z + 1);
        poly(t.ctx, [[a.x - r * 2, a.y - 0.5], [a.x + r * 2, a.y + 0.5], [a.x - h * 0.85, a.y - h * 0.12], [a.x - h * 0.95, a.y - h * 0.2]], 'rgba(96,60,34,0.34)');
        turned(t, i, j, z, h, (v) => r * (1.15 - 0.75 * (v / h) ** 1.6) * (0.8 + 0.42 * vn(v * 0.3, k, 3)), (az, v) => (vn(az * 14, v * 0.22, k) > 0.68 ? '#a8854e' : vn(v * 0.5, k, 8) > 0.6 ? '#cbaa6e' : '#dcbf86'), '#ecd6a2');
      }
      for (let k = 0; k < 14; k++) {
        const i = h2(k, 11) % 124;
        const j = h2(k, 12) % 82;
        const q = t.q(i, j, G.h(i, j));
        bush(t.ctx, q.x, q.y, 2, '#8a8a4c');
      }
      for (const [i, j] of [[96, 66], [102, 71], [18, 76]]) {
        const q = t.q(i, j, G.h(i, j));
        beast(t.ctx, q.x, q.y, 'kangaroo', -1);
      }
    });
    const i = 28 + (f % 2) * 4;
    car(s, i, road(i) - 1.4, '#e8e6df', { len: 6, h: 3 });
  }, 1, 4);
}

function bungle(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    // Purnululu: beehive domes striped orange and black, a palm-lined gorge between them, a helicopter overhead
    const gorge = (i: number) => 54 + sway(i * 0.07) * 6;
    s.still((t) => {
      const red = earth('#b9703f', 3);
      const bedc = earth('#d9bd8c', 5);
      ground(t, (i, j) => (Math.abs(j - gorge(i)) < 2.6 ? bedc(i, j) : red(i, j)));
      const L = layer();
      const domes: [number, number, number, number][] = [];
      for (let k = 0; k < 90; k++) {
        const i = (h2(k, 5) % 500) / 4;
        const j = (h2(k, 6) % 332) / 4;
        const near = j > gorge(i);
        const r = (near ? 3.4 : 5) + (h2(k, 7) % 9) * 0.45;
        if (Math.abs(j - gorge(i)) < r + 3.4 || j > 81 || domes.some((d) => hyp(d[0] - i, d[1] - j) < (d[2] + r) * 0.62)) continue;
        domes.push([i, j, r, (near ? 16 : 34) + (h2(k, 8) % (near ? 12 : 34)) * (near ? 1 : clamp(1.35 - (i + j) / 160))]);
      }
      domes.forEach(([i, j, r, h], k) => L.add(i + j, () => {
        const tilt = (h2(k, 3) % 10) / 10;
        turned(t, i, j, 0, h, (z) => {
          const v = z / h;
          // weathered ledges ring the dome
          return r * (1 - v ** 2.5) ** 0.62 * (1 + 0.035 * sway(z * 1.5 + k));
        }, (az, z) => {
          const n = vn(az * 9, z * 0.2, k);
          const b = (z + sway(az * 6.28 + tilt * 6) * 0.9 + n * 1.4) % 6.4;
          return b < 2.6 ? (n > 0.5 ? '#4b3f37' : '#5c4c40') : b < 3.2 ? '#8c5a38' : n > 0.62 ? '#e59a5c' : '#d2803f';
        });
      }));
      for (let k = 0; k < 22; k++) {
        const i = 4 + k * 5.6;
        const j = gorge(i) + (k % 2 ? 2.6 : -2.4);
        L.add(i + j, () => {
          const q = t.q(i, j);
          if (k % 3) palm(t.ctx, q.x, q.y, 11 + (k % 4) * 2, k % 2 ? 1 : -1, '#58873f', 0.6);
          else bush(t.ctx, q.x, q.y, 2.5, '#97a05a');
        });
      }
      for (let k = 0; k < 40; k++) {
        const i = h2(k, 21) % 126;
        const j = h2(k, 22) % 82;
        if (Math.abs(j - gorge(i)) < 3) continue;
        L.add(i + j - 9, () => {
          const q = t.q(i, j);
          bush(t.ctx, q.x, q.y, 1.5, '#b7ab62');
        });
      }
      L.run();
      for (let k = 0; k < 6; k++) {
        const q = t.q(30 + k * 11, gorge(30 + k * 11));
        person(t.ctx, q.x, q.y, pick(CLOTH, k + 2), pick(SKIN, k), '#e6dcc0');
      }
    });
    const h = s.q(70, 30, 150);
    ell(ctx, h.x, h.y, 7, 4, '#b83a2c');
    ell(ctx, h.x + 1, h.y - 1, 5, 2.4, '#d85a46');
    ell(ctx, h.x - 4, h.y, 3, 2.5, '#a8cbdc');
    poly(ctx, [[h.x + 5, h.y - 2], [h.x + 18, h.y - 3], [h.x + 18, h.y - 2], [h.x + 5, h.y + 1]], '#b83a2c');
    px(ctx, h.x + 17, h.y - 6, 1.5, 5, '#8c2a20');
    line(ctx, h.x - 6, h.y + 6, h.x + 6, h.y + 6, '#2d3436', 0.75);
    px(ctx, h.x - 3, h.y + 3.5, 0.5, 2.5, '#2d3436');
    px(ctx, h.x + 3, h.y + 3.5, 0.5, 2.5, '#2d3436');
    px(ctx, h.x, h.y - 6, 0.75, 2.5, '#2d3436');
    const rl = f % 2 ? 17 : 11;
    ell(ctx, h.x, h.y - 6.5, rl, rl * 0.18, 'rgba(230,236,240,0.4)');
    line(ctx, h.x - rl, h.y - 6.5 + (f % 2), h.x + rl, h.y - 6.5 - (f % 2), '#2d3436', 0.5);
  }, 2, 4);
}
export function hoodoos(p: Params): LandmarkSprite {
  const k = style(p, 'bryce');
  return k === 'pinnacles' ? pinnacles() : k === 'bungle' ? bungle() : bryce();
}

// ---------------------------------------------------------------- canyons and red rock

export function narrows(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    // The Narrows: a sheer, varnish-streaked wall over the Virgin River, the near wall cut away
    const mid = (i: number) => 41 + sway(i * 0.075) * 7 + sway(i * 0.19 + 1) * 2;
    const G = s.once(() => relief((i, j) => {
      const m = mid(i);
      const back = m - 11 - vn(i * 0.13, 1, 4) * 5 - j;
      const front = j - m - 10 - vn(i * 0.13, 2, 5) * 4;
      if (back > -0.5) {
        // the wall leans back in great curved bays and breaks into a rounded crest
        const wall = 190 * ramp(-0.5, 3.4 + vn(i * 0.09, 5, 2) * 7, back) ** 0.42;
        return Math.min(196, wall + (vn(i * 0.16, j * 0.16, 6) - 0.5) * 16 * ramp(0, 5, back));
      }
      if (front > 0) return 13 * ramp(0, 2.6, front) + fbm(i * 0.1, j * 0.1, 7) * 8 * ramp(1, 6, front);
      return 0;
    }));
    const riv = water('#5f9c8e', f, 0.9);
    const bar = (i: number, j: number) => (i > 58 && i < 90 && j < mid(i) - 6.5 + sway(i * 0.2)) || (i > 6 && i < 34 && j > mid(i) + 6);
    tide(s, (i, j) => (Math.abs(j - mid(i)) < 15 ? 0 : NaN), (_, i, j) => riv(i, j), 0, 16, RA, 68);
    s.still((t) => {
      const rock1 = strata(['#b5603a', '#c06a40', '#a9563a', '#cc7a4c'], 19);
      const g = earth('#d3b083', 4);
      land(t, G, (i, j, z, st) => {
        if (z < 1.2 && st < 1) return bar(i, j) ? g(i, j) : null;
        const m = mid(i);
        if (st < 1.1 && (z > 26 || j > m)) return vn(i * 0.3, j * 0.3, 4) > 0.55 ? '#7d8a4c' : g(i, j);
        const u = i - j;
        // desert varnish hangs from the rim in long dark streaks; seeps feed ferns low down
        const len = j < m ? vn(u * 0.55, 3, 8) : 0;
        if (len > 0.62 && z > 184 - (len - 0.45) * 380) return vn(u * 2, z * 0.05, 3) > 0.4 ? '#6b3a2c' : '#7d4632';
        if (vn(u * 0.4, z * 0.09, 12) > 0.86 && z < 120) return '#5f8a42';
        return z < 3 ? '#8a5038' : rock1(i, j, z, st);
      });
      const L = layer();
      for (let k = 0; k < 26; k++) {
        const i = 2 + (h2(k, 1) % 122);
        const back = k % 2 === 0;
        const j = back ? 1 + (h2(k, 2) % 10) : mid(i) + 16 + (h2(k, 2) % 14);
        if (j > 82) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          if (back) pine(t.ctx, q.x, q.y, 9 + (k % 4), '#4a6a40');
          else bush(t.ctx, q.x, q.y, 3 + (k % 3), pick(['#6f8a46', '#8a9350'], k));
        });
      }
      for (const [i, c] of [[72, '#8aa844'], [79, '#a8b04a'], [66, '#7a9a40']] as [number, string][]) L.add(i + 28, () => {
        const q = t.q(i, mid(i) - 9);
        tree(t.ctx, q.x, q.y, 8, c);
      });
      L.run();
      for (let k = 0; k < 14; k++) {
        const i = 4 + (h2(k, 9) % 118);
        const q = t.q(i, mid(i) - 7 + (h2(k, 10) % 15));
        rock(t.ctx, q.x, q.y, 2.5 + (k % 3), 2.5 + (k % 2), '#9c7a62');
      }
    });
    for (let k = 0; k < 8; k++) {
      const i = 10 + k * 13 + (f % 2) * 0.5;
      const q = s.q(i, mid(i) + ((h2(k, 2) % 10) - 5));
      person(ctx, q.x, q.y + 2, pick(CLOTH, k + 1), pick(SKIN, k), k % 2 ? '#d9cba6' : undefined);
      line(ctx, q.x + 2, q.y - 6, q.x + 3.5, q.y + 2, '#a5835c', 0.5);
      ell(ctx, q.x, q.y + 1.5, 4, 1.2, 'rgba(214,236,232,0.75)');
      ell(ctx, q.x, q.y + 1.5, 2.6, 0.7, 'rgba(95,156,142,0.8)');
    }
  }, 3, 4);
}

export function sedona(): LandmarkSprite {
  return scene((s) => {
    const { f } = s;
    // Sedona: Cathedral Rock and Bell Rock in ledges of red sandstone, the Chapel of the Holy Cross on its spur
    const ledge = (z: number, th: number) => (Math.floor(z / th) + ramp(0.5, 0.95, (z / th) % 1)) * th;
    const butte = (i: number, j: number, ci: number, cj: number, r: number, h: number, e = 0.75) => {
      const d = hyp(i - ci, j - cj) / (r * (0.8 + fbm(i * 0.13 + ci, j * 0.13, 3) * 0.45));
      return d < 1 ? h * (1 - d) ** e : 0;
    };
    const G = s.once(() => relief((i, j) => {
      let z = Math.max(butte(i, j, 14, 16, 34, 92), butte(i, j, 70, 4, 30, 88, 1), butte(i, j, 110, 4, 30, 54), butte(i, j, 0, 58, 26, 46), butte(i, j, 58, 42, 17, 32, 0.6));
      // Cathedral Rock's spires stand on its shoulders
      for (const [ci, cj, r, h] of [[5, 27, 7, 128], [11, 19, 5, 112], [15, 13, 5.4, 164], [20, 10, 4.4, 150], [27, 6, 7, 134], [33, 4, 5, 108]]) {
        const d = Math.max(Math.abs(i - ci + (cj - j) * 0.3), Math.abs(j - cj)) / (r * (0.6 + fbm(i * 0.3, j * 0.3, 6, 2) * 0.8));
        if (d < 1.1) z = Math.max(z, h * (1 - 0.3 * d ** 2) - vn(i * 0.5, j * 0.5, ci) * 14);
      }
      return ledge(z, 11) * 0.8 + z * 0.2 + fbm(i * 0.08, j * 0.08, 9) * 4;
    }));
    s.still((t) => {
      const cliff = strata(['#b84f2d', '#c75f38', '#a9462a', '#d6754a', '#c05836'], 5.5);
      const soil2 = earth('#bf6b41', 3);
      const scrub = grass('#7f8a4c', 5);
      land(t, G, (i, j, z, st) => {
        if (st > 0.9) return z > 96 && z < 102 ? '#ecd2ae' : cliff(i, j, z, st);
        if (z < 6 && Math.abs(i - j * 1.35 - 12) < 2.6) return '#8f8a84';
        return fbm(i * 0.16, j * 0.16, 7) > (z > 20 ? 0.5 : 0.62) ? scrub(i, j) : soil2(i, j);
      });
      const L = layer();
      for (let k = 0; k < 70; k++) {
        const i = h2(k, 1) % 126;
        const j = 14 + (h2(k, 2) % 68);
        const z = G.h(i, j);
        if (z > 40 || !G.see(i, j) || Math.abs(i - j * 1.35 - 12) < 6 || dist(i, j, 58, 42, 15, 13) < 1) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, z);
          if (k % 7 === 0) cactus(t.ctx, q.x, q.y, 9, '#5a7f48');
          else if (k % 3) tree(t.ctx, q.x, q.y, 3 + (k % 3), pick(['#56703c', '#6d7f45', '#496438'], k));
          else bush(t.ctx, q.x, q.y, 2.5, '#8f9358');
        });
      }
      L.add(104, () => {
        // the chapel: two tapering concrete walls holding a tall window, its cross standing in the glass
        const c = plaster('#c3ab93', 4);
        const z = 26;
        const h = 44;
        const w = 11;
        wallY(t, 50, 48, z, 16, h, (u, v) => (v < h - (16 - u) * 0.9 - 2 ? c(u, v) : null));
        tex(t, [50, 37, z + h - 16], [16, 0, 14.4], [0, w, 0], 1.02, flat('#a9927c'));
        wallX(t, 66, 37, z, w, h, (u, v) => {
          const inset = 1.4 + v * 0.02;
          if (u < inset || u > w - inset || v > h - 1.6) return c(u, v);
          if (Math.abs(u - w / 2) < 0.62 || (Math.abs(v - 28) < 1.5 && u > inset && u < w - inset)) return '#5b5049';
          return u % 1.7 < 0.2 || v % 7 < 0.5 ? '#6f7f88' : (u + v * 0.12) % 3 < 0.8 ? '#a8c0c9' : '#6d8794';
        });
        for (let k = 0; k < 9; k++) block(t, 67 + k * 1.4, 40 + k * 0.7, Math.max(2, 25 - k * 2.6), 1.6, 5, 2, { mat: flat('#bba58c'), top: '#d0bca2' });
        const r1 = t.q(62, 52, 14);
        rock(t.ctx, r1.x - 6, r1.y + 2, 12, 14, '#b9593a');
        const r2 = t.q(70, 36, 10);
        rock(t.ctx, r2.x + 3, r2.y + 2, 9, 13, '#c2633f');
      });
      L.run();
      crowd(t, 76, 48, 22, 14, 8, 5, (i, j) => G.h(i, j));
    });
    const j = 62 + (f % 2) * 1.4;
    car(s, 12 + j * 1.35 - 1, j, '#e06a9a', { len: 6, h: 2.6 });
  }, 2, 2);
}

export function wave(): LandmarkSprite {
  return scene((s) => {
    const { ctx } = s;
    // The Wave: cross-bedded Navajo sandstone scooped into troughs, thin layers bending with every slope
    const G = relief((i, j) => {
      const m = 42 + sway(i * 0.055) * 13;
      const t1 = Math.exp(-(((j - m) / 11) ** 2));
      const t2 = Math.exp(-(((j - 12 - i * 0.18) / 8) ** 2)) * ramp(30, 60, i);
      const crest = 46 + sway(i * 0.05 + 1) * 9 + Math.cos(j * 0.07) * 6 + 26 * ramp(26, 0, j) + 14 * ramp(20, 0, i);
      return Math.max(3, crest - t1 * 40 - t2 * 22);
    });
    const cols = ['#c65f36', '#d97b4a', '#efc292', '#f8e6cc', '#e2935c', '#b85530', '#f3d3aa', '#d16c3e'];
    land(s, G, (i, j, z) => {
      // the beds are tilted and draped, so contour lines sweep across the bowl
      const b = z * 0.62 + sway(i * 0.05 + j * 0.03) * 7 + (i - j) * 0.09 + fbm(i * 0.03, j * 0.03, 5, 2) * 9;
      const k = Math.floor(b);
      const c = cols[h2(k, 6) % cols.length];
      return b - k < 0.16 ? shade(c, 0.8) : c;
    }, 0.3);
    for (let k = 0; k < 6; k++) {
      const i = 24 + k * 15;
      const j = 42 + sway(i * 0.055) * 13 + (k % 2) * 3;
      const q = s.q(i, j, G.h(i, j));
      person(ctx, q.x, q.y, pick(CLOTH, k + 4), pick(SKIN, k), '#efe6d0');
    }
  });
}

export function mesaVerde(): LandmarkSprite {
  return scene((s) => {
    const { ctx } = s;
    // Cliff Palace: sandstone rooms, towers and kivas under a vast alcove in the canyon wall
    const H = 162;
    const J = 24;
    const cliff = strata(['#c08d62', '#cb9a70', '#b27f57', '#d6a97e'], 13);
    const roofAt = (u: number) => {
      const t = (u - 62) / 56;
      return Math.abs(t) < 1 ? 48 + 66 * (1 - t * t) ** 0.55 + (vn(u * 0.25, 2, 3) - 0.5) * 7 : 0;
    };
    // mesa top with pinon and juniper
    topOf(s, 0, 0, H, RA, J, (() => {
      const g = grass('#7d8149', 3);
      return (u, v) => g(u, v / 2.45);
    })());
    wallX(s, RA, 0, 0, J, H, (u, z) => cliff(RA, u, z, 9));
    wallY(s, 0, J, 0, RA, H, (u, z) => {
      const top = roofAt(u);
      if (z < top) {
        // inside the alcove: smoke-dark ceiling fading to a lit back wall
        const d = top - z;
        return d < 2 ? '#3a2a20' : d < 9 + vn(u * 0.3, 1, 4) * 8 ? '#4a362a' : d < 24 + vn(u * 0.4, z * 0.1, 5) * 10 ? '#66493a' : vn(u * 0.4, z * 0.2, 6) > 0.6 ? '#8a6448' : '#7b5840';
      }
      const st = vn(u * 0.5, 3, 7);
      if (st > 0.66 && z > H - (st - 0.5) * 320) return vn(u * 2, z * 0.06, 2) > 0.45 ? '#7f5a42' : '#8f684c';
      return cliff(u, J, z, 9);
    }, 0.8);
    for (let k = 0; k < 46; k++) {
      const q = s.q(h2(k, 1) % 126, h2(k, 2) % 22, H);
      tree(ctx, q.x, q.y, 4 + (k % 3), pick(['#4d6238', '#5b7040', '#3f5633'], k));
    }
    // talus slope and ledge in front of the wall
    const G = relief((i, j) => (j < J ? 0 : (j < 46 + vn(i * 0.1, 3) * 3 ? 38 : 38 * clamp(1 - (j - 48) / 17) ** 1.3) + fbm(i * 0.12, j * 0.12, 5) * 5 * ramp(46, 52, j)));
    const dirt = earth('#c29a6c', 4);
    const slope = grass('#7c824a', 6);
    land(s, G, (i, j, z, st) => (j < J + 0.2 ? null : j < 47 && st < 1 ? dirt(i, j) : st > 1.6 ? cliff(i, j, z, st) : fbm(i * 0.13, j * 0.13, 3) > 0.55 ? dirt(i, j) : slope(i, j)));
    const L = layer();
    const Z = 38;
    const room = (i: number, j: number, a: number, b: number, h: number, seed: number) => L.add(i + j + b / 2, () => {
      const m = stone(pick(['#d3a97c', '#c99d70', '#dcb48a'], seed), 2, 1.1, seed);
      const door: Mat = (u, z) => {
        const d = Math.abs(u - a / 2);
        // T-shaped doorway and a small square window above
        if ((z > 1 && z < 4 && d < 0.4) || (z >= 4 && z < 7 && d < 0.85)) return '#33241a';
        if (h > 15 && Math.abs(z - h + 5) < 1.4 && d < 0.6) return '#33241a';
        return z > h - 1 ? '#b48a60' : m(u, z);
      };
      block(s, i, j, Z, a, b, h, { mat: door, matX: m, top: '#a88460' });
      if (h2(seed, 3) % 2) for (let k = 0; k < 3; k++) {
        const q = s.q(i + 1 + k * 1.6, j + b, Z + h - 2.5);
        px(ctx, q.x - 0.5, q.y, 1.5, 0.75, '#6a4a32');
      }
    });
    for (let k = 0; k < 15; k++) room(14 + k * 6.5, 25 + (k % 3), 6, 6, 12 + (h2(k, 3) % 4) * 6, k);
    for (let k = 0; k < 11; k++) if (k !== 3 && k !== 7) room(16 + k * 8.6, 33 + (k % 2), 6, 5, 7 + (h2(k, 5) % 3) * 3, k + 20);
    L.add(76, () => turned(s, 44, 34, Z, 34, (z) => 3.3 - z * 0.022, (az, z) => {
      const m = stone('#d9b186', 2, 0.05, 7)(az, z);
      return z > 22 && z < 26 && Math.abs((az * 6) % 1 - 0.5) < 0.12 ? '#33241a' : m;
    }, '#8a6748'));
    L.add(120, () => {
      const m = stone('#d3a97c', 2, 1.1, 9);
      block(s, 82, 28, Z, 6, 7, 46, { mat: m, win: { du: 3, dz: 11, w: 0.9, h: 3, z0: 8, frame: null, glass: '#33241a' }, top: '#8a6748' });
    });
    L.run();
    for (const i of [30, 56, 74, 98]) {
      const q = s.q(i, 42, Z + 0.5);
      ell(ctx, q.x, q.y, 9, 4.5, '#d9b88e');
      ell(ctx, q.x, q.y, 7.5, 3.7, '#4a3426');
      ell(ctx, q.x + 1, q.y + 1.2, 6, 2.3, '#7a583e');
      line(ctx, q.x - 1, q.y + 2, q.x + 1, q.y - 6, '#9c7b54', 0.5);
      line(ctx, q.x + 1, q.y + 2.5, q.x + 3, q.y - 5.5, '#9c7b54', 0.5);
    }
    crowd(s, 20, 44, 88, 3, 10, 4, Z + 1);
    for (const i of [24, 88]) {
      const a = s.q(i, 47, Z);
      const b = s.q(i, 56, 16);
      for (const d of [0, 2.5]) line(ctx, a.x + d, a.y - 2, b.x + d, b.y, '#a5835a', 0.75);
      for (let k = 0; k < 13; k++) px(ctx, a.x + ((b.x - a.x) * k) / 13, a.y - 2 + ((b.y - a.y + 2) * k) / 13, 3, 0.5, '#8a6a48');
    }
    for (let k = 0; k < 44; k++) {
      const i = h2(k, 11) % 126;
      const j = 52 + (h2(k, 12) % 31);
      const q = s.q(i, j, G.h(i, j));
      if (k % 4) tree(ctx, q.x, q.y, 4 + (k % 3), pick(['#4d6238', '#5b7040', '#6d7a45'], k));
      else rock(ctx, q.x, q.y, 4, 4, '#bb8c62');
    }
  });
}

export function threeSisters(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    // the Three Sisters stepping down from the sandstone escarpment into the blue haze of the Jamison Valley
    const sis: [number, number, number, number][] = [[56, 47, 6.4, 124], [69, 51, 5.8, 114], [81, 55, 5.2, 100]];
    const edge = (i: number) => 24 + (fbm(i * 0.06, 3, 4) - 0.5) * 16 + 7 * Math.exp(-(((i - 52) / 9) ** 2)) + 13 * Math.exp(-(((i - 24) / 9) ** 2));
    const G = s.once(() => relief((i, j) => {
      const d = j - edge(i);
      let z = 100 * ramp(1.2, -0.6, d) + (d < 0 ? fbm(i * 0.08, j * 0.08, 5) * 6 : 0);
      z = Math.max(z, 44 * clamp(1 - Math.max(0, d) / 20) ** 1.2 * (0.75 + fbm(i * 0.1, j * 0.1, 6) * 0.5));
      for (const [ci, cj, r, h] of sis) {
        const e = hyp(i - ci, j - cj) / (r * (0.85 + vn(i * 0.5, j * 0.5, 8) * 0.3));
        if (e < 1.12) z = Math.max(z, h * (1 - 0.34 * e ** 4) - Math.max(0, e - 0.35) * 10);
        else if (e < 2.3) z = Math.max(z, 44 * (1 - (e - 1.1) / 1.2));
      }
      return z + fbm(i * 0.05, j * 0.05, 9) * 5;
    }));
    const wood = ['#4a7466', '#3f6a5c', '#57826f', '#4f7a5e'];
    s.still((t) => {
      const cl = strata(['#d39a5e', '#e0ae76', '#c4874e', '#dca468', '#b57a4a'], 8);
      const scrub = grass('#6f8450', 4);
      land(t, G, (i, j, z, st) => {
        const d = j - edge(i);
        if ((st > 1.8 && z > 36) || ((i > 127.4 || j > 83.4) && z < G.h(i, j) - 1.5)) return vn((i - j) * 0.5, z * 0.05, 3) > 0.76 ? '#8f7357' : cl(i, j, z, st);
        if (d < 1 || z > 60) return scrub(i, j);
        return wood[(fbm(i * 0.7, j * 0.7, 4, 2) * 4) | 0];
      });
      const L = layer();
      for (let k = 0; k < 330; k++) {
        const i = (h2(k, 1) % 508) / 4;
        const j = (h2(k, 2) % 330) / 4;
        const z = G.h(i, j);
        const d = j - edge(i);
        if ((d > -1.5 && d < 3) || z > 112 || (z > 48 && d > 0) || !G.see(i, j) || (i > 16 && i < 34 && d < 0)) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, z);
          tree(t.ctx, q.x, q.y, 3.5 + (k % 4) * 0.8, d < 0 ? pick(['#5f7a44', '#6d8650'], k) : pick(wood, k));
        });
      }
      L.run();
      // Echo Point lookout
      const e = edge(24);
      block(t, 17, e - 9, 101, 14, 8.6, 3, { mat: stone('#c4b8a2', 2, 1.4), top: '#d6ccba' });
      crowd(t, 18, e - 8, 12, 7, 11, 4, 104);
      fence(t, 17, e - 0.6, 31, e - 0.6, 104, 4, '#7d8084', 1.5);
      fence(t, 31, e - 9, 31, e - 0.6, 104, 4, '#7d8084', 1.5);
    });
    const a = s.q(6, 14, 122);
    const b = s.q(124, 14, 122);
    for (const [q, i] of [[a, 6], [b, 124]] as const) {
      px(ctx, q.x - 1, q.y, 2, 122 - G.h(i, 14), '#7d868c');
      px(ctx, q.x - 3, q.y, 6, 1, '#5d666c');
    }
    cable(ctx, a.x, a.y, b.x, b.y, 7);
    const t = 0.18 + pace(f, 4) * 0.05;
    gondola(ctx, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t + 28 * t * (1 - t), '#e0b13c', 1.1);
    const hz = s.q(64, 62);
    for (let k = 0; k < 16; k++) ell(ctx, hz.x - 130 + k * 17 + pace(f, 4), hz.y - 14 + (h2(k, 2) % 28), 34, 5, 'rgba(142,176,214,0.13)');
  }, 4, 2);
}

// ---------------------------------------------------------------- deserts

function deathValley(): LandmarkSprite {
  return scene((s) => {
    const { ctx } = s;
    // Badwater Basin: salt polygons under the Panamints, Mesquite Flat dunes, the sea-level sign, the giant thermometer
    const M = massif([{ i: 6, j: 24, h: 108, r: 34, spurs: 10 }, { i: 30, j: 2, h: 126, r: 32, spurs: 10 }, { i: 62, j: 0, h: 92, r: 28, spurs: 8 }, { i: 0, j: 58, h: 62, r: 24 }, { i: 90, j: 0, h: 44, r: 20 }], 5, 0.3);
    const dune = (i: number, j: number) => {
      const w = i * 0.12 + j * 0.05 + vn(i * 0.06, j * 0.06, 4) * 2.4;
      return ramp(92, 104, i) * ramp(46, 34, j) * ramp(4, 12, j + 6) * (7 + 20 * (1 - Math.abs(Math.sin(w * 1.6))) ** 1.3);
    };
    const G = relief((i, j) => Math.max(M(i, j), dune(i, j)));
    const salt = plates('#f1eee6', 3.4, '#ffffff', 5);
    const crack = plates('#e9e4d8', 3.4, '#cfc6b4', 5);
    const up = alpineSoil('#8d6f58', 1e9);
    const sd = sand('#e3c390', 3);
    const fan = earth('#b79a7c', 4);
    land(s, G, (i, j, z, st) => {
      if (dune(i, j) > 1.5) return sd(i, j);
      if (z > 9 + vn(i * 0.2, j * 0.2) * 8) {
        const t = Math.floor(z / 9 + vn(i * 0.1, j * 0.1, 7) * 3) % 5;
        return st > 0.6 && t === 0 ? '#b08a68' : t === 3 ? '#76584a' : up(i, j, z, st);
      }
      if (z > 1) return fan(i, j);
      return (vn(i * 0.09, j * 0.09, 8) > 0.45 ? salt : crack)(i, j) ?? '#f1eee6';
    });
    for (let i = 44; i < 98; i += 1) block(s, i, 60, 0, 0.8, 5, 1.2, { mat: flat('#8a7258'), top: pick(['#b39a78', '#a88f6e', '#bca482'], h2(i, 4)) });
    signY(s, 48, 58.6, 0, 'BADWATER BASIN', 0.75, '#f4ecd8', '#6a4c34', 9);
    signY(s, 56, 58.7, -7, '-282 FT', 0.75, '#f4ecd8', '#6a4c34', 7);
    // the visitor-centre thermometer
    const th = (z: number) => (z > 76 ? '#2b3036' : z < 9 ? '#2b3036' : '#f2efe8');
    block(s, 108, 62, 0, 7, 3, 88, { mat: (u, z) => (z > 10 && z < 74 && Math.abs(u - 2) < 0.55 ? (z < 60 ? '#d8402e' : '#d9d4c8') : z > 10 && z < 74 && u > 3.2 && u < 3.2 + (Math.floor(z / 4) % 3 === 0 ? 2.4 : 1.4) && z % 4 < 0.6 ? '#4a4f55' : th(z)), matX: (_, z) => th(z), top: '#d9d4c8' });
    const t = s.q(109.4, 65, 77);
    ell(ctx, t.x + 4, t.y - 4.5, 3, 3, '#e0b13c');
    car(s, 92, 74, '#b83a2c', { len: 7 });
    car(s, 104, 74, '#dcdad2', { len: 7 });
    crowd(s, 40, 44, 52, 28, 13, 3);
  }, 1, 3);
}

function huacachina(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    // Huacachina: a green lagoon ringed with palms at the foot of towering knife-edged dunes
    // crest lines [from i, j, height, to i, j, height] with arms reaching down toward the oasis
    const crests = [
      [2, 66, 40, 7, 40, 82], [7, 40, 82, 15, 12, 128], [15, 12, 128, 44, 5, 84], [44, 5, 84, 72, 6, 108], [72, 6, 108, 102, 3, 62], [102, 3, 62, 126, 12, 46],
      [15, 12, 128, 34, 28, 48], [72, 6, 108, 86, 24, 44], [126, 12, 46, 120, 44, 14], [7, 40, 82, 24, 54, 28],
    ];
    const l = (i: number, j: number) => dist(i, j, 66, 52, 20, 11) + (vn(i * 0.14, j * 0.14, 4) - 0.5) * 0.16;
    const G = s.once(() => relief((i, j) => {
      // star dunes: sand lies at its angle of repose on both sides of long winding crests
      const x = i + (vn(i * 0.06, j * 0.06, 5) - 0.5) * 11;
      const y = j + (vn(i * 0.06, j * 0.06, 9) - 0.5) * 11;
      let z = 0;
      for (const [i0, j0, h0, i1, j1, h1] of crests) {
        const u = clamp(((x - i0) * (i1 - i0) + (y - j0) * (j1 - j0)) / ((i1 - i0) ** 2 + (j1 - j0) ** 2));
        z = Math.max(z, h0 + (h1 - h0) * u - 2.5 * hyp(x - i0 - (i1 - i0) * u, y - j0 - (j1 - j0) * u));
      }
      return z > 16 ? z : 16 * Math.exp((z - 16) / 7) * ramp(0.96, 1.5, l(i, j));
    }));
    const lag = water('#3d7f6c', f, 0.8);
    tide(s, (i, j) => (l(i, j) < 1.02 ? 0 : NaN), (_, i, j) => lag(i, j), 44, 38, 90, 66);
    s.still((t) => {
      const sd = sand('#e0b27a', 4);
      const yard = earth('#c9a878', 5);
      land(t, G, (i, j, z) => {
        if ((i > 127.4 || j > 83.4) && z < G.h(i, j) - 1.5) return sd(i + j, z * 0.45);
        return l(i, j) < 1 ? null : l(i, j) < 1.08 ? '#8a9a58' : l(i, j) < 1.75 && z < 5 ? yard(i, j) : sd(i, j);
      }, 0.2);
      const L = layer();
      for (let k = 0; k < 34; k++) {
        const a = (k / 34) * Math.PI * 2;
        const r = 1.2 + (h2(k, 3) % 8) * 0.03;
        const i = 66 + Math.cos(a) * 20 * r;
        const j = 52 + Math.sin(a) * 11 * r;
        L.add(i + j, () => {
          const q = t.q(i, j);
          if (k % 4 === 3) tree(t.ctx, q.x, q.y, 6, '#5d7f3c');
          else palm(t.ctx, q.x, q.y, 13 + (h2(k, 5) % 9), k % 2 ? 2 : -2, '#4b8a40', 0.75);
        });
      }
      const wall = ['#f0ead8', '#e3a878', '#c9d8dc', '#e8d28c'];
      for (let k = 0; k < 11; k++) {
        const a = (k / 11) * Math.PI * 2 + 0.2;
        const i = 63 + Math.cos(a) * 32;
        const j = 49 + Math.sin(a) * 21;
        if (j > 76 || G.h(i, j) > 14) continue;
        L.add(i + j + 3, () => block(t, i, j, G.h(i + 3, j + 3) - 1, 7, 6, 9 + (k % 3) * 3, { mat: plaster(pick(wall, k), k), win: { du: 2.4, w: 1.1, h: 3, z0: 2.5, dz: 6, frame: '#f4efe2' }, cornice: shade(pick(wall, k), 1.05), top: '#cbbd9e' }));
      }
      L.run();
      crowd(t, 40, 64, 52, 12, 11, 6);
    });
    for (let k = 0; k < 3; k++) boat(s, 58 + k * 6, 49 + (k % 2) * 4 + (f % 2) * 0.3, 4, 1.8, pick(['#e8e6df', '#c94f43', '#3f7fb5'], k), { h: 1.6 });
    // sandboarders on the slip face, a tubular buggy on the crest
    for (let k = 0; k < 3; k++) {
      const u = k + (f % 4) / 4;
      const i = 28 + u * 4.4;
      const j = 20 + u * 4.4;
      const q = s.q(i, j, G.h(i, j));
      line(ctx, q.x - 4, q.y - 0.5, q.x + 4, q.y + 2, '#c23a2e', 1);
      person(ctx, q.x, q.y + 0.5, CLOTH[0], SKIN[1]);
    }
    const bi = 100 + pace(f, 4) * 1.5;
    const bz = G.h(bi + 3, 26);
    for (const [a, b] of [[0.6, 0], [4.8, 0], [0.6, 3], [4.8, 3]]) {
      const q = s.q(bi + a, 25 + b, bz + 1.5);
      ell(ctx, q.x, q.y, 1.7, 1.9, '#23272b');
    }
    block(s, bi, 25.4, bz + 1.5, 5.6, 2.4, 1.6, { mat: flat('#e0a92e') });
    for (const [a, b] of [[1, 0.4], [3.6, 0.4], [1, 2.2], [3.6, 2.2]]) {
      const q = s.q(bi + a, 25.4 + b, bz + 3);
      px(ctx, q.x, q.y - 4, 0.5, 4, '#2d3436');
    }
    const r0 = s.q(bi + 1, 25.8, bz + 7);
    const r1 = s.q(bi + 3.8, 25.8, bz + 7);
    line(ctx, r0.x, r0.y, r1.x, r1.y, '#2d3436', 0.5);
    line(ctx, r0.x - 3.6, r0.y + 1.8, r1.x - 3.6, r1.y + 1.8, '#2d3436', 0.5);
  }, 4, 3);
}

function whiteSands(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    // White Sands: blinding gypsum dunes, soaptree yuccas, the curved picnic shelters, children on saucers
    const M = massif([{ i: 10, j: 4, h: 58, r: 26 }, { i: 40, j: 0, h: 66, r: 28 }, { i: 72, j: 0, h: 50, r: 24 }, { i: 104, j: 0, h: 56, r: 24 }, { i: 0, j: 40, h: 40, r: 20 }], 4, 0.3);
    const G = s.once(() => relief((i, j) => {
      const w = i * 0.026 + j * 0.034 + vn(i * 0.03, j * 0.03, 6) * 1.25;
      const u = w - Math.floor(w);
      const saw = u < 0.72 ? ramp(0, 0.72, u) : 1 - (u - 0.72) / 0.28;
      const far = Math.min(i, j);
      return Math.max(M(i, j), 3 + 22 * saw * ramp(6, 24, far) * ramp(RB + 8, RB - 14, j) * (0.5 + vn(i * 0.05, j * 0.05, 9)));
    }));
    s.still((t) => {
      const sd = sand('#eef0f2', 5);
      const up = alpineSoil('#8b8ea6', 1e9);
      land(t, G, (i, j, z, st) => {
        const m = M(i, j);
        return m > 5 && m >= z - 1 ? up(i, j, z, st) : sd(i, j);
      }, 0.15);
      const L = layer();
      for (let k = 0; k < 24; k++) {
        const i = h2(k, 1) % 124;
        const j = 22 + (h2(k, 2) % 60);
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          if (k % 3 === 0) return bush(t.ctx, q.x, q.y, 2.5, '#9aa07a');
          const h = 5 + (k % 4) * 2;
          px(t.ctx, q.x - 0.5, q.y - h, 1.5, h, '#8d7a58');
          for (let r = 0; r < 13; r++) line(t.ctx, q.x, q.y - h, q.x + Math.cos(r * 0.52) * 5, q.y - h - 2 + Math.sin(r * 0.52) * 4, r % 2 ? '#7f9a5c' : '#5f7a46', 0.5);
          if (k % 4 === 1) px(t.ctx, q.x, q.y - h - 11, 0.75, 9, '#d9d2a8');
        });
      }
      for (const [i, j] of [[92, 58], [108, 44], [76, 72], [106, 74]]) L.add(i + j, () => {
        const z = G.h(i + 3, j + 3);
        block(t, i + 1.5, j + 2, z, 3.5, 1.4, 3, { mat: flat('#a9b2b6') });
        // corrugated windbreak curling over the table
        tex(t, [i, j - 0.6, z], [7, 0, 0], [0, 0, 9], 0.98, (u) => (u % 1 < 0.5 ? '#e8e4d8' : '#cfc9ba'));
        tex(t, [i, j - 0.6, z + 9], [7, 0, 0], [0, 4, 3.4], 1.05, (u) => (u % 1 < 0.5 ? '#f3dca4' : '#e2c684'));
        tex(t, [i, j + 3.4, z + 12.4], [7, 0, 0], [0, 1.4, -1.6], 0.9, (u) => (u % 1 < 0.5 ? '#d9705a' : '#c65c48'));
      });
      L.run();
      crowd(t, 62, 48, 50, 30, 9, 8, (i, j) => G.h(i, j));
    });
    // two sledge runs, three sledges one gap apart on each
    for (let n = 0; n < 6; n++) {
      const k = n % 2;
      const u = ((n >> 1) + (f % 4) / 4) * 5;
      const i = 36 + k * 18 + u;
      const j = 40 + k * 8 + u;
      const q = s.q(i, j, G.h(i, j));
      ell(ctx, q.x, q.y, 3.6, 1.8, shade(pick(['#c94f43', '#3f7fb5', '#e0b13c', '#4e9a5c'], k), 0.75));
      ell(ctx, q.x, q.y - 0.5, 3.4, 1.5, pick(['#c94f43', '#3f7fb5', '#e0b13c', '#4e9a5c'], k));
      person(ctx, q.x, q.y, pick(CLOTH, k + 3), pick(SKIN, k));
    }
  }, 4, 3);
}
export function desert(p: Params): LandmarkSprite {
  const k = style(p, 'whitesands');
  return k === 'deathvalley' ? deathValley() : k === 'huacachina' ? huacachina() : whiteSands();
}

/** Joshua tree: shaggy forking trunk, each arm ending in a ball of spikes. */
function joshuaTree(s: Sc, x: number, y: number, h: number, seed: number) {
  const { ctx } = s;
  ell(ctx, x - 2, y, 5, 1.4, 'rgba(30,24,30,0.3)');
  const arm = (x0: number, y0: number, len: number, a: number, w: number, n: number) => {
    const x1 = x0 + Math.cos(a) * len;
    const y1 = y0 - Math.sin(a) * len;
    for (let k = 0; k <= len * 2; k++) {
      const t = k / (len * 2);
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      px(ctx, cx - w / 2, cy, w, 0.5, k % 3 ? '#7d6a50' : '#5a4a38');
      px(ctx, cx + w / 2 - 0.5, cy, 0.5, 0.5, '#a08a68');
    }
    if (n > 0) {
      const hv = h2(seed, n, Math.round(a * 10));
      arm(x1, y1, len * 0.62, a + 0.5 + (hv % 5) * 0.08, w * 0.8, n - 1);
      arm(x1, y1, len * 0.58, a - 0.55 - ((hv >> 4) % 5) * 0.08, w * 0.8, n - 1);
    } else {
      for (let r = 0; r < 15; r++) {
        const b = r * 0.42;
        line(ctx, x1, y1, x1 + Math.cos(b) * 3.4, y1 - 0.5 - Math.sin(b) * 3, Math.cos(b) > 0.1 ? '#8fa05c' : '#566a3c', 0.5);
      }
      px(ctx, x1 - 0.5, y1 - 1, 1.5, 1.5, '#a9b56c');
    }
  };
  arm(x, y, h * 0.5, Math.PI / 2 + ((seed % 7) - 3) * 0.04, 2.5, 2);
}
export function joshua(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;

    s.still((t) => {
      // dusk: stars over monzogranite domes and Joshua trees
      const m = t.q(0, 0);
      stars(t.ctx, m.x - 150, m.y - 140, 380, 120, 130, 4);
      const piles: [number, number, number, number][] = [[18, 12, 15, 70], [62, 4, 12, 46], [96, 8, 13, 54], [4, 48, 10, 34], [118, 34, 9, 30]];
      const G = relief((i, j) => {
        let z = fbm(i * 0.07, j * 0.07, 4) * 6;
        for (const [ci, cj, r, h] of piles) {
          const d = hyp(i - ci, j - cj) / (r * (0.85 + fbm(i * 0.12, j * 0.12, ci) * 0.4));
          if (d < 1) z = Math.max(z, h * 0.7 * (1 - d * d));
        }
        return z;
      });
      const soil2 = earth('#b39367', 3);
      const gran = ['#b8967a', '#c8a688', '#d6b89a', '#a88468'];
      land(t, G, (i, j, z, st) => (z > 9 ? (vn(i * 0.23 * 4, j * 0.9 + z * 0.1, 4) < 0.14 ? '#8a6a54' : gran[(vn(i * 0.5, j * 0.5 + z * 0.08, 8) * 4) | 0]) : st > 1 ? gran[0] : soil2(i, j)));
      const L = layer();
      // monzogranite boulders heaped on each dome, the biggest at the foot
      for (const [ci, cj, r, h] of piles) for (let k = 0; k < r * 4; k++) {
        const a = (h2(k, ci, 1) % 628) / 100;
        const d = ((h2(k, ci, 2) % 100) / 100) ** 0.6 * r * 0.95;
        const i = clamp(ci + Math.cos(a) * d, 2, 125);
        const j = clamp(cj + Math.sin(a) * d, 2, 82);
        const w = 5 + (h2(k, ci, 3) % 8) * (0.4 + (d / r) * 0.7);
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j) - 1);
          rock(t.ctx, q.x, q.y, w, w * (0.85 + (k % 4) * 0.15) + h * 0.05, pick(['#c2a182', '#cfb090', '#b4927a', '#d6ba9c'], k));
        });
      }
      for (let k = 0; k < 46; k++) {
        const i = h2(k, 3) % 125;
        const j = h2(k, 4) % 82;
        if (G.h(i, j) > 9 || (i > 62 && i < 94 && j > 56 && j < 80)) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          if (k % 2) joshuaTree({ ...t }, q.x, q.y, 14 + (h2(k, 5) % 13), h2(k, 6) % 97);
          else if (k % 4 === 0) rock(t.ctx, q.x, q.y, 4 + (k % 5), 4 + (k % 4), '#c2a182');
          else bush(t.ctx, q.x, q.y, 2, '#a89a5c');
        });
      }
      L.add(60, () => {
        const q = t.q(22, 24, G.h(22, 24) * 0.7);
        person(t.ctx, q.x, q.y, '#c94f43');
        line(t.ctx, q.x + 1, q.y - 7, q.x + 4, q.y - 24, '#e0b13c', 0.5);
      });
      L.run();
      const tq = t.q(70, 64, 3);
      tent(t.ctx, tq.x, tq.y, '#d9762c', 8);
      car(t, 82, 62, '#e6e0d0', { len: 8, bus: true, z: 3 });
    });
    const fi = s.q(77, 73, 3);
    ell(ctx, fi.x, fi.y, 9, 4.5, 'rgba(255,170,70,0.2)');
    for (let k = 0; k < 7; k++) rock(ctx, fi.x + Math.cos(k * 0.9) * 3.5, fi.y + 0.5 + Math.sin(k * 0.9) * 1.7, 1, 1, '#8d857a');
    const hh = 5 + (f % 2) * 1.5;
    poly(ctx, [[fi.x - 2, fi.y], [fi.x + 2, fi.y], [fi.x + (f % 2 ? 0.8 : -0.8), fi.y - hh]], '#ee7a24');
    poly(ctx, [[fi.x - 1, fi.y], [fi.x + 1, fi.y], [fi.x, fi.y - hh * 0.6]], '#ffd97a');
    person(ctx, fi.x + 7, fi.y + 1, '#3f7fb5', '#c68642');
    person(ctx, fi.x - 7, fi.y + 2, '#4e9a5c');

  }, 2, 3);
}

// ---------------------------------------------------------------- big trees and big rocks

/** Sequoia trunk: deep vertical furrows in cinnamon bark, flaring at the foot. */
function sequoiaTrunk(s: Sc, i: number, j: number, r: number, h: number, seed: number, scar = false) {
  const bark = ['#74371f', '#934a2a', '#a95c36', '#bb7044', '#84402a'];
  turned(s, i, j, 0, h, (z) => r * (1 - 0.2 * (z / 230)) + r * 0.62 * Math.exp(-z / (r * 2.6)), (az, z) => {
    const u = az * 6.283 * r;
    const w = u * 1.35 + sway(z * 0.035 + seed) * 0.7 + vn(u * 0.4, z * 0.03, seed) * 2;
    if (scar && Math.abs(az - 0.1) < 0.028 * clamp(1 - z / 46) ** 0.5 && z < 46) return z < 40 ? '#1f1613' : '#3a241c';
    const e = w - Math.floor(w);
    return e < 0.2 ? '#5a2a1a' : bark[h2(Math.floor(w), Math.floor(z / 26 + (h2(Math.floor(w), 2) % 9) / 9), seed) % 5];
  });
}
export function sequoia(): LandmarkSprite {
  return scene((s) => {
    const { ctx } = s;
    // the Giant Forest: General Sherman, 11 m through at the foot, among lesser sequoias and firs
    const g1 = earth('#7d6748', 3);
    const g2 = grass('#64803f', 4);
    const path = (i: number, j: number) => Math.abs(j - 70 - sway(i * 0.06) * 4) < 3;
    ground(s, (i, j) => (path(i, j) ? '#a39078' : fbm(i * 0.09, j * 0.09, 6) > 0.55 ? g2(i, j) : g1(i, j)));
    const L = layer();
    const crown = (i: number, j: number, z: number, r: number, seed: number) => {
      const q = s.q(i, j, z);
      for (let k = 0; k < 6; k++) {
        const hv = h2(k, seed);
        const d = k % 2 ? 1 : -1;
        const y = q.y - k * 13 + 30;
        const x = q.x + d * (r * 2.83 + 7 + (hv % 9));
        line(ctx, q.x + d * r * 2, y + 4, x, y, '#7a3f26', 1.5);
        tree(ctx, x, y + 9, 7 + (hv % 4), pick(['#3c6236', '#4a7340', '#34562f'], k));
      }
      for (let k = 0; k < 8; k++) tree(ctx, q.x + ((h2(k, seed, 2) % 20) - 10), q.y - 22 - k * 2.4, 7 - k * 0.4, pick(['#34562f', '#3c6236', '#4a7340'], k));
    };
    for (const [i, j, r, h, k] of [[12, 6, 3.4, 196, 1], [44, 4, 3, 206, 2], [98, 8, 3.6, 204, 3], [5, 44, 3.2, 180, 4], [119, 30, 3.4, 196, 5], [78, 3, 2.6, 200, 6]]) L.add(i + j, () => {
      sequoiaTrunk(s, i, j, r, h, k);
      crown(i, j, h - 30, r, k + 3);
    });
    for (let k = 0; k < 40; k++) {
      const i = h2(k, 1) % 126;
      const j = h2(k, 2) % 82;
      if (dist(i, j, 62, 40, 26, 22) < 1 || path(i, j)) continue;
      L.add(i + j, () => {
        const q = s.q(i, j);
        if (k % 3) pine(ctx, q.x, q.y, 22 + (h2(k, 3) % 24), pick(['#2f5a3a', '#3a6844'], k));
        else for (let a = 0; a < 7; a++) line(ctx, q.x, q.y, q.x - 4 + a * 1.3, q.y - 4 + Math.abs(a - 3) * 0.8, '#6d9444', 0.5);
      });
    }
    L.add(102, () => {
      sequoiaTrunk(s, 62, 40, 9.2, 214, 9, true);
      // first great limbs, thicker than most trees, and tufts of foliage far up
      const q = s.q(62, 40);
      for (const [y, d, len] of [[138, 1, 26], [160, -1, 30], [182, 1, 22], [196, -1, 18]]) {
        for (let k = 0; k < len; k += 0.5) px(ctx, q.x + d * (22 + k), q.y - y - k * 0.35 - (k / len) ** 2 * 8, 1, 4.5 - (k / len) * 2.5, k % 3 < 1 ? '#84452a' : '#a05a38');
        for (let k = 0; k < 5; k++) tree(ctx, q.x + d * (16 + len) + ((h2(k, y) % 22) - 11), q.y - y - 6 + (h2(y, k) % 12), 6 + (k % 3), pick(['#3c6236', '#4a7340', '#58824a'], k));
      }
      for (let k = 0; k < 15; k++) tree(ctx, q.x - 34 + (h2(k, 5) % 68), q.y - 196 - (h2(k, 6) % 14), 7 + (k % 4), pick(['#3c6236', '#4a7340', '#58824a'], k));
    });
    L.run();
    // rail fence round the roots and the crowd that gives the scale
    let a0 = -0.6;
    for (let a = -0.42; a < 2.3; a += 0.18) {
      fence(s, 62 + Math.cos(a0) * 22, 40 + Math.sin(a0) * 20, 62 + Math.cos(a) * 22, 40 + Math.sin(a) * 20, 0, 4, '#a0835f', 4);
      a0 = a;
    }
    signY(s, 82, 64, 0, 'GENERAL SHERMAN', 0.75, '#f0e4c4', '#6a4a30', 5);
    crowd(s, 40, 66, 70, 9, 20, 3);
  });
}

export function devilsTower(): LandmarkSprite {
  return scene((s) => {
    const { ctx } = s;
    // Devils Tower: hundreds of fluted phonolite columns flaring onto a talus skirt, ponderosas, a prairie-dog town
    const ci = 48;
    const cj = 30;
    const G = relief((i, j) => {
      const d = hyp(i - ci, j - cj);
      return 46 * clamp(1 - Math.max(0, d - 13) / 30) ** 1.25 * (0.85 + fbm(i * 0.12, j * 0.12, 4) * 0.3) + fbm(i * 0.05, j * 0.05, 6) * 7;
    });
    const g = grass('#93a257', 4);
    const tal = earth('#8f8a7a', 5);
    const town = earth('#c4a873', 6);
    land(s, G, (i, j) => {
      const d = hyp(i - ci, j - cj);
      if (dist(i, j, 104, 66, 20, 14) + vn(i * 0.2, j * 0.2) * 0.3 < 1.1) return town(i, j);
      return d < 24 + fbm(i * 0.2, j * 0.2, 3) * 12 ? tal(i, j) : g(i, j);
    });
    const L = layer();
    for (let k = 0; k < 120; k++) {
      const i = (h2(k, 1) % 252) / 2;
      const j = (h2(k, 2) % 164) / 2;
      const d = hyp(i - ci, j - cj);
      if (d < 16 || dist(i, j, 104, 66, 22, 16) < 1 || (d > 44 && k % 2) || !G.see(i, j)) continue;
      L.add(i + j, () => {
        const q = s.q(i, j, G.h(i, j));
        if (k % 5 === 0) rock(ctx, q.x, q.y, 3 + (k % 4), 3 + (k % 3), '#9a9484');
        else pine(ctx, q.x, q.y, 15 + (h2(k, 3) % 12), pick(['#2f4f33', '#3d5f3a', '#496a40'], k));
      });
    }
    L.add(ci + cj, () => {
      const cols = ['#8b8474', '#a0988a', '#b3ab9a', '#c0b8a4', '#968e7c'];
      const n = 44;
      const H = 150;
      turned(s, ci, cj, 36, H, (z) => {
        const t = z / H;
        return 10.6 + 5.6 * (1 - t) ** 2.4 + (t > 0.965 ? -(t - 0.965) * 60 : 0);
      }, (az, z) => {
        const u = az * n;
        const k = Math.floor(u);
        const e = u - k;
        // broken column ends leave a ragged base; joints cross each column at its own height
        if (z < 14 + (h2(k, 4) % 16) * 0.7) return vn(u * 0.9, z * 0.2, 5) > 0.5 ? '#938b79' : '#a49c8a';
        if (e < 0.24) return '#5d584d';
        if (z > H - 6) return vn(u, z * 0.3, 7) > 0.5 ? '#a8a08c' : '#8c8672';
        if ((z + (h2(k, 6) % 30)) % (22 + (h2(k, 7) % 18)) < 0.8) return '#7a7466';
        const lichen = vn(u * 0.5, z * 0.04, 8) > 0.72;
        const c = cols[h2(k, 3) % 5];
        return lichen ? shade(c, 0.88) : e > 0.78 ? shade(c, 1.1) : c;
      }, '#8f9560');
      // the summit is a gently domed acre of grass and broken rock
      const top = s.q(ci, cj, 36 + H);
      for (let k = 0; k < 60; k++) {
        const a = h2(k, 21) % 63;
        const d = Math.sqrt((h2(k, 22) % 100) / 100) * 9.6;
        const x = top.x + Math.cos(a * 0.1) * d * 2.2;
        const y = top.y + Math.sin(a * 0.1) * d * 1.1;
        if (k % 3) px(ctx, x, y - 1, 1.5, 1, pick(['#7d8550', '#a3a86c', '#a8a08c'], k));
        else rock(ctx, x, y, 1.6, 1.6, '#a49c8a');
      }
      const q = s.q(ci, cj, 36);
      for (const [dx, y] of [[10, 84], [15, 98], [-6, 62]]) {
        px(ctx, q.x + dx, q.y + 13 - y, 1.5, 2.5, '#c94f43');
        px(ctx, q.x + dx + 0.25, q.y + 11.5 - y, 1, 1.5, '#e0b13c');
        px(ctx, q.x + dx + 0.5, q.y + 15.5 - y, 0.5, 20, '#e8c25a');
      }
    });
    L.run();
    for (let k = 0; k < 14; k++) {
      const i = 90 + (h2(k, 8) % 30);
      const j = 56 + (h2(k, 9) % 20);
      const q = s.q(i, j, G.h(i, j));
      ell(ctx, q.x, q.y, 3.5, 1.7, '#d8c090');
      ell(ctx, q.x + 0.5, q.y - 0.5, 1.5, 0.8, '#5f4a30');
      if (k % 2 === 0) beast(ctx, q.x + 3, q.y, 'prairiedog');
    }
  });
}

export function cooberPedy(): LandmarkSprite {
  return scene((s) => {
    const { ctx } = s;
    // Coober Pedy: dugout homes and the Serbian church cut into red hills, a moonscape of opal spoil heaps
    const heaps: [number, number, number, number][] = [];
    for (let k = 0; k < 60; k++) {
      const i = (h2(k, 1) % 500) / 4;
      const j = 40 + (h2(k, 2) % 170) / 4;
      if ((i > 74 && i < 100 && j > 62) || heaps.some((h) => hyp(h[0] - i, h[1] - j) < 4.6)) continue;
      heaps.push([i, j, 3 + (k % 4) * 0.8, 6 + (k % 5) * 1.8]);
    }
    // heap heights and owners on the half-step grid of the relief
    const row = 2 * RA + 1;
    const heapZ = new Float32Array(row * (2 * RB + 1));
    const owner = new Uint8Array(heapZ.length);
    heaps.forEach(([ci, cj, r, h], n) => {
      for (let l = Math.max(0, Math.floor((cj - r - 1) * 2)); l <= Math.min(2 * RB, (cj + r + 1) * 2); l++)
        for (let k = Math.max(0, Math.floor((ci - r - 1) * 2)); k <= Math.min(2 * RA, (ci + r + 1) * 2); k++) {
          const d = hyp(k / 2 - ci, l / 2 - cj);
          if (d < r + 0.6) owner[l * row + k] = n + 1;
          if (d < r) heapZ[l * row + k] = Math.max(heapZ[l * row + k], h * (1 - d / r) * (0.92 + vn(k / 2, l / 2, 6) * 0.16) + 1);
        }
    });
    const cell = (i: number, j: number) => Math.round(j * 2) * row + Math.round(i * 2);
    const G = relief((i, j) => {
      const hill = j > 38 ? 0 : (30 + fbm(i * 0.06, j * 0.06, 4) * 22) * ramp(27, 25.6, j) + 6 * ramp(38, 27, j) * vn(i * 0.12, 2, 4);
      const z = j < 26.4 ? hill * (0.62 + 0.38 * ramp(26, 12, j)) : fbm(i * 0.08, j * 0.08, 7) * 3;
      return Math.max(z, heapZ[cell(i, j)]);
    });
    const red = earth('#bd6e42', 3);
    const cl = strata(['#c77a4a', '#b5663c', '#d69a6c', '#e3c39c'], 7);
    const pale = ['#ecdcc2', '#dfcaa9', '#d3b78f', '#e6b592'];
    land(s, G, (i, j, z, st) => {
      const n = owner[cell(i, j)];
      if (n) return pale[(vn(i * 1.4 + heaps[n - 1][0], j * 1.4, 4) * 4) | 0];
      return st > 0.8 && j < 30 ? cl(i, j, z, st) : red(i, j);
    });
    // rendered fronts, each different, with verandas
    for (let n = 0; n < 7; n++) {
      if (n === 3) continue;
      const i = 4 + n * 18;
      const c = pick(['#efe2c8', '#dcb894', '#e8d8b4', '#c98f6a'], n);
      const m = windowed(plaster(c, n), 11, 13, { du: 5.5, w: 2.4, h: 4.6, z0: 4.5, frame: '#6a4a34', glass: '#3a4650' }, n);
      wallY(s, i, 28.4, 0, 11, 14, inlay(m, 4.5, 6.6, 0, 9, planks('#5f4030', 0.6)));
      wallX(s, i + 11, 25.6, 0, 2.8, 14, plaster(c, n));
      topOf(s, i, 25.6, 14, 11, 2.8, flat(shade(c, 1.05)));
      tex(s, [i - 0.4, 28.4, 12], [11.8, 0, 0], [0, 2.2, -0.8], 1, (u) => (u % 1 < 0.5 ? '#b9b4a8' : '#a19c90'));
      for (const u of [0, 5.5, 11]) {
        const q = s.q(i + u, 30.6, 0);
        px(ctx, q.x - 0.5, q.y - 11, 1, 11, '#6a5442');
      }
      const v = s.q(i + 6, 13, G.h(i + 6, 13));
      px(ctx, v.x - 1, v.y - 7, 2.5, 7, '#c9ccc8');
      px(ctx, v.x - 1, v.y - 7, 1, 7, '#8f9490');
      px(ctx, v.x - 1.5, v.y - 8, 3.5, 1, '#e3e4de');
    }
    // the Serbian church: stepped sandstone portal and gilded cross
    const m = stone('#d9b184', 3, 1.8, 3);
    wallY(s, 56, 29, 0, 18, 31, (u, z) => {
      const d = Math.abs(u - 9);
      if (z > 31 - Math.max(0, d - 2) * 1.5) return null;
      if (d < 3.6 && z < 17 + Math.sqrt(Math.max(0, 1 - (d / 3.6) ** 2)) * 5) return d > 2.7 ? '#efe0c2' : d > 2.3 || z > 19 ? '#8c5f3e' : planks('#5a3a28', 0.7)(u, z);
      if (Math.abs(z - 25.5) < 1.8 && d < 0.8) return '#b84a3a';
      return m(u, z);
    }, 0.86);
    const ce = s.q(65, 29, 31);
    px(ctx, ce.x - 0.5, ce.y - 9, 1, 9, '#e3b93c');
    px(ctx, ce.x - 2.5, ce.y - 7, 5, 1, '#e3b93c');
    px(ctx, ce.x - 1.5, ce.y - 8.5, 3, 0.5, '#e3b93c');
    for (let k = 0; k < 11; k++) {
      const [i, j, r] = heaps[(k * 5) % heaps.length];
      const q = s.q(i + r + 1.2, j + 0.8, 1);
      ell(ctx, q.x, q.y, 2.6, 1.3, '#e0c09a');
      ell(ctx, q.x + 0.25, q.y + 0.25, 2, 0.9, '#241610');
    }
    signY(s, 34, 74, 0, 'DANGER', 1, '#23201c', '#e6b832', 6);
    signY(s, 100, 48, 0, 'DEEP SHAFTS', 0.75, '#23201c', '#e6b832', 6);
    // blower truck: drum, long pipe and cab
    block(s, 80, 70, 2, 12, 4, 2, { mat: flat('#4a4f54') });
    block(s, 89, 70, 4, 3.6, 4, 6, { mat: windowed(flat('#3f7fb5'), 3.6, 6, { du: 3.6, w: 2.4, h: 2.6, z0: 2.6, frame: null }), top: '#5a97c8' });
    turned(s, 83.5, 72, 4, 15, () => 2.1, (_, z) => (z % 5 < 0.7 ? '#8d9296' : '#b9bdbd'), '#cdd0ce');
    const p0 = s.q(84, 72, 19);
    line(ctx, p0.x, p0.y, p0.x - 12, p0.y - 9, '#8d9296', 1.5);
    line(ctx, p0.x - 12, p0.y - 9, p0.x - 17, p0.y + 13, '#8d9296', 1.5);
    for (const u of [2, 5, 10.4]) {
      const q = s.q(80 + u, 74, 1.6);
      ell(ctx, q.x, q.y, 1.8, 2, '#20242a');
      ell(ctx, q.x, q.y, 0.75, 0.75, '#9aa0a4');
    }
    crowd(s, 52, 33, 28, 7, 8, 4);
  });
}

// ---------------------------------------------------------------- wetlands and ice

export function wetland(p: Params): LandmarkSprite {
  const glades = style(p, 'everglades') === 'everglades';
  return scene((s) => {
    const { ctx, f } = s;
    const n2 = (i: number, j: number) => (fbm(i * 0.09, j * 0.09, 3, 3) - 0.5) * 9;
    const wet = glades
      ? (i: number, j: number) => Math.min(Math.abs(j - 40 - sway(i * 0.07) * 10) - 7, (dist(i, j, 30, 70, 20, 10) - 1) * 10, (dist(i, j, 100, 74, 16, 7) - 1) * 8) + n2(i, j) * 0.6
      : (i: number, j: number) => Math.min((dist(i, j, 54, 40, 40, 20) - 1) * 18, Math.abs(i - 100 - sway(j * 0.1) * 4) - 6, (dist(i, j, 18, 70, 12, 8) - 1) * 9) + n2(i, j) * 0.6;
    const w = water(glades ? '#5b7468' : '#5f8078', f, 0.8);
    tide(s, (i, j) => (wet(i, j) < 0.3 ? 0 : NaN), (_, i, j) => w(i, j));
    s.still((t) => {
      const a = grass(glades ? '#a5a157' : '#86a850', 3);
      const b = grass(glades ? '#8b9650' : '#6f9a45', 4);
      const mud = earth('#7a6c4e', 5);
      ground(t, (i, j) => {
        const d = wet(i, j);
        return d < 0 ? null : d < 1.1 ? mud(i, j) : fbm(i * 0.08, j * 0.08, 8) > 0.5 ? a(i, j) : b(i, j);
      });
      const L = layer();
      const reed = (i: number, j: number, h: number, c: string) => L.add(i + j, () => {
        const q = t.q(i, j);
        for (let k = -3; k < 4; k++) line(t.ctx, q.x + k * 0.5, q.y, q.x + k * 1.1, q.y - h + Math.abs(k) * 0.7, k > 0 ? shade(c, 1.2) : k < -1 ? shade(c, 0.72) : c, 0.5);
      });
      for (let k = 0; k < (glades ? 620 : 240); k++) {
        const i = (h2(k, 1) % 508) / 4;
        const j = (h2(k, 2) % 332) / 4;
        if (wet(i, j) < 0.8) continue;
        reed(i, j, 3.5 + (k % 4) * 0.8, glades ? pick(['#9a9348', '#b0a456', '#7d8a44'], k) : pick(['#7d9a45', '#a3a452', '#5f8a3c'], k));
      }
      if (glades) {
        // cypress domes and mangroves on arching prop roots
        for (const [ci, cj, r] of [[18, 10, 12], [92, 8, 12], [58, 74, 9], [120, 44, 7], [66, 14, 7]])
          for (let k = 0; k < r * 1.5; k++) {
            const i = clamp(ci + ((h2(k, ci) % 20) / 10 - 1) * r, 1, 126);
            const j = clamp(cj + ((h2(ci, k) % 20) / 10 - 1) * r * 0.7, 1, 82);
            L.add(i + j, () => {
              const q = t.q(i, j);
              if (k % 3 === 0) {
                for (let u = 0; u < 5; u++) line(t.ctx, q.x + (u - 2) * 2, q.y, q.x + (u - 2) * 0.4, q.y - 5, '#6b5240', 0.5);
                tree(t.ctx, q.x, q.y - 3, 6, '#4c7a40');
              } else tree(t.ctx, q.x, q.y, 6 + (k % 3), pick(['#4b6d3c', '#5b7f48', '#3f6238'], k), 'tall');
            });
          }
      } else {
        for (let k = 0; k < 30; k++) {
          const i = h2(k, 3) % 126;
          const j = h2(k, 4) % 18;
          if (wet(i, j) < 2) continue;
          L.add(i + j, () => {
            const q = t.q(i, j);
            if (k % 5 === 0) palm(t.ctx, q.x, q.y, 18, 1, '#5a8a44', 0.8);
            // ipe trees in pink and yellow flower among the gallery forest
            else tree(t.ctx, q.x, q.y, 7 + (h2(k, 5) % 4), k % 7 === 1 ? '#d58aa8' : k % 7 === 2 ? '#d9b83c' : pick(['#4d7d3c', '#3f6d36', '#628f48'], k));
          });
        }
        for (let k = 0; k < 14; k++) {
          const i = 26 + (h2(k, 13) % 60);
          const j = 24 + (h2(k, 14) % 30);
          if (wet(i, j) > -2) continue;
          L.add(i + j, () => {
            const q = t.q(i, j);
            ell(t.ctx, q.x, q.y, 3.6, 1.8, '#4f7a3e');
            ell(t.ctx, q.x, q.y - 0.25, 3.1, 1.4, '#86ad55');
            if (k % 3 === 0) ell(t.ctx, q.x + 1, q.y - 1.5, 1.2, 1, '#f0d2dc');
          });
        }
      }
      L.run();
      if (!glades) {
        // Transpantaneira: one of its timber bridges, and the raised dirt road beyond
        for (let j = 26; j < 84; j += 6) for (const i of [96.6, 103]) block(t, i, j, 0, 0.8, 0.8, 6, { mat: flat('#6a5240') });
        for (let j = 24; j < 84; j += 0.8) block(t, 96.4, j, 6, 7.6, 0.6, 1, { mat: flat('#7d6348'), top: pick(['#ab906c', '#9c8160', '#b89d78'], h2(j * 5, 3)) });
        fence(t, 96.6, 24, 96.6, 84, 7, 4, '#9c8160', 5);
        fence(t, 104, 24, 104, 84, 7, 4, '#b89d78', 5);
        const nest = t.q(14, 12);
        px(t.ctx, nest.x - 0.5, nest.y - 24, 1.5, 24, '#6a5240');
        ell(t.ctx, nest.x, nest.y - 24, 6, 2, '#6d5238');
        beast(t.ctx, nest.x, nest.y - 25, 'stork', 1);
        const jq = t.q(66, 68);
        beast(t.ctx, jq.x, jq.y, 'jaguar', -1);
      }
      for (let k = 0; k < (glades ? 3 : 7); k++) {
        const i = glades ? [84, 48, 112][k] : 12 + k * 13;
        const j = glades ? [30, 56, 66][k] : 60 + (k % 3) * 6;
        const q = t.q(i, j);
        beast(t.ctx, q.x, q.y, 'stork', k % 2 ? 1 : -1);
      }
    });
    const gators: [number, number, number][] = glades ? [[42, 36, 1], [100, 40, -1], [70, 56, 1], [24, 70, -1], [32, 74, 1]] : [];
    if (!glades) for (let k = 0; k < 10; k++) gators.push([30 + (h2(k, 6) % 50), 28 + (h2(k, 7) % 24), k % 2 ? 1 : -1]);
    for (const [i, j, d] of gators) {
      const q = s.q(i, j);
      ell(ctx, q.x, q.y, 10, 1.6, 'rgba(210,228,220,0.35)');
      gator(s, q.x, q.y + (f % 2) * 0.5, d);
    }
    if (glades) {
      const ai = 26 + pace(f, 4) * 3;
      const aj = 38 + sway(ai * 0.07) * 10;
      boat(s, ai, aj, 10, 4, '#d9d8d0', { h: 2, inside: '#a9a59a', bow: 2 });
      const cage = s.q(ai + 0.6, aj + 2, 8);
      ell(ctx, cage.x, cage.y, 5, 6.5, 'rgba(70,78,84,0.35)');
      for (let a = 0; a < 6; a++) line(ctx, cage.x - Math.cos(a * 0.52) * 5, cage.y - Math.sin(a * 0.52) * 6.5, cage.x + Math.cos(a * 0.52) * 5, cage.y + Math.sin(a * 0.52) * 6.5, '#8d959b', 0.5);
      for (let k = 0; k < 4; k++) {
        const q = s.q(ai + 3 + k * 1.6, aj + 2, 2 + (k === 0 ? 4 : 0));
        if (k === 0) px(ctx, q.x - 1.5, q.y - 1, 3, 5, '#3a4046');
        person(ctx, q.x, q.y, pick(['#c94f43', '#e0b13c', '#3f7fb5', '#4e9a5c'], k), pick(SKIN, k));
      }
      for (let k = 0; k < 9; k++) {
        const q = s.q(ai - 1 - k * 1.2, aj + 2 + ((k % 3) - 1) * (0.6 + k * 0.2));
        ell(ctx, q.x, q.y, 2.4 - k * 0.15, 0.9, 'rgba(240,248,246,0.7)');
      }
    }
  }, 4, 3);
}
/** Alligator or caiman lying low in the water. */
function gator(s: Sc, x: number, y: number, d: number) {
  const r = (dx: number, dy: number, w: number, h: number, c: string) => px(s.ctx, d > 0 ? x + dx : x - dx - w, y + dy, w, h, c);
  r(-9, -1, 4, 1, '#42532f');
  r(-6, -1.5, 5, 1.5, '#4e6038');
  r(-3, -2.5, 7, 2.5, '#566a3d');
  r(4, -2, 2, 2, '#5f7443');
  r(6, -1.5, 4, 1.5, '#6a7f4a');
  r(4, -2.5, 1, 0.5, '#c9b84a');
  for (let k = 0; k < 9; k++) r(-8 + k * 1.3, -1.5 - Math.min(k, 4) * 0.35, 0.5, 0.5, '#2f3f24');
  r(-3, -0.5, 7, 0.5, '#8a9360');
}

export function polar(p: Params): LandmarkSprite {
  return style(p, 'churchill') === 'pole' ? northPole() : churchill();
}
function northPole(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    // the North Pole: floes, pressure ridges and black leads, a nuclear icebreaker, the marker and its ring of visitors
    const lead = (i: number, j: number) => {
      const n = (fbm(i * 0.08, j * 0.08, 3) - 0.5) * 12;
      const a = Math.abs(j - 26 - sway(i * 0.05) * 5 + n) - 2.4;
      const b = i + j * 0.6 + n * 1.4 > 148 ? 148 - i - j * 0.6 - n * 1.4 : 9;
      const ship = dist(i, j, 64, 12, 52, 13) - 1 + n * 0.012;
      return Math.min(a, b, ship * 14);
    };
    const G = s.once(() => relief((i, j) => {
      const d = lead(i, j);
      if (d < 0.2) return 0;
      const cr = Math.abs(vn(i * 0.075, j * 0.075, 7) - 0.5);
      const blocks = (h2(Math.floor(i * 0.9), Math.floor(j * 0.9), 5) % 100) / 100;
      return 2.4 + (cr < 0.045 && dist(i, j, 72, 58, 17, 14) > 1 ? 3 + blocks * 10 : fbm(i * 0.15, j * 0.15, 4) * 1.6);
    }));
    const sea = water('#24435c', f, 0.8);
    tide(s, (i, j) => (lead(i, j) < 0.8 ? 0 : NaN), (_, i, j) => sea(i, j));
    s.still((t) => {
      const snow = ['#f7fafc', '#eaf1f6', '#dfe9f1'];
      land(t, G, (i, j, z, st) => (lead(i, j) < 0.2 ? null : st > 0.9 ? (vn(i, j + z, 3) > 0.5 ? '#9cc6da' : '#b9d8e6') : z > 5 ? '#e4eff5' : snow[(fbm(i * 0.11 + j * 0.05, j * 0.22, 6) * 3) | 0]), 0.2);
      // the ship: black boot-topping, red hull, tall white house, orange mast
      const hull = (z: number) => (z < 2.5 ? '#23282d' : z < 3.2 ? '#e8e4da' : '#b0342a');
      const i0 = 24;
      const L0 = 62;
      const bow = 15;
      const wd = 14;
      const j0 = 5;
      wallY(t, i0, j0 + wd, 0, L0, 16, (u, z) => (z % 5 < 0.4 || u % 6 < 0.2 ? shade(hull(z), 0.86) : hull(z)));
      tex(t, [i0 + L0, j0 + wd, 0], [bow, -wd / 2, 0], [0, 0, 18], 0.86, (u, z) => hull(z));
      tex(t, [i0 + L0 + bow, j0 + wd / 2, 0], [-bow, -wd / 2, 0], [0, 0, 18], 1, (u, z) => hull(z));
      const Q = (a: number, b: number, z: number): [number, number] => {
        const q = t.q(a, b, z);
        return [q.x, q.y];
      };
      poly(t.ctx, [Q(i0, j0, 16), Q(i0 + L0, j0, 16), Q(i0 + L0 + bow, j0 + wd / 2, 18), Q(i0 + L0, j0 + wd, 16), Q(i0, j0 + wd, 16)], '#5f8a72');
      const wh = flat('#efeee8');
      const win = { du: 2, dz: 5.4, w: 1, h: 2.2, z0: 2.4, frame: null, glass: '#39475a' };
      block(t, 40, 6.5, 16, 26, 11, 16, { mat: wh, win, cornice: '#d9d7cd' });
      block(t, 46, 7.5, 32, 18, 9, 9, { mat: wh, win, cornice: '#d9d7cd' });
      block(t, 55, 6, 41, 8, 12, 7, { mat: bandWindow, cornice: '#efeee8' });
      block(t, 44, 9, 41, 7, 6, 12, { mat: (_, z) => (z > 8 ? '#23282d' : z > 5 ? '#e8e4da' : '#c2572e') });
      const mt = t.q(59, 12, 48);
      px(t.ctx, mt.x - 0.5, mt.y - 24, 1.5, 24, '#d0672e');
      px(t.ctx, mt.x - 5, mt.y - 15, 10, 0.75, '#d0672e');
      ell(t.ctx, mt.x, mt.y - 17, 3, 1, '#e8e4da');
      block(t, 28, 6, 16, 9, 11, 1, { mat: flat('#7d8488'), top: '#6d757a' });
      const hp = t.q(32.5, 11.5, 17);
      ell(t.ctx, hp.x, hp.y, 7, 3.5, '#e8c23c');
      ell(t.ctx, hp.x, hp.y, 6, 3, '#6d757a');
      for (const c of [70, 78]) {
        const q = t.q(c, 12, 16);
        px(t.ctx, q.x - 0.5, q.y - 13, 1, 13, '#e0b13c');
        line(t.ctx, q.x, q.y - 12, q.x + 12, q.y - 8, '#e0b13c', 0.75);
      }
      for (const [i, j, d] of [[98, 42, -1], [110, 44, 1], [22, 66, 1]]) {
        const q = t.q(i, j, G.h(i, j));
        polarBear(t.ctx, q.x, q.y, d);
      }
    });
    for (let k = 0; k < 3; k++) {
      const q = s.q(47.5, 12, 53);
      plume(ctx, q.x + k, q.y, f + k, 22, 6, [238, 240, 242], 0.3);
    }
    const m = s.q(72, 58, 3);
    turned(s, 72, 58, 3, 2, () => 1.8, '#d9dee2', '#f2f5f7');
    for (let k = 0; k < 14; k++) px(ctx, m.x - 1, m.y - 4 - k * 2.5, 2, 2.5, k % 2 ? '#f4f2ec' : '#c23a2e');
    ell(ctx, m.x, m.y - 40, 2.6, 2.6, '#d9b23c');
    ell(ctx, m.x + 0.75, m.y - 41, 1, 1, '#f7e6a4');
    const L = layer();
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2 + f * 0.1;
      const i = 72 + Math.cos(a) * 11;
      const j = 58 + Math.sin(a) * 11;
      L.add(i + j, () => {
        const q = s.q(i, j, 3);
        person(ctx, q.x, q.y, pick(['#c94f43', '#d9762c', '#3f7fb5'], k), '#f0c8a0', pick(['#23282d', '#c23a2e', '#e8e4da'], k));
      });
    }
    L.run();
  }, 2, 2);
}
const bandWindow: Mat = (u, z) => (z > 2.4 && z < 5 && u % 1.6 > 0.25 ? '#39475a' : '#efeee8');

function churchill(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    // Churchill: a tundra buggy among polar bears on the freezing shore of Hudson Bay, willow scrub, a dog team
    const shore = (i: number, j: number) => i + j - 40 + (fbm(i * 0.08, j * 0.08, 3) - 0.5) * 18;
    const sea = water('#6f8fa4', f, 0.8);
    tide(s, (i, j) => (shore(i, j) < 1 ? 0 : NaN), (_, i, j) => sea(i, j), 0, 0, 52, 52);
    s.still((t) => {
      const G = relief((i, j) => (shore(i, j) < 0 ? 0 : fbm(i * 0.09, j * 0.09, 5) * 5 + 0.5));
      const snow = ['#f6f8fa', '#e9eff4', '#dde6ee'];
      const heath = earth('#a08a68', 4);
      land(t, G, (i, j) => {
        const d = shore(i, j);
        if (d < 0) return vn(i * 0.35, j * 0.35, 6) > 0.52 ? '#e3edf3' : null;
        if (d < 2.5) return '#8d8778';
        const n = fbm(i * 0.14, j * 0.14, 8);
        return n > 0.64 ? heath(i, j) : snow[(vn(i * 0.12 + j * 0.05, j * 0.3, 7) * 3) | 0];
      }, 0.2);
      const L = layer();
      for (let k = 0; k < 90; k++) {
        const i = (h2(k, 1) % 252) / 2;
        const j = (h2(k, 2) % 164) / 2;
        if (shore(i, j) < 5 || dist(i, j, 66, 42, 22, 12) < 1) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          if (k % 6 === 0) rock(t.ctx, q.x, q.y, 3 + (k % 4), 2.5 + (k % 3), '#a39c90');
          else if (k % 9 === 1) pine(t.ctx, q.x, q.y, 11, '#4c6048');
          else for (let a = -3; a < 4; a++) line(t.ctx, q.x, q.y, q.x + a * 1.1, q.y - 3.5 + Math.abs(a) * 0.4, a > 0 ? '#c07a4c' : '#8a5a40', 0.5);
        });
      }
      for (const [i, j, d] of [[90, 56, -1], [36, 60, 1], [104, 34, -1], [72, 68, 1], [80, 71, 1]]) L.add(i + j, () => {
        const q = t.q(i, j, G.h(i, j));
        polarBear(t.ctx, q.x, q.y, d);
      });
      L.add(114, () => {
        // Tundra Buggy: a bus body on monster tyres with an open viewing deck behind
        const tyre = (i: number, j: number) => {
          const q = t.q(i, j, 5);
          ell(t.ctx, q.x + 1.5, q.y - 0.5, 5.2, 6.2, '#15181c');
          ell(t.ctx, q.x, q.y, 5, 6, '#2b3036');
          ell(t.ctx, q.x, q.y, 2.4, 3, '#b9bdc0');
          ell(t.ctx, q.x, q.y, 1, 1.4, '#6d7378');
        };
        const o = t.q(66, 42);
        ell(t.ctx, o.x, o.y + 3, 46, 17, 'rgba(60,76,96,0.25)');
        tyre(82, 38);
        block(t, 50, 36, 9, 32, 11, 3, { mat: flat('#3a4046') });
        block(t, 58, 36, 12, 24, 11, 14, { mat: (u, z) => (z > 7 && z < 12 && u % 3 > 0.4 ? ((u + z * 0.4) % 3 < 1.4 ? '#4a6070' : '#5f7a8c') : z > 3 && z < 4.6 ? '#c23a2e' : '#eceae2'), top: '#f7f6f0' });
        block(t, 50, 36, 12, 8, 11, 6, { mat: (u, z) => (z > 5 || u % 1.6 < 0.3 ? '#8d959b' : z < 2 ? '#eceae2' : null), top: () => null });
        for (let k = 0; k < 4; k++) {
          const q = t.q(51.5 + k * 1.6, 38 + (k % 2) * 5, 13);
          person(t.ctx, q.x, q.y, pick(CLOTH, k), pick(SKIN, k), '#c23a2e');
        }
        tyre(56, 47.4);
        tyre(76, 47.4);
      });
      L.run();
    });
    for (let k = 0; k < 6; k++) {
      const q = s.q(18 + k * 4 + (f % 2) * 0.5, 76 - (k % 2) * 1.6, 2);
      beast(ctx, q.x, q.y, 'dog', 1);
      if (k) line(ctx, q.x - 7, q.y - 6, q.x, q.y - 3, '#7d5a40', 0.5);
    }
    const sl = s.q(12, 76, 2);
    line(ctx, sl.x - 7, sl.y - 2, sl.x + 6, sl.y + 3, '#8a6a48', 1);
    line(ctx, sl.x - 7, sl.y - 2, sl.x - 8, sl.y - 8, '#8a6a48', 0.75);
    px(ctx, sl.x - 3, sl.y - 4, 7, 3, '#b0503a');
    person(ctx, sl.x - 7, sl.y - 1, '#3c4a5c', '#f0c8a0', '#8a5a3a');
  }, 2, 2);
}

