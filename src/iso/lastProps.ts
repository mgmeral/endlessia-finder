/** Isometric props for the last row: hospital, beauty salon, studios, library, aquarium, orbit. */
import type { IsoItem } from '../../shared/world/iso/types';
import { h2, px, shade } from './raster';
import { ZS, cells, noise, pick, propMaker, wood, type Hit, type Kit, type KitSprite, type V3 } from './scenery-kit';

type LastSprite = KitSprite;
const prop = propMaker(140, 12);

const WHITE = '#eef1f2';
const STEEL = '#b4bfc5';
const FISH = ['#ef8f3a', '#f2c53d', '#e2574c', '#4fb8d8', '#c65fb8', '#3fb894'];
/** Four castors. */
const castors = (k: Kit, i0: number, i1: number, j0: number, j1: number, r = 0.55) => {
  for (const i of [i0, i1]) for (const j of [j0, j1]) k.ell(i, j, r * ZS, r, r, r * ZS, '#23272b');
};

// ---------------------------------------------------------------- hospital

/** Ward bed, head at the back wall: raised backrest, side rails, blanket with a turned sheet, chart at the foot. */
function hospitalBed(it: IsoItem): LastSprite {
  const col = String(it.p.c ?? '#74b9ff');
  return prop(14, 24, (k) => {
    castors(k, 1.4, 12.6, 2, 22, 0.7);
    for (const j of [2, 21.4]) for (const i of [1.4, 12]) k.box(i - 0.2, j - 0.3, 3, 0.8, 0.8, 4, '#8b979d');
    k.box(0.8, 1, 6, 12.4, 22, 1.4, '#8b979d');
    k.box(3, 9, 3, 8, 6, 3, '#59646b');
    // head and foot boards
    const board = (h: Hit) => (h.f === 2 && h.u > 1.2 && h.u < 12.2 && h.v > 2 && h.v < 9 ? '#cfe0e6' : WHITE);
    k.box(0.3, 0, 5, 13.4, 0.9, 20, board, { soft: 0.4 });
    // mattress, backrest, pillow
    k.box(0.9, 8, 7.4, 12.2, 15, 3.4, '#f3f5f4', { soft: 0.6 });
    k.skin(10, 12, (u, v) => [0.9 + u * 12.2, 1.2 + v * 7.6, 18.5 - v * 7.4], (h) => (h.u < 0.05 || h.u > 0.95 ? '#cfd8db' : '#f3f5f4'));
    k.quad([13.1, 1.2, 18.5], [13.1, 8.8, 11], [13.1, 8.8, 7.4], [13.1, 1.2, 7.4], '#c9d3d7');
    k.ell(7, 3.4, 18, 4, 2, 2.6, '#ffffff');
    if (it.p.patient) {
      const skin = '#eec3a0';
      k.ell(7, 4.3, 20.6, 1.5, 1.4, 3.6, (h) => (h.nj < -0.05 || h.nz > 0.93 ? '#5a3f2e' : skin));
      for (const s of [-0.5, 0.5]) k.dot(7 + s, 5.6, 21, 2, 1, '#3a2a22');
      k.dot(7, 5.7, 19.4, 2, 1, '#c07a68');
      k.ell(7, 7, 15, 2.6, 2.2, 4.4, '#cfe3ea');
      for (const s of [-1, 1]) k.rod([7 + s * 2.6, 7.4, 15], [7 + s * 2.4, 11.4, 14.4], 0.55, s > 0 ? '#cfe3ea' : skin);
    }
    // blanket drooping over both sides, sheet folded back over its top edge
    const body = it.p.patient ? 1 : 0;
    k.skin(26, 22, (u, v) => {
      const w = (u * 2 - 1) * 8.6;
      const over = Math.max(0, Math.abs(w) - 6.3);
      const i = 7 + Math.sign(w) * Math.min(6.4, Math.abs(w));
      const hump = body * Math.max(0, 1 - (w / 3.2) ** 2) * (3.4 - v * 1.2) + (v > 0.88 ? body * Math.max(0, 1 - (w / 2.4) ** 2) * 1.6 : 0);
      return [i, 9 + v * 14.2, 11.6 + hump - over * 2.3 + Math.sin(v * 13 + u * 5) * 0.25];
    }, (h) => (h.v < 0.11 ? (h.v > 0.095 ? '#c9d3d7' : '#ffffff') : h.v > 0.96 ? shade(col, 0.8) : (h.v * 14) % 1 < 0.08 ? shade(col, 0.86) : col));
    // drop-down rail on the near side
    for (const j of [9.4, 12.4, 15.4, 18.4]) k.rod([13.8, j, 8], [13.8, j, 17], 0.22, '#c9d1d5');
    k.rod([13.8, 9, 17], [13.8, 18.8, 17], 0.36, WHITE);
    k.rod([13.8, 9, 12], [13.8, 18.8, 12], 0.24, '#c9d1d5');
    k.box(0.3, 23, 4, 13.4, 0.9, 12, (h) => (h.f === 2 && h.u > 4.4 && h.u < 9 && h.v > 3 && h.v < 10 ? (h.v > 9 ? '#59646b' : h.v % 1.4 < 0.45 && h.u > 5 && h.u < 8.4 ? '#8b979d' : '#fbfaf3') : board(h)), { soft: 0.4 });
  });
}
/** Patient monitor on a wheeled pole: heart trace, numbers, a basket with the leads. */
function heartMonitor(): LastSprite {
  return prop(5, 5, (k, f) => {
    for (let n = 0; n < 5; n++) { const an = n * 1.257 + 0.4; const p: V3 = [2.5 + Math.cos(an) * 2.2, 2.5 + Math.sin(an) * 2.2, 1]; k.rod([2.5, 2.5, 2.4], p, 0.26, '#7c878d'); k.ell(p[0], p[1], 0.8, 0.4, 0.4, 0.9, '#23272b'); }
    k.rod([2.5, 2.5, 2], [2.5, 2.5, 24], 0.36, STEEL);
    k.box(1.2, 1.5, 11, 2.8, 2.6, 2.6, (h) => (h.f && h.u % 0.7 < 0.35 ? '#7c878d' : '#c9d1d5'));
    k.path([[3.6, 3.6, 13], [4.8, 4.4, 9], [4.4, 5, 14], [4.6, 3.2, 24]], 0.14, '#2f8f63');
    k.box(-0.8, 1, 23, 6.6, 2.4, 13, (h) => {
      if (h.f !== 2) return h.f === 1 && h.v > 3 && h.v < 9 && h.v % 1.4 < 0.6 ? '#8b979d' : '#dfe5e7';
      const x = h.u;
      const z = h.v;
      if (x < 0.5 || x > 6.1 || z < 2.2 || z > 12.4) return z < 1.6 && x > 1 && x < 5.6 && x % 1 < 0.6 ? pick(['#3fae6a', '#8b979d', '#8b979d', '#d99a3a'], x) : '#dfe5e7';
      const t = ((x + f * 1.4) % 5.6) / 5.6;
      const beat = t > 0.4 && t < 0.46 ? -1 : t >= 0.46 && t < 0.52 ? 2.6 : t >= 0.52 && t < 0.57 ? -1.4 : t > 0.66 && t < 0.76 ? 0.5 : 0;
      if (x < 4.4 && Math.abs(z - 9.4 - beat) < 0.42) return '!#4df08a';
      if (x < 4.4 && Math.abs(z - 4.6 - Math.sin((x + f * 0.5) * 2.4) * 0.8) < 0.34) return '!#56c8f5';
      if (x > 4.7 && x < 5.8 && ((z > 8.4 && z < 10.6) || (z > 3.8 && z < 5.6)) && (x * 3) % 1 < 0.65) return z > 7 ? '!#4df08a' : '!#56c8f5';
      return '!#0f1a20';
    }, { soft: 0.4 });
    k.ell(2.5, 2.2, 36.6, 0.5, 0.5, 1, f % 2 ? '!#ffb13b' : '#a8702a');
  }, 4, 4);
}
/** Drip stand: five-legged base, hooks, a half-full bag, line and pump. */
function ivStand(): LastSprite {
  return propMaker(140, 16)(3, 3, (k) => {
    for (let n = 0; n < 5; n++) { const an = n * 1.257; const p: V3 = [1.5 + Math.cos(an) * 2, 1.5 + Math.sin(an) * 2, 1]; k.rod([1.5, 1.5, 2.6], p, 0.24, STEEL); k.ell(p[0], p[1], 0.8, 0.36, 0.36, 0.9, '#23272b'); }
    k.rod([1.5, 1.5, 2], [1.5, 1.5, 41], 0.26, '#cfd8dc');
    k.rod([0.2, 2.8, 41], [2.8, 0.2, 41], 0.2, '#cfd8dc');
    k.box(0.7, 1.7, 17, 1.8, 1.4, 5, (h) => (h.f === 2 && h.v > 2.4 && h.v < 4.2 && h.u > 0.3 && h.u < 1.5 ? '!#56c8f5' : '#e6ebec'), { soft: 0.3 });
    const bag = (i: number, j: number, c: string) => {
      k.wire([i, j, 41], [i, j, 38.6], '#8b979d', 1);
      k.ell(i, j, 33.6, 1, 0.6, 5, (h) => (h.z > 35.4 ? '#e9f4f8' : h.nz < 0.3 && h.z > 31.6 && h.z < 34 ? '#ffffff' : c), { yaw: -0.785 });
      k.wire([i, j, 28.6], [i, j, 26], '#dbe7ec', 2);
    };
    bag(2.7, 0.3, '#a9d6e8');
    bag(0.3, 2.7, '#e8c65a');
    k.path([[0.3, 2.7, 26], [0.8, 3.2, 20], [1.4, 3.1, 16], [2.6, 3.6, 9], [3.4, 2.4, 14]], 0.12, '#dbe7ec');
  });
}
/** Ward curtain on its ceiling rail: deep folds, mesh along the top. */
function curtain(it: IsoItem): LastSprite {
  const b = it.b;
  return prop(2, b, (k) => {
    k.skin(b * 5, 14, (u, v) => [1 + Math.sin(u * b * 1.55) * (0.35 + v * 0.35), u * b, 40 - v * 37], (h) => {
      if (h.v < 0.16) return Math.floor(h.u * b * 4) % 2 === Math.floor(h.v * 60) % 2 ? null : '#d9ece6';
      if (h.v < 0.19 || h.v > 0.97) return '#6fb5a1';
      return (Math.floor(h.u * b / 3.2) + Math.floor(h.v * 9)) % 2 && Math.hypot((h.u * b) % 3.2 - 1.6, ((h.v * 9) % 1 - 0.5) * 4) < 0.55 ? '#c9e8de' : '#94cfbd';
    });
    k.rod([1, 0, 41], [1, b, 41], 0.3, '#c3ccd0');
    for (let j = 1; j < b; j += 2) k.dot(1, j, 40, 2, 2, '#7c878d');
  }, 1, 1, false);
}

// ---------------------------------------------------------------- beauty salon

/** Dryer chair facing +X: buttoned upholstery on chrome, the hood on its arm over the headrest. */
function dryerChair(it: IsoItem): LastSprite {
  const col = String(it.p.c ?? '#fd79a8');
  return prop(10, 10, (k) => {
    k.tube(5, 5, 0, 3.2, 1, '#c9d1d5');
    k.tube(5, 5, 1, 0.8, 4, '#8b979d');
    k.box(1.4, 1, 4.6, 8, 8, 1.2, '#8b979d');
    k.box(1.4, 1.2, 5.4, 8.2, 7.6, 3.4, (h) => (h.f === 0 && (Math.abs(h.u - 5) < 0.12 || Math.abs(h.v - 3.8) < 0.12) ? shade(col, 0.76) : shade(col, 1.05)), { soft: 1 });
    // buttoned back
    k.box(0.2, 1, 7, 2, 8, 16, (h) => {
      if (h.f !== 1) return shade(col, 0.95);
      const q = Math.hypot((h.u % 2) - 1, (h.v % 5 - 2.5) / ZS);
      return q < 0.22 ? shade(col, 0.55) : q < 0.5 ? shade(col, 0.84) : col;
    }, { soft: 0.9 });
    for (const j of [0, 8.8]) {
      k.box(2, j, 9.8, 6, 1.2, 1.8, shade(col, 0.9), { soft: 0.5 });
      k.rod([7, j + 0.6, 5], [7, j + 0.6, 10], 0.26, '#d5dde0');
    }
    k.path([[0.6, 5, 22], [-0.2, 5, 30], [1, 5, 42], [3, 5, 43]], 0.4, '#c3ccd0');
    // the hood: a shell open below, warm inside
    k.ell(4, 5, 32, 3.4, 3.4, 10, (h) => (h.nz < 0 || h.z < 32.2 ? '#59646b' : h.z < 34 ? '#c3ccd0' : '#eceff1'), { gloss: true, keep: (_i, _j, z) => z > 31.4 });
    k.box(6.7, 3.6, 33.4, 0.8, 2.8, 2, (h) => (h.f === 1 && h.u % 0.9 < 0.5 ? pick(['!#ffb13b', '#59646b', '!#4df08a'], h.u) : '#8b979d'));
  });
}
/** Nail bar: lamp, UV dryer, bowls, a rainbow of polish and a rolled towel. */
function manicureTable(): LastSprite {
  return prop(20, 10, (k) => {
    for (const i of [1.2, 18]) for (const j of [1.2, 8]) k.rod([i + 0.4, j + 0.4, 0], [i + 0.4, j + 0.4, 11], 0.36, '#d9b56c');
    k.box(12.6, 1.4, 4.4, 6, 7, 7, (h) => (h.f === 2 ? (h.v % 2.3 < 0.3 ? '#cbb9c1' : Math.abs(h.u - 3) < 0.6 && h.v % 2.3 > 1 && h.v % 2.3 < 1.6 ? '#d9b56c' : '#f3e8ed') : '#eadfe4'));
    k.box(0, 0, 11, 20, 10, 1.7, '#f7f0f3', { soft: 0.3 });
    // polish rack along the back
    k.box(2, 0.6, 12.7, 11, 2, 1, '#e3d3da');
    const POL = ['#c2185b', '#d63031', '#ef7fa8', '#8f7ad6', '#2d3436', '#e6b73c', '#2a9d9a', '#f3b0c3', '#7a1f3d', '#e8743b'];
    for (let n = 0; n < 10; n++) {
      const i = 2.6 + n * 1.05;
      k.tube(i, 1.6, 13.7, 0.42, 2.2, POL[n], { gloss: true });
      k.tube(i, 1.6, 15.9, 0.24, 1.9, '#23272b');
    }
    // hand rest, bowl, UV lamp, desk lamp
    k.wheel('i', 6.6, 6.6, 14, 0.8, 5, (h) => (h.f ? '#ffffff' : Math.hypot(h.u, h.v) % 0.4 < 0.18 ? '#d5cdd0' : '#ffffff'));
    k.quad([3, 7.4, 12.9], [10, 7.4, 12.9], [10, 9.4, 12.9], [3, 9.4, 12.9], (h) => (h.v < 0.12 || h.v > 0.88 ? '#e9a9bf' : '#ffffff'));
    k.box(13.4, 4.4, 12.7, 4.2, 4, 3.4, (h) => (h.f === 2 && h.v < 2.4 && h.u > 0.6 && h.u < 3.6 ? '!#9a7bff' : '#fbfafb'), { soft: 0.7 });
    k.tube(17.8, 2, 12.7, 1, 0.7, '#d9b56c');
    k.path([[17.8, 2, 13.4], [18.4, 1.6, 22], [15, 3, 26]], 0.22, '#d9b56c');
    k.turn(14.6, 3.2, [[23.4, 1.3], [26, 0.5]], (h) => (h.nz < 0 ? '!#fff3c9' : '#f3e8ed'));
  });
}
/** Backwash unit: reclined chair with its neck in a ceramic basin, mixer tap and hose. */
function washBasin(): LastSprite {
  return prop(12, 10, (k) => {
    const c = '#30363b';
    // chair, facing the front (+Y)
    k.box(1.6, 5.6, 0, 8.8, 3.4, 5, '#23272b');
    k.box(1.2, 4.4, 5, 9.6, 5.6, 3, (h) => (h.f === 0 && Math.abs(h.u - 4.8) < 0.12 ? '#1d2124' : c), { soft: 0.8 });
    k.skin(10, 10, (u, v) => [1.8 + u * 8.4, 5.6 - v * 2, 8 + v * 10 + Math.sin(u * Math.PI) * 0.4], (h) => (Math.abs((h.v * 3) % 1 - 0.5) > 0.46 ? '#1d2124' : shade(c, 1.08)));
    for (const i of [0.4, 10.2]) k.box(i, 4.2, 8, 1.4, 5, 3.6, shade(c, 0.94), { soft: 0.5 });
    // pedestal and basin
    k.box(3, 0.4, 0, 6, 3.2, 12, (h) => (h.f && h.u % 3 < 0.12 ? '#c3ccd0' : '#e3e8ea'), { soft: 0.4 });
    k.turn(6, 2.6, [[11, 2], [14, 3.6], [18, 4.2], [18.6, 4.1]], WHITE, { sj: 0.72, gloss: true });
    k.turn(6, 2.6, [[13, 0.6], [14, 2.6], [18.4, 3.8]], (h) => (h.v < 0.2 ? '#7c878d' : h.v < 0.55 ? '#bcd9e2' : '#dfe8ea'), { sj: 0.7 });
    k.tube(6, 5.2, 16.6, 1.6, 1.4, c); // neck rest
    k.path([[4.4, 0.4, 18], [4.4, 0.3, 22], [4.8, 1.8, 22.6]], 0.3, '#d5dde0');
    k.path([[7.6, 0.4, 18], [8.8, 0.2, 21], [8.2, 1.8, 20]], 0.2, '#8b979d');
    k.rod([8.2, 1.8, 20], [7.4, 2.8, 18.4], 0.45, '#d5dde0');
    k.ell(3.4, 0.4, 19.4, 0.4, 0.4, 0.9, '#d63031');
  });
}

// ---------------------------------------------------------------- studios

/** Seamless paper backdrop: roll on two stands, sweeping in a curve onto the floor. */
function backdrop(it: IsoItem): LastSprite {
  const col = String(it.p.c ?? '#f5f6fa');
  return prop(52, 30, (k) => {
    for (const i of [1, 51]) {
      k.rod([i, 1, 1], [i, 1, 64], 0.4, '#30363b');
      for (const [di, dj] of [[-1.6, 1.8], [1.6, 1.8], [0, -1]]) k.rod([i, 1, 8], [i + di, Math.max(0.2, 1 + dj), 0.6], 0.25, '#30363b');
    }
    k.skin(40, 48, (u, v) => {
      const s = v * 86; // down 50 px, a curve, then along the floor
      const i = 3 + u * 46;
      if (s < 49) return [i, 1.4, 62 - s];
      if (s < 64) { const t = ((s - 49) / 15) * 1.5708; return [i, 1.4 + (1 - Math.cos(t)) * 5, 13 - Math.sin(t) * 12.6]; }
      return [i, 6.4 + ((s - 64) / 22) * 22, 0.4];
    }, (h) => {
      const glow = Math.hypot(h.u - 0.5, (h.v - 0.36) * 1.3);
      return shade(col, glow < 0.26 ? 1.05 : glow < 0.44 ? 1.02 : 1);
    });
    k.wheel('i', 26, 1.2, 62.5, 1.2, 47.4, (h) => (h.f ? shade(col, 0.96) : Math.hypot(h.u, h.v) < 0.5 ? '#8a6a42' : shade(col, 0.8)));
    k.rod([0.6, 1.2, 62.5], [51.4, 1.2, 62.5], 0.3, '#8b979d');
    for (const i of [2.6, 49.4]) for (const j of [16, 27.6]) k.quad([i - 0.6, j, 0.7], [i + 0.6, j, 0.7], [i + 0.6, j + 1.2, 0.7], [i - 0.6, j + 1.2, 0.7], '#30363b'); // gaffer tape
  }, 1, 1, false);
}
/** Studio softbox on a light stand; fires now and then. */
function softbox(it: IsoItem): LastSprite {
  const v = Number(it.p.v ?? 0);
  return propMaker(140, 22)(8, 8, (k, f) => {
    const flash = (f + v) % 6 === 0;
    const c = '#262b2f';
    for (let n = 0; n < 3; n++) { const an = n * 2.094 + 0.5; k.rod([4, 4, 11], [4 + Math.cos(an) * 3.8, 4 + Math.sin(an) * 3.8, 0.6], 0.26, c); k.wire([4, 4, 5], [4 + Math.cos(an) * 2.2, 4 + Math.sin(an) * 2.2, 5], '#59646b', 1); }
    k.rod([4, 4, 5], [4, 4, 30], 0.42, c);
    k.rod([4, 4, 30], [4, 4, 44], 0.3, '#8b979d');
    k.tube(4, 4, 29, 0.7, 2, '#59646b');
    k.rod([4, 2, 46], [4, 5, 46], 0.9, '#3d454b'); // lamp head
    // black tapered shell turned to the front, then the glowing cloth
    const x = v % 2 ? -1.1 : 1.1;
    const at = (u: number, w: number, d: number): V3 => [4 + x * d * 0.6 + u, 4.4 + d * 2.4 + u * -x * 0.18, 47 + w - d * 1.4];
    const cor = (s: number, d: number) => [at(-s, -s * ZS * 1.15, d), at(s, -s * ZS * 1.15, d), at(s, s * ZS * 1.15, d), at(-s, s * ZS * 1.15, d)];
    const a = cor(1, 0);
    const b = cor(4.4, 1);
    for (let n = 0; n < 4; n++) k.quad(a[n], a[(n + 1) % 4], b[(n + 1) % 4], b[n], '#2b3035');
    const g = cor(4.1, 1.03);
    k.quad(b[0], b[1], b[2], b[3], '#1f2427');
    k.quad(g[0], g[1], g[2], g[3], (h) => { const d = Math.max(Math.abs(h.u - 0.5), Math.abs(h.v - 0.5)); return flash ? '!#ffffff' : d < 0.2 ? '!#fffdf2' : d < 0.36 ? '!#fdf3d6' : '!#efe0b8'; });
    if (flash) k.after((ctx) => { const p = k.at(...at(0, 0, 1.1)); for (let r = 13; r > 3; r -= 3) for (let y = -r; y <= r; y++) { const w = Math.sqrt(r * r - y * y); px(ctx, p.x - w, p.y + y, w * 2, 1, 'rgba(255,255,255,0.1)'); } });
  }, 6, 2);
}
/** Camera with lens and flash shoe on a photographer's tripod, looking at the backdrop (-Y). */
function tripodCamera(): LastSprite {
  return prop(6, 6, (k) => {
    for (const [i, j] of [[0.2, 4.6], [5.8, 4.6], [3, 0.2]]) {
      k.rod([3, 3, 25], [3 + (i - 3) * 0.55, 3 + (j - 3) * 0.55, 12], 0.38, '#30363b');
      k.rod([3 + (i - 3) * 0.55, 3 + (j - 3) * 0.55, 13], [i, j, 0.8], 0.24, '#8b979d');
      k.ell(i, j, 0.8, 0.36, 0.36, 0.8, '#23272b');
      k.wire([3, 3, 13], [3 + (i - 3) * 0.52, 3 + (j - 3) * 0.52, 13], '#59646b', 1);
    }
    k.rod([3, 3, 12], [3, 3, 28], 0.35, '#59646b');
    k.rod([3, 3.4, 27], [4.4, 6.2, 23], 0.2, '#30363b');
    k.box(2, 2, 27.4, 2, 2, 1, '#59646b');
    k.wheel('j', 3, 0.4, 31.6, 1.05, 2.8, (h) => (h.f && h.v % 1 < 0.3 ? '#59646b' : '#23272b'));
    k.box(0.8, 1.8, 28.4, 4.4, 1.9, 6, (h) => {
      if (h.f === 2 && h.v > 1 && h.v < 4.6 && h.u > 0.7 && h.u < 3.1) return h.v > 3.8 || h.u < 1.2 ? '!#7fb7d6' : h.u > 1.5 && h.u < 2.2 && h.v < 3.4 ? '!#d99a6a' : '!#4a86ab';
      if (h.f === 2 && Math.hypot(h.u - 3.7, (h.v - 3) / ZS) < 0.36) return '#8b979d';
      return '#2f353a';
    }, { soft: 0.3 });
    k.box(2.1, 1.9, 34.4, 1.8, 1.6, 2, '#262b2f', { soft: 0.4 });
    k.box(2.3, 2, 36.4, 1.4, 1, 3.2, '#3d454b', { soft: 0.2 });
    k.dot(4.6, 2.6, 35, 2, 1, '#d63031');
  });
}
/** Glass-fronted live room: treated floor and rug, framed panes with soft reflections, the red light. */
function recordingBooth(it: IsoItem): LastSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 1, (h) => {
      if (h.f) return '#2b2320';
      const e = Math.min(h.u - 14, h.v - 6, a - 12 - h.u, b - 6 - h.v);
      if (e > 0) return e < 0.6 ? '#d8b26a' : e < 1.5 ? '#6f2626' : cells(h.u / 4, h.v / 4, 2) < 0.12 ? '#c98f5a' : '#8d3430';
      return wood('#74503a', 'i', 2.4)(h);
    });
    // acoustic wedges along the back edges
    for (let i = 1; i < a - 4; i += 5) k.box(i, 0, 1, 4.6, 0.9, 11, (h) => ((h.u + Math.floor(h.v / 3.7) * 1.1) % 2.2 < 1.1 ? '#3a3f45' : '#2b3035'));
    for (let j = 1; j < b - 4; j += 5) k.box(0, j, 1, 0.9, 4.6, 11, (h) => ((h.u + Math.floor(h.v / 3.7) * 1.1) % 2.2 < 1.1 ? '#474d54' : '#353a40'));
    // microphone on a boom
    k.tube(a - 16, b - 9, 1, 1.4, 0.8, '#30363b');
    k.rod([a - 16, b - 9, 1.6], [a - 16, b - 9, 26], 0.22, '#8b979d');
    k.rod([a - 16, b - 9, 26], [a - 12, b - 11, 29], 0.18, '#8b979d');
    k.ell(a - 12, b - 11, 28, 0.5, 0.5, 1.8, '#c9a14a');
    const F = '#33393f';
    const glass = { alpha: 0.17 };
    const pane = (h: Hit) => ((h.u + h.v * 0.42) % 15 < 1.2 ? '#ffffff' : '#a9d3e4');
    const thin = { alpha: 0.17, keep: () => true };
    k.quad([0, b, 3], [a, b, 3], [a, b, 44], [0, b, 44], (h) => pane({ ...h, u: h.i, v: h.z }), glass);
    k.quad([a, 0, 3], [a, b, 3], [a, b, 44], [a, 0, 44], (h) => pane({ ...h, u: h.j, v: h.z }), thin);
    for (const z of [0, 43]) { k.box(0, b - 0.5, z, a, 1, 2.4, F); k.box(a - 0.5, 0, z, 1, b, 2.4, F); }
    for (let i = 0; i <= a; i += 15) k.box(i === a ? a - 0.5 : i, b - 0.4, 2, 0.8, 0.8, 42, F);
    for (const j of [0, b / 2]) k.box(a - 0.4, j, 2, 0.8, 0.8, 42, F);
    // the light over the glass
    const REC = ['111011100111', '101010001000', '110011001000', '101010001000', '101011100111'];
    k.box(8, b - 0.6, 45.4, 11, 1.4, 6, (h) => {
      if (h.f !== 2) return '#23272b';
      if (h.v < 0.5 || h.v > 5.5 || h.u < 0.4 || h.u > 10.6) return '#30363b';
      const c = Math.floor((h.u - 1.6) / 0.65);
      const r = Math.floor((5 - h.v) / 0.8);
      return REC[r]?.[c] === '1' ? '!#ffffff' : '!#e0392b';
    });
  }, 1, 1, false);
}
/** Mixing desk: sloped channel strips with faders and knobs, dancing meters, near-field speakers and a screen. */
function mixingConsole(it: IsoItem): LastSprite {
  const a = it.a;
  return prop(a, 12, (k, f) => {
    const w = wood('#8a5f3c', 'z');
    k.box(2, 3, 0, a - 4, 6, 9, '#23272b');
    for (const i of [0, a - 1.2]) { k.box(i, 1, 0, 1.2, 10, 11, w); k.quad([i, 11.6, 11], [i + 1.2, 11.6, 11], [i + 1.2, 1, 18.5], [i, 1, 18.5], w); k.quad([i + 1.2, 11.6, 11], [i + 1.2, 1, 18.5], [i + 1.2, 1, 10], [i + 1.2, 11.6, 10], w); }
    k.box(1, 2.4, 8, a - 2, 9.4, 3, (h) => (h.f === 2 ? '#30363b' : '#3a4147'));
    const strips = (h: Hit) => {
      const x = h.i;
      const c = Math.floor(x);
      const u = x - c;
      const t = h.v; // 0 = front edge, 1 = meter bridge
      if (u < 0.1) return '#1f2427';
      const master = Math.abs(x - a / 2) < 2;
      if (t < 0.4) {
        const pos = 0.08 + (h2(c, 3) % 22) / 100;
        if (Math.abs(t - pos) < 0.03) return master ? '#e0574a' : '#f1f3f2';
        return u > 0.44 && u < 0.62 && t > 0.05 && t < 0.35 ? '#14181a' : '#474f56';
      }
      if (t < 0.48) return u > 0.3 && u < 0.75 ? (h2(c, f >> 1, 4) % 5 ? '#6b757b' : '!#ff6b5a') : '#474f56';
      const row = Math.floor((t - 0.48) / 0.105);
      const d = Math.hypot(u - 0.52, (((t - 0.48) / 0.105) % 1 - 0.5) * 1.1);
      if (d < 0.36) return d < 0.14 ? '#e6eaeb' : pick(['#c8503f', '#4f86b5', '#5fa06a', '#c9a24a', '#8b979d'], row + (c >> 3));
      return '#414950';
    };
    k.quad([1.2, 11.6, 11.2], [a - 1.2, 11.6, 11.2], [a - 1.2, 2.6, 17.6], [1.2, 2.6, 17.6], strips);
    // meter bridge
    k.box(1.2, 1, 11, a - 2.4, 1.7, 12, (h) => {
      if (h.f !== 2) return '#3a4147';
      const c = Math.floor(h.u);
      if (h.v < 7) return '#30363b';
      if (h.u % 1 < 0.3) return '#1b1f22';
      const lvl = 1 + (h2(c, f) % 8) * 0.5;
      const z = h.v - 7;
      return z > 4.4 || z % 0.8 < 0.25 ? '#1b1f22' : z < lvl ? (z > 3.4 ? '!#ff5247' : z > 2.4 ? '!#ffb53b' : '!#3fe07a') : '#263029';
    });
    const m = Math.floor(a / 2);
    k.box(m - 6, 0.6, 24.6, 12, 0.9, 13, (h) => {
      if (h.f !== 2) return '#4a545b';
      if (h.u < 0.4 || h.u > 11.6 || h.v < 0.7 || h.v > 12.4) return '#1b1f22';
      const row = Math.floor((h.v - 0.7) / 2);
      if (Math.abs(h.u - 2.6 - f * 1.4) < 0.12) return '!#ffffff';
      const amp = (h2(Math.floor(h.u * 3), row, 8) % 9) / 10;
      const seg = h2(Math.floor(h.u / 2.6), row, 5) % 3;
      return seg && Math.abs(((h.v - 0.7) % 2) - 1) < amp ? pick(['!#56c8f5', '!#5fe08a', '!#f2b84a', '!#e8749a', '!#a48cf2', '!#56c8f5'], row) : '!#1a232c';
    });
    k.box(m - 1, 0.4, 22.6, 2, 1.2, 2, '#30363b');
    for (const i of [m - 12, m + 8.6]) k.box(i, 0.4, 23, 3.6, 2.4, 10.4, (h) => (h.f === 2 ? (Math.hypot(h.u - 1.8, (h.v - 3.6) / ZS) < 1.25 ? (Math.hypot(h.u - 1.8, (h.v - 3.6) / ZS) < 0.45 ? '#f1ead6' : '#e0b84a') : Math.hypot(h.u - 1.8, (h.v - 8.2) / ZS) < 0.55 ? '#8b979d' : '#23272b') : '#30363b'));
  }, 4, 6);
}
/** Stage piano on an X-stand: real key pattern, lit panel, music rest and sustain pedal. */
function keyboardPiano(): LastSprite {
  return prop(24, 10, (k) => {
    for (const j of [2.4, 7.4]) { k.rod([5, j, 0.8], [19, j, 11.6], 0.42, '#30363b'); k.rod([19, j, 0.8], [5, j, 11.6], 0.42, '#30363b'); }
    for (const i of [5, 19]) { k.rod([i, 1, 0.8], [i, 9, 0.8], 0.4, '#30363b'); k.rod([i, 1, 11.8], [i, 9, 11.8], 0.35, '#30363b'); }
    k.box(0, 1, 12, 24, 8.4, 2.6, (h) => (h.f === 2 && h.v > 1.7 ? '#8e2f2a' : '#2b3035'), { soft: 0.3 });
    k.box(0, 1, 14.6, 24, 3.4, 1.4, (h) => {
      if (h.f) return '#30363b';
      if (h.u > 9.6 && h.u < 14.4 && h.v > 0.7 && h.v < 2.4) return (h.u * 3) % 1 < 0.6 && h.v > 1.2 && h.v < 1.9 ? '!#d9f4ff' : '!#2f7fa8';
      const d = Math.hypot((h.u % 1.4) - 0.7, h.v - 1.6);
      return d < 0.36 && h.u > 1 && h.u < 23 ? pick(['#c9d1d5', '#8b979d', '#e0574a'], h.u / 1.4) : '#363d43';
    });
    // keys: 52 whites, blacks in groups of two and three
    k.box(0.8, 4.6, 14.6, 22.4, 4.4, 1, (h) => {
      const n = h.u / 0.64;
      const key = Math.floor(n + 0.5);
      if (h.f === 0 && h.v < 2.6 && [1, 2, 4, 5, 6].includes(key % 7) && Math.abs(n - key) < 0.3) return '#16191b';
      return n % 1 < 0.2 ? '#a9b0b2' : '#fbfaf4';
    });
    k.quad([8, 1.4, 16], [16, 1.4, 16], [16, 0.4, 23], [8, 0.4, 23], (h) => {
      if (h.u < 0.05 || h.u > 0.95) return '#30363b';
      const line = (h.v * 11) % 1;
      return Math.abs(h.u - 0.5) < 0.02 ? '#c9c4b4' : line < 0.25 ? '#8d8a80' : line < 0.6 && h2(Math.floor(h.u * 26), Math.floor(h.v * 11)) % 4 === 0 ? '#2d3033' : '#faf7ec';
    });
    k.box(12, 7.6, 0, 1.4, 2.4, 1, '#8b979d', { soft: 0.3 });
    k.path([[12.6, 7.6, 0.8], [13.4, 4, 0.6], [14, 2, 8], [14, 1.4, 13]], 0.14, '#16191b');
  });
}

// ---------------------------------------------------------------- library

/** Oak reading table: turned legs, leather inlay, two bankers' lamps with pools of light, open books. */
function readingTable(): LastSprite {
  return prop(26, 12, (k) => {
    const c = '#6d452b';
    for (const i of [2, 24]) for (const j of [2, 10]) k.turn(i, j, [[0, 0.6], [1.5, 0.9], [3, 0.55], [7, 0.8], [8.4, 0.5], [9.6, 1], [12, 1]], c);
    k.box(1.4, 1.4, 9.4, 23.2, 9.2, 2.8, wood(shade(c, 0.86), 'i'));
    k.box(0, 0, 12, 26, 12, 1.7, (h) => {
      if (h.f) return h.v > 1 ? '#8b5a39' : c;
      const e = Math.min(h.u, h.v, 26 - h.u, 12 - h.v);
      if (e > 1.4) {
        const lamp = Math.min(Math.hypot(h.u - 7, (h.v - 5) * 1.3), Math.hypot(h.u - 19, (h.v - 5) * 1.3));
        const g = e < 1.7 ? '#c9a24a' : '#2f5d47';
        return lamp < 3 ? shade(g, 1.42) : lamp < 4.6 ? shade(g, 1.2) : g;
      }
      return wood('#85552f', h.v < 1.4 || h.v > 10.6 ? 'i' : 'j')(h);
    }, { soft: 0.2 });
    const z = 13.7;
    for (const i of [7, 19]) {
      k.tube(i, 2.6, z, 1.1, 0.8, '#c9a14a', { r2: 0.8 });
      k.path([[i, 2.6, z + 0.6], [i, 2.2, z + 6], [i, 3.2, z + 9.4]], 0.24, '#d9b04f');
      // green glass shade: half cylinder, white below
      k.skin(12, 12, (u, v) => { const an = v * Math.PI; return [i - 2.6 + u * 5.2, 3.6 - Math.cos(an) * 1.6, z + 7.6 + Math.sin(an) * 3.2]; }, (h) => (h.v < 0.06 || h.v > 0.94 ? '#c9a14a' : '#1f8a55'), { gloss: true });
      for (const s of [0, 1]) k.skin(3, 10, (u, v) => { const an = v * Math.PI; return [i - 2.6 + s * 5.2, 3.6 - Math.cos(an) * 1.6 * u, z + 7.6 + Math.sin(an) * 3.2 * u]; }, '#187046');
      k.wire([i + 1.6, 3.8, z + 7], [i + 1.6, 3.8, z + 5], '#d9b04f', 1);
    }
    const book = (i: number, j: number, cov: string) => {
      k.box(i - 0.2, j - 0.2, z, 6.2, 4.2, 0.4, cov);
      for (const s of [0, 1]) k.skin(8, 4, (u, v) => [i + s * 2.9 + u * 2.9, j + v * 3.8, z + 0.5 + Math.sin((s ? 1 - u : u) * 1.7 + 0.1) * 1.3], (h) => ((h.v * 9) % 1 < 0.4 && h.u > 0.12 && h.u < 0.86 && h.v > 0.1 && h.v < 0.88 ? '#b9b3a4' : '#fbf7ea'));
    };
    book(4, 6.8, '#7b2f2a');
    book(16.4, 6.6, '#2f4a68');
    for (let n = 0; n < 3; n++) k.box(11.4 + n * 0.2, 7 + n * 0.3, z + n * 1.4, 3.4, 2.6, 1.3, (h) => (h.f === 2 && h.v > 0.3 && h.v < 1 ? '#f3ecd9' : pick(['#5b3a6d', '#b5752c', '#2e6b52'], n)));
  });
}
/** Rolling library ladder leaning on the shelves. */
function libraryLadder(): LastSprite {
  return prop(6, 4, (k) => {
    const w = wood('#96653c', 'z');
    const at = (i: number, z: number): V3 => [i, 3.8 - (z / 48) * 3.4, z];
    for (let z = 5; z < 47; z += 6) { const p = at(0, z); k.box(0.4, p[1] - 0.8, z, 5, 1.5, 0.9, wood('#b07f4e', 'i')); }
    for (const i of [0.4, 5.6]) {
      k.rod(at(i, 1.6), at(i, 49), 0.42, w);
      k.wheel('i', i, 3.8, 1.4, 0.6, 0.6, (h) => (h.f ? '#23272b' : '#c9a14a'));
      k.rod(at(i, 48.6), [i, 0, 47], 0.24, '#c9a14a');
      k.dot(...at(i, 49.6), 3, 3, '#d9b04f');
    }
    k.rod([-0.6, 0.1, 47], [6.6, 0.1, 47], 0.26, '#c9a14a');
  });
}
/** Deep-buttoned leather club chair facing +X, on turned feet, with a cushion. */
function armchair(): LastSprite {
  return prop(10, 10, (k) => {
    const c = '#8a2f2a';
    for (const i of [1.2, 8.8]) for (const j of [1.2, 8.8]) k.turn(i, j, [[0, 0.35], [2, 0.6]], '#4a2f1f');
    k.box(0.4, 0.4, 2, 9.2, 9.2, 5, c, { soft: 0.6 });
    k.box(2, 1.8, 6.4, 7.8, 6.4, 3.2, (h) => (h.f === 1 && Math.abs(h.v - 1.6) < 0.2 ? shade(c, 0.6) : shade(c, 1.1)), { soft: 0.9 });
    k.box(0, 0.6, 6, 2.6, 8.8, 17, (h) => {
      if (h.f !== 1) return shade(c, 1.02);
      const x = (h.u + (Math.floor(h.v / 4) % 2) * 1.1) % 2.2 - 1.1;
      const y = ((h.v % 4) - 2) / ZS;
      const d = Math.hypot(x, y);
      return d < 0.2 ? '#4a1613' : Math.abs(Math.abs(x) - Math.abs(y) * 1.35) < 0.12 ? shade(c, 0.74) : c;
    }, { soft: 1 });
    for (const j of [0, 7.8]) {
      k.box(0.8, j, 6, 8.8, 2.2, 7, (h) => (h.f === 2 && h.v % 7 < 0.5 ? shade(c, 0.7) : c), { soft: 0.7 });
      k.wheel('i', 5.2, j + 1.1, 13, 1.2, 8.8, (h) => (h.f ? shade(c, 1.04) : Math.hypot(h.u, h.v) > 0.85 ? '#c9a14a' : Math.hypot(h.u, h.v) < 0.2 ? '#4a1613' : shade(c, 0.9)));
    }
    k.ell(3.4, 5, 13, 0.9, 2, 4.8, (h) => ((h.u + h.v * 1.4 + 9) % 1 < 0.3 ? '#e4d5ad' : '#c49a4a')); // cushion
  });
}

// ---------------------------------------------------------------- aquarium

/** One fish seen from the side, centred at (0, 0): colour at (x, y) or null. dir = +1 swims toward +u. */
function fishAt(x: number, y: number, s: number, c: string, dir: number, wag: number): string | null {
  const u = (x * dir) / s;
  const v = y / s;
  const e = (u / 1) ** 2 + (v / 0.52) ** 2;
  if (e < 1) {
    if (Math.hypot(u - 0.58, v - 0.12) < 0.14) return '#10161a';
    if (Math.abs(u - 0.18) < 0.13 || Math.abs(u + 0.42) < 0.1) return '#f6f3e8';
    return v > 0.2 ? shade(c, 1.25) : v < -0.22 ? shade(c, 0.78) : c;
  }
  if (u < -0.8 && u > -1.6 && Math.abs(v - wag * 0.2) < (-0.62 - u) * 0.72) return shade(c, 0.84);
  if (v > 0.35 && v < 0.82 && u > -0.5 && u < 0.35 - (v - 0.35)) return shade(c, 0.84);
  return null;
}
/** A slow swim out and back that closes over a six-frame loop: offset -1..1 and heading. */
const swim = (f: number, phase: number) => {
  const at = (n: number) => Math.sin(((n + phase) / 6) * 6.2832);
  return { d: at(f), dir: at(f + 1) >= at(f) ? 1 : -1 };
};
/** Underwater scenery painted on a tank wall. u along the glass (steps), z px above the sand. */
function reef(u: number, z: number, W: number, H: number, v: number, f: number): string {
  const sand = 3 + noise(u / 4, 1, v) * 4;
  if (z < sand) return h2(Math.floor(u * 4), Math.floor(z * 2)) % 6 ? (z > sand - 0.7 ? '#efdcae' : '#d6bd86') : '#b79a64';
  // rocks and corals
  for (let n = 0; n < W / 5.5; n++) {
    const hv = h2(n, v, 21);
    const c = n * 5.5 + (hv % 40) / 10;
    const x = u - c;
    const kind = (hv >> 6) % 5;
    const y = z - sand + 1;
    if (kind === 0) {
      const h = 9 + ((hv >> 9) % 8);
      const w = 2.6 * Math.sqrt(Math.max(0, 1 - (y / h) ** 2)) * (0.8 + 0.4 * noise(y / 3, n, 3));
      if (y < h && Math.abs(x) < w) return cells(u, z / ZS, v) < 0.12 ? '#38434a' : x > w * 0.3 ? '#7d8a8c' : '#5c686c';
    } else if (kind === 1) {
      // branching coral
      const h = 12 + ((hv >> 9) % 8);
      if (y < h) for (let q = -2; q <= 2; q++) if (Math.abs(x - q * (y / h) * 0.95 - Math.sin(y * 0.5 + q) * 0.12) < 0.27) return y > h - 1.6 ? '#ffd9c9' : pick(['#e8655a', '#d85c9a', '#e98a3c'], hv >> 12);
    } else if (kind === 2) {
      // brain coral
      const d = (x / 1.8) ** 2 + (y / 7) ** 2;
      if (d < 1) return (Math.sin(x * 7 + Math.sin(y * 1.2) * 2) > 0.2) ? '#c79ad8' : '#9a68b2';
    } else {
      // kelp swaying
      const h = H * (0.35 + ((hv >> 9) % 40) / 100);
      if (y < h) for (let q = -1; q <= 1; q++) {
        const s = x - q * 0.75 - Math.sin(y * 0.14 + f * 1.05 + q + n) * 0.5 * (y / h) * 1.6;
        const leaf = 0.2 + 0.3 * Math.abs(Math.sin(y * 0.55 + q));
        if (Math.abs(s) < leaf && y < h - Math.abs(q) * 6) return Math.abs(s) < 0.1 ? '#2a6a45' : s > 0 ? '#63b56a' : '#3f8f55';
      }
    }
  }
  // shafts of light from the surface, deeper blue below
  const t = z / H;
  if (t > 0.965) return (u * 2 + f) % 3 < 1.5 ? '#e9fbff' : '#a9e6f5';
  const ray = Math.sin((u - (H - z) * 0.09) * 0.75 + v) + Math.sin((u - (H - z) * 0.09) * 0.31 + v * 2) + (f % 2) * 0.1;
  const depth = Math.min(5, Math.floor(t * 5 + (ray > 0.9 ? 1.2 : 0) + (h2(Math.floor(u * 2), Math.floor(z)) % 3 === 0 ? 0.2 : 0)));
  return ['#0d4a78', '#125c90', '#1870a6', '#2186ba', '#36a0cb', '#5fbddc'][depth];
}
/** Wall aquarium: living reef behind glass, drifting fish (and a shark), steel plinth and lit canopy. */
function bigTank(it: IsoItem): LastSprite {
  const { a, b } = it;
  const alongY = it.p.axis === 'y';
  const v = Number(it.p.v ?? 0);
  const len = alongY ? b : a;
  return prop(a, b, (k, f) => {
    const Z0 = 7;
    const H = 46;
    k.box(0, 0, 0, a, b, Z0, (h) => (h.f && h.v > 5.4 ? '#8b979d' : h.f && h.u % 13 < 0.3 ? '#14181b' : '#2b3137'));
    const fishes = Array.from({ length: Math.round(len / 5) }, (_, n) => {
      const w = swim(f, (h2(n, v, 5) % 6) + 0.5);
      return { u: 2 + ((h2(n, v, 2) % 1000) / 1000) * (len - 4) + w.d * 2.2, z: 13 + (h2(n, v, 3) % 28) + Math.sin(f * 1.0472 + n) * 0.7, s: 0.8 + (h2(n, v, 4) % 7) / 10, c: FISH[(n + v) % FISH.length], dir: w.dir };
    });
    // the shark patrols the middle of the tank
    const shark = swim(f, 0.5);
    const water = (u: number, z: number): string => {
      if (it.p.shark) {
        const x = (u - len / 2 - shark.d * 6) * shark.dir;
        const y = (z - 34) / ZS;
        const w = 1.35 * (1 - (x / 7) ** 2) * (x > 0 ? 1 : 0.8 - x * 0.02);
        if (Math.abs(x) < 7 && Math.abs(y) < w) return Math.hypot(x - 5.2, y - 0.25) < 0.22 ? '#0f1417' : x > 2.6 && x < 4.2 && (x * 2.4) % 1 < 0.3 && Math.abs(y) < 0.5 ? '#4a575e' : y < -w * 0.35 ? '#dfe6e8' : y > w * 0.4 ? '#7d8d95' : '#64747c';
        if (x > -0.6 && x < 1.8 && y > 0.8 && y < 0.8 + (x + 0.6) * 0.1 + (1.8 - x) * 1.05 && y < 0.9 + (x + 0.6) * 1.8) return '#5a6971';
        if (x < -6 && x > -9 && Math.abs(y - 0.2) < (-5.6 - x) * 0.75 && Math.abs(y - 0.2) > (-7.4 - x) * 0.8) return '#5a6971';
        if (x > 0.4 && x < 2.6 && y < -0.6 && y > -0.6 - (x < 1.2 ? (x - 0.4) * 2 : (2.6 - x) * 1.1)) return '#6b7a82';
      }
      for (const q of fishes) {
        const x = u - q.u;
        if (Math.abs(x) > 2.8) continue;
        const c = fishAt(x, (z - q.z) / ZS, q.s, q.c, q.dir, f % 2 ? 1 : -1);
        if (c) return c;
      }
      const bub = h2(Math.floor(u * 1.5), Math.floor((z - f * 4) / 5), v) % 97;
      if (bub === 0 && Math.abs((u * 1.5) % 1 - 0.5) < 0.24 && ((z - f * 4) % 5 + 5) % 5 < 1.4) return '#d8f5fd';
      return reef(u, z, len, H, v, f);
    };
    k.box(0, 0, Z0, a, b, H, (h) => {
      if (h.f === 0) return '#2b3137';
      const front = h.f === (alongY ? 1 : 2);
      const u = front ? h.u : h.u * 0.8 + 3;
      const c = front ? water(u, h.v) : reef(u, h.v, len, H, v + 3, f);
      const g = (h.u + h.v * 0.35 + 3) % 26;
      return '!' + (front && g < 0.9 ? shade(c, 1.28) : front ? c : shade(c, 0.86));
    });
    for (let u = 0; u <= len; u += len / 2) { const s = Math.min(u, len - 0.7); if (alongY) k.box(a, s, Z0, 0.4, 0.7, H, '#59646b'); else k.box(s, b, Z0, 0.7, 0.4, H, '#59646b'); }
    k.box(-0.2, -0.2, Z0 + H, a + 0.6, b + 0.6, 3.4, (h) => (h.f && h.v < 0.8 ? '!#bfefff' : h.f === 0 ? '#3a4147' : '#2b3137'));
  }, 6, 3, false);
}
/** Round tank: fish circling a rock pillar in a tall glass cylinder. */
function roundTank(it: IsoItem): LastSprite {
  const v = Number(it.p.v ?? 0);
  return prop(18, 18, (k, f) => {
    const c = 9;
    const R = 7.8;
    k.tube(c, c, 0, 8.4, 5, (h) => (h.f && h.v > 3.8 ? '#8b979d' : h.f && (h.u * 24) % 1 < 0.08 ? '#1b1f22' : '#30363b'));
    k.tube(c, c, 5, R, 56, (h) => {
      if (h.f === 0) return Math.hypot(h.u, h.v) > R - 0.6 ? '#c9d1d5' : noise(h.u * 0.8 + f * 0.4, h.v * 0.8, v) > 0.7 ? '!#c9f0fa' : '!#7fd0e6';
      const x = (h.i - h.j) / 2; // across the glass, -R..R in screen steps
      const z = h.v;
      const edge = Math.abs(x) / (R * 0.707 * 1.0);
      // rock pillar with corals up the middle
      const w = 2.3 + noise(z / 7, 2, v) * 1.5;
      for (let n = 0; n < 11; n++) {
        const w6 = swim(f, (n % 6) + 0.5);
        const an = (n / 11) * 6.2832 + w6.d * 0.5;
        const near = Math.sin(an) > 0;
        const px0 = Math.cos(an) * 4.4;
        if (!near && Math.abs(px0) < w) continue;
        const q = fishAt((x - px0) * 1.4, (z - 9 - (h2(n, v) % 40)) / ZS, near ? 1.05 : 0.7, FISH[(n + v) % FISH.length], (Math.sin(an) > 0 ? -1 : 1) * w6.dir, f % 2 ? 1 : -1);
        if (q) return near ? '!' + q : '!' + shade(q, 0.75);
      }
      if (z < 3.4 + noise(x, 4, v) * 2) return '!#d9c28d';
      if (Math.abs(x) < w && z < 47) {
        const p = cells(x * 0.9 + 9, z / 5, v);
        const coral = noise(x * 1.1 + 5, z / 5, v + 3);
        if (coral > 0.8 && cells(x * 2.2 + 9, z / 2.2, v) > 0.16) return '!' + pick(['#e8655a', '#d98ac0', '#e9a23c', '#66b86a'], Math.floor(z / 9) + v);
        return p < 0.12 ? '!#33434b' : x > w * 0.35 ? '!#7f8f8f' : '!#5b6b6e';
      }
      if (h2(Math.floor(x * 3), Math.floor((z - f * 5) / 4)) % 41 === 0) return '!#cdeffa';
      const t = Math.floor((z / 56) * 4 + (Math.sin(x * 1.6 + z * 0.06) > 0.6 ? 1 : 0));
      const base = ['#125c90', '#1a74a8', '#2a8fbd', '#4fb0d2', '#7fcbe2'][Math.min(4, t)];
      return '!' + (edge > 0.93 ? shade(base, 0.72) : edge > 0.82 ? shade(base, 0.86) : x > 3.4 && x < 3.9 ? shade(base, 1.45) : x < -4.2 && x > -4.5 ? shade(base, 1.3) : base);
    });
    k.tube(c, c, 60, R + 0.25, 1.6, (h) => (h.f ? '#a9b4ba' : Math.hypot(h.u, h.v) > R - 0.5 ? '#dfe6e9' : noise(h.u * 0.8 + f * 0.4, h.v * 0.8, v) > 0.7 ? '!#c9f0fa' : '!#7fd0e6'));
  }, 6, 3);
}
/** Jellyfish column: glowing bells pulsing up through dark water. */
function jellyTank(): LastSprite {
  return prop(12, 12, (k, f) => {
    const c = 6;
    k.tube(c, c, 0, 5.2, 5, (h) => (h.f && h.v > 3.6 ? '!#7a5cff' : '#23272b'));
    k.tube(c, c, 5, 4.7, 66, (h) => {
      if (h.f === 0) return '#23272b';
      const x = (h.i - h.j) / 2;
      const z = h.v;
      const edge = Math.abs(x) / 3.33;
      for (let n = 0; n < 5; n++) {
        const jz = 9 + n * 12.6 + Math.sin(((f + n * 2) / 6) * 6.2832) * 3;
        const jx = Math.sin(n * 2.3) * 1.6;
        const pulse = (f + n) % 2 ? 1 : 0.84;
        const u = (x - jx) / (1.15 * pulse);
        const y = (z - jz) / ZS;
        const col = pick(['#ff9fe0', '#a7b8ff', '#ffc4a0'], n);
        if (y >= 0 && u * u + (y / 0.95) ** 2 < 1) return '!' + (u * u + (y / 0.95) ** 2 > 0.72 ? shade(col, 1.45) : Math.hypot(u, y - 0.3) < 0.36 ? shade(col, 1.6) : (u * 4 + 9) % 1 < 0.25 ? shade(col, 0.8) : col);
        if (y < 0 && y > -0.18 && Math.abs(u) < 1) return '!' + shade(col, 1.3);
        if (y < 0 && y > -4.2) for (let t = -2; t <= 2; t++) if (Math.abs(x - jx - t * 0.42 * pulse - Math.sin(y * 2.2 + t + f * 1.05) * 0.26) < (t % 2 ? 0.07 : 0.13)) return '!' + shade(col, 0.95 + y * 0.13);
      }
      const base = z < 14 ? '#3a2a86' : z < 34 ? '#291f6b' : z < 52 ? '#1f1b5c' : '#2b2a7d';
      return '!' + (edge > 0.92 ? shade(base, 0.62) : x > 2.2 && x < 2.5 ? shade(base, 1.4) : h2(Math.floor(x * 5), Math.floor((z - f * 4) / 2)) % 61 === 0 ? '#8f8be0' : base);
    });
    k.tube(c, c, 71, 5.2, 4, (h) => (h.f && h.v < 1 ? '!#9d86ff' : '#30363b'));
  }, 6, 3);
}

// ---------------------------------------------------------------- orbit

/** Solar panel with cells and a frame, spanned by two edge vectors from a corner. */
function solar(k: Kit, p: V3, a: V3, b: V3, nu: number, nv: number) {
  const s = (u: number, v: number): V3 => [p[0] + a[0] * u + b[0] * v, p[1] + a[1] * u + b[1] * v, p[2] + a[2] * u + b[2] * v];
  k.quad(s(0, 0), s(1, 0), s(1, 1), s(0, 1), (h) => {
    const u = (h.u * nu) % 1;
    const v = (h.v * nv) % 1;
    if (h.u < 0.03 || h.u > 0.97 || h.v < 0.05 || h.v > 0.95) return '#c9d1d5';
    if (u < 0.1 || v < 0.12) return '#7f93bd';
    return (Math.floor(h.u * nu) + Math.floor(h.v * nv)) % 3 === 0 ? '#2f56a8' : u + v < 0.6 ? '#3c66bd' : '#22408a';
  });
}
/** Satellite: gold-foil bus, two solar wings, dish and antennas. */
function satellite(it: IsoItem): LastSprite {
  const v = Number(it.p.v ?? 0);
  return propMaker(140, 20)(10, 10, (k, f) => {
    const z = 30 + [0, 1, 2, 1][(f + v) % 4];
    k.rod([5, -1, z + 5], [5, 11, z + 5], 0.3, '#c9d1d5');
    solar(k, [3.4, -8, z + 6], [0, 7.4, 0], [3.2, 0, -2.4], 6, 3);
    solar(k, [3.4, 10.6, z + 6], [0, 7.4, 0], [3.2, 0, -2.4], 6, 3);
    k.box(3, 3, z, 4, 4, 11, (h) => {
      const c = cells(h.u * 1.1 + h.f * 5, h.v * 0.42, 5);
      if (h.f === 1 && h.u > 1.2 && h.u < 2.8 && h.v > 1.6 && h.v < 5) return '#30363b';
      return c < 0.12 ? '#8f6414' : c > 0.6 ? '#ffe08a' : c > 0.36 ? '#e8b53a' : '#c98f22';
    }, { soft: 0.2 });
    // dish toward the viewer
    k.rod([7, 5, z + 5], [8.6, 5, z + 6], 0.3, '#8b979d');
    k.skin(20, 8, (u, w) => { const an = u * 6.2832; const r = w * 2.4; return [8.4 + w * w * 1.3 + Math.sin(an) * r * 0.25, 5 + Math.cos(an) * r, z + 6.5 + Math.sin(an) * r * ZS * 0.95]; }, (h) => (h.v > 0.92 ? '#ffffff' : (h.v * 3) % 1 < 0.1 ? '#b4bfc5' : '#e6ebed'));
    k.rod([8.6, 5, z + 6.5], [11, 5, z + 7], 0.16, '#8b979d');
    k.ell(11, 5, z + 7, 0.4, 0.4, 1, '#c0392b');
    k.wire([4, 4, z + 11], [3.4, 3.4, z + 20], '#dfe6e9', 1);
    k.wire([6, 5, z + 11], [6.6, 4.6, z + 17], '#dfe6e9', 1);
    k.ell(6.6, 4.6, z + 17.6, 0.45, 0.45, 1.1, f % 2 ? '!#ff5247' : '!#3fe07a');
  }, 4, 1.5);
}
/** Space shuttle, nose toward +X: black-bellied delta orbiter, open bay with its arm, fin and engines firing. */
function spaceShuttle(): LastSprite {
  return propMaker(140, 24)(24, 10, (k, f) => {
    const z = 20 + (f % 2);
    const W = '#eef1f1';
    // delta wing with dark leading edge
    k.skin(20, 16, (u, v) => {
      const s = u * 2 - 1;
      const lead = 17 - Math.abs(s) ** 0.8 * 14.4;
      return [1 + v * (lead - 1), 5 + s * 8.2, z + 3.4 + Math.sin(v * Math.PI) * 0.9];
    }, (h) => (h.v > 0.9 ? '#30363b' : h.v < 0.12 ? '#8b979d' : Math.abs(h.u - 0.5) > 0.38 && h.v > 0.3 && h.v < 0.6 && h.j > 5 ? ((h.v * 24) % 1 < 0.5 ? '#c0392b' : W) : (h.i * 1.2) % 1 < 0.12 ? '#ccd4d7' : '#dfe5e6'));
    k.loft('i', 5, [[0.4, 2.2, z + 1.6, z + 11, 0.4], [2, 2.6, z + 1, z + 12, 0.4], [17, 2.5, z + 1, z + 12, 0.4], [20, 2.2, z + 1, z + 10.6, 0.3], [23, 1.3, z + 1.8, z + 6.6, 0.1], [24.4, 0.2, z + 3, z + 4.4]], (h) => {
      if (h.z < z + 3 || h.i > 23.6) return '#30363b';
      if (h.i > 18.6 && h.i < 20.6 && h.z > z + 7.4 && h.z < z + 10.4) return (h.i + h.j) % 0.9 < 0.2 ? W : '#24394a';
      if (h.i > 4 && h.i < 16 && Math.abs(h.j - 5) < 1.9 && h.nz > 0.5) return h.i % 3 < 0.24 || Math.abs(h.j - 5) < 0.12 ? '#aab5bb' : '#c9d3d7';
      if (h.nj > 0.4 && h.i > 9 && h.i < 14.6 && h.z > z + 6 && h.z < z + 7.6 && (h.i * 1.5) % 1 < 0.6) return '#59646b';
      return h.i % 4 < 0.14 ? '#ccd4d7' : W;
    }, { gloss: true });
    // tail fin and manoeuvring pods
    k.quad([0, 5, z + 11], [5.4, 5, z + 11.4], [0.6, 5, z + 25], [-1.6, 5, z + 25], (h) => (h.u > 0.9 ? '#30363b' : h.u < 0.3 ? '#cdd5d8' : W));
    for (const s of [3.4, 6.6]) k.ell(2, s, z + 11, 2.2, 1, 2.8, W);
    for (const [j, dz] of [[3.8, 4], [6.2, 4], [5, 8.4]]) {
      k.wheel('i', -0.2, j, z + dz, 0.95, 1.4, '#59646b');
      const len = 4 + ((f + dz) % 2) * 2;
      k.rod([-0.8, j, z + dz], [-0.8 - len, j, z + dz], 0.8, (h) => (h.i > -2.4 ? '!#ffffff' : h.i > -4 ? '!#ffe08a' : '!#ff9f43'), 0.2);
    }
  }, 2, 4);
}
/** Space station: linked pressure modules, truss, solar wings, radiators and a docked capsule. */
function stationModule(it: IsoItem): LastSprite {
  const a = it.a;
  return propMaker(140, 30)(a, 12, (k, f) => {
    const z = 24;
    const cz = z + 7;
    // solar wings before and behind the truss
    for (const i of [2.4, a - 9.6]) {
      k.rod([i + 3.5, -13, cz + 8], [i + 3.5, 25, cz + 8], 0.3, '#c9d1d5');
      solar(k, [i, -14, cz + 9], [0, 13, 0], [7, 0, -2], 9, 4);
      solar(k, [i, 13.5, cz + 9], [0, 13, 0], [7, 0, -2], 9, 4);
    }
    k.wire([a / 2, 6, cz + 6], [a / 2, 6, cz + 13], '#c9d1d5', 2);
    for (let i = 3; i < a - 5; i += 3) { k.rod([i, 6, cz + 8], [i + 3, 6, cz + 8], 0.24, '#c9d1d5'); k.rod([i, 6, cz + 11], [i + 3, 6, cz + 11], 0.24, '#c9d1d5'); k.wire([i, 6, cz + 8], [i + 3, 6, cz + 11], '#8b979d', 1); k.wire([i, 6, cz + 8], [i, 6, cz + 11], '#8b979d', 1); }
    const skin = (h: Hit) => {
      if (h.f === 0) return Math.hypot(h.u, h.v) < 1 ? '#59646b' : Math.hypot(h.u, h.v) < 1.3 ? '#c9d1d5' : '#aab5bb';
      const x = h.v;
      if (x < 0.5 || x % 4.4 < 0.2) return '#97a3a9';
      const port = Math.hypot((x % 8.8) - 4.4, (h.u - 0.35) * 2.6);
      if (port < 0.95) return port > 0.68 ? '#8b979d' : (h.u > 0.45 ? '!#fff3c9' : '!#ffd98a');
      return h2(Math.floor(x / 1.5), Math.floor(h.u * 3), 5) % 6 === 0 ? '#cfd8db' : '#e9edee';
    };
    k.wheel('i', a * 0.22, 6, cz, 2.9, a * 0.4, skin);
    k.wheel('i', a * 0.45, 6, cz, 1.7, 2.2, '#97a3a9');
    k.wheel('i', a * 0.68, 6, cz, 2.9, a * 0.4, skin);
    k.wheel('i', a * 0.9, 6, cz, 1.6, 2, '#8b979d');
    // node with a cupola, docked capsule at the nose
    k.wheel('j', a * 0.45, 9, cz, 1.9, 5, (h) => (h.f ? '#dbe1e3' : Math.hypot(h.u, h.v) < 1.3 ? ((Math.atan2(h.v, h.u) + 6.3) % 1.05 < 0.14 ? '#8b979d' : '!#7fc4e6') : '#aab5bb'));
    k.loft('i', 6, [[a - 3, 2.4, cz - 6, cz + 6], [a - 1, 2.4, cz - 6, cz + 6], [a + 2.6, 1.1, cz - 2.7, cz + 2.7], [a + 2.8, 0.1, cz - 0.3, cz + 0.3]], (h) => (h.i < a - 1.2 ? '#c9d1d5' : h.i > a - 0.6 && h.i < a + 0.6 && Math.abs(h.j - 7.6) < 0.7 ? '#24394a' : '#8a7f70'), { gloss: true });
    for (const i of [a * 0.3, a * 0.62]) k.quad([i, 6.4, cz + 7], [i + 3, 6.4, cz + 7], [i + 3, 12.4, cz + 4], [i, 12.4, cz + 4], (h) => ((h.v * 6) % 1 < 0.12 ? '#c3ccd0' : '#f7f9f9')); // radiators
    k.ell(a * 0.45, 6, cz + 13.6, 0.5, 0.5, 1.2, f % 2 ? '!#ff5247' : '!#3fe07a');
  }, 2, 1);
}

export function lastSprite(it: IsoItem): LastSprite | null {
  switch (it.kind) {
    case 'hospitalBed': return hospitalBed(it);
    case 'heartMonitor': return heartMonitor();
    case 'ivStand': return ivStand();
    case 'curtain': return curtain(it);
    case 'dryerChair': return dryerChair(it);
    case 'manicureTable': return manicureTable();
    case 'washBasin': return washBasin();
    case 'backdrop': return backdrop(it);
    case 'softbox': return softbox(it);
    case 'tripodCamera': return tripodCamera();
    case 'recordingBooth': return recordingBooth(it);
    case 'mixingConsole': return mixingConsole(it);
    case 'keyboardPiano': return keyboardPiano();
    case 'readingTable': return readingTable();
    case 'libraryLadder': return libraryLadder();
    case 'armchair': return armchair();
    case 'bigTank': return bigTank(it);
    case 'roundTank': return roundTank(it);
    case 'jellyTank': return jellyTank();
    case 'satellite': return satellite(it);
    case 'spaceShuttle': return spaceShuttle();
    case 'stationModule': return stationModule(it);
    default: return null;
  }
}
