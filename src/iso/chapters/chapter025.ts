/** Props of Chapter 25, The Middle of the Hedges: the maze on its table, a tired peacock, a snail hotel, bushes at the barber, tea for two. */
import { posts } from '../../../shared/content/chapters/chapter-025/board';
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, crown, grit, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, STEEL, glint, lift, prop, type PropSet } from './kit';

const OAK = '#9a6a3c';
const OAK_DARK = '#6a4424';
const PAPER = '#f6eed8';
const INK = '#2f2620';
const RED = '#c8463c';
const CLAY = '#c0653c';
const GREEN = '#4f8a42';
const LEAVES = ['#2f5f34', '#3f7a3e', '#5a9a4a', '#86c062'];
const TAU = Math.PI * 2;

/** Cut leaves: a flat green with darker and lighter leaves in it. */
const leafy = (c = GREEN, s = 1.6) => (q: { i: number; j: number; z: number }) => {
  const n = h2(Math.floor((q.i - q.j) * s), Math.floor((q.i + q.j - q.z) * s)) % 9;
  return shade(c, n < 2 ? 0.78 : n < 4 ? 0.9 : n === 8 ? 1.22 : 1);
};

/** A snail that crawls along `way`; `s`: its size. */
function snail(k: Kit, i: number, j: number, z: number, s: number, way: 'i' | '-i' | 'j' = 'i', shell = '#c98a4a') {
  const [di, dj] = way === 'i' ? [1, 0] : way === '-i' ? [-1, 0] : [0, 1];
  const SKIN = '#d8c49a';
  k.ell(i, j, z + 0.7 * s, (di ? 3 : 1) * s, (di ? 1 : 3) * s, 1.5 * s, SKIN);
  k.ell(i + di * 2.6 * s, j + dj * 2.6 * s, z + 2.4 * s, 0.9 * s, 0.9 * s, 2.6 * s, SKIN);
  for (const e of [-1, 1]) {
    const [p, q] = [i + di * 3 * s + dj * e * 0.5 * s, j + dj * 3 * s + di * e * 0.5 * s];
    k.wire([p, q, z + 4 * s], [p + di * 0.6 * s, q + dj * 0.6 * s, z + 7.4 * s], SKIN, 1.2);
    k.dot(p + di * 0.6 * s, q + dj * 0.6 * s, z + 7.6 * s, 2, 2, INK);
  }
  k.wheel(di ? 'j' : 'i', i - di * 0.5 * s, j - dj * 0.5 * s, z + 5 * s, 2.3 * s, 2 * s, (q) => {
    const d = Math.hypot(q.u, q.v) / (2.3 * s);
    if (q.f) return shade(shell, 0.86);
    const turn = (d * 2.6 - Math.atan2(q.v, q.u) / TAU + 4) % 1;
    return turn < 0.3 ? shade(shell, 0.6) : shade(shell, 1.16);
  }, { gloss: true });
}

/** What stands in a court of the small maze. */
function tinyMark(k: Kit, id: string, i: number, j: number, z: number) {
  if (id === 'pond') k.tube(i, j, z, 1.7, 0.8, (q) => (q.f ? '#b8b2a0' : '#5fb0d8'));
  else if (id === 'bench') { k.box(i - 1.6, j - 0.6, z + 1, 3.2, 1.2, 0.8, '#c98a4a'); k.box(i - 1.6, j - 0.8, z + 1, 3.2, 0.4, 3, '#a86a34'); }
  else if (id === 'swing') { for (const e of [-1.4, 1.4]) k.rod([i + e, j, z], [i + e * 0.7, j, z + 6], 0.24, RED); k.rod([i - 1.2, j, z + 6], [i + 1.2, j, z + 6], 0.26, RED); k.box(i - 0.7, j - 0.4, z + 2, 1.4, 0.8, 0.6, BRASS); }
  else if (id === 'well') { k.tube(i, j, z, 1.4, 2.4, '#9a9488'); k.turn(i, j, [[z + 4.4, 1.9], [z + 6.6, 0.2]], '#b8543c'); k.rod([i, j, z + 2], [i, j, z + 5], 0.3, OAK_DARK); }
  else if (id === 'statue') { k.box(i - 0.9, j - 0.9, z, 1.8, 1.8, 1.8, '#8f8a80'); k.ell(i, j, z + 4, 0.8, 0.8, 2.4, '#e8e4da'); k.ell(i, j, z + 7, 0.6, 0.6, 1.3, '#e8e4da'); }
  else if (id === 'bell') { for (const e of [-1.3, 1.3]) k.rod([i + e, j, z], [i + e, j, z + 6], 0.26, OAK_DARK); k.rod([i - 1.3, j, z + 6], [i + 1.3, j, z + 6], 0.3, OAK_DARK); k.turn(i, j, [[z + 2, 1.1], [z + 3.6, 0.7], [z + 5.4, 0.4]], '#f0c85a', { gloss: true }); }
  else { k.rod([i, j, z], [i, j, z + 3], 0.4, OAK_DARK); k.ell(i, j, z + 5, 1.6, 1.6, 3, '#e8a0b8'); }
}

/** The table with the small maze. `odd`, `gate`, `ways`, `marks` (id.court): the maze; `ivy`: still under leaves, `done`: a light in the house. */
function mazeTable(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 14;
  const M = 2; // the rim of the table
  const C = (a - 2 * M) / 5;
  const ways = String(it.p.ways ?? '');
  const gate = Number(it.p.gate ?? 0);
  const marks = String(it.p.marks ?? '').split(',').filter(Boolean).map((m) => m.split('.'));
  return prop(a, b, (k, f) => {
    for (const [i, j] of [[1, 1], [a - 3.4, 1], [1, b - 3.4], [a - 3.4, b - 3.4]]) k.box(i, j, 0, 2.4, 2.4, T - 3, wood(OAK_DARK, 'z', 2));
    k.box(0, 0, T - 3, a, b, 3, (q) => {
      if (q.f) return wood(OAK, q.f === 1 ? 'j' : 'i', 4)(q);
      if (Math.min(q.u, q.v, a - q.u, b - q.v) < M) return wood('#b98650', 'i', 4)(q);
      const [x, y] = [(q.u - M) / C, (q.v - M) / C];
      const seam = Math.min(Math.abs(x - Math.round(x)), Math.abs(y - Math.round(y)));
      return seam < 0.03 ? '#cdb888' : (Math.floor(x) + Math.floor(y)) % 2 ? '#e8d9ae' : '#dfce9f';
    });
    const hedge = leafy('#4f9244', 2.2);
    const bar = (x0: number, y0: number, x1: number, y1: number, h = 4.4) => k.box(M + x0 * C - 0.6, M + y0 * C - 0.6, T, (x1 - x0) * C + 1.2, (y1 - y0) * C + 1.2, h, hedge, { soft: 0.4 });
    bar(0, 0, 5, 0);
    bar(0, 0, 0, 5);
    // the little house in the middle court
    const [m, n] = [M + 2.5 * C, M + 2.5 * C];
    k.box(m - 1.7, n - 1.7, T, 3.4, 3.4, 5, (q) => (q.f && Math.abs(q.u - 1.7) < 0.7 && q.v > 1 && q.v < 3.8 ? (it.p.done ? '!#ffd873' : '#5a4a3a') : '#f0e4cc'));
    for (const e of [-1, 1]) k.quad([m - 2.2, n + e * 2.2, T + 4.6], [m + 2.2, n + e * 2.2, T + 4.6], [m + 2.2, n, T + 9], [m - 2.2, n, T + 9], RED);
    k.box(m - 1.4, n - 1, T + 7, 0.9, 0.9, 4, '#8a5a4a');
    if (it.p.done) for (let c = 0; c < 2; c++) k.ell(m - 1 + c * 0.3, n - 0.6, T + 13.4 + c * 3 + f, 0.7 + c * 0.3, 0.7 + c * 0.3, 1.2 + c * 0.4, '#ffffff', { alpha: 0.6 });
    for (const [id, court] of marks) tinyMark(k, id, M + ((Number(court) % 5) + 0.5) * C, M + (Math.floor(Number(court) / 5) + 0.5) * C, T);
    posts(Number(it.p.odd ?? 0)).forEach(([x, y], g) => {
      if (ways[g] === 'h') bar(x - 0.94, y, x + 0.94, y);
      else bar(x, y - 0.94, x, y + 0.94);
      k.tube(M + x * C, M + y * C, T, 1, 5.6, BRASS, { gloss: true });
    });
    bar(5, 0, 5, 5);
    if (gate) bar(0, 5, gate, 5);
    if (gate < 4) bar(gate + 1, 5, 5, 5);
    if (!it.p.ivy) return;
    const balls: [number, number, number, number][] = [];
    for (let c = 0; c < 13; c++) balls.push([5 + (c % 4) * 8.6 + (Math.floor(c / 4) % 2) * 2, 5 + Math.floor(c / 4) * 8.4, T + 4 + (h2(c, 5) % 3), 5.2]);
    crown(k, balls, LEAVES, 25, 3, 0.62);
    // it runs down the sides
    for (let c = 0; c < 9; c++) {
      const side = c % 2;
      const at = 3 + ((c * 7.3) % (a - 6));
      const h = 5 + (h2(c, 9) % 9);
      for (let z = 0; z < h; z += 1.6) k.dot(side ? a : at + Math.sin(z), side ? at + Math.sin(z) : b, T - z, 4, 3, LEAVES[1 + (h2(c, z) % 3)], side ? [1, 0, 0.3] : [0, 1, 0.3]);
    }
  }, it.p.done ? 2 : 1, 1.2);
}

/** The peacock: with its long tail behind it and dark rings, or (`open`) with the fan up and all its eyes closed. It looks at +j. */
function mazePeacock(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  const n = b * 0.62;
  const BLUE = '#2f6fb0';
  const open = !!it.p.open;
  return prop(a, b, (k, f) => {
    for (const e of [-0.9, 0.9]) {
      k.rod([m + e, n, 8], [m + e, n + 0.3, 1], 0.35, '#b8a078');
      k.box(m + e - 0.6, n, 0, 1.2, 2, 0.7, '#b8a078');
    }
    k.ell(m, n, 13, 2.8, 3.8, 6, (q) => shade(BLUE, (Math.floor(q.z * 0.9) + Math.floor(q.j * 1.6)) % 2 ? 0.88 : 1.06), { gloss: true });
    k.path([[m, n + 2.4, 15], [m, n + 3.8, 21], [m, n + 3.4, 27 - f * 0.6]], 1.2, BLUE, { gloss: true });
    const Z = 29 - f * 0.6;
    k.ell(m, n + 3.6, Z, 1.6, 1.7, 3.4, BLUE, { gloss: true });
    k.rod([m, n + 5, Z - 0.4], [m, n + 6.6, Z - 1.6], 0.5, '#e8c070', 0.15);
    for (const e of [-1, 0, 1]) {
      k.wire([m, n + 3, Z + 3], [m + e * 1.2, n + 2.6, Z + 7.6], '#2a5a8a', 1);
      k.dot(m + e * 1.2, n + 2.6, Z + 8, 2, 2, '#6fd0c0');
    }
    for (const e of [-1, 1]) {
      k.dot(m + e * 1.1, n + 5, Z + 0.6, 3, open ? 1 : 2, '#ffffff');
      if (!open) k.dot(m + e * 1.1, n + 5.1, Z + 0.2, 1, 1, INK);
      // rings under the eyes
      if (!open) k.dot(m + e * 1.1, n + 5.1, Z - 1.2, 3, 1, '#7a5a9a');
    }
    if (open) {
      const R = 13.4;
      k.wheel('j', m, n - 2.6, 13, R, 0.8, (q) => {
        const [x, y] = [q.u, q.v];
        const d = Math.hypot(x, y);
        const t = Math.atan2(y, x);
        if (q.f || (y < -2 && d > 4)) return null;
        const way = (t / Math.PI) * 13;
        const row = d > R - 4.2 ? 1 : d > R - 8 ? 0.62 : 0;
        const col = row === 1 ? Math.round(way) : Math.round(way - 0.5) + 0.5;
        if (d > R - 0.7 && Math.abs(way - Math.round(way)) > 0.4) return null;
        if (row) {
          const r = row === 1 ? R - 2.2 : R - 6;
          const [ex, ey] = [Math.cos((col / 13) * Math.PI) * r, Math.sin((col / 13) * Math.PI) * r];
          const [dx, dy] = [x - ex, y - ey];
          const e = Math.hypot(dx, dy);
          // an eye on every feather; all of them are closed
          if (e < 1.35) return Math.abs(dy + 0.2 - dx * dx * 0.3) < 0.22 && Math.abs(dx) < 0.9 ? '#16304a' : e < 1 ? '#4fb0c8' : '#e0b84a';
        }
        return Math.abs(way - Math.round(way)) < 0.07 ? '#8fd08a' : d < 4 ? '#2f6f5a' : '#3a8a5a';
      });
      return;
    }
    // the train, folded, to the back
    for (let c = 0; c < 5; c++) {
      const x = m + (c - 2) * 1.3;
      const tail = -n + 0.6 + Math.abs(c - 2);
      k.path([[x * 0.4 + m * 0.6, n - 2.6, 14], [x, n - 5, 10], [x + (c - 2) * 0.7, n + tail, 2]], 1, c % 2 ? '#3a8a5a' : '#2f7a5a');
      for (let e = 0; e < 3; e++) {
        const [u, z] = [0.35 + e * 0.28, 11 - e * 3.4];
        const j = n - 4 + (tail + 4) * u;
        k.ell(x + (c - 2) * 0.7 * u, j, z + 1.4, 0.8, 0.9, 1, '#e0b84a');
        k.dot(x + (c - 2) * 0.7 * u, j, z + 2.4, 2, 2, '#2a5a9a');
      }
    }
  }, 2, 1.1);
}

/** The ticket booth with a clerk who sleeps on the desk. It looks at +i. */
function mazeBooth(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = b / 2;
  return prop(a, b, (k, f) => {
    k.box(1, 1, 0, a - 3, b - 2, 14, (q) => (q.f === 1 ? (Math.min(q.u, b - 2 - q.u) < 0.8 || Math.min(q.v, 14 - q.v) < 1 ? '#f0e4cc' : wood('#3f7a5a', 'z', 3)(q)) : wood('#3f7a5a', 'z', 3)(q)), { soft: 0.3 });
    k.box(0.4, 0.4, 14, a - 0.4, b - 0.8, 1.4, wood('#e0c090', 'j', 4), { soft: 0.3 });
    k.box(1, 1, 15.4, 1, b - 2, 23, wood('#356a4e', 'z', 3));
    for (const [i, j] of [[1, 1], [1, b - 2.4], [a - 3.4, 1], [a - 3.4, b - 2.4]]) k.box(i, j, 15.4, 1.4, 1.4, 23, '#f0e4cc');
    // the clerk: a cap, a head on the arms, a long night
    const z = 18 + f * 0.4;
    k.ell(a / 2 - 1.6, n - 0.4, 17, 2.4, 4.2, 3.4, '#4a5a8a');
    k.ell(a / 2 + 0.4, n - 1.4, z + 1.4, 2.1, 2.1, 4.4, '#e8c0a0');
    k.ell(a / 2 - 0.2, n - 1.6, z + 5, 2.1, 2.2, 2, '#2f3f6a');
    k.box(a / 2 + 1.2, n - 3, z + 4, 1.4, 3, 0.7, '#22304f');
    k.dot(a / 2 + 2.6, n - 0.4, z + 1.6, 2, 1, INK);
    k.rod([a / 2 + 0.6, n + 4, 16.4], [a / 2 + 1.8, n - 2.6, 16.4], 0.9, '#4a5a8a');
    for (let c = 0; c < 3; c++) k.dot(a / 2 + 2 + c, n - 2.6 - c * 0.8, z + 9 + c * 4 + f, 2 + (c > 1 ? 1 : 0), 1 + (c > 0 ? 1 : 0), '#ffffff');
    // tickets, and the roof with stripes
    for (let c = 0; c < 4; c++) k.box(a - 3, b - 5.4, 15.4 + c * 0.4, 2, 2.6, 0.4, c % 2 ? '#f0c85a' : PAPER);
    k.skin(20, 6, (u, v): V3 => [a / 2 - 1 + v * (a / 2 + 1.6), -0.8 + u * (b + 1.6), 45 - v * 7 - v * v * 2], (q) => (Math.floor(q.u * 7) % 2 ? '#f6ead8' : RED));
    k.skin(20, 6, (u, v): V3 => [a / 2 - 1 - v * (a / 2), -0.8 + u * (b + 1.6), 45 - v * 7], (q) => (Math.floor(q.u * 7) % 2 ? '#f6ead8' : RED));
    k.quad([a / 2 - 1, b + 0.8, 45], [a + 0.6, b + 0.8, 36], [0.2, b + 0.8, 38], [a / 2 - 1, b + 0.8, 45], '#d8a088');
    // one way in, five ways out
    k.quad([a - 0.6, n + 6.4, 4], [a - 0.6, n - 6.4, 4], [a - 0.6, n - 6.4, 12], [a - 0.6, n + 6.4, 12], (q) => {
      const [x, y] = [q.u * 12.8, q.v * 4];
      if (Math.min(q.u * 12.8, 12.8 - q.u * 12.8) < 0.4 || Math.min(y, 4 - y) < 0.4) return BRASS;
      const one = Math.abs(x - 2.6) < 0.36 && y > 0.8 && y < 3.2;
      const dots = [[8, 1.2], [8, 2.8], [9.4, 2], [10.8, 1.2], [10.8, 2.8]].some(([p, r]) => Math.hypot(x - p, y - r) < 0.44);
      return one ? '#3f7a5a' : dots ? RED : Math.abs(y - 2) < 0.2 && x > 4.2 && x < 6.4 ? INK : PAPER;
    });
  }, 2, 0.9);
}

/** Six arrows on one post, and none of them agree. */
function mazeSigns(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const C = ['#d9b27a', '#c8463c', '#f0c85a', '#5f9ab8', '#e8d9b0', '#7fae62'];
  return prop(a, b, (k) => {
    k.tube(m, n, 0, 2.6, 1.6, '#8f8a80');
    k.box(m - 0.8, n - 0.8, 0, 1.6, 1.6, 54, wood(OAK_DARK, 'z', 2));
    k.ell(m, n, 55.4, 1.3, 1.3, 2.4, BRASS, { gloss: true });
    [-0.9, 2.5, -0.35, 2.9, -1.25, 2.1].forEach((t, c) => {
      const z = 45 - c * 6.6;
      const [x, y] = [Math.cos(t) * 8.4, Math.sin(t) * 8.4];
      // in front of the post, a little tilted
      const [p, q] = [m + 1, n + 1];
      const tilt = ((c * 5) % 3) - 1;
      k.quad([p - x * 0.3, q - y * 0.3, z - tilt], [p + x, q + y, z + tilt], [p + x, q + y, z + 5.4 + tilt], [p - x * 0.3, q - y * 0.3, z + 5.4 - tilt], (h) => {
        const y0 = Math.abs(h.v - 0.5);
        if (h.u > 0.8 && y0 > (1 - h.u) * 2.5) return null;
        if (h.u < 0.06 && y0 < (0.06 - h.u) * 6) return null;
        if (Math.abs(h.u - 0.23) < 0.025 && y0 < 0.1) return STEEL;
        return y0 > 0.4 || (h.u > 0.8 && y0 > (1 - h.u) * 2.5 - 0.12) ? shade(C[c], 0.7) : (h.u > 0.34 && h.u < 0.74 && y0 < 0.14 && (h.u * 22) % 1 < 0.7) ? INK : C[c];
      });
    });
  });
}

/** The desk of the gardener: a thick book with a carrot in it, a flowerpot, a small spade. The page looks at +j. */
function gardenDesk(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 15;
  return prop(a, b, (k) => {
    for (const [i, j] of [[0.6, 0.6], [a - 2.4, 0.6], [0.6, b - 2.4], [a - 2.4, b - 2.4]]) k.box(i, j, 0, 1.8, 1.8, T - 2, OAK_DARK);
    k.box(1, 1, 4, a - 2, b - 2, 1.2, wood('#8a5f36', 'i', 3));
    k.box(0, 0, T - 2, a, b, 2, wood('#b98650', 'i', 3.4), { soft: 0.3 });
    // pots below
    for (let c = 0; c < 4; c++) k.tube(4 + c * 5.4, b / 2 + 1, 5.2, 1.8, 5, c % 2 ? shade(CLAY, 0.9) : CLAY, { r2: 2.5 });
    const [m, y0, y1] = [a / 2 - 1.4, 1.8, b - 1.4];
    k.box(m - 6.6, y0 - 0.4, T, 13.2, y1 - y0 + 0.8, 1, '#5a3a22', { soft: 0.3 });
    for (const side of [-1, 1]) k.skin(14, 10, (u, v): V3 => [m + side * u * 6.2, y0 + v * (y1 - y0), T + 1.4 + Math.sin(Math.min(1, u * 1.3 + 0.12) * Math.PI) * 2.2], (q) => {
      if (q.u < 0.05) return '#b8a680';
      // a small plan on the right, fingers full of earth
      if (side > 0 && q.u > 0.16 && q.u < 0.86 && q.v > 0.14 && q.v < 0.62) {
        const [x, y] = [((q.u - 0.16) / 0.7) * 5, ((q.v - 0.14) / 0.48) * 5];
        return Math.min(x, y, 5 - x, 5 - y) < 0.3 ? GREEN : Math.abs((x % 1) - 0.5) > 0.36 && Math.floor(x + y) % 3 === 0 ? GREEN : PAPER;
      }
      if (Math.hypot((q.u - 0.72) * 1.3, q.v - 0.84) < 0.1) return '#8a6a44';
      const line = q.v * 10;
      return line % 1 < 0.34 && q.u > 0.14 && q.u < 0.88 - (Math.floor(line) % 3) * 0.14 && line > 1 && line < 9 && (side < 0 || line > 7) ? '#6d6354' : PAPER;
    });
    // the carrot that marks the place
    k.rod([m + 0.2, y0 - 0.6, T + 4.6], [m + 0.4, y1 + 0.8, T + 3], 0.95, (q) => (Math.floor(q.j * 1.6) % 3 ? '#e8842e' : '#c96a1c'), 0.55);
    for (const e of [-1, 0, 1]) k.rod([m + 0.2, y0 - 0.4, T + 5], [m + e * 1.4, y0 - 1.2, T + 11], 0.36, '#5f9a4a');
    // a pot with a green beginning, a small spade
    k.tube(a - 3.6, 3.6, T, 1.9, 6, CLAY, { r2: 2.7 });
    k.tube(a - 3.6, 3.6, T + 6, 2.9, 1.2, (q) => (q.f === 0 && Math.hypot(q.i - a + 3.6, q.j - 3.6) < 2.3 ? '#4a3524' : shade(CLAY, 1.12)));
    k.rod([a - 3.6, 3.6, T + 7], [a - 3.4, 3.6, T + 12], 0.3, '#6fb050');
    for (const e of [-1, 1]) k.ell(a - 3.5 + e * 0.9, 3.6, T + 12.4, 1, 0.6, 0.8, '#8fd06a');
    k.rod([a - 5.6, b - 2.2, T + 0.6], [a - 2.6, b - 1.6, T + 0.6], 0.5, OAK_DARK);
    k.ell(a - 7, b - 2.5, T + 0.6, 1.9, 1, 0.6, STEEL, { gloss: true });
  });
}

/** A bush in the chair of the barber, with a white cloth; short at the front, long at the back. A mirror stands beside it. */
function bushBarber(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2 - 1.6, b / 2 - 1];
  return prop(a, b, (k, f) => {
    k.tube(m, n, 0, 4.4, 1.4, STEEL, { gloss: true });
    k.tube(m, n, 1.4, 1.2, 8, STEEL, { gloss: true });
    k.box(m - 4.4, n - 4, 9, 8.8, 8.8, 3, '#a8322e', { soft: 0.6 });
    k.box(m - 4.4, n - 5, 11, 8.8, 1.8, 17, '#a8322e', { soft: 0.6 });
    for (const e of [-5, 3.8]) k.box(m + e, n - 3, 12, 1.4, 7, 4.4, (q) => (q.f === 0 ? '#c8463c' : STEEL), { soft: 0.3 });
    // the cloth, then a very serious bush
    k.turn(m, n + 0.6, [[10, 5], [16, 4.6], [22, 3.2], [25, 1.8]], (q) => ((Math.atan2(q.j - n, q.i - m) * 6) % 1 > 0.8 ? '#dfe6ea' : '#fbfaf4'));
    k.tube(m, n + 0.6, 24, 2, 1.6, RED);
    crown(k, [[m + 0.4, n + 1.2, 33, 4.2]], LEAVES, 7, 2, 0.95);
    // what has not been cut yet
    crown(k, [[m - 1.6, n - 1.6, 36, 3.8], [m - 2.6, n - 2.6, 28, 3]], ['#2a5430', '#376b38', '#4f8a42', '#74ae56'], 9, 3, 1);
    for (const [i, j] of [[7, 5.4], [4.4, 8]]) { k.dot(m + i, n + j, 43, 3, 3, '#ffffff'); k.dot(m + i + 0.3, n + j + 0.3, 43 - f, 1, 2, INK); }
    // leaves on the floor
    for (let c = 0; c < 16; c++) k.dot(1.6 + (h2(c, 3) % 100) * 0.13, b - 6 + (h2(c, 8) % 50) * 0.1, 0.4, 3, 2, LEAVES[1 + (c % 3)]);
    // the mirror
    k.tube(a - 2, 3, 0, 1.8, 1, OAK_DARK);
    k.rod([a - 2, 3, 0], [a - 2, 3, 20], 0.5, OAK_DARK);
    k.wheel('j', a - 2, 3, 28, 3.6, 0.8, (q) => {
      const d = Math.hypot(q.u, q.v);
      return q.f || d > 3 ? BRASS : d < 1.7 ? '#5a9a4a' : (q.u + q.v) % 2.6 < 0.3 ? '#ffffff' : '#bcd8e0';
    }, { gloss: true });
  }, 2, 0.7);
}

/** Four pairs of boots; flowers grow in three of them. They look at +j. */
function bootPlants(it: IsoItem): KitSprite {
  const { a, b } = it;
  const C = ['#c8463c', '#3f7a8c', '#e2a92f', '#4a4a44'];
  const F = ['#ffffff', '#f0a8c0', '#8a6ad0'];
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 1.2, wood('#b98650', 'i', 3), { soft: 0.3 });
    for (let p = 0; p < 4; p++) for (let s = 0; s < 2; s++) {
      const i = 2.4 + p * (a / 4) + s * 2.7;
      k.tube(i, b / 2 - 1, 1.2, 1.15, 12, C[p], { gloss: true });
      k.ell(i, b / 2 + 0.8, 2.6, 1.1, 2.2, 1.9, C[p], { gloss: true });
      k.tube(i, b / 2 - 1, 11.6, 1.3, 1.8, (q) => (q.f === 0 && Math.hypot(q.i - i, q.j - b / 2 + 1) < 0.95 ? (p < 3 ? '#4a3524' : '#1d1d1a') : shade(C[p], 1.25)));
      if (p === 3) {
        // the owner has not seen it yet
        if (s) { k.rod([i, b / 2 - 1, 11], [i, b / 2 - 1, 15.4], 0.26, '#7fc05a'); k.ell(i + 0.5, b / 2 - 1, 15.6, 0.8, 0.5, 0.7, '#a8e07a'); }
        continue;
      }
      const h = 20 + ((p * 3 + s * 5) % 4) * 1.6;
      k.rod([i, b / 2 - 1, 13], [i, b / 2 - 1, h], 0.3, GREEN);
      for (let c = 0; c < 5; c++) k.ell(i + Math.cos((c / 5) * TAU) * 1.1, b / 2 - 1 + Math.sin((c / 5) * TAU) * 1.1, h, 0.75, 0.75, 0.9, F[p]);
      k.ell(i, b / 2 - 1, h + 0.5, 0.7, 0.7, 1, '#ffd23c');
      k.ell(i + 0.9, b / 2 - 0.4, 15.4, 1, 0.6, 0.8, '#6fae52');
    }
    // the note on the last pair
    k.quad([a - 4.6, b / 2 + 1, 6], [a - 1.6, b / 2 + 1, 6], [a - 1.6, b / 2 + 0.6, 10], [a - 4.6, b / 2 + 0.6, 10], (q) => ((q.v * 4) % 1 < 0.4 && q.u > 0.12 && q.u < 0.88 ? '#6d6354' : PAPER));
  });
}

/** A chest of small drawers for seeds; one is open, and there is a drawer in it. It looks at +j. */
function seedDrawers(it: IsoItem): KitSprite {
  const { a, b } = it;
  const H = 34;
  const N = 5;
  const [w, h] = [a / N, H / 4];
  const DOT = ['#e8842e', '#e88aa8', '#7fae62', '#8a5fc0', '#f0c85a', '#c8463c', '#5f9ab8'];
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, H, (q) => {
      if (q.f !== 2) return wood(OAK, q.f === 1 ? 'j' : 'i', 4)(q);
      const [c, r] = [Math.floor(q.u / w), Math.floor(q.v / h)];
      const [x, y] = [q.u - c * w, q.v - r * h];
      if (Math.min(x, w - x) < 0.35 || Math.min(y, h - y) < 0.7) return OAK_DARK;
      if (c === 3 && r === 2) return '#1d150e';
      if (Math.abs(x - w / 2) < 1.5 && y > 4.4 && y < 7) return Math.abs(x - w / 2) < 0.5 ? DOT[(c * 3 + r) % DOT.length] : PAPER;
      if (Math.hypot(x - w / 2, (y - 2.6) / ZS) < 0.45) return BRASS;
      return wood('#b98650', 'i', 5)(q);
    }, { soft: 0.3 });
    // the surprise, and the surprise in the surprise
    const [i, z] = [3 * w + 0.6, 2 * h + 1];
    k.box(i, b, z, w - 1.2, 3.6, h - 2, (q) => (q.f === 0 && q.u > 0.5 && q.u < w - 1.7 ? '#4a3018' : '#b98650'));
    k.box(i + 0.9, b + 1, z + 1.4, w - 3, 4.4, h - 3.4, (q) => (q.f === 0 && q.u > 0.4 && q.u < w - 3.4 ? '#1d150e' : '#e0b060'));
    k.ell(i + w / 2 - 0.6, b + 5.6, z + 3, 0.4, 0.4, 0.8, BRASS);
    // seeds in a bowl, a watering can as small as a cup
    k.tube(5, b / 2, H, 1.6, 3, '#5f86a0', { r2: 2.8 });
    for (let c = 0; c < 7; c++) k.ell(5 + Math.cos(c) * 1.4, b / 2 + Math.sin(c * 1.7) * 1.2, H + 3.2, 0.5, 0.5, 0.8, c % 2 ? '#e8d9b0' : '#8a5a34');
    k.tube(a - 6, b / 2, H, 2, 6, '#7fae62', { gloss: true });
    k.rod([a - 4.4, b / 2, H + 1.6], [a - 1.6, b / 2 + 0.6, H + 6.4], 0.5, '#7fae62');
    k.path([[a - 7.6, b / 2, H + 1.6], [a - 9.6, b / 2, H + 4], [a - 7.4, b / 2, H + 6]], 0.36, '#5f8e46');
  });
}

/** The Snail Hotel: flowerpots on flowerpots, with doors, windows and somebody on every balcony. */
function snailInn(it: IsoItem): KitSprite {
  const { a, b } = it;
  const CL = ['#c0653c', '#cf7a4c', '#b05a34'];
  /** One pot upside down: the door and the windows look at +j and +i. */
  const pot = (k: Kit, i: number, j: number, z: number, r: number, h: number, c: string, door = false) => {
    k.tube(i, j, z, r, h, (q) => {
      if (q.f === 0) return shade(c, 1.1);
      const [x, y, v] = [q.i - i, q.j - j, q.v];
      if (door && y > 0 && Math.abs(x) < 1.3 && v < 6.4 - x * x * 0.8) return Math.abs(x - 0.7) < 0.3 && Math.abs(v - 3) < 0.7 ? BRASS : '#3f6a4a';
      const side = x > y ? y : x;
      const on = (x > y ? x : y) > 0;
      const W = door ? 9.5 : 5;
      if (on && Math.abs(side) < 1.2 && !(door && y > x) && Math.abs(v - W) < 2.2) return Math.abs(side) < 0.2 || Math.abs(v - W) < 0.36 ? '#f6ead8' : '!#ffd87a';
      return shade(c, (Math.floor(v * 0.8) + 1) % 5 ? 1 : 0.92);
    }, { r2: r * 0.86 });
    k.tube(i, j, z, r + 0.7, 2, shade(c, 1.12));
  };
  return prop(a, b, (k, f) => {
    k.box(0, 0, 0, a, b, 1.6, leafy('#6a9a52'), { soft: 0.5 });
    const [m, n] = [a * 0.42, b * 0.48];
    pot(k, m, n, 1.6, 6.4, 15, CL[0], true);
    pot(k, a - 5.4, n + 1.6, 1.6, 4.4, 11, CL[1]);
    pot(k, m - 0.4, n - 0.4, 16.6, 5, 13, CL[1]);
    pot(k, a - 5.4, n + 1.4, 12.6, 3.4, 9, CL[2]);
    pot(k, m - 0.8, n - 0.8, 29.6, 3.8, 10, CL[2]);
    // the roof garden, a snail as a weathercock
    k.tube(m - 0.8, n - 0.8, 39.6, 3.8, 1.2, '#8a5a34');
    crown(k, [[m - 1.6, n - 1.2, 43, 2], [m + 0.8, n - 1.4, 42.4, 1.7]], LEAVES, 31, 2, 0.9);
    k.rod([m - 0.8, n - 0.8, 40], [m - 0.8, n - 0.8, 52], 0.24, STEEL);
    snail(k, m - 0.8, n - 0.8, 52, 0.7, 'i', '#f0c85a');
    k.turn(a - 5.4, n + 1.4, [[21.6, 3.8], [26, 0.3]], '#7a8a5a');
    // guests on the walls: one goes up, one waits on the ledge
    snail(k, m + 1.4, n + 5.2, 16.8, 0.62, 'i', '#8a6ad0');
    snail(k, a - 5, n + 4.8 + f * 0.3, 12.8, 0.56, 'j', '#5f9ab8');
    // the path, a red carpet as wide as a finger
    k.box(m - 1.2, n + 6, 1.6, 2.4, b - n - 6, 0.4, RED);
    snail(k, m + 0.2, b - 2.2, 2, 0.8, '-i', '#c98a4a');
    k.box(m + 3, b - 2.2, 2, 1.6, 1, 2.4, '#7a4f30');
  }, 2, 0.8);
}

/** The reception: a desk as high as a hand, a bell, a tiny open book, a guest who has been checking in since morning. It looks at +j. */
function snailDesk(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 16;
  return prop(a, b, (k, f) => {
    k.box(0.6, 1, 0, a - 1.2, b - 2, T - 1.6, (q) => {
      if (q.f !== 2) return wood('#7a4a34', q.f === 1 ? 'j' : 'i', 4)(q);
      const [x, y] = [((q.u - 0.4) % 6.2) - 3.1, q.v - 7];
      return Math.max(Math.abs(x) * 1.6, Math.abs(y)) > 4.4 && Math.max(Math.abs(x) * 1.6, Math.abs(y)) < 5 ? '#c08a5a' : wood('#8a563c', 'i', 5)(q);
    }, { soft: 0.4 });
    k.box(0, 0, T - 1.6, a, b, 1.6, wood('#c59a66', 'i', 5), { soft: 0.4 });
    // the travel book: small, but open at the right page
    const [m, n] = [a / 2 - 2, b / 2 + 1];
    k.box(m - 3.6, n - 2.6, T, 7.2, 5.2, 0.8, '#3f6a4a');
    for (const s of [-1, 1]) k.skin(8, 6, (u, v): V3 => [m + s * u * 3.3, n - 2.3 + v * 4.6, T + 1 + Math.sin(Math.min(1, u * 1.3 + 0.12) * Math.PI) * 1.1], (q) => (q.u < 0.07 ? '#c9bc98' : (q.v * 6) % 1 < 0.36 && q.u > 0.16 && q.u < 0.86 ? '#6d6354' : PAPER));
    k.rod([m + 1, n + 1.6, T + 2.4], [m + 4.6, n - 0.6, T + 6.6], 0.24, '#ffffff', 0.5);
    // the bell
    k.tube(a - 5, b / 2 + 1.4, T, 2, 0.8, OAK_DARK);
    k.turn(a - 5, b / 2 + 1.4, [[T + 0.8, 1.8], [T + 2.8, 1.5], [T + 4, 0.5]], '#f0c85a', { gloss: true });
    k.ell(a - 5, b / 2 + 1.4, T + 4.6, 0.4, 0.4, 0.8, STEEL);
    if (f) glint(k, a - 4.4, b / 2 + 2.4, T + 4);
    // the board with the keys
    k.box(2, 0.6, T, 7, 1, 13, wood('#a8743f', 'i', 4), { soft: 0.2 });
    for (let c = 0; c < 6; c++) { const [i, z] = [3.4 + (c % 3) * 2, T + 9 - Math.floor(c / 3) * 5]; k.dot(i, 1.8, z + 1, 1, 2, STEEL); if (c !== 4) k.dot(i, 1.8, z - 1, 2, 2, BRASS); }
    // the porter, with a cap
    snail(k, 4.6, b / 2 + 2, T, 0.9, 'i', '#a8322e');
    k.tube(6.9, b / 2 + 2, T + 4.6, 0.9, 1.4, '#a8322e');
  }, 2, 0.6);
}

/** Three lanes, three snails, a finish line since April. They run along +i. */
function snailRace(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 9;
  const C = ['#c8463c', '#5f9ab8', '#e2a92f'];
  const lane = (b - 3) / 3;
  return prop(a, b, (k, f) => {
    for (const [i, j] of [[1, 1], [a - 3, 1], [1, b - 3], [a - 3, b - 3]]) k.box(i, j, 0, 2, 2, T - 2, OAK_DARK);
    k.box(0, 0, T - 2, a, b, 2, (q) => {
      if (q.f) return wood(OAK, q.f === 1 ? 'j' : 'i', 4)(q);
      const y = (q.v - 1.5) / lane;
      if (y < 0 || y > 3 || Math.abs(y - Math.round(y)) < 0.05) return '#f6ead8';
      // the finish line
      if (q.u > a - 9 && q.u < a - 6.6) return (Math.floor(q.u / 1.2) + Math.floor(q.v / 1.2)) % 2 ? '#ffffff' : INK;
      // how far they have come: a shining trail
      const far = [0.62, 0.36, 0.5][Math.floor(y)] * a - 3;
      if (Math.abs((y % 1) - 0.5) < 0.12 && q.u < far) return '#e8f4f0';
      return shade('#b98a5a', h2(Math.floor(q.u * 2), Math.floor(q.v * 2)) % 5 ? 1 : 0.9);
    });
    for (let c = 0; c < 3; c++) snail(k, [0.62, 0.36, 0.5][c] * a + (f && c === 0 ? 0.25 : 0), 1.5 + (c + 0.5) * lane, T, 1.15, 'i', C[c]);
    // the banner over the line
    for (const j of [0.5, b - 0.5]) k.rod([a - 7.8, j, T], [a - 7.8, j, T + 19], 0.4, OAK_DARK);
    k.quad([a - 7.8, b - 0.5, T + 13], [a - 7.8, 0.5, T + 13], [a - 7.8, 0.5, T + 19], [a - 7.8, b - 0.5, T + 19], (q) => ((Math.floor(q.u * 10) + Math.floor(q.v * 3)) % 2 ? '#ffffff' : '#33302c'));
    // the crowd: ladybirds that cannot sit still
    for (let c = 0; c < 9; c++) {
      const [i, z] = [4 + c * 3.5, (c + f) % 2 ? 0.9 : 0];
      k.ell(i, b - 0.7, T + 0.9 + z, 0.95, 0.7, 1.3, (q) => (Math.abs(q.i - i) < 0.16 ? INK : h2(Math.floor(q.i * 3), Math.floor(q.z)) % 4 ? '#d8402e' : INK));
      k.ell(i + 0.9, b - 0.6, T + 0.9 + z, 0.4, 0.4, 0.8, INK);
    }
  }, 2, 2.2);
}

/** A hotel key as small as a grain of rice, and its label. */
function snailKey(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(it.a, it.b, (k, f) => {
    k.quad([0.6, 1, z + 0.5], [6, 0.6, z + 0.5], [6.2, 4.6, z + 0.5], [0.8, 5, z + 0.5], (q) => {
      if (Math.hypot(q.u - 0.9, (q.v - 0.5) * 0.8) < 0.06) return OAK_DARK;
      if (Math.min(q.u, 1 - q.u, q.v, 1 - q.v) < 0.07) return RED;
      // a big seven
      const [x, y] = [(q.u - 0.2) / 0.3, (q.v - 0.2) / 0.6];
      if (x > 0 && x < 1 && y > 0 && y < 1 && (y < 0.2 || Math.abs(x - (1 - y * 0.6)) < 0.16)) return INK;
      return q.u > 0.56 && q.u < 0.82 && (q.v * 5) % 1 < 0.4 ? '#6d6354' : PAPER;
    });
    k.path([[5.5, 2.7, z + 0.6], [6.4, 3, z + 1.4], [7, 3.4, z + 0.8]], 0.14, RED);
    k.rod([7, 3.4, z + 0.8], [7.4, 5, z + 0.8], 0.26, BRASS, undefined, { gloss: true });
    k.tube(7, 3.2, z + 0.4, 0.6, 0.6, BRASS, { gloss: true });
    if (f) glint(k, 7.2, 4, z + 2);
  }, 2, 1);
}

/** The bushes of the topiary garden, six shapes. `half`: one side is still wild; `shears`: they stick in it. */
function cutBush(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  const n = Number(it.p.n ?? 0) % 6;
  const G = ['#4f8f46', '#478a54', '#5a9448', '#438550', '#53904a', '#4a8c4c'][n];
  const cut = leafy(G);
  return prop(a, b, (k, f) => {
    k.box(m - 4.4, m - 4.4, 0, 8.8, 8.8, 7, (q) => (q.f === 0 ? (Math.min(q.u, q.v, 8.8 - q.u, 8.8 - q.v) < 0.9 ? '#f0e6d4' : '#4a3524') : Math.min(q.v, 7 - q.v) < 0.9 || Math.min(q.u, 8.8 - q.u) < 0.7 ? '#f0e6d4' : '#dccfb6'), { soft: 0.3 });
    k.tube(m, m, 7, 0.9, 6, OAK_DARK);
    if (n === 0) k.ell(m, m, 24, 5.4, 5.4, 13, cut);
    else if (n === 1) k.turn(m, m, [[9, 5.4], [40, 0.4]], cut);
    else if (n === 2) [[13, 5], [21, 4.2], [28, 3.4], [34.4, 2.6], [39.6, 1.8]].forEach(([z, r]) => k.ell(m, m, z, r, r, 4.4, cut));
    else if (n === 3) { k.box(m - 4.6, m - 4.6, 10, 9.2, 9.2, 17, cut, { soft: 0.6 }); k.ell(m, m, 32, 3, 3, 7, cut); }
    else if (n === 4) [[15, 5, 9], [29, 3.8, 7.4], [40, 2.5, 5.4]].forEach(([z, r, h]) => k.ell(m, m, z, r, r, h, cut));
    else { k.tube(m, m, 9, 5, 14, cut, { r2: 5 }); k.turn(m, m, [[23, 5.6], [26, 5.4], [36, 2.6], [39, 2.8], [44, 0.3]], cut); }
    if (it.p.half) {
      // the right side has never seen a comb
      const wild = ['#35632f', '#4a7f38', '#6aa648', '#9cc95e'];
      crown(k, [[m + 3.6, m - 0.8, 17, 3.8], [m + 3.4, m - 1.6, 27, 3.6], [m + 2, m - 1.6, 36, 2.8]], wild, 40 + n, 3, 0.9);
      for (let c = 0; c < 9; c++) {
        const t = -1.35 + (c / 9) * 1.7;
        const z = 13 + ((c * 11) % 27);
        k.rod([m + 2 + Math.cos(t) * 3, m - 0.8 + Math.sin(t) * 3, z], [m + 2 + Math.cos(t) * 6.6, m - 0.8 + Math.sin(t) * 6.4, z + 5], 0.24, wild[2]);
        k.ell(m + 2 + Math.cos(t) * 6.6, m - 0.8 + Math.sin(t) * 6.4, z + 5.6, 0.8, 0.8, 1, wild[3]);
      }
    }
    if (it.p.shears) {
      // two long handles look out of the leaves
      const [i, j, z] = [m + 4.4, m + 2.4, 23];
      k.rod([i - 2, j - 1.4, z + 3], [i + 1, j + 0.8, z], 0.6, STEEL, 0.5, { gloss: true });
      for (const [di, dj, dz] of [[4.6, 0.6, -4], [1.4, 4, -4.6]]) {
        k.rod([i + 0.8, j + 0.6, z], [i + di, j + dj, z + dz], 0.6, STEEL);
        k.rod([i + di * 0.6, j + dj * 0.6, z + dz * 0.6], [i + di * 1.24, j + dj * 1.24, z + dz * 1.24], 0.95, RED);
      }
      k.ell(i + 1, j + 0.8, z, 0.7, 0.7, 1.4, BRASS, { gloss: true });
      if (f) glint(k, i + 1.4, j + 1.2, z + 3);
    }
  }, it.p.shears ? 2 : 1, 1.2);
}

/** A cart of cut leaves with a hedgehog on top: the snail taxi. */
function leafCart(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = b / 2;
  return prop(a, b, (k, f) => {
    k.box(3, 1.4, 5, a - 7, b - 2.8, 7, wood('#a8743f', 'i', 3.4), { soft: 0.3 });
    for (const j of [1, b - 1]) k.wheel('j', a / 2, j, 5, 4.2, 1, (q) => (q.f ? '#5a4a3a' : Math.hypot(q.u, q.v) > 3.4 || Math.hypot(q.u, q.v) < 0.9 || ((Math.atan2(q.v, q.u) / TAU) * 8 + 8) % 1 < 0.2 ? '#7a4f30' : null));
    for (const j of [2, b - 2]) k.rod([a - 5, j, 9], [a - 0.6, j, 12], 0.5, OAK_DARK);
    crown(k, [[6, n - 1.4, 13, 3.6], [10.4, n + 1, 14, 3.8], [6.6, n + 2.2, 12.4, 3]], ['#4a6a2c', '#6f8f38', '#93ad4a', '#c0cc6a'], 12, 3, 0.7);
    // the hedgehog sleeps, the lamp says that it is free
    const [i, z] = [9, 20 + f * 0.4];
    k.ell(i, n, z, 3.6, 2.7, 4.4, '#6a4c34');
    for (let c = 0; c < 70; c++) {
      const [t, u] = [(h2(c, 4) % 628) / 100, 0.15 + (h2(c, 6) % 80) / 100];
      const r = Math.sqrt(1 - u * u);
      const [x, y, h] = [Math.cos(t) * r, Math.sin(t) * r, u];
      if (x > 0.72) continue;
      k.rod([i + x * 3.2, n + y * 2.4, z + h * 4], [i + x * 4.3 - 0.4, n + y * 3.3, z + h * 6.2], 0.2, c % 2 ? '#4a3424' : '#c9a680', 0.1);
    }
    k.ell(i + 3.2, n + 0.4, z - 1.6, 1.6, 1.4, 2, '#e0c09a');
    k.ell(i + 4.8, n + 0.5, z - 2, 0.45, 0.45, 0.9, INK);
    k.dot(i + 3.8, n + 1.7, z - 0.8, 2, 1, INK);
    k.box(i - 1.4, n - 0.8, z + 5.4, 2.8, 1.6, 2.6, f ? '!#ffe08a' : '#e8b84a');
  }, 2, 0.8);
}

/** A birdhouse with four floors on a post; the top one is for rent. */
function birdTower(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  const C = ['#5f9ab8', '#e2a92f', '#c8463c', '#7fae62'];
  return prop(a, b, (k, f) => {
    k.tube(m, m, 0, 2.6, 1.4, '#8f8a80');
    k.box(m - 0.8, m - 0.8, 0, 1.6, 1.6, 16, wood(OAK_DARK, 'z', 2));
    for (let s = 0; s < 4; s++) {
      const z = 16 + s * 8.4;
      const r = 3.4 - s * 0.2;
      k.box(m - r - 0.7, m - r - 0.7, z, 2 * r + 1.4, 2 * r + 1.4, 0.9, '#f0e4cc', { soft: 0.2 });
      k.box(m - r, m - r, z + 0.9, 2 * r, 2 * r, 7.5, (q) => {
        const d = Math.hypot(q.u - r, (q.v - 4) / ZS);
        return q.f && d < 1.1 ? (s === 3 ? '#1d150e' : d > 0.8 ? shade(C[s], 0.7) : '#1d150e') : wood(C[s], 'z', 2)(q);
      });
      // somebody at home, on alternate sides
      if (s < 3) {
        const [i, j] = s % 2 ? [m + r + 0.6, m] : [m, m + r + 0.6];
        k.ell(i, j, z + 4.6 + (f && s === 1 ? 0.8 : 0), 0.95, 0.95, 1.8, ['#f0c85a', '#5f86c0', '#e88a5a'][s]);
        k.dot(i + 0.5, j + 0.5, z + 5.4, 1, 1, INK);
        k.dot(i + (s % 2 ? 0.9 : 0.4), j + (s % 2 ? 0.4 : 0.9), z + 4.4, 2, 1, '#e07a28');
      }
    }
    const Z = 16 + 4 * 8.4;
    for (const e of [-1, 1]) k.quad([m - 4, m + e * 4, Z], [m + 4, m + e * 4, Z], [m + 4, m, Z + 5], [m - 4, m, Z + 5], e > 0 ? '#8a4a3a' : '#7a3f32');
    k.quad([m + 3.2, m - 3.4, Z], [m + 3.2, m + 3.4, Z], [m + 3.2, m, Z + 4.4], [m + 3.2, m, Z + 4.4], '#f0e4cc');
    // for rent
    k.quad([m - 2.6, m + 3.6, Z - 5], [m + 0.2, m + 3.6, Z - 5.6], [m + 0.2, m + 3.6, Z - 2], [m - 2.6, m + 3.6, Z - 1.4], (q) => ((q.v * 3) % 1 < 0.45 && q.u > 0.14 && q.u < 0.86 ? '#6d6354' : PAPER));
  }, 2, 1.2);
}

/** Tea for two on a small round table: one cup half empty with its spoon on the left, one full and covered. */
function teaForTwo(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const T = 15;
  const cup = (k: Kit, i: number, j: number, full: boolean) => {
    k.tube(i, j, T, 2.1, 0.6, '#ffffff', { gloss: true });
    k.tube(i, j, T + 0.6, 1, 3.6, (q) => (q.f ? (q.v > 2 && q.v < 2.9 ? '#5f86c0' : '#fbfaf4') : Math.hypot(q.i - i, q.j - j) > 1.2 ? '#ffffff' : full ? '#a85a24' : '#6a3a1c'), { r2: 1.6, gloss: true });
    k.path([[i + 1.2, j - 1.1, T + 1.6], [i + 2, j - 1.9, T + 2.4], [i + 1.2, j - 1.2, T + 3.6]], 0.24, '#fbfaf4');
  };
  return prop(a, b, (k, f) => {
    k.tube(m, n, 0, 4.4, 1.6, OAK_DARK, { r2: 3.8 });
    k.tube(m, n, 1.6, 1.3, T - 3, wood(OAK, 'z', 2));
    k.tube(m, n, T - 1.6, a / 2 - 0.3, 1.6, (q) => {
      const d = Math.hypot(q.i - m, q.j - n);
      return q.f || d > a / 2 - 1.6 ? '#ffffff' : (Math.floor(q.i / 1.7) + Math.floor(q.j / 1.7)) % 2 ? '#e88a8a' : '#fbf4ea';
    });
    // the pot in the middle
    k.turn(m - 1.6, n - 1.6, [[T, 1.6], [T + 2.6, 2.7], [T + 6, 2.3], [T + 7.6, 1.2]], '#5f86c0', { gloss: true });
    k.ell(m - 1.6, n - 1.6, T + 8.8, 0.6, 0.6, 1, BRASS);
    k.rod([m + 0.6, n - 2.2, T + 2.6], [m + 2.8, n - 3, T + 6.4], 0.6, '#5f86c0', 0.36);
    // the one who left: half empty, the spoon on the left
    cup(k, m + 3.6, n - 0.6, false);
    k.rod([m + 1.2, n + 0.6, T + 0.5], [m + 1.6, n + 3.2, T + 0.5], 0.24, STEEL);
    k.ell(m + 1.2, n + 0.4, T + 0.6, 0.5, 0.7, 0.4, STEEL, { gloss: true });
    // yours, with a plate on top so that it stays warm
    cup(k, m - 2, n + 4, true);
    k.tube(m - 2, n + 4, T + 4.4, 1.2, 0.8, '#ffffff', { r2: 2, gloss: true });
    k.ell(m - 2, n + 4, T + 5.6, 0.4, 0.4, 0.7, '#5f86c0');
    for (let c = 0; c < 3; c++) k.ell(m + 2.9 + Math.sin(c * 2 + f) * 0.4, n - 3.1, T + 9 + c * 3.4 + f, 0.6 + c * 0.2, 0.6 + c * 0.2, 1.4 + c * 0.4, '#ffffff', { alpha: 0.5 - c * 0.12 });
  }, 2, 1.4);
}

/** A low stool for feet that do not reach the floor. */
function footStool(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const [i, j] of [[0.8, 0.8], [a - 1.8, 0.8], [0.8, b - 1.8], [a - 1.8, b - 1.8]]) k.box(i, j, 0, 1, 1, 4, OAK_DARK);
    k.box(0.3, 0.3, 3.6, a - 0.6, b - 0.6, 1.4, wood(OAK, 'i', 2), { soft: 0.3 });
    k.ell(a / 2, b / 2, 5.6, a / 2 - 0.4, b / 2 - 0.4, 2.2, (q: Hit) => ((q.i + q.j) % 2 < 0.4 ? '#fbf4ea' : '#5f86c0'));
  });
}

/** The lamp for the player: brass, never lit, with a label. */
function giftLamp(it: IsoItem): KitSprite {
  const z = lift(it);
  const m = it.a / 2;
  return prop(it.a, it.b, (k, f) => {
    k.tube(m, m, z, 2.6, 1.6, BRASS, { gloss: true });
    k.tube(m, m, z + 1.6, 1.9, 1.2, '#8f7434', { gloss: true });
    k.tube(m, m, z + 2.8, 0.8, 4.6, '#f6e2a0');
    k.wire([m, m, z + 7.4], [m, m, z + 9], INK, 1);
    k.tube(m, m, z + 2.8, 2.1, 9, '#d6ecff', { alpha: 0.22 });
    for (let c = 0; c < 4; c++) { const t = (c / 4) * TAU + 0.78; k.rod([m + Math.cos(t) * 2.1, m + Math.sin(t) * 2.1, z + 2.6], [m + Math.cos(t) * 2.1, m + Math.sin(t) * 2.1, z + 12], 0.26, BRASS, undefined, { gloss: true }); }
    k.turn(m, m, [[z + 11.8, 2.7], [z + 13, 2.5], [z + 15.6, 0.9], [z + 16.6, 0.9]], BRASS, { gloss: true });
    k.path([[m - 1.9, m + 1.9, z + 13], [m - 1.3, m + 1.3, z + 20], [m + 1.3, m - 1.3, z + 20], [m + 1.9, m - 1.9, z + 13]], 0.28, BRASS);
    // the label
    k.wire([m + 1.6, m + 0.4, z + 13], [m + 3, m + 1.6, z + 9.4], RED, 1);
    k.quad([m + 1.4, m + 3.2, z + 3.6], [m + 4, m + 0.6, z + 3.6], [m + 4, m + 0.6, z + 9.6], [m + 1.4, m + 3.2, z + 9.6], (q) => {
      if (Math.min(q.u, 1 - q.u, q.v, 1 - q.v) < 0.08) return RED;
      const [x, y] = [Math.floor(q.u * 11) - 2, 6 - Math.floor(q.v * 9)];
      const two = ['###', '..#', '###', '#..', '###'];
      const six = ['###', '#..', '###', '#.#', '###'];
      return (y >= 0 && y < 5 && ((x >= 0 && x < 3 && two[y][x] === '#') || (x > 3 && x < 7 && six[y][x - 4] === '#'))) ? INK : PAPER;
    });
    if (f) glint(k, m + 1.4, m + 1.4, z + 15);
  }, 2, 1);
}

export const CHAPTER_025_PROPS: PropSet = { mazeTable, mazePeacock, mazeBooth, mazeSigns, gardenDesk, bushBarber, bootPlants, seedDrawers, snailInn, snailDesk, snailRace, snailKey, cutBush, leafCart, birdTower, teaForTwo, footStool, giftLamp };
