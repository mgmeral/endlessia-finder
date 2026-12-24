/** Props of Chapter 30, The Moody Lamps: a cabinet with nine lamps that meddle, wicks, an oven for glass, the desks of a master and an apprentice, lamps on trial with their moths, and somebody in an armchair who for once did not run away. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, grit, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, HOLE, STEEL, glint, prop, type PropSet } from './kit';

const OAK = '#9a6e42';
const OAK_DARK = '#5f4028';
const PAPER = '#f6eed8';
const INK = '#2f2620';
const RED = '#c8463c';
const CREAM = '#ffeec4';
const TEAL = '#3f7f8c';
const WAX = '#f4dc9c';
const BRICK = '#b0603f';
const TAU = Math.PI * 2;

const leg = (k: Kit, i: number, j: number, h: number, c = OAK_DARK) => k.turn(i, j, [[0, 0.7], [h * 0.3, 0.9], [h * 0.8, 0.7], [h, 1.1]], c);

/** The nine lamps as the front of the cabinet shows them, in the order in which they hang. */
const SHAPES: readonly (readonly string[])[] = [
  ['...#######...', '..##.###.##..', '.##...#...##.', '.###.###.###.', '######.######', '.###.###.###.', '.##...#...##.', '..##.###.##..', '...#######...'],
  ['#.#.#.#.#.#.#', '#############', '#.....#.....#', '#...##.##...#', '#.##.....##.#', '#...##.##...#', '#.....#.....#', '#############', '#.#.#.#.#.#.#'],
  ['......#......', '......##.....', '...##.###....', '..###.####...', '.####.#####..', '......#......', '#############', '.###########.', '..#########..'],
  ['....##.##....', '...###.###...', '...###.###...', '....##.##....', '..#########..', '.##.##.##.##.', '###.##.##.###', '.##.##.##.##.', '..#########..'],
  ['...#####.....', '..##...##.#.#', '.##.###.##.#.', '.#.##.##.#.##', '.#.#..##.#.##', '.##.#...#####', '..##.#######.', '...#########.', '############.'],
  ['....#####....', '...##...##...', '..##..#..##..', '..#..##...#..', '..#.##....#..', '..##.....##..', '...##...##...', '....#####....', '......#......', '.....###.....'],
  ['...####......', '..##.###.....', '########.....', '..#####.....#', '...###.....##', '..###########', '.####...####.', '.#####.#####.', '..#########..', '....#####....'],
  ['.....###.....', '.....###.....', '......#......', '.....###.....', '....#####....', '...###.###...', '...#.....#...', '...###.###...', '...#######...', '...#######...'],
  ['....#####....', '...#.###.#...', '..##.###.##..', '..##.###.##..', '..##.###.##..', '...#.###.#...', '....#####....', '.....#.#.....', '.....###.....', '.....###.....'],
];

/** The cabinet of the nine first tries, three to a row, behind glass. `air`: its flap at the top is held up; `lit`: the lamps that burn. It looks at +j. */
function moodCabinet(it: IsoItem): KitSprite {
  const { a, b } = it;
  const air = !!it.p.air;
  const lit = new Set(String(it.p.lit ?? '').split(',').filter(Boolean).map(Number));
  const [W, H, Z] = [(a - 4) / 3, 17, 9];
  return prop(a, b, (k, f) => {
    for (const [i, j] of [[2, 2], [a - 2, 2], [2, b - 2], [a - 2, b - 2]]) leg(k, i, j, 8);
    k.box(0, 0, 6, a, b, 3 * H + 7, wood(OAK_DARK, 'z', 6), { soft: 0.3 });
    k.box(2, b - 0.4, Z, a - 4, 0.5, 3 * H, (q) => {
      if (q.f !== 2) return OAK_DARK;
      const c = Math.min(2, Math.floor(q.u / W));
      const r = 2 - Math.min(2, Math.floor(q.v / H));
      const [x, y] = [Math.floor((q.u - (c + 0.5) * W) * 2 + 6.5), Math.floor(q.v - (2 - r) * H)];
      if (q.u - c * W < 0.5 || y >= H - 1) return OAK;
      const n = r * 3 + c;
      const on = lit.has(n);
      const shape = SHAPES[n];
      const row = shape[shape.length - 1 - (y - 4)];
      if (row?.[x] === '#') return on ? (y - 4 > shape.length / 2 ? '!#ffe9a0' : '!#ffc85a') : '#8a8478';
      // the inside of a lamp glows less, its foot is of brass
      if (y > 1 && y < 4 && x > 3 && x < 9) return BRASS;
      if (y <= 1) return '#7a5634';
      const d = Math.hypot(x - 6, y - 4 - shape.length / 2);
      if (!on) return '#2a2c36';
      return d < 7 + f * 0.6 ? '!#8a5a2a' : d < 10 ? '!#5a3e28' : '#33302f';
    });
    // the top with the flap: a brass lid on a lever, down or held up by the wing nut
    k.box(-0.6, -0.6, 3 * H + 13, a + 1.2, b + 1.2, 2.4, wood(OAK, 'i', 5), { soft: 0.4 });
    const [T, m] = [3 * H + 15.4, a / 2];
    k.box(m - 9, 3, T, 18, b - 6, 1, HOLE);
    if (air) {
      k.quad([m - 9, 3, T + 0.6], [m + 9, 3, T + 0.6], [m + 9, 4.6, T + 13], [m - 9, 4.6, T + 13], (q) => (Math.min(q.u, 1 - q.u) < 0.05 || q.v > 0.9 ? '#94712c' : (q.u * 9) % 1 < 0.2 ? '#a8842f' : BRASS));
      k.rod([m + 10.4, b - 4, T], [m + 10.4, 4.6, T + 11], 0.45, STEEL);
      k.ell(m + 10.6, b / 2, T + 6, 0.9, 0.9, 2, BRASS, { gloss: true });
      for (const s of [-1, 1]) k.ell(m + 11.2, b / 2 + s * 1.3, T + 7.4, 0.5, 1.1, 1.8, '#f0cc6a', { gloss: true });
      if (lit.size) for (let c = 0; c < 3; c++) k.ell(m - 5 + c * 5, 9, T + 5 + ((c * 3 + f * 4) % 10), 0.8, 0.8, 1.8, '#ffffff', { alpha: 0.28 });
    } else {
      k.box(m - 9.4, 2.6, T + 0.8, 18.8, b - 5.2, 1.2, (q) => (q.f ? '#94712c' : (q.u * 0.5) % 1 < 0.2 ? '#a8842f' : BRASS));
      k.rod([m + 11, b - 3, T + 1], [m + 18, b - 3, T + 0.8], 0.45, STEEL);
      // the label
      k.box(m - 5, b + 0.6, T - 4.6, 10, 0.3, 6.4, (q) => (q.f === 2 && q.v % 1.9 < 0.6 && q.u > 0.8 && q.u < 9 ? '#8a7a5e' : PAPER));
    }
  }, lit.size ? 2 : 1, 2);
}

/** The bench for wicks: three bundles by length, a spool, scissors, and one wick that was not cut yet. It looks at +i. */
function wickBench(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 15;
  return prop(a, b, (k) => {
    for (const [i, j] of [[1.6, 1.6], [a - 1.6, 1.6], [1.6, b - 1.6], [a - 1.6, b - 1.6]]) leg(k, i, j, T - 2);
    k.box(0, 0, T - 3, a, b, 3, wood(OAK, 'j', 4), { soft: 0.4 });
    // three racks, short, middle and long
    [5, 10, 17].forEach((h, n) => {
      const j = 3 + n * 6;
      k.box(2, j - 1.8, T, 4, 5, 2.4, OAK_DARK);
      for (let s = 0; s < 5; s++) k.path([[4 + (s % 2) * 0.8 - 0.4, j - 0.8 + s * 0.8, T + 2], [4.2, j - 0.8 + s * 0.8, T + 2 + h * 0.6], [4 + ((s * 7) % 3) * 0.4, j - 0.8 + s * 0.84, T + 2 + h]], 0.3, s % 2 ? '#fffaf0' : '#e8dcc0');
      k.box(6.1, j - 1.2, T + 0.2, 0.3, 3.8, 3, (q) => (q.f === 1 && q.v % 1.6 < 0.5 && q.u > 0.5 && q.u < 3.2 ? '#8a7a5e' : PAPER));
    });
    // the spool, the thread that leaves it, the scissors
    k.wheel('i', 6, b - 6.4, T + 6, 2.6, 0.7, OAK_DARK);
    k.wheel('i', 6.7, b - 6.4, T + 6, 1.9, 3, (q) => (Math.floor(q.i * 2) % 2 ? '#fffaf0' : '#e0d4b8'));
    k.wheel('i', 9.7, b - 6.4, T + 6, 2.6, 0.7, OAK_DARK);
    k.path([[8.4, b - 8.2, T + 6], [10, b - 11, T + 0.6], [12.4, b - 15, T + 0.5], [11, b - 18, T + 0.5]], 0.24, '#fffaf0');
    for (const s of [-1, 1]) {
      k.rod([10.6 + s * 0.9, 9, T + 0.5], [10.6 - s * 0.5, 14, T + 0.5], 0.34, STEEL, 0.12);
      k.path([[10.6 + s * 0.9, 9, T + 0.5], [10.6 + s * 2, 7.6, T + 0.5], [10.6 + s * 0.8, 6.4, T + 0.5], [10.6 + s * 0.3, 8, T + 0.5]], 0.3, RED);
    }
  });
}

/** The oven for glass: a dome of bricks with a warm mouth, the blowpipe with a crooked bubble, and what became of laughing. */
function glassOven(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2 - 1, b / 2 - 1];
  const brick = (q: Hit) => {
    const row = Math.floor(q.z / 3.4);
    const t = (Math.atan2(q.j - n, q.i - m) / TAU + 1) * 22 + (row % 2) * 0.5;
    return q.z % 3.4 < 0.7 || t % 1 < 0.12 ? '#7a4a34' : shade(BRICK, 0.9 + (h2(row, Math.floor(t)) % 5) * 0.05);
  };
  return prop(a, b, (k, f) => {
    k.tube(m, n, 0, 8.6, 14, brick);
    k.turn(m, n, [[14, 8.6], [22, 8], [30, 5.6], [35, 2.6]], brick);
    k.tube(m, n, 34, 2.4, 18, brick);
    k.tube(m, n, 52, 3, 2, '#8a5038');
    // the mouth, where i and j are equal: it looks at the room
    const [e, w] = [0.785, 0.42];
    k.skin(20, 16, (u, v): V3 => { const t = e + (u - 0.5) * 2 * w; const r = 8.9 - v * 0.4; return [m + Math.cos(t) * r, n + Math.sin(t) * r, 9 + v * 12]; }, (q) => {
      const [x, y] = [(q.u - 0.5) * 2, q.v];
      if (y > 0.55 && Math.hypot(x, (y - 0.55) * 2.2) > 1) return null;
      return Math.abs(x) > 0.8 || y > 0.92 || (y > 0.55 && Math.hypot(x, (y - 0.55) * 2.2) > 0.8) ? '#6a4030' : y < 0.24 + f * 0.05 ? '!#ff9a3c' : y < 0.42 ? '!#b84a20' : '#3a1c14';
    });
    k.box(m + 4.6, n + 4.6, 6.4, 4.4, 4.4, 1.6, '#8c8478');
    // the pipe on its fork, with the bubble that was laughed into
    k.rod([a - 1.4, 4, 0], [a - 1.4, 4, 11], 0.4, '#4a5058');
    k.rod([a - 1.4, -1, 11.6], [a - 1.4, b - 6, 12.4], 0.5, STEEL);
    k.ell(a - 1.6, b - 4.4, 12.6, 2.2, 2.4, 4.6, '#8cc8dc', { alpha: 0.72, gloss: true });
    k.ell(a - 0.6, b - 2.6, 15.4, 1.3, 1.2, 2.6, '#a8dcec', { alpha: 0.8, gloss: true });
    for (const [i, j, r, c] of [[3, b - 1.4, 1.5, '#8cc8dc'], [7, b - 0.8, 1.1, '#d8a0b8'], [a - 5, b - 0.6, 1.3, '#a8d8a0']] as const) { k.ell(i, j, r * 1.6, r, r * 0.8, r * 2, c, { alpha: 0.8, gloss: true }); k.ell(i + r * 0.7, j, r * 2.8, r * 0.6, r * 0.5, r * 1.4, c, { alpha: 0.8, gloss: true }); }
  }, 2, 2);
}

/** Spare glasses in three rows, all of one kind; one place is empty but for a note, and beside it sits nobody. */
function globeShelf(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const i of [0, a - 1.4]) k.box(i, 0, 0, 1.4, b, 54, wood(OAK_DARK, 'z'));
    k.box(0, 0, 0, a, 0.8, 54, wood('#7a5634', 'z', 5));
    for (let r = 0; r < 3; r++) {
      const z = 3 + r * 17;
      k.box(0, 0, z - 1.6, a, b, 1.6, wood(OAK, 'i'));
      for (let s = 0; s < 7; s++) {
        const i = 4 + s * ((a - 8) / 6);
        if (r === 1 && s === 4) {
          k.box(i - 1.8, b - 3, z, 3.8, 0.3, 6, (q) => (q.f !== 2 ? '#d8c89c' : Math.hypot(q.u - 1.9, (q.v - 2.4) / ZS) < 0.7 || (q.v > 3 && q.v < 5 && (Math.abs(q.u - 1.4) < 0.25 || Math.abs(q.u - 2.4) < 0.25)) ? INK : PAPER));
          continue;
        }
        k.tube(i, b / 2, z, 1.4, 1.2, BRASS);
        k.turn(i, b / 2, [[z + 1.2, 1.2], [z + 5, 2.2], [z + 8.6, 1.5], [z + 12, 0.9]], ['#a8d4e0', '#bcdce0', '#9cc8d8'][(r + s) % 3], { alpha: 0.72, gloss: true });
      }
    }
    k.box(-0.6, 0, 53, a + 1.2, b + 0.6, 1.8, wood(OAK, 'i'));
  });
}

/** The master's desk: the notebook with burnt edges, a lamp in pieces, tongs. It looks at +j. */
function burntBook(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 15;
  return prop(a, b, (k) => {
    for (const i of [0.6, a - 6.6]) k.box(i, 1, 0, 6, b - 2, T - 3, (q) => (q.f === 2 && (q.v % 4 < 0.6 || Math.hypot(q.u - 3, ((q.v % 4) - 2.2) / ZS) < 0.45) ? (q.v % 4 < 0.6 ? OAK_DARK : BRASS) : wood(OAK, 'z')(q)));
    k.box(0, 0, T - 3, a, b, 3, wood(OAK_DARK, 'i', 4), { soft: 0.4 });
    // the book, open; the fire was at its corners
    const m = a / 2 - 2;
    k.box(m - 6.4, 3, T, 12.8, 8.6, 0.8, '#3a2a20');
    for (const s of [0, 1]) {
      k.box(m - 6 + s * 6, 3.4, T + 0.8, 6, 7.8, 1.2, (q) => {
        if (q.f) return '#d8c89c';
        const edge = Math.min(s ? 6 - q.u : q.u, q.v, 7.8 - q.v) + ((h2(Math.floor(q.u * 2), Math.floor(q.v * 2) + s) % 10) - 5) * 0.09;
        if (edge < 0.4) return '#2a1c14';
        if (edge < 0.95) return '#9a6a3c';
        return q.v % 1.3 < 0.45 && q.u > 1.3 && q.u < 4.8 ? '#8a7a5e' : PAPER;
      });
    }
    // a lamp that is still parts: foot, glass, hood; a pair of tongs
    k.tube(4.2, 5, T, 2.1, 1.6, BRASS, { gloss: true });
    k.turn(a - 4.4, 4.4, [[T, 1.3], [T + 4, 2], [T + 8, 1.2]], '#9cc8d8', { alpha: 0.75, gloss: true });
    k.turn(a - 4.6, 10, [[T, 2.1], [T + 2, 1.2], [T + 3.6, 0.3]], BRASS, { gloss: true });
    for (const s of [-1, 1]) k.path([[4 + s * 1.2, 13, T + 0.5], [4 + s * 0.2, 10.4, T + 0.5], [4 - s * 0.8, 8.4, T + 0.5]], 0.3, STEEL);
  });
}

/** Two aprons on one rack: a big one full of burn holes, a small one with jam on it. They look at +i. */
function twoAprons(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const j of [1.4, b - 1.4]) {
      k.box(1, j - 0.9, 0, a - 2, 1.8, 1.8, OAK_DARK);
      k.rod([a / 2, j, 1.8], [a / 2, j, 50], 0.7, OAK);
    }
    k.rod([a / 2, 0.6, 49], [a / 2, b - 0.6, 49], 0.6, OAK_DARK);
    const apron = (j: number, w: number, h: number, top: number, c: string, mark: (u: number, v: number) => string | null) => {
      k.quad([a / 2 + 0.9, j, top - h], [a / 2 + 0.9, j + w, top - h], [a / 2 + 0.7, j + w, top], [a / 2 + 0.7, j, top], (q) => {
        const x = Math.abs(q.u - 0.5) * 2;
        // the bib is narrower than the skirt
        if (q.v > 0.62 && x > 0.62 - (q.v - 0.62) * 0.3) return null;
        const m = mark(q.u, q.v);
        return m ?? (Math.abs(q.v - 0.58) < 0.025 ? '#3f2a1c' : x > 0.94 && q.v < 0.62 ? shade(c, 0.8) : Math.abs(q.u - 0.5) < 0.2 && q.v > 0.24 && q.v < 0.46 ? shade(c, q.v > 0.43 ? 0.7 : 1.12) : c);
      });
      k.path([[a / 2 + 0.7, j + w * 0.3, top - 1], [a / 2, j + w * 0.5, top + 5], [a / 2 + 0.7, j + w * 0.7, top - 1]], 0.26, '#3f2a1c');
    };
    const HOLES = [[0.2, 0.2, 0.06], [0.72, 0.3, 0.08], [0.34, 0.5, 0.05], [0.85, 0.12, 0.05], [0.5, 0.75, 0.06], [0.12, 0.42, 0.05], [0.62, 0.12, 0.05], [0.4, 0.88, 0.04]];
    apron(2.6, 11, 40, 45, '#a06a3c', (u, v) => { for (const [x, y, r] of HOLES) { const d = Math.hypot(u - x, (v - y) * 1.5); if (d < r) return '#2a1a12'; if (d < r + 0.025) return '#5a3420'; } return null; });
    apron(15.4, 6.4, 23, 45, '#c08a54', (u, v) => (Math.hypot(u - 0.36, (v - 0.72) * 1.5) < 0.12 || Math.hypot(u - 0.52, (v - 0.64) * 1.5) < 0.07 || Math.hypot(u - 0.75, (v - 0.12) * 1.5) < 0.08 ? '#b02a48' : null));
  });
}

/** A board on the wall: marks of somebody who grew a little every month, and of a duck that did not. */
function heightBoard(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.quad([a - 1, 1.6, 0], [a - 1, b - 1.6, 0], [0.6, b - 1.6, 58], [0.6, 1.6, 58], (q) => {
      const [x, z] = [q.u, q.v * 58];
      if (x < 0.05 || x > 0.95 || z > 56.4) return OAK_DARK;
      for (let s = 0; s < 6; s++) if (Math.abs(z - (31 + s * 2.6)) < 0.55 && x > 0.08 && x < 0.4 - (s % 2) * 0.08) return INK;
      // a flame above the one row, a duck above the other
      if (Math.hypot((x - 0.24) * 14, (z - 49.4) / ZS) < 1.1 || (z > 50 && z < 54 && Math.abs(x - 0.24) < 0.03)) return '#ff9a3c';
      for (let s = 0; s < 3; s++) if (Math.abs(z - (9 + s * 1.5)) < 0.45 && x > 0.6 && x < 0.9) return INK;
      if (Math.hypot((x - 0.76) * 15, (z - 17.5) / ZS) < 1.7 || Math.hypot((x - 0.66) * 15, (z - 21.6) / ZS) < 1) return '#ffd23c';
      if (Math.abs(z - 21) < 0.8 && x > 0.53 && x < 0.61) return '#e8722e';
      return Math.floor(z) % 9 === 0 && x > 0.44 && x < 0.52 ? '#8a6a44' : wood('#d8b888', 'z', 3)({ ...q, f: 1, i: 0, j: q.u * 14, z });
    });
    k.box(a - 1.2, 1.4, 0, 1, b - 2.8, 1.4, OAK_DARK);
  });
}

/** The apprentice's table, low and full of crayons; the notebook on it has a flame on its cover. It looks at +j. */
function lowDesk(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 10;
  return prop(a, b, (k) => {
    for (const [i, j] of [[1.4, 1.4], [a - 1.4, 1.4], [1.4, b - 1.4], [a - 1.4, b - 1.4]]) leg(k, i, j, T - 1.6, '#4a7a6a');
    k.box(0, 0, T - 2, a, b, 2, (q) => (q.f ? '#4a7a6a' : h2(Math.floor(q.u * 0.6), Math.floor(q.v * 0.6)) % 23 ? wood('#c8a06c', 'i')(q) : ['#e85a4a', '#4a9ad0', '#ffd23c'][h2(Math.floor(q.u * 0.6), 7) % 3]), { soft: 0.3 });
    // the notebook, closed: the flame, and jam at the corner
    k.box(6.4, 3, T, 8, 8.4, 1.4, (q) => {
      if (q.f) return PAPER;
      const [x, y] = [q.u - 4, q.v - 4.2];
      if (Math.hypot(x, y - 0.6) < 1.5 || (y < 0 && y > -3 && Math.abs(x) < 1.5 + y * 0.48)) return Math.hypot(x, y - 0.9) < 0.7 ? '#fff2b0' : '#ff9a3c';
      return Math.hypot(q.u - 7.4, q.v - 7.8) < 1.3 ? '#b02a48' : q.u < 0.8 ? '#2f5a6a' : TEAL;
    });
    // crayons; the yellow one is almost used up
    [['#e85a4a', 16.4, 3, 18.6, 6.4], ['#4a9ad0', 19, 3.6, 21.6, 5.4], ['#5aa05a', 17, 8.4, 20.4, 9.6], ['#8a5ab8', 20, 11, 22, 8.6]].forEach(([c, i, j, x, y]) => k.rod([i as number, j as number, T + 0.6], [x as number, y as number, T + 0.6], 0.5, c as string, 0.24));
    k.rod([2.8, 4, T + 0.6], [3.8, 4.8, T + 0.6], 0.6, '#ffd23c', 0.3);
    k.turn(3.4, 10, [[T, 1.4], [T + 4.4, 1.5]], '#c8dce0', { alpha: 0.8, gloss: true });
    k.tube(3.4, 10, T + 0.4, 1.2, 2.6, '#b02a48');
    k.rod([3.4, 10, T + 2], [4.6, 9, T + 7.6], 0.24, STEEL);
  });
}

/** A round money box of clay that was broken and glued, on a crate; the shard for the slot is the last one. */
function gluedBank(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  return prop(a, b, (k) => {
    k.box(0.6, 0.6, 0, a - 1.2, b - 1.2, 12, (q) => (q.f && q.v % 4 < 0.6 ? '#6a4a2c' : wood('#b08a5c', 'i')(q)), { soft: 0.3 });
    k.turn(m, n, [[12, 2], [14, 3.4], [19, 4.5], [24, 3.8], [28, 1.6], [29, 1.2]], (q) => {
      const [t, v] = [q.u, q.v];
      // the cracks, a little too much glue in them
      const c1 = Math.abs(v - 0.45 - Math.sin(t * 26) * 0.09);
      const c2 = Math.abs(((t * 5 + Math.sin(v * 9) * 0.12) % 1) - 0.5);
      if (c1 < 0.026 || c2 < 0.035) return '#fff2cc';
      return v > 0.66 && v < 0.74 ? '#e8c890' : grit('#c8703f', 0.1)(q);
    }, { gloss: true });
    k.ell(m, n, 29.6, 1, 1, 1.4, '#c8703f');
    k.box(m + 1.6, n + 1.6, 25.8, 2, 0.6, 1.2, HOLE);
    k.wheel('j', a - 2.2, b - 0.8, 13.6, 0.9, 0.5, '#4a6f9a');
  });
}

/** Fifty candle stubs on a tray on a stool, five by ten, and their card. */
function stubTray(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 13;
  return prop(a, b, (k) => {
    for (const [i, j] of [[2, 2], [a - 2, 2], [2, b - 2], [a - 2, b - 2]]) leg(k, i, j, T - 2);
    k.box(0, 0, T - 2, a, b, 2, wood(OAK, 'i', 4), { soft: 0.3 });
    k.box(0.8, 0.8, T, a - 1.6, b - 1.6, 1, (q) => (q.f ? '#94712c' : Math.min(q.u, q.v, a - 1.6 - q.u, b - 1.6 - q.v) < 0.5 ? BRASS : '#8a7038'));
    for (let c = 0; c < 10; c++) for (let r = 0; r < 5; r++) {
      const [i, j] = [2.2 + c * ((a - 4.4) / 9), 2.4 + r * ((b - 6) / 4)];
      k.tube(i, j, T + 1, 0.8, 1.2 + (h2(c, r) % 3) * 0.7, WAX, { r2: 0.55 });
      k.dot(i, j, T + 3.4 + (h2(c, r) % 3) * 0.7, 1, 1, INK);
    }
    k.box(a / 2 - 4, b - 1.4, T + 0.6, 8, 0.3, 5, (q) => (q.f === 2 && q.v % 1.8 < 0.6 && q.u > 0.8 && q.u < 7.2 ? '#8a7a5e' : PAPER));
  });
}

/** A matchbox pushed open on a stool, one match in it. */
function lastMatch(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 13;
  return prop(a, b, (k) => {
    for (const [i, j] of [[2, 2], [a - 2, 2], [2, b - 2], [a - 2, b - 2]]) leg(k, i, j, T - 1.6);
    k.tube(a / 2, b / 2, T - 1.6, a / 2 - 0.2, 1.6, wood(OAK, 'i', 3));
    // the tray that looks out of its sleeve, and the match
    k.box(3, 3.6, T, 4.6, 8, 0.6, '#d8c8a0');
    for (const i of [3, 7.2]) k.box(i, 3.6, T, 0.4, 8, 2.6, '#e8dab4');
    k.box(3, 11.2, T, 4.6, 0.4, 2.6, '#e8dab4');
    k.box(2.8, 1.4, T, 5, 5, 3.4, (q) => {
      if (q.f === 1) return Math.floor(q.u * 3 + q.v) % 2 ? '#5a3a30' : '#7a4a3c';
      if (q.f) return '#c8463c';
      const d = Math.hypot(q.u - 2.5, q.v - 2.7);
      return d < 0.9 ? '#fff2b0' : d < 1.6 || (q.v < 2.2 && Math.abs(q.u - 2.5) < (q.v - 0.3) * 0.7) ? '#ffb13b' : q.u < 0.4 || q.u > 4.6 || q.v < 0.4 || q.v > 4.6 ? CREAM : '#c8463c';
    });
    k.rod([5.2, 6.8, T + 1.4], [5.2, 10.2, T + 1.4], 0.32, '#e8cc94');
    k.ell(5.2, 10.4, T + 1.5, 0.65, 0.8, 1.4, RED);
  });
}

/** A lamp on trial on its post, unlit, with moths that fly round it out of habit. `nut`: on this one sits something of brass that keeps still. */
function trialLamp(it: IsoItem): KitSprite {
  const [m, n] = [it.a / 2, it.b / 2];
  const nut = !!it.p.nut;
  const S = (it.i * 5 + it.j * 3) % 7;
  return prop(it.a, it.b, (k, f) => {
    k.tube(m, n, 0, 3.6, 2, '#7c786c', { r2: 3 });
    k.rod([m, n, 2], [m, n, 24], 0.8, '#4a5058');
    k.tube(m, n, 24, 2.8, 1.6, BRASS, { gloss: true });
    k.tube(m, n, 25.6, 0.7, 3.4, '#f4ecd6');
    k.turn(m, n, [[25.6, 2.2], [31, 2.9], [37, 2.2]], '#9cb8c4', { alpha: 0.6, gloss: true });
    k.turn(m, n, [[37, 3.4], [40, 2], [42, 0.5]], BRASS, { gloss: true });
    k.path([[m - 1.4, n, 41], [m, n, 46], [m + 1.4, n, 41]], 0.3, '#4a5058');
    // the moths
    for (let s = 0; s < 3; s++) {
      const t = s * 2.094 + S + f * 0.785;
      const r = 5 + (s % 2) * 0.8;
      const [i, j, z] = [m + Math.cos(t) * r, n + Math.sin(t) * r, 31 + s * 4 + Math.sin(t * 2) * 2];
      const up = (f + s) % 2 ? 2.4 : 0.4;
      const [c, d] = [-Math.sin(t), Math.cos(t)];
      k.ell(i, j, z, 0.4, 0.4, 1.1, '#4a3c30');
      for (const e of [-1, 1]) k.ell(i - d * e * -0.9, j + c * e * -0.9, z + up * 0.6, 0.9, 0.9, 1.2, e < 0 ? '#e8dcc4' : '#d4c4a4');
    }
    if (nut) {
      const [i, j, z] = [m + 2.5, n + 2.5, 31];
      k.ell(i, j, z, 1.1, 1.1, 2.4, BRASS, { gloss: true });
      for (const e of [-1, 1]) k.ell(i + e * 1.5, j - e * 1.5, z + 3, 1.2, 1.2, 2.8, '#ffd96a', { gloss: true });
      k.dot(i + 1.2, j + 1.2, z, 2, 2, '#5a4418');
      if (f % 4 === 0) glint(k, i + 1.8, j - 1.2, z + 5);
    }
  }, 8, 7);
}

/** The watering can that stands for rain: drops are painted on it, and one hangs at its rose. */
function rainCan(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = b / 2;
  return prop(a, b, (k, f) => {
    k.tube(6, n, 0, 4.4, 14, (q) => {
      if (!q.f) return '#3f6a8a';
      const [x, y] = [((q.u * 5) % 1) - 0.5, ((q.v - 3 + (Math.floor(q.u * 5) % 2) * 3) % 14) - 4];
      return Math.hypot(x * 5, y / ZS) < 0.8 || (y > 0 && y < 4 && Math.abs(x) < 0.1) ? '#eaf6fc' : q.v < 1 || q.v > 13 ? '#3f6a8a' : '#5a90b4';
    }, { r2: 4, gloss: true });
    k.path([[5, n, 13], [4, n, 22], [9, n, 22], [10, n, 11]], 0.6, '#3f6a8a');
    k.rod([9.6, n, 4], [15.4, n, 15], 0.9, '#5a90b4', 0.7);
    k.rod([15.2, n, 14.8], [16.8, n, 17], 0.8, '#3f6a8a', 2);
    const z = [13, 10, 5, 0.6][f];
    k.ell(17, n + 0.4, z, 0.4, 0.4, 1.2, '#a8dcf4');
    if (f === 3) k.ell(17, n + 0.4, 0.3, 1.6, 1.2, 0.4, '#8cc4e0', { alpha: 0.7 });
  }, 4, 3);
}

/** Big bellows on a stand: the wind, medium. Three curls are painted on the board. They look at +j. */
function windBellows(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  return prop(a, b, (k, f) => {
    const up = f ? 13 : 16;
    for (const i of [2.4, a - 2.4]) { k.rod([i, 3, 0], [i, 7, 9], 0.8, OAK_DARK); k.rod([i, b - 7, 0], [i, b - 10, 9], 0.8, OAK_DARK); }
    k.box(1.4, 4, 8, a - 2.8, 16, 1.6, wood(OAK, 'j', 4));
    // the leather folds between the boards
    for (let s = 0; s < 4; s++) k.box(2.2 + (s % 2) * 0.7, 4.8 + (s % 2) * 0.6, 9.6 + s * (up - 10) * 0.25 * 0.9, a - 4.4 - (s % 2) * 1.4, 14.4 - (s % 2) * 1.2, (up - 9.6) / 4 + 0.6, s % 2 ? '#5a3a28' : '#7a4c34');
    k.quad([1.4, 3.6, up + 6], [a - 1.4, 3.6, up + 6], [a - 1.4, 20, up - 1], [1.4, 20, up - 1], (q) => {
      const [x, y] = [(q.u - 0.5) * 15, (q.v - 0.5) * 16];
      for (const s of [-4, 0, 4]) if (Math.abs(y - s - Math.sin(x * 0.8) * 0.9) < 0.55 && x > -5 && x < 5 - Math.abs(s) * 0.4) return '#eaf6fc';
      return Math.max(Math.abs(x) - 6.6, Math.abs(y) - 7.2) > 0 ? OAK_DARK : '#4a7a9a';
    });
    k.quad([1.4, 20, up - 1], [a - 1.4, 20, up - 1], [a - 1.4, 20, up - 2.4], [1.4, 20, up - 2.4], OAK_DARK);
    k.rod([m, 3.6, up + 6], [m, -1.4, up + 9], 0.7, OAK);
    // the nose, and what comes out of it
    k.turn(m, 20.6, [[8, 1.6], [13, 1.4]], STEEL);
    k.rod([m, 20.6, 11], [m, b - 1.4, 11], 1.3, STEEL, 0.7);
    if (f) for (const s of [-1, 1]) k.path([[m + s, b - 0.6, 11 + s], [m + s * 1.6, b + 1.4, 11.6 + s * 2], [m + s * 1.2, b + 3, 11 + s * 2]], 0.22, '#eaf6fc');
  }, 2, 1);
}

/** The chest in which darkness was kept, its lid not quite shut; the last of it creeps out. */
function darkChest(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k, f) => {
    const bands = (q: Hit) => {
      const u = q.f === 1 ? q.j : q.i;
      return u < 1.4 || (q.f === 1 ? b : a) - u < 1.4 || Math.abs(u - (q.f === 1 ? b : a) / 2) < 0.9 ? '#5d676e' : wood('#4a3a4a', 'i', 3)(q);
    };
    k.box(0, 0, 0, a, b, 12, bands, { soft: 0.3 });
    k.box(0.8, 0.8, 12, a - 1.6, b - 1.6, 1, HOLE);
    k.skin(30, 14, (u, v): V3 => [u * a, b * (1 - v), 13.6 + Math.sin(v * Math.PI) * 7 + v * 1.6 - 1], (q) => (q.u < 0.06 || q.u > 0.94 || Math.abs(q.u - 0.5) < 0.04 ? '#5d676e' : '#54435a'));
    for (const i of [0.1, a - 0.5]) k.skin(12, 8, (u, v): V3 => [i, b * (1 - u), 13 + v * Math.sin(u * Math.PI) * 7], '#463648');
    k.box(a / 2 - 1.4, b, 7.6, 2.8, 0.7, 6, (q) => (q.f === 2 && Math.hypot(q.u - 1.4, (q.v - 2.4) / ZS) < 0.5 ? HOLE : BRASS));
    // the label: a small moon, struck through
    k.box(2.6, b, 3.2, 5.4, 0.3, 6.4, (q) => (q.f !== 2 ? '#d8c89c' : Math.hypot(q.u - 2.6, (q.v - 3.2) / ZS) < 0.95 && Math.hypot(q.u - 3.1, (q.v - 3.6) / ZS) > 0.8 ? INK : PAPER));
    for (const [n, i] of [a - 5, a - 8.4].entries()) k.path([[i, b + 0.2, 13], [i + 0.4, b + 1.2 + f * 0.3, 9], [i - 0.4 + f * 0.5, b + 1.6, 4 - n * 2]], 0.5 - n * 0.12, '#171420');
  }, 2, 1.4);
}

/** The one who lights the lamps, at last: small, in a high armchair and a coat much too big, thin socks on a stool, blue fingertips, a duck of wood on one knee and a letter held out. Looks at +i. */
function lampKeeper(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = b / 2 - 1;
  const VELVET = '#4a6a5a';
  const COAT = '#6a4a38';
  const SKIN = '#e8bf9a';
  const HAIR = '#f4f2ec';
  return prop(a, b, (k, f) => {
    // the chair
    for (const [i, j] of [[1.6, n - 7.4], [1.6, n + 7.4], [12.6, n - 7.4], [12.6, n + 7.4]]) leg(k, i, j, 5);
    k.box(0.6, n - 8.4, 5, 13, 16.8, 7, VELVET, { soft: 0.8 });
    k.box(0, n - 8, 10, 3.6, 16, 34, (q) => (q.f === 1 && (Math.floor(q.u / 3.2) + Math.floor(q.v / 7)) % 2 && Math.hypot((q.u % 3.2) - 1.6, ((q.v % 7) - 3.5) / ZS) < 0.4 ? BRASS : VELVET), { soft: 1.2 });
    for (const s of [-1, 1]) k.box(0, n - 8 + (s < 0 ? 0 : 13.6), 34, 5.4, 2.4, 9, VELVET, { soft: 0.8 });
    for (const j of [n - 8.8, n + 5.8]) k.box(1, j, 10, 12.6, 3, 9, shade(VELVET, 1.12), { soft: 0.9 });
    k.box(3, n - 5.6, 12, 11, 11.2, 3, '#c89a4a', { soft: 0.9 });
    // the stool for feet that do not reach the floor
    k.tube(a - 3, n, 0, 3, 7, '#8a5a34');
    k.ell(a - 3, n, 7.6, 3.2, 3.6, 2, RED);
    // legs and the thin striped socks
    for (const s of [-1, 1]) {
      k.rod([8, n + s * 2, 17], [14, n + s * 2.2, 17.6], 1.6, '#4a4a58', 1.4);
      k.rod([14, n + s * 2.2, 17.6], [15.6, n + s * 2, 11], 1.2, (q) => (Math.floor(q.z * 0.9) % 2 ? '#c8d0d8' : '#8a9cac'), 1);
      k.ell(16.8, n + s * 1.9, 10.8, 1.9, 1.1, 2.2, '#8a9cac');
    }
    // the coat: wide, long, its collar up to the ears; a pencil that was never sharpened in its pocket
    k.turn(6.6, n, [[14, 4.8], [20, 4.7], [27, 4], [32, 3.1], [35, 2.2]], COAT);
    k.box(5, n - 5.2, 13.6, 7.4, 10.4, 3, COAT, { soft: 1 });
    for (const z of [20, 25, 30]) k.dot(10.6 - (z - 20) * 0.12, n + 0.6, z, 2, 2, BRASS);
    k.ell(6.4, n, 35.6, 3, 3.2, 2.6, '#7d5a46');
    k.box(10, n + 1.8, 24, 0.7, 2.6, 4, '#543828');
    k.rod([10.6, n + 3, 26], [10.8, n + 3.2, 33], 0.42, '#ffc83c');
    k.rod([10.8, n + 3.2, 33], [10.8, n + 3.2, 34.4], 0.42, '#e8a0a0');
    // the head: white hair that has seen wind, round cheeks, a smile
    const Z = 42 + (f ? 0.5 : 0);
    k.ell(6.4, n, Z + 1, 3.1, 3.2, 7, HAIR);
    k.ell(7.4, n, Z, 2.7, 2.7, 6.2, SKIN);
    for (const [i, j, z, r] of [[5.6, n - 2.4, 5, 1.7], [5.8, n + 2.4, 5, 1.7], [7, n - 1, 7, 1.6], [7.2, n + 1.4, 6.8, 1.6], [4.6, n, 7.4, 1.8], [5, n + 3, 0.6, 1.3], [5, n - 3, 0.6, 1.3]]) k.ell(i, j, Z + z, r, r, r * 2, HAIR);
    k.ell(10.2, n + 0.1, Z - 0.6, 0.6, 0.6, 1.2, '#dca884');
    for (const s of [-1, 1]) {
      k.dot(10.6, n + s * 1.25, Z + 1.6, 2, f === 3 ? 1 : 2, INK);
      k.ell(9.4, n + s * 1.9, Z - 1.8, 0.7, 0.8, 1.2, '#e8a088');
    }
    k.path([[10.3, n - 1.1, Z - 2.4], [10.7, n, Z - 3.6], [10.3, n + 1.1, Z - 2.4]], 0.22, '#8a4438');
    // the arms: one round the duck, one holds out the letter
    k.rod([6.6, n - 3.6, 30], [10, n - 5, 22], 1.7, COAT, 1.5);
    k.rod([10, n - 5, 22], [12.6, n - 2.6, 21.4], 1.5, COAT, 1.3);
    k.ell(13, n - 2.2, 21.4, 0.9, 0.9, 1.9, SKIN);
    k.ell(13.7, n - 1.7, 21, 0.5, 0.6, 1.2, '#4a7ac0');
    k.rod([6.6, n + 3.6, 30], [10, n + 5.4, 22], 1.7, COAT, 1.5);
    k.rod([10, n + 5.4, 22], [14, n + 5.6, 25], 1.5, COAT, 1.3);
    k.ell(14.9, n + 5.6, 25.6, 1, 1, 1.9, SKIN);
    k.ell(15.7, n + 5.6, 25.8, 0.5, 0.6, 1.2, '#4a7ac0');
    k.quad([15.4, n + 7.6, 23.6], [17.6, n + 4.4, 23.6], [17.8, n + 4.4, 33.6], [15.6, n + 7.6, 33.6], (q) => {
      const [x, y] = [(q.u - 0.5) * 4, (q.v - 0.24) * 4];
      return Math.hypot(x, y) < 0.5 || (y > 0 && y < 0.95 && Math.abs(x) < 0.16) ? '#ff8a2c' : q.v > 0.45 && (q.v * 9) % 1 < 0.35 && q.u > 0.14 && q.u < 0.86 ? '#8a94b8' : '#fffaf0';
    });
    // the duck on the knee, its left wing bitten long ago
    k.ell(11.6, n - 0.2, 21.8, 1.9, 1.2, 3, '#d8a03c');
    k.ell(13, n - 0.2, 26.4, 1, 0.9, 2.1, '#e0ac48');
    k.rod([13.8, n - 0.2, 26.2], [14.9, n - 0.2, 25.8], 0.5, '#c8602a', 0.26);
    k.dot(13.8, n + 0.7, 27.4, 1, 1, INK);
    k.ell(11.2, n + 1, 22, 1, 0.3, 1.5, '#b8842c');
  }, 4, 1.2);
}

/** The table for two, both cups together this time. `empty`: both have drunk. */
function teaTogether(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const T = 15;
  const empty = !!it.p.empty;
  const cup = (k: Kit, i: number, j: number, f: number) => {
    k.tube(i, j, T, 2.1, 0.6, '#ffffff', { gloss: true });
    k.tube(i, j, T + 0.6, 1, 3.6, (q) => (q.f ? (q.v > 2 && q.v < 2.9 ? '#5f86c0' : '#fbfaf4') : Math.hypot(q.i - i, q.j - j) > 1.2 ? '#ffffff' : empty ? '#e8e0d0' : '#a85a24'), { r2: 1.6, gloss: true });
    k.path([[i + 1.2, j - 1.1, T + 1.6], [i + 2, j - 1.9, T + 2.4], [i + 1.2, j - 1.2, T + 3.6]], 0.24, '#fbfaf4');
    if (!empty) for (let c = 0; c < 3; c++) k.ell(i + Math.sin(c * 2 + f + i) * 0.5, j, T + 7 + c * 3.4 + f, 0.6 + c * 0.2, 0.6 + c * 0.2, 1.5 + c * 0.4, '#ffffff', { alpha: 0.55 - c * 0.13 });
  };
  return prop(a, b, (k, f) => {
    k.tube(m, n, 0, 4.4, 1.6, OAK_DARK, { r2: 3.8 });
    k.tube(m, n, 1.6, 1.3, T - 3, wood(OAK, 'z', 2));
    k.tube(m, n, T - 1.6, a / 2 - 0.3, 1.6, (q) => {
      const d = Math.hypot(q.i - m, q.j - n);
      return q.f || d > a / 2 - 1.6 ? '#ffffff' : (Math.floor(q.i / 1.7) + Math.floor(q.j / 1.7)) % 2 ? '#e88a8a' : '#fbf4ea';
    });
    k.turn(m + 1.4, n - 3.4, [[T, 1.6], [T + 2.6, 2.7], [T + 6, 2.3], [T + 7.6, 1.2]], '#5f86c0', { gloss: true });
    k.ell(m + 1.4, n - 3.4, T + 8.8, 0.6, 0.6, 1, BRASS);
    k.rod([m + 3.6, n - 3.6, T + 2.6], [m + 5.6, n - 4, T + 6.4], 0.6, '#5f86c0', 0.36);
    // the one of the house, the spoon on its left; and yours, without a plate on top
    cup(k, m - 4, n + 0.6, f);
    k.rod([m - 5, n - 2.4, T + 0.5], [m - 2.8, n - 2.8, T + 0.5], 0.24, STEEL);
    cup(k, m + 2.6, n + 4.2, f);
    k.tube(m + 5.6, n + 0.6, T, 1.7, 0.5, '#ffffff', { gloss: true });
    for (const [i, j] of [[5, 0.2], [6.2, 0.4], [5.5, 1.4]].slice(0, empty ? 1 : 3)) k.ell(m + i, n + j, T + 1.4, 0.7, 0.6, 1, '#d8a050');
  }, empty ? 1 : 2, 1.4);
}

/** The tricycle: a lantern in front, a basket at the back with two seat belts, and the bell is a tea spoon and a cup. It stands towards +i. */
function wickTrike(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = b / 2;
  return prop(a, b, (k, f) => {
    const wheel = (i: number, j: number, r: number) => {
      const Z = r * ZS;
      for (let s = 0; s < 20; s++) { const [p, q] = [(s / 20) * TAU, ((s + 1) / 20) * TAU]; k.rod([i + Math.cos(p) * r, j, Z + Math.sin(p) * Z], [i + Math.cos(q) * r, j, Z + Math.sin(q) * Z], 0.42, '#2a2c30'); }
      for (let s = 0; s < 6; s++) { const p = (s / 6) * TAU + 0.3; k.rod([i, j, Z], [i + Math.cos(p) * r * 0.9, j, Z + Math.sin(p) * Z * 0.9], 0.12, STEEL); }
      k.ell(i, j, Z, 0.7, 0.8, 1.6, BRASS);
    };
    wheel(6, 1.6, 4.4);
    wheel(a - 6, n, 5);
    k.rod([6, 1.6, 10.8], [6, b - 1.6, 10.8], 0.5, STEEL);
    // the frame, the saddle with two cushions, the bars
    k.path([[6, n, 11], [13, n, 12], [19, n, 14], [a - 8.4, n, 25], [a - 6, n, 12.2]], 0.7, RED);
    k.rod([13, n, 12], [12.4, n, 23], 0.6, RED);
    k.box(10, n - 2.2, 23, 5, 4.4, 2, '#4a6f9a', { soft: 0.7 });
    k.box(10.2, n - 2, 25, 4.6, 4, 1.8, '#d8a03c', { soft: 0.7 });
    k.rod([a - 8.4, n, 25], [a - 9, n, 31], 0.5, STEEL);
    k.path([[a - 12, n - 4.6, 31], [a - 9, n - 2.4, 32], [a - 9, n + 2.4, 32], [a - 12, n + 4.6, 31]], 0.5, STEEL);
    for (const s of [-1, 1]) k.rod([a - 12, n + s * 4.6, 31], [a - 13.6, n + s * 4.8, 30.6], 0.7, OAK_DARK);
    // the lantern in front, out for once
    k.rod([a - 8.6, n, 29], [a - 5, n, 30], 0.4, STEEL);
    k.tube(a - 4.6, n, 22, 1.7, 1.2, BRASS);
    k.tube(a - 4.6, n, 23.2, 1.4, 5.6, '#a8c4cc', { alpha: 0.65, gloss: true });
    k.turn(a - 4.6, n, [[28.8, 2], [31, 0.6]], BRASS, { gloss: true });
    // the basket with its passengers' belts
    k.box(1, 2.4, 11, 9, b - 4.8, 1, OAK_DARK);
    const wicker = (q: Hit) => (Math.floor((q.f === 1 ? q.j : q.i) * 1.1) + Math.floor(q.z / 1.7)) % 2 ? '#b98548' : '#94632f';
    k.box(1, 2.4, 11, 0.8, b - 4.8, 9, wicker);
    k.box(9.2, 2.4, 11, 0.8, b - 4.8, 9, wicker);
    k.box(1, 2.4, 11, 9, 0.8, 9, wicker);
    k.box(1, b - 3.2, 11, 9, 0.8, 9, wicker);
    k.turn(5.4, 5.8, [[12, 1.7], [23, 1.7], [24.6, 1.2], [27, 1.2]], (q) => (q.v > 0.8 ? STEEL : TEAL), { gloss: true });
    k.path([[3.4, 5.8, 17], [5.4, 7.8, 18.4], [7.4, 5.8, 17]], 0.34, RED);
    k.box(3, b - 8, 12, 4.8, 4.2, 4.4, '#ffd23c', { soft: 0.7 });
    k.path([[3, b - 6, 17], [5.4, b - 5.4, 17.8], [8, b - 6, 17]], 0.34, RED);
    wheel(6, b - 1.6, 4.4);
    if (f) glint(k, a - 4.6, n + 1.6, 28);
  }, 2, 0.8);
}

export const CHAPTER_030_PROPS: PropSet = {
  moodCabinet, wickBench, glassOven, globeShelf, burntBook, twoAprons, heightBoard, lowDesk, gluedBank, stubTray, lastMatch, trialLamp, rainCan, windBellows, darkChest, lampKeeper, teaTogether, wickTrike,
};
