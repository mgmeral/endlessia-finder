/** Props of Chapter 8, Counterweight: a cable car station on a summit, its machines, its cabins and a lot of snow. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { faceLabel } from '../furniture-kit';
import { h2, shade } from '../raster';
import { ZS, grit, noise, propMaker, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, HOLE, STEEL, glint, lift, prop, type PropSet } from './kit';

const RED = '#b5352c';
const YELLOW = '#d9a92f';
const IRON = '#4b565c';
const ICE = '#cfe8f2';
const DISCS = [5, 10, 20, 40, 80, 160];

const tall = propMaker(140, 20);

/** Snow: white, blue where it is hollow. */
const snow = (seed = 0) => (h: Hit) => {
  const n = noise(h.i * 0.8 + seed, h.j * 0.8 + h.z * 0.2, seed);
  return n > 0.72 ? '#ffffff' : n < 0.28 ? '#dbe7ef' : '#eff5f9';
};
/** A colour with frost creeping over it. */
const frosted = (c: string, amt = 0.5) => (h: Hit) => (noise(h.i * 0.6 + h.z * 0.12, h.j * 0.6 - h.z * 0.1, 9) < amt * 0.6 || h.nz > 0.8 ? '#dcebf2' : grit(c, 0.08)(h));
/** Icicles along a line at height z. */
function icicles(k: Kit, p: V3, q: V3, n: number, len: number, seed: number) {
  for (let s = 0; s < n; s++) {
    const t = (s + 0.5) / n;
    const l = len * (0.4 + (h2(s, seed) % 60) / 100);
    const at: V3 = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    k.rod(at, [at[0], at[1], at[2] - l], 0.55, ICE, 0.1);
  }
}

/** The great wheel the cabin's rope runs over, in its iron frame above the shaft. `up`: it has turned, the ice is off. */
function hoistWheel(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  const n = b / 2;
  const Z0 = 42;
  const R = 13;
  const up = !!it.p.up;
  const rim = (h: Hit) => {
    if (h.f === 1) return h.v < 0.7 || h.v > 2.7 ? RED : '#3c454b';
    const d = Math.hypot(h.u, h.v);
    if (d > R - 2.2) return d > R - 0.6 ? shade(RED, 0.8) : RED;
    if (d < 2.6) return d < 1 ? BRASS : shade(RED, 0.75);
    const t = (Math.atan2(h.v, h.u) / Math.PI) * 3 + (up ? 0.4 : 0);
    return Math.abs((((t % 1) + 1) % 1) - 0.5) * d < 0.95 ? shade(RED, 0.92) : null;
  };
  return prop(a, b, (k) => {
    // the shaft under the wheel, with a kerb
    k.box(1, 1, 0, a - 2, b - 2, 4, grit('#6b747a', 0.1), { soft: 0.4 });
    k.box(3, 3.4, 4, a - 6, b - 6.8, 0.3, HOLE);
    // two pairs of legs
    for (const j of [1.6, b - 1.6]) {
      for (const i of [5, a - 5]) k.rod([i, j, 4], [m, j, Z0], 0.9, '#5a666d');
      k.box(m - 2.4, j - 1.2, Z0 - 4, 4.8, 2.4, 7, IRON, { soft: 0.3 });
      k.rod([9, j, 20], [a - 9, j, 20], 0.5, '#5a666d');
    }
    k.wheel('j', m, n, Z0, R, 3.4, rim);
    k.wheel('j', m, n, Z0, 1, b - 2, STEEL, { gloss: true });
    // the rope: down into the shaft, and out over the wheel to the gate
    k.rod([m - R, n, Z0], [m - R, n, 4], 0.5, '#9aa4aa');
    k.path(Array.from({ length: 9 }, (_, s): V3 => [m - Math.cos((s / 8) * Math.PI * 0.6) * R, n, Z0 + Math.sin((s / 8) * Math.PI * 0.6) * R * ZS]), 0.5, '#9aa4aa');
    if (up) for (const [x, y, r] of [[4, b - 1, 1], [12, b - 0.4, 0.8], [21, b - 1.4, 1.2], [30, b - 0.6, 0.7]]) k.ell(x, y, 4.4, r, r * 0.7, r * 1.3, ICE, { gloss: true });
    else {
      icicles(k, [6, b - 1.2, 18], [a - 9, b - 1.2, 20], 9, 12, 5);
      icicles(k, [m - R + 3, n + 1.8, Z0 - 14], [m + R - 3, n + 1.8, Z0 - 14], 6, 13, 8);
      for (let s = 0; s < 7; s++) k.ell(m - R + 3.6 + s * 3.4, n + 0.5, Z0 + Math.sqrt(R * R - (R - 3.6 - s * 3.4) ** 2) * ZS + 0.6, 1.7, 1.5, 1.8, snow(3));
    }
  });
}

/** The engine that froze in 1987: cylinders under snow, icicles from every edge. */
function frozenEngine(it: IsoItem): KitSprite {
  const { a, b } = it;
  const G = '#4f7a6b';
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 5, grit('#7b848a', 0.1), { soft: 0.4 });
    k.box(3, 2.4, 5, 19, b - 5, 15, frosted(G, 0.45), { soft: 0.8 });
    // four finned cylinders
    for (let n = 0; n < 4; n++) k.tube(5.6 + n * 4.6, b / 2 - 0.4, 20, 1.9, 11, (h) => (h.f ? (Math.floor(h.v / 1.6) % 2 ? '#8d989e' : '#5f6a70') : '#dcebf2'));
    k.path([[5.6, b / 2 - 2.6, 27], [21, b / 2 - 2.6, 27]], 0.5, '#8d989e');
    // the flywheel at the end
    k.wheel('i', a - 6, b / 2, 17, 6.4, 3, (h) => {
      const d = Math.hypot(h.u, h.v);
      if (h.f === 1) return frosted('#5a666d', 0.5)(h);
      return d > 4.8 ? frosted('#6b777e', 0.4)(h) : d < 1.4 ? BRASS : Math.abs(((((Math.atan2(h.v, h.u) / Math.PI) * 2.5) % 1) + 1) % 1 - 0.5) < 0.2 ? '#6b777e' : '#2f383d';
    });
    k.path([[4.4, 3, 20], [4.4, 3, 40], [2.6, 3, 46]], 1.2, '#6b5a4a');
    // a gauge at zero
    k.wheel('j', 12, b - 2.2, 14, 1.9, 0.8, (h) => (h.f ? BRASS : Math.hypot(h.u, h.v) > 1.5 ? BRASS : Math.abs(h.u - h.v) < 0.3 && h.u < 0.1 ? '#a83232' : '#f3f0e2'));
    // snow on top, ice below
    k.ell(12, 5.4, 20, 8, 2.2, 3.6, snow(1));
    k.ell(26, 8, 33, 2.2, 2.6, 2.6, snow(2));
    icicles(k, [3.6, b - 2.4, 12], [21.4, b - 2.4, 12], 8, 9, 3);
    icicles(k, [2, b, 5], [a - 2, b, 5], 12, 5, 7);
  });
}

/** Six iron discs on numbered hooks and the lever of the counterweight. `missing`: the disc that is not there; `gone`: the total that hangs in the shaft. */
function discRack(it: IsoItem): KitSprite {
  const { a, b } = it;
  const missing = Number(it.p.missing ?? 0);
  const gone = Number(it.p.gone ?? 0) / 5;
  const n = b / 2;
  const at = (s: number) => 4.8 + s * 7.4;
  const r = (s: number) => 2 + s * 0.34;
  const Z = 32;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 3, grit('#5a666d', 0.08), { soft: 0.4 });
    for (const i of [0.4, a - 7.4]) k.box(i, n - 1, 3, 1.8, 2, 44, IRON, { soft: 0.2 });
    // the back board, with the outline of a disc that is not there
    k.box(1, 1, 14, a - 7, 0.8, 31, (h) => {
      if (h.f !== 2) return '#5b4630';
      const s = Math.max(0, Math.min(5, Math.round((h.i - 4.8) / 7.4)));
      const d = Math.hypot(h.i - at(s), (h.z - Z + r(s) * ZS * 0.4) / ZS);
      return DISCS[s] === missing && Math.abs(d - r(s) - 0.2) < 0.36 ? '#efe6cf' : wood('#8a6b48', 'i', 5)(h);
    });
    k.box(0.4, n - 1.2, 45, a - 6, 2.4, 3.4, shade(IRON, 1.1), { soft: 0.3 });
    DISCS.forEach((d, s) => {
      k.path([[at(s), n, 45], [at(s), n + 1.6, 42], [at(s), n + 2.6, 40], [at(s), n + 2.2, 38]], 0.4, STEEL);
      if (d === missing || gone & (d / 5)) return;
      k.wheel('j', at(s), n + 1.6, Z - r(s) * ZS * 0.4 + 1, r(s), 1.8, (h) => {
        if (h.f === 1) return '#3a4348';
        const q = Math.hypot(h.u, h.v);
        if (Math.abs(h.u) < 0.45 && h.v > 0) return '#14181b';
        return q > r(s) - 0.5 ? '#7d8a92' : q < 0.9 ? '#14181b' : '#56616b';
      }, { gloss: true });
    });
    // the numbers
    k.box(1, b - 1.6, 3, a - 7, 1.2, 10, '#22282b');
    k.after((ctx) => DISCS.forEach((d, s) => faceLabel(ctx, k.gx, k.gy, 'y', at(s) - 3.6, b - 0.4, 12, 7.2, String(d), d === missing ? '#ffd772' : '#f3ecd8', '#22282b')));
    // the lever, on its own stand
    k.box(a - 6, n - 2.6, 3, 5, 5.2, 9, RED, { soft: 0.5 });
    const top: V3 = it.p.down ? [a - 0.6, n + 4, 13] : [a - 5, n - 1, 34];
    k.rod([a - 3.4, n, 11], top, 0.7, STEEL);
    k.ell(top[0], top[1], top[2] + 1, 1.5, 1.5, 3.6, '#1d2226', { gloss: true });
  });
}

/** A cable car cabin. In the bay it hangs from its rope; the `old` one, of 1911, stands on blocks in the workshop. */
function cableCabin(it: IsoItem): KitSprite {
  const { a, b } = it;
  const old = !!it.p.old;
  const C = old ? YELLOW : RED;
  const Z0 = old ? 9 : 5;
  const H = 42;
  const door = [a / 2 - 5, a / 2 + 5];
  const side = (h: Hit) => {
    if (h.f === 0) return C;
    const len = h.f === 1 ? b : a;
    const u = h.u;
    const v = h.v;
    const inDoor = h.f === 2 && u > door[0] && u < door[1];
    if (h.f === 2 && (Math.abs(u - door[0]) < 0.3 || Math.abs(u - door[1]) < 0.3) && v < 38) return shade(C, 0.6);
    // the windows: one on the end, two beside the door and one in it
    const [w0, w1] = h.f === 1 ? [2.6, len - 2.6] : inDoor ? [door[0] + 1.6, door[1] - 1.6] : u < door[0] ? [2, door[0] - 1.6] : [door[1] + 1.6, len - 2];
    if (v > 19 && v < 36 && u > w0 && u < w1) {
      const edge = Math.min(u - w0, w1 - u, (v - 19) / ZS, (36 - v) / ZS);
      if (edge < 0.5) return old ? '#7a5c24' : '#e8e2d2';
      if (!old && edge < 1.1 + noise(u, v * 0.4, 4) * 1.6) return '#e6f2f7';
      return old ? ((u + v * 0.3) % 6 < 1.4 ? '#8fb3b8' : '#5f858c') : (u + v * 0.3) % 6 < 1.2 ? '#d5f0f5' : '#8cc4d2';
    }
    if (inDoor && v > 12 && v < 15 && u > door[1] - 2.6) return BRASS;
    if (v > 13 && v < 16) return old ? '#8a5f1c' : '#f3ecd8';
    if (v < 3) return shade(C, 0.6);
    if (old && noise(h.i * 0.9, h.z * 0.35, 6) > 0.8) return '#a98538';
    return C;
  };
  return prop(a, b, (k) => {
    if (old) for (const i of [4, a - 10]) for (const j of [2, b - 6]) k.box(i, j, 0, 6, 4, 9, wood('#7d6248', 'i'));
    else k.ell(a / 2, b / 2, 0.4, a / 2 - 1, b / 2 - 1, 0.8, '#59646b');
    k.box(0.6, 0.6, Z0, a - 1.2, b - 1.2, H, side, { soft: 1.6 });
    // the roof
    k.box(0, 0, Z0 + H, a, b, 3, old ? '#8a5f1c' : '#e8e2d2', { soft: 0.8 });
    k.ell(a / 2, b / 2, Z0 + H + 3, a / 2 - 1.6, b / 2 - 1.6, 5, old ? '#a06f22' : snow(4));
    if (!old) {
      k.path([[a / 2, b / 2, Z0 + H + 6], [a / 2, b / 2 - 3, Z0 + H + 14], [a / 2, b / 2 - 3, Z0 + H + 30]], 0.9, IRON);
      k.rod([-4, b / 2 - 3, Z0 + H + 34], [a + 4, b / 2 - 3, Z0 + H + 34], 0.55, '#9aa4aa');
      k.box(a / 2 - 6, b / 2 - 4, Z0 + H + 28, 12, 2, 3, IRON, { soft: 0.3 });
      for (const i of [-4.4, 4.4]) k.wheel('j', a / 2 + i, b / 2 - 3, Z0 + H + 34, 2, 2.4, (h) => (h.f ? '#3a4348' : Math.hypot(h.u, h.v) < 0.8 ? BRASS : '#6b777e'));
      icicles(k, [2, b, Z0 + H], [a - 2, b, Z0 + H], 11, 6, 2);
    }
    k.after((ctx) => faceLabel(ctx, k.gx, k.gy, 'y', door[0] - 11, b - 0.6, Z0 + 11, 10, old ? '1911' : 'No.4', old ? '#4a3714' : '#f3ecd8', null));
  });
}

/** A heap of snow. `disc`: an iron edge sticks out of it; `dug`: a round hollow is left. */
function snowHeap(it: IsoItem): KitSprite {
  const { a, b } = it;
  const v = Number(it.p.v ?? 0);
  return prop(a, b, (k) => {
    const s = snow(v + 1);
    k.ell(a / 2, b / 2, 0.5, a / 2 - 0.4, b / 2 - 0.4, 4.4, s);
    k.ell(a / 2 - 1.4, b / 2 - 1, 2, 3.8, 3.4, 8 + (v % 3) * 1.6, s);
    k.ell(a / 2 + 2, b / 2 - 0.4, 2, 2.9, 2.7, 5.4 + (v % 2) * 1.8, s);
    if (it.p.disc) {
      k.wheel('j', a / 2 + 0.8, b / 2 + 2.6, 6.6, 3.1, 1.5, (h) => {
        const q = Math.hypot(h.u, h.v);
        return h.f ? '#2f383d' : q > 2.6 ? '#7d8a92' : Math.abs(h.u) < 0.45 && h.v > 0 ? '#14181b' : '#47525a';
      }, { gloss: true });
      k.ell(a / 2 + 0.4, b / 2 + 4, 1, 3.4, 1.2, 3.4, s);
    }
    if (it.p.dug) {
      k.wheel('j', a / 2 + 0.8, b / 2 + 2.8, 5.4, 2.8, 1.6, (h) => (h.f ? null : Math.hypot(h.u, h.v) > 2.2 ? '#c4d5e0' : '#93abbd'));
      k.ell(a / 2 + 1, b / 2 + 4.2, 1, 3.6, 1.1, 2.2, s);
    }
  });
}

/** One footprint in fresh snow. */
function snowPrint(it: IsoItem): KitSprite {
  const { a, b } = it;
  const yaw = Number(it.p.yaw ?? 0);
  return prop(a, b, (k) => {
    const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
    k.ell(a / 2 + c * 0.6, b / 2 + s * 0.6, 0.1, 1.1, 0.72, 0.3, '#8fa8ba', { yaw });
    k.ell(a / 2 - c * 0.9, b / 2 - s * 0.9, 0.1, 0.62, 0.56, 0.3, '#8fa8ba', { yaw });
  });
}

/** The iron plate with the weight of the cabin on two posts. `ice`: nothing to be read. */
function icePlate(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = b / 2;
  return prop(a, b, (k) => {
    for (const i of [1.4, a - 1.4]) k.rod([i, n, 0], [i, n, 36], 0.8, IRON);
    k.box(0.4, n - 0.6, 13, a - 0.8, 1.4, 21, (h) => {
      if (h.f !== 2) return '#3a4a5c';
      const rim = h.u < 0.8 || h.u > a - 1.6 || h.v < 1.8 || h.v > 19;
      if (rim) return BRASS;
      // raised lines of writing
      const row = Math.floor((h.v - 3) / 3);
      return !it.p.ice && h.v < 11 && (h.v - 3) % 3 < 1.4 && h.u > 2 && h.u < (row === 1 ? 8 : 11) ? '#f3ecd8' : '#2e4a5c';
    }, { gloss: !it.p.ice });
    if (it.p.ice) {
      k.skin(18, 12, (u, v) => [0.2 + u * (a - 0.4), n + 1.2 + noise(u * 5, v * 4, 3) * 0.9, 11 + v * 25], (h) => (noise(h.u * 7, h.v * 6, 5) > 0.66 ? '#ffffff' : '#bfe0ee'), { alpha: 0.86, gloss: true });
      icicles(k, [0.8, n + 1.4, 14], [a - 0.8, n + 1.4, 14], 7, 12, 4);
    } else k.after((ctx) => faceLabel(ctx, k.gx, k.gy, 'y', 1, n + 0.8, 31, a - 2, 'No.4', '#f3ecd8', null));
    k.ell(a / 2, n, 35, a / 2, 1.5, 2.6, snow(6));
    for (const i of [1.4, a - 1.4]) k.ell(i, n + 0.4, 0.6, 2.2, 2, 2.6, snow(7));
  });
}

/** The railing over the drop, with snow on its bar. */
function snowRail(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  return prop(a, b, (k) => {
    const n = Math.round(b / 10);
    for (let s = 0; s <= n; s++) k.box(m - 0.8, 0.6 + (s * (b - 2.8)) / n, 0, 1.6, 1.6, 21, wood('#7d6248', 'z'));
    for (const z of [9, 16]) k.box(m - 0.4, 0, z, 0.8, b, 2.6, wood('#8f7152', 'j'));
    k.box(m - 1.2, 0, 21, 2.4, b, 1.8, wood('#8f7152', 'j'));
    k.loft('j', m, [[0.4, 0.6, 22, 24, 0], [b * 0.25, 1.3, 22, 26.4, 0], [b * 0.5, 1.1, 22, 25.4, 0], [b * 0.8, 1.4, 22, 26.8, 0], [b - 0.4, 0.6, 22, 24, 0]], snow(2));
  });
}

/** A coin telescope on its post, turned to the valley. */
function coinScope(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = b / 2;
  return prop(a, b, (k) => {
    k.tube(a / 2, n, 0, 3.2, 3, grit('#7b848a', 0.1));
    k.tube(a / 2, n, 3, 1.1, 22, '#5f7f86', { gloss: true });
    k.box(a / 2 - 2.4, n - 2.8, 25, 4.8, 5.6, 9, '#5f7f86', { soft: 1 });
    for (const j of [-1.5, 1.5]) {
      k.wheel('i', a / 2 - 1, n + j, 35, 1.5, 8.6, (h) => (h.f ? '#8fb0b6' : Math.hypot(h.u, h.v) < 1 ? '#14181b' : BRASS), { gloss: true });
    }
    k.box(a / 2 + 1.6, n + 1.4, 26.5, 1, 1.4, 4, BRASS);
    k.ell(a / 2 - 1, n, 39, 3.2, 2.4, 2, snow(3));
  });
}

/** The first mast of the line: a steel lattice, two ropes over its wheels and away into the fog. */
function cableMast(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  const n = b / 2;
  const H = 96;
  const leg = (x: number, y: number, z: number): V3 => [m + x * (1 - (z / H) * 0.8) * (m - 1.4), n + y * (1 - (z / H) * 0.8) * (n - 1.4), z];
  return tall(a, b, (k) => {
    for (const x of [-1, 1]) for (const y of [-1, 1]) {
      k.box(leg(x, y, 0)[0] - 1.4, leg(x, y, 0)[1] - 1.4, 0, 2.8, 2.8, 4, grit('#8b949a', 0.1));
      k.rod(leg(x, y, 3), leg(x, y, H), 0.7, '#6b777e', 0.5);
    }
    const Z = [6, 24, 41, 57, 72, 86];
    for (let s = 0; s < Z.length - 1; s++) {
      for (const [p, q] of [[[-1, 1], [1, 1]], [[1, -1], [1, 1]]] as const) {
        k.rod(leg(p[0], p[1], Z[s]), leg(q[0], q[1], Z[s + 1]), 0.36, '#7d8a92');
        k.rod(leg(q[0], q[1], Z[s]), leg(p[0], p[1], Z[s + 1]), 0.36, '#7d8a92');
        k.rod(leg(p[0], p[1], Z[s + 1]), leg(q[0], q[1], Z[s + 1]), 0.36, '#5f6a70');
      }
    }
    k.box(m - 1.6, 0, H, 3.2, b, 4, RED, { soft: 0.3 });
    for (const j of [2, b - 2]) {
      k.wheel('j', m, j, H + 9, 2.6, 1.8, (h) => (h.f ? '#3a4348' : Math.hypot(h.u, h.v) < 1 ? BRASS : '#6b777e'));
      k.rod([m + 1, j, H + 15.4], [m - 14, j, H + 10], 0.34, '#59646b');
      k.rod([m + 1, j, H + 15.4], [m + 12, j - 3, H + 12], 0.34, '#59646b');
    }
    k.ell(m, n, H + 4.4, 1.8, n - 3.6, 2.4, snow(2));
    for (const [x, y] of [[-1, 1], [1, 1], [1, -1]]) k.ell(leg(x, y, 0)[0], leg(x, y, 0)[1] + 0.8, 0.6, 2.6, 2.4, 3, snow(5));
  });
}

/** A snowman with an engineer's cap, a red scarf and a very fresh carrot. */
function snowman(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  const n = b / 2;
  return prop(a, b, (k) => {
    k.ell(m, n, 8, 4.8, 4.8, 9.6, snow(1));
    k.ell(m, n, 21.4, 3.5, 3.5, 7.4, snow(2));
    k.ell(m, n, 31.6, 2.6, 2.6, 5.9, snow(3));
    for (const z of [17, 21, 25]) k.ell(m + 2.45 - Math.abs(z - 21) * 0.06, n + 2.45 - Math.abs(z - 21) * 0.06, z, 0.46, 0.46, 1.1, '#22282b');
    for (const [x, y] of [[2.2, 1], [1, 2.2]]) k.ell(m + x, n + y, 33.4, 0.42, 0.42, 1, '#22282b');
    k.rod([m + 1.7, n + 1.7, 31.4], [m + 4.2, n + 3.4, 30.6], 0.62, '#e8772e', 0.16);
    // the scarf
    k.path(Array.from({ length: 15 }, (_, s): V3 => [m + Math.cos((s / 14) * 6.3) * 2.6, n + Math.sin((s / 14) * 6.3) * 2.6, 27.2]), 0.8, RED);
    k.path([[m + 0.4, n + 2.9, 26.6], [m + 0.2, n + 3.8, 20], [m, n + 4.1, 16]], 0.72, shade(RED, 0.9));
    // the cap
    k.tube(m, n, 35, 2.5, 3, '#26364f', { r2: 2.6 });
    k.tube(m, n, 38, 3.3, 2.4, '#2e4a7d', { r2: 3 });
    k.ell(m + 1.6, n + 1.6, 35, 2.2, 2.2, 0.9, '#14181b', { gloss: true });
    k.ell(m + 1.9, n + 1.9, 37, 0.5, 0.5, 1.2, BRASS, { gloss: true });
    // arms
    k.path([[m + 2.8, n - 1.6, 22], [m + 6.2, n - 3.2, 28], [m + 7.2, n - 4.4, 33]], 0.34, '#5b3d28');
    k.rod([m + 6.2, n - 3.2, 28], [m + 7.8, n - 3, 30], 0.26, '#5b3d28');
    k.path([[m - 1.6, n + 2.8, 22], [m - 3.6, n + 5.8, 26], [m - 4.6, n + 6.6, 31]], 0.34, '#5b3d28');
  });
}

/** A freight crate with the sign of what is in it: 0 a puppet's cross, 1 a lens, 2 a leaf, 3 a clock. */
function freightCrate(it: IsoItem): KitSprite {
  const { a, b } = it;
  const v = Number(it.p.v ?? 0);
  const H = 21;
  /** The stencil, on x -6..6 and y -6..6 (px). */
  const mark = (x: number, y: number) => {
    const d = Math.hypot(x, y);
    if (v === 0) return (Math.abs(y - 4) < 0.9 && Math.abs(x) < 5.4) || (Math.abs(x) < 0.9 && y > -1 && y < 6) || (Math.abs(Math.abs(x) - 4.4) < 0.6 && y < 4 && y > -5.6) || (Math.abs(x) < 0.7 && y < 0 && y > -5.6 && Math.floor(y) % 2);
    if (v === 1) return Math.abs(d - 5.2) < 0.8 || Math.abs(d - 2.6) < 0.7 || d < 0.8;
    if (v === 2) return (d < 5.8 && Math.abs(x + y * 0.2) < 3.4 * Math.cos((y / 6) * 1.5) && Math.abs(x) > 0.5) || (Math.abs(x) < 0.7 && y < -3 && y > -7);
    return Math.abs(d - 5.2) < 0.8 || (Math.abs(x) < 0.7 && y > -0.6 && y < 4) || (Math.abs(y) < 0.7 && x > -0.6 && x < 3.4);
  };
  return prop(a, b, (k) => {
    const plank = wood('#b18a58', 'i', 0);
    k.box(0.4, 0.4, 0, a - 0.8, b - 0.8, H, (h) => {
      if (h.f === 0) return h.v % 3 < 0.3 ? '#6b4a2f' : wood('#c29a66', 'i')(h);
      const len = h.f === 1 ? b - 0.8 : a - 0.8;
      if (h.u < 1.4 || h.u > len - 1.4 || h.v < 2.6 || h.v > H - 2.6) return shade('#8f6b40', 0.95 + 0.1 * noise(h.u * 3, h.v, 2));
      if (mark((h.u - len / 2) * 2, h.v - H / 2)) return '#3b2a1c';
      return h.v % 5.4 < 0.7 ? '#7a5a38' : plank(h);
    });
    for (const [i, j] of [[1.2, b - 0.4], [a - 1.2, b - 0.4]]) for (const z of [1.6, H - 1.6]) k.dot(i, j, z, 2, 2, '#4b3521');
  });
}

/** A great wooden reel of steel rope. */
function cableReel(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  const R = 8.6;
  const flange = (h: Hit) => {
    if (h.f === 1) return '#6b4a2f';
    const d = Math.hypot(h.u, h.v);
    if (d < 1.5) return HOLE;
    if (d < 2.6) return IRON;
    if (d > R - 0.7) return '#6b4a2f';
    return (h.u + 20) % 3 < 0.26 ? '#5b3d28' : wood('#a98254', 'z')(h);
  };
  return prop(a, b, (k) => {
    for (const j of [3, b - 5]) for (const i of [m - 6, m + 3.4]) k.box(i, j, 0, 2.6, 2, 3, wood('#5b3d28', 'i'));
    k.wheel('j', m, 1.6, 22, R, 1.6, flange);
    k.wheel('j', m, b / 2, 22, 6.8, b - 4, (h) => (h.f ? (Math.floor(h.v * 1.6) % 2 ? '#9aa4aa' : '#717c83') : '#717c83'));
    k.wheel('j', m, b - 1.6, 22, R, 1.6, flange);
    k.path([[m + 6.6, b / 2 + 2, 18], [m + 8, b / 2 + 3, 6], [m + 8.6, b / 2 + 5, 1]], 0.5, '#9aa4aa');
  });
}

/** Skis and sticks in their stand; `v` 1: two pairs and a sledge in front of them. */
function skiRack(it: IsoItem): KitSprite {
  const { a, b } = it;
  const sledge = !!it.p.v;
  const C = [RED, '#2e6f8a', '#d9a92f', '#4f7a4a'];
  return prop(a, b, (k) => {
    for (const i of [0.8, a - 0.8]) k.rod([i, 1.6, 0], [i, 1.6, 30], 0.8, wood('#7d6248', 'z'));
    k.box(0, 0.8, 24, a, 1.8, 2.6, wood('#8f7152', 'i'));
    k.box(0, 0.6, 0, a, b - 1.4, 1.8, wood('#7d6248', 'i'));
    const n = sledge ? 2 : 3;
    for (let p = 0; p < n; p++)
      for (const s of [0, 2.6]) {
        const i = 3.4 + p * 8.4 + s;
        const lean = (z: number) => 5 - z * 0.055;
        k.path([[i, lean(2), 2], [i, lean(46), 46], [i, lean(46) + 1, 50]], 0.78, C[p]);
        k.box(i - 0.7, lean(14) - 0.2, 13, 1.4, 1.4, 3, '#22282b');
        k.dot(i, lean(34) + 0.8, 34, 3, 5, '#f3ecd8');
      }
    for (let p = 0; p < n; p++) for (const s of [5.2, 6]) {
      const i = 3.4 + p * 8.4 + s;
      k.rod([i, 4.4, 2], [i, 2.6, 35], 0.24, '#c8cfd3');
      k.ell(i, 4.2, 4, 0.8, 0.8, 0.6, '#22282b');
    }
    if (sledge) {
      for (const i of [20.4, 26]) k.path([[i, 5.6, 2], [i, 3, 34], [i, 4, 39]], 0.55, '#8b949a');
      for (let s = 0; s < 4; s++) k.box(19.6, 4.6 - s * 0.4, 7 + s * 7, 7.2, 0.9, 4.4, wood('#c29a66', 'i'));
    }
  });
}

/** A snow globe with a small red cabin in it. */
function snowGlobe(it: IsoItem): KitSprite {
  const { a, b } = it;
  const z = lift(it);
  const m = a / 2;
  const n = b / 2;
  return prop(a, b, (k, f) => {
    k.tube(m, n, z, 2.7, 3.4, wood('#5b3d28', 'i'), { r2: 2.2 });
    k.tube(m, n, z + 3.4, 2, 0.8, BRASS, { gloss: true });
    k.ell(m, n, z + 6, 1.9, 1.9, 1.9, '#f4f8fb');
    k.box(m - 0.9, n - 0.7, z + 7.6, 1.8, 1.4, 3, (h) => (h.f && h.v > 1.4 && h.v < 2.5 ? '#bfe3ea' : RED));
    k.rod([m - 2, n, z + 12.4], [m + 2, n, z + 12.4], 0.14, '#59646b');
    k.rod([m, n, z + 10.6], [m, n, z + 12.4], 0.14, '#59646b');
    k.ell(m, n, z + 9.6, 2.7, 2.7, 6.4, '#cfe8ee', { alpha: 0.32, gloss: true });
    for (let s = 0; s < 9; s++) k.dot(m + 0.6 + ((h2(s, f) % 22) - 11) / 9, n + 0.9, z + 6 + ((h2(s, 7 + f) % 80) / 10), 1, 1, '!#ffffff');
    if (f) glint(k, m + 0.6, n + 0.6, z + 14);
  }, 2, 1.4);
}

export const CHAPTER_008_PROPS: PropSet = { hoistWheel, frozenEngine, discRack, cableCabin, snowHeap, snowPrint, icePlate, snowRail, coinScope, cableMast, snowman, freightCrate, cableReel, skiRack, snowGlobe };
