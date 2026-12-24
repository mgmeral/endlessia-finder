/** Props of Chapter 23, the Canal That Went Uphill: four pools like a stair, the desk of the gates, boots, boats that never came down, and a slide. */
import { EDGE, POOLS } from '../../../shared/content/chapters/chapter-023/board';
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, grit, noise, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { duck } from './chapter018';
import { BRASS, STEEL, lift, prop, type PropSet } from './kit';

const OAK = '#8a5c38';
const OAK_DARK = '#5f3d24';
const PAPER = '#f4ecd6';
const INK = '#2f2a26';
const IRON = '#3a3f45';
const RED = '#cf3b2e';
const TAU = Math.PI * 2;
const DIGITS: Record<number, string> = { 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001' };

/** Water seen from above, frame `f` of four. */
const water = (f: number) => (q: Hit) => {
  const s = Math.sin(q.i * 0.9 + q.j * 0.35 + (f / 4) * TAU + noise(q.i * 0.3, q.j * 0.4, 2) * 6);
  return s > 0.86 ? '#dff3f2' : s > 0.45 ? '#8cc9cf' : s > -0.3 ? '#5aa5b0' : '#438a99';
};
const stones = (q: Hit) => {
  const [x, row] = [q.f === 1 ? q.j : q.i, Math.floor(q.z / 4)];
  return q.f && (q.z % 4 < 0.6 || (x + (row % 2) * 2.4) % 4.8 < 0.3) ? '#565e5c' : grit('#8a918d', 0.1)(q);
};

/** An open boat around (ci, cj), `len` steps along its axis; `h`: from the keel to the edge. */
function hull(k: Kit, axis: 'i' | 'j', ci: number, cj: number, z: number, len: number, wide: number, h: number, c: string, inside = '#6a4a30') {
  const put = (along: number, across: number, up: number): V3 => (axis === 'i' ? [ci + along, cj + across, z + up] : [ci + across, cj + along, z + up]);
  const half = (u: number) => wide * (1 - Math.abs(2 * u - 1) ** 2.6);
  const rise = (u: number) => Math.abs(2 * u - 1) ** 2.4 * h * 0.35;
  k.skin(22, 12, (u, v) => put((u - 0.5) * len, -Math.cos(v * Math.PI) * half(u), h + rise(u) - Math.sin(v * Math.PI) * h * (0.96 - 0.3 * Math.abs(2 * u - 1) ** 3)), (q) => (Math.min(q.v, 1 - q.v) < 0.09 ? shade(c, 1.35) : Math.floor(q.v * 9) !== Math.floor(q.v * 9 + 0.12) ? shade(c, 0.76) : c));
  k.skin(22, 6, (u, v) => put((u - 0.5) * len * 0.94, (v * 2 - 1) * half(u) * 0.86, h * 0.66), wood(inside, axis, 1.6));
  for (const u of [0.3, 0.66]) {
    const [x0, x1, y] = [(u - 0.5) * len, (u - 0.42) * len, half(u) * 0.9];
    k.quad(put(x0, -y, h * 0.94), put(x0, y, h * 0.94), put(x1, y, h * 0.94), put(x1, -y, h * 0.94), wood('#c79a62', axis === 'i' ? 'j' : 'i'));
  }
}

/** A lamp on a bent stick; `on`: it burns. */
function boatLamp(k: Kit, i: number, j: number, z: number, on: boolean) {
  k.path([[i, j, z], [i, j, z + 12], [i + 1.4, j, z + 14]], 0.35, OAK_DARK);
  k.ell(i + 1.6, j, z + 10.4, 1.1, 1.1, 2.7, on ? '!#ffe08a' : '#6c6f6a');
  k.box(i + 0.8, j - 0.8, z + 12.6, 1.6, 1.6, 1, IRON);
}

/** The heron that is offended by deep water: long legs from the floor of the pool at `z`. */
function heron(k: Kit, i: number, j: number, z: number) {
  const GREY = '#8fa0ad';
  for (const s of [-0.9, 0.9]) k.path([[i, j + s, z], [i - 0.5, j + s, z + 7], [i, j + s * 0.7, z + 13]], 0.28, '#c9a14a');
  k.ell(i - 0.8, j, z + 16.4, 3.3, 2, 4, (q) => (q.i < i - 1.6 ? '#5f7180' : GREY));
  k.ell(i - 4, j, z + 14.6, 1.8, 1.1, 1.8, '#4d5e6c');
  k.path([[i + 1.6, j, z + 18], [i + 3, j, z + 21], [i + 1.8, j, z + 25], [i + 2.4, j, z + 29]], 0.75, '#dfe5e8');
  k.ell(i + 2.8, j, z + 30, 1.3, 0.95, 2, '#eef1f2');
  k.rod([i + 3.6, j, z + 29.8], [i + 7.2, j, z + 28.6], 0.42, '#e0a23a', 0.12);
  k.rod([i + 2.4, j, z + 31.4], [i - 0.8, j, z + 32], 0.35, '#2b333b', 0.1);
  k.dot(i + 3.4, j + 0.9, z + 30.6, 2, 2, '#14110e');
}

/** The four pools, the highest at the wall. `levels`: marks of water from the lowest pool up, `boat` and `heron`: their pools (0: not here). */
function poolStairs(it: IsoItem): KitSprite {
  const { a, b } = it;
  const levels = String(it.p.levels).split(',').map(Number);
  const d = b / POOLS;
  const MARK = 2.1;
  const DEEP = EDGE * MARK + 1.6;
  const foot = (n: number) => 9 + (n - 1) * 6.4;
  return prop(a, b, (k, f) => {
    for (let n = POOLS; n > 0; n--) {
      const [j, z, w] = [(POOLS - n) * d, foot(n), levels[n - 1]];
      const top = z + w * MARK;
      k.box(0, j, 0, a, d, z, (q) => {
        // the number of the pool on a white plate
        const [x, y] = [(d / 2 + 2.4 - q.u) / 1.6, (z - 1.4 - q.z) / 1.35];
        if (q.f === 1 && x > -0.7 && x < 3.7 && y > -0.6 && y < 5.6) return x >= 0 && x < 3 && y >= 0 && y < 5 && DIGITS[n][Math.floor(y) * 3 + Math.floor(x)] === '1' ? INK : PAPER;
        return stones(q);
      });
      k.box(0, j, z, 1.8, d, DEEP, stones, { soft: 0.3 });
      for (const y of n === POOLS ? [0, d - 1.8] : [d - 1.8]) k.box(0, j + y, z, a, 1.8, DEEP, stones, { soft: 0.3 });
      if (w) k.box(1.6, j, z, a - 2.6, d - 1, top - z, water(f + n), { gloss: true });
      if (Number(it.p.heron) === n) heron(k, a - 9, j + d / 2 - 1, z);
      if (Number(it.p.boat) === n) {
        const bob = f % 4 < 2 ? 0 : 0.6;
        hull(k, 'i', a / 2 - 1, j + d / 2 - 1, top - 1.6 + bob, 19, 5.4, 6.4, '#b0452f');
        boatLamp(k, a / 2 + 5, j + d / 2 - 1, top + 2 + bob, true);
      }
      // the glass wall with its marks
      k.box(a - 1, j, z, 1, d, DEEP, (q) => {
        if (q.f !== 1) return '#5b6a6c';
        const [x, y] = [q.u, q.v];
        if (x < 1.5 || x > d - 1.7 || y < 0.9 || y > DEEP - 1) return '#59676a';
        const mark = y / MARK;
        if (x > d - 6 && Math.abs(mark - Math.round(mark)) * MARK < 0.42 && mark > 0.5) return '#f6f3e6';
        if (Math.abs(q.z - top) < 0.55) return '#e6f6f6';
        return q.z < top ? (noise(x * 0.5, y * 0.4 + f * 0.5, 4) > 0.62 ? '#5fb0bd' : '#3f93a4') : null;
      });
      // the wheel of its gate on the lower wall
      k.box(a / 2 - 3.6, j + d - 1.9, z + DEEP - 1, 7.2, 2, 3.4, wood(OAK, 'i'), { soft: 0.3 });
      k.wheel('j', a / 2, j + d + 0.2, z + DEEP + 4.4, 2.1, 0.7, (q) => {
        const r = Math.hypot(q.u, q.v);
        return r > 1.5 || r < 0.5 || Math.min(Math.abs(q.u), Math.abs(q.v)) < 0.3 ? '#b8483a' : null;
      });
    }
    // what runs out of the lowest pool into the drain
    for (let n = 0; n < 7; n++) k.ell(a / 2 - 3 + n, b + 0.2, 1 + ((n + f) % 3) * 0.6, 0.9, 0.7, 1.4, '#eaf6f4');
  }, 4, 5);
}

/** The desk with the six levers; it looks at +i. `float`: the red ball is in the glass tube, `done`: all levers are down. */
function gateDesk(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [on, done] = [!!it.p.float, !!it.p.done];
  const H = 15;
  return prop(a, b, (k, f) => {
    k.box(1, 0.6, 0, a - 2, b - 1.2, H, (q) => (q.f === 1 && (Math.abs((q.u % 8) - 4) > 3.6 || q.v < 2) ? OAK_DARK : wood(OAK, q.f ? 'z' : 'j', 4)(q)), { soft: 0.3 });
    k.box(0, 0, H, a, b, 1.8, wood('#a5754a', 'j', 5), { soft: 0.5 });
    const z = H + 1.8;
    for (let n = 0; n < 6; n++) {
      const j = n < 3 ? 2.6 + n * 3.4 : b - 9.4 + (n - 3) * 3.4;
      k.box(4.4, j - 0.9, z, 6.6, 1.8, 0.8, IRON);
      const e: V3 = done ? [11.2, j, z + 4.6] : [4.6, j, z + 10.6];
      k.rod([7.6, j, z], e, 0.36, STEEL);
      k.ell(...e, 0.95, 0.95, 2, on ? '#e2a92f' : '#7b6a45');
      k.box(11.6, j - 1, z, 1.6, 2, 0.5, PAPER);
    }
    // the glass tube with its round place
    const [ci, cj] = [6.4, b / 2];
    k.tube(ci, cj, z, 3.2, 2, BRASS);
    k.tube(ci, cj, z + 2, 2.3, on ? 11 : 0.6, (q) => (q.f ? '#6fb7c4' : '#a6dbe2'), { gloss: true });
    if (on) k.ell(ci + 0.7, cj + 0.7, z + 14 + (f % 2), 2, 2, 4.6, (q) => (Math.abs(q.z - z - 14) < 0.9 ? '#f3e7d8' : RED), { gloss: true });
    else k.ell(ci, cj, z + 2.4, 1.6, 1.6, 0.8, INK);
    for (const [x, y] of [[-2.2, 2.2], [2.2, -2.2]]) k.rod([ci + x, cj + y, z], [ci + x, cj + y, z + 24], 0.3, BRASS);
    k.tube(ci, cj, z + 24, 3.2, 1.6, BRASS, { r2: 1.6 });
  }, on ? 2 : 1, 1.6);
}

/** A box on a post for the toll: a slot, a small duck on its flag, drops of yellow wax. */
function tollBox(it: IsoItem): KitSprite {
  const [m, n] = [it.a / 2, it.b / 2];
  return prop(it.a, it.b, (k) => {
    k.box(m - 1, n - 1, 0, 2, 2, 17, wood(OAK_DARK, 'z'));
    k.box(m - 3.6, n - 3.6, 17, 7.2, 7.2, 13, (q) => {
      if (q.f === 0) return Math.abs(q.u - 3.6) < 2.2 && Math.abs(q.v - 3.6) < 0.5 ? INK : '#c25a3a';
      const [x, y] = [Math.abs(q.u - 3.6), q.v];
      return x < 2.3 && y > 3 && y < 10 ? (y % 2.4 < 0.7 && x < 1.8 ? '#7a6f58' : PAPER) : shade('#b0452f', q.f === 1 ? 1 : 0.92);
    }, { soft: 0.4 });
    for (const [x, y, r] of [[2, 1.4, 1.1], [1, 2.4, 0.8], [-2, 2.2, 0.9]]) k.tube(m + x, n + y, 30, r * 0.8, 2.4 + r * 1.6, '#eec257');
    k.rod([m - 3, n - 3, 30], [m - 3, n - 3, 44], 0.3, BRASS);
    k.quad([m - 3, n - 3, 44], [m + 2, n - 3, 44], [m + 2, n - 3, 38], [m - 3, n - 3, 38], (q) => (Math.hypot(q.u - 0.5, q.v - 0.5) < 0.26 ? '#e2ad3a' : '#f3ead2'));
  });
}

/** A telescope on three legs. A seagull sits at the far end and looks in. */
function gullGlass(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = b / 2;
  return prop(a, b, (k, f) => {
    const hub: V3 = [a / 2 + 1, m, 22];
    for (const [i, j] of [[3, 1], [3, b - 1], [a - 1, m]]) k.rod(hub, [i, j, 0], 0.55, wood(OAK, 'z'), 0.4);
    k.ell(...hub, 1.4, 1.4, 2.4, BRASS);
    k.rod([a - 1, m, 23.6], [5.4, m, 30.6], 1.1, (q) => (Math.abs(q.i - 8) < 0.5 || Math.abs(q.i - 11.6) < 0.4 ? '#f0cf7a' : '#a8762c'), 1.9);
    k.ell(a - 0.8, m, 23.4, 0.7, 1.2, 2.6, IRON);
    // the gull on the end of the tube, bent down to the glass
    const g: V3 = [6.4, m, 38.6];
    k.ell(g[0] + 0.8, g[1], g[2], 3.2, 2, 3.6, (q) => (q.nz > 0.35 && q.i > g[0] - 0.6 ? '#9aa7b0' : '#f6f7f5'));
    k.ell(g[0] + 4, g[1], g[2] + 1.4, 1.5, 0.7, 1, '#2f363c');
    k.ell(g[0] - 2.6, g[1], g[2] + 1 - f * 0.8, 1.7, 1.5, 3.4, '#fbfcfa');
    k.rod([g[0] - 3.8, g[1], g[2] - f * 0.8], [g[0] - 5, g[1], g[2] - 3.4 - f * 0.8], 0.5, '#e8a13a', 0.25);
    k.dot(g[0] - 2.4, g[1] + 1.5, g[2] + 2 - f * 0.8, 2, 2, '#14110e');
    for (const s of [-0.8, 0.8]) k.rod([g[0] + 0.6, g[1] + s, g[2] - 3], [g[0] + 0.6, g[1] + s, g[2] - 6], 0.22, '#e8a13a');
  }, 2, 1.1);
}

/** The desk of the lock-keeper: an open book in a green waterproof cover, a pen, a lantern, a wet ring. */
function logDesk(it: IsoItem): KitSprite {
  const { a, b } = it;
  const H = 13;
  return prop(a, b, (k) => {
    for (const i of [1, a - 3]) for (const j of [1, b - 3]) k.box(i, j, 0, 2, 2, H, wood(OAK_DARK, 'z'));
    k.box(0.6, 0.6, H - 4, a - 1.2, b - 1.2, 4, (q) => (q.f === 2 && Math.abs(q.u - (a - 1.2) / 2) < 0.8 && Math.abs(q.v - 2) < 0.9 ? BRASS : wood(OAK, 'i', 0)(q)));
    k.box(0, 0, H, a, b, 1.6, (q) => (q.f === 0 && Math.abs(Math.hypot(q.u - 19.6, q.v - 9.4) - 1.7) < 0.22 ? '#7d512e' : wood('#a5754a', 'i', 4)(q)), { soft: 0.5 });
    const z = H + 1.6;
    k.box(4.4, 2.6, z, 12.4, 8.2, 0.8, '#3f6b52', { soft: 0.3 });
    k.skin(20, 4, (u, v): V3 => [5 + u * 11.2, 3 + v * 7.4, z + 1 + Math.sin(Math.min(1, Math.abs(u - 0.5) * 2) * Math.PI) * 1.5], (q) => {
      if (Math.abs(q.u - 0.5) < 0.02) return '#b9a98a';
      const x = (q.u * 2) % 1;
      if (x > 0.14 && x < 0.86 && q.v > 0.14 && q.v < 0.88 && (q.v * 7) % 1 < 0.28 && x < 0.5 + ((Math.floor(q.v * 7) * 37) % 36) / 100) return '#5b6470';
      return Math.hypot(q.u - 0.82, (q.v - 0.7) * 0.7) < 0.09 ? '#d9e4e0' : PAPER;
    });
    k.rod([18.4, 4, z + 0.6], [20.4, 8.6, z + 0.6], 0.3, '#2f5d74', 0.12);
    // the lantern of the desk
    k.tube(2.4, 3, z, 1.5, 1.4, IRON);
    k.tube(2.4, 3, z + 1.4, 1.2, 6, '!#ffdf8c');
    k.tube(2.4, 3, z + 7.4, 1.6, 2, IRON, { r2: 0.6 });
  });
}

/** A fish tank on a small stand, with a stair of four steps in it; the fish waits on the third. */
function stairTank(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k, f) => {
    k.box(0.4, 0.4, 0, a - 0.8, b - 0.8, 11, (q) => (q.f && (q.v < 1.4 || q.v > 9.6 || q.u % 7.4 < 0.7) ? OAK_DARK : wood(OAK, 'z', 0)(q)), { soft: 0.3 });
    k.box(0.8, 0.8, 11, a - 1.6, b - 1.6, 1.2, '#d9cc9e');
    k.box(0.8, 0.8, 12, a - 1.6, 0.7, 17, '#a9d6da');
    k.box(0.8, 0.8, 12, 0.7, b - 1.6, 17, '#9fcfd4');
    // the stair climbs along i
    for (let n = 0; n < 4; n++) k.box(2 + n * 3, b / 2 - 2, 12, 3, 4.2, 2 + n * 3, (q) => (q.f === 0 ? '#e9e4d6' : '#c3bba6'), { soft: 0.2 });
    const y = 12 + 2 + 2 * 3 + 3 + (f % 2) * 0.7;
    k.ell(9.6, b / 2, y, 1.7, 0.9, 2.3, (q) => (q.i > 10.4 ? '#f6b15a' : '#ef7d31'), { gloss: true });
    k.ell(7.7, b / 2, y, 0.7, 0.4, 2.4, '#f39a45');
    k.dot(10.6, b / 2 + 0.8, y + 0.6, 2, 2, '#14110e');
    for (let n = 0; n < 3; n++) k.rod([3 + n * 0.8, 2 + n * 0.9, 12], [3.2 + n, 2.2 + n, 20 + n * 2], 0.3, '#4f9a5a', 0.1);
    k.box(0.8, 0.8, 12, a - 1.6, b - 1.6, 14, (q) => (q.f === 0 ? '#d4f0f1' : '#8fd0d8'), { alpha: 0.32 });
    for (const [i, j] of [[0.5, b - 1.3], [a - 1.3, 0.5], [a - 1.3, b - 1.3]]) k.box(i, j, 11.6, 0.8, 0.8, 18.4, BRASS);
    for (const [i, j, w, d] of [[0.5, b - 1.3, a - 1, 0.8], [a - 1.3, 0.5, 0.8, b - 1]]) k.box(i, j, 29, w, d, 1, BRASS);
  }, 2, 1.3);
}

/** A yellow raincoat on a stand with its hat, dripping into a bucket that stands in a bucket. */
function rainCoat(it: IsoItem): KitSprite {
  const [m, n] = [it.a / 2, it.b / 2];
  const C = '#e8b923';
  return prop(it.a, it.b, (k, f) => {
    k.rod([m - 1.6, n - 1.6, 0], [m - 1.6, n - 1.6, 50], 0.6, wood(OAK, 'z'));
    for (const t of [2.2, 3.2, 4.2]) k.rod([m - 1.6, n - 1.6, 2], [m - 1.6 + Math.cos(t) * 3, n - 1.6 + Math.sin(t) * 3, 0.4], 0.45, OAK);
    k.tube(m + 0.8, n + 0.8, 0, 3.4, 4.4, '#7f8b92', { r2: 3.9 });
    k.tube(m + 0.8, n + 0.8, 3, 3, 6.4, (q) => (q.f ? (q.v > 5.4 ? '#c9d3d6' : '#9aa7ad') : '#5fa3ad'), { r2: 3.5 });
    k.ell(m + 0.2, n + 0.2, 28, 2.7, 3.2, 14.6, (q) => {
      const x = q.i - m - (q.j - n);
      if (Math.abs(x) < 0.26) return shade(C, 0.62);
      if (Math.abs(x - 1.1) < 0.4 && Math.abs((q.z % 7) - 3.5) < 0.7) return '#5b4320';
      return shade(C, 0.88 + noise(q.i * 1.3, q.z * 0.16, 5) * 0.26);
    }, { keep: (_i, _j, z) => z > 14.6 });
    for (const s of [-1, 1]) k.path([[m + 0.2 + s * 1.8, n + 0.2 - s * 1.8, 38], [m + 0.6 + s * 2.8, n + 0.6 - s * 2.8, 30], [m + 0.8 + s * 2.7, n + 0.8 - s * 2.7, 20]], 1.05, shade(C, 0.96));
    k.turn(m - 0.4, n - 0.4, [[43, 4], [43.8, 3.8], [45.4, 2.2], [49, 1.9], [50.6, 0.4]], C);
    for (let d = 0; d < 3; d++) k.dot(m + 0.4 + d * 0.9, n + 1.6 - d * 0.6, 14 - ((f + d) % 3) * 2, 2, 3, '#bfe6ec');
  }, 3, 2.4);
}

/** The hand pump on its box; water stands in the tub in front of it. */
function handPump(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = b / 2;
  return prop(a, b, (k, f) => {
    k.box(0, 0.6, 0, 7, b - 1.2, 6, wood(OAK, 'j', 3), { soft: 0.3 });
    k.turn(3.4, m, [[6, 2.6], [8, 2], [9, 1.7], [30, 1.7], [31, 2.4], [33, 2.4], [36, 1], [38, 0.8]], (q) => (Math.abs(q.z - 20) < 0.7 ? '#2f5f4c' : '#3f7a62'), { gloss: true });
    k.path([[4.6, m, 26], [8.4, m, 26], [9.6, m, 22]], 0.9, '#3f7a62');
    const up = f ? 5 : 0;
    k.rod([3.4, m, 36], [3.4, m - 1, 40], 0.5, IRON);
    k.rod([1, m - 3.8, 34 + up], [3.6, m + 2, 41 - up * 0.4], 0.5, IRON);
    k.ell(0.8, m - 4.2, 33.4 + up, 0.9, 0.9, 1.8, RED);
    // the note on the pump, the tub
    k.quad([5.2, m - 1.7, 19], [5.2, m + 1.7, 19], [5.2, m + 1.7, 12.6], [5.2, m - 1.7, 12.6], (q) => ((q.v * 4) % 1 < 0.3 && q.u > 0.16 && q.u < 0.84 ? '#6d6354' : PAPER));
    k.tube(11, m, 0, 4.4, 8, (q) => (q.f ? (Math.abs(q.z - 2) < 0.6 || Math.abs(q.z - 6) < 0.6 ? IRON : wood('#a97c4e', 'z')(q)) : water(f * 2)(q)), { r2: 4.8 });
    if (!f) for (let n = 0; n < 6; n++) k.dot(9.7 + (n % 2) * 0.2, m, 21 - n * 2.4, 3, 4, '#c8ecf0');
  }, 2, 1.2);
}

/** Pipes that leave the wall, make a knot and go back into it. They look at +i. */
function pipeKnot(it: IsoItem): KitSprite {
  const { a, b } = it;
  const pipe = (k: Kit, pts: V3[], c: string) => {
    k.path(pts, 1.25, (q) => (q.nz > 0.7 ? shade(c, 1.24) : c), { gloss: true });
    for (const p of pts.slice(1, -1)) k.ell(...p, 1.65, 1.65, 4, shade(c, 0.78));
  };
  return prop(a, b, (k) => {
    for (const [j, z] of [[4, 44], [b - 4, 38], [b - 5, 12], [5, 17]]) k.wheel('i', 0.6, j, z, 2.4, 1, IRON);
    pipe(k, [[0, 4, 44], [4, 4, 44], [4, 17, 44], [4, 17, 20], [4, 29, 20], [4, 29, 38], [4, b - 4, 38], [0, b - 4, 38]], '#b5723c');
    pipe(k, [[0, 5, 17], [7.4, 5, 17], [7.4, 12, 17], [7.4, 12, 34], [7.4, 24, 34], [7.4, 24, 12], [7.4, b - 5, 12], [0, b - 5, 12]], '#5f8a94');
    pipe(k, [[5.6, 9, 0], [5.6, 9, 28], [5.6, 20.4, 28], [5.6, 20.4, 0]], '#8f9a5c');
    // a dial and a red wheel
    k.wheel('i', 9.4, 18, 34, 2.7, 0.8, (q) => {
      const r = Math.hypot(q.u, q.v);
      return r > 2.2 ? BRASS : Math.abs(q.u - q.v * 0.6) < 0.3 && q.v > -0.2 ? RED : PAPER;
    });
    k.wheel('i', 9.4, 31, 12, 2.4, 0.7, (q) => {
      const r = Math.hypot(q.u, q.v);
      return r > 1.8 || r < 0.6 || Math.min(Math.abs(q.u), Math.abs(q.v)) < 0.3 ? RED : null;
    });
    for (let n = 0; n < 3; n++) k.dot(8.6, 24 + n * 0.3, 7 - n * 2.6, 2, 3, '#bfe6ec');
  });
}

/** A green bottle on its side with a rolled paper in it. */
function letterBottle(it: IsoItem): KitSprite {
  const m = it.b / 2;
  return prop(it.a, it.b, (k) => {
    k.loft('i', m, [[0.4, 1.4, 1, 7], [1.2, 1.7, 0.4, 7.8], [4.6, 1.7, 0.4, 7.8], [5.8, 0.8, 2.4, 6.2], [7, 0.7, 2.6, 5.8]], (q) => (q.u > 0.14 && q.u < 0.62 && Math.abs(q.v - 0.52) < 0.2 ? (Math.floor(q.u * 24) % 3 === 0 ? '#9a8d6c' : '#efe6cb') : '#4f9168'), { gloss: true });
    k.box(6.9, m - 0.6, 2.8, 0.9, 1.2, 2.8, '#b98a58');
  });
}

const BOOT = ['#3f7a4a', '#c8463c', '#2f5d86', '#d9a02b', '#6a5088', '#3d4448'];

/** A pair of rubber boots; `frog`: somebody looks out of one, `float`: it still sits on the red ball. */
function rubberBoots(it: IsoItem): KitSprite {
  const c = BOOT[Number(it.p.c ?? 0) % BOOT.length];
  return prop(it.a, it.b, (k, f) => {
    const boot = (j: number, i: number) => {
      k.ell(i + 3, j, 2.4, 2.9, 1.6, 3.4, c, { gloss: true, keep: (_i, _j, z) => z > 0 });
      k.box(i - 1.4, j - 1.6, 0, 7, 3.2, 1, '#2b2a28', { soft: 0.6 });
      k.tube(i + 0.6, j, 1, 1.9, 13, (q) => (q.f ? (q.v > 10.8 ? shade(c, 1.4) : c) : '#1d1c1b'), { r2: 2.2, gloss: true });
    };
    boot(2.4, 2);
    boot(7.2, 2.6);
    if (!it.p.frog) return;
    // the frog; with the float under it, it sits higher
    const [i, j, z] = [3.2, 7.2, it.p.float ? 17.6 : 13.4];
    if (it.p.float) k.ell(i, j, 14.6, 1.9, 1.9, 3.8, (q) => (Math.abs(q.z - 14.6) < 0.7 ? '#f3e7d8' : RED), { gloss: true });
    k.ell(i, j, z, 1.8, 2, 2.9, '#63b04a', { gloss: true });
    if (it.p.float) for (const s of [-1.6, 1.6]) k.ell(i + 0.9, j + s, z - 2.2, 0.8, 0.7, 1.5, '#4f963a');
    for (const s of [-1.1, 1.1]) {
      k.ell(i + 0.5, j + s, z + 3, 0.85, 0.85, 2, '#7cc75e');
      if (f < 3) k.dot(i + 1.2, j + s + 0.3, z + 3.6, 3, 3, '#14110e');
    }
    k.wire([i + 1.7, j - 1, z - 0.2], [i + 1.7, j + 1.4, z - 0.4], '#2f6426', 1);
  }, it.p.frog ? 4 : 1, 1.6);
}

/** A boat with its keel up on two trestles, half painted. The beak of a duck looks out under it. */
function upturnedBoat(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = b / 2;
  const Z = 8;
  return prop(a, b, (k) => {
    for (const i of [8, a - 10]) {
      k.box(i, 2, Z - 2, 2, b - 4, 2, wood(OAK, 'j'));
      for (const j of [3, b - 5]) k.box(i, j, 0, 2, 2, Z - 2, wood(OAK_DARK, 'z'));
    }
    const half = (u: number) => (b / 2 - 2) * (1 - Math.abs(2 * u - 1) ** 2.6);
    k.skin(30, 14, (u, v): V3 => [1 + u * (a - 2), m - Math.cos(v * Math.PI) * half(u), Z - Math.abs(2 * u - 1) ** 2.4 * 3 + Math.sin(v * Math.PI) * 15 * (1 - 0.35 * Math.abs(2 * u - 1) ** 3)], (q) => {
      if (Math.min(q.v, 1 - q.v) < 0.05) return '#e9dcc0';
      const wet = q.u < 0.56 + noise(q.v * 9, 2, 3) * 0.12;
      const line = (q.v * 11) % 1 < 0.1;
      return shade(wet ? '#c8503c' : '#a9824f', line ? 0.74 : 0.96 + (h2(Math.floor(q.u * 40), Math.floor(q.v * 11)) % 5) * 0.02);
    });
    k.box(4, m - 0.6, Z + 14, a - 8, 1.2, 1.6, wood(OAK, 'i'), { soft: 0.4 });
    // the pot of paint with its brush, and the one who sleeps
    k.tube(a - 5, b - 3, 0, 2.2, 5, (q) => (q.f ? '#9aa7ad' : '#c8503c'));
    k.rod([a - 5.4, b - 3, 5], [a - 2.8, b - 3.6, 10], 0.4, OAK);
    duck(k, a / 2 + 1, b - 4.2, 0, 1, 2.2, false);
  });
}

/** The top pool: a stone edge, water, boats side by side. One is a flower bed, one has a hen, one is a bookshelf. */
function boatRow(it: IsoItem): KitSprite {
  const { a, b } = it;
  const COLORS = ['#b0452f', '#2f6f8c', '#d9a02b', '#3f7a5a', '#7a4a8c', '#c9764e', '#4a5f86'];
  return prop(a, b, (k, f) => {
    k.box(0, 0, 0, a, b, 5, (q) => (q.f === 0 && q.u > 1 && q.u < a - 2.4 && q.v > 1.6 && q.v < b - 2.4 ? water(f)(q) : stones(q)), { soft: 0.3 });
    const step = (b - 5) / 7;
    COLORS.forEach((c, n) => {
      const j = 2 + step * (n + 0.5);
      const z = 4 + ((f + n) % 4 < 2 ? 0 : 0.6);
      hull(k, 'i', a / 2 - 0.6, j, z, a - 7, 4.4, 7, c);
      if (n === 1 || n === 4) for (let m = 0; m < 16; m++) {
        const [i, y, up] = [8 + (m % 8) * 2.4, j - 1.6 + Math.floor(m / 8) * 3, h2(m, n) % 3];
        k.rod([i, y, z + 5], [i, y, z + 9 + up], 0.22, '#4f8a45');
        k.ell(i, y, z + 11 + up, 0.95, 0.95, 1.9, ['#e8c13a', '#f3f0e4', '#e2707f', '#8f6fc0'][h2(m, n, 5) % 4]);
      }
      if (n === 2) {
        // the hen
        k.ell(16, j, z + 9, 3.2, 2.3, 4.4, (q) => shade('#f0e8d8', 0.92 + noise(q.i * 1.4, q.z * 0.6, 2) * 0.14));
        k.ell(12.6, j, z + 12, 1.4, 0.9, 3, '#e4dac6');
        k.ell(19, j, z + 14, 1.2, 1.1, 2.6, '#f6f0e2');
        k.ell(19, j, z + 17, 0.9, 0.35, 1.3, RED);
        k.rod([20, j, z + 14], [21.2, j, z + 13.4], 0.4, '#e8a13a', 0.15);
        k.dot(19.8, j + 0.8, z + 14.6, 2, 2, '#14110e');
      }
      if (n === 5) for (let m = 0; m < 13; m++) k.box(7 + m * 1.6, j - 2, z + 4.6, 1.3, 4, 7.4 + (h2(m, 9) % 4), ['#8a2f36', '#2f5d74', '#d8b45a', '#4f7a54', '#6a4a86', '#efe0bd'][h2(m, 3) % 6]);
      if (n === 6) boatLamp(k, a - 11, j, z + 5, true);
      else if (n % 2 === 0 && n !== 2) boatLamp(k, a - 11, j, z + 5, false);
      // the rope to its ring
      k.wire([a - 6, j, z + 8], [a - 1, j - 0.6, 5.2], '#e4d5ae', 2);
      k.ell(a - 1.2, j - 0.6, 5.4, 0.8, 0.8, 0.9, IRON);
    });
  }, 4, 2.2);
}

/** The start of the slide: a platform at the wall, a trough that goes down to the front, a line for how tall you must be, and a stool under it. */
function tallSlide(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k, f) => {
    // the trough curves from the platform down to the floor along i
    const at = (u: number, v: number): V3 => {
      const t = v * Math.PI;
      const z = 32 * (0.5 + 0.5 * Math.cos(Math.min(1, u * 1.08) * Math.PI)) + 3;
      return [9 + u * (a - 9), 9 - Math.cos(t) * 5, z + 6 - Math.sin(t) * 6];
    };
    for (const u of [0.24, 0.5]) for (const j of [5, 13]) {
      const p = at(u, 0.5);
      k.rod([p[0], j, 0], [p[0], j, p[2] + 2], 0.5, OAK_DARK);
    }
    k.skin(34, 10, at, (q) => {
      if (Math.min(q.v, 1 - q.v) < 0.1) return '#f0d060';
      const run = noise(q.v * 9, q.u * 16 - f * 1.6, 3);
      return run > 0.66 ? '#f2fcfc' : run > 0.4 ? '#9ad7df' : '#5bb0c0';
    });
    k.box(0, 1, 0, 10, 16, 35, (q) => (q.f === 0 ? wood('#b58a58', 'j', 2.4)(q) : q.f === 1 && q.v < 30 ? wood(OAK, 'z', 3)(q) : wood(OAK_DARK, 'z', 3)(q)), { soft: 0.3 });
    // the ladder at its side
    for (const i of [2, 7]) k.rod([i, b - 1.6, 0], [i, 17, 35], 0.5, OAK);
    for (let n = 1; n < 7; n++) k.rod([2, b - 1.6 - n * 0.78, n * 5], [7, b - 1.6 - n * 0.78, n * 5], 0.42, '#c79a62');
    // the post with the line and the small hand
    k.box(12, b - 5, 0, 1.8, 1.8, 34, (q) => (Math.abs(q.z - 24) < 1 ? RED : q.z % 6 < 0.7 ? INK : PAPER));
    k.box(10.2, b - 6.6, 26, 6, 1, 8, (q) => (q.f === 2 && Math.abs(q.v - 4) < 2.6 && Math.abs(q.u - 3) < 2.2 && q.v % 2 < 0.8 ? INK : '#f0d060'));
    // the stool under it
    const [si, sj] = [16.4, b - 6.6];
    for (const [i, j] of [[0.4, 0.4], [5, 0.4], [0.4, 4], [5, 4]]) k.box(si + i, sj + j, 0, 0.9, 0.9, 5, OAK_DARK);
    k.box(si, sj, 5, 6.4, 5.4, 1.6, wood('#c79a62', 'i', 2), { soft: 0.4 });
    for (const [i, j] of [[2, 1.6], [4, 1.6]]) k.ell(si + i, sj + j + 1, 6.8, 0.6, 1.3, 0.3, '#6fa6b2');
    // foam where it ends
    for (let n = 0; n < 10; n++) k.ell(a - 2.4 + (n % 3) * 0.6, 4 + n * 1.1, 2 + ((n + f) % 3), 1.1, 0.9, 1.8, '#f4fdfb');
  }, 4, 6);
}

/** A small wooden whistle in the shape of a duck, on a cord; a mill wheel is cut into its side. */
function duckWhistle(it: IsoItem): KitSprite {
  const z = lift(it);
  const m = it.b / 2;
  return prop(it.a, it.b, (k) => {
    k.path([[1, m + 1.4, z + 0.4], [0.6, m - 1.6, z + 0.4], [3.4, m - 2.4, z + 0.4], [6, m - 1.8, z + 0.4]], 0.25, RED);
    k.ell(3.2, m, z + 2.8, 2.5, 1.5, 2.8, (q) => {
      const r = Math.hypot(q.i - 3, (q.z - z - 3) / ZS);
      return q.nj > 0.3 && Math.abs(r - 0.75) < 0.2 ? '#6a4322' : wood('#c08a4e', 'i')(q);
    });
    k.ell(5, m, z + 6.4, 1.2, 1.05, 2.4, wood('#c99658', 'i'));
    k.rod([5.9, m, z + 6], [7, m, z + 5.6], 0.5, '#9a6636', 0.4);
    k.ell(0.9, m, z + 4.4, 0.9, 0.8, 1.4, '#a8743c');
    k.dot(5.6, m + 0.9, z + 7, 2, 2, '#1d140c');
  });
}

export const CHAPTER_023_PROPS: PropSet = {
  poolStairs,
  gateDesk,
  tollBox,
  gullGlass,
  logDesk,
  stairTank,
  rainCoat,
  handPump,
  pipeKnot,
  letterBottle,
  rubberBoots,
  upturnedBoat,
  boatRow,
  tallSlide,
  duckWhistle,
};
