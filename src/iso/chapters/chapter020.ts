/** Props of Chapter 20, the Open Door: the model of the fifty rooms, piles of books, slippers, empty shoeboxes, cardboard people, the long table. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, grit, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, STEEL, prop, type PropSet } from './kit';
import { duck } from './chapter018';

const OAK = '#7a5434';
const PINE = '#c19a66';
const PAPER = '#f4ecd6';
const CARD = '#c79a68';
const INK = '#2f2a26';

/** The same chance for the same numbers, 0..1. */
const chance = (a: number, b: number, c = 0) => (h2(a, b, c) % 997) / 997;

/** The floors of the twenty rooms, by the number of their record. */
const FLOORS = ['#4a5a96', '#8a6a48', '#3f7f8c', '#7a7f86', '#a2453f', '#c9d2d6', '#5f9450', '#6f8fb0', '#b89a5a', '#8a8f5a', '#7a4a5c', '#a87f3a', '#5a5560', '#d6cfbc', '#4f6a5c', '#7fb0c0', '#b0885a', '#d98a8f', '#c06a4a', '#b58d5e'];

/** The model on its table: twenty small rooms with their doors, the other thirty under a cloth. `door`: the front door is in, `done`: every room is lit and one more light goes on and off. */
function roomModel(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 13;
  const list = (key: string) => String(it.p[key]).split(',').map(Number);
  const [rooms, doors, [fAt, fSide]] = [list('rooms'), list('doors'), list('front')];
  const done = !!it.p.done;
  const front = !!it.p.door;
  const [I, J, W, D, G] = [2.6, 12.4, 9.8, 7.8, 3.2];
  return prop(a, b, (k, f) => {
    for (const [i, j] of [[1, 1], [a - 3.4, 1], [1, b - 3.4], [a - 3.4, b - 3.4]]) k.box(i, j, 0, 2.4, 2.4, T - 3, OAK);
    k.box(1.4, 1.4, T - 5, a - 2.8, b - 2.8, 2, shade(OAK, 0.86));
    k.box(0, 0, T - 3, a, b, 3, wood(PINE, 'i', 4), { soft: 0.4 });
    // the thirty rooms nobody has found yet, under a white cloth
    const cloth = (q: Hit) => {
      const blink = done && f === 1 ? Math.hypot(q.i - a * 0.62, (q.j - 6) * 1.1) : 9;
      if (blink < 3.4) return blink < 1.8 ? '!#fff3b8' : '!#f6e2a4';
      return shade('#ece8de', 0.95 + chance(Math.floor(q.i * 1.4), Math.floor(q.j), 3) * 0.08);
    };
    for (let n = 0; n < 9; n++) k.box(2 + n * 5.6, 1.6 + (n % 2) * 0.8, T, 5.2, 8.6, 7 + [2, 0, 3, 1, 2.4, 0.6, 3, 1, 2][n], cloth, { soft: 1.6 });
    k.skin(20, 6, (u, v): V3 => [1.2 + u * (a - 2.4), 9.6 + v * 1.8, T + (1 - v) * (8 + Math.sin(u * 23) * 1.6) + 0.2], cloth);
    // the floors, on their plates; a lit room glows
    rooms.forEach((id, at) => {
      const [i, j] = [I + (at % 5) * W, J + Math.floor(at / 5) * D];
      const lit = done || (front && at === fAt);
      const has = (side: number) => (doors[at] & (1 << side)) > 0;
      k.box(i + 0.3, j + 0.3, T, W - 0.6, D - 0.6, 0.9, (q) => {
        if (q.f) return shade(CARD, 0.8);
        const [x, y] = [q.u - (W - 0.6) / 2, q.v - (D - 0.6) / 2];
        // a path of light runs from door to door
        const path = (Math.abs(x) < G / 2 - 0.2 && ((y < 0 && has(0)) || (y > 0 && has(2)))) || (Math.abs(y) < G / 2 - 0.2 && ((x > 0 && has(1)) || (x < 0 && has(3)))) || Math.hypot(x, y) < G / 2;
        if (lit) return path ? '!#fff6d0' : '!' + shade(FLOORS[id], 1.35);
        return path ? shade(FLOORS[id], 1.3) : FLOORS[id];
      });
      // the walls, open where a door is
      const wall = (q: Hit) => (q.f ? (lit ? '#efcf94' : CARD) : '#e2bd8a');
      const H = 5.6;
      for (let side = 0; side < 4; side++) {
        const alongI = side % 2 === 0;
        const len = (alongI ? W : D) - 0.6;
        const parts = has(side) ? [[0, (len - G) / 2], [(len + G) / 2, (len - G) / 2]] : [[0, len]];
        for (const [s, l] of parts) {
          if (alongI) k.box(i + 0.3 + s, side ? j + D - 0.9 : j + 0.3, T, l, 0.6, H, wall);
          else k.box(side === 1 ? i + W - 0.9 : i + 0.3, j + 0.3 + s, T, 0.6, l, H, wall);
        }
      }
    });
    // the outer wall is low at the front; its hole is where the front door goes
    const [w, d] = [5 * W, 4 * D];
    const edge = (side: number, s: number, l: number) => {
      if (l <= 0) return;
      const c = (q: Hit) => (q.f ? '#a87848' : '#d9b07a');
      if (side === 2) k.box(I - 0.9 + s, J + d + 0.1, T, l, 0.8, 4, c);
      else k.box(side === 1 ? I + w + 0.1 : I - 0.9, J - 0.1 + s, T, 0.8, l, 4, c);
    };
    for (const side of [1, 2, 3]) {
      const len = side === 2 ? w + 1.8 : d + 1;
      if (side !== fSide) {
        edge(side, 0, len);
        continue;
      }
      const mid = side === 2 ? 0.9 + ((fAt % 5) + 0.5) * W : 0.1 + (Math.floor(fAt / 5) + 0.5) * D;
      edge(side, 0, mid - G / 2);
      edge(side, mid + G / 2, len - mid - G / 2);
      const [ci, cj] = side === 2 ? [I - 0.9 + mid, J + d + 0.5] : [side === 1 ? I + w + 0.5 : I - 0.5, J - 0.1 + mid];
      if (!front) continue;
      // the light on the table and the leaf, ajar
      const out = side === 3 ? -1 : 1;
      if (side === 2) {
        k.box(ci - G / 2, cj + 0.5, T, G, 2, 0.12, '!#fff0b0');
        k.box(ci + G / 2, cj + 0.3, T, 0.5, 3, 7.4, (q) => (q.f === 1 ? (Math.abs(q.u - 2.3) < 0.34 && Math.abs(q.v - 3.4) < 0.9 ? '#ffffff' : '#a8683c') : '#8a5434'));
      } else {
        k.box(out > 0 ? ci + 0.5 : ci - 2.2, cj - G / 2, T, 1.7, G, 0.12, '!#fff0b0');
        k.box(out > 0 ? ci + 0.3 : ci - 3, cj - G / 2 - 0.4, T, 2.8, 0.5, 7.4, (q) => (q.f === 2 ? (Math.abs(q.u - 2.1) < 0.34 && Math.abs(q.v - 3.4) < 0.9 ? '#ffffff' : '#a8683c') : '#8a5434'));
      }
    }
    // pencil and a tiny watering can of paint at the corner of the table
    k.rod([a - 1.6, 3, T + 0.4], [a - 1.2, 9, T + 0.4], 0.35, '#e0a82e');
  }, done ? 2 : 1, 1.4);
}

/** The drawn door after it opened: a leaf of paper as high as a door, turned into the room. */
function paperLeaf(it: IsoItem): KitSprite {
  const { a, b } = it;
  const H = 47;
  return prop(a, b, (k) => {
    k.skin(4, 12, (u, v): V3 => [0.6 + v * (a - 1.6) + Math.sin(v * 5) * 0.3, v * (b - 0.6), u * H], (q) => {
      const [x, y] = [q.v, q.u];
      if (Math.min(x, 1 - x) < 0.05 || y > 0.97) return '#cfc6ac';
      const line = (n: number, at: number, t: number) => Math.abs(n - at) < t;
      if ((line(x, 0.12, 0.03) || line(x, 0.88, 0.03)) && y < 0.93) return INK;
      if (line(y, 0.93, 0.012) && x > 0.1 && x < 0.9) return INK;
      if (x > 0.24 && x < 0.76) for (const [lo, hi] of [[0.08, 0.44], [0.54, 0.86]]) {
        if (y > lo && y < hi && (x < 0.29 || x > 0.71 || y < lo + 0.015 || y > hi - 0.015)) return '#6a6258';
      }
      if (line(y, 0.49, 0.02) && line(x, 0.8, 0.05)) return INK;
      return PAPER;
    });
  });
}

const SPINES = ['#8a3f3a', '#3f5f7a', '#5a7a4a', '#c08a3a', '#6a4a6b', '#d9c9a0', '#3f7a78', '#a85a3a'];

/** Books on the floor, one on the other. `mark`: a small cardboard door looks out of the top one; `here`: it was in this pile. */
function bookPile(it: IsoItem): KitSprite {
  const { a, b } = it;
  const v = Number(it.p.v ?? 0);
  return prop(a, b, (k) => {
    let z = 0;
    const count = 6 + (v % 3);
    for (let n = 0; n < count; n++) {
      const r = (s: number) => chance(n, v, s);
      const [w, d, h] = [6.6 + r(1) * 1.8, 5.2 + r(2) * 1.4, 3 + r(3) * 2];
      const [i, j] = [(a - w) / 2 + (r(4) - 0.5) * 1.6, (b - d) / 2 + (r(5) - 0.5) * 1.6];
      const c = SPINES[(n * 3 + v) % SPINES.length];
      k.box(i, j, z, w, d, h, (q) => {
        if (q.f === 0) return q.u < 0.5 ? shade(c, 0.8) : c;
        // the pages look out on one side, the spine on the other
        if (q.f === 1) return q.v < 0.6 || q.v > h - 0.6 ? c : q.v % 0.9 < 0.4 ? '#d8ccb0' : '#efe6cc';
        return Math.abs(q.u - 1.4) < 0.3 || Math.abs(q.u - w + 1.4) < 0.3 ? '#e8c65a' : q.u > 2.4 && q.u < w - 2.6 && Math.abs(q.v - h / 2) < 0.5 ? shade(c, 1.5) : c;
      });
      z += h;
    }
    if (it.p.mark) {
      // a door as a bookmark: it sticks out over the edge, its pin shines
      k.quad([a - 3.4, 3.4, z + 0.2], [a - 3.4, 7.4, z + 0.2], [a + 0.6, 7.4, z - 3.6], [a + 0.6, 3.4, z - 3.6], (q) => {
        const [x, y] = [q.u, q.v];
        if (Math.min(x, y, 1 - x, 1 - y) < 0.09) return '#7a4a28';
        return Math.hypot(x - 0.76, (y - 0.5) * 1.4) < 0.15 ? '#ffffff' : '#dba45e';
      });
      k.box(2.2, 2.6, z, 6.6, 5.6, 2.6, (q) => (q.f === 1 && q.v > 0.5 && q.v < 2.1 ? '#efe6cc' : '#3f5f7a'));
    } else if (it.p.here) {
      // the book lies open now
      for (const s of [0, 1]) k.quad([a / 2, 2.2, z + 0.6], [a / 2, 8.8, z + 0.6], [a / 2 + (s ? 4.2 : -4.2), 8.8, z + 1.8], [a / 2 + (s ? 4.2 : -4.2), 2.2, z + 1.8], (q) => ((q.u * 9) % 1 < 0.3 && q.v > 0.2 && q.v < 0.84 && q.u > 0.1 && q.u < 0.9 ? '#a89a7c' : PAPER));
    }
  });
}

/** A narrow table under a heap of letters; where a name should be there is a small open door. */
function mailTable(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 14;
  return prop(a, b, (k) => {
    for (const [i, j] of [[0.8, 0.8], [a - 2.6, 0.8], [0.8, b - 2.6], [a - 2.6, b - 2.6]]) k.box(i, j, 0, 1.8, 1.8, T - 2, '#5b3a26');
    k.box(0, 0, T - 2, a, b, 2, wood('#8a5a3a', 'i', 4), { soft: 0.3 });
    const letter = (i: number, j: number, z: number, n: number) => {
      const c = [PAPER, '#e8dcbc', '#dce6ea', '#f0dfd0'][n % 4];
      k.box(i, j, z, 7.4, 5, 0.6, (q) => {
        if (q.f) return shade(c, 0.78);
        if (q.u > 5.8 && q.u < 6.9 && q.v > 0.6 && q.v < 1.9) return ['#b8463c', '#3f7a86', '#5d8a4b'][n % 3];
        const [x, y] = [q.u - 2.6, q.v - 1.4];
        return x > 0 && x < 2 && y > 0 && y < 2.6 ? (x < 0.4 || x > 1.6 || y < 0.4 || (x < 1.2 && y > 0.4 + x * 0.5) ? '#33405e' : '#ffe08a') : c;
      });
    };
    // three bundles tied with a string, and a slope of loose ones
    for (const [i, j, n] of [[1.4, 1.6, 7], [10.4, 1.2, 11], [1.8, 9, 4]]) {
      for (let m = 0; m < n; m++) letter(i + (m % 2) * 0.3, j + (m % 3) * 0.15, T + m * 0.95, m + n);
      k.box(i + 3.5, j - 0.1, T, 0.4, 5.5, n * 0.95 + 0.4, '#a83a30');
    }
    for (const [i, j, z, n] of [[11, 9.4, 0, 0], [15.4, 8.6, 0.7, 1], [20.6, 9.8, 0, 2], [20.4, 2, 0, 3], [21.6, 4.4, 0.7, 4], [18, 5.6, 1.4, 5]]) letter(i, j, T + z, n);
  });
}

const FELT = ['#b8463c', '#3f7a86', '#d9a72e', '#5d8a4b', '#7a5a96', '#c9774a', '#4a6a9a', '#a85a7a', '#6b7a3a', '#8a5a3a', '#f0e6d2'];

/** Eleven pairs of slippers against the wall; the last pair has never been worn. */
function slipperRow(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 1.4, wood('#8a5f3c', 'i', 5), { soft: 0.3 });
    const step = a / FELT.length;
    FELT.forEach((c, n) => {
      const fresh = n === FELT.length - 1;
      const cloth = fresh ? c : grit(c, 0.14, 3);
      for (const s of [0, 1]) {
        const i = step * (n + 0.5) + (s ? 1.2 : -1.2) + (fresh ? 0 : (chance(n, s) - 0.5) * 0.5);
        const j = b - 3.6 - (fresh ? 0 : chance(s, n, 4) * 1.4);
        k.ell(i, j - 1.6, 2, 1.05, 3, 0.9, shade(c, 0.6));
        k.ell(i, j + 0.4, 2.8, 1.15, 1.9, 2.4, cloth);
        k.ell(i, j - 2.4, 2.4, 0.8, 1.4, 0.8, '#efe2c8');
        if (fresh) k.ell(i, j + 1.2, 5.2, 0.5, 0.5, 1.1, '#e23a2c');
      }
    });
  });
}

/** A bookcase with books on one half and door handles on the other. */
function handleShelf(it: IsoItem): KitSprite {
  const { a, b } = it;
  const H = 50;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b - 2, H, wood('#4f3322', 'z', 4));
    k.box(-0.3, 0, H, a + 0.6, b - 0.4, 2, '#6b4630', { soft: 0.3 });
    k.box(0, b - 2, 0, a, 1.6, 3, '#6b4630');
    for (const i of [0, a / 2 - 0.5, a - 1]) k.box(i, b - 2, 0, 1, 1.6, H, '#6b4630');
    for (let row = 0; row < 3; row++) {
      const z = 3 + row * 15.6;
      k.box(0, b - 2, z + 14.4, a, 1.6, 1.4, '#6b4630');
      // books on the left
      for (let i = 1.4, n = 0; i < a / 2 - 2.6; n++) {
        const w = 1.3 + chance(n, row, 1) * 1.1;
        const h = 9 + chance(n, row, 2) * 4;
        const c = SPINES[Math.floor(chance(n, row, 3) * SPINES.length)];
        k.box(i, b - 2, z, w - 0.1, 1.2, h, (q) => (Math.abs(q.v - h + 2) < 0.5 || Math.abs(q.v - 2) < 0.4 ? '#e8c65a' : c));
        i += w;
      }
      // handles on the right, each over its label
      for (let n = 0; n < 5; n++) {
        const i = a / 2 + 2.6 + n * 4.1;
        const c = [BRASS, STEEL, '#d8d2c4', '#8a5a34', '#5b6b8a'][(n + row * 2) % 5];
        k.box(i - 0.9, b - 2, z + 5, 1.8, 0.5, 7, shade(c, 0.7));
        if ((n + row) % 3 === 0) k.ell(i, b - 0.6, z + 9, 0.95, 0.8, 2.2, c, { gloss: true });
        else if ((n + row) % 3 === 1) k.rod([i, b - 1, z + 9.4], [i + 1.9, b - 0.6, z + 9.4], 0.42, c);
        else k.wheel('j', i, b - 0.8, z + 8, 1.1, 0.4, (q) => (Math.hypot(q.u, q.v) < 0.6 ? '#4f3322' : c), { gloss: true });
        k.box(i - 1.1, b - 1.8, z + 1, 2.2, 0.5, 2.8, (q) => (q.f === 2 && Math.abs(q.v - 1.4) < 0.4 && q.u > 0.4 && q.u < 1.8 ? '#8a7d66' : PAPER));
      }
    }
  });
}

/** Shoeboxes thrown on a heap, their lids beside them: nothing in them any more. */
function emptyBoxes(it: IsoItem): KitSprite {
  const { a, b } = it;
  const COLOURS = ['#c49a6a', '#b0b8a0', '#c98a6a', '#8fa5b0', '#d8c08a'];
  return prop(a, b, (k) => {
    const open = (i: number, j: number, z: number, n: number) => {
      const c = COLOURS[n % COLOURS.length];
      k.box(i, j, z, 9, 6, 6.4, (q) => {
        if (q.f === 0) return Math.min(q.u, q.v, 9 - q.u, 6 - q.v) < 0.45 ? shade(c, 1.2) : shade(c, 0.42 + (q.v > 4 ? 0.14 : 0));
        if (q.f === 2 && q.u > 3 && q.u < 6 && q.v > 1.4 && q.v < 5) return Math.abs(q.v - 3.2) < 0.9 && q.u > 3.8 && q.u < 5.2 ? INK : '#fff8e2';
        return c;
      });
    };
    const lid = (i: number, j: number, z: number, n: number) => k.box(i, j, z, 9.4, 6.4, 1.4, COLOURS[n % COLOURS.length], { soft: 0.2 });
    // the back stacks, the front ones, the ones on top
    for (let n = 0; n < 5; n++) open(0.4 + (n % 2) * 0.4, 0.6, n * 6.4, n);
    for (let n = 0; n < 4; n++) open(10.6 - (n % 2) * 0.5, 0.4, n * 6.4, n + 2);
    lid(10.4, 0.6, 25.6, 3);
    for (let n = 0; n < 2; n++) open(1.4, 9.4 - n * 0.6, n * 6.4, n + 3);
    open(13.6, 8.6, 0, 1);
    lid(13, 11.6, 0, 4);
    // a lid that leans, a ribbon of paper
    k.quad([11.6, 16.6, 0], [18.4, 17.4, 0], [18.6, 15.2, 11], [11.8, 14.4, 11], (q) => (q.u < 0.05 || q.u > 0.95 || q.v > 0.93 ? '#a87f50' : '#d9b07a'));
    k.path([[20, 15, 0.6], [21.6, 16, 1.8], [22.4, 14.4, 0.8], [23, 16.4, 1.4]], 0.5, '#f4ecd6');
  });
}

/** A little table with cardboard people on it; one looks through a magnifying glass. */
function peopleTable(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 13;
  return prop(a, b, (k) => {
    for (const [i, j] of [[0.8, 0.8], [a - 2.4, 0.8], [0.8, b - 2.4], [a - 2.4, b - 2.4]]) k.box(i, j, 0, 1.6, 1.6, T - 1.6, OAK);
    k.box(0, 0, T - 1.8, a, b, 1.8, wood(PINE, 'i', 3.4), { soft: 0.3 });
    const person = (i: number, j: number, c: string, hair: string, n: number) => {
      // cut out of cardboard: flat, with a fold as a foot
      k.box(i - 1.1, j - 0.3, T, 2.2, 1.5, 0.4, CARD);
      k.box(i - 0.95, j, T, 1.9, 0.4, 5, (q) => (q.f === 2 && Math.abs(q.u - 0.95) < 0.16 && q.v < 4.4 ? shade(c, 0.6) : shade(c, 0.8)));
      k.box(i - 1.15, j, T + 4.6, 2.3, 0.4, 6, c);
      k.ell(i, j + 0.2, T + 12.8, 0.95, 0.4, 2.3, '#eec7a0');
      k.ell(i, j + 0.1, T + 14.2, 1.05, 0.42, 1.5, hair);
      if (n === 4) {
        k.rod([i + 1, j + 0.5, T + 7.4], [i + 2, j + 0.9, T + 9.4], 0.26, '#eec7a0');
        k.rod([i + 2, j + 1, T + 8.6], [i + 2.2, j + 1, T + 11], 0.2, OAK);
        k.wheel('j', i + 2.4, j + 1.1, T + 13.2, 1, 0.3, (q) => (Math.hypot(q.u, q.v) > 0.66 ? BRASS : '#cfe8f0'));
      }
    };
    const crowd: [number, number, string, string][] = [
      [3, 3, '#f0e8d8', '#8a8478'], [7, 2.4, '#2b3f66', '#1d2028'], [11.4, 3.2, '#8a5a34', '#5b3a22'], [16, 2.6, '#5d8a4b', '#c98a3a'],
      [20, 8.6, '#b8463c', '#4a3020'], [5, 7.6, '#7a5a96', '#2f2a26'], [10, 8.4, '#d9a72e', '#8a4a2a'], [20.8, 3.4, '#3f7a86', '#d8d2c4'],
    ];
    crowd.forEach((p, n) => person(...p, n));
    // scraps, and the scissors
    k.quad([13, 9, T + 0.2], [16.4, 8.4, T + 0.2], [15.8, 11, T + 0.2], [13.6, 11.4, T + 0.2], CARD);
  });
}

/** A pencil that is almost used up, and its shavings. */
const pencilStub = (it: IsoItem): KitSprite =>
  prop(it.a, it.b, (k) => {
    k.rod([1.4, 2.6, 0.9], [2.4, 2.6, 0.9], 0.85, '#e8a0a0');
    k.rod([2.4, 2.6, 0.9], [3.1, 2.6, 0.9], 0.9, '#c9d0d4');
    k.rod([3.1, 2.6, 0.9], [6, 2.6, 0.9], 0.85, '#f0b52e');
    k.rod([6, 2.6, 0.9], [7.4, 2.6, 0.9], 0.8, '#eed2a4', 0.3);
    k.rod([7.4, 2.6, 0.9], [8, 2.6, 0.9], 0.3, INK, 0.1);
    for (const [i, j, c] of [[4, 4.4, '#f0b52e'], [6.6, 0.8, '#d9b98a'], [2.6, 0.6, '#d9b98a']] as const) k.ell(i, j, 0.3, 0.8, 0.5, 0.6, c);
  });

/** One of the high chairs behind the long table: it looks at the visitor. */
function highChair(k: Kit, i: number, j: number, c: string) {
  k.box(i, j, 0, 6.4, 0.9, 29, (q) => (q.f === 2 && q.v > 15 && q.v < 26 && q.u > 1.1 && q.u < 5.3 ? shade(c, 1.12) : '#5b3a26'), { soft: 0.3 });
  k.box(i, j + 0.9, 9, 6.4, 5, 2, c, { soft: 0.4 });
}

/** The table of the last dinner: ten places, and at each of them what its guest left behind. At the head, a headset. */
function longTable(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 15;
  const [J, D] = [9, 14];
  return prop(a, b, (k) => {
    for (let n = 0; n < 5; n++) highChair(k, 14 + n * 13, 1.4 + (n % 2) * 0.5, ['#8a3f3a', '#3f5f7a', '#5a7a4a', '#c08a3a', '#6a4a6b'][n]);
    // the chair at the head stands empty: it looks along the table
    k.box(0.2, J + 3, 0, 0.9, 7.4, 30, (q) => (q.f === 1 && q.v > 15 && q.v < 27 && q.u > 1.2 && q.u < 6.2 ? '#c9a14a' : '#5b3a26'), { soft: 0.3 });
    k.box(1, J + 3, 10, 5, 7.4, 2, '#c9a14a', { soft: 0.4 });
    for (const i of [10, a - 5]) for (const j of [J + 1.4, J + D - 3.6]) k.box(i, j, 0, 2.2, 2.2, T - 2, '#5b3a26');
    // the cloth hangs down at the front and at the end
    k.box(7, J, T - 7, a - 8, D, 7, (q) => {
      const hem = q.f ? q.v < 1 : false;
      if (hem) return '#b8463c';
      if (q.f === 0 && Math.abs(q.v - D / 2) < 2) return Math.floor(q.u / 1.6) % 2 ? '#d8a08a' : '#e4b8a0';
      return q.f && q.u % 6 < 0.6 ? '#dcd3bf' : '#f2ebdb';
    }, { soft: 0.3 });
    // a plate and a cup for everyone
    const seats: [number, number][] = Array.from({ length: 5 }, (_, n): [number, number][] => [[17 + n * 13, J + 2.2], [17 + n * 13, J + D - 2.2]]).flat();
    seats.push([9.6, J + D / 2], [a - 3.4, J + D / 2]);
    for (const [i, j] of seats) {
      k.tube(i, j, T, 1.9, 0.6, (q) => (q.f ? '#cdd6d8' : Math.hypot(q.u, q.v) > 1.5 ? '#4a6a9a' : '#ffffff'));
      k.tube(i + 3, j, T, 0.75, 2.4, (q) => (q.f ? '#e8eef0' : '#7a4a2a'));
    }
    const z = T + 0.7;
    const back = (n: number): V3 => [21.6 + n * 13, J + 2.4, T];
    const near = (n: number): V3 => [23 + n * 13, J + D - 3, T];
    // the headset lies on the plate at the head of the table
    k.path([[8.4, J + 5.6, z + 0.6], [8.2, J + 7, z + 5], [9.6, J + 8.6, z + 5.6], [10.6, J + 9, z + 1]], 0.4, '#23262b');
    k.ell(8.4, J + 5.4, z + 1, 1, 1, 2, '#3a3f46', { gloss: true });
    k.ell(10.6, J + 9.2, z + 1, 1, 1, 2, '#3a3f46', { gloss: true });
    // the hand bell
    let [i, j] = back(0);
    k.turn(i, j, [[T, 1.7], [T + 1.4, 1.5], [T + 4.6, 0.9], [T + 5.6, 0.3]], BRASS, { gloss: true });
    k.rod([i, j, T + 5.4], [i, j, T + 10], 0.45, '#5b3a22');
    // the camera
    [i, j] = back(1);
    k.box(i - 1.8, j - 1.2, T, 3.8, 2.4, 6, (q) => (q.v > 4.8 ? '#8a5a34' : '#2a2c30'), { soft: 0.2 });
    k.wheel('j', i + 0.1, j + 1.8, T + 2.8, 1, 1.4, (q) => (q.f === 0 ? (Math.hypot(q.u, q.v) < 0.6 ? '#9cc7d8' : BRASS) : BRASS), { gloss: true });
    // the driver's lantern
    [i, j] = back(2);
    k.tube(i, j, T, 1.4, 1.4, '#3a4a42');
    k.tube(i, j, T + 1.4, 1.1, 4.6, '!#ffd873');
    k.tube(i, j, T + 6, 1.5, 1.6, '#3a4a42', { r2: 0.5 });
    k.path([[i - 1.2, j, T + 6], [i, j, T + 10], [i + 1.2, j, T + 6]], 0.22, '#3a4a42');
    // the little sack of flour
    [i, j] = back(3);
    k.turn(i, j, [[T, 1.7], [T + 2.6, 1.9], [T + 5.4, 1.1], [T + 6.2, 0.6], [T + 7.6, 1.1]], '#eee4cc');
    k.tube(i, j, T + 5.6, 0.8, 0.8, '#b8322c');
    // the letter that waited, against a cup
    [i, j] = back(4);
    k.quad([i - 2, j + 0.8, T], [i + 2.2, j + 0.8, T], [i + 2.2, j - 0.4, T + 5.4], [i - 2, j - 0.4, T + 5.4], (q) => (q.u > 0.7 && q.u < 0.9 && q.v > 0.56 && q.v < 0.86 ? '#b8463c' : Math.abs(q.v - 0.36) < 0.06 && q.u > 0.2 && q.u < 0.66 ? '#6a5c46' : PAPER));
    // at the front: a folded newspaper, coloured glass, the duck
    [i, j] = near(0);
    k.box(i - 1.6, j - 1.4, T, 5.2, 3.8, 0.7, (q) => (q.f ? '#c9c2b0' : q.v < 1 ? '#4a463e' : (q.v * 2.2) % 1 < 0.4 && Math.abs(q.u - 2.6) > 0.3 ? '#8d877a' : '#ece8dc'));
    [i, j] = near(2);
    k.quad([i - 1.4, j + 1, T + 0.2], [i + 1.8, j + 0.6, T + 0.2], [i + 1.4, j - 0.8, T + 5.6], [i - 0.6, j - 0.6, T + 6.4], (q) => (q.u + q.v < 0.8 ? '#d9543c' : q.u > 0.5 ? '#3f8fb0' : '#e8b83a'), { alpha: 0.85 });
    [i, j] = near(3);
    duck(k, i, j, T, 1, 1.9, true);
    // bread, a jug, candles
    k.ell(42, J + D / 2, T + 1.4, 3.2, 1.5, 3, (q) => (Math.abs((q.u * 1.1) % 1.6) < 0.3 ? '#e8c890' : '#b87a3a'));
    for (const c of [31, 57]) {
      k.tube(c, J + D / 2, T, 1.2, 0.8, BRASS, { gloss: true });
      k.tube(c, J + D / 2, T + 0.8, 0.45, 7, '#f6efdc');
      k.ell(c, J + D / 2, T + 9.6, 0.4, 0.4, 1.7, '!#ffcf5a');
    }
    // low stools at the front
    for (let n = 0; n < 5; n++) {
      const [ci, cj] = [18 + n * 13, b - 4 - (n % 2) * 0.6];
      for (const [x, y] of [[-1.8, -1.4], [1.4, -1.4], [-1.8, 1.2], [1.4, 1.2]]) k.box(ci + x, cj + y, 0, 0.7, 0.7, 7, '#5b3a26');
      k.tube(ci, cj, 7, 2.9, 1.6, (q) => (q.f ? '#6b4630' : ['#3f7a86', '#b8463c', '#d9a72e', '#5d8a4b', '#7a5a96'][n]));
    }
  });
}

/** The chair that is one too many, with a card on its seat; its back is to the visitor's right, so it looks along the table. */
function guestChair(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    const c = '#3f7a78';
    for (const [i, j, h] of [[1, 1, 11], [1, b - 2.4, 11], [a - 2.4, 1, 30], [a - 2.4, b - 2.4, 30]]) k.box(i, j, 0, 1.4, 1.4, h, '#6b4630', { soft: 0.2 });
    k.box(0.6, 0.6, 10, a - 1.4, b - 1.4, 2.6, c, { soft: 0.6 });
    k.box(a - 2.1, 1.6, 15, 0.9, b - 3.4, 13, c, { soft: 0.3 });
    k.box(a - 2.4, 1, 28, 1.4, b - 2, 2.4, '#8a5f3c', { soft: 0.3 });
    // the card, folded like a roof, with a small open door in place of a picture
    k.quad([2, 7.2, 12.8], [6.6, 7.2, 12.8], [6.6, 5.4, 19], [2, 5.4, 19], (q) => {
      const [x, y] = [q.u, q.v];
      if (Math.min(x, y, 1 - x, 1 - y) < 0.07) return '#cfc6ac';
      return x > 0.34 && x < 0.66 && y > 0.16 && y < 0.84 ? (x < 0.41 || x > 0.6 || y > 0.76 || (x < 0.52 && y < 0.78 - (x - 0.4)) ? '#33405e' : '#ffcf5a') : '#ffffff';
    });
  });
}

export const CHAPTER_020_PROPS: PropSet = { roomModel, paperLeaf, bookPile, mailTable, slipperRow, handleShelf, emptyBoxes, peopleTable, pencilStub, longTable, guestChair };
