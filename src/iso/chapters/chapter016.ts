/** Props of Chapter 16, the Broken Window: the furnace, the light table, crates of broken glass, sand, lead and coloured light. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, grit, noise, wood, type Hit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, lift, prop, type PropSet } from './kit';

const IRON = '#4a4e52';
const OAK = '#7a5434';
const PAPER = '#efe6cc';
/** Broken glass and sheets on their racks. */
const GLASS = ['#5fb3a2', '#e0b94a', '#4a7fb5', '#b9d8cf', '#7fae4a', '#c9604a', '#8fc4d6'];

const bricks = (c: string, joint: string) => (q: Hit) => {
  const row = Math.floor(q.v / 3.4);
  const x = q.u + (row % 2) * 1.7;
  return q.v % 3.4 < 0.7 || x % 3.4 < 0.28 ? joint : shade(c, 0.88 + (h2(row, Math.floor(x / 3.4), 3) % 5) * 0.05);
};

/** The great furnace: a brick dome with a chimney, its mouth full of fire, and a small sign beside it. */
function glassFurnace(it: IsoItem): KitSprite {
  const { a, b } = it;
  const brick = bricks('#a8674a', '#6c4634');
  const mid = a / 2 - 3;
  return prop(a, b, (k, f) => {
    k.box(0, 0, 0, a, b, 27, (q) => {
      if (q.f === 0) return shade('#8f5a42', 0.9 + noise(q.i, q.j, 2) * 0.16);
      if (q.f === 2) {
        const [x, y] = [q.u - mid, (q.v - 13) / ZS];
        const d = y > 0 ? Math.hypot(x, y) : Math.abs(x);
        if (q.v > 6 && d < 4.6) {
          const heat = d + noise(q.u * 0.8, q.v * 0.35 - f * 1.7, 4) * 2.4 + (q.v - 6) * 0.09;
          return heat < 2.6 ? '!#fff3b8' : heat < 4 ? '!#ffc24a' : heat < 5.4 ? '!#f58a2a' : '!#c9501c';
        }
        if (q.v > 4.6 && d < 6.2) return shade('#d6a07a', 0.92 + (h2(Math.floor(Math.atan2(y, x) * 5), 1) % 3) * 0.06);
      }
      return brick(q);
    }, { soft: 0.4 });
    // the sill with a paddle of iron on it
    k.box(mid - 6, b - 0.6, 3.4, 12, 2.2, 1.6, '#77706a', { soft: 0.3 });
    k.box(-0.4, -0.4, 27, a + 0.8, b + 0.8, 1.8, '#75685a', { soft: 0.4 });
    k.turn(a / 2, b / 2, [[28.8, 11.4], [34, 11], [40, 9.2], [45, 6.4], [48, 3.8]], (q) => {
      const row = Math.floor((q.z - 28.8) / 3.2);
      return (q.z - 28.8) % 3.2 < 0.6 || (q.u * 26 + (row % 2) * 0.5) % 1 < 0.08 ? '#6c4634' : shade('#a8674a', 0.88 + (h2(row, Math.floor(q.u * 26 + (row % 2) * 0.5), 5) % 5) * 0.05);
    });
    k.tube(a / 2, b / 2, 47, 3.6, 34, (q) => (q.f ? (q.v % 3.4 < 0.7 || (q.u * 9 + (Math.floor(q.v / 3.4) % 2) * 0.5) % 1 < 0.12 ? '#6c4634' : '#9c6046') : '#241712'));
    k.tube(a / 2, b / 2, 80, 4.3, 2.4, (q) => (q.f || Math.hypot(q.u, q.v) > 3 ? '#75685a' : '#1a1210'));
    // the sign: a log, and "whoever passes"
    k.box(a - 9.4, b - 0.1, 9, 8, 0.5, 11, (q) => {
      if (q.f !== 2) return '#5a3b22';
      if (q.u < 0.6 || q.u > 7.4 || q.v < 1.4 || q.v > 9.6) return '#5a3b22';
      if (q.v > 5.6 && q.v < 8.2 && q.u > 2 && q.u < 6) return q.u < 3 ? '#c99a5e' : '#7a4c2c';
      return (Math.abs(q.v - 4.4) < 0.4 || Math.abs(q.v - 2.8) < 0.4) && q.u > 1.6 && q.u < 6.4 ? '#5b4a38' : PAPER;
    });
  }, 3, 5);
}

/** Split logs in a stack, the pale ends to the front. */
function logStack(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    const end = (q: Hit) => {
      const d = Math.hypot(q.u, q.v);
      return q.f ? (noise(q.i * 2, q.j * 0.6, 3) > 0.5 ? '#6b4a2e' : '#5a3d26') : d > 1.7 ? '#6b4a2e' : (d * 2.4) % 1 < 0.3 ? '#c4925a' : '#dcb07a';
    };
    for (let row = 0; row < 3; row++)
      for (let n = 0; n < 5 - row; n++) {
        const i = 2 + row * 2 + n * 4 + (h2(row, n) % 3) * 0.2;
        k.wheel('j', Math.min(i, a - 2), b / 2, 4.9 + row * 8.2, 1.95, b - (h2(n, row, 2) % 3) * 0.7, end);
      }
  });
}

/** The table lit from below. `panes`: the colours of the glass on it, "none" where a piece is missing. */
function glassTable(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 14;
  const panes = String(it.p.panes ?? '').split(',').filter(Boolean);
  return prop(a, b, (k) => {
    for (const [i, j] of [[0.8, 0.8], [a - 2.4, 0.8], [0.8, b - 2.4], [a - 2.4, b - 2.4]]) k.box(i, j, 0, 1.6, 1.6, T - 4, OAK);
    k.box(2, 2, 3, a - 4, b - 4, 1, wood('#6a4830', 'i', 3));
    k.box(0, 0, T - 4, a, b, 4, (q) => {
      if (q.f) return Math.abs(q.v - 2) < 0.5 ? '!#ffe9b4' : wood(OAK, q.f === 1 ? 'j' : 'i')(q);
      return q.u < 1.2 || q.v < 1.2 || q.u > a - 1.2 || q.v > b - 1.2 ? OAK : '!#fff4d6';
    }, { soft: 0.3 });
    panes.forEach((c, n) => {
      if (c === 'none') return;
      const wide = n < 4;
      const [w, h] = wide ? [5, 6] : [2.6, 5];
      const [i, j] = [2.6 + (n % 4) * 6 + (wide ? 0 : 1.2), wide ? 1.9 : 9.2];
      k.box(i, j, T, w, h, 0.7, (q) => {
        if (q.f || q.u < 0.45 || q.v < 0.45 || q.u > w - 0.45 || q.v > h - 0.45) return shade(c, 0.62);
        const d = Math.hypot(q.u - w / 2, q.v - h / 2);
        return d < (wide ? 1.5 : 0.8) ? `!${shade(c, 1.45)}` : `!${c}`;
      });
    });
  });
}

/** An open crate of broken glass. `pane`: a whole red glass sticks out of it, `hole`: it was taken. */
function culletCrate(it: IsoItem): KitSprite {
  const { a, b } = it;
  const v = Number(it.p.v ?? 0);
  const H = 13;
  const bit = (n: number, s: number) => h2(n, s, v + 11) % 100;
  return prop(a, b, (k) => {
    const side = (q: Hit) => (q.v % 4.4 < 0.5 ? '#4d3520' : wood('#96703f', q.f === 1 ? 'j' : 'i')(q));
    k.box(0, 0, 0, a, 0.9, H, side);
    k.box(0, 0, 0, 0.9, b, H, side);
    k.box(a - 0.9, 0, 0, 0.9, b, H, side);
    k.box(0, b - 0.9, 0, a, 0.9, H, side);
    for (const [i, j] of [[-0.3, b - 1.2], [a - 1.2, b - 1.2], [a - 1.2, -0.3]]) k.box(i, j, 0, 1.5, 1.5, H + 0.6, '#7d5a34');
    const [ci, cj] = [a / 2, b / 2 - 0.6];
    k.box(0.9, 0.9, 0, a - 1.8, b - 1.8, H - 3, (q) => {
      if (it.p.hole && Math.hypot(q.i - ci, (q.j - cj) * 1.4) < 2.6) return '#2b2a26';
      const [x, y] = [q.i + q.j * 0.5, q.j - q.i * 0.35];
      const n = h2(Math.floor(x / 1.5), Math.floor(y / 1.3), v + 3);
      return (x / 1.5) % 1 < 0.12 || (y / 1.3) % 1 < 0.14 ? '#38514a' : shade(GLASS[n % GLASS.length], 0.8 + (n % 5) * 0.08);
    });
    for (let n = 0; n < 34; n++) {
      const [i, j] = [1.8 + (bit(n, 1) / 100) * (a - 4.4), 1.8 + (bit(n, 2) / 100) * (b - 4.4)];
      if ((it.p.hole || it.p.pane) && Math.hypot(i - ci, j - cj) < 3) continue;
      const h = 2 + (bit(n, 3) % 4) * 1.1;
      const c = GLASS[bit(n, 4) % GLASS.length];
      const w = 1 + (bit(n, 5) % 3) * 0.4;
      const lean = (bit(n, 6) - 50) / 60;
      k.quad([i, j, H - 3.4], [i + w, j + lean, H - 3.4], [i + w * 0.7, j + lean, H - 3 + h], [i + w * 0.2, j, H - 3 + h * 0.7], (q) => (q.v > 0.82 || q.u < 0.14 ? shade(c, 1.4) : c), { gloss: true });
    }
    if (!it.p.pane) return;
    // the long red glass, a bird cut into it
    const [w, h] = [5.4, 21];
    k.quad([ci - w / 2, cj + 1.6, H - 4], [ci + w / 2, cj + 1.6, H - 4], [ci + w / 2 + 0.8, cj - 0.8, H - 4 + h], [ci - w / 2 + 0.8, cj - 0.8, H - 4 + h], (q) => {
      const [x, y] = [(q.u - 0.5) * w, (q.v - 0.62) * (h / ZS)];
      if (Math.abs(x) > w / 2 - 0.4 || q.v > 0.95) return '#7d241a';
      const body = Math.hypot(x / 1.5, y / 0.8) < 1 || Math.hypot(x - 1.2, y - 0.7) < 0.6;
      const wing = x < 0.2 && x > -1.9 && y > 0 && y < 1.6 + x * 0.55;
      return body || wing ? '!#ffd9c4' : '!#e0452f';
    }, { gloss: true });
  });
}

/** A heap of white sand with a shovel in it. */
function sandHeap(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    const top = (i: number, j: number) => Math.max(0, 19 * (1 - Math.hypot((i - a / 2) / (a / 2), (j - b / 2) / (b / 2)) ** 1.35));
    k.skin(26, 20, (u, v) => [u * a, v * b, top(u * a, v * b)], (q) => shade('#ece2c8', 0.94 + noise(q.i * 1.4, q.j * 1.4, 4) * 0.1 - (h2(Math.floor(q.i * 4), Math.floor(q.j * 4), 6) % 9 === 0 ? 0.08 : 0)), { keep: (i, j) => top(i, j) > 0.15 });
    k.rod([a * 0.6, b * 0.62, 9], [a * 0.84, b * 0.74, 34], 0.45, wood('#a4744a', 'z'));
    k.rod([a * 0.84 - 1.3, b * 0.74 + 1.3, 34], [a * 0.84 + 1.3, b * 0.74 - 1.3, 34], 0.45, wood('#8a5f3a'));
  });
}

/** Three tied sacks of sand, each with the stamp of a wheel standing in water. */
function sandSacks(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    ([[5, 5.6, 4.6, 19], [a / 2, b - 5.4, 4.8, 20], [a - 5.2, 5.4, 4.6, 18]] as const).forEach(([i, j, r, h], n) => {
      const stamp = (q: Hit) => {
        const x = (q.u - 0.125) * Math.PI * 2 * r;
        const y = (q.z - h * 0.42) / ZS;
        const d = Math.hypot(x, y);
        if (y < -1.1) return Math.abs(x) < 3 && Math.abs(((x * 1.2 + 9) % 2) - 1 - (y + 1.7) * 2.4) < 0.55 && y > -2.3;
        return Math.abs(d - 2.1) < 0.36 || (d < 2 && (Math.abs(x) < 0.24 || Math.abs(y) < 0.24 || Math.abs(Math.abs(x) - Math.abs(y)) < 0.26));
      };
      k.turn(i, j, [[0, r * 0.88], [h * 0.25, r], [h * 0.65, r * 0.94], [h * 0.84, r * 0.5], [h * 0.88, r * 0.36], [h, r * 0.62]], (q) => {
        if (Math.abs(q.z - h * 0.87) < 0.8) return '#8a3f2c';
        return stamp(q) ? '#2f5f8a' : shade(n % 2 ? '#d0bf98' : '#c6b48a', (q.i * 3 + q.z) % 2 < 0.6 ? 0.93 : 1);
      }, { nu: 40 });
    });
  });
}

/** A long low brick oven where new glass cools, its door a little open and only just warm. */
function coolingOven(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    const brick = bricks('#9a8a78', '#5d5348');
    k.box(0, 0, 0, a, b, 20, (q) => {
      if (q.f === 0) return shade('#80725f', 0.92 + noise(q.i, q.j, 7) * 0.14);
      if (q.f === 2) {
        const x = Math.abs(q.u - a / 2);
        if (x < 7 && q.v > 5 && q.v < 15) {
          if (q.v > 13) return q.v > 14 ? '#2b2522' : '!#d9762c';
          return Math.abs(x - 6.2) < 0.4 || Math.abs(q.v - 9) < 0.5 ? '#6a7076' : shade(IRON, 0.95 + (h2(Math.floor(q.u * 2), Math.floor(q.v), 3) % 4) * 0.04);
        }
        if (x < 8 && q.v > 4 && q.v < 16.4) return '#6e6255';
      }
      return brick(q);
    }, { soft: 0.4 });
    k.box(-0.4, -0.4, 20, a + 0.8, b + 0.8, 1.6, '#6e6255', { soft: 0.3 });
    // the bar of the door, and three jars that have finished cooling
    k.rod([a / 2 - 3, b + 0.7, 12], [a / 2 + 3, b + 0.7, 12], 0.35, BRASS, 0.35, { gloss: true });
    ([[5, 6, 2, '#5f9fb8'], [11, 5, 1.6, '#c98a3a'], [16, 6.4, 1.8, '#7fae5a']] as const).forEach(([i, j, r, c]) =>
      k.turn(i, j, [[21.6, r * 0.7], [24, r], [28, r * 0.8], [31, r * 0.4], [33, r * 0.62]], c, { gloss: true }),
    );
  });
}

/** Sheets of glass on edge in a wooden rack, straw between them. */
function paneRack(it: IsoItem): KitSprite {
  const { a, b } = it;
  const v = Number(it.p.v ?? 0);
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 4, wood('#7d5a38', 'i', 3), { soft: 0.3 });
    k.box(1, 1, 4, a - 2, b - 2, 0.8, (q) => (h2(Math.floor(q.i * 3), Math.floor(q.j * 2), 2) % 3 ? '#cbb068' : '#a88c48'));
    for (const i of [0, a / 2 - 0.6, a - 1.2]) {
      k.box(i, 0, 4, 1.2, 1.2, 34, wood('#7d5a38', 'z'));
      k.box(i, b - 1.2, 4, 1.2, 1.2, 12, wood('#7d5a38', 'z'));
    }
    k.box(0, 0, 36, a, 1.2, 1.8, wood('#8a6540', 'i'));
    for (let s = 0; s < 2; s++)
      for (let n = 0; n < 4; n++) {
        const c = GLASS[(h2(n, s, v + 5) + n) % GLASS.length];
        const h = 18 + (h2(n, s, v + 9) % 5) * 2.6 - n * 2.4;
        const w = a / 2 - 3.4 - (h2(n, s, v) % 3);
        k.box(1.6 + s * (a / 2), 1.8 + n * 2.1, 4.8, w, 0.5, h, (q) => (q.f === 0 || q.u > w - 0.4 ? shade(c, 1.35) : (q.u + q.v * 0.3) % 5 < 0.8 ? shade(c, 1.2) : c), { gloss: true });
      }
    k.box(0, b - 1.2, 14, a, 1.2, 1.6, wood('#8a6540', 'i'));
  });
}

/** The bench of the lead worker: strips of lead, a cutting knife, a small ring frame and the note. */
function leadBench(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 15;
  return prop(a, b, (k) => {
    for (const [i, j] of [[0.6, 0.6], [a - 2.4, 0.6], [0.6, b - 2.4], [a - 2.4, b - 2.4]]) k.box(i, j, 0, 1.8, 1.8, T - 2, '#5f4028');
    k.box(1.4, 1.4, 4, a - 2.8, b - 2.8, 1, wood('#6a4830', 'i', 3));
    k.box(0, 0, T - 2, a, b, 2, (q) => (q.f ? '#6d4a2d' : wood('#94693f', 'i', 4)(q)), { soft: 0.3 });
    // reels of lead under the bench
    for (const i of [6, 13]) k.tube(i, 7, 5, 2.6, 5, (q) => (q.f ? (q.v % 1 < 0.4 ? '#7d868c' : '#a3adb3') : '#6a4830'));
    // the note, half under the strips
    k.box(5, 3.2, T, 8, 8, 0.25, (q) => (q.f ? PAPER : q.u > 1 && q.u < 7 && q.v > 1.4 && q.v % 1.6 < 0.5 ? '#4b4038' : '#f6eed8'), { yaw: 0 });
    for (let n = 0; n < 4; n++) k.rod([3 + n * 1.2, 2 + n * 0.9, T + 0.6], [15 + n * 1.4, 1.6 + n * 0.5, T + 0.6], 0.28, n % 2 ? '#8d979d' : '#aab4ba', 0.28, { gloss: true });
    // a small ring window, half of its glass in place
    const [ci, cj] = [a - 9.6, b / 2];
    k.box(ci - 5.2, cj - 5.2, T, 10.4, 10.4, 0.5, (q) => {
      const [x, y] = [q.i - ci, q.j - cj];
      const d = Math.hypot(x, y);
      const t = (Math.atan2(y, x) / Math.PI + 1) * 4;
      if (d > 5.2) return null;
      if (d > 4.7 || Math.abs(d - 1.8) < 0.26 || (d > 1.8 && Math.abs(t - Math.round(t)) * d < 0.36)) return '#59636a';
      const s = d < 1.8 ? 8 : Math.floor(t);
      return s < 4 ? `${GLASS[s]}` : s === 8 ? '#dfe9e6' : null;
    });
    // the knife
    k.rod([19, b - 2.4, T + 0.7], [22, b - 2.8, T + 0.7], 0.4, '#5a3421');
    k.rod([22, b - 2.8, T + 0.6], [24.4, b - 3.4, T + 0.6], 0.24, '#d5dde1');
  });
}

/** The bench of the glassmaker: two iron arms for the pipe, wet moulds, and a drop of glass nobody blew. */
function blowBench(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const i of [2, a - 13]) for (const j of [0.8, b - 2.2]) k.box(i, j, 0, 1.6, 1.4, 10, '#5f4028');
    k.box(0, 0, 10, a - 9, b, 1.8, wood('#94693f', 'i', 3), { soft: 0.4 });
    for (const j of [0.6, b - 1.6]) {
      k.box(3, j, 11.8, 1, 1, 7, IRON);
      k.box(a - 13, j, 11.8, 1, 1, 7, IRON);
      k.box(1.4, j - 0.1, 18.8, a - 12, 1.2, 1, shade(IRON, 1.15));
    }
    // the pipe over both arms, the drop at its end
    k.rod([a - 15, -0.6, 21], [8, b + 0.6, 21], 0.42, '#8d959a', 0.42, { gloss: true });
    k.ell(7.2, b + 1.1, 20.6, 1.5, 1.5, 3.4, '#f0a24a', { gloss: true });
    // a bucket of water with two moulds
    k.tube(a - 4.4, b / 2, 0, 3.4, 11, (q) => (q.f ? (Math.abs(q.v - 3) < 0.6 || Math.abs(q.v - 9) < 0.6 ? '#6b747a' : wood('#80603e', 'z')(q)) : Math.hypot(q.u, q.v) > 3 ? '#80603e' : '#4f8294'), { r2: 3.9 });
    k.rod([a - 5.4, b / 2 - 1, 10], [a - 7.6, b / 2 - 3, 21], 0.4, wood('#b98a5a', 'z'));
    k.rod([a - 3.6, b / 2 + 0.6, 10], [a - 1.4, b / 2 - 1.6, 20], 0.4, wood('#a4744a', 'z'));
  });
}

/** Three shelves of jars with coloured powder. */
function colourShelf(it: IsoItem): KitSprite {
  const { a, b } = it;
  const dust = ['#2f5fb0', '#3f9a5a', '#b8322c', '#e0b03a', '#7a4aa0', '#e8e4da', '#2a2a2e', '#d9782c', '#4fb0b8'];
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, 0.8, 50, wood('#6b4a30', 'z', 3));
    for (const i of [0, a - 1]) k.box(i, 0, 0, 1, b, 50, wood('#7a5434', 'z'));
    [0, 14, 28, 42].forEach((z) => k.box(0, 0, z, a, b, 1.6, wood('#8a6440', 'i')));
    k.box(-0.4, -0.2, 50, a + 0.8, b + 0.4, 1.6, '#7a5434', { soft: 0.3 });
    [15.6, 29.6].forEach((z, r) => {
      for (let n = 0; n < 5; n++) {
        const [i, j] = [3 + n * ((a - 6) / 4), b / 2 + 0.6];
        const c = dust[(n + r * 5) % dust.length];
        k.tube(i, j, z, 1.6, 8, (q) => (q.f ? (q.v > 6.4 ? '#cfd9d6' : Math.abs(q.u - 0.125) < 0.13 && q.v > 2 && q.v < 4.6 ? PAPER : c) : c), { gloss: true });
        k.tube(i, j, z + 8, 1.1, 1.8, '#8a6440');
      }
    });
    for (let n = 0; n < 4; n++) k.box(1.6 + n * ((a - 2.8) / 4), 1.6, 1.6, 3.2, 4.4, 8, (q) => (q.f === 2 && Math.abs(q.u - 1.6) < 0.9 && Math.abs(q.v - 4) < 1.4 ? PAPER : shade('#5f6f6a', 0.9 + (n % 3) * 0.1)), { soft: 0.4 });
    k.box(3, 1.4, 43.6, 9, 4, 3, '#35523f', { soft: 0.3 });
    k.box(3.4, 1.6, 46.6, 8, 4, 2.4, '#7a3f1f', { soft: 0.3 });
  });
}

/** A clear marble with a blue ribbon in it. */
function glassMarble(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(4, 4, (k) => {
    k.ell(2, 2, z + 3.4, 1.4, 1.4, 3.4, (q) => {
      const y = (q.z - z - 3.4) / 3.4;
      const s = Math.sin(y * 3 + 0.6) * 0.8;
      return Math.abs((q.i - q.j) * 0.6 - s) < 0.42 ? '#2f6fc9' : y > 0.35 ? '#eef8f4' : '#bfe0d8';
    }, { gloss: true });
  });
}

/** An hourglass on brass feet, a thin thread of sand falling in it. */
function hourglass(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(6, 6, (k, f) => {
    k.tube(3, 3, z, 2.7, 1.4, BRASS, { gloss: true });
    for (const [i, j] of [[0.9, 3], [3, 0.9], [5.1, 3], [3, 5.1]]) k.rod([i, j, z + 1.4], [i, j, z + 17], 0.24, shade(BRASS, 0.85));
    k.turn(3, 3, [[z + 1.6, 1.8], [z + 4, 1.5], [z + 6, 0.5]], '#ecd9a4');
    k.wire([3, 3, z + 6 + f * 0.5], [3, 3, z + 10], '#ecd9a4');
    k.turn(3, 3, [[z + 9.6, 0.3], [z + 12.6, 1.6]], '#ecd9a4');
    k.turn(3, 3, [[z + 1.4, 1.9], [z + 5, 1.8], [z + 9.2, 0.4], [z + 13.4, 1.8], [z + 17, 1.9]], '#d8f0ec', { alpha: 0.34, gloss: true });
    k.tube(3, 3, z + 17, 2.7, 1.4, BRASS, { gloss: true });
  }, 2, 2);
}

/** A stone foot with a lump of melted red and gold glass; for a moment it looks like a face. */
function faceLump(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [ci, cj] = [a / 2, b / 2];
  return prop(a, b, (k) => {
    k.box(0.6, 0.6, 0, a - 1.2, b - 1.2, 2.4, '#8d867a', { soft: 0.4 });
    k.box(1.8, 1.8, 2.4, a - 3.6, b - 3.6, 17, grit('#a39c8e', 0.08), { soft: 0.4 });
    k.box(0.8, 0.8, 19.4, a - 1.6, b - 1.6, 2, '#b3ab9c', { soft: 0.4 });
    k.ell(ci, cj, 29, 3.1, 2.8, 9, (q) => {
      // seen from the front: two closed eyes, the line of a nose and a mouth
      const x = (q.i - ci - (q.j - cj)) / 1.6;
      const y = (q.z - 29) / 5;
      const lid = Math.abs(x) - 1.05;
      const eye = Math.abs(lid) < 0.6 && Math.abs(y - 0.3 - lid * lid * 0.5) < 0.13;
      const mouth = Math.abs(x) < 0.8 && Math.abs(y + 0.66 - x * x * 0.16) < 0.12;
      const nose = Math.abs(x - 0.16) < 0.18 && y < 0.2 && y > -0.3;
      const n = noise(q.i * 0.7 + 4, q.z * 0.22, 8);
      const c = n > 0.62 ? '#e8a53a' : n > 0.4 ? '#d2603a' : '#b03c38';
      return eye || mouth ? shade(c, 0.6) : nose ? shade(c, 1.18) : c;
    }, { gloss: true });
    k.ell(ci + 1.6, cj + 1.2, 23.6, 1.9, 1.7, 2.4, '#b03c38', { gloss: true });
  });
}

const ROSE = ['#d8606a', '#e0a93a', '#5a9ad0', '#5fae72', '#a478c8', '#e08a4a', '#4fb3b0', '#d9c24a'];

/** Light on the floor: the round window in its eight colours, or the `glow` of the fire. */
function lightPatch(it: IsoItem): KitSprite {
  const { a, b } = it;
  const at = (u: number, v: number): V3 => [u * a, v * b, 0.05];
  return prop(a, b, (k, f) => {
    if (it.p.glow) {
      // three pools, one in the other: the light gets thinner towards the edge
      for (const r of [1, 0.74, 0.46]) k.quad(at(0, 0), at(1, 0), at(1, 1), at(0, 1), (q) => (Math.hypot(q.u * 2 - 1, q.v) < r - (f % 2) * 0.03 ? '#ffb255' : null), { alpha: 0.13 });
      return;
    }
    k.quad(at(0, 0), at(1, 0), at(1, 1), at(0, 1), (q) => {
      const [x, y] = [q.u * 2 - 1, q.v * 2 - 1];
      const d = Math.hypot(x, y);
      if (d > 0.98) return null;
      const t = ((Math.atan2(y, x) / Math.PI + 1) * 4 + 0.5) % 8;
      if (d > 0.93 || Math.abs(d - 0.34) < 0.025 || (d > 0.34 && Math.abs(t - Math.round(t)) * d < 0.045)) return null;
      return d < 0.34 ? '#fff6dc' : ROSE[Math.floor(t) % 8];
    }, { alpha: 0.46 });
  }, it.p.glow ? 2 : 1, 4, false);
}

export const CHAPTER_016_PROPS: PropSet = {
  glassFurnace,
  logStack,
  glassTable,
  culletCrate,
  sandHeap,
  sandSacks,
  coolingOven,
  paneRack,
  leadBench,
  blowBench,
  colourShelf,
  glassMarble,
  hourglass,
  faceLump,
  lightPatch,
};
