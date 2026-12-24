/** Props of Chapter 24, What Did the Bee Say?: the glass hive, the garden table, bees at school and at the bath, sunflowers, candles, a queen. */
import { at as onMap } from '../../../shared/content/chapters/chapter-024/board';
import type { IsoItem } from '../../../shared/world/iso/types';
import { shade } from '../raster';
import { ZS, grit, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, STEEL, glint, lift, prop, type PropSet } from './kit';

const OAK = '#9a6a3c';
const OAK_DARK = '#6a4424';
const PAPER = '#f6eed8';
const INK = '#2f2620';
const HONEY = '#e8a02e';
const WAX = '#f0c85a';
const WING = '#eef6f8';
const RED = '#c8463c';
const TAU = Math.PI * 2;

/** The sign of the one who lights the lamps, for a small label: x and y go from 0 to 1, y up. */
const flameAt = (x: number, y: number): string | null => {
  const w = 0.42 * Math.sin(Math.min(1, y * 1.15 + 0.12) * Math.PI) ** 0.8;
  const d = Math.abs(x - 0.5 + (y - 0.4) * 0.12);
  return y < 0.04 || y > 0.94 || d > w ? null : d < w * 0.45 && y < 0.5 ? '#ffe08a' : '#e07a28';
};

/** A bee that looks along `way` ('i', 'j' or '-j'); `dots`: the painted dots on its back. */
function bee(k: Kit, i: number, j: number, z: number, s: number, way: 'i' | 'j' | '-j' = 'i', dots = 0, asleep = false) {
  const [di, dj] = way === 'i' ? [1, 0] : way === 'j' ? [0, 1] : [0, -1];
  const along = (q: { i: number; j: number }) => ((q.i - i) * di + (q.j - j) * dj) / s;
  const body = (q: Hit) => (along(q) < -1.25 ? INK : Math.floor(along(q) * 1.5 + 9) % 2 ? '#f2b533' : INK);
  k.ell(i, j, z, (di ? 1.7 : 1.1) * s, (di ? 1.1 : 1.7) * s, 1.1 * s * ZS, body);
  k.ell(i + di * 1.9 * s, j + dj * 1.9 * s, z + (asleep ? -0.8 : 0.4) * s, 0.85 * s, 0.85 * s, 0.85 * s * ZS, '#4a3a28');
  for (const e of [-1, 1]) {
    k.ell(i - di * 0.2 * s + dj * e * 0.9 * s, j - dj * 0.2 * s + di * e * 0.9 * s, z + 2.9 * s, (di ? 1.1 : 0.6) * s, (di ? 0.6 : 1.1) * s, (asleep ? 0.5 : 1.3) * s, WING, { alpha: 0.86 });
    if (!asleep && way !== '-j') k.dot(i + di * 2.6 * s + dj * e * 0.4 * s, j + dj * 2.6 * s + di * e * 0.4 * s, z + 0.9 * s, 1, 1, '#ffffff');
  }
  for (let n = 0; n < dots; n++) k.dot(i + di * (0.8 - n * 0.7) * s, j + dj * (0.8 - n * 0.7) * s, z + 2.8 * s, 2, 2, '#ffffff');
}

/** Cells of a comb; `u` and `v` in units of one cell. */
const comb = (u: number, v: number, full = 0.7): string => {
  const row = Math.floor(v / 0.86);
  const x = u + (row % 2) * 0.5;
  const [dx, dy] = [(x % 1) - 0.5, (v / 0.86 - row - 0.5) * 0.86];
  const n = Math.sin(Math.floor(x) * 12.9 + row * 78.2) * 43758.5;
  return Math.hypot(dx, dy) > 0.42 ? '#f3cf6a' : n - Math.floor(n) < full ? '#d98f22' : '#8a5416';
};

/** The hive: a cupboard with a glass wall that looks at +i. `dance`: the four bees run, `done`: they stand in a row and wait for applause. */
function glassHive(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [Z0, Z1] = [11, 47];
  return prop(a, b, (k, f) => {
    k.box(0, 0, 0, a, b, Z0, (q) => (q.f === 1 && Math.abs(q.u - b / 2) < 4 && q.v > 2.4 && q.v < 6 ? (Math.abs(q.u - b / 2) < 3.2 && q.v > 3.2 && q.v < 5.2 ? '#1d150e' : BRASS) : wood(OAK, q.f === 1 ? 'j' : 'i', 4)(q)), { soft: 0.4 });
    k.box(1, 1, Z0, a - 3, b - 2, Z1 - Z0, (q) => {
      if (q.f !== 1) return wood(OAK, 'z', 4)(q);
      const [u, v] = [q.u / 2.1, q.v / ZS / 2.1];
      // the comb hangs from the roof; it is not quite finished below
      return q.v < 5 + Math.sin(q.u * 0.55) * 3 ? '#3a2616' : comb(u, v, 0.45 + 0.4 * Math.sin(q.u * 0.4 + q.v * 0.2) ** 2);
    });
    // everybody who only watches
    for (let n = 0; n < 34; n++) {
      const [u, v] = [(n * 0.7549 + 0.1) % 1, (n * 0.5698 + 0.3) % 1];
      const far = Math.hypot((u - 0.5) * 1.5, v - 0.55);
      if (far < 0.36) continue;
      const step = (n + f) % 3 ? 0 : 0.3;
      k.ell(a - 1.8, 2.6 + u * (b - 5.2) + step, Z0 + 5 + v * (Z1 - Z0 - 8), 0.4, 0.85, 1.3, n % 2 ? '#c8892a' : '#5a3d1c');
    }
    for (let n = 0; n < 4; n++) {
      const [c, r] = [b / 2, 5.4];
      const t = (n / 4) * TAU + 0.6;
      const go = it.p.dance ? (f ? 1.1 : -0.6) : 0;
      const [j, z] = it.p.done ? [c - 9 + n * 6, Z0 + 5] : [c + Math.cos(t) * r + (n % 2 ? go : -go), Z0 + 20 + Math.sin(t) * r * 1.7 + go * 1.4];
      bee(k, a - 1.4, j, z, 1.05, n % 2 ? 'j' : '-j', 0);
      for (let d = 0; d <= n; d++) k.dot(a, j - 1.4 + (d % 2) * 1.5, z + 1.4 - Math.floor(d / 2) * 2.4, 2, 2, '#ffffff');
    }
    // the frame, the glass, a small roof with a chimney
    for (const j of [0, b - 1.4]) k.box(a - 2.4, j, Z0, 2.2, 1.4, Z1 - Z0, wood(OAK_DARK, 'z', 3));
    k.after((ctx) => {
      const [p, q] = [k.at(a, b * 0.72, Z0 + 6), k.at(a, b * 0.9, Z1 - 4)];
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
      ctx.restore();
    });
    k.box(-0.4, -0.6, Z1, a + 0.8, b + 1.2, 2.6, wood('#b98650', 'j', 4), { soft: 0.5 });
    k.box(1, 3, Z1 + 2.6, a - 3, b - 6, 2.4, OAK_DARK, { soft: 0.4 });
    k.tube(a / 2 - 0.6, b / 2, Z1 + 5, 1.5, 5, STEEL, { gloss: true });
  }, 2, 1.4);
}

/** The table with the map of the garden. `flowers`: hour.ring of each, `flags`: those with a flag, `sun`: its hour on the outer ring, -1 without it. */
function gardenTable(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const R = a / 2 - 0.4;
  const T = 15;
  const MAP = R - 3.4;
  const spots = (list: unknown) => String(list || '').split(',').filter(Boolean).map((x) => x.split('.').map(Number)).map(([hour, ring]) => onMap({ hour, ring }).map((v) => (v * MAP) / 4.5));
  const flowers = spots(it.p.flowers);
  const flags = spots(it.p.flags);
  const sun = Number(it.p.sun ?? -1);
  const COL = ['#7fbf5a', '#fffaf0', '#a98ad8', '#d9a0c8', '#e0503c', '#8fb0e0', '#e8a8c0', '#d8f0c8', '#6a3f7a', '#ffd84a', '#8a5fc0', '#f0a030'];
  return prop(a, b, (k, f) => {
    k.tube(m, n, 0, 5.4, 2, OAK_DARK, { r2: 4.6 });
    k.tube(m, n, 2, 2.4, T - 5, wood(OAK, 'z', 3), { r2: 3.4 });
    for (const [i, j] of [[-1, 1], [1, -1], [1, 1]]) k.rod([m + i * 3, n + j * 3, T - 3], [m + i * 8, n + j * 8, 0.6], 1, OAK_DARK);
    k.tube(m, n, T - 3, R, 3, (q) => {
      const [x, y] = [q.i - m, q.j - n];
      const d = Math.hypot(x, y);
      if (q.f) return wood('#b98650', 'i', 4)(q);
      if (d > MAP) {
        // the ring of hours: a mark for each, the empty place at the top
        const h = ((Math.atan2(x, -y) + TAU) / TAU) * 12;
        if (d > R - 0.5 || d < MAP + 0.5) return OAK_DARK;
        if (sun < 0 && Math.hypot(x, y + MAP + 1.8) < 1.5) return '#1d150e';
        return Math.abs(h - Math.round(h)) < 0.09 ? '#fff2cc' : wood('#a5713c', 'i', 3)(q);
      }
      if (d < 1.3) return HONEY;
      const ring = (d / MAP) * 4.5;
      if (Math.abs(ring - Math.round(ring)) < 0.07) return '#d8e8b0';
      return shade('#7fa65a', Math.sin(x * 1.7) * Math.cos(y * 2.1) > 0.4 ? 0.9 : 1);
    });
    k.turn(m, n, [[T, 1.4], [T + 1.6, 1.5], [T + 3.4, 0.9], [T + 4.4, 0.2]], (q) => shade(HONEY, Math.floor(q.z * 1.1) % 2 ? 0.8 : 1.08));
    flowers.forEach(([x, y], c) => k.ell(m + x, n + y, T + 0.7, c ? 0.85 : 1.3, c ? 0.85 : 1.3, c ? 1 : 2.4, COL[c % COL.length]));
    for (const [x, y] of flags) {
      k.rod([m + x, n + y, T], [m + x, n + y, T + 8], 0.24, OAK_DARK);
      k.quad([m + x, n + y, T + 5], [m + x + 2.4, n + y + 0.4, T + 5.4 + f * 0.4], [m + x + 2.4, n + y + 0.4, T + 7.6 + f * 0.4], [m + x, n + y, T + 8], RED);
    }
    if (!flags.length) for (let c = 0; c < 4; c++) k.rod([a - 4.6 + c * 0.9, b - 4 - c * 0.9, T], [a - 4.2 + c * 0.9, b - 3.6 - c * 0.9, T + 0.8], 0.4, RED);
    if (sun >= 0) {
      const [x, y] = onMap({ hour: sun, ring: MAP + 1.8 });
      for (let c = 0; c < 8; c++) {
        const t = (c / 8) * TAU + f * 0.2;
        k.rod([m + x, n + y, T + 1.4], [m + x + Math.cos(t) * 2.6, n + y + Math.sin(t) * 2.6, T + 1.4], 0.3, '#ffd873');
      }
      k.ell(m + x, n + y, T + 1.6, 1.7, 1.7, 2, '#ffc94a', { gloss: true });
      if (f) glint(k, m + x, n + y, T + 6);
    }
  }, 2, 2);
}

/** A tiny shoe rack: six slippers in every place. It looks at +j. */
function beeShoes(it: IsoItem): KitSprite {
  const { a, b } = it;
  const C = ['#c8463c', '#3f7a8c', '#e2a92f', '#7a4a8c', '#4f8a5a', '#d97a8a'];
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, 0.8, 20, wood(shade(OAK, 0.7), 'i', 3));
    for (const z of [1, 7.4, 13.8, 20]) k.box(0, 0, z - 1, a, b, 1, wood(OAK, 'i', 4));
    for (const i of [0, a / 2 - 0.4, a - 0.8]) k.box(i, 0, 0, 0.8, b, 20, OAK_DARK);
    for (let s = 0; s < 3; s++) for (let m = 0; m < 2; m++) for (let n = 0; n < 6; n++) {
      const [i, j] = [1.6 + m * (a / 2) + (n % 3) * 1.8, n < 3 ? 2.6 : 5];
      const c = C[s * 2 + m];
      k.ell(i, j, s * 6.4 + 1.7, 0.72, 1, 0.9, c);
      k.ell(i, j + 0.5, s * 6.4 + 2.4, 0.5, 0.4, 0.5, shade(c, 1.4));
    }
    // a sign on top
    k.quad([2.4, 3, 21], [a - 2.4, 3, 21], [a - 2.4, 2.4, 26], [2.4, 2.4, 26], (q) => (Math.min(q.u, 1 - q.u) < 0.05 || Math.min(q.v, 1 - q.v) < 0.12 ? BRASS : (q.v * 3) % 1 < 0.36 && q.u > 0.16 && q.u < 0.84 ? '#6d6354' : PAPER));
  });
}

/** The bee smoker: a can with a spout and small bellows; it puffs. */
function beeSmoker(it: IsoItem): KitSprite {
  const z = lift(it);
  const m = it.b / 2;
  return prop(it.a, it.b, (k, f) => {
    k.tube(6, m, z, 2.5, 9, (q) => (q.v > 6.8 && q.v < 7.8 ? BRASS : STEEL), { gloss: true });
    k.turn(6, m, [[z + 9, 2.6], [z + 11.4, 2], [z + 13, 0.9]], '#76808a');
    k.rod([6.2, m, z + 12], [8.8, m + 0.6, z + 15.4], 1, '#76808a', 0.6);
    k.box(1, m - 2, z + 1.4, 1, 4, 8.6, wood('#b97f4c', 'z', 2), { soft: 0.3 });
    k.box(2, m - 1.7, z + 2, 1.6, 3.4, 7.2, (q) => (Math.floor(q.v * 1.4) % 2 ? '#5a2f26' : '#8a4a3a'));
    for (let n = 0; n < 3; n++) k.ell(9.4 + n * 0.7, m + 0.8 + n * 0.3, z + 18 + n * 5 + f * 2, 1 + n * 0.5, 1 + n * 0.5, 2.2 + n, '#d8d0ea', { alpha: 0.62 - n * 0.14 });
  }, 2, 1.4);
}

/** Shelves of honey in every shade of gold. They look at +j. */
function honeyShelf(it: IsoItem): KitSprite {
  const { a, b } = it;
  const H = 46;
  const C = ['#e8a02e', '#c97a1e', '#f0c04a', '#8a4a16', '#ffd873', '#b8651a', '#eeb23c', '#6a3510'];
  const LID = [RED, '#f6ead8', '#3f7a8c', '#4f8a5a'];
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, 0.8, H, wood(shade(OAK, 0.7), 'z', 4));
    for (const i of [0, a - 1.4]) k.box(i, 0, 0, 1.4, b, H, wood(OAK_DARK, 'z', 3));
    for (let s = 0; s < 4; s++) k.box(0, 0, s * 15, a, b, 1.5, wood('#b98650', 'i', 4), { soft: 0.2 });
    for (let s = 0; s < 3; s++) for (let n = 0; n < 7; n++) {
      if (s === 1 && n === 4) continue;
      const [i, z] = [4 + n * ((a - 8) / 6), s * 15 + 1.5];
      const h = 7.4 + ((s * 5 + n * 3) % 3);
      k.tube(i, b - 3.4, z, 2, h, (q) => {
        if (q.f === 0) return C[(s * 3 + n) % C.length];
        const label = q.v > 2 && q.v < 5.4 && q.j > b - 3.2 && Math.abs(q.i - i) < 1.4;
        return label ? (q.v % 1.4 < 0.5 && Math.abs(q.i - i) < 1 ? '#6d6354' : PAPER) : C[(s * 3 + n) % C.length];
      }, { gloss: true });
      k.tube(i, b - 3.4, z + h, 1.7, 1.5, LID[(s + n) % 4], { gloss: true });
    }
    // a bit of honey ran over the edge where a jar is missing
    k.rod([4 + 4 * ((a - 8) / 6), b, 16], [4 + 4 * ((a - 8) / 6), b + 0.2, 10], 0.6, HONEY, 0.9, { gloss: true });
  });
}

/** The white suit of the beekeeper on a stand; a bee looks out of the hat. */
function beeSuit(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const LINEN = '#f3ecdc';
  return prop(a, b, (k, f) => {
    k.tube(m, n, 0, 3.4, 1.4, OAK_DARK);
    k.rod([m, n, 1], [m, n, 48], 0.6, OAK_DARK);
    // trousers, coat, sleeves with yellow gloves
    for (const e of [-1, 1]) {
      k.rod([m + e * 1.7, n, 4], [m + e * 1.5, n, 17], 1.7, LINEN, 1.9);
      k.rod([m + e * 3, n, 32], [m + e * 5, n + 0.6, 19], 1.3, LINEN, 1.2);
      k.ell(m + e * 5.2, n + 0.7, 16.6, 1.2, 1.2, 2.6, HONEY);
    }
    k.turn(m, n, [[15, 3.4], [20, 3.5], [28, 3.2], [34, 2.6], [36, 1.6]], (q) => {
      const zip = Math.abs(q.i - m - (q.j - n) * 0) < 0.24 && q.j > n;
      return zip ? '#a89f8c' : q.z > 19.6 && q.z < 21 ? '#b98650' : LINEN;
    });
    // the veil, somebody in it, the hat
    bee(k, m + 0.2, n + 0.6, 40, 1.15, 'j');
    k.tube(m, n, 36, 2.8, 9, (q) => (q.f ? ((Math.floor(q.u * 44) + Math.floor(q.v * 2.4)) % 2 ? '#2f2f33' : null) : null), { alpha: 0.5 });
    k.turn(m, n, [[45, 5], [46.2, 5], [46.4, 2.9], [49.6, 2.6], [51, 1.6 + f * 0]], (q) => (q.z > 46.6 && q.z < 48 ? RED : '#e0c48a'));
  }, 1, 1.6);
}

/** A wooden bear with a sign and a very sticky nose. */
function honeyBear(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2 - 0.6, b / 2 - 0.6];
  const FUR = '#8a5a34';
  const fur = wood(FUR, 'z', 3);
  return prop(a, b, (k) => {
    k.tube(m, n, 0, 5, 1.6, OAK_DARK);
    for (const [i, j] of [[3, -1.6], [-1.6, 3]]) k.ell(m + i, n + j, 3.6, 2, 2, 3, fur);
    k.ell(m, n, 13, 4.2, 4.2, 11, fur);
    k.ell(m + 2, n + 2, 12, 2.6, 2.6, 7.4, '#b98654');
    k.ell(m + 0.4, n + 0.4, 28, 3.4, 3.4, 7.4, fur);
    for (const [i, j] of [[2.4, -2.4], [-2.4, 2.4]]) {
      k.ell(m + i, n + j, 34.4, 1.3, 1.3, 3, fur);
      k.rod([m + i * 1.5, n + j * 1.5, 20], [m + i * 0.9 + 3, n + j * 0.9 + 3, 16], 1.3, fur);
    }
    k.ell(m + 3, n + 3, 26.4, 1.7, 1.7, 3.2, '#c99a64');
    k.ell(m + 4.2, n + 4.2, 27.8, 0.9, 0.9, 1.6, INK, { gloss: true });
    // honey runs off the nose
    k.rod([m + 4.6, n + 4.4, 27], [m + 5, n + 4.8, 21.6], 0.5, HONEY, 0.8, { gloss: true });
    for (const [i, j] of [[3.6, 1.4], [1.4, 3.6]]) k.dot(m + i, n + j, 30.4, 2, 2, INK);
    // the sign: a jar, crossed out
    k.quad([m + 6.4, n + 0.2, 6], [m + 0.2, n + 6.4, 6], [m + 0.2, n + 6.4, 20], [m + 6.4, n + 0.2, 20], (q) => {
      const [x, y] = [q.u * 8, q.v * 8];
      if (Math.min(q.u, 1 - q.u, q.v, 1 - q.v) < 0.07) return OAK_DARK;
      if (Math.abs(x - y) < 0.7) return RED;
      return Math.abs(x - 4) < 1.8 && y > 1.8 && y < 5.2 ? HONEY : Math.abs(x - 4) < 1.3 && y >= 5.2 && y < 6.2 ? '#8a5416' : PAPER;
    });
  });
}

/** A desk with the open book of the beekeeper, stuck pages, a spoon and a jar. The page looks at +j. */
function honeyDesk(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 15;
  return prop(a, b, (k, f) => {
    for (const [i, j] of [[0.6, 0.6], [a - 2, 0.6], [0.6, b - 2], [a - 2, b - 2]]) k.box(i, j, 0, 1.4, 1.4, T - 3, OAK_DARK);
    k.box(0, 0, T - 5, a, b, 5, (q) => (q.f && Math.hypot(q.u - (q.f === 1 ? b : a) / 2, (q.v - 2.4) / ZS) < 0.45 ? BRASS : wood('#b07a48', q.f === 1 ? 'j' : 'i', 4)(q)), { soft: 0.3 });
    const [m, y0, y1] = [a / 2 - 1, 2, b - 1.6];
    k.box(m - 6, y0 - 0.4, T, 12, y1 - y0 + 0.8, 0.8, '#7a5a24', { soft: 0.3 });
    for (const side of [-1, 1]) k.skin(14, 10, (u, v): V3 => [m + side * u * 5.6, y0 + v * (y1 - y0), T + 1.2 + Math.sin(Math.min(1, u * 1.3 + 0.12) * Math.PI) * 2], (q) => {
      if (q.u < 0.05) return '#c9bc98';
      // the four bees with their dots, a stain of honey, writing
      if (side > 0 && q.u > 0.12 && q.u < 0.24) { const y = q.v * 5; if (y > 0.5 && y < 4.5 && Math.abs((y % 1) - 0.5) < 0.22) return HONEY; }
      if (side < 0 && Math.hypot((q.u - 0.6) * 1.2, q.v - 0.74) < 0.2) return '#e8b04a';
      const line = q.v * 10;
      return line % 1 < 0.34 && q.u > (side > 0 ? 0.32 : 0.14) && q.u < 0.9 - (Math.floor(line) % 3) * 0.14 && line > 1 && line < 9 ? '#6d6354' : PAPER;
    });
    k.rod([m - 4, y1 - 3, T + 3.6], [m + 1.4, y1 - 1.6, T + 3], 0.3, STEEL);
    k.ell(m - 4.8, y1 - 3.2, T + 3.8, 1.2, 0.9, 0.8, HONEY, { gloss: true });
    k.tube(a - 3.2, 3.4, T, 1.9, 7, HONEY, { gloss: true });
    k.rod([a - 3.2, 3.4, T + 6], [a - 1.6, 2, T + 14], 0.3, '#c99a64');
    // a candle, of course of wax
    k.tube(2.6, 3, T, 1, 6, WAX);
    k.ell(2.6, 3, T + 8.4 + f * 0.3, 0.6, 0.6, 2.2 + f * 0.3, '!#fff0b0');
  }, 2, 2.4);
}

/** The honey spinner: a steel drum with a handle, a tap, a jar that waits. */
function honeySpinner(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  return prop(a, b, (k) => {
    for (let c = 0; c < 3; c++) {
      const t = (c / 3) * TAU + 0.7;
      k.rod([m + Math.cos(t) * 5.6, n + Math.sin(t) * 5.6, 9], [m + Math.cos(t) * 7, n + Math.sin(t) * 7, 0], 0.8, '#5b646c');
    }
    k.tube(m, n, 8, 6.8, 21, (q) => {
      if (q.f) return (q.v > 2 && q.v < 3) || (q.v > 17 && q.v < 18) ? '#6f7a82' : '#b9c3c8';
      const d = Math.hypot(q.i - m, q.j - n);
      // the combs inside, seen from above
      return d > 6.2 ? '#dfe6e8' : Math.abs(((Math.atan2(q.j - n, q.i - m) / TAU) * 6 + 6) % 1) < 0.16 && d > 1.6 ? WAX : '#4a3a24';
    }, { gloss: true });
    k.box(m - 7, n - 0.8, 29, 14, 1.6, 1.6, '#6f7a82');
    k.tube(m, n, 30, 1.4, 4, '#6f7a82', { gloss: true });
    k.rod([m, n, 33], [m + 5, n + 2, 33.4], 0.5, STEEL);
    k.rod([m + 5, n + 2, 33], [m + 5, n + 2, 38], 0.9, RED);
    // the tap with one drop that never falls
    k.rod([m + 6.6, n + 2, 11], [m + 8.4, n + 2.4, 11], 0.9, BRASS);
    k.ell(m + 8.6, n + 2.4, 8.4, 0.5, 0.5, 1.6, HONEY, { gloss: true });
    k.tube(m + 8.4, n + 2.6, 0, 1.9, 4.6, (q) => (q.f === 0 ? '#3a4a50' : '#cfe0e4'), { gloss: true });
  });
}

/** A low table with twelve tiny desks, a bee at each; the last one sleeps. They look at the board, to -j. */
function beeDesks(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 7;
  return prop(a, b, (k, f) => {
    for (const [i, j] of [[1, 1], [a - 2.8, 1], [1, b - 2.8], [a - 2.8, b - 2.8]]) k.box(i, j, 0, 1.8, 1.8, T - 2, OAK_DARK);
    k.box(0, 0, T - 2, a, b, 2, wood('#c59a66', 'i', 5), { soft: 0.3 });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const [i, j] = [2.6 + c * 9.4, 2 + r * 10.6];
      k.box(i, j, T, 6.4, 3.4, 4, (q) => (q.f === 0 ? (Math.abs(q.u - 3.2) < 1.3 && Math.abs(q.v - 1.8) < 0.9 ? PAPER : '#e0b880') : q.f === 2 && q.v < 3 && q.u > 0.8 && q.u < 5.6 ? '#7a4f30' : '#b9854c'));
      const last = r === 2 && c === 1;
      const hides = r === 1 && c === 1;
      bee(k, i + 3.2, j + 6, T + (last ? 2.6 : 3.4) + ((r + c + f) % 4 === 0 ? 0.7 : 0), 1.15, '-j', 0, last);
      // it holds up a wing
      if (hides) k.ell(i + 5.4, j + 7.4, T + 9, 0.7, 1.6, 3, WING, { alpha: 0.9 });
      if (last) for (let n = 0; n < 2; n++) k.dot(i + 4.6 + n, j + 6 - n * 0.6, T + 10 + n * 4 + f, 2 + n, 2 + n, '#ffffff');
    }
  }, 2, 1.6);
}

/** A paper flower as tall as a person, with two arrows to one hole. It looks at +i. */
function flowerModel(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = b / 2;
  const Z = 33;
  return prop(a, b, (k) => {
    k.tube(a / 2 - 2, n, 0, 5, 2, OAK_DARK, { r2: 4.4 });
    k.rod([a / 2 - 2, n, 2], [a / 2 - 3, n, Z], 0.9, '#4f8a4a');
    for (const e of [-1, 1]) k.ell(a / 2 - 1.6, n + e * 3, 13 + e * 2, 1, 3, 1.6, '#5f9a52');
    for (let c = 0; c < 9; c++) {
      const t = (c / 9) * TAU + 0.2;
      k.ell(a / 2 - 2.6, n + Math.cos(t) * 5.6, Z + Math.sin(t) * 5.6 * ZS, 0.8, 2.5, 2.5 * ZS, (q) => shade('#e88aa8', Math.hypot(q.j - n, (q.z - Z) / ZS) < 5 ? 0.86 : 1.06));
    }
    k.wheel('i', a / 2 - 1.6, n, Z, 3.9, 1.6, (q) => {
      const d = Math.hypot(q.u, q.v);
      if (q.f) return '#d99a2a';
      if (d < 1.2) return '#2a1a10';
      // two paper arrows, both to the middle
      for (const e of [-1, 1]) {
        const [x, y] = [q.u * e, q.v];
        if (Math.abs(y) < 0.4 && x > 1.9 && x < 3.4) return PAPER;
        if (x > 1.3 && x < 2.2 && Math.abs(y) < (x - 1.3) * 1.2) return PAPER;
      }
      return (Math.floor(q.u * 2 + 20) + Math.floor(q.v * 2 + 20)) % 2 ? '#f2b533' : '#e2a020';
    });
    // somebody shows how it is done
    bee(k, a / 2 + 0.4, n + 5.6, Z + 12, 1.2, 'i');
  });
}

/** The school report of a bee, with a ribbon. */
function beeReport(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(it.a, it.b, (k) => {
    k.box(0.6, 0.8, z, 5.6, 4.4, 0.7, '#2f5f7a');
    k.quad([0.9, 1.1, z + 0.9], [5.9, 1.1, z + 0.9], [5.9, 4.9, z + 0.9], [0.9, 4.9, z + 0.9], (q) => {
      if (q.v < 0.3) return Math.abs(q.u - 0.5) < 0.24 ? HONEY : PAPER;
      return (q.v * 6) % 1 < 0.42 && q.u > 0.12 && q.u < 0.6 ? '#6d6354' : q.u > 0.7 && q.u < 0.86 && (q.v * 3) % 1 < 0.5 ? (q.v > 0.8 ? RED : '#4f8a5a') : PAPER;
    });
    k.ell(6.2, 4.6, z + 1.4, 1, 1, 0.8, RED, { gloss: true });
    for (const e of [-0.6, 0.8]) k.rod([6.2, 4.8, z + 0.8], [6.8 + e * 0.6, 6, z + 0.4], 0.36, RED);
  });
}

/** A sunflower in a pot. `awake`: it stands up and looks at a brass sun in its middle; the others hang their heads. */
function sunPot(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2 - 0.4;
  const n = Number(it.p.n ?? 0);
  const H = 32 + ((n * 5) % 4) * 2;
  const POT = ['#c0653c', '#a8552f', '#5f86a0', '#c0653c', '#8a9a5a', '#b86a48'][n % 6];
  const GREEN = '#4f8a42';
  return prop(a, b, (k, f) => {
    k.tube(m, m, 0, 3, 8, POT, { r2: 4 });
    k.tube(m, m, 8, 4.3, 1.8, (q) => (q.f === 0 && Math.hypot(q.i - m, q.j - m) < 3.6 ? '#4a3524' : shade(POT, 1.12)));
    for (const [i, j, z] of [[2.4, 0.8, 16], [0.6, 2.6, 20], [-2, 1.6, 23]]) k.ell(m + i, m + j, z, 2, 1.7, 1.4, shade(GREEN, 1.15));
    if (it.p.awake) {
      k.path([[m, m, 8], [m + 0.2, m, H * 0.6], [m - 0.4, m, H + 4]], 0.7, GREEN);
      const Z = H + 6;
      for (let c = 0; c < 14; c++) {
        const t = (c / 14) * TAU;
        k.ell(m + 0.6, m + Math.cos(t) * 3.9, Z + Math.sin(t) * 3.9 * ZS, 0.5, 1.2, 1.3 * ZS, c % 2 ? '#ffd23c' : '#f0b41e');
      }
      k.wheel('i', m + 0.6, m, Z, 3, 1, '#6a4420');
      // the brass sun: a disc with a smile
      k.wheel('i', m + 1.4, m, Z, 2.3, 0.8, (q) => {
        const [x, y] = [q.u, q.v];
        if (q.f) return BRASS;
        if (Math.abs(Math.abs(x) - 0.8) < 0.24 && Math.abs(y - 0.5) < 0.3) return INK;
        if (Math.abs(Math.hypot(x, y - 0.1) - 1.2) < 0.2 && y < -0.3) return INK;
        return '#ffe28a';
      }, { gloss: true });
      if (f) glint(k, m + 2.4, m + 1.8, Z + 6);
      return;
    }
    // the stem bows, the head looks at the ground
    k.path([[m, m, 8], [m - 0.4, m - 0.4, H * 0.7], [m, m, H], [m + 1.8, m + 1.2, H + 3], [m + 3.4, m + 2.4, H - 1]], 0.7, GREEN);
    const [i, j, z] = [m + 3.6, m + 2.6, H - 5 - f * 0.5];
    for (let c = 0; c < 12; c++) {
      const t = (c / 12) * TAU;
      const [x, y] = [Math.cos(t), Math.sin(t)];
      k.rod([i + x * 1.8, j + y * 1.8, z + 1.4], [i + x * 3.6, j + y * 3.6, z - 5.4], 1, c % 2 ? '#f0b93a' : '#d99a24', 0.7);
    }
    k.ell(i, j, z - 2, 2.4, 2.4, 3, '#6a4420');
    k.ell(i, j, z + 2, 2, 2, 2, GREEN);
  }, 2, 1.6 + (n % 3) * 0.3);
}

/** A bath for bees: warm water in a stone bowl, towels at its side, somebody on its back. */
function beeBath(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2 - 0.6;
  const STONE = '#c9c4b4';
  return prop(a, b, (k, f) => {
    k.tube(m, m, 0, 4, 2.4, shade(STONE, 0.84), { r2: 3.2 });
    k.tube(m, m, 2.4, 2, 7, shade(STONE, 0.94));
    k.tube(m, m, 9.4, 3.4, 5.4, (q) => {
      if (q.f) return grit(STONE, 0.08)(q);
      const d = Math.hypot(q.i - m, q.j - m);
      if (d > 5.6) return shade(STONE, 1.1);
      return Math.abs(((d - f * 0.5 + 6) % 1.7) - 0.85) < 0.16 ? '#dff3f2' : '#6fb4bc';
    }, { r2: 6.6 });
    // it floats, all six legs up
    k.ell(m + 0.6, m + 0.4, 15.6 + f * 0.4, 1.9, 1.3, 1.8, (q) => (Math.floor(q.i * 1.3 + 9) % 2 ? '#f2b533' : INK));
    k.ell(m + 2.8, m + 0.4, 15.8 + f * 0.4, 0.9, 0.9, 1.7, '#4a3a28');
    for (const e of [-1, 1]) for (let c = 0; c < 3; c++) k.wire([m - 0.4 + c * 0.8, m + 0.4 + e * 0.5, 17], [m - 0.4 + c * 0.8, m + 0.4 + e * 1, 19.4], INK, 1);
    k.quad([m - 3.6, m + 2.6, 15], [m - 1.8, m + 4.4, 15], [m - 1.8, m + 4.4, 15.2], [m - 3.6, m + 2.6, 15.2], WING);
    // towels
    k.rod([a - 1.4, 3, 0], [a - 1.4, 3, 13], 0.36, OAK_DARK);
    k.rod([a - 1.4, b - 2, 0], [a - 1.4, b - 2, 13], 0.36, OAK_DARK);
    k.rod([a - 1.4, 3, 12.6], [a - 1.4, b - 2, 12.6], 0.3, OAK_DARK);
    ['#f6ead8', RED, '#5f9ab0'].forEach((c, n) => k.box(a - 1.7, 4 + n * 3, 7, 0.7, 2, 5.8, (q) => (q.v > 0.8 && q.v < 1.8 ? shade(c, 0.7) : c)));
  }, 2, 1.6);
}

/** A garden gnome with a finger on its lips. */
function shushGnome(it: IsoItem): KitSprite {
  const m = it.a / 2 - 0.4;
  const n = it.b / 2 - 0.4;
  return prop(it.a, it.b, (k) => {
    for (const [i, j] of [[1.8, -0.8], [-0.8, 1.8]]) k.ell(m + i, n + j, 1.6, 1.5, 1.3, 1.8, '#4a2f1c');
    k.turn(m, n, [[2, 2.8], [6, 3.3], [11, 2.8], [15, 1.9]], (q) => (q.z > 6.4 && q.z < 8 ? (Math.abs(q.i - q.j) < 0.8 ? BRASS : INK) : '#3f6f9a'));
    k.ell(m + 0.3, n + 0.3, 18, 2.2, 2.2, 4.4, '#f0c8a0');
    k.ell(m + 1, n + 1, 14, 1.9, 1.9, 4.6, '#f6f3ea');
    k.ell(m + 1.9, n + 1.9, 18, 0.7, 0.7, 1.4, '#e0906a');
    for (const [i, j] of [[2.1, 0.6], [0.6, 2.1]]) k.dot(m + i, n + j, 19.8, 2, 2, INK);
    // the finger
    k.rod([m + 2.8, n - 1.4, 11], [m + 2.6, n + 1.4, 13.6], 0.8, '#3f6f9a');
    k.ell(m + 2.6, n + 1.8, 14.4, 0.8, 0.8, 1.4, '#f0c8a0');
    k.rod([m + 2.7, n + 2, 14.6], [m + 2.5, n + 2.3, 17.4], 0.34, '#f0c8a0');
    k.rod([m - 1.4, n + 2.8, 12], [m - 1, n + 3.6, 7], 0.8, '#3f6f9a');
    k.turn(m, n, [[20.6, 2.7], [21.6, 2.5], [28, 1.4], [34, 0.3]], RED);
  });
}

/** Candles hang in pairs from two poles; one of them is crooked, short and has a label. They look at +j. */
function candleRack(it: IsoItem): KitSprite {
  const { a, b } = it;
  const H = 49;
  return prop(a, b, (k) => {
    for (const i of [0, a - 1.8]) {
      k.box(i, 1, 0, 1.8, 1.8, H, wood(OAK_DARK, 'z', 3));
      k.box(i, 0, 0, 1.8, b, 1.6, OAK_DARK);
      k.box(i, 1, H - 2, 1.8, b - 2, 2, OAK_DARK);
      k.box(i, 1, 23, 1.8, b - 2, 1.6, OAK_DARK);
    }
    [[H - 1, 3], [24, b - 2.4]].forEach(([z, j], r) => {
      k.rod([0, j, z], [a, j, z], 0.5, '#b98650');
      const n = 13;
      for (let c = 0; c < n; c++) {
        const i = 4 + (c * (a - 8)) / (n - 1);
        if (r === 1 && c === 8) {
          // the first candle of somebody
          k.wire([i, j, z], [i, j, z - 4], '#fff6da', 1);
          k.path([[i, j, z - 4], [i + 0.9, j + 0.2, z - 7], [i - 0.4, j, z - 10], [i + 0.5, j + 0.2, z - 12.4]], 1, '#e0a83a');
          k.quad([i + 0.8, j + 1, z - 14], [i + 3.8, j + 1, z - 14.6], [i + 3.8, j + 1, z - 10], [i + 0.8, j + 1, z - 9.4], (q) => ((q.v * 3) % 1 < 0.4 && q.u > 0.14 && q.u < 0.86 ? '#8a7650' : '#e8d49a'));
          continue;
        }
        const len = r ? 15 : 17;
        k.wire([i, j, z], [i, j, z - 4], '#fff6da', 1);
        k.rod([i, j, z - 4], [i, j, z - 4 - len], 0.55, (q) => shade(['#f3d06a', '#eec04a', '#f7dc8a'][c % 3], q.z < z - len ? 0.94 : 1.04), 0.85);
      }
    });
    // drops of wax on the floor
    for (let c = 0; c < 9; c++) k.ell(4 + ((c * 17) % (a - 8)), b - 2 + (c % 3) * 0.8, 0.2, 0.8, 0.7, 0.3, WAX);
  });
}

/** More than seventy years of order books, each with a small flame; an open one on top. They look at +i. */
function orderShelf(it: IsoItem): KitSprite {
  const { a, b } = it;
  const H = 43;
  const C = ['#6a3b2a', '#3f5f4a', '#7a5a24', '#4a4a6a', '#8a3a34', '#5a4632'];
  return prop(a, b, (k) => {
    k.box(0, 0, 0, 1, b, H, wood(shade(OAK, 0.6), 'z', 4));
    for (let s = 0; s < 4; s++) k.box(0, 0, s * 14, a, b, 1.5, wood(OAK, 'j', 4));
    for (const j of [0, b / 2 - 0.5, b - 1]) k.box(0, j, 0, a - 0.2, 1, H, wood(OAK_DARK, 'z', 3));
    const W = 1.44;
    for (let s = 0; s < 3; s++) for (let n = 0; n * W < b - 4.4; n++) {
      const j = 1.4 + n * W + (n * W > b / 2 - 2.6 ? 1 : 0);
      if (j > b - 2.6 || (s === 0 && n === 25)) continue;
      const h = 9.4 + ((n * 7 + s * 3) % 4) * 0.7;
      const c = shade(C[(n * 5 + s * 2 + Math.floor(n / 4)) % C.length], 1.1);
      k.box(1.4, j, s * 14 + 1.5, a - 2.6, W - 0.1, h, (q) => {
        if (q.f !== 1) return q.f === 0 ? PAPER : c;
        return flameAt(q.u / (W - 0.1), (q.v - 4) / 3) ?? (Math.abs(q.v - 2.4) < 0.4 || Math.abs(q.v - h + 1.2) < 0.4 ? '#d9b45a' : c);
      });
    }
    // the first book, open on the top
    k.box(1, b - 13, H, a - 1.6, 10, 0.8, '#6a3b2a');
    k.quad([1.4, b - 12.6, H + 1.2], [a - 1, b - 12.6, H + 1.2], [a - 1, b - 3.4, H + 1.2], [1.4, b - 3.4, H + 1.2], (q) => (Math.abs(q.v - 0.5) < 0.03 ? '#b8a878' : (q.u * 6) % 1 < 0.36 && Math.abs((q.v % 0.5) - 0.25) < 0.18 ? '#8a7650' : '#efe0b4'));
  });
}

/** Boxes of candles with the small flame on them; the box in front is open and only half full. */
function candleBoxes(it: IsoItem): KitSprite {
  const { a, b } = it;
  const CARD = '#d9b27a';
  const box = (k: Kit, i: number, j: number, z: number, w: number, d: number, h: number, open = false) =>
    k.box(i, j, z, w, d, h, (q) => {
      if (q.f === 0) return open ? (Math.min(q.u, w - q.u, q.v, d - q.v) < 0.5 ? CARD : '#6a4c2c') : Math.abs(q.v - d / 2) < 0.7 ? '#b98f54' : CARD;
      const W = q.f === 1 ? d : w;
      return flameAt((q.u - W / 2) / 3.4 + 0.5, (q.v - 1.4) / (h - 2.8)) ?? shade(CARD, q.f === 1 ? 0.98 : 0.9);
    }, { soft: 0.2 });
  return prop(a, b, (k) => {
    box(k, 0, 0, 0, 9, 8, 10);
    box(k, 9.6, 0.4, 0, 9, 8, 10);
    box(k, 4.4, 0.6, 10, 9, 7.4, 10);
    box(k, 3, 9.4, 0, 14, 8, 9, true);
    for (let n = 0; n < 9; n++) k.box(3.8 + (n % 5) * 1.3, 10.2 + Math.floor(n / 5) * 1.6, 6.6 + (n % 2) * 0.4, 1, 6 - Math.floor(n / 5) * 1.6, 1.6, n % 2 ? '#f3d06a' : '#eec04a', { soft: 0.4 });
    // the slip
    k.quad([11.6, 17.2, 8], [16, 17.6, 8], [16, 18.2, 2.6], [11.6, 17.8, 2.6], (q) => ((q.v * 5) % 1 < 0.4 && q.u > 0.12 && q.u < 0.88 ? (q.v > 0.6 ? '#2f4f8a' : '#6d6354') : PAPER));
  });
}

/** The golden throne of the queen on a column. */
function queenThrone(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const GOLD = '#f0c04a';
  return prop(a, b, (k, f) => {
    k.tube(m, n, 0, 5, 2, '#d8d0bc', { r2: 4.4 });
    k.tube(m, n, 2, 3.4, 13, (q) => shade('#e8e0cc', (q.u * 12) % 1 < 0.3 ? 0.82 : 1));
    k.tube(m, n, 15, 4.4, 2, '#d8d0bc');
    // the chair: it looks at +i
    k.box(m - 3, n - 3, 17, 6.4, 6, 3, GOLD, { soft: 0.4, gloss: true });
    k.box(m - 2.4, n - 2.4, 20, 5.6, 4.8, 1.8, RED, { soft: 0.8 });
    k.box(m - 3.8, n - 3, 17, 1.4, 6, 17, (q) => (q.f === 1 && q.u > 1 && q.u < 5 && q.v > 4 && q.v < 14 ? comb(q.u / 1.2, q.v / ZS / 1.2, 0.2) : GOLD), { soft: 0.6, gloss: true });
    for (const j of [-3, 0, 3]) k.ell(m - 3.2, n + j, 35.4 + (j ? 0 : 2), 0.8, 0.8, 1.7, '#ffe28a', { gloss: true });
    for (const e of [-1, 1]) k.box(m - 2.6, n + e * 3 - 0.5, 20, 5.4, 1, 3.6, GOLD, { soft: 0.4, gloss: true });
    // the queen, longer than the others, with a crown
    k.ell(m + 0.2, n, 24.4, 2.4, 1.3, 3.2, (q) => (Math.floor(q.i * 1.2 + 9) % 2 ? '#f2b533' : '#5a3418'));
    k.ell(m + 2.8, n, 27, 1.2, 1.2, 2.8, '#6a4424');
    for (const e of [-1, 1]) {
      k.ell(m - 0.4, n + e * 1.2, 27.6, 1.5, 0.6, 1.4, WING, { alpha: 0.88 });
      k.dot(m + 3.8, n + e * 0.6, 28 , 2, 2, '#ffffff');
    }
    k.tube(m + 2.8, n, 29.6, 0.9, 1.8, '#ffd873', { gloss: true });
    for (let c = 0; c < 5; c++) k.ell(m + 2.8 + Math.cos((c / 5) * TAU) * 0.9, n + Math.sin((c / 5) * TAU) * 0.9, 32, 0.3, 0.3, 0.9, '#ffe9a8');
    if (f) glint(k, m + 3, n + 0.6, 33);
  }, 2, 0.9);
}

export const CHAPTER_024_PROPS: PropSet = { glassHive, gardenTable, beeShoes, beeSmoker, honeyShelf, beeSuit, honeyBear, honeyDesk, honeySpinner, beeDesks, flowerModel, beeReport, sunPot, beeBath, shushGnome, candleRack, orderShelf, candleBoxes, queenThrone };
