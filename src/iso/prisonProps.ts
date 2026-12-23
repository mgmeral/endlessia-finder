/** Isometric props for the prison block and its yard. */
import type { IsoItem } from '../../shared/world/iso/types';
import { h2, px, shade } from './raster';
import { ZS, grit, noise, pick, propMaker, type Hit, type Kit, type KitSprite, type V3 } from './scenery-kit';

type PrisonSprite = KitSprite;
const prop = propMaker(140, 12);
const IRON = '#59646c';

/** Cell front: riveted flat rails, round bars, a lock box, and a door that may stand open. */
function cellBars(it: IsoItem): PrisonSprite {
  const { a } = it;
  const open = !!it.p.open;
  return prop(a, 2, (k) => {
    const H = 44;
    const gap = open ? a - 10 : a + 1;
    const rail = (h: Hit) => (h.f === 2 && (h.u % 2.4) < 0.4 && h.v > 0.8 && h.v < 1.8 ? '#a9b4ba' : IRON);
    for (const z of [0, 21, H - 2.6]) {
      const end = z > 30 ? a : Math.min(a, gap);
      k.box(0, 0.5, z, end, 1, 2.6, rail);
    }
    for (let i = 0.8; i < a; i += 1.9) if (i < gap || i > a - 1.4) k.rod([i, 1, 1], [i, 1, H - 1], 0.3, '#75818a');
    for (const i of [0, a - 10.4, a - 0.8]) if (!open || i !== a - 10.4 || gap <= a - 10) k.box(i, 0.3, 0, 0.8, 1.4, H, '#474f56');
    if (!open) {
      k.box(a - 10, 0.2, 17, 2.6, 1.6, 7, (h) => (h.f === 2 && Math.hypot(h.u - 1.3, (h.v - 3.6) / ZS) < 0.34 ? '#14181a' : h.f === 2 && Math.abs(h.u - 1.3) < 0.14 && h.v > 1.6 && h.v < 3.6 ? '#14181a' : '#8b979d'), { soft: 0.2 });
      k.box(a - 6.6, 0.6, 20, 4, 1.4, 3, (h) => (h.f === 2 && h.v > 0.9 && h.v < 2.1 ? '#23272b' : '#8b979d')); // food hatch
    } else {
      // door swung out toward the corridor
      for (const z of [0, 21, H - 4]) k.box(a - 10.4, 1.6, z, 0.9, 9.4, 2.4, IRON);
      for (let j = 2.4; j < 11; j += 1.9) k.rod([a - 10, j, 1], [a - 10, j, H - 2], 0.3, '#8b979d');
      k.box(a - 10.6, 8.6, 17, 1.3, 2.4, 7, (h) => (h.f === 1 && Math.hypot(h.u - 1.2, (h.v - 3.5) / ZS) < 0.36 ? '#14181a' : '#8b979d'));
    }
  }, 1, 1, false);
}
/** Thick block wall between cells: painted dado, joints, tally marks and damp. */
function cellWall(it: IsoItem): PrisonSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 46, (h) => {
      if (h.f === 0) return Math.min(h.u, h.v, a - h.u, b - h.v) < 0.3 ? '#cfcfc8' : grit('#b9bab4', 0.07, 2)(h);
      const row = Math.floor(h.v / 5);
      const x = (h.u + (row % 2) * 2.6) % 5.2;
      const base = h.v < 18 ? '#7f958d' : '#c3c5bd';
      if (Math.abs(h.v - 18) < 0.7) return '#55695f';
      if (h.v % 5 < 0.45 || x < 0.2) return shade(base, 0.82);
      if (h.v < 1.6) return shade(base, 0.7);
      const m = h.u - 5;
      if (m > 0 && m < 7 && h.v > 25 && h.v < 28.4 && Math.abs((m % 1.2) - 0.6 + (m > 5 ? 9 : 0)) < 0.14) return '#5c5e5a'; // tally marks
      if (noise(h.u / 3, h.v / 9, 4) > 0.8) return shade(base, 0.92);
      return h2(Math.floor(h.u * 3), Math.floor(h.v), row) % 11 === 0 ? shade(base, 1.07) : base;
    });
  });
}
/** Steel double bunk: angle-iron posts, striped mattresses, folded blanket and ladder. */
function bunkBed(it: IsoItem): PrisonSprite {
  const col = String(it.p.c ?? '#74808c');
  return prop(8, 18, (k) => {
    for (const j of [0, 17.2]) for (const i of [0, 7.2]) k.box(i, j, 0, 0.8, 0.8, 37, IRON);
    for (const z of [6, 23]) {
      k.box(0.2, 0.2, z - 1.6, 7.6, 17.6, 1.6, IRON);
      k.box(0.6, 0.6, z, 6.8, 16.8, 2.8, (h) => ((h.f === 0 ? h.u : h.u) % 1.5 < 0.4 ? '#8fa0b3' : '#e6e6df'), { soft: 0.5 });
      k.ell(4, 2.7, z + 3.6, 2.5, 1.5, 1.8, '#f1f1ec');
      k.skin(12, 14, (u, v) => {
        const w = (u * 2 - 1) * 4.6;
        return [4 + Math.sign(w) * Math.min(3.6, Math.abs(w)), 6 + v * 11.2, z + 3.1 - Math.max(0, Math.abs(w) - 3.6) * 2.4 + Math.sin(v * 9 + u * 4) * 0.2];
      }, (h) => (h.v < 0.1 ? '#e9e9e2' : h.v > 0.84 && h.v < 0.9 ? shade(col, 0.72) : noise(h.u * 8, h.v * 14, 5) > 0.74 ? shade(col, 1.1) : col));
    }
    for (const j of [12.4, 15.6]) k.rod([8.3, j, 0], [8.3, j, 33], 0.26, '#8b979d');
    for (let z = 5; z < 32; z += 5) k.rod([8.3, 12.4, z], [8.3, 15.6, z], 0.22, '#8b979d');
    k.rod([7.6, 5, 30], [7.6, 12, 30], 0.24, '#8b979d');
    for (const j of [5, 12]) k.rod([7.6, j, 23], [7.6, j, 30], 0.24, '#8b979d');
  });
}
/** Steel cell unit: seatless bowl with the wash basin on top of the cistern. */
function toilet(): PrisonSprite {
  return prop(5, 6, (k) => {
    k.box(0, 0.4, 0, 2.2, 5.2, 18, (h) => (h.f === 1 && Math.hypot(h.u - 2.6, (h.v - 13) / ZS) < 0.36 ? '#59646b' : h.f && h.v > 17 ? '#dfe6e9' : '#b4bfc5'), { soft: 0.2 });
    k.turn(1.6, 3, [[17.4, 1.2], [18.6, 1.5]], '#dfe6e9');
    k.tube(1.6, 3, 18, 1.1, 0.7, (h) => (h.f === 0 ? (Math.hypot(h.u, h.v) < 0.25 ? '#23272b' : '#8b979d') : '#dfe6e9'));
    k.path([[0.4, 3, 18], [0.4, 3, 21], [1.2, 3, 21]], 0.2, '#dfe6e9');
    k.turn(3.4, 3, [[0, 1.1], [3, 0.9], [6, 1.5], [8, 1.8], [8.6, 1.75]], '#c9d3d7', { gloss: true });
    k.turn(3.4, 3, [[5, 0.4], [6.4, 1], [8.4, 1.35]], (h) => (h.v < 0.45 ? '#4f7f94' : '#7c878d'));
  });
}
/** Chain-link fence with a coil of razor wire on angled brackets. */
function chainFence(it: IsoItem): PrisonSprite {
  const { a, b } = it;
  const alongY = it.p.axis === 'y';
  const len = alongY ? b : a;
  return prop(a, b, (k) => {
    const at = (u: number, z: number, d = 0): V3 => (alongY ? [0.5 + d, u, z] : [u, 0.5 + d, z]);
    const H = 34;
    k.box(0, 0, 0, alongY ? 1.2 : len, alongY ? len : 1.2, 1.4, '#a3a7a4');
    k.quad(at(0, 1), at(len, 1), at(len, H), at(0, H), (h) => {
      const u = h.u * len;
      const z = h.v * (H - 1);
      // a mesh that reads as even diamonds on screen, whichever way the fence runs
      const p = (u + z) / 4 % 1;
      const q = (u * 3 - z + 400) / 4 % 1;
      return p < 0.2 || q < 0.2 ? '#c3ccd0' : null;
    });
    const n = Math.max(1, Math.round(len / 11));
    for (let s = 0; s <= n; s++) {
      const u = Math.min(len - 0.4, Math.max(0.4, (len * s) / n));
      k.rod(at(u, 0), at(u, H + 2), 0.42, '#a5b0b5');
      k.rod(at(u, H + 1), at(u, H + 7, 1), 0.24, '#a5b0b5');
    }
    for (const z of [2, H]) k.rod(at(0, z), at(len, z), 0.24, '#a5b0b5');
    let p: V3 | null = null;
    for (let t = 0; t <= len * 9; t++) {
      const an = t * 0.62;
      const q = at((t / (len * 9)) * len, H + 5 + Math.sin(an) * 3.2, 0.6 + Math.cos(an) * 0.9);
      if (p) k.wire(p, q, t % 6 === 0 ? '#ffffff' : '#a9b4ba', 1);
      if (t % 5 === 0) k.dot(...q, 2, 1, '#dfe6e9');
      p = q;
    }
  }, 1, 1, false);
}
/** Watchtower: cross-braced legs, planked platform with a parapet, hipped roof and a searchlight. */
function watchtower(): PrisonSprite {
  return prop(14, 14, (k, f) => {
    const F = 59;
    const S = '#6b767d';
    const legs: [number, number][] = [[1.6, 1.6], [12.4, 1.6], [1.6, 12.4], [12.4, 12.4]];
    for (const [i, j] of legs) { k.box(i - 1.1, j - 1.1, 0, 2.2, 2.2, 2, '#a3a7a4'); k.box(i - 0.5, j - 0.5, 2, 1, 1, F - 4, S); }
    for (const [p, q] of [[0, 1], [0, 2], [1, 3], [2, 3]])
      for (const z of [3, 21, 39]) {
        const [a, b] = [legs[p], legs[q]];
        k.rod([a[0], a[1], z], [b[0], b[1], z + 16], 0.24, '#8b979d');
        k.rod([b[0], b[1], z], [a[0], a[1], z + 16], 0.24, '#8b979d');
        k.rod([a[0], a[1], z + 17], [b[0], b[1], z + 17], 0.3, S);
      }
    // ladder up the lit side
    for (const j of [5.4, 8.6]) k.rod([13.4, j, 0], [13.4, j, F], 0.24, '#c3ccd0');
    for (let z = 3; z < F; z += 3.4) k.wire([13.4, 5.4, z], [13.4, 8.6, z], '#c3ccd0', 2);
    k.box(0, 0, F - 3, 14, 14, 3, (h) => (h.f ? '#59646b' : h.u % 1.5 < 0.2 ? '#6d5238' : '#94714d'));
    const sheet = (h: Hit) => (h.v > 9.2 ? '#59646b' : h.u % 1 < 0.35 ? '#7f8f86' : '#96a79d');
    k.box(0, 0, F, 14, 0.7, 10, sheet);
    k.box(0, 0, F, 0.7, 14, 10, sheet);
    k.box(13.3, 0, F, 0.7, 14, 10, sheet);
    k.box(0, 13.3, F, 14, 0.7, 10, sheet);
    for (const [i, j] of [[0, 0], [13.2, 0], [0, 13.2], [13.2, 13.2]]) k.box(i, j, F, 0.8, 0.8, 38, S);
    // corrugated hipped roof
    const Z = F + 38; // clears the guard, who stands in front of it
    const roof = (h: Hit) => (h.v > 0.95 ? '#5b3028' : (h.u * 16) % 1 < 0.3 ? '#7d4338' : '#9b5546');
    k.box(-0.4, -0.4, Z - 1, 14.8, 14.8, 1, '#474f56');
    const c = [[-0.7, -0.7], [14.7, -0.7], [14.7, 14.7], [-0.7, 14.7]];
    for (let n = 0; n < 4; n++) { const p = c[n]; const q = c[(n + 1) % 4]; k.quad([7, 7, Z + 11], [7, 7, Z + 11], [q[0], q[1], Z], [p[0], p[1], Z], roof); }
    k.rod([7, 7, Z + 10], [7, 7, Z + 17], 0.2, '#8b979d');
    // searchlight on the front corner
    k.rod([11.6, 13.6, F + 10], [11.6, 13.6, F + 13], 0.35, '#30363b');
    k.wheel('j', 11.6, 14, F + 15.4, 1.3, 2, (h) => (h.f ? (Math.hypot(h.u, h.v) > 1.05 ? '#8b979d' : f ? '!#fff8d2' : '!#d8c37a') : '#30363b'));
    if (f) k.after((ctx) => { const p = k.at(11.6, 15.2, F + 15.4); for (const [r, o] of [[8, 0.12], [5, 0.2]]) for (let y = -r; y <= r; y++) { const w = Math.sqrt(r * r - y * y); px(ctx, p.x - w, p.y + y, w * 2, 1, `rgba(255,244,190,${o})`); } });
  }, 2, 1);
}
/** Outdoor bench press: padded bench, uprights and a loaded bar. */
function weightBench(): PrisonSprite {
  return prop(16, 8, (k: Kit) => {
    for (const i of [3, 13.6]) { k.rod([i, 1.6, 0.6], [i, 6.4, 0.6], 0.36, '#30363b'); k.rod([i, 4, 0.6], [i, 4, 7], 0.42, '#30363b'); }
    k.rod([3, 4, 5.6], [13.6, 4, 5.6], 0.42, '#30363b');
    k.box(2, 2.2, 7, 13, 3.6, 2.6, (h) => (h.f && h.v > 1 && h.v < 1.4 ? '#4c1c19' : noise(h.u, h.v, 3) > 0.82 ? '#a24a40' : '#8a2f2a'), { soft: 0.6 });
    for (const j of [0.8, 7.2]) { k.rod([3, j, 0.5], [3, j, 20], 0.42, '#d0a52f'); k.rod([3, j, 18], [4.2, j, 19.4], 0.3, '#d0a52f'); k.rod([1.4, j, 0.5], [4.6, j, 0.5], 0.36, '#30363b'); }
    k.rod([3, -3.4, 18.6], [3, 11.4, 18.6], 0.26, '#dfe6e9');
    for (const [j, r] of [[-2.6, 2.5], [-1.6, 2], [9.6, 2], [10.6, 2.5]])
      k.wheel('j', 3, j, 18.6, r, 0.8, (h) => {
        const d = Math.hypot(h.u, h.v);
        return !h.f ? '#23272b' : d < 0.4 ? '#c9d1d5' : d > r - 0.3 ? '#59646b' : d > r * 0.45 && d < r * 0.62 ? '#4a5359' : '#30363b';
      });
    for (const [n, i] of [11.4, 13.4].entries()) k.wheel('j', i, 7.6, 1.8, 0.75, 0.8, pick(['#23272b', '#3a4147'], n));
  });
}

export function prisonSprite(it: IsoItem): PrisonSprite | null {
  switch (it.kind) {
    case 'cellBars': return cellBars(it);
    case 'cellWall': return cellWall(it);
    case 'bunkBed': return bunkBed(it);
    case 'toilet': return toilet();
    case 'chainFence': return chainFence(it);
    case 'watchtower': return watchtower();
    case 'weightBench': return weightBench();
    default: return null;
  }
}
