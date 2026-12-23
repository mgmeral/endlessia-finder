/** Isometric props for the production row: factories, carpentry, garden, robots, AI lab. */
import type { IsoItem } from '../../shared/world/iso/types';
import { h2, px, shade } from './raster';
import { ZS, crown, grit, noise, pick, propMaker, tyre, wood, type Hit, type Kit, type KitSprite, type Mat, type V3 } from './scenery-kit';

type ProductionSprite = KitSprite;
const prop = propMaker(120, 10);

const STEEL = '#a3afb5';
const DARK = '#3a4248';
const YELLOW = '#eab520';
const ORANGE = '#e8821e';
/** Black and yellow warning stripes. */
const hazard = (h: Hit) => ((h.i + h.j + h.z / 2) % 3 < 1.5 ? '#f0c020' : '#2b2f33');
/** Four legs of a table. */
function legs(k: Kit, a: number, b: number, h: number, c: Mat, w = 1, inset = 0.7, i0 = 0, j0 = 0) {
  for (const i of [inset, a - inset - w]) for (const j of [inset, b - inset - w]) k.box(i0 + i, j0 + j, 0, w, w, h, c);
}

// ---------------------------------------------------------------- lines

/** Belt conveyor: steel frame on braced legs, ribbed rubber belt running over end rollers. */
function conveyor(it: IsoItem): ProductionSprite {
  const a = it.a;
  return prop(a, 14, (k, f) => {
    for (let i = 3; i < a - 1; i += 16) {
      for (const j of [1.5, 11.5]) {
        k.box(i, j, 0, 1.2, 1.2, 8, '#66727a');
        k.box(i - 0.6, j - 0.6, 0, 2.4, 2.4, 0.8, DARK);
      }
      k.box(i + 0.2, 2, 3.5, 0.8, 10, 1.2, '#7c8890');
      if (i + 16 < a - 1) k.wire([i + 1, 12.7, 1.5], [i + 16, 12.7, 7], '#7c8890', 2);
    }
    // return belt sagging under the frame, side channels, the belt on top
    k.box(0.5, 2, 6, a - 1, 10, 0.6, '#23272b');
    k.wheel('j', 1.3, 7, 9, 1.3, 12.6, STEEL);
    k.wheel('j', a - 1.3, 7, 9, 1.3, 12.6, (h) => (h.f ? '#c3cdd2' : '#6d787f'));
    const side: Mat = (h) => {
      if (h.f === 0) return '#aab6bc';
      if (h.v > 2.4) return hazard(h);
      const m = h.u % 8;
      return m > 3.6 && m < 4.2 && h.v > 0.7 && h.v < 1.7 ? '#e6ecef' : '#717e86';
    };
    k.box(0, 0, 7, a, 1, 4, side);
    k.box(0, 13, 7, a, 1, 4, side);
    k.box(0.3, 1, 8, a - 0.6, 12, 3, (h) => {
      if (h.f) return '#2b3034';
      const r = (h.i - f + 400) % 4;
      if (h.v < 0.4 || h.v > 11.6) return '#24282c';
      return r < 0.5 ? '#596268' : r < 1 ? '#2a2f33' : (h2(Math.floor(h.i * 2), Math.floor(h.j * 2)) % 13 === 0 ? '#454d53' : '#3d454a');
    });
    // emergency stop on the front rail
    k.box(6, 13.6, 8, 1.6, 0.6, 2.4, YELLOW);
    k.ell(6.8, 14.3, 9.3, 0.45, 0.45, 1.1, '#d63031');
  }, 4, 8);
}

/** Saloon car in four build stages, nose toward +X, standing at height z. */
function drawCar(k: Kit, z: number, stage: number, col: string) {
  const wheels = [5, 20.6];
  const R = 2.25;
  const zc = z + R * ZS;
  for (const wi of wheels) {
    k.wheel('i', wi, 6, zc, 0.4, 0.5, DARK);
    k.rod([wi, 1.5, zc], [wi, 10.5, zc], 0.4, '#7c878d');
    for (const wj of [1.3, 10.9]) k.wheel('j', wi, wj, zc, R, 1.5, tyre(R, '#cfd6da', 5));
  }
  if (stage === 0) {
    // rolling chassis: frame rails, floor, engine with its fan, gearbox tunnel, exhaust, two seats
    for (const j of [3, 8.4]) k.box(0.5, j, z + 5, 25, 0.8, 1.8, '#5f6c74');
    for (const i of [1, 8, 15, 25]) k.box(i, 3, z + 5, 0.8, 6.2, 1.8, '#6f7d85');
    k.box(8, 3, z + 5.5, 8, 6, 0.8, grit('#8b979d'));
    k.box(18.4, 3.6, z + 6, 5, 4.8, 6, (h) => (h.f === 0 ? (h.u % 1.2 < 0.6 ? '#c0392b' : '#8c2b20') : h.v % 2 < 0.7 ? '#59646b' : '#8b979d'));
    k.box(24, 3, z + 5, 0.6, 6, 6, (h) => (h.u % 0.6 < 0.3 ? '#2b2f33' : '#7f8a90'));
    k.rod([1, 7.6, z + 5], [17, 7.6, z + 5], 0.4, '#b9c2c7');
    for (const j of [3.4, 6.6]) {
      k.box(9, j, z + 6.3, 3.2, 2.4, 2, '#30363b', { soft: 0.5 });
      k.box(8.2, j, z + 6.3, 1, 2.4, 7, '#3b4248', { soft: 0.5 });
    }
    k.wheel('i', 15.4, 7.8, z + 11, 1, 0.3, (h) => (h.f === 0 && Math.hypot(h.u, h.v) < 0.65 ? null : '#22262a'));
    return;
  }
  const paint = stage === 3 ? col : '#9aa6ac';
  const gloss = stage === 3;
  const arch = (h: Hit) => wheels.some((w) => (h.i - w) ** 2 + ((h.z - zc) / ZS) ** 2 < (R + 0.45) ** 2);
  k.loft('i', 6, [
    [0.2, 4.6, z + 5, z + 10.5, 0.7], [1, 5.3, z + 3.6, z + 11.6, 0.8], [5, 5.6, z + 3, z + 12, 0.8], [10, 5.6, z + 2.8, z + 12, 0.8],
    [17, 5.6, z + 2.8, z + 11.6, 0.8], [21, 5.5, z + 3, z + 11, 0.8], [24.6, 5.2, z + 3.4, z + 9.6, 0.75], [25.8, 4.5, z + 4.4, z + 8.2, 0.7],
  ], (h) => {
    const side = h.j > 10.4;
    if (side && arch(h)) return '#15181b';
    if (h.z < z + 4.2) return '#2b3035'; // sill and bumper skirt
    if (h.i > 24.4) {
      if (stage >= 2 && Math.abs(h.j - 6) > 2.9 && h.z > z + 6.3) return stage === 3 ? '#fff6cf' : '#dfe6e9';
      if (Math.abs(h.j - 6) < 2.4 && h.z > z + 5 && h.z < z + 7.4) return h.z % 1 < 0.5 ? '#1f2326' : '#4b555c';
    }
    if (h.i < 0.9 && Math.abs(h.j - 6) > 3) return '#c0392b';
    if (side && h.z < z + 10.8) {
      for (const s of [8.2, 13, 17.4]) if (Math.abs(h.i - s) < 0.14) return shade(paint, 0.55);
      if (h.z > z + 9.2 && h.z < z + 9.9 && (Math.abs(h.i - 9.4) < 0.7 || Math.abs(h.i - 14.2) < 0.7)) return shade(paint, 1.5);
      if (h.i > 24 && h.z > z + 7.6 && h.z < z + 8.6) return '#f39c12';
    }
    if (!side && h.nz > 0.6 && h.i > 18 && Math.abs(Math.abs(h.j - 6) - 3.8) < 0.14) return shade(paint, 0.72); // bonnet lines
    return paint;
  }, { gloss });
  // the greenhouse: roof, pillars and glass (open holes while it is still a bare shell)
  k.loft('i', 6, [
    [3.4, 4.7, z + 10.5, z + 12, 0.7], [7.4, 4.4, z + 10.5, z + 18.4, 0.7], [10, 4.3, z + 10.5, z + 19.4, 0.7], [14.4, 4.3, z + 10.5, z + 19, 0.7], [19.6, 4.8, z + 10.5, z + 11.6, 0.7],
  ], (h) => {
    if (h.i > 7.4 && h.i < 14.7 && h.nz > 0.75) return paint;
    if (h.z < z + 12) return shade(paint, 0.9);
    const side = Math.abs(h.nj) > 0.55;
    const pillar = side ? Math.abs(h.i - 12.2) < 0.35 || h.z > z + 17.8 || h.i < 6.4 : Math.abs(h.j - 6) > 3.9;
    if (pillar) return paint;
    if (stage === 1) return shade('#3a4248', 0.8 + 0.3 * noise(h.i, h.z / 2));
    const s = (h.i + h.j * 0.6 + h.z * 0.4) % 5;
    return s < 0.7 ? '#c9e6f2' : s < 1.1 ? '#a4cde0' : shade('#5f8ea8', side ? 0.95 : 1.12);
  }, { gloss });
  if (stage >= 2) for (const j of [0.6, 11.4]) k.box(16, j - 0.4, z + 12, 1, 0.9, 2, paint, { soft: 0.3 });
}
function carBody(it: IsoItem): ProductionSprite {
  const stage = Number(it.p.stage ?? 0) % 4;
  return prop(26, 12, (k) => drawCar(k, 11, stage, String(it.p.c ?? '#c0392b')));
}
/** Humanoid robots riding the belt, each one a step more finished than the last. */
function robotBody(it: IsoItem): ProductionSprite {
  const stage = Number(it.p.stage ?? 0) % 4;
  return prop(26, 12, (k) => {
    const z = 11;
    for (let n = 0; n <= stage; n++) {
      const i = 4 + n * 6;
      const j = 6;
      k.box(i - 2.4, j - 2.6, z, 4.8, 5.2, 1, hazard);
      for (const d of [-1.1, 1.1]) {
        k.box(i - 0.8, j + d - 0.7, z + 1, 2.2, 1.4, 1.6, '#4a545b', { soft: 0.4 });
        k.rod([i, j + d, z + 3], [i, j + d, z + 9], 0.5, '#8d99a0');
        k.ell(i + 0.15, j + d, z + 6, 0.7, 0.7, 1.7, '#59646b');
      }
      k.box(i - 1, j - 1.8, z + 9, 2, 3.6, 2, '#6d7980', { soft: 0.4 });
      if (n < 1) continue;
      k.box(i - 1.3, j - 2.2, z + 11, 2.7, 4.4, 8.4, (h) => {
        if (h.f === 1 && h.u > 1 && h.u < 3.4 && h.v > 3.6 && h.v < 6.6) return n >= 3 ? (h.v > 5 ? '!#5fe3ff' : '!#2aa7d8') : n === 1 ? (h2(Math.floor(h.u * 4), Math.floor(h.v * 2)) % 2 ? '#d99a3a' : '#2f3a40') : '#2f3a40';
        return '#c6cfd4';
      }, { soft: 0.6 });
      if (n < 2) continue;
      k.rod([i, j, z + 19], [i, j, z + 20.5], 0.6, '#59646b');
      k.box(i - 1.2, j - 1.5, z + 20.5, 2.5, 3, 6, (h) => (h.f === 1 && h.v > 2.2 && h.v < 4 ? (n >= 3 ? (h.u % 1.8 > 0.4 && h.u % 1.8 < 1.2 ? '!#ff6b81' : '#1d2327') : '#1d2327') : '#dbe2e6'), { soft: 0.6 });
      if (n < 3) continue;
      for (const s of [-1, 1]) {
        k.ell(i, j + s * 2.7, z + 17.6, 0.8, 0.8, 2, '#8d99a0');
        k.rod([i, j + s * 3, z + 17], [i + 0.4, j + s * 3.2, z + 12.5], 0.45, '#aab6bc');
        k.rod([i + 0.4, j + s * 3.2, z + 12.5], [i + 1.8, j + s * 2.9, z + 10.5], 0.45, '#aab6bc');
      }
      k.wire([i, j, z + 26.5], [i, j, z + 30], '#59646b', 1);
      k.ell(i, j, z + 30.4, 0.4, 0.4, 1, '#d63031');
    }
  });
}
/** Six-axis welding robot leaning over the belt in front of it (+Y). */
function robotArm(it: IsoItem): ProductionSprite {
  const v = Number(it.p.v ?? 0);
  return prop(8, 8, (k, f) => {
    const s = (f + v) % 4;
    const sw = [-1.6, 0, 1.6, 0][s];
    k.box(0.8, 0.8, 0, 6.4, 6.4, 1.2, hazard);
    k.tube(4, 4, 1.2, 2.5, 3, '#4a545b');
    k.tube(4, 4, 4.2, 2.1, 5, ORANGE, { r2: 1.8 });
    const sh: V3 = [4, 4, 11.5];
    const el: V3 = [4 - sw * 0.2, 2.6, 29];
    const wr: V3 = [4 + sw, 9.2, 28 + (s === 1 ? -3 : 0)];
    k.wheel('i', 4, 4, 11.5, 1.5, 3.4, (h) => (h.f ? '#59646b' : Math.hypot(h.u, h.v) < 0.5 ? '#dfe6e9' : '#6d7980'));
    k.rod(sh, el, 1.05, ORANGE, 0.85);
    k.wheel('i', el[0], el[1], el[2], 1.35, 3, (h) => (h.f ? '#59646b' : Math.hypot(h.u, h.v) < 0.5 ? '#dfe6e9' : '#6d7980'));
    k.rod(el, wr, 0.9, ORANGE, 0.6);
    k.path([[4, 1.6, 10], [4.2, 0.9, 22], [el[0] + 0.6, 2, 33], [wr[0], 7, wr[2] + 4]], 0.22, '#23272b');
    k.rod(wr, [wr[0], wr[1] + 0.7, wr[2] - 4], 0.55, '#4a545b');
    k.rod([wr[0], wr[1] + 0.7, wr[2] - 4], [wr[0], wr[1] + 1.2, wr[2] - 9], 0.22, '#c9d1d5');
    if (s === 1) {
      const t: V3 = [wr[0], wr[1] + 1.3, wr[2] - 10];
      k.ell(t[0], t[1], t[2], 0.5, 0.5, 1.2, '!#ffffff');
      for (let n = 0; n < 9; n++) k.dot(t[0] + ((h2(n, 1) % 9) - 4) * 0.5, t[1] + ((h2(n, 2) % 9) - 4) * 0.4, t[2] + ((h2(n, 3) % 9) - 3), 1, 1, n % 2 ? '!#ffd86b' : '!#ff9f43');
    }
  }, 4, 2);
}
/** Steel shelving with parts bins, wheels and engine blocks. */
function partsRack(it: IsoItem): ProductionSprite {
  const { a, b } = it;
  const alongY = it.p.axis === 'y';
  const v = Number(it.p.v ?? 0);
  const len = alongY ? b : a;
  const dep = alongY ? a : b;
  return prop(a, b, (k) => {
    const bx = (u: number, w: number, z: number, lu: number, lw: number, h: number, m: Mat) => (alongY ? k.box(w, u, z, lw, lu, h, m) : k.box(u, w, z, lu, lw, h, m));
    const holes: Mat = (h) => (h.f && h.z % 3 < 1 ? '#3d474d' : '#6f7d85');
    for (const u of [0, len - 0.8]) for (const w of [0, dep - 0.8]) bx(u, w, 0, 0.8, 0.8, 38, holes);
    for (const z of [1, 13, 25, 37]) bx(0, 0, z, len, dep, 1.2, STEEL);
    for (const [row, z] of [2.2, 14.2, 26.2].entries())
      for (let u = 1.2; u < len - 3.4; u += 3.9) {
        const hv = h2(Math.floor(u), row, v);
        const c = pick(['#c0392b', '#2f74a8', '#d9a520', '#4f6d5c'], hv >> 3);
        if (hv % 5 === 0) continue;
        if (hv % 5 === 1) {
          const i = alongY ? dep / 2 : u + 1.7;
          const j = alongY ? u + 1.7 : dep / 2;
          for (let n = 0; n < 3; n++) k.tube(i, j, z + n * 2.6, 1.7, 2.4, (h) => (h.f === 0 && Math.hypot(h.u, h.v) < 0.9 ? '#9aa5ab' : '#2a2f33'));
        } else if (hv % 5 === 2) {
          bx(u, 1.2, z, 3.2, dep - 2.6, 4, '#7c878d');
          bx(u + 0.5, 1.8, z + 4, 2.2, dep - 4, 2.4, (h) => (h.f === 0 && h.u % 1 < 0.5 ? '#3a4248' : '#9aa5ab'));
        } else {
          // open plastic bin heaped with small parts
          bx(u, 0.8, z, 3.3, dep - 1.6, 5, (h) => (h.f === 0 && Math.min(h.u, h.v) > 0.3 ? pick(['#cfd6da', '#8b979d', '#b08d4a'], h2(Math.floor(h.u * 3), Math.floor(h.v * 3), hv)) : h.f && h.v > 1 && h.v < 2.6 && h.u > 0.9 && h.u < 2.3 ? '#f1ead6' : c));
        }
      }
  });
}

// ---------------------------------------------------------------- aircraft

/** Airliner fuselage on its cradles, nose toward +X; the rear panels are still in green primer over bare frames. */
function fuselage(it: IsoItem): ProductionSprite {
  const col = String(it.p.c ?? '#f5f6fa');
  const stripe = String(it.p.stripe ?? '#2980b9');
  return prop(92, 22, (k) => {
    const mid = 11;
    const z0 = 8;
    const z1 = 53;
    const cz = (z0 + z1) / 2;
    for (const i of [8, 40, 70]) {
      k.box(i, 3, 0, 5, 16, 2, YELLOW);
      for (const j of [3.5, 16.5]) k.box(i + 1.5, j, 2, 2, 2, 14, YELLOW);
      k.box(i + 1.6, 4, 6, 1.8, 14, 2, '#c99a12');
      for (const j of [3.4, 17]) k.wheel('j', i + 0.8, j, 1.6, 0.7, 1, tyre(0.7));
    }
    const skin = (h: Hit): string => {
      const { i, z } = h;
      const side = h.nj > 0.1;
      if (i < 20 && side) {
        // unfinished tail: primer panels, some still open on the ribs
        const p = Math.floor(i / 5);
        const q = Math.floor((z - z0) / 9);
        if (i % 5 < 0.35 || (z - z0) % 9 < 0.8) return '#6d7a3c';
        if (h2(p, q, 5) % 3 === 0) return i % 1.7 < 0.5 ? '#8d9a55' : (z - z0) % 3 < 0.7 ? '#5e6a35' : '#1f2422';
        return '#a5ae62';
      }
      if (i > 80) {
        // cockpit glass wrapped round the nose
        if (z > cz + 5.5 && z < cz + 11 && i > 83 && i < 88.6) return (i + h.j * 0.4) % 2.2 < 0.35 ? col : z > cz + 9.6 ? '#7fa8bd' : '#2b3c48';
      } else if (side) {
        if (z > cz + 4 && z < cz + 9.4) {
          const u = i % 3;
          const w = z - cz - 6.7;
          if (((u - 1.5) / 0.75) ** 2 + (w / 2.6) ** 2 < 1) return w > 1.2 ? '#8fbcd3' : '#2f4856';
          if (((u - 1.5) / 1) ** 2 + (w / 3.2) ** 2 < 1) return shade(col, 0.84);
        }
        for (const d of [24, 74]) {
          const e = Math.max(Math.abs(i - d - 1.8) / 1.9, Math.abs(z - cz - 3.5) / 9.5);
          if (e < 1 && e > 0.86) return shade(col, 0.62);
        }
      }
      if (side && i < 83 && z > cz - 3.4 && z < cz + 0.4) return stripe;
      if (side && i < 83 && z > cz - 5 && z < cz - 4) return shade(stripe, 0.7);
      if (i % 11 < 0.28 || Math.abs(z - cz - 14) < 0.35 || Math.abs(z - cz + 11) < 0.35) return shade(col, 0.86);
      return z < cz - 14 ? shade(col, 0.82) : col;
    };
    k.loft('i', mid, [
      [0, 9.8, z0, z1], [40, 9.9, z0, z1], [74, 9.9, z0, z1], [80, 9.4, z0 + 1, z1 - 1], [85, 7.9, z0 + 4, z1 - 6], [89, 5.4, z0 + 9, z1 - 17], [91, 3, z0 + 14, z1 - 23], [91.8, 0.5, z0 + 18, z1 - 26],
    ], skin, { gloss: true, nv: 40 });
  });
}
/** Aircraft wing on trestles: tapered skin, flap lines, rivets and an open bay showing the ribs. */
function wingPart(): ProductionSprite {
  return prop(56, 16, (k) => {
    for (const i of [6, 42]) {
      for (const j of [3, 11]) {
        k.wire([i, j, 0], [i + 1.5, j + 0.7, 9], YELLOW, 3);
        k.wire([i + 3, j, 0], [i + 1.5, j + 0.7, 9], YELLOW, 3);
      }
      k.box(i + 0.8, 1.5, 8, 1.4, 12.5, 1.6, YELLOW);
    }
    k.skin(28, 24, (u, v) => {
      const chord = 16 - 7.5 * u;
      const j0 = 5.5 * u;
      const an = v * Math.PI * 2;
      const c = (1 + Math.cos(an)) / 2; // 1 = leading edge at the back, 0 = trailing edge in front
      const th = (4.6 - 2.6 * u) * Math.sin(an) * Math.sqrt(Math.max(0, c)) * (1.35 - 0.5 * c);
      return [u * 56, j0 + chord * (1 - c), 12.5 + th + u * 2];
    }, (h) => {
      const u = h.i / 56;
      const c = (h.j - 5.5 * u) / (16 - 7.5 * u);
      if (h.nz < 0.1) return '#9aa6ac';
      if (h.i > 17 && h.i < 32 && c > 0.3 && c < 0.62) return h.i % 3 < 0.7 || c > 0.59 || c < 0.33 ? '#8d9a55' : c > 0.44 && c < 0.48 ? '#c0392b' : '#262b26';
      if (Math.abs(c - 0.74) < 0.012 || (c > 0.74 && (Math.abs(h.i - 26) < 0.15 || Math.abs(h.i - 44) < 0.15))) return '#6f7d85';
      if (c < 0.07) return '#f2f6f8';
      if (h.i % 7 < 0.2) return '#b3bec4';
      if (h.i % 7 < 1 && (h.j * 2) % 1.6 < 0.4 && h.i % 0.9 < 0.4) return '#94a1a8';
      return h.i > 52 ? '#c0392b' : '#d8dfe3';
    }, { gloss: true });
  });
}
/** Tubular scaffold with plank decks, braces, a guard rail and a ladder up the front. */
function scaffold(): ProductionSprite {
  return prop(14, 10, (k) => {
    const c = '#d9a81a';
    for (const i of [0.5, 13.5]) for (const j of [0.5, 9.5]) {
      k.rod([i, j, 1], [i, j, 50], 0.38, c);
      k.tube(i, j, 0, 0.9, 1, DARK);
    }
    for (const z of [12, 26, 40]) {
      for (const j of [0.5, 9.5]) k.rod([0.5, j, z - 1], [13.5, j, z - 1], 0.3, c);
      for (const i of [0.5, 13.5]) k.rod([i, 0.5, z - 1], [i, 9.5, z - 1], 0.3, c);
      k.box(0, 0.4, z, 14, 9.2, 1.4, wood('#b98a55', 'i', 1.85));
    }
    k.wire([0.5, 9.7, 2], [13.5, 9.7, 24], '#f0c545', 2);
    k.wire([13.7, 0.5, 14], [13.7, 9.5, 38], '#f0c545', 2);
    for (const z of [46, 50]) {
      k.rod([0.5, 0.5, z], [13.5, 0.5, z], 0.25, c);
      k.rod([13.5, 0.5, z], [13.5, 9.5, z], 0.25, c);
      k.rod([0.5, 0.5, z], [0.5, 9.5, z], 0.25, c);
    }
    for (const i of [9.2, 11.4]) k.wire([i, 10.6, 0], [i, 9.8, 43], '#c9d1d5', 2);
    for (let z = 3; z < 42; z += 4) k.wire([9.2, 10.6 - z * 0.019, z], [11.4, 10.6 - z * 0.019, z], '#c9d1d5', 2);
    // a toolbox left on the middle deck
    k.box(2, 4, 27.4, 4, 2.2, 3, '#c0392b', { soft: 0.3 });
    k.wire([3, 5.1, 32], [5, 5.1, 32], DARK, 2);
  });
}

// ---------------------------------------------------------------- textile

const FABRICS = ['#c8437f', '#2f6fb5', '#3b8f5a', '#d98a2b', '#7d4a9c', '#bb3a34', '#2a9d9a', '#e0b84a', '#e9e2d2', '#34435a'];
/** Woven cloth: a stripe, a check or a dotted print over the base colour. */
const cloth = (c: string, kind: number) => (h: Hit) => {
  const s = (h.i + h.j) % 1.6;
  const t = (h.i - h.j + 60) % 1.6;
  if (kind % 4 === 0 && s < 0.4) return shade(c, 1.45);
  if (kind % 4 === 1 && (s < 0.4 || t < 0.4)) return shade(c, 0.78);
  if (kind % 4 === 2 && s < 0.5 && t < 0.5) return shade(c, 1.6);
  return c;
};
function sewingTable(it: IsoItem): ProductionSprite {
  const v = Number(it.p.v ?? 0);
  const fab = String(it.p.c ?? '#e84393');
  return prop(18, 9, (k, f) => {
    // cast iron stand with a treadle, plywood top
    for (const i of [1.2, 16]) {
      k.box(i, 1, 0, 0.8, 7, 0.8, '#3d464c');
      k.box(i, 1.6, 0.8, 0.8, 0.9, 10, '#4a545b');
      k.box(i, 6.4, 0.8, 0.8, 0.9, 10, '#4a545b');
    }
    k.box(2, 4, 2, 14, 0.7, 1, '#4a545b');
    k.box(6, 4.8, 1, 5, 3, 0.7, (h) => (h.f === 0 && h.u % 1 < 0.4 ? '#23272b' : '#59646b'));
    k.box(0, 0, 10.8, 18, 9, 1.6, wood('#cfa06a', 'i'));
    k.box(12.5, 3, 7, 4, 5.4, 3.8, (h) => (h.f === 2 && h.v > 1.4 && h.v < 2.4 && h.u > 1.4 && h.u < 2.6 ? '#dfe6e9' : '#b3834e'));
    // the machine: bed, pillar, arm, head with needle, hand wheel, thread
    const w = '#eef1f2';
    k.box(5.5, 1.4, 12.4, 10, 3.2, 1.6, '#d3dade', { soft: 0.3 });
    k.box(12.6, 1.5, 14, 2.6, 2.8, 8, w, { soft: 0.7 });
    k.box(6, 1.5, 19.4, 9.2, 2.8, 3.6, (h) => (h.f === 2 && h.v > 1.2 && h.v < 2.2 && h.u > 2 && h.u < 6 ? pick(['#c0392b', '#2f6fb5', '#3b8f5a'], v) : w), { soft: 0.7 });
    k.box(5.9, 1.7, 16.8, 2, 2.4, 3.4, w, { soft: 0.5 });
    k.wheel('i', 15.7, 2.9, 20.6, 1.4, 0.6, (h) => (h.f === 0 && Math.hypot(h.u, h.v) < 0.5 ? '#dfe6e9' : '#4a545b'));
    k.wire([6.9, 3, 16.8], [6.9, 3, 14.4 - (f % 2)], '#59646b', 1);
    k.tube(10.8, 2.8, 23, 0.6, 3, fab);
    k.tube(9, 2.8, 23, 0.6, 2.4, pick(FABRICS, v));
    k.wire([10.8, 2.8, 26], [6.9, 3.4, 22], fab, 1);
    // cloth running under the needle and over the front edge
    k.skin(12, 10, (a, b) => {
      const j = 2.8 + b * 7;
      return [1 + a * 9.5, Math.min(9.2, j), (j > 9 ? 12.7 - (j - 9) * 4.5 : 12.7) + Math.abs(Math.sin(a * 9 + b * 4)) * 0.8 + (j > 5 && j < 8 ? 0.5 : 0)];
    }, cloth(fab, v));
    k.box(14.5, 6, 12.4, 1.8, 1.8, 0.8, '#c0392b');
  }, 2, 8);
}
/** Timber shelves stacked with bolts of cloth, ends outward. */
function fabricRack(it: IsoItem): ProductionSprite {
  const { a, b } = it;
  const alongY = it.p.axis === 'y';
  const v = Number(it.p.v ?? 0);
  const len = alongY ? b : a;
  const dep = alongY ? a : b;
  return prop(a, b, (k) => {
    const g = alongY ? 'j' : 'i';
    for (const u of [0, len - 1]) k.box(alongY ? 0 : u, alongY ? u : 0, 0, alongY ? dep : 1, alongY ? 1 : dep, 42, wood('#8a5f3c', 'z'));
    for (const z of [1, 14.5, 28]) k.box(alongY ? 0 : 0.5, alongY ? 0.5 : 0, z, alongY ? dep : len - 1, alongY ? len - 1 : dep, 1.3, wood('#a4744a', g));
    const r = 1.55;
    for (const [row, z] of [2.3, 15.8, 29.3].entries())
      for (let lay = 0; lay < 2; lay++)
        for (let n = 0; ; n++) {
          const u = 1.2 + r + lay * r + n * 2 * r;
          if (u + r > len - 1.1 || (lay && h2(n, row, v + 5) % 4 === 0)) { if (u + r > len - 1.1) break; continue; }
          const hv = h2(n + lay * 9, row, v);
          const c = pick(FABRICS, hv);
          const zc = z + r * ZS + lay * r * 1.7 * ZS;
          const out = (hv >> 6) % 3 * 0.3;
          const m: Mat = (h) => {
            if (h.f) return shade(c, h.v % 1.4 < 0.3 ? 0.85 : 1);
            const d = Math.hypot(h.u, h.v);
            if (d < 0.42) return '#4b3a2a';
            if (d < 0.62) return '#d8c39a';
            return (d + Math.atan2(h.v, h.u) / 14) % 0.45 < 0.2 ? shade(c, 0.74) : shade(c, 1.08);
          };
          if (alongY) k.wheel('i', dep / 2 + 0.2 + out, u, zc, r, dep - 0.6, m);
          else k.wheel('j', u, dep / 2 + 0.2 + out, zc, r, dep - 0.6, m);
        }
  });
}
/** Garment rail on castors: shirts, dresses and coats on hangers. */
function clothesRack(it: IsoItem): ProductionSprite {
  const { a, b } = it;
  const alongY = it.p.axis === 'y';
  const v = Number(it.p.v ?? 0);
  const len = alongY ? b : a;
  return prop(a, b, (k) => {
    const at = (u: number, w: number, z: number): V3 => (alongY ? [w, u, z] : [u, w, z]);
    const c = '#aeb9bf';
    for (const u of [0.6, len - 0.6]) {
      k.rod(at(u, 3.5, 2), at(u, 3.5, 32), 0.35, c);
      k.rod(at(u, 1, 2), at(u, 6, 2), 0.35, c);
      for (const w of [1, 6]) k.ell(...at(u, w, 1), 0.5, 0.5, 1.1, '#23272b');
    }
    k.rod(at(0.6, 3.5, 32), at(len - 0.6, 3.5, 32), 0.35, '#c9d1d5');
    k.rod(at(0.6, 3.5, 3.5), at(len - 0.6, 3.5, 3.5), 0.25, c);
    for (let n = 0, u = 1.8; u < len - 1.4; n++, u += 1.15) {
      const hv = h2(n, v);
      const col = pick(FABRICS, hv);
      const long = 14 + ((hv >> 4) % 5) * 2.2;
      const half = 2.1 + ((hv >> 9) % 3) * 0.25;
      k.wire(at(u, 3.5, 32.5), at(u, 3.5, 30), '#dfe6e9', 1);
      k.skin(10, 6, (s, t) => {
        const w = (s * 2 - 1) * half * (1 + t * 0.16);
        return at(u + Math.sin(s * 11 + n) * 0.28 * t, 3.5 + w, 30 - Math.abs(s * 2 - 1) * 3 - t * long);
      }, (h) => (h.v < 0.05 && Math.abs(h.u - 0.5) < 0.16 ? shade(col, 0.55) : Math.abs(h.u - 0.5) < 0.03 && hv % 2 ? shade(col, 0.7) : h.v > 0.94 ? shade(col, 0.8) : cloth(col, hv >> 12)(h)));
    }
  });
}
/** Dressmaker's form on a turned stand wearing a half-finished dress. */
function mannequin(it: IsoItem): ProductionSprite {
  const col = String(it.p.c ?? '#e84393');
  return prop(6, 6, (k) => {
    for (let n = 0; n < 3; n++) k.rod([3, 3, 3], [3 + Math.cos(n * 2.1 + 0.6) * 2.4, 3 + Math.sin(n * 2.1 + 0.6) * 2.4, 0.6], 0.3, '#5a3a24');
    k.turn(3, 3, [[2, 0.4], [6, 0.5], [7, 0.8], [8, 0.4], [14, 0.35]], '#7a5233');
    k.turn(3, 3, [[11, 2.9], [14, 2.75], [19, 2.3], [22.5, 1.75], [24, 1.45], [27, 1.9], [30, 2.05], [33, 1.75], [34, 1.1]], (h) => {
      if (Math.abs(h.v - 0.5) < 0.035) return shade(col, 0.55); // belt
      if (h.z < 23 && (h.u * 14) % 1 < 0.3) return shade(col, 0.8);
      return h.z < 12.4 ? shade(col, 1.35) : col;
    }, { sj: 1.15, nu: 36 });
    k.turn(3, 3, [[33.5, 1.4], [34.5, 0.8], [37, 0.7], [37.6, 0.9], [38.4, 0.25]], '#e2d3bb');
    k.path([[4.6, 3.4, 33], [4.9, 3.9, 27], [4.7, 4.2, 21]], 0.14, '#f1d94a'); // tape measure
  });
}
/** Long cutting table: cloth spread out with chalked pattern pieces, shears, a bolt at the end. */
function cuttingTable(it: IsoItem): ProductionSprite {
  const fab = String(it.p.c ?? '#e84393');
  return prop(36, 14, (k) => {
    legs(k, 36, 14, 12, '#59646b', 1.2);
    k.box(1.4, 1.4, 3, 33, 11, 0.9, wood('#a4744a', 'i', 2.8));
    for (let n = 0; n < 4; n++) k.wheel('j', 5 + n * 4, 7, 6, 1.5, 8.5, (h) => (h.f ? pick(FABRICS, n * 3 + 1) : Math.hypot(h.u, h.v) < 0.5 ? '#d8c39a' : shade(pick(FABRICS, n * 3 + 1), Math.hypot(h.u, h.v) % 0.5 < 0.25 ? 0.8 : 1)));
    k.box(0, 0, 12, 36, 14, 1.8, (h) => (h.f === 0 && (h.j < 0.7 && h.i % 1 < 0.35) ? '#59646b' : '#e6e2d6'));
    // cloth with a hem falling over the front
    k.skin(30, 14, (u, v) => {
      const j = 1.4 + v * 15;
      return [2 + u * 27, Math.min(14.2, j), 14.4 + (j > 14 ? -(j - 14) * 5 : 0) + Math.max(0, Math.sin(u * 20 + v * 3)) * 0.35];
    }, (h) => {
      const piece = (ci: number, cj: number, r: number, s: number) => Math.abs(Math.hypot((h.i - ci) / s, h.j - cj) + 0.5 * Math.sin(Math.atan2(h.j - cj, h.i - ci) * 3) - r);
      const d = Math.min(piece(8, 6, 3, 1.3), piece(17, 7, 3.4, 1), piece(24.5, 6, 2.6, 0.9));
      if (h.z > 14 && d < 0.16) return '#ffffff';
      return shade(fab, h.z < 14 && (h.u * 24) % 1 < 0.4 ? 0.85 : 1);
    });
    k.wheel('j', 31.8, 7, 16.6, 1.7, 11, (h) => (h.f ? fab : Math.hypot(h.u, h.v) < 0.5 ? '#d8c39a' : shade(fab, Math.hypot(h.u, h.v) % 0.5 < 0.25 ? 0.75 : 1.1)));
    // shears
    k.wire([13, 11, 15.4], [16.5, 9.8, 15.4], '#e6ecef', 2);
    k.wire([13, 10.2, 15.4], [16.5, 10.8, 15.4], '#c9d1d5', 2);
    for (const j of [10, 11.4]) k.tube(12.4, j, 14.8, 0.6, 0.8, (h) => (h.f === 0 && Math.hypot(h.u, h.v) < 0.28 ? fab : '#23272b'));
  });
}

// ---------------------------------------------------------------- carpentry

const PINE = '#d9b27c';
/** Joiner's bench: thick beech top, vice, tool tray, a plane, a saw and curls of shavings. */
function workbench(it: IsoItem): ProductionSprite {
  const v = Number(it.p.v ?? 0);
  return prop(26, 12, (k) => {
    legs(k, 26, 12, 14, wood('#7d5636', 'z'), 2);
    k.box(1.5, 1.6, 4, 23, 8.8, 1.2, wood('#8d6340', 'i', 2.2));
    for (let n = 0; n < 3; n++) k.box(4 + n * 5, 3, 5.2, 4, 5.5, 3 + (n % 2) * 2, n === 1 ? '#3f6d8c' : wood(PINE, 'i'), { soft: 0.2 });
    k.box(0, 0, 14, 26, 12, 3, wood('#c49a68', 'i', 3));
    // front vice
    k.box(2, 12, 11.5, 6, 1.4, 5.4, wood('#a4744a', 'i'));
    k.rod([5, 13.4, 13], [5, 14.6, 13], 0.35, STEEL);
    k.wire([5, 14.7, 10], [5, 14.7, 16], '#d9b27c', 2);
    k.box(1, 0.4, 17, 24, 1.4, 1.2, wood('#a4744a', 'i'));
    for (let n = 0; n < 5; n++) {
      // chisels and screwdrivers standing in the rack
      const i = 11 + n * 2.4;
      k.rod([i, 1.1, 18], [i, 1.1, 21 + (h2(n, v) % 3)], 0.32, pick(['#c0392b', '#d9a520', '#2f74a8', '#8a5f3c'], n + v));
    }
    k.box(3, 3.4, 17, 15, 3.2, 1.6, wood(PINE, 'i'));
    const pi = 6 + (v % 6);
    k.box(pi, 4, 18.6, 5, 1.8, 1.4, wood('#8a5130', 'i'), { soft: 0.2 });
    k.rod([pi + 0.9, 4.9, 20], [pi + 0.4, 4.9, 22.6], 0.3, '#5a3a24');
    k.ell(pi + 4, 4.9, 20.8, 0.5, 0.5, 1.2, '#5a3a24');
    // hand saw lying on the bench
    k.quad([11, 9.8, 17.3], [19.5, 8.6, 17.3], [19.5, 9.2, 17.3], [11, 11.2, 17.3], (h) => (h.v > 0.9 && (h.u * 24) % 1 < 0.5 ? null : '#d3dade'));
    k.box(19.3, 8, 17, 2.4, 1.8, 0.9, wood('#8a5130', 'i'), { soft: 0.3 });
    for (let n = 0; n < 26; n++) k.dot(8 + (h2(n, v) % 160) / 10, 6.8 + (h2(n, v, 1) % 48) / 10, 17.3, 2, 1, pick(['#f0d9ab', '#e3c08f', '#c99f63'], n));
  });
}
function tableSaw(): ProductionSprite {
  return prop(16, 12, (k, f) => {
    k.box(2, 2, 0, 12, 8, 12, (h) => {
      if (h.f === 2 && h.u > 2 && h.u < 6 && h.v > 3 && h.v < 9) return h.v % 1.4 < 0.5 ? '#23272b' : '#4a5a52'; // motor vents
      if (h.f === 2 && h.u > 8 && h.u < 10.6 && h.v > 5 && h.v < 9) return h.u < 9.2 ? '#3fae6a' : '#d63031';
      return h.f && h.v > 10.6 ? YELLOW : '#3f7360';
    }, { soft: 0.3 });
    k.wheel('i', 14.4, 6, 6, 1.4, 0.7, (h) => (h.f === 0 && Math.hypot(h.u, h.v) > 0.4 && Math.hypot(h.u, h.v) < 0.95 && Math.abs(h.u) > 0.2 ? '#2b3034' : '#aab6bc'));
    k.box(0, 0, 12, 16, 12, 1.8, (h) => (h.f ? '#7c878d' : Math.abs(h.v - 9.4) < 0.25 || (h.u > 5.2 && h.u < 11 && Math.abs(h.v - 6) < 0.3) ? '#3a4248' : h2(Math.floor(h.u * 4), Math.floor(h.v)) % 9 === 0 ? '#c3cdd2' : '#b3bec4'));
    k.box(0, 2, 13.8, 16, 0.9, 2.6, '#8b979d'); // rip fence
    k.box(12.6, 1.2, 13.8, 1.4, 2.4, 3.4, '#c0392b');
    // the board being cut, then the blade standing out of it
    k.box(3.6, 3, 13.8, 10.4, 2.8, 1.4, wood(PINE, 'i'));
    k.box(9, 6.2, 13.8, 5, 2.4, 1.4, wood(PINE, 'i'));
    k.wheel('j', 8.2, 6, 13.6, 2.6, 0.2, (h) => {
      const d = Math.hypot(h.u, h.v);
      const t = ((Math.atan2(h.v, h.u) / (2 * Math.PI)) * 18 + f * 0.5 + 18) % 1;
      if (d > 2.25 && t < 0.5) return null;
      return d < 0.5 ? '#59646b' : t < 0.25 && d > 1.4 ? '#8b979d' : '#e3e9ec';
    });
    for (let n = 0; n < 14; n++) k.dot(5 - (h2(n, f) % 40) / 10, 5 + (h2(n, f, 1) % 30) / 10, 15 + (h2(n, f, 2) % 6), 1, 1, '#f0d9ab');
    for (let n = 0; n < 30; n++) k.dot(1 + (h2(n, 7) % 70) / 10, 4 + (h2(n, 8) % 70) / 10, 14, 1, 1, '#e3c08f');
  }, 2, 10);
}
/** Sawn boards stacked on bearers with stickers between the layers. */
function lumberStack(it: IsoItem): ProductionSprite {
  const { a, b } = it;
  const alongY = it.p.axis === 'y' || b > a;
  const v = Number(it.p.v ?? 0);
  const len = alongY ? b : a;
  const dep = alongY ? a : b;
  return prop(a, b, (k) => {
    const bx = (u: number, w: number, z: number, lu: number, lw: number, h: number, m: Mat) => (alongY ? k.box(w, u, z, lw, lu, h, m) : k.box(u, w, z, lu, lw, h, m));
    const tones = ['#cda26a', '#dcb681', '#bd8f58', '#e4c795', '#c79a66'];
    for (const u of [2, len / 2 - 0.6, len - 3.2]) bx(u, 0, 0, 1.3, dep, 2, '#6b4a32');
    let z = 2;
    for (let lay = 0; lay < 5; lay++) {
      const n = lay === 4 ? 2 : 3;
      const w = dep / 3;
      for (let q = 0; q < n; q++) {
        const hv = h2(lay, q, v);
        const c = pick(tones, hv);
        const e = ((hv >> 4) % 5) * 0.25;
        bx(e, q * w + 0.1, z, len - e - ((hv >> 8) % 4) * 0.25, w - 0.2, 2.5, (h) => {
          const end = h.f === (alongY ? 2 : 1);
          if (end) return Math.hypot(h.u - w / 2, (h.v + 3) / 1.3) % 0.8 < 0.25 ? shade(c, 0.78) : shade(c, 1.12);
          return wood(c, alongY ? 'j' : 'i')(h);
        });
      }
      z += 2.5;
      if (lay < 4) { for (const u of [3, len / 2, len - 4]) bx(u, 0.2, z, 0.7, dep - 0.4, 0.8, '#a98355'); z += 0.8; }
    }
  });
}
/** Chair fresh from the bench: raw timber, turned legs, a slatted back, clamps still on. */
function chairUnfinished(): ProductionSprite {
  return prop(8, 8, (k) => {
    const w = wood(PINE, 'z');
    for (const i of [1, 7]) for (const j of [1, 7]) k.rod([i, j, 0], [i, j, 10], 0.42, w, 0.55);
    for (const j of [1, 7]) k.rod([1, j, 4], [7, j, 4], 0.3, PINE);
    for (const i of [1, 7]) k.rod([i, 1, 5], [i, 7, 5], 0.3, PINE);
    k.box(0.4, 0.4, 10, 7.2, 7.2, 1.6, wood('#e0bd88', 'i', 1.8), { soft: 0.3 });
    for (const i of [1, 7]) k.rod([i, 0.9, 11], [i, 0.2, 28], 0.45, w);
    for (const i of [2.5, 4, 5.5]) k.rod([i, 0.8, 11.6], [i, 0.3, 25], 0.28, w);
    k.box(0.4, 0, 24.4, 7.2, 0.8, 3.6, wood('#e0bd88', 'i'), { soft: 0.3 });
    k.rod([0.4, 7.8, 7], [7.8, 7.8, 7], 0.2, '#8b979d');
    k.box(7.4, 7.2, 5.6, 0.8, 1.2, 2.8, '#c0392b');
  });
}
/** Carcass of a small cabinet: shelves and a drawer in, the door still leaning on the side. */
function cabinetUnfinished(): ProductionSprite {
  return prop(8, 8, (k) => {
    const c = '#e0bd88';
    k.box(0, 0, 0, 0.7, 8, 22, wood(c, 'z'));
    k.box(0, 0, 0, 8, 0.6, 22, wood('#c79f66', 'z', 2));
    k.box(7.3, 0, 0, 0.7, 8, 22, wood(c, 'z'));
    for (const z of [0.6, 8, 14.6]) k.box(0.5, 0.4, z, 7, 7.4, 1, wood(c, 'i'));
    k.box(0.8, 1, 15.6, 6.4, 7.2, 4.6, (h) => (h.f === 0 && h.v < 6.6 && h.u > 0.4 && h.u < 6 ? '#8a6a42' : h.f === 2 && Math.hypot(h.u - 3.2, (h.v - 2.3) / ZS) < 0.45 ? '#7d8a91' : shade(c, 1.06)));
    k.box(-0.2, -0.2, 21, 8.4, 8.4, 1.2, wood('#d2a970', 'i'), { soft: 0.2 });
    k.quad([8.2, 1, 0.5], [8.2, 6.4, 0.5], [8, 6.4, 13], [8, 1, 13], (h) => (h.u > 0.16 && h.u < 0.84 && h.v > 0.12 && h.v < 0.88 ? (h.u < 0.2 || h.v > 0.84 ? '#a98355' : '#cda26a') : '#e9cc9c'));
  });
}

// ---------------------------------------------------------------- garden

const LEAF = ['#23572f', '#347a3d', '#4f9d4c', '#83c464'];
/** Raised bed of planks: a mixed flower border or rows of vegetables. */
function flowerBed(it: IsoItem): ProductionSprite {
  const v = Number(it.p.v ?? 0);
  const veg = !!it.p.veg;
  return prop(24, 12, (k) => {
    k.box(0.6, 0.6, 0, 22.8, 10.8, 4.4, grit('#5b3f2c', 0.2));
    const plank = wood('#9a6b45', 'i', 1.2);
    k.box(0, 0, 0, 24, 0.7, 5.4, plank);
    k.box(0, 0, 0, 0.7, 12, 5.4, wood('#9a6b45', 'j', 1.2));
    const z = 4.4;
    const leaf = (i: number, j: number, r: number, h: number, seed: number, g = LEAF) => {
      for (let n = 0; n < r * 22; n++) {
        const hv = h2(n, seed, v);
        const an = (hv % 628) / 100;
        const d = Math.sqrt(((hv >> 8) % 100) / 100) * r;
        const up = h * (1 - (d / r) ** 2 * 0.7) * (0.6 + ((hv >> 16) % 40) / 100);
        k.dot(i + Math.cos(an) * d, j + Math.sin(an) * d, z + up, 2, 2, pick(g, 1 + ((hv >> 20) % 3)), [Math.cos(an) * d / r, Math.sin(an) * d / r, 0.8]);
      }
    };
    if (veg)
      for (const [row, j] of [2.4, 6, 9.6].entries())
        for (let i = 2.4; i < 23; i += 3.2) {
          const kind = (row + v) % 4;
          const s = Math.floor(i * 7) + row * 50;
          if (kind === 0) {
            // tomatoes on canes
            k.wire([i, j, z], [i, j, z + 15], '#c9a46b', 1);
            leaf(i, j, 1.3, 12, s);
            leaf(i, j, 1.5, 6, s + 1);
            for (let n = 0; n < 5; n++) k.ell(i + ((h2(n, s) % 20) - 8) / 9, j + 0.8 + (h2(n, s, 1) % 6) / 9, z + 3 + (h2(n, s, 2) % 8), 0.36, 0.36, 0.9, n % 3 ? '#d63b2c' : '#e88b2c', { gloss: true });
          } else if (kind === 1) {
            // cabbages
            k.ell(i, j, z + 2, 1.35, 1.35, 3, (h) => (h2(Math.floor(h.u * 4), Math.floor(h.v * 4)) % 4 ? '#8fc46e' : '#c5e2a0'));
            for (let n = 0; n < 7; n++) k.ell(i + Math.cos(n * 0.9) * 1.1, j + Math.sin(n * 0.9) * 1.1, z + 1, 0.8, 0.8, 1.4, n % 2 ? '#4f9d4c' : '#69b05a');
          } else if (kind === 2) {
            // carrots: feathery tops, orange shoulders
            for (const d of [-0.8, 0.8]) { k.ell(i + d, j, z + 0.2, 0.4, 0.4, 1, '#e8862e'); for (let n = 0; n < 7; n++) k.wire([i + d, j, z + 0.6], [i + d + Math.cos(n) * 1.1, j + Math.sin(n) * 1.1, z + 5 + (n % 3)], n % 2 ? '#4f9d4c' : '#7cc060', 1); }
          } else {
            leaf(i, j, 1.7, 5, s, ['#4b2436', '#6f2f4b', '#8d3f5c', '#b0607c']);
          }
        }
    else
      for (let i = 1.7; i < 23.4; i += 1.45)
        for (let j = 1.6; j < 11.6; j += 1.45) {
          const hv = h2(Math.floor(i * 9), Math.floor(j * 9), v);
          const patch = Math.floor(noise(i / 5, j / 5, v) * 7.9);
          const x = i + ((hv % 9) - 4) * 0.08;
          const y = j + (((hv >> 4) % 9) - 4) * 0.08;
          const hgt = 5 + ((hv >> 8) % 4) + (11 - j) * 0.45;
          k.wire([x, y, z], [x, y, z + hgt], '#3f8a45', 1);
          for (let n = 0; n < 4; n++) k.dot(x + (((hv >> n) % 5) - 2) * 0.28, y + (((hv >> (n + 3)) % 5) - 2) * 0.28, z + 1 + n * 1.2, 2, 2, pick(LEAF, (hv >> n) % 4));
          const c = pick(['#d2487e', '#f0f1ec', '#e9b93a', '#d0402f', '#8465b8', '#ef8fb0', '#e8862e', '#5b7fd0'], patch);
          k.ell(x, y, z + hgt, 0.62, 0.62, 1.2, (h) => (Math.hypot(h.u, h.v) < 0.22 ? (patch === 2 ? '#7a4a1c' : '#f3d65a') : ((Math.atan2(h.v, h.u) / 6.283) * 5 + 5) % 1 < 0.2 ? shade(c, 0.72) : c));
        }
    k.box(0, 11.3, 0, 24, 0.7, 5.4, (h) => (h.f === 2 && (Math.abs(h.u - 1) < 0.2 || Math.abs(h.u - 23) < 0.2) && h.v % 2.7 > 1.2 && h.v % 2.7 < 1.8 ? '#4a3426' : plank(h)));
    k.box(23.3, 0, 0, 0.7, 12, 5.4, wood('#9a6b45', 'j', 1.2));
  });
}
/** Garden tree: a forked trunk under a full, sunlit crown (now and then in fruit), or a tiered pine. */
function tree(it: IsoItem): ProductionSprite {
  const v = Number(it.p.v ?? 0);
  return prop(10, 10, (k) => {
    const bark: Mat = (h) => ((h.u * 11 + Math.floor(h.v / 3) * 0.4) % 1 < 0.3 ? '#46301f' : h2(Math.floor(h.u * 22), Math.floor(h.v / 2)) % 4 ? '#6d4c33' : '#87633f');
    if (it.p.pine) {
      const H = 62 + (v % 4) * 3;
      const G = ['#123a2a', '#1b5138', '#2a6c46', '#4b9160'];
      k.tube(5, 5, 0, 1, H * 0.5, bark, { r2: 0.5 });
      const tiers = 9;
      for (let t = 0; t < tiers; t++) {
        const s = t / (tiers - 1);
        const r = 5.3 * (1 - s) ** 0.85 + 0.35;
        const z = 13 + s * (H - 16);
        k.turn(5, 5, [[z - 1, r * 0.72], [z + 8 * (1 - s * 0.5), 0.2]], G[0]);
        const n = Math.round(r * 9);
        for (let q = 0; q < n; q++) {
          // drooping branch sprays, bright at the tips
          const hv = h2(q, t, v);
          const an = (q / n) * Math.PI * 2 + (hv % 10) * 0.05;
          const nn: V3 = [Math.cos(an), Math.sin(an), 0.5];
          if (nn[0] + nn[1] < -1.15) continue;
          const len = r * (0.82 + ((hv >> 5) % 30) / 100);
          for (let d = 0.25; d <= 1; d += 0.45 / len) {
            const c = nn[0] * 0.55 + d * 0.5 + (((hv >> 9) % 5) - 2) * 0.06;
            k.dot(5 + nn[0] * len * d, 5 + nn[1] * len * d, z + 6.5 * (1 - s * 0.4) * (1 - d) - d * d * 2.6 + 1, d > 0.8 ? 2 : 3, 2, G[c > 0.72 ? 3 : c > 0.36 ? 2 : 1], nn);
          }
        }
      }
      k.wire([5, 5, H - 6], [5, 5, H + 1], G[2], 1);
      return;
    }
    k.turn(5, 5, [[0, 1.7], [2, 1.1], [10, 0.85], [22, 0.8]], bark);
    for (const [di, dj, dz] of [[2.6, -0.6, 32], [-0.8, 2.4, 31], [-1.8, -1.2, 34]] as const) k.rod([5, 5, 17], [5 + di, 5 + dj, dz], 0.6, '#6d4c33', 0.3);
    const j = (n: number) => ((h2(n, v) % 100) - 50) / 90;
    crown(k, [
      [5, 5, 38, 3.9], [7.4 + j(1), 4.4, 33 + j(2) * 4, 2.8], [4.2, 7.6 + j(3), 32 + j(4) * 4, 2.9], [2.6, 3.6 + j(5), 36, 2.6], [6.6, 6.8, 29.5, 2.2], [5.6 + j(6), 4.6, 45 + j(7) * 3, 2.7], [4 + j(8), 6.2, 42, 2.5],
    ], pick([['#1f4f2a', '#2f7238', '#4b9a45', '#86c65c'], ['#2a5a2a', '#3f8038', '#62a647', '#9fd066'], ['#1b4a33', '#286b45', '#419458', '#74bf74']], v), v);
    if (v % 3 === 0) for (let n = 0; n < 9; n++) {
      const an = -0.6 + (h2(n, v, 4) % 28) / 10;
      k.ell(5 + Math.cos(an) * 4.2, 5 + Math.sin(an) * 4.2, 28 + (h2(n, v, 5) % 17), 0.45, 0.45, 1.1, '#d23b2c', { gloss: true });
    }
  });
}
function wheelbarrow(): ProductionSprite {
  return prop(12, 8, (k) => {
    for (const j of [1.6, 6.4]) {
      k.path([[-3, j, 9], [3, j, 6.2], [10.4, 4 + (j - 4) * 0.35, 4]], 0.32, wood('#a4744a', 'i'));
      k.path([[2.4, j, 6.5], [2, j, 0.4], [4.4, j, 6]], 0.25, '#4a545b');
    }
    k.wheel('j', 10.8, 4, 4.2, 1.75, 0.9, tyre(1.75, '#c0392b'));
    // the tray: four sloping sides, earth and a clump of seedlings inside
    const m: Mat = (h) => (h.z > 13.4 ? '#7fc48e' : '#2f8a56');
    const top: V3[] = [[-0.6, 0, 14], [10.2, 0.4, 14], [10.2, 7.6, 14], [-0.6, 8, 14]];
    const bot: V3[] = [[1.6, 1.8, 6.4], [7.6, 2, 6.4], [7.6, 6, 6.4], [1.6, 6.2, 6.4]];
    for (let n = 0; n < 4; n++) k.quad(bot[n], bot[(n + 1) % 4], top[(n + 1) % 4], top[n], m);
    k.skin(12, 10, (u, v) => [0.2 + u * 9.2, 0.7 + v * 6.6, 12.4 + Math.sin(u * 3.14) * Math.sin(v * 3.14) * 4], grit('#5b3f2c', 0.22));
    for (let n = 0; n < 26; n++) k.dot(3 + (h2(n, 1) % 40) / 10, 2.4 + (h2(n, 2) % 32) / 10, 16 + (h2(n, 3) % 5), 2, 2, pick(LEAF, n));
    k.rod([7.4, 2.6, 15], [10.4, 0.6, 21], 0.28, '#a4744a'); // spade handle
  });
}
function gnome(): ProductionSprite {
  return prop(4, 4, (k) => {
    for (const d of [-0.7, 0.7]) k.ell(2.3 + d * 0.3, 2.3 - d, 1, 0.8, 0.7, 1.6, '#4a2f1f');
    k.turn(2, 2, [[1, 1.3], [4, 1.5], [8, 1.05]], (h) => (h.z > 3.2 && h.z < 4.4 ? '#2b2017' : '#2f6fb5'));
    for (const d of [-1, 1]) k.rod([2, 2 - d * 1.1, 7], [2.9, 2.6 - d * 0.7, 4.6], 0.38, '#2860a0');
    k.ell(2.1, 2.1, 9.6, 1, 1, 2.3, '#eebf9a');
    k.turn(2.35, 2.35, [[4.6, 0.2], [6.4, 0.8], [9, 0.95]], '#f3f1ea');
    k.ell(3, 2.9, 10, 0.3, 0.3, 0.8, '#e39a80');
    k.turn(2, 2, [[10.6, 1.25], [11.6, 1.15], [15, 0.6], [18.4, 0.1]], '#cf3a2e');
    k.dot(3, 2.2, 11, 1, 1, '#2d3436');
    k.dot(2.2, 3, 11, 1, 1, '#2d3436');
  });
}

// ---------------------------------------------------------------- robots / AI

/** Robot charging bay: rubber plate, cable, column with a level gauge that fills up. */
function chargingDock(): ProductionSprite {
  return prop(10, 8, (k, f) => {
    k.box(0, 0, 0, 10, 8, 1.6, (h) => (h.f === 0 ? (Math.min(h.u, h.v, 10 - h.u, 8 - h.v) < 0.6 ? YELLOW : h.u > 5 && h.u < 8 && h.v > 1.8 && h.v < 6.2 ? '#59646b' : (h.u + h.v) % 1.2 < 0.4 ? '#343b40' : '#2a3035') : '#23282c'), { soft: 0.3 });
    k.box(0, 0.6, 1.6, 2.4, 6.8, 32, (h) => {
      if (h.f !== 1) return h.f === 2 && h.v % 3 < 0.8 && h.v < 14 ? '#2b3136' : '#566169';
      if (h.v > 26 && h.v < 30 && h.u > 1 && h.u < 5.8) return h.v > 27 && h.v < 29 && (h.u * 2) % 1 < 0.6 ? '!#7fe9ff' : '#12202a';
      if (h.u > 2 && h.u < 4.8 && h.v > 4 && h.v < 24) {
        const cell = Math.floor((h.v - 4) / 3.4);
        return (h.v - 4) % 3.4 < 0.7 ? '#1d2327' : cell <= f ? (cell < 2 ? '!#f5b942' : '!#3fdc84') : '#2f3a40';
      }
      return '#4a555c';
    }, { soft: 0.5 });
    k.tube(1.2, 4, 33.6, 0.7, 2, f % 2 ? '!#7fe9ff' : '#2f8fa8');
    k.path([[1.4, 7.4, 16], [2, 8.6, 9], [4, 8.2, 3], [5.6, 6.6, 1.8]], 0.3, '#1f2427');
  }, 6, 3);
}
/** Glowing neural core floating over a server plinth, wrapped in turning rings. */
function aiCore(): ProductionSprite {
  return prop(20, 20, (k, f) => {
    k.box(0, 0, 0, 20, 20, 3, (h) => (h.f === 0 ? ((h.u % 5 < 0.25 || h.v % 5 < 0.25) ? '#1f8f9c' : '#262d33') : h.v > 1 && h.v < 2 && h.u % 4 < 2.6 ? '!#28c7d8' : '#1d2327'));
    k.tube(10, 10, 3, 7, 3, (h) => (h.f ? ((h.u * 24 + f * 0.25) % 1 < 0.45 ? '!#28c7d8' : '#2f3940') : Math.hypot(h.u, h.v) > 5.8 ? '#4a555c' : '#1d2327'));
    k.tube(10, 10, 6, 4, 2, (h) => (h.f ? '#4a555c' : Math.hypot(h.u, h.v) < 3 ? '!#9ff3ff' : '#59646b'));
    const c: V3 = [10, 10, 34];
    k.ell(c[0], c[1], c[2], 3.5, 3.5, 8.6, (h) => {
      const n = noise(h.i * 0.9 + f * 0.4, h.z * 0.4 + h.j * 0.7, 9);
      return n > 0.62 ? '!#f2fdff' : n > 0.46 ? '!#8ff0ff' : n > 0.3 ? '!#37bfe6' : '!#2676c9';
    });
    for (let ring = 0; ring < 3; ring++)
      for (let q = 0; q < 150; q++) {
        const an = (q / 150) * Math.PI * 2;
        const r = 5 + ring * 0.75;
        const tilt = [0.5, -0.7, 1.35][ring];
        const x = Math.cos(an) * r;
        const y = Math.sin(an) * r;
        const lead = (q / 150 + f / 4 + ring * 0.3) % 1;
        k.dot(c[0] + x, c[1] + y * Math.cos(tilt), c[2] + y * Math.sin(tilt) * ZS, 2, 2, lead < 0.12 ? '!#ffffff' : pick(['!#6fd8f2', '!#a99bf5', '!#58b7ff'], ring));
      }
    for (let q = 0; q < 14; q++) k.dot(10 + Math.cos(q * 2.4 + f * 0.4) * (4 + (q % 4)), 10 + Math.sin(q * 2.4 + f * 0.4) * (4 + (q % 4)), 10 + ((q * 7 + f * 3) % 40), 2, 2, q % 2 ? '!#bff7ff' : '!#c7bcff');
    // light falling on the plinth
    k.after((ctx) => {
      const p = k.at(10, 10, 8);
      for (let y = 0; y < 16; y++) px(ctx, p.x - 5 + y * 0.14, p.y - y, 10 - y * 0.28, 1, `rgba(120,235,255,${(0.34 - y * 0.018).toFixed(3)})`);
    });
  }, 4, 3, false);
}

export function productionSprite(it: IsoItem): ProductionSprite | null {
  switch (it.kind) {
    case 'conveyor': return conveyor(it);
    case 'carBody': return carBody(it);
    case 'robotBody': return robotBody(it);
    case 'robotArm': return robotArm(it);
    case 'partsRack': return partsRack(it);
    case 'fuselage': return fuselage(it);
    case 'wingPart': return wingPart();
    case 'scaffold': return scaffold();
    case 'sewingTable': return sewingTable(it);
    case 'fabricRack': return fabricRack(it);
    case 'clothesRack': return clothesRack(it);
    case 'mannequin': return mannequin(it);
    case 'cuttingTable': return cuttingTable(it);
    case 'workbench': return workbench(it);
    case 'tableSaw': return tableSaw();
    case 'lumberStack': return lumberStack(it);
    case 'chairUnfinished': return chairUnfinished();
    case 'cabinetUnfinished': return cabinetUnfinished();
    case 'flowerBed': return flowerBed(it);
    case 'tree': return tree(it);
    case 'wheelbarrow': return wheelbarrow();
    case 'gnome': return gnome();
    case 'chargingDock': return chargingDock();
    case 'aiCore': return aiCore();
    default: return null;
  }
}
