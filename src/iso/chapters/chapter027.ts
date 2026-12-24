/** Props of Chapter 27, The Wanted Shadow: five ordinary things on turntables, a show lamp, glass cases, a cat without a shadow, sheets over nobody knows what, puppets, a letter on a stick. */
import { inShadow, type Shape } from '../../../shared/content/chapters/chapter-027/shapes';
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, grit, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, HOLE, STEEL, prop, type PropSet } from './kit';

const OAK = '#8f6a40';
const OAK_DARK = '#5f4428';
const PAPER = '#f6eed8';
const INK = '#2f2620';
const RED = '#c8463c';
const VELVET = '#8a2f42';
const SHADOW = '#2a2436';
const SHEET = '#ece6d8';
const TAU = Math.PI * 2;

const leg = (k: Kit, i: number, j: number, h: number, c = OAK_DARK) => k.turn(i, j, [[0, 0.7], [h * 0.3, 0.9], [h * 0.8, 0.7], [h, 1.1]], c);
/** An envelope with a flame on it. */
const envelope = (q: Hit) => (Math.hypot((q.u - 0.5) * 2.4, (q.v - 0.5) * 1.9) < 0.3 ? '!#ff9a3c' : q.u < 0.04 || q.u > 0.96 || q.v < 0.05 || Math.abs(q.v - 0.96 + Math.min(q.u, 1 - q.u) * 0.8) < 0.04 ? '#cbbd98' : PAPER);

/** The table of the shadows: spoons, a glove, an umbrella, a comb and a walking stick round a cushion, each on its own turntable. */
function shadowTable(it: IsoItem): KitSprite {
  const { a, b } = it;
  const Z = 15;
  // turned the right way, every thing shows another side of itself
  const t = it.p.turned ? 0.9 : 0;
  const [c, s] = [Math.cos(t), Math.sin(t)];
  return prop(a, b, (k) => {
    for (const i of [2, a - 2]) for (const j of [2, b - 2]) leg(k, i, j, Z - 2.4);
    k.box(0, 0, Z - 2.6, a, b, 2.6, (q) => (q.f ? wood(OAK, 'i')(q) : q.u < 1 || q.v < 1 || q.u > a - 1 || q.v > b - 1 ? OAK : grit('#3f5a50', 0.06, 2)(q)), { soft: 0.5 });
    const plate = (i: number, j: number) => {
      k.tube(i, j, Z, 3.3, 1.4, (q) => (q.f ? BRASS : Math.hypot(q.u - i, q.v - j) > 2.9 ? BRASS : '#e8d8b0'), { gloss: true });
      // the mark on the rim that says how far it is turned
      k.dot(i + 2.6 * Math.cos(t + 0.8), j + 2.6 * Math.sin(t + 0.8), Z + 1.8, 2, 2, RED);
    };
    // a point beside the middle of a turntable
    const at = (i: number, j: number, x: number, y: number, z: number): V3 => [i + x * c - y * s, j + x * s + y * c, Z + 1.4 + z];
    plate(7, 5); plate(20, 5); plate(33, 5); plate(7, 13); plate(33, 13);
    // two spoons, standing on their handles
    for (const e of [-1, 1]) {
      k.rod(at(7, 5, e * 1.1, 0, 0), at(7, 5, e * 1.5, 0, 14), 0.3, '#c9d0d6');
      k.ell(...at(7, 5, e * 1.6, 0, 17.6), 1.25, 1.1, 4.4, '#dfe5ea', { gloss: true });
    }
    // an umbrella, half open
    k.rod(at(20, 5, 0, 0, 0), at(20, 5, 0, 0, 25), 0.32, OAK_DARK);
    k.skin(24, 3, (u, v): V3 => { const w = u * TAU; const r = 0.3 + v * (4.1 + (Math.cos(w * 6) > 0 ? 0.3 : -0.2)); return at(20, 5, Math.cos(w) * r, Math.sin(w) * r, 24 - v * v * 12); }, (q) => (Math.floor(q.u * 6 + 0.01) % 2 ? '#3f6f9a' : '#e6dcc0'));
    // a walking stick with a round handle
    k.path([at(33, 5, 0, 0, 0), at(33, 5, 0, 0, 18), at(33, 5, 0.8, 0, 22.4), at(33, 5, 2.4, 0, 23), at(33, 5, 3.2, 0, 19.4)], 0.5, '#6a4226');
    k.ell(...at(33, 5, 3.2, 0, 19), 0.8, 0.8, 1.6, BRASS);
    // a glove that waves
    k.tube(7, 13, Z + 1.4, 1.5, 4, '#a8442f');
    k.ell(...at(7, 13, 0, 0, 7), 2, 1.1, 4.2, '#c8553a', { yaw: t });
    for (let f = 0; f < 4; f++) k.rod(at(7, 13, -1.4 + f * 0.95, 0, 9), at(7, 13, -2 + f * 1.3, 0, 15 - Math.abs(f - 1.4) * 1.2), 0.5, '#c8553a');
    k.rod(at(7, 13, 1.4, 0, 6), at(7, 13, 3, 0, 9), 0.5, '#c8553a');
    // the cushion of the belly
    k.ell(20, 12.4, Z + 2.4, 5, 3.6, 3.6, (q) => (Math.abs(q.z - Z - 2.4) < 0.5 ? BRASS : VELVET));
    for (const [i, j] of [[15.4, 12.4], [24.6, 12.4]]) k.ell(i, j, Z + 2.4, 0.7, 0.7, 1.4, BRASS);
    // a comb on its back, teeth up
    k.rod(at(33, 13, -2.6, 0, 1), at(33, 13, 2.6, 0, 1), 0.7, '#d8a040');
    for (let f = 0; f < 8; f++) k.wire(at(33, 13, -2.4 + f * 0.68, 0, 1.6), at(33, 13, -2.4 + f * 0.68, 0, f && f < 7 ? 8 : 9.4), '#e8b854', 2);
  });
}

/** The lamp that throws the shadows. `cap`: the brass cap with the pinhole is on it; before that its light goes everywhere. */
function showLamp(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2 + 1];
  const Z = 34;
  const cap = !!it.p.cap;
  return prop(a, b, (k, f) => {
    for (const t of [0.4, 2.5, 4.6]) k.rod([m + Math.cos(t) * 4.8, n + Math.sin(t) * 4.8, 0.6], [m, n, 13], 0.5, '#3f4248');
    k.tube(m, n, 11, 0.8, Z - 15, STEEL, { gloss: true });
    k.box(m - 1, n - 1.6, Z - 6, 2, 3.2, 3, '#3f4248');
    // the bare bulb looks out at the front, over the rim
    if (!cap) {
      k.ell(m, n - 5.4, Z + 1, 1.9, 1.9, 4.6, '!#fff2c0');
      for (let c = 0; c < 7; c++) {
        const t = Math.PI * (0.06 + c * 0.15) + f * 0.12;
        k.wire([m + Math.cos(t) * 3, n - 5.4 - Math.cos(t) * 1.4, Z + 1 + Math.sin(t) * 9], [m + Math.cos(t) * 5, n - 5.4 - Math.cos(t) * 2.4, Z + 1 + Math.sin(t) * 15], '!#ffe27a', 2);
      }
    } else {
      k.wheel('j', m, n - 7, Z, 1.6, 2, BRASS, { gloss: true });
      k.wheel('j', m, n - 5.4, Z, 2.7, 2.2, BRASS, { gloss: true });
      k.ell(m, n - 7.6, Z, 0.5, 0.4, 1.2, '!#fff6d0');
      // a thread of light
      k.wire([m, n - 7.8, Z], [m, n - 13, Z], '!#ffeeb0', 2, { alpha: 0.7 });
    }
    k.wheel('j', m, n - 3.6, Z, 3.7, 7.6, (q) => {
      if (q.f) return q.v < 0.8 || q.v > 6.8 ? '#6a6e74' : '#4a4e56';
      const d = Math.hypot(q.u, q.v);
      return d > 3.1 ? '#6a6e74' : Math.abs(q.v) < 1.7 && Math.floor(q.u * 1.6 + 20) % 2 ? '!#ffd27a' : '#3a3d44';
    }, { gloss: true });
    k.rod([m, n + 4, Z + 5], [m, n + 4, Z + 11], 0.36, STEEL);
    // the note on its foot
    k.wire([m + 0.8, n + 0.8, 17], [m + 2, n + 2.4, 13], '#d8c08a', 1);
    k.quad([m + 0.4, n + 4, 5], [m + 4, n + 1.4, 5], [m + 4, n + 1.4, 13], [m + 0.4, n + 4, 13], (q) => (q.v > 0.2 && q.v < 0.8 && (q.v * 5) % 1 < 0.4 && q.u > 0.15 && q.u < 0.85 ? '#8a7a5e' : '#fff2b8'));
  }, cap ? 1 : 2, 2.4);
}

/** The bench for visitors and their shadows: velvet, buttons, a small brass sign. */
function museumBench(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const j of [2.4, b - 2.4]) for (const i of [2, a - 2]) leg(k, i, j, 9);
    k.box(0.4, 0.4, 9, a - 0.8, b - 0.8, 2, wood(OAK_DARK, 'j'), { soft: 0.3 });
    k.box(0.2, 0.2, 11, a - 0.4, b - 0.4, 4.4, (q) => {
      if (q.f) return q.v < 0.7 ? BRASS : VELVET;
      const [u, v] = [(q.u - 0.8) % 5 - 2.5, (q.v + 0.4) % 5.4 - 2.7];
      const d = Math.hypot(u, v);
      return d < 0.55 ? '#5a1c2a' : d < 1.1 ? '#a24256' : VELVET;
    }, { soft: 1.3 });
    // the sign, and a ticket somebody sat on
    k.box(a - 0.6, b / 2 - 2.6, 9.4, 0.5, 5.2, 3.2, (q) => (q.f === 1 && q.u > 0.8 && q.u < 4.4 && q.v > 0.8 && q.v < 2.2 && Math.floor(q.u * 3) % 3 ? '#7a5c20' : BRASS));
    k.box(3.4, 6, 15.4, 4.4, 2.4, 0.4, (q) => (q.f ? '#c8a868' : q.u < 1 ? RED : '#f0dca8'));
  });
}

/** A glass case with something ordinary in it. `what`: clock or teapot. */
function museumCase(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const Z = 18;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 2, '#6a4630', { soft: 0.3 });
    k.box(1, 1, 2, a - 2, b - 2, Z - 4, (q) => (q.f && (q.u < 1.4 || q.u > a - 3.4 || q.v < 1.8 || q.v > Z - 6) ? '#d9cbaa' : q.f ? '#e9dfc4' : '#d9cbaa'), { soft: 0.3 });
    k.box(0, 0, Z - 2, a, b, 2, '#6a4630', { soft: 0.3 });
    // an empty brass sign: the thing needs no other word
    k.box(m - 2.6, b - 0.9, 8, 5.2, 0.4, 3.4, BRASS);
    k.ell(m, n, Z + 0.4, 5, 5, 1.4, VELVET);
    if (it.p.what === 'clock') {
      const z = Z + 9;
      for (const e of [-1, 1]) {
        k.rod([m + e * 2, n - e * 2 + 0.4, Z + 1], [m + e * 1.2, n - e * 1.2 + 0.4, z - 5], 0.4, STEEL);
        k.ell(m + e * 2, n - e * 2, z + 9, 1.8, 1.8, 3, BRASS, { gloss: true });
      }
      k.rod([m, n, z + 8], [m, n, z + 14], 0.36, STEEL);
      k.ell(m, n, z, 3.4, 3.4, 8, (q) => {
        const [x, y] = [(q.i - m - (q.j - n)) / 1.42, (q.z - z) / ZS];
        const d = Math.hypot(x, y);
        if (q.i - m + (q.j - n) < 1.4 || d > 2.9) return '#c8463c';
        const hand = (Math.abs(x) < 0.3 && y > 0 && y < 2) || (Math.abs(y - x * 0.6) < 0.3 && x > 0 && x < 1.6);
        return hand ? INK : d > 2.3 && Math.floor((Math.atan2(y, x) / TAU + 1) * 24) % 2 ? '#8a8272' : '#fbf5e4';
      });
    } else {
      const z = Z + 7;
      k.path([[m + 3, n - 3, z - 1.6], [m + 4.4, n - 4.4, z + 1.6], [m + 5.2, n - 5.2, z + 6]], 0.7, '#8fb0c4');
      k.path([[m - 2.4, n + 2.4, z + 4], [m - 4.6, n + 4.6, z + 3.4], [m - 4.4, n + 4.4, z - 2.4], [m - 2.6, n + 2.6, z - 3]], 0.44, '#8fb0c4');
      k.turn(m, n, [[z - 6, 2.4], [z - 3, 4], [z + 1, 4.1], [z + 5, 2.6], [z + 6, 2.2]], (q) => (q.z > z - 2.4 && q.z < z - 0.8 ? '#f6eed8' : '#8fb0c4'), { gloss: true });
      k.ell(m, n, z + 6.4, 2.2, 2.2, 1.6, '#a8c4d4', { gloss: true });
      k.ell(m, n, z + 9.2, 0.7, 0.7, 1.7, RED);
    }
    k.box(0.8, 0.8, Z, a - 1.6, b - 1.6, 27, (q) => (q.f && (q.u < 0.5 || q.v < 0.8 || q.u > a - 2.1 || q.v > 26) ? '#cfe4ea' : !q.f && (q.u < 0.6 || q.v < 0.6 || q.u > a - 2.2 || q.v > b - 2.2) ? '#cfe4ea' : '#dff0f4'), { alpha: 0.24 });
  });
}

/** The ticket desk: the thick file, a roll of tickets, a bell and a small sign. It looks at +j. */
function ticketDesk(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(1, 1, 0, a - 2, b - 2, 14, (q) => (q.f && (q.v < 1.4 || q.v > 12.6 || (q.u % (q.f === 2 ? 10 : 13)) < 1) ? OAK_DARK : wood('#7a4f30', q.f === 2 ? 'i' : 'j')(q)), { soft: 0.3 });
    k.box(0, 0, 14, a, b, 2.4, wood('#9c6c40', 'i', 5), { soft: 0.5 });
    // the file: too many papers for one shadow
    k.box(9, 3, 16.4, 12, 8.6, 1, '#b8894a', { soft: 0.2 });
    for (let p = 0; p < 4; p++) k.box(9.4 + (h2(p, 3) % 5) * 0.12, 3.2 + (h2(p, 8) % 5) * 0.14, 17.4 + p * 1.3, 11, 7.8, 1.3, (q) => (q.f ? (Math.floor(q.v * 3) % 2 ? '#d8ccb0' : PAPER) : PAPER));
    k.box(9, 3, 22.6, 12, 8.6, 1, (q) => {
      const [x, y] = [q.u - 6, q.v - 4.3];
      return !q.f && (((x + 0.6) / 2.4) ** 2 + (y / 1.4) ** 2 < 1 || Math.hypot(x - 2.2, y + 1) < 1.1) ? SHADOW : '#c99a58';
    }, { soft: 0.2 });
    k.path([[8.8, 7.4, 23], [9.4, 7.4, 23.9], [21, 7.4, 23.9], [21.4, 7.4, 17]], 0.26, RED);
    // a roll of tickets with its tail over the edge
    k.wheel('j', 26.6, 6, 19.6, 1.9, 3, (q) => (q.f ? '#f0b8a0' : Math.floor(Math.hypot(q.u, q.v) * 3) % 2 ? '#f0b8a0' : '#d8927a'));
    k.quad([25.4, 7.6, 16.8], [28, 7.6, 16.8], [28, b + 0.1, 16.8], [25.4, b + 0.1, 16.8], (q) => ((q.v * 4) % 1 < 0.14 ? '#d8927a' : '#f0b8a0'));
    k.quad([25.4, b + 0.2, 9], [28, b + 0.2, 9], [28, b + 0.2, 16.8], [25.4, b + 0.2, 16.8], (q) => ((q.v * 3) % 1 < 0.14 ? '#d8927a' : '#f0b8a0'));
    // a bell and the sign
    k.turn(4.4, 4, [[16.4, 2], [17.4, 2], [18, 1.8], [20, 1], [20.6, 0.3]], BRASS, { gloss: true });
    k.quad([2, b - 3, 16.6], [7.6, b - 3, 16.6], [7.6, b - 4.6, 23], [2, b - 4.6, 23], (q) => (q.v > 0.2 && q.v < 0.84 && (q.v * 3.2) % 1 < 0.5 && q.u > 0.12 && q.u < 0.88 ? '#6a5a44' : PAPER));
  });
}

/** The desk of the guard: his open book, his cap, and cold tea with a warm shadow. It looks at +j. */
function guardDesk(it: IsoItem): KitSprite {
  const { a, b } = it;
  const Z = 16;
  return prop(a, b, (k, f) => {
    for (const i of [1, a - 9]) k.box(i, 1.4, 0, 8, b - 2.8, Z - 2, (q) => (q.f === 2 && (q.v % 4.6 < 0.7 || q.u < 0.6 || q.u > 7.4) ? shade(OAK, 0.6) : q.f === 2 && Math.abs(q.u - 4) < 0.7 && q.v % 4.6 > 2 && q.v % 4.6 < 3.2 ? BRASS : wood(OAK, 'i', 5)(q)), { soft: 0.4 });
    k.box(0, 0, Z - 2, a, b, 2, (q) => {
      if (q.f) return wood('#a57c4c', 'i')(q);
      // on the wood lies the shadow of the glass, and it steams
      const [x, y] = [q.u - 24.6, q.v - 9.6];
      if ((x / 1.3) ** 2 + ((y - 0.4) / 1.6) ** 2 < 1 || [0, 1].some((c) => y < -1 && y > -5 && Math.abs(x - 0.8 + c * 1.6 - Math.sin(y * 1.9 + c * 2 + f * 2.1) * 0.5) < 0.32)) return '#4a3a34';
      return wood('#b58a56', 'i', 4)(q);
    }, { soft: 0.4 });
    // the open book: two pages, lines, a ribbon
    const page = (q: Hit) => (q.f ? '#e0d4b8' : q.u > 0.8 && q.u < 5.2 && (q.v * 1.1) % 1 < 0.36 && q.v > 0.8 && q.v < 6.6 ? '#7a6a8a' : PAPER);
    k.box(6.6, 2.8, Z, 13, 8, 0.8, '#3a4a6a', { soft: 0.2 });
    for (const i of [7, 13.2]) k.box(i, 3.2, Z + 0.8, 6, 7.2, 1.6, page, { soft: 0.3 });
    k.quad([12.9, 3.2, Z + 2.6], [13.4, 3.2, Z + 2.6], [13.8, 12.4, Z + 2.2], [13.3, 12.4, Z + 2.2], RED);
    // the tea glass: no steam at all
    k.tube(24.6, 5, Z, 2.2, 0.8, '#f0e8d8');
    k.turn(24.6, 5, [[Z + 0.8, 1], [Z + 3, 1.3], [Z + 5, 0.9], [Z + 9, 1.5]], (q) => (q.v > 0.84 ? '#e8d8c8' : '#b8542a'), { gloss: true });
    // the cap of the guard
    k.tube(3.4, 6, Z, 2.4, 3, '#2f3f5f');
    k.ell(3.4, 6, Z + 4, 3.1, 3, 2.4, '#3a4c70');
    k.ell(4.4, 8, Z + 0.8, 2, 1.3, 0.7, '#1c1c24', { gloss: true });
    k.dot(4.6, 8.4, Z + 3.4, 2, 2, BRASS);
  }, 3, 2);
}

/** The cat of the guard, black, asleep, called Noon: a small sun on its collar and no shadow under it. */
function noonCat(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const FUR = '#26232b';
  return prop(a, b, (k, f) => {
    k.ell(m, n, 2, m, n, 3.8, (q) => (Math.abs(q.z - 2) < 0.5 ? '#f0dca8' : '#d8a040'));
    k.ell(m - 0.4, n - 0.4, 6 + f * 0.3, 4.6, 3.8, 5.2 + f * 0.4, FUR);
    // the collar, and a tag like a small sun
    k.ell(m + 1.8, n + 1.4, 5.8, 2, 1.9, 4, RED);
    k.ell(m + 2.8, n + 2.2, 6.4, 2.2, 2.1, 4, FUR);
    for (const [i, j] of [[m + 1.8, n + 3.2], [m + 3.8, n + 1.2]]) k.turn(i, j, [[9, 0.9], [13.4, 0]], FUR);
    for (const [i, j] of [[m + 3.6, n + 4], [m + 4.8, n + 2.8]]) k.dot(i, j, 7.6, 2, 1, '#8a8a6a');
    k.dot(m + 4.9, n + 4.2, 5.6, 1, 1, '#d88a8a');
    k.ell(m + 1, n + 4.2, 4, 0.8, 0.7, 1.8, '!#ffd23c');
    k.path([[m - 4, n + 1.4, 4], [m - 2.8, n + 3.6, 4], [m - 0.6, n + 4.6, 4], [m - 0.2, n + 4.8, 4.6]], 0.85, FUR);
  }, 2, 1);
}

/** The box of lost things: odd gloves, glasses, and a button whose shadow has spots and six legs. */
function lostThings(it: IsoItem): KitSprite {
  const { a, b } = it;
  const H = 13;
  return prop(a, b, (k) => {
    k.box(0.6, 0.6, 0, a - 1.2, b - 1.2, 1.4, OAK_DARK);
    const plank = (q: Hit) => (q.f && q.v % 6.4 < 0.6 ? shade(OAK, 0.6) : wood('#a87c4a', 'i')(q));
    k.box(0, 0, 0, 1.2, b, H, plank);
    k.box(0, 0, 0, a, 1.2, H, plank);
    k.box(1.2, 1.2, 5, a - 2.4, b - 2.4, 0.6, '#3a2c20');
    // gloves without a partner, in three colours
    const glove = (i: number, j: number, z: number, c: string, e: number) => {
      k.ell(i, j, z, 1.7, 1.5, 3.4, c);
      for (let f = 0; f < 3; f++) k.rod([i - 1 + f, j + e * 0.4, z + 2], [i - 1.6 + f * 1.4, j + e, z + 7.4], 0.44, c);
      k.rod([i + 1.2, j, z], [i + 2.8, j + 0.4, z + 3], 0.42, c);
    };
    glove(4, 4.4, 11, '#5a8ab0', 0.4);
    glove(8.4, 5.4, 12, '#c8a040', -0.4);
    glove(5, 11, 12, '#a85a7a', 0.6);
    k.box(a - 1.2, 0, 0, 1.2, b, H, (q) => {
      if (q.f !== 1) return plank(q);
      // the shadow of the button: a ladybird
      const [x, y] = [q.u - 11.4, (q.v - 5.6) / ZS];
      const d = Math.hypot(x, y);
      const legs = Math.abs(y) < 1.1 && Math.abs(Math.abs(x) - 1.9) < 0.5 && Math.floor((y + 3) * 2.6) % 2 === 0;
      const feelers = y > 1.4 && y < 2.2 && Math.abs(Math.abs(x) - (y - 1)) < 0.25;
      return (d < 1.55 && !(Math.abs(x) < 0.16 && y < 0.8)) || legs || feelers ? SHADOW : plank(q);
    });
    k.box(0, b - 1.2, 0, a, 1.2, H, (q) => {
      // a question mark, burnt into the wood
      const [x, y] = [q.u - a / 2, (q.v - 6.6) / ZS];
      const hook = Math.abs(Math.hypot(x, y - 0.7) - 1) < 0.32 && !(x < 0.1 && y < 0.7);
      return q.f === 2 && (hook || (Math.abs(x) < 0.3 && y < 0 && y > -0.9) || Math.hypot(x, y + 1.6) < 0.36) ? '#5a3418' : plank(q);
    });
    // glasses over the rim, and the button on it
    for (const i of [3.6, 7]) k.wheel('j', i, b - 0.4, H + 1.8, 1.3, 0.3, (q) => (q.f || Math.hypot(q.u, q.v) > 0.95 ? INK : '#cfe4ea'));
    k.rod([4.9, b - 0.2, H + 2.4], [5.7, b - 0.2, H + 2.4], 0.2, INK);
    k.wheel('i', a - 0.8, 11.4, H + 3, 1.5, 0.7, (q) => (!q.f && Math.hypot(Math.abs(q.u) - 0.5, Math.abs(q.v) - 0.5) < 0.3 ? '#5a1814' : Math.hypot(q.u, q.v) > 1.15 ? '#a8322a' : '#d8463c'), { gloss: true });
  });
}

/** Something under a white sheet. All of them look the same. `open`: the sheet is pulled aside, an empty stool stands there. */
function sheetLump(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const folds = (w: number, v: number) => 1 + v * 0.1 * Math.sin(w * 9 + 1) + v * 0.05 * Math.sin(w * 15);
  const cloth = (q: Hit) => shade(SHEET, 0.9 + 0.1 * Math.sin(q.u * TAU * 9 + 1) - (q.v > 0.94 ? 0.12 : 0));
  return prop(a, b, (k) => {
    if (it.p.open) {
      for (const t of [0.7, 2.3, 3.9, 5.5]) k.rod([m + Math.cos(t) * 3.6, n + Math.sin(t) * 3.6, 0], [m + Math.cos(t) * 2.4, n + Math.sin(t) * 2.4, 17], 0.5, OAK_DARK);
      k.tube(m, n, 8, 2.8, 0.8, OAK_DARK);
      k.tube(m, n, 17, 3.8, 2.4, wood(OAK, 'i', 2.4), { gloss: true });
      // the sheet, half on the stool and half on the floor
      k.skin(12, 16, (u, v): V3 => {
        const w = 1.6 + u * 4.8;
        return v < 0.24 ? [m - 3 + v * 6, n - 3.6 + u * 6.4, 19.8] : [m - 1.6 - (v - 0.24) * 5.6 + Math.sin(w * 3) * 0.3, n - 4.6 + u * 8.6 + Math.sin(v * 9) * 0.3, Math.max(0.4, 19.8 - (v - 0.24) * 28)];
      }, (q) => shade(SHEET, 0.9 + 0.1 * Math.sin(q.u * 22)));
      k.ell(m + 1.4, n + 4.4, 0.8, 4.4, 2, 2, (q) => shade(SHEET, 0.9 + 0.09 * Math.sin(q.i * 3 + q.j * 2)));
      return;
    }
    const prof: [number, number][] = [[0, 0], [0.1, 2.6], [0.24, 4.4], [0.34, 4.9], [0.7, 5.7], [1, 6.7]];
    const at = (v: number) => { const s = Math.max(1, prof.findIndex(([p]) => p >= v)); const [p, q] = [prof[s - 1], prof[s]]; return p[1] + ((v - p[0]) / (q[0] - p[0] || 1)) * (q[1] - p[1]); };
    k.skin(44, 14, (u, v): V3 => {
      const w = u * TAU;
      const r = at(v) * folds(w, Math.max(0, v - 0.24) * 1.3);
      // a hump on one side, so that nobody can tell what stands there
      const top = 31 + 5 * Math.cos(w - 2.4) * Math.min(1, v * 4) * (1 - v);
      return [m + Math.cos(w) * r, n + Math.sin(w) * r, v < 0.24 ? top - v * 10 : (top - 2.4) * (1 - (v - 0.24) / 0.76) + 0.3];
    }, cloth);
  });
}

/** A crate for shadows, its lid not quite closed: glass and a sulking face on it, and nobody inside. */
function shadowCrate(it: IsoItem): KitSprite {
  const { a, b } = it;
  const H = 21;
  const plank = (q: Hit) => {
    const edge = q.u < 2 || q.u > (q.f === 2 ? a : b) - 2 || q.v < 3 || q.v > H - 3;
    return q.v % 5.2 < 0.5 && !edge ? shade(OAK, 0.6) : wood(edge ? '#8a6238' : '#b58a54', 'i')(q);
  };
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, H, (q) => {
      if (!q.f) return HOLE;
      if (q.f === 2) {
        // a shadow with its arms crossed that will not look at you
        const [x, y] = [q.u - a / 2, (q.v - 10) / ZS];
        if (Math.abs(x) < 4.6 && Math.abs(y) < 2.9) {
          const head = Math.hypot(x, y - 0.6) < 1.9;
          const mouth = Math.abs(Math.hypot(x, y + 1) - 1) < 0.24 && y > -0.6;
          const eyes = Math.abs(Math.abs(x) - 0.75) < 0.4 && Math.abs(y - 1.1) < 0.2;
          if (Math.abs(x) > 4.2 || Math.abs(y) > 2.55) return RED;
          return head && !mouth && !eyes ? SHADOW : y < -1.3 && Math.abs(x) < 2.8 ? SHADOW : '#f0dca8';
        }
      }
      return plank(q);
    }, { soft: 0.2 });
    // the lid, moved a little, with nails that did not help
    k.skin(1, 1, (u, v): V3 => [u * a + 1.6 - v, v * b - 2.4 + u * 1.4, H + 0.4], '#5f4428');
    const lid = (q: Hit) => (Math.floor(q.v * 5) !== Math.floor(q.v * 5 - 0.12) ? shade(OAK, 0.6) : wood('#a87c4a', 'i')(q));
    k.skin(6, 6, (u, v): V3 => [u * a + 1.6 - v, v * (b - 1) - 2.4 + u * 1.4, H + 2.6], lid);
    k.quad([0.6, b - 3.4, H + 0.4], [a + 0.6, b - 2, H + 0.4], [a + 0.6, b - 2, H + 2.6], [0.6, b - 3.4, H + 2.6], '#8a6238');
    k.quad([a + 1.6, -1, H + 0.4], [a + 0.6, b - 2, H + 0.4], [a + 0.6, b - 2, H + 2.6], [a + 1.6, -1, H + 2.6], '#7a5430');
  });
}

/** A ladder with six steps. */
function museumLadder(it: IsoItem): KitSprite {
  const { a, b } = it;
  const TOP = 56;
  const J = b * 0.42;
  return prop(a, b, (k) => {
    const c = '#c89a58';
    for (const i of [1, a - 1]) k.rod([i + (i < a / 2 ? 1 : -1), J, TOP - 2], [i, 1, 0], 0.55, shade(c, 0.7));
    k.rod([1.4, 4, 18], [a - 1.4, 4, 18], 0.4, shade(c, 0.7));
    const side = (i: number, t: number): V3 => [i + (i < a / 2 ? t : -t) * 1.2, b - 1 - (b - 1 - J) * t, TOP * t];
    // six steps, and a shelf on top that asks not to be counted
    for (let s = 1; s <= 6; s++) {
      const t = s / 7;
      const [p, q] = [side(1, t), side(a - 1, t)];
      k.box(p[0], p[1] - 1.6, p[2] - 1, q[0] - p[0], 2.6, 1.6, wood('#d8ae6c', 'i'), { soft: 0.2 });
    }
    for (const i of [1, a - 1]) k.rod(side(i, 0), side(i, 1), 0.66, c);
    k.box(1.6, J - 2.4, TOP - 1, a - 3.2, 4.4, 2, wood('#8f6a40', 'i'), { soft: 0.4 });
    k.wire([1.4, 4.6, 16], [1.6, b - 5, 16], '#d8c08a', 1);
  });
}

const line = (w: number, ...l: number[]): Shape => ({ l, w });
const round = (x: number, y: number, rx: number, ry = rx): Shape => ({ c: [x, y, rx, ry] });
/** The card puppets, on a square of 36 × 34. */
const PUPPETS: readonly (readonly Shape[])[] = [
  [round(16, 17, 10, 6), { p: [22, 17, 27, 4, 33, 6, 35, 11, 30, 12, 27, 20] }, { p: [26, 4, 28, 0, 30, 5] }, line(2.6, 8, 20, 7, 33), line(2.6, 12, 21, 13, 33), line(2.6, 21, 21, 20, 33), line(2.6, 24, 20, 27, 33), { p: [7, 13, 0, 18, 2, 27, 8, 19] }],
  [{ p: [3, 24, 33, 24, 28, 32, 8, 32] }, line(1.8, 18, 24, 18, 2), { p: [20, 4, 32, 21, 20, 21] }, { p: [16, 7, 6, 21, 16, 21] }],
  [line(4, 18, 18, 18, 33), round(18, 9, 9, 8), round(9, 15, 7.6, 6.6), round(27, 15, 7.6, 6.6)],
];

/** A horse, a ship and a tree of card, on sticks: the only things here that have to work for their shadows. */
function puppetShelf(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 13, (q) => (q.f === 2 && (q.u < 1 || q.u > a - 1 || q.v < 1.6 || q.v > 11 || Math.abs(q.u - a / 2) < 0.5) ? OAK_DARK : q.f === 2 ? '#3f3450' : wood(OAK, 'i')(q)), { soft: 0.3 });
    k.box(1, 2, 13, a - 2, 4, 2, wood(OAK_DARK, 'i'));
    const COLOURS = ['#a8643c', '#4a7a9a', '#5a8a4a'];
    PUPPETS.forEach((shapes, n) => {
      const i = 4.8 + n * 8.2;
      k.rod([i, 4, 14], [i, 4, 26], 0.3, '#d8b47c');
      k.quad([i - 4.2, 4.2, 23], [i + 4.2, 4.2, 23], [i + 4.2, 4.2, 44], [i - 4.2, 4.2, 44], (q) => {
        const [x, y] = [q.u * 36, (1 - q.v) * 34];
        if (!inShadow(shapes, x, y)) return null;
        // a lighter edge: it is card
        return inShadow(shapes, x + 1.6, y + 1.6) ? COLOURS[n] : shade(COLOURS[n], 1.4);
      });
      k.dot(i, 4.4, 25.5, 2, 2, BRASS);
    });
  });
}

/** Lamp 27 on a little table with a cloth. */
function stageLamp(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const lit = !!it.p.lit;
  return prop(a, b, (k, f) => {
    k.turn(m, n, [[0, 3.6], [1.6, 3.2], [2.4, 0.9], [14, 0.8]], OAK_DARK);
    k.skin(40, 5, (u, v): V3 => { const w = u * TAU; const r = 6.8 + v * (0.7 + Math.sin(w * 8) * 0.5); return [m + Math.cos(w) * r, n + Math.sin(w) * r, 16.4 - v * 8]; }, (q) => (q.v > 0.8 ? BRASS : shade('#5a3f7a', 0.92 + 0.12 * Math.sin(q.u * TAU * 8))));
    k.tube(m, n, 15.4, 6.9, 1.2, '#6a4c8c');
    const z = 16.6;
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

/** A bed for a small animal, and only its shadow in it, asleep; a bottle of milk that is a shadow too. */
function shadowBed(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2 - 1.6, b / 2];
  return prop(a, b, (k, f) => {
    const g = f * 0.18;
    k.ell(m, n, 1.6, 8.8, 7.8, 5, '#7a4a5a', { keep: (_i, _j, z) => z >= 0 && z < 4.6 });
    // the little shadow on the cushion: round, two ears, a tail round it
    k.tube(m, n, 3, 7.2, 1.4, (q) => {
      if (q.f) return '#e8c8a0';
      const [x, y] = [q.u, q.v];
      const [p, w] = [(x - y) / 1.42, (x + y) / 1.42];
      const body = (p / (3.4 + g)) ** 2 + (w / (2.6 + g)) ** 2 < 1;
      const head = Math.hypot(p - 3, w - 1.2) < 1.7;
      const ears = [[2.2, -0.6], [4, -0.4]].some(([c, d]) => Math.hypot(p - c, w - d) < 0.8);
      const tail = Math.abs(Math.hypot(p + 1, w - 0.4) - 3.6) < 0.5 && p < 0.6 && w > 0;
      return body || head || ears || tail ? SHADOW : h2(Math.floor(p + 40), Math.floor(w + 40)) % 7 ? '#f0dcb8' : '#e6cda4';
    });
    k.skin(40, 6, (u, v): V3 => { const w = u * TAU; const t = v * Math.PI; const r = 1 + 0.12 * Math.cos(t); return [m + Math.cos(w) * 8.2 * r, n + Math.sin(w) * 7.2 * r, 4 + Math.sin(t) * 4.4]; }, (q) => ((q.u * 14) % 1 < 0.12 ? '#8a5a6a' : '#a86a7e'));
    // the shadow of a bottle on the floor, and of its teat
    k.skin(8, 1, (u, v): V3 => { const w = u < 0.55 ? 1.5 : u < 0.75 ? 1.5 - (u - 0.55) * 4 : u < 0.86 ? 0.9 : 0.5; return [a - 4 + u * 3.4 - (v - 0.5) * w * 1.4, b - 6.4 + u * 6 + (v - 0.5) * w * 1.4, 0.3]; }, SHADOW, { alpha: 0.8 });
  }, 2, 1);
}

/** A thin gap in the wall, a long puppet stick out of it, and an envelope at its end. */
function letterStick(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = b / 2;
  return prop(a, b, (k, f) => {
    const e = [0, 0.8, 0, -0.8][f];
    k.quad([0.1, n - 1.6, 17], [0.1, n + 1.6, 17], [0.1, n + 1.6, 38], [0.1, n - 1.6, 38], (q) => (q.u < 0.2 || q.u > 0.8 || q.v < 0.08 || q.v > 0.92 ? '#5a4a60' : HOLE));
    k.rod([0.4, n, 27], [a - 6, n + e * 0.2, 31 + e], 0.42, '#d8b47c', 0.34);
    // the rag that a careful puppeteer winds round a stick
    k.rod([4, n, 27.7], [6.6, n, 28.2], 0.6, RED);
    k.quad([a - 9.6, n + 1.6, 26 + e], [a - 1, n + 1.6, 28 + e], [a - 1, n + 1.6, 42 + e], [a - 9.6, n + 1.6, 40 + e], envelope);
    k.ell(a - 6, n + 1.8, 38 + e, 0.5, 0.4, 1.2, BRASS);
  }, 4, 2.6);
}

export const CHAPTER_027_PROPS: PropSet = { shadowTable, showLamp, museumBench, museumCase, ticketDesk, guardDesk, noonCat, lostThings, sheetLump, shadowCrate, museumLadder, puppetShelf, stageLamp, shadowBed, letterStick };
