/** Props of Chapter 10, Meridian: the hall of nine things, the great clock and the centre with its fifty lamps. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { PORTRAIT, keeperPixel } from '../../assets/procedural/chapters/keepers';
import { h2, px, shade } from '../raster';
import { ZS, grit, noise, propMaker, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, HOLE, STEEL, glint, lift, prop, type PropSet } from './kit';

const PAPER = '#efe6cc';
const OAK = '#5b3d26';
const STONE = '#a9a28d';
const NIGHT = '#27365c';
const GLOW = '!#ffe9a8';

const tall = propMaker(140, 20);
const TAU = Math.PI * 2;

/** A shaft of light over (i, j) from z0 up to z1, thin enough that taps go through it. */
function beam(k: Kit, i: number, j: number, z0: number, z1: number, w0: number, w1: number, c: string) {
  k.after((ctx) => {
    for (let z = z0; z < z1; z++) {
      const t = (z - z0) / (z1 - z0);
      const w = w0 + (w1 - w0) * t;
      const q = k.at(i, j, z);
      const fade = 1 - t * t;
      px(ctx, q.x - w, q.y - 1, 2 * w, 1, `rgba(${c},${(0.09 * fade).toFixed(3)})`);
      px(ctx, q.x - w / 2, q.y - 1, w, 1, `rgba(${c},${(0.055 * fade).toFixed(3)})`);
    }
  });
}

/** Dust in such a light. `w`: how far apart, in steps. */
function dust(k: Kit, i: number, j: number, w: number, c: string) {
  k.after((ctx) => {
    for (let s = 0; s < 26; s++) {
      const q = k.at(i + ((h2(s, 1) % 100) / 100 - 0.5) * w, j + ((h2(s, 2) % 100) / 100 - 0.5) * w, 8 + (h2(s, 3) % 100));
      px(ctx, q.x, q.y, 1, 1, `rgba(${c},0.7)`);
    }
  });
}

/** The great round seal in the floor: crescent and eye, and a line to each thing. `rays`: their angles; `lit`: light runs along them. */
function hallSeal(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  const rays = String(it.p.rays ?? '').split(',').map((d) => (Number(d) * Math.PI) / 180);
  const lit = !!it.p.lit;
  return prop(a, b, (k) => {
    k.tube(m, m, 0, m - 0.4, 0.3, (h) => {
      const [x, y] = [h.i - m, h.j - m];
      const d = Math.hypot(x, y);
      if (d > m - 2) return '#8f7434';
      for (const r of rays) {
        const along = x * Math.cos(r) + y * Math.sin(r);
        const off = Math.abs(x * Math.sin(r) - y * Math.cos(r));
        if (along < 6 || along > 38) continue;
        if (lit && off < 0.7) return '!#fff6d2';
        if (lit && off < 1.9) return '!#8ea3d6';
        if (!lit && off < 0.55 && d > 25) return '#a88a45';
      }
      if (d > 30.6 && d < 32) return '#b4924a';
      const tile = noise(x * 0.7, y * 0.7, 5);
      if (d >= 32) {
        const turn = ((Math.atan2(y, x) / TAU + 1) * 36) % 1;
        return turn < 0.05 || Math.abs(d - 41) < 0.25 ? '#6f6a5b' : shade('#96907c', 0.92 + tile * 0.16);
      }
      // the seal as the player sees it: X to the right, Y down
      const [X, Y] = [(x - y) / 1.414, (x + y) / 1.414];
      const moon = Math.hypot(X, Y) < 26 && Math.hypot(X - 8, Y + 6) > 21.5;
      if (moon) return shade('#c9a14a', 0.92 + tile * 0.2);
      const lid = 8.6 * (1 - (X / 16) ** 2);
      if (Math.abs(X) < 16 && Math.abs(Y) < lid) {
        if (Math.abs(Y) > lid - 1.5) return '#c9a14a';
        return Math.hypot(X, Y) < 6 ? '#4a6aa0' : '#d9d0b4';
      }
      return shade(NIGHT, 0.88 + tile * 0.26);
    });
  });
}

/** The nine-sided mirror, its middle at (i, j, z). */
function mirror9(k: Kit, i: number, j: number, z: number) {
  const face = (h: Hit) => {
    const n = Math.floor(h.u * 9 + 0.2);
    return (h.u * 9 + 0.2) % 1 < 0.08 ? '!#8fb2c9' : ['!#ffffff', '!#d5ecf6', '!#b5d6e8', '!#eaf7fb', '!#c3e0ee'][n % 5];
  };
  k.turn(i, j, [[z - 4.6, 0.3], [z - 1.6, 2.2], [z + 1.6, 2.2], [z + 4.6, 0.3]], face, { nu: 36, gloss: true });
}

/** The thin brass stand in the middle of the hall. `light`: moonlight falls on it; `mirror`: the mirror sits in the fork. */
function lightStand(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  return tall(a, b, (k, f) => {
    k.turn(m, n, [[0, 4.6], [1.4, 4.4], [2.6, 2.2], [4.4, 1], [15, 0.7], [16, 1.5], [17.4, 0.7], [27, 0.6], [28.4, 1.7]], BRASS, { gloss: true });
    for (const s of [-1, 1]) k.path([[m, n, 28], [m + s * 1.9, n - s * 1.9, 30], [m + s * 2.3, n - s * 2.3, 34], [m + s * 2.1, n - s * 2.1, 37]], 0.42, BRASS, { gloss: true });
    if (it.p.mirror) mirror9(k, m, n, 34);
    if (it.p.light) {
      beam(k, m, n, it.p.mirror ? 34 : 1, 132, it.p.mirror ? 4 : 12, 17, '224,236,255');
      dust(k, m, n, 7, '236,242,255');
      if (it.p.mirror) glint(k, m + (f ? 1.2 : -0.6), n + (f ? -0.4 : 1.2), 35 + f * 2);
    }
  }, it.p.mirror ? 2 : 1, 1.2);
}

const DIGITS: Record<number, string> = { 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111' };
/** Where the things stand: the top of a plinth. */
const TOP = 25;

/** What stands on each plinth; (m, m) is its middle. */
const THINGS: ((k: Kit, m: number, f: number) => void)[] = [
  // 1: the lens of a telescope, turned up
  (k, m) => {
    k.turn(m, m, [[TOP, 2.8], [TOP + 1, 2.4], [TOP + 2, 0.6], [TOP + 6, 0.5]], OAK);
    const ring = (r: number, c: string | ((h: Hit) => string), alpha = 1) => k.skin(28, 4, (u, v) => {
      const [x, y] = [Math.cos(u * TAU) * r * v, Math.sin(u * TAU) * r * v];
      return [m + (x - y) * 0.6 + y * 0.18, m + (-x - y) * 0.6 + y * 0.9, TOP + 11 + y * 1.9];
    }, c, { alpha, gloss: true });
    ring(3.9, (h) => (h.v > 0.78 ? BRASS : Math.abs(h.v - 0.4) < 0.1 ? '#e6f6fb' : '#9fd0e0'));
  },
  // 2: an index card with mirror writing
  (k, m) => {
    k.box(m - 3.4, m - 1, TOP, 6.8, 2.6, 1.6, OAK, { soft: 0.3 });
    k.box(m - 3.4, m, TOP + 1.4, 6.8, 0.5, 14, (h) => {
      if (h.f !== 2) return '#d8caa0';
      if (h.v > 11.6) return '#c98b7a';
      const row = Math.floor(h.v / 2.2);
      return h.v % 2.2 > 1.2 && h.v > 2 && h.u > (row % 2 ? 2.2 : 0.8) && h.u < 6 && h2(Math.floor(h.u * 2), row, 3) % 5 ? '#4a3a28' : '#f3ecd8';
    });
  },
  // 3: a stone bowl with a valve wheel under the water
  (k, m) => {
    k.turn(m, m, [[TOP, 2.2], [TOP + 1.6, 1.8], [TOP + 3, 2.6], [TOP + 6, 3.9], [TOP + 8, 4.1]], grit('#8f988f', 0.1), { gloss: false });
    k.tube(m, m, TOP + 7, 3.7, 0.7, (h) => {
      const d = Math.hypot(h.u, h.v);
      if (Math.abs(d - 2) < 0.42 || (d < 2 && (Math.abs(h.u) < 0.3 || Math.abs(h.v) < 0.3))) return '#a8463e';
      return noise(h.i * 1.6, h.j * 1.6, 2) > 0.7 ? '#a7dbe2' : '#5fa9b8';
    }, { gloss: true });
  },
  // 4: a pocket watch on its stand
  (k, m) => {
    k.box(m - 2.6, m - 1, TOP, 5.2, 3, 1.4, OAK, { soft: 0.3 });
    k.wheel('j', m, m + 0.4, TOP + 9, 3.2, 1.2, (h) => {
      const d = Math.hypot(h.u, h.v);
      if (h.f || d > 2.7) return BRASS;
      const a = (Math.atan2(h.u, h.v) / TAU + 1) % 1;
      if (d < 0.4 || (d < 2 && Math.min(Math.abs(a - 0.13), 1) < 0.035) || (d < 1.4 && Math.abs(a - 0.72) < 0.05)) return '#1f1a16';
      return d > 2.1 && (a * 12) % 1 < 0.2 ? '#4a3a28' : '#f7f1df';
    }, { gloss: true });
    k.tube(m, m + 0.4, TOP + 16.4, 0.7, 1.6, BRASS, { gloss: true });
    k.path([[m, m, TOP + 18.5], [m + 2, m, TOP + 16], [m + 3.4, m + 0.6, TOP + 8], [m + 3.4, m + 2, TOP + 0.6]], 0.28, '#d8b660');
  },
  // 5: a puppet on its strings
  (k, m, f) => {
    const s = f ? 0.3 : -0.3;
    // x runs to the right on the screen
    const at = (x: number, z: number): V3 => [m + 0.6 + x / 2, m + 0.6 - x / 2, TOP + z];
    k.rod(at(-6.4, 0), at(-6.4, 24), 0.42, OAK);
    k.rod(at(-6.4, 24), at(0.6, 24), 0.38, OAK);
    k.wire(at(0, 24), at(0, 21), '#e8e2d0', 0.8);
    k.rod(at(-3.6, 21), at(3.6, 21), 0.42, '#b07a48');
    for (const [x, u, z] of [[-3.4, -3.2, 9], [0, 0, 15], [3.4, 3.2, 9]]) k.wire(at(x, 21), at(u + s, z), '#e8e2d0', 0.7);
    k.ell(at(s, 0)[0], at(s, 0)[1], TOP + 13.4, 1.2, 1.2, 2.7, (h) => (h.z > TOP + 14.6 ? '#7a2f3a' : '#e0b489'));
    k.ell(at(s, 0)[0], at(s, 0)[1], TOP + 7.8, 1.1, 1.1, 3.4, '#b5352c');
    for (const x of [-1, 1]) {
      k.rod(at(x + s, 5.4), at(x * 1.2 - s, 1.4), 0.42, '#33405e');
      k.rod(at(x * 1.4 + s, 9.6), at(x * 3.2 + s, 9), 0.36, '#e0b489');
    }
  },
  // 6: a hand lantern
  (k, m, f) => {
    k.tube(m, m, TOP, 2.9, 1.6, STEEL, { gloss: true });
    k.tube(m, m, TOP + 1.6, 2, 7, f ? '!#ffd98a' : '!#ffcf70', { gloss: true });
    for (let c = 0; c < 6; c++) k.rod([m + Math.cos(c * 1.05 + 0.3) * 2.3, m + Math.sin(c * 1.05 + 0.3) * 2.3, TOP + 1.6], [m + Math.cos(c * 1.05 + 0.3) * 2.3, m + Math.sin(c * 1.05 + 0.3) * 2.3, TOP + 8.6], 0.24, '#59646c');
    k.turn(m, m, [[TOP + 8.6, 2.9], [TOP + 10.4, 1.7], [TOP + 11.6, 1.2], [TOP + 13, 0.3]], '#b5352c', { gloss: true });
    k.path(Array.from({ length: 11 }, (_, s): V3 => [m + Math.cos((s / 10) * Math.PI) * 2.6, m - Math.cos((s / 10) * Math.PI) * 2.6, TOP + 9 + Math.sin((s / 10) * Math.PI) * 9.6]), 0.42, '#d9b98a');
  },
  // 7: a sprout under a glass dome
  (k, m) => {
    k.tube(m, m, TOP, 3.9, 1, OAK);
    k.tube(m, m, TOP + 1, 1.6, 4, '#a8603c', { r2: 2.1 });
    k.tube(m, m, TOP + 5, 1.9, 0.4, '#3b2a1c');
    k.path([[m, m, TOP + 5], [m + 0.3, m, TOP + 8], [m - 0.1, m, TOP + 11]], 0.32, '#7fbf5c');
    for (const s of [-1, 1]) k.ell(m + s * 1, m - s * 1, TOP + 11.4, 1.2, 0.6, 1.3, '#9ad672', { yaw: 0.785 });
    k.turn(m, m, [[TOP + 1, 3.5], [TOP + 9, 3.5], [TOP + 13, 2.9], [TOP + 15.6, 1.6], [TOP + 16.6, 0.2]], '#dff0ee', { alpha: 0.26, gloss: true });
    k.ell(m, m, TOP + 17.4, 0.6, 0.6, 1.2, BRASS);
  },
  // 8: a pulley, the cabin up and the weight down
  (k, m) => {
    k.box(m - 3.6, m - 1.6, TOP, 7.2, 3.2, 1, OAK, { soft: 0.3 });
    k.rod([m, m - 1, TOP + 1], [m, m - 1, TOP + 18], 0.5, STEEL);
    k.wire([m - 2.4, m + 0.4, TOP + 17], [m - 2.4, m + 0.4, TOP + 12], '#d8dde2', 0.8);
    k.wire([m + 2.4, m + 0.4, TOP + 17], [m + 2.4, m + 0.4, TOP + 5.6], '#d8dde2', 0.8);
    k.wheel('j', m, m, TOP + 17, 2.5, 0.9, (h) => (h.f || Math.hypot(h.u, h.v) > 1.9 ? BRASS : Math.hypot(h.u, h.v) < 0.6 || (Math.atan2(h.v, h.u) / TAU + 1) * 5 % 1 < 0.35 ? '#a8843a' : HOLE));
    k.box(m - 3.8, m - 0.8, TOP + 7.4, 2.8, 2.4, 4.8, (h) => (h.f && h.v > 1.8 && h.v < 3.8 ? '#bfe0ea' : '#b5352c'), { soft: 0.4 });
    k.tube(m + 2.4, m + 0.4, TOP + 1.6, 1.5, 3.8, '#5a646b', { gloss: true });
  },
  // 9: a map with one square left out
  (k, m) => {
    k.box(m - 3.8, m - 0.6, TOP, 7.6, 2.2, 1, OAK, { soft: 0.3 });
    k.box(m - 3.8, m, TOP + 1, 7.6, 0.7, 16, (h) => {
      if (h.f !== 2 || h.u < 0.5 || h.u > 7.1 || h.v < 1 || h.v > 15) return OAK;
      if (Math.abs(h.u - 3.8) < 1.05 && Math.abs(h.v - 8) < 2.4) return '#fffaf0';
      if (h.u % 1.65 < 0.2 || h.v % 3.6 < 0.4) return '#c9b98c';
      return noise(h.u * 0.9, h.v * 0.4, 4) < 0.44 ? '#8fb8bc' : PAPER;
    });
  },
];

/** A stone plinth with a thing on it (`n` 1 to 9) and its number on a plate that can be read when `lit`. */
function tracePlinth(it: IsoItem): KitSprite {
  const { a } = it;
  const n = Number(it.p.n);
  const lit = !!it.p.lit;
  const m = a / 2;
  const plate = (h: Hit) => {
    if (!h.f) return STONE;
    const x = h.u - (a - 4) / 2;
    const y = h.v - 11;
    if (h.f === 1 || Math.abs(x) > 2.7 || Math.abs(y) > 7.4) return grit(STONE, 0.07)(h);
    if (Math.abs(x) > 2.3 || Math.abs(y) > 6.6) return BRASS;
    const [c, r] = [Math.floor((x + 1.5) / 1), Math.floor((5 - y) / 2)];
    const on = c >= 0 && c < 3 && r >= 0 && r < 5 && DIGITS[n][r * 3 + c] === '1';
    return on ? (lit ? '!#fff3c0' : '#2c3146') : lit ? '!#4b5a94' : '#262b3e';
  };
  return prop(a, a, (k, f) => {
    k.box(0.8, 0.8, 0, a - 1.6, a - 1.6, 2.4, grit('#8d8775', 0.08), { soft: 0.4 });
    k.box(2, 2, 2.4, a - 4, a - 4, TOP - 5, plate);
    k.box(1, 1, TOP - 2.6, a - 2, a - 2, 2.6, grit('#bcb5a0', 0.06), { soft: 0.4 });
    THINGS[n - 1](k, m, f);
  }, n === 5 || n === 6 ? 2 : 1, 1.4);
}

/** The small light where the mirror lies: it comes and goes. */
function sparkle(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(it.a, it.b, (k, f) => {
    k.ell(1, 1, z + 2, 0.8, 0.8, 1.9, GLOW);
    k.after((ctx) => {
      const q = k.at(1, 1, z + 2);
      const r = [5, 7, 4, 2][f];
      px(ctx, q.x - 0.5, q.y - r, 1, 2 * r, '#fffbe6');
      px(ctx, q.x - r, q.y - 0.5, 2 * r, 1, '#fffbe6');
      for (const [x, y] of [[-1.5, -1.5], [0.5, -1.5], [-1.5, 0.5], [0.5, 0.5]]) px(ctx, q.x + x, q.y + y, 1, 1, '#ffe08a');
    });
  }, 4, 5);
}

/** The four portraits leaning against the wall; `empty`: only their sheet is left. */
function portraitStack(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    if (it.p.empty) {
      k.skin(24, 10, (u, v) => [1 + u * (a - 2), 1 + v * (b - 2), 1.2 + noise(u * 9, v * 4, 3) * 4.2 * Math.sin(u * Math.PI) ** 0.4 * Math.sin(v * Math.PI) ** 0.5], (h) => shade('#cfc8b8', 0.86 + noise(h.i * 0.8, h.j * 0.8, 6) * 0.24));
      return;
    }
    ['cartographer', 'astronomer', 'botanist', 'puppeteer'].forEach((who, s) => {
      const i = 0.6 + s * ((a - 13) / 3);
      const foot = 5 + (s % 2) * 1.8;
      const at = (u: number, v: number): V3 => [i + u * 12.6, foot - (1 - v) * 3.6, (1 - v) * 31 + 0.4];
      const edge: [V3, V3] = [at(1, 0), at(1, 1)];
      k.quad(edge[0], [edge[0][0], edge[0][1] - 0.9, edge[0][2]], [edge[1][0], edge[1][1] - 0.9, edge[1][2]], edge[1], '#8a6a2e');
      k.skin(8, 8, at, (h) => {
        const [x, y] = [h.u * 30 - 2, h.v * 36 - 2];
        if (x < 0 || y < 0 || x >= PORTRAIT.w || y >= PORTRAIT.h) return BRASS;
        return keeperPixel(who, x, y);
      });
    });
  });
}

/** Closed umbrellas in a brass bucket. */
function umbrellaStand(it: IsoItem): KitSprite {
  const [m, n] = [it.a / 2, it.b / 2];
  return prop(it.a, it.b, (k) => {
    ([[-1.3, 0.6, '#33405e', 0.5], [1.1, -0.9, '#7a2f3a', 2.2], [0.9, 1.3, '#3c5c30', 4]] as const).forEach(([di, dj, c, t]) => {
      const top: V3 = [m + di * 1.5, n + dj * 1.5, 29];
      k.rod([m + di * 0.6, n + dj * 0.6, 4], [m + di * 1.35, n + dj * 1.35, 24], 1.15, (h) => (Math.floor(h.z * 0.7 + h.i * 3) % 3 ? c : shade(c, 0.72)), 0.7);
      k.rod([m + di * 1.35, n + dj * 1.35, 24], top, 0.32, '#2b2119');
      k.path([top, [top[0] + Math.cos(t) * 0.7, top[1] + Math.sin(t) * 0.7, 31.4], [top[0] + Math.cos(t) * 1.7, top[1] + Math.sin(t) * 1.7, 31], [top[0] + Math.cos(t) * 1.9, top[1] + Math.sin(t) * 1.9, 28.8]], 0.42, '#8a5a34');
    });
    k.tube(m, n, 0, 3, 13, (h) => (h.f && (h.v < 1 || h.v > 12 || Math.abs(h.v - 6.5) < 0.5) ? '#e2c67c' : h.f ? BRASS : Math.hypot(h.u, h.v) > 2.9 ? BRASS : HOLE), { r2: 3.4, gloss: true });
  });
}

/** A long coat on a stand, with a real pocket. */
function coatStand(it: IsoItem): KitSprite {
  const [m, n] = [it.a / 2, it.b / 2];
  const coat = '#37415a';
  return prop(it.a, it.b, (k) => {
    k.turn(m - 1, n - 1, [[0, 2], [0.8, 1.7], [1.8, 0.6], [44, 0.5], [46, 0.9], [47.4, 0.3]], wood(OAK, 'z'));
    for (const t of [0.4, 2.5, 4.6]) k.rod([m - 1, n - 1, 2], [m - 1 + Math.cos(t) * 3, n - 1 + Math.sin(t) * 3, 0.4], 0.45, OAK);
    for (const t of [0.8, 2.4, 4, 5.6]) k.rod([m - 1, n - 1, 41], [m - 1 + Math.cos(t) * 2.4, n - 1 + Math.sin(t) * 2.4, 43.4], 0.3, BRASS);
    k.ell(m + 0.5, n + 0.5, 22, 2.5, 3.1, 15.5, (h) => {
      const x = h.i - m - (h.j - n);
      if (Math.abs(x) < 0.3) return shade(coat, 0.62);
      if (Math.abs(x - 2) < 1 && Math.abs(h.z - 18) < 0.8) return '#6a7796';
      if (Math.abs(x - 0.8) < 0.28 && h.z % 6 < 1.2 && h.z > 12) return BRASS;
      return shade(coat, 0.9 + noise(h.i * 1.4, h.z * 0.18, 3) * 0.24);
    }, { keep: (_i, _j, z) => z > 7 });
    for (const s of [-1, 1]) k.path([[m + 0.4 + s * 1.7, n + 0.4 - s * 1.7, 35], [m + 0.8 + s * 2.6, n + 0.8 - s * 2.6, 27], [m + 1 + s * 2.6, n + 1 - s * 2.6, 17]], 1, coat);
    k.ell(m + 0.4, n + 0.4, 36.4, 2, 2, 3, shade(coat, 1.16));
  });
}

/** The badge of the society, on its small cushion. */
function meridianBadge(it: IsoItem): KitSprite {
  const z = lift(it);
  const m = it.a / 2;
  return prop(it.a, it.b, (k) => {
    k.box(0.2, 0.2, z, it.a - 0.4, it.b - 0.4, 1.4, '#7a2f3a', { soft: 0.6 });
    k.tube(m, it.b / 2, z + 1.4, 1.9, 0.6, (h) => (h.f || (Math.hypot(h.u, h.v) > 1.1 && h.u - h.v < 1) ? BRASS : '#33405e'), { gloss: true });
    glint(k, m + 0.6, it.b / 2, z + 3);
  });
}

/** The great clock against the left wall. `at`: minutes of the half day; `run`: the pendulum swings. */
function greatClock(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = b / 2;
  const at = Number(it.p.at ?? 0);
  const run = !!it.p.run;
  const R = 7.2;
  return prop(a, b, (k, f) => {
    const body = wood('#6d4529', 'z');
    k.box(0, 0.6, 0, a, b - 1.2, 5, wood('#4e301c', 'j'), { soft: 0.4 });
    k.box(0.6, 2, 5, a - 2, b - 4, 18, (h) => {
      if (h.f !== 1) return body(h);
      const x = Math.abs(h.u - (b - 4) / 2);
      // the brass plate, then the window of the pendulum
      if (h.v > 13) return x < 9 && h.v < 17.2 ? (h.v > 14.4 && h.v < 16 && x < 7.6 && h2(Math.floor(h.u * 1.6), 3) % 5 ? '#4a3510' : '#e2c67c') : body(h);
      return x < 5.6 && h.v > 1 && h.v < 12 ? (x > 5 || h.v < 2 || h.v > 11 ? BRASS : '#1c130c') : body(h);
    });
    const s = run ? [-2.6, 0, 2.6, 0][f] : 0;
    k.rod([a - 1.2, m, 16], [a - 1.2, m + s, 9.4], 0.28, '#e2c67c');
    k.wheel('i', a - 1.1, m + s, 9.4, 1.6, 0.5, BRASS, { gloss: true });
    k.box(0, 0.4, 23, a - 0.6, b - 0.8, 2, wood('#4e301c', 'j'), { soft: 0.3 });
    k.box(0.8, 1.4, 25, a - 2.4, b - 2.8, 38, body);
    k.box(0, 0.2, 63, a - 0.4, b - 0.4, 2.4, wood('#4e301c', 'j'), { soft: 0.4 });
    k.wheel('i', a - 1.6, m, 44, R + 0.2, 1.2, (h) => {
      const d = Math.hypot(h.u, h.v);
      if (h.f || d > R - 0.9) return BRASS;
      // seen from the front, +j runs to the left
      const t = (Math.atan2(-h.u, h.v) / TAU + 1) % 1;
      const hand = (turn: number, len: number, w: number) => {
        const [x, y] = [Math.sin(turn * TAU), Math.cos(turn * TAU)];
        const along = -h.u * x + h.v * y;
        return along > -1 && along < len && Math.abs(-h.u * y - h.v * x) < w;
      };
      if (d < 0.7) return '#a83232';
      if (hand((at % 720) / 720, 3.5, 0.55) || hand((at % 60) / 60, 5.4, 0.36)) return '#1f1a16';
      const tick = (t * 12 + 0.5) % 1;
      if (d > R - 2.5 && d < R - 1.3 && Math.abs(tick - 0.5) < (Math.round(t * 12) % 3 ? 0.05 : 0.12)) return '#2b2119';
      return run ? '#fff6da' : '#f0e6cb';
    }, { gloss: true });
  }, run ? 4 : 1, 2);
}

/** The clockmaker's bench: screwdrivers in a rack, an oil bottle half full, a small hammer, a clock taken apart. */
function clockBench(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 17;
  return prop(a, b, (k) => {
    for (const [i, j] of [[1, 1], [a - 3, 1], [1, b - 3], [a - 3, b - 3]]) k.box(i, j, 0, 2, 2, T - 3, wood('#6d4529', 'z'));
    k.box(1.4, 1.4, 4, a - 2.8, b - 2.8, 1.2, wood('#7d5636', 'i'));
    k.box(0.8, 1, T - 6, a - 1.6, b - 2, 3.2, (h) => (h.f === 2 && (Math.abs(h.u - 6) < 0.8 || Math.abs(h.u - a + 7.6) < 0.8) && h.v > 1 && h.v < 2.4 ? BRASS : wood('#7d5636', 'i')(h)));
    k.box(0, 0, T - 3, a, b, 3, wood('#a4744a', 'i', 3));
    k.box(7, 3, T, 11, 7, 0.4, '#3f5a4c');
    // the rack
    k.box(2, 0.6, T, 13, 1.6, 3, wood('#7d5636', 'i'));
    for (let n = 0; n < 6; n++) k.rod([3 + n * 2.1, 1.4, T + 3], [3 + n * 2.1, 1.4, T + 7 + (n % 3)], 0.42, ['#c0392b', '#d9a520', '#2f74a8'][n % 3]);
    // the oil bottle
    k.turn(a - 4, 3.4, [[T, 1.5], [T + 5, 1.5], [T + 7, 0.7], [T + 9, 0.6]], (h) => (h.z < T + 3.4 ? '#c98a22' : '#cfe3dc'), { gloss: true });
    k.tube(a - 4, 3.4, T + 9, 0.7, 1.2, '#8a5a34');
    // the hammer
    k.rod([a - 8, b - 1.6, T + 0.7], [a - 2.4, b - 3.4, T + 0.7], 0.42, '#8a5a34');
    k.rod([a - 3, b - 5, T + 1], [a - 1.8, b - 2, T + 1], 0.75, STEEL);
    // the open clock and its wheels
    k.tube(10.4, 6.4, T + 0.4, 2.8, 1.2, (h) => (h.f || Math.hypot(h.u, h.v) > 2.3 ? BRASS : Math.hypot(h.u, h.v) < 0.5 ? '#a83232' : '#f3ead2'), { gloss: true });
    for (const [i, j, r] of [[15, 5, 1.4], [16.4, 8, 0.9], [14, 8.6, 0.7]]) k.tube(i, j, T + 0.4, r, 0.5, (h) => (Math.hypot(h.u, h.v) < r * 0.35 ? HOLE : '#e2c67c'), { gloss: true });
  });
}

/** A pale column with brass rings and stars. */
function starColumn(it: IsoItem): KitSprite {
  const m = it.a / 2;
  return prop(it.a, it.b, (k) => {
    const pale = grit('#b9b3a2', 0.06);
    k.box(0, 0, 0, it.a, it.b, 5, pale, { soft: 0.4 });
    k.tube(m, m, 5, m - 0.8, 2, BRASS, { r2: m - 1.4, gloss: true });
    k.tube(m, m, 7, m - 1.4, 45, (h) => {
      if (Math.abs(h.v - 34) < 0.7 || Math.abs(h.v - 44) < 0.7) return BRASS;
      if (h.v > 34 && h.v < 44) return h2(Math.floor(h.u * 30), Math.floor(h.v / 1.5), 4) % 9 ? NIGHT : '#f0d58c';
      return (h.u * 14) % 1 < 0.14 ? '#948e7d' : pale(h);
    }, { r2: m - 1.6 });
    k.tube(m, m, 52, m - 1.6, 3, BRASS, { r2: m - 0.4, gloss: true });
    k.box(0, 0, 55, it.a, it.b, 3, pale, { soft: 0.3 });
  });
}

/** Brass gears on a frame along the wall, a chain going up. `run`: they turn. */
function clockGears(it: IsoItem): KitSprite {
  const { a, b } = it;
  const run = !!it.p.run;
  const WHEELS: readonly (readonly [j: number, z: number, r: number, teeth: number, c: string])[] = [[9, 26, 7.2, 18, BRASS], [20.4, 36, 5.2, 13, '#b8873a'], [22, 14, 5, 12, '#a7afb5'], [29.4, 25, 3.6, 9, BRASS]];
  return prop(a, b, (k, f) => {
    k.box(0, 0, 0, a, b, 3, wood('#4e301c', 'j'), { soft: 0.4 });
    for (const j of [1.4, b - 2.6]) k.box(0.4, j, 3, 1.4, 1.4, 47, STEEL);
    k.box(0.4, 1.4, 50, 1.4, b - 2.6, 2, STEEL);
    WHEELS.forEach(([j, z, r, teeth, c], w) => {
      const turn = run ? (f / 4) * (w % 2 ? -1 : 1) : 0;
      k.rod([0.6, j, z], [a - 0.6, j, z], 0.6, STEEL);
      k.wheel('i', 2.2 + (w % 2) * 1.2, j, z, r, 1, (h) => {
        if (h.f) return shade(c, 0.8);
        const d = Math.hypot(h.u, h.v);
        const t = (((Math.atan2(h.v, h.u) / TAU) * teeth + turn) % 1 + 1) % 1;
        if (d > r - 0.9) return t < 0.5 ? c : null;
        if (d > r - 2 || d < 1.2) return d < 0.6 ? '#3b2f1c' : c;
        const spoke = (((Math.atan2(h.v, h.u) / TAU) * 5 + (turn * 5) / teeth) % 1 + 1) % 1;
        return spoke < 0.28 ? shade(c, 0.9) : null;
      }, { gloss: true });
    });
    k.after((ctx) => {
      for (let z = 26; z < 56; z += 2) {
        const q = k.at(4, 16.6, z + (run ? f / 2 : 0));
        px(ctx, q.x - 0.5, q.y, z % 4 ? 1 : 1.5, 1.4, z % 4 ? '#6d747a' : '#c4ccd2');
      }
    });
  }, run ? 4 : 1, 5);
}

/** The three weights that drive the clock, hanging from a beam. */
function clockWeights(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const j of [0.6, b - 1.8]) k.box(a / 2 - 0.6, j, 0, 1.2, 1.2, 50, wood('#4e301c', 'z'));
    k.box(a / 2 - 0.8, 0, 50, 1.6, b, 2.4, wood('#4e301c', 'j'));
    [[0.24, 12], [0.5, 22], [0.76, 7]].forEach(([v, z]) => {
      const j = v * b;
      k.wire([a / 2, j, 50], [a / 2, j, z + 14], '#c4ccd2', 1);
      k.tube(a / 2, j, z, 1.8, 12, (h) => (h.f && (h.v < 1 || h.v > 11) ? '#e2c67c' : BRASS), { gloss: true });
      k.tube(a / 2, j, z + 12, 0.7, 1.6, STEEL);
    });
  });
}

/** Fifty lamps on a board along the wall, ten in a row. `n`: how many burn; the next one blinks. */
function fiftyLamps(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = Number(it.p.n ?? 0);
  const [W, H] = [a / 10, 9.4];
  return prop(a, b, (k, f) => {
    k.box(0, 0, 2, a, b, 5 * H + 3, (h) => {
      if (h.f !== 2 || h.u < 0.8 || h.u > a - 0.8 || h.v < 1.4 || h.v > 5 * H + 1.6) return h.f === 2 ? BRASS : wood(OAK, 'i')(h);
      const [c, r] = [Math.floor(h.u / W), 4 - Math.floor((h.v - 1.5) / H)];
      const [x, y] = [(h.u / W - c - 0.5) * W, ((h.v - 1.5) / H - (4 - r) - 0.5) * H / ZS];
      const d = Math.hypot(x, y);
      const lamp = r * 10 + c;
      const on = lamp < n || (lamp === n && f === 1);
      if (d < 1.1) return on ? '!#fff6d0' : '#3c4256';
      if (d < 1.55) return on ? '!#ffc85a' : '#6c7288';
      if (on && d < 2.3) return '!#6a5638';
      return '#20263a';
    });
  }, 2, 1.4);
}

/** The round glass in the floor of the centre; light rises from it up to the city. */
function lightWell(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const R = m - 0.6;
  return tall(a, b, (k) => {
    k.tube(m, n, 0, R, 3, (h) => {
      if (h.f) return h.v > 2 ? '#e2c67c' : STONE;
      const d = Math.hypot(h.u, h.v);
      if (d > R - 2.4) return (Math.atan2(h.v, h.u) / TAU + 1) * 24 % 1 < 0.08 ? '#8f7434' : BRASS;
      const seam = (Math.atan2(h.v, h.u) / TAU + 1) * 9 % 1;
      if (seam * d < 0.6 || Math.abs(d - R * 0.5) < 0.3) return '!#d9a94e';
      return d < R * 0.5 ? '!#fffbe8' : '!#ffeeb8';
    }, { gloss: true });
    beam(k, m, n, 3, 138, 2 * R * 0.95, 2 * R * 0.75, '255,232,170');
    dust(k, m, n, R * 1.5, '255,250,225');
  });
}

/** The book of the watch on its lectern: four signed lines, the fifth filled in when `signed`. */
function watchBook(it: IsoItem): KitSprite {
  const { a, b } = it;
  const at = (u: number, v: number, up = 0): V3 => [u * a, 0.6 + v * (b - 1.2), 30 - v * 8 + up];
  return prop(a, b, (k) => {
    k.box(1.6, 1.6, 0, a - 3.2, b - 3.2, 2.4, grit('#8d8775', 0.08), { soft: 0.4 });
    k.box(3.6, 3, 2.4, a - 7.2, b - 6, 18, grit(STONE, 0.07));
    k.skin(4, 4, (u, v) => at(u, v, -2.4), OAK);
    k.quad(at(0, 1, -2.4), at(1, 1, -2.4), at(1, 1, -4.4), at(0, 1, -4.4), OAK);
    k.skin(14, 6, (u, v) => at(u, v, Math.sin(Math.min(1, Math.abs(u - 0.5) * 5) * 1.57) * 1.8), (h) => {
      if (Math.abs(h.u - 0.5) < 0.02) return '#a89a74';
      const [u, v] = [h.u < 0.5 ? h.u * 2 : h.u * 2 - 1, h.v];
      if (Math.min(u, v, 1 - u, 1 - v) < 0.08) return '#f3ecd8';
      if (h.u < 0.5) return (v * 9) % 1 < 0.35 && u < 0.86 ? '#8a7a5e' : '#f3ecd8';
      // the lines with the signatures: a year, then two letters
      const row = Math.floor((v - 0.1) * 6);
      const y = ((v - 0.1) * 6) % 1;
      if (row > 4) return '#f3ecd8';
      if (y > 0.84) return '#cdbf98';
      if (row < 4 && u > 0.1 && u < 0.36) return y > 0.36 && y < 0.7 ? '#8a7a5e' : '#f3ecd8';
      if ((row < 4 || it.p.signed) && u > 0.46 && u < 0.9 && Math.abs(y - 0.5 - Math.sin(u * 44 + row) * 0.2) < 0.17) return row === 4 ? '#2e55a5' : '#2b2119';
      return '#f3ecd8';
    });
    k.quad(at(0, 1, 1.6), at(1, 1, 1.6), at(1, 1, -2), at(0, 1, -2), (h) => (h.z % 0.8 < 0.3 ? '#cfc29c' : PAPER));
    k.quad(at(0.52, 1, 1), at(0.57, 1, 1), at(0.57, 1.05, -7), at(0.52, 1.05, -7), '#a83232');
    if (it.p.signed) k.rod(at(0.12, 0.84, 2.6), at(0.42, 0.97, 2.8), 0.32, '#2b2119');
  });
}

export const CHAPTER_010_PROPS: PropSet = { hallSeal, lightStand, tracePlinth, sparkle, portraitStack, umbrellaStand, coatStand, meridianBadge, greatClock, clockGears, clockWeights, clockBench, starColumn, fiftyLamps, lightWell, watchBook };
