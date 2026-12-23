/** Dry rock places: Cappadocia, canyons, slot canyon, rainbow hills, basalt columns, salt flat, chocolate hills. */
import { FINE, h2, px } from '../raster';
import { R, ell, type LandmarkSprite, type Params } from '../landmarkProps';
import { bush, folk, layer, on, roll, sandMat, scatter, scene, tree, palm, walkers } from '../lm3/nature';
import { clamp, crest, fbm, groundMat, inset, len2, massif, memo, mix, ramp, ridged, rockMat, smooth, towers, vn, type Mat, type Ramp } from './nature-terrain';

type Four = [number, number, number, number];

/** Göreme: tuff cones under dark basalt caps, hollowed into homes, below a honeycombed castle rock. */
export function cappadocia(_p: Params): LandmarkSprite {
  const A = 84;
  const list: Four[] = [[14, 44, 7, 74], [30, 38, 6, 62], [44, 30, 7, 84], [62, 26, 6, 66], [74, 14, 6, 58], [24, 60, 6, 56], [42, 52, 5.5, 60], [58, 46, 6.5, 70], [74, 40, 5, 48], [10, 70, 4.5, 36], [40, 71, 5, 40], [62, 66, 5, 46], [76, 62, 4, 32], [50, 62, 3, 24], [18, 30, 4.5, 50], [34, 22, 5, 64]];
  const cone = (n: number, i: number, j: number) => {
    const [ci, cj, r] = list[n];
    const a = Math.atan2(j - cj, i - ci);
    return len2(i - ci, j - cj) / (r * (1 + 0.1 * Math.sin(a * 5 + n) + fbm(i * 0.2, j * 0.2 + n, 2) * 0.14));
  };
  const cones = (i: number, j: number) => {
    let v = 0;
    for (let n = 0; n < list.length; n++) {
      if (Math.abs(i - list[n][0]) > 14 || Math.abs(j - list[n][1]) > 14) continue;
      const d = cone(n, i, j) / 1.35;
      if (d < 1) v = Math.max(v, list[n][3] * (1 - d) ** 0.62 * 1.02);
    }
    return v;
  };
  const castle = towers([[13, 12, 13, 128], [24, 7, 8, 96], [5, 24, 8, 84]], 1.7, 0.5, 8);
  const tuff = rockMat({ rock: '#dcc6a2', rock2: '#cfae88', band: 11, dip: 0.02, scree: '#e3d0ae', floor: '#cdb486', floorTop: 5 });
  const pink = ramp('#d6a888');
  const cap = rockMat({ rock: '#7d675a', rock2: '#665248', band: 0, scree: '#8f7768' });
  return scene(A, A, {
    h: (i, j) => Math.max(castle(i, j), cones(i, j), 11 * ridged(i * 0.05, j * 0.05, 3) * inset(i, j, A, A, 10)) + 1,
    sharp: true, rough: 4, soft: 1.15,
    slab: (i, j) => {
      for (let n = 0; n < list.length; n++) {
        const [ci, cj, r, h] = list[n];
        if (n % 5 === 4) continue; // some have already lost theirs
        const R0 = r * 0.5 + 0.7;
        const d = len2(i - ci + 0.3, j - cj) / (R0 * (1 + fbm(i * 0.35, j * 0.35, 2) * 0.3));
        if (d < 1) return [h * 0.8 + d * d * 4, h * 0.8 + 9 + (h2(n, 5) % 4) + 5 * (1 - d * d)];
      }
      return null;
    },
    mat: (q) => {
      if (q.z > 24 && q.z < 40 && vn(q.i * 0.1, q.j * 0.1) > 0.5) return pink;
      return tuff(q);
    },
    slabMat: cap,
  }, (s) => {
    const { ctx } = s;
    const L = layer();
    const hole = (x: number, y: number, w: number, h: number) => {
      px(ctx, x - w / 2, y - h, w, h, '#4a3626');
      px(ctx, x - w / 2 + FINE, y - h - FINE, w - 1, FINE, '#5a4430');
      px(ctx, x + w / 2, y - h, FINE, h, '#f0dfc0');
    };
    list.forEach(([ci, cj, r, h], n) => {
      if (h < 34) return;
      for (let k = 0; k < 4; k++) {
        // doors at the foot, windows and pigeon holes above
        const z = [4, h * 0.3, h * 0.45, h * 0.22][k];
        const w = r * 1.35 * (1 - (z / h) ** 1.6);
        const a = [0.7, 0.95, 0.5, 0.35][k] + (n % 3) * 0.1;
        const q = s.q(ci + Math.cos(a) * w, cj + Math.sin(a) * w, z);
        if ((h2(n, k, 8) % 4 || k === 0) && s.land.seen(ci + Math.cos(a) * w, cj + Math.sin(a) * w)) L.add(ci + cj + r, () => hole(q.x, q.y, k ? 1.5 : 2.5, k ? 2 : 4.5));
      }
    });
    for (let k = 0; k < 60; k++) {
      const i = 2 + (h2(k, 61) % 60) / 2;
      const j = 2 + (h2(k, 62) % 60) / 2;
      const z = s.land.at(i, j);
      if (z > 26 && z < 112 && s.land.slope(i, j) > 5 && s.land.seen(i, j)) on(s, L, i, j, (x, y) => hole(x, y, 1.5, 2 + (k % 2)));
    }
    scatter(s, L, 90, 5, (_i, _j, z, sl) => z < 9 && sl < 3, (x, y, k) => (k % 5 === 0 ? tree(ctx, x, y, 4, '#7f8f4c') : bush(ctx, x, y, 2, k % 2 ? '#8f9458' : '#a59c62')));
    walkers(s, L, 9, 4, 20, 40, 60, 42);
    L.run();
  });
}

/** Stepped walls of a canyon cut by a river, drawn from its strata. */
export function canyon(p: Params): LandmarkSprite {
  const A = 128;
  const B0 = 80;
  if (p.k === 'horseshoeBend') {
    // the Colorado turning right round its butte
    const ring = (i: number, j: number) => { const n = len2((i - 66) / 1.45, (j - 42) / 0.92); return Math.abs(n - 24) + fbm(i * 0.09, j * 0.09, 3) * 4 - 6.5; };
    const neck = (i: number, j: number) => Math.abs(i - 66) - 17 + fbm(i * 0.1, j * 0.1, 2) * 5;
    const rock = rockMat({ rock: '#c4714a', rock2: '#a8573a', band: 9, dip: 0.02, scree: '#d08a60' });
    const top = [ramp('#d89a70'), ramp('#cc8a60'), ramp('#e0a87e')];
    return scene(A, B0, {
      h: (i, j) => {
        const d = Math.max(ring(i, j), 0) || ring(i, j);
        const ends = j < 22 && neck(i, j) < 0 ? -neck(i, j) : d;
        const inner = len2((i - 66) / 1.45, (j - 42) / 0.92) < 24 || (j < 22 && neck(i, j) < 0);
        if (ends < 0) return -8;
        const H = inner ? 84 : mix(92, 12, smooth(44, 62, j + Math.max(0, 14 - i) * -0.6));
        return Math.min(H, H * 0.34 * smooth(0, 5, ends) + H * 0.66 * smooth(4, 7, ends)) + 0.5 + (ends > 7 ? roll(i, j, 5) : 0);
      },
      sharp: true, rough: 6, soft: 1.1, water: { shallow: '#5fa08a', deep: '#1f6a66', d: 8, mirror: 0.35, glint: 0.4 },
      mat: (q) => (q.st < 0.4 && q.z > 10 ? top[q.n > 0.6 ? 2 : q.n < 0.4 ? 1 : 0] : rock(q)),
    }, (s) => {
      const L = layer();
      scatter(s, L, 70, 3, (_i, _j, z, sl) => z > 8 && sl < 3, (x, y) => bush(s.ctx, x, y, 2, '#8a8a50'));
      walkers(s, L, 9, 5, 30, 66, 70, 12);
      L.run();
    });
  }
  const ch = p.k === 'charyn';
  // side canyons bite back from the river in branching gullies
  const river = (i: number) => 58 + Math.sin(i / 15) * 6;
  const dist = (i: number, j: number) => {
    const w = fbm(i * 0.05, j * 0.05, 3) * 12;
    const g = ridged(i * (ch ? 0.075 : 0.05) + 2, j * 0.045, 3);
    return river(i) - j + w - (g - 0.35) * (ch ? 30 : 26);
  };
  // ledge and cliff in turn: hard beds stand, soft ones slope
  const beds: [number, number][] = ch ? [[4, 0], [10, 26], [16, 34], [18, 70], [25, 80], [27, 104], [40, 112]] : [[4, 0], [12, 20], [14, 46], [22, 58], [24, 84], [32, 96], [34, 124], [44, 134], [46, 162], [90, 168]];
  const wall = (d: number) => {
    if (d <= beds[0][0]) return 0;
    for (let k = 1; k < beds.length; k++) if (d < beds[k][0]) return mix(beds[k - 1][1], beds[k][1], (d - beds[k - 1][0]) / (beds[k][0] - beds[k - 1][0]));
    return beds[beds.length - 1][1];
  };
  const near = (i: number, j: number) => wall((j - river(i) - 2 + fbm(i * 0.1, j * 0.1, 3) * 6) * 0.9) * 0.4 * smooth(0, 10, B0 - j);
  const cols = (ch ? ['#a8522f', '#c46a3c', '#b85c34', '#d68a52', '#c87444', '#e0a068', '#cc8450'] : ['#6f4a40', '#94563e', '#b0664a', '#9c5038', '#c67c54', '#b05e40', '#d9a478', '#c08a64', '#e2c49c', '#d6b48a']).map(ramp);
  const step = ch ? 15 : 17;
  const scrub = ramp(ch ? '#a5925c' : '#9a9464');
  const bank = ramp('#7f8f52');
  const mat: Mat = (q) => {
    if (q.z < 4) return bank;
    if (q.st < 0.36 && q.m > 0.62 && q.n > 0.42) return scrub;
    const z = q.z + (q.n - 0.5) * 5;
    if (vn((q.i - q.j) * 0.9, q.z * 0.05) > 0.72) q.t -= 1.4;
    const e = (z / 4.5) % 1;
    if (e < 0.2 && q.st > 0.4) q.t -= 1.2;
    if (q.st < 0.4) q.t += 0.6;
    return cols[clamp(Math.floor(z / step), 0, cols.length - 1)];
  };
  return scene(A, B0, {
    h: (i, j) => {
      const d = dist(i, j);
      const v = Math.max(wall(d) * smooth(-2, 12, A - i), near(i, j));
      const r = Math.abs(j - river(i)) - 3.4;
      return v > 2 ? v : r < 0 ? -4 : 1.5;
    },
    sharp: true, rough: ch ? 14 : 8, soft: 1.25, tall: ch ? 1.05 : 0.95, water: { shallow: ch ? '#8fb0a0' : '#6fa08a', deep: ch ? '#4f8a88' : '#2f7068', d: 5, mirror: 0.2, glint: 0.6 }, mat,
  }, (s) => {
    const L = layer();
    scatter(s, L, 120, 6, (_i, _j, z, sl) => (z < 5 && z > 0.5) || (z > 40 && sl < 2), (x, y, k) => (ch && k % 3 === 0 ? tree(s.ctx, x, y, 4, '#7f9a4c') : bush(s.ctx, x, y, 2, k % 2 ? '#7a8450' : '#8f8f58')));
    walkers(s, L, 5, 8, 10, 66, 100, 12);
    L.run();
  });
}

/** Antelope: water-carved walls folding over each other, one shaft of light on the sand. */
export function slotCanyon(_p: Params): LandmarkSprite {
  const A = 128;
  const wall = (i: number) => 27 + Math.sin(i / 8) * 5 + Math.sin(i / 19 + 1) * 5;
  const nearW = (i: number) => 49 + Math.sin(i / 8 + 0.7) * 4 + Math.sin(i / 21) * 3;
  const H = 128;
  const c = ['#7a3040', '#a83f34', '#d0603a', '#ec8a4a', '#f6b064', '#c85238', '#8f3a44'].map(ramp);
  const swirl: Mat = (q) => {
    // bedding sweeping up and down the walls like flowing water
    const u = q.i - q.j * 0.4;
    const f = q.z * 0.075 + Math.sin(u * 0.13 + q.z * 0.02) * 1.6 + fbm(u * 0.05, q.z * 0.012, 2) * 3;
    const e = ((f * 3) % 1 + 1) % 1;
    q.t += e < 0.2 ? -1.3 : e > 0.82 ? 1 : 0;
    const g = clamp(q.z / H);
    const k = g * 4.2 + Math.sin(f) * 1 + 0.2;
    return c[clamp(Math.floor(k), 0, 4)];
  };
  const top = groundMat('#d08a5c', '#c67c50', '#dc9a6c');
  const sand = sandMat('#e0905c', 0.6);
  const hNear = (i: number) => 16 + 86 * (smooth(30, 14, i) + smooth(100, 116, i));
  return scene(A, 70, {
    h: (i, j) => {
      const a = wall(i) - j;
      if (a > 0) return a > 9 ? H + roll(i, j, 5) : 26 * (a / 9) ** 1.6;
      const b = j - nearW(i);
      if (b > 0) return Math.min(hNear(i), b * 60) * smooth(0, 3, 70 - j) + roll(i, j, 3);
      return 1;
    },
    slab: (i, j) => {
      // the upper wall leans out over the lower one
      const a = wall(i) - j;
      const lean = 4.5 + Math.sin(i / 11) * 3.5;
      if (a > 10.5 || a < -lean) return null;
      const t = (a + lean) / (9 + lean);
      const lo = a > 9 ? 0 : a > 0 ? 26 + 58 * (1 - (a / 9)) ** 0.8 : 84 + 26 * (1 - clamp(t)) ** 0.7;
      return [Math.min(lo, H - 6), H + roll(i, j, 5) - 6 * smooth(0.4, 0, t)];
    },
    sharp: true, rough: 4, soft: 1.2, shadow: 0.35,
    mat: (q) => (q.z < 3 ? sand(q) : q.st < 0.35 && q.z > 90 ? top(q) : swirl(q)), slabMat: (q) => (q.st < 0.4 && q.z > H - 4 ? top(q) : swirl(q)),
  }, (s) => {
    const { ctx, f } = s;
    const L = layer();
    const g = s.q(62, 42, 1);
    L.add(110, () => {
      for (let y = 0; y < 118; y += FINE) {
        const w = 4 + y * 0.05;
        for (let u = -w; u < w; u += FINE) {
          const v = vn(u * 0.7 + f * 2, y * 0.05 + f) * (1 - Math.abs(u) / w);
          if (v > 0.12) px(ctx, g.x + 14 - y * 0.12 + u, g.y - 118 + y, FINE, FINE, `rgba(255,232,180,${(v * 0.62).toFixed(2)})`);
        }
      }
      ell(ctx, g.x, g.y, 9, 4, 'rgba(255,240,196,0.75)');
      for (let k = 0; k < 16; k++) px(ctx, g.x + 6 - (h2(k, f) % 18), g.y - (h2(f, k) % 80), FINE, FINE, '#fff4d0');
    });
    on(s, L, 74, 42, (x, y) => folk(ctx, x, y, 1));
    on(s, L, 48, 45, (x, y) => folk(ctx, x, y, 4));
    on(s, L, 40, 40, (x, y) => folk(ctx, x, y, 2));
    L.run();
  }, 2, 2);
}

/** Danxia's folded stripes, or the single striped ridge of Vinicunca. */
export function rainbowHills(p: Params): LandmarkSprite {
  const A = 128;
  const B0 = 76;
  const vini = p.k === 'vinicunca';
  const cols = (vini ? ['#a8483c', '#c98a4e', '#d9b45c', '#7f9a78', '#b86a60', '#e0c8a0', '#8f5a58', '#c0583f'] : ['#b25a40', '#cf9560', '#dcc49c', '#bd6d48', '#a39a94', '#c98256', '#a34c3c', '#dcb478', '#b86046', '#d2bea2']).map(ramp);
  const stripes = (v: number): Ramp => cols[((Math.floor(v) % cols.length) + cols.length) % cols.length];
  if (vini) {
    const main = memo(A, B0, (i: number, j: number) => crest(i + fbm(i * 0.08, j * 0.08, 2) * 5, j + fbm(i * 0.08 + 9, j * 0.08, 2) * 5, [[4, 66, 70], [22, 48, 104], [46, 28, 142], [58, 16, 160], [70, 4, 120]], 3.7) * inset(i, j, A, B0, 14));
    const back = memo(A, B0, massif(A, B0, [[[74, 0, 110], [92, 0, 170], [112, 0, 130]], [[92, 0, 170], [98, 14, 70]], [[0, 22, 96], [6, 4, 120], [26, 0, 104]]], 6, { amp: 0.4, freq: 0.12, hollow: 0.6 }));
    const ice = rockMat({ rock: '#6f6464', band: 0, snow: 84, cling: 0.5, scree: '#8f7f78' });
    const grass = groundMat('#a89a5c', '#96894f', '#b5a86c');
    return scene(A, B0, {
      h: (i, j) => Math.max(main(i, j), back(i, j), 0.5 + roll(i, j, 3)), erode: 0.6, rough: 5, soft: 1.5, tall: 0.92,
      mat: (q) => {
        if (q.z > 9 && back(q.i, q.j) > main(q.i, q.j) + 2) return ice(q);
        if (q.z < 9 + q.n * 10) return grass(q);
        if (q.m > 0.86) q.t -= 1;
        return stripes((q.i * 0.62 + q.j * 0.42 + fbm(q.i * 0.07, q.j * 0.07, 2) * 4 + (q.m - 0.5) * 0.9 + q.z * 0.03) / 2.9);
      },
    }, (s) => {
      const L = layer();
      walkers(s, L, 12, 5, 6, 40, 70, 30);
      for (const [i, j] of [[84, 58], [94, 62], [104, 54]]) on(s, L, i, j, (x, y) => {
        // alpacas waiting at the foot
        px(s.ctx, x - 3, y - 4, 5, 2.5, '#efe8da');
        px(s.ctx, x + 1.5, y - 7, 1, 3.5, '#fbf6ea');
        px(s.ctx, x + 1.5, y - 7.5, 2, 1, '#fbf6ea');
        for (const d of [-2.5, -1, 0.5, 1.5]) px(s.ctx, x + d, y - 1.5, FINE, 1.5, '#b8a88c');
      });
      L.run();
    });
  }
  // spurs running down toward the viewer, each a pile of tilted beds
  const h = (i: number, j: number) => {
    const w = fbm(i * 0.03, j * 0.03, 2) * 14;
    const r = Math.abs((((i * 0.9 - j * 0.35 + w) / 27) % 1 + 1) % 1 - 0.5) * 2;
    const H = mix(96, 24, smooth(4, 66, j)) * (0.72 + 0.5 * vn(i * 0.04, 3));
    return H * (0.3 + 0.7 * Math.sin((r * Math.PI) / 2) ** 1.4) * inset(i, j, A, B0, 9);
  };
  return scene(A, B0, {
    h: (i, j) => h(i, j) + 1, erode: 1.1, rough: 3, soft: 1.5,
    mat: (q) => {
      if (q.z < 2.5) return cols[1];
      if (q.m > 0.86) q.t -= 1;
      const v = (q.z * 0.8 + q.i * 0.42 - q.j * 0.12 + fbm(q.i * 0.05, q.j * 0.05, 2) * 9 + (q.m - 0.5) * 1.2) / 3.1;
      const e = v - Math.floor(v);
      if (e < 0.12) q.t -= 0.8;
      return stripes(v);
    },
  }, (s) => {
    const L = layer();
    L.add(160, () => {
      // boardwalk with its viewing deck
      for (let n = 0; n < 60; n += 0.5) {
        const q = s.g(40 + n, 69 + Math.sin(n / 9) * 2, 3);
        px(s.ctx, q.x - 2, q.y, 4.5, 1, n % 1 ? '#a88660' : '#7d6248');
        if (n % 2 === 0) px(s.ctx, q.x + 2, q.y - 3, FINE, 3, '#6a5240');
        if (n % 9 === 0) folk(s.ctx, q.x, q.y, R(n));
      }
    });
    L.run();
  });
}

/** Giant's Causeway: thousands of basalt columns stepping down into the surf. */
export function hexColumns(_p: Params): LandmarkSprite {
  const A = 90;
  const B0 = 70;
  const S3 = 3.5; // spacing of the columns
  const cell = (i: number, j: number): [number, number, number, number] => {
    let d1 = 1e9;
    let d2 = 1e9;
    let ci = 0;
    let cj = 0;
    const r0 = Math.round(j / (S3 * 0.866));
    for (let r = r0 - 1; r <= r0 + 1; r++) {
      const off = r & 1 ? S3 / 2 : 0;
      const k0 = Math.round((i - off) / S3);
      for (let k = k0 - 1; k <= k0 + 1; k++) {
        const x = k * S3 + off + ((h2(k + 90, r + 90, 1) % 100) / 100 - 0.5) * 0.7;
        const y = r * S3 * 0.866 + ((h2(k + 90, r + 90, 2) % 100) / 100 - 0.5) * 0.7;
        const d = len2(i - x, j - y);
        if (d < d1) { d2 = d1; d1 = d; ci = x; cj = y; } else if (d < d2) d2 = d;
      }
    }
    return [ci, cj, d2 - d1, h2(R(ci * 4) + 99, R(cj * 4) + 99, 7) % 100];
  };
  const level = (i: number, j: number) => {
    // a tongue of columns running out to sea from the cliff foot, the "organ" standing behind
    const spine = Math.abs(j - 28 - (i - 20) * 0.32) + fbm(i * 0.08, j * 0.08, 2) * 7;
    const t = 34 * smooth(26, 4, spine) * smooth(88, 30, i) + 3 * smooth(34, 20, spine) * smooth(92, 60, i);
    const organ = i + j * 0.9 < 34 + fbm(i * 0.1, j * 0.1, 2) * 8 ? 92 - (i + j) * 0.5 : 0;
    return Math.max(t, organ) - 5 * smooth(20, 34, spine) - 3.5 * smooth(66, 90, i);
  };
  const c = ['#6f6a64', '#7d766c', '#5f5b58', '#8a8172'].map(ramp);
  const lichen = ramp('#a59868');
  const wet = ramp('#3d3c40');
  const turf = groundMat('#6f9a48', '#5f8a40', '#7fa856');
  return scene(A, B0, {
    h: (i, j) => {
      const [ci, cj, , r] = cell(i, j);
      const v = level(ci, cj);
      return v < -0.5 ? v * 1.2 : v + (r / 100) * (v > 40 ? 2.5 : 5);
    },
    sharp: true, soft: 0.8, shadow: 0.6, water: { shallow: '#5f9c9c', deep: '#1f536c', d: 7, surf: 1, mirror: 0.1, glint: 0.8 },
    mat: (q) => {
      const [, , e, r] = cell(q.i, q.j);
      if (q.z < 5) { if (e < 0.25) q.t -= 1.5; return wet; }
      if (q.st > 0.5) {
        // upright joints, broken across at uneven heights
        if ((q.z * 0.16 + r * 0.13) % 1 < 0.1) q.t -= 1.6;
        return c[r % 3];
      }
      if (q.z > 66) return turf(q);
      if (e < 0.32) q.t -= 3;
      else q.t += 0.8;
      return r % 9 === 0 ? lichen : c[r % 4];
    },
  }, (s) => {
    const L = layer();
    walkers(s, L, 7, 3, 24, 22, 40, 30);
    L.run();
  }, 2, 2);
}

/** Uyuni after rain: salt polygons, a film of water holding the sky, salt heaps and a jeep. */
export function saltFlat(_p: Params): LandmarkSprite {
  const A = 80;
  const B0 = 60;
  const wet = (i: number, j: number) => vn(i * 0.045 + 2, j * 0.06 + 5) - 0.5 + (j - 26) * 0.004 - 0.04;
  const far = massif(A, B0, [[[0, 22, 5], [2, 8, 13], [8, 1, 23], [20, 0, 14], [38, 0, 10], [62, 0, 5]]], 2.6, { amp: 0.4, freq: 0.12, hollow: 0.7 });
  // raked into cones to dry
  const heaps = (i: number, j: number) => {
    let v = 0;
    for (const [ci, cj] of [[16, 40], [26, 44], [36, 48], [14, 50], [24, 54]]) v = Math.max(v, 9 * (1 - len2(i - ci, j - cj) / (3.6 + vn(i, j) * 0.6)));
    return v;
  };
  const salt = [ramp('#e9e9e8'), ramp('#dfe3e7'), ramp('#f1f0ec')];
  const seam = ramp('#aebccb');
  const crust = ramp('#ffffff');
  const rock = rockMat({ rock: '#9a7468', rock2: '#84605a', band: 6, dip: 0.2, snow: 20, scree: '#b08c7c' });
  const joint = memo(A, B0, (i: number, j: number) => {
    // cracked into five- and six-sided plates
    let a = 1e9;
    let b = 1e9;
    const c0 = Math.floor(i / 9);
    const r0 = Math.floor(j / 9);
    for (let c = c0 - 1; c <= c0 + 1; c++) for (let r = r0 - 1; r <= r0 + 1; r++) {
      const d = len2(i - (c + (h2(c + 9, r + 9, 1) % 100) / 100) * 9, j - (r + (h2(c + 9, r + 9, 2) % 100) / 100) * 9);
      if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    return b - a;
  });
  return scene(A, B0, {
    h: (i, j) => { const f = far(i, j); const g = heaps(i, j); return f > 1.5 ? f : g > 0 ? g + 1 : wet(i, j) > 0 ? -1 - wet(i, j) * 14 : 1 + (joint(i, j) < 0.8 ? 1.2 : 0); },
    sharp: true, rough: 4, soft: 1.2, water: { shallow: '#d3e6f2', deep: '#8fbfe0', d: 5, mirror: 0.6, glint: 0.25 },
    bed: (i, j, d) => (d < 4 && joint(i, j) < 0.8 ? '#f4f8fb' : null),
    mat: (q) => {
      if (far(q.i, q.j) > 1.5) return rock(q);
      if (q.z < 3) { const e = joint(q.i, q.j); if (e < 0.8) { q.t += 2; return crust; } if (e < 1.7) return seam; }
      return salt[q.n > 0.6 ? 2 : q.n < 0.4 ? 1 : 0];
    },
  }, (s) => {
    const { ctx } = s;
    const L = layer();
    const j0 = s.q(56, 34);
    const jeep = (y: number, up: 1 | -1, a: number) => {
      ctx.globalAlpha = a;
      const r = (x: number, v: number, w: number, h: number, c: string) => px(ctx, j0.x + x, up > 0 ? y - v - h : y + v, w, h, c);
      r(-10, 2, 20, 4, '#b8402f');
      r(-10, 5, 20, 1, '#dc6a50');
      r(-7, 6, 12, 4, '#3f5562');
      r(-7, 9.5, 12, 1, '#e4ddd0');
      for (const d of [-7, -1.5, 4.5]) r(d, 6, 1, 4, '#c8503c');
      r(-6, 10.5, 10, 1.5, '#5f4a3a');
      r(9, 3.5, 1.5, 1, '#fff2c0');
      for (const d of [-7.5, 4]) { r(d, 0, 4, 4, '#22242a'); r(d + 1.5, 1.5, 1, 1, '#a8adb2'); }
      ctx.globalAlpha = 1;
    };
    jeep(j0.y + FINE, -1, 0.42);
    L.add(92, () => jeep(j0.y, 1, 1));
    for (const [i, j, k] of [[64, 42, 1], [68, 40, 3], [46, 38, 4]]) {
      const q = s.q(i, j);
      ctx.globalAlpha = 0.35;
      px(ctx, q.x - 1, q.y + FINE, 2, 5, '#4a5a6c');
      ctx.globalAlpha = 1;
      L.add(i + j, () => folk(ctx, q.x, q.y, k));
    }
    L.run();
  });
}

/** Bohol: a crowd of even limestone domes, their grass burnt brown by the dry season. */
export function hills(_p: Params): LandmarkSprite {
  const A = 128;
  const B0 = 76;
  const list: Four[] = [];
  for (let k = 0; k < 40; k++) {
    const i = 4 + (k % 8) * 16 + ((k >> 3) % 2) * 8 + (h2(k, 21) % 6) - 3;
    const j = 5 + (k >> 3) * 15 + (h2(k, 22) % 6) - 3;
    const r = 7.5 + (h2(k, 23) % 40) / 10;
    if (i < 124 && j < 72) list.push([i, j, r, r * mix(3.7, 2.5, j / 76)]);
  }
  const dome = (i: number, j: number) => {
    let v = 0;
    for (const [ci, cj, r, h] of list) {
      const d = len2(i - ci, j - cj) / r;
      if (d < 1.15) v = Math.max(v, h * (0.5 + 0.5 * Math.cos(Math.min(1, d / 1.15) * Math.PI)) ** 0.8);
    }
    return v * smooth(0, 7, B0 - j) * smooth(0, 7, A - i);
  };
  const brown = [ramp('#a07a4c'), ramp('#8f6c42'), ramp('#b38c58'), ramp('#8f8a4c')];
  const wood = groundMat('#4a7a38', '#3f6c32', '#588a42');
  const paddy = ramp('#8fb858');
  return scene(A, B0, {
    h: (i, j) => dome(i, j) + 1, sharp: true, rough: 1.5, soft: 1.2,
    mat: (q) => {
      if (q.z < 6 + (q.n - 0.5) * 9) return q.z < 2.5 && vn(q.i * 0.08, q.j * 0.08) > 0.62 ? paddy : wood(q);
      const v = vn((q.i - q.j) * 0.7, q.z * 0.06);
      if (v > 0.66) q.t -= 1;
      if (q.m > 0.9) q.t += 1;
      return brown[v < 0.25 ? 3 : q.n > 0.6 ? 2 : q.n < 0.42 ? 1 : 0];
    },
  }, (s) => {
    const L = layer();
    scatter(s, L, 620, 4, (_i, _j, z) => z < 9, (x, y, k) => (k % 11 === 0 ? palm(s.ctx, x, y, 14, 3) : tree(s.ctx, x, y, 3 + (k % 3), ['#3f7a34', '#558f40', '#30642c'][k % 3])));
    L.run();
  });
}
