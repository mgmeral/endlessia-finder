/** Isometric props for nature and sports: zoo animals, lake, mountain, pitches, nursery. */
import type { IsoItem } from '../../shared/world/iso/types';
import { h2, px, shade } from './raster';
import { ZS, cells, creature, crown, grit, hull, noise, pick, propMaker, wood, type Hit, type Kit, type KitSprite, type Mat, type V3 } from './scenery-kit';

type NatureSprite = KitSprite;
const prop = propMaker(140, 12);
/** Animals stand well over the edge of their small footprint. */
const beast = propMaker(140, 36, 16);

const WHITE = '#eef1f2';
const SKIN = ['#f0c8a4', '#c68e6a', '#7a4a2a', '#e6b48c'];

// ---------------------------------------------------------------- zoo animals

function giraffe(f: number, v: number) {
  return (k: Kit) => {
    const c = creature(k, 4, 4, v % 2 === 1);
    const base = '#e6b765';
    const hide = (x: number, y: number, z: number) => (cells((x + y * 0.4) * 0.75, z / ZS * 0.75, 3) < 0.17 ? '#f0dcae' : '#a8652c');
    const leg = (x: number, _y: number, z: number) => (z < 2.4 ? '#4a3426' : z > 24 ? hide(x, 0, z) : cells(x * 1.2, z / 4, 5) > 0.45 && z > 14 ? '#b8783a' : '#ecd09a');
    for (const [x, y] of [[-3.6, -1], [3.2, -1], [-3, 1.1], [3.7, 1.1]]) {
      c.limb([x * 0.92, y * 0.8, 30], [x, y, 15], 0.95, 0.5, leg);
      c.limb([x, y, 15], [x, y, 1.4], 0.46, 0.42, leg);
    }
    // sloping back: the shoulder stands higher than the hip
    c.ball(-2.4, 0, 34, 2.7, 1.8, 5.4, hide);
    c.ball(0.3, 0, 36.5, 3, 1.95, 6, hide);
    c.ball(2.7, 0, 39, 2.2, 1.7, 6.4, hide);
    const nod = f ? -1.2 : 0;
    c.limb([3.4, 0, 41], [7.2, 0, 65 + nod], 1.35, 0.72, hide);
    for (let n = 0; n < 14; n++) c.dot(2.6 + n * 0.29, 0, 45 + n * 1.75 + nod * (n / 14), 2, 3, '#7a4520');
    c.limb([7.2, 0, 67 + nod], [9.8, 0, 63 + nod], 0.95, 0.55, (x) => (x > 9.6 ? '#7a4a2c' : x > 8.4 ? '#edd5a4' : base));
    for (const s of [-1, 1]) {
      c.limb([6.9, s * 0.4, 69 + nod], [6.7, s * 0.5, 73 + nod], 0.2, 0.2, '#8a5a30');
      c.ball(6.7, s * 0.5, 73.4 + nod, 0.34, 0.34, 0.8, '#3a2418');
      c.limb([6.6, s * 0.7, 68 + nod], [6, s * 1.8, 68.6 + nod], 0.36, 0.2, '#d9a75a');
      c.dot(8, s * 0.86, 67 + nod, 2, 2, '#1b1512');
    }
    c.wire([-5, 0.4, 36], [-5.6 - f * 0.3, 0.6, 24], '#a8652c', 2);
    c.ball(-5.6 - f * 0.3, 0.6, 22.5, 0.4, 0.4, 2.2, '#2f2019');
  };
}
function elephant(f: number) {
  return (k: Kit) => {
    const c = creature(k, 6, 6); // always along X: turned the other way it would stand across its fence
    const G = '#8e8f92';
    const hide = (x: number, y: number, z: number) => (cells((x - y) * 0.6, z * 0.3, 7) < 0.07 ? '#808185' : noise(x * 0.5, z * 0.2, 2) > 0.7 ? '#9d9a94' : G);
    for (const [x, y] of [[-4.6, -1.9], [3.6, -1.9], [-4, 2], [4.2, 2]]) {
      c.limb([x, y, 19], [x, y, 2], 1.65, 1.4, hide);
      for (const d of [-0.7, 0, 0.7]) c.dot(x + 1.2, y + d + 0.4, 1, 2, 2, '#d8d2c4');
    }
    c.ball(-3.2, 0, 27, 4.2, 3.7, 10.5, hide);
    c.ball(0.6, 0, 28, 4.8, 3.9, 10.8, hide);
    c.ball(4, 0, 28, 3.2, 3.1, 9.6, hide);
    c.ball(7.6, 0, 33, 2.7, 2.5, 7.4, hide);
    c.ball(7.4, 0, 37.5, 1.9, 2, 4.4, hide);
    // ears: thin fans that flap between the frames
    const e = f ? 0.7 : 0;
    for (const s of [-1, 1]) c.ball(5.9 - e * 0.5, s * (2.9 + e), 31.5, 2.5, 0.5, 7.4, (x, _y, z) => (Math.hypot((x - 5.9) / 2.5, (z - 31.5) / 7.4) > 0.78 ? '#7c7d81' : '#a08f8c'));
    // trunk curling at the tip, tusks
    const t: V3[] = [[9.6, 0, 32], [11, 0, 25], [11.2, 0, 17], [10.9 + f * 0.6, 0, 10], [11.9 + f * 0.9, 0, 6 + f]];
    for (let n = 1; n < t.length; n++) c.limb(t[n - 1], t[n], 1.35 - n * 0.2, 1.15 - n * 0.2, (_x, _y, z) => (z % 2 < 0.5 ? '#77787c' : G));
    for (const s of [-1, 1]) {
      c.limb([9.2, s * 1.3, 27], [11, s * 1.7, 22.5], 0.42, 0.34, '#f1ead6');
      c.limb([11, s * 1.7, 22.5], [12.6, s * 1.6, 23.5], 0.34, 0.14, '#f1ead6');
      c.dot(9.4, s * 2, 34.5, 2, 2, '#1b1512');
    }
    c.wire([-7.2, 0.5, 30], [-7.9, 0.8 + f * 0.6, 17], '#77787c', 2);
    c.ball(-7.9, 0.8 + f * 0.6, 16, 0.3, 0.3, 1.8, '#3a3634');
  };
}
function lion(f: number, v: number) {
  return (k: Kit) => {
    const c = creature(k, 4, 4, v % 2 === 1);
    const T = '#cf9c52';
    const fur = (x: number, _y: number, z: number) => (z < 9 ? '#e3c088' : noise(x, z * 0.4, 1) > 0.68 ? '#c18e46' : T);
    const lioness = v % 5 === 0;
    for (const [x, y] of [[-3.8, -0.9], [2.4, -0.9], [-3.2, 1], [3, 1]]) {
      c.limb([x * 0.95, y * 0.8, 12], [x, y, 5.6], 0.95, 0.52, fur);
      c.limb([x, y, 5.6], [x + 0.1, y, 1], 0.5, 0.48, T);
      c.ball(x + 0.5, y, 1, 0.75, 0.6, 1.1, '#dcb06a');
    }
    c.ball(-2.6, 0, 12.6, 2.2, 1.6, 4.2, fur);
    c.ball(-0.2, 0, 12.3, 2.8, 1.5, 3.9, fur);
    c.ball(2.4, 0, 13, 1.9, 1.7, 4.6, fur);
    if (!lioness) {
      c.ball(3.9, 0, 15.6, 2.1, 2.2, 6, '#5e3419');
      for (let n = 0; n < 130; n++) {
        const an = h2(n, 5) % 628 / 100;
        const r = 0.6 + (h2(n, 6) % 45) / 100;
        c.dot(4 + (h2(n, 7) % 20) / 10 - 0.7, Math.cos(an) * 2.3 * r + 0.2, 15.6 + Math.sin(an) * 6 * r, 2, 3, pick(['#7a4420', '#8f5426', '#4a2814', '#a5662f'], n));
      }
    }
    c.ball(5.2, 0, 17.4, 1.35, 1.25, 3.1, T);
    c.ball(6.3, 0, 16.2, 0.9, 0.8, 1.6, '#ecd3a2');
    c.dot(7.1, 0, 17.2, 3, 2, '#3a241a');
    c.dot(7, 0.2, 15.6, 2, 1, '#6b3a2a');
    for (const s of [-1, 1]) { c.dot(6.1, s * 0.62, 18.6, 2, 2, '#24170f'); c.ball(4.6, s * 1.15, 20.4, 0.45, 0.4, 1.1, '#b98343'); }
    const t: V3[] = [[-4.6, 0, 13.6], [-6.3, 0.3, 11], [-7.2, 0.5 + f * 0.5, 12 + f * 2]];
    c.limb(t[0], t[1], 0.32, 0.26, T);
    c.limb(t[1], t[2], 0.26, 0.24, T);
    c.ball(t[2][0] - 0.2, t[2][1], t[2][2] + 0.8, 0.55, 0.55, 1.5, '#5e3419');
  };
}
function zebra(f: number, v: number) {
  return (k: Kit) => {
    const c = creature(k, 4, 4, v % 2 === 1);
    const stripe = (x: number, y: number, z: number, h: Hit) => {
      if (h.nz < -0.4) return '#f3f1ec';
      const s = Math.sin((x + (x < -1.6 ? (z - 20) * 0.28 : 0)) * 5 + noise(x * 0.6, z * 0.25, 4) * 2.6 + y * 0.4);
      return s > 0.05 ? '#26282b' : '#f3f1ec';
    };
    const leg = (_x: number, _y: number, z: number) => (z < 2 ? '#26282b' : z % 3 < 1.2 ? '#33363a' : '#f3f1ec');
    for (const [x, y] of [[-3.4, -0.8], [2.6, -0.8], [-2.9, 0.9], [3, 0.9]]) {
      c.limb([x * 0.95, y * 0.8, 15], [x - 0.1, y, 8], 0.85, 0.42, leg);
      c.limb([x - 0.1, y, 8], [x, y, 1], 0.38, 0.42, leg);
    }
    c.ball(-2.3, 0, 19, 2.2, 1.6, 4.8, stripe);
    c.ball(0.2, 0, 18.6, 2.7, 1.65, 4.6, stripe);
    c.ball(2.4, 0, 19.4, 1.8, 1.45, 4.6, stripe);
    const n = f ? -2 : 0;
    c.limb([3.2, 0, 21], [5.6, 0, 30 + n], 1.15, 0.8, (x, _y, z) => (Math.sin((x * 0.4 + z * 0.22) * 6.4) > 0.05 ? '#26282b' : '#f3f1ec'));
    for (let q = 0; q < 12; q++) c.dot(2.4 + q * 0.27, 0, 24.5 + q * 0.95 + n * (q / 12), 2, 4, q % 2 ? '#26282b' : '#f3f1ec');
    c.limb([5.6, 0, 31 + n], [8, 0, 27 + n], 0.9, 0.55, (x, _y, z) => (x > 7.6 ? '#3a3634' : Math.sin((x - z * 0.2) * 7) > 0.3 ? '#26282b' : '#f3f1ec'));
    for (const s of [-1, 1]) { c.limb([5.2, s * 0.5, 32.6 + n], [5, s * 0.8, 35 + n], 0.32, 0.2, '#f3f1ec'); c.dot(6.4, s * 0.8, 31 + n, 2, 2, '#121314'); }
    c.wire([-4.3, 0.3, 21], [-5 - f * 0.3, 0.4, 13], '#33363a', 2);
  };
}
function penguin(f: number, v: number) {
  return (k: Kit) => {
    const c = creature(k, 2, 2, v % 2 === 1);
    const w = f ? 0.2 : -0.2;
    for (const s of [-0.55, 0.55]) c.ball(0.5, s, 0.8, 0.75, 0.45, 0.8, '#e08a2c');
    c.ball(0, w * 0.4, 7, 1.35, 1.3, 6.4, (x, y, _z, h) => (h.f === 0 && x > 0.35 && Math.abs(y - w * 0.4) < 0.95 ? '#f6f6f1' : '#23272c'));
    c.ball(0.1, w, 14.6, 1, 0.95, 2.5, (x, y) => (x < 0.5 && Math.abs(y - w) > 0.5 && x > -0.2 ? '#f0b83e' : '#1d2125'));
    c.limb([0.9, w, 14.4], [2.1, w, 13.8], 0.26, 0.1, '#e08a2c');
    for (const s of [-1, 1]) {
      c.limb([0, s * 1.15, 10.4], [-0.2 + f * 0.3, s * (1.7 + f * 0.5), 4.6 + f], 0.42, 0.26, '#2b3036');
      c.dot(0.9, w + s * 0.55, 15.2, 1, 1, '#ffffff');
    }
  };
}
/** Two monkeys swinging under an old fig tree. */
function monkeyTree(f: number, v: number) {
  return (k: Kit) => {
    const bark: Mat = (h) => ((h.i * 2 + h.j + h.z * 0.12) % 1 < 0.28 ? '#46301f' : '#6d4c33');
    k.turn(4, 4, [[0, 2.2], [3, 1.4], [20, 1.05], [34, 1]], bark);
    const arms: V3[] = [[11.6, 0.4, 42], [0.2, 11.4, 41], [-1.4, 0.8, 46], [8.6, 6.6, 47]];
    for (const a of arms) { k.rod([4, 4, 31], [(4 + a[0]) / 2, (4 + a[1]) / 2, 39], 0.75, '#6d4c33', 0.55); k.rod([(4 + a[0]) / 2, (4 + a[1]) / 2, 39], a, 0.55, '#6d4c33', 0.35); }
    crown(k, [[4, 4, 55, 4.2], [9.4, 1.6, 50, 3.2], [1.4, 8.8, 49, 3.3], [-0.6, 1.4, 52, 3], [7.4, 6.6, 53, 3.1], [5, 2.8, 62, 3]], ['#1f4f2a', '#2f7238', '#4b9a45', '#86c65c'], v + 7);
    for (const [n, a] of [arms[0], arms[1]].entries()) {
      const sw = ((f + n) % 2 ? 1 : -1) * 0.9;
      const F = '#7a5030';
      const [i, j] = [a[0] - (n ? 0 : 1) * 1.4, a[1] - n * 1.4];
      const z = 27;
      const b: V3 = [i + sw, j - sw, z];
      k.rod([i, j, 41], [b[0], b[1], z + 4], 0.26, F);
      k.rod([b[0], b[1], z + 4], [b[0] + sw * 1.6, b[1] - sw * 1.4, z + 6], 0.26, F);
      k.ell(b[0], b[1], z, 1.05, 1.05, 3.4, (h) => (h.u + h.v > 1 ? '#c99b6d' : F));
      k.ell(b[0] + 0.2, b[1] + 0.2, z + 5.4, 0.95, 0.95, 2.3, (h) => (h.u + h.v > 0.7 && h.nz < 0.75 ? '#e0b48a' : F));
      for (const s of [-1, 1]) { k.ell(b[0] + s * 0.95, b[1] - s * 0.95, z + 5.6, 0.32, 0.32, 0.8, '#e0b48a'); k.dot(b[0] + 0.8 + s * 0.3, b[1] + 0.8 - s * 0.3, z + 6, 1, 1, '#1b1512'); k.rod([b[0] + s * 0.5, b[1] - s * 0.5, z - 2], [b[0] + s * 0.9 - sw * 0.4, b[1] - s * 0.9 + sw * 0.4, z - 7], 0.26, F); }
      k.path([[b[0] - 0.4, b[1] - 0.4, z - 2], [b[0] - 1.4, b[1], z - 7], [b[0] - 0.4, b[1] + 0.8, z - 10], [b[0] + 0.5, b[1] + 0.4, z - 8]], 0.16, F);
    }
  };
}
function animal(kind: string, it: IsoItem): NatureSprite {
  const map: Record<string, [(f: number, v: number) => (k: Kit) => void, number]> = {
    giraffe: [giraffe, 1], elephant: [elephant, 1.2], lion: [lion, 1.5], zebra: [zebra, 1], penguin: [penguin, 3], monkeyTree: [monkeyTree, 2],
  };
  const [fn, fps] = map[kind];
  const v = Number(it.p.v ?? 0);
  return beast(8, 8, (k, f) => fn(f, v)(k), 2, fps);
}
/** Post-and-rail enclosure in split chestnut. */
function fence(it: IsoItem): NatureSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    const c = '#9b6d45';
    const run = (p: V3, q: V3, n: number) => {
      for (let s = 0; s < n; s++)
        for (const [r, z] of [4, 8.6].entries()) {
          const at = (t: number, w: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, z + w];
          const hv = h2(s, r, Math.round(p[0] + p[1] * 3));
          k.rod(at(s / n, ((hv % 5) - 2) * 0.25), at((s + 1) / n, (((hv >> 4) % 5) - 2) * 0.25), 0.36, pick([c, '#a97b50', '#8d6039'], hv >> 8));
        }
      for (let s = 0; s <= n; s++) {
        const i = p[0] + ((q[0] - p[0]) * s) / n;
        const j = p[1] + ((q[1] - p[1]) * s) / n;
        k.tube(i, j, 0, 0.6, 11 + (h2(s, 3) % 2), (h) => (h.f ? ((h.u * 6) % 1 < 0.3 ? '#6d4a2f' : '#86603c') : '#c39a6a'), { r2: 0.5 });
      }
    };
    const na = Math.round(a / 7);
    const nb = Math.round(b / 7);
    run([0, 0, 0], [a, 0, 0], na);
    run([0, 0, 0], [0, b, 0], nb);
    run([a, 0, 0], [a, b, 0], nb);
    run([0, b, 0], [a, b, 0], na);
  }, 1, 1, false);
}

// ---------------------------------------------------------------- lake

/** Plank jetty on driven piles, with a ladder and mooring posts. */
function pier(it: IsoItem): NatureSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    const pile: Mat = (h) => (h.z < 1 ? '#33463a' : (h.f && (h.u * 7) % 1 < 0.3) ? '#4a3426' : h.f ? '#6b4d35' : '#9a7450');
    for (let j = 3; j < b; j += 9.5) for (const i of [0.6, a - 0.6]) k.tube(i, j, -4, 0.8, j > b - 9 ? 14 : 9.5, pile);
    for (const i of [1.4, a - 2.2]) k.box(i, 0, 1, 0.8, b, 1.4, '#5f4330');
    for (let j = 0, n = 0; j < b - 0.2; j += 1.5, n++) {
      const hv = h2(n, 21);
      const c = pick(['#a97b50', '#9b6d45', '#b98a5c', '#93673f', '#a4774d'], hv);
      const e = ((hv >> 5) % 4) * 0.12;
      k.box(e, j, 2.4, a - e - ((hv >> 8) % 4) * 0.12, 1.32, 1.6, (h) => (h.f === 0 && (Math.abs(h.u - 1.5) < 0.16 || Math.abs(h.u - a + 1.9) < 0.16) && Math.abs(h.v - 0.66) < 0.2 ? '#4a3426' : wood(c, 'i')(h)));
    }
    for (const j of [b - 8, b - 5.6]) k.rod([a + 0.3, j, 8], [a + 0.3, j, -3], 0.22, '#c9d1d5');
    for (let z = -1; z < 8; z += 2.6) k.wire([a + 0.4, b - 8, z], [a + 0.4, b - 5.6, z], '#c9d1d5', 2);
    for (let q = 0; q < 26; q++) k.ell(2.8 + Math.cos(q / 4.1) * 1.2, b - 4 + Math.sin(q / 4.1) * 1.2, 4.6, 0.34, 0.34, 0.8, q % 4 < 2 ? '#c69c62' : '#e4c48e');
  });
}
/** Clinker-built rowing boat: lapped planks outside, ribs and thwarts inside, oars shipped. */
function rowboat(): NatureSprite {
  return prop(20, 9, (k, f) => {
    const z = f % 2;
    const { sheer, wide } = hull(k, 0, 20, 4.5, 3.9, 6, 2.6, (h, inside, d) => {
      if (inside) return h.i % 2.2 < 0.4 ? '#7a5233' : d % 1.7 < 0.3 ? '#8a6240' : '#b58a5c';
      return d < 0.9 ? '#e8dcc0' : d % 1.8 < 0.35 ? '#7d251d' : '#b93a2c';
    }, 0.7, z);
    for (const [u, w] of [[0.2, 1.8], [0.48, 1.6], [0.76, 1.4]]) k.box(u * 20 - w / 2, 4.5 - wide(u) * 0.95, z + 3.6, w, wide(u) * 1.9, 0.9, wood('#c39a66', 'j'));
    for (const s of [-1, 1]) {
      const y = 4.5 + s * wide(0.52);
      k.rod([10.4, y, sheer(0.52)], [10.4, y, sheer(0.52) + 1.6], 0.22, '#8b979d');
      const p: V3 = [8, 4.5 + s * 1.4, z + 8.4];
      const q: V3 = [11.6, 4.5 + s * 9, z + 1.4];
      k.rod(p, q, 0.24, '#c9a06a');
      k.quad([q[0], q[1] - s * 0.6, q[2] + 0.8], [q[0] + 0.7, q[1] - s * 0.4, q[2] + 0.6], [q[0] + 1.4, q[1] + s * 2, q[2] - 0.6], [q[0] + 0.4, q[1] + s * 2.2, q[2] - 0.6], '#d6b283');
    }
    for (let n = 0; n < 16; n++) k.dot(1 + n * 1.2, 4.6 + wide((n * 1.2 + 1) / 20) + 0.6 + ((n + f) % 3) * 0.3, 0, 4, 1, '!#d8eefa');
  }, 2, 1);
}
/** Mallard drake or white duck with a small wake. */
function duck(it: IsoItem): NatureSprite {
  const drake = Number(it.p.v ?? 0) % 2 === 1;
  return prop(3, 3, (k, f) => {
    const z = f % 2 ? 0.6 : 0;
    const c = creature(k, 1.4, 1.4);
    c.ball(0, 0, 2 + z, 1.8, 1.05, 2.3, (x, y) => (drake ? (x > 0.9 ? '#6d4030' : Math.abs(y) > 0.7 ? '#c4c0b6' : '#8d857a') : Math.abs(y) > 0.75 && x < 0.6 ? '#e0e3e2' : '#f6f7f4'));
    c.limb([-1.4, 0, 2.6 + z], [-2.4, 0, 3.8 + z], 0.5, 0.15, drake ? '#2b2e31' : '#f6f7f4');
    c.limb([1.2, 0, 3 + z], [1.6, 0, 5.2 + z], 0.5, 0.42, drake ? '#24623f' : '#f6f7f4');
    c.ball(1.7, 0, 6.2 + z, 0.72, 0.62, 1.5, drake ? '#2f7d4f' : '#f6f7f4', { gloss: drake });
    if (drake) c.ball(1.3, 0, 4 + z, 0.6, 0.56, 0.5, '#f6f7f4');
    c.limb([2.3, 0, 5.9 + z], [3, 0, 5.6 + z], 0.28, 0.18, '#e09a2c');
    c.dot(2, 0.55, 6.6 + z, 1, 1, '#121314');
    for (let n = 0; n < 6; n++) { k.dot(-0.6 - n * 0.55, 1.4 + 1.2 + n * 0.2, 0, 3, 1, '!#dff1fa'); k.dot(-0.8 - n * 0.5, 1.4 - 1.1 - n * 0.2, 0, 3, 1, '!#dff1fa'); }
  }, 2, 1.5);
}
/** Bulrushes: arching blades and brown heads. */
function reeds(it: IsoItem): NatureSprite {
  const v = Number(it.p.v ?? 0);
  return prop(4, 4, (k) => {
    for (let n = 0; n < 16; n++) {
      const hv = h2(n, v, 9);
      const i = 0.4 + (hv % 32) / 10;
      const j = 0.4 + ((hv >> 5) % 32) / 10;
      const h = 11 + ((hv >> 10) % 9);
      const bend = (((hv >> 14) % 9) - 4) * 0.28;
      const c = pick(['#5c8f3c', '#7aab4a', '#48773a', '#9bbf5c'], hv >> 17);
      let p: V3 = [i, j, 0];
      for (let t = 1; t <= 5; t++) {
        const s = t / 5;
        const q: V3 = [i + bend * s * s, j - bend * s * s, h * s * (1 - 0.12 * Math.abs(bend) * s)];
        k.wire(p, q, c, t < 4 ? 2 : 1);
        p = q;
      }
      if (n % 4 === 0) {
        k.wire([i, j, 0], [i + bend * 0.2, j, h + 5], '#7aab4a', 1);
        k.rod([i + bend * 0.2, j, h + 2], [i + bend * 0.2, j, h + 6], 0.36, '#6d4124');
        k.wire([i + bend * 0.2, j, h + 7], [i + bend * 0.2, j, h + 9], '#c9a46b', 1);
      }
    }
  });
}
/** Ridge tent: taut canvas with seams, an open door with rolled flaps, guy ropes and pegs. */
function tent(it: IsoItem): NatureSprite {
  const col = String(it.p.c ?? '#e67e22');
  return prop(16, 14, (k) => {
    const H = 24;
    k.box(0.6, 1, 0, 15, 12, 0.6, shade(col, 0.45));
    const cloth = (h: Hit) => ((h.u * 4) % 1 < 0.03 ? shade(col, 0.72) : h.v > 0.94 ? shade(col, 0.6) : noise(h.u * 7, h.v * 4, 3) > 0.7 ? shade(col, 1.12) : col);
    for (const s of [0, 1]) k.skin(20, 12, (u, v) => {
      const sag = Math.sin(u * Math.PI) * 1.6 * (1 - v) + Math.sin(v * Math.PI) * 1.4;
      return [u * 16, 7 + (s ? 1 : -1) * (v * 6.8 - Math.sin(v * Math.PI) * 0.3), H * (1 - v) - sag + 0.2];
    }, cloth);
    // front gable: dark inside, flaps tied back to both sides
    k.quad([15.6, 7, H - 1], [15.6, 7, H - 1], [15.6, 13.2, 0], [15.6, 0.8, 0], (h) => {
      const w = (H - 1 - h.z) / (H - 1) * 6.2;
      const d = Math.abs(h.j - 7);
      if (d < w * 0.5 && h.z < H - 6) return d > w * 0.5 - 0.35 ? shade(col, 1.35) : h.z < 3 ? '#4a5a6a' : '#241d1b';
      return shade(col, 1.04);
    });
    for (const j of [4.2, 9.8]) k.ell(16, j, 7, 0.55, 0.6, 5, shade(col, 1.2));
    k.rod([16, 7, 0], [16, 7, H + 1], 0.24, '#c9a06a');
    k.wire([16, 7, H], [20, 7, 0], '#efe6cf', 1);
    for (const i of [1, 8, 15]) { k.wire([i, 13.6, 2], [i, 16.6, 0], '#efe6cf', 1); k.rod([i, 16.6, 0], [i, 16.9, 1.6], 0.2, '#8b979d'); }
  });
}
/** Ring of stones, crossed logs, a living flame and a thread of smoke. */
function campfire(): NatureSprite {
  return prop(6, 6, (k, f) => {
    k.tube(3, 3, 0, 2, 0.4, (h) => (h2(Math.floor(h.u * 4), Math.floor(h.v * 4), f) % 4 ? '#3a302b' : '!#d9552a'));
    for (let n = 0; n < 9; n++) { const an = (n / 9) * 6.283; k.ell(3 + Math.cos(an) * 2.7, 3 + Math.sin(an) * 2.7, 0.9, 0.75, 0.7, 1.7, grit(pick(['#8d8f8e', '#a19f98', '#777a7b'], n), 0.12, 3)); }
    for (let n = 0; n < 5; n++) { const an = n * 1.257 + 0.4; k.rod([3 + Math.cos(an) * 1.9, 3 + Math.sin(an) * 1.9, 0.8], [3 - Math.cos(an) * 0.3, 3 - Math.sin(an) * 0.3, 6], 0.38, n % 2 ? '#5a3a24' : '#7a5233'); }
    for (const [n, [r, h, c]] of ([[1.5, 13, '!#e2571e'], [1.1, 10.5, '!#f59a23'], [0.65, 7, '!#ffe27a']] as const).entries())
      k.skin(14, 10, (u, v) => {
        const w = r * Math.sin(Math.min(1, v * 1.25 + 0.12) * Math.PI) ** 0.8 * (1 - v * 0.25);
        const lick = Math.sin(v * 5 + f * 2.1 + n) * v * 0.7;
        return [3 + n * 0.3 + Math.cos(u * 6.283) * w + lick, 3 + n * 0.3 + Math.sin(u * 6.283) * w - lick, 1.5 + v * (h + ((f + n) % 3))];
      }, c);
    for (let n = 0; n < 6; n++) k.dot(3 + ((h2(n, f) % 30) - 15) / 10, 3 + ((h2(n, f, 1) % 30) - 15) / 10, 9 + (h2(n, f, 2) % 14), 1, 1, '!#ffc65a');
    k.after((ctx) => {
      const p = k.at(3, 3, 16);
      for (let n = 0; n < 9; n++) px(ctx, p.x + Math.sin(n * 0.9 + f * 2) * (1 + n * 0.25), p.y - n * 2 - f, 1.5 + n * 0.2, 1.5, `rgba(205,205,205,${(0.4 - n * 0.04).toFixed(2)})`);
    });
  }, 3, 6, false);
}

// ---------------------------------------------------------------- mountain

/**
 * Rock face for the climbers: a near-vertical wall in tilted strata, split by cracks and ledges,
 * running up into a broken, snow-dusted crest. The climbers hang on the plane j = b.
 */
function cliff(it: IsoItem): NatureSprite {
  const { a, b } = it;
  const v = Number(it.p.v ?? 0);
  /** Straight-line noise: gives flat facets instead of rounded bumps. */
  const facet = (x: number, y: number, s: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const r = (p: number, q: number) => (h2(xi + p, yi + q, s + v) % 1024) / 1023;
    const u = x - xi;
    const w = y - yi;
    return u + w < 1 ? r(0, 0) + (r(1, 0) - r(0, 0)) * u + (r(0, 1) - r(0, 0)) * w : r(1, 1) + (r(0, 1) - r(1, 1)) * (1 - u) + (r(1, 0) - r(1, 1)) * (1 - w);
  };
  return propMaker(140, 20)(a, b, (k) => {
    const taper = (i: number) => Math.min(1, 0.3 + i / 14, 0.1 + 0.82 * (Math.max(0, a - i) / 21) ** 0.75);
    const H = (i: number) => taper(i) * (80 + 16 * facet(i / 13, 1, 40));
    const crest = (i: number) => taper(i) * (12 + 34 * facet(i / 11, 5, 41) ** 1.3);
    const tilt = (i: number) => i * 0.16 + facet(i / 20, 2, 43) * 8;
    const front = (i: number, z: number) => {
      const s = z + tilt(i);
      const step = Math.floor(s / 17) + Math.min(1, (s % 17) / 14); // sheer band, then a ledge
      const pillar = Math.abs((i / 9 + facet(i / 9, 3, 48) * 0.7) % 1 - 0.5) * 2; // buttresses and gullies
      const line = Math.min(...[24, 50, 78, 94].map((c) => Math.abs(c - i))); // the climbing lines stay proud
      return b - 0.3 - step * 0.45 - Math.min(1, line / 7) * pillar * 2.6 - facet(i / 6.5, z / 24, 44) * 2.2 - facet(i / 2.6, z / 8, 45) * 1.2 - Math.max(0, 1 - (a - i) / 16) ** 2 * 13;
    };
    const nu = Math.round(a / 0.8);
    const cut = 0.62;
    const colors = ['#8c8780', '#9d968b', '#7d7a77', '#a59a88', '#8f8478', '#96928c'];
    k.skin(nu, 70, (u, w) => {
      const i = u * a;
      const top = H(i);
      if (w <= cut) { const z = (w / cut) * top; return [i, front(i, z), z]; }
      const t = (w - cut) / (1 - cut);
      const j0 = front(i, top);
      const up = Math.min(1, t / 0.6);
      return [i, j0 * (1 - t), top + crest(i) * (up ** 0.9) - (t > 0.6 ? (t - 0.6) * 20 : 0) + (facet(i / 4, t * 5, 46) - 0.4) * 7 * Math.sin(Math.min(1, t * 1.6) * Math.PI)];
    }, (h) => {
      const { i, z } = h;
      const s = z + tilt(i) + noise(i / 3, z / 5, 6) * 3;
      const high = h.v > cut;
      if (h.nz > (high ? 0.6 - Math.min(0.25, (z - 80) / 160) : 0.78) && z > 58 && noise(i / 2, h.j / 3 + z / 9, 8) > 0.34) return noise(i / 1.5, h.j, 3) > 0.78 ? '#d8e4ea' : '#f4f8fa';
      if (!high && h.nz > 0.62 && z < 58 && h2(Math.floor(i * 2), Math.floor(z / 2)) % 3) return pick(['#5f7d3c', '#78964a', '#4c6a34'], h2(Math.floor(i * 3), Math.floor(z), 2));
      const layer = Math.floor(s / 4.3);
      const c = pick(colors, h2(layer, v, 3));
      const f = s % 4.3;
      if (f < 0.55) return shade(c, 0.66);
      // joints: each thick bed is split into blocks of its own, a few run right through
      const bed = Math.floor(s / 17);
      const x = i + noise(i / 2, z / 4, 1) * 1.1;
      const w = 4 + (h2(bed, v, 5) % 4);
      const q = (x + (h2(bed, v) % 9)) / w;
      const e = (q - Math.floor(q)) * w;
      if (e < 0.26 && h2(Math.floor(q), bed, 6) % 4) return shade(c, 0.5);
      if (e < 0.7 && h2(Math.floor(q), bed, 6) % 4) return shade(c, 1.14);
      if (s % 17 < 0.9) return shade(c, 0.55);
      if (noise(i / 1.3, z / 26, 9) > 0.78) return shade(c, 0.86); // water stains
      const n = h2(Math.floor(i * 2.5), Math.floor(z / 1.5), 4) % 9;
      if (n === 0 && noise(i / 5, z / 11, 12) > 0.6) return '#a9a65a'; // lichen
      return n === 1 ? shade(c, 0.9) : n === 2 ? shade(c, 1.12) : c;
    });
    // the end of the massif, facing +X
    k.skin(10, 14, (u, w) => { const z = w * H(a); return [a - facet(u * 4, w * 4, 47) * 1.2 * Math.min(1, w * 4), front(a, z) * (1 - u), z]; }, (h) => shade(pick(colors, h2(Math.floor((h.z + 6) / 4.3), v, 3)), (h.z + 6) % 4.3 < 0.6 ? 0.66 : 1));
    // fallen blocks at the foot, clear of the climbing lines
    for (let n = 0; n < 20; n++) {
      const hv = h2(n, v, 60);
      const i = 3 + (hv % 1080) / 10;
      if ([24, 50, 78, 94].some((c) => Math.abs(c - i) < 5)) continue;
      const r = 0.8 + ((hv >> 11) % 16) / 10;
      boulder(k, i, b - 0.4 - r * 0.4, 0, r, r * 0.8, r * 1.5, hv % 1000, pick(colors, hv));
    }
  });
}
/** Angular boulder: a ball cut by random planes, mossy on the shoulders. */
function boulder(k: Kit, ci: number, cj: number, z: number, ri: number, rj: number, h: number, seed: number, c: string) {
  const cuts = Array.from({ length: 11 }, (_, n) => {
    const an = (h2(n, seed) % 628) / 100;
    const up = (h2(n, seed, 1) % 100) / 100;
    const s = Math.sqrt(1 - up * up);
    return [Math.cos(an) * s, Math.sin(an) * s, up, 0.66 + (h2(n, seed, 2) % 26) / 100];
  });
  k.skin(26, 14, (u, v) => {
    const el = v * 1.5708;
    const d = [Math.cos(u * 6.2832) * Math.cos(el), Math.sin(u * 6.2832) * Math.cos(el), Math.sin(el)];
    let r = 1;
    for (const [x, y, w, q] of cuts) { const g = d[0] * x + d[1] * y + d[2] * w; if (g > 0.01) r = Math.min(r, q / g); }
    return [ci + d[0] * r * ri, cj + d[1] * r * rj, z + d[2] * r * h];
  }, (q) => {
    if (cells(q.i * 0.6 + q.z * 0.1, q.j * 0.6 + q.z * 0.12, seed) < 0.05) return shade(c, 0.66);
    if (q.nz > 0.78 && noise(q.i, q.j, seed) > 0.62) return '#7c8f4e';
    const n = h2(Math.floor(q.i * 4 - q.j * 4), Math.floor(q.z * 1.4 + q.i * 2), seed) % 8;
    return n === 0 ? shade(c, 0.86) : n === 1 ? shade(c, 1.12) : c;
  });
}
function rope(it: IsoItem): NatureSprite {
  const h = Number(it.p.h ?? 40);
  return prop(2, 2, (k) => {
    for (let z = 0; z < h; z += 0.5) k.dot(1 + Math.sin(z / 9) * 0.2, 1 - Math.sin(z / 9) * 0.2, z, 2, 2, z % 3 < 1.2 ? '#f0a03c' : '#d9661f');
    // bolt and quickdraw at the top, spare rope at the bottom
    k.box(0.6, 0.6, h - 1, 0.9, 0.9, 2.4, '#c9d1d5');
    k.wire([1, 1, h - 1], [1, 1, h - 4], '#e23f3f', 2);
    for (let q = 0; q < 24; q++) k.dot(1.4 + Math.cos(q / 3) * (0.7 + q * 0.02), 1.4 + Math.sin(q / 3) * (0.7 + q * 0.02), 0.6, 2, 2, q % 3 ? '#d9661f' : '#f0a03c');
  }, 1, 1, false);
}
function rock(it: IsoItem): NatureSprite {
  const v = Number(it.p.v ?? 0);
  const col = ['#95938d', '#84827f', '#a39a8c'][v % 3];
  return prop(10, 8, (k) => {
    boulder(k, 4.6, 3.6, 0, 4.4, 3.5, 8 + (v % 5), v, col);
    boulder(k, 8, 6, 0, 1.8, 1.6, 4, v + 5, shade(col, 0.94));
    boulder(k, 2.4, 6.6, 0, 1.3, 1.2, 2.8, v + 9, shade(col, 1.05));
    for (let n = 0; n < 9; n++) { const i = 1 + (h2(n, v) % 80) / 10; k.wire([i, 7.4, 0], [i + 0.3, 7.6, 2 + (n % 3)], n % 2 ? '#5f8f3c' : '#7aab4a', 1); }
  });
}

// ---------------------------------------------------------------- sports

/** Football goal: round white posts, stanchions and a sagging net behind the line. */
function goal(it: IsoItem): NatureSprite {
  const d = Number(it.p.side) ? 1 : -1;
  return propMaker(140, 24)(4, 28, (k) => {
    const H = 23;
    const x = 0.5;
    const back = (z: number) => x + d * (1.8 + (1 - z / H) * 3.2);
    const o = { alpha: 0.72 };
    const net = '#f2f5f6';
    const sag = (t: number) => Math.sin(t * Math.PI) * 0.5 * d;
    for (let j = 0.5; j <= 27.5; j += 1.35) {
      let p: V3 = [back(0), j, 0];
      for (let z = 2.5; z <= H; z += 2.5) { const q: V3 = [back(z) + sag(z / H), j, z]; k.wire(p, q, net, 1, o); p = q; }
      k.wire(p, [x, j, H], net, 1, o);
    }
    for (let z = 0; z <= H; z += 3.1) k.wire([back(z) + sag(z / H), 0.5, z], [back(z) + sag(z / H), 27.5, z], net, 1, o);
    for (const j of [0.5, 27.5]) for (let z = 3; z < H; z += 3.1) k.wire([x, j, z], [back(z), j, z], net, 1, o);
    for (const j of [0.5, 27.5]) for (let t = 0.3; t < 1; t += 0.35) k.wire([x + (back(0) - x) * t, j, 0], [x + (back(H) - x) * t, j, H], net, 1, o);
    for (const j of [0.5, 27.5]) {
      k.rod([x, j, 0], [x, j, H], 0.45, WHITE);
      k.rod([x, j, H], [back(H), j, H - 0.6], 0.2, '#c3ccd0');
      k.rod([back(H), j, H - 0.6], [back(0), j, 0], 0.2, '#c3ccd0');
    }
    k.rod([x, 0.5, H], [x, 27.5, H], 0.45, WHITE);
    k.rod([back(0), 0.5, 0.4], [back(0), 27.5, 0.4], 0.22, '#c3ccd0');
  });
}
/** Basketball stand: padded pole, bracket, glass board with its square, orange rim and net. */
function hoop(it: IsoItem): NatureSprite {
  const side = Number(it.p.side ?? 0);
  return prop(6, 8, (k) => {
    const X = (x: number) => (side ? 6 - x : x);
    const bx = (x: number, j: number, z: number, a: number, b: number, h: number, m: Mat, o?: object) => k.box(side ? 6 - x - a : x, j, z, a, b, h, m, o);
    const Z = 46;
    bx(-0.6, 2, 0, 3, 4, 2, '#3a4248', { soft: 0.4 });
    bx(0, 3.2, 2, 1.5, 1.6, Z + 4, (h) => (h.v < 24 ? (h.v % 6 < 0.5 ? '#1d3f73' : '#2a5aa0') : '#59646b'), { soft: 0.3 });
    k.rod([X(1), 4, Z + 2], [X(2.2), 4, Z + 7], 0.35, '#59646b');
    const board = (h: Hit) => {
      const u = h.j;
      const z = h.z - Z;
      if (u < 0.5 || u > 7.5 || z < 1 || z > 17.4) return '#e8ecee';
      const e = Math.max(Math.abs(u - 4) / 1.7, Math.abs(z - 7) / 4.2);
      return e < 1 && e > 0.76 ? '#d63a2e' : (u * 1.4 + z * 0.4) % 7 < 0.9 ? '#e6f3f8' : '#b4d1dd';
    };
    k.box(side ? 3.3 : 2.2, 0, Z, 0.5, 8, 18.4, (h) => (h.f === 1 ? board(h) : '#cfd6da'));
    if (side) bx(1.9, 3, Z + 2, 0.7, 2, 6, '#59646b');
    const c: V3 = [X(4.6), 4, Z + 3];
    for (let n = 0; n < 12; n++) {
      const an = (n / 12) * 6.2832;
      const p = (r: number, w: number, dz: number): V3 => [c[0] + Math.cos(an + w) * r, c[1] + Math.sin(an + w) * r, c[2] + dz];
      k.wire(p(1.6, 0, 0), p(1.15, 0.26, -4), '#f7f8f6', 1);
      k.wire(p(1.6, 0, 0), p(1.15, -0.26, -4), '#f7f8f6', 1);
      k.wire(p(1.15, 0.26, -4), p(0.95, 0, -8), '#e3e7e7', 1);
      k.wire(p(1.15, -0.26, -4), p(0.95, 0, -8), '#e3e7e7', 1);
    }
    for (let n = 0; n < 44; n++) k.ell(c[0] + Math.cos(n / 7) * 1.65, c[1] + Math.sin(n / 7) * 1.65, c[2], 0.2, 0.2, 0.5, '#e8641f');
    k.rod([X(2.7), 4, c[2]], [X(3), 4, c[2]], 0.3, '#e8641f');
  });
}
/** Volleyball net on padded posts, white tapes top and bottom, striped antennae. */
function volleyNet(it: IsoItem): NatureSprite {
  const b = it.b;
  return prop(4, b, (k) => {
    const o = { alpha: 0.8 };
    const z0 = 22;
    const z1 = 38;
    const dip = (j: number) => -Math.sin((j / b) * Math.PI) * 1.1;
    for (let j = 1; j < b - 0.5; j += 1) k.wire([1.5, j, z0 + dip(j)], [1.5, j, z1 + dip(j)], '#30363b', 1, o);
    for (let z = z0 + 1.6; z < z1; z += 2.1) for (let j = 1; j < b - 4; j += 4) k.wire([1.5, j, z + dip(j)], [1.5, j + 4, z + dip(j + 4)], '#30363b', 1, o);
    for (const [z, h] of [[z0 - 0.4, 1.2], [z1 - 1, 2.2]]) k.skin(40, 1, (u, v) => [1.55, 1 + u * (b - 2), z + v * h + dip(1 + u * (b - 2))], '#fbfbf7');
    for (const j of [0.6, b - 0.6]) {
      k.rod([1.5, j, 0], [1.5, j, z1 + 3], 0.4, '#c3ccd0');
      k.tube(1.5, j, 0, 0.95, 24, (h) => (h.f && h.v % 8 < 0.7 ? '#17508a' : '#2468ad'));
      k.tube(1.5, j, 0, 1.6, 1, '#59646b');
    }
    for (const j of [6, b - 6]) for (let z = z0; z < z1 + 10; z += 2) k.wire([1.6, j, z], [1.6, j, z + 2], Math.floor(z / 2) % 2 ? '#d63a2e' : '#fbfbf7', 2);
  }, 1, 1, false);
}
function ball(it: IsoItem): NatureSprite {
  const sport = String(it.p.sport ?? 'football');
  return prop(2, 2, (k, f) => {
    const z = (sport === 'volleyball' ? [8, 30, 44, 30][f] : sport === 'basketball' ? [2, 10, 16, 10][f] : [1, 3, 1, 0][f]) + 2.2;
    const t = f * 0.8;
    const m = (h: Hit) => {
      const x = h.u * Math.cos(t) - h.nz * Math.sin(t);
      const y = h.u * Math.sin(t) + h.nz * Math.cos(t);
      if (sport === 'football') return cells(x * 1.5 + 5, y * 1.5 + h.v * 1.4 + 5, 3) > 0.42 ? '#26292c' : '#f6f7f5';
      if (sport === 'basketball') return Math.abs(x) < 0.12 || Math.abs(y) < 0.12 ? '#4a2614' : '#d9702a';
      return pick(['#f3f1e6', '#e9c23c', '#2f6fb5'], Math.floor((Math.atan2(y, x) + 3.2) * 1.4));
    };
    k.ell(1, 1, z, 0.95, 0.95, 2.3, m, { gloss: true });
    k.after((ctx) => { const s = k.at(1, 1); const w = Math.max(1.5, 3 - z / 22); px(ctx, s.x - w, s.y, w * 2, 1, 'rgba(0,0,0,0.3)'); px(ctx, s.x - w * 0.6, s.y - 0.5, w * 1.2, 2, 'rgba(0,0,0,0.12)'); });
  }, 4, 6);
}
/** Stand with three rows of tip-up seats and a crowd that jumps up here and there. */
function bleachers(it: IsoItem): NatureSprite {
  const a = it.a;
  const v = Number(it.p.v ?? 0);
  return prop(a, 8, (k, f) => {
    const rows = 3;
    for (let r = rows - 1; r >= 0; r--) {
      const j = 6 - r * 3;
      const z = r * 6;
      k.box(0, j, 0, a, r ? 3 : 2.4, z + 4, (h) => {
        if (h.f === 0) return h.u % 9 < 1.2 ? '#d5dadb' : h.v > 2.4 ? '#e0b32c' : '#a5adb0';
        return h.f === 2 && h.v % 5 < 0.4 ? '#747e83' : h.u % 12 < 0.25 ? '#7f898e' : grit('#949da1', 0.06)(h);
      });
      for (let i = 1.6, n = 0; i < a - 1.6; i += 2.6, n++) {
        if (i % 9 < 1.8) continue; // stairways
        const hv = h2(n, r, v);
        const seat = '#2a66a5';
        k.box(i - 0.95, j + 0.1, z + 4, 1.9, 0.4, 6.4, seat);
        if (hv % 6 === 0) { k.box(i - 0.95, j + 0.4, z + 6, 1.9, 1.3, 0.8, '#3c7cbe'); continue; }
        const shirt = pick(['#c8402f', '#2f6fb5', '#e0b23a', '#3b8f5a', '#e6e8e4', '#30363c', '#c8402f', '#7d4a9c'], hv >> 4);
        const skin = pick(SKIN, hv >> 8);
        const hair = pick(['#2a211d', '#6b4a32', '#c9a25b', '#1b1d20', '#8b8f92', shirt], hv >> 11);
        const up = (hv + f) % 5 === 0;
        const zz = z + 6 + (up ? 4 : 0);
        const jj = j + 1.1;
        k.box(i - 0.8, jj + 0.2, z + 4.4, 1.6, up ? 0.8 : 1.4, up ? 6 : 2.6, pick(['#2f3a4c', '#4a4f55', '#5b4636'], hv >> 14));
        k.ell(i, jj, zz + 4, 1, 0.75, 4.2, shirt);
        k.ell(i, jj + 0.1, zz + 9.6, 0.68, 0.68, 1.7, (h) => (h.nz > 0.5 || h.v < -0.25 ? hair : skin));
        if (up) for (const s of [-1, 1]) k.rod([i + s * 0.9, jj, zz + 6.4], [i + s * 1.25, jj + 0.1, zz + 13 + ((hv >> 3) + f) % 2], 0.28, skin);
        else if (hv % 7 === 1) k.quad([i - 1.5, jj + 0.9, zz + 5.6], [i + 1.5, jj + 0.9, zz + 5.6], [i + 1.5, jj + 0.9, zz + 3.6], [i - 1.5, jj + 0.9, zz + 3.6], (h) => (Math.floor(h.u * 6) % 2 ? shirt : '#f3f2ec')); // scarf
        else for (const s of [-1, 1]) k.rod([i + s * 0.9, jj + 0.1, zz + 5.4], [i + s * 0.5, jj + 1, zz + 2], 0.26, s > 0 ? shirt : skin);
      }
    }
    for (const z of [6, 10]) k.wire([0.4, 8.2, z], [a - 0.4, 8.2, z], '#dfe5e7', 2);
    for (let i = 0.4; i <= a; i += (a - 0.8) / 14) k.wire([i, 8.2, 0], [i, 8.2, 10], '#c3ccd0', 2);
  }, 3, 2);
}

// ---------------------------------------------------------------- nursery

/** Slatted cot with a mattress, bumper blanket, a sleeping baby and a mobile over it. */
function crib(it: IsoItem): NatureSprite {
  const col = String(it.p.c ?? '#ffd1dc');
  const alongY = it.p.axis === 'y';
  const a = alongY ? 9 : 14;
  const b = alongY ? 14 : 9;
  return prop(a, b, (k, f) => {
    const w = '#f4f2ec';
    const Z = 21;
    const slats = (i0: number, j0: number, i1: number, j1: number) => {
      const n = Math.round(Math.max(Math.abs(i1 - i0), Math.abs(j1 - j0)) / 1.15);
      for (let q = 1; q < n; q++) { const t = q / n; k.wire([i0 + (i1 - i0) * t, j0 + (j1 - j0) * t, 5], [i0 + (i1 - i0) * t, j0 + (j1 - j0) * t, Z], w, 2); }
      for (const z of [5, Z]) k.rod([i0, j0, z], [i1, j1, z], 0.38, w);
    };
    const [x0, x1, y0, y1] = [0.5, a - 0.5, 0.5, b - 0.5];
    slats(x0, y0, x1, y0);
    slats(x0, y0, x0, y1);
    k.box(0.7, 0.7, 5, a - 1.4, b - 1.4, 3.4, (h) => (h.f === 0 ? '#fbfaf5' : '#e4e1d8'), { soft: 0.4 });
    const L = alongY ? b : a;
    const at = (u: number, s: number, z: number): V3 => (alongY ? [s, u, z] : [u, s, z]);
    const mid = 4.5;
    k.ell(...at(2.6, mid, 9), alongY ? 2.4 : 1.4, alongY ? 1.4 : 2.4, 1.4, '#ffffff');
    if (it.p.baby) {
      k.ell(...at(3, mid, 11), 1.15, 1.15, 2.7, (h) => (h.nz > 0.8 && (alongY ? h.v : h.u) < 0.1 ? '#8a5f3c' : '#f2c9a8'));
      const face = at(3.7, mid, 12);
      if (f) { k.dot(face[0] + 0.3, face[1] - 0.3, 12.2, 1, 1, '#2d2320'); k.dot(face[0] - 0.3, face[1] + 0.3, 12.2, 1, 1, '#2d2320'); }
      k.ell(...at(7, mid, 9.2), alongY ? 1.7 : 3.4, alongY ? 3.4 : 1.7, 3 + f * 0.4, col);
    }
    k.skin(14, 10, (u, s) => {
      const p = at(5 + u * (L - 6), 1 + s * 7, 8.8 + (it.p.baby ? Math.max(0, 1 - ((u - 0.25) / 0.55) ** 2) * Math.max(0, 1 - ((s - 0.5) / 0.32) ** 2) * (3.4 + f * 0.3) : 0) + Math.sin(u * 9 + s * 5) * 0.25);
      return p;
    }, (h) => ((h.u * 5) % 1 < 0.5 !== (h.v * 5) % 1 < 0.5 ? col : shade(col, 0.88)));
    slats(x1, y0, x1, y1);
    slats(x0, y1, x1, y1);
    for (const i of [x0, x1]) for (const j of [y0, y1]) { k.rod([i, j, 0], [i, j, Z + 2], 0.45, w); k.ell(i, j, Z + 3, 0.6, 0.6, 1.4, '#e3c48f'); }
    // mobile
    const m = at(1, 0.5, Z);
    const c = at(3.4, mid, Z + 13);
    k.path([m, [m[0], m[1], Z + 14], [c[0], c[1], Z + 15]], 0.2, '#e3c48f');
    for (let n = 0; n < 4; n++) {
      const an = n * 1.571 + f * 0.5;
      const q: V3 = [c[0] + Math.cos(an) * 1.9, c[1] + Math.sin(an) * 1.9, Z + 10 - (n % 2) * 1.5];
      k.wire([c[0], c[1], Z + 15], [q[0], q[1], Z + 14], '#c9a46b', 1);
      k.wire([q[0], q[1], Z + 14], q, '#d5dadb', 1);
      k.ell(...q, 0.55, 0.55, 1.4, pick(['#f0c04a', '#7fb8e0', '#ef8f8f', '#9ad0a0'], n));
    }
  }, 2, 0.5);
}
/** Changing table: drawers and open shelf with nappies, a wipe-clean mat with raised sides. */
function changingTable(): NatureSprite {
  return prop(12, 8, (k) => {
    k.box(0.3, 0.3, 0, 11.4, 7.4, 16, (h) => {
      if (h.f !== 2) return '#eff1ee';
      if (h.u < 0.5 || h.u > 10.9 || h.v < 1) return '#dfe3e1';
      if (h.v > 8) {
        const y = (h.v - 8) % 4;
        return y < 0.4 || Math.abs(h.u - 5.7) < 0.12 ? '#b9c9c9' : y > 1.5 && y < 2.6 && Math.abs((h.u % 5.7) - 2.85) < 0.4 ? '#c9a46b' : '#bfe0e0';
      }
      // folded towels and nappies on the open shelf
      if (h.v > 7 || h.v < 1.6) return '#e4e8e6';
      const s = Math.floor(h.u / 2.7);
      const y = h.v - 1.6;
      if (h.u % 2.7 > 0.4 && y < 4.4 - (s % 2)) return y % 1.3 < 0.3 ? '#b9b4aa' : pick(['#f6f4ee', '#f3c3cd', '#cfe3f2', '#f5e6b0'], s + Math.floor(y / 1.3));
      return '#7d8b8b';
    });
    k.box(0, 0, 16, 12, 8, 1.2, '#f6f5f0', { soft: 0.2 });
    k.box(0, 0, 17.2, 12, 0.6, 4, '#f6f5f0');
    k.box(0, 0, 17.2, 0.6, 8, 3, '#f6f5f0');
    k.skin(14, 12, (u, v) => [1 + u * 8, 1 + v * 6, 18.4 + 2.2 * Math.abs(v * 2 - 1) ** 3], (h) => ((Math.floor(h.u * 8) + Math.floor(h.v * 6)) % 3 === 0 ? '#ffe3e8' : '#f7c3cf'));
    k.quad([1, 7, 20.4], [9, 7, 20.4], [9, 7.2, 17.2], [1, 7.2, 17.2], '#eeb1bf');
    k.tube(10.4, 2.2, 17.2, 0.6, 5, '#bfe0e0', { r2: 0.5 });
    k.tube(10.4, 2.2, 22.2, 0.28, 1.4, '#ffffff');
    k.tube(10.5, 4.2, 17.2, 0.65, 3.6, '#f5e6b0');
    k.box(9.7, 5.4, 17.2, 1.7, 1.8, 1.6, '#cfe3f2', { soft: 0.3 });
  });
}
/** Crawling baby in a romper. */
function babyCrawl(it: IsoItem): NatureSprite {
  const v = Number(it.p.v ?? 0);
  const shirt = ['#f3b6c4', '#a9d8dc', '#f2dc8c', '#b7dfc2'][v % 4];
  const skin = pick(SKIN, v >> 2);
  return prop(4, 4, (k, f) => {
    const c = creature(k, 2, 2, v % 3 === 1);
    const s = f ? 0.4 : -0.4;
    for (const y of [-0.7, 0.7]) {
      const d = y > 0 ? s : -s;
      c.limb([-1, y, 3.2], [-1.2 + d, y, 0.9], 0.62, 0.5, shirt);
      c.limb([-1.2 + d, y, 0.9], [-2.3 + d, y, 0.7], 0.42, 0.36, skin);
      c.limb([0.9, y, 4], [1.3 - d, y, 0.7], 0.4, 0.34, (_x, _y, z) => (z > 2.6 ? shirt : skin));
    }
    c.ball(-0.8, 0, 4, 1.3, 1.15, 2.7, (x, y, z) => (z > 5.4 && Math.abs(y) < 0.4 && Math.abs(x + 1) < 0.4 ? '#ffffff' : shirt));
    c.ball(0.5, 0, 4.4, 1.2, 0.95, 2.2, shirt);
    c.ball(2, 0, 7, 1.15, 1.1, 2.8, (x, _y, z) => (z > 8.4 && x < 2.4 ? pick(['#6b4a32', '#2a211d', '#d9b36a'], v) : skin));
    for (const y of [-0.5, 0.5]) { c.dot(2.95, y, 7.2, 1, 2, '#241c18'); c.ball(2, y * 2.2, 6.8, 0.25, 0.25, 0.7, skin); }
    c.dot(3.1, 0, 5.9, 2, 1, '#c9705f');
  }, 2, 2);
}
/** Bentwood rocking chair with a cushion, tipping gently on its runners. Faces +Y. */
function rockingChair(): NatureSprite {
  return prop(10, 10, (k, f) => {
    const c = '#a8713f';
    const t = f ? 0.05 : -0.03;
    const R = (i: number, j: number, z: number): V3 => [i, j - (z / ZS) * t, z + (j - 5) * t * ZS];
    for (const i of [1.4, 8.6]) {
      const pts: V3[] = [];
      for (let q = 0; q <= 10; q++) { const s = q / 10; pts.push(R(i, -0.6 + s * 11.6, 0.6 + 5 * (s * 2 - 1) ** 4 + 1.2 * (s * 2 - 1) ** 2)); }
      k.path(pts, 0.36, c);
      for (const j of [2, 8]) k.rod(R(i, j, 1.4), R(i, j, 6.4), 0.36, c);
      k.rod(R(i, 1.6, 6.4), R(i, 0, 31), 0.42, c);
      k.rod(R(i, 8, 6.4), R(i, 8, 13), 0.32, c);
      k.path([R(i, 1, 14), R(i, 5, 14.4), R(i, 9, 13)], 0.45, '#b98046');
    }
    k.quad(R(0.8, 1, 6.2), R(9.2, 1, 6.2), R(9.2, 9, 7), R(0.8, 9, 7), wood('#b98046', 'i', 1.4));
    k.quad(R(0.8, 9, 7), R(9.2, 9, 7), R(9.2, 9, 5.6), R(0.8, 9, 5.6), c);
    const p = R(5, 5.2, 7.6);
    k.ell(p[0], p[1], p[2], 3.4, 3.2, 1.6, (h) => (Math.hypot(h.u, h.v) < 0.25 ? '#8fa8b8' : (h.u * 1.3 + 9) % 1 < 0.35 ? '#e8e2d3' : '#a9c3d2'));
    for (let i = 2.6; i < 8; i += 1.2) k.rod(R(i, 1.5, 7), R(i, 0.15, 29), 0.24, c);
    k.rod(R(1, 0, 30), R(9, 0, 30), 0.75, '#b98046');
    k.quad(R(2, 0.7, 28), R(8, 0.7, 28), R(8, 1.4, 17), R(2, 1.4, 17), (h) => ((h.v * 7) % 1 < 0.3 ? '#d98f8f' : (h.u * 6) % 1 < 0.18 ? '#f1e9d8' : '#c9736f')); // knitted throw
  }, 2, 1);
}

/** Nursery toy shelf against a wall: three shelves of soft toys, blocks and picture books. */
function toyShelf(it: IsoItem): NatureSprite {
  const { a, b } = it;
  const alongY = it.p.axis === 'y';
  const v = Number(it.p.v ?? 0);
  const TOYS = ['#e2685f', '#5b9bd5', '#f0c85a', '#5bbf95', '#9a86d6', '#ea86ab', '#ee9a6a'];
  const len = alongY ? b : a;
  const dep = alongY ? a : b;
  return prop(a, b, (k) => {
    const w = '#f2efe6';
    const bx = (u: number, s: number, z: number, lu: number, ls: number, h: number, m: Mat, o?: object) => (alongY ? k.box(s, u, z, ls, lu, h, m, o) : k.box(u, s, z, lu, ls, h, m, o));
    const at = (u: number, s: number, z: number): V3 => (alongY ? [s, u, z] : [u, s, z]);
    bx(0, 0, 0, len, 0.6, 30, '#dcd7ca');
    for (const u of [0, len / 2 - 0.3, len - 0.6]) bx(u, 0, 0, 0.6, dep, 30, w);
    for (const z of [0, 9.6, 19.2, 29]) bx(0, 0, z, len, dep, 1.2, w);
    for (const [row, z] of [1.2, 10.8, 20.4].entries())
      for (let u = 1.2; u < len - 2.6; u += 2.9) {
        if (Math.abs(u + 1.2 - len / 2) < 1.3) u = len / 2 + 0.6;
        if (u > len - 2.8) break;
        const hv = h2(Math.floor(u * 3), row, v);
        const c = pick(TOYS, hv);
        const kind = (hv >> 4) % 4;
        const m = dep - 1.7;
        if (kind === 0) {
          // teddy
          const p = at(u + 1.1, m, z);
          const q = pick(['#b98a5c', '#d9b48a', '#8f8a86'], hv >> 7);
          k.ell(p[0], p[1], z + 2, 0.95, 0.95, 2.2, q);
          k.ell(p[0], p[1], z + 5.2, 0.8, 0.8, 1.8, q);
          for (const s of [-0.65, 0.65]) k.ell(...at(u + 1.1 + s, m, z + 6.8), 0.32, 0.32, 0.8, q);
          k.ell(...at(u + 1.1, m + 0.7, z + 4.9), 0.4, 0.4, 0.8, '#ead9bd');
          for (const s of [-0.7, 0.7]) k.ell(...at(u + 1.1 + s, m + 0.9, z + 0.9), 0.45, 0.45, 0.9, '#ead9bd');
        } else if (kind === 1) {
          for (let n = 0; n < 3; n++) bx(u + (n === 2 ? 0.6 : (n % 2) * 1.2), m - 0.4, z + (n === 2 ? 2.8 : 0), 1.15, 1.15, 2.8, pick(TOYS, hv + n * 2));
        } else if (kind === 2) {
          for (let n = 0; n < 5; n++) bx(u + n * 0.48, 1.4, z, 0.44, dep - 2.4, 5.4 + (h2(n, hv) % 3), (h) => (h.f && h.v > 3.4 && h.v < 4.2 ? '#f4f0e4' : pick(TOYS, hv + n)));
        } else {
          k.ell(...at(u + 1.1, m, z + 2.6), 1.1, 1.1, 2.6, (h) => ((Math.atan2(h.v, h.u) + 6.3) % 1.57 < 0.78 ? c : '#f4f0e4'), { gloss: true });
        }
      }
    // a wooden boat on top
    bx(len / 2 - 2, 2, 30.2, 4.4, 2, 1.6, '#b98a5c', { soft: 0.4 });
    k.wire(at(len / 2, 3, 31.8), at(len / 2, 3, 39), '#8a5f3c', 2);
    k.quad(at(len / 2 + 0.2, 3, 39), at(len / 2 + 0.2, 3, 39), at(len / 2 + 2.2, 3, 32.6), at(len / 2 + 0.2, 3, 32.6), '#f4f0e4');
    k.quad(at(len / 2 - 0.2, 3, 37.6), at(len / 2 - 0.2, 3, 37.6), at(len / 2 - 0.2, 3, 32.6), at(len / 2 - 1.6, 3, 32.6), pick(TOYS, v));
  });
}

export function natureSprite(it: IsoItem): NatureSprite | null {
  switch (it.kind) {
    case 'giraffe': case 'elephant': case 'lion': case 'zebra': case 'penguin': case 'monkeyTree': return animal(it.kind, it);
    case 'fence': return fence(it);
    case 'pier': return pier(it);
    case 'rowboat': return rowboat();
    case 'duck': return duck(it);
    case 'reeds': return reeds(it);
    case 'tent': return tent(it);
    case 'campfire': return campfire();
    case 'cliff': return cliff(it);
    case 'rope': return rope(it);
    case 'rock': return rock(it);
    case 'goal': return goal(it);
    case 'hoop': return hoop(it);
    case 'volleyNet': return volleyNet(it);
    case 'ball': return ball(it);
    case 'bleachers': return bleachers(it);
    case 'crib': return crib(it);
    case 'changingTable': return changingTable();
    case 'shelfUnit': return toyShelf(it);
    case 'babyCrawl': return babyCrawl(it);
    case 'rockingChair': return rockingChair();
    default: return null;
  }
}
