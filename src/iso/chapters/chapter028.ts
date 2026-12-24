/** Props of Chapter 28, The Unfinished Prescription: a counter with three vessels, a prescription nobody can read, retired leeches, a still, herb chests with pictures, a sleeping mouse, a spoon that is wet. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, grit, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, HOLE, STEEL, prop, type PropSet } from './kit';

const OAK = '#9a6e42';
const OAK_DARK = '#5f4028';
const PAPER = '#f6eed8';
const OLD_PAPER = '#ecdcb0';
const INK = '#2f2620';
const RED = '#c8463c';
const COPPER = '#c47a48';
const SYRUP = '#a8602c';
const WATER = '#bfe0ea';
const TAU = Math.PI * 2;

const leg = (k: Kit, i: number, j: number, h: number, c = OAK_DARK) => k.turn(i, j, [[0, 0.7], [h * 0.3, 0.9], [h * 0.8, 0.7], [h, 1.1]], c);
/** An envelope with a flame on it. */
const envelope = (q: Hit) => (Math.hypot((q.u - 0.5) * 2.4, (q.v - 0.5) * 1.9) < 0.3 ? '!#ff9a3c' : q.u < 0.04 || q.u > 0.96 || q.v < 0.05 || Math.abs(q.v - 0.96 + Math.min(q.u, 1 - q.u) * 0.8) < 0.04 ? '#cbbd98' : PAPER);
/** A small bottle on height `z`: body, neck, cork, and an empty label towards the front. */
function flask(k: Kit, i: number, j: number, z: number, r: number, h: number, c: string, label = PAPER) {
  k.turn(i, j, [[z, r * 0.9], [z + 0.6, r], [z + h * 0.6, r], [z + h * 0.76, r * 0.45], [z + h * 0.92, r * 0.42]], (q) => (q.z > z + h * 0.16 && q.z < z + h * 0.48 && q.i - i + (q.j - j) > r * 0.5 ? label : c), { gloss: true });
  k.tube(i, j, z + h * 0.9, r * 0.36, h * 0.12, '#b88a54');
}

/** The colours of the five syrups: ears, face, chin. */
const ANIMALS = [['#8a5a34', '#e0b88a'], ['#d8722e', '#fbf0dc'], ['#9a7a54', '#f4e4b8'], ['#5aa04a', '#fbf6dc'], ['#6f5a48', '#ecd2a8']] as const;

/** The counter: three glasses without a line, five syrups with a face. `ready`: the patient's bottle waits; `done`: only a label is left of it. */
function pourCounter(it: IsoItem): KitSprite {
  const { a, b } = it;
  const Z = 17;
  return prop(a, b, (k) => {
    k.box(1, 1, 0, a - 2, b - 2, Z - 2.4, (q) => {
      if (!q.f) return OAK;
      const w = q.f === 2 ? (a - 2) / 6 : (b - 2) / 2;
      const [u, v] = [q.u % w, q.v % 7.2];
      if (u < 0.5 || u > w - 0.5 || v < 0.8) return OAK_DARK;
      return Math.hypot(u - w / 2, (v - 4) / ZS) < 0.6 ? BRASS : wood('#a87848', q.f === 2 ? 'i' : 'j')(q);
    }, { soft: 0.3 });
    k.box(0, 0, Z - 2.4, a, b, 2.4, (q) => (h2(Math.floor(q.u * 1.4 + q.v), Math.floor(q.v * 0.8)) % 9 ? '#e8ece6' : '#d2dad2'), { soft: 0.6, gloss: true });
    // the syrups at the back, each with its animal
    ANIMALS.forEach(([fur, chin], n) => {
      const i = 5 + n * 9;
      k.turn(i, 3.6, [[Z, 2.4], [Z + 0.8, 2.6], [Z + 10, 2.6], [Z + 13, 1.1], [Z + 16, 1.1]], '#a8743c', { gloss: true });
      k.tube(i, 3.6, Z + 15.6, 0.9, 2.2, '#d8b47c');
      k.box(i - 1.9, 6, Z + 2.4, 3.8, 0.4, 7, (q) => {
        const [x, y] = [q.u - 1.9, (q.v - 3) / ZS];
        if (Math.hypot(Math.abs(x) - 0.55, y - 0.2) < 0.26) return INK;
        return Math.hypot(x, (y - 0.1) * 1.1) < 1.35 ? (y < -0.35 ? chin : fur) : Math.hypot(Math.abs(x) - 1.1, y - 1.2) < 0.55 ? fur : '#fffaf0';
      });
    });
    // the round one, the tall one, the tiny one: nothing written on them, nothing in them
    const glass = (i: number, j: number, prof: [number, number][]) => {
      k.tube(i, j, Z, prof[0][1], 0.8, '#d8eef2');
      k.turn(i, j, prof.map(([z, r]) => [Z + z, r] as [number, number]), (q) => (q.v > 0.93 || q.v < 0.07 ? '#4f8496' : '#9ccfdc'), { alpha: 0.72, gloss: true });
    };
    glass(9, 11.4, [[0, 2.6], [2, 4.1], [6, 4.3], [10, 2.9], [13, 2.4], [14, 2.9]]);
    glass(20, 11.6, [[0, 2.2], [1, 2.4], [20, 2.4], [21, 2.8]]);
    glass(29, 12, [[0, 1.4], [1, 1.7], [6, 1.7], [7, 2]]);
    if (it.p.ready) {
      flask(k, 37.4, 11.6, Z, 1.8, 11, '#9cc4a4', '#fffaf0');
      k.path([[37.4, 11.6, Z + 8], [38.8, 13, Z + 8], [39.6, 13.8, Z + 6]], 0.14, RED);
      k.box(38.8, 13.2, Z + 3.4, 1.8, 0.3, 3, OLD_PAPER);
    }
    if (it.p.done) k.box(35, 9.4, Z, 6, 4, 0.5, (q) => (q.f ? '#d8c89c' : q.u > 0.7 && q.u < 5.3 && q.v > 0.6 && (q.v * 1.2) % 1 < 0.4 ? '#7a6a54' : PAPER));
    // a spoon and a funnel
    k.rod([30, 6.6, Z + 0.5], [35, 7.8, Z + 0.5], 0.28, STEEL);
    k.ell(36, 8, Z + 0.6, 1.4, 0.9, 0.8, '#dfe5ea', { gloss: true });
    k.turn(43, 11, [[Z, 0.5], [Z + 4, 0.6], [Z + 9, 2.4]], COPPER, { gloss: true });
  });
}

/** The prescription on its cork board: a page full of ants. `clear`: the pharmacist's glasses hang before it. */
function scripStand(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const clear = !!it.p.clear;
  return prop(a, b, (k) => {
    for (const j of [1.4, b - 1.4]) k.rod([m - 3.4, j, 0.4], [m, j, 40], 0.5, OAK_DARK);
    k.rod([m + 3.6, 1.6, 0.4], [m, 2.4, 36], 0.5, OAK);
    k.rod([m + 3.6, b - 1.6, 0.4], [m, b - 2.4, 36], 0.5, OAK);
    k.box(m - 0.6, 0.6, 15, 1.2, b - 1.2, 25, (q) => {
      if (q.f !== 1) return OAK_DARK;
      const [u, v] = [q.u, q.v];
      if (u < 0.7 || u > b - 1.9 || v < 1.5 || v > 23.5) return OAK;
      // the paper, with a corner that carries a note
      const [x, y] = [u - 1.6, v - 3];
      if (x > 6.2 && x < 9.6 && y > 0 && y < 5.4) return Math.hypot(x - 7.9, (y - 4.6) / ZS) < 0.36 ? RED : y % 1.8 < 0.7 && x > 6.8 && x < 9 && y < 3.8 ? '#8a7a4a' : '#ffe48a';
      if (x < 0 || x > 9 || y < 1 || y > 19) return h2(Math.floor(u * 3), Math.floor(v)) % 5 ? '#c49a62' : '#b08650';
      if (Math.hypot(x - 1.7, (y - 16.6) / ZS) < 0.8) return '#3a4a6a';
      if (clear) return x > 0.9 && x < 8.2 && y > 2 && y < 15 && Math.floor(y) % 3 === 0 && Math.floor(x * 2.2) % 5 ? INK : '#fff6d8';
      // ants on a walk
      return x > 0.6 && x < 8.4 && y > 2 && y < 15.4 && Math.abs(((y - 2.2) % 2.7) - 1.1 - Math.sin(x * 4 + y) * 0.7) < 0.42 ? '#5a4c3c' : OLD_PAPER;
    });
    if (clear) {
      for (const e of [-1, 1]) k.wheel('i', m + 1.4, n + e * 2.1, 28, 1.9, 0.4, (q) => (q.f || Math.hypot(q.u, q.v) > 1.5 ? INK : '#dff2f8'), { gloss: true });
      k.rod([m + 1.6, n - 0.5, 28.6], [m + 1.6, n + 0.5, 28.6], 0.2, INK);
      k.wire([m + 0.8, n, 40], [m + 1.6, n, 29], '#c8463c', 1);
    }
  });
}

/** A brass bell on a post of its own. */
function bellPost(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  return prop(a, b, (k) => {
    k.turn(m, n, [[0, 4], [1.6, 3.8], [3, 1.6], [6, 1.2], [14, 1.4], [16, 2.6]], wood(OAK_DARK, 'i'));
    k.tube(m, n, 16, 4.8, 1.8, '#e8ece6', { gloss: true });
    k.tube(m, n, 17.8, 3.2, 0.9, '#3f3a34');
    k.turn(m, n, [[18.7, 2.9], [20, 2.8], [22.6, 1.9], [24, 0.6]], BRASS, { gloss: true });
    k.ell(m, n, 25, 0.6, 0.6, 1.3, '#f4d88a', { gloss: true });
  });
}

/** The bench for waiting: heel marks low on its front, and a small house in pencil on the seat. It looks at +i. */
function heelBench(it: IsoItem): KitSprite {
  const { a, b } = it;
  const Z = 11;
  return prop(a, b, (k) => {
    k.box(0, 0, Z, 1.8, b, 15, (q) => (q.f === 1 && (q.v > 12.6 || q.u % 7.33 < 0.7) ? OAK_DARK : wood('#a8784a', 'j')(q)), { soft: 0.5 });
    k.box(1.6, 1, 0, a - 3.6, b - 2, Z - 2, (q) => {
      if (q.f !== 1) return OAK_DARK;
      // where two small heels have knocked for a long time
      for (let h = 0; h < 7; h++) { const [x, y] = [27.4 + (h % 4) * 1.7, 4.6 + (h2(h, 28) % 4) * 0.8]; if (Math.hypot(q.u - x, (q.v - y) / ZS) < 0.55) return '#d8b480'; }
      return q.u % 8.4 < 0.5 ? '#4a3018' : wood('#8a5f38', 'j')(q);
    }, { soft: 0.3 });
    k.box(0.6, 0, Z - 2, a - 0.8, b, 2.4, (q) => {
      if (q.f) return OAK_DARK;
      // a house with a roof and a door, as wide as a hand
      const [x, y] = [q.v - 20.6, q.u - 6.6];
      const walls = Math.abs(x) < 2.3 && y > -0.3 && y < 3 && (Math.abs(Math.abs(x) - 2) < 0.3 || y > 2.6 || y < 0.1);
      const roof = y < 0 && y > -2.5 && Math.abs(Math.abs(x) - (y + 2.5) * 1.1) < 0.34;
      const gate = Math.abs(x) < 0.6 && y > 1.2 && y < 3 && (Math.abs(x) > 0.3 || y < 1.6);
      return walls || roof || gate ? '#4a4a50' : wood('#b98a56', 'j', 5)(q);
    }, { soft: 0.5 });
    for (const j of [0.4, b - 2]) k.box(1, j, Z + 0.4, a - 3.4, 1.6, 6, wood(OAK, 'i'), { soft: 0.4 });
  });
}

/** Three leeches in a jar, retired: they have a small armchair in there. */
function leechJar(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const Z = 15;
  return prop(a, b, (k, f) => {
    for (const [i, j] of [[2, 2], [a - 2, 2], [2, b - 2], [a - 2, b - 2]]) leg(k, i, j, Z - 2);
    k.box(0, 0, Z - 2, a, b, 2, wood('#a8784a', 'i'), { soft: 0.4 });
    k.tube(m, n, Z, 4.6, 1, '#d8eef2');
    k.tube(m, n, Z + 1, 4.4, 14, WATER, { alpha: 0.4 });
    const leech = (i: number, j: number, z: number, h: number, t: number) => {
      const s = Math.sin(f * 1.57 + t) * 0.5;
      k.path([[i, j, z], [i + s, j - s, z + h * 0.4], [i - s * 0.6, j + s * 0.6, z + h * 0.8], [i + s * 0.4, j - s * 0.4, z + h]], 0.75, '#4a3a3e', );
      k.dot(i + s * 0.4 + 0.5, j - s * 0.4 + 0.5, z + h, 1, 1, '#fff6d8');
    };
    leech(m - 1.8, n + 1.8, Z + 2, 8, 0);
    leech(m + 2.4, n - 1, Z + 3, 9, 2);
    // the oldest one sits
    k.box(m - 0.6, n - 0.4, Z + 1.4, 3, 3, 1.8, RED, { soft: 0.5 });
    k.box(m - 0.8, n - 0.6, Z + 1.4, 0.9, 3.4, 5, '#a83a32', { soft: 0.4 });
    leech(m + 1.4, n + 1.4, Z + 3.4, 5, 4);
    k.turn(m, n, [[Z, 4.8], [Z + 17, 4.8], [Z + 19, 3.8], [Z + 21, 4]], (q) => (q.v > 0.95 ? '#ffffff' : '#d8eef2'), { alpha: 0.28, gloss: true });
    k.tube(m, n, Z + 21, 4.2, 1.8, (q) => (q.f ? OLD_PAPER : '#f0e4c4'));
    k.path([0, 1, 2, 3, 4, 5, 6].map((c): V3 => [m + Math.cos(c - 0.6) * 4.3, n + Math.sin(c - 0.6) * 4.3, Z + 21]), 0.22, RED);
  }, 4, 1.4);
}

/** A scale for people, with a large round dial and only one word on it. */
function weighScale(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  return prop(a, b, (k, f) => {
    k.box(0, 0, 0, a, b, 3, (q) => (q.f ? '#4f6a5a' : q.u < 0.8 || q.v < 0.8 || q.u > a - 0.8 || q.v > b - 0.8 ? BRASS : (Math.floor(q.u * 1.4) + Math.floor(q.v * 1.4)) % 2 ? '#3f3f44' : '#55555c'), { soft: 0.6 });
    // where the feet go
    for (const e of [-1, 1]) k.ell(m + e * 2.4, b - 5, 3.1, 1.4, 2.8, 0.5, '#8a8a90');
    k.box(m - 2, 1, 3, 4, 3, 33, (q) => (q.f === 2 && Math.abs(q.u - 2) < 0.6 ? BRASS : '#5f8270'), { soft: 0.6 });
    k.wheel('j', m, 1.6, 45, 5.4, 3, (q) => {
      if (q.f) return BRASS;
      const d = Math.hypot(q.u, q.v);
      if (d > 4.7) return BRASS;
      // the only word, and the needle that points at it
      if (q.v > 1.7 && q.v < 3 && Math.abs(q.u) < 1.8) return Math.abs(q.v - 2.35) < 0.4 && Math.floor((q.u + 2) * 2.4) % 3 ? RED : '#ffe9a0';
      const t = Math.PI / 2 + [0.24, 0, -0.16, 0][f];
      const s = q.u * Math.cos(t) + q.v * Math.sin(t);
      return d < 0.6 || (s > 0 && s < 3.4 && Math.abs(q.u * Math.sin(t) - q.v * Math.cos(t)) < 0.2) ? INK : '#fffaf0';
    }, { gloss: true });
  }, 4, 1.6);
}

/** The still: a copper belly over a small fire, a very long nose, a barrel, and one drop that cannot decide. */
function stillKettle(it: IsoItem): KitSprite {
  const { b } = it;
  const n = b / 2;
  return prop(it.a, b, (k, f) => {
    const [m, c] = [9, COPPER];
    k.tube(m, n, 0, 7, 8, (q) => {
      if (!q.f) return '#4a4440';
      const w = Math.floor(q.u * 22);
      return q.i - m + (q.j - n) > 8.6 && q.v > 0.14 && q.v < 0.76 ? (h2(Math.floor(q.u * 60), Math.floor(q.v * 8) + f * 5) % 3 ? '!#ff9a3c' : '!#ffd86a') : (q.v * 3) % 1 < 0.14 || (w % 2 && (q.u * 22) % 1 < 0.12) ? '#6a4a3a' : '#a8684c';
    });
    k.turn(m, n, [[8, 6.2], [11, 7.6], [18, 7.4], [24, 4.6], [27, 2.6], [30, 2.4]], (q) => (Math.abs(q.z - 18) < 0.8 ? shade(c, 0.7) : c), { gloss: true });
    k.ell(m, n, 33, 3.4, 3.4, 5.4, c, { gloss: true });
    k.path([[m, n, 37], [m + 2, n, 42], [m + 6, n, 43], [m + 13, n, 36], [m + 17, n, 27]], 1.1, shade(c, 1.08));
    // the cooling barrel and its tap
    k.tube(25, n, 0, 6, 26, (q) => (q.f ? (Math.abs(q.v - 0.2) < 0.06 || Math.abs(q.v - 0.76) < 0.06 ? STEEL : Math.floor(q.u * 26) !== Math.floor(q.u * 26 - 0.14) ? shade(OAK, 0.6) : OAK) : Math.hypot(q.i - 25, q.j - n) > 5.2 ? OAK : '#9ccad8'));
    k.rod([25, n + 5.6, 8], [25, n + 8.4, 8], 0.5, BRASS);
    k.ell(25, n + 8.4, [6, 5.8, 5.4, 5.8][f], 0.5, 0.5, [1.3, 1.5, 1.9, 1.5][f], '!#cdeefa', { gloss: true });
    k.tube(25, n + 8.4, 0, 1.4, 2.6, '#d8eef2', { alpha: 0.7 });
  }, 4, 3);
}

/** The shelf of the cures; the smallest bottle shines. It stands against a NE wall. */
function cureShelf(it: IsoItem): KitSprite {
  const { a, b } = it;
  const COL = ['#7a4a22', '#3f7a5a', '#4a6f9a', '#8a3f4a', '#6a5a8a', '#c8a04a'];
  return prop(a, b, (k, f) => {
    k.box(0, 0, 0, a, 1.4, 48, wood(OAK_DARK, 'i'));
    for (const i of [0, a - 1.4]) k.box(i, 0, 0, 1.4, b, 48, wood(OAK, 'j'), { soft: 0.3 });
    for (let r = 0; r < 4; r++) {
      const z = 2 + r * 14;
      k.box(1.2, 1, z - 1.6, a - 2.4, b - 1.4, 1.6, wood('#b08050', 'i'), { soft: 0.2 });
      if (r === 3) continue;
      for (let n = 0; n < 6; n++) {
        const s = h2(n + 5, r * 3 + 28);
        const i = 4.4 + n * 5;
        if (r === 1 && n === 3) {
          // courage: small, and quite sure of itself
          flask(k, i, 7.8, z, 1.1, 5.4, '!#ffd23c', '#fffaf0');
          if (f) for (let t = 0; t < 5; t++) k.wire([i + Math.cos(t * 0.75) * 1.8, 8 - Math.cos(t * 0.75) * 1.8, z + 4 + Math.sin(t * 0.75) * 5], [i + Math.cos(t * 0.75) * 2.6, 8 - Math.cos(t * 0.75) * 2.6, z + 4 + Math.sin(t * 0.75) * 7.4], '!#ffe27a', 1);
          continue;
        }
        if (s % 5) flask(k, i, 7.2, z, 1.5 + (s % 3) * 0.28, 8 + ((s >>> 3) % 4), COL[(s >>> 6) % 6]);
        else k.turn(i, 7.2, [[z, 1.7], [z + 5, 1.9], [z + 6, 1.4], [z + 7, 1.8], [z + 8, 0.4]], '#e8e4da', { gloss: true });
      }
    }
  }, 2, 1);
}

/** The desk with the measuring book: stains of one size, a ruler that smells of syrup, a spoon. It looks at +j. */
function measureDesk(it: IsoItem): KitSprite {
  const { a, b } = it;
  const Z = 16;
  return prop(a, b, (k) => {
    for (const i of [1, a - 9]) k.box(i, 1.4, 0, 8, b - 2.8, Z - 2, (q) => (q.f === 2 && (q.v % 4.6 < 0.7 || q.u < 0.6 || q.u > 7.4) ? shade(OAK, 0.6) : q.f === 2 && Math.abs(q.u - 4) < 0.7 && q.v % 4.6 > 2 && q.v % 4.6 < 3.2 ? BRASS : wood(OAK, 'i', 5)(q)), { soft: 0.4 });
    k.box(0, 0, Z - 2, a, b, 2, wood('#b58a56', 'i', 4), { soft: 0.4 });
    const page = (n: number) => (q: Hit) => {
      if (q.f) return '#e0d4b8';
      for (const [x, y] of [[1.6, 5.4], [4.4, 2.2], [3.4, 6.4]]) if (Math.hypot(q.u - x - n * 0.6, q.v - y) < 0.72) return '#c88a4a';
      return q.u > 0.8 && q.u < 5.2 && (q.v * 1.1) % 1 < 0.36 && q.v > 0.8 && q.v < 6.6 ? '#7a6a5a' : PAPER;
    };
    k.box(7.6, 2.8, Z, 13, 8.4, 0.8, '#5a3a2a', { soft: 0.2 });
    [8, 14.2].forEach((i, n) => k.box(i, 3.2, Z + 0.8, 6, 7.6, 1.6, page(n), { soft: 0.3 }));
    // the ruler, brown at one end
    k.box(8, 12.2, Z, 13, 1.2, 0.5, (q) => (q.u < 4 ? '#8a4a1e' : !q.f && q.u % 1 < 0.24 && q.v < 0.7 ? INK : '#e8c87a'));
    // a spoon, a jar of ink, a candle that is out
    k.rod([22.6, 11.6, Z + 0.5], [24.6, 7.4, Z + 0.5], 0.28, STEEL);
    k.ell(25, 6.4, Z + 0.6, 0.9, 1.3, 0.8, '#dfe5ea', { gloss: true });
    flask(k, 3.6, 4, Z, 1.7, 8, '#3a4a7a');
    k.tube(27, 3.6, Z, 1.6, 1, BRASS, { gloss: true });
    k.tube(27, 3.6, Z + 1, 0.7, 7, '#f4ead0');
    k.rod([27, 3.6, Z + 8], [27, 3.6, Z + 9.4], 0.14, INK);
  });
}

/** A microscope on a small table, and what looks out of it. */
function lensTable(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const Z = 14;
  return prop(a, b, (k, f) => {
    for (const [i, j] of [[2, 2], [a - 2, 2], [2, b - 2], [a - 2, b - 2]]) leg(k, i, j, Z - 2);
    k.box(0, 0, Z - 2, a, b, 2, wood('#a8784a', 'j'), { soft: 0.4 });
    k.box(m - 3.4, n - 3, Z, 6.8, 6, 1.4, '#3f4248', { soft: 0.6 });
    k.path([[m - 2.4, n - 1.6, Z + 1], [m - 3.4, n - 2.4, Z + 9], [m - 2, n - 1.6, Z + 16]], 0.8, BRASS);
    k.box(m - 2, n - 1.8, Z + 6, 4.6, 4.2, 1, '#55585e', { soft: 0.3 });
    k.box(m - 0.6, n - 0.4, Z + 7, 2, 1.6, 0.3, '#cfeaf0');
    // the tube, and the little eye that blinks under it
    k.rod([m + 0.4, n + 0.4, Z + 10], [m - 1.6, n - 1, Z + 22], 1.1, BRASS, 1.3);
    k.rod([m - 1.6, n - 1, Z + 22], [m - 2, n - 1.3, Z + 25], 1.6, '#2f3036');
    k.rod([m + 0.6, n + 0.6, Z + 8.4], [m + 0.4, n + 0.4, Z + 10], 0.6, STEEL);
    if (f < 3) { k.dot(m + 1.8, n + 1.6, Z + 8, 3, 2, '#ffffff'); k.dot(m + 1.8, n + 1.6, Z + 8, 1, 2, INK); }
    // a stack of glass plates
    for (let s = 0; s < 3; s++) k.box(a - 4.4, b - 4 + s * 0.2, Z + s * 0.7, 3, 2, 0.5, s % 2 ? '#cfeaf0' : '#a8d0da');
  }, 4, 1.2);
}

/** The stone mortar, as high as a child, and its pestle. */
function bigMortar(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const stone = grit('#b4b0a4', 0.1, 1.4);
  return prop(a, b, (k) => {
    k.turn(m, n, [[0, 4.4], [2.4, 4.2], [4, 2.8], [6, 3], [10, 5.4], [18, 6.6], [21, 6.8]], (q) => (Math.abs(q.z - 17) < 0.8 ? '#8a867a' : stone(q)));
    k.tube(m, n, 20.4, 6.8, 0.8, (q) => (Math.hypot(q.u, q.v) > 5.4 ? '#c8c4b8' : '#6a6a4a'));
    k.rod([m - 1, n - 0.6, 20], [m + 3.4, n - 3.6, 38], 1.2, '#cfcabc', 0.9);
    k.ell(m + 3.6, n - 3.8, 38.6, 1.3, 1.3, 2.4, '#dcd8cc');
    for (let c = 0; c < 6; c++) k.ell(m - 2.6 + (h2(c, 1) % 5), n + 1 + (h2(c, 4) % 4) * 0.7, 21.4, 0.8, 0.5, 0.6, c % 2 ? '#7a9a4a' : '#5a7a3a');
  });
}

/** What is painted on the herb chests; x and y from the middle of the picture, in steps. */
const HERB: Record<string, (x: number, y: number) => string | null> = {
  daisy: (x, y) => {
    const d = Math.hypot(x, y - 0.4);
    if (d < 0.85) return '#f0b428';
    if (d < 2.5 && Math.cos(Math.atan2(y - 0.4, x) * 8) > -0.35) return '#ffffff';
    return Math.abs(x) < 0.3 && y < 0 ? '#3f7a34' : null;
  },
  mint: (x, y) => {
    if (Math.abs(x) < 0.26 && y < 2.2) return '#2f6a34';
    for (const [c, s] of [[-1.8, 2], [0, 1.7], [1.6, 1.1]]) {
      const [p, q] = [Math.abs(x) - s * 0.95, y - c - Math.abs(x) * 0.42];
      if ((p / s) ** 2 + (q / 0.62) ** 2 < 1) return Math.abs(q) < 0.14 ? '#c8ecb8' : '#4aa050';
    }
    return null;
  },
  pine: (x, y) => {
    if (Math.abs(x) < 0.45 && y < -1.7) return '#6a4226';
    for (const [c, w] of [[1.2, 1.4], [-0.1, 2.1], [-1.7, 2.9]]) if (y > c && y < c + 1.7 && Math.abs(x) < w * (1 - (y - c) / 1.9)) return y < c + 0.26 ? '#174a2c' : '#1f6a3c';
    return null;
  },
  poppy: (x, y) => {
    const d = Math.hypot(x, y - 0.8);
    if (d < 0.75) return '#1c1c20';
    for (const [p, q] of [[-1.1, 1.3], [1.1, 1.3], [-0.9, 0], [0.9, 0]]) if (Math.hypot(x - p, y - q) < 1.3) return '#d83a2c';
    return Math.abs(x - Math.sin(y) * 0.3) < 0.26 && y < 0 ? '#3f7a34' : null;
  },
  lavender: (x, y) => {
    for (const s of [-1.9, 0, 1.9]) {
      const top = s ? 1.6 : 2.4;
      const w = x - s * (1 + y * 0.1);
      if (y < top && y > top - 2.7 && Math.abs(w) < 0.62 - ((top - y) % 0.8) * 0.36) return '#7a52b8';
      if (Math.abs(w) < 0.2 && y <= top - 2.7) return '#4a7a44';
    }
    return null;
  },
};
const HERB_LEAF: Record<string, string> = { daisy: '#e8dcb0', mint: '#6a9a5a', pine: '#3a6a44', poppy: '#b85a44', lavender: '#8a72a8' };

/** A chest of dry herbs with its herb painted on two sides. `open`: its lid is up, and the herbs show where something lay. */
function herbChest(it: IsoItem): KitSprite {
  const { a, b } = it;
  const herb = String(it.p.herb ?? 'daisy');
  const open = !!it.p.open;
  const H = 16;
  const side = (q: Hit) => {
    if (!q.f) return OAK_DARK;
    const [x, y] = [q.u - a / 2, (q.v - H / 2) / ZS];
    if (Math.abs(x) < 4.6 && Math.abs(y) < 2.85) return Math.abs(x) > 4.2 || Math.abs(y) > 2.6 ? OAK_DARK : HERB[herb](x, y) ?? '#a9cbd4';
    return q.u < 1.2 || q.u > a - 1.2 ? BRASS : wood('#a87c4a', 'i')(q);
  };
  const lidSide = (q: Hit) => (q.f && (q.u < 1.2 || q.u > a - 1.2) ? BRASS : wood('#8f6438', 'i')(q));
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, H, side, { soft: 0.2 });
    if (!open) {
      k.box(-0.2, -0.2, H, a + 0.4, b + 0.4, 3.6, lidSide, { soft: 0.7 });
      k.box(a / 2 - 1, b, H - 2.6, 2, 0.4, 4, BRASS);
      return;
    }
    // the lid leans back; the herbs with a hollow like a pair of glasses
    k.box(1, 1, H, a - 2, b - 2, 0.6, (q) => {
      const [x, y] = [(q.u - q.v) / 1.42, (q.u + q.v - a + 2) / 1.42];
      const d = Math.hypot(Math.abs(x) - 2.2, y);
      return (d > 1.2 && d < 1.9) || (Math.abs(x) < 0.6 && Math.abs(y) < 0.4) ? '#4a3a20' : shade(HERB_LEAF[herb], 0.8 + (h2(Math.floor(q.u * 3), Math.floor(q.v * 3)) % 5) * 0.08);
    });
    k.quad([0, 0.4, H], [a, 0.4, H], [a, -2.4, H + 21], [0, -2.4, H + 21], wood('#7a5430', 'i'));
    k.box(0, 0, H, a, 0.9, 1.4, OAK_DARK);
  });
}

/** Bunches of herbs on a beam, their heads down, each with a label. */
function herbRack(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = b / 2;
  const TOP = 56;
  const KIND = ['#7a9a4a', '#b89a4a', '#8a6aa8', '#5a8a5a', '#b86a4a', '#9aa85a'];
  return prop(a, b, (k) => {
    for (const i of [1.4, a - 1.4]) {
      k.rod([i, 0.6, 0], [i, n, 16], 0.6, OAK_DARK);
      k.rod([i, b - 0.6, 0], [i, n, 16], 0.6, OAK_DARK);
      k.rod([i, n, 4], [i, n, TOP], 0.8, OAK);
    }
    k.rod([0, n, TOP - 1], [a, n, TOP - 1], 0.9, wood('#8a5f38', 'i'));
    KIND.forEach((c, h) => {
      const i = 5.4 + h * 6.7;
      const big = h === 3 ? 1.5 : 1 + (h2(h, 6) % 3) * 0.12;
      k.wire([i, n, TOP - 1], [i, n, TOP - 7], '#d8c08a', 1);
      // stalks on top, a wide head below
      k.turn(i, n, [[TOP - 14, 0.9], [TOP - 9, 0.5], [TOP - 6, 1.1]], '#8a8a4a');
      k.skin(26, 8, (u, v): V3 => { const w = u * TAU; const r = (0.7 + Math.sin(Math.min(1, v * 1.15) * Math.PI) * 2.1) * big * (1 + 0.16 * Math.sin(w * 7 + v * 9)); return [i + Math.cos(w) * r, n + Math.sin(w) * r, TOP - 13 - v * 13 * big]; }, (q) => shade(c, 0.78 + (h2(Math.floor(q.u * 26), Math.floor(q.v * 12)) % 6) * 0.08));
      k.wire([i, n + 0.8, TOP - 10], [i + 0.8, n + 2.6, TOP - 13], '#c8463c', 1);
      k.box(i, n + 2.6, TOP - 19, 2.4, 0.3, 5, (q) => (q.f === 2 && q.v > 1.6 && q.v < 3.4 && q.u > 0.4 && q.u < 2 ? '#6a5a44' : PAPER));
    });
  });
}

/** A press for leaves: two screws, and a clover that looks out between the papers. */
function leafPress(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 11, (q) => (q.f && (q.u < 1.2 || q.u > (q.f === 2 ? a : b) - 1.2 || q.v < 1.6 || q.v > 9.4) ? OAK_DARK : wood(OAK, 'i')(q)), { soft: 0.4 });
    k.box(1, 1, 11, a - 2, b - 2, 2.4, wood('#c09058', 'i'), { soft: 0.4 });
    for (let p = 0; p < 4; p++) k.box(2 + (p % 2) * 0.3, 1.8 + (p % 3) * 0.2, 13.4 + p, a - 4, b - 3.6, 1, p % 2 ? '#d8ccb0' : PAPER);
    // four small leaves over the edge of the paper
    for (const [x, y] of [[-0.9, 0], [0.9, 0], [0, -0.9], [0, 0.9]]) k.ell(m + 2 + x, b - 1.4 + y * 0.6, 17.2 + y * 1.4, 0.9, 0.5, 1.4, '#3f9a4a');
    k.box(1, 1, 17.6, a - 2, b - 2, 2.6, wood('#b07f48', 'i'), { soft: 0.4 });
    for (const i of [3, a - 3]) {
      k.tube(i, n, 13, 0.6, 15, (q) => (q.f && (q.v * 12) % 1 < 0.4 ? '#6a6e74' : STEEL));
      k.tube(i, n, 20.2, 1.3, 1.6, BRASS, { gloss: true });
    }
    k.box(1.6, n - 1.2, 28, a - 3.2, 2.4, 2.4, wood(OAK_DARK, 'i'), { soft: 0.6 });
    k.rod([m, n - 5, 31.6], [m, n + 5, 31.6], 0.6, OAK);
    k.tube(m, n, 30, 1.4, 2.4, BRASS, { gloss: true });
  });
}

/** A sack of catnip, and a mouse asleep on it that cannot read. */
function catnipSack(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const FUR = '#a89a90';
  return prop(a, b, (k, f) => {
    k.skin(40, 14, (u, v): V3 => { const w = u * TAU; const r = (v < 0.12 ? v / 0.12 : 1) * (6.6 - Math.abs(v - 0.5) * 1.4) * (1 + 0.04 * Math.sin(w * 5)); return [m + Math.cos(w) * r, n + Math.sin(w) * r, 20 * (1 - v) + (v < 0.12 ? 0.6 : 0)]; }, (q) => {
      const [x, y] = [(q.i - m - (q.j - n)) / 1.42, (q.z - 9) / ZS];
      const front = q.i - m + (q.j - n) > 0;
      // a cat's head, for everybody who knows cats
      if (front && (Math.hypot(x, y) < 1.7 || (y > 0.8 && y < 2.4 && Math.abs(Math.abs(x) - 1.15) < (2.5 - y) * 0.42))) return Math.abs(Math.abs(x) - 0.65) < 0.26 && Math.abs(y - 0.25) < 0.3 ? '#d8c494' : '#4a3a2c';
      return (Math.floor(q.u * 90) + Math.floor(q.v * 20)) % 2 ? '#cdb482' : '#bfa572';
    });
    // the sack's neck beside the sleeper
    k.turn(m - 3, n - 3, [[18, 2.6], [21, 1.2], [24, 2]], '#bfa572');
    k.tube(m - 3, n - 3, 20.6, 1.4, 1, RED);
    const g = f * 0.3;
    k.ell(m + 1.6, n + 1.6, 23, 3.2, 2.8, 3.4 + g, FUR);
    k.ell(m + 3.4, n + 3.6, 22, 1.7, 1.7, 2.4, shade(FUR, 1.08));
    for (const [i, j] of [[m + 2, n + 4], [m + 3.9, n + 2.2]]) k.ell(i, j, 24.6, 0.9, 0.9, 1.9, '#d8a8a0');
    k.dot(m + 5, n + 5.2, 21.6, 2, 1, '#e88a8a');
    for (const [i, j] of [[m + 3.8, n + 5.2], [m + 5, n + 4]]) k.dot(i, j, 23, 2, 1, INK);
    k.path([[m - 0.6, n + 2.6, 22], [m - 1.8, n + 4.6, 21], [m - 0.4, n + 6.4, 17], [m + 0.6, n + 7, 13]], 0.3, '#d8a8a0');
  }, 2, 1);
}

/** Lamp 28 on a low table, a medicine label round its neck. */
function doseLamp(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const lit = !!it.p.lit;
  return prop(a, b, (k, f) => {
    for (const [i, j] of [[2.4, 2.4], [a - 2.4, 2.4], [2.4, b - 2.4], [a - 2.4, b - 2.4]]) leg(k, i, j, 9);
    k.box(0.6, 0.6, 9, a - 1.2, b - 1.2, 2, wood('#a8784a', 'i'), { soft: 0.6 });
    k.tube(m, n, 11, 5, 0.6, (q) => (q.f ? '#e8dcc0' : Math.floor((Math.atan2(q.v, q.u) / TAU + 1) * 18) % 2 || Math.hypot(q.u, q.v) < 4.2 ? PAPER : '#d8c8a8'));
    const z = 11.6;
    k.turn(m, n, [[z, 2.8], [z + 1.2, 2.6], [z + 2, 1], [z + 3, 2.6], [z + 6, 3], [z + 8, 1.6]], '#5a9a8a', { gloss: true });
    k.tube(m, n, z + 7.6, 1.8, 1.2, BRASS, { gloss: true });
    if (lit) {
      k.ell(m, n, z + 13.4 + f * 0.5, 1.2, 1.2, 4.4 + f * 0.8, '!#ffb33c');
      k.ell(m + 0.2, n + 0.2, z + 12.4, 0.65, 0.65, 2.6, '!#fff6d0');
    } else k.box(m - 0.3, n - 0.3, z + 8, 0.6, 0.6, 3, PAPER);
    k.turn(m, n, [[z + 8, 1.7], [z + 12, 2.5], [z + 17, 1.8], [z + 22, 1.6]], '#eaf6f8', { alpha: lit ? 0.2 : 0.36 });
    // the label on its string
    k.wire([m + 1.2, n + 1.2, z + 8.4], [m + 3.4, n + 3.4, z + 5], RED, 1);
    k.quad([m + 2, n + 5, z - 0.6], [m + 5, n + 2, z - 0.6], [m + 5, n + 2, z + 5.6], [m + 2, n + 5, z + 5.6], (q) => (q.v > 0.2 && q.v < 0.8 && (q.v * 5) % 1 < 0.42 && q.u > 0.16 && q.u < 0.84 ? '#8a7a5e' : '#fff6dc'));
    if (lit) for (let c = 0; c < 6; c++) {
      const t = (c / 6) * TAU + f * 0.26;
      k.wire([m + Math.cos(t) * 5, n - Math.cos(t) * 5, z + 13 + Math.sin(t) * 13], [m + Math.cos(t) * 6.4, n - Math.cos(t) * 6.4, z + 13 + Math.sin(t) * 17], '!#ffe27a', 2);
    }
  }, lit ? 2 : 1, 2.6);
}

/** A cabinet of nine drawers; somebody behind the wall has pushed one of them out, with an envelope in it. It looks at +j. */
function pushedDrawer(it: IsoItem): KitSprite {
  const { a } = it;
  const D = 7;
  const H = 32;
  const W = a / 3;
  return prop(a, it.b, (k, f) => {
    const e = [0, 0.3, 0.7, 0.3][f];
    k.box(0, 0, 0, a, D, H, (q) => {
      if (q.f !== 2) return wood(OAK, 'i')(q);
      const [u, v] = [q.u % W, (q.v - 1.6) % 10];
      if (u < 0.6 || u > W - 0.6 || v < 0.9 || q.v < 1.6) return OAK_DARK;
      if (Math.floor(q.u / W) === 1 && Math.floor((q.v - 1.6) / 10) === 1) return HOLE;
      return Math.hypot(u - W / 2, (v - 3.4) / ZS) < 0.6 ? BRASS : Math.abs(u - W / 2) < 1.7 && v > 5.4 && v < 8.4 ? PAPER : wood('#b0804e', 'i')(q);
    }, { soft: 0.3 });
    // the drawer that came out on its own
    k.box(W + 0.7, D - 1, 13, W - 1.4, 4.6 + e, 5, (q) => (q.f === 2 && Math.hypot(q.u - (W - 1.4) / 2, (q.v - 2.4) / ZS) < 0.6 ? BRASS : q.f ? wood('#b0804e', 'i')(q) : '#3a2818'), { soft: 0.2 });
    k.quad([W + 1.3, D + 1.4 + e, 15], [W * 2 - 1.3, D + 1.4 + e, 15], [W * 2 - 1.3, D - 0.2 + e, 26], [W + 1.3, D - 0.2 + e, 26], envelope);
    // on top: jars nobody has dusted since 1952
    flask(k, 4, 3.4, H, 1.7, 9, '#4a6f9a');
    flask(k, a - 4.4, 3.4, H, 2, 8, '#7a4a22');
    k.turn(a / 2, 3.4, [[H, 2], [H + 6, 2.4], [H + 7, 1.8], [H + 8, 2.2], [H + 9.4, 0.5]], '#e8e4da', { gloss: true });
  }, 4, 1.4);
}

/** The patient's bottle, not quite full any more, and a wet spoon; a fresh drop beside the table. */
function spoonTray(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2 - 1];
  const Z = 12;
  return prop(a, b, (k, f) => {
    k.turn(m, n, [[0, 3.4], [1.4, 3], [2.2, 0.9], [Z - 2, 0.9]], OAK_DARK);
    k.tube(m, n, Z - 1.6, 5.4, 1.6, wood(OAK, 'i'), { gloss: true });
    k.tube(m, n, Z, 4.6, 0.7, (q) => (q.f || Math.hypot(q.u, q.v) > 4 ? '#c9d0d6' : '#e4eaee'), { gloss: true });
    // two spoons are missing at the top
    k.turn(m - 1.4, n - 1.4, [[Z + 0.7, 1.7], [Z + 7, 1.8]], SYRUP, { gloss: true });
    k.turn(m - 1.4, n - 1.4, [[Z + 0.7, 1.9], [Z + 9, 1.9], [Z + 11, 0.9], [Z + 13, 0.9]], '#cfe8d4', { alpha: 0.4, gloss: true });
    k.ell(m + 1, n + 0.4, Z + 1.4, 1, 1.4, 1, '#dfe5ea', { gloss: true });
    k.rod([m + 1.4, n + 1.4, Z + 1.4], [m + 3, n + 4.4, Z + 1.2], 0.3, STEEL);
    k.dot(m + 1.2, n + 0.8, Z + 2.2, 2, 1, SYRUP);
    // the first spoon, as always
    k.ell(a - 2, b - 1.6, 0.3, 1.7, 1.2, 0.5, SYRUP, { gloss: true });
    if (f) k.dot(a - 2.2, b - 1.8, 1, 2, 1, '#f0c890');
  }, 2, 1);
}

export const CHAPTER_028_PROPS: PropSet = { pourCounter, scripStand, bellPost, heelBench, leechJar, weighScale, stillKettle, cureShelf, measureDesk, lensTable, bigMortar, herbChest, herbRack, leafPress, catnipSack, doseLamp, pushedDrawer, spoonTray };
