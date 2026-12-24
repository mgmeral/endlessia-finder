/** Props of Chapter 19, the Waiting Letter: post boxes of six countries, the postmark table, a wall of pigeonholes that is a door, sacks and parcels. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, grit, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, STEEL, glint, prop, type PropSet } from './kit';

const OAK = '#7a5434';
const PAPER = '#f1e8d0';
const KRAFT = '#c49a64';
const NIGHT = '#1a1614';
const MAIL = '#d9a72e';
const NAVY = '#2c4a6a';
const TAU = Math.PI * 2;

/** The small open door on the stamps of the architect, 7 by 9 dots: # frame, o light, . nothing. */
const DOOR = ['#######', '#ooo#.#', '#ooo#.#', '#ooo#.#', '#oo##.#', '#ooo#.#', '#ooo#.#', '#oooo##', '#######'];

/** The flag at the right side of a post box: raised over its top, or hanging down. `top`: the height of the box. */
function flag(k: Kit, i: number, j: number, top: number, up: boolean) {
  k.wheel('i', i + 0.3, j, top - 6, 0.8, 0.6, BRASS);
  k.rod([i + 0.5, j, top - 6], [i + 0.5, j, up ? top + 13 : top - 19], 0.3, BRASS);
  k.box(i + 0.2, j - (up ? 0.2 : 3.2), up ? top + 5 : top - 20, 0.7, up ? 5.4 : 3.6, up ? 9 : 6, up ? '#e23a2c' : '#8e2f28', { soft: 0.1 });
}

/** An old post box in one of six styles; `flag`: up or down, `open`: its door stands open. */
function postBox(it: IsoItem): KitSprite {
  const { a, b } = it;
  const v = Number(it.p.v ?? 0);
  const open = !!it.p.open;
  const up = it.p.flag === 'up';
  const [ci, cj] = [5, 5];
  /** On a round box: is this point on the part that looks at the visitor? Gives its place, -1 to 1. */
  const front = (u: number) => (((u + 0.5) % 1) - 0.625) / 0.12;
  return prop(a, b, (k) => {
    if (v === 0) {
      // a red pillar with a black foot
      k.tube(ci, cj, 0, 4.5, 4, '#222326');
      k.tube(ci, cj, 4, 4.1, 29, (q) => {
        const x = front(q.u);
        if (Math.abs(x) < 1 && q.v > 21 && q.v < 23.4) return NIGHT;
        if (Math.abs(x) < 0.8 && q.v > 7 && q.v < 18) return open ? NIGHT : Math.abs(x) > 0.66 || q.v < 7.8 || q.v > 17.2 ? '#7e1f1b' : q.v > 12 && q.v < 16 && Math.abs(x) < 0.5 ? PAPER : '#c0342b';
        return q.v % 14 < 0.7 ? '#8e2420' : '#c8382e';
      }, { gloss: true });
      k.tube(ci, cj, 33, 4.9, 2, '#a82c25');
      k.ell(ci, cj, 35, 4.6, 4.6, 4.4, '#c8382e', { gloss: true });
      return flag(k, 9, cj, 36, up);
    }
    if (v === 1) {
      // a yellow box on an iron post, with a post horn
      k.tube(ci, cj, 0, 3.4, 1.6, '#3a3f43', { r2: 2.6 });
      k.tube(ci, cj, 1.6, 0.9, 14, '#3a3f43');
      k.box(1, 1.8, 15, 8, 6.4, 18, (q) => {
        if (q.f !== 2) return MAIL;
        if (q.v > 13 && q.v < 15 && q.u > 1.4 && q.u < 6.6) return NIGHT;
        if (open && q.v > 1.4 && q.v < 11 && q.u > 0.9 && q.u < 7.1) return NIGHT;
        const [x, y] = [q.u - 3.9, (q.v - 6.4) / ZS];
        const r = Math.hypot(x, y);
        return (r > 1 && r < 1.5) || (Math.abs(y + 1.25) < 0.26 && x > -2.4 && x < 2.8) || (x > 1.7 && x < 2.6 && Math.abs(y + 1.25) < x - 1.3) ? '#4a3410' : MAIL;
      }, { soft: 0.3 });
      k.box(0.4, 1.2, 33, 9.2, 7.8, 2, '#b98a1e', { soft: 0.4 });
      return flag(k, 9, 5, 35, up);
    }
    if (v === 2) {
      // a tin tunnel on a wooden post
      k.box(4, 4, 0, 2, 2, 15, wood(OAK, 'z'));
      k.box(2.4, 2.4, 14, 5.2, 5.2, 1.4, wood(OAK, 'i'));
      const tin = '#8fa7b0';
      k.box(1.4, 0.6, 15.4, 7.2, 9, 8, (q) => (q.f === 2 ? (open && q.u > 0.7 && q.u < 6.5 && q.v > 1 ? NIGHT : shade(tin, 1.1)) : tin));
      k.wheel('j', 5, 5.1, 23.4, 3.6, 9, (q) => (q.f === 0 ? (open && Math.hypot(q.u, q.v) < 2.9 ? NIGHT : Math.hypot(q.u, q.v) > 3.2 ? shade(tin, 0.8) : shade(tin, 1.1)) : q.v % 3 < 0.3 ? shade(tin, 0.84) : tin), { gloss: true });
      if (open) k.quad([1.6, 9.6, 15.4], [8.4, 9.6, 15.4], [8, 10.9, 7], [2, 10.9, 7], shade(tin, 0.9));
      else k.ell(5, 9.8, 29.4, 0.5, 0.3, 1, BRASS);
      return flag(k, 8.6, 4.4, 31, up);
    }
    if (v === 3) {
      // a green pillar with golden rings, two mouths and a pointed roof
      k.tube(ci, cj, 0, 4.4, 3, '#1f3a2c');
      k.tube(ci, cj, 3, 3.8, 26, (q) => {
        const x = front(q.u);
        if (Math.abs(x) < 1.2 && q.v > 18 && q.v < 20.4) return Math.abs(x) < 0.12 ? '#2f6b4a' : NIGHT;
        if (Math.abs(x) < 0.9 && q.v > 4 && q.v < 15) return open ? NIGHT : Math.abs(x) > 0.74 || q.v < 5 || q.v > 14 ? '#1f4a34' : '#3a7d58';
        return q.v < 1.4 || Math.abs(q.v - 23) < 0.8 ? BRASS : '#2f6b4a';
      }, { gloss: true });
      k.turn(ci, cj, [[29, 5.2], [30, 4.9], [32, 2.8], [35, 1.3], [38, 0.7]], (q) => (Math.floor(q.u * 12) % 2 ? '#2a5e41' : '#3a7d58'));
      k.ell(ci, cj, 39.6, 0.9, 0.9, 2.2, BRASS, { gloss: true });
      return flag(k, 8.6, cj, 31, up);
    }
    if (v === 4) {
      // a small wooden house on a post, a heart in its gable
      k.box(4, 4, 0, 2, 2, 14, wood('#6b4a2e', 'z'));
      k.box(1.4, 2, 14, 7.2, 6.4, 13, (q) => {
        if (q.f === 2 && q.v > 9 && q.v < 11 && q.u > 1.2 && q.u < 6) return NIGHT;
        if (q.f === 2 && q.u > 1.6 && q.u < 5.6 && q.v < 7.6) return open ? NIGHT : q.u < 1.9 || q.u > 5.3 || q.v > 7 ? '#5b3a22' : '#3f7a86';
        return wood('#d9b98a', 'i', 0)(q);
      });
      const roof = (q: Hit) => (q.z % 2.2 < 0.5 ? '#6b3a2e' : '#9a5442');
      k.quad([5, 8.4, 38], [5, 8.4, 38], [8.6, 8.4, 27], [1.4, 8.4, 27], (q) => {
        const [x, y] = [q.i - 5, (q.z - 31) / ZS];
        return (Math.abs(x) < 0.9 && y > 0 && y < 0.7 - Math.abs(Math.abs(x) - 0.45)) || (y <= 0 && y > -1 && Math.abs(x) < 0.9 + y) ? '#b8322c' : '#d9b98a';
      });
      k.quad([0.6, 1.2, 26], [0.6, 9.2, 26], [5, 9.2, 39.4], [5, 1.2, 39.4], roof);
      k.quad([9.4, 1.2, 26], [9.4, 9.2, 26], [5, 9.2, 39.4], [5, 1.2, 39.4], roof);
      return flag(k, 8.8, 5.6, 27, up);
    }
    // a big blue box with a round back and a handle
    for (const [i, j] of [[1.2, 1.4], [7.6, 1.4], [1.2, 7.6], [7.6, 7.6]]) k.box(i, j, 0, 1.2, 1.2, 4, '#1d3a5a');
    k.box(0.8, 1, 4, 8.4, 8.2, 22, (q) => {
      if (q.f === 2 && open && q.v > 2 && q.v < 15 && q.u > 1 && q.u < 7.4) return NIGHT;
      if (q.f === 2 && q.v > 6 && q.v < 11 && q.u > 1.4 && q.u < 7) return Math.abs(q.u - 4.2 + (q.v - 8.5) * 0.6) < 0.9 ? '#e8eef2' : '#2c5a86';
      return q.v < 1 ? '#1d3a5a' : '#2f6496';
    });
    k.wheel('i', 5, 5.1, 26, 4.1, 8.4, (q) => (q.f === 0 ? '#2f6496' : '#3a74a8'), { gloss: true });
    k.box(2, 8.9, 27, 6, 0.8, 2.4, '#c9d3d8', { soft: 0.2 });
    flag(k, 9.2, 5, 34, up);
  });
}

/** An envelope that lies flat: `s` its size in steps along i, with a stamp and two lines. */
function envelope(k: Kit, i: number, j: number, z: number, s: number, c = PAPER) {
  k.box(i, j, z, s, s * 0.62, 0.5, (q) => {
    if (q.f) return shade(c, 0.8);
    const [u, v] = [q.u / s, q.v / (s * 0.62)];
    if (u > 0.76 && u < 0.92 && v > 0.12 && v < 0.42) return '#b8463c';
    return u > 0.28 && u < 0.7 && (Math.abs(v - 0.58) < 0.06 || Math.abs(v - 0.78) < 0.06) ? '#6a5c46' : c;
  });
}

/** A canvas sack that stands up, tied at the neck or with letters looking out. */
function sack(k: Kit, ci: number, cj: number, r: number, H: number, c: string, full: boolean) {
  const cloth = (q: Hit) => (Math.abs(q.z - H * 0.42) < 2.4 ? NAVY : shade(c, h2(Math.floor((q.i - q.j) * 3), Math.floor(q.z), 7) % 6 ? 1 : 0.94));
  if (full) {
    k.turn(ci, cj, [[0, r * 0.9], [H * 0.3, r], [H * 0.7, r * 0.96], [H * 0.9, r * 0.92], [H * 0.94, r * 1.04]], cloth, { nu: 36 });
    k.ell(ci, cj, H * 0.86, r * 0.84, r * 0.84, 3, '#5a4c38');
    for (let n = 0; n < 6; n++) {
      const [i, j] = [ci - r * 0.5 + (n % 3) * r * 0.5, cj - r * 0.4 + Math.floor(n / 3) * r * 0.7];
      k.quad([i - 1.4, j + 0.4, H * 0.8], [i + 1.6, j + 0.2, H * 0.8], [i + 1.9, j - 0.2, H * 0.8 + 8 + (n % 3)], [i - 1.1, j, H * 0.8 + 9 + (n % 3)], (q) => (q.u > 0.7 && q.v > 0.62 && q.v < 0.9 ? ['#b8463c', '#3f7a86', '#5d8a4b'][n % 3] : [PAPER, '#e3d2ae', '#cfe0e4'][n % 3]));
    }
    return;
  }
  k.turn(ci, cj, [[0, r * 0.88], [H * 0.28, r], [H * 0.62, r * 0.9], [H * 0.8, r * 0.44], [H * 0.84, r * 0.32], [H * 0.92, r * 0.5], [H, r * 0.7]], cloth, { nu: 36 });
  k.tube(ci, cj, H * 0.8, r * 0.44, 1.6, '#a83a30');
  k.box(ci + r * 0.62, cj + r * 0.5, H * 0.62, 1.8, 0.3, 4, '#e8d9a8');
}

/** Three sacks of mail: one open, one tied, and one that lies there with a hollow in it. */
const postSacks = (it: IsoItem): KitSprite =>
  prop(it.a, it.b, (k) => {
    sack(k, 5, 5, 4.3, 25, '#d9ccac', true);
    sack(k, 14, 4.6, 4.1, 27, '#cbbd9a', false);
    k.ell(11, 11.4, 4.4, 8.4, 3.8, 4.8, (q) => (Math.abs(q.i - 12) < 1.4 ? NAVY : grit('#e0d4b6', 0.06)(q)));
    k.ell(4, 11.8, 7.6, 3.4, 2.6, 2, '#efe5cb');
    k.ell(19.6, 11.4, 4, 1.4, 1.8, 3, '#cfc29f');
  });

/** Parcels in brown paper, tied with string. */
function parcelPile(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    const parcel = (i: number, j: number, z: number, w: number, d: number, h: number, c: string, n: number) =>
      k.box(i, j, z, w, d, h, (q) => {
        const [x, y, X, Y] = q.f === 0 ? [q.u, q.v, w, d] : q.f === 1 ? [q.u, q.v / ZS, d, h / ZS] : [q.u, q.v / ZS, w, h / ZS];
        if (Math.abs(x - X * 0.42) < 0.22 || Math.abs(y - Y * 0.5) < 0.2) return '#f0e4c4';
        if (q.f === 2 && x > X * 0.52 && x < X * 0.92 && y > Y * 0.58 && y < Y * 0.9) return n % 2 ? PAPER : '#e8c9b8';
        if (q.f === 2 && n === 0 && x > X * 0.1 && x < X * 0.3 && y > Y * 0.1 && y < Y * 0.42) return '#b8322c';
        return h2(Math.floor(q.i * 2), Math.floor(q.j * 2 + q.z), n) % 9 ? c : shade(c, 0.94);
      });
    parcel(1, 1, 0, 14, 12, 13, KRAFT, 0);
    parcel(16, 2, 0, 7, 8, 17, '#b0864f', 1);
    parcel(2, 2, 13, 9, 8, 10, '#d2ac76', 2);
    parcel(11.4, 4, 13, 4, 6, 5, '#a87b48', 3);
    parcel(3, 3, 23, 6, 5, 6, KRAFT, 1);
    // a round one, for a hat
    k.tube(19.6, 12.2, 0, 3.3, 7, (q) => (q.f && Math.abs(q.v - 5.4) < 0.4 ? '#8a5c36' : '#c9786a'));
    k.path([[17, 13.4, 7.3], [19.6, 12.2, 7.6], [22, 11, 7.3]], 0.2, '#f0e4c4');
  });
}

/** A yellow handcart with two wheels, full of letters. */
function mailCart(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    const wheel = (j: number) => {
      k.wheel('j', 19, j, 10, 4, 0.9, (q) => {
        const r = Math.hypot(q.u, q.v);
        const t = ((Math.atan2(q.v, q.u) / TAU) * 10 + 10) % 1;
        return q.f || r > 3.3 ? '#3a2a1e' : r < 0.9 ? BRASS : t < 0.24 ? '#a8763a' : null;
      });
    };
    wheel(1.4);
    k.rod([19, 1, 10], [19, b - 1, 10], 0.4, STEEL);
    k.box(8, 2.6, 10, 22, b - 5.2, 12, (q) => {
      if (!q.f) return q.u > 1 && q.u < 21 && q.v > 1 && q.v < b - 6.2 ? '#6b4a1e' : '#b98a1e';
      if (q.v > 10.4 || q.v < 1.4) return '#b98a1e';
      const [x, y] = [q.u - 11, (q.v - 6) / ZS];
      const r = Math.hypot(x, y);
      return q.f === 2 && ((r > 0.9 && r < 1.35) || (Math.abs(y + 1.1) < 0.22 && Math.abs(x) < 2.4)) ? '#4a3410' : wood(MAIL, 'i', 0)(q);
    });
    for (let n = 0; n < 9; n++) {
      const i = 9.6 + (n % 5) * 3.8;
      const j = 4 + Math.floor(n / 5) * 2.6;
      k.quad([i, j + 0.6, 21], [i + 3.4, j + 0.3, 21], [i + 3.6, j, 27 + (n % 3) * 1.6], [i + 0.2, j + 0.2, 28 + (n % 2) * 2], (q) => (q.u > 0.72 && q.v > 0.6 && q.v < 0.9 ? ['#b8463c', '#3f7a86', '#6a4a86'][n % 3] : [PAPER, '#e6d6b2', '#d3e2e6', '#efd6c8'][n % 4]));
    }
    wheel(b - 1.2);
    // the two shafts with the handle, and a leg to stand on
    for (const j of [3.4, b - 3.4]) k.rod([9, j, 12], [1.4, j, 18], 0.45, OAK);
    k.rod([1.4, 3, 18], [1.4, b - 3, 18], 0.5, '#3a2a1e');
    k.box(28, b / 2 - 0.6, 0, 1.2, 1.2, 10, OAK);
    // the list on its side
    k.box(23.4, b - 2.8, 12.4, 4.4, 0.4, 7, (q) => (q.f === 2 && q.v % 2 < 0.8 && q.v > 0.8 && q.v < 6.2 && q.u > 0.6 && q.u < 3.6 ? '#8d8467' : '#fff8e2'));
  });
}

/** One of the fifty pigeonholes: `c`, `r` its column and row, `u` 0..4 steps and `v` 0..9 px inside it. */
function hole(c: number, r: number, u: number, v: number): string {
  if (u < 0.36 || v < 1.3) return '#9a6c42';
  if (u > 1.3 && u < 3.1 && v < 2.5) return PAPER;
  const n = h2(c, r, 19);
  if (c === 6 && r === 2) return v > 7.6 ? '#0f0b09' : '#241913';
  const [w, h] = [2.5 + (n % 3) * 0.3, 4 + (n % 4) * 0.5];
  const [x, y] = [u - 0.8 - (n % 2) * 0.2, v - 2.6 - (n % 3 ? 0 : u * 0.3)];
  if (x > 0 && x < w && y > 0 && y < h) {
    if (x > w - 0.9 && y > h - 2.2) return ['#b8463c', '#3f7a86', '#5d8a4b', '#6a4a86'][n % 4];
    return x < 0.16 || y < 0.4 ? '#a8987a' : [PAPER, '#e6d6b2', '#d3e2e6', '#efd6c8', '#e0dcc8'][n % 5];
  }
  return v > 7.8 ? '#1b120d' : '#33231a';
}

/** A cabinet of pigeonholes, five rows high; `c0` its first column. */
function cabinet(k: Kit, a: number, b: number, c0: number) {
  k.box(0, 0, 2.4, a, b - 0.8, 52, (q) => {
    if (q.f !== 2) return wood('#8a5c36', q.f ? 'z' : 'i')(q);
    if (q.v < 3.2 || q.v > 48.4) return wood('#8a5c36', 'i')(q);
    return hole(c0 + Math.floor(q.u / 4), Math.floor((q.v - 3.2) / 9.04), q.u % 4, (q.v - 3.2) % 9.04);
  });
  k.box(-0.4, 0, 54, a + 0.8, b, 3, wood('#6b4427', 'i'), { soft: 0.3 });
  // the rail under it, and the rollers
  k.box(-0.6, b - 1.6, 0, a + 1.2, 0.8, 0.8, BRASS);
  for (let i = 2; i < a; i += 8) k.wheel('j', i, b - 1.2, 1.7, 0.7, 0.6, STEEL);
}

/** The wall of fifty pigeonholes, shut: a line down the middle, two brass handles. */
const sortWall = (it: IsoItem): KitSprite =>
  prop(it.a, it.b, (k) => {
    cabinet(k, it.a, it.b, 0);
    k.box(it.a / 2 - 0.14, it.b - 0.9, 2.4, 0.28, 0.2, 52, '#1d120b');
    for (const s of [-1, 1]) k.rod([it.a / 2 + s * 0.8, it.b - 0.3, 22], [it.a / 2 + s * 0.8, it.b - 0.3, 30], 0.28, '#e2bd5c');
    k.box(it.a / 2 - 5, it.b - 0.5, 54.6, 10, 0.5, 2, (q) => (q.f === 2 && q.u % 1.6 > 0.5 && q.u > 0.6 && q.u < 9.4 && q.v > 0.6 && q.v < 1.5 ? '#5b4210' : BRASS));
  });
/** One half of it, rolled aside. */
const sortLeaf = (it: IsoItem): KitSprite =>
  prop(it.a, it.b, (k) => {
    const s = Number(it.p.side);
    cabinet(k, it.a, it.b, s * 5);
    const i = s ? 0.8 : it.a - 0.8;
    k.rod([i, it.b - 0.3, 22], [i, it.b - 0.3, 30], 0.28, '#e2bd5c');
  });

const INKS = ['#2f5f8a', '#3c6b3f', '#6a4a86', '#a83a5e', '#8a2f2a', '#7d5426', '#1f6f74', '#4a5f6b'];

/** The postmark table: a rack of eight hand stamps, the envelope under glass, a machine with a paper strip. `ink`: there is ink on them, `done`: the strip is stamped. */
function markTable(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 17;
  const { ink, done } = it.p;
  return prop(a, b, (k) => {
    for (const i of [1.4, a - 11.4]) {
      k.box(i, 1.6, 0, 10, b - 3.2, T - 2, (q) => {
        if (q.f !== 2) return wood('#6b4427', 'z')(q);
        const y = q.v % 5;
        return q.u < 0.5 || q.u > 9.5 || y < 0.6 ? '#4a2c18' : Math.abs(q.u - 5) < 1 && y > 2.4 && y < 3.6 ? BRASS : wood('#80552f', 'i', 0)(q);
      });
    }
    k.box(0, 0, T - 2, a, b, 2, wood('#a5713f', 'i', 4), { soft: 0.3 });
    // the rack at the back: hand stamps on hooks
    for (const i of [1, 32]) k.box(i, 2.6, T, 1, 1.4, 21, OAK, { soft: 0.2 });
    k.box(0.6, 2.4, T + 20, 32.8, 1.8, 1.8, wood('#8a5c36', 'i'), { soft: 0.3 });
    for (let n = 0; n < 8; n++) {
      const [i, j] = [3.8 + n * 3.8, 4.6];
      k.wire([i, 3.8, T + 20], [i, j, T + 18.4], BRASS, 2);
      k.turn(i, j, [[T + 9, 0.7], [T + 11, 0.6], [T + 14, 1.05], [T + 17, 0.9], [T + 18.4, 0.3]], ['#8e2f28', '#3a5f7a'][n % 2], { nu: 14 });
      k.tube(i, j, T + 7.4, 0.8, 1.6, BRASS);
      k.tube(i, j, T + 4.4, 1.45, 3, (q) => (q.f && q.v > 0.9 ? '#5b4a3a' : ink ? '#14110f' : '#cfc6b2'));
      if (ink) k.dot(i + 0.8, j + 0.8, T + 5.2, 2, 1, '#5f86b8');
    }
    // the envelope under glass
    k.box(9.4, 8, T, 19.2, 11, 0.6, '#4a2c18');
    k.box(10.2, 8.6, T + 0.6, 17.6, 9.8, 0.5, (q) => {
      if (q.f) return '#cbb98c';
      const [u, v] = [q.u, q.v];
      if (u > 14 && u < 16.4 && v > 0.8 && v < 3.8) return Math.hypot(u - 14.6, v - 2.6) < 1.1 ? '#2b2620' : '#b8463c';
      for (const [n, [x, y]] of [[2.4, 2.6], [4.7, 2], [7, 2.8], [2.8, 7], [14.6, 7]].entries()) {
        const r = Math.hypot(u - x, v - y);
        if (r < 1.7) return r > 1.35 || r < 0.5 ? INKS[n] : '#e2d5b4';
      }
      return Math.abs(v - 6) < 0.3 && u > 6 && u < 11.6 ? '#3a2f24' : '#eadfc2';
    });
    k.box(9.8, 8.3, T + 1.1, 18.4, 10.4, 1.6, '#cfe6ea', { alpha: 0.16 });
    for (const [i, j] of [[9.6, 8.2], [27.8, 8.2], [9.6, 18.2], [27.8, 18.2]]) k.ell(i + 0.3, j + 0.3, T + 1.4, 0.5, 0.5, 1.2, BRASS);
    // the ink pad: a dry crust, or the new black one
    if (ink) {
      k.box(2, 9, T, 5.6, 4.6, 1.8, (q) => (!q.f && q.u > 0.5 && q.u < 5.1 && q.v > 0.5 && q.v < 4.1 ? '#17171c' : '#3f7a86'), { soft: 0.1 });
      k.quad([2, 9, T + 1.8], [7.6, 9, T + 1.8], [7.6, 7.6, T + 8], [2, 7.6, T + 8], '#5a98a4');
      k.dot(4.4, 11, T + 2, 5, 2, '#6a7488');
    } else k.box(2.4, 9.6, T, 4.8, 3.8, 1, (q) => (!q.f && h2(Math.floor(q.u * 3), Math.floor(q.v * 3)) % 4 ? '#a39a86' : '#8d8470'));
    // the machine: a roller between two cheeks, a crank, a lamp that shows it is done
    k.box(34, 6, T, 10.4, 12, 5, '#3a4a52', { soft: 0.4 });
    for (const i of [34.4, 42.6]) k.box(i, 7, T + 5, 1.4, 9, 9, '#4f626c', { soft: 0.4 });
    k.wheel('i', 39.2, 11.6, T + 10, 2.7, 6.8, (q) => (q.f && Math.floor((q.u / TAU) * 14 + 14) % 2 ? '#22282c' : '#39434a'), { gloss: true });
    k.wheel('i', 44.6, 11.6, T + 10, 1.8, 0.6, BRASS);
    k.rod([45, 11.6, T + 10], [45, 14.4, T + 14], 0.36, BRASS);
    k.ell(45, 14.6, T + 15.4, 0.7, 0.7, 1.7, '#8e2f28');
    k.tube(36.6, 8, T + 14, 0.9, 1, BRASS);
    k.ell(36.6, 8, T + 16.4, 0.9, 0.9, 2.2, done ? '!#9dffb0' : '#5a6a5f');
    // the strip of paper with seven places
    k.box(3, b - 4.4, T, 41, 3.7, 0.4, (q) => {
      if (q.f) return '#d8cba8';
      const n = Math.floor((q.u - 2) / 5.4);
      const r = Math.hypot(((q.u - 2) % 5.4) - 2.7, q.v - 1.85);
      if (n < 0 || n > 6 || r > 1.6) return '#fbf4e0';
      return done ? (r > 1.2 || r < 0.6 ? INKS[(n * 3) % 8] : '#efe4c6') : r > 1.3 ? '#c9bb98' : '#fbf4e0';
    });
  });
}

/** A letter scale on a pillar: a pan with a letter, a hand on an arc of numbers. */
function parcelScale(it: IsoItem): KitSprite {
  return prop(it.a, it.b, (k) => {
    const [ci, cj] = [it.a / 2 - 0.4, it.b / 2 - 0.4];
    k.box(ci - 4.4, cj - 4.4, 0, 8.8, 8.8, 3, OAK, { soft: 0.4 });
    k.box(ci - 3.2, cj - 3.2, 3, 6.4, 6.4, 17, (q) => (q.f && (q.u < 0.7 || q.u > 5.7 || q.v < 1.4 || q.v > 15.6) ? '#8a5c36' : wood('#6b4427', 'z')(q)));
    k.box(ci - 4.4, cj - 4.4, 20, 8.8, 8.8, 2, wood('#8a5c36', 'i'), { soft: 0.3 });
    const Z = 22;
    k.tube(ci, cj, Z, 2.6, 1.6, BRASS, { r2: 2 });
    k.rod([ci, cj, Z + 1.6], [ci, cj, Z + 14], 0.55, BRASS);
    // the arc looks at the visitor
    k.quad([ci - 3.8, cj + 1.4, Z + 4], [ci + 3.8, cj + 1.4, Z + 4], [ci + 3.8, cj + 1.4, Z + 13], [ci - 3.8, cj + 1.4, Z + 13], (q) => {
      const [x, y] = [q.i - ci, (q.z - Z - 4) / ZS];
      const r = Math.hypot(x, y);
      const t = Math.atan2(y, x);
      if (r > 3.7) return null;
      if (Math.abs(t - 2) < 0.09 && r > 0.4) return '#b8322c';
      return r > 3.3 ? BRASS : r > 2.5 && (t * 5) % 1 < 0.24 ? '#3a2f24' : '#f6efdc';
    });
    k.rod([ci, cj, Z + 14], [ci, cj, Z + 17], 0.4, BRASS);
    k.tube(ci, cj, Z + 17, 3.4, 1, '#dcb75e', { r2: 3.9 });
    envelope(k, ci - 2.8, cj - 1.8, Z + 18, 5.6);
    glint(k, ci + 3, cj, Z + 18.4);
  });
}

/** An iron press with a drum; a sheet of stamps comes out of it, every stamp with the small open door. */
function stampPress(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 13;
  const IRON = '#37474f';
  return prop(a, b, (k) => {
    for (const [i, j] of [[1, 1], [a - 3.4, 1], [1, b - 3.4], [a - 3.4, b - 3.4]]) k.box(i, j, 0, 2.4, 2.4, T - 3, IRON, { soft: 0.3 });
    k.box(2, 2, 4, a - 4, 1.2, 1.4, IRON);
    k.box(0, 0, T - 3, a, b, 3, (q) => (q.f && q.v > 2.2 ? BRASS : '#465a64'), { soft: 0.3 });
    // the sheet on the bed
    k.box(4, 8.6, T, a - 8, b - 9.4, 0.5, (q) => {
      if (q.f) return '#d8cba8';
      const [x, y] = [(q.u - 0.8) % 4.1, (q.v - 0.5) % 5];
      if (q.u < 0.8 || q.v < 0.5 || x > 3.7 || y > 4.6) return '#fbf4e0';
      const dot = DOOR[Math.floor(((y - 0.3) / 4) * 9)]?.[Math.floor(((x - 0.3) / 3.1) * 7)];
      return dot === 'o' ? '#ffe9a0' : dot === '#' ? '#f4efe2' : '#3a6a9a';
    });
    // two cheeks with the drums between them
    for (const i of [1, a - 3]) {
      k.box(i, 3, T, 2, 6.4, 20, (q) => (q.f === 1 && Math.hypot(q.u - 3.2, (q.v - 13) / ZS) < 1.3 ? BRASS : IRON), { soft: 0.5 });
      k.ell(i + 1, 6.2, T + 20, 1, 3.2, 4, IRON);
    }
    k.wheel('i', a / 2, 6.2, T + 5.4, 2, a - 6, '#8b979d', { gloss: true });
    k.wheel('i', a / 2, 6.2, T + 14.4, 1.7, a - 6, (q) => (q.f && Math.floor(q.v * 0.98) % 4 && Math.floor((q.u / TAU) * 5 + 10) % 2 ? '#2f5f8a' : '#4f7fa8'), { gloss: true });
    k.box(1.4, 4.6, T + 21, a - 2.8, 3.2, 3, '#465a64', { soft: 0.5 });
    k.ell(a / 2, 6.2, T + 25.4, 1.6, 1.6, 2.6, BRASS, { gloss: true });
    // the wheel to turn it
    k.wheel('i', a - 0.6, 6.2, T + 13, 4.4, 0.8, (q) => {
      const r = Math.hypot(q.u, q.v);
      return q.f || r > 3.7 ? '#a83a30' : r < 0.8 ? BRASS : ((Math.atan2(q.v, q.u) / TAU) * 6 + 6) % 1 < 0.2 ? '#a83a30' : null;
    });
    k.rod([a, 9.2, T + 18], [a + 1.6, 9.2, T + 18], 0.45, OAK);
  });
}

/** A magnifying glass as big as a plate over a tiny stamp: in the glass a small city, and somebody at a window. */
function stampLens(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 17;
  return prop(a, b, (k) => {
    for (const [i, j] of [[1, 1], [a - 2.4, 1], [1, b - 2.4], [a - 2.4, b - 2.4]]) k.box(i, j, 0, 1.4, 1.4, T - 2, OAK);
    k.box(0, 0, T - 2, a, b, 2, wood('#a5713f', 'i', 4), { soft: 0.3 });
    k.box(1.4, 1.4, T - 5, a - 2.8, b - 2.8, 3, wood('#6b4427', 'i'));
    k.box(4, 8.6, T, 10, 6, 0.6, '#2f4a3c');
    k.box(8, 10.6, T + 0.6, 2, 1.8, 0.4, '#d9794a');
    // the stand
    k.tube(3.2, 3.4, T, 1.9, 1.6, BRASS, { r2: 1.4 });
    k.rod([3.2, 3.4, T + 1.6], [3.2, 3.4, T + 17], 0.45, BRASS);
    k.rod([3.2, 3.4, T + 17], [9, 6.8, T + 17], 0.4, BRASS);
    k.wheel('j', 9.6, 7.4, T + 17, 5, 0.9, (q) => {
      const r = Math.hypot(q.u, q.v);
      if (q.f || r > 4.5) return '#dcb75e';
      const [x, y] = [q.u, q.v];
      if (y < -2.4) return '#5a7f9a';
      // roofs against an evening sky
      const n = Math.floor((x + 5) / 1.7);
      const top = [-0.4, 1, -0.9, 1.9, 0.3, -0.6][n] ?? 0;
      const u = (x + 5) % 1.7;
      if (y < top - Math.abs(u - 0.85) * 0.7) {
        const [wx, wy] = [u % 0.85, (y + 9) % 1.1];
        const lit = wx > 0.25 && wx < 0.68 && wy > 0.35 && wy < 0.85;
        if (n === 3 && Math.abs(u - 0.85) < 0.55 && Math.abs(y - 0.2) < 0.7) return Math.hypot(u - 0.85, y - 0.1) < 0.34 ? '#3a2418' : '!#ffe9a0';
        return lit ? (h2(n, Math.floor(y / 1.1), 3) % 2 ? '!#ffd873' : '#6b4a52') : ['#a8655a', '#8a5a72', '#b98a5a'][n % 3];
      }
      return y > 2.6 ? '#f0b98a' : '#f7d3a4';
    }, { gloss: true });
    k.rod([9.6, 7.6, T + 4.6], [9.6, 8, T + 1.4], 0.6, '#6b3a22');
    // tweezers and a box of stamps
    k.box(14.6, 3, T, 4, 5, 3, '#8e2f28', { soft: 0.2 });
    for (let n = 0; n < 5; n++) k.box(15 + (n % 2) * 1.7, 3.5 + Math.floor(n / 2) * 1.4, T + 3, 1.4, 1.1, 0.5, ['#3f7a86', '#d9a72e', '#6a4a86'][n % 3]);
    k.wire([15, 11, T + 0.6], [18.6, 13.4, T + 0.6], STEEL, 2);
  });
}

/** A blue stamp on the floor, a white bird on it. */
function looseStamp(it: IsoItem): KitSprite {
  const { a, b } = it;
  const BIRD = ['......##.', '.....####', '#...####.', '########.', '.######..', '..####...', '...#.....'];
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 0.6, (q) => {
      const edge = Math.min(q.u, q.v, a - q.u, b - q.v);
      if (!q.f && edge < 0.36 && ((q.u < 0.36 || q.u > a - 0.36 ? q.v : q.u) % 1) < 0.5) return null;
      if (q.f || edge < 0.9) return '#fbf6e6';
      const dot = BIRD[Math.floor(((q.v - 1.2) / (b - 2.4)) * 7)]?.[Math.floor(((q.u - 1.2) / (a - 2.4)) * 9)];
      return dot === '#' ? '#ffffff' : q.v > b - 2 ? '#2a5f92' : '#3f86c4';
    });
    glint(k, a - 1.6, 1.4, 1);
  });
}

/** The desk of the postmaster: a green lamp, a brass plate, a round stand of rubber stamps, tea. */
function postDesk(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 16;
  return prop(a, b, (k) => {
    for (const i of [1, a - 10]) k.box(i, 1.4, 0, 9, b - 2.8, T - 2, (q) => (q.f === 2 && (q.v % 4.6 < 0.6 || q.u < 0.5 || q.u > 8.5) ? '#43281a' : q.f === 2 && Math.abs(q.u - 4.5) < 0.9 && q.v % 4.6 > 2 && q.v % 4.6 < 3.2 ? BRASS : wood('#6b4427', 'z')(q)));
    k.box(10, 1.4, 2, a - 20, 1, T - 4, '#573620');
    k.box(0, 0, T - 2, a, b, 2, (q) => (!q.f && q.u > 9 && q.u < 25 && q.v > 7 && q.v < b - 1.4 ? '#3f6a55' : wood('#8f5f38', 'i', 0)(q)), { soft: 0.3 });
    // the lamp
    k.tube(5, 4.6, T, 1.9, 1.2, BRASS);
    k.rod([5, 4.6, T + 1.2], [5, 4.6, T + 12], 0.35, BRASS);
    k.loft('i', 5.6, [[1.4, 1.6, T + 11, T + 15.6], [9, 1.6, T + 11, T + 15.6]], '#2f7a52', { gloss: true });
    k.box(1.8, 5, T + 10.6, 6.8, 1.4, 0.8, '!#ffe9a8');
    // the round stand with rubber stamps
    k.tube(15.6, 4.2, T, 2.2, 0.8, '#3a3f43');
    k.tube(15.6, 4.2, T, 0.35, 11, STEEL);
    k.tube(15.6, 4.2, T + 8.6, 2.6, 0.8, '#3a3f43');
    for (let n = 0; n < 8; n++) {
      const [i, j] = [15.6 + Math.cos((n / 8) * TAU + 0.3) * 2.3, 4.2 + Math.sin((n / 8) * TAU + 0.3) * 2.3];
      k.tube(i, j, T + 2.6, 0.62, 1.4, '#2a2420');
      k.rod([i, j, T + 4], [i, j, T + 10.4], 0.34, ['#b8322c', '#d9a72e', '#3f7a86'][n % 3]);
    }
    // papers, the plate, the tea
    for (let n = 0; n < 7; n++) k.box(26 + (n % 2) * 0.3, 2.6 + (n % 3) * 0.2, T + n * 0.7, 6, 4.4, 0.7, [PAPER, '#e3d2ae', '#d3e2e6'][n % 3]);
    envelope(k, 12.4, 9, T, 8);
    k.quad([10, b - 1.6, T], [22, b - 1.6, T], [22, b - 3.2, T + 5], [10, b - 3.2, T + 5], (q) => (q.v > 0.24 && q.v < 0.84 && q.u > 0.08 && q.u < 0.92 && (q.u * 24) % 2 > 0.7 && (q.v < 0.46 || q.v > 0.6) ? '#5b4210' : '#dcb75e'));
    k.tube(28.4, 12, T, 2.1, 0.6, '#f4efe2');
    k.tube(28.4, 12, T + 0.6, 1.1, 3.6, '#f4efe2', { r2: 1.5 });
    k.tube(28.4, 12, T + 4, 1.2, 0.3, '#8a4a22');
  });
}

/** A pigeon loft on legs: three round doors, a landing board, one pigeon that looks around. */
function pigeonLoft(it: IsoItem): KitSprite {
  const { a, b } = it;
  const Z = 20;
  return prop(a, b, (k, f) => {
    for (const [i, j] of [[1.4, 1.4], [a - 3, 1.4], [1.4, b - 5], [a - 3, b - 5]]) k.box(i, j, 0, 1.6, 1.6, Z, wood(OAK, 'z'));
    k.box(1.4, b - 4.6, 7, a - 2.8, 1, 1.4, OAK);
    k.box(0.6, 0.6, Z, a - 1.2, b - 5, 22, (q) => {
      if (q.f !== 2) return wood('#a9b7a4', 'z', 0)(q);
      const n = Math.floor(q.u / 5.6);
      const [x, y] = [(q.u % 5.6) - 2.8, (q.v - 9) / ZS];
      const arch = y > 0 ? Math.hypot(x, y) : y > -2.4 ? Math.abs(x) : 9;
      if (n < 3 && arch < 2) return arch > 1.66 ? '#5d6f58' : y < -1.6 ? '#d9b45e' : '#241a14';
      return q.v < 1 ? '#5d6f58' : (q.u * 0.9) % 1.8 < 0.14 ? '#8f9f8a' : '#b7c6b0';
    });
    k.box(0, b - 4.6, Z + 1, a, 4.2, 1, wood('#8a5c36', 'i'), { soft: 0.2 });
    const roof = (q: Hit) => (q.z % 3 < 0.6 ? '#6b3a32' : '#94544a');
    k.quad([-0.4, b - 3.2, Z + 21], [a + 0.4, b - 3.2, Z + 21], [a + 0.4, 5, Z + 31], [-0.4, 5, Z + 31], roof);
    k.quad([a - 0.6, 0.6, Z + 22], [a - 0.6, b - 4.4, Z + 22], [a - 0.6, 5, Z + 30], [a - 0.6, 5, Z + 30], '#a9b7a4');
    // the pigeon on its board, its head this way and that
    const [i, j, z] = [11.6, b - 2.4, Z + 2];
    for (const s of [-0.5, 0.5]) k.rod([i + s, j, z], [i + s, j, z + 1.6], 0.16, '#d0654a');
    k.ell(i, j, z + 4, 1.9, 1.3, 2.8, '#8d98a6');
    k.ell(i - 2.1, j - 0.1, z + 3.2, 1.2, 0.8, 1.1, '#59636f');
    k.ell(i - 0.3, j + 0.7, z + 4.2, 1.5, 0.7, 2, '#b3bcc6');
    k.ell(i + 1.4, j, z + 6.2, 0.9, 0.8, 2.2, '#4f8a78', { gloss: true });
    const h = f ? 0.5 : 0;
    k.ell(i + 1.8 - h, j + h, z + 8.6, 0.95, 0.85, 1.9, '#7a8594');
    k.ell(i + 2.7 - h, j + h * 2.2, z + 8.2, 0.55, 0.35, 0.7, '#e0b04a');
    k.dot(i + 1.9 - h * 0.4, j + 0.8 + h, z + 9, 2, 2, '#d8462c');
  }, 2, 1);
}

/** A glass table with a cushion for two letters: one lies there, in the place of the other stands a card. */
function twoLetters(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 15;
  return prop(a, b, (k) => {
    for (const [i, j] of [[0.8, 0.8], [a - 2.2, 0.8], [0.8, b - 2.2], [a - 2.2, b - 2.2]]) k.turn(i + 0.7, j + 0.7, [[0, 0.5], [3, 0.9], [7, 0.5], [T - 3, 0.9]], '#5b3a22', { nu: 12 });
    k.box(0, 0, T - 3, a, b, 3, (q) => (q.f && Math.abs(q.v - 1.5) < 0.4 ? BRASS : '#6b4427'), { soft: 0.3 });
    k.box(1.4, 1.4, T, a - 2.8, b - 2.8, 2.2, (q) => (q.f ? '#4f2a5a' : (Math.floor(q.u * 2) + Math.floor(q.v * 2)) % 5 ? '#7a4a8a' : '#6e4080'), { soft: 0.9 });
    envelope(k, 2.8, 3.6, T + 2.2, 8.4);
    // the empty place: the cloth is darker where the other letter lay
    k.box(12.8, 3.6, T + 2.2, 8.4, 5.2, 0.2, '#4f2a5a');
    k.quad([14.8, 7.4, T + 2.4], [19.2, 7.4, T + 2.4], [19.2, 6, T + 7.6], [14.8, 6, T + 7.6], (q) => (q.u > 0.14 && q.u < 0.86 && (Math.abs(q.v - 0.38) < 0.08 || Math.abs(q.v - 0.66) < 0.08) ? '#6a5c46' : '#fff8e2'));
    for (const i of [3.6, 13.6]) k.box(i, b - 2.9, T + 2, 6.4, 0.8, 1.5, (q) => (q.f === 2 && q.u % 1 > 0.4 && q.v > 0.5 && q.v < 1.1 ? '#5b4210' : BRASS));
    k.box(0.8, 0.8, T, a - 1.6, b - 1.6, 11, '#d6ecf2', { alpha: 0.13 });
    const c = ([i, j]: number[], z: number): V3 => [i, j, z];
    const edge = [[0.8, b - 0.8], [a - 0.8, b - 0.8], [a - 0.8, 0.8], [0.8, 0.8]];
    edge.forEach((p, n) => {
      k.wire(c(p, T + 11), c(edge[(n + 1) % 4], T + 11), '#e2c274', 2);
      if (n < 3) k.wire(c(p, T), c(p, T + 11), '#e2c274', 2);
    });
  });
}

/** A wicker basket full of answers. */
const letterBasket = (it: IsoItem): KitSprite =>
  prop(it.a, it.b, (k) => {
    const [ci, cj] = [it.a / 2 - 0.4, it.b / 2 - 0.4];
    const weave = (q: Hit) => ((Math.floor(q.u * 34) + Math.floor(q.v * 10)) % 2 ? '#c08d4e' : '#9a6a36');
    k.turn(ci, cj, [[0, 4.4], [6, 5.2], [14, 5.9]], weave, { nu: 40 });
    k.ell(ci, cj, 12.6, 5.2, 5.2, 2, '#4a321c');
    for (let n = 0; n < 11; n++) {
      const t = n * 2.4;
      const r = 1 + (n % 3) * 1.4;
      const [i, j] = [ci + Math.cos(t) * r, cj + Math.sin(t) * r];
      const [x, y] = [Math.cos(t * 1.7) * 2, Math.sin(t * 1.7) * 2];
      k.quad([i - x, j - y, 13 + (n % 4)], [i + x, j + y, 13 + (n % 4)], [i + x * 0.9, j + y * 0.9, 19 + (n % 4) * 1.4], [i - x * 0.9, j - y * 0.9, 20 + (n % 3) * 1.4], (q) => (q.u > 0.7 && q.v > 0.6 && q.v < 0.88 ? ['#b8463c', '#3f7a86', '#d9a72e'][n % 3] : [PAPER, '#d3e2e6', '#efd6c8', '#e6d6b2'][n % 4]));
    }
    const ring: V3[] = Array.from({ length: 25 }, (_, n) => [ci + Math.cos((n / 24) * TAU) * 5.9, cj + Math.sin((n / 24) * TAU) * 5.9, 14.4]);
    k.path(ring, 0.5, '#b07c40');
  });

export const CHAPTER_019_PROPS: PropSet = {
  postBox, postSacks, parcelPile, mailCart, sortWall, sortLeaf, markTable, parcelScale, stampPress, stampLens,
  looseStamp, postDesk, pigeonLoft, twoLetters, letterBasket,
};
