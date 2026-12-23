/** Isometric props for the travel row: ship, plane, yacht, balloons, metro, airport, harbor, space. */
import type { IsoItem } from '../../shared/world/iso/types';
import { h2, shade } from './raster';
import { ZS, hull, noise, pick, propMaker, tyre, wood, type Hit, type Kit, type KitSprite, type Mat, type V3 } from './scenery-kit';

type TravelSprite = KitSprite;
const prop = propMaker(190, 10);

const STEEL = '#a9b4ba';
const DARK = '#3a4248';
const WHITE = '#eef1f2';
const SKIN = ['#f0c8a4', '#c68e6a', '#7a4a2a', '#e6b48c'];

// ---------------------------------------------------------------- ship

/** Helm: a brass-bound pedestal with a compass binnacle and an eight-spoke wheel. */
function shipWheel(): TravelSprite {
  return prop(10, 10, (k) => {
    k.box(2.2, 2.2, 0, 5.6, 4.6, 1.6, wood('#6f472c', 'i', 1.2));
    k.box(3, 2.6, 1.6, 4, 3.6, 15, wood('#8f5f3a', 'z', 1.3), { soft: 0.4 });
    k.box(2.6, 2.3, 16.6, 4.8, 4.2, 1.2, '#c9a14a', { soft: 0.3 });
    k.tube(5, 4.2, 17.8, 1.5, 2, '#b98c33');
    k.ell(5, 4.2, 19.8, 1.3, 1.3, 3, '#bfe0ec', { gloss: true, keep: (_i, _j, z) => z > 19.6 });
    const c: V3 = [5, 7.6, 17];
    k.rod([5, 6, 17], [5, 8, 17], 0.6, '#c9a14a');
    k.wheel('j', 5, 7.7, 17, 3.9, 0.7, (h) => {
      const d = Math.hypot(h.u, h.v);
      return h.f === 0 && d < 3.05 ? null : d > 3.6 || d < 3.2 ? '#8a5a34' : '#a8713f';
    });
    for (let n = 0; n < 8; n++) {
      const an = (n / 8) * Math.PI * 2 + 0.2;
      const at = (r: number): V3 => [c[0] + Math.cos(an) * r, 7.8, c[2] + Math.sin(an) * r * ZS];
      k.rod(at(0.6), at(4), 0.24, '#9b6a3c');
      k.rod(at(4), at(5.2), 0.3, '#b07a45', 0.22);
    }
    k.wheel('j', 5, 7.9, 17, 0.95, 0.9, (h) => (h.f ? '#a87f2e' : Math.hypot(h.u, h.v) < 0.4 ? '#f3dc8c' : '#d9b04f'), { gloss: true });
  });
}
/** Oak cask: bulging staves, iron hoops, a sunk lid with a bung. */
function barrel(): TravelSprite {
  return prop(8, 8, (k) => {
    k.turn(4, 4, [[0, 2.7], [4, 3.3], [9.5, 3.6], [15, 3.3], [19, 2.7]], (h) => {
      for (const z of [1.6, 6.2, 12.6, 17.2]) if (Math.abs(h.z - z) < 0.85) return h.z > z + 0.4 ? '#8d979d' : '#59646b';
      const s = h.u * 18;
      if (s % 1 < 0.14) return '#5a3a24';
      return shade('#a06a3e', [0.88, 1, 1.05, 0.95][h2(Math.floor(s), 3) % 4] * (h2(Math.floor(s), Math.floor(h.z / 4)) % 5 ? 1 : 0.93));
    }, { nu: 40 });
    k.tube(4, 4, 16, 2.45, 2, (h) => (h.f ? '#5a3a24' : h.u % 1.1 < 0.14 ? '#5a3a24' : Math.hypot(h.u - 1, h.v) < 0.3 ? '#3a2416' : '#b57f4e'));
  });
}
/** Mooring rope coiled down on the deck, the end laid over the top. */
function ropeCoil(): TravelSprite {
  return prop(8, 8, (k) => {
    for (let lay = 0; lay < 3; lay++)
      for (let q = 0; q < 110; q++) {
        const an = (q / 110) * Math.PI * 2;
        for (const r of lay === 2 ? [3.1] : [3.5, 2.6]) k.ell(4 + Math.cos(an) * r, 4 + Math.sin(an) * r, 1.2 + lay * 2, 0.5, 0.5, 1.2, (q + lay) % 4 < 2 ? '#c69c62' : '#e0bd84');
      }
    for (let q = 0; q < 40; q++) k.ell(4 + Math.cos(q * 0.05 + 0.5) * (3.1 + q * 0.03), 4 + Math.sin(q * 0.05 + 0.5) * (3.1 + q * 0.03), 6.4 - q * 0.13, 0.5, 0.5, 1.2, q % 4 < 2 ? '#c69c62' : '#e0bd84');
  });
}

// ---------------------------------------------------------------- plane

/** Airline seat facing +X: contoured back with a headrest cover, armrests, belt. */
function planeSeat(it: IsoItem): TravelSprite {
  const col = String(it.p.c ?? '#2c3e50');
  const lit = shade(col, 1.12);
  return prop(8, 9, (k) => {
    for (const j of [1.6, 7]) { k.box(1.4, j, 0, 5, 0.6, 1, DARK); k.rod([3.6, j + 0.3, 1], [3, j + 0.3, 6], 0.3, STEEL); }
    k.box(0.6, 0.8, 5.4, 6.8, 7.4, 1.4, DARK);
    k.box(1, 1, 6.4, 6.8, 7, 2.6, (h) => (h.f === 0 && (Math.abs(h.v - 2) < 0.12 || Math.abs(h.v - 5) < 0.12) ? shade(col, 0.72) : lit), { soft: 0.7 });
    k.quad([1.8, 0.8, 8], [2.6, 0.8, 8], [1.4, 0.8, 24], [0.2, 0.8, 24], shade(col, 0.8));
    k.skin(8, 10, (u, v) => {
      const w = 3.7 - (v > 0.75 ? (v - 0.75) * 3 : 0);
      const an = u * Math.PI;
      return [1.7 - v * 1.3 + Math.sin(an) * 0.9, 4.5 - Math.cos(an) * w, 8 + v * 17];
    }, (h) => {
      if (h.v > 0.74 && Math.abs(h.j - 4.5) < 2.3) return h.v > 0.96 ? '#d5dbde' : '#f4f6f7';
      return Math.abs(Math.abs(h.j - 4.5) - 2.4) < 0.15 || Math.abs(h.v - 0.4) < 0.02 ? shade(col, 0.72) : col;
    });
    k.box(-0.2, 1.4, 8, 0.8, 6.2, 16.6, (h) => (h.f === 0 ? lit : h.f === 1 ? col : shade(col, 0.9)), { soft: 0.4 });
    for (const j of [0, 8.1]) {
      k.box(1.6, j, 9, 0.8, 0.9, 4, DARK);
      k.box(1.2, j, 13, 5, 0.9, 1.1, '#59646b', { soft: 0.3 });
    }
    k.wire([3, 1, 9.4], [4.6, 4.2, 9.3], '#cfd6da', 2);
    k.wire([4.6, 4.8, 9.3], [3, 8, 9.4], '#cfd6da', 2);
    k.dot(4.6, 4.5, 9.5, 3, 2, '#e6b73c');
  });
}
/** Galley trolley: aluminium box with drawers and brake pedal, drinks and cups on top. */
function trolley(): TravelSprite {
  return prop(8, 8, (k) => {
    for (const i of [1, 7]) for (const j of [1, 7]) k.ell(i, j, 1.2, 0.6, 0.6, 1.3, '#23272b');
    k.box(0.4, 0.4, 2, 7.2, 7.2, 19, (h) => {
      if (h.f === 0) return Math.min(h.u, h.v, 7.2 - h.u, 7.2 - h.v) < 0.4 ? '#8b979d' : '#d3dade';
      if (h.u < 0.4 || h.u > 6.8 || h.v < 0.8 || h.v > 18.2) return '#8b979d';
      const y = (h.v - 0.8) % 5.8;
      if (y < 0.5) return '#7c878d';
      if (h.f === 2 && y > 3.6 && y < 4.6 && h.u > 2.4 && h.u < 4.8) return '#59646b';
      return h.f === 1 && h.v > 7 && h.v < 13 && h.u > 1.6 && h.u < 5.6 ? '#2f74a8' : '#cfd7db';
    });
    k.box(1.6, 7.6, 2, 1.6, 0.8, 1, '#d63031');
    k.rod([0.6, 0.6, 24], [0.6, 7.4, 24], 0.3, DARK);
    for (const j of [0.8, 7.2]) k.rod([0.6, j, 21], [0.6, j, 24], 0.25, DARK);
    k.tube(2.4, 2.2, 21, 0.75, 5, '#d98a2b', { r2: 0.75 });
    k.tube(2.4, 2.2, 26, 0.4, 1.4, '#e8edef');
    k.tube(4.4, 1.8, 21, 0.6, 6, '#3b8f5a', { r2: 0.35 });
    k.tube(6, 2.4, 21, 0.75, 4, '#c0392b');
    for (let n = 0; n < 3; n++) k.tube(5.8, 5.6, 21 + n * 1.6, 0.55, 2, WHITE, { r2: 0.75 });
    k.box(1.4, 4.6, 21, 2.6, 2.4, 1.6, (h) => (h.f === 0 ? pick(['#e9b93a', '#c98a3d', '#cf4a32'], h2(Math.floor(h.u * 2), Math.floor(h.v * 2))) : '#8a5f3c'));
  });
}

// ---------------------------------------------------------------- yacht

/** Teak sun lounger: slatted frame, quilted cushion, raised back, a folded towel. */
function lounger(it: IsoItem): TravelSprite {
  const col = String(it.p.c ?? '#74b9ff');
  return prop(22, 9, (k) => {
    const w = wood('#a8713f', 'i');
    for (const i of [1.6, 13.4]) for (const j of [0.8, 7.6]) k.box(i, j, 0, 0.9, 0.7, 5, w);
    for (const j of [0.3, 8]) k.box(0, j, 4.6, 20, 0.8, 1.4, w);
    for (let i = 0.4; i < 15.5; i += 1.3) k.box(i, 0.6, 5, 0.8, 7.6, 0.8, w);
    const pad = (h: Hit) => (h.u % 0.25 < 0.02 ? shade(col, 0.7) : (h.j - 0.6) % 3.7 < 0.16 ? shade(col, 0.82) : col);
    k.box(0.4, 0.7, 5.9, 15.4, 7.6, 1.8, (h) => (h.f === 0 && (h.u % 3.8 < 0.18 || Math.abs(h.v - 3.8) < 0.1) ? shade(col, 0.76) : h.f && Math.abs(h.v - 0.9) < 0.2 ? shade(col, 1.4) : col), { soft: 0.6 });
    // the raised back and its props
    k.quad([15.4, 8.3, 5.8], [21.6, 8.3, 14.4], [21, 8.3, 16.4], [15.2, 8.3, 7.8], shade(col, 0.9));
    k.skin(16, 8, (u, v) => [15.2 + u * 6, 0.7 + v * 7.6, 7.7 + u * 8.8 + Math.sin(v * Math.PI) * 0.5], pad);
    k.quad([21.2, 0.7, 16.5], [21.2, 8.3, 16.5], [21.8, 8.3, 14.6], [21.8, 0.7, 14.6], shade(col, 0.95));
    for (const j of [1, 8]) k.rod([20.2, j, 13], [17.4, j, 5.4], 0.25, w);
    // pillow and rolled towel
    k.ell(20, 4.5, 16.2, 1, 2.6, 1.7, WHITE);
    k.wheel('j', 2.6, 4.5, 8.9, 0.75, 5.4, (h) => (h.f ? (h.v % 1.4 < 0.5 ? shade(col, 1.5) : '#f6f7f5') : Math.hypot(h.u, h.v) % 0.4 < 0.15 ? '#c8cfd2' : '#f6f7f5'));
  });
}
/** Beach parasol: eight-panel canopy with ribs and a scalloped edge, on a weighted foot. */
function parasol(it: IsoItem): TravelSprite {
  const col = String(it.p.c ?? '#e74c3c');
  return propMaker(190, 16)(8, 8, (k) => {
    k.tube(4, 4, 0, 2.4, 1.4, '#c3c9cc');
    k.tube(4, 4, 1.4, 1.6, 1.2, '#dfe4e6', { r2: 0.8 });
    k.rod([4, 4, 2], [4, 4, 45], 0.34, wood('#d6b283', 'z'));
    const R = 8;
    const at = (u: number, v: number): V3 => {
      const an = u * Math.PI * 2;
      const rib = Math.cos(u * 8 * Math.PI * 2) * 0.5 + 0.5;
      const r = v * R * (1 - 0.05 * (1 - rib));
      return [4 + Math.cos(an) * r, 4 + Math.sin(an) * r, 46 - 9 * v ** 1.7 - (1 - rib) * v * 0.9];
    };
    k.skin(64, 8, at, (h) => {
      const p = Math.floor(h.u * 8);
      if ((h.u * 8) % 1 < 0.035) return '#d9dde0';
      return p % 2 ? '#f3f2ec' : col;
    });
    k.skin(64, 1, (u, v) => { const q = at(u, 1); return [q[0], q[1], q[2] - v * (1.4 + 0.8 * Math.abs(Math.sin(u * 32 * Math.PI)))]; }, (h) => shade(Math.floor(h.u * 8) % 2 ? '#f3f2ec' : col, 0.9));
    k.tube(4, 4, 45.5, 0.5, 1.6, '#d6b283', { r2: 0.2 });
  });
}
/** Champagne on ice in a steel bucket. */
function iceBucket(): TravelSprite {
  return prop(5, 5, (k) => {
    k.turn(2.5, 2.5, [[0, 1.2], [0.8, 1.5], [7, 2.1], [7.6, 2.25]], (h) => (h.v > 0.93 ? '#f4f7f8' : (h.u * 9) % 1 < 0.2 ? '#e8eef0' : '#aebac0'), { gloss: true });
    k.tube(2.5, 2.5, 6, 1.95, 1, (h) => (h2(Math.floor(h.u * 3), Math.floor(h.v * 3)) % 3 ? '#dff1f8' : '#a9d2e4'));
    for (let n = 0; n < 6; n++) k.box(1.2 + (n % 3) * 0.9, 1.2 + (n >> 1) * 0.8, 6.8, 0.8, 0.8, 1 + (n % 2), '#eaf7fc');
    k.rod([2.4, 2.2, 5], [2.9, 1.7, 12], 0.75, '#2c6b45', 0.7, { gloss: true });
    k.rod([2.9, 1.7, 12], [3.15, 1.45, 15.5], 0.36, '#2c6b45', 0.3);
    k.rod([3.05, 1.55, 14], [3.2, 1.4, 16.6], 0.38, '#dcb045', 0.38);
    for (const s of [0.3, 4.7]) k.ell(s, 5 - s, 6, 0.4, 0.4, 1, '#c9a14a');
  });
}

// ---------------------------------------------------------------- balloon

/** Hot-air balloon: gored nylon envelope, burner on its frame, a woven basket. */
function hotAirBalloon(it: IsoItem): TravelSprite {
  const col = String(it.p.c ?? '#e74c3c');
  const c2 = String(it.p.c2 ?? '#f5f6fa');
  const z = Number(it.p.z ?? 0);
  return prop(16, 16, (k, f) => {
    const b = z + (z ? f % 2 : 0);
    const c = 8;
    const wicker = (h: Hit) => {
      const u = h.f === 0 ? h.u : h.u;
      const w = (Math.floor(u * 1.5) + Math.floor(h.v / 1.2)) % 2;
      return h.v > 9 ? '#6a4527' : w ? '#b98548' : '#94632f';
    };
    // basket: floor, four woven walls, padded rim, skids
    for (const j of [4.5, 11]) k.box(3.4, j, b, 9.2, 0.7, 1, '#5d4037');
    k.box(4, 4, b + 1, 8, 8, 0.6, '#6a4527');
    k.box(4, 4, b + 1, 8, 0.7, 10, wicker);
    k.box(4, 4, b + 1, 0.7, 8, 10, wicker);
    for (const [n, x] of [5.6, 8.2, 10.4].entries()) k.tube(x, 5.6, b + 1.5, 0.8, 9, pick(['#8b979d', '#b9c2c7'], n)); // gas bottles
    k.box(4, 11.3, b + 1, 8, 0.7, 10, wicker);
    k.box(11.3, 4, b + 1, 0.7, 8, 10, wicker);
    for (const [p, q] of [[[4, 4], [12, 4]], [[4, 4], [4, 12]], [[12, 4], [12, 12]], [[4, 12], [12, 12]]] as const) k.rod([p[0], p[1], b + 11], [q[0], q[1], b + 11], 0.5, '#7a4a2a');
    k.box(5.6, 12, b + 3, 3, 0.5, 4, '#59646b', { soft: 0.2 });
    // uprights, burner frame, flame
    for (const i of [4.4, 11.6]) for (const j of [4.4, 11.6]) {
      k.rod([i, j, b + 11], [c + (i - c) * 0.55, c + (j - c) * 0.55, b + 27], 0.25, '#5d676e');
      k.wire([c + (i - c) * 0.55, c + (j - c) * 0.55, b + 27], [c + (i - c) * 0.5, c + (j - c) * 0.5, b + 39], '#4a545b', 1);
    }
    k.box(5.8, 5.8, b + 26, 4.4, 4.4, 1, '#8b979d');
    k.tube(c, c, b + 27, 1, 3, '#c9d1d5');
    if (z || f % 2) {
      const h = f % 2 ? 11 : 7;
      k.turn(c, c, [[b + 30, 0.8], [b + 33, 1.2], [b + 30 + h, 0.1]], (q) => (q.v < 0.3 ? '!#7fc4ff' : q.v < 0.6 ? '!#fff2b0' : '!#ffb13b'));
    }
    // envelope
    const prof: [number, number][] = [];
    for (let n = 0; n <= 18; n++) {
      const t = n / 18;
      const r = t < 0.58 ? 2.6 + 7.3 * Math.sin((t / 0.58) * 1.57) ** 1.15 : 9.9 * Math.sqrt(Math.max(0, 1 - ((t - 0.58) / 0.42) ** 2));
      prof.push([b + 38 + t * 68, r]);
    }
    const gores = 16;
    k.skin(64, 36, (u, v) => {
      const s = v * 18;
      const n = Math.min(17, Math.floor(s));
      const r0 = prof[n][1] + (prof[n + 1][1] - prof[n][1]) * (s - n);
      const r = r0 * (1 + 0.035 * Math.abs(Math.sin(u * gores * Math.PI)));
      return [c + Math.cos(u * 6.2832) * r, c + Math.sin(u * 6.2832) * r, prof[0][0] + v * 68];
    }, (h) => {
      const g = Math.floor(h.u * gores);
      if (h.v < 0.06) return '#4a4f55'; // scorched skirt
      if ((h.u * gores) % 1 < 0.05) return shade(g % 2 ? c2 : col, 0.7);
      if (h.v > 0.4 && h.v < 0.46) return shade(col, 0.72);
      if (h.v > 0.34 && h.v < 0.4) return shade(c2, 0.94);
      if (h.v > 0.95) return shade(col, 0.8);
      const lit = f % 2 && h.v < 0.3 ? 1.22 : 1;
      return shade(g % 2 ? c2 : col, h.v % 0.1 < 0.007 ? 0.86 : lit);
    });
  }, 2, 1.2);
}

// ---------------------------------------------------------------- metro

/** Metro car at the platform: pressed steel body, lit saloon with passengers, sliding doors, cab end. */
function metroTrain(it: IsoItem): TravelSprite {
  const col = String(it.p.c ?? '#c0392b');
  const v = Number(it.p.v ?? 0);
  const a = it.a;
  return prop(a, 18, (k, f) => {
    k.box(1, 1.4, 0, a - 2, 15, 6, '#24292d');
    for (let i = 5; i < a - 6; i += 9) {
      if (Math.floor(i / 9) % 4 < 2) k.wheel('j', i + 1.5, 16.6, 4, 1.7, 0.8, tyre(1.7, '#8b979d'));
      else k.box(i - 1, 15.6, 1.5, 7, 1.2, 4.4, (h) => (h.u % 1.4 < 0.4 ? '#30363b' : '#4a545b'));
    }
    const steel = '#d2d9dc';
    const side = (u: number, z: number): string => {
      // bays of 14: two window bays, then a pair of doors
      const n = Math.floor((u - 3) / 14);
      const x = (u - 3 + 140) % 14;
      const last = u < 3 || u > a - 4;
      const door = !last && n % 3 === 1 && x > 2 && x < 12;
      if (door) {
        const d = Math.abs(x - 7);
        if (d < 0.14 || d > 4.8 || z > 34.6) return '#59646b';
        if (z > 35.5) return '#c9d1d5';
        if (d > 1.1 && d < 3.9 && z > 17 && z < 32) return d < 1.4 || d > 3.6 || z < 17.6 || z > 31.4 ? '#30363b' : inside(u, z);
        if (d < 0.7 && z > 14 && z < 20) return '#4a545b';
        return z < 11 ? shade(col, 0.95) : '#bcc6cb';
      }
      if (z > 34.6 && z < 36.4) return col;
      if (z > 8 && z < 14) return col;
      if (z > 14 && z < 14.7) return '#f3f5f6';
      if (!last && z > 18 && z < 32 && x > 0.8 && x < 13.2) {
        if (x < 1.2 || x > 12.8 || z < 18.7 || z > 31.3 || Math.abs(x - 7) < 0.2) return '#30363b';
        return z > 28.4 && z < 28.9 ? '#59646b' : inside(u, z);
      }
      return z % 2.4 < 0.4 && z > 14 && z < 18 ? '#b3bec4' : steel;
    };
    const inside = (u: number, z: number): string => {
      // someone about every 3.4 steps: head, hair, shoulders against the lit saloon
      const n = Math.floor(u / 3.4);
      const hv = h2(n, v);
      const x = u - n * 3.4 - 1.7;
      if (hv % 5 > 1) {
        const top = 27 + (hv >> 4) % 3;
        const d = Math.hypot(x, (z - top + 2.2) / ZS);
        if (d < 0.82) return z > top - 1 || (hv % 3 === 0 && Math.abs(x) > 0.5) ? pick(['#2d2320', '#6b4a32', '#c9a25b', '#1f2326'], hv >> 7) : pick(SKIN, hv >> 9);
        if (z < top - 4 && Math.abs(x) < 1.5 - Math.max(0, z - top + 6) * 0.3) return pick(['#2f6fb5', '#a63a32', '#3a4248', '#6a4d86', '#3b8f5a', '#c9a24a'], hv >> 11);
      }
      const g = (u + z * 0.5) % 9;
      return z > 29.6 ? '!#fff6d8' : g < 0.8 ? '#e8f3f6' : z < 21 ? '#8fb0bb' : '#c4dce2';
    };
    k.box(0, 0.6, 5, a, 17, 33, (h) => {
      if (h.f === 2) return side(h.i, h.z);
      if (h.f === 0) return '#aab5bb';
      // the cab end: windscreen, destination blind, lamps, coupler panel
      const x = h.j - 9.1;
      const z = h.z;
      if (z > 33 && Math.abs(x) < 4.6) return z > 33.8 && z < 36.4 && (h.u * 2.3) % 1 < 0.6 ? '!#ffb83d' : '#1b1f22';
      if (z > 18 && z < 32 && Math.abs(x) < 7.2) return Math.abs(x) > 6.9 || z < 18.8 || Math.abs(x) < 0.15 ? '#30363b' : (x + z * 0.6 + 40) % 9 < 1.4 ? '#8fb4c4' : z > 27 ? '#4f7485' : '#2b3f4a';
      if (z > 11 && z < 14.6 && Math.abs(Math.abs(x) - 6) < 1.4) return Math.abs(Math.abs(x) - 6.6) < 0.7 ? '!#c0392b' : f ? '!#fff3c4' : '!#ffffff';
      if (z < 9) return '#4a545b';
      return z > 14.6 && z < 16.4 ? '#f3f5f6' : z < 14.6 ? col : steel;
    }, { soft: 0.6 });
    // curved roof with air-conditioning pods and ribs
    k.skin(20, 14, (u, w) => [u * a, 0.6 + w * 17, 38 + Math.sin(w * Math.PI) ** 0.7 * 4.5], (h) => (h.i % 6 < 0.35 ? '#8b979d' : '#a7b2b8'));
    k.skin(1, 14, (u, w) => [a, 0.6 + w * 17, 38 + Math.sin(w * Math.PI) ** 0.7 * 4.5 * u], steel);
    for (let i = 12; i + 16 < a; i += 34) k.box(i, 4.6, 41, 16, 9, 4, (h) => (h.f === 0 ? (Math.hypot((h.u % 8) - 4, h.v - 4.5) < 2.8 ? ((Math.atan2(h.v - 4.5, (h.u % 8) - 4) + 3.2) % 1 < 0.35 ? '#59646b' : '#30363b') : '#bcc6cb') : h.v % 1.2 < 0.5 && h.v > 0.6 && h.v < 3.2 ? '#59646b' : '#9aa6ac'), { soft: 0.3 });
    k.box(a, 6.8, 5, 1, 4.6, 3, DARK);
  }, 2, 1);
}

// ---------------------------------------------------------------- airport

/** Check-in: lit counter, screen, agent's side ledge, and the weighing belt with a suitcase. */
function checkinDesk(): TravelSprite {
  return prop(24, 10, (k) => {
    k.box(0, 1, 0, 15.5, 8.6, 15, (h) => {
      if (h.f !== 2) return '#c9d0d4';
      if (h.v < 1.5) return DARK;
      if (h.v > 12.8) return '#eef1f2';
      if (h.v > 5 && h.v < 10 && h.u > 2 && h.u < 13.5) {
        // company board with a little tail-fin mark
        if (h.u < 4.6) return h.u - 2.4 > (h.v - 5) * 0.32 && h.u < 4.4 ? '#ffffff' : '!#1f5f9e';
        return h.v > 6.6 && h.v < 8.4 && h.u > 5.4 && h.u < 12.4 && (h.u * 1.3) % 1 < 0.68 ? '#ffffff' : '!#2a74b8';
      }
      return h.u % 3.1 < 0.12 ? '#1d4f80' : '#2866a0';
    });
    k.box(-0.3, 0.6, 15, 16, 9.4, 1.4, '#eef1f2', { soft: 0.3 });
    k.box(4.4, 3.4, 16.4, 2.4, 1.6, 0.6, DARK);
    k.box(5.3, 4, 17, 0.7, 0.6, 2.4, DARK);
    k.box(2.6, 4, 19, 6, 0.8, 7, (h) => (h.f === 2 ? (h.v < 0.6 || h.v > 6.4 ? '#23272b' : '#4a545b') : '#59646b')); // back of the monitor
    k.box(10.4, 4.6, 16.4, 3.4, 2.4, 2.2, '#3a4248', { soft: 0.3 }); // tag printer
    k.quad([11, 7.1, 18.4], [13, 7.1, 18.4], [13, 7.4, 13], [11, 7.4, 13], (h) => (h.v > 0.4 && h.v < 0.6 ? '#2d3436' : '#f6f6f0'));
    k.box(1, 6.6, 16.4, 2.2, 1.6, 0.8, '#d9b04f');
    // scale and belt
    k.box(16, 0.4, 0, 8, 9.2, 5, (h) => (h.f === 0 ? (Math.min(h.u, 8 - h.u) < 0.8 ? '#aab5bb' : h.v % 1.2 < 0.25 ? '#4a545b' : '#2b3034') : h.f === 2 && h.u > 5 && h.u < 7.4 && h.v > 2 && h.v < 4 ? '!#3fdc84' : '#8b979d'));
    luggage(k, 17.6, 2.2, 5, '#b8392e', 5, 6);
  });
}
/** Hard-shell suitcase, upright: ribs, corner guards, wheels and a pulled-out handle. */
function luggage(k: Kit, i: number, j: number, z: number, col: string, a = 3, b = 4.4, h0 = 12, handle = true) {
  for (const di of [0.4, a - 0.4]) for (const dj of [0.5, b - 0.5]) k.ell(i + di, j + dj, z + 0.7, 0.4, 0.4, 0.9, '#23272b');
  k.box(i, j, z + 1.4, a, b, h0, (h) => {
    if (h.f === 0) return shade(col, 1.05);
    const w = h.f === 1 ? b : a;
    if (h.f === 2) return Math.abs(h.u - a / 2) < 0.16 ? '#c9d1d5' : col;
    return h.u > 0.7 && h.u < w - 0.7 && h.v > 1 && h.v < h0 - 1 && h.u % 0.9 < 0.28 ? shade(col, 0.72) : col;
  }, { soft: 0.55, gloss: true });
  k.box(i + a / 2 - 0.3, j + b / 2 - 0.9, z + h0 + 1.4, 0.6, 1.8, 0.8, DARK);
  if (!handle) return;
  for (const dj of [1, b - 1]) k.wire([i + 0.5, j + dj, z + h0], [i + 0.5, j + dj, z + h0 + 7], '#aab5bb', 1);
  k.wire([i + 0.5, j + 1, z + h0 + 7], [i + 0.5, j + b - 1, z + h0 + 7], DARK, 2);
}
function suitcase(it: IsoItem): TravelSprite {
  return prop(4, 5, (k) => luggage(k, 0.4, 0.3, 0, String(it.p.c ?? '#2e86de')));
}
/** Row of three gate seats on a steel beam: moulded shells, armrests between them. */
function airportSeats(): TravelSprite {
  return prop(30, 7, (k) => {
    for (const i of [4, 24]) {
      k.rod([i, 3.4, 5], [i, 0.8, 0.8], 0.45, STEEL);
      k.rod([i, 3.4, 5], [i, 6.2, 0.8], 0.45, STEEL);
      for (const j of [0.7, 6.3]) k.tube(i, j, 0, 0.7, 0.8, DARK);
    }
    k.box(0, 2.8, 4, 30, 1.2, 1.4, STEEL);
    const c = '#2f6ea6';
    for (let n = 0; n < 3; n++) {
      const i0 = n * 10 + 0.6;
      k.skin(16, 16, (u, v) => {
        // one sheet: down the back, round the bend, out along the seat
        const x = i0 + u * 8.4;
        const bow = Math.sin(u * Math.PI) * 0.35;
        if (v < 0.5) { const t = v * 2; return [x, 0.4 + t * 1.2 - bow * (1 - t), 18.5 - t * 11 - (u < 0.1 || u > 0.9 ? 0.6 * (1 - t) : 0)]; }
        const t = v * 2 - 1;
        return [x, 1.6 + t * 5, 7.5 - Math.sin(t * Math.PI) * 0.5 + (t > 0.85 ? -(t - 0.85) * 6 : 0)];
      }, (h) => {
        const e = Math.min(h.u, 1 - h.u);
        if (e < 0.03) return shade(c, 0.6);
        if (h.v < 0.44 && e > 0.12 && h.v > 0.05) return (h.u * 8.4) % 1 < 0.35 && ((h.v * 24) % 1) < 0.5 ? shade(c, 0.62) : c; // perforated back
        return h.v > 0.52 && e > 0.1 && h.v < 0.95 ? shade(c, 1.16) : c;
      });
    }
    for (const i of [0, 9.6, 19.6, 29.4]) {
      k.box(i, 3, 5.4, 0.6, 0.8, 6, STEEL);
      k.box(i - 0.1, 1.4, 11.2, 0.8, 4.4, 1, DARK, { soft: 0.3 });
    }
  });
}

// ---------------------------------------------------------------- harbor

/** Twenty-foot containers in a stack: corrugated steel, corner castings, door gear, stencilled marks. */
function containerStack(it: IsoItem): TravelSprite {
  const pal = ['#a8382c', '#2a6a9a', '#3a7f4f', '#cf6f24', '#6d4a80', '#d2a628'];
  const v = Number(it.p.v ?? 0);
  return prop(24, 12, (k) => {
    const n = 1 + (v % 3);
    const H = 21;
    for (let r = 0; r < n; r++) {
      const col = pal[h2(r, v) % pal.length];
      const s = h2(r, v, 9);
      const off = r ? ((s % 5) - 2) * 0.15 : 0;
      k.box(off, 0, r * H, 24, 12, H - 0.4, (h) => {
        const len = h.f === 1 ? 12 : 24;
        const rust = noise(h.u * 0.9, h.v * 0.35, s % 97) > 0.87 && h.f;
        if (h.f === 0) return Math.min(h.u, h.v, 24 - h.u, 12 - h.v) < 0.7 ? shade(col, 0.8) : h.u % 1.6 < 0.5 ? shade(col, 0.88) : noise(h.u / 3, h.v / 3, 4) > 0.72 ? shade(col, 0.9) : col;
        const e = Math.min(h.u, len - h.u);
        if (e < 1 && (h.v < 2 || h.v > H - 2.4)) return e > 0.3 && e < 0.75 && h.v % (H - 2) > 0.6 && h.v % (H - 2) < 1.5 ? '#23272b' : '#8b979d';
        if (e < 0.7 || h.v < 1.4 || h.v > H - 1.8) return shade(col, 0.82);
        if (h.f === 1) {
          // doors: centre split, four lock rods with cams, hinges
          if (Math.abs(h.u - 6) < 0.12) return '#23272b';
          for (const q of [2.2, 4.6, 7.4, 9.8]) if (Math.abs(h.u - q) < 0.17) return h.v > 6 && h.v < 7.6 ? '#30363b' : '#c9d1d5';
          if (h.v > 6.4 && h.v < 7.2 && h.u % 2.4 > 1.4) return '#c9d1d5';
          return h.u > 7.7 && h.u < 9.4 && h.v > 13 && h.v < 17 ? (h.v % 1.2 < 0.6 ? '#f1f1ea' : col) : rust ? '#7d4a2e' : col;
        }
        const w = h.u % 1.1;
        const base = w < 0.3 ? shade(col, 0.7) : w < 0.55 ? shade(col, 0.86) : col;
        // a big stencilled name block and number
        if (h.v > 9 && h.v < 14 && h.u > 4 && h.u < 4 + 2.2 * (3 + (s % 3))) {
          const g = (h.u - 4) % 2.2;
          if (g < 1.5 && (g < 0.45 || h.v > 13 || (s >> Math.floor((h.u - 4) / 2.2)) % 2 ? h.v < 10 || h.v > 11 || g < 0.45 : g > 1)) return shade('#f1f1ea', w < 0.3 ? 0.8 : 1);
        }
        if (h.v > 16 && h.v < 17.2 && h.u > 17.5 && h.u < 22 && (h.u * 1.8) % 1 < 0.6) return '#f1f1ea';
        return rust ? shade('#7d4a2e', w < 0.3 ? 0.8 : 1) : base;
      });
    }
  });
}
/** Portal crane: braced lattice legs, machinery house and cab, a truss jib with a travelling hoist. */
function crane(): TravelSprite {
  return propMaker(190, 18)(18, 18, (k, f) => {
    const c = '#e0a91c';
    const d = '#b98710';
    const Z = 108;
    for (const i of [1.5, 16.5]) for (const j of [1.5, 16.5]) {
      k.box(i - 2, j - 1.4, 0, 4, 2.8, 3, DARK);
      for (const s of [-1, 1]) k.wheel('j', i + s, j + 1.4, 1.8, 0.75, 0.6, tyre(0.75, '#8b979d'));
      k.box(i - 1.1, j - 1.1, 3, 2.2, 2.2, Z - 3, (h) => (h.f === 0 ? c : h.v % 27 < 0.7 ? d : c));
    }
    // portal beams and cross bracing on the four sides
    for (const z of [30, 62, 94]) {
      for (const j of [1.5, 16.5]) k.box(2, j - 0.6, z, 14, 1.2, 3, c);
      for (const i of [1.5, 16.5]) k.box(i - 0.6, 2, z, 1.2, 14, 3, c);
    }
    for (const z of [33, 65]) {
      for (const j of [1.5, 17.2]) { k.rod([2.4, j, z], [15.6, j, z + 29], 0.35, d); k.rod([15.6, j, z], [2.4, j, z + 29], 0.35, d); }
      k.rod([17.2, 2.4, z], [17.2, 15.6, z + 29], 0.35, d);
      k.rod([17.2, 15.6, z], [17.2, 2.4, z + 29], 0.35, d);
    }
    // stair tower up the front leg
    for (let n = 2; n < 7; n++) k.wire([n % 2 ? 13.4 : 8, 18.2, 4 + n * 13], [n % 2 ? 8 : 13.4, 18.2, 17 + n * 13], '#c9d1d5', 2);
    for (let z = 5; z < 31; z += 3) k.wire([15.6, 17.9, z], [17, 17.9, z], '#c9d1d5', 1);
    k.box(0, 0, Z, 18, 18, 2, (h) => (h.f === 0 && (h.u % 1.4 < 0.3 || h.v % 1.4 < 0.3) ? '#6f7d85' : '#8b979d'));
    // twin-girder jib: chords, posts, diagonals
    for (const j of [6.6, 11.4]) {
      k.box(-10, j - 0.5, Z + 2, 41, 1, 1.8, c);
      k.box(-9, j - 0.4, Z + 10, 37, 0.8, 1.4, c);
      for (let i = -9; i < 28; i += 4) {
        k.rod([i, j, Z + 3], [i, j, Z + 10], 0.28, d);
        k.rod([i, j, Z + 3], [i + 4, j, Z + 10], 0.25, d);
      }
    }
    for (let i = -9; i < 30; i += 4) k.box(i, 6.6, Z + 10.4, 0.7, 4.8, 0.8, d);
    k.box(-9.6, 6, Z + 3, 7, 6, 7, '#7d868b'); // counterweight
    k.box(3, 5, Z + 11, 9, 8, 13, (h) => (h.f === 0 ? '#c3cbcf' : h.f === 2 && h.u > 1 && h.u < 4 && h.v < 9 ? '#59646b' : h.v > 7 && h.v < 10.5 && h.u % 2.4 < 1.5 && h.u > 4.4 ? '#3c5866' : h.v % 1.6 < 0.3 ? '#c9cfd2' : '#e6eaec'));
    // cab hung under the jib
    k.box(15.6, 11.4, Z - 9, 5, 4.6, 10, (h) => (h.f === 0 ? c : h.v > 2.6 && h.v < 8.6 && h.u > 0.4 && h.u % 2.2 > 0.25 ? ((h.u + h.v * 0.5) % 4 < 0.8 ? '#cfe6ef' : '#5d8ba0') : c));
    // trolley, falls and spreader
    const t = 24.5;
    k.box(t - 2, 6, Z + 0.4, 4, 6, 1.8, DARK);
    const drop = Z - 32 - f * 6;
    for (const i of [t - 1.2, t + 1.2]) for (const j of [7.4, 10.6]) k.wire([i, j, drop + 2], [i, j, Z], '#2b3034', 1);
    k.box(t - 3, 7, drop, 6, 4, 2, '#c0392b');
    for (const i of [t - 2.8, t + 2.2]) for (const j of [7, 10.4]) k.box(i, j, drop - 2.4, 0.7, 0.7, 2.4, '#5d676e');
    k.ell(30.6, 9, Z + 13, 0.6, 0.6, 1.4, f ? '!#ff5a4a' : '#8c2b20');
  }, 2, 0.5);
}
/** Cast-iron mooring bollard with a turn of rope on it. */
function bollard(): TravelSprite {
  return prop(4, 4, (k) => {
    k.tube(2, 2, 0, 2, 1, '#4a545b');
    k.turn(2, 2, [[1, 1.3], [3, 1], [6.5, 1], [8, 1.7], [9.4, 1.8], [10.6, 1.2], [11, 0.1]], (h) => (h.z > 8.6 ? '#e0b32c' : h2(Math.floor(h.u * 20), Math.floor(h.z)) % 6 ? '#363d43' : '#5a3d2c'), { gloss: true });
    for (let lay = 0; lay < 2; lay++) for (let q = 0; q < 44; q++) k.ell(2 + Math.cos(q / 7) * 1.35, 2 + Math.sin(q / 7) * 1.35, 3 + lay * 1.7, 0.36, 0.36, 0.9, q % 4 < 2 ? '#c69c62' : '#e4c48e');
    k.path([[2, 3.4, 3], [1.4, 4.6, 0.8], [0, 5.4, 0.6]], 0.34, '#d2ab72');
  });
}
/** Slatted fish box: crushed ice and a silver catch. */
function fishCrate(): TravelSprite {
  return prop(8, 8, (k) => {
    const m: Mat = (h) => (h.f && (h.v % 2.9 < 0.5) ? '#1f4f76' : (h.f && h.v > 3 && h.v < 5.4 && h.u > 3 && h.u < 5) ? '#e8eef0' : '#3f82b5');
    k.box(0.6, 0.6, 0, 6.8, 6.8, 4.6, (h) => (h2(Math.floor(h.u * 3), Math.floor(h.v * 3)) % 3 ? '#e2f1f7' : '#b5d6e4'));
    k.box(0, 0, 0, 8, 0.6, 6, m);
    k.box(0, 0, 0, 0.6, 8, 6, m);
    for (let n = 0; n < 7; n++) {
      const i = 1.6 + (n % 4) * 1.55;
      const j = 2 + (n > 3 ? 2.9 : 0) + (h2(n, 4) % 5) * 0.12;
      const y = 0.3 + (h2(n, 5) % 5) * 0.12;
      k.ell(i, j + 0.6, 5.6 + (n > 3 ? 0 : 0.6), 0.62, 1.65, 1.2, (h) => (h.nz > 0.75 ? '#5f8296' : (h2(Math.floor(h.u * 5), Math.floor(h.v * 4)) % 5 ? '#c3d0d6' : '#eef4f6')), { yaw: y - 0.4, gloss: true });
      k.quad([i - 0.1, j - 0.9, 5.8], [i - 0.7, j - 1.7, 6], [i + 0.6, j - 1.7, 6.2], [i + 0.2, j - 0.9, 5.8], '#6f8c9b');
      k.dot(i + 0.2, j + 1.8, 6.6, 1, 1, '#1b1f22');
    }
    k.box(0, 7.4, 0, 8, 0.6, 6, m);
    k.box(7.4, 0, 0, 0.6, 8, 6, m);
  });
}
/** Harbour workboat, bow toward +X: painted hull, boot stripe, wheelhouse, mast, tyres for fenders. */
function boat(it: IsoItem): TravelSprite {
  const col = String(it.p.c ?? '#c0392b');
  return prop(36, 14, (k, f) => {
    const z = f % 2;
    const { sheer, wide } = hull(k, 1, 35, 7, 6.4, 8, 6, (h, inside, d) => {
      if (inside) return '#b9c1c4';
      if (d < 1.2) return '#f0f1ec';
      if (h.z < z + 1.8) return '#7a2a22';
      if (h.z < z + 2.7) return '#f0f1ec';
      return Math.abs(d - 3) < 0.3 ? shade(col, 0.75) : col;
    }, 0.85, z);
    const at = (u: number) => 1 + u * 35;
    // planked deck just under the gunwale
    k.skin(30, 10, (u, v) => [at(u) * 0.985 + 0.3, 7 + (v * 2 - 1) * wide(u) * 0.93, sheer(u) - 1.6], (h) => (h.j % 1 < 0.14 ? '#8a6238' : h2(Math.floor(h.j), Math.floor(h.i / 5)) % 3 ? '#c39a66' : '#b58a56'));
    for (let n = 0; n < 4; n++) {
      const u = 0.16 + n * 0.17;
      k.wheel('j', at(u), 7 + wide(u) + 0.35, z + 4.6, 1.25, 0.7, (h) => (h.f === 0 && Math.hypot(h.u, h.v) < 0.55 ? shade(col, 0.6) : '#2b3034'));
    }
    const dk = z + 6.6;
    // wheelhouse
    k.box(9, 3.4, dk, 12, 7.2, 9, (h) => (h.f === 2 && h.u > 8 && h.u < 10.4 && h.v < 8 ? '#a8713f' : h.f === 2 && h.v > 4 && h.v < 7 && Math.abs((h.u % 3.4) - 1.7) < 0.85 && h.u < 7 ? '#33505e' : WHITE), { soft: 0.3 });
    k.box(8.4, 2.8, dk + 9, 13.2, 8.4, 0.9, shade(col, 1.05));
    k.box(12, 3.8, dk + 9.9, 8.4, 6.4, 7.6, (h) => {
      const w = h.f === 1 ? 6.4 : 8.4;
      if (h.v > 2.4 && h.v < 6.4 && h.u > 0.5 && h.u < w - 0.5 && h.u % 2 > 0.3) return (h.u + h.v * 0.4) % 3.4 < 0.7 ? '#c3e0ec' : '#3f6476';
      return WHITE;
    }, { soft: 0.3 });
    k.box(11.4, 3.2, dk + 17.5, 9.8, 7.6, 0.9, shade(col, 1.05));
    // funnel, mast with radar, derrick at the stern
    k.tube(10.2, 7, dk + 9.9, 1.3, 9, (h) => (h.f === 0 ? '#23272b' : h.v > 5 && h.v < 7.6 ? '#f0f1ec' : h.v > 7.6 ? '#30363b' : col));
    k.rod([15.6, 7, dk + 18], [15.6, 7, dk + 33], 0.3, '#d3dade');
    k.box(14.4, 6.6, dk + 26, 2.6, 0.8, 1.2, '#f4f7f8');
    k.wire([15.6, 7, dk + 33], [35, 7, z + 15], '#4a545b', 1);
    k.wire([15.6, 7, dk + 33], [2.4, 7, z + 10], '#4a545b', 1);
    k.ell(15.6, 7, dk + 33, 0.4, 0.4, 1, f ? '!#ff5a4a' : '#8c2b20');
    k.box(3.4, 4.4, dk, 3.4, 5.2, 3, wood('#a4744a', 'j', 1));
    k.tube(25, 7, dk + 0.4, 1.1, 3.4, '#59646b');
    for (let q = 0; q < 30; q++) k.ell(28 + Math.cos(q / 4.7) * 1.5, 7 + Math.sin(q / 4.7) * 1.5, dk + 2.2, 0.36, 0.36, 0.9, q % 4 < 2 ? '#c69c62' : '#e4c48e');
    // rail round the bow, lifebuoy, ripples
    for (let n = 0; n <= 8; n++) { const u = 0.62 + n * 0.045; for (const s of [-1, 1]) { const q: V3 = [at(u) - 0.4, 7 + s * wide(u) * 0.9, sheer(u)]; k.wire(q, [q[0], q[1], q[2] + 4.4], '#dfe6e9', 1); if (n) { const p = 0.62 + (n - 1) * 0.045; k.wire([at(p) - 0.4, 7 + s * wide(p) * 0.9, sheer(p) + 4.4], [q[0], q[1], q[2] + 4.4], '#f4f7f8', 1); } } }
    k.wheel('j', 14, 10.9, dk + 5.6, 1, 0.4, (h) => (h.f === 0 && Math.hypot(h.u, h.v) < 0.5 ? null : (Math.atan2(h.v, h.u) + 6.4) % 1.57 < 0.5 ? '#f4f7f8' : '#e0632c'));
    for (let n = 0; n < 26; n++) k.dot(2 + n * 1.2, 7 + wide((n * 1.2 + 1) / 35) * 0.9 + 0.9 + ((n + f) % 3) * 0.3, 0, 4, 1, '!#d8eefa');
  }, 2, 1);
}

// ---------------------------------------------------------------- space

/** Life-support tank strapped to its base plate, with a gauge and valve. */
function oxygenTank(): TravelSprite {
  return prop(6, 6, (k) => {
    k.box(0.3, 0.3, 0, 5.4, 5.4, 1.4, '#59646b', { soft: 0.3 });
    k.turn(3, 3, [[1.4, 1.9], [2.6, 2.4], [20, 2.4], [23, 1.9], [24.6, 0.8]], (h) => {
      if (h.z > 15 && h.z < 18) return '#2f74b8';
      if (h.z > 8 && h.z < 12.4 && h.u > 0.16 && h.u < 0.34) return h.z > 9 && h.z < 11.4 && (h.u * 60) % 1 < 0.55 ? '#2f74b8' : '#f7f9fa';
      return Math.abs(h.z - 5.6) < 0.7 || Math.abs(h.z - 20.4) < 0.6 ? '#7c878d' : '#e7ecee';
    }, { gloss: true });
    k.tube(3, 3, 24, 0.7, 2.6, '#c9a14a');
    k.wheel('j', 3, 3, 27.4, 1, 0.5, (h) => (h.f === 0 && Math.hypot(h.u, h.v) > 0.3 && Math.hypot(h.u, h.v) < 0.65 && Math.abs(h.u) > 0.14 ? null : '#c0392b'));
    k.wheel('i', 4.6, 3, 25, 0.7, 0.4, (h) => (h.f ? '#59646b' : Math.abs(h.u - h.v * 0.5) < 0.12 ? '#d63031' : '#f7f9fa'));
    k.path([[3, 3.7, 25.4], [2.6, 5.4, 22], [2.4, 5.9, 12], [2.8, 5.6, 3]], 0.26, '#30363b');
  });
}
/** Spacewalker drifting: ribbed suit, gold visor, life-support pack and control box. */
function floatingAstronaut(): TravelSprite {
  return propMaker(190, 16)(6, 6, (k, f) => {
    const z = 40 + [0, 2, 4, 2][f];
    const w = '#eceff1';
    const sway = [-0.4, 0, 0.4, 0][f];
    // backpack behind, body, then limbs swung a little each frame
    k.box(0.7, 0.7, z - 3, 2.4, 3.4, 13, (h) => (h.f === 0 ? '#c9d1d5' : '#d8dee1'), { soft: 0.5 });
    k.ell(3, 3, z + 3, 2, 2.2, 6.4, w);
    k.ell(3.1, 3.1, z - 2.6, 1.7, 1.9, 3, w);
    k.turn(3, 3, [[z + 7.6, 1.7], [z + 8.8, 1.7]], '#9aa6ac');
    k.ell(3.1, 3.1, z + 13, 2.1, 2.1, 5.2, w, { gloss: true });
    k.ell(3.75, 3.75, z + 13, 1.75, 1.75, 4.1, (h) => (h.nz > 0.62 ? '#ffe39a' : h.nz > 0.1 ? '#e9a72e' : '#9c5f1c'), { gloss: true });
    k.box(3.9, 3.4, z + 1.4, 1, 2.4, 4, (h) => (h.f === 0 ? '#aab5bb' : h.v > 2.4 && h.u % 0.8 < 0.4 ? pick(['#d63031', '#2f74b8', '#3fae6a'], h.u * 1.2) : '#8b979d'));
    const limb = (p: V3, q: V3, e: V3, r: number, end: string) => {
      k.rod(p, q, r, w, r * 0.92);
      k.rod(q, e, r * 0.92, w, r * 0.8);
      k.ell(q[0], q[1], q[2], r, r, r * ZS, '#cfd6da');
      k.ell(e[0], e[1], e[2], r * 1.05, r * 1.05, r * ZS, end);
    };
    limb([4.2, 1.4, z + 6], [6.2, 0, z + 7 + sway * 4], [7.6, 0.2, z + 12 + sway * 6], 0.8, '#7c878d');
    limb([1.4, 4.2, z + 6], [0.4, 6.4, z + 4 - sway * 3], [1.4, 7.6, z - 0.4 - sway * 5], 0.8, '#7c878d');
    limb([3.8, 2.4, z - 4], [4.8, 1.9 + sway, z - 10], [4, 1.2 + sway, z - 16], 0.95, '#8b979d');
    limb([2.4, 3.8, z - 4], [3.3, 4.6 - sway, z - 10.5], [2.6, 4.9 - sway, z - 17], 0.95, '#8b979d');
    k.box(5.1, 0.1, z + 8.4, 0.9, 1, 2, '#c0392b');
  }, 4, 1.2);
}

export function travelSprite(it: IsoItem): TravelSprite | null {
  switch (it.kind) {
    case 'shipWheel': return shipWheel();
    case 'barrel': return barrel();
    case 'ropeCoil': return ropeCoil();
    case 'planeSeat': return planeSeat(it);
    case 'trolley': return trolley();
    case 'lounger': return lounger(it);
    case 'parasol': return parasol(it);
    case 'iceBucket': return iceBucket();
    case 'hotAirBalloon': return hotAirBalloon(it);
    case 'metroTrain': return metroTrain(it);
    case 'checkinDesk': return checkinDesk();
    case 'airportSeats': return airportSeats();
    case 'suitcase': return suitcase(it);
    case 'containerStack': return containerStack(it);
    case 'crane': return crane();
    case 'bollard': return bollard();
    case 'fishCrate': return fishCrate();
    case 'boat': return boat(it);
    case 'oxygenTank': return oxygenTank();
    case 'floatingAstronaut': return floatingAstronaut();
    default: return null;
  }
}
