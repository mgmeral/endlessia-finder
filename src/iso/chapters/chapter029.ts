/** Props of Chapter 29, The Sleeping Balloon: a balloon that breathes, sandbags with worries, three flying caps, a kettle that takes off, clouds in jars, wind socks, a sheep with goggles, a letter that flew. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, grit, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, HOLE, STEEL, prop, type PropSet } from './kit';

const OAK = '#9a6e42';
const OAK_DARK = '#5f4028';
const PAPER = '#f6eed8';
const INK = '#2f2620';
const RED = '#c8463c';
const CREAM = '#ffeec4';
const TEAL = '#3f7f8c';
const LEATHER = '#8a5a34';
const YELLOW = '#f0c040';
const WOOL = '#f3ecd8';
const TAU = Math.PI * 2;

const leg = (k: Kit, i: number, j: number, h: number, c = OAK_DARK) => k.turn(i, j, [[0, 0.7], [h * 0.3, 0.9], [h * 0.8, 0.7], [h, 1.1]], c);
const wicker = (q: Hit) => {
  const u = q.f === 1 ? q.j : q.i;
  return (Math.floor(u * 1.1) + Math.floor(q.z / 1.7)) % 2 ? '#b98548' : '#94632f';
};
/** A basket of woven willow with a padded rim: `h` high, `w` wide. */
function basket(k: Kit, i: number, j: number, w: number, d: number, h: number, z = 0) {
  k.box(i, j, z, w, d, 1, OAK_DARK);
  k.box(i, j, z, w, 1, h, wicker);
  k.box(i, j, z, 1, d, h, wicker);
  k.box(i, j + d - 1, z, w, 1, h, wicker);
  k.box(i + w - 1, j, z, 1, d, h, wicker);
  for (const [p, q] of [[[i, j], [i + w, j]], [[i, j], [i, j + d]], [[i + w, j], [i + w, j + d]], [[i, j + d], [i + w, j + d]]]) k.rod([p[0], p[1], z + h], [q[0], q[1], z + h], 0.8, '#7a4a2a');
}
/** A gore of the envelope, `t` round it and `v` up it. */
const gore = (t: number, v: number) => {
  const n = Math.floor(t * 12);
  if ((t * 12) % 1 < 0.05) return '#7a2c28';
  if (v > 0.44 && v < 0.52) return CREAM;
  if (v > 0.38 && v < 0.44) return TEAL;
  return n % 2 ? CREAM : RED;
};

/** The balloon. Asleep it lies in folds and breathes; `up`: patched, awake, its nose against the roof. */
function bigBalloon(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  if (!it.p.up)
    return prop(a, b, (k, f) => {
      const full = [0, 0.5, 1, 0.55][f];
      k.skin(72, 26, (u, v): V3 => {
        const t = u * TAU;
        const r = Math.cos(v * 1.571);
        const wave = 1 + 0.07 * Math.sin(t * 5 + 1) + 0.04 * Math.sin(t * 11);
        const lump = 1 + 0.22 * Math.sin(t * 2 + 0.6) * r + 0.12 * Math.sin(t * 3 + v * 7);
        return [m + Math.cos(t) * r * (m - 3) * wave * 0.94, n - 3 + Math.sin(t) * r * (n - 6) * wave * 0.94, Math.sin(v * 1.571) ** 0.8 * (11 + full * 9) * lump];
      }, (q) => {
        const c = gore(q.u, 0.2 + q.v * 0.7);
        // folds
        return shade(c, Math.sin(q.u * 46 + q.v * 9) > 0.6 ? 0.82 : 1);
      });
      // the hole: a dark tear that hisses
      const top: V3 = [m + 9, n + 6, 15 + full * 6];
      k.ell(top[0], top[1], top[2], 1.5, 0.9, 1.6, HOLE);
      if (f > 1) for (let s = 0; s < 3; s++) k.ell(top[0] + 1 + s * 1.2, top[1] + 0.6 + s * 0.5, top[2] + 5 + s * 4, 0.7 + s * 0.3, 0.7 + s * 0.3, 1.5 + s * 0.5, '#f4f8fa', { alpha: 0.75 });
      // the basket on its side of the heap, with a label
      basket(k, a - 13, b - 13, 12, 12, 9);
      k.box(a - 0.9, b - 9, 3, 0.4, 5.4, 4.6, (q) => (q.f === 1 && (q.v % 1.6 < 0.6 && q.u > 0.8 && q.u < 4.6) ? '#8a7a5e' : PAPER));
      for (const [i, j] of [[a - 13, b - 13], [a - 1, b - 13], [a - 13, b - 1]]) k.wire([i, j, 9], [m + 6, n + 5, 13], '#6a5a44', 1);
    }, 4, 1.3);
  return prop(a, b, (k, f) => {
    const z = f ? 1 : 0;
    basket(k, m - 6, n - 6, 12, 12, 10);
    k.box(m + 5.9, n - 2.6, 3, 0.4, 5.4, 4.6, (q) => (q.f === 1 && (q.v % 1.6 < 0.6 && q.u > 0.8 && q.u < 4.6) ? '#8a7a5e' : PAPER));
    for (const [i, j] of [[-5.4, -5.4], [5.4, -5.4], [-5.4, 5.4], [5.4, 5.4]]) {
      k.rod([m + i, n + j, 10], [m + i * 0.6, n + j * 0.6, 21], 0.4, '#5d676e');
      k.wire([m + i * 0.6, n + j * 0.6, 21], [m + i * 0.7, n + j * 0.7, 28 + z], '#4a545b', 1);
    }
    k.box(m - 2.6, n - 2.6, 19, 5.2, 5.2, 1.4, STEEL);
    k.turn(m, n, [[20.4, 1], [23, 1.5], [28 + f * 2, 0.1]], (q) => (q.v < 0.35 ? '!#7fc4ff' : q.v < 0.65 ? '!#fff2b0' : '!#ffb13b'));
    const prof: [number, number][] = [[26, 3.4], [31, 5.4], [40, 11.6], [48, 16.6], [56, 20], [64, 21.4], [72, 20.4], [80, 16.6], [86, 11.2], [90, 5], [91, 0.4]];
    k.skin(96, 44, (u, v): V3 => {
      const s = v * (prof.length - 1);
      const q = Math.min(prof.length - 2, Math.floor(s));
      const e = s - q;
      const r = (prof[q][1] + (prof[q + 1][1] - prof[q][1]) * e) * (1 + 0.03 * Math.abs(Math.sin(u * 12 * Math.PI)));
      return [m + Math.cos(u * TAU) * r, n + Math.sin(u * TAU) * r, prof[q][0] + (prof[q + 1][0] - prof[q][0]) * e + z];
    }, (q) => {
      if (q.v < 0.05) return '#4a4f55';
      // the duck that holds everything together
      const [x, y] = [(q.u * TAU - 0.5) * 12, (q.z - z - 67) / ZS];
      if (Math.hypot(x, y * 1.25) < 2.5 || Math.hypot(x + 2.4, y - 2) < 1.35 || (Math.abs(y - 2) < 0.4 && x > -5 && x < -3)) return x < -3.4 ? '#e8722e' : Math.hypot(x + 2.9, y - 2.4) < 0.36 ? INK : '#ffd23c';
      return shade(gore(q.u, q.v), f && q.v < 0.35 ? 1.14 : 1);
    });
  }, 2, 1.4);
}

/** Sandbags in a heap; each has its name on a tag. One lies on a pair of scales and wins. */
function sandBags(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    const bag = (i: number, j: number, z: number, r: number, c: string) => {
      k.ell(i, j, z + r * 1.5, r * 1.1, r, r * 1.7, grit(c, 0.12));
      k.tube(i, j, z + r * 2.9, r * 0.3, 2, '#6a5030');
      k.ell(i, j, z + r * 3.4, r * 0.62, r * 0.55, 1.6, shade(c, 1.1));
      k.box(i - 0.4, j + r * 0.94, z + r * 0.8, 2.4, 0.3, 2.6, (q) => (q.f === 2 && q.v % 1.3 < 0.5 && q.u > 0.4 && q.u < 2 ? '#7a6a54' : PAPER));
    };
    const C = ['#c9a872', '#b8935e', '#d4b684'];
    for (const [n, [i, j, z, r]] of ([[3.4, 3.4, 0, 3], [10, 3.2, 0, 3], [6.6, 3.8, 6, 2.8], [3.4, 11.6, 0, 3], [10, 11.4, 0, 2.8]] as const).entries()) bag(i, j, z, r, C[n % 3]);
    bag(17.4, 10.8, 0, 4, '#a07c4a');
  });
}

/** A drum of thick rope between two frames, a crank, and the end of the rope with a hook. */
function ropeWinch(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  return prop(a, b, (k) => {
    for (const j of [1, b - 3]) {
      k.box(1, j, 0, a - 2, 2, 2, OAK_DARK);
      k.rod([2.4, j + 1, 2], [m, j + 1, 15], 0.8, OAK);
      k.rod([a - 2.4, j + 1, 2], [m, j + 1, 15], 0.8, OAK);
    }
    k.rod([m, 0.6, 15], [m, b - 0.2, 15], 0.6, STEEL);
    k.wheel('j', m, 3.4, 15, 4.6, 0.8, OAK);
    k.wheel('j', m, 4.4, 15, 3.6, b - 8.8, (q) => (q.f ? '#c9b184' : Math.floor(q.j * 1.6) % 2 ? '#d8c294' : '#b39a68'));
    k.wheel('j', m, b - 4.4, 15, 4.6, 0.8, OAK);
    k.rod([m, b - 0.4, 15], [m + 3, b - 0.4, 20], 0.5, STEEL);
    k.rod([m + 3, b - 0.4, 20], [m + 3, b + 0.8, 20], 0.7, RED);
    k.path([[m + 3.4, b / 2, 14], [a - 1.6, b / 2, 6], [a - 1.6, b / 2 + 2, 0.8], [a - 3, b / 2 + 4, 0.8]], 0.5, '#c9b184');
    k.path([[a - 3, b / 2 + 4, 0.8], [a - 4.6, b / 2 + 4.6, 1], [a - 4.4, b / 2 + 6, 1]], 0.4, BRASS);
  });
}

/** The pilot's desk: a thick log with pages of different sizes, a compass, a mug that says nothing. It looks at +j. */
function flightDesk(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 15;
  return prop(a, b, (k) => {
    for (const [i, j] of [[1.6, 1.6], [a - 1.6, 1.6], [1.6, b - 1.6], [a - 1.6, b - 1.6]]) leg(k, i, j, T - 3);
    k.box(0, 0, T - 4, a, b, 4, wood(OAK, 'i', 5), { soft: 0.4 });
    const m = a / 2 - 1;
    k.box(m - 7, 2, T, 14, b - 4, 0.8, LEATHER, { soft: 0.3 });
    // pages that were found one by one: no two of them lie straight
    for (const [n, c] of ['#e4d4a4', PAPER, '#efe2bc', '#fbf6e4'].entries()) {
      const d = (n % 2 ? 1 : -1) * 0.5;
      for (const s of [-1, 1]) k.box(m + (s < 0 ? -6.4 + d : 0.2 + d), 2.8 + (n % 3) * 0.4, T + 0.8 + n * 0.7, 6 - (n % 2) * 0.6, b - 6 + (n % 2) * 0.6, 0.7, (q) => (!q.f && n === 3 && q.u > 0.7 && q.u < 5 && q.v > 1 && q.v < 8 && (q.v * 1.1) % 1 < 0.35 ? '#6d6354' : c));
    }
    k.path([[m, 2.6, T + 4], [m + 0.6, b / 2, T + 4.4], [m + 1.4, b - 0.6, T + 1]], 0.2, RED);
    // the compass
    k.tube(4, 5, T, 2.7, 1.6, BRASS, { gloss: true });
    k.tube(4, 5, T + 1.6, 2.1, 0.2, (q) => (Math.abs(q.i - 4 - (q.j - 5)) < 0.4 ? (q.i > 4 ? RED : INK) : '#fffaf0'));
    // the mug, and a pencil as short as a thumb
    k.turn(a - 4, 4.6, [[T, 1.6], [T + 5, 1.7]], '#e8eef0', { gloss: true });
    k.tube(a - 4, 4.6, T + 4.6, 1.4, 0.4, '#5a3a22');
    k.rod([a - 6.6, b - 3.6, T + 0.5], [a - 3.6, b - 2.8, T + 0.5], 0.3, YELLOW);
  });
}

/** An old basket that became a bed: a pillow, a blanket with clouds, two sandbags against flying off. */
function basketBed(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    basket(k, 0.6, 0.6, a - 1.2, b - 1.2, 10);
    k.box(1.8, 1.8, 6, a - 3.6, b - 3.6, 5, (q) => {
      if (q.f) return '#4a78a0';
      const [x, y] = [q.u, q.v];
      if (y < 8) return WOOL;
      // small clouds on blue
      const [cx, cy] = [((x + (Math.floor(y / 7) % 2) * 4) % 8) - 4, (y % 7) - 3.5];
      return Math.hypot(cx, cy * 1.6) < 1.6 || Math.hypot(cx - 1.6, (cy - 0.3) * 1.8) < 1.3 ? '#eaf4fa' : '#5a8cb8';
    }, { soft: 1.2 });
    k.ell(a / 2, 5.6, 12.4, 7, 2.8, 4, '#fbf6e8');
    for (const [i, j] of [[7.4, 18], [15.8, 23]]) {
      k.ell(i, j, 14, 2.7, 2.3, 3.8, grit('#c9a872', 0.12));
      k.ell(i, j, 18.4, 1.3, 1.1, 1.4, '#d8bc8a');
    }
  });
}

/** A kettle on a small stove; its lid takes off and comes back on its string. */
function lidKettle(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  return prop(a, b, (k, f) => {
    for (const [i, j] of [[3, 3], [a - 3, 3], [3, b - 3], [a - 3, b - 3]]) k.rod([i, j, 0], [i, j, 4], 0.6, INK);
    k.box(1.6, 1.6, 4, a - 3.2, b - 3.2, 14, (q) => {
      if (q.f !== 2) return '#4a4e54';
      const [x, y] = [q.u - (a - 3.2) / 2, q.v - 7];
      if (Math.abs(x) < 3 && Math.abs(y) < 4) return Math.abs(x) > 2.5 || Math.abs(y) > 3.3 ? '#2f3236' : (Math.floor(x * 1.4 + 9) % 2 ? '!#ff9a3c' : '!#ffd27a');
      return '#4a4e54';
    }, { soft: 0.4 });
    k.box(1, 1, 18, a - 2, b - 2, 1.4, '#33373c', { soft: 0.3 });
    k.turn(m, n, [[19.4, 4.2], [21, 4.9], [26, 4.4], [29, 2.6], [30, 2.4]], TEAL, { gloss: true });
    k.path([[m + 4, n + 0.6, 22], [m + 6, n + 0.9, 25], [m + 6.6, n + 1, 28.4]], 0.7, TEAL);
    k.path([[m - 3.4, n, 28], [m - 2.4, n, 35], [m + 2.4, n, 35], [m + 3.4, n, 28]], 0.4, OAK_DARK);
    const h = [0, 5, 12, 6][f];
    k.turn(m, n, [[30.4 + h, 2.7], [31.6 + h, 2.3], [32.8 + h, 0.6]], shade(TEAL, 1.16), { gloss: true });
    k.ell(m, n, 33.8 + h, 0.7, 0.7, 1.2, RED);
    if (h) {
      k.wire([m + 2.4, n + 0.6, 30], [m + 2.4, n + 0.6, 31 + h], CREAM, 1);
      for (let s = 0; s < 3; s++) k.ell(m + (s - 1) * 1.4, n + (s % 2), 30.6 + h * 0.5 + s, 1.1, 0.9, 1.8, '#f4f8fa', { alpha: 0.7 });
    }
  }, 4, 3);
}

/** Three leather caps on a stand: with a hole for a pencil, for a child, for a duck. */
function capStand(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  return prop(a, b, (k) => {
    for (let s = 0; s < 3; s++) k.rod([m, n, 5], [m + Math.cos(s * 2.09 + 0.4) * 5.4, n + Math.sin(s * 2.09 + 0.4) * 5.4, 0.4], 0.6, OAK_DARK);
    k.turn(m, n, [[4, 1], [30, 0.8], [46, 0.9], [49, 1.5], [51, 0.2]], OAK);
    const cap = (i: number, j: number, z: number, r: number, c: string) => {
      k.rod([m, n, z + r], [i, j, z + r * 1.6], 0.5, OAK_DARK);
      k.ell(i, j, z, r, r, r * 2.1, (q) => (q.z < z - r * 0.9 ? null : Math.abs(q.i - i - (q.j - j)) < 0.24 ? shade(c, 0.7) : c));
      // the goggles pushed up, the straps
      for (const s of [-1, 1]) k.ell(i + r * 0.72 + s * -r * 0.34, j + r * 0.72 + s * r * 0.34, z + r * 0.7, r * 0.34, r * 0.34, r * 0.66, (q) => (Math.hypot(q.i - i, q.j - j) > r * 1.12 ? '#a8dcec' : BRASS), { gloss: true });
      k.path([[i + r * 0.9, j - r * 0.3, z - r * 0.8], [i + r * 0.8, j, z - r * 2.2]], r * 0.13, shade(c, 0.72));
      k.path([[i - r * 0.3, j + r * 0.9, z - r * 0.8], [i, j + r * 0.8, z - r * 2.4]], r * 0.13, shade(c, 0.72));
    };
    cap(m + 3.6, n - 2.6, 39, 3.7, LEATHER);
    k.rod([m + 5.6, n - 5.8, 36], [m + 8.6, n - 6.6, 42], 0.35, YELLOW);
    cap(m - 2.8, n + 4, 29, 2.8, '#a8683c');
    cap(m + 4.4, n + 1.2, 19, 1.6, YELLOW);
  });
}

/** Jars on a shelf, and in every jar a cloud: white, grey with rain, one like a sheep, the smallest of all. */
function cloudShelf(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k, f) => {
    k.box(0, 0, 0, a, 1.2, 44, '#7fa0b4');
    for (const i of [0, a - 1.4]) k.box(i, 0, 0, 1.4, b, 44, wood(OAK, 'z'));
    for (const z of [0, 15, 30, 43]) k.box(0, 0, z, a, b, 1.4, wood(OAK, 'i'), { soft: 0.3 });
    const jar = (i: number, z: number, r: number, h: number, kind: number) => {
      const j = b - 4;
      const w = Math.sin(f * 1.571 + i) * 0.3;
      const c = kind === 1 ? '#7f8a9a' : kind === 2 ? '#e4e0d4' : '#ffffff';
      if (kind === 3) k.box(i - r * 0.8, j - r * 0.8, z + 1, r * 1.6, r * 1.6, h - 3, '#d4dade', { soft: 1 });
      else for (const [x, y, s] of [[-0.4, 0, 0.42], [0.36, 0.1, 0.36], [0, 0.26, 0.5]] as const) k.ell(i + x * r + w, j, z + h * (0.5 + y * 0.5), r * s, r * s, r * s * 1.7, c);
      if (kind === 1) for (let s = 0; s < 3; s++) k.rod([i - 1 + s, j + 0.6, z + h * 0.34 - ((f + s) % 2)], [i - 1 + s, j + 0.6, z + h * 0.2 - ((f + s) % 2)], 0.16, '#4a8ac0');
      if (kind === 2) for (const s of [-0.6, 0.6]) k.rod([i + s + w, j + 0.4, z + h * 0.36], [i + s + w, j + 0.4, z + h * 0.18], 0.2, INK);
      k.turn(i, j, [[z, r], [z + h * 0.84, r], [z + h * 0.94, r * 0.8]], (q) => (q.v > 0.92 || q.v < 0.05 ? '#7fa8b4' : '#bfe0ea'), { alpha: 0.4, gloss: true });
      k.tube(i, j, z + h * 0.92, r * 0.86, h * 0.12, '#b88a54');
      k.box(i - 1, j + r - 0.1, z + h * 0.1, 2, 0.3, 2.4, PAPER);
    };
    jar(6, 1.4, 3, 11, 0); jar(14, 1.4, 3.2, 12, 3); jar(23, 1.4, 3, 11, 1); jar(32, 1.4, 3.2, 12, 0);
    jar(7, 16.4, 3.2, 12, 1); jar(16, 16.4, 3, 11, 2); jar(25, 16.4, 3.2, 12, 0); jar(33, 16.4, 2.6, 10, 3);
    jar(6, 31.4, 2.8, 10, 0); jar(14, 31.4, 1.5, 6, 0); jar(22, 31.4, 3, 11, 2); jar(32, 31.4, 3, 11, 1);
  }, 2, 1);
}

/** The book of winds: its page turns, and turns back. It looks at +j. */
function windBook(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 15;
  return prop(a, b, (k, f) => {
    for (const [i, j] of [[1.6, 1.6], [a - 1.6, 1.6], [1.6, b - 1.6], [a - 1.6, b - 1.6]]) leg(k, i, j, T - 3, '#3f5f70');
    k.box(0, 0, T - 4, a, b, 4, (q) => (q.f ? '#5a8296' : '#6f98aa'), { soft: 0.4 });
    const [m, y0, y1] = [a / 2, 2, b - 2];
    k.box(m - 7.4, y0 - 0.5, T, 14.8, y1 - y0 + 1, 0.8, '#2f4a6a', { soft: 0.3 });
    // each half page: a wind with full cheeks, or lines
    for (const side of [-1, 1]) k.skin(20, 16, (u, v): V3 => [m + side * u * 6.8, y0 + v * (y1 - y0), T + 1.2 + Math.sin(Math.min(1, u * 1.2 + 0.1) * Math.PI) * 2.2], (q) => {
      if (q.u < 0.05) return '#c9bc98';
      const [x, y] = [(q.u - 0.5) * 6.8, (q.v - 0.45) * (y1 - y0)];
      if (side < 0) return Math.hypot(x, y) < 2.1 ? (Math.hypot(Math.abs(x) - 0.8, y + 0.4) < 0.36 ? INK : Math.hypot(x, y - 0.9) < 0.5 ? '#8a3a34' : '#f0c8a8') : Math.abs(y - 1 - Math.sin(x * 2) * 0.4) < 0.24 && Math.abs(x) > 2.1 ? '#6fa8c8' : PAPER;
      const line = q.v * 10;
      return line % 1 < 0.34 && q.u > 0.16 && q.u < 0.88 && line > 1 && line < 9 ? '#6d6354' : PAPER;
    });
    // the page that cannot decide
    const t = [0.5, 1.2, 1.9, 1.2][f];
    k.skin(12, 12, (u, v): V3 => [m + Math.cos(t) * u * 6.4, y0 + 0.3 + v * (y1 - y0 - 0.6), T + 3 + Math.sin(t) * u * 6.4 * ZS * 0.8 + Math.sin(u * 3) * 0.8], (q) => ((q.v * 10) % 1 < 0.3 && q.u > 0.2 && q.u < 0.86 ? '#a89c84' : '#fffaf0'));
    k.turn(3.6, b / 2, [[T, 2], [T + 1, 2.2], [T + 5, 1.6], [T + 6, 1.8]], '#2f4a6a', { gloss: true });
    k.rod([3.6, b / 2, T + 5], [5.4, b / 2 - 1.4, T + 15], 0.3, '#ffffff', 0.6);
  }, 4, 2);
}

/** The weather house: both of them are outside, and neither gives way. It looks at +i. */
function weatherHouse(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = b / 2;
  const Z = 14;
  return prop(a, b, (k, f) => {
    for (const [i, j] of [[2, 3], [a - 2, 3], [2, b - 3], [a - 2, b - 3]]) leg(k, i, j, Z - 2);
    k.box(0.4, 1, Z - 2, a - 0.8, b - 2, 2, wood(OAK, 'j'), { soft: 0.4 });
    k.box(0.8, 2.4, Z, 6.4, b - 4.8, 18, (q) => {
      if (q.f !== 1) return wood('#a87848', 'z', 3)(q);
      const [x, y] = [q.u - (n - 2.4), q.v];
      for (const s of [-3.3, 3.3]) { const e = Math.abs(x - s); if (e < 2.4 && y < 11 - e * e * 0.5) return e > 1.9 || y > 10.2 - e * e * 0.5 ? CREAM : '#3a2a20'; }
      if (Math.hypot(x, (y - 15) / ZS) < 1) return BRASS;
      return wood('#b98a56', 'z', 3)(q);
    });
    for (const s of [-1, 1]) k.quad([0, n, Z + 29], [9, n, Z + 29], [9, n + s * 9, Z + 15], [0, n + s * 9, Z + 15], (q) => (Math.floor(q.v * 7) % 2 ? '#8f3f38' : RED));
    k.quad([7.2, n, Z + 28], [7.2, n + 7, Z + 17.4], [7.2, n - 7, Z + 17.4], [7.2, n - 7, Z + 17.4], '#b98a56');
    // one with an umbrella, one with sunglasses, on their two arms
    for (const s of [-1, 1]) {
      const [i, j] = [10, n + s * (3.6 - f * 0.8)];
      k.rod([4, n + s * 3.3, Z + 0.6], [i, j, Z + 0.6], 0.4, OAK_DARK);
      k.turn(i, j, [[Z + 0.6, 1.9], [Z + 7, 1.1]], s < 0 ? '#3f6a9a' : '#e8a83c');
      k.ell(i, j, Z + 9, 1.3, 1.3, 2.8, '#f0c8a0');
      k.ell(i - 0.3, j, Z + 10.6, 1.4, 1.4, 1.8, s < 0 ? INK : '#8a5030');
      if (s > 0) k.box(i + 1, j - 1.1, Z + 8.8, 0.4, 2.2, 1.3, INK);
      else for (const e of [-0.5, 0.5]) k.dot(i + 1.4, j + e, Z + 9.2, 1, 1, INK);
      k.rod([i, j, Z + 6], [i + 1.6, j - s * 1.9, Z + 6.4 + f * 2], 0.36, '#f0c8a0');
      if (s < 0) {
        k.rod([i, j - 1.8, Z + 5], [i, j - 1.8, Z + 17], 0.2, INK);
        k.turn(i, j - 1.8, [[Z + 13, 2.8], [Z + 15.4, 1.8], [Z + 17, 0.2]], (q) => (Math.floor(q.u * 8) % 2 ? '#3f6a9a' : '#e8eef0'));
      }
    }
  }, 2, 3);
}

/** The rooster from the roof, on a stand; a card around its neck. It turns to where the wind comes from. */
function indoorCock(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  return prop(a, b, (k, f) => {
    k.box(1.6, 1.6, 0, a - 3.2, b - 3.2, 5, wood(OAK_DARK, 'i'), { soft: 0.5 });
    k.rod([m, n, 5], [m, n, 26], 0.7, '#4a5058');
    k.rod([m - 6, n, 17], [m + 6, n, 17], 0.35, '#4a5058');
    k.rod([m, n - 6, 17], [m, n + 6, 17], 0.35, '#4a5058');
    for (const [i, j] of [[m - 6, n], [m + 6, n], [m, n - 6], [m, n + 6]]) k.ell(i, j, 17, 0.9, 0.9, 1.8, BRASS);
    const t = -0.785 + (f ? 0.22 : 0);
    const [c, s] = [Math.cos(t), Math.sin(t)];
    const at = (x: number, z: number): V3 => [m + c * x, n + s * x, 26 + z];
    // the arrow, the body, the tail like a fan, comb and beak
    k.rod(at(-6, 0.6), at(6.6, 0.6), 0.4, INK);
    k.rod(at(6.2, 0.6), at(8, 0.6), 1.1, INK, 0.1);
    k.ell(m, n, 33, 3.4, 1.5, 5, '#b8562c', { yaw: t });
    for (let q = 0; q < 5; q++) k.rod(at(-2, 7), at(-5.4 - Math.sin(q * 0.8) * 1.6, 5 + q * 4), 0.75, ['#2f5a4a', '#3f7a5a', '#8a3a2c', '#c8722e', '#2f5a4a'][q], 0.5);
    k.rod(at(1.6, 8), at(3.4, 15), 1.5, '#d8923c', 1.1);
    const h = at(3.8, 17);
    k.ell(h[0], h[1], h[2], 1.3, 1.1, 2.6, '#d8923c');
    k.rod(at(4.8, 17), at(6.6, 16.2), 0.6, BRASS, 0.1);
    for (let q = 0; q < 3; q++) { const e = at(2.9 + q * 0.9, 20.4 + (q === 1 ? 0.8 : 0)); k.ell(e[0], e[1], e[2], 0.6, 0.5, 1.4, RED); }
    const e = at(4.4, 14.4);
    k.ell(e[0], e[1], e[2], 0.5, 0.5, 1.3, RED);
    const o = at(4.2, 17.8);
    k.dot(o[0] + 0.9, o[1] + 0.9, o[2], 2, 2, INK);
    // the card
    k.wire(at(2.6, 12), [m + 3, n + 3, 33], CREAM, 1);
    k.box(m + 1.6, n + 3, 27, 3.6, 0.3, 5.4, (q) => (q.f === 2 && q.v % 1.7 < 0.6 && q.u > 0.5 && q.u < 3 ? '#7a6a54' : PAPER));
  }, 2, 1.2);
}

const SOCK: readonly [string, string][] = [['#e8722e', '#fff4e0'], ['#c8463c', '#fff4e0'], ['#3f7fb8', '#fff4e0'], ['#d8a02c', '#fff4e0'], ['#7a5aa8', '#fff4e0']];
/** A wind sock on its pole, blown straight towards +i. `limp`: something lies in it, and it hangs. */
function windSock(it: IsoItem): KitSprite {
  const n = it.b / 2;
  const [c, c2] = SOCK[Number(it.p.c ?? 0) % SOCK.length];
  const limp = !!it.p.limp;
  return prop(it.a, it.b, (k, f) => {
    k.tube(3, n, 0, 2.4, 2, '#7c786c');
    k.rod([3, n, 2], [3, n, 46], 0.55, '#e8ece6');
    k.ell(3, n, 47, 0.9, 0.9, 1.8, BRASS, { gloss: true });
    k.skin(40, 24, (u, v): V3 => {
      const t = u * TAU;
      // straight out: wide mouth, narrow end; hanging: down along the pole, with a lump at the bottom
      const r = limp ? 2.3 - v * 0.9 + 1.3 * Math.exp(-(((v - 0.84) / 0.11) ** 2)) : 2.8 - v * 1.3;
      if (limp) return [5.8 + Math.sin(v * 2.4) * 1.6 + Math.cos(t) * r + Math.sin(f * 3.14 + v * 2) * 0.2 * v, n + Math.sin(t) * r, 41 - v * 27];
      const wave = Math.sin(v * 7 - f * 1.571) * v;
      return [4.2 + v * 15, n + Math.cos(t) * r + wave * 0.5, 41 + Math.sin(t) * r * ZS * 0.9 + wave * 2 - v * 2];
    }, (q) => (Math.floor(q.v * 5) % 2 ? c2 : q.v < 0.04 ? STEEL : c));
    k.rod([3, n, 44], [4.6, n, 44], 0.3, STEEL);
  }, limp ? 2 : 4, limp ? 1 : 5);
}

/** Five single socks on a line, and a postcard on a peg. Everything leans with the wind. */
function sockLine(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = b / 2;
  return prop(a, b, (k, f) => {
    for (const i of [1.4, a - 1.4]) {
      k.rod([i, n, 0], [i, n, 36], 0.7, OAK);
      k.rod([i, 0.6, 33], [i, b - 0.6, 33], 0.5, OAK_DARK);
    }
    const y = (i: number) => 34 - Math.sin(((i - 1.4) / (a - 2.8)) * Math.PI) * 3;
    k.path(Array.from({ length: 9 }, (_, s): V3 => { const i = 1.4 + (s / 8) * (a - 2.8); return [i, n, y(i)]; }), 0.18, '#f4ecd6');
    [['#c8463c', '#fff4e0'], ['#3f7a5a', '#ffd27a'], ['#4a6f9a', '#e8eef0'], ['#d8a02c', '#8a3a34'], ['#7a5aa8', '#f4c8d8']].forEach(([c, c2], s) => {
      const i = 6 + s * 6.6;
      const z = y(i);
      const w = Math.sin(f * 1.571 + s) * 0.6 + 1.2;
      const L = 9 + (s % 3) * 3;
      const mat = (q: Hit) => (q.z > z - 2.6 ? c2 : Math.floor((z - q.z) / 2.4) % 2 && s % 2 ? c2 : c);
      k.rod([i, n, z - 0.4], [i + w, n, z - L], 1.35, mat, 1.3);
      k.rod([i + w, n, z - L], [i + w + 2.6, n + 0.6, z - L - 1.4], 1.3, s % 2 ? c2 : c, 0.9);
      k.box(i - 0.3, n - 0.4, z - 1.4, 0.7, 0.9, 3, OAK_DARK);
    });
    const [i, z] = [39, y(39)];
    k.box(i - 1.6, n, z - 7.6, 4.6, 0.3, 6.6, (q) => (q.f !== 2 ? '#d8c89c' : q.u < 0.4 || q.u > 4.2 || q.v < 0.6 || q.v > 6 ? '#ffffff' : q.v > 3.6 ? (Math.hypot(q.u - 3.2, (q.v - 5) / ZS) < 0.6 ? '#ffd23c' : '#8fd0ea') : q.v > 2.2 ? '#4a9ad0' : '#f0dc9c'));
    k.box(i + 0.3, n - 0.4, z - 1.4, 0.7, 0.9, 3, OAK_DARK);
  }, 4, 4);
}

/** The great-great-grandchild of the first passenger, in flying goggles and a scarf. */
function flyingSheep(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = b / 2;
  return prop(a, b, (k, f) => {
    for (const [i, j] of [[3.4, m - 2], [3.4, m + 2], [9.8, m - 2], [9.8, m + 2]]) k.rod([i, j, 9], [i, j, 0.6], 0.8, '#4a4038', 0.7);
    k.ell(6.4, m, 14, 5.8, 4, 9, grit(WOOL, 0.08));
    for (let s = 0; s < 26; s++) { const [t, v] = [s * 2.4, ((s * 7) % 10) / 10]; const r = Math.sqrt(1 - (v * 0.9) ** 2); k.ell(6.4 + Math.cos(t) * 5.4 * r, m + Math.sin(t) * 3.7 * r, 14 + v * 8.4, 1.3, 1.3, 2.4, s % 3 ? '#fffaf0' : '#e8dcc4'); }
    // the head, looking up; the scarf in the wind
    k.rod([10.6, m, 17], [12.4, m + 0.6, 23], 1.7, WOOL, 1.5);
    k.ell(11.6, m + 0.4, 20.6, 2.1, 2.1, 1.8, RED);
    k.path([[10.4, m - 1, 20.4], [7.4, m - 3.4, 22 + f], [4.4, m - 4.4, 20 + f * 2]], 0.8, RED);
    k.ell(13, m + 1.2, 26.4, 2, 2, 4.8, '#e9d9c2');
    k.ell(14.2, m + 2.2, 24, 1.3, 1.3, 2.4, '#d9c4aa');
    k.ell(12.4, m + 0.8, 31, 1.5, 1.5, 2, '#fffaf0');
    for (const [i, j] of [[11.2, m + 3], [14.8, m - 0.6]]) k.ell(i, j, 27.4, 1, 1, 1.2, '#e9d9c2');
    k.path([[11.4, m + 2.8, 28.6], [13.8, m + 2.6, 28.4], [14.8, m + 0.4, 28.6]], 0.4, LEATHER);
    for (const [i, j] of [[13.4, m + 3.1], [15, m + 1.5]]) k.ell(i, j, 28, 1, 1, 2.2, (q) => (q.i + q.j - i - j > 0.9 ? '#a8dcec' : BRASS), { gloss: true });
  }, 2, 1.6);
}

/** A tree that holds a kite, or the other way round. */
function kiteTree(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  return prop(a, b, (k, f) => {
    k.path([[m, n, 0], [m - 0.6, n + 0.4, 14], [m + 0.4, n, 30]], 1.7, wood('#6a4a30', 'z'));
    for (const [i, j] of [[m - 4, n + 1], [m + 2, n + 4], [m + 3.6, n - 2]]) k.rod([m, n, 3], [i, j, 0], 1.1, '#5a3e28', 0.4);
    for (const [i, j, z] of [[m - 5, n - 2, 40], [m + 5, n - 3, 42], [m - 2, n + 5, 38], [m + 4, n + 4, 46], [m, n - 1, 54], [m - 4, n + 2, 50]]) {
      k.rod([m, n, 26], [i, j, z - 4], 0.8, '#5a3e28', 0.4);
      k.ell(i, j, z, 5, 5, 9, (q) => (h2(Math.floor(q.i * 2.2 + 90), Math.floor(q.j * 2.2 + 90), Math.floor(q.z)) % 5 ? '#4c7f46' : '#6a9c54'));
    }
    // the kite, its cross and its tail of paper bows
    const [i, j, z] = [m + 7.4, n + 8.4, 44 + f];
    k.quad([i, j, z + 17], [i + 5.4, j - 5.4, z + 5], [i, j, z - 10], [i - 5.4, j + 5.4, z + 5], (q) => ((q.u < 0.5) === (q.v < 0.5) ? '#ffd23c' : '#e85a4a'));
    k.rod([i, j + 0.2, z + 17], [i, j + 0.2, z - 10], 0.2, OAK_DARK);
    k.rod([i + 5.4, j - 5.2, z + 5], [i - 5.4, j + 5.6, z + 5], 0.2, OAK_DARK);
    const tail: V3[] = [[i, j, z - 10], [i + 1.2, j - 0.8, z - 16], [i - 0.6 + f * 0.6, j + 0.8, z - 22], [i + 1 - f * 0.6, j - 0.4, z - 29]];
    k.path(tail, 0.2, CREAM);
    tail.slice(1).forEach((p, s) => { for (const e of [-1, 1]) k.ell(p[0] + e * 0.9, p[1] - e * 0.7, p[2], 0.9, 0.6, 1.4, ['#4a9ad0', '#ffffff', '#e85a4a'][s]); });
  }, 2, 1.4);
}

/** The lantern of the hill on its low post, with a stone in front that many small steps have worn. */
function hillLamp(it: IsoItem): KitSprite {
  const { a, b } = it;
  const lit = !!it.p.lit;
  return prop(a, b, (k, f) => {
    const [i, j] = [4, 4];
    k.box(i - 1, j - 1, 0, 2, 2, 34, wood(OAK, 'z'), { soft: 0.2 });
    k.rod([i, j, 32], [i + 4.6, j + 4.6, 32], 0.6, OAK_DARK);
    k.rod([i, j, 25], [i + 2.6, j + 2.6, 31.4], 0.5, OAK_DARK);
    const [x, y, z] = [i + 4.4, j + 4.4, 17];
    k.wire([x, y, 32], [x, y, z + 12], '#4a4038', 1);
    k.tube(x, y, z - 1.4, 2.6, 1.4, BRASS, { gloss: true });
    if (lit) k.turn(x, y, [[z, 0.8], [z + 2.4, 1.3], [z + 6 + f, 0.1]], (q) => (q.v < 0.4 ? '!#fff6c8' : '!#ffb13b'));
    else k.tube(x, y, z, 0.7, 3.4, '#f4ecd6');
    k.turn(x, y, [[z, 2.2], [z + 4, 2.5], [z + 9, 2.1]], lit ? '!#ffe9a0' : '#a8c4cc', { alpha: lit ? 0.45 : 0.55, gloss: true });
    for (let s = 0; s < 4; s++) k.rod([x + Math.cos(s * 1.571) * 2.4, y + Math.sin(s * 1.571) * 2.4, z], [x + Math.cos(s * 1.571) * 2.2, y + Math.sin(s * 1.571) * 2.2, z + 9], 0.22, BRASS);
    k.turn(x, y, [[z + 9, 2.8], [z + 11, 1.4], [z + 12.6, 0.4]], BRASS, { gloss: true });
    // the stone to stand on
    k.ell(4.4, b - 2.6, 1.4, 3.2, 2.2, 3.4, (q) => (q.z > 3.4 ? '#c4c0b4' : '#9a968a'));
    if (lit) for (let s = 0; s < 8; s++) { const t = s * 0.785 + f * 0.2; k.rod([x + Math.cos(t) * 3.6, y + Math.sin(t) * 3.6, z + 5], [x + Math.cos(t) * 5, y + Math.sin(t) * 5, z + 5], 0.18, '!#ffe08a'); }
  }, lit ? 2 : 1, 3);
}

/** A paper plane with its nose in the grass; a small flame on its wing. */
function paperPlane(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    const nose: V3 = [a - 3, b - 4, 1];
    const tail: V3 = [3, 4, 12];
    const L: V3 = [2.4, b - 2, 10];
    const R: V3 = [a - 2.6, 0.8, 14];
    const wing = (q: Hit) => {
      // the flame, drawn where the wing is widest
      const [x, y] = [q.u - 0.62, q.v - 0.55];
      if (Math.hypot(x * 1.2, y) < 0.13 || (Math.abs(y) < 0.05 && x < 0 && x > -0.24)) return '!#ff9a3c';
      return q.u > 0.95 || q.v > 0.97 ? '#c9bc98' : PAPER;
    };
    k.quad(nose, tail, L, L, wing);
    k.quad(nose, tail, R, R, (q) => ((q.v * 9) % 1 < 0.3 && q.v > 0.3 && q.v < 0.85 && q.u > 0.4 && q.u < 0.9 ? '#a89878' : '#fffaf0'));
    k.quad(nose, tail, [tail[0] + 0.6, tail[1] + 0.8, 4], [nose[0], nose[1], 0.4], '#d8ccac');
    // grass that did not expect it
    for (let s = 0; s < 14; s++) { const [i, j] = [a - 3 + ((h2(s, 1) % 30) - 15) / 7, b - 3.4 + ((h2(s, 2) % 30) - 15) / 9]; k.rod([i, j, 0], [i + ((s % 3) - 1) * 0.6, j, 3 + (s % 3)], 0.24, s % 2 ? '#4c7a4e' : '#6f9a5c', 0.08); }
  });
}

/** Two square dents in the grass, a hand apart: today's, and an old one full of daisies. */
function landingMark(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const [n, i] of [1, a - 18].entries()) {
      k.box(i, 1.5, 0, 17, b - 3, 0.3, (q) => {
        if (q.f) return '#3c5a34';
        const e = Math.min(q.u, 17 - q.u, q.v, b - 3 - q.v);
        return e < 1.4 ? (n ? '#7a7048' : '#6a5438') : (Math.floor(q.u * 1.5) + Math.floor(q.v)) % 3 ? (n ? '#6f8a4c' : '#8a7a4c') : n ? '#64803f' : '#7a6a3e';
      });
      if (!n) continue;
      for (let s = 0; s < 13; s++) {
        const [x, y] = [i + 2 + (h2(s, 11) % 130) / 10, 3.4 + (h2(s, 12) % (b * 10 - 76)) / 10];
        const h = 3 + (s % 3) * 1.4;
        k.rod([x, y, 0.3], [x, y, h], 0.2, '#4c7a3e');
        for (let e = 0; e < 5; e++) k.ell(x + Math.cos(e * 1.257) * 0.75, y + Math.sin(e * 1.257) * 0.75, h, 0.5, 0.5, 0.6, '#ffffff');
        k.ell(x, y, h + 0.5, 0.5, 0.5, 0.7, YELLOW);
      }
    }
  });
}

/** The tracks of three thin wheels that came halfway, and a basket: two cups and a flask with a note in it. */
function picnicTracks(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const j of [15.4, 19.6, 23.8]) k.path([[a - 0.6, j + 3, 0.1], [a * 0.62, j + 1.4, 0.1], [a * 0.34, j - 0.4, 0.1], [a * 0.16, j + 1.6, 0.1]], 0.24, '#7a6442');
    basket(k, 6, 3, 13, 9, 8);
    k.quad([6.4, 9, 9.4], [18.6, 9, 9.4], [18.6, 13.6, 4], [6.4, 13.6, 4], (q) => ((Math.floor(q.u * 6) + Math.floor(q.v * 4)) % 2 ? RED : '#fffaf0'));
    k.path([[6.6, 7.4, 8], [8, 7.4, 17], [17, 7.4, 17], [18.4, 7.4, 8]], 0.5, '#7a4a2a');
    // the flask, its lid off, a note that looks out
    k.turn(9.8, 6, [[4, 1.8], [15, 1.8], [16.6, 1.2], [18, 1.2]], (q) => (q.v > 0.8 ? STEEL : q.v > 0.5 && q.v < 0.62 ? CREAM : TEAL), { gloss: true });
    k.box(9.2, 5.6, 17.6, 1.6, 0.4, 5, PAPER);
    for (const i of [13.4, 16.4]) { k.turn(i, 6, [[8, 0.8], [9, 1.4], [12, 1.5]], '#fffaf0', { gloss: true }); k.tube(i, 6, 11.4, 1.2, 0.3, '#c9bc98'); }
  });
}

export const CHAPTER_029_PROPS: PropSet = {
  bigBalloon, sandBags, ropeWinch, flightDesk, basketBed, lidKettle, capStand, cloudShelf, windBook, weatherHouse, indoorCock, windSock, sockLine, flyingSheep, kiteTree, hillLamp, paperPlane, landingMark, picnicTracks,
};
