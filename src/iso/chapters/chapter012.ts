/** Props of Chapter 12, the Silent Bells: the four bells and their ropes, the foundry, the hand bells and the model of the stair. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { BELL_COLOURS, BELL_MARKS } from '../../assets/procedural/chapters/chapter012';
import { h2, shade } from '../raster';
import { ZS, noise, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, HOLE, STEEL, glint, lift, prop, type PropSet } from './kit';

const OAK = '#6f4a2e';
const IRON = '#4a535a';
const ROPE = '#cdb98c';
const SAND = '#c9a673';
const PLATE = '#26303c';

const BELLS = Object.keys(BELL_MARKS);
/** One pixel of a bell's picture, for (x, y) from 0 to 1 over the plate. */
const mark = (id: string, x: number, y: number) => (BELL_MARKS[id][Math.floor(y * 9)]?.[Math.floor(x * 9)] === '#' ? BELL_COLOURS[id] : PLATE);

/** The outline of a bell: how wide it is at a share of its height, from the crown down to the lip. */
const PROFILE: [number, number][] = [[0, 0.06], [0.02, 0.42], [0.1, 0.55], [0.35, 0.6], [0.62, 0.7], [0.84, 0.86], [1, 1]];
const wide = (t: number) => {
  const k = Math.max(1, PROFILE.findIndex(([x]) => x >= t));
  const [[t0, r0], [t1, r1]] = [PROFILE[k - 1], PROFILE[k]];
  return r0 + ((r1 - r0) * (t - t0)) / (t1 - t0);
};

/** A bronze bell hanging from (i, j, z), `r` wide at the lip and `h` px high, swung by `turn` round the i axis. */
function bell(k: Kit, i: number, j: number, z: number, r: number, h: number, turn: number, seed: number) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const at = (x: number, y: number, d: number): V3 => [i + x, j + y * c + (d / ZS) * s, z - d * c + y * ZS * s];
  k.skin(44, 26, (u, v) => {
    const w = r * wide(v);
    return at(Math.cos(u * Math.PI * 2) * w, Math.sin(u * Math.PI * 2) * w, v * h);
  }, (q) => {
    if (Math.abs(q.v - 0.14) < 0.02 || Math.abs(q.v - 0.78) < 0.018 || q.v > 0.97) return '#8a6226';
    return noise(q.u * 22, q.v * 9, seed) > 0.66 ? '#8f9a63' : shade('#c1903f', 0.92 + noise(q.u * 9, q.v * 5, seed + 3) * 0.16);
  }, { gloss: true });
  return at;
}

/** A bell of the tower in its oak frame. `r`: its place in the order of weight (0 is the heaviest), `mute`: no clapper and no rope. */
function towerBell(it: IsoItem): KitSprite {
  const { a, b } = it;
  const rank = Number(it.p.r ?? 0);
  const [m, n] = [a / 2 - 0.6, b / 2];
  const [r, h] = [8.2 - rank * 1.35, 31 - rank * 4.6];
  const id = String(it.p.v);
  return prop(a, b, (k, f) => {
    for (const i of [0.2, a - 1.8]) {
      k.box(i, 0, 0, 1.6, b, 3, wood(OAK, 'j', 3), { soft: 0.3 });
      for (const j of [1.6, b - 1.6]) k.rod([i + 0.8, j, 2], [i + 0.8, n, 50], 0.75, wood(OAK, 'z', 3));
      k.box(i, n - 2, 48, 1.6, 4, 4, IRON, { soft: 0.4 });
    }
    k.rod([0.8, n, 51], [a - 0.8, n, 51], 0.5, STEEL, 0.5, { gloss: true });
    k.box(2.6, n - 1.4, 47.5, a - 6, 2.8, 6, wood('#7d5636', 'i', 3), { soft: 0.4 });
    // the wheel the rope runs on
    k.wheel('i', a - 3.6, n, 50.5, 5, 0.8, (q) => (q.f || Math.hypot(q.u, q.v) > 4.1 || Math.min(Math.abs(q.u), Math.abs(q.v)) < 0.35 ? OAK : null));
    const turn = it.p.on ? (f ? 0.42 : -0.42) : 0;
    const at = bell(k, m, n, 47, r, h, turn, rank + 5);
    if (!it.p.mute) {
      const [ci, cj, cz] = at(0, 0, h + 1.5);
      k.ell(ci, cj, cz, 1.3, 1.3, 3.2, IRON, { gloss: true });
      k.rod([a - 3.2, n + 4.8, 46], [a - 3.2, n + 5.4, 0], 0.32, ROPE);
    } else {
      // a rag is tied round the crown so that nobody takes it for a sounding bell
      k.tube(m, n, 40, r * 0.62, 2.4, '#b8433a');
      k.skin(4, 6, (u, v) => [m + r * 0.5 + u * 1.6, n + r * 0.46 + v * 0.6, 41 - v * 11], '#a83a32');
    }
    // its picture on an iron plate at the foot of the frame
    k.box(0.4, b - 1.6, 5, a - 0.8, 1, 3, wood(OAK, 'i', 3));
    k.box(m - 4.2, b - 0.7, 0.6, 8.4, 0.7, 15.6, (q) => (q.f === 2 && q.u > 0.6 && q.u < 7.8 && q.v > 1.2 && q.v < 14.4 ? mark(id, (q.u - 0.6) / 7.2, 1 - (q.v - 1.2) / 13.2) : '#5a666f'));
  }, it.p.on ? 2 : 1, 1.8);
}

/** Four ropes that come down through a beam, each with its bell's picture and a woolly grip. `mute`: the bell whose rope hangs loose. */
function bellRopes(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = b / 2;
  return prop(a, b, (k, f) => {
    for (const i of [0, a - 2]) {
      k.box(i - 0.4, n - 3.4, 0, 2.8, 6.8, 2.4, wood(OAK, 'j', 3), { soft: 0.3 });
      k.box(i, n - 1, 0, 2, 2, 50, wood(OAK, 'z', 3), { soft: 0.3 });
    }
    k.box(-0.8, n - 1.4, 46, a + 1.6, 2.8, 16, (q) => {
      if (q.f !== 2) return wood('#7d5636', 'i', 3)(q);
      const w = a / 4;
      const x = (q.u - 0.8) / w;
      const [s, t] = [x - Math.floor(x), (q.v - 1.6) / 12.8];
      return x >= 0 && x < 4 && s > 0.17 && s < 0.83 && t > 0 && t < 1 ? mark(BELLS[Math.floor(x)], (s - 0.17) / 0.66, 1 - t) : wood('#7d5636', 'i', 3)(q);
    });
    BELLS.forEach((id, x) => {
      const i = (a / 4) * (x + 0.5);
      const loose = it.p.mute === id;
      const up = it.p.on ? ((x + f) % 2 ? 5 : -4) : loose ? -9 : 0;
      k.rod([i, n + 1.9, 62], [i, n + 1.9, 72], 0.34, ROPE);
      if (loose) k.path([[i, n + 1.9, 46], [i + 0.9, n + 2.4, 38], [i - 0.8, n + 2.2, 30], [i + 0.4, n + 2.2, 24], [i, n + 2.2, 12]], 0.34, ROPE);
      else k.rod([i, n + 1.9, 46], [i, n + 2.2, 12 + up], 0.34, ROPE);
      // the grip: stripes of wool in the colour of the picture
      k.tube(i, n + 2.1, 20 + up, 1.05, 13, (q: Hit) => (Math.floor((q.z - up) / 2.2) % 2 ? '#efe6cc' : BELL_COLOURS[id]));
      k.path([[i, n + 2.2, 12 + up], [i + 1.1, n + 2.6, 7 + up / 2], [i, n + 3, 4 + up / 2], [i - 1.1, n + 2.6, 7 + up / 2], [i, n + 2.2, 11 + up]], 0.32, ROPE);
      if (loose) k.path([[i, n + 2.8, 2], [i + 1.8, n + 3.4, 0.8], [i, n + 4.4, 0.8], [i - 1.8, n + 3.4, 0.8], [i, n + 2.6, 0.8]], 0.34, ROPE);
    });
  }, it.p.on ? 2 : 1, 1.8);
}

/** A box of casting sand. `ring`: the iron ring of the clapper sticks out of it, `dent`: its shape stayed in the sand. */
function sandBox(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  return prop(a, b, (k, f) => {
    k.box(0, 0, 0, a, b, 11, (q) => (q.f === 0 && q.u > 0.9 && q.u < a - 0.9 && q.v > 0.9 && q.v < b - 0.9 ? null : wood('#80583a', q.f === 1 ? 'j' : 'i', 5)(q)), { soft: 0.3 });
    k.box(0.9, 0.9, 1, a - 1.8, b - 1.8, 8.6, (q) => {
      const dent = it.p.dent && (Math.abs(q.j - n) < 0.6 ? Math.abs(q.i - m) < 3 : Math.hypot(q.i - m - 2.6, q.j - n) < 1.3);
      return dent ? '#8a6a42' : shade(SAND, 0.93 + noise(q.i * 2.6, q.j * 2.6, Number(it.p.v ?? 7)) * 0.14);
    });
    for (const i of [0.3, a - 1.5]) k.box(i, b - 0.2, 3, 1.2, 0.6, 5, IRON, { soft: 0.2 });
    if (!it.p.ring) return;
    k.ell(m, n, 9.4, 2.2, 1.8, 1.8, SAND);
    const ring: V3[] = [];
    for (let t = 0; t <= 14; t++) ring.push([m + Math.sin((t / 14) * Math.PI * 2) * 1.9, n - Math.sin((t / 14) * Math.PI * 2) * 0.5, 15.4 - Math.cos((t / 14) * Math.PI * 2) * 4.6]);
    k.path(ring, 0.46, '#8b949a');
    k.rod([m, n, 8], [m, n, 11.4], 0.8, IRON);
    if (f) glint(k, m + 1.2, n, 19);
  }, it.p.ring ? 2 : 1, 1.4);
}

/** The clay core of a bell on its brick ring, with the board that gives it its shape. */
function mouldCore(it: IsoItem): KitSprite {
  const [m, n] = [it.a / 2, it.b / 2];
  return prop(it.a, it.b, (k) => {
    k.tube(m, n, 0, 6.6, 5, (q) => ((q.v * 2) % 1 < 0.12 || (q.u * 16 + (Math.floor(q.v * 2) % 2) * 0.5) % 1 < 0.1 ? '#6b4a3c' : '#9c5f48'));
    k.turn(m, n, [...PROFILE].reverse().map(([t, r]): [number, number] => [5 + (1 - t) * 26, r * 5.4]), (q) => shade('#b98a68', 0.9 + noise(q.u * 26, q.v * 8, 4) * 0.18), { nu: 48 });
    k.tube(m, n, 30, 0.5, 14, IRON);
    // the strickle board turns round the rod
    k.rod([m, n, 41], [m + 6.6, n - 1, 41], 0.5, wood(OAK, 'i', 3));
    k.box(m + 5, n - 1.6, 5, 1.8, 0.8, 37, (q) => (q.f === 2 && q.u < 1.2 - (q.v / 37) * 0.9 ? null : wood('#8f6a42', 'z', 2)(q)));
  });
}

/** A brick furnace with a cold mouth, a chimney and a drop of bronze on its spout. */
function castFurnace(it: IsoItem): KitSprite {
  const { a, b } = it;
  const brick = (q: Hit) => {
    const row = Math.floor(q.v / 3.4);
    const x = (q.u + (row % 2) * 1.7) % 3.4;
    return q.f && (q.v % 3.4 < 0.7 || x < 0.28) ? '#6a4538' : shade('#a4604a', 0.86 + (h2(row, Math.floor((q.u + (row % 2) * 1.7) / 3.4), 3) % 5) * 0.06);
  };
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 32, (q) => {
      if (q.f === 0) return shade('#8f5642', 0.9 + noise(q.i, q.j, 2) * 0.16);
      if (q.f === 2) {
        const [x, y] = [q.u - a / 2, (q.v - 14) / ZS];
        const d = y > 0 ? Math.hypot(x, y) : Math.abs(x);
        if (q.v > 7 && d < 4) return null;
        if (q.v > 6 && d < 5.2) return '#5a5148';
      }
      return brick(q);
    }, { soft: 0.4 });
    k.box(3, 3, 7, a - 6, b - 4, 22, (q) => (q.f === 2 ? (q.v < 3 ? '#4a3a34' : '#1a1412') : null));
    k.box(a / 2 - 3, b - 4, 7, 6, 2, 2.4, (q) => (h2(Math.floor(q.i), Math.floor(q.j), 2) % 3 ? '#3a312c' : '#6b5a50'));
    k.box(-0.4, -0.4, 32, a + 0.8, b + 0.8, 2.4, '#6f6a60', { soft: 0.5 });
    k.box(3, 2, 34, 9, 8, 36, brick, { soft: 0.3 });
    k.box(2.4, 1.4, 70, 10.2, 9.2, 2.6, '#6f6a60', { soft: 0.4 });
    // the spout, the frozen drop
    k.box(a / 2 - 1.2, b - 0.4, 6, 2.4, 2.2, 1.6, IRON, { soft: 0.3 });
    k.ell(a / 2, b + 1.6, 4.4, 0.8, 0.8, 2.6, '#d0a24a', { gloss: true });
  });
}

/** A hand bell: a small brass bell with a wooden handle, standing on its lip. */
function small(k: Kit, i: number, j: number, z: number, r: number) {
  k.turn(i, j, [[z, r], [z + r * 0.7, r * 0.82], [z + r * 1.9, r * 0.62], [z + r * 2.7, r * 0.5], [z + r * 3, 0.2]], BRASS, { gloss: true });
  k.turn(i, j, [[z + r * 2.9, r * 0.22], [z + r * 4, r * 0.34], [z + r * 5.4, r * 0.26], [z + r * 6, r * 0.4], [z + r * 6.4, 0.1]], '#5a3421', { gloss: true });
}

/** A narrow table with a row of hand bells, from big to small. */
function handbells(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const [i, j] of [[0.6, 0.6], [a - 1.8, 0.6], [0.6, b - 1.8], [a - 1.8, b - 1.8]]) k.box(i, j, 0, 1.2, 1.2, 13, OAK);
    k.box(0, 0, 13, a, b, 2, (q) => (q.f ? '#6d4a2d' : wood('#8a6440', 'i', 4)(q)), { soft: 0.5, gloss: true });
    k.box(1.4, 1.4, 15, a - 2.8, b - 2.8, 0.4, '#5c2f3a');
    [1.7, 1.45, 1.2, 1, 0.8].forEach((r, n) => small(k, 2.9 + n * 3.1, b / 2, 15.4, r));
  });
}

/** One hand bell on its own, on a table. */
const handbell = (it: IsoItem): KitSprite => prop(it.a, it.b, (k) => small(k, it.a / 2, it.b / 2, lift(it), 1.7));

/** Boxes for short ringers to stand on, each lower than the one before. */
function stepBoxes(it: IsoItem): KitSprite {
  const { b } = it;
  return prop(it.a, b, (k) => {
    [[0, 7, 13], [7.4, 5.6, 9], [13.4, 4.6, 5.5]].forEach(([i, w, h], n) => {
      k.box(i, 0.4 + n * 0.5, 0, w, b - 0.8 - n, h, (q) => {
        // two small feet, worn into the lowest one
        if (q.f === 0 && n === 2) return Math.hypot((q.u - 1.4) / 0.55, (q.v - 3) / 1.2) < 1 || Math.hypot((q.u - 3.1) / 0.55, (q.v - 3) / 1.2) < 1 ? '#5a4028' : '#a67c50';
        if (q.f === 2 && Math.hypot(q.u - w / 2, (q.v - h * 0.6) / ZS) < 0.8) return HOLE;
        return wood(['#8a6440', '#7d5636', '#a67c50'][n], q.f === 1 ? 'j' : 'i', 3)(q);
      }, { soft: 0.3 });
    });
  });
}

/** A nest of twigs on the end of a beam, a jackdaw beside it and one black feather. */
function birdNest(it: IsoItem): KitSprite {
  const [m, n] = [it.a / 2, it.b / 2];
  return prop(it.a, it.b, (k, f) => {
    k.box(m - 4.4, n - 4.4, 0, 8.8, 8.8, 5, '#8c8778', { soft: 0.5 });
    k.box(m - 3, n - 3, 5, 6, 6, 15, wood(OAK, 'z', 3), { soft: 0.4 });
    k.box(m - 5.4, n - 4, 20, 10.8, 8, 5, wood('#7d5636', 'i', 3), { soft: 0.4 });
    k.turn(m - 0.8, n, [[25, 2.4], [27, 3.7], [30.4, 4]], (q) => shade('#8f7448', (Math.floor(q.u * 40 + q.v * 9) % 3 ? 1 : 0.72)), { nu: 40 });
    k.tube(m - 0.8, n, 28.4, 3.2, 0.6, '#5a4628');
    for (let t = 0; t < 26; t++) {
      const an = t * 0.76;
      const r = 3.3 + (h2(t, 3) % 8) / 10;
      const at = (d: number, z: number): V3 => [m - 0.8 + Math.cos(an + d) * r, n + Math.sin(an + d) * r, z];
      k.rod(at(0, 26 + (h2(t, 1) % 5)), at(0.8, 27 + (h2(t, 2) % 6)), 0.2, ['#a58a58', '#6f5834', '#8f7448'][t % 3]);
    }
    // the jackdaw: a grey neck and a pale eye
    const [i, j] = [m + 3.6, n + 0.6];
    k.ell(i, j, 31, 1.4, 2.4, 3.6, '#22262e', { gloss: true });
    k.rod([i, j - 1.8, 30.4], [i, j - 4, 29], 0.7, '#191c22', 0.4);
    k.ell(i, j + 1.9, 35, 1.1, 1.2, 2.6, '#6f7885');
    k.ell(i, j + 2.3, 36.6, 1, 1.1, 2.2, '#22262e');
    k.rod([i + (f ? 0.7 : 0), j + 3, 36.4], [i + (f ? 1.6 : 0.2), j + 4.4, 35.8], 0.34, '#101216', 0.1);
    k.dot(i + 0.7, j + 3, 37.4, 1, 1, '#e8f0f4');
    // the feather on the edge of the beam
    k.rod([m - 4.6, n + 3.8, 25.6], [m - 2, n + 4.6, 30], 0.5, '#15181e', 0.16);
    k.rod([m - 4.9, n + 3.7, 25.1], [m - 4.4, n + 3.9, 26], 0.14, '#d8d2c0');
  }, 2, 0.6);
}

/** A winding stair of matchsticks on a small stand. */
function stairModel(it: IsoItem): KitSprite {
  const [m, n] = [it.a / 2, it.b / 2];
  const MATCH = '#e0c08a';
  return prop(it.a, it.b, (k) => {
    for (const [i, j] of [[1.4, 1.4], [it.a - 2.6, 1.4], [1.4, it.b - 2.6], [it.a - 2.6, it.b - 2.6]]) k.box(i, j, 0, 1.2, 1.2, 14, OAK);
    k.box(0.6, 0.6, 14, it.a - 1.2, it.b - 1.2, 2, wood('#8a6440', 'i', 4), { soft: 0.5, gloss: true });
    k.tube(m, n, 16, 4.9, 1, '#3b4a63');
    k.tube(m, n, 17, 0.4, 42, MATCH);
    let last: V3 | null = null;
    for (let t = 0; t < 22; t++) {
      const an = t * 0.5 - 0.8;
      const z = 18 + t * 1.75;
      const end: V3 = [m + Math.cos(an) * 4.2, n + Math.sin(an) * 4.2, z];
      k.skin(3, 5, (u, v) => [m + Math.cos(an + (u - 0.5) * 0.5) * (0.4 + v * 3.8), n + Math.sin(an + (u - 0.5) * 0.5) * (0.4 + v * 3.8), z], t % 2 ? MATCH : shade(MATCH, 0.86));
      k.rod(end, [end[0], end[1], z + 6], 0.13, shade(MATCH, 0.8));
      const top: V3 = [end[0], end[1], z + 6];
      k.dot(top[0], top[1], top[2], 1, 1, '#b8433a');
      if (last) k.rod(last, top, 0.16, MATCH);
      last = top;
    }
  });
}

export const CHAPTER_012_PROPS: PropSet = { towerBell, bellRopes, sandBox, mouldCore, castFurnace, handbells, handbell, stepBoxes, birdNest, stairModel };
