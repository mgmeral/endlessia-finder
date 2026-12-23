/** Coasts, islands and lakes of part D: Noronha, the Marble Caves, Whitehaven, K'gari, Cathedral Cove, To Sua, Jellyfish Lake. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { beast } from './d-beasts';
import {
  CLOTH, SKIN, block, boat, bush, crowd, dist, ell, fbm, flat, foam, grass, h2, land, layer, line, massif, palm, person, pick, planks, poly, px, ramp,
  relief, rock, sand, scene, shade, strata, tide, topOf, tree, turned, vn, wallX, wallY, water, windowed, alpineSoil, car,
  type Relief, type Sc, type Soil, pace, hyp,
} from './d-kit';
import { forest } from './d-meso';

/** Sea that shoals from deep blue to pale shallows, with a breaking edge; d = steps from the shore. */
function sea(d: number, i: number, j: number, f: number, deep: string, mid: string, pale: string): string | null {
  if (d < 0) return null;
  const lap = (f % 3) * 0.5;
  if (d < 0.9 + lap * 0.4 || (d > 3.6 && d < 7.4 && Math.abs(d - 4 - lap - vn(i * 0.3, j * 0.3, 4) * 2) < 0.35)) return '#f4fafa';
  return water(d < 5 ? pale : d < 13 ? mid : deep, f)(i, j);
}
/** Kayak with a paddler. */
function kayak(s: Sc, i: number, j: number, c: string, k: number) {
  const q = s.q(i, j);
  poly(s.ctx, [[q.x - 7, q.y - 3.5], [q.x - 2, q.y - 2.5], [q.x + 3, q.y - 0.5], [q.x + 7, q.y + 2.5], [q.x + 1, q.y + 1.5], [q.x - 4, q.y - 0.5]], shade(c, 0.78));
  poly(s.ctx, [[q.x - 7, q.y - 3.5], [q.x - 2, q.y - 3], [q.x + 3, q.y - 1], [q.x + 7, q.y + 2.5], [q.x + 1, q.y + 0.5], [q.x - 4, q.y - 1.5]], c);
  px(s.ctx, q.x - 1, q.y - 5, 2.25, 4, pick(['#e8902c', '#3f7fb5', '#c0392b'], k));
  px(s.ctx, q.x - 0.75, q.y - 7, 1.75, 2, pick(SKIN, k));
  const u = (s.f + k) % 2 ? 1 : -1;
  line(s.ctx, q.x - 5, q.y - 4 - u * 2, q.x + 5, q.y - 4 + u * 2, '#2d3436', 0.5);
  px(s.ctx, q.x - 6.5, q.y - 4.5 - u * 2, 2, 1, '#f0c63c');
  px(s.ctx, q.x + 5, q.y - 4.5 + u * 2, 2, 1, '#f0c63c');
}
/** Woods of small crowns over the high ground. */
const woods = (t: Sc, G: Relief, n: number, seed: number, cols: string[], ok: (i: number, j: number) => boolean, L = layer()) => {
  for (let k = 0; k < n; k++) {
    const i = 1 + (h2(k, seed, 1) % 504) / 4;
    const j = 1 + (h2(k, seed, 2) % 328) / 4;
    if (!ok(i, j) || !G.see(i, j)) continue;
    L.add(i + j, () => {
      const q = t.q(i, j, G.h(i, j));
      k % 3 ? tree(t.ctx, q.x, q.y, 4.5 + (k % 4), pick(cols, h2(k, 3))) : bush(t.ctx, q.x, q.y, 3 + (k % 2), pick(cols, h2(k, 4)));
    });
  }
  return L;
};
const parasol = (t: Sc, i: number, j: number, c: string) => {
  const q = t.q(i, j);
  ell(t.ctx, q.x - 3, q.y + 0.5, 5, 1.8, 'rgba(120,92,50,0.3)');
  px(t.ctx, q.x, q.y - 8, 0.5, 8, '#f1ece0');
  for (let a = 0; a < 8; a++) poly(t.ctx, [[q.x, q.y - 11], [q.x + Math.cos(a * 0.785) * 5.5, q.y - 7.5 + Math.sin(a * 0.785) * 2], [q.x + Math.cos(a * 0.785 + 0.8) * 5.5, q.y - 7.5 + Math.sin(a * 0.785 + 0.8) * 2]], a % 2 ? c : '#f6f1e4');
  px(t.ctx, q.x + 2, q.y, 4.5, 1.25, c);
};

export function coast(p: Params): LandmarkSprite {
  switch (String(p.style ?? 'noronha')) {
    case 'tosua': return toSua();
    case 'jellyfish': return jellyfish();
    case 'marble': return marble();
    case 'fraser': return fraser();
    case 'whitehaven': return whitehaven();
    case 'cathedral': return cathedral();
  }
  return noronha();
}

function noronha(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const shore = (i: number, j: number) => i - 58 - Math.sin(j * 0.07) * 7 - (vn(j * 0.15, 2, 3) - 0.5) * 5;
    const G = s.once(() => relief((i, j) => {
      const d = -shore(i, j);
      // basalt wall behind the beach
      const c = d - 13 - (vn(j * 0.2, 1, 7) - 0.5) * 7;
      // rolling clifftop: the finger of Morro do Pico at the back, saddles, a low shoulder in front
      const top = 24 + fbm(i * 0.045, j * 0.045, 3, 3) * 50 + 62 * Math.exp(-(((i - 17) / 11) ** 2) - ((j - 17) / 12) ** 2) + 20 * Math.exp(-(((i - 12) / 14) ** 2) - ((j - 58) / 9) ** 2);
      let z = d < 0 ? 0 : Math.min(2, d * 0.4) + top * ramp(0, 5 + vn(j * 0.12, 4, 5) * 8, c);
      // Morro Dois Irmaos: twin phonolite plugs, round-headed
      for (const [ci, cj, a, b, h] of [[86, 13, 12, 10, 86], [115, 23, 9, 8, 60]]) {
        const e = dist(i, j, ci, cj, a, b) + (fbm(i * 0.16, j * 0.16, 5) - 0.5) * 0.36;
        if (e < 1) z = Math.max(z, h * (1 - Math.max(0, e) ** 2.4) ** 0.72);
        else if (e < 1.35) z = Math.max(z, vn(i * 0.6, j * 0.6, 4) > 0.45 ? 4 : 0);
      }
      return z;
    }));
    tide(s, (i, j) => (G.h(i, j) > 0.5 ? NaN : Math.max(0, shore(i, j))), (d, i, j) => sea(d, i, j, f, '#1f84ac', '#34b0be', '#74d4cc'), 40, 0);
    s.still((t) => {
      const sd = sand('#eccf98', 3);
      const rk = strata(['#6f5f52', '#83705e', '#5d5046'], 9);
      const g = grass('#5f9440', 3);
      land(t, G, (i, j, z, st) => {
        if (z <= 0.5) return null;
        if (i < 72 && z < 5 && st < 1.5) return shore(i, j) > -2.4 ? '#d3b47c' : sd(i, j);
        if (st > 1.5) return vn((i - j) * 0.35, z * 0.05, 6) > 0.66 ? pick(['#5a8a40', '#4a7a38'], h2(i | 0, z | 0)) : rk(i, j, z, st);
        return z < 6 ? '#5d5046' : g(i, j);
      });
      const L = woods(t, G, 330, 4, ['#4f8a3c', '#3f7a36', '#68a048'], (i, j) => G.h(i, j) > 24);
      for (let k = 0; k < 7; k++) L.add(60 + k * 11, () => parasol(t, 47 + Math.sin(k) * 3, 14 + k * 10, pick(['#d9483c', '#f0c63c', '#3f7fb5'], k)));
      for (const j of [8, 34, 60, 76]) L.add(38 + j, () => {
        const q = t.q(41, j, 2);
        palm(t.ctx, q.x, q.y, 22, 5, '#4a8f40', 0.9);
      });
      L.run();
      crowd(t, 45, 8, 9, 70, 14, 5, 2);
    });
    for (let k = 0; k < 4; k++) {
      const a = (f + k) % 3;
      const q = s.q(78 + k * 11, 58 + (k % 2) * 9);
      ell(ctx, q.x + (a === 0 ? -4 : 4), q.y + 1, 5, 1.3, '#d8f0f0');
      beast(ctx, q.x, q.y - [1, 7, 3][a], 'dolphin', 1);
    }
    const tq = s.q(52, 74, 2);
    beast(ctx, tq.x, tq.y, 'turtle', 1);
    boat(s, 72, 38 + (f % 2) * 0.4, 13, 5, '#f4f1e8', { h: 3.6, inside: '#a88560' });
    block(s, 75, 39.4 + (f % 2) * 0.4, 3.6, 6, 2.6, 5.4, { mat: windowed(flat('#2f78a8'), 6, 5.4, { du: 2, w: 1.3, h: 2, z0: 2, frame: '#f4f1e8' }), top: '#f4f1e8' });
  }, 3, 3);
}

function marble(): LandmarkSprite {
  return scene((s) => {
    const { f } = s;
    const isles: [number, number, number, number, number][] = [[40, 32, 21, 13, 46], [86, 28, 15, 11, 38], [68, 60, 16, 10, 32], [104, 56, 7, 6, 22]];
    const edge = (i: number, j: number) => {
      let m = 9;
      for (const [ci, cj, a, b] of isles) m = Math.min(m, dist(i, j, ci, cj, a, b));
      // every threshold lies below 1.6
      return m < 0.6 || m > 1.72 ? m : m + (fbm(i * 0.13, j * 0.13, 6) - 0.5) * 0.4;
    };
    const G = s.once(() => {
      const back = massif([{ i: 12, j: 0, h: 112, r: 34, p: 1.05 }, { i: 56, j: 0, h: 84, r: 28, p: 1.1 }, { i: 100, j: 0, h: 96, r: 30, p: 1.05 }], 12);
      return relief((i, j) => {
        let z = j < 15 ? back(i, j) * ramp(15, 6, j) : 0;
        for (const [ci, cj, a, b, h] of isles) {
          const d = dist(i, j, ci, cj, a, b);
          if (d > 1.21) continue;
          const e = d + (fbm(i * 0.13, j * 0.13, 6) - 0.5) * 0.4;
          if (e < 1) z = Math.max(z, h * (1 - Math.max(0, e) ** 5) ** 0.6 * (0.86 + fbm(i * 0.12, j * 0.12, 8) * 0.28));
        }
        return z;
      });
    });
    const wets = [water('#7fe0d8', f, 0.5), water('#46c0cc', f), water('#2f9fbe', f)];
    tide(s, (i, j) => {
      if (G.h(i, j) > 0.5) return NaN;
      const e = edge(i, j);
      return e < 1.12 ? 0 : e < 1.5 ? 1 : 2;
    }, (k, i, j) => wets[k](i, j));
    s.still((t) => {
      // Capillas de Marmol: veined marble hollowed by six thousand years of waves on Lago General Carrera
      const far = alpineSoil('#6f7470', 74, '#5f7a4c', 26);
      const swirl = ['#f2f4f4', '#dfe5e8', '#c4ced6', '#a3b2be', '#7f93a4', '#cdbfa8', '#ece4d4'];
      land(t, G, (i, j, z, st) => {
        if (z <= 0.5) return null;
        if (j < 16 && edge(i, j) > 1) return far(i, j, z, st);
        if (st < 1.1 && z > 13) return pick(['#4f7a3c', '#64904a', '#3f6a34'], h2(i | 0, j | 0));
        // arched caves at the waterline, turquoise light thrown on their vaults
        const u = (i - j) * 0.5 + Math.sin((i + j) * 0.1) * 2;
        const c = ((u % 7.4) + 7.4) % 7.4 - 3.7;
        const id = Math.floor(u / 7.4);
        const w = 1.7 + (h2(id, 3) % 12) / 10;
        const top = 11 + (h2(id, 5) % 10);
        const r = hyp(c / w, z / top);
        if (h2(id, 9) % 5 && r < 1) return z < 3 ? '#2f9aa8' : r > 0.84 ? '#8fb8c4' : z < 7 ? '#2f6474' : c > 0 ? '#24404e' : '#1c303c';
        if (r < 1.16 && h2(id, 9) % 5) return '#eef6f6';
        const v = z * 0.2 + Math.sin(u * 0.7 + z * 0.07) * 1.5 + fbm(u * 0.2, z * 0.05, 7) * 6;
        return pick(swirl, h2(Math.floor(v * 1.5), 7));
      });
      woods(t, G, 260, 5, ['#4f7f3c', '#3f6f36', '#6a8f48', '#a5703c'], (i, j) => edge(i, j) < 0.86 || (j < 13 && G.h(i, j) < 40 && G.h(i, j) > 3)).run();
    });
    [[24, 54], [55, 46], [70, 40], [92, 47], [114, 40], [44, 72]].forEach(([i, j], k) => kayak(s, i + (f % 2) * 0.8, j, pick(['#f0c63c', '#d9483c', '#e8802c'], k), k));
    const z = (f % 2) * 0.5;
    boat(s, 100, 70, 14, 5, '#f1ede0', { h: 3.6 + z, inside: '#8d9aa4' });
    for (let k = 0; k < 6; k++) {
      const q = s.q(102 + (k % 3) * 3, 71.6 + (k > 2 ? 2 : 0), 3 + z);
      person(s.ctx, q.x, q.y, '#e8802c', pick(SKIN, k));
    }
  }, 3, 3);
}

function fraser(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const shore = (i: number, j: number) => i - 88 - Math.sin(j * 0.09) * 2;
    const G = s.once(() => relief((i, j) => {
      const e = 40 + (fbm(2, j * 0.1, 4) - 0.5) * 12 - i;
      return e < 0 ? 0 : ramp(0, 7, e) * (15 + fbm(i * 0.07, j * 0.07, 6) * 26) + ramp(6, 40, e) * 16;
    }));
    const wets = [water('#8fcfd0', f), water('#3f9ab4', f), water('#2a7aa0', f)];
    tide(s, (i, j) => (shore(i, j) < 0 ? NaN : shore(i, j)), (d, i, j) => {
      // broken lines of surf: a thin crest with lace trailing behind it
      const w = d + Math.sin(j * 0.13) * 2.2 + (vn(j * 0.2, 5, 2) - 0.5) * 5 + pace(f, 3) * 1.3;
      const n = Math.floor(w / 8.5);
      const r = w - n * 8.5;
      const len = (vn(j * 0.1 + n * 3.7, n, 7) - 0.45) * 4.5 * ramp(36, 6, d);
      if (d < 1.2 + vn(j * 0.4, f, 3)) return '#f6fafa';
      if (len > 0 && r < 0.5 + len * 0.5) return '#f6fafa';
      if (len > 0 && r < len * 2.6 && vn(i * 1.1, j * 0.9, 3) > 0.56) return '#cfe8ea';
      return wets[d < 7 ? 0 : d < 20 ? 1 : 2](i, j);
    }, 84, 0);
    s.still((t) => {
      // K'gari: 75 Mile Beach is a gazetted highway; the SS Maheno has rusted here since the cyclone of 1935
      const dry = sand('#ecd8a6', 3);
      const wet = sand('#cdb588', 4);
      const cliff = ['#e0a45c', '#d4884a', '#ecc684', '#c8703c'];
      const g = grass('#6f9a48', 3);
      land(t, G, (i, j, z, st) => {
        if (shore(i, j) > 0) return null;
        if (z < 0.5) {
          const track = i > 46 && i < 71 && [47.6, 50, 55.6, 58, 67, 69.4].some((v) => Math.abs(i - v - Math.sin(j * 0.07 + v) * 1.1) < 0.45);
          return track ? '#c4a672' : i > 76 + Math.sin(j * 0.2) * 1.5 ? wet(i, j) : dry(i, j);
        }
        // coloured sands of the Pinnacles
        return st > 1.4 ? pick(cliff, Math.floor(z / 4 + vn(i * 0.2, j * 0.2, 5) * 3)) : g(i, j);
      });
      woods(t, G, 330, 4, ['#4f7f3c', '#3f6f36', '#5f8f48', '#7a9a50'], (i, j) => G.h(i, j) > 12).run();
    });
    for (let k = 0; k < 4; k++) {
      const u = ((k >> 1) + (f % 3) / 3) * 37;
      car(s, k % 2 ? 55 : 47, k % 2 ? u : 74 - u, k % 2 ? '#e0ae3c' : '#f1ede0', { len: 7, h: 6, along: 'y' });
    }
    s.still((t) => {
      // the wreck: a skeleton of hull plates and frames settling into the sand
      const rust = ['#7a3a20', '#94502c', '#a8643a', '#5d2c1a', '#b8784a'];
      const hull = (j: number) => 23 - ((j - 42) / 27) ** 2 * 8 + (vn(j * 0.3, 2, 5) - 0.5) * 9 + (vn(j * 1.4, 2, 6) - 0.5) * 2.5;
      const side = (i: number, c0: number) => wallX(t, i, 16, 0, 52, 36, (u, z) => {
        const j = 16 + u;
        const h = hull(j);
        const bow = 52 - u < 6 ? (52 - u) * 5 : 99;
        if (z > Math.min(h, bow)) {
          // bare frames stand above the plating
          return u % 4.4 < 0.35 && z < Math.min(h + 1 + (h2(Math.floor(u / 4.4), 4) % 6), bow) ? shade('#5d2c1a', c0) : null;
        }
        if (vn(u * 0.4, z * 0.13, 8) > 0.82 && z > 4) return c0 < 1 ? null : '#2a1610';
        if (Math.abs(z - 15) < 1.6 && (u % 5) < 1.3 && z < h - 3) return '#22120c';
        if (u % 5.2 < 0.25 || z % 7 < 0.5) return shade('#5d2c1a', c0);
        return shade(pick(rust, (vn(u * 0.6, z * 0.09, 3) * 5) | 0), c0);
      }, 1);
      crowd(t, 62, 26, 7, 30, 6, 6);
      side(74, 0.62);
      // collapsed decks between the sides, beams showing through the holes
      for (const [z, j0, len] of [[7, 19, 42], [14, 24, 30]]) topOf(t, 74, j0, z, 9, len, (u, v) => {
        if (vn(u * 0.35, v * 0.22 + z, 5) > 0.58) return v % 5 < 0.6 ? '#4a2416' : z < 10 ? '#1f120d' : null;
        return v % 5 < 0.4 ? '#5d2c1a' : pick(['#8a4a2a', '#a0603a', '#744022'], (vn(u * 0.9, v * 0.5, 6) * 3) | 0);
      }, 0.92);
      // stern bulkhead, engine-room walls and the stump of a ventilator
      for (const [j, h] of [[30, 25], [47, 24]]) wallY(t, 74.4, j, 7, 8.4, h - 7, (u, z) => (z > h - 9 - vn(u * 0.7, j, 3) * 6 ? null : vn(u * 0.5, z * 0.2, j) > 0.74 ? '#2a1610' : pick(['#6d3820', '#844a2a', '#5d2c1a'], (vn(u, z * 0.1, 4) * 3) | 0)), 0.86);
      turned(t, 78.5, 38, 14, 13, () => 1.5, (_, z) => (z % 4 < 0.6 ? '#5d2c1a' : '#94502c'), '#2a1610');
      side(83, 1);
      for (let k = 0; k < 26; k++) {
        const q = t.q(84.5 + (h2(k, 2) % 20) / 10, 17 + (h2(k, 3) % 48));
        rock(t.ctx, q.x, q.y, 1.4 + (k % 3), 1.2, pick(['#cdb588', '#7a3a20', '#b89c6c'], k));
      }
      crowd(t, 86, 24, 2, 40, 6, 4);

    });
    // a dingo trots along the tide line
    const q = s.q(80, 74 - pace(f, 3));
    beast(ctx, q.x, q.y, 'dog', -1);
  }, 3, 3);
}

function whitehaven(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const wood = (i: number, j: number) => Math.max(20 - i + Math.sin(j * 0.1) * 5, 13 - j + Math.sin(i * 0.08) * 4) + (fbm(i * 0.1, j * 0.1, 4) - 0.5) * 12;
    // the tide draws white silica through Hill Inlet in long braided curls
    const bar = (i: number, j: number) => {
      const wx = i + Math.sin(j * 0.075) * 13 + (fbm(i * 0.035, j * 0.035, 9) - 0.5) * 34;
      const wy = j + Math.sin(i * 0.05 + 1) * 9;
      return Math.sin(wx * 0.115 + wy * 0.05) * 0.8 + Math.sin(wx * 0.052 - wy * 0.11) * 0.55 - ramp(84, 126, i) * 1.3 + ramp(38, 20, i) * 0.4 + 0.42;
    };
    const G = s.once(() => relief((i, j) => {
      const w = wood(i, j);
      return w < 0 ? 0 : ramp(0, 10, w) * (12 + fbm(i * 0.07, j * 0.07, 3) * 30);
    }));
    const wets = ['#9fe6de', '#62ccd0', '#36aac6', '#2288b4'].map((c) => water(c, f, 0.7));
    tide(s, (i, j) => {
      if (G.h(i, j) > 1) return NaN;
      const b = bar(i, j);
      if (b > 0.5) return NaN;
      return b > 0.32 ? 4 : b > 0.1 ? 0 : b > -0.35 ? 1 : b > -0.9 ? 2 : 3;
    }, (k, i, j) => (k === 4 ? '#d4f4ee' : wets[k](i, j)));
    s.still((t) => {
      const sil = sand('#fbfaf4', 3);
      const g = grass('#5f8a44', 3);
      const rk = strata(['#8d8272', '#a09482'], 6);
      land(t, G, (i, j, z, st) => {
        if (z > 1) return st > 2 ? rk(i, j, z, st) : g(i, j);
        const b = bar(i, j);
        return b > 0.5 ? (b < 0.58 ? '#eee6d0' : sil(i, j)) : null;
      });
      forest(t, 330, 4, G.h, (i, j) => wood(i, j) > 1.5 && G.see(i, j)).run();
      for (let k = 0; k < 40; k++) {
        const i = 26 + (h2(k, 1) % 70);
        const j = 18 + (h2(k, 2) % 62);
        if (bar(i, j) < 0.62 || wood(i, j) > -1) continue;
        const q = t.q(i, j);
        person(t.ctx, q.x, q.y, pick(CLOTH, k), pick(SKIN, k));
      }
    });
    const z = (f % 2) * 0.5;
    boat(s, 100, 54, 17, 5.4, '#f7f5ee', { h: 4 + z, inside: '#c4a884' });
    const m = s.q(108, 56.6, 4 + z);
    px(ctx, m.x, m.y - 42, 1, 42, '#d3d6d6');
    poly(ctx, [[m.x + 1.5, m.y - 41], [m.x + 1.5, m.y - 5], [m.x + 18, m.y + 3]], '#fdfcf6');
    poly(ctx, [[m.x - 1, m.y - 37], [m.x - 1, m.y - 6], [m.x - 14, m.y - 9]], '#dfe2de');
    // a de Havilland Beaver on floats
    const p = s.q(108, 26, 3);
    for (const o of [-3, 3]) poly(ctx, [[p.x - 13 + o, p.y - 6 + Math.abs(o) * 0.4 + o * 0.4], [p.x + 11 + o, p.y + 5 + o * 0.4], [p.x + 12 + o, p.y + 3.5 + o * 0.4], [p.x - 12 + o, p.y - 8 + o * 0.4]], o > 0 ? '#e4e6e2' : '#b4b9b8');
    poly(ctx, [[p.x - 17, p.y - 18], [p.x - 12, p.y - 17], [p.x + 9, p.y - 8], [p.x + 12, p.y - 5], [p.x + 9, p.y - 2], [p.x - 2, p.y - 7], [p.x - 16, p.y - 16]], '#f4f1e8');
    poly(ctx, [[p.x - 16, p.y - 16], [p.x - 2, p.y - 8.5], [p.x + 11, p.y - 3.5], [p.x + 9, p.y - 2], [p.x - 2, p.y - 7]], '#c8402f');
    poly(ctx, [[p.x - 17, p.y - 18], [p.x - 19, p.y - 25], [p.x - 15, p.y - 24], [p.x - 11, p.y - 17]], '#c8402f');
    poly(ctx, [[p.x + 2, p.y - 13], [p.x + 21, p.y - 21], [p.x + 25, p.y - 19], [p.x + 6, p.y - 10.5]], '#f7e9c0');
    poly(ctx, [[p.x + 2, p.y - 13], [p.x + 6, p.y - 10.5], [p.x - 14, p.y - 1], [p.x - 18, p.y - 3]], '#e8c23c');
    px(ctx, p.x + 4, p.y - 9, 3, 2, '#4f6a78');
    line(ctx, p.x + 13, p.y - 9, p.x + 13, p.y - 1, '#3a3f44', 0.75);
  }, 3, 3);
}

function cathedral(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const H = 88;
    const shore = (i: number, j: number) => i - 78 - Math.sin(j * 0.1) * 3 + (j < 40 ? (40 - j) * 0.35 : 0);
    // the headland, and Te Hoho standing off the beach
    // (noise only where it can move an edge)
    const head = (i: number, j: number) => {
      const e = Math.min(38 + Math.sin(i * 0.13) * 2 - j, 90 - i - j * 0.12);
      return e < -5 || e > 6 ? e : e + (fbm(i * 0.1, j * 0.1, 5) - 0.5) * 5;
    };
    const hoho = (i: number, j: number) => {
      const d = dist(i, j, 104, 54, 8.4, 7.4);
      return d > 1.3 ? d : d + (fbm(i * 0.2, j * 0.2, 3) - 0.5) * 0.4;
    };
    const G = s.once(() => relief((i, j) => {
      const e = head(i, j);
      const z = e > 0 ? (H + fbm(i * 0.06, j * 0.06, 7) * 20) * ramp(0, 2.6, e) ** 0.7 : 0;
      const t = hoho(i, j);
      return Math.max(z, t < 1 ? 62 * (1 - Math.max(0, t) ** 5) ** 0.7 : 0, i < 26 && shore(i, j) < -14 && e < -2 ? ramp(26, 8, i) * 30 * fbm(i * 0.06, j * 0.06, 2) : 0);
    }));
    tide(s, (i, j) => (G.h(i, j) > 0.6 ? NaN : Math.max(0, shore(i, j))), (d, i, j) => sea(d, i, j, f, '#2b8aa8', '#4fbcc2', '#94dcd2'), 60, 0);
    s.still((t) => {
      const sd = sand('#eed6aa', 3);
      const ig = strata(['#e6dabc', '#d8c8a4', '#f0e8d0', '#cbb88f'], 9);
      const g = grass('#6a9a46', 3);
      const cave = (i: number, z: number) => {
        // the great vault: ten metres high, its roof stepping like a nave
        const x = (i - 58) / 21;
        return Math.abs(x) < 1 ? 62 * Math.sqrt(1 - Math.abs(x) ** 2.1) * (1 + (vn(i * 0.4, 2, 3) - 0.5) * 0.12) - z : -1;
      };
      land(t, G, (i, j, z, st) => {
        if (z <= 0.6) return shore(i, j) > 0 ? null : shore(i, j) > -2.2 ? '#d9bd8c' : sd(i, j);
        if (hoho(i, j) < 1.02) return st < 1 ? g(i, j) : z < 5 ? '#6f6656' : ig(i, j, z, st);
        const c = j > 24 && st > 1 ? cave(i, z) : -1;
        if (c > 0) {
          // looking through to the far beach and the bright water of Mare's Leg Cove
          const x = (i - 55) / 14.5;
          const far = 47 * Math.sqrt(Math.max(0, 1 - x * x)) - z + 2;
          if (far > 0 && Math.abs(x) < 1) return z < 5 ? '#f2dfb6' : z < 14 ? '#7fd0cc' : z < 17 ? '#4f9ab0' : '#bfe2ec';
          return c < 1.6 ? '#f4ecd4' : pick(['#8d7e62', '#a08f70', '#7a6c54'], (vn(i * 0.5 + z * 0.02, z * 0.05, 4) * 3) | 0);
        }
        return st > 1.3 ? ig(i, j, z, st) : g(i, j);
      });
      // pohutukawa in crimson flower on the clifftop
      const L = woods(t, G, 230, 6, ['#4a7a3c', '#3d6b36', '#c23a34', '#5a8a44', '#4a7a3c'], (i, j) => G.h(i, j) > 58 || (G.h(i, j) > 6 && i < 30));
      L.run();
      for (let k = 0; k < 12; k++) {
        const q = t.q(70 + (h2(k, 1) % 16) * 0.8, 40 + (h2(k, 2) % 9));
        rock(t.ctx, q.x, q.y, 2 + (k % 3), 2 + (k % 3), '#d8c8a4');
      }
      for (let k = 0; k < 5; k++) parasol(t, 44 + k * 6, 54 + (k * 7) % 22, pick(['#3f7fb5', '#d9483c', '#f0c63c'], k));
      crowd(t, 34, 44, 38, 36, 20, 5);
    });
    const b = s.q(105, 61, 0);
    foam(ctx, b.x, b.y, 18, f, 14);
    [[90, 70], [98, 76], [114, 66], [112, 40], [88, 50]].forEach(([i, j], k) => kayak(s, i + (f % 2) * 0.8, j, pick(['#f0c63c', '#d9483c', '#3f7fb5'], k), k));
  }, 3, 3);
}

function toSua(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const Z = 34;
    const [ci, cj] = [56, 40];
    const hole = (i: number, j: number) => {
      const d = dist(i, j, ci, cj, 30, 26);
      return d < 0.4 || d > 1.5 ? d : d + (fbm(i * 0.1, j * 0.1, 4) - 0.5) * 0.16;
    };
    const lava = (i: number, j: number) => i - 101 - Math.sin(j * 0.16) * 4 - (vn(j * 0.3, 1, 4) - 0.5) * 5;
    const G = s.once(() => relief((i, j) => {
      const h = hole(i, j);
      if (h < 0.92) return 0;
      if (lava(i, j) > 0) return 0;
      const top = (Z + fbm(i * 0.08, j * 0.08, 6) * 4) * ramp(0, 5, -lava(i, j) + 1);
      return top * ramp(0.92, 1.02, h);
    }));
    tide(s, (i, j) => (lava(i, j) > 0 ? lava(i, j) : NaN), (d, i, j) => sea(d, i, j, f, '#1f78a8', '#2f9ab8', '#62c0c4'), 92, 0);
    s.still((t) => {
      // To Sua Ocean Trench: a collapsed lava tube, thirty metres down to a swimming hole fed by the sea
      const g = grass('#64a044', 3);
      const rk = strata(['#5a5048', '#6d6156', '#4a423c', '#7a6c5e'], 7);
      const path = sand('#dccaa0', 4);
      land(t, G, (i, j, z, st) => {
        if (z < 0.5) return null;
        if (st > 1.3) return hole(i, j) < 1.1 && vn((i - j) * 0.5, z * 0.05, 6) > (z > 48 ? 0.4 : 0.66) ? pick(['#4a7f38', '#5f9644', '#3d6e32'], h2(i | 0, z | 0)) : rk(i, j, z, st);
        return Math.abs(hole(i, j) - 1.34) < 0.05 ? path(i, j) : g(i, j);
      });
    });
    const wets = ['#1f9aa8', '#36bab8', '#7adccc'].map((c) => water(c, f, 0.6));
    tide(s, (i, j) => {
      const h = hole(i, j);
      // the near rim hides part of the pool
      if (h > 0.95 || G.h(i, j) > 0.5 || !G.see(((i * 2) | 0) / 2, ((j * 2) | 0) / 2, 0)) return NaN;
      return h > 0.9 ? 3 : h < 0.5 ? 0 : h < 0.8 ? 1 : 2;
    }, (k, i, j) => (k === 3 ? '#d8f0e6' : wets[k](i, j)), 22, 10, 90, 70);
    s.still((t) => {
      const L = layer();
      const lad = (u: number) => t.q(ci - 2 + u * 3, cj - 26 + u * 14, Z * (1 - u) + 3);
      const [a, b] = [lad(0), lad(1)];
      block(t, ci - 2, cj - 13, 0, 8, 7, 3, { mat: planks('#7d5f40', 1), top: '#b89468' });
      for (const o of [-2, 2]) line(t.ctx, a.x + o, a.y, b.x + o, b.y, '#8a6a48', 1.25);
      for (let k = 0; k <= 24; k++) px(t.ctx, a.x - 2 + ((b.x - a.x) * k) / 24, a.y + ((b.y - a.y) * k) / 24, 4.5, 0.75, '#c9a878');
      person(t.ctx, a.x + (b.x - a.x) * 0.45, a.y + (b.y - a.y) * 0.45, '#d9483c');
      person(t.ctx, t.q(ci + 3, cj - 9, 3).x, t.q(ci + 3, cj - 9, 3).y, '#3f7fb5', '#8d5524');
      forest(t, 130, 6, G.h, (i, j) => hole(i, j) > 1.4 && lava(i, j) < -5 && (j < 24 || i < 26 || h2(i | 0, j | 0) % 3 === 0), L);
      for (let k = 0; k < 30; k++) {
        const n = (k / 30) * 6.283;
        const [i, j] = [ci + Math.cos(n) * 30 * 1.12, cj + Math.sin(n) * 26 * 1.12];
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          bush(t.ctx, q.x, q.y, 2.6 + (k % 2), pick(['#5a9a48', '#e0457c', '#f0b82c', '#4a8a3c', '#e8642c'], h2(k, 2)));
        });
      }
      // an open fale for the shade
      L.add(150, () => {
        const [i, j] = [82, 68];
        for (const [u, v] of [[0, 0], [9, 0], [0, 7], [9, 7]]) {
          const q = t.q(i + u, j + v, Z + 2);
          px(t.ctx, q.x - 0.5, q.y - 12, 1.25, 12, '#7d5f40');
        }
        block(t, i, j, Z + 1, 9, 7, 2, { mat: flat('#8a6a48'), top: planks('#b89468', 1) });
        for (let k = 0; k < 7; k++) block(t, i - 1.4 + k * 0.8, j - 1.4 + k * 0.66, Z + 13 + k * 2, 11.8 - k * 1.6, 9.8 - k * 1.32, 2, { mat: flat(k % 2 ? '#a88c54' : '#94794a'), top: '#b89a60' });
      });
      L.run();
      crowd(t, 16, 66, 60, 14, 9, 4, (i, j) => G.h(i, j));
    });
    for (let k = 0; k < 6; k++) {
      const n = k * 1.05 + 0.6;
      const [i, j] = [ci - 9 + Math.cos(n) * 9, cj - 6 + Math.sin(n) * 7];
      const q = s.q(i, j, ((f + k) % 2) * 0.5);
      ell(ctx, q.x, q.y + 0.5, 3.2, 1, '#c4f0e6');
      px(ctx, q.x - 1, q.y - 2, 2.25, 2, pick(CLOTH, k));
      px(ctx, q.x - 0.5, q.y - 4, 1.5, 2, pick(SKIN, k));
    }
  }, 3, 3);
}

function jellyfish(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const lake = (i: number, j: number) => dist(i, j, 62, 48, 50, 29) + (fbm(i * 0.07, j * 0.07, 4) - 0.5) * 0.36;
    const G = s.once(() => relief((i, j) => {
      const d = lake(i, j) - 1;
      if (d < 0) return 0;
      // limestone rock-island ridges, low on the near side
      const lump = 0.5 + fbm(i * 0.055, j * 0.055, 7) * 0.95;
      return ramp(0, 0.4, d) * (12 + 54 * ramp(112, 58, i * 0.75 + j * 1.15)) * lump + 3 * ramp(0, 0.06, d);
    }));
    const wets = ['#2a8088', '#2f8a78', '#3f7a5a'].map((c) => water(c, f, 0.6));
    tide(s, (i, j) => {
      const d = lake(i, j);
      return d > 1.01 ? NaN : d > 0.9 ? 2 : d > 0.6 ? 1 : 0;
    }, (k, i, j) => wets[k](i, j));
    s.still((t) => {
      const g = grass('#4a7f38', 3);
      const rk = strata(['#8a8474', '#9f9886', '#746e60'], 7);
      const cut: Soil = strata(['#8a7a60', '#9a8a6c'], 6);
      land(t, G, (i, j, z, st) => (z < 0.5 && lake(i, j) < 1.01 ? null : st > 8 ? cut(i, j, z, st) : st > 2.2 ? rk(i, j, z, st) : g(i, j)));
      const L = forest(t, 420, 6, G.h, (i, j) => lake(i, j) > 1.05 && G.see(i, j));
      // mangrove roots at the water's edge
      for (let k = 0; k < 60; k++) {
        const a = (k / 60) * 6.283;
        const r = 1.0;
        const [i, j] = [62 + Math.cos(a) * 50 * r, 48 + Math.sin(a) * 29 * r];
        if (i < 1 || i > 126 || j < 1 || j > 82 || Math.abs(lake(i, j) - 1) > 0.1) continue;
        L.add(i + j, () => {
          const q = t.q(i, j);
          for (let u = -2; u < 3; u++) line(t.ctx, q.x + u * 1.75, q.y + 1, q.x + u * 0.4, q.y - 4, '#6b5644', 0.5);
          tree(t.ctx, q.x, q.y - 3, 5, '#4f8a42');
        });
      }
      L.run();
      // the plank jetty
      block(t, 40, 69, 0, 14, 5, 3, { mat: planks('#7d6248', 1), top: '#b0906a' });
      crowd(t, 41, 70, 12, 3, 5, 4, 3);
    });
    // golden Mastigias drift in their millions, bells pulsing
    for (let k = 0; k < 210; k++) {
      const a = (h2(k, 1) % 628) / 100;
      const r = Math.sqrt((h2(k, 2) % 100) / 100) * 0.86;
      const i = 62 + Math.cos(a) * 46 * r;
      const j = 47 + Math.sin(a) * 26 * r;
      if (lake(i, j) > 0.93) continue;
      const q = s.q(i, j);
      const depth = h2(k, 3) % 3;
      const open = (f + k) % 3;
      const w = (depth ? 1.7 : 2.6) + open * 0.35;
      const c = depth === 2 ? '#7f9a62' : depth === 1 ? '#c09a4c' : '#eeb050';
      ell(ctx, q.x, q.y, w, w * 0.72 - open * 0.15, shade(c, 0.86));
      ell(ctx, q.x + 0.25, q.y - 0.4, w * 0.72, w * 0.42, c);
      if (depth < 2) {
        for (let u = -1; u < 2; u++) px(ctx, q.x + u * 0.9 - 0.25, q.y + w * 0.6, 0.5, 1.75 + (open === 1 ? 0.5 : 0), shade(c, 0.76));
        if (depth === 0) px(ctx, q.x - 0.25, q.y - 1, 0.75, 0.5, '#fbe2a0');
      }
    }
    for (let k = 0; k < 6; k++) {
      // snorkellers lying on the surface
      const q = s.q(46 + k * 8, 40 + ((k * 7) % 15));
      const kick = (f + k) % 2;
      ell(ctx, q.x, q.y + 0.5, 7, 2, 'rgba(200,236,226,0.35)');
      line(ctx, q.x - 6, q.y - 2.5 + kick * 0.5, q.x - 1, q.y - 0.5, pick(SKIN, k), 1.25);
      line(ctx, q.x - 6, q.y - 1.5 - kick * 0.5, q.x - 1, q.y + 0.5, pick(SKIN, k + 1), 1.25);
      px(ctx, q.x - 8.5, q.y - 3.5 + kick, 2.75, 1.25, '#2f7fd0');
      px(ctx, q.x - 1.5, q.y - 1, 4, 2.25, pick(CLOTH, k));
      ell(ctx, q.x + 3.6, q.y + 1, 1.5, 1.5, '#4a3424');
      px(ctx, q.x + 4, q.y - 3, 0.75, 3.5, '#f0c63c');
    }
    boat(s, 20, 54 + (f % 2) * 0.4, 13, 4.6, '#f4f1e8', { h: 3, inside: '#7fa8b8' });
  }, 3, 3);
}
