/** Props of Chapter 15, the Erased Stop: the switch board, the ticket hall, the siding tunnel and the empty carriage. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, grit, noise, wood, type Hit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, HOLE, NAVY, STEEL, glint, lift, prop, type PropSet } from './kit';

const OAK = '#6f4a2e';
const WALNUT = '#7d5636';
const IRON = '#4a535a';
const ENAMEL = '#4c6a60';
const RED = '#b03a2e';
const SAND = '#d8bd86';
const PAPER = '#efe6cc';

/** Where the eight switches stand on the drawing of the switch board: [column, upper track]. */
const KNOBS: readonly (readonly [number, number])[] = [[1, 1], [1, 3], [2, 2], [3, 1], [3, 3], [4, 2], [5, 1], [5, 3]];

/** Iron desk with the drawing of the four tracks on its slope; `handle`: the crank sits in its socket; `done`: the lamps are lit. */
function leverFrame(it: IsoItem): KitSprite {
  const A = 36;
  const B = 14;
  const done = !!it.p.done;
  return prop(A, B, (k) => {
    k.box(1, 1.4, 0, A - 2, B - 2, 17, (h) => {
      if (h.f !== 2) return shade(ENAMEL, 0.9);
      if (h.v < 2) return shade(ENAMEL, 0.6);
      const u = (h.u - 1) % 8;
      if (u < 0.5 || h.v > 15.6) return shade(ENAMEL, 0.75);
      return Math.hypot(Math.min(u - 1, 7.5 - u) - 0.4, Math.min(h.v - 3.4, 14.4 - h.v) / ZS) < 0.45 ? '#2c3f39' : ENAMEL;
    }, { soft: 0.3 });
    k.box(0, 0.6, 17, A, B - 0.6, 2, '#c7ccc4', { soft: 0.3 });
    // the slope with the drawing, higher at the back
    k.quad([A - 1, 1, 19], [A - 1, B - 1, 19], [A - 1, B - 1, 20], [A - 1, 1, 38], shade(ENAMEL, 0.8));
    k.quad([1, 1, 38], [A - 1, 1, 38], [A - 1, B - 1, 20], [1, B - 1, 20], (h) => {
      const u = h.u * (A - 2);
      const v = h.v * 16;
      if (u < 0.7 || u > A - 2.7 || v < 0.7 || v > 15.3) return BRASS;
      const col = (u - 2.6) / 5.4 + 0.4;
      const row = (v - 0.6) / 3 - 0.4;
      for (const [c, t] of KNOBS) {
        const d = Math.hypot((col - c) * 5.4, (row - t - 0.5) * 3);
        if (d < 1.15) return done ? '!#ffe08a' : d < 0.7 ? '#e8c977' : BRASS;
        if (Math.abs(col - c) < 0.3 && row > t && row < t + 1 && Math.abs(Math.abs(col - c) / 0.3 - Math.abs(row - t - 0.5) * 2) < 0.4) return '#8fa39b';
      }
      if (Math.abs(row - Math.round(row)) < 0.16 && row > 0.6 && row < 4.4) return done ? '!#e9f3d0' : '#dfe6dc';
      return '#1d2a27';
    });
    k.box(0.6, 0.4, 19, A - 1.2, 0.8, 20.4, shade(ENAMEL, 1.12), { soft: 0.2 });
    // two signal lamps on the back edge
    for (const [i, c, on] of [[6, '#7e2a22', false], [A - 6, '#3f7a4a', done]] as [number, string, boolean][]) {
      k.tube(i, 0.9, 39.4, 0.9, 2, BRASS);
      k.ell(i, 0.9, 43, 1.3, 1.3, 3, on ? '!#8df0a0' : c, { gloss: true });
    }
    // the socket of the handle on the front, and the handle
    k.wheel('j', A - 6, B - 0.4, 10, 2.2, 1, (h) => (h.f ? BRASS : Math.hypot(h.u, h.v) < 1.1 ? HOLE : BRASS), { gloss: true });
    if (!it.p.handle) return;
    k.rod([A - 6, B, 10], [A - 6, B + 2.6, 10], 0.8, STEEL, 0.8, { gloss: true });
    k.rod([A - 6, B + 2.2, 10], [A - 2, B + 2.2, 22], 0.62, IRON, 0.5, { gloss: true });
    k.rod([A - 2, B + 1.6, 22], [A - 2, B + 4.6, 22], 0.95, RED, 0.85, { gloss: true });
  });
}

/** Wooden ticket booth: panels below, a counter with a brass tray, the blind down behind the glass and a note on it. */
function ticketBooth(): KitSprite {
  const A = 26;
  const B = 16;
  return prop(A, B, (k) => {
    k.box(0, 0, 0, A, B, 18, (h) => {
      if (h.f === 0) return OAK;
      const w = h.f === 2 ? A : B;
      if (h.v < 2.4) return shade(OAK, 0.6);
      const u = ((h.u - 0.8) / (w - 1.6)) * (h.f === 2 ? 4 : 2);
      const e = Math.min(u % 1, 1 - (u % 1));
      if (e < 0.08 || h.v < 4 || h.v > 16) return shade(OAK, 1.12);
      return e < 0.14 || h.v < 5 || h.v > 15 ? shade(OAK, 0.66) : wood(WALNUT, 'z')(h);
    });
    k.box(1.2, 0, 18, A - 2.4, B - 2.4, 24, (h) => {
      if (h.f === 0) return OAK;
      const w = h.f === 2 ? A - 2.4 : B - 2.4;
      const u = h.u / w;
      const posts = h.f === 2 ? 3 : 2;
      const e = Math.min((u * posts) % 1, 1 - ((u * posts) % 1)) * (w / posts);
      if (e < 0.7 || h.v < 1.4 || h.v > 22.4) return shade(OAK, 1.14);
      if (h.f === 1) return h.v > 21 ? '#8aa39c' : '#33433f';
      // the window in the middle: the blind, and the note stuck to it
      if (Math.floor(u * posts) === 1) {
        const x = h.u - w / 2;
        if (h.v < 5 && Math.abs(x) < 2.6) return HOLE;
        if (x > -2.2 && x < 1.6 && h.v > 10 && h.v < 17) return h.v % 2.2 < 0.9 && Math.abs(x + 0.3) < 1.3 ? '#8a7a5c' : '#fff8e2';
        return (h.v % 2) < 0.5 ? '#a8864e' : '#c7a566';
      }
      return x3(h.u + h.v * 0.35) ? '#5f7a74' : '#42554f';
    });
    k.box(-0.6, 2, 18, A + 1.2, B - 1.2, 1.6, wood(shade(OAK, 1.2), 'i'), { soft: 0.3 });
    k.box(A / 2 - 3, B - 2, 19.6, 6, 2.2, 0.8, (h) => (h.f === 0 && h.u > 0.7 && h.u < 5.3 && h.v > 0.5 ? shade(BRASS, 0.7) : BRASS), { gloss: true });
    k.box(-0.4, -0.2, 42, A + 0.8, B - 0.6, 3, (h) => (h.f && h.v > 1 && h.v < 2 ? BRASS : shade(OAK, 0.92)), { soft: 0.4 });
    k.box(1, 0.6, 45, A - 2, B - 3, 1.6, shade(OAK, 0.8), { soft: 0.4 });
  });
}
/** A slanting reflection on glass. */
const x3 = (x: number) => ((x % 9) + 9) % 9 < 1.6;

/** Turnstile: an iron post with a brass counter and three arms; `i` is the way through. */
function turnstile(): KitSprite {
  return prop(12, 10, (k) => {
    k.box(0, 0, 0, 12, 4.4, 2, shade(IRON, 0.7), { soft: 0.4 });
    k.box(0.6, 0.4, 2, 10.8, 3.6, 17, (h) => {
      if (h.f === 0) return '#77828a';
      if (h.f === 2 && h.v > 11.4 && h.v < 15 && h.u > 1.4 && h.u < 5.4) return h.v > 12.2 && h.v < 14.2 && h.u > 1.9 && h.u < 4.9 ? ((h.u - 1.9) % 1 < 0.2 ? '#20262a' : '#f4efe0') : BRASS;
      return h.v < 1 || h.v > 15.6 ? BRASS : shade(ENAMEL, 0.95);
    }, { soft: 0.5 });
    k.box(0.2, 0, 19, 11.6, 4.4, 1.4, '#a9b2b6', { soft: 0.5 });
    k.wheel('j', 8.2, 4.8, 12, 1.5, 1.4, '#c9d1d5', { gloss: true });
    for (const [i, z] of [[8.2, 12], [5.6, 5], [11, 5]] as const) k.rod([8.2, 5.2, 12], [i, 9.4, z === 12 ? 12.6 : z], 0.5, '#c9d1d5', 0.5, { gloss: true });
  });
}

/** Machine for bars of chocolate, front to the room (+X): a pile behind glass, a slot for the coin, a drawer to pull. */
function sweetMachine(): KitSprite {
  return prop(9, 9, (k) => {
    k.box(1, 1, 0, 6.6, 7, 9, (h) => (h.f && h.v < 1.6 ? BRASS : '#2f3438'), { soft: 0.4 });
    k.box(0, 0, 9, 8, 9, 30, (h) => {
      if (h.f !== 1) return h.f === 0 ? shade(RED, 1.1) : RED;
      const u = h.u;
      if (u < 0.8 || u > 8.2 || h.v < 1 || h.v > 29) return BRASS;
      if (h.v > 11 && h.v < 26 && u > 1.8 && u < 5.4) {
        const r = (h.v - 11) % 2.6;
        return h.v > 20 ? '#1f2a2c' : r < 0.5 ? '#3a2015' : u > 2.4 && u < 4.8 && r > 1 && r < 2 ? '#f3d27a' : '#7a3f8c';
      }
      if (u > 6 && u < 7.4) return h.v > 21 && h.v < 24.6 ? (Math.abs(u - 6.7) < 0.24 ? HOLE : BRASS) : h.v > 12 && h.v < 18 ? PAPER : RED;
      if (h.v > 3 && h.v < 8 && u > 1.6 && u < 7.4) return h.v < 3.8 || h.v > 7.2 ? shade(RED, 0.6) : '#c9d1d5';
      return RED;
    }, { soft: 0.4 });
    k.rod([8.4, 3.4, 14.4], [8.4, 5.6, 14.4], 0.45, BRASS, 0.45, { gloss: true });
    k.box(0.4, 0.8, 39, 7, 7.4, 2.4, BRASS, { soft: 0.6 });
    k.ell(4, 4.5, 41, 2.2, 2.4, 3.4, BRASS, { gloss: true });
  });
}

/** Red bucket with sand for a fire; `handle`: the end of an iron bar sticks out of it; `hole`: the bar is gone. */
function fireBucket(it: IsoItem): KitSprite {
  const has = !!it.p.handle;
  return prop(7, 7, (k, f) => {
    k.tube(3.5, 3.5, 0, 2.5, 9, (h) => {
      if (h.f === 0) return Math.hypot(h.u, h.v) > 2.95 ? shade(RED, 1.25) : it.p.hole && Math.hypot(h.u + 0.2, h.v) < 1 ? '#7d6438' : grit(SAND, 0.1)(h);
      if (h.v < 0.8 || h.v > 8) return shade(RED, 0.7);
      return h.v > 3.4 && h.v < 5.6 ? '#f0e6d2' : RED;
    }, { r2: 3.3, gloss: true });
    k.ell(3.5, 3.5, 8.4, 2.8, 2.8, 1.7, grit(SAND, 0.1), { keep: (_i, _j, z) => z > 8.6 && !it.p.hole });
    // the carrying ring hangs down on the side
    for (let n = 0; n < 9; n++) {
      const at = (t: number): V3 => [3.5 + 3.3 * Math.cos(Math.PI * t - 0.6), 3.5 + 3.3 * Math.sin(Math.PI * t - 0.6), 8.6 - 4.4 * Math.sin(Math.PI * t)];
      k.wire(at(n / 9), at((n + 1) / 9), '#33393e', 2);
    }
    if (!has) return;
    k.rod([3.2, 3.6, 8], [2.6, 3.2, 21], 0.62, '#6b767e', 0.55, { gloss: true });
    k.rod([2.6, 3.2, 21], [5.4, 3.2, 24.6], 0.55, '#6b767e', 0.55, { gloss: true });
    k.rod([5.2, 2.2, 24.6], [5.2, 4.8, 24.6], 0.9, '#d2553f', 0.8, { gloss: true });
    if (f) glint(k, 5.4, 3.2, 28);
  }, has ? 2 : 1, 1.5);
}

/** Two rails and the one with the current on grey stones: a track under the ground. */
function tunnelTrack(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 0.6, (h) => {
      const n = h2(Math.floor(h.i * 2.2), Math.floor(h.j * 2.2), 5) % 9;
      return n === 0 ? '#87898a' : n < 3 ? '#4b4c4d' : n < 5 ? '#66686a' : '#58595b';
    });
    for (let i = 1.5; i < a - 2; i += 6.2) k.box(i, 1.6, 0.6, 3, b - 3.2, 1.5, wood('#4d3b2c', 'j'), { soft: 0.3 });
    for (const j of [5, b - 6.4]) {
      k.box(0, j, 2.1, a, 1.4, 0.5, '#43362d');
      k.box(0, j + 0.35, 2.6, a, 0.7, 1.9, (h) => (h.f === 0 ? '#c3c8ca' : noise(h.i * 0.5, h.v, 2) > 0.5 ? '#6d5344' : '#7b6252'));
    }
    for (let i = 4; i < a; i += 12.4) k.tube(i, b - 2.2, 0.6, 0.6, 2.4, '#d8d2c2');
    k.box(0, b - 2.6, 3, a, 0.8, 1.2, '#8b7a5c');
  });
}

/** Handcar on four wheels, the see-saw bar for two in the middle. `lift`: the height of the rails. */
function handcar(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(24, 18, (k) => {
    for (const i of [5, 19]) {
      k.rod([i, 3, z + 3.6], [i, 15, z + 3.6], 0.4, IRON);
      for (const j of [4.6, 13.8]) k.wheel('j', i, j, z + 3.6, 1.9, 1, (h) => (h.f ? '#39424a' : Math.hypot(h.u, h.v) > 1.4 ? '#7c868d' : Math.hypot(h.u, h.v) < 0.5 ? BRASS : '#4a535a'));
    }
    k.box(1, 2, z + 7, 22, 14, 2, wood('#9a7048', 'i', 2.3), { soft: 0.2 });
    for (const j of [2, 15.2]) k.box(1, j, z + 5.4, 22, 0.8, 1.6, shade(OAK, 0.8));
    // the trestle
    for (const j of [7, 11]) {
      k.rod([8.6, j, z + 9], [12, j, z + 24], 0.55, wood(WALNUT, 'z'));
      k.rod([15.4, j, z + 9], [12, j, z + 24], 0.55, wood(WALNUT, 'z'));
    }
    k.rod([12, 6.4, z + 24], [12, 11.6, z + 24], 0.6, IRON);
    // the bar, one end down
    k.rod([3, 9, z + 19], [21, 9, z + 30], 0.6, RED);
    for (const [i, h] of [[3, 19], [21, 30]] as const) k.rod([i, 4.6, z + h], [i, 13.4, z + h], 0.55, wood('#b98a5a', 'j'));
    // a coil of rope left on the planks
    for (const r of [1.9, 1.3]) k.tube(18.6, 12.6, z + 9, r, 1.2 + (2 - r), (h) => ((h.u * 22 + h.v) % 1 < 0.35 ? '#a98a55' : '#d2b37a'));
  });
}

/** Rails taken out of the ground and laid side by side on two beams, a note in chalk on each. */
function railPile(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const i of [6, a - 9]) k.box(i, 0, 0, 3, b, 2.4, wood('#5b4634', 'j'), { soft: 0.2 });
    const rail = (i: number, j: number, z: number, len: number, n: number) => {
      k.box(i, j, z, len, 2, 0.7, '#5b4a3e');
      k.box(i, j + 0.75, z + 0.7, len, 0.5, 1.4, '#6d5344');
      k.box(i, j + 0.45, z + 2.1, len, 1.1, 1, (h) => {
        const u = h.i - i - 3 - n * 1.7;
        if (h.f === 0 && u > 0 && u < 7 && (h2(Math.floor(u * 1.6), n) % 3 !== 0)) return '#f4f1e6';
        return h.f === 0 ? '#a9a49a' : noise(h.i * 0.4, n, 3) > 0.55 ? '#8a5a40' : '#74695f';
      });
    };
    for (let n = 0; n < 4; n++) rail((h2(n, 7) % 20) / 10, 0.6 + n * 2.9, 2.4, a - 2 - (h2(n, 8) % 20) / 10, n);
    for (let n = 0; n < 2; n++) rail(3 + n, 2.4 + n * 3.4, 5.5, a - 9, n + 2);
  });
}

/** Low cupboard with the hand lamps of the signalman: red, green, and the white one for the empty train. */
function lampShelf(): KitSprite {
  return prop(22, 8, (k) => {
    k.box(0, 0, 0, 22, 7, 15, (h) => {
      if (h.f !== 2) return wood(shade(OAK, 0.95), h.f === 0 ? 'i' : 'z')(h);
      if (h.u < 0.8 || h.u > 21.2 || Math.abs(h.u - 11) < 0.35 || h.v < 1.6 || h.v > 14) return shade(OAK, 0.8);
      return Math.abs(Math.abs(h.u - 11) - 1.5) < 0.45 && h.v > 7 && h.v < 9.4 ? BRASS : wood(WALNUT, 'z')(h);
    });
    k.box(-0.4, -0.2, 15, 22.8, 7.8, 1.6, wood(shade(OAK, 1.18), 'i'), { soft: 0.3 });
    ([[4, '#e0483a', '#7e2a22'], [11, '#4fb868', '#2c6a3c'], [18, '!#fff1c4', '#c9a14a']] as const).forEach(([i, c, dark], n) => {
      k.box(i - 2, 2, 16.6, 4, 3.8, 1.4, shade(IRON, 0.8), { soft: 0.3 });
      k.tube(i, 3.9, 18, 1.75, 8, (h) => (h.v < 1 || h.v > 7 ? dark : (h.u * 8) % 1 < 0.14 ? shade(IRON, 0.7) : c), { gloss: n < 2 });
      k.tube(i, 3.9, 26, 1.8, 2.4, shade(IRON, 0.9), { r2: 0.8 });
      k.path([[i - 1.6, 3.9, 26], [i - 1.4, 3.9, 31], [i, 3.9, 32.6], [i + 1.4, 3.9, 31], [i + 1.6, 3.9, 26]], 0.24, IRON);
    });
    // the label of the white one
    k.quad([16.6, 6.2, 18], [19.6, 6.2, 18], [19.6, 6.2, 14], [16.6, 6.2, 14], (h) => (h.v > 0.25 && h.v < 0.8 && (h.v * 4) % 1 < 0.45 && h.u > 0.12 && h.u < 0.88 ? '#6b5a40' : PAPER));
  });
}

/** A ticket nobody punched. `lift`: it lies on something that high. */
function oldTicket(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(6, 4, (k, f) => {
    k.box(0.3, 0.4, z, 5.4, 3.2, 0.7, (h) => {
      if (h.f) return '#b5796a';
      if (Math.min(h.u, h.v, 5.4 - h.u, 3.2 - h.v) < 0.3) return '#f6d9c4';
      return h.u < 1.5 ? '#c65a4a' : (h.v * 1.3) % 1 < 0.45 && h.u < 4.6 ? '#7c4238' : '#f0b7a0';
    });
    if (f) glint(k, 4.6, 1, z + 2);
  }, 2, 1.2);
}

/** Long seat of a carriage along its wall: buttoned plush on a wooden box, brass arms; `low`: without its back. */
function carBench(it: IsoItem): KitSprite {
  const { a, b } = it;
  const PLUSH = '#4f7560';
  const plush = (h: Hit) => {
    const u = (h.f === 0 ? h.i : h.i) / 2.8;
    const v = h.f === 0 ? h.j / 2.8 : h.z / (2.8 * ZS);
    const row = Math.floor(v);
    const x = (u + (row % 2) / 2) % 1;
    return Math.hypot(x - 0.5, (v % 1) - 0.5) < 0.13 ? '#c9b06a' : noise(h.i * 1.4, h.j + h.z, 4) > 0.6 ? shade(PLUSH, 0.9) : PLUSH;
  };
  return prop(a, b, (k) => {
    k.box(0.6, 0.6, 0, a - 1.2, b - 1.8, 7, (h) => (h.f && (h.v < 1.4 || h.u % 8 < 0.5) ? shade(OAK, 0.7) : wood(WALNUT, 'i')(h)));
    k.box(0.4, it.p.low ? 0.4 : 2.4, 7, a - 0.8, it.p.low ? b - 0.8 : b - 2.8, 3.4, plush, { soft: 0.9 });
    if (!it.p.low) {
      k.box(0.4, 0, 7, a - 0.8, 2.6, 16, plush, { soft: 0.9 });
      k.box(0, -0.2, 22.6, a, 2.4, 1.6, wood(shade(OAK, 1.2), 'i'), { soft: 0.3 });
    }
    for (const i of [0.6, a - 0.6]) {
      const back = it.p.low ? 1 : 2;
      k.path([[i, back, 15], [i, b - 1.6, 16], [i, b - 0.8, 13], [i, b - 0.8, 4]], 0.42, BRASS, { gloss: true });
    }
  });
}

/** Brass rail on two posts with leather loops; one of them is worn thin. */
function strapRail(it: IsoItem): KitSprite {
  const { a } = it;
  return prop(a, 4, (k) => {
    for (const i of [1, a - 1]) {
      k.tube(i, 2, 0, 1.2, 1.4, BRASS, { r2: 0.7, gloss: true });
      k.tube(i, 2, 1.4, 0.5, 47, BRASS, { gloss: true });
    }
    k.rod([1, 2, 47.6], [a - 1, 2, 47.6], 0.5, BRASS, 0.5, { gloss: true });
    for (let n = 0; n < 6; n++) {
      const i = 1 + ((a - 2) * (n + 0.6)) / 6.2;
      const c = n === 3 ? '#b98a5c' : '#5b3a24';
      const sway = ((n % 3) - 1) * 0.5;
      k.rod([i, 2, 47], [i + sway, 2.2, 38.6], 0.42, c);
      const at = (t: number): V3 => [i + sway + Math.sin(t) * 1.3, 2.3, 35.4 + Math.cos(t) * 3.4];
      for (let q = 0; q < 12; q++) k.rod(at((q / 12) * Math.PI * 2), at(((q + 1) / 12) * Math.PI * 2), 0.36, n === 3 ? '#cfa06e' : '#734a2e');
    }
  });
}

/** The cap of the driver, dark blue with a brass badge. `lift`: it lies on something that high. */
function driverCap(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(7, 6, (k) => {
    k.tube(3.2, 3, z, 2.2, 2.6, (h) => (h.v < 1 ? '#10131a' : NAVY));
    k.ell(3.2, 3, z + 3.8, 2.9, 2.8, 2.3, (h) => (Math.hypot(h.i - 3.2, h.j - 3) > 2.6 ? '#e0c680' : shade(NAVY, 1.08)));
    // the peak
    k.ell(5, 4, z + 0.9, 1.9, 2, 0.8, '#14161b', { gloss: true, yaw: 0.6 });
    k.ell(4.9, 3.9, z + 2.6, 0.5, 0.5, 1.1, BRASS, { gloss: true });
  });
}

export const CHAPTER_015_PROPS: PropSet = { leverFrame, ticketBooth, turnstile, sweetMachine, fireBucket, tunnelTrack, handcar, railPile, lampShelf, oldTicket, carBench, strapRail, driverCap };
