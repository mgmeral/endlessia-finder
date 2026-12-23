/** Props of Chapter 17, the Still Stone: the water wheel, the millstones, sacks of flour, a cat, and a waterfall seen from behind. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, grit, noise, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { lift, prop, type PropSet } from './kit';

const OAK = '#7a5434';
const PINE = '#a97c4e';
const IRON = '#4a4e52';
const STONE = '#8f8d86';
const FLOUR = '#f4efe2';
const TAU = Math.PI * 2;

/** A wooden gear that faces the visitor: rim, four spokes, a hub, pegs for teeth. */
function gear(k: Kit, i: number, j: number, z: number, r: number, len: number, teeth: number, c: string, turn = 0) {
  for (let n = 0; n < teeth; n++) {
    const t = (n / teeth) * TAU + turn;
    k.rod([i + Math.cos(t) * r * 0.96, j, z + Math.sin(t) * r * 0.96 * ZS], [i + Math.cos(t) * (r + 1), j, z + Math.sin(t) * (r + 1) * ZS], Math.min(0.5, (r * 1.9) / teeth), shade(c, 1.18));
  }
  k.wheel('j', i, j, z, r, len, (q) => {
    if (q.f) return shade(c, 0.72);
    const d = Math.hypot(q.u, q.v);
    const spoke = Math.min(Math.abs(q.u), Math.abs(q.v)) < 0.5;
    if (d < r * 0.24) return d < 0.5 ? '#2a211a' : shade(c, 0.66);
    return d > r * 0.72 || spoke ? shade(c, 0.94 + (h2(Math.floor(q.u * 2), Math.floor(q.v * 2), 4) % 4) * 0.04) : shade(c, 0.42);
  });
}

/** The great water wheel in its stone channel, always turning; `back`: the other way round. */
function waterWheel(it: IsoItem): KitSprite {
  const { a, b } = it;
  const FRAMES = 6;
  const [ci, cz, R] = [a / 2, 42, 15.6];
  return prop(a, b, (k, f) => {
    const turn = ((it.p.back ? -1 : 1) * (f / FRAMES) * TAU) / 8;
    const flow = (f / FRAMES) * TAU * (it.p.back ? -1 : 1);
    const stones = (q: Hit) => {
      const [x, row] = [q.f === 1 ? q.j : q.i, Math.floor(q.z / 3)];
      return q.f && (q.z % 3 < 0.5 || (x + (row % 2) * 2.2) % 4.4 < 0.3) ? '#4d5254' : grit('#7f8583', 0.1)(q);
    };
    k.box(0, 0, 0, a, 1.4, 7, stones, { soft: 0.4 });
    k.box(0, 1.4, 0, a, b - 2.8, 3.4, (q) => {
      const s = Math.sin(q.i * 1.1 + flow + noise(q.i * 0.3, q.j * 0.8, 2) * 5);
      const foam = Math.abs(q.i - ci) < 9 && noise(q.i * 0.9 + f, q.j * 1.1, 5) > 0.5;
      return foam ? '#eaf6f4' : s > 0.72 ? '#9fd0d4' : s > 0.1 ? '#5fa3ad' : '#43808f';
    }, { gloss: true });
    // the far rim, the buckets, the near rim
    const rim = (q: Hit) => {
      if (q.f) return shade(OAK, 0.7);
      const d = Math.hypot(q.u, q.v);
      if (d > R - 2.4) return Math.abs(d - R + 1.2) < 0.22 ? '#3a2717' : shade(OAK, 0.94 + (h2(Math.floor((Math.atan2(q.v, q.u) + 4) * 4), 7) % 4) * 0.05);
      if (d < 2.6) return d < 1.1 ? '#2b2c2d' : '#5b3c22';
      const t = ((Math.atan2(q.v, q.u) - turn) / TAU) * 8;
      return Math.abs(t - Math.round(t)) * d * 0.79 < 0.62 ? shade(OAK, 0.9) : null;
    };
    k.wheel('j', ci, 4, cz, R, 1, rim);
    for (let n = 0; n < 16; n++) {
      const t = (n / 16) * TAU + turn;
      const p = (r: number, j: number): V3 => [ci + Math.cos(t) * r, j, cz + Math.sin(t) * r * ZS];
      const wet = Math.sin(t) < 0.2;
      k.quad(p(R - 2.6, 4.4), p(R - 2.6, b - 4.4), p(R + 1.6, b - 4.4), p(R + 1.6, 4.4), wood(wet ? '#5a4029' : '#8b6440', 'j'));
    }
    k.wheel('j', ci, b / 2, cz, 1.3, b - 3, (q) => (q.f ? '#4a3220' : '#2b2c2d'));
    k.wheel('j', ci, b - 4, cz, R, 1, rim);
    // drops that fall from the buckets, the splash below
    for (let n = 0; n < 26; n++) {
      const t = ((h2(n, 3) % 100) / 100 + f / FRAMES) % 1;
      k.dot(ci - 14 + (h2(n, 5) % 28), b - 2.6, 38 * (1 - t) + 3, 2, 3, '#d9f0f0');
    }
    for (let n = 0; n < 9; n++) k.ell(ci - 7 + n * 1.8, b - 3 + (n % 2) * 0.7, 3.4, 1.1, 0.8, 1.6 + ((n + f) % 3), '#f2fbfa');
    k.box(0, b - 1.4, 0, a, 1.4, 7, stones, { soft: 0.4 });
  }, FRAMES, 7);
}

/** The gate that holds back the water: two posts, boards, a handle on a screw, a note on it. */
function sluiceGate(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 2.4, grit('#7f8583', 0.1), { soft: 0.4 });
    for (const i of [0.8, a - 3]) k.box(i, b / 2 - 1.1, 2.4, 2.2, 2.2, 46, wood(OAK, 'z'), { soft: 0.2 });
    k.box(0.2, b / 2 - 1.4, 46, a - 0.4, 2.8, 3.4, wood('#8a6240', 'i'), { soft: 0.3 });
    // the gate stands half up
    k.box(3, b / 2 - 0.6, 14, a - 6, 1.2, 18, (q) => (q.v % 4.6 < 0.5 ? '#33251a' : q.v < 6 ? '#55614c' : wood('#7a5a3c', 'i')(q)));
    k.rod([a / 2, b / 2, 32], [a / 2, b / 2, 60], 0.6, (q) => (Math.floor(q.z / 1.4) % 2 ? '#6c747a' : '#8b949a'));
    k.wheel('j', a / 2, b / 2 + 0.8, 60, 3.4, 0.7, (q) => {
      const d = Math.hypot(q.u, q.v);
      return q.f || d > 2.6 || d < 0.8 || Math.abs(q.u) < 0.35 || Math.abs(q.v) < 0.35 ? '#a8483a' : null;
    });
    k.wire([a / 2 + 2.4, b / 2 + 1.3, 56], [a / 2 + 2.6, b / 2 + 1.4, 50], '#cfc4a4', 2);
    k.box(a / 2 + 0.7, b / 2 + 1.3, 41, 4.2, 0.3, 9, (q) => (q.f === 2 && q.u > 0.6 && q.u < 3.6 && q.v % 2.4 < 0.8 && q.v > 1 && q.v < 8 ? '#5b5040' : '#efe6cc'));
  });
}

/** A bench with a box of new teeth for gears, a mallet, and a gear that waits for one. */
function toothBench(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 14;
  return prop(a, b, (k) => {
    for (const [i, j] of [[0.8, 0.8], [a - 2.6, 0.8], [0.8, b - 2.6], [a - 2.6, b - 2.6]]) k.box(i, j, 0, 1.8, 1.8, T - 2, OAK);
    k.box(1.2, 1.2, 3.4, a - 2.4, b - 2.4, 1.2, wood('#5f452c', 'i', 3));
    k.box(0, 0, T - 2, a, b, 2.2, wood(PINE, 'i', 3.4), { soft: 0.3 });
    // the box of teeth
    k.box(2, 2.4, T, 9, 7, 4.6, wood('#7d5b38', 'i'));
    k.box(2.7, 3.1, T + 3.4, 7.6, 5.6, 1.2, '#3a2a1a');
    for (let n = 0; n < 22; n++) {
      const [i, j] = [3.4 + ((h2(n, 1) % 100) / 100) * 6, 3.8 + ((h2(n, 2) % 100) / 100) * 4];
      const t = ((h2(n, 3) % 100) / 100) * TAU;
      k.rod([i, j, T + 5], [i + Math.cos(t) * 1.3, j + Math.sin(t) * 1.3, T + 6 + (n % 3)], 0.42, ['#e0bd86', '#d3aa6e', '#ecd09c'][n % 3]);
    }
    // a gear that lies on the bench: one tooth is out
    const [gi, gj, gr] = [a - 8, b / 2, 4.4];
    for (let n = 0; n < 12; n++) {
      if (n === 2) continue;
      const t = (n / 12) * TAU;
      k.rod([gi + Math.cos(t) * gr, gj + Math.sin(t) * gr, T + 1.4], [gi + Math.cos(t) * (gr + 1), gj + Math.sin(t) * (gr + 1), T + 1.4], 0.46, '#dcb67c');
    }
    k.tube(gi, gj, T, gr, 2.6, (q) => {
      if (q.f) return '#7a4c2c';
      const d = Math.hypot(q.u, q.v);
      return d < 0.8 ? '#2a211a' : d > gr * 0.7 || Math.min(Math.abs(q.u), Math.abs(q.v)) < 0.5 || d < 1.5 ? '#a8713f' : '#6a4526';
    });
    // the mallet
    k.rod([13.4, 9.6, T + 1], [16.4, 6.2, T + 1], 0.36, '#c99a62');
    k.rod([15.6, 4.8, T + 1.5], [17.6, 6.6, T + 1.5], 0.95, '#8a5c36');
  });
}

/** Old gears out of use, leaning on each other. */
function gearStack(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0.4, 0.6, 0, a - 0.8, 2, 5, wood('#5f452c', 'i'));
    gear(k, 5.6, 2.8, 14, 4.6, 1.2, 14, '#8a6a48');
    gear(k, a - 5, 4.4, 11.4, 3.7, 1.2, 11, '#9c7a52', 0.2);
    gear(k, a / 2 + 0.6, 6.4, 7.6, 2.2, 1.1, 8, '#7a5a3c', 0.1);
  });
}

/** The two millstones on their platform, a hopper of wheat over them, a box of flour in front. `on`: they turn. */
function millStones(it: IsoItem): KitSprite {
  const { a, b } = it;
  const FRAMES = it.p.on ? 6 : 1;
  const [ci, cj, r] = [a / 2 - 1, b / 2 - 2, 11.2];
  return prop(a, b, (k, f) => {
    const turn = ((f / FRAMES) * TAU) / 6;
    k.box(0, 0, 0, a, b - 6, 7, (q) => (q.f ? (q.v < 1 || q.v > 6 ? '#54391f' : wood('#7c5836', q.f === 1 ? 'j' : 'i', 4)(q)) : wood('#96704a', 'i', 3.4)(q)), { soft: 0.3 });
    // the lower stone, a ring of flour, the upper one
    k.tube(ci, cj, 7, r, 6, (q) => grit('#85837c', 0.12)(q));
    k.tube(ci, cj, 13, r - 0.7, 1.1, FLOUR);
    k.tube(ci, cj, 14.1, r - 0.2, 7.4, (q) => {
      if (q.f) return Math.abs(q.v - 3.7) < 0.9 ? IRON : grit(STONE, 0.12)(q);
      const d = Math.hypot(q.u, q.v);
      const t = ((Math.atan2(q.v, q.u) - turn) / TAU) * 6;
      if (d < 2.2) return d < 1.6 ? '#33302b' : '#6b6963';
      if (d > r - 1.3) return '#75736c';
      return Math.abs(t - Math.round(t)) * d * 1.05 < 0.3 ? '#6b6963' : grit('#a19f97', 0.1)(q);
    });
    // the frame of the hopper, the hopper full of wheat
    for (const [i, j] of [[ci - 7, cj - 7], [ci + 7, cj - 7], [ci - 7, cj + 7], [ci + 7, cj + 7]]) k.box(i - 0.6, j - 0.6, 7, 1.2, 1.2, 30, wood(OAK, 'z'));
    for (const j of [cj - 7, cj + 7]) k.box(ci - 7.6, j - 0.5, 35, 15.2, 1, 2, wood(OAK, 'i'));
    for (const i of [ci - 7, ci + 7]) k.box(i - 0.5, cj - 7.6, 35, 1, 15.2, 2, wood(OAK, 'j'));
    const ring = (h: number, z: number): V3[] => [[ci - h, cj - h, z], [ci + h, cj - h, z], [ci + h, cj + h, z], [ci - h, cj + h, z]];
    const [top, low] = [ring(7.4, 47), ring(1.6, 25)];
    for (const n of [1, 2]) k.quad(low[n], low[(n + 1) % 4], top[(n + 1) % 4], top[n], (q) => (q.v > 0.93 ? '#5b3c22' : wood(n === 1 ? '#a57a4c' : '#b98c58', 'z', 2.6)(q)));
    k.quad(...(ring(6.8, 45) as [V3, V3, V3, V3]), (q) => (h2(Math.floor(q.i * 3), Math.floor(q.j * 3), 2) % 3 ? '#d9ab52' : '#b98836'));
    for (const n of [0, 3]) k.quad(top[n], top[(n + 1) % 4], ring(6.8, 45)[(n + 1) % 4], ring(6.8, 45)[n], '#7a5634');
    k.ell(ci, cj, 45, 4.6, 4.6, 5, (q) => (h2(Math.floor(q.i * 3), Math.floor(q.j * 3), 5) % 3 ? '#e2b65e' : '#c2923e'));
    // the box of flour, and what runs into it
    k.box(ci - 6, b - 6.4, 0, 12, 6, 6.4, wood('#8a6440', 'i'));
    k.box(ci - 5.2, b - 5.6, 4.4, 10.4, 4.4, 1.8, it.p.on ? '#fbf8ef' : '#e8e1cf');
    if (it.p.on) {
      k.ell(ci, b - 3.4, 6, 3.4, 1.8, 3.2, '#ffffff');
      k.quad([ci - 0.9, b - 5.8, 13], [ci + 0.9, b - 5.8, 13], [ci + 1.1, b - 4, 7], [ci - 1.1, b - 4, 7], (q) => ((q.v * 5 - f / 2 + 9) % 1 < 0.3 ? '#e4ddca' : '#ffffff'));
    }
  }, FRAMES, 6);
}

/** A sack of flour, standing alone. `gear`: something round with teeth presses against the cloth; `hole`: it was taken out. */
function flourSack(it: IsoItem): KitSprite {
  const { a, b } = it;
  const v = Number(it.p.v ?? 0);
  const [ci, cj, r] = [a / 2 - 0.4, b / 2 - 0.4, 4.1];
  const H = 21 + (v % 3);
  const c = v % 2 ? '#e2d8bf' : '#d8cdb0';
  const cloth = (q: Hit) => (Math.abs(q.z - H * 0.82) < 0.9 ? '#8a4a34' : shade(c, (h2(Math.floor((q.i - q.j) * 3), Math.floor(q.z), v) % 6 === 0 ? 0.93 : 1) - (q.z < 2 ? 0.1 : 0)));
  return prop(a, b, (k) => {
    k.tube(ci, cj, 0, r + 0.5, 0.3, '#efe9da');
    if (it.p.hole) {
      k.turn(ci, cj, [[0, r * 0.9], [H * 0.25, r], [H * 0.6, r * 0.96], [H * 0.8, r * 0.8], [H * 0.86, r * 0.98]], cloth, { nu: 40 });
      k.ell(ci, cj, H * 0.78, r * 0.86, r * 0.86, 3.4, FLOUR);
      k.path([[ci + 3.4, cj + 2.6, H * 0.8], [ci + 4.4, cj + 3.2, 9], [ci + 4.9, cj + 2.4, 0.6], [ci + 3, cj + 4.6, 0.5]], 0.2, '#8a4a34');
      for (let n = 0; n < 7; n++) k.ell(ci - 3 + n * 1.3, cj + 3.8 + (n % 3) * 0.3, 0.3, 0.9, 0.7, 0.8 + (n % 2), '#fbf8ef');
      return;
    }
    k.turn(ci, cj, [[0, r * 0.88], [H * 0.25, r], [H * 0.6, r * 0.93], [H * 0.78, r * 0.5], [H * 0.82, r * 0.34], [H * 0.9, r * 0.52], [H, r * 0.74]], cloth, { nu: 40 });
    for (const [i, j] of [[1.6, -1.2], [-1, 1.6]]) k.wire([ci + 0.9, cj + 0.9, H * 0.82], [ci + 0.9 + i, cj + 0.9 + j, H * 0.6], '#8a4a34', 2);
    if (!it.p.gear) return;
    // the round thing inside: the cloth is tight over its rim and its teeth
    const o = r * 0.62;
    k.ell(ci + o, cj + o, 9.6, 2.5, 2.5, 6.6, shade(c, 1.05));
    for (let n = 0; n < 12; n++) {
      const t = (n / 12) * TAU;
      const [s, z] = [Math.cos(t) * 2.35, 9.6 + Math.sin(t) * 6.9];
      k.ell(ci + o + 0.95 + s * 0.72, cj + o + 0.95 - s * 0.72, z, 0.55, 0.55, 1.35, n % 2 ? shade(c, 0.8) : '#fbf4e2');
    }
    k.ell(ci + o + 1.7, cj + o + 1.7, 9.6, 0.7, 0.7, 1.7, shade(c, 0.84));
  });
}

/** A heap of sacks against the wall. */
function sackPile(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    const lying = (i: number, j: number, z: number, n: number) => {
      const c = ['#d8cdb0', '#e2d8bf', '#cdc09f'][n % 3];
      k.ell(i, j, z + 4.2, 5, 3.6, 4.4, (q) => (Math.abs(q.i - i - 4) < 0.35 ? '#8a4a34' : grit(c, 0.07)(q)));
      k.ell(i + 5, j, z + 4.2, 0.9, 1.6, 2.6, shade(c, 0.9));
    };
    for (let n = 0; n < 6; n++) lying(5 + (n % 3) * 8.6, n < 3 ? 4 : b - 4.4, 0, n);
    for (let n = 0; n < 4; n++) lying(9 + (n % 2) * 8.6, n < 2 ? 4.4 : b - 4.8, 7.6, n + 1);
    for (let n = 0; n < 2; n++) lying(13, 4.6 + n * 4.4, 15, n + 2);
    k.box(0, 0, 0, a, b, 0.3, '#e6dfcd');
  });
}

/** The big scale: a sack in one pan, a stone in the other, in balance. */
function sackScale(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [ci, cj] = [a / 2, b / 2];
  return prop(a, b, (k) => {
    k.box(ci - 4, cj - 4, 0, 8, 8, 3, wood('#5f452c', 'i'), { soft: 0.4 });
    k.box(ci - 1, cj - 1, 3, 2, 2, 48, wood(OAK, 'z'), { soft: 0.3 });
    k.box(1.6, cj - 0.6, 47, a - 3.2, 1.2, 2.6, wood('#8a5f3a', 'i'), { soft: 0.3 });
    k.wheel('j', ci, cj + 0.8, 48.4, 1.5, 0.7, '#c9a14a', { gloss: true });
    k.box(ci - 0.2, cj + 1, 50, 0.4, 0.4, 6, '#c9a14a');
    for (const i of [5.6, a - 5.6]) {
      for (const [di, dj] of [[-4, -3], [4, -3], [-4, 3], [4, 3]]) k.wire([i, cj, 47], [i + di, cj + dj, 15], '#6b7278', 2);
      k.box(i - 4.4, cj - 3.4, 13, 8.8, 6.8, 1.6, wood('#96703f', 'i', 2.4), { soft: 0.3 });
    }
    k.turn(5.6, cj, [[14.6, 2.7], [19, 3.1], [27, 2.8], [30, 1.3], [31.4, 1], [34, 2]], (q) => (Math.abs(q.z - 31) < 0.7 ? '#8a4a34' : grit('#e2d8bf', 0.07)(q)));
    k.ell(a - 5.6, cj, 19, 3.2, 2.6, 6, (q) => {
      // "one day", as two short strokes on the stone
      const [x, y] = [q.i - (a - 5.6) - (q.j - cj), q.z - 19.5];
      return Math.abs(x) < 1.6 && (Math.abs(y - 1) < 0.5 || Math.abs(y + 1) < 0.5) && q.j > cj ? '#e9e4d8' : grit('#77797a', 0.12)(q);
    });
  });
}

/** The cat of the mill, asleep in the flour; its side goes up and down. */
function millCat(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k, f) => {
    k.skin(20, 4, (u, v) => [a / 2 + Math.cos(u * TAU) * v * (a / 2 - 0.3), b / 2 + Math.sin(u * TAU) * v * (b / 2 - 0.3), 1.5 * (1 - v * v) + 0.1], (q) => (h2(Math.floor(q.i * 3), Math.floor(q.j * 3), 1) % 9 ? '#f0ebde' : '#e0d9c6'));
    const fur = (q: Hit) => (noise(q.i * 0.7, q.j * 0.7 + q.z * 0.2, 9) > 0.6 ? '#c9b491' : grit('#ece5d6', 0.05, 3)(q));
    const [ci, cj] = [a / 2 - 0.6, b / 2 - 0.4];
    k.ell(ci, cj, 4, 4, 3.3, 5.2 + f * 0.5, fur);
    // the tail round the body, the head on it, ears, a closed eye
    k.path([[ci - 3.4, cj - 1, 2.4], [ci - 3.6, cj + 1.8, 2.2], [ci - 1.4, cj + 3.7, 2], [ci + 1.6, cj + 3.9, 1.9]], 0.75, (q) => (Math.floor((q.i + q.j) * 1.1) % 3 ? '#ded3bd' : '#bda785'));
    const [hi, hj, hz] = [ci + 3.4, cj + 2.2, 5];
    k.ell(hi, hj, hz, 1.9, 1.8, 3.9, fur);
    for (const [di, dj] of [[1, -1.2], [-1.2, 1]]) k.rod([hi + di, hj + dj, hz + 2.8], [hi + di * 1.25, hj + dj * 1.25, hz + 5.4], 0.6, '#d3c4a6', 0.15);
    for (const [di, dj] of [[1.85, 0.5], [0.6, 1.8]]) k.dot(hi + di, hj + dj, hz + 0.6, 3, 1, '#4a3a2a');
    k.dot(hi + 1.5, hj + 1.45, hz - 0.9, 2, 1, '#c97b72');
  }, 2, 1);
}

/** An ear of wheat. */
function wheatEar(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(it.a, it.b, (k) => {
    k.rod([0.4, 3.4, z + 0.3], [3.4, 1.8, z + 0.5], 0.18, '#c99a3c');
    for (let n = 0; n < 9; n++) {
      const t = n / 8;
      const [i, j] = [2.6 + t * 3, 2.2 - t * 1.6];
      k.ell(i + (n % 2 ? 0.35 : -0.35), j + (n % 2 ? 0.4 : -0.4), z + 0.7, 0.55, 0.42, 1.1, n % 3 ? '#e6b94e' : '#d3a03a');
      k.wire([i, j, z + 1], [i + 1.6, j + (n % 2 ? 0.4 : -1.3), z + 2.2], '#e2c06a', 1);
    }
  });
}

/** A millstone upside down on two beams: new grooves curve one way, old ones shine through the other way. */
function stoneBench(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [ci, cj, r] = [a / 2, b / 2, Math.min(a, b) / 2 - 0.6];
  return prop(a, b, (k) => {
    for (const j of [3, b - 5.4]) {
      k.box(0.6, j, 8, a - 1.2, 2.4, 3.6, wood(OAK, 'i'), { soft: 0.3 });
      for (const i of [2, a - 4.4]) k.box(i, j + 0.2, 0, 2.2, 2, 8, wood('#6a4a2e', 'z'));
    }
    k.tube(ci, cj, 11.6, r, 6.4, (q) => {
      if (q.f) return Math.abs(q.v - 3.2) < 1 ? IRON : grit(STONE, 0.12)(q);
      const d = Math.hypot(q.u, q.v);
      if (d < 2) return d < 1.5 ? '#3a372f' : '#75736c';
      const at = (bend: number) => {
        const t = ((Math.atan2(q.v, q.u) + (d / r) * bend) / TAU) * 12;
        return Math.abs(t - Math.round(t)) * d * 0.52;
      };
      return at(1.1) < 0.3 ? '#57554e' : at(-1.1) < 0.16 ? '#8f8d85' : grit('#aeaca3', 0.08)(q);
    });
    // the pick, and the dust it made
    for (let n = 0; n < 9; n++) k.ell(ci + 3 + (h2(n, 1) % 60) / 12, cj - 5 + (h2(n, 2) % 60) / 10, 18.1, 0.6, 0.5, 0.5, '#d3d0c6');
    k.rod([ci + 1.6, cj + 6.4, 19], [ci + 7, cj + 1, 19], 0.4, '#c99a62');
    k.rod([ci + 5.6, cj - 0.6, 19.4], [ci + 8.4, cj + 2.4, 19.4], 0.65, '#8b949a', 0.3);
  });
}

/** A table for two: a loaf with a cross cut into it, a knife, two plates, a jug. */
function breadTable(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 13;
  return prop(a, b, (k) => {
    for (const [i, j] of [[0.9, 0.9], [a - 2.5, 0.9], [0.9, b - 2.5], [a - 2.5, b - 2.5]]) k.box(i, j, 0, 1.6, 1.6, T - 2, OAK);
    k.box(0, 0, T - 2, a, b, 2, wood(PINE, 'i', 3.6), { soft: 0.3 });
    for (const [i, j] of [[4.4, b - 4], [a - 4.4, b - 4]]) {
      k.tube(i, j, T, 2.5, 0.7, (q) => (q.f || Math.hypot(q.u, q.v) > 1.7 ? '#e9e6dc' : '#cfd6d4'), { gloss: true });
    }
    k.box(a / 2 - 5, 2, T, 10, 7, 1, wood('#c99a62', 'i'), { soft: 0.2 });
    k.ell(a / 2 - 0.4, 5.4, T + 1, 3.6, 3, 6.4, (q) => {
      const [x, y] = [q.i - a / 2 + 0.4, q.j - 5.4];
      return q.z > T + 4 && (Math.abs(x) < 0.4 || Math.abs(y) < 0.4) ? '#f0d7a4' : noise(q.i, q.j, 3) > 0.62 ? '#a5622c' : '#c07c3c';
    });
    k.rod([a / 2 + 4.4, 3, T + 1.4], [a / 2 + 4.2, 6, T + 1.4], 0.22, '#c4ccd0');
    k.rod([a / 2 + 4.2, 6, T + 1.4], [a / 2 + 4, 8, T + 1.4], 0.34, '#4a2c18');
    k.turn(2.9, 3.4, [[T, 1.5], [T + 4, 1.9], [T + 8, 1.2], [T + 10, 1.5]], (q) => (Math.abs(q.z - T - 4.6) < 0.8 ? '#c9d9e0' : '#4f7f9a'), { gloss: true });
  });
}

/** What lies beside the second bed: a clean sheet, a ruler, a pencil. */
function drawKit(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(it.a, it.b, (k) => {
    k.box(0.4, 0.4, z, it.a - 0.8, it.b - 0.8, 0.4, '#fbf6e8');
    k.box(1, it.b - 2.6, z + 0.4, it.a - 2, 1, 0.5, (q) => (q.f === 0 && q.u % 0.9 < 0.25 && q.v > 0.4 ? '#6a4a20' : '#e0b660'));
    k.rod([1.4, 1.2, z + 1], [it.a - 1.8, 2.6, z + 1], 0.28, '#b03a30');
  });
}

/** The back of the waterfall: rocks to both sides, a sheet of water with the daylight in it, foam at its foot. */
function waterFall(it: IsoItem): KitSprite {
  const { a, b } = it;
  const FRAMES = 4;
  const H = 74;
  const rock = (q: Hit) => {
    const n = noise(q.i * 0.35, q.z * 0.12 + q.j * 0.3, 7);
    return n > 0.66 ? '#6d7f62' : grit(n > 0.4 ? '#6f7672' : '#5f6663', 0.12)(q);
  };
  return prop(a, b, (k, f) => {
    k.box(0, 0, 0, a, b, 2, (q) => {
      const d = noise(q.i * 0.7 + f * 0.8, q.j * 0.9, 3);
      return q.j < 6 + d * 3 ? '#eefaf8' : d > 0.6 ? '#8fc9cf' : '#5b9aa6';
    }, { gloss: true });
    k.box(5, 1, H, a - 10, 6, 8, rock, { soft: 1 });
    k.quad([5, 3.4, 2], [a - 5, 3.4, 2], [a - 5, 2.2, H + 2], [5, 2.2, H + 2], (q) => {
      const x = q.i * 0.9;
      const lane = noise(x, 0, 11);
      const run = (q.z / 26 + f / FRAMES + noise(Math.floor(x * 2.6), 2, 4) * 3) % 1;
      if (run < 0.2 + lane * 0.14) return '!#f6fffd';
      if (lane > 0.68) return '!#cdeef0';
      return q.z > 40 ? (lane > 0.4 ? '!#a4dbe2' : '!#8ccbd6') : lane > 0.4 ? '!#8fcfd9' : '!#74bac8';
    });
    // the rocks that hold it
    for (const [i, s] of [[3, 0], [a - 3.4, 1]]) for (let n = 0; n < 7; n++) k.ell(i + (h2(n, s) % 5) * 0.4 - 0.8, 3 + (h2(n, s, 2) % 4) * 0.5, 5 + n * 11.4, 3.4 + (h2(n, s, 3) % 4) * 0.3, 3, 9, rock);
    for (let n = 0; n < 16; n++) k.ell(6 + n * ((a - 12) / 15), 5.4 + (n % 3) * 0.6, 2.4, 2, 1.4, 2.4 + ((n + f) % 4) * 0.9, '#f4fdfb');
    for (let n = 0; n < 22; n++) k.dot(6 + (h2(n, 6) % 100) * ((a - 12) / 100), 7 + (h2(n, 7) % 3), 4 + ((h2(n, 8) % 14) + f * 3) % 14, 2, 2, '#ffffff');
  }, FRAMES, 7);
}

/** The bench that faces the water, so its back is to the visitor: a carved door, crossed out, and a wave. */
function waterBench(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const i of [1, a - 3]) {
      k.box(i, 0.8, 0, 2, 1.8, 9, wood('#6a4a2e', 'z'));
      k.box(i, b - 2, 0, 2, 1.6, 24, wood('#6a4a2e', 'z'), { soft: 0.2 });
    }
    k.box(0, 0, 9, a, b - 1.4, 2, wood(PINE, 'i', 2.8), { soft: 0.3 });
    k.box(0, b - 1.4, 13, a, 1, 10.4, (q) => {
      if (q.f !== 2) return wood('#8a6240', 'i')(q);
      const [x, y] = [q.u, q.v / ZS];
      const cut = '#3f2917';
      // the door and the cross over it
      if (x > 4 && x < 7.4 && y > 0.5 && y < 3.8 && (x < 4.4 || x > 7 || y > 3.4)) return cut;
      if (x > 3.2 && x < 8.2 && Math.abs(Math.abs((x - 5.7) * 0.7) - Math.abs(y - 2.1)) < 0.24) return '#c9a06a';
      // the wave
      if (x > 11 && x < a - 3 && Math.abs(y - 2.1 - Math.sin((x - 11) * 1.5) * 0.8) < 0.32) return cut;
      return wood('#9b6f45', 'i', 0)(q);
    }, { soft: 0.2 });
  });
}

/** The old millstone on its edge, on the rail; a chain is hooked into its middle. */
function rollStone(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [ci, r] = [a / 2, a / 2 - 0.4];
  return prop(a, b, (k) => {
    k.wheel('j', ci, b / 2, r * ZS + 1.4, r, b - 1, (q) => {
      if (q.f) return Math.abs(q.v - (b - 1) / 2) < 0.7 ? IRON : grit('#7c7a73', 0.12)(q);
      const d = Math.hypot(q.u, q.v);
      if (d < 1.7) return d < 1.1 ? '#2d2a26' : '#69675f';
      if (d > r - 1) return shade(STONE, 0.86);
      const t = ((Math.atan2(q.v, q.u) + (d / r) * 0.9) / TAU) * 12;
      return Math.abs(t - Math.round(t)) * d * 0.52 < 0.3 ? '#6f6d65' : noise(q.u + 40, q.v + 40, 3) > 0.7 ? '#a3a198' : grit('#979589', 0.1)(q);
    });
    k.wheel('j', ci, b - 0.2, r * ZS + 1.4, 0.8, 0.8, '#6a7278');
  });
}

/** The rail in the floor, with a wooden stop at each end. */
function stoneRail(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const j of [0.4, b - 1.4]) k.box(0, j, 0, a, 1, 1.4, (q) => (q.f === 0 ? '#8b949a' : IRON));
    for (const i of [0, a - 1.6]) k.box(i, 0, 0, 1.6, b, 4, OAK, { soft: 0.2 });
  });
}

/** A plain bed: a headboard at the wall, a pillow, a quilt of patches. */
function patchBed(it: IsoItem): KitSprite {
  const { a, b } = it;
  const own = [['#8a4a34', '#c9a25c', '#5f7d6a', '#d8cba8'], ['#3f5f86', '#8fb0c4', '#d8cba8', '#5a7f8e']][Number(it.p.v ?? 0) % 2];
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, 1.4, 19, wood(OAK, 'i'), { soft: 0.5 });
    k.box(0, b - 1.4, 0, a, 1.4, 11, wood(OAK, 'i'), { soft: 0.5 });
    k.box(0.4, 1, 3.6, a - 0.8, b - 2, 3, wood('#6a4a2e', 'j'));
    k.box(0.9, 1.4, 6.6, a - 1.8, b - 2.8, 3.4, '#e9e3d4', { soft: 0.8 });
    k.ell(a / 2, 4.4, 10.6, a / 2 - 1.8, 2.1, 2.8, '#f7f3e8');
    k.box(0.5, 8, 5, a - 1, b - 9.6, 6, (q) => {
      const [u, v] = q.f === 0 ? [q.i, q.j] : q.f === 1 ? [a + q.z / ZS, q.j] : [q.i, b + q.z / ZS];
      if (u % 3 < 0.22 || v % 3 < 0.22) return shade('#d8cba8', 0.8);
      return own[h2(Math.floor(u / 3), Math.floor(v / 3), 6) % 4];
    }, { soft: 0.9 });
  });
}

/** Light that came through the water, moving on the floor. */
function waterGlow(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k, f) => {
    k.quad([0, 0, 0.05], [a, 0, 0.05], [a, b, 0.05], [0, b, 0.05], (q) => {
      if (Math.hypot(q.u * 2 - 1, q.v * 1.1 - 0.1) > 0.94 + noise(q.u * 6, q.v * 6, 2) * 0.1) return null;
      const n = noise(q.u * 9 + Math.sin(f * 1.57) * 0.5, q.v * 12 + f * 0.4, 8);
      return Math.abs(n - 0.5) < 0.075 ? '#f4fffd' : '#8fd2dc';
    }, { alpha: 0.3 });
  }, 4, 3, false);
}

export const CHAPTER_017_PROPS: PropSet = {
  rollStone,
  stoneRail,
  patchBed,
  waterGlow,
  waterWheel,
  sluiceGate,
  toothBench,
  gearStack,
  millStones,
  flourSack,
  sackPile,
  sackScale,
  millCat,
  wheatEar,
  stoneBench,
  breadTable,
  drawKit,
  waterFall,
  waterBench,
};
