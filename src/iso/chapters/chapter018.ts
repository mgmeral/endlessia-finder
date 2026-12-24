/** Props of Chapter 18, the Forgetful Duck: a toy town for one duck, a doll's house that is a door, bears, and rooms in shoeboxes. */
import { COLS, STONES } from '../../../shared/content/chapters/chapter-018/board';
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, grit, noise, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, glint, prop, type PropSet } from './kit';

const OAK = '#7a5434';
const PINE = '#b98c58';
const CREAM = '#f2e6cc';
const ROSE = '#c9786a';
const TAU = Math.PI * 2;

/** The pictures of the stones, five by five. */
const PICTURE: Readonly<Record<string, string>> = {
  fish: '#..#.##.#######.##.#..#..',
  star: '..#...###.#####.###..#.#.',
  moon: '.###.##...##...##....###.',
  sun: '#.#.#.###.#####.###.#.#.#',
  ship: '..#...##..###..#####.###.',
  flower: '.#.#.##.##..#..##.##.#.#.',
  leaf: '...##.####.###..##..#....',
  bell: '..#...###..###.#####..#..',
};

/** The wind-up duck, `s` steps from its middle to its breast; it looks to `face` as in the town (0 to the wall behind it). */
export function duck(k: Kit, i: number, j: number, z: number, face: number, s: number, key: boolean) {
  const [x, y] = [[0, -1], [1, 0], [0, 1], [-1, 0]][face];
  const at = (f: number, r: number, up: number): V3 => [i + (x * f - y * r) * s, j + (y * f + x * r) * s, z + up * s * ZS];
  const ell = (f: number, r: number, up: number, along: number, across: number, high: number, c: string) => {
    const p = at(f, r, up);
    k.ell(...p, (x ? along : across) * s, (x ? across : along) * s, high * s * ZS, c, { gloss: true });
  };
  for (const r of [-0.34, 0.34]) ell(0.16, r, 0.12, 0.42, 0.22, 0.12, '#e07b2c');
  ell(-0.1, 0, 0.72, 1, 0.66, 0.56, '#e2ad3a');
  ell(-0.98, 0, 1.04, 0.36, 0.3, 0.26, '#c98f28');
  for (const r of [-0.56, 0.56]) ell(-0.2, r, 0.78, 0.6, 0.18, 0.34, '#b97a22');
  ell(0.62, 0, 1.3, 0.3, 0.3, 0.42, CREAM);
  ell(0.7, 0, 1.78, 0.5, 0.44, 0.46, '#3f7a56');
  ell(1.26, 0, 1.68, 0.36, 0.26, 0.13, '#e8842f');
  for (const r of [-0.42, 0.42]) k.dot(...at(0.86, r, 1.86), Math.max(1, s * 0.7), Math.max(1, s * 0.8), '#14110e');
  if (!key) {
    k.dot(...at(-0.3, 0, 1.3), Math.max(1, s), Math.max(1, s * 0.6), '#2a1d10');
    return;
  }
  k.rod(at(-0.3, 0, 1.2), at(-0.3, 0, 1.7), 0.1 * s, BRASS);
  for (const r of [-0.34, 0.34]) ell(-0.3, r, 1.94, 0.14, 0.32, 0.26, BRASS);
}

/** A bear that sits and looks at the visitor. `neck`: a ribbon, a string with the winding key, or bare. */
function bear(k: Kit, i: number, j: number, z: number, s: number, c: string, neck: string) {
  const fur = grit(c, 0.07, 3);
  const light = shade(c, 1.22);
  const e = (f: number, r: number, up: number, ra: number, rz: number, m: string | ((q: Hit) => string)) => k.ell(i + (f * 0.71 - r * 0.71) * s, j + (f * 0.71 + r * 0.71) * s, z + up * s, ra * s, ra * s, rz * s, m);
  for (const r of [-2.3, 2.3]) {
    e(2.6, r, 2.6, 1.6, 2.8, fur);
    e(4.1, r * 1.1, 3, 1, 2.6, light);
  }
  e(0, 0, 8, 3, 8, fur);
  e(1.5, 0, 7.4, 2, 5.6, light);
  for (const r of [-3.2, 3.2]) e(0.9, r, 9.6, 1.2, 4, fur);
  e(0.3, 0, 20.4, 2.9, 6.6, fur);
  for (const r of [-2.3, 2.3]) {
    e(0, r, 26, 1.1, 2.6, fur);
    e(0.6, r, 26, 0.7, 1.7, light);
  }
  e(2.5, 0, 18.8, 1.3, 2.7, light);
  e(3.5, 0, 19.9, 0.55, 1.1, '#2b1d14');
  const eye = (r: number): V3 => [i + (2.6 * 0.71 - r * 0.71) * s, j + (2.6 * 0.71 + r * 0.71) * s, z + 22.4 * s];
  for (const r of [-1.2, 1.2]) k.dot(...eye(r), 2, 2, '#17110c');
  const ring: V3[] = Array.from({ length: 13 }, (_, n) => [i + Math.cos((n / 12) * TAU) * 2.3 * s, j + Math.sin((n / 12) * TAU) * 2.3 * s, z + 14.6 * s]);
  if (neck === 'ribbon') {
    k.path(ring, 0.5 * s, '#b8322c');
    for (const r of [-1.1, 1.1]) e(2.6, r, 14, 0.8, 1.6, '#d8463c');
    e(2.9, 0, 14, 0.45, 1, '#8e2420');
  }
  if (neck === 'key') {
    k.path(ring, 0.24 * s, '#efe2bf');
    const p = (r: number, up: number): V3 => [i + (4.2 * 0.71 - r * 0.71) * s, j + (4.2 * 0.71 + r * 0.71) * s, z + up * s];
    k.rod(p(0, 10.8), p(0, 3.6), 0.42, '#e6bd52');
    k.rod(p(0, 4.4), p(1.5, 4.4), 0.4, '#e6bd52');
    for (const r of [-1.35, 1.35]) k.ell(...p(r, 11.6), 1.05, 1.05, 2.6, (q) => (Math.hypot((q.i - p(r, 0)[0] - (q.j - p(r, 0)[1])) * 0.7, (q.z - p(r, 11.6)[2]) / ZS) < 0.4 ? '#7a5a1c' : '#f0cc66'), { gloss: true });
    glint(k, ...p(-1.6, 13));
  }
}

const FUR = ['#a8713f', '#c79a5e', '#7d5638', '#d8b98a', '#8f8378', '#b5804e'];
const teddy = (it: IsoItem): KitSprite => prop(it.a, it.b, (k) => bear(k, it.a / 2 - 0.8, it.b / 2 - 0.8, 0, 1, FUR[Number(it.p.v ?? 0) % FUR.length], String(it.p.neck)));

/** A house of a toy town: walls with windows, a pitched roof, a chimney. */
function cottage(k: Kit, i: number, j: number, z: number, a: number, b: number, h: number, n: number, door = true) {
  const c = ['#e8d9b4', '#d9b9a0', '#b9cdd0', '#dcc7d4', '#cfd6b0'][n % 5];
  const roof = ['#a8493d', '#4f6d86', '#7a5a86', '#5d7a4a'][(n * 3 + 1) % 4];
  k.box(i, j, z, a, b, h, (q) => {
    if (!q.f) return shade(c, 0.9);
    const w = q.f === 1 ? b : a;
    const t = (q.u / w) * 3;
    if (door && q.f === 2 && t > 1 && t < 2 && q.v < h * 0.62) return '#6b4329';
    if (t % 1 > 0.28 && t % 1 < 0.72 && q.v % 9 > 4 && q.v % 9 < 7.6) return h2(n, Math.floor(t), Math.floor(q.v / 9)) % 3 ? '#ffe39a' : '#5b7f96';
    return shade(c, q.f === 1 ? 0.9 : 1.02);
  });
  const top = h + z + a * 0.62;
  const mid = i + a / 2;
  const tiles = (q: Hit) => shade(roof, (Math.floor(q.z / 1.6) + Math.floor(q.j * 1.4)) % 2 ? 1.06 : 0.92);
  k.quad([i - 0.5, j - 0.4, z + h - 1], [i - 0.5, j + b + 0.4, z + h - 1], [mid, j + b + 0.4, top], [mid, j - 0.4, top], tiles);
  k.quad([i + a + 0.5, j - 0.4, z + h - 1], [i + a + 0.5, j + b + 0.4, z + h - 1], [mid, j + b + 0.4, top], [mid, j - 0.4, top], tiles);
  k.quad([i, j + b, z + h], [i + a, j + b, z + h], [mid, j + b, top - 0.6], [mid, j + b, top - 0.6], shade(c, 1.05));
  k.box(i + a * 0.68, j + b * 0.3, z + h, a * 0.16, a * 0.16, a * 0.7, '#8a5a48');
}

/** The low table with the toy town: streets, houses, picture stones, the duck; `trail`: only its footprints are left. */
function toyTown(it: IsoItem): KitSprite {
  const { a, b } = it;
  const Z = 6;
  const plan = String(it.p.plan).split('/');
  const stones = String(it.p.stones).split(';').map((s) => s.split(','));
  const gate = Number(it.p.gate);
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, Z, (q) => {
      if (q.f) return q.v > Z - 1.4 ? '#d9b26a' : wood('#8a4f3c', q.f === 1 ? 'j' : 'i', 0)(q);
      const [x, y] = [Math.floor(q.u / 8), Math.floor(q.v / 8)];
      if (plan[y]?.[x] === '#') return h2(Math.floor(q.u * 2), Math.floor(q.v * 2), 3) % 5 ? '#7fa364' : '#8fb372';
      const [u, v] = [q.u - x * 8, q.v - y * 8];
      const edge = Math.min(u, v, 8 - u, 8 - v);
      if (x === gate && y === 0 && v < 1.6) return Math.floor(u * 1.5) % 2 ? '#fff6dc' : '#c0463a';
      return edge < 0.3 ? '#b3a183' : grit('#dccfae', 0.05, 2)(q);
    }, { soft: 0.3 });
    plan.forEach((row, y) =>
      [...row].forEach((cell, x) => {
        if (cell !== '#') return;
        const n = h2(x, y, 5);
        if (n % 5 === 0) {
          // a garden with two trees
          for (const [i, j, r] of [[2.4, 2.6, 1.8], [5.4, 5.2, 2.1]]) {
            k.rod([x * 8 + i, y * 8 + j, Z], [x * 8 + i, y * 8 + j, Z + 5], 0.35, '#6b4a2e');
            k.ell(x * 8 + i, y * 8 + j, Z + 9.6, r, r, 5.4, grit('#5b8a4c', 0.12, 2));
          }
        } else cottage(k, x * 8 + 1.2, y * 8 + 1.3, Z, 5.6, 5.2, 8 + (n % 3) * 2.4, n);
      }),
    );
    for (const [id, cell] of stones) {
      const [i, j] = [(Number(cell) % COLS) * 8 + 0.9, Math.floor(Number(cell) / COLS) * 8 + 0.9];
      k.box(i, j, Z, 6.2, 6.2, 1.5, (q) => {
        if (q.f) return shade(STONES[id], 0.72);
        const [x, y] = [Math.floor((q.u - 0.6) / 1), Math.floor((q.v - 0.6) / 1)];
        return x >= 0 && y >= 0 && x < 5 && y < 5 && PICTURE[id][y * 5 + x] === '#' ? '#fffbe8' : STONES[id];
      });
    }
    if (!it.p.trail) return duck(k, (Number(it.p.duck) % COLS) * 8 + 4, Math.floor(Number(it.p.duck) / COLS) * 8 + 4, Z, Number(it.p.face), 2.7, !!it.p.key);
    // two prints on every stone of its way, one a little before the other
    for (const [cell, face] of String(it.p.trail).split(';').map((s) => s.split(',').map(Number))) {
      const [x, y] = [[0, -1], [1, 0], [0, 1], [-1, 0]][face];
      const lift = Z + (stones.some(([, c]) => Number(c) === cell) ? 1.5 : 0);
      for (const s of [-1, 1]) {
        const [i, j] = [(cell % COLS) * 8 + 4 + x * s * 1.1 - y * s * 1.1, Math.floor(cell / COLS) * 8 + 4 + y * s * 1.1 + x * s * 1.1];
        k.box(i - 0.75, j - 0.75, lift, 1.5, 1.5, 0.5, (q) => ((q.u - 0.75) * x + (q.v - 0.75) * y > 0.2 || Math.abs((q.u - 0.75) * y - (q.v - 0.75) * x) < 0.4 ? '#4f93b5' : '#d6eef2'));
      }
    }
  });
}

const PAPERS = ['#d9b9c4', '#b9cfd6', '#d8d0a0', '#c4d3ae'];
/** The colours of the big doll's house, seen from outside: `u` from its left edge in steps, `v` in px. */
function facade(u: number, v: number, gate: number): string {
  const g = gate * 8 - 4 + 4;
  const arch = v - 12 > 0 ? Math.hypot(u - g, (v - 12) / ZS) : Math.abs(u - g);
  if (arch < 2.6) return arch > 2.1 ? '#f7ead0' : Math.abs(u - g - 1.2) < 0.3 && Math.abs(v - 8) < 1 ? BRASS : '#3f6f73';
  if (Math.abs(u - 20) < 0.22) return '#5b2f2a';
  if (v < 3) return '#8c8478';
  if (Math.abs(v - 26) < 1) return CREAM;
  for (const [x, y, w, h] of [[5, 34, 2.6, 6.5], [14, 34, 2.6, 6.5], [26, 34, 2.6, 6.5], [35, 34, 2.6, 6.5], [5, 14, 2.6, 6.5], [35, 14, 2.6, 6.5], [gate === 2 ? 26 : 14, 14, 2.6, 6.5]]) {
    const [dx, dy] = [Math.abs(u - x), Math.abs(v - y)];
    if (dx < w + 0.6 && dy < h + 1.2) {
      if (dx > w || dy > h || dx < 0.24 || Math.abs(dy) < 0.5) return CREAM;
      return dx > w - 1 - (v - y) * 0.08 ? '#c94f5c' : '#ffe08c';
    }
  }
  return Math.floor(v / 3.2) % 2 ? '#d98d7e' : '#d38374';
}

/** The front of a doll's house as wide as the wall. It opens down the middle; its small door is as big as a duck. */
function dollFront(it: IsoItem): KitSprite {
  const { a, b } = it;
  const gate = Number(it.p.gate);
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b - 1, 46, (q) => (q.f === 2 ? facade(q.u, q.v, gate) : ROSE));
    k.quad([-0.8, b, 44.5], [a + 0.8, b, 44.5], [a - 2, 0.6, 64], [2, 0.6, 64], (q) => {
      const row = Math.floor(q.z / 2.6);
      const x = (q.i + (row % 2) * 0.9) % 1.8;
      return Math.abs(q.i - a / 2) < 0.25 ? '#3a2433' : x < 0.24 || q.z % 2.6 < 0.5 ? '#5a3b52' : shade('#7a5270', 0.96 + (h2(row, Math.floor(q.i / 1.8)) % 3) * 0.05);
    });
    k.box(a - 11, 1, 52, 3.4, 2.4, 20, (q) => (q.v > 17 ? '#d9cdb4' : q.v % 3 < 0.5 ? '#7a4a3c' : '#a8634f'));
    // a dormer window over the seam
    k.box(8, 2, 48, 6, 2.6, 9, (q) => (q.f === 2 && q.u > 1.2 && q.u < 4.8 && q.v > 2 && q.v < 8 ? (Math.abs(q.u - 3) < 0.25 ? CREAM : '#ffe08c') : '#e0a294'));
    k.quad([7.4, 4.8, 56.4], [14.6, 4.8, 56.4], [11, 4.8, 63], [11, 4.8, 63], '#7a5270');
    // the bell over the small door, hinges to both sides
    const g = gate * 8;
    k.rod([g, b - 1, 23.4], [g, b + 0.4, 23.4], 0.2, '#5b2f2a');
    k.turn(g, b + 0.2, [[18.4, 1], [19.4, 0.8], [21.6, 0.55], [23, 0.2]], BRASS, { gloss: true });
    for (const i of [0, a - 0.8]) for (const z of [8, 36]) k.box(i, b - 1, z, 0.8, 0.5, 4, BRASS);
    for (const i of [5, 35]) {
      k.box(i - 2.6, b - 1, 4.6, 5.2, 1, 2.4, '#7a5434');
      for (let n = 0; n < 6; n++) k.ell(i - 2.1 + n * 0.85, b - 0.5, 7.6, 0.5, 0.5, 1.2, ['#e8c34c', '#d8586a', '#f4efe2'][n % 3]);
    }
  });
}

/** One half of the front, folded back against the wall: the wallpapers of two floors, the windows seen from inside. */
function dollLeaf(it: IsoItem): KitSprite {
  const { a, b } = it;
  const s = Number(it.p.side);
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b - 1, 46, (q) => {
      if (q.f !== 2) return ROSE;
      if (Math.abs(q.v - 25) < 1.2 || q.v < 2 || q.v > 44 || q.u < 0.5 || q.u > a - 0.5) return '#9a6a44';
      const paper = PAPERS[(q.v > 25 ? 0 : 1) + s * 2];
      for (const x of [5, a - 5]) {
        const [dx, dy] = [Math.abs(q.u - x), Math.abs(q.v - (q.v > 25 ? 35 : 13))];
        if (dx < 2.9 && dy < 7) return dx > 2.4 || dy > 6 || dx < 0.24 || dy < 0.5 ? CREAM : '#8fb4c4';
      }
      return q.u % 2 < 0.5 ? shade(paper, 0.88) : (Math.floor(q.v) % 5 === 0 && q.u % 2 > 1 && q.u % 2 < 1.5 ? '#ffffff' : paper);
    });
    k.quad([-0.4, b, 44.5], [a + 0.4, b, 44.5], [a - 1, 0.6, 60], [1, 0.6, 60], (q) => (q.z % 5 < 0.8 ? '#6b4a30' : '#a87f56'));
    // what was left on the shelf between the floors
    k.box(a / 2 - 1, b - 1, 26, 2, 0.8, 3, ['#d9a72e', '#4a8fb8'][s]);
    k.ell(a / 2 + 2.4, b - 0.6, 28, 0.7, 0.5, 1.6, '#c94f5c');
  });
}

/** A small painted chair; `big`: one for a grown-up. */
function toyChair(it: IsoItem): KitSprite {
  const { a, b } = it;
  const c = String(it.p.c);
  const [H, S] = it.p.big ? [30, 13] : [19, 8];
  return prop(a, b, (k) => {
    // it looks at the town, so its back is to the visitor
    for (const i of [0.6, a - 1.8]) {
      k.box(i, 0.6, 0, 1.2, 1.2, S, shade(c, 0.8));
      k.box(i, b - 1.8, 0, 1.2, 1.2, H, shade(c, 0.86), { soft: 0.2 });
    }
    k.box(0.2, 0.2, S, a - 0.4, b - 0.6, 1.6, c, { soft: 0.3 });
    k.box(0.6, b - 1.6, H - 6, a - 1.2, 0.8, 5, (q) => (q.f === 2 && Math.hypot(q.u - (a - 1.2) / 2, (q.v - 2.5) / ZS) < 0.8 ? '#fff3cf' : c), { soft: 0.2 });
    k.box(0.6, b - 1.5, S + 3.4, a - 1.2, 0.6, 1.6, shade(c, 0.92));
  });
}

/** A toy train at a station with a blank sign. */
function toyTrain(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 2.4, 0, a, b - 3.4, 1, (q) => (q.f === 0 && (Math.abs(q.v - 1.2) < 0.3 || Math.abs(q.v - b + 4.6) < 0.3) ? '#8b949a' : q.f === 0 && q.u % 2.4 < 1 ? '#6b4a2e' : '#a98a5c'));
    const wheels = (i: number, len: number) => {
      for (const x of [i + 1.3, i + len - 1.3]) k.wheel('j', x, b - 1.8, 3.6, 1.05, 0.6, (q) => (Math.hypot(q.u, q.v) < 0.4 ? BRASS : '#2f2a26'));
    };
    ['#4a8fb8', '#d9a72e', '#5d9a4b'].forEach((c, n) => {
      const i = 1 + n * 9;
      k.box(i, 3, 3, 7.6, b - 5, 7.4, (q) => (q.f && q.v > 5.8 ? shade(c, 1.25) : q.f === 2 && q.u % 2.5 > 0.8 && q.v > 2 && q.v < 4.8 ? '#fff3cf' : c), { soft: 0.3 });
      for (let m = 0; m < 5; m++) k.ell(i + 1.4 + m * 1.2, 4.8 + (m % 2) * 1.4, 10.6, 0.9, 0.9, 1.8, ['#8a5c36', '#f4efe2', '#b8322c'][(m + n) % 3]);
      wheels(i, 7.6);
      k.rod([i + 7.4, b / 2 + 0.4, 4.4], [i + 9.4, b / 2 + 0.4, 4.4], 0.25, '#2f2a26');
    });
    // the engine, its funnel and the driver's cab
    k.box(28, 3, 3, 10.4, b - 5, 3, '#8e2420', { soft: 0.2 });
    k.wheel('i', 34.6, b / 2 + 0.4, 9.6, 2, 6.4, (q) => (q.f === 0 ? (Math.hypot(q.u, q.v) < 1.3 ? '#3a3f43' : BRASS) : Math.abs(q.v - 3) < 0.4 ? BRASS : '#c0392f'), { gloss: true });
    k.box(28.2, 3.2, 6, 3.6, b - 5.4, 10.4, (q) => (q.f && q.v > 4.6 && q.v < 8.4 && q.u > 0.8 && q.u < (q.f === 1 ? 3.8 : 2.8) ? '#ffe39a' : '#c0392f'));
    k.box(27.8, 2.8, 16.4, 4.4, b - 4.6, 1.2, '#2f2a26', { soft: 0.2 });
    k.tube(36, b / 2 + 0.4, 13, 0.7, 6, '#2f2a26', { r2: 1.1 });
    wheels(28, 10.4);
    // the station: a sign with nothing on it
    for (const i of [5, 13]) k.box(i, 0.4, 0, 0.8, 0.8, 17, OAK);
    k.box(4, 0.3, 14, 10.8, 0.9, 6, (q) => (q.f === 2 && q.u > 0.6 && q.u < 10.2 && q.v > 0.9 && q.v < 5.1 ? '#f4efe2' : '#3f6f73'));
  });
}

/** Four balloons on strings, tied to a brick. */
function balloons(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k, f) => {
    k.box(a / 2 - 1.6, b / 2 - 1, 0, 3.2, 2, 3, '#a8634f', { soft: 0.2 });
    [['#d8463c', -2, 1.4, 66], ['#e2ad3a', 2.2, -1.6, 74], ['#4a8fb8', -1.4, -2, 82], ['#5d9a4b', 2, 2, 60]].forEach(([c, di, dj, z], n) => {
      const sway = f && n % 2 ? 0.3 : 0;
      const [i, j, h] = [a / 2 + Number(di) + sway, b / 2 + Number(dj) - sway, Number(z)];
      k.path([[a / 2, b / 2, 3], [a / 2 + Number(di) * 0.3, b / 2 + Number(dj) * 0.3, h * 0.5], [i, j, h - 7]], 0.12, '#efe6cc');
      k.ell(i, j, h, 2.6, 2.6, 7.6, String(c), { gloss: true });
      k.ell(i, j, h - 7.8, 0.5, 0.5, 1, shade(String(c), 0.7));
    });
  }, 2, 1);
}

/** A ball with four coloured sides. */
const toyBall = (it: IsoItem): KitSprite =>
  prop(it.a, it.b, (k) => {
    const [ci, cj, r] = [it.a / 2, it.b / 2, Math.min(it.a, it.b) / 2 - 0.4];
    k.ell(ci, cj, r * ZS, r, r, r * ZS, (q) => {
      const t = ((Math.atan2(q.j - cj, q.i - ci) / TAU) * 6 + 6.3) % 6;
      return q.z > r * ZS * 1.86 ? '#fff3cf' : ['#c0392f', '#fff3cf', '#4a8fb8', '#fff3cf', '#d9a72e', '#fff3cf'][Math.floor(t)];
    }, { gloss: true });
  });

/** A striped top that lies on its side. */
const spinTop = (it: IsoItem): KitSprite =>
  prop(it.a, it.b, (k) => {
    const [ci, cj] = [it.a / 2 - 0.3, it.b / 2 - 0.3];
    k.turn(ci, cj, [[0, 0.15], [2.4, 0.5], [6, 1.9], [8, 2.2], [9.6, 1.7], [10.4, 0.5], [11, 0.4], [15, 0.4], [15.8, 0.7], [16.6, 0.2]], (q) => (q.z > 10.6 ? '#c99a62' : q.z < 2.6 ? '#8b949a' : ['#c0392f', '#fff3cf', '#3f6f73', '#e2ad3a'][Math.floor(q.z / 1.9) % 4]), { gloss: true });
  });

/** A rocking horse. */
function rockingHorse(it: IsoItem): KitSprite {
  const { a, b } = it;
  const coat = (q: Hit) => (noise(q.i * 0.6, q.j * 0.6 + q.z * 0.2, 4) > 0.64 ? '#9aa0a2' : '#e9e4d8');
  return prop(a, b, (k) => {
    for (const j of [1.4, b - 1.4]) {
      k.path(Array.from({ length: 9 }, (_, n): V3 => [0.8 + (n / 8) * (a - 1.6), j, 0.8 + Math.abs(n / 4 - 1) ** 2 * 5.4]), 0.55, '#b8322c');
      for (const [i, top] of [[6, 8.4], [a - 7, a - 9]]) k.rod([i, j, 2], [top, b / 2 + (j - b / 2) * 0.4, 15], 0.75, coat, 0.95);
    }
    for (const i of [5, a - 5]) k.box(i - 0.5, 1.2, 2.4, 1, b - 2.4, 1.2, OAK);
    k.ell(a / 2 - 0.6, b / 2, 17, 5.2, 2.3, 6, coat);
    k.box(a / 2 - 2.6, b / 2 - 2.3, 20.6, 4.2, 4.6, 2.6, '#8e2420', { soft: 0.6 });
    // neck, head, mane, ears, tail
    k.rod([a / 2 + 3.4, b / 2, 19], [a / 2 + 6.4, b / 2, 32], 1.9, coat, 1.3);
    k.rod([a / 2 + 6, b / 2, 32.6], [a / 2 + 9, b / 2, 27.4], 1.35, coat, 0.95);
    for (let n = 0; n < 7; n++) k.ell(a / 2 + 2.6 + n * 0.6, b / 2, 23 + n * 2.2, 0.9, 0.7, 2.2, '#5b3c22');
    for (const s of [-0.7, 0.7]) k.rod([a / 2 + 6, b / 2 + s, 34], [a / 2 + 5.9, b / 2 + s * 1.3, 38], 0.4, '#d9d3c6', 0.12);
    k.dot(a / 2 + 7.4, b / 2 + 1.2, 32, 2, 2, '#17110c');
    k.path([[a / 2 + 8.4, b / 2 + 1, 28], [a / 2 + 6, b / 2 + 1.6, 26], [a / 2 + 3, b / 2 + 1.6, 25]], 0.2, '#b8322c');
    k.path([[a / 2 - 5.4, b / 2, 19], [a / 2 - 7.4, b / 2, 18], [a / 2 - 8, b / 2, 11]], 0.75, '#5b3c22');
  });
}

/** The counter of the shop: a till, a roll of paper, a reel, a parcel nobody finished. */
function toyCounter(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 19;
  return prop(a, b, (k) => {
    k.box(0.6, 0.6, 0, a - 1.2, b - 1.2, T - 2, (q) => {
      if (!q.f) return OAK;
      const w = q.f === 1 ? b - 1.2 : a - 1.2;
      const n = q.f === 1 ? 2 : 5;
      const t = ((q.u / w) * n) % 1;
      return q.v < 2 ? '#4a2c18' : t > 0.1 && t < 0.9 && q.v > 4 && q.v < T - 4 ? wood('#4f7f77', 'z', 0)(q) : wood('#3f6f68', 'z', 0)(q);
    });
    k.box(0, 0, T - 2, a, b, 2, wood('#a5713f', 'i', 4), { soft: 0.3 });
    // the till, its keys and the little window with the price
    k.box(2, 2, T, 8.4, 7, 7, (q) => (q.f === 2 && q.v > 1 && q.v < 6 && q.u % 1.6 > 0.4 && q.v % 2 > 0.6 ? '#f4efe2' : '#7a6a4a'), { soft: 0.4 });
    k.box(2.6, 2, T + 7, 7.2, 4, 8, (q) => (q.f === 2 && q.u > 1 && q.u < 6.2 && q.v > 2.6 && q.v < 6.4 ? (q.u % 1.6 < 0.9 && q.v > 3.4 && q.v < 5.6 ? '#2f2a26' : '#fff8e2') : '#8a7a56'), { soft: 0.6 });
    k.wheel('i', 11, 5.4, T + 6, 0.9, 0.8, BRASS);
    k.rod([11.2, 5.4, T + 6], [11.2, 7.4, T + 3], 0.25, BRASS);
    // the roll of paper, the reel of string
    k.wheel('i', 17.4, 3.4, T + 4.2, 1.6, 8.4, (q) => (q.f === 0 ? (Math.hypot(q.u, q.v) < 0.5 ? '#7a5434' : '#e8d9b4') : Math.floor(q.u * 40 + q.v) % 5 ? '#c9645a' : '#f4e3c4'));
    k.quad([13.4, 4.8, T + 2], [21.4, 4.8, T + 2], [21.4, 9.6, T + 0.4], [13.4, 9.6, T + 0.4], (q) => ((Math.floor(q.i * 1.2) + Math.floor(q.j * 1.2)) % 3 ? '#c9645a' : '#f4e3c4'));
    k.tube(24.6, 3.6, T, 1.3, 4.4, (q) => (q.f && (q.v < 0.7 || q.v > 3.7) ? PINE : q.f ? (q.v % 0.8 < 0.3 ? '#cbb98c' : '#efe2bf') : PINE));
    // the open box, its lid beside it, a tag
    k.box(27, 3, T, 7.4, 6.4, 5.4, (q) => (q.f === 2 && q.u > 1.4 && q.u < 6 && q.v > 1.2 && q.v < 4 ? (q.v % 1.4 < 0.6 && q.u > 2 && q.u < 5.4 ? '#5b4a36' : '#fff8e2') : '#b98c58'));
    k.box(27.6, 3.6, T + 4.2, 6.2, 5.2, 1.3, '#4a3320');
    for (let n = 0; n < 7; n++) k.ell(28.6 + (n % 4) * 1.3, 4.8 + (n % 3) * 1.4, T + 5.4, 0.8, 0.7, 0.9, ['#f4e3c4', '#e8d0a0'][n % 2]);
  });
}

/** Three small beds of the dolls' hospital: a doll with a bandage, a rabbit with one eye, a sock. */
function dollBeds(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 11;
  return prop(a, b, (k) => {
    for (const [i, j] of [[1, 1], [a - 3, 1], [1, b - 3], [a - 3, b - 3]]) k.box(i, j, 0, 2, 2, T - 2, OAK);
    k.box(0, 0, T - 2, a, b, 2, wood(PINE, 'i', 4), { soft: 0.3 });
    for (let n = 0; n < 3; n++) {
      const [i, w] = [1.6 + n * 12.6, 11];
      k.box(i, 1, T, w, 1.2, 13, (q) => (q.f === 2 && Math.hypot(q.u - w / 2, (q.v - 9.4) / ZS) < 0.9 ? '#c0392f' : '#f4efe2'), { soft: 0.3 });
      k.box(i, 2.2, T, w, b - 3.6, 4, '#e9e4d8', { soft: 0.3 });
      k.box(i + 1.4, 2.6, T + 4, w - 2.8, 3.6, 2, '#ffffff', { soft: 0.8 });
      const c = ['#7fa8b8', '#b8a0c0', '#a8bf8a'][n];
      k.box(i + 0.2, 7.4, T + 3.6, w - 0.4, b - 9.2, 2.2, (q) => ((Math.floor(q.i) + Math.floor(q.j)) % 2 ? c : shade(c, 1.14)), { soft: 0.5 });
      // the name card at the foot
      k.box(i + 3.4, b - 1.4, T + 1, 4.2, 0.4, 3.6, (q) => (q.f === 2 && q.v > 1.2 && q.v < 2.4 && q.u > 0.8 && q.u < 3.4 ? '#5b4a36' : '#fff8e2'));
      const ci = i + w / 2;
      if (n === 0) {
        k.ell(ci, 5, T + 8, 1.8, 1.6, 3.4, '#f2cfae');
        k.ell(ci, 4.2, T + 9.4, 2.1, 1.5, 3.2, '#7a4428');
        for (const s of [-0.8, 0.8]) k.dot(ci + s, 6.5, T + 8, 1, 1, '#17110c');
        k.ell(ci, 9.4, T + 6, 2, 2.4, 2.4, '#c9786a');
        k.rod([ci + 2, 8.6, T + 7], [ci + 3.4, 11.4, T + 7], 0.8, '#fffdf4');
        for (const j of [9.4, 10.6]) k.dot(ci + 2.8, j, T + 8.4, 3, 1, '#c94f4a');
      } else if (n === 1) {
        k.ell(ci, 5.2, T + 8, 1.8, 1.6, 3.4, '#cfc6b8');
        for (const s of [-0.9, 0.9]) k.ell(ci + s * 1.1, 3.2, T + 11, 0.6, 1.4, 3.6, '#cfc6b8');
        k.dot(ci - 0.8, 6.6, T + 8.6, 2, 2, '#17110c');
        k.wire([ci + 0.4, 6.8, T + 9.6], [ci + 1.3, 6.6, T + 7.8], '#7a5a4a', 1);
        k.wire([ci + 1.4, 6.6, T + 9.6], [ci + 0.4, 6.8, T + 7.8], '#7a5a4a', 1);
        k.ell(ci, 6.9, T + 6.8, 0.4, 0.3, 0.7, '#c97b72');
      } else {
        k.rod([ci - 0.4, 3.8, T + 7.6], [ci, 9.6, T + 7], 1.35, (q) => (Math.floor(q.j * 0.9) % 2 ? '#f4efe2' : '#c0392f'));
        k.ell(ci + 0.8, 10, T + 6.8, 2.1, 1.4, 2.4, '#c0392f');
      }
    }
  });
}

/** A model of the drum in the duck, as big as a barrel: rows of holes, pegs in some of them; a card with three arrows. */
function drumModel(it: IsoItem): KitSprite {
  const { a, b } = it;
  const FRAMES = 4;
  const [cj, cz, R] = [b / 2 - 1.4, 26, 5];
  const L = a - 12;
  return prop(a, b, (k, f) => {
    k.box(0, 0, 0, a, b, 3, wood('#5f452c', 'i', 4), { soft: 0.3 });
    for (const i of [2, a - 9.6]) {
      k.box(i, cj - 3.4, 3, 1.8, 6.8, 9, wood(OAK, 'z'), { soft: 0.2 });
      k.box(i, cj - 1.4, 12, 1.8, 2.8, 16, wood(OAK, 'z'), { soft: 0.2 });
    }
    const turn = (f / FRAMES) * (TAU / 8);
    const mid = 2.9 + (a - 11.6) / 2;
    k.wheel('i', mid, cj, cz, R, L, (q) => {
      if (q.f === 0) return Math.hypot(q.u, q.v) < 1 ? '#2f2a26' : Math.hypot(q.u, q.v) > R - 0.6 ? BRASS : wood('#c08c4c', 'z', 0)(q);
      const t = (Math.atan2(q.z / ZS - cz / ZS, q.j - cj) - turn) / TAU;
      const [x, y] = [((q.i - mid + L / 2) % 3) - 1.5, (((t * 8) % 1) + 1) % 1 - 0.5];
      if (q.i < mid - L / 2 + 0.7 || q.i > mid + L / 2 - 0.7) return BRASS;
      return Math.hypot(x, y * R * 0.78) < 0.42 ? '#3a2412' : '#d3a05c';
    }, { gloss: true });
    for (let n = 0; n < 8; n++)
      for (let m = 0; m < 6; m++) {
        if ((n * 5 + m * 3) % 7 > 1) continue;
        const t = turn + ((n + 0.5) / 8) * TAU;
        const p = (r: number): V3 => [mid - L / 2 + 1.5 + m * 3, cj + Math.cos(t) * r, cz + Math.sin(t) * r * ZS];
        k.rod(p(R - 0.4), p(R + 1.5), 0.45, ['#c0392f', '#4a8fb8', '#5d9a4b'][(n + m) % 3]);
      }
    // the crank
    k.rod([a - 8, cj, cz], [a - 5, cj, cz], 0.5, '#8b949a');
    k.rod([a - 5, cj, cz], [a - 5, cj + 1.8, cz - 8], 0.45, '#8b949a');
    k.rod([a - 5, cj + 1.8, cz - 8], [a - 2, cj + 1.8, cz - 8], 0.7, '#8a4f3c');
    // the card: forward, left, right
    k.box(3, b - 3, 3, 21, 1, 12, (q) => {
      if (q.f !== 2) return '#7a5434';
      if (q.u < 0.6 || q.u > 20.4 || q.v < 1.2 || q.v > 10.8) return '#3f6f73';
      const n = Math.floor((q.u - 0.6) / 6.6);
      const [x, y] = [q.u - 0.6 - n * 6.6 - 3.3, (q.v - 6) / ZS];
      const [along, off] = n === 0 ? [y, x] : n === 1 ? [-x, y] : [x, y];
      const on = (Math.abs(off) < 0.4 && Math.abs(along) < 1.5) || (along > 0 && along < 1.7 && Math.abs(off) < (1.7 - along) * 0.95);
      return on ? '#2f2a26' : '#fff8e2';
    }, { soft: 0.2 });
  }, FRAMES, 3);
}

/** A cabinet of small drawers at the wall; the top is full of glass eyes, and all of them look at the visitor. */
function eyeDrawers(it: IsoItem): KitSprite {
  const { a, b } = it;
  const H = 30;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a - 1, b, H, (q) => {
      if (q.f !== 1) return wood('#8a6240', q.f ? 'i' : 'j', 0)(q);
      const [x, y] = [(q.u / b) * 3, ((q.v - 2) / (H - 3)) * 4];
      if (q.v < 2) return '#4a2c18';
      const [u, v] = [((x % 1) + 1) % 1, ((y % 1) + 1) % 1];
      if (u < 0.07 || u > 0.93 || v < 0.1 || v > 0.9) return '#4a2c18';
      return Math.hypot((u - 0.5) * 6, (v - 0.5) * 2.7) < 0.5 ? BRASS : wood('#b98c58', 'j', 0)(q);
    }, { soft: 0.2 });
    // three trays on top
    ['#4a8fb8', '#5d9a4b', '#8a5c36'].forEach((c, n) => {
      const j = 0.6 + n * 5.8;
      k.box(1, j, H, a - 3, 5.2, 2.6, '#7a5434');
      k.box(1.5, j + 0.5, H + 1.6, a - 4, 4.2, 1.2, '#2f2a26');
      for (let m = 0; m < 9; m++) {
        const [i, y] = [2.5 + (m % 3) * 1.8, j + 1.2 + Math.floor(m / 3) * 1.4];
        // the iris lies where the visitor looks at it from
        k.ell(i, y, H + 3.6, 0.85, 0.75, 1.9, (q) => {
          const r = Math.hypot((q.i - i - q.j + y) * 2, q.i - i + q.j - y - q.z + H + 3.6);
          return r < 0.8 ? '#14110e' : r < 1.7 ? c : '#fbf8ef';
        });
      }
    });
  });
}

/** Three doll's houses on a low shelf. None has a door; somebody drew one on the middle one. */
function dollHouses(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 6, (q) => (q.f ? (q.v > 4.4 ? '#c79d69' : (q.u % 11 < 0.5 ? '#4a2c18' : '#6b4a2e')) : wood('#c79d69', 'i', 4)(q)), { soft: 0.3 });
    [[1.6, 24, 1], [15.8, 30, 2], [30.2, 22, 4]].forEach(([i, h, n]) => cottage(k, i, 2, 6, 12, 9.4, h, n, false));
    // the pencil door
    const [i, j] = [19.8, 11.5];
    for (const [p, q] of [[[i, j, 7], [i, j, 18]], [[i, j, 18], [i + 3.6, j, 18]], [[i + 3.6, j, 18], [i + 3.6, j, 7]]] as [V3, V3][]) k.wire(p, q, '#4a4a55', 1);
    k.dot(i + 2.9, j, 12, 1, 1, '#4a4a55');
    for (const x of [4.4, 33.4, 38]) {
      k.tube(x, b - 1.6, 6, 0.8, 2.4, '#a8634f', { r2: 1 });
      k.ell(x, b - 1.6, 10, 1.1, 1.1, 2.4, '#5b8a4c');
      k.dot(x + 0.5, b - 1, 11.4, 2, 2, '#e8c34c');
    }
  });
}

/** A round table with cups: a bear, a rabbit, and an empty chair for the visitor. */
function toyTea(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [ci, cj, T] = [a / 2, b / 2, 13];
  return prop(a, b, (k) => {
    for (const [i, j, c] of [[4.4, cj + 1, '#4a8fb8'], [ci + 1, 4.4, '#d9a72e']] as [number, number, string][]) k.tube(i, j, 0, 3.2, 7, c, { r2: 2.8 });
    bear(k, 4.4, cj + 1, 7, 0.86, '#8f5f38', 'ribbon');
    // the rabbit
    const [ri, rj] = [ci + 1, 4.4];
    k.ell(ri, rj, 14, 2.4, 2.4, 7, '#d9d0c2');
    k.ell(ri + 0.3, rj + 0.3, 25, 2.3, 2.3, 5.4, '#e4dccf');
    for (const s of [-1.2, 1.2]) k.ell(ri - s * 0.8, rj + s * 0.8, 34.4, 0.75, 0.75, 6, (q) => (q.i + q.j > ri + rj + 0.6 ? '#e3a9a0' : '#e4dccf'));
    for (const s of [-1, 1]) k.dot(ri + 1.7 - s * 0.7, rj + 1.7 + s * 0.7, 26.4, 2, 2, '#17110c');
    k.ell(ri + 2, rj + 2, 23.6, 0.45, 0.45, 0.9, '#c97b72');
    // the table
    k.tube(ci, cj, 0, 2.4, T - 2, wood('#e6dcc6', 'z', 0), { r2: 1.2 });
    k.tube(ci, cj, T - 2, 8.6, 2, (q) => {
      if (q.f) return '#c9786a';
      const d = Math.hypot(q.u, q.v);
      return d > 7.8 ? '#c9786a' : (Math.floor((q.u + 20) / 2) + Math.floor((q.v + 20) / 2)) % 2 ? '#fdf6e4' : '#f0c9bd';
    });
    k.turn(ci, cj, [[T, 1.5], [T + 3, 2], [T + 6, 1.7], [T + 7, 0.8], [T + 8.4, 0.3]], (q) => (Math.abs(q.z - T - 3.4) < 0.8 ? '#c0392f' : '#fdf6e4'), { gloss: true });
    k.path([[ci + 1.6, cj + 0.6, T + 3], [ci + 3, cj + 1, T + 4.6], [ci + 3.4, cj + 1.1, T + 6]], 0.35, '#fdf6e4');
    for (const [i, j, c] of [[ci - 5, cj + 1.4, '#c0392f'], [ci + 1.4, cj - 5.4, '#4a8fb8'], [ci + 3.8, cj + 4.6, '#5d9a4b']] as [number, number, string][]) {
      k.tube(i, j, T, 1.7, 0.5, '#fdf6e4');
      k.tube(i, j, T + 0.5, 0.8, 2.6, '#fdf6e4', { r2: 1.15 });
      k.ell(i, j, T + 3.2, 0.8, 0.8, 0.6, c);
      k.dot(i, j, T + 3.8, 1, 1, '#ffffff');
    }
    // the empty chair, its back to the visitor
    const [x, y] = [a - 8, b - 8];
    for (const [i, j] of [[x, y], [x + 5, y], [x, y + 5], [x + 5, y + 5]]) k.box(i, j, 0, 1, 1, i + j > x + y + 6 ? 17 : 8, '#5d9a4b');
    k.box(x - 0.2, y - 0.2, 8, 6.4, 6.4, 1.4, '#7fb56a', { soft: 0.3 });
    k.path([[x + 5.6, y + 0.4, 15], [x + 5.6, y + 5.6, 17], [x + 0.4, y + 5.6, 15]], 0.6, '#5d9a4b');
  });
}

/** A tower of wooden blocks as tall as a visitor, and those that were too many. */
function blockTower(it: IsoItem): KitSprite {
  const { a, b } = it;
  const block = (k: Kit, i: number, j: number, z: number, n: number, yaw: number) => {
    const c = ['#c0392f', '#4a8fb8', '#d9a72e', '#5d9a4b', '#c9629a'][n % 5];
    const mark = ['.#.#.####.##.#', '##.#.###.#.###', '.###..#..#..##'][n % 3];
    k.box(i, j, z, 4, 4, 9.6, (q) => {
      if (q.f && (q.u < 0.5 || q.u > 3.5 || q.v < 1.2 || q.v > 8.4)) return c;
      const [x, y] = [Math.floor((q.u - 1.1) / 0.62), 4 - Math.floor((q.v - 1.9) / 1.2)];
      return q.f && x >= 0 && x < 3 && y >= 0 && y < 5 && mark[y * 3 + x] === '#' ? shade(c, 0.8) : '#ecd3a2';
    }, { soft: 0.2, yaw });
  };
  return prop(a, b, (k) => {
    block(k, 0.6, 6.6, 0, 3, 0.2);
    block(k, 7.2, 6.8, 0, 1, -0.3);
    for (let n = 0; n < 8; n++) block(k, 3.6 + [0, 0.3, -0.2, 0.4, 0, -0.3, 0.2, 0][n], 2.6 + [0, -0.2, 0.3, 0, 0.3, 0, -0.2, 0.1][n], n * 9.6, n, [0, 0.12, -0.1, 0.18, -0.16, 0.08, -0.2, 0.1][n]);
  });
}

/** A shoebox on a turning stand: one open side, a tiny room in it with a window in one wall and a door in the other. */
function turnRoom(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [ci, cj] = [a / 2, b / 2];
  const T = 17;
  return prop(a, b, (k) => {
    k.tube(ci, cj, 0, 5, 2, wood('#5f452c', 'i'));
    k.tube(ci, cj, 2, 1.5, T - 5, wood(OAK, 'z', 0));
    k.tube(ci, cj, T - 3, 7.6, 1.6, (q) => (q.f && (q.u * 24) % 1 < 0.3 ? '#8a6a24' : BRASS), { gloss: true });
    const [i, j, w, d, h] = [ci - 6.4, cj - 5, 12.8, 10, 17];
    const Z = T - 1.4;
    const card = '#c79a68';
    k.box(i, j, Z, w, d, 0.8, (q) => (q.f ? card : (Math.floor(q.u / 1.4) + Math.floor(q.v / 1.4)) % 2 ? '#e3d6b8' : '#b8654f'));
    // the two walls at the back: a window, and the first door in twelve years, with light behind it
    k.box(i, j, Z, w, 0.5, h, (q) => {
      if (q.f !== 2 || q.v > h - 1.6) return card;
      const [x, y] = [Math.abs(q.u - 8.6), Math.abs(q.v - 10)];
      return x < 1.9 && y < 4 ? (x > 1.5 || y > 3.2 || x < 0.2 || y < 0.4 ? CREAM : '#9cc7d8') : q.u % 1.6 < 0.4 ? '#a9bfae' : '#b9cdbc';
    });
    k.box(i, j, Z, 0.5, d, h, (q) => {
      if (q.f !== 1 || q.v > h - 1.6) return card;
      const x = Math.abs(q.u - 5.4);
      return x < 1.6 && q.v < 11 ? '!#ffe9a8' : x < 2 && q.v < 11.8 ? '#7a4c2c' : q.u % 1.6 < 0.4 ? '#a9bfae' : '#b9cdbc';
    });
    // the door stands open; a table, a chair
    k.quad([i + 0.6, j + 3.8, Z + 0.8], [i + 3.2, j + 3.2, Z + 0.8], [i + 3.2, j + 3.2, Z + 11.6], [i + 0.6, j + 3.8, Z + 11.6], '#8a5434');
    k.dot(i + 2.8, j + 3.4, Z + 6, 1, 1, '#ffe08a');
    k.box(i + 7, j + 3.4, Z + 4.6, 3.4, 2.4, 0.8, PINE);
    for (const [x, y] of [[7.2, 3.6], [9.9, 3.6], [7.2, 5.3], [9.9, 5.3]]) k.box(i + x, j + y, Z + 0.8, 0.4, 0.4, 3.8, OAK);
    k.box(i + 6.6, j + 6.8, Z + 0.8, 1.6, 1.6, 2.6, '#c0392f');
    // the low front edges, the number on one of them
    k.box(i, j + d - 0.4, Z, w, 0.4, 4.6, (q) => (q.f === 2 && q.u > 5.4 && q.u < 7.6 && q.v > 0.8 && q.v < 4 ? (Math.abs(q.u - 6.5) < 0.4 ? '#2f2a26' : '#fff8e2') : card));
    k.box(i + w - 0.4, j, Z, 0.4, d, 4.6, card);
  });
}

/** The duck at the end of its walk. */
const woodDuck = (it: IsoItem): KitSprite => prop(it.a, it.b, (k) => duck(k, it.a / 2 - 0.6, it.b / 2, 0, 1, 3.1, !!it.p.key));

/** A table with scissors, glue, cardboard; a door was cut out of one sheet. */
function cutTable(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 14;
  return prop(a, b, (k) => {
    for (const [i, j] of [[0.8, 0.8], [a - 2.6, 0.8], [0.8, b - 2.6], [a - 2.6, b - 2.6]]) k.box(i, j, 0, 1.8, 1.8, T - 2, OAK);
    k.box(0, 0, T - 2, a, b, 2, wood(PINE, 'i', 3.6), { soft: 0.3 });
    k.box(2, 2.4, T, 11, 9, 0.7, (q) => {
      if (q.f) return '#a87f4e';
      const [x, y] = [q.u - 5.5, q.v - 4];
      return Math.abs(x) < 1.6 && y > -2.4 && y < 3 ? '#6b4a2e' : '#d9b07a';
    });
    // the scissors
    for (const s of [-1, 1]) {
      k.rod([17 + s * 0.5, 9.4, T + 0.5], [17 - s * 1.1, 4.4, T + 0.5], 0.35, '#aeb6bb', 0.12);
      k.path(Array.from({ length: 9 }, (_, n): V3 => [17 + s * 1.2 + Math.cos((n / 8) * TAU) * 0.95, 10.8 + Math.sin((n / 8) * TAU) * 1.1, T + 0.5]), 0.3, '#b8322c');
    }
    k.turn(22.4, 4, [[T, 1.5], [T + 5, 1.5], [T + 6.6, 0.6], [T + 9, 0.35]], (q) => (q.z > T + 6.4 ? '#d9a72e' : Math.abs(q.z - T - 2.8) < 1.3 ? '#4a8fb8' : '#fbf8ef'), { gloss: true });
    k.box(20, 8, T, 4.6, 3.2, 0.4, '#efe6cc');
    k.rod([19.6, 11.6, T + 0.6], [24, 12.4, T + 0.6], 0.25, '#e2ad3a');
  });
}

export const CHAPTER_018_PROPS: PropSet = {
  teddy,
  toyTown,
  dollFront,
  dollLeaf,
  toyChair,
  toyTrain,
  balloons,
  toyBall,
  spinTop,
  rockingHorse,
  toyCounter,
  dollBeds,
  drumModel,
  eyeDrawers,
  dollHouses,
  toyTea,
  blockTower,
  turnRoom,
  woodDuck,
  cutTable,
};
