/** Opera houses, museums and other landmark buildings with sculpted, curved or lattice forms. */
import { P, type LandmarkSprite, type Params } from '../landmarkProps';
import { h2, px } from '../raster';
import { bush, curtain, flare, pool } from './modern-towers';
import { ZS, along, ashlar, cloudy, hx, meshProp, mirror, mix, mul, worn, type Mat, type MatO, type Mesh, type Paint, type V3 } from './modern-mesh';

const TAU = Math.PI * 2;
const fl = Math.floor;
type Pt = [number, number];
const paving = (c = '#cfc7b8'): Paint => ashlar(c, 3, 3, 0.05, 0.9);
/** Round-headed opening centred on 0: half width w (steps), sill zb, spring line zs. */
const inArc = (u: number, z: number, w: number, zb: number, zs: number) => Math.abs(u) < w && z > zb && (z < zs || (u / w) ** 2 + ((z - zs) / (w * ZS)) ** 2 < 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------------------------------------------------------------- Sydney and Oslo

/** Sydney Opera House: nested tiled shells, each two spherical triangles meeting at a ridge. */
function sydney(): LandmarkSprite {
  const cream = hx('#f4f0e6');
  const tile: MatO = {
    spec: 0.12, fill: 0.4,
    c: (q) => {
      if (q.back) return 0xb7a78f;
      const rib = (q.v * 13) % 1;
      return rib < 0.13 ? 0xcfc4ae : (q.u * 16) % 1 < 0.12 ? mul(cream, 0.94) : (fl(q.u * 16) + fl(q.v * 13)) % 2 ? cream : mul(cream, 1.25);
    },
  };
  const glass: MatO = { spec: 0.3, c: (q) => ((q.u * 9) % 1 < 0.16 ? 0x6e5a45 : (q.v * 6) % 1 < 0.12 ? 0x8a7156 : mix(0x47382f, 0xd79a55, cloudy(q.u * 6, q.v * 5, 3) * 0.75)) };
  return meshProp(80, 56, (m) => {
    // podium of pink granite, stepping down to the broadwalk
    const granite = ashlar('#c59f86', 3.4, 4, 0.05, 0.86);
    m.box(0.5, 0.5, 0, 79, 55, 4, ashlar('#a98a76', 2, 4), paving('#d3b49c'));
    const strip = (z0: number, z1: number): Paint => (q) => (q.z > z0 && q.z < z1 && along(q) % 2.4 > 0.4 ? (h2(fl(along(q) / 2.4), 2) % 3 ? 0x4b4a4f : 0xe0a860) : granite(q));
    m.box(3, 3, 4, 73, 49, 9, strip(6.5, 11), paving('#d9bda6'), strip(6.5, 11));
    m.box(3, 5, 13, 64, 44, 5, granite, paving('#dcc2ac'));
    // the monumental steps at the landward end
    for (let k = 0; k < 9; k++) m.box(3 + k * 0.9, 51 - k * 0.1, 4 + k, 46 - k * 0.9, 1.2, 1, worn('#dcc2ac'));
    /**
     * One shell: feet at (i, jc ± w), apex h px up and `lean` steps in front of the feet, tail `len`
     * steps behind them. dir = 1 opens toward the harbour (+X).
     */
    const shell = (i: number, jc: number, z0: number, w: number, h: number, lean: number, len: number, dir: 1 | -1) => {
      const ridge = (v: number): V3 => {
        const a = v * Math.PI * 0.5;
        // a circular arc: steep at the tail, sweeping forward over the mouth
        return [i + dir * (-len + (len + lean) * (0.62 * v + 0.38 * v * v)), jc, z0 + h * Math.sin(a) ** 0.92];
      };
      for (const s of [-1, 1]) {
        const F: V3 = [i, jc + s * w, z0];
        m.surf(16, 22, (u, v) => {
          const r = ridge(v);
          const b = 4 * u * (1 - u);
          const swell = b * w * 0.3;
          return [lerp(F[0], r[0], u) - dir * swell * 0.25 * (1 - v), lerp(F[1], r[1], u) + s * swell, lerp(F[2], r[2], u) + swell * ZS * 0.62];
        }, tile);
      }
      // glass wall set back inside the mouth
      const A = ridge(1);
      m.surf(12, 14, (u, v) => {
        const x = u * 2 - 1;
        const top = 1 - Math.abs(x) ** 1.6;
        return [lerp(i, A[0], v * top * 0.8) - dir * 1.6 + dir * 1.8 * (1 - v) * top, jc + x * w * 0.97 * (1 - v * 0.05), z0 + v * top * h * 0.86];
      }, glass);
    };
    /** A hall: three shells open to the water, the last one turned to the city. */
    const hall = (jc: number, k: number, i0: number) => {
      const z = 18;
      shell(i0 + 9 * k, jc, z, 7.8 * k, 42 * k, 5 * k, 8 * k, -1);
      shell(i0 + 25 * k, jc, z, 10.2 * k, 78 * k, 13 * k, 16 * k, 1);
      shell(i0 + 38 * k, jc, z, 8.4 * k, 57 * k, 11 * k, 12 * k, 1);
      shell(i0 + 50 * k, jc, z - 1, 6.4 * k, 35 * k, 8.5 * k, 9 * k, 1);
    };
    hall(17, 1.06, 7);
    hall(38.5, 0.86, 13);
    // the restaurant's pair of small shells by the steps
    shell(9.5, 47, 13, 3.6, 22, 2.6, 5, 1);
    shell(6, 47, 13, 3, 14, 2, 4, -1);
  });
}

/** Oslo Opera: white marble roof you can walk on, rising out of the fjord round a glass foyer. */
function oslo(): LandmarkSprite {
  const base = hx('#eef0ee');
  const slabs: Paint = (q) => {
    const a = q.i * 0.36 + q.j * 0.1, b = q.j * 0.3 - q.i * 0.07;
    const n = h2(fl(a * 1.5), fl(b * 2), 3) % 9;
    return (a * 1.5) % 1 < 0.07 || (((b * 2) % 1) + 1) % 1 < 0.08 ? mul(base, 0.88) : n < 2 ? mul(base, 0.95) : n === 8 ? mul(base, 1.3) : base;
  };
  const marble: MatO = { fill: 0.35, c: slabs };
  const metal: MatO = { spec: 0.2, c: (q) => (q.nz > 0.7 ? 0xd7dcda : (fl(along(q) * 1.4) + fl(q.z / 3.5)) % 2 ? 0xc3ccca : along(q) % 0.72 < 0.2 ? 0x9eaaa8 : 0xb2bdbb) };
  const foyer: MatO = {
    spec: 0.3,
    c: (q) => {
      const u = along(q) % 2.6;
      if (u < 0.2 || q.z % 9 < 0.6) return 0xdbe6ea;
      // the wave wall of oak glows behind the glass
      const w = cloudy(q.i * 0.25 + q.j * 0.25, q.z / 13, 5);
      return q.z < 27 && w > 0.35 ? mix(0xb3743c, 0x86b2c6, 0.3) : mix(0x5f8fa8, 0xc7e0ea, w);
    },
  };
  return meshProp(90, 60, (m) => {
    // promenade sliding into the water
    m.face([[0.5, 59.5, 0], [89, 59.5, 0], [89, 36, 7], [16, 36, 7]], marble);
    m.face([[89, 59.5, 0], [89, 36, 7], [89, 36, 0]], '#c4c9c7');
    // the back block under the roof
    const R = 33;
    m.box(12, 3, 0, 76, 27, R - 3, (q) => (q.z % 8 < 1 ? 0x9da6a4 : along(q) % 3 < 0.3 ? 0xa7b0ae : 0xc9cfcd));
    m.box(60, 30, 0, 28, 6, R - 3, (q) => (q.z > 8 && q.z < 26 && along(q) % 2.4 > 0.5 ? 0x55707f : 0xd2d7d5));
    // long ramp on the left climbing from the water to the roof
    m.face([[0.5, 59.5, 0], [15, 48, 3.6], [24, 24, R], [10, 3, R]], marble);
    m.face([[0.5, 59.5, 0], [10, 3, R], [10, 3, 0]], '#c4c9c7');
    m.face([[15, 48, 3.6], [24, 24, R], [24, 30, 6]], '#ccd2d0');
    // glass foyer leaning out under the roof's sharp prow
    m.face([[24, 31, 5], [60, 37, 5], [60, 39, R], [24, 32.5, R]], foyer);
    m.face([[60, 37, 5], [60, 28, 5], [60, 28, R], [60, 39, R]], foyer);
    // the roof terrace
    m.face([[10, 3, R], [89, 3, R + 3], [89, 34, R + 1], [62, 43, R + 2], [22, 33, R], [18, 28, R]], marble);
    m.face([[22, 33, R], [62, 43, R + 2], [62, 43, R - 0.6], [22, 33, R - 2.6]], '#f7f8f7');
    m.face([[62, 43, R + 2], [89, 34, R + 1], [89, 34, R - 2], [62, 43, R - 0.6]], '#f7f8f7');
    m.face([[89, 3, R + 3], [89, 34, R + 1], [89, 34, R - 3], [89, 3, R - 3]], '#e3e7e5');
    // sloping skirt round the fly tower, then the metal-clad towers
    const s = [[30, 6], [76, 6], [76, 28], [30, 28]] as Pt[];
    const t = [[37, 8], [68, 8], [68, 24], [37, 24]] as Pt[];
    for (const k of [1, 2]) m.face([[...s[k], R + 1], [...s[k + 1], R + 1], [...t[k + 1], R + 11], [...t[k], R + 11]] as V3[], marble);
    m.face(t.map((q) => [q[0], q[1], R + 11] as V3), marble);
    m.box(41, 9, R + 11, 22, 13, 34, metal);
    m.box(56, 11, R + 11, 11, 12, 18, metal);
    m.box(43, 11, R + 45, 8, 6, 2.5, '#b9c2c0');
  });
}

// ---------------------------------------------------------------- Bilbao, Dubai, Reykjavik

/** Guggenheim Bilbao: titanium-clad volumes that lean, twist and flare round the atrium. */
function guggenheim(): LandmarkSprite {
  const ti: MatO = {
    spec: 0.35, fill: 0.15,
    c: (q) => {
      // shingles: every plate a slightly different grey, some catching gold or blue sky
      const r = fl(q.v * 26), k = fl(q.u * 70 + (r % 2) * 0.5);
      const n = h2(k, r, 5) % 12;
      const c = mix(mix(0xb9b7b2, 0xd9cdb6, cloudy(q.u * 9, q.v * 3, 2)), 0x9fb2c2, cloudy(q.u * 7 + 5, q.v * 4, 9) * 0.6);
      return (q.v * 26) % 1 < 0.13 ? mul(c, 0.86) : mul(c, n < 2 ? 0.92 : n > 9 ? 1.14 : 1);
    },
  };
  const lime = ashlar('#d8c194', 3.4, 2.6, 0.08, 0.86);
  /** Warped block: rounded plan (ci, cj, a, b, power) carried from a foot to a shifted, turned top. */
  const warp = (m: Mesh, z0: number, h: number, a: [number, number, number, number], b: [number, number, number, number], rot0: number, rot1: number, tilt: number, wob: number, p = 3) => {
    const at = (u: number, v: number): V3 => {
      const t = u * TAU;
      const c = Math.cos(t), s = Math.sin(t);
      const k = 1 / (Math.abs(c) ** p + Math.abs(s) ** p) ** (1 / p);
      const e = v * v * (3 - 2 * v);
      const w = 1 + wob * Math.sin(t * 2 + v * 2.4);
      const x = c * k * lerp(a[2], b[2], e) * w, y = s * k * lerp(a[3], b[3], e) * w;
      const r = lerp(rot0, rot1, v);
      return [lerp(a[0], b[0], e) + x * Math.cos(r) - y * Math.sin(r), lerp(a[1], b[1], e) + x * Math.sin(r) + y * Math.cos(r), z0 + v * (h + tilt * Math.sin(t + 0.6))];
    };
    m.surf(64, 20, at, ti, true);
    m.surf(64, 3, (u, v) => {
      const e = at(u, 1), o = at(u + 0.5, 1);
      return [lerp(e[0], (e[0] + o[0]) / 2, v), lerp(e[1], (e[1] + o[1]) / 2, v), lerp(e[2], (e[2] + o[2]) / 2, v)];
    }, ti, true);
  };
  return meshProp(76, 56, (m) => {
    m.box(0.5, 0.5, 0, 75, 55, 3, ashlar('#a89c88', 2, 4), paving('#d3cbbb'));
    pool(m, 26, 46, 46, 8, 3.2, 0x4a8fb4);
    // limestone galleries
    m.box(3, 4, 3, 26, 20, 30, lime, worn('#d9cba8'));
    m.box(46, 5, 3, 25, 16, 26, lime, worn('#d9cba8'));
    m.box(6, 30, 3, 14, 12, 20, (q) => (q.nz < 0.5 && q.z > 12 && q.z < 17 && along(q) % 3.4 > 1.4 ? 0x4c5a66 : lime(q)), worn('#d9cba8'));
    // the flower: tall leaning petals round the atrium
    warp(m, 28, 34, [16, 13, 8, 6], [13, 12, 9.5, 5], 0.2, 0.75, 6, 0.07);
    warp(m, 3, 74, [31, 17, 6, 7], [29, 14, 8, 5], 0.1, 0.9, 9, 0.08);
    warp(m, 3, 92, [41, 17, 6, 6], [42, 14, 7.5, 4.4], 0.5, -0.4, 10, 0.1, 2.6);
    m.box(33, 24, 3, 11, 5, 50, curtain('#5f8ba3', '#d4dadd', 6, 1.6, 0.16), '#cfd6d9');
    warp(m, 3, 58, [51, 22, 6, 6], [54, 20, 8, 4], -0.2, 0.5, 8, 0.09);
    warp(m, 3, 40, [28, 31, 6.4, 5], [25, 33, 8.6, 5.4], 0.3, -0.25, 6, 0.08);
    // the long fish gallery sliding under the bridge
    m.surf(50, 22, (u, v) => {
      const t = v * Math.PI;
      const w = 5.6 * Math.sin(Math.min(1, u * 1.2 + 0.32) * 1.57) * (1 - 0.35 * u);
      return [37 + u * 37, 34 + 3 * Math.sin(u * 3) + Math.cos(t) * w * (1 + 0.12 * Math.sin(t)), 3 + Math.sin(t) ** 0.6 * (30 - 9 * u + 3 * Math.sin(u * 7))];
    }, ti);
    warp(m, 3, 46, [68, 15, 4, 5], [70, 13, 5.2, 3.4], 0, 0.6, 7, 0.06);
    // canopy over the water terrace on its single column
    m.tube([[38, 43.6, 3], [38, 43.6, 32]], 0.8, '#c9bfa8', 10);
    m.surf(16, 6, (u, v) => [29 + u * 18, 38 + v * 7.4, 33 + 3 * Math.sin(u * 3) - v * 2], ti);
    m.surf(16, 1, (u, v) => [29 + u * 18, 45.4, 31 + 3 * Math.sin(u * 3) - v * 1.2], '#9fa3a4');
    // Puppy, the terrier of living flowers
    const FL = ['#e05a8f', '#f6c445', '#f4f1ea', '#e8734a', '#9a5cc0', '#5f9a46', '#4f8a3c', '#6fae50'].map(hx);
    const bloom: Paint = (q) => FL[h2(fl(q.i * 2.6), fl(q.z / 1.1), fl(q.j * 2.6)) % 8];
    const x = 11, y = 48.5;
    m.ball([x, y, 9.5], [2.1, 3, 6], bloom, 14, 10);
    m.ball([x + 0.4, y + 1.4, 15], [1.9, 1.7, 5], bloom, 12, 10);
    m.ball([x + 0.6, y + 2, 21.5], [1.7, 1.7, 3.8], bloom, 12, 10);
    m.ball([x + 0.8, y + 3.6, 20.6], [0.9, 1.2, 1.9], bloom, 10, 8);
    for (const k of [-1, 1]) {
      m.ball([x + 0.6 + k * 1.3, y + 1.7, 25], [0.5, 0.4, 1.9], bloom, 8, 6);
      m.ball([x + 0.4 + k * 1.2, y + 3.4, 5.8], [0.8, 1, 3.2], bloom, 8, 6);
    }
    m.ball([x + 0.9, y + 4.75, 21], [0.3, 0.3, 0.6], '#2d2a2a', 6, 4);
  }, 2, 1, (ctx, gx, gy, f) => {
    for (let k = 0; k < 16; k++) {
      const q = P(gx, gy, 27 + (h2(k, 3) % 440) / 10, 46.5 + (h2(k, 9) % 70) / 10, 4);
      if ((k + f) % 2) px(ctx, q.x, q.y, 3, 0.5, '#d8eef8');
    }
  });
}

/** Museum of the Future: a steel ring written over with Arabic calligraphy, on its green mound. */
function future(): LandmarkSprite {
  const C = 26;
  const script = (u: number, v: number): boolean => {
    // flowing strokes: three rows of letters with loops, tall alifs and dots
    const row = v * 9;
    const r = fl(row);
    const y = row - r;
    const x = u * 44 + r * 2.7;
    const wave = 0.42 + 0.2 * Math.sin(x * 1.9 + r) + 0.12 * Math.sin(x * 3.7);
    if (Math.abs(y - wave) < 0.11) return cloudy(x * 0.8, r, 4) > 0.18;
    const cell = fl(x), f = x - cell, n = h2(cell, r, 6) % 7;
    if (n < 2) return Math.abs(f - 0.5) < 0.1 && y > wave && y < 0.95;
    if (n === 2) return Math.abs(Math.hypot((f - 0.5) * 1.1, y - 0.4) - 0.3) < 0.09;
    return n === 3 && Math.hypot(f - 0.5, (y - 0.12) * 1.2) < 0.13;
  };
  const steel: MatO = {
    spec: 0.4,
    c: (q) => {
      if (script(q.u, q.v)) return mix(0x2f4658, 0xf3d9a0, cloudy(q.u * 16, q.v * 9, 2) > 0.6 ? 0.55 : 0);
      const seam = (q.u * 60) % 1 < 0.05 || (q.v * 14) % 1 < 0.05;
      return mul(mix(0xb9c5cd, mirror(q, 0x9b9a86), 0.4), seam ? 0.88 : 1.06);
    },
  };
  return meshProp(52, 52, (m) => {
    // stepped green mound with paths
    m.surf(64, 14, (u, v) => {
      const a = u * TAU;
      const r = 25.4 * (1 - v) + 0.01;
      return [C + Math.cos(a) * r, C + Math.sin(a) * r, 24 * Math.sin(Math.min(1, v * 1.35) * 1.57)];
    }, (q) => {
      const path = Math.abs(((q.u * 3 + q.v * 1.6) % 1) - 0.5) < 0.03;
      const n = cloudy(q.i * 1.2, q.j * 1.2, 3);
      return path ? 0xe3dccb : q.v < 0.04 ? 0xd9d1bf : mul(n > 0.62 ? 0x5d8f3e : 0x7cab52, 1 + (h2(fl(q.i * 2), fl(q.j * 2)) % 3) * 0.05);
    }, true);
    for (let k = 0; k < 16; k++) {
      const a = 0.3 + (k / 16) * TAU;
      bush(m, C + Math.cos(a) * (21 + (k % 3)), C + Math.sin(a) * (21 + (k % 3)), 5 + (k % 2), 1, k % 2 ? '#4f8a3c' : '#6a9c4a', 1);
    }
    // the ring: an ellipse standing on edge, thick at the foot, thinner at the crown
    const d = -0.62; // the ring's plane, turned a little from the viewer
    const dx = Math.cos(d), dy = Math.sin(d);
    m.surf(120, 40, (u, v) => {
      const a = u * TAU - Math.PI / 2;
      const f = v * TAU;
      const low = (1 - Math.sin(a)) / 2;
      const t = 4.6 + 1.5 * low; // tube half width in the ring's plane
      const w = 17.4 + Math.cos(f) * t * 0.95 - 1.2;
      const hz = 53 + Math.cos(f) * t * ZS * 0.92 - 3;
      const y = Math.sin(f) * (6.2 + 2.6 * low);
      const x = Math.cos(a) * w * (1 - 0.1 * Math.sin(a));
      return [C + x * dx - y * dy, C + x * dy + y * dx, 82 + Math.sin(a) * hz];
    }, steel, true);
    // glazed lobby where the ring meets the hill
    m.drum(C, C, 16, 8.6, 9, curtain('#5f8fae', '#dfe6e9', 9, 1.1, 0.12), '#c6d0d4', 40);
  });
}

/** Harpa: two leaning blocks wrapped in twelve-sided glass "quasi bricks", lit in shifting colours. */
function harpa(): LandmarkSprite {
  /** Honeycomb cell of a wall point: id and distance to its edge. */
  const hex = (u: number, z: number): [number, number, number] => {
    const x = u / 2.1, y = z / 4.5;
    const r = Math.round(y);
    const k = Math.round(x - (r & 1) * 0.5);
    let best = [k, r, 9, 9];
    for (let b = -1; b <= 1; b++)
      for (let a = -1; a <= 1; a++) {
        const rr = r + b, kk = Math.round(x - (rr & 1) * 0.5) + a;
        const d = Math.hypot((x - (rr & 1) * 0.5 - kk) * 1.05, (y - rr) * 0.98);
        if (d < best[2]) best = [kk, rr, d, best[2]];
        else if (d < best[3]) best[3] = d;
      }
    return [best[0], best[1], best[3] - best[2]];
  };
  const brick: MatO = {
    spec: 0.4,
    c: (q) => {
      const [k, r, e] = hex(along(q) + q.z * 0.05, q.z);
      if (e < 0.13) return 0x2b3640;
      const n = h2(k, r, 11);
      const sky = mix(0x3e6b86, 0xc9e4ef, cloudy(k * 0.35, r * 0.4, 6));
      const c = n % 19 === 0 ? 0xe6b45a : n % 23 === 0 ? 0x8fd0b8 : n % 29 === 0 ? 0xd98a5c : sky;
      return e < 0.3 ? mul(c, 0.82) : e > 0.75 ? mul(c, 1.25) : c;
    },
  };
  const dark: Paint = (q) => (q.nz > 0.7 ? (fl(q.i / 3) + fl(q.j / 3)) % 2 ? 0x59636b : 0x525c64 : fl(q.z / 5) % 2 ? 0x46525b : 0x3f4a53);
  const hull = (m: Mesh, foot: Pt[], top: Pt[], z0: number, z1: number, front: Mat) => {
    foot.forEach((p, k) => {
      const n = (k + 1) % foot.length;
      m.face([[...p, z0], [...foot[n], z0], [...top[n], z1], [...top[k], z1]] as V3[], front);
    });
    m.face(top.map((p) => [...p, z1] as V3), dark);
  };
  const spots: V3[] = [];
  for (let k = 0; k < 46; k++) {
    const n = h2(k, 21);
    spots.push(k % 2 ? [8 + (n % 460) / 10, 51.6, 8 + ((n >>> 9) % 40)] : [63.2, 10 + (n % 360) / 10, 8 + ((n >>> 9) % 46)]);
  }
  return meshProp(70, 60, (m) => {
    m.box(0.5, 0.5, 0, 69, 59, 4, ashlar('#8f8a80', 2, 4), paving('#bdb7ab'));
    pool(m, 6, 54.5, 40, 3.4, 4.1, 0x47809c);
    // the dark mountain of the concert halls rises behind the glass
    hull(m, [[8, 6], [48, 5], [50, 30], [10, 32]], [[12, 9], [44, 9], [46, 26], [14, 28]], 4, 78, dark);
    hull(m, [[30, 5], [60, 5], [63, 46], [34, 48]], [[33, 4], [63, 6], [60, 43], [36, 46]], 4, 66, brick);
    hull(m, [[5, 26], [38, 24], [40, 51], [7, 52]], [[8, 27], [38, 25], [38, 47], [5, 49.6]], 4, 52, brick);
    // entrance slot and lamp posts on the quay
    m.face([[41, 47.2, 4], [48, 46.6, 4], [48, 47.4, 13], [41, 48, 13]], (q) => (q.i % 1.2 < 0.25 ? 0xd9dfe2 : 0xf0c987));
    for (const i of [50, 57, 64]) {
      m.tube([[i, 55, 4], [i, 55, 13]], 0.18, '#3a3f44', 5);
      m.ball([i, 55, 13.6], [0.5, 0.5, 1.1], { c: 0xfff0c8, glow: true }, 6, 5);
    }
  }, 3, 1, (ctx, gx, gy, f) => {
    // a few bricks light up in turn
    const cols = ['#ffd98a', '#9be7ff', '#c7a6ff', '#ff9e80', '#a8f0c6'];
    spots.forEach(([i, j, z], k) => {
      if (h2(k, f, 5) % 3) return;
      const q = P(gx, gy, i, j, z);
      px(ctx, q.x - 1, q.y - 1, 2, 2, cols[h2(k, f) % 5]);
      px(ctx, q.x - 0.5, q.y - 1.5, 1, 3, cols[h2(k, f) % 5]);
    });
  });
}

// ---------------------------------------------------------------- Chicago, Paris, Delhi

/** Cloud Gate: one seamless mirror bean, arched underneath, holding sky, skyline and plaza. */
function bean(): LandmarkSprite {
  return meshProp(48, 32, (m) => {
    m.box(0.5, 0.5, 0, 47, 31, 1.5, ashlar('#a9a497', 2, 3), ashlar('#d6d1c6', 4, 4, 0.04, 0.9));
    m.surf(110, 60, (u, v) => {
      const a = u * TAU, f = v * Math.PI - Math.PI / 2;
      const c = Math.cos(f);
      const x = Math.cos(a) * c, y = Math.sin(a) * c;
      const arch = Math.sin(f) < 0 ? 15 * Math.exp(-((x * 1.9) ** 2)) * (1 - 0.35 * y * y) : 0;
      return [24 + x * 20.5, 16 + y * 11.5 * (1 - 0.16 * x * x), 20 + Math.sin(f) * (Math.sin(f) > 0 ? 31 - 4 * x * x : 18) + arch];
    }, {
      spec: 0.5,
      c: (q) => {
        // skyline standing on the mirrored horizon
        const VI = 0.612, VZ = 0.5;
        const d = 2 * ((q.ni + q.nj) * VI + q.nz * VZ);
        const ri = d * q.ni - VI, rj = d * q.nj - VI, rz = d * q.nz - VZ;
        const t = Math.atan2(rj, ri) * 9;
        const h = 0.1 + (h2(fl(t), 7) % 40) / 90;
        if (rz > -0.02 && rz < h && Math.hypot(ri, rj) > 0.25) return (t % 1 + 1) % 1 < 0.12 ? 0x55636f : [0x7d8d9a, 0x65747f, 0x9aa7b0, 0xa58f7c][h2(fl(t), 2) % 4];
        if (rz <= -0.02) {
          const s = 1.2 / Math.max(0.08, -rz);
          return (fl(ri * s * 4) + fl(rj * s * 4)) & 1 ? 0xc9c3b6 : 0xb3ada0;
        }
        return mirror(q, 0xb9b3a6);
      },
    }, true);
  }, 3, 2, (ctx, gx, gy, f) => {
    // visitors' reflections drift along the belly, a glint slides over the crown
    const q = P(gx, gy, 24, 27, 16);
    for (let k = 0; k < 6; k++) {
      const x = q.x - 24 + k * 8 + ((f + k) % 3);
      px(ctx, x, q.y - (k % 2), 1, 3, ['#8a3b3b', '#2f4a6b', '#3f5a3a', '#6b5a2f', '#4a3a5a', '#2d2d33'][k]);
      px(ctx, x, q.y - 1 - (k % 2), 1, 1, '#d9b08c');
    }
    const g = P(gx, gy, 27 + f, 14, 50);
    px(ctx, g.x - 4, g.y, 8, 0.5, '#ffffff');
    px(ctx, g.x - 2, g.y - 0.5, 4, 1.5, '#ffffff');
  });
}

/** Louvre: Pei's glass pyramid between the Napoleon III wings, with fountains and small pyramids. */
function louvre(): LandmarkSprite {
  const stone = hx('#dccdab');
  const slate = hx('#66727f');
  const wall: Paint = (q) => {
    const u = along(q);
    const w = 4.2;
    const s = (((u % w) + w) % w) - w / 2;
    if (q.z > 33.6 || Math.abs(q.z - 17) < 0.8) return mul(stone, 1.2);
    if (q.z < 3) return mul(stone, 0.86);
    if (Math.abs(s) > w / 2 - 0.42) return mul(stone, q.z % 17 > 14.5 ? 1.25 : 1.1); // pilasters
    // arcade below, framed windows with pediments above
    if (inArc(s, q.z, 1.15, 3, 11)) return q.z > 10 || Math.abs(s) < 0.12 ? 0x55606b : 0x3a444f;
    if (inArc(s, q.z, 1.45, 3, 11)) return mul(stone, 1.15);
    if (Math.abs(s) < 0.85 && q.z > 20 && q.z < 28.5) return Math.abs(s) < 0.13 || Math.abs(q.z - 25) < 0.4 ? 0xe9dfc8 : 0x3f4b58;
    if (Math.abs(s) < 1.25 && q.z > 19 && q.z < 31 - Math.abs(s) * 1.6) return mul(stone, 1.16);
    return h2(fl(u * 1.2), fl(q.z / 3), 4) % 7 === 0 ? mul(stone, 0.93) : stone;
  };
  const slates: Paint = (q) => mul(slate, (q.z % 2 < 0.5 ? 0.86 : 1) * (h2(fl(along(q) * 1.4), fl(q.z / 2), 3) % 5 === 0 ? 0.92 : 1));
  const pane: MatO = {
    spec: 0.35,
    c: (q) => {
      // diamond panes: two families of diagonals on every face
      const a = q.u * 9 + q.v * 9, b = q.u * 9 - q.v * 9;
      const e = Math.min(((a % 1) + 1) % 1, ((b % 1) + 1) % 1);
      if (e < 0.13) return 0xdfe9ee;
      return mix(mix(0x5f8ca6, 0xcfe6f1, cloudy(fl(a) * 0.5, fl(b) * 0.5, 2)), 0xe7d3a8, q.v < 0.25 ? 0.35 : 0);
    },
  };
  const pyr = (m: Mesh, i: number, j: number, s: number, h: number) => {
    const o: Pt[] = [[i, j], [i + s, j], [i + s, j + s], [i, j + s]];
    const A: V3 = [i + s / 2, j + s / 2, h + 1];
    o.forEach((p, k) => {
      const n = o[(k + 1) % 4];
      // uv runs 0..1 along the foot; at the apex u is centred so the diagonals stay parallel
      m.face([[...p, 1] as V3, [...n, 1] as V3, A], pane, [[0, 0], [1, 0], [0.5, 1]]);
    });
    for (const p of o) m.tube([[...p, 1] as V3, A], 0.16, '#eef3f5', 4);
  };
  return meshProp(96, 80, (m) => {
    m.box(0.5, 0.5, 0, 95, 79, 1, '#b5aa94', ashlar('#d5cab4', 3, 3, 0.05, 0.9));
    const wing = (i: number, j: number, a: number, b: number, h = 35) => {
      m.box(i, j, 1, a, b, h, wall, worn('#cfc2a4'));
      m.box(i - 0.3, j - 0.3, h, a + 0.6, b + 0.6, 1.5, worn('#ebdfc4'));
      // mansard: steep slates, then a nearly flat lead top
      const t = 2.6;
      const f: Pt[] = [[i, j], [i + a, j], [i + a, j + b], [i, j + b]];
      const g: Pt[] = [[i + t, j + t], [i + a - t, j + t], [i + a - t, j + b - t], [i + t, j + b - t]];
      f.forEach((p, k) => m.face([[...p, h + 1.5], [...f[(k + 1) % 4], h + 1.5], [...g[(k + 1) % 4], h + 13], [...g[k], h + 13]] as V3[], slates));
      m.face(g.map((p) => [...p, h + 13] as V3), '#8b97a1');
    };
    const dormer = (i: number, j: number, x: boolean, z = 37) => {
      if (x) { m.box(i - 0.8, j - 2.6, z, 1.6, 2, 5.5, (q) => (Math.abs(q.i - i) < 0.45 && q.z < z + 4.5 ? 0x46525e : 0xeadfc6)); m.ball([i, j - 1.6, z + 5.5], [0.9, 1, 1.4], '#7a8691', 8, 5); }
      else { m.box(i - 2.6, j - 0.8, z, 2, 1.6, 5.5, (q) => (Math.abs(q.j - j) < 0.45 && q.z < z + 4.5 ? 0x46525e : 0xeadfc6)); m.ball([i - 1.6, j, z + 5.5], [1, 0.9, 1.4], '#7a8691', 8, 5); }
    };
    wing(2, 2, 93, 10);
    wing(2, 12, 10, 60);
    for (let k = 0; k < 18; k++) dormer(17 + k * 4.2, 12.3, true);
    for (let k = 0; k < 12; k++) dormer(12.3, 19 + k * 4.2, false);
    /** Taller pavilion with a square dome, columns and sculpted pediment. */
    const pavilion = (i: number, j: number, a: number, b: number) => {
      m.box(i, j, 1, a, b, 44, wall, worn('#cfc2a4'));
      m.box(i - 0.5, j - 0.5, 44, a + 1, b + 1, 2, worn('#efe4ca'));
      for (let k = 0; k <= 4; k++) {
        m.tube([[i + (a * k) / 4, j + b + 0.4, 18], [i + (a * k) / 4, j + b + 0.4, 36]], 0.42, '#efe4ca', 8);
        m.tube([[i + a + 0.4, j + (b * k) / 4, 18], [i + a + 0.4, j + (b * k) / 4, 36]], 0.42, '#efe4ca', 8);
      }
      const q: Pt[] = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
      for (let s = 0; s < 7; s++) {
        const k0 = Math.cos((s / 7) * 1.2), k1 = Math.cos(((s + 1) / 7) * 1.2);
        flare(m, q, i + a / 2, j + b / 2, 46 + s * 2.6, (a / 2) * k0, 46 + (s + 1) * 2.6, (a / 2) * k1, slates, '#9aa5ae');
      }
      m.box(i + a / 2 - 2.4, j + b / 2 - 2.4, 64, 4.8, 4.8, 1.6, worn('#e4d8bc'));
      m.tube([[i + a / 2, j + b / 2, 65], [i + a / 2, j + b / 2, 78]], 0.14, '#cfd6da', 4);
      m.face([[i + 1.5, j + b + 0.5, 37], [i + a - 1.5, j + b + 0.5, 37], [i + a / 2, j + b + 0.5, 43]], '#f0e6cd');
      m.face([[i + a + 0.5, j + 1.5, 37], [i + a + 0.5, j + b - 1.5, 37], [i + a + 0.5, j + b / 2, 43]], '#f0e6cd');
    };
    pavilion(1.5, 1.5, 13, 13);
    pavilion(46, 2, 12.5, 12.5);
    pavilion(2, 38, 12.5, 12.5);
    pavilion(83, 2, 12, 12);
    pavilion(2, 67, 12, 12);
    // triangular basins, then the pyramids
    const water: Paint = (q) => (cloudy(q.i * 0.7 - q.j * 0.7, (q.i + q.j) * 0.9, 5) > 0.66 ? 0xbfe0ee : 0x4d8aa8);
    for (const t of [[[34, 27], [56, 27], [34, 49]], [[67, 27], [88, 27], [88, 48]], [[34, 56], [34, 77], [55, 77]], [[88, 55], [88, 77], [66, 77]]] as Pt[][]) {
      const c: Pt = [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3];
      m.prism(t, 1, 2.4, '#8f8778', '#b9b0a0');
      m.face(t.map((p) => [lerp(p[0], c[0], 0.1), lerp(p[1], c[1], 0.1), 2.5] as V3), water);
      for (let k = 0; k < 3; k++) m.tube([[c[0] + k * 1.4 - 1.4, c[1], 2.5], [c[0] + k * 1.4 - 1.4, c[1], 7 + (k === 1 ? 3 : 0)]], [0.4, 0.12], '#e4f3fa', 5);
    }
    pyr(m, 46.5, 37.5, 29, 48);
    // entrance cut in the pyramid's front, small pyramids around
    m.face([[59, 66.55, 1], [63, 66.55, 1], [63, 66.2, 7], [59, 66.2, 7]], '#2f3d49');
    pyr(m, 57, 25, 7.5, 12);
    pyr(m, 78, 48.5, 7.5, 12);
    pyr(m, 36.6, 48.5, 7.5, 12);
  }, 2, 1, (ctx, gx, gy, f) => {
    for (let k = 0; k < 14; k++) {
      const [i, j] = [[36, 29], [80, 29], [36, 68], [80, 68]][k % 4];
      const q = P(gx, gy, i + (h2(k, 4) % 60) / 10, j + (h2(k, 8) % 60) / 10, 2.6);
      if ((k + f) % 2) px(ctx, q.x, q.y, 2.5, 0.5, '#eaf7fc');
    }
  });
}

/** Lotus Temple: twenty-seven marble petals in three ranks of nine, above nine pools. */
function lotus(): LandmarkSprite {
  const C = 32;
  const white = hx('#f0efe9');
  const marble: MatO = {
    spec: 0.08, fill: 0.38,
    c: (q) => ((q.v * 15) % 1 < 0.09 || (q.u * 8) % 1 < 0.07 ? mul(white, 0.88) : (fl(q.v * 15) + fl(q.u * 8)) % 5 === 0 ? mul(white, 0.95) : white),
  };
  return meshProp(64, 64, (m) => {
    m.lathe(C, C, [[31.8, 0], [31.8, 1.5]], '#b3a48e', 60);
    m.lathe(C, C, [[31.8, 1.5], [0, 1.5]], (q) => {
      const r = Math.hypot(q.i - C, q.j - C);
      return r > 30.4 ? 0xd9cdb8 : ashlar('#d8a58c', 3, 2.4, 0.06, 0.88)(q);
    }, 60);
    // nine leaf-shaped pools set round the podium
    for (let k = 0; k < 9; k++) {
      const a = ((k + 0.5) / 9) * TAU;
      const leaf = (g: number, z: number, mat: Mat) => m.surf(14, 6, (u, v) => {
        const r = 19 + u * 10.6;
        const w = (3.6 * Math.sin(Math.min(1, u * 1.05 + 0.12) * 2.7) + g) * (v * 2 - 1);
        const x = r + (u - 0.5) * g * 2;
        return [C + Math.cos(a) * x - Math.sin(a) * w, C + Math.sin(a) * x + Math.cos(a) * w, z];
      }, mat);
      leaf(0.6, 2.2, '#ece4d4');
      leaf(0, 2.5, (q) => (cloudy(q.i * 1.1, q.j * 1.1, 4) > 0.64 ? 0xa9dcec : 0x3f9ac0));
    }
    m.lathe(C, C, [[18.6, 1.5], [18, 6], [0, 6]], worn('#e4ddcf'), 54);
    /**
     * One rank of petals: foot radius r0, tip radius r1, belly outward by b, tip height h, half angle w.
     * Each petal has a folded spine and a pointed tip.
     */
    const rank = (n: number, off: number, z0: number, r0: number, r1: number, b: number, h: number, w: number, spine: number) => {
      for (let k = 0; k < n; k++) {
        const a = ((k + off) / n) * TAU;
        m.surf(10, 18, (u, v) => {
          const x = u * 2 - 1;
          const half = w * (1 - v ** 3) ** 0.75 * (0.8 + 0.45 * v);
          const r = lerp(r0, r1, v) + b * Math.sin(v * Math.PI * 0.9) + spine * (1 - Math.abs(x)) * (1 - v * 0.5) - Math.abs(x) * spine * 0.4;
          const t = a + x * half;
          return [C + Math.cos(t) * r, C + Math.sin(t) * r, z0 + h * v * (1 - 0.05 * x * x)];
        }, marble);
      }
    };
    m.lathe(C, C, [[10, 6], [9, 36], [5, 50], [0, 56]], (q) => ((q.u * 27) % 1 < 0.12 ? 0xcdd6da : mix(0x5f8197, 0xd6e8ef, cloudy(q.u * 20, q.z / 9, 3))), 40, true);
    rank(9, 0, 4, 10.5, 2.6, 4, 66, 0.4, 1.2);
    rank(9, 0.5, 4, 14, 8.4, 3.4, 45, 0.4, 1.4);
    rank(9, 0, 4, 14.4, 20, 1.6, 25, 0.35, 1.6);
  });
}

// ---------------------------------------------------------------- Brussels, New York, Seville, Montreal

/** Atomium: an iron crystal of nine mirror-polished spheres and the tubes between them. */
function atomium(): LandmarkSprite {
  const C = 28;
  const e = 26, r = 5.1;
  const skin: MatO = {
    spec: 0.6,
    c: (q) => {
      // spherical triangles of steel, seams just visible
      const lat = q.v * 12, lon = q.u * 16 + (fl(lat) & 1) * 0.5;
      const seam = lat % 1 < 0.08 || Math.abs(((lon + lat) % 1) - 0.5) < 0.05;
      const port = Math.abs(q.v - 0.5) < 0.022 && (q.u * 20) % 1 < 0.35;
      return port ? 0x2c3a46 : mul(mirror(q, 0xd0c9bb, 0x86b4d6), seam ? 0.84 : 1.06);
    },
  };
  const tube: MatO = { spec: 0.4, c: (q) => ((q.v * 12) % 1 < 0.1 ? 0x8f9ca6 : mix(0xb9c4cc, mirror(q), 0.35)) };
  return meshProp(56, 56, (m) => {
    m.drum(C, C, 0, 27.4, 1.5, ashlar('#a9a08f', 2, 3), (q) => {
      const d = Math.hypot(q.i - C, q.j - C);
      const n = cloudy(q.i * 1.3, q.j * 1.3, 5);
      return d > 26.4 || d < 11 ? paving('#d6cdbc')(q) : n > 0.6 ? 0x6b9c4a : 0x7dac57;
    }, 60);
    m.drum(C, C, 1.5, 8.4, 7, curtain('#5f8299', '#dfe4e6', 7, 1.2, 0.2), '#c9d2d6', 36);
    m.drum(C, C, 8.5, 9.2, 1.4, '#eef1f2', '#d6dde0', 36);
    // the cube balanced on one corner: its body diagonal is upright
    const s3 = Math.sqrt(3), s2 = Math.sqrt(2), s6 = Math.sqrt(6);
    const spin = 0.72;
    const z0 = 9 + r * ZS;
    const at = (x: number, y: number, z: number): V3 => {
      const a = ((x - y) / s2) * e, b = ((x + y - 2 * z) / s6) * e, c = ((x + y + z) / s3) * e;
      return [C + a * Math.cos(spin) - b * Math.sin(spin), C + a * Math.sin(spin) + b * Math.cos(spin), z0 + c * ZS];
    };
    const nodes: [number, number, number][] = [];
    for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) nodes.push([x, y, z]);
    nodes.push([0.5, 0.5, 0.5]);
    for (let a = 0; a < 9; a++)
      for (let b = a + 1; b < 9; b++) {
        const d = nodes[a].reduce((t, v, k) => t + Math.abs(v - nodes[b][k]), 0);
        if (d === 1 || b === 8) m.tube([at(...nodes[a]), at(...nodes[b])], 0.95, tube, 10);
      }
    for (const n of nodes) m.ball(at(...n), [r, r, r * ZS], skin, 30, 22);
    // three pairs of supports under the lower spheres
    for (const n of [[1, 0, 0], [0, 1, 0], [0, 0, 1]] as const) {
      const q = at(n[0], n[1], n[2]);
      const o = Math.hypot(q[0] - C, q[1] - C);
      const ux = (q[0] - C) / o, uy = (q[1] - C) / o;
      for (const k of [-1, 1]) m.tube([[q[0], q[1], q[2] - r * ZS * 0.8], [C + ux * 23.5 - uy * k * 3, C + uy * 23.5 + ux * k * 3, 1.5]], [0.55, 0.75], tube, 8);
      m.box(C + ux * 23.5 - 1.6, C + uy * 23.5 - 1.6, 1.5, 3.2, 3.2, 2, '#c9c2b4');
    }
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * TAU + 0.2;
      bush(m, C + Math.cos(a) * 18, C + Math.sin(a) * 18, 1.5, 1.2, k % 2 ? '#4f8a3c' : '#649a47', 1);
    }
  });
}

/** Vessel: a honeycomb of copper-clad stair flights widening from the plaza to the sky. */
function vessel(): LandmarkSprite {
  const C = 22;
  const LV = 8, N = 10;
  const copper: MatO = { spec: 0.5, fill: 0.25, c: (q) => mix(0xb0693a, mirror(q, 0xc27a45, 0xe0a878), 0.32 + 0.2 * cloudy(q.i, q.z / 4, 3)) };
  const under: MatO = { spec: 0.3, fill: 0.3, c: 0xc98350 };
  const step: Paint = (q) => ((q.v * 9) % 1 < 0.35 ? 0x7d7a78 : 0xb5b0aa);
  const glass: Paint = (q) => ((q.v * 8) % 1 < 0.12 || q.u > 0.82 ? 0x4b4744 : 0xaebfc6);
  const R = (k: number) => 7 + 13.6 * (k / LV) ** 0.85;
  const Z = (k: number) => 2 + k * 11.6;
  return meshProp(44, 44, (m) => {
    m.drum(C, C, 0, 21.6, 1.5, ashlar('#8f8a82', 2, 3), (q) => (fl(Math.hypot(q.i - C, q.j - C) / 2.4) % 2 ? 0xc4beb3 : 0xb3ada2), 48);
    m.drum(C, C, 1.5, 6.4, 1.2, copper, '#8a8580', 24);
    const node = (k: number, n: number, r: number): V3 => {
      const a = ((n + (k & 1) * 0.5) / N) * TAU;
      return [C + Math.cos(a) * r, C + Math.sin(a) * r, Z(k)];
    };
    const D = 2.5; // depth of a flight
    for (let k = 0; k < LV; k++)
      for (let n = 0; n < N; n++) {
        // two flights leave every landing, one to each side
        for (const s of [0, 1]) {
          const t = (k & 1) ? n + s : n - 1 + s;
          const a0 = node(k, n, R(k)), a1 = node(k, n, R(k) - D);
          const b0 = node(k + 1, t, R(k + 1)), b1 = node(k + 1, t, R(k + 1) - D);
          const dn = (q: V3, d: number): V3 => [q[0], q[1], q[2] + d];
          m.face([a0, b0, b1, a1], step, [[0, 0], [0, 1], [1, 1], [1, 0]]);
          m.face([dn(a0, -3), dn(b0, -3), dn(b1, -3), dn(a1, -3)], under);
          m.face([dn(a0, -3), dn(b0, -3), b0, a0], copper, [[0, 0], [0, 1], [1, 1], [1, 0]]);
          m.face([dn(a1, -3), dn(b1, -3), b1, a1], copper, [[0, 0], [0, 1], [1, 1], [1, 0]]);
          m.face([a0, b0, dn(b0, 3), dn(a0, 3)], glass, [[0, 0], [0, 1], [1, 1], [1, 0]]);
          m.face([a1, b1, dn(b1, 3), dn(a1, 3)], glass, [[0, 0], [0, 1], [1, 1], [1, 0]]);
        }
      }
    // landings at every knot
    for (let k = 0; k <= LV; k++)
      for (let n = 0; n < N; n++) {
        const a = ((n + (k & 1) * 0.5) / N) * TAU;
        const w = (0.085 * (R(k) + 4)) / R(k) + 0.02;
        const q = (t: number, r: number): Pt => [C + Math.cos(t) * r, C + Math.sin(t) * r];
        m.prism([q(a - w, R(k) - D - 0.2), q(a - w, R(k) + 0.3), q(a + w, R(k) + 0.3), q(a + w, R(k) - D - 0.2)], Z(k) - 3.2, Z(k) + 0.4, copper, '#9b9691', copper);
        m.face([[...q(a - w, R(k) + 0.3), Z(k) + 0.4], [...q(a + w, R(k) + 0.3), Z(k) + 0.4], [...q(a + w, R(k) + 0.3), Z(k) + 3.6], [...q(a - w, R(k) + 0.3), Z(k) + 3.6]] as V3[], glass, [[0, 0.1], [0, 0.9], [1, 0.9], [1, 0.1]]);
      }
  });
}

/** Metropol Parasol: a rolling waffle of timber plates poured out of six mushroom stems. */
function parasol(): LandmarkSprite {
  const stems: [number, number, number][] = [[15, 22, 1], [36, 17, 1.1], [58, 25, 1.15], [80, 20, 1], [44, 52, 1.05], [70, 54, 1.1]];
  /** How far a point lies inside the canopy's cloud-like outline (> 0 = covered). */
  const grid = new Float32Array(202 * 154);
  for (let y = 0; y < 154; y++)
    for (let x = 0; x < 202; x++) {
      let s = -0.42;
      for (const [a, b, k] of stems) s += Math.exp(-((x / 2 - a) ** 2 + (y / 2 - b) ** 2) / (190 * k));
      grid[y * 202 + x] = s;
    }
  const cover = (i: number, j: number) => grid[fl(j * 2 + 0.5) * 202 + fl(i * 2 + 0.5)];
  const top = (i: number, j: number) => 70 + 8 * Math.sin(i / 13 + 0.6) + 6 * Math.cos(j / 10 + i / 25);
  const bottom = (i: number, j: number) => {
    let d = 99;
    for (const [a, b] of stems) d = Math.min(d, Math.hypot(i - a, j - b));
    const edge = Math.min(1, Math.max(0, cover(i, j) * 2.6));
    return Math.max(2, d < 3.4 ? 2 : top(i, j) - 3 - 9 * edge - 56 * Math.exp(-((d - 3.4) / 3.6)));
  };
  const wood = hx('#e3cda0');
  const timber = (axis: 0 | 1): MatO => ({
    cut: true,
    c: (q) => {
      if (cover(q.i, q.j) < 0) return -1;
      const u = axis ? q.j : q.i;
      const n = h2(fl(u / 5), fl(q.z / 5), axis) % 6;
      return mul(wood, (n === 0 ? 0.92 : n === 5 ? 1.12 : 1) * (q.z % 5 < 0.5 ? 0.88 : 1) * (q.v > 0.93 ? 1.1 : 1));
    },
  });
  return meshProp(100, 76, (m) => {
    // plaza podium with the market below and broad steps
    m.box(3, 5, 0, 92, 66, 6, (q) => (along(q) % 5 > 0.8 && q.z > 1 && q.z < 5 ? 0x4e5a63 : 0xcdbfa6), ashlar('#dccfb8', 4, 4, 0.05, 0.9));
    for (let k = 0; k < 4; k++) m.box(26, 71 + k * 0.9, 0, 40, 0.9, 5 - k * 1.3, worn('#d5c8b0'));
    const tx = timber(0), ty = timber(1);
    const st = 2.4;
    for (let j = 2; j < 74; j += st) m.surf(66, 1, (u, v) => { const i = u * 99 + 0.5; return [i, j, (v ? top : bottom)(i, j)]; }, tx);
    for (let i = 2; i < 99; i += st) m.surf(50, 1, (u, v) => { const j = u * 74 + 0.5; return [i, j, (v ? top : bottom)(i, j)]; }, ty);
    // concrete cores and the winding rooftop walk
    for (const [a, b] of stems) m.drum(a, b, 6, 1.9, 48, worn('#cbb68c'), undefined, 16);
    m.surf(80, 2, (u, v) => {
      const i = 14 + u * 66;
      const j = 21 + 6 * Math.sin(u * 7) + v * 2.4 + 16 * Math.max(0, Math.sin(u * 3.1)) ** 2;
      return [i, j, top(i, j) + 1.5];
    }, (q) => (q.v < 0.12 || q.v > 0.88 ? 0xf4f1ea : 0xa9a398));
    m.drum(58, 25, 74, 5, 6, curtain('#6f8fa0', '#e8e2d4', 6, 1.2, 0.2), '#e6dcc4', 28);
  });
}

/** One concrete module: a box with deep windows, some faces left blank. */
function moduleWall(c: string, seed: number): Paint {
  const base = hx(c);
  return (q) => {
    const n = h2(fl(q.i * 1.1), fl(q.z / 3), 7) % 9;
    return n === 0 ? mul(base, 0.95) : n === 1 ? mul(base, 1.08) : mul(base, 1 + ((seed % 3) - 1) * 0.02);
  };
}
/** Habitat 67: stepped hills of prefabricated concrete homes, everybody's roof somebody's garden. */
function habitat(): LandmarkSprite {
  return meshProp(92, 60, (m) => {
    m.box(0.5, 0.5, 0, 91, 59, 1.5, '#8f9a78', (q) => (cloudy(q.i * 0.35, q.j * 0.35, 8) > 0.58 ? 0xc9c0ae : cloudy(q.i * 1.3, q.j * 1.3, 2) > 0.55 ? 0x77a552 : 0x6a9948));
    const H = 11, W = 8.4, D = 6.4;
    const unit = (i: number, j: number, z: number, along0: boolean, seed: number, roof: boolean) => {
      const a = along0 ? W * 1.5 : D, b = along0 ? D : W * 1.5;
      const wall = moduleWall('#cfc6b4', seed);
      const long = (q: Parameters<Paint>[0]) => {
        const x = q.ni > q.nj ? q.j - j : q.i - i;
        const L = q.ni > q.nj ? b : a;
        const y = q.z - z;
        if (y > H - 1 || y < 0.8) return mul(wall(q), 0.92);
        const wide = L > W;
        const s = seed % 3;
        const hit = wide ? (x > 1.4 && x < 5 && y > 2 && y < 8.6) || (s && x > 7 && x < 9.6 && y > 4 && y < 8.6) : s !== 1 ? x > 1.3 && x < L - 1.3 && y > 1.6 && y < 8.8 : x > L - 2.6 && x < L - 1.2 && y > 3 && y < 8.6;
        if (!hit) return wall(q);
        return Math.abs((x % 1.8) - 0.9) < 0.13 ? 0xe4ddcd : mix(0x33414c, 0x9dbccc, cloudy(x + seed, y / 3, 3) * 0.8);
      };
      m.box(i, j, z, a, b, H, long, worn('#d8cfbd'));
      if (!roof) return;
      // terrace garden with its parapet
      m.box(i + 0.3, j + b - 0.7, z + H, a - 0.6, 0.4, 2.4, { cut: true, c: (q) => (q.i % 0.8 < 0.3 || q.z > z + H + 1.8 ? 0xe9e2d2 : -1) });
      m.box(i + a - 0.7, j + 0.3, z + H, 0.4, b - 0.6, 2.4, { cut: true, c: (q) => (q.j % 0.8 < 0.3 || q.z > z + H + 1.8 ? 0xe9e2d2 : -1) });
      if (seed % 2) bush(m, i + 1.6 + (seed % 3), j + 1.8, z + H, 0.9, seed % 4 ? '#5a9443' : '#7da04a');
      if (seed % 3 === 0) bush(m, i + a - 2, j + b - 2, z + H, 0.75, '#c76a7e');
    };
    // three hills; every level steps back and shifts sideways over the one below
    const hills: [number, number, number, number][] = [[2, 4, 4, 7], [31, 3, 4, 10], [60, 5, 4, 8]];
    for (const [oi, oj, n, lv] of hills)
      for (let k = 0; k < lv; k++) {
        const rows = Math.max(1, Math.round(4.6 - k * 0.45));
        const cols = Math.max(1, n - fl(k / 3) - 1);
        for (let r = 0; r < rows; r++)
          for (let c = 0; c < cols; c++) {
            const s = h2(k * 7 + r, c + oi, 9);
            const flip = s % 3 === 0;
            if (k > 1 && s % 7 === 0) continue;
            const i = oi + (k % 2) * 3.2 + c * 9.4 + ((s >>> 5) % 3) * 0.8 + k * 0.5;
            const j = oj + r * 8.6 + ((s >>> 8) % 3) * 0.9 + (k % 2) * 1.6;
            if (i + (flip ? D : W * 1.5) > 91 || j + (flip ? W * 1.5 : D) > 58) continue;
            unit(i, j, 1.5 + k * H, !flip, s >>> 3, true);
          }
        // lift shafts tie the hill together
        if (k === lv - 1) m.box(oi + 11, oj + 5, 1.5, 4, 4, (k + 1) * H + 8, worn('#b9af9c'));
      }
    for (const [i, j] of [[5, 52], [13, 56], [30, 55], [44, 54], [58, 56], [73, 54], [87, 50], [88, 33]]) bush(m, i, j, 1.5, 2.1, '#4f8a3c', 4);
  });
}
/** Rotterdam's cube houses: yellow cubes balanced on one corner over hexagonal stems. */
function cubeHouses(): LandmarkSprite {
  const e = 14.4; // cube edge in steps
  const s3 = Math.sqrt(3), s2 = Math.sqrt(2), s6 = Math.sqrt(6);
  const yellow = hx('#e9b32f');
  return meshProp(92, 60, (m) => {
    m.box(0.5, 0.5, 0, 91, 59, 1.5, ashlar('#9b9588', 2, 3), ashlar('#c5bdae', 3, 2, 0.06, 0.88));
    // raised walkway between the stems, with shop fronts below it
    m.box(3, 12, 1.5, 86, 33, 13, (q) => (along(q) % 6 > 0.9 && q.z > 3 && q.z < 11 ? (Math.abs((along(q) % 6) - 3.4) < 0.15 ? 0xd9d2c2 : mix(0x3c4852, 0xf0c98a, h2(fl(along(q) / 6), 4) % 3 ? 0.15 : 0.6)) : 0xa86a4c), ashlar('#b98a72', 2, 1.6, 0.08, 0.88));
    for (let k = 0; k < 6; k++) m.box(20, 45 + k * 1.2, 1.5, 14, 1.2, 11 - k * 2.1, worn('#cfc5b4'));
    const cube = (ci: number, cj: number, turn: number) => {
      const zb = 30;
      const at = (x: number, y: number, z: number): V3 => {
        const a = ((x - y) / s2) * e, b = ((x + y - 2 * z) / s6) * e, c = ((x + y + z) / s3) * e;
        return [ci + a * Math.cos(turn) - b * Math.sin(turn), cj + a * Math.sin(turn) + b * Math.cos(turn), zb + c * ZS * 0.92];
      };
      // hexagonal concrete stem with a stair window
      const o = Array.from({ length: 6 }, (_, k) => [ci + Math.cos((k / 6) * TAU + turn) * 3.6, cj + Math.sin((k / 6) * TAU + turn) * 3.6] as Pt);
      m.prism(o, 1.5, zb + 12, (q) => (q.u % 3.6 > 1.3 && q.u % 3.6 < 2.3 && q.v % 11 > 4 && q.v < 26 ? 0x3d4650 : mul(0xb9b1a2, q.z % 6 < 0.5 ? 0.88 : 1)));
      /** Panels: yellow boards on the upper faces, pale render below, windows set in each. */
      const face = (up: boolean): Mat => ({
        c: (q) => {
          const u = q.u, v = q.v;
          const b = Math.min(u, v, 1 - u, 1 - v);
          if (b < 0.05) return up ? 0xf7efe0 : 0xd8d0c0;
          const w = (cu: number, cv: number, r: number) => Math.max(Math.abs(u - cu), Math.abs(v - cv)) - r;
          const list: [number, number, number][] = up ? [[0.3, 0.3, 0.12], [0.7, 0.34, 0.1], [0.34, 0.72, 0.1], [0.7, 0.72, 0.13]] : [[0.32, 0.34, 0.13], [0.7, 0.62, 0.14]];
          for (const [a, c, r] of list) {
            const d = w(a, c, r);
            if (d < 0) return Math.abs(u - a) < 0.016 ? 0xf2ead9 : mix(0x36444f, 0xaed0e0, cloudy(u * 5 + ci, v * 5, 4) * 0.8);
            if (d < 0.035) return 0xf7f1e2;
          }
          const board = (u * 14) % 1 < 0.12;
          return up ? mul(yellow, board ? 0.86 : 1) : mul(0xe8dfcd, board ? 0.92 : 1);
        },
      });
      const F = (p: [number, number, number][], up: boolean) => m.face(p.map((c) => at(...c)), face(up), [[0, 0], [1, 0], [1, 1], [0, 1]]);
      F([[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], true);
      F([[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], true);
      F([[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], true);
      F([[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]], false);
      F([[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], false);
      F([[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], false);
    };
    for (let k = 0; k < 4; k++) cube(13 + k * 21.6, 15 + (k % 2) * 1.5, -0.62);
    for (let k = 0; k < 3; k++) cube(24 + k * 21.6, 36, -0.62);
    for (const [i, j] of [[6, 53], [46, 53], [62, 54], [86, 52]]) bush(m, i, j, 1.5, 2, '#5a9443', 5);
  });
}

// ---------------------------------------------------------------- gardens under glass and steel

/** Vertices of a finely divided icosahedron: the centres of a geodesic dome's hexagons. */
const geodesic = (() => {
  let pts: V3[] | null = null;
  return () => {
    if (pts) return pts;
    const g = (1 + Math.sqrt(5)) / 2;
    const v: V3[] = [];
    for (const a of [-1, 1]) for (const b of [-g, g]) v.push([0, a, b], [a, b, 0], [b, 0, a]);
    const out = new Map<string, V3>();
    const n = 4;
    const near = (p: V3, q: V3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 2.01;
    for (let a = 0; a < 12; a++) for (let b = a + 1; b < 12; b++) for (let c = b + 1; c < 12; c++) {
      if (!near(v[a], v[b]) || !near(v[b], v[c]) || !near(v[a], v[c])) continue;
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
        const k = n - i - j;
        const q = [0, 1, 2].map((d) => v[a][d] * i + v[b][d] * j + v[c][d] * k);
        const l = Math.hypot(...q);
        const w: V3 = [q[0] / l, q[1] / l, q[2] / l];
        out.set(w.map((x) => x.toFixed(3)).join(), w);
      }
    }
    return (pts = [...out.values()]);
  };
})();
/** Eden Project: interlocking geodesic bubbles of clear pillows, rainforest showing through. */
function eden(): LandmarkSprite {
  const cells = geodesic();
  const bubble = (m: Mesh, ci: number, cj: number, r: number, lush: number) => {
    const sink = 0.24 * r;
    m.surf(48, 24, (u, v) => {
      const a = u * TAU;
      const f = Math.asin(lerp(0.2, 1, v)); // cut off a little above the equator's lower part
      return [ci + Math.cos(a) * Math.cos(f) * r, cj + Math.sin(a) * Math.cos(f) * r, 2 + (Math.sin(f) * r - sink) * ZS * 1.02];
    }, {
      spec: 0.35,
      c: (q) => {
        const x = (q.i - ci) / r, y = (q.j - cj) / r, z = ((q.z - 2) / ZS / 1.02 + sink) / r;
        let a = -2, b = -2, id = 0;
        for (let k = 0; k < cells.length; k++) {
          const c = cells[k];
          if (c[2] < -0.1) continue;
          const d = c[0] * x + c[1] * y + c[2] * z;
          if (d > a) { b = a; a = d; id = k; } else if (d > b) b = d;
        }
        const e = a - b;
        if (e < 0.0042) return 0x7f9099;
        const sky = mix(0xc4dde4, 0xf3fafb, cloudy(x * 3 + z, y * 3 + z * 2, 3));
        // planting glimpsed through the lower pillows
        const g = cloudy(q.i * 0.8 + q.j * 0.3, q.z / 5, 7);
        const green = q.z < lush * (0.7 + g * 0.8) ? 0.55 : 0.08;
        const c = mix(sky, g > 0.55 ? 0x4f8a4a : 0x76a862, green);
        return e < 0.011 ? mul(c, 0.92) : h2(id, 4) % 6 === 0 ? mul(c, 1.25) : c;
      },
    }, true);
  };
  return meshProp(90, 80, (m) => {
    // the old clay pit: planted terraces falling toward the front
    m.surf(60, 54, (u, v) => {
      const i = 0.5 + u * 89, j = 0.5 + v * 79;
      const e = Math.min(1, Math.min(i, j, 90 - i, 80 - j) / 6);
      return [i, j, e * (2 + 9 * Math.max(0, 1 - (i + j) / 70) + 1.4 * cloudy(i / 7, j / 7, 2))];
    }, (q) => {
      const path = Math.abs(cloudy(q.i / 19, q.j / 19, 11) - 0.5) < 0.022;
      if (path) return 0xe2d6bc;
      const row = Math.abs(Math.sin(q.j * 0.9 + Math.sin(q.i * 0.16) * 3));
      const p = cloudy(q.i / 9, q.j / 9, 5);
      return p > 0.64 ? (row > 0.55 ? 0x8a63b0 : 0x5f8f3e) : p < 0.3 ? (row > 0.5 ? 0xd9c04a : 0x6f9c44) : mul(0x74a64c, h2(fl(q.i * 1.4), fl(q.j * 1.4)) % 3 ? 1 : 0.9);
    });
    // humid tropics at the back, Mediterranean biome in front, the grass-roofed link between
    bubble(m, 17, 22, 15, 20);
    bubble(m, 37, 20, 19.5, 30);
    bubble(m, 60, 22, 18, 26);
    bubble(m, 77, 25, 11.8, 16);
    m.surf(20, 8, (u, v) => [30 + u * 30, 38 + v * 9, 4 + 10 * Math.sin(Math.min(1, (1 - v) * 1.1 + 0.1) * 1.57)], (q) => (q.v > 0.86 ? 0x5a6e7a : cloudy(q.i, q.j, 3) > 0.5 ? 0x7dac57 : 0x8cba62));
    bubble(m, 16, 53, 11.4, 12);
    bubble(m, 31, 56, 14, 14);
    bubble(m, 49, 59, 12, 12);
    bubble(m, 63, 60, 8.6, 9);
    for (let k = 0; k < 26; k++) {
      const n = h2(k, 77);
      const i = 66 + (n % 210) / 10, j = 42 + ((n >>> 9) % 340) / 10;
      if (Math.hypot(i - 63, j - 60) > 10) bush(m, i, j, 3, 1 + (n % 5) * 0.2, ['#4f8a3c', '#6b9c47', '#3f7a3a'][n % 3], 1.5);
    }
    for (let k = 0; k < 8; k++) bush(m, 5 + k * 5, 74 + (k % 2) * 2, 3, 1.4, k % 2 ? '#4f8a3c' : '#6b9c47', 1);
  });
}

/** Gardens by the Bay: planted concrete trunks breaking into steel canopies, joined by a skyway. */
function supertrees(): LandmarkSprite {
  const trees: [number, number, number, number][] = [[14, 22, 104, 9.4], [36, 13, 150, 12.4], [62, 14, 122, 10.6], [80, 32, 92, 8.8], [28, 50, 116, 10], [60, 48, 138, 11.6], [44, 68, 78, 7.8]];
  const PL = ['#4f8a3c', '#6fa64a', '#3c7440', '#8d4f9c', '#c25a8a', '#7fae52', '#a63f5e', '#548f58'].map(hx);
  const tips: [V3, number][] = [];
  return meshProp(90, 80, (m) => {
    m.box(0.5, 0.5, 0, 89, 79, 1.5, '#8a9468', (q) => {
      const p = cloudy(q.i / 15, q.j / 15, 21);
      if (Math.abs(p - 0.5) < 0.045) return ashlar('#d8cdb8', 3, 2.4, 0.05, 0.9)(q);
      const n = cloudy(q.i * 0.7, q.j * 0.7, 4);
      return p > 0.72 ? (cloudy(q.i * 0.8, q.j, 6) > 0.6 ? 0x9fd4e4 : 0x4f9dba) : n > 0.62 ? 0x5a8f40 : n < 0.25 ? 0xb06a94 : 0x72a44c;
    });
    for (let k = 0; k < 44; k++) {
      const n = h2(k, 31);
      const i = 3 + (n % 840) / 10, j = 3 + ((n >>> 10) % 740) / 10;
      bush(m, i, j, 1.5, 0.9 + (n % 7) * 0.16, ['#3f7a3a', '#5a9443', '#76a84e'][n % 3], n % 3);
    }
    trees.forEach(([ci, cj, h, R], t) => {
      const r = 2.1 + h / 100;
      const neck = h * 0.7;
      const prof = (v: number): Pt => (v < 0.7 ? [r * (1.15 - 0.4 * (v / 0.7)), 1.5 + v * h] : [r * 0.75 + (R * 0.34 - r * 0.75) * ((v - 0.7) / 0.3) ** 2, 1.5 + v * h]);
      // vertical garden: bands of ferns, bromeliads and orchids between steel ribs
      m.surf(40, 40, (u, v) => {
        const [a, z] = prof(v * 0.86);
        const k = 1 + 0.06 * Math.sin(u * TAU * 9 + v * 20);
        return [ci + Math.cos(u * TAU) * a * k, cj + Math.sin(u * TAU) * a * k, z];
      }, (q) => {
        if ((q.u * 14) % 1 < 0.09) return 0xb08aa6;
        const n = cloudy(q.u * 16, q.z / 7, t);
        return mul(PL[(fl(n * 5) + (h2(fl(q.u * 40), fl(q.z / 2), t) % 3)) % 8], h2(fl(q.u * 60), fl(q.z), 3) % 3 ? 1 : 0.82);
      }, true);
      // canopy: rods curving up and out, tied by hoops
      const N = 26;
      const rod = (a: number, s: number): V3 => {
        const q = r * 0.8 + (R - r * 0.8) * s ** 1.55;
        return [ci + Math.cos(a) * q, cj + Math.sin(a) * q, 1.5 + neck * 0.86 + (h - neck * 0.86) * (1 - (1 - s) ** 1.7)];
      };
      const steel = { c: t % 2 ? 0xa8688f : 0x9a6aa6, spec: 0.3 } as MatO;
      for (let k = 0; k < N; k++) {
        const a = (k / N) * TAU;
        m.tube(Array.from({ length: 7 }, (_, s) => rod(a, s / 6)), 0.2, steel, 4);
        // the last stretch forks
        for (const f of [-1, 1]) m.tube([rod(a, 0.6), rod(a + (f * TAU) / N / 2, 1)], 0.16, steel, 3);
        if (k % 2 === 0) tips.push([rod(a, 1), k + t]);
      }
      for (const s of [0.45, 0.7, 0.86, 1]) m.tube(Array.from({ length: N + 1 }, (_, k) => rod((k / N) * TAU, s)), 0.2, steel, 4);
      // photovoltaic and planted plate inside the crown
      m.lathe(ci, cj, [[R * 0.52, h * 0.985], [R * 0.2, h * 0.95], [0, h * 0.95]], (q) => ((q.u * 20) % 1 < 0.12 ? 0xc9b6cc : 0x6b4f7c), 26);
    });
    // the OCBC Skyway hangs between two of the giants
    const [a, b] = [trees[1], trees[5]];
    const way = (u: number, s: number): V3 => {
      const bow = 11 * Math.sin(u * Math.PI);
      const i = lerp(a[0], b[0], u) + bow, j = lerp(a[1], b[1], u) - bow * 0.5;
      return [i + s * 0.8, j - s * 0.8, 74];
    };
    m.surf(50, 1, (u, v) => way(u, v * 2 - 1), '#e9d9a8');
    for (const s of [-1, 1]) {
      m.surf(50, 1, (u, v) => { const q = way(u, s); return [q[0], q[1], 72.6 + v * 5]; }, { cut: true, c: (q) => (q.z > 76.9 || q.z < 74.4 || (q.u * 50) % 1 < 0.25 ? 0xe2c46a : -1) });
      for (let k = 1; k < 8; k++) {
        const t = k < 4 ? a : b;
        m.tube([way(k / 8, s), [t[0], t[1], t[2] * 0.72]], 0.07, '#cfd6da', 3);
      }
    }
  }, 3, 2, (ctx, gx, gy, f) => {
    const c = ['#ffe9a8', '#ff9ed0', '#b9a2ff'];
    for (const [q, k] of tips) {
      const s = P(gx, gy, q[0], q[1], q[2]);
      px(ctx, s.x - 0.5, s.y - 0.5, 1.5, 1.5, c[(k + f) % 3]);
    }
  });
}

// ---------------------------------------------------------------- Vienna and Barcelona

const CROSS = (m: Mesh, i: number, j: number, z: number, s: number, c = '#f1ece0') => {
  m.tube([[i, j, z], [i, j, z + s * 5]], s * 0.32, c, 6);
  for (const [a, b] of [[1, 0], [0, 1]]) m.tube([[i - a * s, j - b * s, z + s * 3], [i + a * s, j + b * s, z + s * 3]], s * 0.32, c, 6);
};
const BITS = ['#3f7fb5', '#e8b93c', '#d8573f', '#f2ead8', '#4f9c6a', '#7fc0d6', '#e58a3c', '#f2ead8'].map(hx);
/** Trencadís: broken tile mosaic. */
const mosaic = (sz = 1.4, pal = BITS): Paint => (q) => pal[h2(fl(q.i * sz), fl(q.j * sz), fl((q.z / 2.45) * sz)) % pal.length];

/** Hundertwasserhaus: patches of colour with wavy joints, no two windows alike, a forest on the roof. */
function hundertwasser(): LandmarkSprite {
  const COL = ['#d9a43a', '#c8553d', '#e9e2d2', '#3f6fa8', '#d9c9a0', '#b04a55', '#7fa6bf', '#e08f4a', '#8c9aa0', '#cdb45a'].map(hx);
  const paint: Paint = (q) => {
    const u = along(q) + (q.ni > q.nj ? 40 : 0);
    // hand-drawn flats: edges wander, black-and-white tiles run along the joints
    const z = q.z + 1.6 * Math.sin(u * 0.55) + 0.8 * Math.sin(u * 1.3);
    const r = fl(z / 12);
    const uu = u + 0.7 * Math.sin(q.z * 0.28 + r);
    const k = fl((uu + (h2(r, 3) % 7)) / 9);
    const c = COL[h2(k, r, 21) % COL.length];
    const y = z - r * 12;
    if (y < 0.9) return fl(u * 1.6) % 2 ? 0x2f2f35 : 0xf3efe4;
    // windows, each its own size, frame colour and shape
    const w = 4.4;
    const cu = fl(u / w) * w + w / 2;
    const n = h2(fl(u / w), r, 5);
    const hw = 0.8 + (n % 4) * 0.16, zb = 2.6 + ((n >>> 4) % 3) * 0.5, zt = 6.6 + ((n >>> 7) % 3) * 0.7;
    const s = u - cu;
    const arch = n % 3 === 0;
    const inside = (g: number) => (arch ? inArc(s, y, hw + g, zb - g * 2, zt - 1.5) : Math.abs(s) < hw + g && y > zb - g * 2 && y < zt + g * 2);
    if (inside(0)) return Math.abs(s) < 0.13 || Math.abs(y - (zb + zt) / 2) < 0.3 ? 0xf3efe4 : mix(0x2c3844, 0x9cc0d2, cloudy(u, y / 3, 2) * 0.8);
    if (inside(0.36)) return [0xf3efe4, 0x3f6fa8, 0xc8553d, 0xe8c04a][(n >>> 11) % 4];
    return mul(c, cloudy(u * 0.8, q.z / 5, 6) > 0.7 ? 0.93 : 1);
  };
  return meshProp(80, 50, (m) => {
    m.box(0.5, 0.5, 0, 79, 49, 1.5, ashlar('#a49b8c', 2, 3), (q) => (Math.sin(q.i * 0.5 + Math.sin(q.j * 0.4) * 2) > 0.7 ? 0xb98a72 : ashlar('#c9bfae', 3, 2, 0.06, 0.88)(q)));
    /** Block with a wavy parapet and a planted roof. */
    const block = (i: number, j: number, a: number, b: number, h: number, seed: number) => {
      m.box(i, j, 1.5, a, b, h, paint, '#7a8f4e');
      const wave = (t: number) => h + 1.5 + 2 + 1.3 * Math.sin(t * 0.7 + seed);
      m.surf(30, 1, (u, v) => [i + u * a, j + b + 0.05, v ? wave(i + u * a) : h], '#f0e9da');
      m.surf(30, 1, (u, v) => [i + a + 0.05, j + u * b, v ? wave(j + u * b) : h], '#f0e9da');
      m.box(i + 0.5, j + 0.5, h + 1.5, a - 1, b - 1, 1, '#7a8f4e', (q) => (cloudy(q.i, q.j, 4) > 0.5 ? 0x6f9c48 : 0x5c883c));
      for (let k = 0; k < (a * b) / 34; k++) {
        const n = h2(k, seed, 8);
        const r = 1 + (n % 9) * 0.14;
        bush(m, i + 2 + (n % 97) / 97 * (a - 4), j + 2 + ((n >>> 8) % 97) / 97 * (b - 4), h + 2, r, ['#4a8439', '#6b9c47', '#8aa84a', '#3d7238'][n % 4], 3 + (n % 4));
      }
    };
    block(3, 4, 24, 26, 74, 1);
    block(27, 4, 26, 24, 88, 2);
    block(53, 4, 23, 26, 66, 3);
    block(9, 26, 20, 15, 48, 4);
    block(47, 26, 22, 14, 40, 5);
    // golden onion domes on their drums
    for (const [i, j, z, r] of [[27.5, 27.5, 88, 2.6], [52.5, 27, 88, 2.6], [9.5, 40.5, 48, 2.2]] as const) {
      m.drum(i, j, 1.5, r * 0.96, z + 6, paint, undefined, 20);
      m.lathe(i, j, [[r * 1.05, z + 7], [r * 1.35, z + 10], [r * 1.3, z + 13], [r * 0.8, z + 17], [r * 0.25, z + 21], [0.08, z + 26]], { c: (q) => ((q.u * 12) % 1 < 0.12 ? 0xb98a24 : 0xe2b33c), spec: 0.6 }, 24, true);
      m.ball([i, j, z + 26], [0.4, 0.4, 1], { c: 0xf2cf62, spec: 0.5 }, 8, 6);
    }
    // bright ceramic columns carry the entrance arcade
    const POT = ['#c8553d', '#3f6fa8', '#e0b23c', '#4f8f6a', '#7a4f8c'];
    for (let k = 0; k < 6; k++) {
      const i = 30.5 + k * 3;
      for (let s = 0; s < 4; s++) m.lathe(i, 34, [[0.6, 1.5 + s * 5], [1, 4 + s * 5], [0.6, 6.5 + s * 5]], { c: hx(POT[(k + s) % 5]), spec: 0.3 }, 12, true);
    }
    m.box(29, 28, 21.5, 18, 7.4, 3, '#efe7d6', '#6f9c48');
    for (const [i, j] of [[5, 46], [16, 46], [38, 45], [60, 45], [75, 42]]) bush(m, i, j, 1.5, 1.9, '#4f8a3c', 5);
    // the onion fountain on the square
    m.drum(45, 44, 1.5, 3, 2.5, mosaic(), '#5fa3c4', 20);
    m.lathe(45, 44, [[0.8, 3], [0.5, 8], [1.6, 9]], '#d9cfba', 12);
  });
}

/** Park Güell: the gingerbread gatehouses, dragon stair, and the bench terrace on its columns. */
function parkGuell(): LandmarkSprite {
  const rough: Paint = (q) => mul(0xb98f62, [0.78, 0.92, 1, 1.12][h2(fl((q.i - q.j) * 1.1), fl(q.z / 2.4), fl((q.i + q.j) / 2)) % 4]);
  const white = mosaic(1.7, ['#f4efe2', '#f4efe2', '#e6dfce', '#f9f6ec', '#d9e4e6'].map(hx));
  const icing: Paint = (q) => (cloudy(q.i * 0.8 + q.z * 0.2, q.j * 0.8, 3) > 0.55 ? white(q) : [0x9a5a3e, 0xb5714c, 0x7c4632][h2(fl(q.i * 1.6), fl(q.j * 1.6), fl(q.z / 2)) % 3]);
  return meshProp(80, 50, (m) => {
    m.box(0.5, 0.5, 0, 79, 49, 1.5, '#a08f6c', (q) => (cloudy(q.i / 8, q.j / 8, 4) > 0.62 ? 0x7fa653 : ashlar('#d9c79f', 3, 3, 0.05, 0.92)(q)));
    // hill and retaining wall behind, then the Doric hall under the terrace
    const Z = 38;
    m.box(2, 2, 1.5, 76, 10, Z - 6, rough, '#cdb88c');
    for (let k = 0; k < 13; k++)
      for (let r = 0; r < 2; r++) {
        const i = 17 + k * 3.9, j = 19.5 - r * 4;
        m.tube([[i, j + 0.6, 1.5], [i, j, Z - 9]], [0.95, 0.75], (q) => ((q.u * 9) % 1 < 0.3 ? 0xcdc4ae : q.v < 0.3 ? 0xf3eee0 : 0xe6dfcc), 12);
        m.box(i - 1.1, j - 1.1, Z - 9, 2.2, 2.2, 1.8, '#efe8d6');
      }
    m.box(14, 4, Z - 7, 52, 17.5, 5, (q) => (q.z < Z - 4 ? 0xded4bc : fl(along(q) * 1.2) % 2 ? 0xd9ccae : 0xeadfc6), ashlar('#dcc9a0', 3, 3, 0.04, 0.94));
    // the serpentine bench, skinned in broken tiles
    const line = (u: number): Pt => [15 + u * 50, 19.6 + 1.7 * Math.sin(u * 27)];
    m.surf(120, 6, (u, v) => {
      const [i, j] = line(u);
      const p = [[0, 0], [0.1, 4.6], [-0.4, 5], [-0.7, 4.2], [-0.8, 2.4], [-2, 2.2], [-2.1, 0]][Math.round(v * 6)];
      return [i, j + p[0], Z - 2 + p[1]];
    }, mosaic(1.5));
    // twin flights with the mosaic salamander between them
    for (let k = 0; k < 13; k++) for (const i of [31, 43]) m.box(i, 22 + (12 - k) * 1.5, 1.5, 7, 1.5, 1 + k * 1.9, worn('#e6dcc4'), (q) => ((q.j * 2) % 3 < 0.6 ? 0xc8bb9d : 0xe6dcc4));
    m.surf(2, 14, (u, v) => [38 + u * 5, 22 + v * 19, 1.5 + (1 - v) * 24 + 3], (q) => (fl(q.v * 9) % 2 ? white(q) : mosaic(1.5)(q)));
    for (const i of [30.4, 37.6, 42.6, 49.6]) m.face([[i, 22, 30], [i, 41.5, 5], [i, 41.5, 1.5], [i, 22, 1.5]], (q) => (fl(q.j / 2) + fl(q.z / 5) & 1 ? white(q) : mosaic(1.6)(q)));
    const scale = mosaic(2.2, ['#3f8fb5', '#e8b93c', '#4f9c6a', '#e58a3c', '#7fc0d6'].map(hx));
    m.tube([[40.5, 30, 22], [40.2, 32, 21.5], [40.8, 34.5, 18.5], [40.4, 36.5, 15.5], [40.5, 38, 14.5]], [0.3, 0.8, 1.3, 0.9, 0.7], scale, 10);
    for (const s of [-1, 1]) for (const j of [33.5, 36.4]) m.tube([[40.5 + s * 0.8, j, 19 - (j - 33) * 1.4], [40.5 + s * 2, j + 0.6, 16.5 - (j - 33) * 1.4]], 0.35, scale, 6);
    /** Gatehouse: rubble walls, mosaic trims, a mushroom-like sugar roof. */
    const lodge = (i: number, j: number, a: number, b: number, h: number) => {
      m.box(i, j, 1.5, a, b, h, (q) => {
        const s = ((along(q) % 4.4) + 4.4) % 4.4 - 2.2;
        for (const zb of [5, h - 11]) {
          if (inArc(s, q.z, 0.9, zb, zb + 5)) return Math.abs(s) < 0.13 ? 0xf0e9da : 0x33414c;
          if (inArc(s, q.z, 1.4, zb - 1.2, zb + 5)) return white(q);
        }
        return q.z > h - 1.5 ? white(q) : rough(q);
      });
      m.surf(56, 16, (u, v) => {
        const t = u * TAU;
        const c = Math.cos(t), s = Math.sin(t);
        const k = 1 / (Math.abs(c) ** 3.4 + Math.abs(s) ** 3.4) ** (1 / 3.4);
        const e = (1 - v) ** 0.62;
        return [i + a / 2 + c * k * (a / 2 + 1) * e, j + b / 2 + s * k * (b / 2 + 1) * e, 1.5 + h - 1 + 17 * Math.sin(v * 1.57) + 1.6 * Math.sin(t * 4) * (1 - v)];
      }, icing, true);
    };
    lodge(4, 27, 14, 14, 34);
    lodge(60, 26, 15, 13, 28);
    // the blue-and-white chequered spire with the four-armed cross
    const check: Paint = (q) => ((fl(q.u * 12) + fl(q.z / 4)) & 1 ? 0xf4f0e4 : 0x4f86b8);
    m.lathe(16.5, 28.5, [[2.3, 30], [1.9, 52], [1.7, 74], [1.3, 88], [0.7, 96]], check, 24, true);
    m.lathe(16.5, 28.5, [[2.5, 50], [2.5, 52], [1.7, 53]], white, 20);
    CROSS(m, 16.5, 28.5, 96, 1.3);
    m.lathe(67.5, 32.5, [[2.2, 42], [2.8, 47], [2.2, 51], [0.4, 53]], mosaic(1.8, ['#d8573f', '#f2ead8', '#d8573f'].map(hx)), 18, true);
    for (const [i, j] of [[4, 6], [9, 9], [70, 6], [75, 9], [62, 5]]) bush(m, i, j, Z - 6, 2, '#5a8f44', 4);
    for (const [i, j] of [[24, 44], [55, 45], [26, 30], [55, 29], [76, 44]]) bush(m, i, j, 1.5, 1.8, '#4f8a3c', 4);
  });
}

/** Casa Batlló between its neighbours: bone columns, mask balconies, sea-coloured mosaic, dragon roof. */
function casaBatllo(): LandmarkSprite {
  const i0 = 27, W = 27, J = 36;
  const sea = ['#5fa3a8', '#7fbcae', '#8f9fc4', '#c9d6c4', '#d9b27a', '#6b93b8', '#a8c8b8', '#e0d8c4'].map(hx);
  const H = 92;
  const mz = 32;
  return meshProp(80, 50, (m) => {
    m.box(0.5, 0.5, 0, 79, 49, 1.5, ashlar('#a49b8c', 2, 3), (q) => (q.j > 40 ? ashlar('#c9c2b4', 3, 2.4, 0.04, 0.88)(q) : ashlar('#b9b1a2', 3, 3)(q)));
    const flat = (c: string, w: number, fh: number, trim: number): Paint => (q) => {
      const u = along(q);
      const s = (((u % w) + w) % w) - w / 2;
      const y = q.z % fh;
      if (y < 1.2) return trim;
      if (Math.abs(s) < 0.95 && y > 3 && y < fh - 2.4) return Math.abs(s) < 0.13 ? 0xe9e1cf : 0x3d4953;
      if (Math.abs(s) < 1.4 && y > 1.8 && y < fh - 1.6) return trim;
      if (y < 4.2 && Math.abs(s) < 1.7) return 0x4a4440;
      return ashlar(c, 3, 2.4, 0.05, 0.92)(q);
    };
    // Casa Amatller with its stepped Flemish gable
    const am = flat('#c9a184', 4.6, 15.5, 0xe6d3b4);
    m.box(3, 13, 1.5, i0 - 3, J - 13, 78, am, worn('#a98a72'));
    for (let k = 0; k < 6; k++) m.box(3 + k * 2, J - 2.4, 79.5 + k * 4, i0 - 3 - k * 4, 2.4, 4, (q) => (fl(q.i * 0.8) + fl(q.z / 2) & 1 ? 0xe9dcc0 : 0xa8566a), '#d9c39c');
    const tiles: Paint = (q) => (q.z % 2.2 < 0.6 ? 0x8a4a3a : h2(fl(q.j * 1.3), fl(q.z / 2.2), 3) % 4 ? 0xb0634a : 0x9f5743);
    const mid = 3 + (i0 - 3) / 2;
    m.face([[mid, J - 2.4, 101], [mid, 13, 101], [i0, 13, 79.5], [i0, J - 2.4, 79.5]], tiles);
    m.face([[mid, J - 2.4, 101], [mid, 13, 101], [3, 13, 79.5], [3, J - 2.4, 79.5]], tiles);
    // the quiet house on the other side
    m.box(i0 + W, 13, 1.5, 78 - i0 - W, J - 14, 74, flat('#dccfb4', 4.6, 14.6, 0xf2e8d2), worn('#c9bb9e'));
    m.box(i0 + W, 12.6, 74, 78.4 - i0 - W, J - 13.2, 2.4, worn('#f0e6cf'), ashlar('#b98a72', 2, 2, 0.08, 0.88));
    // roof clutter: parapet, stair head, skylight, chimneys
    m.box(i0 + W, J - 1.4, 76.4, 78.4 - i0 - W, 0.8, 3, worn('#f0e6cf'));
    m.box(77.6, 12.6, 76.4, 0.8, J - 13.2, 3, worn('#e6dabf'));
    m.box(i0 + W + 3, 16, 76.4, 6, 6, 9, worn('#dccfb4'), tiles);
    m.box(i0 + W + 12, 18, 76.4, 7, 9, 2.4, '#d9dfe1', (q) => (q.i % 1.8 < 0.3 || q.j % 1.8 < 0.3 ? 0xe6ecee : 0x7fa3b6));
    for (const [x, y] of [[4, 28], [8, 30], [20, 15]]) m.box(i0 + W + x, y, 76.4, 1.6, 1.6, 7, '#b5745c');
    // the rippling facade
    m.box(i0, 13, 1.5, W, J - 15, H, '#cdbb97', ashlar('#b98a72', 2, 2, 0.08, 0.88));
    m.surf(90, 60, (u, v) => {
      const i = i0 + u * W;
      const z = 1.5 + v * H;
      return [i, J - 1.4 + 0.5 * Math.sin(u * 13 + v * 5) + 0.35 * Math.sin(v * 17) + (z > mz && z < 50 ? 1.1 * Math.sin(u * Math.PI) ** 0.5 : 0), z];
    }, (q) => {
      const x = q.i - i0 - W / 2, z = q.z;
      const w = 5;
      const s = ((((q.i - i0 - 1) % w) + w) % w) - w / 2;
      if (z < mz) {
        // stone arcade like open mouths, split by bone-thin columns
        if (z < 16) return inArc(s, z, 1.9, 1.5, 9) ? 0x2f2a28 : 0xe2d2ac;
        const oval = (Math.abs(x) / 11.6) ** 2.4 + ((z - 24) / 7) ** 2 < 1;
        return oval ? (Math.abs(s) < 0.2 || Math.abs(z - 27) < 0.35 ? 0xb58a4c : mix(0x3a3430, 0xc98f52, cloudy(q.i, z / 3, 5) * 0.7)) : 0xe6d7b2;
      }
      if (z < 50 && z > 37 && Math.abs(x) < 11 && Math.abs(s) < 2.1) return Math.abs(s) < 0.14 || Math.abs(z - 45) < 0.35 ? 0xb58a4c : 0x4a3f38;
      if (z > 54 && Math.abs(s) < 1.15 && (z - 54) % 13 > 1.5 && (z - 54) % 13 < 9.6) return Math.abs(s) < 0.14 ? 0xc9a066 : 0x3a444c;
      // sequins of glass drifting from blue at the top to cream below
      const n = h2(fl(q.i * 2.2), fl(z / 1.3), 3);
      const c = sea[n % 8];
      return mix(c, z < 52 ? 0xe2d2ac : 0x7fb0b4, 0.35);
    });
    for (let k = 0; k <= 5; k++) m.tube([[i0 + 1 + k * 5, J - 0.4, 1.5], [i0 + 1 + k * 5, J, 8], [i0 + 1 + k * 5, J - 0.4, 15.5]], [0.9, 0.5, 1], '#ecdfbd', 10);
    for (let k = 0; k < 6; k++) m.tube([[i0 + 5 + k * 3.4, J + 0.2, 17.5], [i0 + 5 + k * 3.4, J + 0.5, 23.5], [i0 + 5 + k * 3.4, J + 0.2, 30]], [0.5, 0.24, 0.5], '#f3e8ca', 8);
    m.surf(40, 1, (u, v) => [i0 + 1 + u * (W - 2), J + 0.4 + Math.sin(u * Math.PI) * 0.6 + v * 0.2, 31 + v * 2.6 + Math.sin(u * 25)], '#f0e4c4');
    // mask balconies
    for (let f = 0; f < 3; f++)
      for (let k = 0; k < 5; k++) {
        const i = i0 + 1 + k * 5 + 2.5;
        const z = 55 + f * 13;
        if (f === 2 && k % 4 === 0) continue;
        m.surf(14, 6, (u, v) => {
          const a = (u - 0.5) * Math.PI;
          const b = 0.75 + 0.35 * Math.sin(v * Math.PI);
          return [i + Math.sin(a) * 1.75 * b, J - 0.6 + Math.cos(a) * 0.95 * b, z + v * 4.6];
        }, (q) => {
          const x = Math.abs(q.i - i), y = q.v;
          return Math.hypot((x - 0.8) / 0.5, (y - 0.6) / 0.24) < 1 ? 0x4a453e : 0xe9dfc4;
        });
      }
    // the dragon's back: iridescent scales with a knuckled ridge
    const base = 1.5 + H;
    const hump = (u: number) => 9 + 13 * Math.sin(Math.min(1, u * 1.15) * Math.PI) ** 0.8;
    m.surf(70, 22, (u, v) => {
      const t = v * Math.PI;
      return [i0 + u * W, J - 7 + Math.cos(t) * -6, base - 2 + Math.sin(t) ** 0.8 * hump(u)];
    }, {
      spec: 0.45,
      c: (q) => {
        const r = fl(q.v * 26), k = (q.u * 26 + (r & 1) * 0.5);
        const c = mix(mix(0x3f8f7c, 0x4f7fb0, q.u), 0xc97a4a, Math.max(0, cloudy(q.u * 5, q.v * 5, 2) - 0.45) * 1.5);
        return Math.hypot((k % 1) - 0.5, (q.v * 26) % 1) < 0.36 ? mul(c, 1.25) : (q.v * 26) % 1 > 0.8 ? mul(c, 0.72) : c;
      },
    });
    const RID = ['#e0944a', '#6fae8f', '#c9574f', '#5f8fbf', '#e6c25a'];
    for (let k = 0; k < 17; k++) m.ball([i0 + 0.8 + k * 1.58, J - 7, base - 1 + hump((k + 0.5) / 17)], [0.95, 0.8, 2.1], { c: hx(RID[k % 5]), spec: 0.4 }, 10, 8);
    // the garlic-shaped turret and its cross
    const ti = i0 + 6.5, tj = J - 4.4;
    m.lathe(ti, tj, [[1.9, base - 6], [1.7, base + 12], [2.2, base + 18], [1.7, base + 23], [0.6, base + 28], [0.3, base + 30]], mosaic(2, ['#e6dcc0', '#f2ead4', '#c9b98f', '#d8c79c'].map(hx)), 20, true);
    CROSS(m, ti, tj, base + 28, 1.2, '#f6f0de');
    // street lamps and plane trees on the Passeig
    for (const i of [12, 46, 68]) bush(m, i, 45, 1.5, 2.1, i % 4 ? '#6b9c47' : '#4f8a3c', 7);
    for (const i of [24, 57]) {
      m.tube([[i, 45.6, 1.5], [i, 45.6, 16]], [0.3, 0.16], '#2f3338', 6);
      m.ball([i, 45.6, 17], [0.6, 0.6, 1.5], { c: 0xfff0c8, glow: true }, 8, 6);
    }
  });
}

export const halls: Record<string, (p: Params) => LandmarkSprite | null> = {
  sails: sydney,
  osloOpera: oslo,
  guggenheim,
  torus: future,
  glassHall: harpa,
  bean,
  louvre,
  lotus,
  atomium,
  vessel,
  parasol,
  cubes: (p) => (p.k === 'cubeHouses' ? cubeHouses() : habitat()),
  biomes: eden,
  supertrees,
  colorHouse: (p) => (p.k === 'parkGuell' ? parkGuell() : p.k === 'casaBatllo' ? casaBatllo() : hundertwasser()),
};
