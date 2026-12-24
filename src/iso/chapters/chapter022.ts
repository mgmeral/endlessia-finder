/** Props of Chapter 22, Half a Carpet: the loom and its cards, yarn, a sheep, the dye vats, and the small loom of the one who weaves at night. */
import { HALF, WIDE, hole } from '../../../shared/content/chapters/chapter-022/board';
import type { IsoItem } from '../../../shared/world/iso/types';
import { shade } from '../raster';
import { ZS, grit, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, STEEL, glint, lift, prop, type PropSet } from './kit';

const OAK = '#8a5c38';
const OAK_DARK = '#5f3d24';
const PAPER = '#f4ecd6';
const INK = '#2f2a26';
const IRON = '#3a3f45';
const DARK = '#7a2036';
const LIGHT = '#efe0bd';
const BAND = '#e2a92f';
const WARP = '#f3ecd8';
const DYES = ['#b8322c', '#d9992b', '#2f6f8c', '#5b3f7a', '#3f7a4a', '#8a4a2a'];
const TAU = Math.PI * 2;

/** The shuttle: a small boat of wood with a reel of yarn, along j. */
function shuttle(k: Kit, i: number, j: number, z: number, s = 1) {
  k.skin(18, 8, (u, v): V3 => {
    const w = Math.sin(u * Math.PI) ** 0.7 * 1.6 * s;
    return [i - w + v * 2 * w, j - 4.6 * s + u * 9.2 * s, z + 1.4 + Math.abs(u - 0.5) ** 2 * 11 * s - Math.sin(v * Math.PI) * 1.6 * s];
  }, (q) => (q.v < 0.14 || q.v > 0.86 ? '#e0b07a' : wood('#b97f4c', 'j', 2)(q)));
  k.rod([i, j - 2 * s, z + 2.4], [i, j + 2 * s, z + 2.4], 0.65 * s, (q) => shade('#c8463c', Math.sin(q.j * 9) > 0 ? 1.1 : 0.85));
  for (const e of [-1, 1]) k.ell(i, j + e * 4.6 * s, z + 1.6 + 2.8 * s, 0.35, 0.5, 0.9, STEEL);
}

/** One punched card; `row`: its holes. Stands or lies as its corners say. */
const holes = (row: number) => (q: Hit) => {
  const x = q.u * (WIDE + 1) - 0.5;
  return Math.hypot((x % 1) - 0.5, (q.v - 0.5) * 2.4) < 0.36 && x > 0 && x < WIDE && hole(row, Math.floor(x)) ? '#3a2c1c' : q.v < 0.06 || q.v > 0.94 ? '#c9b78c' : '#eadfba';
};

/** The big loom at the NW wall; it looks at +i. `knots`: the rows of the carpet from the bottom up, `threaded`: the shuttle is in and the box of cards is open. */
function carpetLoom(it: IsoItem): KitSprite {
  const { a, b } = it;
  const rows = String(it.p.knots).split(',').map(Number);
  const threaded = !!it.p.threaded;
  const W = 28;
  const ROW = 4.3;
  const base = 8;
  return prop(a, b, (k, f) => {
    // the frame: two posts, two beams
    for (const j of [0, W + 2.6]) {
      k.box(0, j, 0, 9, 2.4, 2.6, OAK_DARK, { soft: 0.3 });
      k.box(2, j, 2.6, 4, 2.4, 50, wood(OAK, 'z', 3), { soft: 0.4 });
      k.box(1.6, j - 0.2, 52, 4.8, 2.8, 2, '#a5754a', { soft: 0.5 });
    }
    k.wheel('j', 4.4, 2.5 + W / 2, 5.6, 1.9, W + 0.2, (q) => (q.f ? shade(LIGHT, 0.9) : OAK));
    k.wheel('j', 4.2, 2.5 + W / 2, 50, 1.7, W + 0.2, wood('#a5754a', 'j', 4));
    // the carpet, the threads over it
    k.quad([5.6, 2.8, base], [5.6, W + 2.2, base], [5.4, W + 2.2, 48.6], [5.4, 2.8, 48.6], (q) => {
      const x = q.u * WIDE;
      const y = (q.v * 40.6) / ROW;
      const at = Math.floor(y);
      const row = at < HALF ? rows[at] : at === HALF ? -1 : rows[at - 1];
      const thread = q.u * 44;
      if (at > 2 * HALF || row === undefined) return thread % 1 < 0.42 ? shade(WARP, thread % 2 < 1 ? 1 : 0.86) : null;
      if (row < 0) return (thread + Math.floor(y * 4)) % 4 < 1 ? '#b97f1e' : BAND;
      const c = hole(row, Math.min(WIDE - 1, Math.floor(x))) ? DARK : LIGHT;
      return shade(c, (thread % 1 < 0.2 ? 0.86 : 1) * ((y * 3) % 1 < 0.22 ? 0.88 : 1.02));
    });
    // the bar that carries the threads
    const bar = base + (Math.min(rows.length + (rows.length > HALF ? 1 : 1), 9) * ROW) + 2.4;
    if (rows.length === HALF) {
      k.rod([6.2, 1.2, bar + 6], [6.2, W + 3.8, bar + 6], 0.5, '#c99a64');
      k.wire([5.6, 2.8, base + 5 * ROW], [7.6, 1.6, base + 5 * ROW - 6 - f], '#c8463c', 2);
    }
    // the shelf of the shuttle: its place is empty, or it lies there
    k.box(6.4, 5, 3.4, 5.2, 15, 3, (q) => {
      if (q.f) return wood('#7a4f30', 'j', 3)(q);
      const [x, y] = [Math.abs(q.u - 2.6) / 1.5, Math.abs(q.v - 7.5) / 5];
      return x < Math.cos(Math.min(1, y) * Math.PI * 0.5) ** 0.7 && y < 1 ? '#2a1a10' : wood('#a5754a', 'j', 3)(q);
    }, { soft: 0.3 });
    if (threaded) shuttle(k, 9, 12.5, 5.6);
    // the box of cards beside it, a belt of cards up to the beam
    const J = W + 6;
    k.box(1.4, J, 0, a - 2.4, b - J - 0.6, 20, (q) => {
      const w = b - J - 0.6;
      if (q.f === 1 && q.u > 0.9 && q.u < w - 0.9 && q.v > 3 && q.v < 17) return threaded ? '#1a120c' : Math.min(q.u - 0.9, w - 0.9 - q.u, (q.v - 3) / ZS, (17 - q.v) / ZS) < 0.35 ? OAK_DARK : wood('#a5754a', 'z', 3)(q);
      return wood(OAK, q.f === 1 ? 'j' : 'i', 4)(q);
    }, { soft: 0.4 });
    if (threaded) {
      // the lid hangs open, the cards look out
      k.quad([a - 1, J + 0.6, 3], [a - 1, b - 1.4, 3], [a + 0.8, b - 1.4, -0.6 + 1], [a + 0.8, J + 0.6, 0.4], wood('#a5754a', 'j', 3));
      for (let n = 0; n < 5; n++) k.quad([a - 0.8 - n * 0.5, J + 1.4, 4 + n * 2], [a - 0.8 - n * 0.5, b - 2, 4 + n * 2], [a - 1 - n * 0.5, b - 2, 8.4 + n * 2], [a - 1 - n * 0.5, J + 1.4, 8.4 + n * 2], holes([91, 214, 57, 188, 239][n]));
    } else k.wheel('i', a - 0.8, J + (b - J) / 2 - 0.4, 10, 0.6, 0.6, BRASS);
    for (let n = 0; n < 7; n++) k.quad([4.4 + n * 0.1, J + 0.8, 21 + n * 4.3], [4.4 + n * 0.1, b - 1.6, 21 + n * 4.3], [4.5 + n * 0.1, b - 1.6, 24.8 + n * 4.3], [4.5 + n * 0.1, J + 0.8, 24.8 + n * 4.3], holes([173, 94, 203, 117, 230, 61, 155][n]));
    k.wheel('j', 4.6, (J + b - 1) / 2, 52, 2, b - J - 1, wood('#a5754a', 'j', 3));
    for (const j of [J - 0.2, b - 1.6]) k.box(3.6, j, 20, 1.6, 1.2, 31, OAK_DARK);
  }, rows.length === HALF ? 2 : 1, 1.4);
}

/** Shelves of yarn with a label under each colour; one place is empty. They look at +i. */
function yarnShelf(it: IsoItem): KitSprite {
  const { a, b } = it;
  const H = 47;
  const n = 5;
  const w = (b - 1) / n;
  const YARN = ['#a8252f', '#d9992b', '#2f6f8c', '#7a4a8c', '#4f8a5a', '#c97a4e', '#efe0bd', '#33405e', '#d97a8a', '#6b4a34', '#8fae5a', '#e8c676', '#5a8fb0', '#b0503c', '#9a8f7a'];
  return prop(a, b, (k) => {
    k.box(0, 0, 0, 1, b, H, wood(shade(OAK, 0.66), 'z', 4));
    for (let s = 0; s < 4; s++) k.box(0, 0, s * 15, a, b, 1.6, (q) => {
      // a paper label in the middle of each place
      const x = ((q.u - 0.5) / w) % 1;
      return q.f === 1 && s < 3 && q.v > 0.2 && q.v < 1.5 && Math.abs(x - 0.5) < 0.3 ? PAPER : wood(shade(OAK, 1.08), 'j', 4)(q);
    });
    for (let m = 0; m <= n; m++) k.box(0, m * w, 0, a, 0.8, H, wood(OAK, 'z', 3));
    for (let s = 0; s < 3; s++) for (let m = 0; m < n; m++) {
      if (s === 1 && m === 3) continue;
      const c = YARN[(s * n + m) % YARN.length];
      const wool = (q: Hit) => shade(c, Math.sin(q.z * 1.1 + q.j * 2.6) > 0.3 ? 0.8 : 1.06);
      const [j, z] = [0.8 + m * w, s * 15 + 1.6];
      for (const [dj, dz] of [[2.4, 0], [w - 2.8, 0], [w / 2 - 0.2, 4.4]]) k.ell(5, j + dj, z + 4 + dz, 2.3, 2, 4.2, wool);
    }
  });
}

/** A spinning wheel; the big wheel looks at +j. */
function spinningWheel(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = b / 2;
  return prop(a, b, (k) => {
    k.box(2, m - 1.4, 9, a - 3, 2.8, 2.2, wood(OAK, 'i', 3), { soft: 0.4 });
    for (const [i, j] of [[3, m - 3], [3, m + 3], [a - 2.4, m - 3], [a - 2.4, m + 3]]) k.rod([i + (i < 6 ? 1.4 : -1.4), m + (j - m) * 0.4, 9], [i, j, 0], 0.5, OAK_DARK);
    const [ci, cz, r] = [6, 24, 5.6];
    for (const j of [m - 1.8, m + 1.4]) k.box(ci - 0.5, j, 11, 1, 0.6, 14, OAK_DARK);
    k.wheel('j', ci, m - 0.5, cz, r, 1, (q) => {
      const d = Math.hypot(q.u, q.v) / r;
      if (d > 0.82 || q.f) return wood('#b07a48', 'i', 2)(q);
      if (d < 0.16) return BRASS;
      return (((Math.atan2(q.v, q.u) + TAU) / TAU) * 8) % 1 < 0.2 ? '#8a5c38' : null;
    });
    // the head: a bobbin with yarn, a tuft of wool on a stick
    k.box(a - 4.4, m - 1.6, 11, 1.2, 3.2, 7, OAK_DARK);
    k.rod([a - 5.6, m, 17.4], [a - 1.2, m, 17.4], 1, (q) => shade('#efe0bd', Math.sin(q.i * 8) > 0 ? 1.05 : 0.86));
    k.wire([ci, m, cz + r * ZS - 1], [a - 5, m, 19], '#efe0bd', 1);
    k.wire([ci, m, cz - r * ZS + 1], [a - 5, m, 16], '#efe0bd', 1);
    k.rod([a - 1.6, m - 2.4, 9], [a - 1.6, m - 2.4, 27], 0.4, OAK_DARK);
    k.ell(a - 1.6, m - 2.4, 29, 1.7, 1.7, 5.4, grit('#f3ecd8', 0.1));
    k.box(3.4, m - 1.4, 1.6, 5, 2.8, 0.8, OAK);
  });
}

/** A sheep in a striped jumper; it chews. */
function jumperSheep(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = b / 2;
  const SKIN = '#e9d9c2';
  return prop(a, b, (k, f) => {
    for (const [i, j] of [[3, m - 1.8], [3, m + 1.8], [9.4, m - 1.8], [9.4, m + 1.8]]) k.rod([i, j, 9], [i, j, 0.6], 0.7, '#4a4038', 0.6);
    // the jumper: stripes round the body, a turned-up edge at both ends
    k.ell(6.2, m, 14, 5.4, 3.4, 8, (q) => {
      const x = (q.i - 0.8) / 10.8;
      const c = x < 0.1 || x > 0.88 ? SKIN : x < 0.2 || x > 0.78 ? '#c8463c' : Math.floor(q.i * 1.1) % 3 === 0 ? '#f4ecd6' : '#3f7a8c';
      return shade(c, Math.sin(q.i * 9 + q.z * 2) > 0.5 ? 0.9 : 1.03);
    });
    k.ell(0.8, m, 14, 1, 1, 2.4, SKIN);
    // the neck, the head to the side, a jaw that moves
    k.rod([10.4, m, 17], [12, m + 0.6, 22], 1.7, '#c8463c', 1.5);
    k.ell(12.6, m + 1.2, 25, 1.9, 1.9, 4.6, '#efe4d2');
    k.ell(13.8, m + 2.2, 22.6 - f * 0.7, 1.2 + f * 0.1, 1.3, 2.4, '#d9c4aa');
    k.ell(12.2, m + 0.8, 29.4, 1.3, 1.3, 1.8, grit('#fffaf0', 0.08));
    for (const [i, j] of [[11.2, m + 2.6], [14, m - 0.4]]) k.ell(i, j, 26, 0.9, 0.9, 1.1, SKIN);
    for (const [i, j] of [[13, m + 3], [14.3, m + 1.7]]) k.dot(i, j, 25.6, 2, 2, INK);
  }, 2, 1.4);
}

/** A desk with a thick open book, a tuft of wool in it, an ink pot. The page looks at +j. */
function orderDesk(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 15;
  return prop(a, b, (k) => {
    for (const [i, j] of [[0.6, 0.6], [a - 2, 0.6], [0.6, b - 2], [a - 2, b - 2]]) k.box(i, j, 0, 1.4, 1.4, T - 3, OAK_DARK);
    k.box(0, 0, T - 5, a, b, 5, (q) => (q.f && Math.hypot(q.u - (q.f === 1 ? b : a) / 2, (q.v - 2.4) / ZS) < 0.45 ? BRASS : wood(OAK, q.f === 1 ? 'j' : 'i', 4)(q)), { soft: 0.3 });
    // the book: a red back, two thick halves, writing
    const [m, y0, y1] = [a / 2 + 0.6, 1.6, b - 2];
    k.box(m - 6, y0 - 0.4, T, 12, y1 - y0 + 0.8, 0.8, '#8a2f2a', { soft: 0.3 });
    for (const side of [-1, 1]) k.skin(14, 10, (u, v): V3 => [m + side * u * 5.6, y0 + v * (y1 - y0), T + 1.2 + Math.sin(Math.min(1, u * 1.3 + 0.12) * Math.PI) * 2], (q) => {
      const line = q.v * 11;
      if (q.u < 0.05) return '#c9bc98';
      if (side < 0 && q.v > 0.14 && q.v < 0.4 && Math.abs(q.u - 0.5) < 0.3) return (Math.floor(q.u * 14) + Math.floor(q.v * 20)) % 2 ? DARK : LIGHT;
      return line % 1 < 0.34 && q.u > 0.14 && q.u < 0.9 - (Math.floor(line) % 3) * 0.14 && line > 1 && line < 10 ? '#6d6354' : PAPER;
    });
    for (let n = 0; n < 5; n++) k.ell(m + 0.4 + (n % 2) * 0.7, y1 + 0.4 + n * 0.16, T + 2.6 + (n % 3) * 0.7, 0.8, 0.8, 1.3, grit('#d97a8a', 0.14));
    k.tube(a - 1.8, 2, T, 1, 3, '#2f4f5a', { gloss: true });
    k.rod([a - 1.8, 2, T + 3], [a - 0.4, 0.8, T + 13], 0.22, PAPER, 0.6);
  });
}

/** The bench of the weaver with two thick books on it. */
function weaverBench(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const j of [1.6, b - 3]) for (const i of [0.6, a - 1.8]) k.box(i, j, 0, 1.2, 1.4, 9.6, OAK_DARK);
    k.box(0, 0, 9.6, a, b, 1.8, wood('#a5754a', 'j', 4), { soft: 0.4 });
    // the books: thick, never opened, with a hollow on top
    const book = (z: number, c: string, d: number) => {
      const [w, h] = [a - 1.4, 5.6];
      k.box(0.7 + d, b / 2 - 5 - d, z, w, 10, h, (q) => {
        if (q.f === 1) return q.v < 0.8 || q.v > h - 0.8 ? c : q.v % 0.9 < 0.4 ? '#cfc4a2' : PAPER;
        if (q.f === 2) return Math.abs(q.v - h / 2) < 1 && q.u > 1.4 && q.u < w - 1.4 ? BRASS : c;
        const dent = Math.hypot((q.u - w / 2) / 2.6, (q.v - 5) / 3.6);
        return shade(c, dent < 1 ? 0.78 + dent * 0.12 : 1.1);
      }, { soft: 0.3 });
    };
    book(11.4, '#2f5f6a', 0.3);
    book(17, '#8a3a34', -0.2);
  });
}

/** Big shears with a note on a string. */
function carpetShears(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(it.a, it.b, (k) => {
    for (const s of [-1, 1]) {
      k.quad([4, 3 + s * 0.2, z + 0.8], [10, 3 - s * 1.6, z + 0.8], [9.6, 3 - s * 0.7, z + 0.8], [4, 3 + s * 1.2, z + 0.8], (q) => (q.v > 0.7 ? '#eef3f5' : '#aab6bd'), { gloss: true });
      k.path([[4.2, 3 + s * 0.4, z + 0.9], [2.8, 3 + s * 1.6, z + 0.9], [1, 3 + s * 2.2, z + 0.9], [0.4, 3 + s * 1.2, z + 0.9], [1.4, 3 + s * 0.5, z + 0.9], [3, 3 + s * 0.6, z + 0.9]], 0.42, IRON);
    }
    k.ell(4.2, 3, z + 1.4, 0.6, 0.6, 1, BRASS, { gloss: true });
    k.quad([3.4, 5, z + 0.3], [7.4, 4.8, z + 0.3], [7.6, 6.8, z + 0.3], [3.6, 7, z + 0.3], (q) => (q.v % 0.4 < 0.14 && q.u > 0.14 && q.u < 0.86 ? '#6d6354' : PAPER));
  });
}

/** The machine that punches the cards: a table, a press with a lever, a card half through it, round bits on the floor. */
function cardPunch(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 14;
  return prop(a, b, (k) => {
    for (const [i, j] of [[1, 1], [a - 2.6, 1], [1, b - 2.6], [a - 2.6, b - 2.6]]) k.box(i, j, 0, 1.6, 1.6, T - 2, OAK_DARK);
    k.box(0, 0, T - 2, a, b, 2.2, wood('#a5754a', 'i', 4), { soft: 0.3 });
    // the card on the table; the press stands over it
    k.quad([3, b - 4.4, T + 0.6], [a - 2, b - 4.4, T + 0.6], [a - 2, b - 1, T + 0.6], [3, b - 1, T + 0.6], (q) => (q.u < 0.62 ? holes(0b01011)(q) : '#eadfba'));
    for (const i of [3.4, a - 5.8]) k.box(i, 2.4, T + 0.2, 2.4, 3, 18, IRON, { soft: 0.4 });
    k.box(2.8, 1.8, T + 18, a - 5, 4.2, 4.6, (q) => (q.f === 2 && q.v > 1.4 && q.v < 3.2 && q.u > 2 && q.u < a - 7 ? BRASS : '#4f5a62'), { soft: 0.6, gloss: true });
    k.box(4.2, 3.2, T + 8, a - 8, 6.6, 3.4, '#5f6b74', { soft: 0.4, gloss: true });
    for (let n = 0; n < 4; n++) k.tube(5.6 + n * 2.4, 8.4, T + 2.4, 0.5, 6, STEEL, { gloss: true });
    k.rod([a / 2 - 0.6, 4, T + 11], [a / 2 - 0.6, 4, T + 26], 0.9, STEEL);
    k.rod([a / 2 - 0.6, 4, T + 25], [a - 0.4, 9, T + 21], 0.7, IRON, 0.7);
    k.ell(a - 0.2, 9.2, T + 21, 1.3, 1.3, 3, '#b0303c', { gloss: true });
    for (const [i, j] of [[4, b + 0.6], [9, b - 1], [12, b + 0.2], [a - 0.6, b - 5], [a, b - 1.4], [15, b - 2]]) k.ell(i, j, 0.2, 0.5, 0.5, 0.2, '#eadfba');
  });
}

/** Shelves with packs of cards tied together, the ends hang down. They look at +i. */
function cardRack(it: IsoItem): KitSprite {
  const { a, b } = it;
  const H = 46;
  const w = (b - 1) / 4;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, 1, b, H, wood(shade(OAK, 0.66), 'z', 4));
    for (const z of [0, 22.4, H - 1.4]) k.box(0, 0, z, a, b, 1.6, wood(shade(OAK, 1.08), 'j', 4));
    for (let m = 0; m <= 4; m++) k.box(0, m * w, 0, a, 1, H, wood(OAK, 'z', 3));
    for (let s = 0; s < 2; s++) for (let m = 0; m < 4; m++) {
      const [j, z] = [1.6 + m * w, s * 22.4 + 1.6];
      const n = 5 + ((s * 3 + m * 2) % 4);
      for (let c = 0; c < n; c++) k.box(2, j, z + c * 1.3, a - 3, w - 2.2, 1.1, c % 2 ? '#eadfba' : '#d3c496');
      k.box(1.8, j + w / 2 - 1.6, z, a - 2.6, 0.6, n * 1.3 + 0.3, ['#a8353f', '#2f6f8c', '#d9992b', '#4f8a5a'][(s + m) % 4]);
      // the last cards of the pack hang over the edge
      for (let c = 0; c < 2; c++) k.quad([a - 0.6, j + 0.2, z + n * 1.3 - 1 - c * 4], [a - 0.6, j + w - 2.4, z + n * 1.3 - 1 - c * 4], [a - 0.6 - (c ? 0 : 0.6), j + w - 2.4, z + n * 1.3 + 2.6 - c * 4], [a - 0.6 - (c ? 0 : 0.6), j + 0.2, z + n * 1.3 + 2.6 - c * 4], holes([91, 60, 182, 211, 46, 117, 204, 153][s * 4 + m] ^ (c * 24)));
    }
    k.box(1.6, 5, H, 5, 9, 4, '#d3c496');
    k.box(1.6, 25, H, 5, 9, 6.4, '#eadfba');
  });
}

/** A box full of the round bits that the punch cuts out; a few fell beside it. */
function dotBox(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(1, 1, 0, a - 3, b - 3, 9, (q) => {
      if (q.f === 0) return Math.min(q.u, a - 3 - q.u, q.v, b - 3 - q.v) < 0.6 ? '#8f6a44' : '#5c452c';
      const w = q.f === 1 ? b - 3 : a - 3;
      // a label with a round hole drawn on it
      if (q.u > 1.4 && q.u < w - 1.4 && q.v > 2.6 && q.v < 7) return Math.abs(Math.hypot(q.u - w / 2, (q.v - 4.8) / ZS) - 0.6) < 0.16 ? INK : PAPER;
      return wood('#a5754a', q.f === 1 ? 'j' : 'i', 3)(q);
    }, { soft: 0.3 });
    for (let n = 0; n < 70; n++) {
      const [u, v] = [(n * 0.7549) % 1, (n * 0.5698 + 0.13) % 1];
      const up = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 3.4;
      k.ell(1.9 + u * (a - 4.8), 1.9 + v * (b - 4.8), 9 + up, 0.62, 0.62, 0.4, ['#fffaf0', '#eadfba', '#d9c792'][n % 3]);
    }
    for (const [i, j] of [[a - 0.8, 2], [a - 1.2, 5], [a, 7.4], [6, b - 0.6], [3, b - 1], [a - 1, b - 0.4]]) k.ell(i, j, 0.2, 0.55, 0.55, 0.3, '#fffaf0');
  });
}

/** A blue glass bead with an eye. */
function eyeBead(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(it.a, it.b, (k) => {
    k.wheel('i', 2.4, 2.4, z + 5.8, 2.4, 1, (q) => {
      const d = Math.hypot(q.u, q.v) / 2.4;
      return q.f || d > 0.78 ? '#1f4fa0' : d > 0.54 ? '#f6fbff' : d > 0.28 ? '#6fc0e6' : '#16202e';
    }, { gloss: true });
    k.path([[2.2, 2.4, z + 11.4], [1.8, 1.6, z + 14], [2.2, 2.4, z + 16], [2.4, 3.2, z + 14], [2.2, 2.4, z + 11.4]], 0.2, '#c8463c');
  });
}

/** A vat of dye. `c`: its colour, `boat`: the shuttle swims in it, `rings`: something was taken out of it. */
function dyeVat(it: IsoItem): KitSprite {
  const { a, b } = it;
  const dye = DYES[Number(it.p.c ?? 0) % DYES.length];
  const [m, n] = [a / 2, b / 2];
  const r = a / 2 - 0.3;
  return prop(a, b, (k, f) => {
    k.tube(m, n, 0, r - 0.6, 13, (q) => {
      if (q.f === 0) {
        const d = Math.hypot(q.i - m, q.j - n);
        if (d > r - 0.9) return '#b08456';
        const wave = it.p.rings ? Math.abs(((d - f * 0.6 + 6) % 1.8) - 0.9) < 0.22 && d < 4.6 : Math.sin(d * 2.2 + Math.atan2(q.j - n, q.i - m) * 2) > 0.86;
        return shade(dye, wave ? 1.5 : d > r - 1.6 ? 0.8 : 1.06);
      }
      if ((q.v > 2 && q.v < 3.6) || (q.v > 9.4 && q.v < 11)) return IRON;
      // a run of dye down the side
      if (q.v > 4 && Math.abs(((q.u + 0.5) % 1) - 0.7) < 0.03) return dye;
      return shade('#9a6d42', (q.u * 18) % 1 < 0.14 ? 0.66 : 0.92 + 0.14 * ((Math.floor(q.u * 18) * 0.37) % 1));
    }, { r2: r });
    if (it.p.boat) {
      k.quad([m - 2.4, n - 4.8, 13.2], [m + 2.4, n - 4.8, 13.2], [m + 2.4, n + 4.8, 13.2], [m - 2.4, n + 4.8, 13.2], (q) => (Math.hypot((q.u - 0.5) * 2, (q.v - 0.5) * 2) < 0.95 ? shade(dye, 1.45) : null));
      shuttle(k, m, n, 13.6 + f * 0.6, 1.2);
      if (f) glint(k, m, n - 5, 21);
    } else if (!it.p.rings) k.rod([m - 1, n + 1, 13], [m - 3.4, n - 2.6, 27], 0.5, '#c9a878');
  }, it.p.boat || it.p.rings ? 2 : 1, 1.6);
}

/** Dyed wool on a line along the NW wall; the last piece drips. */
function skeinLine(it: IsoItem): KitSprite {
  const { a, b } = it;
  const H = 44;
  return prop(a, b, (k, f) => {
    for (const j of [0.6, b - 1.8]) {
      k.box(1.4, j, 0, 1.2, 1.2, H + 2, OAK_DARK);
      k.box(0, j - 0.2, 0, a - 1, 1.6, 1.4, OAK_DARK);
    }
    k.rod([2, 0.6, H], [2, b - 0.6, H], 0.45, '#c99a64');
    const n = 6;
    for (let m = 0; m < n; m++) {
      const j = 3.6 + m * ((b - 7) / (n - 1)) - 1;
      const c = DYES[m];
      const len = 22 + ((m * 5) % 7);
      k.skin(14, 26, (u, v): V3 => [2 + Math.sin(u * Math.PI) * 1.4, j - 1.4 + u * (4.4 - Math.sin(v * Math.PI) * 0.8), H + 1 - v * len], (q) => shade(c, Math.sin(q.u * 40) > 0 ? 1.08 : 0.8));
      k.box(1.6, j + 0.2, H - len + 1.6, 2.2, 1.4, 1.6, shade(c, 0.7));
      if (m === n - 1) {
        k.ell(3, j + 0.8, f ? 5 : 13, 0.4, 0.4, 1.2, c, { gloss: true });
        k.ell(3.2, j + 0.8, 0.2, 2 + f * 0.4, 2 + f * 0.4, 0.3, shade(c, 1.1), { gloss: true });
      }
    }
  }, 2, 1.8);
}

/** Two small wet gloves with drops of wax on their fingers. */
function wetGloves(it: IsoItem): KitSprite {
  const z = lift(it);
  const RUBBER = '#d9702e';
  return prop(it.a, it.b, (k) => {
    k.ell(4, 3.4, z + 0.1, 4.2, 3, 0.4, '#5f86a0', { gloss: true });
    for (const [j, s] of [[1.6, 1], [5, -1]]) {
      k.box(0.8, j - 0.9, z + 0.4, 3, 1.9, 1.2, RUBBER, { soft: 0.6, gloss: true });
      k.box(0.5, j - 1.1, z + 0.4, 0.8, 2.3, 1.5, shade(RUBBER, 0.8), { soft: 0.4 });
      for (let n = 0; n < 4; n++) {
        const y = j - 0.7 + n * 0.5;
        const tip = 5.6 + [0, 0.6, 0.5, -0.2][n];
        k.rod([3.6, y, z + 1], [tip, y, z + 1], 0.32, RUBBER, 0.3, { gloss: true });
        k.ell(tip, y, z + 1.3, 0.42, 0.36, 0.8, '#fbeeb0');
      }
      k.rod([2.4, j + s * 0.8, z + 1], [3.6, j + s * 1.6, z + 1], 0.32, RUBBER, 0.3, { gloss: true });
    }
  });
}

/** The small loom of the night: a carpet of fifty squares, `done` of them woven, the last thread still swinging. It looks at +i. */
function nightLoom(it: IsoItem): KitSprite {
  const { a, b } = it;
  const done = Number(it.p.done ?? 0);
  const W = b - 4;
  const SQ = ['#c8463c', '#e2a92f', '#2f6f8c', '#4f8a5a', '#7a4a8c'];
  return prop(a, b, (k, f) => {
    for (const j of [0, b - 1.8]) {
      k.box(0.6, j, 0, a - 1.2, 1.8, 2, OAK_DARK, { soft: 0.3 });
      k.box(2, j, 2, 2.6, 1.8, 34, wood('#a5754a', 'z', 3), { soft: 0.4 });
    }
    k.wheel('j', 3.6, b / 2, 6, 1.4, W + 0.4, '#a5754a');
    k.wheel('j', 3.4, b / 2, 34, 1.2, W + 0.4, '#a5754a');
    // ten squares in a row, five rows, from the bottom up; it starts at the left
    k.quad([4.6, 2, 7.6], [4.6, b - 2, 7.6], [4.4, b - 2, 33], [4.4, 2, 33], (q) => {
      const [x, y] = [q.u * 10, q.v * 5];
      const at = Math.floor(y) * 10 + Math.floor(x);
      if (at >= done) return (q.u * 50) % 1 < 0.4 ? WARP : null;
      const e = Math.min(x % 1, 1 - (x % 1), y % 1, 1 - (y % 1));
      const lit = Math.hypot((x % 1) - 0.5, (y % 1) - 0.45) < 0.26;
      return e < 0.1 ? '#3a2a22' : lit ? '#ffe9a8' : SQ[(at * 3 + Math.floor(at / 10)) % 5];
    });
    const [j, z] = [2 + ((done % 10) / 10) * (b - 4), 7.6 + (Math.floor(done / 10) + 0.4) * 5.1];
    k.path([[4.8, j, z], [5.6, j + (f ? 0.9 : -0.5), z - 5], [5.8, j + (f ? 1.8 : -1.2), z - 11]], 0.28, '#e2a92f');
    k.ell(5.8, j + (f ? 1.8 : -1.2), z - 12, 0.6, 0.6, 1.6, '#e2a92f');
  }, 2, 1.6);
}

/** Rolled carpets on a rack, a label on each. Their ends look at +i. */
function carpetRolls(it: IsoItem): KitSprite {
  const { a, b } = it;
  const C = [['#a8353f', '#7a1f2a'], ['#cbbf9d', '#8f8468'], ['#3f6f8c', '#e2a92f'], ['#6a4a7a', '#d9b27a'], ['#4f7a4a', '#efe0bd'], ['#b0703a', '#5f3d24']];
  return prop(a, b, (k) => {
    for (const j of [0, b - 1.4]) k.box(2, j, 0, a - 5, 1.4, 24, wood(OAK_DARK, 'z', 3));
    k.box(1, 0, 0, a - 3, b, 1.4, OAK_DARK);
    const r = (b - 3) / 6;
    const spots = [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [1, 2]];
    spots.forEach(([x, y], n) => {
      const [j, z] = [1.5 + r + x * 2 * r, 1.4 + r * ZS + y * r * 1.74 * ZS];
      const [c, d] = C[n];
      k.wheel('i', a / 2 - 0.6, j, z, r, a - 2.4 + (n % 2), (q) => {
        if (q.f === 0) return Math.abs(((Math.hypot(q.u, q.v) / r) * 3.4 + Math.atan2(q.v, q.u) / TAU + 3) % 1) < 0.3 ? shade(c, 0.6) : c;
        return q.v % 5 < 1 ? d : c;
      });
      const face = a - 1.7 + (n % 2) / 2;
      k.wire([face, j, z - r * 0.3], [face + 0.2, j + 0.5, z - r * ZS * 0.7], INK, 1);
      k.quad([face + 0.2, j - 0.2, z - r * ZS * 0.7 - 3], [face + 0.2, j + 1.6, z - r * ZS * 0.7 - 3], [face + 0.2, j + 1.6, z - r * ZS * 0.7], [face + 0.2, j - 0.2, z - r * ZS * 0.7], PAPER);
    });
  });
}

/** A lantern with a honey-yellow candle, and an empty box with a bee on it. */
function candleLantern(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(it.a, it.b, (k, f) => {
    // the box: open, empty
    k.box(6.6, 1.6, z, 4.6, 5.6, 4, (q) => {
      if (q.f === 0) return Math.min(q.u, 4.6 - q.u, q.v, 5.6 - q.v) < 0.4 ? '#d9b27a' : '#4a3626';
      const [x, y] = [q.u - (q.f === 1 ? 2.8 : 2.3), (q.v - 2) / ZS];
      if (Math.hypot(x / 1.1, y / 0.6) < 1) return Math.floor((x + 3) * 2.4) % 2 ? INK : '#f0b02e';
      if (Math.hypot((x + 0.1) / 0.6, (y - 0.7) / 0.34) < 1) return '#ffffff';
      return '#e8d6a8';
    });
    // the lantern: a foot, four posts, a candle, a roof with a ring
    const [m, n] = [3, 4];
    k.box(m - 2.4, n - 2.4, z, 4.8, 4.8, 1.2, IRON, { soft: 0.3 });
    k.tube(m, n, z + 1.2, 1, 7.4, '#ecc24a');
    k.ell(m, n, z + 10.4 + f * 0.4, 0.6, 0.6, 2.2 + f * 0.3, '!#fff0b0');
    for (const [i, j] of [[-2.2, 2.2], [2.2, -2.2]]) k.rod([m + i, n + j, z + 1], [m + i, n + j, z + 15], 0.24, IRON);
    k.box(m - 2.4, n - 2.4, z + 15, 4.8, 4.8, 1, IRON);
    k.turn(m, n, [[z + 16, 2.6], [z + 19, 1], [z + 20.4, 0.8]], IRON);
    k.path([[m, n - 1, z + 20], [m, n - 1, z + 23], [m, n + 1, z + 23], [m, n + 1, z + 20]], 0.24, BRASS);
  }, 2, 2.6);
}

export const CHAPTER_022_PROPS: PropSet = { carpetLoom, yarnShelf, spinningWheel, jumperSheep, orderDesk, weaverBench, carpetShears, cardPunch, cardRack, dotBox, eyeBead, dyeVat, skeinLine, wetGloves, nightLoom, carpetRolls, candleLantern };
