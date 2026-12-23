/**
 * Part C, wild places: pyramids in the dunes, volcanoes and craters, savanna, rainforest and caves,
 * karst and gorges. The ground of each scene is a real height field (see c-kit.ts).
 */
import { h2, px } from '../raster';
import { ell, line, poly, type LandmarkSprite, type Params } from '../landmarkProps';
import {
  SA, SB, SKIN, acacia, area, ashlar, backRange, beast, bird, block, boulder, bumps, bush, cells, clamp, cliff, crowd, cube, cupola, dunes, facade, fbm,
  fern, field, hall, jeep, massif, mist, nz, opening, palm, person, pick, planks, plume, pool, poplar, ramp, rocky, roof, sandy, scene, shade, shadow, shoreD,
  skiff, skyline, solid, spot, st, steam, tower, tree, turf, vn, wat, waterfall, willow, type FieldOpts, type Sc, type XY, still, crags, grid,
} from './c-kit';

type Col = FieldOpts['col'];

// ================================================================= Meroë: steep Nubian pyramids

/** Steep sandstone pyramid with smooth corner bands; `cut` < 1 leaves a broken top. */
function nubian(s: Sc, i: number, j: number, sz: number, h: number, c: string, cut: number, z: number) {
  const m = ashlar(c, i, 2, 2.2);
  const H = h * cut;
  shadow(s, i, j, sz, sz, h * 0.8, 0.26, z);
  solid(s, i + sz / 2, j + sz / 2, z, H, 'sq', (t) => {
    const r = (sz / 2) * (1 - t * cut * 0.94);
    return cut < 1 && t > 0.95 ? r * (0.72 + (h2(Math.floor(t * 200), i) % 20) / 100) : r;
  }, (u, zz, t) => {
    const sand = 3 + vn(u * 3 + i, j, 3) * 6;
    if (zz < sand) return zz < sand - 1.5 ? '#d9a262' : '#c08a50';
    if (Math.abs(u) > 0.84 && t < 0.97) return Math.floor(zz / 2) % 3 ? shade(c, 1.14) : shade(c, 1.02);
    const w = u * (sz / 2) * (1 - t * cut * 0.94) + 20;
    // courses robbed by the wind near the broken top
    if (cut < 1 && t > 0.8 && vn(w, zz / 3, 6) > 0.66) return shade(c, 0.66);
    return m(w, zz);
  }, { ledge: shade(c, 1.15) });
}
export function meroe(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f, L } = s;
    const Z = field(s, 'g', {
      H: dunes([{ i: -4, j: 40, r: 38, h: 34 }, { i: 10, j: -6, r: 40, h: 40 }, { i: 48, j: -8, r: 34, h: 34 }, { i: 84, j: -8, r: 36, h: 36 }, { i: 120, j: -6, r: 30, h: 24 }, { i: 124, j: 60, r: 26, h: 9 }, { i: 24, j: 74, r: 24, h: 6 }], 4),
      col: sandy('#dba360'),
    });
    const pyr: [number, number, number, number, number][] = [
      [14, 10, 12, 74, 1], [32, 8, 10, 60, 0.8], [48, 12, 13, 80, 1], [66, 8, 10, 58, 0.7], [82, 12, 12, 72, 1], [100, 10, 9, 52, 0.85],
      [10, 30, 11, 66, 0.75], [26, 34, 14, 88, 1], [46, 32, 10, 62, 0.9], [62, 34, 12, 78, 1], [80, 32, 10, 56, 0.65], [98, 30, 13, 84, 1],
      [114, 22, 8, 44, 1], [40, 52, 8, 46, 0.6], [74, 54, 9, 50, 1],
    ];
    pyr.forEach(([i, j, sz, h, cut], n) => {
      still(s, i + j + sz, 'pyr' + n, [i - 27, j - 3, sz + 37, sz + 6, Z(i + sz, j + sz) + h + 6], () => {
        const c = pick(['#8f5a3e', '#7f4e37', '#9c6a48'], n);
        const z = Z(i + sz, j + sz) - 1;
        nubian(s, i, j, sz, h, c, cut, z);
        // offering chapel behind a small twin-towered pylon, on the east face
        const m = ashlar('#a06c48', n, 2, 2);
        const cj = j + sz / 2;
        block(s, i + sz - 1, cj - 2, z, 4, 4, 7, (u, zz) => (zz > 6 ? '#b98258' : m(u, zz)), '#7d5238');
        for (const d of [-2.6, 2.6]) solid(s, i + sz + 4, cj + d, z, 11, 'sq', (t) => 1.7 - t * 0.5, (u, zz) => (zz > 10 ? '#b98258' : zz > 3 && zz < 8 && h2(Math.floor(u * 4), Math.floor(zz), n) % 5 === 0 ? '#80523a' : m(u * 2 + 5, zz)), { sq: 1.25 });
        block(s, i + sz + 3, cj - 1.4, z, 2, 2.8, 7.5, (u, zz, len, face) => (face && opening(u - len / 2, zz, 0.8, 0, 5.5) ? '#2a1a12' : m(u, zz)), '#b98258');
      });
    });
    for (let k = 0; k < 5; k++) {
      const i = 20 + k * 10 + ((f * 2) % 4);
      const q = s.q(i, 74 - k, Z(i, 74 - k));
      L.add(i + 74, () => {
        beast(ctx, q.x, q.y, 'camel', 1);
        if (k % 2 === 0) person(ctx, q.x - 1, q.y - 8, pick(['#f0efe8', '#3f76a8', '#a8463a'], k), '#7a4a2a', '#f5f6fa');
      });
    }
    for (let k = 0; k < 6; k++) {
      const i = 90 + (h2(k, 9) % 30);
      const j = 60 + (h2(k, 10) % 20);
      const q = s.q(i, j, Z(i, j));
      L.add(i + j, () => bush(ctx, q.x, q.y, 3, '#8a9a4a'));
    }
    crowd(s, 50, 66, 40, 10, 5, 41, undefined, undefined, Z);
  }, 2, 1);
}

// ================================================================= volcanic and desert wonders

function dallol(s: Sc) {
  const { ctx, f, L } = s;
  const pools: [number, number, number, number, string][] = [[34, 34, 11, 7, '#5fcf96'], [66, 28, 9, 6, '#b9e05a'], [94, 42, 14, 8, '#46c49a'], [56, 54, 9, 5, '#8fdc72'], [108, 24, 7, 5, '#dce06a'], [26, 62, 7, 4, '#6fd6a4']];
  const near = (i: number, j: number) => {
    let d = 9;
    for (const [ci, cj, ri, rj] of pools) d = Math.min(d, shoreD(i, j, ci, cj, ri, rj, 2.5));
    return d;
  };
  const back = massif([{ i: 0, j: 0, r: 36, h: 62, p: 0.8 }, { i: 34, j: -4, r: 26, h: 46, p: 0.7 }, { i: 70, j: -4, r: 28, h: 52, p: 0.7 }, { i: 108, j: -4, r: 24, h: 38, p: 0.7 }, { i: -4, j: 34, r: 26, h: 44, p: 0.7 }], 5, 0.55);
  const far = grid(back);
  const bands: [number, string][] = [[1.08, '#fdf9e4'], [1.24, '#f3e58a'], [1.5, '#ecc93a'], [1.78, '#cfd64a'], [2.05, '#e8a83a'], [2.5, '#c9742e'], [3.1, '#9c4f2a']];
  const strat = rocky({ rock: '#a8643e', strata: 2 });
  const Z = field(s, 'g', {
    H: (i, j) => {
      const m = back(i, j);
      const d = near(i, j);
      const terr = d < 1 ? 0 : d < 1.12 ? 2.4 : Math.max(0, 2.4 - (d - 1.12) * 2) + Math.floor(fbm(i / 7, j / 7, 8) * 7) * 0.8;
      return Math.max(m > 1 ? m + 2 : 0, terr);
    },
    col: (i, j, z, sl, top) => {
      if (far(i, j) > 3) return strat(i, j, z, sl, top);
      const d = near(i, j) + (vn(i / 1.5, j / 1.5, 3) - 0.5) * 0.24;
      for (const [r, c] of bands) if (d < r) return h2(Math.floor(i * 2), Math.floor(j * 2), 5) % 41 === 0 ? '#fdf9e4' : c;
      const n = fbm(i / 5, j / 5, 11);
      return n > 0.6 ? '#efe6c8' : n > 0.48 ? '#d8a45a' : n > 0.38 ? '#b06234' : '#8a4a2c';
    },
  });
  for (const [ci, cj, ri, rj, c] of pools) {
    area(s, ci, cj, ri, rj, (k, l, d) => (d > 0.86 ? shade('#e9f3b0', 0.98) : wat(d > 0.6 ? shade(c, 1.2) : c, k, l, f)), 2.5);
    const q = s.q(ci, cj);
    L.add(ci + cj, () => steam(ctx, q.x, q.y - 2, f, 3, ri * 3));
  }
  // salt chimneys and sulphur cones, crusted white at the vent
  for (let k = 0; k < 30; k++) {
    const i = 24 + (h2(k, 21) % 98);
    const j = 22 + (h2(k, 22) % 44);
    if (near(i, j) < 1.15) continue;
    const h = 4 + (h2(k, 23) % 10);
    const c = pick(['#e5c944', '#d6a93a', '#efdc7a', '#c9803a'], k);
    still(s, i + j, 'vent' + k, [i - 4, j - 4, 8, 8, Z(i, j) + h + 2], () => solid(s, i, j, Z(i, j) - 0.5, h, 'round', (t) => (0.5 + h / 7) * (1 - t) ** 0.7 + 0.35, (az, z, t) => (t > 0.8 ? '#fbf7e6' : vn(az * 14, z / 2, k) > 0.62 ? shade(c, 0.78) : vn(az * 9, z, k + 2) > 0.7 ? '#f8efc4' : c)));
  }
  // salt cutters and their stack of squared slabs
  L.add(80, () => {
    for (let k = 0; k < 12; k++) block(s, 10 + (k % 4) * 3, 68 + (Math.floor(k / 4) % 2) * 2.4, Math.floor(k / 8) * 2 + 1, 2.8, 2, 2, () => '#ece6d6', '#fbf8ee');
    for (let k = 0; k < 3; k++) {
      const q = s.q(10 + k * 7, 76, 1);
      person(ctx, q.x, q.y, pick(['#39414a', '#a8463a', '#f0efe8'], k), '#6a3a20', '#f5f6fa');
      line(ctx, q.x + 2, q.y - 5, q.x + 5, q.y - 1 - ((f + k) % 2) * 3, '#5d4037', 0.5);
    }
  });
  for (let k = 0; k < 6; k++) {
    const i = 44 + k * 11 + (f % 2) * 2;
    const q = s.q(i, 77, Z(i, 77));
    L.add(i + 77, () => {
      beast(ctx, q.x, q.y, 'camel', 1);
      for (const d of [-3.5, 1]) px(ctx, q.x + d, q.y - 9, 2.5, 3, d < 0 ? '#d5cdb8' : '#f6f2e6');
    });
  }
  const herder = s.q(114, 79, 1);
  L.add(193, () => person(ctx, herder.x, herder.y, '#f0efe8', '#6a3a20', '#e8e0d0'));
}

/** Crater lakes: floor level inside each lake, a broken rim around it. */
type Crater = [ci: number, cj: number, ri: number, rj: number, level: number, rim: number];
const craters = (ground: (i: number, j: number) => number, list: Crater[], seed: number) => (i: number, j: number) => {
  let z = ground(i, j);
  let lift = 0;
  for (const [ci, cj, ri, rj, lv, rim] of list) {
    const d = shoreD(i, j, ci, cj, ri, rj, 2.5);
    if (d < 1) return lv - 1;
    if (d < 1.75) {
      const an = Math.atan2(j - cj, i - ci);
      const top = z + rim * ramp(1.75 - d, 0, 0.5) * (0.75 + 0.5 * vn(an * 3 + 9, seed, seed));
      const w = ramp(d, 1, 1.32) ** 0.55;
      const gul = Math.abs(2 * vn(an * 9 + 20, d * 2, seed + 2) - 1);
      lift = Math.max(lift, 1);
      z = lv + Math.max(0, top - lv) * w * (1 - 0.2 * gul * (1 - w));
    }
  }
  return z + (vn(i / 2, j / 2, seed + 5) - 0.5) * 1.6;
};

function kelimutu(s: Sc) {
  const { ctx, f, L } = s;
  const lakes: Crater[] = [[36, 40, 19, 13, 14, 16], [76, 28, 18, 12, 16, 18], [100, 58, 13, 10, 3, 9]];
  const cols = ['#45cfc0', '#1f8a78', '#2f2a2c'];
  const g0 = massif([{ i: -4, j: -4, r: 78, h: 78, p: 1 }, { i: 56, j: -8, r: 58, h: 62, p: 1 }, { i: 112, j: -8, r: 46, h: 44, p: 1 }, { i: 2, j: 46, r: 50, h: 40, p: 1 }], 7, 0.25);
  const ground = (i: number, j: number) => Math.max(g0(i, j), 9 * ramp(84 - j, 0, 14) * ramp(128 - i, 0, 10) + 1);
  const rk = rocky({ rock: '#a39282', strata: 2 });
  const Z = field(s, 'g', {
    H: craters(ground, lakes, 7),
    col: (i, j, z, sl, top) => {
      let d = 9;
      for (const [ci, cj, ri, rj] of lakes) d = Math.min(d, shoreD(i, j, ci, cj, ri, rj, 2.5));
      const n = vn(i / 3, j / 3, 9);
      if (d < 1.42 + n * 0.2) return rk(i, j, z, sl, top);
      return n + fbm(i / 9, j / 9, 3) * 0.9 > 0.98 ? shade('#8b7d6a', 0.9 + n * 0.2) : shade('#5c7240', 0.8 + vn(i * 1.3, j * 1.3 + z / 5, 2) * 0.4);
    },
  });
  lakes.forEach(([ci, cj, ri, rj, lv], n) =>
    pool(s, 'l' + n, Z, lv, (k, l) => {
      const d = shoreD(k, l, ci, cj, ri, rj, 2.5);
      return d < 1.03 ? wat(d > 0.86 ? shade(cols[n], 1.25) : cols[n], k, l, f) : null;
    }));
  // viewing platform: stone terrace, stair and railings
  L.add(125, () => {
    const m = ashlar('#c4bfb4', 2);
    block(s, 60, 60, 0, 18, 12, 15, (u, z) => (z > 14 ? '#dad5ca' : m(u, z)), '#d2cdc2');
    for (let k = 0; k < 8; k++) block(s, 78 + k * 1.4, 64, 0, 1.4, 6, 14 - k * 1.8, (u, z) => m(u, z), '#cfcabf');
    for (let k = 0; k < 6; k++) {
      const q = s.q(63 + k * 2.6, 64 + (k % 3) * 2, 15);
      person(ctx, q.x, q.y, pick(['#c8503f', '#3f7fb0', '#d9a93a', '#4f9a68'], k), pick(SKIN, k));
    }
    block(s, 60, 60, 15, 18, 12, 4, (u, z) => (z > 3.2 || u % 2 < 0.25 ? '#6d5b48' : null));
  });
  for (let k = 0; k < 14; k++) {
    const i = 4 + (h2(k, 31) % 120);
    const j = 74 + (h2(k, 32) % 9);
    const q = s.q(i, j, Z(i, j));
    L.add(i + j, () => (k % 3 ? tree(ctx, q.x, q.y, 5, '#4c7036') : bush(ctx, q.x, q.y, 3, '#6a7c3e')));
  }
  L.add(230, () => {
    for (let k = 0; k < 3; k++) mist(ctx, s.q(20 + k * 36, 12).x, s.q(20 + k * 36, 12).y - 44, 100, f + k, 0.34);
  });
}

function ijen(s: Sc) {
  const { ctx, f, L } = s;
  const lk: Crater[] = [[66, 38, 47, 21, 6, 10]];
  const wall = crags(bumps([[0, 60, 112, 0.9], [-38, 40, 78], [44, 46, 92, 0.9], [92, 44, 66, 1], [-70, 22, 34]]), 25, 4, 0.5, 0.75);
  const rk = rocky({ rock: '#b0a898', strata: 2 });
  const Z = field(s, 'g', {
    H: (i, j) => Math.max(wall(i, j) + 5, craters((u, v) => 7 + 5 * ramp(84 - v, 0, 10), lk, 4)(i, j)),
    col: (i, j, z, sl, top) => {
      const n = vn(i / 2.4, j / 2.4 + z / 12, 6);
      const su = Math.hypot((i - 28) / 24, (j - 66) / 14) + (n - 0.5) * 0.6;
      if (su < 1) return su < 0.65 ? (n > 0.5 ? '#f2d53a' : '#e2ba22') : n > 0.55 ? '#d9c35a' : '#b9a878';
      // sulphur bloom in patches, thickest round the vents
      if (z > 14) return vn(i / 6 + z / 26, j / 6 - z / 20, 5) + n * 0.12 > 0.9 - 0.3 * Math.exp(-su / 1.6) ? (n > 0.5 ? '#cdb96a' : '#bfae72') : rk(i, j, z, sl, top);
      return shade(shoreD(i, j, 66, 38, 47, 21, 2.5) < 1.1 ? '#ddd6be' : n > 0.62 ? '#c4b67e' : '#9a9284', 0.9 + vn(i, j, 3) * 0.2);
    },
  });
  pool(s, 'lake', Z, 6, (k, l) => {
    const d = shoreD(k, l, 66, 38, 47, 21, 2.5);
    return d < 1.02 ? wat(d > 0.85 ? '#a9e6da' : d > 0.5 ? '#74d2c6' : '#5cc2ba', k, l, f) : null;
  });
  const lq = s.q(66, 38, 6);
  L.add(60, () => steam(ctx, lq.x, lq.y, f, 9, 190));
  // ceramic pipes, the blue sulphur flames and their choking white smoke
  for (let k = 0; k < 5; k++) {
    const i = 14 + k * 6;
    const j = 60 + (k % 2) * 6;
    const q = s.q(i, j, Z(i, j));
    L.add(i + j, () => {
      line(ctx, q.x, q.y - 1, q.x + 20, q.y - 15, '#6d5d4e', 2.5);
      line(ctx, q.x, q.y - 2, q.x + 20, q.y - 16, '#a08a74', 0.5);
      plume(ctx, q.x + 3, q.y - 8, f + k, 44, 7, '#d9d5c4', '#f4f1e2');
      ell(ctx, q.x, q.y - 1, 8, 4, 'rgba(70,120,255,0.25)');
      for (let m = 0; m < 5; m++) {
        const h = 5 + ((f * 2 + m * 3 + k) % 5) * 1.6;
        const x = q.x - 4 + m * 2;
        poly(ctx, [[x - 1.6, q.y], [x + 1.6, q.y], [x + ((f + m) % 2) - 0.5, q.y - h]], '#2f5fe8');
        poly(ctx, [[x - 0.8, q.y], [x + 0.8, q.y], [x, q.y - h * 0.6]], '#9cc6ff');
      }
    });
  }
  for (let k = 0; k < 5; k++) {
    const i = 52 + k * 13 + (f % 3);
    const j = 70 + (k % 2) * 7;
    const q = s.q(i, j, Z(i, j));
    L.add(i + j, () => {
      person(ctx, q.x, q.y, pick(['#5a6a7a', '#7a5a3a', '#4a5a48'], k), '#8a5a38');
      line(ctx, q.x - 6, q.y - 5.5, q.x + 7, q.y - 5.5, '#a98a50', 0.5);
      for (const dx of [-6, 6]) {
        ell(ctx, q.x + dx, q.y - 2.5, 2.4, 1.6, '#7a5a34');
        ell(ctx, q.x + dx, q.y - 3.8, 2.2, 1.2, '#f0cf34');
      }
    });
  }
}

function mayon(s: Sc) {
  const { ctx, f, L } = s;
  const cone = (i: number, j: number) => {
    const di = i - 17;
    const dj = j - 15;
    const d = Math.hypot(di, dj);
    const t = 1 - d / 60;
    if (t <= 0) return 0;
    const an = Math.atan2(dj, di);
    const gul = Math.abs(2 * vn(an * 7 + 30, d / 30, 3) - 1);
    return 184 * Math.min(0.985, t) ** 2.15 * (1 - 0.13 * gul * ramp(d, 3, 16)) - (d < 2.2 ? (2.2 - d) * 3 : 0);
  };
  const Z = field(s, 'g', {
    H: (i, j) => {
      const z = cone(i, j);
      return z > 3 ? z : z * 0.6;
    },
    con: 0.52,
    col: (i, j, z) => {
      const n = vn(i / 2.6, j / 2.6 + z / 24, 5);
      const an = Math.atan2(j - 15, i - 17);
      if (z > 10 || j < 40) {
        const g = 62 + (vn(an * 6 + 30, 2, 3) - 0.5) * 60 + n * 16;
        if (z > g) return Math.abs(vn(an * 9 + 12, 1, 8) - 0.5) < 0.05 && z > 60 ? '#4b423e' : shade('#988a7e', 0.84 + n * 0.32);
        return shade(z > 24 ? '#54803a' : '#679446', 0.78 + vn(i * 1.2 + z / 9, j * 1.2 - z / 5, 7) * 0.42);
      }
      // rice paddies between grassy dikes
      const u = i + Math.sin(j / 9) * 2;
      const v = j + Math.sin(i / 13) * 1.6;
      if (u % 15 < 1 || v % 9 < 0.9) return '#8a7f48';
      const k = h2(Math.floor(u / 15), Math.floor(v / 9), 3) % 4;
      if (k === 0) return shade('#9cc0c8', 0.94 + n * 0.12);
      const row = v % 1.1 < 0.5;
      return shade(k === 1 ? '#7fbf4a' : k === 2 ? '#a9cb52' : '#8fc65a', (row ? 0.9 : 1.05) * (0.96 + n * 0.08));
    },
  });
  const top = s.q(17, 15, Z(17, 15));
  plume(ctx, top.x + 1, top.y + 2, f, 22, 9, '#b9b5ad', '#d8d5ce');
  // Cagsawa belfry: black volcanic stone, all that the 1814 eruption left standing
  L.add(120, () => {
    const c = '#6f6258';
    const m = ashlar(c, 3, 2.5, 2.4);
    const open = (u: number, z: number, len: number) => opening(u - len / 2, z % 15, 1, 5, 9, 1) && z > 14;
    shadow(s, 60, 50, 9, 9, 50, 0.24, Z(60, 50));
    block(s, 60, 50, 1, 9, 9, 42, (u, z, len) => (open(u, z, len) ? '#231c18' : Math.abs((z % 15) - 1) < 0.7 ? shade(c, 1.22) : z < 8 && vn(u, z / 3, 2) > 0.55 ? '#5f7f3a' : m(u, z)), '#5d7a3a');
    block(s, 61.5, 51.5, 43, 6, 6, 9, (u, z, len) => (z > 5 + vn(u * 1.5, 3, 7) * 5 ? null : opening(u - len / 2, z, 0.9, 0, 5, 1) ? '#231c18' : m(u, z)));
    block(s, 72, 56, 0, 16, 2.4, 9, (u, z) => (z > 4 + vn(u / 2, 1, 5) * 7 ? null : m(u, z)));
    for (const [u, v, z] of [[62, 57, 43], [66, 58, 44], [60, 58, 30], [69, 55, 36]] as XY3[]) {
      const q = s.q(u, v, z);
      bush(ctx, q.x, q.y, 2, '#5f8a3a');
    }
  });
  for (let k = 0; k < 6; k++) {
    const i = 84 + (h2(k, 51) % 40);
    const j = 46 + (h2(k, 52) % 34);
    const q = s.q(i, j);
    L.add(i + j, () => person(ctx, q.x, q.y, pick(['#3f6a94', '#a8463a', '#f0efe8'], k), '#a8704a', 'cone'));
  }
  const bu = s.q(100, 68);
  L.add(168, () => {
    beast(ctx, bu.x, bu.y, 'buffalo', -1);
    line(ctx, bu.x + 4, bu.y - 4, bu.x + 12, bu.y - 1, '#5d4037', 0.5);
    person(ctx, bu.x + 13, bu.y, '#5a6a3a', '#a8704a', 'cone');
  });
  for (let k = 0; k < 11; k++) {
    const i = k < 6 ? 72 + k * 10 : 4 + (k - 6) * 9;
    const j = k < 6 ? 14 + (k % 3) * 5 : 70 + (k % 3) * 5;
    const q = s.q(i, j, Z(i, j));
    L.add(i + j, () => palm(ctx, q.x, q.y, 16 + (k % 3) * 3, k % 2 ? 3 : -3));
  }
}
type XY3 = [number, number, number];

function richat(s: Sc) {
  const { ctx, f, L } = s;
  const D = (i: number, j: number) => Math.hypot((i - 66) / 60, (j - 40) / 38) + (fbm(i / 14, j / 14, 5) - 0.5) * 0.07;
  // cuestas: each quartzite ring rises gently outward and breaks off steeply toward the middle
  const rings: [number, number, number][] = [[0.2, 0.05, 3], [0.36, 0.08, 4.5], [0.55, 0.09, 5.5], [0.76, 0.1, 6], [0.95, 0.08, 4]];
  const dn = dunes([{ i: 0, j: 0, r: 26, h: 20 }, { i: 30, j: -6, r: 26, h: 18 }, { i: 120, j: -2, r: 26, h: 18 }, { i: -4, j: 34, r: 22, h: 16 }], 3);
  const sand = sandy('#dfbd84');
  const Z = field(s, 'g', {
    con: 0.5,
    H: (i, j) => {
      const d = D(i, j);
      const an = Math.atan2(j - 40, i - 66);
      let z = d > 1 ? dn(i, j) : 0;
      for (const [r, w, h] of rings) {
        const e = (d - r) / w;
        if (e > -0.25 && e < 1) z = Math.max(z, h * (e < 0 ? 1 + e * 4 : 1 - e) * (0.72 + 0.5 * vn(an * 5 + 20, r * 9, 4)) * (vn(an * 16 + 50, r * 30, 6) > 0.8 ? 0.35 : 1));
      }
      return z;
    },
    col: (i, j, z, sl, top) => {
      const d = D(i, j);
      const n = vn(i / 2, j / 2, 7);
      if (d < 0.13) return shade(n > 0.5 ? '#8c7a6a' : '#a48c72', 0.95 + n * 0.1);
      for (const [r, w] of rings) {
        const e = (d - r) / w;
        if (e > -0.25 && e < 1) return shade(e < 0.12 ? '#6d5a4e' : e < 0.45 ? '#8d7564' : '#b09272', 0.88 + n * 0.24);
      }
      if (d < 1.05) return shade(n + fbm(i / 6, j / 6, 9) > 1.12 ? '#b7a68a' : n > 0.7 ? '#cfae80' : '#e2c794', 0.96 + n * 0.06);
      return sand(i, j, z, sl, top);
    },
  });
  const j0 = s.q(30 + (f % 2) * 3, 77, 1);
  L.add(107, () => {
    for (let k = 0; k < 6; k++) ell(ctx, j0.x - 15 - k * 4, j0.y - 5 - k * 2, 2 + k * 0.5, 1.4 + k * 0.4, 'rgba(230,205,160,0.4)');
    jeep(ctx, j0.x, j0.y, '#e8e4dc', '#d0c8b0');
  });
  for (let k = 0; k < 4; k++) {
    const q = s.q(90 + k * 8, 77 + (k % 2) * 2, 1);
    L.add(170 + k * 8, () => beast(ctx, q.x, q.y, 'camel', -1));
  }
  const g = s.q(86, 80, 1);
  L.add(190, () => person(ctx, g.x, g.y, '#2e5fa0', '#6a3a20', '#2e5fa0'));
  void Z;
}

function crescent(s: Sc) {
  const { ctx, f, L } = s;
  // the singing sands tower over the hollow on every back side
  const Z = field(s, 'g', {
    con: 0.62, g: 0.5,
    H: dunes([{ i: 2, j: 2, r: 52, h: 128, p: 1.1 }, { i: 44, j: -8, r: 42, h: 104, p: 1.15 }, { i: 82, j: -8, r: 40, h: 92, p: 1.15 }, { i: 116, j: -6, r: 34, h: 66, p: 1.15 }, { i: -6, j: 38, r: 36, h: 78, p: 1.2 }, { i: -4, j: 66, r: 22, h: 34, p: 1.2 }], 6),
    col: sandy('#dfb06c'),
  });
  for (let k = 0; k < 7; k++) {
    const i = 24 + k * 3.4;
    const j = 16 + k * 0.6;
    const q = s.q(i, j, Z(i, j));
    beast(ctx, q.x, q.y, 'camel', 1);
  }
  const lakeD = (k: number, l: number): [number, number] => [((k - 66) / 40) ** 2 + ((l - 54) / 14) ** 2, ((k - 66) / 35) ** 2 + ((l - 45) / 13) ** 2];
  cells(s, 20, 34, 94, 40, (k, l) => {
    const [a, b] = lakeD(k, l);
    if (a > 1.22 || b < 0.84) return null;
    if (a < 1 && b >= 1) return wat(a > 0.8 || b < 1.2 ? '#4f9a96' : '#2f7c90', k, l, f);
    return turf(a > 1.1 || b < 0.9 ? '#a3a05a' : '#6f9440', k, l);
  });
  for (let k = 0; k < 40; k++) {
    const a = (k / 40) * Math.PI;
    const q = s.q(66 + Math.cos(a) * 40, 54 + Math.sin(a) * 14);
    L.add(q.y - s.gy, () => {
      for (let m = 0; m < 4; m++) line(ctx, q.x + m - 2, q.y, q.x + m - 2 + ((m + k) % 3) - 1, q.y - 4 - ((m * k) % 3), m % 2 ? '#8aa04a' : '#5f7f36', 0.5);
    });
  }
  // the Yueya pavilion: halls and a tiered tower with grey-green tiles
  L.add(84, () => {
    const rf = '#54665c';
    shadow(s, 48, 30, 30, 14, 24);
    block(s, 34, 26, 0, 58, 20, 3, (u, z) => ashlar('#cbbd9f', 3)(u, z), '#d6c9ac');
    hall(s, 38, 30, 3, 12, 10, 9, '#d8c8a8', rf, 7, 2, '#7a2a20', '#8f3426');
    hall(s, 54, 28, 3, 18, 14, 11, '#d8c8a8', rf, 7, 3, '#7a2a20', '#8f3426');
    hall(s, 57, 30, 17, 12, 10, 8, '#d8c8a8', rf, 7, 3, '#7a2a20', '#8f3426');
    hall(s, 77, 31, 3, 12, 10, 9, '#d8c8a8', rf, 7, 2, '#7a2a20', '#8f3426');
  });
  for (let k = 0; k < 13; k++) {
    const i = 24 + k * 6.6;
    const j = 72 + (k % 3) * 2;
    const q = s.q(i, j, 1);
    L.add(i + j, () => (k % 2 ? poplar(ctx, q.x, q.y, 24, '#7a9f48') : willow(ctx, q.x, q.y, 13)));
  }
  crowd(s, 30, 76, 80, 6, 10, 61);
}

export function earth(p: Params): LandmarkSprite {
  const style = st(p);
  const fr = style === 'ijen' || style === 'dallol' ? 3 : 2;
  return scene((s) => {
    switch (style) {
      case 'kelimutu': return kelimutu(s);
      case 'ijen': return ijen(s);
      case 'mayon': return mayon(s);
      case 'richat': return richat(s);
      case 'crescent': return crescent(s);
      default: return dallol(s);
    }
  }, fr, 2);
}

// ================================================================= Aksum stelae

/** Storeyed granite stele: false door, rows of beam ends and windows, a crescent-shaped head. */
function stele(s: Sc, i: number, j: number, w: number, h: number, c: string, plain = false) {
  shadow(s, i - w / 2, j - 2, w, 4, h * 0.6);
  block(s, i - w * 0.85, j - 4, 0, w * 1.7, 8, 2.5, (u, z) => ashlar('#a59a86', 2)(u, z), '#b4a994');
  const n = Math.max(4, Math.round(h / 13));
  const fl = (h - 6) / n;
  solid(s, i, j, 2.5, h, 'sq', (t) => (w / 2) * (1 - t * 0.24) * (t > 0.955 ? Math.sqrt(Math.max(0, 1 - ((t - 0.955) / 0.045) ** 2)) * 0.8 + 0.12 : 1), (u, z, t, face) => {
    const g = shade(c, 0.94 + vn(u * 3, z / 5, i) * 0.12);
    if (plain || t > 0.94) return t > 0.95 && t < 0.96 ? shade(c, 0.7) : g;
    const k = Math.floor(z / fl);
    const q = z - k * fl;
    if (k === 0) return !face && Math.abs(u) < 0.36 && q < fl * 0.72 ? (Math.abs(u) < 0.06 || Math.abs(q - fl * 0.4) < 0.5 ? shade(c, 0.62) : shade(c, 0.46)) : q > fl - 1.4 ? shade(c, 0.7) : g;
    // timber beams and their round 'monkey head' ends, carved in stone
    if (q < 0.8) return shade(c, 0.6);
    if (q < 2.4) return Math.abs(((u * 2.5 + 10) % 1) - 0.5) < 0.26 ? shade(c, 1.24) : shade(c, 0.72);
    if (q > fl * 0.36 && q < fl * 0.84 && Math.abs(((u * 1.5 + 10.5) % 1) - 0.5) < 0.24) return shade(c, 0.44);
    return Math.abs(u) > 0.88 ? shade(c, 1.12) : q > fl * 0.3 && q < fl * 0.9 ? shade(c, 0.86) : g;
  }, { sq: 0.42 });
}
export function aksum(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f, L } = s;
    const hills = massif([{ i: -2, j: -2, r: 38, h: 54 }, { i: 40, j: -8, r: 34, h: 38 }, { i: 84, j: -8, r: 36, h: 42 }, { i: 122, j: -6, r: 26, h: 28 }, { i: -6, j: 40, r: 26, h: 32 }], 2, 0.35);
    const hc = rocky({ rock: '#a08c68', green: '#7f8a4c', greenTop: 30 });
    field(s, 'g', { H: (i, j) => hills(i, j), col: (i, j, z, sl, top) => (top > 2 ? hc(i, j, z, sl, top) : fbm(i / 8, j / 8, 3) > 0.52 ? turf('#a3a35c', i | 0, j | 0) : nz('#c9ab74', i | 0, j | 0)) });
    // Old St Mary of Zion: a battlemented stone hall on a high podium, and the green-domed treasury
    L.add(46, () => {
      const m = ashlar('#b7a583', 4, 2.4, 3);
      shadow(s, 8, 16, 26, 18, 28);
      block(s, 5, 13, 0, 32, 24, 4, (u, z) => ashlar('#a8987a', 2)(u, z), '#c4b594');
      block(s, 9, 16, 4, 24, 16, 20, facade({ mat: m, h: 20, step: 5, rows: [[5, 9], [12, 15]], w: 0.7, kind: 1, glass: '#3c332b', frame: '#cbb98f', door: [1.6, 9, '#6a3a26'], doorFace: 1, cornice: [1.2, '#cbb98f'] }), '#a8987a');
      block(s, 9, 16, 24, 24, 16, 3.4, (u, z) => (u % 2.4 < 1.4 || z < 1 ? m(u, z) : null));
      cube(s, 40, 14, 0, 13, 13, 15, '#ddd4c2', '#4a4238');
      solid(s, 46.5, 20.5, 15, 4, 'oct', () => 5.4, (u) => (Math.abs(u) < 0.4 ? '#4a5a5a' : '#e4dccb'));
      cupola(s, 46.5, 20.5, 19, 5.4, 11, '#4a8a62', { ribs: 16, tip: '#d4af37' });
    });
    L.add(92, () => stele(s, 60, 36, 7.4, 150, '#9a9287'));
    L.add(112, () => stele(s, 88, 26, 6.4, 118, '#8f877b'));
    L.add(84, () => stele(s, 38, 50, 4.6, 62, '#8a8276'));
    L.add(70, () => stele(s, 74, 14, 3, 34, '#93897a', true));
    L.add(130, () => stele(s, 112, 32, 2.6, 28, '#93897a', true));
    // the Great Stele, broken where it fell
    ([[66, 54, 17, 7], [85, 55, 13, 6], [100, 54, 10, 5]] as [number, number, number, number][]).forEach(([i, j, len, w], k) => L.add(i + j + len * 0.7, () => {
      const c = '#968d80';
      shadow(s, i, j, len, w, 5);
      block(s, i, j, 0, len, w, 4.6 - k * 0.4, (u, z, l) => (l === w ? (vn(u, z, k) > 0.5 ? shade(c, 1.1) : c) : u % 4 < 0.5 ? shade(c, 0.62) : z > 1.4 && z < 3.2 && u % 2 < 1 ? shade(c, 0.62) : c), (u, v) => (u % 4 < 0.5 ? shade(c, 0.74) : v > 1.6 && v < w - 1.6 && (u % 4) > 1.4 && (u % 4) < 3.2 && v % 1.8 < 0.9 ? shade(c, 0.6) : shade(c, 1.02 + vn(u, v, 2) * 0.1)));
    }));
    for (let k = 0; k < 8; k++) {
      const i = 8 + k * 16;
      const j = k % 2 ? 62 + (h2(k, 5) % 6) : 34 + (h2(k, 5) % 10);
      const q = s.q(i, j);
      L.add(i + j, () => (k % 3 === 0 ? tree(ctx, q.x, q.y, 8, '#6a8a44') : palm(ctx, q.x, q.y, 20 + (k % 3) * 4, k % 2 ? 3 : -3)));
    }
    // priests in white shammas, some under fringed ceremonial umbrellas
    for (let k = 0; k < 7; k++) {
      const i = 30 + k * 9;
      const j = 70 + (k % 3) * 3;
      const q = s.q(i, j);
      L.add(i + j, () => {
        person(ctx, q.x, q.y, '#f4f1e8', '#6a3a20', '#fbfaf4');
        px(ctx, q.x - 0.5, q.y - 3.2, 2.5, 2.7, '#eae5d8');
        px(ctx, q.x - 0.5, q.y - 1, 2.5, 0.5, k % 2 ? '#d4af37' : '#b8432f');
        if (k % 3 === 1) {
          const c = pick(['#a8322a', '#c79a2e', '#2f7f4c'], k);
          px(ctx, q.x + 3, q.y - 15, 0.5, 13, '#5d4037');
          poly(ctx, [[q.x - 3, q.y - 13], [q.x + 9.5, q.y - 13], [q.x + 3.2, q.y - 18]], c);
          poly(ctx, [[q.x + 3.2, q.y - 13], [q.x + 9.5, q.y - 13], [q.x + 3.2, q.y - 18]], shade(c, 1.16));
          for (let m = 0; m < 12; m++) px(ctx, q.x - 3 + m, q.y - 13 + ((m + f) % 2) * 0.5, 0.5, 1.5, '#f1c40f');
        }
      });
    }
  }, 2, 1);
}

// ================================================================= East and southern African safari

export function safari(p: Params): LandmarkSprite {
  const style = st(p);
  return scene((s) => {
    const { ctx, f, L } = s;
    const herd = (n: number, kinds: string[], i0: number, j0: number, a: number, b: number, seed: number) => {
      for (let k = 0; k < n; k++) {
        const i = i0 + (h2(k, seed, 1) % a);
        const j = j0 + (h2(k, seed, 2) % b);
        const q = s.q(i, j);
        L.add(i + j, () => beast(ctx, q.x, q.y, kinds[k % kinds.length], h2(k, seed, 3) % 2 ? 1 : -1, f + k));
      }
    };
    const acacias = (n: number, seed: number, j0 = 0, c = '#66833a') => {
      for (let k = 0; k < n; k++) {
        const i = 4 + (h2(k, seed, 1) % 120);
        const j = j0 + (h2(k, seed, 2) % (82 - j0));
        const q = s.q(i, j);
        L.add(i + j, () => acacia(ctx, q.x, q.y, 11 + (k % 3) * 3, c));
      }
    };
    const car = (i: number, j: number, c?: string) => {
      const q = s.q(i + (f % 2), j);
      L.add(i + j, () => jeep(ctx, q.x, q.y, c));
    };
    /** Dry savanna: tawny grass with worn earth between the tufts. */
    const veld = (c: string, earthC: string) => (k: number, l: number) => (fbm(k / 7, l / 7, 21) > 0.56 ? nz(earthC, k, l) : turf(c, k, l));
    switch (style) {
      case 'nakuru': {
        cells(s, 0, 0, SA, SB, veld('#96a656', '#b3a468'));
        backRange(s, '#5c7440', 66, 0, 1.2, 10, 4);
        area(s, 64, 34, 60, 19, (k, l, d) => (d > 0.95 ? nz('#ded6be', k, l) : wat(d > 0.72 ? '#a7b3a4' : d > 0.45 ? '#7ea5a6' : '#5f929c', k, l, f)), 2);
        // a pink shoreline of thousands of flamingos
        for (let k = 0; k < 1300; k++) {
          const a = ((h2(k, 71) % 1000) / 1000) * Math.PI * 2;
          const r = 0.74 + ((h2(k, 72) % 100) / 100) * 0.2 + Math.sin(a * 5) * 0.03;
          const q = s.q(64 + Math.cos(a) * 60 * r, 34 + Math.sin(a) * 19 * r);
          px(ctx, q.x, q.y - 1.5, 1, 1, k % 5 === 0 ? '#ffd7df' : k % 3 ? '#f7a3b5' : '#e97f98');
          px(ctx, q.x, q.y - 0.5, 0.5, 0.5, '#a86a78');
        }
        for (let k = 0; k < 22; k++) {
          const q = s.q(28 + k * 3.8, 52 + (k % 3) - Math.abs(k - 11) * 0.35);
          L.add(q.y - s.gy, () => beast(ctx, q.x, q.y, 'flamingo', k % 2 ? 1 : -1));
        }
        for (let k = 0; k < 7; k++) bird(ctx, s.q(40 + k * 9, 24).x, s.q(40 + k * 9, 24).y - 34 - (k % 3) * 6, f + k, '#f0a0b2');
        acacias(8, 11, 58, '#7f9f42');
        herd(3, ['rhino'], 20, 62, 50, 14, 5);
        herd(5, ['buffalo', 'zebra'], 80, 62, 40, 16, 6);
        car(70, 74);
        break;
      }
      case 'kruger': {
        const river = (k: number, l: number) => Math.abs(l - 13 - Math.sin(k / 9) * 4);
        const v = veld('#aca45c', '#c2a878');
        cells(s, 0, 0, SA, SB, (k, l) => {
          const r = river(k, l);
          if (r < 5) return wat(r > 3.6 ? '#94a07e' : '#6f8f82', k, l, f);
          if (r < 7.5) return nz('#d8c394', k, l);
          const t = Math.abs(l - 75 - Math.sin(k / 20) * 2);
          return t < 2.4 ? nz(t > 0.7 && t < 1.7 ? '#b8946a' : '#cfae80', k, l) : v(k, l);
        });
        // granite koppies: heaps of rounded boulders
        for (const [ci, cj, n] of [[30, 30, 16], [112, 38, 12]] as XY3[])
          for (let k = 0; k < n; k++) {
            const a = h2(k, ci) % 628;
            const d = (k / n) * 9;
            const i = ci + Math.cos(a / 100) * d;
            const j = cj + Math.sin(a / 100) * d * 0.8;
            const up = Math.max(0, 11 - d * 1.6);
            const q = s.q(i, j, up);
            L.add(ci + cj + (9 - up) * 0.4 - 4, () => boulder(ctx, q.x, q.y, 5 + (h2(k, 9) % 5), pick(['#b59a7c', '#a88c70', '#c2a98a'], k)));
          }
        herd(4, ['hippo'], 10, 9, 100, 6, 3);
        for (let k = 0; k < 34; k++) {
          const i = 2 + (h2(k, 81) % 124);
          const j = 22 + (h2(k, 82) % 60);
          const q = s.q(i, j);
          L.add(i + j, () => bush(ctx, q.x, q.y, 3 + (k % 3), pick(['#7a8a42', '#66793a', '#978f4c'], k)));
        }
        acacias(7, 13, 24);
        // a leopard draped over the branch of a big marula tree
        const t = s.q(84, 44);
        L.add(128, () => {
          tree(ctx, t.x, t.y, 17, '#6b8a3a');
          line(ctx, t.x, t.y - 14, t.x + 17, t.y - 19, '#5d4634', 1.5);
          beast(ctx, t.x + 9, t.y - 17, 'leopard', 1);
          px(ctx, t.x + 5, t.y - 18, 0.5, 5, '#c89a40');
        });
        herd(4, ['rhino'], 20, 46, 46, 18, 7);
        herd(11, ['impala'], 50, 56, 60, 16, 8);
        herd(3, ['elephant', 'giraffe', 'elephant'], 44, 26, 34, 10, 9);
        car(40, 76, '#5f7a4a');
        break;
      }
      case 'etosha': {
        const edge = (k: number, l: number) => l + k * 0.22 - 36 - (fbm(k / 9, l / 9, 3) - 0.5) * 16;
        const v = veld('#cdbb84', '#dcc79c');
        cells(s, 0, 0, SA, SB, (k, l) => {
          const e = edge(k, l);
          if (e > 0) return v(k, l);
          if (e > -3) return nz('#d9d2c2', k, l);
          // the salt pan, cracked into polygons
          let a = 99;
          let b = 99;
          const cx = Math.floor(k / 5);
          const cy = Math.floor(l / 5);
          for (let u = -1; u < 2; u++)
            for (let w = -1; w < 2; w++) {
              const h = h2(cx + u, cy + w, 5);
              const d = Math.hypot((cx + u + (h % 97) / 97) * 5 - k, (cy + w + ((h >> 8) % 97) / 97) * 5 - l);
              if (d < a) { b = a; a = d; } else if (d < b) b = d;
            }
          return b - a < 0.6 ? '#cfcabd' : nz('#f0ede4', k, l);
        });
        for (let k = 0; k < 26; k++) {
          const q = s.q(4 + k * 4.6, 3 + (k % 4) * 3);
          px(ctx, q.x - 8, q.y - (f % 2) * 0.5, 16, 0.5, 'rgba(180,215,235,0.6)');
        }
        area(s, 66, 58, 18, 9, (k, l, d) => (d > 0.82 ? nz('#9c8a68', k, l) : wat(d > 0.6 ? '#86a09a' : '#5d8c98', k, l, f)), 2);
        for (let k = 0; k < 16; k++) {
          const a = (k / 16) * Math.PI * 2;
          const q = s.q(66 + Math.cos(a) * 21, 58 + Math.sin(a) * 11);
          L.add(q.y - s.gy, () => beast(ctx, q.x, q.y, k % 5 === 0 ? 'impala' : 'zebra', Math.cos(a) > 0 ? -1 : 1, f + k));
        }
        herd(9, ['impala', 'zebra'], 10, 46, 40, 26, 4);
        herd(4, ['elephant', 'giraffe', 'elephant'], 94, 40, 28, 30, 5);
        for (let k = 0; k < 16; k++) {
          const i = 4 + (h2(k, 83) % 120);
          const j = 42 + (h2(k, 84) % 40);
          if (Math.hypot(i - 66, j - 58) < 24) continue;
          const q = s.q(i, j);
          L.add(i + j, () => bush(ctx, q.x, q.y, 3, '#9a9a5c'));
        }
        acacias(4, 15, 44, '#87974f');
        car(24, 77, '#e8e0c8');
        break;
      }
      default: {
        // Amboseli: Kilimanjaro's broad snow dome, with Mawenzi beside it, over the dusty plain
        const v = veld('#c9b978', '#d6c090');
        const kili = skyline((x) => {
          const d = Math.abs(x - 24) / 106;
          const dome = d >= 1 ? 0 : 196 * (1 - d) ** 1.25;
          return Math.max(Math.min(dome, 88 + Math.abs(x) + 4 * Math.cos((x - 24) / 13)), bumps([[-52, 20, 42, 0.9]])(x));
        }, 30, 3, 0.16, 1.5);
        const k0 = rocky({ rock: '#7f8798', green: '#7d8f66', greenTop: 24, snow: 84 });
        const kc: Col = (i, j, z, sl, top) => k0(i, j, z - Math.max(0, i - j) * 0.25, sl * 0.45, top);
        field(s, 'k', { H: kili, cut: true, col: kc, con: 0.4 });
        cells(s, 0, 0, SA, SB, (k, l) => (kili(k, l) > 0.4 ? null : v(k, l)));
        area(s, 72, 46, 42, 11, (k, l, d) => (fbm(k / 5, l / 4, 14) > 0.52 && d < 0.85 ? wat('#6496a4', k, l, f) : turf(d > 0.8 ? '#a2ae58' : '#74a044', k, l)), 3);
        for (let k = 0; k < 40; k++) {
          const q = s.q(38 + (h2(k, 91) % 68), 39 + (h2(k, 92) % 15));
          line(ctx, q.x, q.y, q.x + (k % 3) - 1, q.y - 3, '#5a8a38', 0.5);
        }
        for (let k = 0; k < 10; k++) {
          const i = 26 + k * 9;
          const j = 62 + (k % 3) * 3;
          const q = s.q(i + (f % 2), j);
          L.add(i + j, () => {
            for (let m = 0; m < 3; m++) ell(ctx, q.x - 8 - m * 4, q.y - 1 - m, 2.5 + m, 1.5, 'rgba(222,204,160,0.4)');
            beast(ctx, q.x, q.y, 'elephant', 1);
          });
        }
        herd(7, ['zebra', 'impala', 'giraffe'], 30, 32, 84, 8, 3);
        acacias(6, 12, 32);
        car(98, 78);
        for (let k = 0; k < 3; k++) {
          const q = s.q(60 + k * 14, 44);
          L.add(q.y - s.gy, () => px(ctx, q.x, q.y - 3, 1, 3, '#f5f6fa'));
        }
      }
    }
  }, 2, 2);
}

// ================================================================= forests and caves

const GREENS = ['#2f6f38', '#3a7f3c', '#26602f', '#4d8f40', '#3f7434'];
function bwindi(s: Sc) {
  const { ctx, f, L } = s;
  const H = massif([{ i: -4, j: -4, r: 58, h: 122, p: 0.9 }, { i: 42, j: -8, r: 46, h: 96, p: 0.9 }, { i: 84, j: -8, r: 42, h: 80, p: 0.9 }, { i: 122, j: -6, r: 34, h: 56, p: 0.9 }, { i: -6, j: 44, r: 38, h: 72, p: 0.9 }], 6, 0.3);
  const Z = field(s, 'g', { H, col: (i, j, z) => shade(Math.hypot((i - 67) / 24, (j - 60) / 16) < 1 ? '#6a8f48' : fbm(i / 5, j / 5, 6) > 0.52 ? '#345f2c' : '#2b5328', 0.8 + vn(i * 1.2, j * 1.2 - z / 5, 3) * 0.45) });
  // layered canopy climbing the misty hills
  for (let k = 0; k < 230; k++) {
    const i = h2(k, 101) % 128;
    const j = h2(k, 102) % 84;
    if (i > 40 && i < 94 && j > 42 && j < 76) continue; // the clearing with the gorilla family
    const z = Z(i, j);
    const q = s.q(i, j, z);
    L.add(i + j, () => tree(ctx, q.x, q.y + 3, 6 + (k % 5) + (k % 7 === 0 ? 4 : 0), pick(GREENS, k)));
  }
  for (let k = 0; k < 26; k++) {
    const i = 40 + (h2(k, 103) % 56);
    const j = 42 + (h2(k, 104) % 36);
    const q = s.q(i, j, Z(i, j));
    L.add(i + j - 1, () => (k % 4 ? fern(ctx, q.x, q.y, 4 + (k % 3)) : bush(ctx, q.x, q.y, 3 + (k % 2), '#4f8a3a')));
  }
  // a silverback with his family, watched by a ranger and a small group of trekkers
  const g: [number, number, number][] = [[62, 56, 1.4], [54, 62, 1], [70, 64, 1], [60, 69, 0.8], [76, 54, 1]];
  g.forEach(([i, j, sc], n) => {
    const q = s.q(i, j, Z(i, j));
    L.add(i + j, () => {
      if (sc > 1) {
        ell(ctx, q.x - 1, q.y, 8, 2, 'rgba(10,16,10,0.35)');
        ell(ctx, q.x, q.y - 5.5, 5.5, 5, '#1c1b1d');
        ell(ctx, q.x - 1, q.y - 7.5, 4, 2.4, '#7c7c80');
        ell(ctx, q.x - 0.5, q.y - 8, 3, 1.4, '#a4a4a8');
        ell(ctx, q.x + 4.5, q.y - 10, 2.8, 2.8, '#262527');
        ell(ctx, q.x + 4.5, q.y - 12.2, 1.8, 1.2, '#1c1b1d');
        px(ctx, q.x + 5, q.y - 10.5, 2, 2, '#4d423c');
        px(ctx, q.x + 5.5, q.y - 10.5, 0.5, 0.5, '#d8a040');
        line(ctx, q.x + 3, q.y - 7, q.x + 5, q.y - 1.5, '#262527', 2);
        px(ctx, q.x - 5, q.y - 1.5, 4, 1.5, '#141315');
      } else beast(ctx, q.x, q.y, 'gorilla', n % 2 ? 1 : -1, f);
    });
  });
  const ranger = s.q(88, 68);
  L.add(156, () => {
    person(ctx, ranger.x, ranger.y, '#4a5a2a', '#6a3a20', '#3a4a1a');
    line(ctx, ranger.x + 2.5, ranger.y - 5, ranger.x + 2.5, ranger.y + 1, '#3a2a1a', 0.5);
  });
  crowd(s, 84, 72, 14, 8, 5, 21, ['#c8b070', '#5a7a9a', '#8a5a3a', '#4a6a3a']);
  L.add(230, () => {
    for (let k = 0; k < 6; k++) mist(ctx, s.q(k * 22, 14).x - 20, s.q(k * 22, 14).y - 74 + k * 9 + (k % 2) * 16, 130, f + k, 0.42);
  });
}

function rootBridge(s: Sc) {
  const { ctx, f, L } = s;
  const mid = (k: number) => 42 + Math.sin(k / 14) * 5;
  const river = (k: number, l: number) => Math.abs(l - mid(k)) < 9 + (vn(k / 3, l / 3, 4) - 0.5) * 3;
  const hill = massif([{ i: 10, j: -8, r: 40, h: 66, p: 0.8 }, { i: 56, j: -8, r: 36, h: 52, p: 0.8 }, { i: 100, j: -8, r: 38, h: 58, p: 0.8 }, { i: -8, j: 14, r: 30, h: 44, p: 0.8 }], 5, 0.3);
  const Z = field(s, 'g', {
    H: (i, j) => {
      const d = Math.abs(j - mid(i)) - 9;
      return Math.max(0, (j < mid(i) ? hill(i, j) + 9 : 4) * ramp(d, 0, 4) + (d > 0 ? vn(i / 3, j / 3, 2) * 2 : 0));
    },
    col: (i, j, z, sl) => (sl > 1 && vn(i / 2, z / 3, 4) > 0.45 ? shade('#7a7464', 0.85 + vn(i, z / 2, 2) * 0.3) : shade(vn(i / 4, j / 4, 8) > 0.55 ? '#4d7f38' : '#3c6d32', 0.82 + vn(i * 1.3, j * 1.3, 3) * 0.4)),
  });
  pool(s, 'r', Z, 0, (k, l) => {
    if (!river(k, l)) return null;
    const n = vn(k / 4, l / 2, 7);
    return wat(n > 0.82 ? '#cfeae4' : Math.abs(l - mid(k)) > 7 ? '#79c4b4' : (k + l) % 34 < 13 ? '#3fb4b0' : '#2f9aa2', k, l, f);
  });
  for (let k = 0; k < 34; k++) {
    const i = h2(k, 111) % 126;
    const e = k % 3 ? (k % 2 ? 1 : -1) * (7 + (h2(k, 113) % 4)) : (h2(k, 112) % 9) - 4;
    const j = mid(i) + e;
    if (i > 56 && i < 74) continue;
    const q = s.q(i, j);
    L.add(i + j, () => boulder(ctx, q.x, q.y, 3 + (h2(k, 4) % 5), k % 4 ? '#8d8a7e' : '#79806a'));
  }
  // rubber figs on both banks; their aerial roots are trained across the stream
  const fig = (i: number, j: number, r: number) => {
    const q = s.q(i, j, Z(i, j));
    spot(ctx, q.x, q.y, 14, 0.3);
    for (let k = -8; k <= 8; k++) line(ctx, q.x + k * 1.1, q.y + 1 - Math.abs(k) * 0.15, q.x + k * 0.35 + Math.sin(k * 2) * 1.2, q.y - 24, k < -2 ? '#54402f' : k < 3 ? '#745a43' : '#94785a', k % 2 ? 0.5 : 1);
    px(ctx, q.x - 3, q.y - 44, 2.5, 22, '#54402f');
    px(ctx, q.x - 0.5, q.y - 44, 2.5, 22, '#745a43');
    px(ctx, q.x + 2, q.y - 44, 1, 22, '#94785a');
    tree(ctx, q.x, q.y - 28, r, '#33702f');
  };
  L.add(66, () => fig(50, 27, 17));
  L.add(99, () => fig(76, 27, 16));
  L.add(122, () => fig(62, 62, 12));
  // the double-decker bridge: two tangled sagging decks of living roots
  const deck = (z: number, sag: number, c: string) => {
    const pt = (t: number, side: number, up: number, wob = 0) => {
      const q = s.q(64 + side * 1.6 + Math.sin(t * 7 + wob) * 0.35, 27 + t * 32, z - Math.sin(t * Math.PI) * sag + up);
      return q;
    };
    const run = (side: number, up: number, col: string, w: number, wob: number) => {
      for (let t = 0; t < 1; t += 0.02) {
        const a = pt(t, side, up + Math.sin(t * 23 + wob) * 0.7, wob);
        const b = pt(t + 0.02, side, up + Math.sin((t + 0.02) * 23 + wob) * 0.7, wob);
        line(ctx, a.x, a.y, b.x, b.y, col, w);
      }
    };
    run(-1, 7, shade(c, 0.8), 1, 1);
    for (let k = -4; k <= 4; k++) run(k / 4, -Math.abs(k) * 0.1, shade(c, 0.72 + ((k + 4) % 3) * 0.2), 1, k);
    for (let k = 0; k < 10; k++) {
      const t = 0.04 + k * 0.1;
      const a = pt(t, 1, 0);
      line(ctx, a.x, a.y, a.x + ((k * 7) % 5) - 2, a.y + 3 + (k % 4), shade(c, 0.7), 0.5);
    }
    return () => {
      for (let k = 0; k <= 22; k++) {
        const a = pt(k / 22, 1, 7, 3);
        const b = pt(Math.min(1, k / 22 + ((k % 3) - 1) * 0.03), 1, 0);
        line(ctx, a.x, a.y, b.x, b.y, shade(c, k % 2 ? 0.86 : 1.1), 0.5);
      }
      run(1, 7, shade(c, 1.12), 1, 3);
    };
  };
  L.add(110, () => {
    const r1 = deck(13, 5, '#7d6148');
    const q2 = s.q(64, 45, 8);
    person(ctx, q2.x, q2.y, '#4f9a68', '#c68e5e');
    r1();
    const r2 = deck(32, 5, '#8f7152');
    for (let k = 0; k < 3; k++) {
      const t = 0.25 + k * 0.25;
      const q = s.q(64, 27 + t * 32, 32 - Math.sin(t * Math.PI) * 5);
      person(ctx, q.x, q.y, pick(['#c8503f', '#d9a93a', '#3f7fb0'], k), pick(SKIN, k));
    }
    r2();
  });
  for (let k = 0; k < 150; k++) {
    const i = h2(k, 113) % 128;
    const j = h2(k, 114) % 84;
    if (Math.abs(j - mid(i)) < 12 || (i > 42 && i < 86 && j > 16 && j < 70)) continue;
    const q = s.q(i, j, Z(i, j));
    L.add(i + j, () => (k % 4 === 0 ? fern(ctx, q.x, q.y, 5) : tree(ctx, q.x, q.y + 1, 6 + (k % 4) * 1.6, pick(GREENS, k))));
  }
  crowd(s, 92, 62, 30, 18, 6, 22, undefined, undefined, Z);
}

function sonDoong(s: Sc) {
  const { ctx, f, L } = s;
  const wall = crags((x) => 168 + 18 * Math.sin(x / 13) + 14 * Math.sin(x / 5.5) - Math.max(0, Math.abs(x) - 60) * 0.5, 25, 8, 0.45, 0.6);
  const lime = rocky({ rock: '#6d655a', strata: 2 });
  const back = grid(wall);
  const isle = (i: number, j: number) => Math.hypot((i - 62) / 25, (j - 46) / 15) + (vn(i / 4, j / 4, 3) - 0.5) * 0.35;
  const Z = field(s, 'g', {
    H: (i, j) => Math.max(wall(i, j), 13 * ramp(1.15 - isle(i, j), 0, 0.8) + vn(i / 5, j / 5, 6) * 2.5),
    con: 0.5,
    col: (i, j, z, sl, top) => {
      const w = back(i, j) > 4;
      // light falls from the doline onto the near faces of the back wall
      const glow = Math.exp(-(((i - j - 14) / 34) ** 2)) * (0.5 + z / 230);
      if (w) {
        const c = lime(i, j, z, sl, top);
        const drip = vn((i - j) / 1.6, 4 + z / 90, 9);
        return shade(drip > 0.82 && z < 120 ? '#8d8069' : c ?? '#6d655a', 0.55 + glow * 0.55);
      }
      if (isle(i, j) < 1.02) return shade('#5f8f3f', 0.75 + vn(i, j, 3) * 0.4);
      return shade(vn(i / 5, j / 5, 4) > 0.55 ? '#5a534a' : '#474139', 0.8 + vn(i * 1.4, j * 1.4, 2) * 0.4);
    },
  });
  for (let k = 0; k < 40; k++) {
    const a = (h2(k, 121) % 628) / 100;
    const d = Math.sqrt((h2(k, 122) % 100) / 100);
    const i = 62 + Math.cos(a) * d * 21;
    const j = 46 + Math.sin(a) * d * 12;
    const q = s.q(i, j, Z(i, j));
    L.add(i + j, () => (k % 6 === 0 ? palm(ctx, q.x, q.y, 14, 2) : tree(ctx, q.x, q.y, 6 + (k % 4) * 1.5, pick(['#4f9440', '#62a848', '#3f8038'], k))));
  }
  // shafts of daylight through the collapsed roof
  L.add(215, () => {
    const c = s.q(62, 46);
    for (let k = 0; k < 7; k++) {
      const x0 = c.x - 46 + k * 15;
      const beam = ctx.createLinearGradient(0, c.y - 150, 0, c.y);
      beam.addColorStop(0, 'rgba(255,243,205,0)');
      beam.addColorStop(0.6, `rgba(255,243,205,${0.07 + (k % 3) * 0.025})`);
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(x0 + 21, c.y - 150);
      ctx.lineTo(x0 + 28 + (k % 3) * 3, c.y - 150);
      ctx.lineTo(x0 + 12 + (k % 2) * 5, c.y + 10 - Math.abs(k - 3) * 3);
      ctx.lineTo(x0 - 6, c.y + 6 - Math.abs(k - 3) * 3);
      ctx.fill();
    }
    for (let k = 0; k < 30; k++) px(ctx, c.x - 40 + (h2(k, 9) % 90), c.y - 110 + ((h2(k, 10) + f * 9) % 105), 0.5, 0.5, 'rgba(255,250,220,0.9)');
  });
  // stalagmites, the tallest ones ringed like stacked plates
  for (let k = 0; k < 17; k++) {
    const i = k < 9 ? 26 + (h2(k, 123) % 12) + (k % 2) * 62 : 12 + (h2(k, 123) % 106);
    const j = k < 9 ? 30 + (h2(k, 124) % 30) : 66 + (h2(k, 124) % 14);
    const h = 12 + (h2(k, 125) % 26);
    still(s, i + j, 'mite' + k, [i - 4, j - 4, 8, 8, Z(i, j) + h + 2], () => solid(s, i, j, Z(i, j) - 0.5, h, 'round', (t) => (1 + h / 14) * (1 - t) ** 0.75 * (1 + 0.05 * Math.sin(t * h * 1.4)) + 0.2, (az, z) => shade('#9d8f78', 0.72 + vn(az * 12, z / 4, k) * 0.45)));
  }
  L.add(158, () => {
    for (let k = 0; k < 4; k++) {
      const q = s.q(92 + k * 6, 68 + (k % 2) * 4, 2);
      const c = pick(['#e08a2e', '#c8503f', '#4f9a68'], k);
      ell(ctx, q.x, q.y - 2, 5, 4, shade(c, 0.8));
      ell(ctx, q.x + 1, q.y - 2.6, 3.6, 3, c);
      px(ctx, q.x - 6, q.y + 0.5, 12, 2, '#3f3a34');
      px(ctx, q.x, q.y - 3, 1.5, 3.5, '#ffdf9a');
    }
    for (let k = 0; k < 4; k++) {
      const q = s.q(80 + k * 5, 76, 1);
      person(ctx, q.x, q.y, '#d0702e', '#c68e5e', '#f1c40f');
      ell(ctx, q.x + 2, q.y - 8, 2, 1.4, 'rgba(255,250,210,0.5)');
      px(ctx, q.x + 1.5, q.y - 8.5, 1, 1, '#ffffff');
    }
  });
}

function puerto(s: Sc) {
  const { ctx, f, L } = s;
  const ch = (l: number) => 50 + (l - 14) * 0.24 + Math.sin(l / 10) * 4;
  const river = (k: number, l: number) => Math.abs(k - ch(l)) < 10 + l * 0.2;
  const hgt = (i: number) => 116 + 24 * Math.sin(i / 11 + 1) + 14 * Math.sin(i / 4.3) - ramp(i, 90, 128) * 46;
  const wall = cliff(hgt, () => 17, 6, 5);
  const low = skyline(bumps([[-60, 40, 50, 0.8], [-20, 40, 90, 0.7]]), 20, 4, 0.3, 0.6);
  const H = (i: number, j: number) => Math.max(wall(i, j) * ramp(i, 4, 16), i < 40 ? low(i, j) : 0);
  const Z = field(s, 'g', {
    H: (i, j) => H(i, j) || (river(i, j) ? 0 : 2 * vn(i / 5, j / 5, 4)),
    con: 0.5,
    col: (i, j, z, sl, top) => {
      const h = H(i, j);
      if (h < 3) return turf(vn(i / 6, j / 6, 4) > 0.5 ? '#4b7f38' : '#3e7033', i | 0, j | 0);
      const dx = i - 53;
      // the mouth of the underground river, hung with stalactites
      if (Math.abs(dx) < 13 && z < 25 * Math.sqrt(1 - (dx / 13) ** 2) - (vn(i * 1.6, 3, 5) > 0.55 ? vn(i * 1.6, 3, 5) * 12 : 0)) return z < 3 ? '#12302e' : shade('#1b1a18', 0.7 + vn(i, z / 4, 3) * 0.5);
      const n = vn(i / 1.8, z / 9, 7);
      if (z > h * 0.72 + (n - 0.5) * 34 + Math.max(0, 16 - Math.abs(dx)) * 1.5 || (top - z < 1 && sl < 1.6) || (n > 0.78 && z > 40)) return shade('#417a36', 0.72 + vn(i * 1.4, j + z / 3, 2) * 0.5);
      const st0 = vn(i / 0.9, z / 40 + 5, 8);
      return shade(st0 > 0.7 ? '#d2c8b2' : st0 < 0.25 ? '#7d776b' : '#aba28f', 0.86 + n * 0.24);
    },
  });
  cells(s, 0, 14, SA, SB, (k, l) => (river(k, l) ? wat(Math.abs(k - ch(l)) > 8 + l * 0.2 ? '#56a590' : l < 24 ? '#17635c' : '#268a7c', k, l, f) : Math.abs(k - ch(l)) < 12.5 + l * 0.2 ? nz('#d8caa0', k, l) : null));
  for (let k = 0; k < 3; k++) {
    const l = 30 + k * 16;
    const q = s.q(ch(l) + 1, l);
    L.add(q.y - s.gy, () => {
      skiff(ctx, q.x, q.y, 12, '#3f86c0', f + k);
      for (let m = 0; m < 4; m++) person(ctx, q.x - 8 + m * 4.6, q.y - 3 + m * 2.3, '#e08a2e', pick(SKIN, m), '#f1c40f');
    });
  }
  const m = s.q(53, 17);
  for (let k = 0; k < 9; k++) bird(ctx, m.x - 24 + (h2(k, 5) % 50) + ((f * 5 + k * 3) % 10), m.y - 30 - (h2(k, 6) % 34), f + k, '#26221e');
  for (let k = 0; k < 110; k++) {
    const i = h2(k, 131) % 128;
    const j = 18 + (h2(k, 132) % 66);
    if (Math.abs(i - ch(j)) < 15 + j * 0.2 || (i < 36 && H(i, j) > 40)) continue;
    const q = s.q(i, j, Z(i, j));
    L.add(i + j, () => (k % 5 === 0 ? palm(ctx, q.x, q.y, 18, 2) : tree(ctx, q.x, q.y, 6 + (k % 4) * 1.6, pick(GREENS, k))));
  }
  crowd(s, 84, 68, 14, 12, 6, 23, ['#e08a2e', '#d0702e'], '#f1c40f');
}

export function jungle(p: Params): LandmarkSprite {
  const style = st(p);
  return scene((s) => {
    switch (style) {
      case 'rootBridge': return rootBridge(s);
      case 'sonDoong': return sonDoong(s);
      case 'puerto': return puerto(s);
      default: return bwindi(s);
    }
  }, 2, 1);
}

// ================================================================= karst and limestone coasts

/** Rope bridge or walkway between two raised points. */
function ropeway(s: Sc, a: [number, number, number], b: [number, number, number], sag: number, wood = '#8a6a44') {
  const { ctx } = s;
  const at = (t: number, up = 0) => {
    const q = s.q(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - Math.sin(t * Math.PI) * sag + up);
    return q;
  };
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2);
  for (let k = 0; k <= n; k++) {
    const p = at(k / n);
    px(ctx, p.x - 1.5, p.y, 3, 1, k % 2 ? wood : shade(wood, 0.72));
    if (k % 4 === 0) px(ctx, p.x, p.y - 5, 0.5, 5, '#7c7468');
    const r = at(k / n, 5);
    px(ctx, r.x, r.y, 1, 0.5, '#c0b6a2');
  }
  return at;
}
export function karst(p: Params): LandmarkSprite {
  const style = st(p);
  return scene((s) => {
    const { ctx, f, L } = s;
    /** Foam ring where a rock stands in the water. */
    const foam = (i: number, j: number, r: number) => {
      const q = s.q(i, j);
      ell(ctx, q.x, q.y + 1, r * 2.9, r * 1.45, 'rgba(235,250,250,0.35)');
      ell(ctx, q.x - 2, q.y, r * 2.6, r * 1.3, 'rgba(16,60,70,0.3)');
    };
    switch (style) {
      case 'railay': {
        const shore = (k: number) => 58 + Math.sin(k / 12) * 3 + (vn(k / 4, 1, 3) - 0.5) * 2;
        cells(s, 0, 0, SA, SB, (k, l) => {
          const e = l - shore(k);
          return e > 2 ? nz('#efe0ba', k, l) : e > 0 ? nz('#d9c59a', k, l) : e > -2 ? ((k + f * 2 + l) % 5 < 3 ? '#fbfdfb' : '#c4ece4') : wat(e > -9 ? '#7fdcca' : e > -20 ? '#45c0ba' : '#2596ae', k, l, f);
        });
        // towering streaked cliffs with hanging stalactites, ropes and climbers
        const cl: [number, number, number, number, number][] = [[14, 32, 15, 176, 3], [42, 8, 9, 108, 8], [66, 9, 10.5, 138, 5], [104, 14, 13, 160, 7], [120, 30, 6, 74, 4]];
        for (const [i, j, r, h, sd] of cl) L.add(i + j, () => {
          foam(i, j, r);
          tower(s, i, j, r, h, { rock: '#cdb594', streak: true, seed: sd, flank: 0.2, bare: 0.72, green: '#4a8238' });
        });
        L.add(58, () => {
          const q = s.q(20, 45);
          for (let k = 0; k < 3; k++) {
            const x = q.x - 2 + k * 9;
            line(ctx, x, q.y - 104 + k * 8, x, q.y - 4 + k * 2, '#f1efe6', 0.5);
            person(ctx, x + 0.5, q.y - 30 - ((k * 23 + f * 3) % 60), pick(['#c8503f', '#d9a93a', '#4f9a68'], k), '#c68e5e');
          }
        });
        for (let k = 0; k < 4; k++) {
          const q = s.q(44 + k * 18, 47 + (k % 2) * 4);
          L.add(q.y - s.gy, () => {
            skiff(ctx, q.x, q.y, 13, '#8a5a34', f + k, '#d8cbb0');
            for (let m = 0; m < 3; m++) px(ctx, q.x + 12.5 + m, q.y + 1 - m * 1.5, 1, 4, pick(['#c8503f', '#e3b83a', '#3f9a5c'], k + m)); // ribbons on the prow
          });
        }
        for (let k = 0; k < 11; k++) {
          const q = s.q(4 + k * 12, 74 + (k % 2) * 5);
          L.add(q.y - s.gy, () => palm(ctx, q.x, q.y, 19 + (k % 3) * 4, k % 2 ? 4 : -4));
        }
        crowd(s, 20, 62, 100, 12, 14, 31);
        break;
      }
      case 'tamCoc': {
        const mid = (k: number) => 46 + Math.sin(k / 15) * 7;
        const river = (k: number, l: number) => Math.abs(l - mid(k)) < 7;
        cells(s, 0, 0, SA, SB, (k, l) => {
          if (river(k, l)) return wat(Math.abs(l - mid(k)) > 5.6 ? '#7c9a68' : '#5d8c78', k, l, f);
          if (Math.abs(l - mid(k)) < 8.4) return turf('#5f8a3c', k, l);
          if ((k + (l >> 3)) % 14 === 0 || l % 9 === 0) return nz('#8a8a4a', k, l);
          const h = h2(Math.floor((k + (l >> 3)) / 14), Math.floor(l / 9), 2) % 4;
          return shade(h === 0 ? '#d9c04c' : h === 1 ? '#c2cc52' : '#93c04a', (l % 2 ? 0.95 : 1.04) * (0.96 + vn(k, l, 5) * 0.08));
        });
        const tw: [number, number, number, number][] = [[10, 10, 15, 158], [36, 8, 10, 118], [58, 12, 12, 140], [84, 8, 10, 104], [108, 12, 13, 146], [122, 26, 7, 78], [8, 32, 8, 84], [30, 26, 6, 62], [76, 24, 6, 56], [98, 28, 6, 70], [20, 72, 7, 66], [74, 74, 5, 38], [118, 70, 8, 72]];
        tw.forEach(([i, j, r, h], k) => L.add(i + j, () => {
          spot(ctx, s.q(i, j).x - 6, s.q(i, j).y, r * 3, 0.25);
          tower(s, i, j, r, h, { seed: k + 2, flank: 0.3, bare: 0.52, green: '#3f7434', rock: '#a29d92' });
        }));
        for (let k = 0; k < 26; k++) {
          const t = tw[k % tw.length];
          const a = (h2(k, 6) % 628) / 100;
          const i = t[0] + Math.cos(a) * (t[2] + 2);
          const j = t[1] + Math.sin(a) * (t[2] + 2);
          if (i < 2 || j < 2 || i > 126 || j > 82 || river(i, j)) continue;
          const q = s.q(i, j);
          L.add(i + j, () => tree(ctx, q.x, q.y, 4 + (k % 3), pick(GREENS, k)));
        }
        // sampans rowed with the feet, one after another down the river
        for (let k = 0; k < 5; k++) {
          const i = 14 + k * 24;
          const q = s.q(i, mid(i));
          L.add(i + mid(i), () => {
            skiff(ctx, q.x, q.y, 9, '#7a5a3a', f + k);
            person(ctx, q.x - 5, q.y - 3, '#3a5a8a', '#c68e5e', 'cone');
            person(ctx, q.x + 3, q.y + 1, '#a8463a', '#c68e5e', 'cone');
            line(ctx, q.x + 5, q.y - 1, q.x + 12, q.y + 6 - (f % 2) * 2, '#a07a40', 0.5);
          });
        }
        crowd(s, 34, 74, 34, 8, 6, 32, ['#3a5a8a', '#f0efe8'], 'cone');
        break;
      }
      case 'rajaAmpat': {
        const deep = (k: number, l: number) => l + (fbm(k / 12, l / 12, 7) - 0.5) * 34;
        cells(s, 0, 0, SA, SB, (k, l) => {
          const d = deep(k, l);
          const n = fbm(k / 5, l / 5, 9);
          if (d > 74) return nz('#f0e6c6', k, l);
          if (d > 70) return wat('#b8ecd8', k, l, f);
          const reef = d > 34 && n > 0.56;
          return wat(reef ? (n > 0.66 ? '#4a9a86' : '#5fbca0') : d > 52 ? '#6fdccb' : d > 34 ? '#3cc2c4' : d > 20 ? '#2296b4' : '#1b7da4', k, l, f);
        });
        for (let k = 0; k < 40; k++) {
          const q = s.q((h2(k, 151) + f * 2) % 126, 40 + (h2(k, 152) % 28));
          px(ctx, q.x, q.y, 1.5, 0.5, pick(['#ffe27a', '#ff9a6a', '#d8f0ff'], k));
        }
        // mushroom islets: limestone undercut by the tide, under a mop of jungle
        const isl: [number, number, number, number][] = [[10, 10, 9, 44], [30, 6, 7, 34], [24, 24, 8, 38], [48, 14, 10, 50], [66, 6, 7, 32], [84, 12, 9, 42], [108, 8, 10, 46], [122, 20, 5, 24], [58, 32, 6, 28], [78, 30, 7, 30], [98, 30, 6, 26], [40, 40, 4.5, 20], [112, 40, 6, 28], [10, 42, 6, 28], [70, 48, 4, 16]];
        isl.forEach(([i, j, r, h], k) => L.add(i + j, () => {
          foam(i, j, r * 0.9);
          tower(s, i, j, r, h, { seed: k + 5, flank: 0.42, bare: 0.3, green: '#3f7f36', rock: '#b7ae9a' });
          // the dark tidal notch at the waterline
          const q = s.q(i, j);
          for (let a = -0.6; a < Math.PI * 0.5 + 0.6; a += 0.03) {
            const x = q.x + (Math.cos(a) - Math.sin(a)) * r * 1.7;
            const y = q.y + (Math.cos(a) + Math.sin(a)) * r * 0.85;
            px(ctx, x, y - 1.5, 1, 2, '#3d4a44');
            if (h2(Math.floor(a * 40), k, f) % 3) px(ctx, x, y + 0.5, 1, 0.5, '#e4f6f2');
          }
        }));
        // stilted homestays with their jetty
        L.add(158, () => {
          const w = planks('#a98a62', 0.8);
          for (let k = 0; k < 14; k++) px(ctx, s.q(84 + k * 2.6, 72).x, s.q(84 + k * 2.6, 72).y - 5, 1, 6, '#5f4a38');
          block(s, 84, 69, 5, 36, 3, 1, () => '#8d7050', (u) => (u % 1 < 0.3 ? '#8d7050' : '#b89a70'));
          for (const i of [92, 107]) {
            for (const [u, v] of [[1, 9], [11, 9], [11, 1]] as XY[]) px(ctx, s.q(i + u, 58 + v).x, s.q(i + u, 58 + v).y - 6, 1, 7, '#5f4a38');
            block(s, i, 58, 5, 12, 10, 8, (u, z, len) => (opening(u - len / 2, z, 1.2, 0, 5) ? '#4a3828' : z > 6.5 ? '#6f583e' : w(u, z)));
            roof(s, i - 1.5, 56.5, 12, 15, 13, 8, '#a68f5c', { kind: 'hip', rib: 0, curl: 0 });
          }
          const b = s.q(74, 66);
          skiff(ctx, b.x, b.y, 12, '#e8e6de', f, '#3f86c0');
        });
        crowd(s, 40, 76, 70, 6, 7, 34);
        break;
      }
      case 'kelingking': {
        // the T-rex headland: a knife-edge ridge plunging to the sea, green on top, the beach at its foot
        const spine = (i: number) => 45 + Math.sin(i / 22) * 5 - ramp(i, 60, 112) * 9;
        const hgt = (i: number) => (i < 24 ? 124 : i < 50 ? 124 - 50 * ramp(i, 24, 48) : i < 74 ? 74 + 22 * Math.sin(((i - 50) / 24) * Math.PI) : 74 - 62 * ramp(i, 74, 112));
        const wid = (i: number) => (i < 18 ? 30 : i < 40 ? 30 - 19 * ramp(i, 18, 38) : i < 54 ? 9 : i < 78 ? 9 + 7 * Math.sin(((i - 54) / 24) * Math.PI) : 9 - 5 * ramp(i, 78, 114));
        const H = (i: number, j: number) => {
          if (i > 114) return 0;
          const w = wid(i) * (0.86 + 0.3 * vn(i / 5, j < spine(i) ? 2 : 9, 4));
          const d = Math.abs(j - spine(i)) / w;
          if (d >= 1.15) return 0;
          const e = clamp((114 - i) / 5);
          return hgt(i) * e * (d < 0.24 ? 1 - d * 0.35 : 0.916 * Math.max(0, 1 - (d - 0.24) / 0.91) ** 0.62) * (0.96 + 0.08 * fbm(i / 4, j / 4, 5));
        };
        const sand = (k: number, l: number) => Math.hypot((k - 60) / 19, (l - 61) / 7.5) + (vn(k / 3, l / 3, 2) - 0.5) * 0.2;
        cells(s, 0, 0, SA, SB, (k, l) => {
          const b = sand(k, l);
          if (b < 1) return nz('#f4ead0', k, l);
          if (b < 1.14) return (k + l + f * 2) % 4 < 2 ? '#ffffff' : '#d4f2ea';
          const near = Math.abs(l - spine(k)) < wid(k) + 7 && k < 118;
          return wat(b < 1.5 ? '#74dccb' : near ? '#46bfc0' : l > 58 ? '#2fa6b8' : '#1f82a8', k, l, f);
        });
        const rk = rocky({ rock: '#d3c2a0', strata: 1 });
        const Z = field(s, 'g', {
          H, cut: true, con: 0.52,
          col: (i, j, z, sl, top) => {
            const n = vn(i / 2.2, j / 2.2 + z / 10, 5);
            if (top - z < 7 && top > hgt(i) * (0.72 + n * 0.22) - 3) return shade(n > 0.72 ? '#8a9a4c' : '#4f8a3c', 0.76 + vn(i * 1.4, j * 1.4, 2) * 0.42);
            if (n > 0.76 && z > 14) return shade('#6a8a44', 0.8 + n * 0.2);
            return z < 5 ? '#8d8068' : rk(i, j, z, sl, top);
          },
        });
        // the steep path down the spine with its bamboo railing
        for (let k = 0; k < 90; k++) {
          const i = 14 + k * 0.62;
          const j = spine(i) + 1.5 + Math.sin(k / 3) * 0.8;
          const q = s.q(i, j, Z(i, j));
          px(ctx, q.x - 1, q.y - 0.5, 2, 1, '#d9c79c');
          if (k % 4 === 0) px(ctx, q.x + 1.5, q.y - 3, 0.5, 3, '#8a6a40');
          if (k % 14 === 5) L.add(i + j, () => person(ctx, q.x, q.y, pick(['#c8503f', '#d9a93a', '#3f7fb0', '#dfe3e6'], k), '#c68e5e'));
        }
        for (let k = 0; k < 9; k++) {
          const q = s.q(48 + (h2(k, 3) % 24), 58 + (h2(k, 4) % 7));
          L.add(q.y - s.gy, () => person(ctx, q.x, q.y, pick(['#c8503f', '#3f7fb0', '#e8c23a'], k), '#c68e5e'));
        }
        // a manta ray gliding in the clear water
        const mq = s.q(88 + (f % 2) * 2, 70);
        poly(ctx, [[mq.x - 9, mq.y], [mq.x - 1, mq.y - 3.5], [mq.x + 9, mq.y + 1], [mq.x, mq.y + 2.5]], 'rgba(18,48,66,0.85)');
        line(ctx, mq.x, mq.y + 2, mq.x - 6, mq.y + 6, 'rgba(18,48,66,0.8)', 0.5);
        for (let k = 0; k < 4; k++) bird(ctx, s.q(80 + k * 9, 20).x, s.q(80 + k * 9, 20).y - 50 - (k % 2) * 12, f + k, '#f2f2ee');
        break;
      }
      default: {
        // Tsingy: a forest of razor-sharp limestone blades split by green canyons, a rope bridge, sifakas
        const gap = (i: number, j: number) => Math.abs(j - 46 - Math.sin(i / 16) * 6 - (i - 64) * 0.12) + (vn(i / 4, j / 4, 3) - 0.5) * 5;
        const Z = field(s, 'g', {
          con: 0.6, g: 0.5,
          H: (i, j) => {
            const g = gap(i, j);
            const base = (j < 46 ? 66 - Math.max(0, i - 80) * 0.3 : 26) * ramp(g, 7, 12) * ramp(84 - j, 0, 3) * ramp(128 - i, 0, 3);
            if (base < 1) return 1.5 * vn(i / 4, j / 4, 8);
            // cellular blades: every cell is one fluted pinnacle
            let a = 9;
            let hh = 0;
            const cx = Math.floor(i / 5.5);
            const cy = Math.floor(j / 5.5);
            for (let u = -1; u < 2; u++)
              for (let w = -1; w < 2; w++) {
                const h = h2(cx + u, cy + w, 9);
                const d = Math.hypot((cx + u + (h % 97) / 97) * 5.5 - i, ((cy + w + ((h >> 8) % 97) / 97) * 5.5 - j) * 1.25) / 5.5;
                if (d < a) { a = d; hh = (h >> 16) % 100; }
              }
            return base * (0.42 + 0.3 * (hh / 100)) + (base * 0.5 + 16) * (0.4 + hh / 130) * Math.max(0, 1 - a * 1.35) ** 1.25 * (1 - 0.3 * Math.abs(2 * vn(i * 1.1, j * 1.1, 6) - 1));
          },
          col: (i, j, z, sl, top) => {
            const n = vn((i - j) / 0.8, z / 16, 5);
            if (gap(i, j) < 9 && top < 14) return turf('#547c38', i | 0, j | 0);
            if (z < 5 && n > 0.4) return '#5f7f42';
            return shade(z > top - 5 && sl > 1 ? '#b9b8b0' : n > 0.7 ? '#a3a29a' : n < 0.24 ? '#6b6a64' : '#8d8c85', 0.84 + n * 0.24 + Math.min(0.1, z / 900));
          },
        });
        for (let k = 0; k < 46; k++) {
          const i = 3 + (h2(k, 165) % 122);
          const j = 46 + Math.sin(i / 16) * 6 + (i - 64) * 0.12 + (h2(k, 166) % 12) - 6;
          const q = s.q(i, j, Z(i, j));
          L.add(i + j, () => tree(ctx, q.x, q.y, 5 + (k % 4), pick(['#5a8a3c', '#47793a', '#6f9a48'], k)));
        }
        L.add(96, () => {
          const at = ropeway(s, [60, 32, 62], [66, 64, 34], 8);
          for (let k = 0; k < 3; k++) {
            const q = at(0.25 + k * 0.22);
            person(ctx, q.x, q.y, pick(['#c8503f', '#d9a93a', '#4f9a68'], k), '#c68e5e', '#f0efe8');
          }
        });
        for (let k = 0; k < 4; k++) {
          const i = [34, 84, 100, 26][k];
          const j = [30, 28, 66, 66][k];
          const q = s.q(i, j, Z(i, j));
          L.add(i + j, () => beast(ctx, q.x, q.y - ((f + k) % 2) * 3, 'lemur', k % 2 ? 1 : -1, f));
        }
        crowd(s, 52, 46, 30, 6, 4, 35);
      }
    }
  }, 2, 2);
}

// ================================================================= gorges and great cliffs

export function gorge(p: Params): LandmarkSprite {
  const style = st(p);
  return scene((s) => {
    const { ctx, f, L } = s;
    if (style === 'taroko') {
      // marble walls closing in on a milky turquoise river
      const mid = (i: number) => 50 + Math.sin(i / 10) * 5;
      const wall = cliff((i) => 146 + 22 * Math.sin(i / 13) + 10 * Math.sin(i / 4), (i) => mid(i) - 9, 5, 26, 1.2);
      const near = (i: number, j: number) => 26 * Math.pow(clamp((j - mid(i) - 11) / 9), 0.6) * (0.8 + 0.4 * vn(i / 6, j / 6, 4));
      const ledge = (i: number, j: number) => (Math.hypot((i - 88) / 13, (j - 36) / 9) < 1 ? 46 : 0);
      const Z = field(s, 'g', {
        con: 0.52,
        H: (i, j) => {
          const w = wall(i, j);
          const l = ledge(i, j);
          return Math.max(l ? Math.max(46, w * (j < 30 ? 1 : 0)) : w, near(i, j), 0);
        },
        col: (i, j, z, sl, top) => {
          const e = Math.abs(j - mid(i));
          if (top < 2) return e < 9 ? nz('#b5b4aa', i | 0, j | 0) : nz('#8f9486', i | 0, j | 0);
          const n = vn(i / 2.4, j / 2.4 + z / 11, 7);
          if (sl < 1.7 && top - z < 3 && n > 0.2) return shade('#4a7c38', 0.74 + vn(i * 1.4, j * 1.4, 2) * 0.46);
          if (n > 0.74 && z > 20) return shade('#527f3e', 0.8 + n * 0.2);
          // the old road tunnels through the cliff behind little arches
          const dz = z - 34 - Math.sin(i / 20) * 4;
          if (j > 16 && i < 70 && dz > 0 && dz < 6 && i % 9 < 5 && top - z > 6) return dz > 4.6 && Math.abs((i % 9) - 2.5) > 1.7 ? '#8a877e' : '#2b2a28';
          if (j > 16 && i < 72 && dz > -1.6 && dz < 0 && top - z > 6) return '#d9d6cc';
          // folded grey and white marble bands
          const b = (z * 0.8 + 14 * Math.sin(i / 9 + z / 26) + i * 0.7 + fbm(i / 6, z / 12, 3) * 16) / 11;
          const q = b - Math.floor(b);
          return shade(q < 0.14 ? '#99978d' : q < 0.4 ? '#b4b2a8' : q < 0.72 ? '#cbc9bf' : '#bfbdb2', 0.92 + n * 0.14);
        },
      });
      pool(s, 'r', Z, 0, (k, l) => {
        const e = Math.abs(l - mid(k)) + (vn(k / 3, l / 3, 3) - 0.5) * 2;
        return e < 6 ? wat(vn(k / 3, l / 1.5, 6) > 0.8 ? '#d3ebe8' : e > 4.6 ? '#a9d3cc' : '#6fb7b8', k, l, f) : null;
      });
      for (let k = 0; k < 22; k++) {
        const i = 2 + (h2(k, 7) % 124);
        const j = mid(i) + (k % 2 ? 7 : -7) + (k % 3) - 1;
        const q = s.q(i, j);
        L.add(i + j, () => boulder(ctx, q.x, q.y, 3 + (k % 4), '#cbc9c0'));
      }
      // Cimu Bridge in vermilion, with white marble pylons
      L.add(96, () => {
        for (let t = 0; t <= 1; t += 0.008) {
          const q = s.q(40 + t * 3, 38 + t * 26, 22 + Math.sin(t * Math.PI) * 5);
          px(ctx, q.x - 3, q.y, 6, 1, '#6d6a66');
          px(ctx, q.x - 3, q.y + 1, 6, 2, '#a5382c');
          const up = 3 + Math.abs(Math.cos(t * Math.PI)) * 9;
          px(ctx, q.x + 2, q.y - 3, 1, 3, Math.round(t * 125) % 4 ? '#d2513f' : '#f0ece2');
          if (Math.round(t * 125) % 10 === 0) px(ctx, q.x + 2, q.y - up, 0.5, up, '#e8e4da');
          px(ctx, q.x + 2, q.y - up, 1, 1, '#d2513f');
        }
        for (const t of [0, 1]) block(s, 39 + t * 3, 37 + t * 26, 14, 5, 2.4, 22, (u, z) => ashlar('#ece9e0', 2, 3, 2)(u, z), '#f8f6f0');
      });
      // Eternal Spring Shrine on its ledge, the spring gushing out beneath it
      L.add(126, () => {
        const q = s.q(90, 45, 40);
        waterfall(ctx, q.x - 4, q.y, 7, 40, f);
        block(s, 78, 33, 45, 20, 11, 2, () => '#b9b4a6', '#cfcabc');
        hall(s, 80, 34, 47, 6, 7, 6, '#ece4d0', '#c08a3a', 5, 2, '#a02a1c', '#b03c2c');
        hall(s, 87, 34, 47, 9, 8, 8, '#ece4d0', '#c08a3a', 7, 3, '#a02a1c', '#b03c2c');
      });
      for (let k = 0; k < 44; k++) {
        const i = 2 + (h2(k, 17) % 124);
        const j = k < 24 ? 66 + (h2(k, 18) % 17) : 4 + (h2(k, 18) % 14);
        const q = s.q(i, j, Z(i, j));
        L.add(i + j, () => tree(ctx, q.x, q.y + 1, 4 + (k % 4), pick(GREENS, k)));
      }
      crowd(s, 20, 74, 60, 8, 5, 42, undefined, undefined, Z);
      return;
    }
    // Drakensberg Amphitheatre: a wall of basalt with the Tugela Falls, over green grassland
    const wall = crags((x) => {
      const mid = 128 + Math.abs(x - 10) * 0.86 + 5 * Math.sin(x / 9);
      const ends = x > 62 ? (x > 74 ? 168 - (x - 74) * 1.9 : mid - 26 * ramp(x, 62, 68)) : x < -44 ? 148 - (-44 - x) * 2.2 : mid;
      return Math.max(0, Math.min(mid, ends));
    }, 27, 7, 0.34, 0.9);
    const basalt = rocky({ rock: '#7d6b5d', strata: 2 });
    const Z = field(s, 'g', {
      con: 0.52,
      H: (i, j) => {
        const lo = wall(i, j);
        // sheer above, a grassy apron below
        const h = lo > 34 ? 34 + (lo - 34) * 1 : lo;
        const m = Math.min(i, j) - 5 * Math.exp(-Math.abs(i - j) / 9);
        return m < 9 ? h * (1 + 0.3 * ramp(9 - m, 0, 5)) : h * 0.62 + 3 * vn(i / 9, j / 9, 3);
      },
      col: (i, j, z, sl, top) => {
        const n = vn(i / 2.2, j / 2.2 + z / 13, 4);
        if (top < 5) return turf(fbm(i / 9, j / 9, 2) > 0.5 ? '#8fae54' : '#7a9f4a', i | 0, j | 0);
        if (z < 44 + (n - 0.5) * 34 || (sl < 1.1 && top - z < 3)) return shade(n > 0.7 ? '#8fa656' : '#6b8c44', 0.82 + vn(i * 1.3, j * 1.3 - z / 4, 6) * 0.34);
        // broken grass ledges between the lava flows, water stains down the basalt
        const p = vn(i / 6 + z / 19, j / 6 - z / 27, 3);
        if (p > 0.72 && n > 0.5) return shade('#7f8a58', 0.8 + n * 0.3);
        const v = fbm((i - j) / 2.6 + p * 3, z / 17, 8, 2);
        return shade(basalt(i, j, z, sl, top) ?? '#7d6b5d', 0.76 + v * 0.42);
      },
    });
    const fx = s.q(24, 5);
    const zt = Z(20, 2);
    // the Tugela Falls: a thread of water dropping in five leaps
    let y = fx.y - zt - 2;
    let x = fx.x;
    for (let k = 0; k < 5; k++) {
      const h = [40, 28, 22, 18, 14][k];
      waterfall(ctx, Math.round(x), y, 2, h, f + k);
      y += h + 1;
      x += 2.5;
    }
    cells(s, 0, 24, SA, 60, (k, l) => {
      const e = Math.abs(k - 40 - (l - 30) * 0.8 - Math.sin(l / 6) * 3);
      return e < 1.7 ? wat('#6aa2b6', k, l, f) : e < 2.6 ? nz('#a9a588', k, l) : null;
    });
    cells(s, 0, 60, SA, 20, (k, l) => (Math.abs(l - 71 - Math.sin(k / 14) * 4) < 1 ? nz('#c9b283', k, l) : null));
    for (let k = 0; k < 40; k++) {
      const i = 2 + (h2(k, 171) % 124);
      const j = 34 + (h2(k, 172) % 48);
      if (i < 32 || Math.abs(k * 0 + i - 40 - (j - 30) * 0.8) < 5) continue;
      const q = s.q(i, j, Z(i, j));
      L.add(i + j, () => (k % 4 === 0 ? boulder(ctx, q.x, q.y, 3 + (k % 3), '#8d8072') : k % 4 === 1 ? tree(ctx, q.x, q.y, 5, '#6c8c44') : bush(ctx, q.x, q.y, 3 + (k % 2), '#7f9a4c')));
    }
    for (let k = 0; k < 6; k++) {
      const i = 20 + k * 16;
      const j = 71 + Math.sin(i / 14) * 4;
      const q = s.q(i, j);
      L.add(i + j, () => {
        person(ctx, q.x, q.y, pick(['#c8503f', '#3f7fb0', '#d08a2e'], k), pick(SKIN, k));
        px(ctx, q.x - 2, q.y - 6, 1.5, 3, pick(['#4a5a3a', '#7a4a3a'], k));
      });
    }
  }, 2, 2);
}
