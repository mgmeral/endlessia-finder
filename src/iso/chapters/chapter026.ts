/** Props of Chapter 26, The Deepest Room: the light table, the great lamp, a lift, a stable without its pony, a mole with sunglasses, boots, crystals. */
import { SIZE } from '../../../shared/content/chapters/chapter-026/board';
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, grit, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, HOLE, STEEL, glint, prop, type PropSet } from './kit';

const OAK = '#8f6a40';
const OAK_DARK = '#5f4428';
const PAPER = '#f6eed8';
const INK = '#2f2620';
const RED = '#c8463c';
const COAL = '#2c2c34';
const IRON = '#5a6268';
const STRAW = '#e2c063';
const TAU = Math.PI * 2;

/** Lumps of coal: dark, with a shine here and there. */
const coal = (q: Hit) => {
  const n = h2(Math.floor((q.i - q.j) * 1.4), Math.floor((q.i + q.j) * 1.4 - q.z * 0.7)) % 9;
  return n === 0 ? '#5a5c6a' : n < 3 ? '#1f1f26' : n < 6 ? COAL : '#383842';
};
const straw = (c = STRAW) => (q: Hit) => {
  const n = h2(Math.floor((q.i + q.z * 0.3) * 1.2), Math.floor((q.j + q.z * 0.8) * 3)) % 8;
  return shade(c, n < 2 ? 0.78 : n < 4 ? 0.9 : n === 7 ? 1.16 : 1);
};

/** The desk of the foreman: the black light book, a mug that steams, a lamp that is out, a pencil. It looks at +j. */
function foremanDesk(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k, f) => {
    for (const i of [1, a - 9]) {
      k.box(i, 1.6, 0, 8, b - 3.2, 14, (q) => (q.f === 2 && (q.v % 4.6 < 0.7 || q.u < 0.6 || q.u > 7.4) ? shade(OAK, 0.6) : q.f === 2 && Math.abs(q.u - 4) < 0.8 && q.v % 4.6 > 2 && q.v % 4.6 < 3.4 ? BRASS : wood(OAK, 'i', 5)(q)), { soft: 0.4 });
    }
    k.box(0, 0, 14, a, b, 2.4, wood('#a57c4c', 'i', 4), { soft: 0.5 });
    // the book, black with coal dust; one finger drew a small sun on it
    k.box(a / 2 - 5, b / 2 - 3.4, 16.4, 10.4, 7.4, 2.2, (q) => {
      if (q.f) return q.v < 0.4 || q.v > 1.8 ? '#1c1c22' : PAPER;
      const [u, v] = [q.u, q.v];
      const [d, t] = [Math.hypot(u - 5.6, v - 3.7), Math.atan2(v - 3.7, u - 5.6) / TAU + 1];
      const mark = Math.abs(d - 1.2) < 0.36 || (d > 2.1 && d < 3.1 && (t * 8) % 1 < 0.42);
      return mark ? '#cfd6e0' : u < 1 ? '#3f404c' : h2(Math.floor(u * 2), Math.floor(v * 2)) % 5 ? '#33343e' : '#44454f';
    }, { soft: 0.2 });
    k.tube(a - 5.4, 5, 16.4, 1.7, 5, (q) => (q.f ? '#e8e4da' : '#5a3a24'), { gloss: true });
    k.path([[a - 3.8, 5.2, 20], [a - 2.7, 5.4, 19], [a - 3.6, 5.4, 17.6]], 0.3, '#e8e4da');
    for (let c = 0; c < 3; c++) k.ell(a - 5.4 + Math.sin(c * 2 + f * 3) * 0.7, 5, 24 + c * 3.4 + f, 0.6 + c * 0.2, 0.6 + c * 0.2, 1.4, '#ffffff', { alpha: 0.42 });
    // a miner's lamp
    k.tube(4.6, 5, 16.4, 1.8, 3, BRASS, { gloss: true });
    k.tube(4.6, 5, 19.4, 1.3, 4.6, '#cfe0e4', { alpha: 0.75 });
    k.turn(4.6, 5, [[24, 1.7], [26.4, 0.8]], BRASS, { gloss: true });
    k.path([[3.4, 5, 25], [4.6, 5, 29.4], [5.8, 5, 25]], 0.22, STEEL);
    k.rod([a / 2 - 8, b - 4, 16.9], [a / 2 - 6, b - 1.6, 16.9], 0.34, '#e2a92f');
  }, 2, 1.4);
}

/** A cage on a stand with its door open; the canary stays in it. */
function canaryCage(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const Z = 30;
  return prop(a, b, (k, f) => {
    k.tube(m, n, 0, 4.6, 1.6, wood(OAK_DARK, 'i'));
    k.tube(m, n, 1.6, 0.9, Z - 1.6, wood(OAK, 'z'));
    k.tube(m, n, Z, 5.4, 2.2, (q) => (q.f ? BRASS : '#e6d3a4'), { gloss: true });
    // the back wires, the bird, the front wires
    const wires = (front: boolean) => {
      for (let w = 0; w < 14; w++) {
        const t = (w / 14) * TAU;
        const [di, dj] = [Math.cos(t), Math.sin(t)];
        if (di + dj > 0 !== front) continue;
        // no wires in the open door
        if (front && (w === 1 || w === 2)) { k.wire([m + di * 4.8, n + dj * 4.8, Z + 13], [m + di * 4.8, n + dj * 4.8, Z + 18], '#e2c67c', 1); continue; }
        k.wire([m + di * 4.8, n + dj * 4.8, Z + 2], [m + di * 4.8, n + dj * 4.8, Z + 18], '#e2c67c', 1);
        for (let s = 0; s < 4; s++) {
          const [p, q] = [(s / 4) * (Math.PI / 2), ((s + 1) / 4) * (Math.PI / 2)];
          k.wire([m + di * 4.8 * Math.cos(p), n + dj * 4.8 * Math.cos(p), Z + 18 + Math.sin(p) * 9], [m + di * 4.8 * Math.cos(q), n + dj * 4.8 * Math.cos(q), Z + 18 + Math.sin(q) * 9], '#e2c67c', 1);
        }
      }
    };
    wires(false);
    k.rod([m - 3.4, n + 0.6, Z + 7], [m + 3.4, n - 0.6, Z + 7], 0.3, OAK);
    const z = Z + 11 + f * 0.8;
    k.ell(m, n, z, 1.8, 1.5, 3.4, '#ffd23c');
    k.ell(m + 0.8, n + 0.4, z + 4.4, 1.25, 1.2, 2.7, '#ffe066');
    k.rod([m + 1.8, n + 1, z + 4.2], [m + 2.8, n + 1.6, z + 3.8 + f], 0.32, '#e07a2f', 0.1);
    k.rod([m - 1.2, n - 0.6, z], [m - 3, n - 1.4, z - 3], 0.5, '#e0b02c', 0.2);
    k.dot(m + 1.7, n + 0.6, z + 5.4, 2, 2, INK);
    wires(true);
    // the door, folded to the side; the plate of the manager
    k.quad([m + 3.6, n + 3.2, Z + 3], [m + 6.4, n + 4.6, Z + 3], [m + 6.4, n + 4.6, Z + 13], [m + 3.6, n + 3.2, Z + 13], (q) => (Math.min(q.u, 1 - q.u) < 0.12 || Math.min(q.v, 1 - q.v) < 0.07 || (q.u * 3) % 1 < 0.2 ? '#f0d890' : null));
    k.ell(m, n, Z + 28.4, 0.8, 0.8, 1.8, BRASS, { gloss: true });
    k.box(m + 5, n - 3.4, Z + 0.1, 0.5, 6.8, 2.3, '#fff2cc');
    for (let c = 0; c < 5; c++) k.dot(m + 5.6, n - 2.4 + c * 1.2, Z + 1.3, 2, 2, INK, [1, 0, 0]);
  }, 2, 1.8);
}

/** Two shelves with helmets: five for people and a tiny one. */
function minerHelmets(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, 1.6, b, 40, wood(OAK_DARK, 'z', 2));
    k.box(a - 1.6, 0, 0, 1.6, b, 40, wood(OAK_DARK, 'z', 2));
    k.box(0, 0, 0, a, 0.8, 40, wood(shade(OAK, 0.8), 'z', 4));
    const helmet = (i: number, z: number, s: number, c: string) => {
      const j = b / 2 + 0.2;
      k.tube(i, j, z, 3.7 * s, 1 * s, shade(c, 0.9));
      k.ell(i, j, z + 1, 3 * s, 3 * s, 7 * s, (q) => (Math.abs(q.i - i) < 0.45 * s ? shade(c, 0.82) : c), { gloss: true, keep: (_i, _j, w) => w >= z + 0.6 });
      k.wheel('j', i, j + 3 * s, z + 4 * s, 1 * s, 1.2 * s, (q) => (q.f ? BRASS : Math.hypot(q.u, q.v) < 0.7 * s ? '#fff6da' : BRASS), { gloss: true });
    };
    for (const z of [6, 24]) k.box(0.8, 0, z, a - 1.6, b, 1.6, wood(OAK, 'i', 4), { soft: 0.2 });
    helmet(6.4, 7.6, 1, '#e2b13c');
    helmet(16.6, 7.6, 1, '#d9d4c4');
    helmet(27, 7.6, 1, '#e2b13c');
    helmet(6.4, 25.6, 1, '#c8563c');
    helmet(16.6, 25.6, 1, '#e2b13c');
    helmet(26.6, 25.6, 0.42, '#ffe066');
    k.box(23.6, b - 0.4, 23, 6, 0.6, 2.6, '#fff2cc');
    for (let c = 0; c < 4; c++) k.dot(24.8 + c * 1.2, b + 0.3, 24.4, 2, 2, INK, [0, 1, 0]);
  });
}

/** What the model shows at the crossing of a room. */
const ROOM_COLOURS = ['#f0a848', '#d9b25a', '#58b8d8', '#8a6fb8'];

/**
 * The light table: the mine cut open, a slab of rock on a table. `mirrors`, `rooms`, `lamp`, `end`: the
 * mine; `lit`: there is light to see it by; `way` and `leans`: the light on its way (when it has been found).
 */
function mirrorTable(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 13;
  const nums = (v: unknown) => String(v ?? '').split(',').filter(Boolean).map(Number);
  const [mirrors, rooms, way] = [nums(it.p.mirrors), nums(it.p.rooms), nums(it.p.way)];
  const leans = String(it.p.leans ?? '');
  const lit = !!it.p.lit;
  const [M, F, H] = [2.5, 5, 48]; // the rim, the foot and the height of the slab
  const w = a - 6;
  const C = (w - 2 * M) / SIZE;
  const V = (H - 2 * F + 1) / SIZE;
  return prop(a, b, (k, fr) => {
    for (const [i, j] of [[1, 1], [a - 3.6, 1], [1, b - 3.6], [a - 3.6, b - 3.6]]) k.box(i, j, 0, 2.6, 2.6, T - 3, wood(OAK_DARK, 'z', 2));
    k.box(0, 0, T - 3, a, b, 3, wood(OAK, 'i', 4), { soft: 0.4 });
    const J = b / 2 - 4;
    const glow = (c: string) => (lit ? `!${c}` : shade(c, 0.5));
    // the light runs over the crossings it passes
    const hot = (x: number, y: number) => {
      if (!way.length) return false;
      const pts = [[Number(it.p.lamp), -1], ...way.map((c) => [c % SIZE, Math.floor(c / SIZE)]), [Number(it.p.end), SIZE]];
      return pts.some(([p, r], n) => {
        const [q, s] = pts[n + 1] ?? [p, r];
        return x > Math.min(p, q) + 0.41 && x < Math.max(p, q) + 0.59 && y > Math.min(r, s) + 0.41 && y < Math.max(r, s) + 0.59;
      });
    };
    k.box(3, J, T, w, 7, H, (q) => {
      if (q.f !== 2) return grit(q.f ? '#7a6a58' : '#6f8a4e', 0.14, 1.6)(q);
      const [x, y] = [(q.u - M) / C, SIZE - (q.v - F) / V];
      const [cx, cy] = [Math.floor(x), Math.floor(y)];
      const [fx, fy] = [x - cx, y - cy];
      if (x >= 0 && x < SIZE && y >= 0 && y < SIZE) {
        const c = cy * SIZE + cx;
        const m = mirrors.indexOf(c);
        if (m >= 0) {
          const d = leans[m] === 'l' ? fx - fy : fx + fy - 1;
          if (Math.abs(d) < 0.17 && Math.min(fx, fy) > 0.14 && Math.max(fx, fy) < 0.86) return glow('#e6f6ff');
        }
        if (hot(x, y)) return '!#ffe27a';
        const r = rooms.indexOf(c);
        if (r >= 0 && Math.hypot(fx - 0.5, (fy - 0.5) * 0.9) < 0.4) return way.includes(c) || lit ? glow(ROOM_COLOURS[r]) : '#4a4238';
        if (Math.abs(fx - 0.5) < 0.15 || Math.abs(fy - 0.5) < 0.15) return '#2a2420';
        return grit('#96826a', 0.12, 1.6)(q);
      }
      // the shaft of the lamp above, the deepest room below
      if (y < 0 && Math.abs(x - 0.5 - Number(it.p.lamp)) < 0.16) return way.length ? '!#ffe27a' : '#2a2420';
      if (y >= SIZE && Math.abs(x - 0.5 - Number(it.p.end)) < 0.42 && q.v > 1.4) return way.length ? '!#fff2b0' : '#2a2420';
      return grit(q.v > H - 2.4 ? '#6f8a4e' : '#7f6c58', 0.12, 1.6)(q);
    }, { soft: 0.3 });
    // the little head of the shaft on the grass, a tree, and a cup
    const li = 3 + M + (Number(it.p.lamp ?? 0) + 0.5) * C;
    k.rod([li - 1.6, J + 3.5, T + H], [li, J + 3.5, T + H + 7], 0.3, OAK_DARK);
    k.rod([li + 1.6, J + 3.5, T + H], [li, J + 3.5, T + H + 7], 0.3, OAK_DARK);
    k.wheel('j', li, J + 3.5, T + H + 7, 1.5, 0.6, (q) => (Math.hypot(q.u, q.v) > 0.9 ? RED : null));
    k.rod([a - 7, J + 3, T + H], [a - 7, J + 3, T + H + 4], 0.3, OAK_DARK);
    k.ell(a - 7, J + 3, T + H + 6, 1.6, 1.6, 3.4, '#5a9a4a');
    // brass handles on the front edge, one for every mirror
    for (let h = 0; h < mirrors.length; h++) {
      const i = 2.6 + (h * (a - 5.2)) / (mirrors.length - 1);
      k.rod([i, b - 3.4, T], [i, b - 3.4, T + 3], 0.34, BRASS);
      k.ell(i, b - 3.4, T + 4, 0.75, 0.75, 1.7, BRASS, { gloss: true });
    }
    if (way.length) glint(k, 3 + M + (Number(it.p.end) + 0.5) * C, J + 7, T + 3 + fr * 1.4);
  }, way.length ? 2 : 1, 2);
}

/** The great lamp: a tank, a wick, and behind it a reflector as big as a wheel. It looks at +i. */
function greatLamp(it: IsoItem): KitSprite {
  const { a, b } = it;
  const lit = !!it.p.lit;
  const n = b / 2;
  const Z = 23;
  return prop(a, b, (k, f) => {
    k.box(2, 3, 0, a - 6, b - 6, 3, wood(OAK_DARK, 'j', 3), { soft: 0.3 });
    for (const e of [-1, 1]) k.rod([5, n + e * 5, 2], [5, n + e * 2, Z - 8], 0.6, IRON);
    k.rod([10, n, 2], [6, n, Z - 6], 0.6, IRON);
    // the dish: brighter to the middle
    const R = 8;
    k.wheel('i', 5, n, Z, R, 1.6, (q) => {
      if (q.f) return shade(BRASS, 0.8);
      const d = Math.hypot(q.u, q.v) / R;
      if (d > 0.93) return '#8f7434';
      const ray = Math.floor((Math.atan2(q.v, q.u) / TAU + 1) * 24) % 2;
      if (lit) return d < 0.4 ? '!#fff6c8' : d < 0.7 ? '!#ffe27a' : ray ? '!#ffd05a' : '!#f0b840';
      return shade(ray ? '#d8b45c' : '#c9a14a', 1.1 - d * 0.28);
    }, { gloss: !lit });
    // the tank with its small window, the burner, the chimney
    k.tube(10, n, 3, 3.4, 9, (q) => (q.f && q.u > 0.93 ? '#cfe0e4' : q.f && (q.v < 1 || q.v > 8) ? '#8f7434' : BRASS), { gloss: true });
    k.tube(10, n, 12, 1.4, 3.6, '#8f7434');
    if (lit) {
      k.ell(10, n, 21 + f * 0.6, 1.3, 1.3, 4.6 + f, '!#ffb33c');
      k.ell(10.2, n + 0.2, 20, 0.7, 0.7, 2.8, '!#fff6d0');
    } else k.box(9.7, n - 0.5, 15.6, 0.6, 1, 1.8, PAPER);
    k.tube(10, n, 15.6, 2, 14, '#dff0f4', { alpha: lit ? 0.22 : 0.4 });
    if (lit) {
      for (let c = 0; c < 6; c++) {
        const t = (c / 6) * TAU + f * 0.3;
        k.wire([12, n + Math.cos(t) * 9.4, Z + Math.sin(t) * 23], [13, n + Math.cos(t) * 11.4, Z + Math.sin(t) * 28], '!#ffe27a', 2);
      }
    }
  }, lit ? 2 : 1, 3);
}

/** The lift of the shaft: a tower with a big wheel, a cage on a rope, a dark hole below it. */
function pitLift(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  return prop(a, b, (k) => {
    k.box(1, 1, 0, a - 2, b - 2, 2, (q) => (q.f === 0 && Math.min(q.u, q.v, a - 2 - q.u, b - 2 - q.v) > 2.4 ? HOLE : wood(OAK_DARK, 'i', 3)(q)));
    // the tower
    const legs: [number, number][] = [[2, 2], [a - 2, 2], [2, b - 2], [a - 2, b - 2]];
    for (const [i, j] of legs) k.rod([i, j, 0], [m + (i - m) * 0.42, n + (j - n) * 0.42, 74], 0.9, wood(OAK, 'z'));
    for (const z of [44, 66]) {
      const s = 1 - 0.58 * (z / 74);
      const [p, q] = [(m - 2) * s, (n - 2) * s];
      for (const e of [-1, 1]) {
        k.rod([m - p, n + e * q, z], [m + p, n + e * q, z], 0.6, OAK);
        k.rod([m + e * p, n - q, z], [m + e * p, n + q, z], 0.6, OAK);
      }
    }
    // the cage: a floor, bars, a bench for six, a sign
    k.box(m - 6, n - 6, 5, 12, 12, 1.6, IRON);
    k.box(m - 5.4, n - 5.4, 6.6, 10.6, 3, 5, wood('#a5763f', 'i', 2));
    for (const [i, j] of [[-6, -6], [5, -6], [-6, 5], [5, 5]]) k.box(m + i, n + j, 6.6, 1, 1, 26, IRON);
    k.box(m - 6, n - 6, 32, 12, 12, 2, IRON, { soft: 0.3 });
    for (let c = 1; c < 6; c++) k.wire([m - 5.5 + c * 1.9, n + 5.8, 6.6], [m - 5.5 + c * 1.9, n + 5.8, 17], STEEL, 1);
    k.wire([m - 5.5, n + 5.9, 17], [m + 5.5, n + 5.9, 17], STEEL, 2);
    k.box(m - 4, n + 5.8, 19, 8, 0.6, 9, (q) => (q.f === 2 && q.v > 1.6 && q.v < 7.4 && Math.floor(q.v) % 2 === 0 && q.u > 1 && q.u < 7 ? INK : PAPER));
    // the rope and its wheel
    k.wire([m, n, 34], [m, n, 78], '#3a342c', 2);
    k.wheel('j', m, n, 78, 6.4, 1.6, (q) => {
      const d = Math.hypot(q.u, q.v);
      if (q.f) return RED;
      if (d > 5 || d < 1.2) return d < 0.7 ? '#2f2620' : RED;
      return ((Math.atan2(q.v, q.u) / TAU) * 8 + 8) % 1 < 0.2 ? shade(RED, 0.8) : null;
    });
  });
}

/** The stall of the pony: two low walls, a manger full of hay, a card, a horseshoe; nobody in it. */
function ponyStall(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 1, straw());
    for (let c = 0; c < 26; c++) {
      const [i, j] = [2 + ((c * 7.7) % (a - 5)), 3 + ((c * 5.3) % (b - 5))];
      k.wire([i, j, 1.4], [i + (c % 3) - 1 + 1.6, j + 1.4, 1.6 + (c % 3)], c % 2 ? '#f0d684' : '#b8923e', 1);
    }
    for (const i of [0, a - 2]) {
      k.box(i, 0, 0, 2, b, 26, wood(OAK, 'j', 5), { soft: 0.3 });
      k.box(i - 0.2, b - 2.6, 0, 2.4, 2.6, 34, wood(OAK_DARK, 'z', 2), { soft: 0.3 });
      k.ell(i + 1, b - 1.3, 35, 1.3, 1.3, 2.6, BRASS, { gloss: true });
    }
    k.box(2, 0, 0, a - 4, 1.4, 30, wood(shade(OAK, 0.84), 'i', 5));
    // the manger, hay over its edge, a carrot, the card
    k.box(5, 1.4, 9, a - 10, 7, 7, wood('#a5763f', 'i', 3), { soft: 0.3 });
    for (const i of [6, a - 9]) k.box(i, 2, 0, 2.4, 5, 9, wood(OAK_DARK, 'z', 2));
    for (let c = 0; c < 6; c++) k.ell(8 + c * 4, 4.8, 16.4, 3, 2.8, 3.6, straw());
    k.rod([12, 6.4, 19], [16.4, 7.4, 20], 0.9, '#f0803a', 0.25);
    k.rod([12, 6.4, 19], [10.4, 5.8, 20.6], 0.5, '#5a9a4a');
    k.quad([20, 7.4, 17.6], [27, 7.4, 17.6], [27, 6, 25.6], [20, 6, 25.6], (q) => (q.v > 0.2 && q.v < 0.85 && (q.v * 5) % 1 < 0.4 && q.u > 0.14 && q.u < 0.8 ? '#8a7a5e' : PAPER));
    // the horseshoe and the name on the wall
    k.skin(16, 1, (u, v): V3 => { const t = -0.35 * Math.PI + u * 1.7 * Math.PI; const r = 2.7 - v * 0.9; return [a - 9 + Math.cos(t) * r, 1.6, 24 + Math.sin(t) * r * ZS]; }, '#c9d0d4');
    k.box(8, 1.3, 21, 13, 0.6, 7, (q) => (q.f === 2 && Math.min(q.u, 13 - q.u, q.v, 7 - q.v) > 0.8 ? (Math.abs(q.v - 3.4) < 1.4 && Math.floor(q.u * 1.1) % 2 ? PAPER : COAL) : BRASS));
  });
}

/** A bale of hay with an open book whose corner was tasted. */
function hayDesk(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0.5, 0.5, 0, a - 1, b - 1, 14, (q) => (Math.abs((q.f === 1 ? 99 : q.i) - a * 0.28) < 0.5 || Math.abs((q.f === 1 ? 99 : q.i) - a * 0.72) < 0.5 ? '#a8443a' : straw()(q)), { soft: 1.2 });
    for (let c = 0; c < 18; c++) k.wire([1 + (c * 5.1) % (a - 2), b - 0.8, 1 + (c * 3.7) % 11], [2 + (c * 5.1) % (a - 2), b + 0.4, (c * 3.7) % 11], '#f0d684', 1);
    const [i0, j0, w, h, z] = [a / 2 - 7, b / 2 - 4, 14, 8, 14.4];
    k.box(i0 - 0.5, j0 - 0.4, z, w + 1, h + 0.8, 0.8, '#7a4a30');
    k.skin(16, 6, (u, v): V3 => [i0 + u * w, j0 + v * h, z + 1 + Math.sin(Math.abs(u - 0.5) * TAU) * 1.4 + 0.6], (q) => {
      // the bite of a horse, not finished
      if (Math.hypot((q.u - 1) * w, (q.v - 1) * h) < 2.6 + Math.sin(Math.atan2(1 - q.v, 1 - q.u) * 14) * 0.4) return '#7a4a30';
      if (Math.abs(q.u - 0.5) < 0.02) return '#cbbd98';
      const line = (q.v * 9) % 1 < 0.34 && q.v > 0.12 && q.v < 0.88 && (q.u % 0.5) > 0.06 && (q.u % 0.5) < 0.42;
      return line ? '#9a8a6c' : PAPER;
    });
    k.rod([a - 4, 3, 15.4], [a - 7.4, 2.4, 15.4], 0.95, '#f0803a', 0.25);
    k.rod([a - 4, 3, 15.4], [a - 2.6, 3.4, 17], 0.45, '#5a9a4a');
  });
}

/** A mole in its heap of earth. `shades`: the sun has come at last. It looks at the viewer. */
function moleHole(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const FUR = '#4f4a58';
  const on = !!it.p.shades;
  return prop(a, b, (k, f) => {
    k.ell(m, n, 0, 7.4, 7.2, 8, grit('#7a5a3c', 0.18, 1.4), { keep: (_i, _j, z) => z >= 0 });
    for (let c = 0; c < 9; c++) k.ell(m + Math.cos(c * 2.4) * 6.6, n + Math.sin(c * 2.4) * 6.4, 1, 1.1, 1.1, 1.8, grit('#6a4c32', 0.16));
    const z = 12 + (on ? 0 : f * 0.7);
    const back = on ? -1 : 0;
    k.ell(m + back * 0.5, n + back * 0.5, z, 3.9, 3.9, 10, FUR, { gloss: true });
    k.ell(m + back + 0.3, n + back + 0.3, z + 11, 3.3, 3.3, 6.6, FUR, { gloss: true });
    // the pink nose and its whiskers
    const [p, q, h] = [m + back + 3, n + back + 3, z + 10.4];
    k.ell(p, q, h, 1.5, 1.5, 3, '#6a6474');
    k.ell(p + 1.2, q + 1.2, h + 0.4, 0.8, 0.8, 1.7, '#f0a0a8', { gloss: true });
    for (const e of [-1, 1]) for (const s of [0, 1]) k.wire([p + e * 0.6 + 0.6, q - e * 0.6 + 0.6, h - 0.6], [p + e * 2.4 + 0.6, q - e * 2.4 + 0.6, h - 1.4 + s * 2.4], '#c9c4d0', 1);
    // broad pink hands: at the edge of the hole, or behind the head
    for (const e of [-1, 1]) {
      if (on) { k.path([[m + e * 3, n - e * 3, z + 5], [m + e * 4.6 - 1, n - e * 4.6 - 1, z + 11], [m + e * 2.4 - 2, n - e * 2.4 - 2, z + 14]], 1, FUR); continue; }
      const [i, j] = [m + e * 3.6 + 1.8, n - e * 3.6 + 1.8];
      k.ell(i, j, 7.6, 1.8, 1.8, 1.8, '#f0a0a8');
      for (let c = -1; c < 2; c++) k.rod([i + 0.8, j + 0.8, 7.4], [i + 1.8 + c * 0.7, j + 1.8 - c * 0.7, 6.2], 0.35, '#f8d8d8');
    }
    const glasses = (Z: number, out: number) => {
      for (const e of [-1, 1]) k.ell(m + back + out + e * 1.35, n + back + out - e * 1.35, Z, 1.2, 1.2, 2.3, (o) => (Math.abs(o.z - Z) > 1.8 ? '#e23c5a' : '#16181e'), { gloss: true });
      k.rod([m + back + out + 0.5, n + back + out - 0.5, Z + 0.4], [m + back + out - 0.5, n + back + out + 0.5, Z + 0.4], 0.3, '#e23c5a');
    };
    if (on) glasses(z + 13.4, 2.6);
    else {
      glasses(z + 1.6, 3.2);
      for (const e of [-1, 1]) k.dot(m + 2.7 + e, n + 2.7 - e, z + 13.6, 3, 1, '#d8d4e0');
    }
    // the miner's cap on the ears of its own hill
    k.ell(m + back - 0.2, n + back - 0.2, z + 16, 2.6, 2.6, 4.4, '#e2b13c', { gloss: true, keep: (_i, _j, w) => w >= z + 15.6 });
  }, on ? 1 : 2, 1.1);
}

/** A cart on its rails, full of coal, with a carrot for a nose. */
function coalCart(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const j of [3, b - 4]) k.box(0, j, 1, a, 1, 1.4, STEEL);
    for (let c = 0; c < 5; c++) k.box(1.4 + c * 5.4, 1, 0, 2, b - 2, 1, wood(OAK_DARK, 'j'));
    for (const i of [6.4, a - 6.4]) for (const j of [3.4, b - 3.4]) k.wheel('j', i, j, 6, 2.2, 1.2, (q) => (q.f ? '#33383d' : Math.hypot(q.u, q.v) < 0.7 ? '#c9d0d4' : IRON));
    k.box(2.6, 2.4, 8, a - 5.2, b - 4.8, 2, '#3f464c');
    k.box(2, 1.6, 10, a - 4, b - 3.2, 12, (q) => (q.f && (q.v < 1.2 || q.v > 10.8 || Math.min(q.u, (q.f === 1 ? b - 3.2 : a - 4) - q.u) < 0.9) ? '#8a5a3c' : grit('#a56a44', 0.12)(q)), { soft: 0.4 });
    for (let c = 0; c < 15; c++) k.ell(5.4 + (c % 5) * 3.8 + (Math.floor(c / 5) % 2), 4 + Math.floor(c / 5) * 3.8, 21 + (h2(c, 3) % 3), 2.5, 2.4, 4.4, coal, { gloss: true });
    k.ell(a / 2, b / 2 + 0.6, 26, 3.6, 3.4, 6.6, coal, { gloss: true });
    // the snowman that is not one
    k.rod([a / 2 + 2, b / 2 + 2.8, 27.6], [a / 2 + 4.8, b / 2 + 5.6, 28], 0.95, '#f0803a', 0.2);
    for (const e of [-1, 1]) k.dot(a / 2 + 2 + e * 0.9, b / 2 + 2.6 - e * 0.9, 31.4, 3, 3, '#ffffff');
    k.quad([a - 8, b - 1.5, 13], [a - 3.4, b - 1.5, 13], [a - 3.4, b - 1.5, 20], [a - 8, b - 1.5, 20], (q) => ((q.v * 4) % 1 < 0.4 && q.u > 0.16 && q.u < 0.84 ? '#8a7a5e' : PAPER));
  });
}

/** A pair of big boots. `oil`: a thin spout looks out of one of them. */
function minerBoots(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = Number(it.p.n ?? 0);
  const c = ['#5a4030', '#40444e', '#6a4a2c', '#4a3a34', '#50463c', '#3c4038'][n % 6];
  return prop(a, b, (k, f) => {
    [2.4, 6.4].forEach((i, x) => {
      const j = 3 + (x ? 0.6 : 0);
      const lean = n % 3 === 1 && x ? 1.4 : 0;
      k.box(i - 1.6, j - 2, 0, 3.2, 7.4, 1.2, '#24201e', { soft: 0.6 });
      k.ell(i, j + 3, 2.6, 1.6, 2.6, 3.4, c, { gloss: true });
      k.rod([i, j, 2.6], [i + lean, j, 14.6], 1.65, c, 1.75);
      k.tube(i + lean, j, 14.6, 1.9, 2.4, (q) => (q.f ? shade(c, 1.2) : '#17130f'));
      k.wire([i - 0.8, j + 1.8, 8], [i + 0.8, j + 1.8, 8], BRASS, 2);
    });
    if (!it.p.oil) return;
    // the spout of the can, with a drop at its end
    k.tube(6.4, 3.6, 16.4, 1.15, 2, BRASS, { gloss: true });
    k.path([[6.4, 3.6, 18.4], [6.6, 4, 24], [8.4, 5.6, 31]], 0.36, '#e2c67c', { gloss: true });
    k.dot(8.4, 5.6, 29 - f * 2.4, 2, 3, '#f0c040');
    if (f) glint(k, 6.7, 4.6, 22);
  }, it.p.oil ? 2 : 1, 1.6);
}

/** Clothes on chains under the ceiling: trousers, a shirt, and pyjamas with wings. */
function chainClothes(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = b / 2;
  return prop(a, b, (k) => {
    const chain = (i: number, z: number) => {
      for (let y = z; y < 95; y += 3) k.dot(i, n, y, 2, 3, (y / 3) & 1 ? '#c9d0d4' : '#7f8a92');
      k.path([[i, n, z], [i + 0.8, n, z - 1.4], [i, n, z - 2.4]], 0.3, STEEL);
    };
    const cloth = (i: number, z: number, c: string, shape: (u: number, v: number) => boolean, w: number, h: number, extra?: (u: number, v: number) => string | null) =>
      k.skin(18, 12, (u, v): V3 => [i + (u - 0.5) * w, n + Math.sin(u * 9) * 0.5, z - v * h], (q) => (shape(q.u, q.v) ? (extra?.(q.u, q.v) ?? shade(c, 1 + Math.sin(q.u * 16) * 0.06)) : null));
    chain(4.5, 70);
    chain(14, 80);
    chain(23.5, 66);
    // trousers
    cloth(4.5, 68, '#4a6a9a', (u, v) => v < 0.3 || Math.abs(u - 0.5) > 0.07 + v * 0.06, 6.4, 34, (_u, v) => (v < 0.07 ? '#6a4a2c' : null));
    // a shirt with checks
    cloth(14, 78, RED, (u, v) => (v < 0.36 ? Math.abs(u - 0.5) < 0.5 - Math.max(0, 0.1 - v) * 1.4 : Math.abs(u - 0.5) < 0.31), 10, 30, (u, v) => (Math.abs(u - 0.5) < 0.02 ? PAPER : (u * 9) % 1 < 0.3 || (v * 9) % 1 < 0.3 ? shade(RED, 0.78) : null));
    // pyjamas for somebody who sleeps with the head down
    cloth(23.5, 64, '#8a78c0', (u, v) => {
      const x = Math.abs(u - 0.5);
      if (x < 0.17) return v < 0.9;
      return v > 0.08 && v < 0.62 - Math.abs(Math.sin(u * 22)) * 0.12 - x * 0.3;
    }, 9, 20, (u, v) => (h2(Math.floor(u * 14), Math.floor(v * 12)) % 7 === 0 ? '#ffe27a' : null));
  });
}

/** Ten lamps with numbers on a rack; all of them are empty. */
function lampRack(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, 1, 44, wood('#5f7a74', 'z', 4));
    for (const i of [0, a - 1.6]) k.box(i, 0, 0, 1.6, b, 44, wood('#4a625c', 'z', 2));
    for (const [r, z] of [4, 24].entries()) {
      k.box(0, 0, z, a, b, 1.6, wood('#6f8c84', 'i', 3), { soft: 0.2 });
      for (let c = 0; c < 5; c++) {
        const [i, j] = [4.6 + c * 5.7, b / 2 + 0.4];
        k.tube(i, j, z + 1.6, 1.8, 2.8, BRASS, { gloss: true });
        k.tube(i, j, z + 4.4, 1.25, 4.6, '#d8e8ea', { alpha: 0.75 });
        k.turn(i, j, [[z + 9, 1.7], [z + 11.2, 0.7]], '#a8863c', { gloss: true });
        k.path([[i - 1.2, j, z + 10], [i, j, z + 14], [i + 1.2, j, z + 10]], 0.2, STEEL);
        k.dot(i, b + 0.1, z + 0.8, 5, 3, PAPER, [0, 1, 0]);
        k.dot(i - 0.3 + (r ? 0.6 : 0), b + 0.2, z + 0.8, 1, 2, INK, [0, 1, 0]);
      }
    }
    // the note of the one with the boot
    k.quad([a - 12, b + 0.1, 7], [a - 5, b + 0.1, 8], [a - 5, b + 0.1, 17], [a - 12, b + 0.1, 16], (q) => ((q.v * 4) % 1 < 0.36 && q.u > 0.16 && q.u < 0.8 ? '#8a7a5e' : '#fff2b8'));
  });
}

/** A long bench: soap at one end, lunch at the other. */
function minersBench(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const i of [2, a - 5]) { k.box(i, 1.4, 0, 3, b - 2.8, 10, wood(OAK_DARK, 'z', 2)); }
    k.box(0, 0, 10, a, b, 2.2, wood('#b08a58', 'i', 2.8), { soft: 0.4 });
    // soap with two bubbles
    k.ell(5, b / 2, 13, 2.4, 1.9, 1.2, '#cfe6ee');
    k.box(3.4, b / 2 - 1.2, 13.2, 3.2, 2.4, 2.4, '#f0a8c0', { soft: 0.7, gloss: true });
    for (const [i, z, r] of [[6.6, 19, 1], [4.4, 23, 0.7]]) k.ell(i, b / 2, z, r, r, r * ZS, '#ffffff', { alpha: 0.4 });
    // the lunch box that is not soap
    k.box(a - 11, b / 2 - 2.8, 12.2, 8, 5.6, 6, (q) => (q.f === 2 && q.u > 1.4 && q.u < 6.6 && q.v > 1.4 && q.v < 4.8 ? (q.v > 2.4 && q.v < 3.8 && Math.floor(q.u * 1.8) % 2 ? RED : PAPER) : '#6fa8b8'), { soft: 0.5, gloss: true });
    k.path([[a - 9.4, b / 2, 18.2], [a - 9, b / 2, 21], [a - 5, b / 2, 21], [a - 4.6, b / 2, 18.2]], 0.35, STEEL);
    // a towel over the middle
    k.skin(6, 8, (u, v): V3 => { const s = v * 12; return s < b * 0.6 ? [12 + u * 5.4, b * 0.4 + s, 12.6] : [12 + u * 5.4, b + 0.2, 12.6 - (s - b * 0.6) * 2]; }, (q) => ((q.v * 6) % 1 < 0.3 ? '#4f8ab0' : '#e8eef0'));
  });
}

/** Crystals that grew in the dark, each in its own colour. */
function crystals(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = Number(it.p.n ?? 1);
  const COLOURS = ['#a88ae0', '#7fb8f0', '#e08ac8', '#8ae0d0', '#c8b0f8'];
  return prop(a, b, (k, f) => {
    k.ell(a / 2, b / 2, 0, a * 0.46, b * 0.46, 7, grit('#5a5468', 0.14, 1.4), { keep: (_i, _j, z) => z >= 0 });
    const spots = Math.round((a * b) / 34);
    const list = Array.from({ length: spots }, (_, c) => {
      const r = h2(c, n * 17);
      const t = (c / spots) * TAU * 2.4;
      const d = 0.12 + 0.3 * (c / spots);
      return { i: a / 2 + Math.cos(t) * a * d, j: b / 2 + Math.sin(t) * b * d, h: (46 - 34 * (c / spots)) * (0.8 + (r % 9) / 24), r: 2.3 - 1.2 * (c / spots), ti: Math.cos(t) * d * 14, tj: Math.sin(t) * d * 14, c: COLOURS[(r >>> 5) % 5] };
    });
    for (const s of list) {
      const ring = (t: number, w: number): V3[] => Array.from({ length: 6 }, (_, e) => [s.i + s.ti * t + Math.cos((e / 6) * TAU) * s.r * w, s.j + s.tj * t + Math.sin((e / 6) * TAU) * s.r * w, 1 + s.h * t]);
      const [low, up] = [ring(0, 0.86), ring(0.74, 1)];
      const tip: V3 = [s.i + s.ti, s.j + s.tj, 1 + s.h];
      for (let e = 0; e < 6; e++) {
        const g = (e + 1) % 6;
        const c = shade(s.c, [1.16, 0.96, 0.8, 0.7, 0.74, 1.04][e]);
        const face = (q: Hit) => (q.u < 0.09 ? shade(c, 1.24) : q.v < 0.3 ? shade(c, 0.86) : c);
        k.quad(low[e], low[g], up[g], up[e], face, { gloss: true });
        k.quad(up[e], up[g], tip, tip, shade(c, 1.18), { gloss: true });
      }
    }
    const s = list[f % list.length];
    glint(k, s.i + s.ti * 0.8, s.j + s.tj * 0.8, 1 + s.h * 0.84);
  }, 4, 1.6);
}

/** The lamp of the deepest room in a hollow of its stone. `lit`: by the player. */
function lampStone(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const lit = !!it.p.lit;
  return prop(a, b, (k, f) => {
    const rock = grit('#7a7288', 0.14, 1.4);
    k.ell(m, n, 0, 8.4, 8.2, 14, rock, { keep: (_i, _j, z) => z >= 0 });
    k.ell(m - 1.6, n - 1.6, 8, 6.4, 6.4, 13, rock);
    k.box(m - 3.4, n - 3.4, 12, 7.6, 7.6, 6, (q) => (q.f ? rock(q) : '#8f879c'), { soft: 1 });
    for (const [i, j, h, c] of [[3, 13, 12, '#a88ae0'], [14, 3.4, 10, '#7fb8f0'], [12.6, 13.6, 7, '#e08ac8']] as const) k.turn(i, j, [[0, 1.3], [h * 0.7, 1.5], [h, 0.1]], (q) => shade(c, 0.8 + (Math.floor(q.u * 6) % 3) * 0.18), { gloss: true });
    const z = 18;
    k.turn(m, n, [[z, 2.8], [z + 1.2, 2.6], [z + 2, 1], [z + 3, 2.6], [z + 6, 3], [z + 8, 1.6]], BRASS, { gloss: true });
    k.path([[m - 2.6, n + 2.6, z + 6], [m - 4.4, n + 4.4, z + 5], [m - 4, n + 4, z + 1.6], [m - 1.8, n + 1.8, z + 1.6]], 0.34, '#e2c67c');
    if (lit) {
      k.ell(m, n, z + 13.4 + f * 0.5, 1.2, 1.2, 4.4 + f * 0.8, '!#ffb33c');
      k.ell(m + 0.2, n + 0.2, z + 12.4, 0.65, 0.65, 2.6, '!#fff6d0');
    } else k.box(m - 0.3, n - 0.3, z + 8, 0.6, 0.6, 3, PAPER);
    k.turn(m, n, [[z + 8, 1.7], [z + 12, 2.5], [z + 17, 1.8], [z + 22, 1.6]], '#eaf6f8', { alpha: lit ? 0.2 : 0.36 });
    if (lit) for (let c = 0; c < 6; c++) {
      const t = (c / 6) * TAU + f * 0.26;
      k.wire([m + Math.cos(t) * 5, n - Math.cos(t) * 5, z + 13 + Math.sin(t) * 13], [m + Math.cos(t) * 6.4, n - Math.cos(t) * 6.4, z + 13 + Math.sin(t) * 17], '!#ffe27a', 2);
    }
  }, lit ? 2 : 1, 2.6);
}

/** A basket on a rope from the ceiling, with a letter; it still swings. */
function ropeBasket(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k, f) => {
    const e = [-0.9, 0, 0.9, 0][f];
    const [m, n] = [a / 2 + e, b / 2 - e];
    const Z = 14;
    const weave = (q: Hit) => (q.f || q.v < 0.98 ? ((Math.floor(q.u * 22) + Math.floor(q.z / 2)) % 2 ? '#c99a5a' : '#a87a40') : '#6a4a28');
    k.turn(m, n, [[Z, 2.8], [Z + 5, 3.7], [Z + 10, 4]], weave);
    k.tube(m, n, Z, 2.8, 0.8, '#8a6234');
    k.ell(m, n, Z + 9.4, 3.6, 3.6, 1, '#7a4a34');
    // the envelope with a flame on it
    k.quad([m - 2.6, n + 1.4, Z + 8], [m + 2.6, n - 0.6, Z + 8], [m + 2.6, n - 1.2, Z + 17], [m - 2.6, n + 0.8, Z + 17], (q) => (Math.hypot((q.u - 0.5) * 2.4, (q.v - 0.55) * 2.4) < 0.36 ? '!#ff9a3c' : Math.abs(q.v - 0.96 + Math.min(q.u, 1 - q.u) * 0.7) < 0.03 ? '#cbbd98' : PAPER));
    k.skin(20, 1, (u, v): V3 => { const t = u * TAU; const r = 4.2 - v * 0.5; return [m + Math.cos(t) * r, n + Math.sin(t) * r, Z + 9.6 + v * 1.4]; }, '#b98a4c');
    for (const g of [-1, 1]) k.wire([m + g * 3.8, n - g * 0.4, Z + 10], [m - e * 0.2, n + e * 0.2, Z + 27], '#d8c08a', 2);
    k.wire([m - e * 0.2, n + e * 0.2, Z + 27], [a / 2, b / 2, 96], '#d8c08a', 2);
    // the knot, tied to the left
    k.ell(m - e * 0.2, n + e * 0.2, Z + 27.6, 0.8, 0.8, 1.9, '#e8d4a4');
    k.wire([m - e * 0.2, n + e * 0.2, Z + 27], [m - 1.8, n + 1.8, Z + 23], '#e8d4a4', 2);
  }, 4, 2.6);
}

export const CHAPTER_026_PROPS: PropSet = { foremanDesk, canaryCage, minerHelmets, mirrorTable, greatLamp, pitLift, ponyStall, hayDesk, moleHole, coalCart, minerBoots, chainClothes, lampRack, minersBench, crystals, lampStone, ropeBasket };
