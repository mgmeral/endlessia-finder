/** Props of Chapter 7, the Glass Garden: a greenhouse in the snow, its seed and drying rooms and the garden of night flowers. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { faceLabel } from '../furniture-kit';
import { h2, shade } from '../raster';
import { ZS, grit, noise, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, STEEL, glint, lift, prop, type PropSet } from './kit';

const CLAY = '#b5643c';
const IRON = '#454d4c';
const LEAF = '#4f9a4a';
const STEM = '#3f7a3a';
const STONE = '#a8a596';

/** A clay pot of a radius and height, filled with soil. */
function pot(k: Kit, i: number, j: number, z: number, r: number, h: number, c = CLAY) {
  k.turn(i, j, [[z, r * 0.66], [z + h * 0.78, r * 0.94]], grit(c, 0.07));
  k.tube(i, j, z + h * 0.76, r, h * 0.24, shade(c, 1.1), { gloss: true });
  k.tube(i, j, z + h - 0.2, r * 0.82, 0.6, (h) => (noise(h.u * 2, h.v * 2, 3) > 0.6 ? '#4a3426' : '#38271c'));
}

/** A flat shape towards the viewer: `n` rays of a length round a point. */
function rays(k: Kit, i: number, j: number, z: number, n: number, len: number, r: number, c: string, tip = r) {
  for (let s = 0; s < n; s++) {
    const t = (s / n) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(t) * len * 0.7;
    k.rod([i, j, z], [i + x, j - x, z + Math.sin(t) * len * ZS * 0.8], r, c, tip);
  }
}

/** The five plants of the chapter, as on the pieces of the lock panel (`who`). */
const PLANT: Record<string, (k: Kit, z: number) => void> = {
  // orange lamps on a green stem
  lantern: (k, z) => {
    k.path([[4, 4, z], [4, 4, z + 17]], 0.42, STEM);
    k.rod([4, 4, z + 6], [1.6, 6, z + 11], 0.34, STEM);
    k.rod([4, 4, z + 8], [6.4, 2.4, z + 14], 0.34, STEM);
    for (const [i, j, h] of [[4, 4, 21], [1.5, 6.1, 13], [6.6, 2.2, 17]]) {
      k.ell(i, j, z + h, 1.55, 1.55, 4.8, (q) => (Math.abs(q.u - q.v) < 0.3 ? '#c97a22' : q.nz > 0.6 ? '#ffd07a' : '#f2a53a'), { gloss: true });
      k.rod([i, j, z + h + 4], [i, j, z + h + 6.4], 0.4, '#d98a2a', 0.1);
    }
    k.ell(5.4, 5.2, z + 2.4, 1.8, 1, 1.2, LEAF);
    k.ell(2.6, 3, z + 2.2, 1.6, 1, 1.2, LEAF);
  },
  // one large blue flower with a dark pupil
  'blue-eye': (k, z) => {
    k.rod([4, 4, z], [4, 4, z + 14], 0.46, STEM);
    for (const s of [-1, 1]) k.loft('i', 4 - s * 2, [[4 + s * 0.4 - 0.6, 0.2, z + 3, z + 3.6], [4 + s * 2, 1.5, z + 5, z + 6.4], [4 + s * 3.6 + 0.4, 0.2, z + 4, z + 4.6]], (h) => (Math.abs(h.v - 0.5) < 0.06 ? '#3a7a38' : LEAF));
    k.ell(5.6, 5.6, z + 3.4, 2.2, 1.2, 1.8, LEAF);
    for (let s = 0; s < 6; s++) {
      const t = (s / 6) * Math.PI * 2;
      k.ell(4 + Math.cos(t) * 1.5, 4 - Math.cos(t) * 1.5, z + 17 + Math.sin(t) * 5, 1.25, 1.25, 3, s % 2 ? '#5c8fe0' : '#6fa0ea');
    }
    k.ell(5, 5, z + 17.6, 1.35, 1.35, 3.1, '#f4eeda');
    k.dot(6, 6, z + 19.4, 4, 5, '#15171f');
  },
  // pale blades like splinters of glass
  'glass-grass': (k, z) => {
    for (const [i, j, h, c] of [[-1.6, 6.6, 15, 0], [1.6, 5.6, 22, 1], [3.4, 3.6, 26, 0], [5.4, 2.6, 22, 1], [8.6, 1, 15, 0], [6.6, 6.2, 11, 1]]) {
      const col = c ? '#d8f4ee' : '#aadcd4';
      k.path([[4, 4, z], [(4 + i) / 2 + 0.3, (4 + j) / 2, z + h * 0.62]], 0.62, col, { gloss: true });
      k.rod([(4 + i) / 2 + 0.3, (4 + j) / 2, z + h * 0.62], [i, j, z + h], 0.6, col, 0.1, { gloss: true });
    }
  },
  // a winding vine with cream stars
  'star-vine': (k, z) => {
    k.path(Array.from({ length: 26 }, (_, n): V3 => [4 + Math.cos(n * 0.62) * 1.7, 4 + Math.sin(n * 0.62) * 1.7, z + n * 0.92]), 0.42, STEM);
    k.path([[5, 5, z + 5], [6.8, 5.4, z + 7], [8, 6, z + 3], [8.2, 6.4, z - 3]], 0.32, STEM);
    k.path([[3, 5, z + 11], [1, 6.4, z + 12], [0, 7, z + 8]], 0.32, STEM);
    for (const [i, j, h] of [[2.4, 4.6, 6], [5.6, 3.6, 12], [2.8, 4.8, 17]]) k.ell(i, j, z + h, 1.2, 0.8, 1.5, LEAF);
    for (const [i, j, h] of [[4.4, 4.6, 25], [6, 4.4, 17], [0, 7.4, 9], [8.4, 6.8, -1], [4.6, 6, 9]]) {
      rays(k, i, j, z + h, 5, 1.6, 0.5, '#f4eeda', 0.2);
      k.dot(i + 0.6, j + 0.6, z + h + 1, 2, 2, '#d9b25a');
    }
  },
  // dark fronds, no flower at all
  'quiet-fern': (k, z) => {
    for (const [di, dj, h] of [[-4.6, 3.4, 12], [-2.2, 4.2, 17], [0.3, 0.4, 25], [3.8, -2.4, 17], [5, -4, 11], [3, 3, 11]]) {
      const at = (t: number): V3 => [4 + di * t, 4 + dj * t, z + h * Math.sin(t * 1.9) * 1.02];
      k.path(Array.from({ length: 9 }, (_, n) => at(n / 8)), 0.3, '#24552f');
      for (let n = 1; n < 9; n++) {
        const p = at(n / 8.4);
        const w = 1.6 * (1 - n / 11);
        k.rod(p, [p[0] + w, p[1] - w, p[2] + 0.6], 0.3, '#2f6b3c', 0.12);
        k.rod(p, [p[0] - w, p[1] + w, p[2] + 0.6], 0.3, '#3a7d48', 0.12);
      }
    }
  },
};

function gardenPlant(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(it.a, it.b, (k) => {
    pot(k, 4, 4, z, 3.5, 9);
    PLANT[String(it.p.who)]?.(k, z + 8.6);
  });
}

/** A round stone stand on a brass shaft; `down`: it sank under the plant it was made for. */
function plantStand(it: IsoItem): KitSprite {
  const z = it.p.down ? 4 : 11;
  const m = it.a / 2;
  return prop(it.a, it.b, (k) => {
    k.box(0, 0, 0, it.a, it.b, 3, grit('#8d8a7d', 0.1), { soft: 0.4 });
    k.tube(m, m, 3, 3.6, 0.8, BRASS, { gloss: true });
    if (!it.p.down) k.tube(m, m, 3.6, 1.7, z - 3.4, (h) => (Math.floor(h.v) % 2 ? BRASS : shade(BRASS, 0.8)), { gloss: true });
    k.tube(m, m, z, 5.3, 5, (h) => {
      if (h.f) return h.v > 3.8 || h.v < 0.8 ? shade(STONE, 1.06) : grit(STONE, 0.12)(h);
      const d = Math.hypot(h.u, h.v);
      return d > 4.4 ? shade(STONE, 1.1) : d > 3.9 ? '#6d6a5e' : d < 0.9 ? BRASS : grit('#97948a', 0.1)(h);
    });
  });
}

/** An oval pool in a stone rim with lily pads turning on it. */
function lilyPool(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  return prop(a, b, (k, f) => {
    const ring = (r: number, z: number) => (u: number): V3 => [m + Math.cos(u * Math.PI * 2) * (m - r), n + Math.sin(u * Math.PI * 2) * (n - r), z];
    const stone = (h: Hit) => ((h.u * 22) % 1 < 0.07 ? '#6d6a5e' : grit(STONE, 0.12)(h));
    k.skin(56, 10, (u, v) => {
      const p = ring(2.4, 3)(u);
      return [m + (p[0] - m) * v, n + (p[1] - n) * v, 3];
    }, (h) => {
      const w = noise(h.i * 0.5 + f * 0.6, h.j * 0.7, 8);
      return h.v > 0.94 ? '#2f5f57' : w > 0.74 ? '#7dbcae' : w > 0.42 ? '#3f8378' : '#35736a';
    });
    k.skin(56, 3, (u, v) => ring(0, v * 6)(u), stone);
    k.skin(56, 2, (u, v) => ring(v * 2.6, 6)(u), (h) => ((h.u * 22) % 1 < 0.07 ? '#7d7a6d' : shade(STONE, 1.1)));
    const pads: readonly (readonly [number, number, number, boolean])[] = [[9, 9, 3, true], [16, 15, 2.6, false], [22, 9, 3.2, false], [23.6, 15, 2.2, true], [14, 6.4, 2, false], [9.6, 15.4, 2, false]];
    pads.forEach(([i, j, r, bloom], s) => {
      const x = i + (f ? 0.3 : 0) * (s % 2 ? 1 : -1);
      k.tube(x, j, 3.2, r, 0.7, (h) => {
        const t = Math.atan2(h.v, h.u);
        return Math.abs(t - 0.5 - s) < 0.22 ? '#35736a' : Math.hypot(h.u, h.v) > r - 0.5 ? '#6fb054' : '#4f8f45';
      });
      if (!bloom) return;
      for (let p = 0; p < 8; p++) k.rod([x, j, 4.4], [x + Math.cos(p * 0.785) * 1.7, j + Math.sin(p * 0.785) * 1.7, 7], 0.5, p % 2 ? '#f6d9e2' : '#eab6c8', 0.2);
      k.ell(x, j, 6, 0.7, 0.7, 1.6, '#e8c04a');
    });
  }, 2, 1);
}

/** An arch of laths with an old vine all over it. */
function vineArch(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  const arc = (t: number, j: number): V3 => [m - Math.cos(t * Math.PI) * (m - 1), j, 26 + Math.sin(t * Math.PI) * 17];
  return prop(a, b, (k) => {
    for (const j of [0.8, b - 0.8]) {
      for (const i of [1, a - 1]) k.box(i - 0.7, j - 0.7, 0, 1.4, 1.4, 27, wood('#8a7250', 'z'));
      k.path(Array.from({ length: 15 }, (_, n) => arc(n / 14, j)), 0.6, wood('#8a7250', 'i'));
    }
    for (let n = 0; n <= 10; n++) k.rod(arc(n / 10, 0.4), arc(n / 10, b - 0.4), 0.4, '#a08763');
    for (const z of [8, 16, 24]) for (const i of [1, a - 1]) k.rod([i, 0.8, z], [i, b - 0.8, z], 0.4, '#a08763');
    k.path([[a - 1, b - 0.6, 0], [a - 2.2, b, 9], [a - 0.4, b, 18], [a - 1.6, b, 27]], 0.8, '#5f4a34');
    k.path([[1, b - 0.6, 0], [2, b, 10], [0.4, b, 19], [1.6, b, 28]], 0.6, '#5f4a34');
    for (let n = 0; n < 150; n++) {
      const t = ((h2(n, 3) % 1000) / 1000) * 1.7 - 0.35;
      const j = 0.4 + (h2(n, 5) % 100) / 100 * b;
      const p = t < 0 ? [1, j, 26 + t * 60] : t > 1 ? [a - 1, j, 26 - (t - 1) * 60] : arc(t, j);
      const o = ((h2(n, 7) % 100) / 100 - 0.5) * 3;
      k.ell(p[0] + o, j + 0.4, p[2] + ((h2(n, 9) % 100) / 100 - 0.4) * 5, 1.05, 0.7, 1.7, ['#4c7f3b', '#5d9446', '#3c6b33', '#76a552'][h2(n, 11) % 4]);
    }
    for (const [i, z] of [[7, 32], [13, 36], [20.6, 33]])
      for (let g = 0; g < 8; g++) k.ell(i + (g % 3) * 0.8 - 0.8, b + 0.4, z - Math.floor(g / 3) * 2.2 - (g % 2), 0.55, 0.55, 1.3, g % 2 ? '#6b4a8a' : '#573a75', { gloss: true });
  });
}

/** The wheeled bench the pots stand on; its top is at height 13. */
function plantCart(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const i of [4, a - 4]) for (const j of [1.6, b - 1]) k.wheel('j', i, j, 3.4, 1.4, 1, (h) => (h.f === 0 && Math.hypot(h.u, h.v) < 0.6 ? STEEL : '#2b2f30'));
    for (const i of [2, a - 3]) for (const j of [0.8, b - 1.8]) k.box(i, j, 4, 1, 1, 8, IRON);
    k.box(2, 0.8, 5, a - 4, b - 1.6, 0.8, wood('#7d6a4c', 'i'));
    for (const [i, c] of [[7, CLAY], [11.6, shade(CLAY, 0.9)], [36, CLAY]] as const) k.tube(i, 5.4, 5.8, 1.7, 4.4, c, { r2: 2.1 });
    k.box(17, 2.4, 5.8, 10, 5, 3.6, grit('#b09a72', 0.1), { soft: 1 });
    k.box(0, 0, 11.6, a, b, 1.4, wood('#93805c', 'i'), { soft: 0.2 });
    k.path([[a - 0.6, 1, 13], [a + 1.6, 1, 19], [a + 1.6, b - 1, 19], [a - 0.6, b - 1, 13]], 0.42, IRON);
  });
}

/** A large pot of soil. `handle`: the wooden grip of a crank sticks out of it. */
function soilPot(it: IsoItem): KitSprite {
  const v = Number(it.p.v ?? 0);
  const r = [4.6, 4, 4.8, 4.2, 4.5, 4][v % 6];
  const h = [11, 9, 12, 13, 9, 11][v % 6];
  return prop(it.a, it.b, (k, f) => {
    pot(k, 5, 5, 0, r, h, ['#b5643c', '#a85a3a', '#bd7047', '#9f5636', '#b8683e', '#ad6040'][v % 6]);
    if (v % 3 === 1) k.tube(5, 5, h * 0.4, r * 0.86, 1, '#e0c9a8', { r2: r * 0.88 });
    if (!it.p.handle) return;
    k.ell(5.2, 5.4, h, 2.2, 1.8, 1.8, '#4a3426');
    k.rod([5.4, 5.6, h], [5.9, 4.9, h + 5], 0.5, '#5d6470');
    k.rod([5.9, 4.9, h + 4], [6.6, 3.9, h + 10], 1, wood('#d08a48', 'z'));
    if (f) glint(k, 6.6, 4, h + 10);
  }, it.p.handle ? 2 : 1, 1);
}

/** The potting bench: soil, a trowel, a broken pot, a pile of clean ones. */
function pottingBench(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const i of [0.6, a - 2.2]) for (const j of [0.6, b - 2.2]) k.box(i, j, 0, 1.6, 1.6, 12.6, wood('#6f573b', 'z'));
    k.box(1, 1, 4, a - 2, b - 2, 1, wood('#7d6343', 'i'));
    k.box(5, 4, 5, 9, 7, 5, grit('#a8936c', 0.1), { soft: 1.2 });
    for (let n = 0; n < 3; n++) k.tube(20 + n * 5, 7, 5, 1.7, 5, shade(CLAY, 0.9 + n * 0.08), { r2: 2.2 });
    k.box(0, 0, 12.6, a, b, 1.6, wood('#94774f', 'i'), { soft: 0.2 });
    k.box(0, 0, 14.2, a, 1, 7, wood('#876b46', 'i'));
    k.ell(9.6, 7, 14.2, 4.6, 3.4, 4.6, grit('#3f2d20', 0.24));
    k.rod([14.4, 9.6, 15.4], [17, 9.2, 15.4], 0.62, '#a5402e');
    k.loft('i', 9.3, [[17, 0.4, 14.6, 15.6], [19, 1.3, 14.6, 15.6], [21.4, 0.2, 14.6, 15.2]], STEEL, { gloss: true });
    // the broken pot: a half and two pieces
    k.turn(25, 7, [[14.2, 1.5], [19, 2.2]], (h) => (h.u > 0.02 && h.u < 0.4 && h.v > 0.3 + 0.3 * Math.abs(Math.sin(h.u * 40)) ? null : h.u > 0.4 ? shade(CLAY, 0.7) : CLAY));
    for (const [i, j] of [[27.8, 9.6], [24, 10.6]]) k.ell(i, j, 14.8, 1, 0.6, 0.9, shade(CLAY, 1.1));
    for (let n = 0; n < 4; n++) k.tube(33, 5.6, 14.2 + n * 2, 2, 4, shade(CLAY, 0.92 + (n % 2) * 0.16), { r2: 2.5 });
  });
}

/** The boiler that keeps the panes warm: riveted iron, a fire behind its door, hot pipes. */
function heatBoiler(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  return prop(a, b, (k, f) => {
    k.box(0, 0, 0, a, b, 2.4, grit('#7a5648', 0.14), { soft: 0.3 });
    k.tube(m, m, 2.4, 6.4, 25, (h) => {
      if (!h.f) return '#59635f';
      // the fire door on the side of the visitor
      const x = (h.u - 0.125) * 40;
      if (Math.abs(x) < 3.6 && h.v > 3 && h.v < 12) {
        if (Math.abs(x) < 2.7 && h.v > 4.4 && h.v < 10.6) return Math.floor(h.v * 0.9) % 2 ? '#23282a' : noise(h.u * 60 + f * 3, h.v, 4) > 0.5 ? '!#ffb84a' : '!#f07a2a';
        return '#2e3536';
      }
      return h.v % 11 < 0.9 ? shade(IRON, 1.25) : grit(IRON, 0.07)(h);
    });
    k.ell(m, m, 27.4, 6.2, 6.2, 5, '#59635f');
    k.tube(m, m, 30, 1.8, 26, '#3a4242');
    k.path([[m + 5, m - 3, 22], [a + 1, 1.4, 22], [a + 1, 1.4, 0]], 0.9, '#8a5a3a', { gloss: true });
    k.wheel('j', m + 5, b - 1.2, 19, 1.5, 0.8, (h) => (h.f === 0 ? (Math.hypot(h.u, h.v) < 1 ? '#f3ecd8' : BRASS) : BRASS), { gloss: true });
    for (let n = 0; n < 6; n++) k.ell(3 + n * 1.7, b - 0.6 + (n % 2) * 0.6, 1.6, 1, 0.9, 1.8, n % 2 ? '#1f2224' : '#2d3134');
  }, 2, 3);
}

/** Three watering cans, large to small; the grip of the smallest is wrapped in cloth. */
function waterCans(it: IsoItem): KitSprite {
  return prop(it.a, it.b, (k) => {
    ([[4.4, 3.4, 11, '#6f8d8a'], [12, 2.7, 9, '#8a5a3a'], [18, 2, 6.6, '#c9a14a']] as const).forEach(([i, r, h, c], n) => {
      const j = it.b / 2;
      k.tube(i, j, 0, r, h, (q) => (q.f ? (q.v > h - 1 || q.v < 0.8 ? shade(c, 1.15) : c) : '#23302f'), { gloss: true });
      k.rod([i + r * 0.7, j + r * 0.6, h * 0.25], [i + r * 1.5, j + r * 1.4, h * 1.05], 0.42, c);
      k.ell(i + r * 1.55, j + r * 1.45, h * 1.1, r * 0.34, r * 0.34, r * 0.6, shade(c, 1.15), { gloss: true });
      k.path([[i - r, j, h * 0.5], [i - r * 1.3, j, h * 1.25], [i, j, h * 1.55], [i + r * 0.6, j, h]], n === 2 ? 0.6 : 0.4, n === 2 ? '#c8554a' : shade(c, 0.85));
    });
  });
}

/** The table where the flowers were sorted: thin sheets, tweezers and a magnifying glass in one row. */
function sortTable(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const i of [1.4, a - 1.4]) for (const j of [1.4, b - 1.4]) k.turn(i, j, [[0, 0.5], [4, 0.8], [7, 0.5], [11, 0.9]], '#5f452d');
    k.box(0.8, 0.8, 9.6, a - 1.6, b - 1.6, 2, wood('#6d5036', 'i'));
    k.box(0, 0, 11.6, a, b, 1.4, wood('#86643f', 'i'), { soft: 0.3 });
    const flowers = ['#c8554a', '#7a5fa8', '#d9a83a'];
    flowers.forEach((c, n) => {
      const i = 2.6 + n * 5.4;
      k.box(i, 3.4, 13, 4.4, 6, 0.4, (h) => {
        const x = h.u - 2.2;
        const y = h.v - 2;
        if (Math.hypot(x, y) < 1.1) return Math.hypot(x, y) < 0.4 ? '#f3d98a' : c;
        return Math.abs(x) < 0.2 && y > 0 && y < 3.2 ? '#5f7a4a' : '#f3ecd8';
      });
    });
    k.path([[19.4, 9, 13.6], [20.6, 4, 14], [21.6, 9, 13.6]], 0.24, STEEL, { gloss: true });
    k.tube(25.4, 5, 13, 2, 0.8, (h) => (h.f || Math.hypot(h.u, h.v) > 1.5 ? BRASS : '#cfe4e4'), { gloss: true });
    k.rod([25.4, 7, 13.6], [25.6, 10.4, 13.6], 0.5, '#5b3d28');
  });
}

/** Bundles of flowers hung upside down from a rail. */
function dryingRack(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = b / 2;
  const COL = ['#c98a5a', '#9a6fa0', '#d9b45a', '#b5564c', '#8d9a5a', '#d9a0a4', '#7f7fb0'];
  return prop(a, b, (k) => {
    for (const i of [1.2, a - 1.2]) {
      k.box(i - 1, 0, 0, 2, b, 1.6, wood('#6b5439', 'j'));
      k.box(i - 0.7, m - 0.7, 1.6, 1.4, 1.4, 38, wood('#7d6446', 'z'));
    }
    k.rod([0, m, 39], [a, m, 39], 0.7, wood('#8f7550', 'i'));
    COL.forEach((c, n) => {
      const i = 5 + n * ((a - 10) / 6);
      const len = 15 + (h2(n, 4) % 5);
      k.wire([i, m, 39], [i, m + 0.6, 35], '#d9cba6', 2);
      for (let s = 0; s < 9; s++) {
        const x = ((h2(n, s, 1) % 100) / 100 - 0.5) * 3.6;
        const y = ((h2(n, s, 2) % 100) / 100 - 0.5) * 2.4;
        const low = 35 - len + (h2(n, s, 3) % 5);
        k.rod([i, m + 0.6, 35], [i + x * 0.5, m + 0.6 + y * 0.5, (35 + low) / 2], 0.24, s % 2 ? '#7f8a52' : '#96955e');
        k.rod([i + x * 0.5, m + 0.6 + y * 0.5, (35 + low) / 2], [i + x, m + 0.6 + y, low], 0.24, '#8a8a55');
        k.ell(i + x, m + 0.6 + y, low, 0.85, 0.85, 1.9, s % 3 ? c : shade(c, 1.2));
      }
      k.box(i - 0.7, m, 33.4, 1.4, 1.3, 1.6, '#c9b98c');
    });
  });
}

/** Two boards and a thick screw in an iron frame. `open`: the crank is on, the upper board is up and a sheet lies inside. */
function flowerPress(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  const n = b / 2;
  const open = !!it.p.open;
  const up = open ? 17 : 8;
  return prop(a, b, (k, f) => {
    for (const j of [2, b - 4]) k.box(0, j, 0, a, 2, 2.4, wood('#4f3a28', 'i'), { soft: 0.3 });
    k.box(1.6, 1, 2.4, a - 3.2, b - 2, 3.6, wood('#7a5a3a', 'i'), { soft: 0.3 });
    for (const i of [0.4, a - 2]) k.box(i, n - 1, 2.4, 1.6, 2, 30, grit(IRON, 0.05));
    if (open) {
      k.box(4, 2.6, 6, a - 8, b - 5, 0.8, (h) => {
        const x = h.u - 3.6;
        const y = h.v - 5.4;
        if (h.f) return '#e4dac0';
        if (Math.hypot(x, y) < 1.5) return Math.hypot(x, y) < 0.5 ? '#f0c04a' : '#5c6fae';
        return h.u > 6.6 && h.v > 2 && h.v < 9 && Math.floor(h.v * 1.3) % 2 ? '#8a7f68' : '#f6efdc';
      });
    } else k.box(2.4, 1.6, 6, a - 4.8, b - 3.2, 2, (h) => (h.f && Math.floor(h.v * 2) % 2 ? '#cbbf9f' : '#efe6cf'));
    k.box(1.6 + 0.8, 1, up, a - 4.8, b - 2, 3.4, wood('#876543', 'i'), { soft: 0.3 });
    k.tube(m, n, up + 3.4, 3, 1.4, IRON, { gloss: true });
    k.tube(m, n, up + 4.8, 1.5, open ? 26 : 27, (h) => (h.f && (h.v + h.u * 2) % 2 < 0.9 ? '#6d777a' : '#9aa5a8'), { gloss: true });
    k.box(0, n - 1.6, 30, a, 3.2, 3.4, grit(IRON, 0.05), { soft: 0.4 });
    k.tube(m, n, 33, 2.6, 1.2, BRASS, { gloss: true });
    if (open) {
      k.rod([m - 6, n + 1.6, 47], [m + 6, n - 1.6, 47], 0.62, '#5d6470', 0.62, { gloss: true });
      for (const [s, x, y] of [[-1, 6, 1.6], [1, 6, -1.6]]) k.rod([m + s * x, n + (s < 0 ? y : y), 45], [m + s * x, n + y, 53], 1, wood('#d08a48', 'z'));
      if (f) glint(k, m + 4, b - 3, 9);
    }
  }, open ? 2 : 1, 1);
}

/** The cabinet of seeds: forty small drawers with numbers, and a card pinned in the middle. */
function seedCabinet(it: IsoItem): KitSprite {
  const { a, b } = it;
  const W = (a - 2) / 10;
  return prop(a, b, (k, f) => {
    k.box(0, 0, 0, a, b, 3, wood('#54402b', 'i'));
    k.box(0.4, 0.4, 3, a - 0.8, b - 0.8, 38, (h) => {
      if (h.f !== 2) return wood('#7a5c3c', h.f ? 'z' : 'i')(h);
      const x = (h.u - 0.6) % W;
      const y = (h.v - 0.8) % 7.4;
      if (h.v > 37.4 || x < 0.4 || y < 0.7) return '#4a3725';
      const c = Math.floor((h.u - 0.6) / W);
      const r = Math.floor((h.v - 0.8) / 7.4);
      if (y > 3.6 && y < 6.2 && x > 1 && x < W - 0.7) return y > 4.4 && y < 5.4 && (h2(c, r, Math.floor(x * 2.4)) & 1) ? '#5a4c38' : '#efe6cf';
      if (y > 1.4 && y < 2.8 && Math.abs(x - W / 2 - 0.2) < 0.55) return BRASS;
      return shade('#8f6d48', 0.94 + (h2(c, r) % 5) * 0.03);
    });
    k.box(-0.4, -0.2, 41, a + 0.8, b + 0.6, 1.8, wood('#6b5035', 'i'), { soft: 0.3 });
    // the card
    k.box(a / 2 - 4, b - 0.4, 14, 8, 0.4, 16, (h) => (h.f !== 2 ? '#d9ceb0' : h.v > 13 ? '#3f6b48' : h.u > 1 && h.u < 7 && Math.floor(h.v * 0.8) % 2 && h.v > 1.6 ? (h.u < 2.4 ? '#a83a2e' : '#6a5c46') : '#f6efdc'));
    k.dot(a / 2, b + 0.2, 29.4, 3, 3, '#c83a2e');
    if (f) glint(k, a / 2 + 3.4, b, 29);
    k.tube(6, 4.4, 42.8, 2, 5, '#5a7f8a', { r2: 1.4, gloss: true });
    k.box(34, 2, 42.8, 7, 5, 2, '#7a2f35', { soft: 0.2 });
    k.box(34.6, 2.4, 44.8, 6, 4.4, 1.6, '#2e4a5c', { soft: 0.2 });
  }, 2, 1);
}

/** Shelves of glass jars, every one with other seeds. */
function seedShelf(it: IsoItem): KitSprite {
  const { a, b } = it;
  const SEED = ['#c9a14a', '#5a3a28', '#d9d0b4', '#a8482e', '#7f8a4a', '#2f2a28', '#e0b46a', '#8a6a9a'];
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, 0.8, 41, wood('#5f4a33', 'z'));
    for (const i of [0, a - 1]) k.box(i, 0, 0, 1, b, 41, wood('#6d563b', 'z'));
    [1, 14, 27].forEach((z, row) => {
      k.box(0, 0, z, a, b, 1.2, wood('#7d6446', 'i'));
      for (let n = 0; n < 5; n++) {
        const i = 3.6 + n * 5.2;
        const c = SEED[(n * 3 + row * 5) % 8];
        const r = 1.7 + (h2(n, row) % 3) * 0.14;
        const h = 7 + (h2(n, row, 2) % 3);
        const full = h * (0.5 + (h2(n, row, 3) % 4) * 0.1);
        k.tube(i, b - 2.6, z + 1.4, r - 0.2, full, (q) => (noise(q.u * 40, q.v * 1.6, n + row) > 0.56 ? shade(c, 1.3) : c));
        k.tube(i, b - 2.6, z + 1.2, r, h, (q) => (q.f && (q.u * 8) % 1 < 0.1 ? '#f4fbfa' : '#bcd8d4'), { alpha: 0.34 });
        k.tube(i, b - 2.6, z + 1.2 + h, r * 0.8, 1.5, row % 2 ? '#b98a52' : BRASS);
      }
    });
    k.box(-0.3, 0, 40, a + 0.6, b + 0.3, 1.4, wood('#7d6446', 'i'));
  });
}

/** A brass balance for seeds: tiny weights in one pan, a piece of amber in the other. */
function seedScale(it: IsoItem): KitSprite {
  const z = lift(it);
  const [m, n] = [it.a / 2, it.b / 2];
  return prop(it.a, it.b, (k, f) => {
    k.box(m - 2.6, n - 1.6, z, 5.2, 3.2, 1.6, wood('#5b3d28', 'i'), { soft: 0.3 });
    k.rod([m, n, z + 1.6], [m, n, z + 15], 0.4, BRASS, 0.3, { gloss: true });
    k.rod([m - 3.8, n, z + 14.4], [m + 3.8, n, z + 13], 0.32, BRASS, 0.32, { gloss: true });
    k.ell(m, n, z + 15.6, 0.7, 0.7, 1.6, BRASS, { gloss: true });
    for (const [s, top] of [[-1, 14.4], [1, 13]]) {
      const i = m + s * 3.8;
      const low = z + top - 9;
      for (const d of [-1.5, 1.5]) k.wire([i, n, z + top], [i + d, n + 0.4, low + 1], '#8f6c2a', 1);
      k.turn(i, n, [[low, 0.6], [low + 0.8, 1.6], [low + 1.6, 1.9]], BRASS, { gloss: true });
      if (s < 0) for (const [x, y] of [[-0.6, 0.4], [0.7, 0.2]]) k.tube(i + x, n + y, low + 1, 0.5, 2, '#d9d0b4', { gloss: true });
      else {
        k.ell(i, n, low + 2.8, 1.3, 1.1, 2.4, (h) => (Math.hypot(h.u, h.v) < 0.5 ? '#5a2f14' : '#e8952a'), { gloss: true });
        if (f) glint(k, i + 0.6, n + 0.6, low + 4);
      }
    }
  }, 2, 1);
}

/** Three open sacks: black soil, sand and coal dust. */
function soilSacks(it: IsoItem): KitSprite {
  return prop(it.a, it.b, (k) => {
    ([[5, 5.4, 4.6, 12, '#b39a6c', '#3a281c'], [18.6, 5, 4.4, 10, '#a89a78', '#d9bd82'], [12.4, 9.8, 4, 8, '#9c8560', '#202326']] as const).forEach(([i, j, r, h, c, fill], n) => {
      k.turn(i, j, [[0, r * 0.86], [h * 0.3, r], [h * 0.8, r * 0.88], [h, r * 0.94]], (q) => (Math.abs(q.v - 0.5) < 0.05 ? '#a5402e' : (q.i * 3 + q.z) % 2 < 0.5 ? shade(c, 0.92) : c));
      k.ell(i, j, h - 0.6, r * 0.84, r * 0.84, 3, grit(fill, 0.2));
      k.path(Array.from({ length: 13 }, (_, s): V3 => [i + Math.cos(s / 12 * Math.PI * 2) * r * 0.92, j + Math.sin(s / 12 * Math.PI * 2) * r * 0.92, h + Math.sin(s * 2 + n) * 0.5]), 0.6, shade(c, 1.12));
    });
  });
}

const YEARS = ['1911', '1934', '1958', '1987'];

/** A stone-edged bed of white flowers that glow in the dark, with a label for each of four years. */
function moonBed(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k, f) => {
    k.box(0, 0, 0, a, b, 7, (h) => (h.f === 2 && (h.u % 9 < 0.5 || Math.abs(h.v - 3.5) < 0.3) ? '#565c6e' : grit('#7a8092', 0.12)(h)), { soft: 0.3 });
    k.box(1.8, 1.8, 6.4, a - 3.6, b - 3.6, 1, grit('#2b2430', 0.2));
    for (let n = 0; n < 44; n++) {
      const i = 3.6 + ((n * 7.3) % (a - 7.2));
      const j = 3 + (h2(n, 5) % 100) / 100 * (b - 6.4);
      const h = 9 + (h2(n, 6) % 9);
      k.rod([i, j, 7], [i + 0.4, j, 7 + h], 0.24, '#3f6b58');
      k.ell(i - 0.8, j + 0.4, 9 + (n % 3), 1.2, 0.6, 1.1, n % 2 ? '#3a6a55' : '#4a7d63');
      if (n % 2) continue;
      const on = (n / 2 + f) % 3 ? '!#eef2ff' : '!#cfd9ff';
      rays(k, i + 0.4, j + 0.2, 8 + h, 5, 1.5, 0.55, on, 0.3);
      k.dot(i + 1, j + 0.8, 8.6 + h, 2, 2, '!#ffe9a8');
    }
    k.after((ctx) => YEARS.forEach((year, n) => faceLabel(ctx, k.gx, k.gy, 'y', 2.6 + n * 12.6, b, 1.6, 9, year, '#22282b', '#e8e2d2')));
  }, 2, 2);
}

/** An old tree with moon-coloured flowers; at its foot an empty pot and a label nobody has written on. */
function moonTree(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k, f) => {
    const bark = (h: Hit) => (noise(h.i * 1.4, h.z * 0.14, 5) > 0.6 ? '#55506a' : '#6d6884');
    k.path([[9, 8, 0], [8, 8.6, 10], [9.6, 8, 20], [8.6, 7.4, 30]], 1.9, bark);
    for (const [i, j] of [[5, 9], [11, 11], [12.6, 6.4]]) k.rod([9, 8, 3], [i, j, 0], 1.2, bark, 0.4);
    const BR: V3[] = [[1, 12, 40], [5, 5, 50], [11, 3, 54], [16, 2, 42], [13, 12, 44], [4, 14, 33]];
    BR.forEach((p, n) => {
      k.rod([8.8, 7.8, 24 + (n % 3) * 3], [(8.8 + p[0]) / 2, (7.8 + p[1]) / 2, p[2] - 6], 1, bark, 0.7);
      k.rod([(8.8 + p[0]) / 2, (7.8 + p[1]) / 2, p[2] - 6], p, 0.7, bark, 0.3);
      for (let s = 0; s < 24; s++) {
        const [x, y, z] = [1, 2, 3].map((c) => (h2(n, s, c) % 100) / 50 - 1);
        const q: V3 = [p[0] + x * 4, p[1] + y * 4, p[2] + z * 6];
        k.ell(q[0], q[1], q[2], 1.2, 1.1, 1.8, ['#3b5a66', '#466b74', '#324d5a'][s % 3]);
        if (s % 3 === 0) k.ell(q[0] + 0.8, q[1] + 0.8, q[2] + 1, 0.8, 0.8, 1.8, (s / 3 + n + f) % 4 ? '!#f4eecb' : '!#d9d6b8');
      }
    });
    // the empty pot of whoever comes next
    k.turn(14, 16, [[0, 2], [6, 2.8], [7.4, 3.1]], (h) => (h.u > 0.4 && h.v > 0.7 ? '#5a3524' : CLAY));
    k.tube(14, 16, 5.6, 2.5, 0.2, '#33231a');
    k.rod([8, 17.4, 0], [8, 17.4, 7], 0.3, '#8a7250');
    k.box(5.6, 17.2, 6, 4.8, 0.5, 4.6, '#efe8d6');
  }, 2, 1);
}

export const CHAPTER_007_PROPS: PropSet = {
  gardenPlant, plantStand, lilyPool, vineArch, plantCart, soilPot, pottingBench, heatBoiler, waterCans, sortTable, dryingRack, flowerPress, seedCabinet, seedShelf, seedScale,
  soilSacks, moonBed, moonTree,
};
