/** Props of Chapter 21, the Cut Film: folding seats, the projector, the cutting table, film cans, the piano, the lamp from the film and its cat. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { shade } from '../raster';
import { ZS, grit, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, STEEL, glint, lift, prop, type PropSet } from './kit';

const OAK = '#7a5434';
const PAPER = '#f4ecd6';
const INK = '#2f2a26';
const IRON = '#33373c';
const VELVET = '#b0303c';
const FILM = '#3a2f2a';
const CREAM = '#efe2c4';
const TAU = Math.PI * 2;

/** A strip of film: dark, with a row of holes at both edges and pictures between. `x` runs along it, `y` across, 0..1. */
const strip = (x: number, y: number) => (y < 0.2 || y > 0.8 ? (x % 1 < 0.45 && y > 0.05 && y < 0.95 ? PAPER : FILM) : x % 2.4 < 0.3 ? FILM : '#b9a88a');

/** A folding seat that looks at +i. Empty it is shut and shows its wooden bottom; `down`: open, with a crank on the cushion. */
function balconySeat(it: IsoItem): KitSprite {
  const { a, b } = it;
  const down = !!it.p.down;
  const velvet = (q: Hit) => shade(VELVET, 0.94 + 0.1 * Math.sin((q.f === 0 ? q.v : q.u) * 2.4));
  return prop(a, b, (k) => {
    for (const j of [0, b - 1.4]) {
      k.box(0.6, j, 0, 7.4, 1.4, 11, (q) => (q.f === 1 ? '#5c3d26' : wood('#6f4a2e', 'i', 3)(q)), { soft: 0.3 });
      k.box(0.4, j - 0.2, 11, 8, 1.8, 1.4, '#a5764a', { soft: 0.4 });
    }
    // the back with its number plate
    k.box(0.4, 1.4, 5, 2, b - 2.8, 17, (q) => {
      const [x, y] = [q.u - (b - 2.8) / 2, q.v];
      return q.f === 1 && Math.abs(x) < 1.5 && y > 13 && y < 15.6 ? (Math.abs(x) < 1.1 && y > 13.7 && y < 14.9 ? '#4a3416' : BRASS) : velvet(q);
    }, { soft: 0.8 });
    k.box(0.2, 1.2, 21, 2.4, b - 2.4, 1.2, '#a5764a', { soft: 0.4 });
    if (down) {
      k.box(2.4, 1.5, 5, 7, b - 3, 1.2, '#5c3d26');
      k.box(2.2, 1.5, 6.2, 7.6, b - 3, 2.6, (q) => shade(VELVET, q.f ? 0.98 : 1.2), { soft: 1 });
      // the crank: an arm, a grip, a square end
      k.rod([4.4, 3.2, 9.6], [6.6, 8.6, 9.6], 0.6, BRASS, 0.6, { gloss: true });
      k.rod([6.6, 8.6, 9.6], [6.6, 8.6, 13.4], 0.8, '#d9b25c', 0.8, { gloss: true });
      k.box(3.7, 2.3, 9, 1.5, 1.5, 1.5, '#e8c676');
      glint(k, 6.6, 8.6, 14);
    } else {
      // shut: the bottom of the cushion looks at you
      k.box(2.4, 1.5, 5.6, 1.8, b - 3, 10.6, (q) => {
        if (q.f !== 1) return velvet(q);
        const e = Math.min(q.u, b - 3 - q.u, q.v / ZS, (10.6 - q.v) / ZS);
        return e < 0.6 ? '#4a3020' : wood('#8a603c', 'j', 2.6)(q);
      }, { soft: 0.4 });
    }
  });
}

/** One of the two big film reels on the projector; it turns when the film runs. */
function reel(k: Kit, i: number, j: number, z: number, r: number, full: number, turn: number) {
  k.wheel('i', i, j, z, r, 1.5, (q) => {
    if (q.f !== 0) return shade(STEEL, 0.8);
    const d = Math.hypot(q.u, q.v) / r;
    if (d < 0.16) return BRASS;
    if (d > 0.88) return '#c3ccd1';
    // three arms, film between them
    const at = ((Math.atan2(q.v, q.u) + turn + TAU) / TAU) * 3;
    if (at % 1 < 0.2) return '#c3ccd1';
    return d < full ? ((d * 20) % 1 < 0.4 ? '#2a211d' : FILM) : null;
  }, { gloss: true });
}

/** The projector; it looks at the NE wall. `cranked`: the crank is in and the drawer with the pieces is open, `run`: it runs. */
function filmProjector(it: IsoItem): KitSprite {
  const { a, b } = it;
  const run = !!it.p.run;
  const cranked = !!it.p.cranked;
  return prop(a, b, (k, f) => {
    const turn = run ? (f / 4) * (TAU / 3) : 0.4;
    // the foot and the case under it
    k.box(1, 3, 0, 12, b - 8, 1.6, IRON);
    k.box(2, 5, 1.6, 10, b - 12, 13, (q) => {
      if (q.f === 1 && q.v > 4 && q.v < 11 && q.u > 2 && q.u < b - 14) return cranked ? '#120f0d' : q.v < 4.8 || q.v > 10.2 || q.u < 2.7 || q.u > b - 14.7 ? '#3f2a1a' : '#8f6238';
      return wood('#6f4a2e', q.f === 1 ? 'j' : 'i', 5)(q);
    }, { soft: 0.3 });
    if (cranked) {
      // the drawer; nine coils of film
      k.box(10, 7.2, 5.4, 5.6, b - 16.4, 4.6, (q) => (q.f === 0 && q.u < 5 && q.v > 0.6 && q.v < b - 17 ? null : wood('#8f6238', 'j', 5)(q)));
      k.box(10.4, 7.8, 6, 4.8, b - 17.6, 0.4, '#241a12');
      for (let n = 0; n < (run ? 1 : 9); n++) k.tube(11.6 + (n % 2) * 2, 8.6 + n * 1.15, 6.4, 0.95, 3.6, n % 2 ? '#6b5444' : '#4f3d32', { gloss: true });
    } else k.wheel('i', 12.2, b / 2 - 1.2, 9, 0.6, 0.6, BRASS);
    // the body and the lamp house behind it
    k.box(3, 5, 14.6, 8, 12, 15, (q) => {
      const c = '#3d4a55';
      if (q.f === 1 && q.u > 2 && q.u < 10 && q.v > 2.4 && q.v < 13) return q.u < 2.6 || q.u > 9.4 || q.v < 3.6 || q.v > 11.8 ? '#7d8b96' : q.u > 5.4 && q.u < 6.6 ? strip(q.v / 2 + (run ? f * 0.6 : 0), (q.u - 5.4) / 1.2) : '#222a31';
      return q.f ? c : shade(c, 1.2);
    }, { soft: 0.6, gloss: true });
    k.box(2, 17, 13.6, 10, 9, 18, (q) => {
      const c = '#2f3a44';
      if (q.f === 1 && q.u > 1.6 && q.u < 7.4 && q.v > 4 && q.v < 12 && q.v % 2.2 < 1) return run ? '!#ffd873' : '#8a6a34';
      return q.f ? c : shade(c, 1.25);
    }, { soft: 0.8, gloss: true });
    k.tube(7, 21.5, 31.6, 1.7, 7, '#4a5660');
    k.tube(7, 21.5, 38.6, 2.4, 1.4, '#5f6c77');
    // the lens
    k.wheel('j', 7, 4, 23, 2.6, 2.4, BRASS, { gloss: true });
    k.wheel('j', 7, 1.8, 23, 2, 3.4, run ? '!#fff3c4' : '#d9b25c', { gloss: true });
    // the reels on their arms
    k.rod([10, 7, 28], [11.4, 4.6, 39], 0.7, IRON);
    k.rod([10, 14, 18], [11.4, 21, 13], 0.7, IRON);
    reel(k, 11.6, 4.6, 40, 5.4, run ? 0.3 : 0.24, turn);
    reel(k, 12.2, 21.6, 12, 5, run ? 0.82 : 0.24, turn);
    // where the crank goes: a square hole, or the crank
    k.box(11, 13.2, 25.6, 0.7, 2.8, 5.6, (q) => (q.f === 1 && Math.abs(q.u - 1.4) < 0.7 && Math.abs(q.v - 2.8) < 1.7 ? '#0d0f14' : BRASS), { gloss: true });
    if (cranked) {
      const t = run ? (f / 4) * TAU : 0.7;
      const [j, z] = [14.6 + Math.cos(t) * 4, 28.4 + Math.sin(t) * 4 * ZS];
      k.rod([12.2, 14.6, 28.4], [12.2, j, z], 0.6, '#e8c676', 0.6, { gloss: true });
      k.rod([12.2, j, z], [15, j, z], 0.8, '#8a4a2a');
    }
  }, run ? 4 : 1, 6);
}

/** Opera glasses. */
function operaGlasses(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(it.a, it.b, (k) => {
    for (const j of [1.6, 4.4]) {
      k.rod([1.4, j, z + 1.7], [3.6, j, z + 1.7], 0.9, '#efe6cf', 0.9, { gloss: true });
      k.rod([3.6, j, z + 1.7], [5.6, j, z + 1.7], 1.2, BRASS, 1.4, { gloss: true });
      k.wheel('i', 5.8, j, z + 1.8, 1, 0.3, '#8fb4c4', { gloss: true });
    }
    k.rod([3, 1.6, z + 2.4], [3, 4.4, z + 2.4], 0.5, BRASS);
  });
}

/** A torch, left on. */
function usherTorch(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(it.a, it.b, (k) => {
    k.quad([5.6, 1.4, z + 0.1], [8.8, -0.4, z + 0.1], [8.8, 5.4, z + 0.1], [5.6, 3.6, z + 0.1], '!#ffefb0');
    k.rod([0.6, 2.5, z + 1.4], [4, 2.5, z + 1.4], 0.75, '#b0303c', 0.75, { gloss: true });
    k.rod([4, 2.5, z + 1.4], [5.4, 2.5, z + 1.4], 0.9, BRASS, 1.4, { gloss: true });
    k.wheel('i', 5.7, 2.5, z + 1.8, 1.2, 0.4, '!#fff6d0');
  });
}

/** Shelves of flat film cans and reels; they look at +i. */
function reelShelf(it: IsoItem): KitSprite {
  const { a, b } = it;
  const H = 46;
  const TINS = ['#a9b4ba', '#c4a24e', '#8d9aa1', '#b5654a', '#7f8f6a'];
  return prop(a, b, (k) => {
    k.box(0, 0, 0, 1, b, H, wood(shade(OAK, 0.7), 'z', 4));
    for (const j of [0, b / 2 - 0.5, b - 1]) k.box(0, j, 0, a, 1, H, wood(OAK, 'z', 3));
    for (let s = 0; s < 4; s++) k.box(0, 0, s * 15, a, b, 1.4, wood(shade(OAK, 1.1), 'j', 4));
    for (let s = 0; s < 3; s++) for (let half = 0; half < 2; half++) {
      const z = s * 15 + 1.4;
      const j0 = 1 + half * (b / 2 - 0.5);
      const w = b / 2 - 1.5;
      if ((s + half) % 2) {
        // cans lying on each other
        for (const x of [5, 15]) for (let n = 0; n < 3 + ((s * 3 + x) % 2); n++)
          k.tube(4.8, j0 + x, z + n * 2.6, 4, 2.3, (q) => {
            const c = TINS[(n + s * 2 + (x > 9 ? 1 : 0)) % 5];
            return q.f && q.v > 0.5 && q.v < 1.8 && Math.abs(((q.u + 0.5) % 1) - 0.62) < 0.07 ? PAPER : c;
          }, { gloss: true });
      } else {
        // cans standing side by side
        for (let n = 0; n < 6; n++) k.wheel('j', 4.4, j0 + 2 + n * (w / 6), z + 4 * ZS + 0.4, 4, 2.2, (q) => (q.f === 0 ? shade(TINS[(n * 2 + s) % 5], 1.05) : q.v % 2.2 < 0.4 ? shade(TINS[(n * 2 + s) % 5], 0.7) : TINS[(n * 2 + s) % 5]), { gloss: true });
      }
    }
    k.tube(4.6, 9, H, 3.8, 2.4, TINS[1], { gloss: true });
    k.tube(5, 32, H, 3.8, 2.4, TINS[3], { gloss: true });
  });
}

/** The cutting table: a lit glass in the middle, a reel at both ends, a strip of film between them, scissors and glue. */
function spliceTable(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 15;
  return prop(a, b, (k) => {
    for (const [i, j] of [[1, 1], [a - 3, 1], [1, b - 3], [a - 3, b - 3]]) k.box(i, j, 0, 2, 2, T - 2, shade(OAK, 0.8));
    k.box(0, 0, T - 2, a, b, 2.4, (q) => {
      if (q.f === 0 && q.u > 13 && q.u < a - 13 && q.v > 4 && q.v < b - 4) return Math.min(q.u - 13, a - 13 - q.u, q.v - 4, b - 4 - q.v) < 0.5 ? IRON : '!#fff2c4';
      return wood('#8f6a44', 'i', 4)(q);
    }, { soft: 0.3 });
    const Z = T + 0.5;
    for (const i of [6, a - 6]) {
      k.box(i - 1, b / 2 - 1, Z, 2, 2, 8, IRON);
      k.wheel('j', i, b / 2 + 1.4, Z + 9.6, 3.9, 1, (q) => {
        if (q.f) return STEEL;
        const d = Math.hypot(q.u, q.v);
        return d < 0.7 ? BRASS : d > 3.4 ? '#c3ccd1' : ((Math.atan2(q.v, q.u) / TAU) * 3 + 3) % 1 < 0.2 ? '#c3ccd1' : d < 2.6 ? FILM : null;
      });
    }
    // the strip from reel to reel; it lies flat on the glass
    k.skin(60, 4, (u, v): V3 => {
      const x = 6 + u * (a - 12);
      const up = Math.max(0, Math.abs(u - 0.5) * 2 - 0.5) * 2;
      return [x, b / 2 - 1.2 + v * 2.8, Z + 0.4 + up * up * 8];
    }, (q) => strip(q.u * 16, q.v));
    // scissors, a glue bottle, two pieces cut off
    k.rod([a / 2 - 4, b - 2.4, Z + 0.5], [a / 2 + 1.4, b - 3.6, Z + 0.5], 0.3, '#d6dde0');
    k.rod([a / 2 - 4, b - 3.6, Z + 0.5], [a / 2 + 1.4, b - 2.4, Z + 0.5], 0.3, '#d6dde0');
    k.wheel('i', a / 2 - 4.8, b - 2, Z + 1, 0.7, 0.5, VELVET);
    k.wheel('i', a / 2 - 4.8, b - 4, Z + 1, 0.7, 0.5, VELVET);
    k.tube(a - 9.6, 3, Z, 1.4, 4.4, '#d9a72e', { gloss: true });
    k.tube(a - 9.6, 3, Z + 4.4, 0.5, 2, '#a8353f');
    k.quad([15, 1.6, Z + 0.3], [21, 0.8, Z + 0.3], [21.2, 2.8, Z + 0.3], [15.2, 3.4, Z + 0.3], (q) => strip(q.u * 4, q.v));
  });
}

/** A bin on wheels, a rail over it, pieces of film on pegs. */
function filmBin(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const [i, j] of [[1.4, 1.4], [a - 1.4, 1.4], [1.4, b - 1.4], [a - 1.4, b - 1.4]]) k.ell(i, j, 1.4, 0.8, 0.8, 1.6, IRON);
    k.box(0.4, 0.4, 2.6, a - 0.8, b - 0.8, 15, (q) => (q.f === 0 ? (Math.min(q.u, a - 0.8 - q.u, q.v, b - 0.8 - q.v) < 0.7 ? '#8f8468' : '#3a3428') : grit('#cbbf9d', 0.06)(q)), { soft: 0.3 });
    const rail = 44;
    for (const i of [0.8, a - 0.8]) k.rod([i, b / 2, 4], [i, b / 2, rail], 0.45, STEEL);
    k.rod([0.8, b / 2, rail], [a - 0.8, b / 2, rail], 0.45, STEEL);
    [17, 24, 13, 21, 26].forEach((len, n) => {
      const i = 2.6 + n * 2.7;
      const z = rail - 1.6;
      k.skin(3, 30, (u, v): V3 => [i + u * 1.9, b / 2 + 0.6 + Math.sin(v * 5 + n) * 0.5 * v, z - v * len], (q) => strip(q.v * (len / 2), q.u));
      k.box(i + 0.5, b / 2 - 0.2, rail - 2.6, 0.9, 1.4, 4, '#d9b27a');
    });
  });
}

/** One picture of film on the floor. */
function filmBit(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.skin(12, 8, (u, v): V3 => [0.6 + u * (a - 1.4) + v * 0.8, 0.8 + v * (b - 1.8), 0.3 + Math.max(0, u - 0.6) * 5], (q) => {
      const [x, y] = [q.u, q.v];
      if (y < 0.17 || y > 0.83) return (x * 7) % 1 < 0.5 && Math.abs(y - 0.5) < 0.46 ? PAPER : FILM;
      if (x < 0.1 || x > 0.9) return FILM;
      // the cat: a head with two ears
      const [m, n] = [(x - 0.5) / 0.2, (y - 0.56) / 0.2];
      if (Math.hypot(m, n) < 1 || (n < -0.4 && n > -1.5 && Math.abs(Math.abs(m) - 0.6) < 0.36 + (n + 0.4) * 0.3)) return Math.abs(Math.abs(m) - 0.4) < 0.16 && Math.abs(n + 0.1) < 0.2 ? '!#ffe08a' : INK;
      return '#d9c9a8';
    });
    glint(k, a * 0.8, 1.6, 2);
  });
}

/** An upright piano against the NW wall; the keys look at +i. */
function uprightPiano(it: IsoItem): KitSprite {
  const { a, b } = it;
  const M = '#5a3524';
  return prop(a, b, (k) => {
    k.box(0, 0, 0, 9, b, 32, (q) => {
      if (q.f === 1 && q.v > 17 && q.v < 29) {
        // two carved panels
        const x = q.u % (b / 2);
        const e = Math.min(x - 2, b / 2 - 2 - x, (q.v - 17) / ZS, (29 - q.v) / ZS);
        return e < 0 ? wood(M, 'j', 6)(q) : e < 0.5 ? '#8a5a38' : wood('#6d4430', 'j', 4)(q);
      }
      return wood(M, q.f === 0 ? 'j' : 'z', 5)(q);
    }, { soft: 0.4, gloss: true });
    k.box(-0.2, -0.4, 32, 10, b + 0.8, 1.8, '#7a4c34', { soft: 0.5, gloss: true });
    for (const j of [0.4, b - 2.6]) k.box(9, j, 0, 6.4, 2.2, 13, wood(M, 'z', 3), { soft: 0.4 });
    k.box(9, 0, 13, 7, b, 2.6, wood('#6d4430', 'j', 5), { soft: 0.4, gloss: true });
    // the keys
    k.box(9.4, 2.6, 15.6, 5.8, b - 5.2, 1.4, (q) => {
      if (q.f) return '#d9ceb4';
      const x = q.v / ((b - 5.2) / 28);
      const n = Math.floor(x + 0.5) % 7;
      if (q.u < 3.4 && Math.abs(x - Math.floor(x + 0.5)) < 0.3 && n !== 0 && n !== 3) return '#1b1a1d';
      return x % 1 < 0.1 ? '#a89f8a' : '#f8f3e4';
    });
    for (const j of [0.4, b - 2.6]) k.box(9, j, 15.6, 6.4, 2.2, 2.6, '#7a4c34', { soft: 0.4 });
    // brass candles
    for (const j of [6, b - 6]) {
      k.rod([9, j, 25], [11.6, j, 25], 0.4, BRASS);
      k.tube(11.6, j, 25, 1, 1, BRASS);
      k.tube(11.6, j, 26, 0.55, 5, '#f4ecd6');
      k.ell(11.6, j, 32.4, 0.4, 0.4, 1.6, '!#ffd873');
    }
    // two pedals and a sheet of music
    for (const j of [b / 2 - 1.6, b / 2 + 0.8]) k.box(9, j, 1.4, 2.6, 0.8, 0.8, BRASS);
    k.quad([9.4, b / 2 - 5, 17.6], [9.4, b / 2 + 5, 17.6], [9.1, b / 2 + 5, 28], [9.1, b / 2 - 5, 28], (q) => (Math.abs(q.u - 0.5) < 0.02 ? '#cfc4a8' : q.v % 0.24 < 0.05 ? '#8f8672' : (q.u * 13 + Math.floor(q.v / 0.24) * 0.4) % 1 < 0.2 && q.v % 0.24 > 0.09 ? INK : PAPER));
  });
}

/** A metronome; its arm swings. */
function metronome(it: IsoItem): KitSprite {
  const { a, b } = it;
  const z = lift(it);
  return prop(a, b, (k, f) => {
    k.box(0.6, 0.6, z, a - 1.2, b - 1.2, 1.4, '#4a2c1c');
    k.loft('i', 3, [[1, 0, 0, 0], [1, 0, 0, 0]], OAK);
    k.skin(4, 10, (u, v): V3 => [a - 1.2 - v * 1.6, 1 + v * 1.2 + u * (b - 2 - v * 2.4), z + 1.4 + v * 11], (q) => (Math.abs(q.u - 0.5) < 0.3 && q.v > 0.12 && q.v < 0.9 ? '#e9dcb8' : '#8a5a34'));
    k.skin(4, 10, (u, v): V3 => [1 + v * 1.2 + u * (a - 2 - v * 2.4), b - 1.2 - v * 1.6, z + 1.4 + v * 11], '#6f4528');
    k.box(2, 2, z + 12, a - 4, b - 4, 1, '#8a5a34', { soft: 0.3 });
    const s = f ? 1.5 : -1.5;
    k.rod([a - 1, b / 2, z + 2], [a - 1.8, b / 2 + s, z + 12.6], 0.22, INK);
    k.box(a - 1.9, b / 2 + s * 0.6 - 0.6, z + 8, 0.9, 1.2, 2, BRASS);
  }, 2, 2);
}

/** A music stand with a page of writing. */
function musicStand(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [ci, cj] = [a / 2, b / 2];
  return prop(a, b, (k) => {
    for (const t of [0.4, 2.5, 4.6]) k.rod([ci, cj, 5], [ci + Math.cos(t) * 3.4, cj + Math.sin(t) * 3.4, 0.4], 0.35, IRON);
    k.rod([ci, cj, 3], [ci, cj, 20], 0.45, IRON);
    // the desk leans back; it looks at +j
    const at = (x: number, y: number): V3 => [ci - 5 + x * 10, cj + 1.6 - y * 2.6, 18 + y * 15];
    k.quad(at(0, 0), at(1, 0), at(1, 1), at(0, 1), IRON);
    k.box(ci - 5, cj + 1.4, 17.2, 10, 1.4, 1, IRON);
    const page = (x0: number, x1: number, seed: number) => {
      const lifted = (p: V3): V3 => [p[0], p[1] + 0.4, p[2] + 0.4];
      k.quad(lifted(at(x0, 0.04)), lifted(at(x1, 0.04)), lifted(at(x1, 0.94)), lifted(at(x0, 0.94)), (q) => {
        const row = Math.floor(q.v * 8);
        if (q.v > 0.86) return q.u > 0.15 && q.u < 0.85 && q.v < 0.93 ? '#b0303c' : PAPER;
        return row > 0 && q.v * 8 - row < 0.4 && q.u > 0.12 && q.u < 0.88 - ((row * seed) % 3) * 0.16 ? '#4f4840' : PAPER;
      });
    };
    page(0.05, 0.49, 2);
    page(0.51, 0.95, 1);
  });
}

/** The chest with the sounds of the silent films: half a coconut, a horn, a sheet of tin, a tiny door. */
function soundChest(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 1.6, 0, a, b - 1.6, 12, (q) => {
      if (q.f === 0) return Math.min(q.u, a - q.u, q.v, b - 1.6 - q.v) < 0.8 ? '#8f6238' : '#2a1d14';
      return (q.f === 2 ? Math.min(q.u, a - q.u) : Math.min(q.v, 9)) < 1 && q.f === 2 ? BRASS : wood('#6f4a2e', q.f === 1 ? 'j' : 'i', 5)(q);
    }, { soft: 0.3 });
    // the lid stands open behind it
    k.box(0, 0, 12, a, 1.6, 13, (q) => (q.f === 2 && q.u > 1.4 && q.u < a - 1.4 && q.v < 11.4 ? '#a8353f' : wood('#6f4a2e', 'i', 5)(q)), { soft: 0.5 });
    // tin for the storm
    k.skin(10, 4, (u, v): V3 => [2 + u * 7, 4 + Math.sin(u * 6) * 0.5, 9 + v * 15], (q) => shade('#aebbc2', 0.9 + 0.2 * Math.sin(q.u * 12)), { gloss: true });
    // the horn
    k.rod([10.6, 9, 11], [13, 7, 17], 0.8, BRASS, 0.9, { gloss: true });
    k.rod([13, 7, 17], [15.4, 6, 22], 0.9, '#e0bd6a', 2.4, { gloss: true });
    k.ell(10.4, 9.4, 11.4, 1.5, 1.5, 3, INK);
    // half a coconut, a door as big as a hand
    k.ell(4.6, 9.4, 12, 2.4, 2.4, 4, grit('#6a4a30', 0.2), { keep: (q: Hit) => q.z > 11 } as never);
    k.box(16, 8.6, 9, 4.4, 0.8, 11, (q) => (q.f === 2 && Math.hypot(q.u - 3.5, (q.v - 5) / ZS) < 0.5 ? BRASS : q.f === 2 && q.u > 0.8 && q.u < 3 && q.v > 1.4 && q.v < 9.6 ? '#4f7a72' : '#3c6059'));
  });
}

/** The bowl of the leading actor and four wet prints. */
function milkBowl(it: IsoItem): KitSprite {
  return prop(it.a, it.b, (k) => {
    k.turn(3.6, 4, [[0, 2.4], [2.6, 3.3], [3.4, 3.4]], (q) => (q.v > 0.3 && q.v < 0.8 && Math.abs(((q.u + 0.5) % 1) - 0.62) < 0.16 ? PAPER : '#3f7f8c'), { gloss: true });
    k.tube(3.6, 4, 2.4, 2.8, 0.5, '#fdfaf0');
    for (const [i, j] of [[7.6, 1.6], [8.6, 3.6], [7.8, 5.6], [9, 7.6]]) {
      k.ell(i, j, 0.1, 0.55, 0.55, 0.3, '#5a4030');
      for (const d of [-0.6, 0, 0.6]) k.ell(i + 0.7, j + d, 0.1, 0.22, 0.22, 0.2, '#5a4030');
    }
  });
}

/** The lamp of the film on its pole: a round glass with a flame, and rays. */
function poleLamp(it: IsoItem): KitSprite {
  const [m, n] = [it.a / 2, it.b / 2];
  return prop(it.a, it.b, (k, f) => {
    k.turn(m, n, [[0, 4], [1.4, 3.8], [2.2, 1.2], [4, 0.8]], BRASS, { gloss: true });
    k.turn(m, n, [[4, 0.7], [18, 0.7], [20, 1.3], [22, 0.7], [36, 0.7]], BRASS, { gloss: true });
    k.turn(m, n, [[36, 0.8], [38, 2.4], [40, 1.6]], '#e0bd6a', { gloss: true });
    k.ell(m, n, 46.5, 3.5, 3.5, 7.4, (q) => (Math.hypot(q.i - q.j - (m - n), (q.z - 45) / 2.6) < 1.5 + f * 0.25 ? '!#ffffff' : '!#ffe08a'));
    k.turn(m, n, [[53, 1.7], [54.4, 1.2], [56, 0.5], [57.4, 0]], '#e0bd6a', { gloss: true });
  }, 2, 2.6);
}

/** Three steps up; the highest is worn. */
function stepStool(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    [18, 12, 6].forEach((z, n) => {
      const j = n * (b / 3);
      for (const i of [0.6, a - 1.8]) k.box(i, j + 0.4, 0, 1.2, b / 3 - 0.4, z - 1, shade('#7a4c30', 0.86));
      k.box(0, j, z - 1.4, a, b / 3 + 0.4, 1.8, (q) => (q.f === 0 && !n && Math.abs(Math.abs(q.u - a / 2) - 1.7) < 0.8 && q.v > 0.8 ? '#d9b68a' : wood('#a8703f', 'i', 4)(q)), { soft: 0.3 });
    });
  });
}

/** The leading actor asleep on a cushion; it breathes. */
function starCat(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const FUR = '#2f2c33';
  return prop(a, b, (k, f) => {
    k.ell(m, n, 2, m, n, 3.6, (q) => (Math.abs(q.z - 2) < 0.5 ? BRASS : '#a8353f'));
    k.ell(m - 0.4, n - 0.3, 6 + f * 0.3, 4.6, 3.7, 5 + f * 0.4, FUR);
    // the head on the paws, two ears, a white nose
    k.ell(m + 2.6, n + 2, 6.4, 2.2, 2.1, 4, FUR);
    for (const [i, j] of [[m + 1.6, n + 3], [m + 3.6, n + 1]]) k.turn(i, j, [[9, 0.9], [13, 0]], FUR);
    k.ell(m + 4.2, n + 3.6, 5.4, 0.8, 0.8, 1.5, '#efe9e0');
    for (const [i, j] of [[m + 3.5, n + 3.8], [m + 4.6, n + 2.7]]) k.dot(i, j, 7.6, 2, 1, '#8a8a7a');
    k.path([[m - 4, n + 1.6, 4], [m - 2.6, n + 3.8, 4], [m + 0.4, n + 4.4, 4], [m + 2.4, n + 4.6, 3.6]], 0.85, FUR);
    k.ell(m + 2.6, n + 4.6, 3.6, 1, 0.8, 1.6, '#efe9e0');
  }, 2, 1);
}

export const CHAPTER_021_PROPS: PropSet = { balconySeat, filmProjector, operaGlasses, usherTorch, reelShelf, spliceTable, filmBin, filmBit, uprightPiano, metronome, musicStand, soundChest, milkBowl, poleLamp, stepStool, starCat };
