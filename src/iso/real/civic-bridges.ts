/**
 * The bridges, all running along X over the river (which lies at i 34..94). The deck's front face
 * stays on the plane and height where bridgeBanner hangs its cloth (see landmarkProps.ts).
 */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { C, Scene, ZP, rnd, sh, still, vn, type Tex } from './civic-scene';
import { ashlar, boards, clay, cypress, finial, folk, framed, gable, hip, plaster, rock, rubble, slate, tree, turret, windows } from './civic-kit';

const F = Math.floor;
const mod = (a: number, b: number) => ((a % b) + b) % b;
const LEN = 128;

/** Asphalt with lane marks; the walkways at both edges are lighter. */
const road = (lanes = 3): Tex => (u, s, _W, H) => {
  if (s < 2.4 || s > H - 2.4) return sh(0xb9b4a8, mod(u, 2) < 0.25 ? 0.88 : 1);
  const l = ((s - 2.4) / (H - 4.8)) * lanes;
  if (mod(l, 1) < 0.5 / ((H - 4.8) / lanes) && l > 0.5) return mod(u, 4) < 2 ? 0xe8e6da : 0x565b63;
  return sh(0x565b63, 0.94 + rnd(u * 2, s, 3) * 0.12);
};
function car(s: Scene, i: number, j: number, z: number, c: number) {
  s.box(i, j, z, 2.6, 1.2, 1.6, c);
  s.box(i + 0.6, j + 0.1, z + 1.6, 1.4, 1, 1.2, 0x2c3a4a, c);
}
function cars(s: Scene, z: number, j0: number, j1: number, seed: number, from = 2, to = 124) {
  const cols = [0xc0392b, 0xf5f6fa, 0x2d3436, 0x2980b9, 0xd9dde2, 0xf1c40f];
  for (let i = from; i < to; i += 7 + rnd(i, seed) * 8) car(s, i, rnd(i, seed, 2) > 0.5 ? j0 : j1, z, cols[F(rnd(i, seed, 3) * 5.99)]);
}
/** Steel lattice between two chords. */
const truss = (pitch: number, w = 0.3) => (u: number, q: number, _W: number, H: number) => {
  if (q < 1 || q > H - 1) return false;
  const t = mod(u, pitch) / pitch;
  const v = q / H;
  return Math.min(Math.abs(t - v / 2), Math.abs(1 - t - v / 2)) * pitch > w && mod(u + w / 2, pitch) > w;
};
/** Height of a cable hanging from (i0, z0) and (i1, z1) with its lowest point `low` above nothing. */
const sagging = (i0: number, z0: number, i1: number, z1: number, low: number) => {
  const a = Math.sqrt(Math.max(0, z0 - low));
  const b = Math.sqrt(Math.max(0, z1 - low));
  const m = i0 + ((i1 - i0) * a) / (a + b);
  const k = (z0 - low) / (m - i0) ** 2;
  return (i: number) => low + k * (i - m) ** 2;
};
function cable(s: Scene, i0: number, i1: number, j: number, f: (i: number) => number, c: number, w = 3) {
  for (let i = i0; i < i1; i += 1) s.line([i, j, f(i)], [Math.min(i1, i + 1), j, f(Math.min(i1, i + 1))], c, w, 1, w);
}

/** Shore blocks where a bridge lands. */
function abutments(s: Scene, z: number, c: number, len = 9, j0 = 5, j1 = 15) {
  for (const i of [0, LEN - len]) s.box(i, j0, 0, len, j1 - j0, z, ashlar(c, i + 3, 4, 2.4), 0x8f897c);
}

function suspension(p: Params): LandmarkSprite {
  const c = C(String(p.c ?? '#c0392b'));
  if (p.k === 'brooklynBridge') return brooklyn(c);
  const gate = p.k === 'goldenGate';
  const akashi = p.k === 'akashi';
  return still(LEN, 22, (s) => {
    const Z = 30;
    const TOP = gate ? 128 : akashi ? 134 : 122;
    const paint = gate ? C('#c4472f') : c;
    const T = [30, 97];
    const steel: Tex = (u, q) => sh(paint, 0.96 + vn(u * 2, q / 9, 5) * 0.1 - (mod(q, 7) < 0.5 ? 0.1 : 0));
    abutments(s, Z, 0xb8b0a0, 8);
    if (gate) for (const i of [8, LEN - 11]) { // concrete pylons of the anchorages
      s.box(i, 5, 0, 3, 2, Z + 20, ashlar(0xc3bbab, 3, 5, 3), 0xd0c9ba);
      s.box(i, 13, 0, 3, 2, Z + 20, ashlar(0xc3bbab, 4, 5, 3), 0xd0c9ba);
    }
    // piers in the water, then the two towers: legs stepping in as they rise
    for (const i of T) {
      s.prism([[i - 2.6, 3], [i + 2.6, 3], [i + 4, 10], [i + 2.6, 17], [i - 2.6, 17], [i - 4, 10]], 0, 9, ashlar(0xa9a396, i, 3, 2.4), 0xbab4a6);
      for (const j of [5, 13]) {
        const steps: [number, number, number][] = gate ? [[2, 9, 52], [1.75, 52, 80], [1.5, 80, 104], [1.25, 104, TOP]] : [[1.7, 9, 70], [1.5, 70, TOP]];
        for (const [w, z0, z1] of steps)
          s.box(i - w, j - w * 0.55 + 1, z0, w * 2, w * 1.1, z1 - z0, gate ? (u, q, W, H) => sh(steel(u, q, W, H), mod(u, 0.75) < 0.25 ? 0.82 : 1) : steel);
      }
      if (gate) {
        // portal struts with stepped haunches, braces below the road
        for (const [z, h] of [[50, 6], [76, 6], [100, 6], [120, 7]] as const) {
          s.box(i - 1.1, 6.6, z, 2.2, 6.8, h, (u, q) => (q > h - 1 || q < 1 ? sh(paint, 1.08) : mod(u, 0.75) < 0.25 ? sh(paint, 0.72) : sh(paint, 0.92)));
          s.box(i - 0.9, 6.8, z - 2, 1.8, 1.4, 2, steel);
          s.box(i - 0.9, 11.8, z - 2, 1.8, 1.4, 2, steel);
        }
        for (const t of [0, 1]) s.line([i + 1, t ? 6 : 14, 10], [i + 1, t ? 14 : 6, Z - 2], sh(paint, 0.75), 3);
      } else if (akashi) {
        for (const z of [9, 42, 66, 90, 114]) for (const t of [0, 1]) s.line([i + 1, t ? 6 : 14, z], [i + 1, t ? 14 : 6, Math.min(TOP - 4, z + 24)], sh(paint, 0.8), 3);
        for (const z of [66, 90, TOP - 5]) s.box(i - 0.8, 6.6, z, 1.6, 6.8, 2.5, steel);
      } else for (const [z, h] of [[Z - 7, 5], [78, 4], [TOP - 7, 6]] as const) s.box(i - 1, 6.6, z, 2, 6.8, h, steel);
      for (const j of [6, 14]) s.box(i - 1, j - 0.8, TOP, 2, 1.6, 2, sh(paint, 0.9));
      if (gate) finial(s, i, 6, TOP + 2, 5, 0xff5a3c);
    }
    // the deck: a lattice girder (Golden Gate, Akashi) or a thin streamlined box (Bosphorus)
    s.flat(0, 6, Z + 4, LEN, 8, road(gate ? 6 : 4));
    if (gate || akashi) {
      const d = 6;
      s.flat(0, 6, Z - 2, LEN, 8, sh(paint, 0.5), { noShadow: true });
      for (const j of [6, 14]) s.wall(0, j, LEN, j, Z + 4 - d, Z + 4, (_u, q) => (q > d - 1 ? sh(paint, 1.12) : steel(0.4, q, 1, 1)), { cut: truss(3) });
      s.wall(LEN, 6, LEN, 14, Z + 4 - d, Z + 4, steel);
    } else {
      s.face([[0, 14, Z + 2], [LEN, 14, Z + 2], [LEN, 14, Z + 4], [0, 14, Z + 4]], (_u, q) => (q > 1.3 ? sh(c, 1.1) : sh(c, 0.94)));
      s.face([[0, 12.6, Z], [LEN, 12.6, Z], [LEN, 14, Z + 2], [0, 14, Z + 2]], sh(c, 0.72));
      s.wall(LEN, 6, LEN, 14, Z, Z + 4, steel);
    }
    cars(s, Z + 4, 7.6, 11, gate ? 4 : 9);
    // railings, lamps, cables and hangers
    for (const j of [6, 14]) {
      s.wall(0, j, LEN, j, Z + 4, Z + 6, sh(paint, 0.92), { cut: (u, q) => q < 1.4 && mod(u, 0.75) > 0.25, noShadow: true });
      const zt = TOP + 2;
      const spans: [number, number, (i: number) => number][] = [
        [2, T[0], sagging(-40, zt, T[0], zt, Z + 5 - 22)],
        [T[0], T[1], sagging(T[0], zt, T[1], zt, Z + 8)],
        [T[1], LEN - 2, sagging(T[1], zt, LEN + 40, zt, Z + 5 - 22)],
      ];
      for (const [i0, i1, f] of spans) {
        const zz = (i: number) => Math.max(Z + 5, f(i));
        cable(s, i0, i1, j, zz, sh(paint, j === 14 ? 1.02 : 0.82));
        if (!gate && !akashi) {
          // the Bosphorus bridge: hangers slant in a zigzag
          for (let i = i0 + 2; i < i1 - 1; i += 3) if (zz(i) > Z + 8) {
            s.line([i, j, zz(i)], [i - 1.4, j, Z + 4], sh(paint, 0.86), 1, 0.7);
            s.line([i, j, zz(i)], [i + 1.4, j, Z + 4], sh(paint, 0.86), 1, 0.7);
          }
        } else for (let i = i0 + 2; i < i1 - 1; i += 2) if (zz(i) > Z + 7) s.line([i, j, zz(i)], [i, j, Z + 4], sh(paint, 0.9), 1, 0.72);
      }
    }
    if (gate) shoreline(s, 0x7d6f58);
  });
}
/** Lets a rock bank break off unevenly at the near edge instead of ending in a sawn face. */
const brink = (i: number, j: number) => Math.min(1, 0.12 + Math.max(0, 22 - j - vn(i / 2.6, 3, 11) * 1.8) / 2.2) ** 0.45;
/** Low rocks and scrub where the river meets the bridge ends. */
function shoreline(s: Scene, c: number) {
  for (const [i, j, r] of [[14, 18, 3], [20, 19, 2.2], [104, 3, 3], [112, 19, 3], [118, 18, 2]] as const) s.ball(i, j, 0, r, r * 1.7, (a, b, z) => rock(c, { grass: 0x6d8a45, flat: 0.9 })(a, b, z, 0.7));
}

/** Brooklyn Bridge: granite towers with paired pointed arches, a web of stays and hangers. */
function brooklyn(c: number): LandmarkSprite {
  return still(LEN, 22, (s) => {
    const Z = 30;
    const TOP = 112;
    const st = ashlar(c, 5, 3.2, 1.8, 0.13);
    const steel = 0x8d7f68;
    abutments(s, Z, c, 16, 4, 16);
    const T = [34, 94];
    s.flat(0, 6, Z + 4, LEN, 8, (u, q, W, H) => (Math.abs(q - H / 2) < 2.2 ? sh(0xa98458, mod(u, 0.5) < 0.25 ? 0.86 : 1) : road(4)(u, q, W, H)));
    s.wall(0, 14, LEN, 14, Z - 1, Z + 5, (_u, q) => sh(steel, q > 5 ? 1.1 : 0.9), { cut: truss(2.2) });
    s.wall(LEN, 6, LEN, 14, Z - 1, Z + 4, steel);
    s.flat(0, 6, Z - 1, LEN, 8, 0x4d463b, { noShadow: true });
    for (const i of T) {
      s.box(i - 4, 2, 0, 8, 16, 12, st);
      // +X face pierced by two tall Gothic arches over the roadways
      const arch = (u: number, q: number) => {
        const d = Math.abs(mod(u, 7) - 3.5);
        const z = q + 12;
        return z > Z + 4 && d < 1.9 * (z < 72 ? 1 : 1 - ((z - 72) / 17) ** 1.7) && z < 89;
      };
      const [a0, a1, j0, j1] = [i - 3, i + 3, 3, 17];
      s.wall(a1, j0, a1, j1, 12, TOP, st, { cut: arch });
      s.wall(a0, j0, a0, j1, 12, TOP, sh(c, 0.72), { cut: arch });
      s.wall(a0, j1, a1, j1, 12, TOP, st);
      for (const m of [6.5, 13.5]) {
        for (const [d, k] of [[-1.9, 1], [1.9, 1]] as const) s.wall(a0, m + d, a1, m + d, Z + 4, 74, sh(c, 0.8 * k));
        for (let q = 0; q < 6; q++) {
          const w = (t: number) => 1.9 * (1 - t ** 1.7);
          for (const sg of [-1, 1]) s.face([[a0, m + sg * w(q / 6), 72 + (q * 17) / 6], [a1, m + sg * w(q / 6), 72 + (q * 17) / 6], [a1, m + sg * w((q + 1) / 6), 72 + ((q + 1) * 17) / 6], [a0, m + sg * w((q + 1) / 6), 72 + ((q + 1) * 17) / 6]], sh(c, 0.7));
        }
      }
      s.flat(a0, j0, TOP, a1 - a0, j1 - j0, sh(c, 1.08));
      s.box(a0 - 0.7, j0 - 0.7, TOP - 9, 7.4, 15.4, 2, sh(c, 1.05));
      s.box(a0 - 0.9, j0 - 0.9, TOP, 7.8, 15.8, 4, framed(st, sh(c, 1.08), 0, 1.5, 0));
      s.line([i, 10, TOP + 4], [i, 10, TOP + 18], 0x9aa0a6, 1);
      s.wall(i, 10, i + 3, 10, TOP + 13, TOP + 18, (u, q) => (u < 1.3 && q > 2.2 ? 0x2c4a8a : mod(q, 1.4) < 0.7 ? 0xc0392b : 0xf5f6fa));
    }
    const wire = 0x6d6452;
    for (const j of [6, 14]) {
      const zt = TOP - 6;
      const main = sagging(T[0], zt, T[1], zt, Z + 9);
      const l = sagging(-46, zt, T[0], zt, Z - 14);
      const r = sagging(T[1], zt, LEN + 46, zt, Z - 14);
      for (const [i0, i1, f] of [[2, T[0], l], [T[0], T[1], main], [T[1], LEN - 2, r]] as const) {
        const zz = (i: number) => Math.max(Z + 5, f(i));
        cable(s, i0, i1, j, zz, sh(wire, j === 14 ? 1 : 0.8), 2);
        for (let i = i0 + 2; i < i1; i += 2) if (zz(i) > Z + 7) s.line([i, j, zz(i)], [i, j, Z + 4], wire, 1, 0.62);
      }
      for (const t of T) for (let k = 5; k < 27; k += 3) for (const g of [-1, 1]) s.line([t, j, zt - 1], [t + g * k, j, Z + 5], wire, 1, 0.55);
    }
    cars(s, Z + 4, 7, 11.6, 21, 4);
    for (let i = 8; i < 120; i += 6) folk(s, i + rnd(i, 3) * 4, 10, Z + 4, i);
  });
}

// ---------------------------------------------------------------- cable stayed

function cableStayed(p: Params): LandmarkSprite {
  const c = C(String(p.c ?? '#f1f2f6'));
  if (p.gorge) return beipanjiang(c);
  return still(LEN, 22, (s) => {
    const Z = 44;
    const n = Number(p.n ?? 2);
    const conc: Tex = (u, q) => sh(0xcfd0cb, 0.95 + vn(u, q / 8, 4) * 0.08 - (mod(q, 8) < 0.5 ? 0.07 : 0));
    for (const i of [0, LEN - 6]) s.box(i, 5, 0, 6, 10, Z, conc, 0xc8c8c2);
    for (let k = 0; k < n; k++) {
      const i = Math.round(((k + 1) * LEN) / (n + 1));
      // the pier: a broad foot, tapering, split in two slender blades under the road
      const quad = (x0: number, x1: number, y0: number, y1: number, z0: number, X0: number, X1: number, Y0: number, Y1: number, z1: number) => {
        s.face([[x0, y1, z0], [x1, y1, z0], [X1, Y1, z1], [X0, Y1, z1]], conc);
        s.face([[x1, y1, z0], [x1, y0, z0], [X1, Y0, z1], [X1, Y1, z1]], conc);
      };
      quad(i - 3.4, i + 3.4, 6.5, 13.5, 0, i - 2.3, i + 2.3, 7.5, 12.5, 22);
      quad(i - 2.3, i - 0.6, 7.5, 12.5, 22, i - 2.5, i - 1.4, 8, 12, Z);
      quad(i + 0.6, i + 2.3, 7.5, 12.5, 22, i + 1.4, i + 2.5, 8, 12, Z);
      // the pylon: an A leaning legs along the road
      quad(i - 2.6, i - 1.2, 9.3, 10.7, Z + 4, i - 0.7, i + 0.1, 9.5, 10.5, Z + 42);
      quad(i + 1.2, i + 2.6, 9.3, 10.7, Z + 4, i - 0.1, i + 0.7, 9.5, 10.5, Z + 42);
      quad(i - 0.7, i + 0.7, 9.5, 10.5, Z + 42, i - 0.45, i + 0.45, 9.6, 10.4, Z + 78);
      for (let q = 0; q < 11; q++) for (const g of [-1, 1]) s.line([i, 10, Z + 46 + q * 2.8], [i + g * (5 + q * 1.42), 10, Z + 4], sh(c, 0.94), 1, 0.78);
    }
    s.flat(0, 6, Z + 4, LEN, 8, (u, q, _W, H) => (Math.abs(q - H / 2) < 1 ? 0xb9bcbd : road(4)(u, q, 0, H)));
    s.face([[0, 14, Z + 2], [LEN, 14, Z + 2], [LEN, 14, Z + 4], [0, 14, Z + 4]], sh(c, 0.98));
    s.face([[0, 11.5, Z], [LEN, 11.5, Z], [LEN, 14, Z + 2], [0, 14, Z + 2]], sh(c, 0.66));
    s.wall(LEN, 6, LEN, 14, Z, Z + 4, c);
    for (const j of [6, 14]) s.wall(0, j, LEN, j, Z + 4, Z + 7, 0xe3e8ea, { cut: (u, q) => q < 2.4 && mod(u, 1) > 0.25, noShadow: true }); // wind screens
    cars(s, Z + 4, 7.4, 11.6, 14);
  });
}
/** Duge (Beipanjiang) Bridge: H-shaped concrete pylons on the lips of a deep gorge, a steel truss between. */
function beipanjiang(c: number): LandmarkSprite {
  return still(LEN, 22, (s) => {
    const Z = 70;
    const cliff = (i: number, j: number) => {
      const d = Math.min(i, LEN - i);
      const edge = 27 + (vn(j / 5, i < 64 ? 1 : 9, 6) - 0.5) * 7;
      const t = Math.max(0, Math.min(1, (edge + 7 - d) / 9));
      return (Z - 5) * (t * t * (3 - 2 * t)) * brink(i, j) * (0.93 + 0.1 * vn(i / 4, j / 4, 2));
    };
    const r = rock(0x9b8f78, { grass: 0x5f8a45, bed: 8, tilt: 0.05, flat: 0.72 });
    for (const i of [0, 90]) s.terrain(i, 0, 38, 22, 0.75, cliff, r);
    for (let k = 0; k < 16; k++) {
      const i = k % 2 ? 106 + rnd(k, 1) * 20 : 1 + rnd(k, 1) * 20;
      const j = k % 4 < 2 ? 1 + rnd(k, 2) * 3 : 17 + rnd(k, 2) * 4;
      s.ball(i, j, cliff(i, j) + 2, 1.5, 3.6, (a, b, z) => sh(0x4c7a3a, 0.75 + rnd(a * 2, b * 2 + z, k) * 0.45), 0.2);
    }
    const conc: Tex = (u, q) => sh(c, 0.95 + vn(u, q / 8, 4) * 0.08 - (mod(q, 7) < 0.5 ? 0.06 : 0));
    const T = [27, 101];
    for (const i of T) {
      const base = 40;
      for (const [j0, j1] of [[3.6, 7], [16.4, 13]] as const) {
        // legs lean in toward the top
        const q = (z0: number, z1: number, a: number, b: number) => {
          s.face([[i - 1.5, a + 0.9, z0], [i + 1.5, a + 0.9, z0], [i + 1.3, b + 0.9, z1], [i - 1.3, b + 0.9, z1]], conc);
          s.face([[i + 1.5, a + 0.9, z0], [i + 1.5, a - 0.9, z0], [i + 1.3, b - 0.9, z1], [i + 1.3, b + 0.9, z1]], conc);
        };
        q(base, Z + 40, j0, j0 < 10 ? 4.6 : 15.4);
        q(Z + 40, Z + 92, j0 < 10 ? 4.6 : 15.4, j1);
        s.flat(i - 1.3, j1 - 0.9, Z + 92, 2.6, 1.8, c);
      }
      s.box(i - 1, 5, Z + 38, 2, 10, 5, conc);
      s.box(i - 1, 7, Z + 80, 2, 6, 4, conc);
      s.box(i - 1.2, 4, Z - 9, 2.4, 12, 5, conc);
      for (const j of [6.2, 13.8]) for (let q = 0; q < 12; q++) for (const g of [-1, 1]) {
        const e = i + g * (4 + q * 2.75);
        if (e > 0 && e < LEN) s.line([i, j < 10 ? 6.8 : 13.2, Z + 52 + q * 3.1], [e, j, Z + 4], sh(c, j < 10 ? 0.75 : 0.95), 1, 0.7);
      }
    }
    s.flat(0, 6, Z + 4, LEN, 8, road(4));
    s.flat(0, 6, Z - 4, LEN, 8, 0x5b626c, { noShadow: true });
    for (const j of [6, 14]) s.wall(0, j, LEN, j, Z - 4, Z + 4, (_u, q) => (q > 6.6 ? sh(c, 0.98) : sh(c, 0.84)), { cut: truss(3.2) });
    s.wall(LEN, 6, LEN, 14, Z, Z + 4, conc);
    s.wall(0, 14, LEN, 14, Z + 4, Z + 6, 0xd0d5da, { cut: (u, q) => q < 1.4 && mod(u, 1) > 0.25, noShadow: true });
    cars(s, Z + 4, 7.4, 11.6, 31);
  });
}

// ---------------------------------------------------------------- Tower Bridge

function towerBridge(): LandmarkSprite {
  return still(LEN, 22, (s) => {
    const Z = 26;
    const ST = 0xd6ccb6;
    const TRIM = 0xe9e2d0;
    const ROOF = 0x5a6b7a;
    const BLUE = 0x4f93c4;
    const PALE = 0xe6eef2;
    const st = ashlar(ST, 5, 2.6, 1.4, 0.09);
    const rf = slate(ROOF, 6);
    // abutment gatehouses at both ends
    for (const i of [2, 119]) {
      s.box(i - 2, 5, 0, 11, 10, Z, ashlar(0xa9a090, 7, 3.5, 2), 0x9a9284);
      for (const j of [3.4, 14]) {
        s.box(i, j, 0, 7, 3, 50, windows(framed(st, TRIM, 0, 2), 3.4, [{ b: 34, t: 42, arch: 2, w: 0.5 }], TRIM));
        hip(s, i, j, 50, 7, 3, 11, rf);
      }
      s.box(i, 6, 43, 7, 8.4, 7, framed(st, TRIM, 1, 2), ST);
    }
    // the road, with the bascules in the middle
    s.flat(0, 6, Z + 4, LEN, 8, road(2));
    s.box(0, 6, Z, 36, 8, 4, (u, q) => (q > 3 ? PALE : mod(u, 2) < 0.4 ? sh(BLUE, 1.25) : BLUE), null);
    s.wall(92, 14, LEN, 14, Z, Z + 4, (u, q) => (q > 3 ? PALE : mod(u, 2) < 0.4 ? sh(BLUE, 1.25) : BLUE));
    s.wall(LEN, 6, LEN, 14, Z, Z + 4, BLUE);
    // bascule leaves: arched girders meeting mid-stream
    const under = (i: number) => Z - 5 + (1 - Math.abs(i - 64) / 16) * 7;
    for (let i = 48; i < 80; i++) s.face([[i, 14, under(i)], [i + 1, 14, under(i + 1)], [i + 1, 14, Z + 4], [i, 14, Z + 4]], (_u, q, _W, H) => (q > H - 1 ? PALE : i % 2 ? BLUE : sh(BLUE, 0.88)));
    s.wall(63.8, 14.02, 64.2, 14.02, Z + 1, Z + 4, 0x22384a);
    s.wall(0, 14, LEN, 14, Z + 4, Z + 6.5, sh(BLUE, 1.15), { cut: (u, q) => q < 1.8 && mod(u, 0.75) > 0.3, noShadow: true });

    for (const i of [36, 80]) {
      // granite pier with pointed cutwaters
      s.prism([[i - 1.5, 2], [i + 6, -1.5], [i + 13.5, 2], [i + 13.5, 19.5], [i + 6, 23], [i - 1.5, 19.5]], 0, 21, ashlar(0xa8a192, i, 3.5, 2.2), 0xb9b2a3);
      const [a, b] = [12, 15];
      const j = 3;
      const H = 72;
      const rows = [{ b: 13, t: 21, arch: 2 as const, w: 0.55 }, { b: 28, t: 37, arch: 2 as const, w: 0.6 }, { b: 44, t: 51, w: 0.6, hood: 1 as const }, { b: 57, t: 66, arch: 2 as const, w: 0.6 }];
      const skin: Tex = (u, q, W, HH) => {
        const f = framed(st, TRIM, 0, 2.5, 0);
        if (Math.abs(q - 25) < 0.8 || Math.abs(q - 41) < 0.8 || Math.abs(q - 54.5) < 0.8) return mod(q, 1) < 0.5 ? TRIM : sh(TRIM, 0.84);
        return windows(f, 2.6, rows, TRIM, { margin: 2.2 })(u, q, W, HH);
      };
      // the roadway passes through a great arch on the +X face
      const gate = (u: number, q: number, W: number) => {
        const d = Math.abs(u - W / 2);
        return q > 8 && q < 27 && d < 3.4 * (q < 18 ? 1 : 1 - ((q - 18) / 9) ** 2);
      };
      const ringed: Tex = (u, q, W, HH) => {
        const d = Math.abs(u - W / 2);
        if (q < 29 && d < 4 * (q < 18 ? 1 : 1 - ((q - 18) / 11) ** 2)) return TRIM;
        return q < 27 ? framed(st, TRIM, 0, 0, 0)(u, q, W, HH) : skin(u, q, W, HH);
      };
      s.wall(i, j + b, i + a, j + b, 21, 21 + H, skin);
      s.wall(i + a, j, i + a, j + b, 21, 21 + H, ringed, { cut: gate });
      s.wall(i, j, i, j + b, 21, 21 + H, sh(ST, 0.6), { cut: gate });
      s.wall(i, j + 3.4, i + a, j + 3.4, 21, 50, sh(ST, 0.62), { noShadow: true });
      // corner turrets with pinnacles
      const top = 21 + H;
      for (const [x, y] of [[0, 0], [a, 0], [0, b], [a, b]] as const) {
        turret(s, i + x, j + y, 21, 1.55, H + 7, (u, q, W, HH) => (mod(q, 16) < 1 ? TRIM : st(u, q, W, HH)), { sides: 8, slits: [18, 34, 50, 66], glass: 0x394a5c });
        s.lathe(i + x, j + y, top + 7, [[1.9, 0], [1.9, 1.5], [1.2, 2], [0.75, 10], [0.1, 19]], (_a, z) => (z < 2 ? TRIM : sh(ROOF, z > 9 ? 1.1 : 1)), { seg: 8 });
        finial(s, i + x, j + y, top + 25, 4);
      }
      // stone gables between the turrets, then the steep slate roof and its lantern
      hip(s, i, j, top, a, b, 25, rf, 4.6, 0.2, sh(ROOF, 0.9));
      gable(s, i + 3.6, j + b - 3.4, top - 1, 4.8, 3.6, 13, 'y', rf, windows(st, 3, [{ b: 3, t: 9, arch: 2, w: 0.5 }], TRIM), 0.1);
      gable(s, i + a - 3.4, j + 5, top - 1, 3.6, 5, 13, 'x', rf, windows(st, 3, [{ b: 3, t: 9, arch: 2, w: 0.5 }], TRIM), 0.1);
      s.box(i + 5, j + 5.6, top + 25, 2, 3.8, 3, TRIM);
      hip(s, i + 5, j + 5.6, top + 28, 2, 3.8, 8, rf, 1, 0.2);
      finial(s, i + 6, j + 7.5, top + 35, 6);
    }
    // high-level walkways: two lattice girders
    for (const j of [5, 12]) {
      s.box(48, j, 76, 32, 3.4, 1.4, sh(BLUE, 0.9), PALE);
      s.flat(48, j, 85, 32, 3.4, sheetRoof(0xcfd9de));
      for (const jj of [j, j + 3.4]) s.wall(48, jj, 80, jj, 77, 85, (_u, q) => (q > 6.8 || q < 1 ? PALE : BLUE), { cut: truss(2.6, 0.4) });
      s.wall(48, j + 0.4, 80, j + 0.4, 77, 84.5, 0x7fb2cf, { noShadow: true });
    }
    // suspension chains of the side spans: deep plates with rods to the road
    for (const j of [6, 14]) for (const [i0, i1, g] of [[9, 36, 0], [92, 119, 1]] as const) {
      const top = (i: number) => { const t = g ? (i1 - i) / (i1 - i0) : (i - i0) / (i1 - i0); return Z + 9 + (t < 0.35 ? (0.35 - t) ** 2 * 80 : (t - 0.35) ** 2 * 108); };
      for (let i = i0; i < i1; i++) {
        s.face([[i, j, top(i) - 3], [i + 1, j, top(i + 1) - 3], [i + 1, j, top(i + 1)], [i, j, top(i)]], (_u, q, _W, H) => (q > H - 1 || q < 0.8 ? PALE : BLUE));
        if (i % 3 === 0 && top(i) > Z + 10) s.line([i, j, top(i) - 3], [i, j, Z + 4], PALE, 1, 0.76);
      }
    }
    // a red double-decker, a cab and people crossing
    s.box(58, 11, Z + 4, 6, 1.8, 7, (u, q) => (q < 0.8 ? 0x2d2d2d : (q > 1.8 && q < 3.2) || (q > 4.4 && q < 6) ? (mod(u, 1) < 0.25 ? 0xb3202a : 0x2c3a4a) : 0xc9252f), 0xd8dadc);
    car(s, 70, 8, Z + 4, 0x1f2226);
    car(s, 20, 11.4, Z + 4, 0x2d6fa8);
    car(s, 104, 8, Z + 4, 0xd9dde2);
    for (let i = 12; i < 120; i += 9) folk(s, i + rnd(i, 3) * 5, 13.4, Z + 4, i);
  });
}
const sheetRoof = (c: number): Tex => (u) => sh(c, mod(u, 1.6) < 0.25 ? 0.86 : 1);

// ---------------------------------------------------------------- covered bridges

function coveredBridge(p: Params): LandmarkSprite {
  return p.k === 'kapellbrucke' ? kapell() : chengyang();
}
/** Chengyang wind and rain bridge: five many-eaved pavilions over a timber corridor on stone piers. */
function chengyang(): LandmarkSprite {
  return still(LEN, 22, (s) => {
    const tile = slate(0x59616a, 4);
    const wood = boards(0x8a5a38, 3, 0.75);
    const EAVE = 0xe9e4d6;
    const mids = [10, 37, 64, 91, 118];
    for (const i of mids) s.prism([[i - 5, 5], [i, 1.5], [i + 5, 5], [i + 5, 17], [i, 20.5], [i - 5, 17]], 0, 16, ashlar(0xa29a89, i, 2.8, 1.8), 0xb4ac9c);
    // cantilevered log beams stepping out from the piers
    for (const i of mids) for (let k = 0; k < 3; k++) s.box(Math.max(0, i - 6 - k * 1.8), 5.5, 15 + k * 1.7, Math.min(LEN, i + 6 + k * 1.8) - Math.max(0, i - 6 - k * 1.8), 11.5, 1.7, (u) => sh(0x6e4629, mod(u, 1.2) < 0.25 ? 0.7 : 1), 0x7b5233);
    s.box(0, 5, 20, LEN, 13, 2, boards(0x7a5232, 7), 0x8b6a48);
    // the corridor: an open gallery with rails and posts, a skirt roof halfway up
    const open: Tex = (u, q, W, H) => {
      if (mod(u, 3) < 0.4) return sh(0x7a4c2c, 1.05);
      if (q < 4.4) return q > 3.8 ? 0xa06d44 : wood(u, q, W, H);
      return q > H - 1 ? 0x7a4c2c : mod(u, 3) > 2 && rnd(u / 3, 2) > 0.7 ? 0xc98f5a : 0x2e2118;
    };
    s.wall(0, 17, LEN, 17, 22, 35, open);
    s.wall(LEN, 6, LEN, 17, 22, 35, wood);
    s.face([[0, 18.3, 27.4], [LEN, 18.3, 27.4], [LEN, 17, 30], [0, 17, 30]], tile);
    const eave = (i0: number, i1: number, j0: number, j1: number, z: number) => {
      s.wall(i0, j1, i1, j1, z - 0.9, z, EAVE);
      s.wall(i1, j0, i1, j1, z - 0.9, z, EAVE);
    };
    eave(0, LEN, 4.4, 18.6, 35.4);
    gable(s, 0, 5, 36.4, LEN, 13, 10, 'x', tile, wood, 0.6);
    s.line([0, 11.5, 46.6], [LEN, 11.5, 46.6], EAVE, 2);
    mids.forEach((i, k) => {
      const mid = k === 2;
      const n = 4;
      for (let t = 0; t < n; t++) {
        const w = 8.4 - t * 1.65;
        const z = 38 + t * 9.4;
        const d = w * 0.95;
        s.box(Math.max(0, i - w + 1.6), 11.5 - d + 1.6, z, Math.min(LEN, i + w - 1.6) - Math.max(0, i - w + 1.6), 2 * d - 3.2, 7, windows(wood, 1.8, [{ b: 1.5, t: 5.5, w: 0.5 }], 0xb07a4c));
        // roofs flare up at the corners
        const [a0, a1, b0, b1] = [Math.max(-0.5, i - w), Math.min(LEN + 0.5, i + w), 11.5 - d, 11.5 + d];
        eave(a0, a1, b0, b1, z + 6);
        const last = t === n - 1;
        hip(s, a0, b0, z + 6, a1 - a0, b1 - b0, last ? (mid ? 16 : 11) : 6, tile, last ? Math.min(a1 - a0, b1 - b0) / 2 - 0.05 : 2.2, 0);
        for (const [x, y] of [[a0, b1], [a1, b1], [a1, b0]] as const) s.line([x, y, z + 6], [x + (x === a0 ? -0.5 : 0.5), y + (y === b1 ? 0.5 : -0.5), z + 8.6], EAVE, 2);
      }
      finial(s, i, 11.5, 38 + 3 * 9.4 + (mid ? 21 : 16), 6, 0xe9e4d6);
    });
    for (let i = 5; i < 125; i += 8) folk(s, i + rnd(i, 8) * 5, 17.1, 26, i);
  });
}
/** Kapellbrücke, Lucerne: a low timber bridge on piles under flower boxes, beside the octagonal Water Tower. */
function kapell(): LandmarkSprite {
  return still(LEN, 22, (s) => {
    const tile = clay(0x9a5236, 4);
    const wood = boards(0x6f4a30, 3, 0.6);
    for (const i of [0, 121]) s.box(i, 9, 0, 7, 10, 18, rubble(0xa39a88, i), 0x9a917f);
    // the Water Tower stands in the river just behind
    const tw = rubble(0xc2b594, 9);
    turret(s, 72, 6, 0, 6, 74, (u, q, W, H) => (q > 60 && q < 68 && mod(u, 4.7) > 1.7 && mod(u, 4.7) < 3 ? 0x33302c : tw(u, q, W, H)), { sides: 8, slits: [22, 40] });
    s.lathe(72, 6, 74, [[6.9, 0], [6.9, 5]], (az, z) => (z > 4 || mod(az * 40, 1) < 0.2 ? 0x5a3c28 : 0x8c5e3c), { seg: 8 });
    s.lathe(72, 6, 79, [[7.8, -1], [4.4, 15], [0.2, 42]], (az, z, r) => clay(0x9a4f34, 5)(az * 6.28 * Math.max(1, r), z, 1, 1), { seg: 8 });
    finial(s, 72, 6, 120, 6);
    // piles in threes with cross beams
    for (let i = 12; i < 120; i += 9) {
      for (const j of [9, 13, 17]) s.box(i, j, 0, 0.9, 0.9, 18, boards(0x57402c, i));
      s.box(i - 0.3, 8.4, 14, 1.5, 10.2, 2, 0x5d432c);
      s.line([i + 1, 9, 1], [i + 1, 17.4, 14], 0x4d3826, 2);
    }
    s.box(0, 8.6, 17, LEN, 9.4, 2, wood, 0x8b6a48);
    // boarded parapet, open gallery above it, boxes of geraniums all along
    s.wall(0, 17.4, LEN, 17.4, 19, 36, (u, q, W, H) => {
      if (q < 8) return q > 7 ? 0x8a6040 : wood(u, q, W, H);
      if (mod(u, 4.5) < 0.6) return 0x7a5336;
      if (q > 14.8 || Math.abs(mod(u, 4.5) - 0.6) < (q - 11) * 0.3) return 0x5f4029;
      return mod(u, 4.5) > 2 && mod(u, 4.5) < 3.2 && q > 12 ? 0xb98d58 : 0x2b2019; // painted panels under the roof
    });
    s.wall(LEN, 9, LEN, 17.4, 19, 36, wood);
    s.box(0, 17.4, 24.6, LEN, 0.6, 1.4, 0x5f4029, (u) => (rnd(u * 2, 3) > 0.45 ? 0xd23b4a : 0x5f8f3e));
    s.wall(0, 18.02, LEN, 18.02, 24.8, 27.4, (u, q) => (rnd(u * 2, q, 5) > 0.5 ? 0xd8404f : rnd(u * 2, q, 7) > 0.5 ? 0xe87a8a : 0x5f8f3e), { cut: (u, q) => rnd(u * 4, q * 2, 9) > (q > 1.6 ? 0.4 : 0.8), noShadow: true });
    gable(s, 0, 8.6, 36, LEN, 9.4, 10, 'x', tile, wood, 1);
    s.line([0, 13.3, 46.4], [LEN, 13.3, 46.4], 0xb06a4c, 2);
  });
}

// ---------------------------------------------------------------- stone arches

interface Span { at: number; w: number; spring: number; rise: number; pointed?: boolean }
/** A masonry wall along X between planes jb and jf, topped by `top`, pierced by arches with their vaults. */
function arcade(s: Scene, i0: number, i1: number, jb: number, jf: number, top: (i: number) => number, spans: Span[], mat: Tex, vous: number, under: number) {
  const head = (a: Span, i: number) => {
    const t = Math.min(1, Math.abs(i - a.at) / a.w);
    return a.spring + a.rise * (a.pointed ? 1 - t ** 1.75 : Math.sqrt(1 - t * t));
  };
  const cut = (u: number, z: number) => { const i = i0 + u; for (const a of spans) if (Math.abs(i - a.at) < a.w && z < head(a, i)) return true; return false; };
  const skin: Tex = (u, z, W, H) => {
    const i = i0 + u;
    for (const a of spans) {
      const d = Math.abs(i - a.at);
      if (d < a.w + 1.1 && z > a.spring && z < head({ ...a, w: a.w + 1.1, rise: a.rise + 2.8 }, i)) return sh(vous, F(Math.atan2(z - a.spring, (i - a.at) * ZP) * a.w * 1.6) % 2 ? 1.05 : 0.9);
    }
    const t = top(i);
    if (z > t - 1) return sh(vous, 1.1);
    if (z > t - 4 && z < t - 3) return sh(vous, 0.98);
    return mat(u, z, W, H);
  };
  const step = 1;
  for (let i = i0; i < i1; i += step) {
    const e = Math.min(i1, i + step);
    const f = (m: Tex): Tex => (u, z) => m(i - i0 + u, z, i1 - i0, 99);
    s.wall(i, jf, e, jf, 0, Math.max(top(i), top(e)), f(skin), { cut: (u, z) => z > top(i) + (top(e) - top(i)) * (u / step) || cut(i - i0 + u, z) });
  }
  s.wall(i1, jb, i1, jf, 0, top(i1), mat);
  for (const a of spans) {
    const n = Math.max(6, Math.round(a.w));
    for (let k = 0; k < n; k++) {
      const t0 = -1 + (2 * k) / n;
      const t1 = -1 + (2 * (k + 1)) / n;
      const [x0, x1] = [a.at + a.w * t0, a.at + a.w * t1];
      s.face([[x0, jf, head(a, x0)], [x0, jb, head(a, x0)], [x1, jb, head(a, x1)], [x1, jf, head(a, x1)]], (u, q) => sh(under, 0.9 + rnd(u, q / 2, 4) * 0.16));
    }
    for (const x of [a.at - a.w, a.at + a.w]) s.wall(x, jb, x, jf, 0, a.spring, sh(under, 1));
  }
}
/** Road and parapets following the top of an arcade. */
function paveway(s: Scene, i0: number, i1: number, jb: number, jf: number, top: (i: number) => number, mat: Tex, wallC: number, par = 3) {
  for (let i = i0; i < i1; i++) {
    const [z0, z1] = [top(i), top(i + 1)];
    s.face([[i, jb, z0 - par], [i + 1, jb, z1 - par], [i + 1, jf, z1 - par], [i, jf, z0 - par]], (u, q) => mat(i - i0 + u, q, i1 - i0, 9));
    for (const [y0, y1] of [[jb, jb + 0.7], [jf - 0.7, jf]]) {
      s.face([[i, y0, z0], [i + 1, y0, z1], [i + 1, y1, z1], [i, y1, z0]], sh(wallC, 1.06));
      s.face([[i, y0 === jb ? y1 : y0, z0 - par], [i + 1, y0 === jb ? y1 : y0, z1 - par], [i + 1, y0 === jb ? y1 : y0, z1], [i, y0 === jb ? y1 : y0, z0]], sh(wallC, 0.95));
    }
  }
}
/** Small stone or plastered house. */
function cottage(s: Scene, i: number, j: number, z: number, a: number, b: number, h: number, rh: number, axis: 'x' | 'y', wall: Tex, roof: Tex, trim: number, shutter?: number) {
  const w = windows(wall, 2.8, [{ b: 3, t: 8, w: 0.5, shutter }, ...(h > 15 ? [{ b: 12, t: 17, w: 0.5, shutter }] : []), ...(h > 25 ? [{ b: 21, t: 26, w: 0.5, shutter }] : [])], trim);
  s.box(i, j, z, a, b, h, w);
  gable(s, i, j, z + h, a, b, rh, axis, roof, wall);
}

function archBridge(p: Params): LandmarkSprite {
  if (p.shops) return ponteVecchio();
  const c = C(String(p.c ?? '#c9b48a'));
  if (p.k === 'mostar') return mostar(c);
  if (p.k === 'ronda') return ronda(c);
  return manyArches(p, c);
}
/** Stari Most: one soaring pointed arch, the road climbing to a ridge, Tara and Halebija towers at the ends. */
function mostar(c: number): LandmarkSprite {
  return still(LEN, 22, (s) => {
    const st = ashlar(c, 5, 2.6, 1.5, 0.1);
    const old = ashlar(sh(c, 0.88), 8, 3, 1.7, 0.14);
    const slab = slate(0xa9a89e, 3);
    const top = (i: number) => 26 + 32 * Math.max(0, 1 - (Math.abs(i - 64) / 46) ** 1.35);
    // rocky banks
    const bank = (i: number, j: number) => {
      const d = Math.min(i, LEN - i);
      const t = Math.max(0, Math.min(1, (33 + (vn(j / 4, i < 64 ? 2 : 7, 3) - 0.5) * 8 - d) / 6));
      return 21 * t * brink(i, j) * (0.85 + 0.2 * vn(i / 3, j / 3, 5));
    };
    const r = rock(0xb0a58d, { grass: 0x6f9148, flat: 0.8, bed: 4 });
    s.terrain(0, 0, 37, 22, 0.75, bank, r);
    s.terrain(91, 0, 37, 22, 0.75, bank, r);
    arcade(s, 20, 108, 7, 14, top, [{ at: 64, w: 30, spring: 14, rise: 36, pointed: true }], st, sh(c, 1.04), sh(c, 0.72));
    paveway(s, 20, 108, 7, 14, top, (u, q) => sh(sh(c, 0.94), mod(u, 1.5) < 0.25 ? 0.74 : 0.92 + rnd(u, q, 2) * 0.14), c, 3);
    // Tara (left bank, half round) and Halebija (right bank)
    const roofed = (i: number, j: number, a: number, b: number, h: number) => {
      s.box(i, j, 0, a, b, h, windows(old, 3.4, [{ b: 34, t: 40, arch: 1, w: 0.42 }, { b: h - 11, t: h - 5, arch: 1, w: 0.42 }], sh(c, 1.05)));
      hip(s, i, j, h, a, b, 11, slab, Math.min(a, b) / 2, 0.8);
    };
    cottage(s, 0, 0, 20, 7, 9, 20, 8, 'x', plaster(0xeee6d4, 3), slab, 0xb9ab8e, 0x6a5a44);
    roofed(10, 2.5, 11, 13, 74);
    cottage(s, 1, 14.5, 16, 9, 7, 18, 7, 'x', rubble(0xc7bba0, 5), slab, 0xd8cfbd);
    cottage(s, 116, 0, 20, 10, 7, 24, 8, 'x', plaster(0xf0e9da, 4), slab, 0xb9ab8e, 0x5d6b52);
    roofed(106, 4, 11, 13, 66);
    cottage(s, 118, 13, 16, 9, 8, 15, 7, 'x', rubble(0xcfc4aa, 7), slab, 0xd8cfbd);
    tree(s, 25, 18.5, 14, 2.4, 0x5f8f3e, 3);
    tree(s, 102, 20, 14, 2.2, 0x76993f, 5);
    cypress(s, 24, 3, 18, 1.2, 22);
    // the divers' ledge crowd
    for (let k = 0; k < 9; k++) folk(s, 44 + k * 5 + rnd(k, 1) * 3, 9 + rnd(k, 2) * 3, top(44 + k * 5) - 3, k);
  });
}
/** Puente Nuevo: a sheer masonry pier wall filling the Tajo gorge, one tall arch over the stream, white houses on the rim. */
function ronda(c: number): LandmarkSprite {
  return still(LEN, 22, (s) => {
    const Z = 104;
    const st = ashlar(c, 5, 3, 1.7, 0.13);
    const cliff = (i: number, j: number) => {
      const d = Math.min(i, LEN - i);
      const e = 36 + (vn(j / 4, i < 64 ? 2 : 7, 3) - 0.5) * 8;
      const t = Math.max(0, Math.min(1, (e + 5 - d) / 9));
      return (Z - 5) * Math.max(t ** 0.5 * (t > 0 ? 1 : 0) * 0.98, 0) * brink(i, j) * (0.95 + 0.07 * vn(i / 3, j / 3, 5));
    };
    const r = rock(0xb98f5f, { grass: 0x7d8f48, flat: 0.86, bed: 6, tilt: 0.05 });
    s.terrain(0, 0, 43, 22, 0.75, cliff, r);
    s.terrain(85, 0, 43, 22, 0.75, cliff, r);
    const top = () => Z + 4;
    arcade(s, 30, 98, 7, 14, top, [
      { at: 64, w: 8, spring: 58, rise: 20 }, { at: 45.5, w: 4.2, spring: 76, rise: 11 }, { at: 82.5, w: 4.2, spring: 76, rise: 11 },
    ], st, sh(c, 1.08), sh(c, 0.66));
    // the pier wall under the great arch, with its own small arch at the stream
    arcade(s, 55, 73, 8, 13.4, () => 40, [{ at: 64, w: 5, spring: 14, rise: 13 }], st, sh(c, 1.06), sh(c, 0.62));
    s.flat(55, 8, 40, 18, 5.4, sh(c, 0.9));
    // buttress piers either side of the arch and the little chamber above it
    for (const i of [51.5, 73]) s.box(i, 13.5, 0, 3.5, 1.7, 88, st);
    s.wall(61, 14.03, 67, 14.03, 84, 96, (u, q) => (Math.abs(u - 3) < 1.1 && q > 1 && q < 9 ? 0x3a3027 : Math.abs(u - 3) < 1.6 && q < 10 ? sh(c, 1.15) : st(u, q, 6, 12)));
    s.flat(30, 7, Z + 1, 68, 7, paving2(0xc4b59a));
    for (const j of [7, 13.4]) s.box(30, j, Z + 1, 68, 0.6, 3, st, sh(c, 1.1));
    const tile = clay(0xb8653f, 4);
    const white = (k: number) => plaster(0xf6f2e8, k);
    const homes: [number, number, number, number, number][] = [[0, 0, 11, 8, 20], [12, 1, 9, 7, 16], [22, 1, 8, 5, 18], [1, 12, 9, 8, 15], [12, 13, 9, 8, 19], [99, 0, 9, 7, 19], [109, 1, 9, 8, 22], [119, 0, 9, 9, 17], [104, 13, 9, 8, 16], [115, 12, 10, 9, 20]];
    homes.forEach(([i, j, a, b, h], k) => cottage(s, i, j, Z - 5, a, b, h, 6, k % 3 ? 'x' : 'y', white(k), tile, 0xcdbb9a, k % 2 ? 0x5d4630 : undefined));
    for (let k = 0; k < 9; k++) s.ball(k % 2 ? 91 + rnd(k, 1) * 6 : 30 + rnd(k, 1) * 6, 18 + rnd(k, 2) * 3, 8 + rnd(k, 3) * 60, 1.5, 3.2, (a, b, z) => sh(0x6b8544, 0.75 + rnd(a * 2, b * 2 + z, k) * 0.45), 0.2);
    for (let k = 0; k < 7; k++) folk(s, 36 + k * 8 + rnd(k, 1) * 5, 10 + rnd(k, 2) * 2, Z + 1, k);
  });
}
const paving2 = (c: number): Tex => (u, q) => sh(c, (mod(u, 1.5) < 0.25 || mod(q, 3.6) < 0.5 ? 0.86 : 1) * (0.94 + rnd(u / 1.5, q / 3.6, 2) * 0.12));

/** Low bridges of many round arches: Charles Bridge with its statues and tower, the Stone Bridge of Skopje. */
function manyArches(p: Params, c: number): LandmarkSprite {
  const charles = p.k === 'charlesBridge';
  return still(LEN, 22, (s) => {
    const n = charles ? 7 : 9;
    const [i0, i1] = charles ? [16, 128] : [0, 128];
    const pitch = (i1 - i0) / n;
    const top = (i: number) => (charles ? 34 : 24 + 11 * (1 - ((i - 64) / 64) ** 2));
    const st = ashlar(c, 5, 2.8, 1.6, charles ? 0.2 : 0.12);
    const spans: Span[] = Array.from({ length: n }, (_, k) => {
      const at = i0 + (k + 0.5) * pitch;
      const w = pitch * (charles ? 0.36 : 0.37);
      return { at, w, spring: charles ? 9 : 6 + (top(at) - 24) * 0.4, rise: w * ZP * 0.98 };
    });
    arcade(s, i0, i1, 4, 14, top, spans, st, sh(c, 1.08), sh(c, 0.62));
    // cutwaters
    for (let k = 1; k < n; k++) {
      const i = i0 + k * pitch;
      const w = pitch * 0.13;
      s.prism([[i - w, 14], [i + w, 14], [i, 14 + w * 1.7]], 0, charles ? 17 : 13, st, sh(c, 1.02));
      s.face([[i - w, 14, charles ? 17 : 13], [i, 14 + w * 1.7, charles ? 17 : 13], [i, 14, charles ? 25 : 18]], sh(c, 0.98));
      s.face([[i, 14 + w * 1.7, charles ? 17 : 13], [i + w, 14, charles ? 17 : 13], [i, 14, charles ? 25 : 18]], sh(c, 1.06));
    }
    paveway(s, i0, i1, 4, 14, top, paving2(charles ? 0xa49a8a : 0xc9bda6), c, 3);
    if (charles) {
      // baroque saints on both parapets
      for (let k = 0; k <= n * 2; k++) for (const j of [4.4, 13.6]) {
        const i = i0 + 3 + k * (pitch / 2);
        if (i > 126) continue;
        const dark = rnd(k, j, 4) > 0.4 ? 0x4c463d : 0x8f8675;
        s.box(i - 0.8, j - 0.5, 34, 1.6, 1, 3, sh(c, 0.96));
        s.lathe(i, j, 37, [[0.8, 0], [0.5, 4], [0.65, 6], [0.2, 7.5], [0.35, 8.5], [0, 9.6]], (_a, z) => sh(dark, 0.9 + (F(z) % 2) * 0.16), { seg: 8 });
        if (k % 3 === 1) { s.line([i, j, 45], [i, j, 52], 0xd9b13b, 1); s.line([i - 0.7, j, 49.5], [i + 0.7, j, 49.5], 0xd9b13b, 1); }
      }
      // the Old Town bridge tower: dark Gothic stone, the road through a pointed gate, a steep roof with corner turrets
      const g = ashlar(0x8d7f68, 9, 2.8, 1.5, 0.22);
      const skin: Tex = (u, q, W, H) => {
        if (Math.abs(q - 40) < 0.7 || Math.abs(q - 62) < 0.7) return 0xb3a588;
        return windows(g, 3.6, [{ b: 44, t: 55, arch: 2, w: 0.6 }, { b: 66, t: 76, arch: 2, w: 0.6 }], 0xb8aa8c, { margin: 1 })(u, q, W, H);
      };
      const gate = (u: number, q: number, W: number) => { const d = Math.abs(u - W / 2); return q > 31 && q < 37 + 0 && d < 3 || (q >= 37 && q < 45 && d < 3 * (1 - ((q - 37) / 8) ** 1.8)); };
      s.wall(3, 17, 16, 17, 0, 84, skin);
      s.wall(16, 1, 16, 17, 0, 84, (u, q, W, H) => (q < 48 ? (q > 30 && Math.abs(u - W / 2) < 3.8 && !gate(u, q, W) ? 0xb8aa8c : g(u, q, W, H)) : skin(u, q, W, H)), { cut: gate });
      s.wall(9, 1, 9, 17, 30, 48, 0x2a251e);
      s.flat(3, 1, 84, 13, 16, 0x6d6353);
      const rf = slate(0x4c535c, 4);
      hip(s, 3, 1, 84, 13, 16, 34, rf, 5.6, 0.4);
      for (const [x, y] of [[3, 1], [16, 1], [3, 17], [16, 17]] as const) turret(s, x, y, 78, 1.5, 14, g, { sides: 8, roof: 16, rc: rf, gold: true });
      for (const y of [6, 12]) finial(s, 9.5, y, 118, 6);
      s.box(0, 3, 0, 3, 12, 31, st);
    } else {
      // the watch niche in the middle of the parapet
      s.box(61, 13, top(64) - 2, 6, 1.4, 11, (u, q) => (Math.abs(u - 3) < 1.1 && q > 2 && q < 7 + Math.sqrt(Math.max(0, 1.2 - (u - 3) ** 2)) * 1.6 ? 0x5b5142 : st(u, q, 6, 11)), sh(c, 1.1));
      for (const i of [3, 124]) tree(s, i, 19, 0, 2.6, 0x5f8f3e, i);
    }
    for (let k = 0; k < 24; k++) folk(s, i0 + 4 + rnd(k, 1) * (i1 - i0 - 8), 5.6 + rnd(k, 2) * 7, top(i0 + 4 + rnd(k, 1) * (i1 - i0 - 8)) - 3, k);
  });
}
/** Ponte Vecchio: three low arches, jewellers' shops hung out on brackets, the Vasari corridor along the back. */
function ponteVecchio(): LandmarkSprite {
  return still(LEN, 22, (s) => {
    const ST = 0xc4ae84;
    const st = ashlar(ST, 5, 2.8, 1.7, 0.13);
    const Z = 24;
    const tile = clay(0xb5633f, 4);
    const top = () => Z;
    arcade(s, 0, LEN, 5, 14, top, [{ at: 23, w: 14, spring: 6, rise: 12.5 }, { at: 64, w: 15.5, spring: 6, rise: 14 }, { at: 105, w: 14, spring: 6, rise: 12.5 }], st, sh(ST, 1.1), sh(ST, 0.6));
    for (const i of [43.5, 84.5]) {
      s.prism([[i - 3.6, 14], [i + 3.6, 14], [i, 19.5]], 0, 13, st, sh(ST, 0.96));
      s.face([[i - 3.6, 14, 13], [i, 19.5, 13], [i, 14, 20]], sh(ST, 0.98));
      s.face([[i, 19.5, 13], [i + 3.6, 14, 13], [i, 14, 20]], sh(ST, 1.06));
    }
    s.flat(0, 4, Z, LEN, 11, paving2(0xb9ab8e));
    // back row under the long corridor, leaving the three open arches in the middle
    const YEL = 0xe3bd76;
    const cor = windows(framed(plaster(YEL, 6), 0xd8c49a, 0, 1.2, 0), 4.2, [{ b: 4, t: 8.4, w: 0.42 }], 0xcdb585);
    s.box(0, 3.4, Z, 56, 4, 16, plaster(0xdca866, 3));
    s.box(72, 3.4, Z, 56, 4, 16, plaster(0xd99c5c, 4));
    for (let k = 0; k <= 3; k++) s.box(56 + k * 5, 3.6, Z, 1, 3.4, 16, st);
    s.box(0, 3, Z + 16, LEN, 4.4, 12, cor);
    gable(s, 0, 3, Z + 28, LEN, 4.4, 4.5, 'x', tile, plaster(YEL, 2), 0.5);
    // the shops: each its own colour, height and set-back, on timber struts over the water
    const cols = [0xe8b468, 0xd98f52, 0xf0cf94, 0xc9764a, 0xe6c080, 0xdba25e, 0xefd9ae];
    const SH = [0x5f7350, 0x6a4a32, 0x7a3b2c];
    const shop = (i: number, a: number, k: number) => {
      const h = 13 + F(rnd(k, 3) * 5) * 2.2;
      const jf = 15.6 + rnd(k, 5) * 1.4;
      const w = windows(plaster(cols[k % 7], k), 2.3, [{ b: 3, t: 7.5, w: 0.5, shutter: SH[k % 3] }, ...(h > 18 ? [{ b: 11.5, t: 15.5, w: 0.42, shutter: SH[(k + 1) % 3] }] : [])], 0xd8c49a);
      s.box(i, 9.6, Z + 1, a, jf - 9.6, h, w);
      for (let x = i + 0.4; x < i + a; x += 1.7) s.face([[x, 14, Z - 6], [x + 0.45, 14, Z - 6], [x + 0.45, jf, Z + 1], [x, jf, Z + 1]], 0x5a4029);
      s.wall(i, jf + 0.02, i + a, jf + 0.02, Z, Z + 1.4, 0x6d4f34);
      if (rnd(k, 8) > 0.35) gable(s, i, 9.6, Z + 1 + h, a, jf - 9.6, 4.5, 'x', tile, plaster(cols[k % 7], k), 0.5);
      else s.face([[i - 0.4, jf + 0.6, Z + h], [i + a + 0.4, jf + 0.6, Z + h], [i + a + 0.4, 9.4, Z + h + 5], [i - 0.4, 9.4, Z + h + 5]], tile);
      if (k % 3 === 0) s.box(i + a / 2, 10.4, Z + h + 3, 0.8, 0.8, 6, 0xb98a5a);
    };
    let k = 0;
    for (let i = 0; i < 55; k++) { const a = Math.min(55 - i, 4.4 + rnd(k, 1) * 2.6); if (a > 2) shop(i, a, k); i += a; }
    for (let i = 73; i < 128; k++) { const a = Math.min(128 - i, 4.4 + rnd(k, 1) * 2.6); if (a > 2) shop(i, a, k); i += a; }
    s.box(56, 14.2, Z, 17, 0.7, 3.6, st, sh(ST, 1.12));
    s.box(63.4, 12, Z, 1.6, 1.6, 4, ashlar(0xd8cfbd, 2)); // Cellini's bust
    s.lathe(64.2, 12.8, Z + 4, [[0.6, 0], [0.7, 2], [0.3, 3], [0.45, 4], [0, 5.2]], () => 0x5b6f5d, { seg: 8 });
    for (let q = 0; q < 14; q++) folk(s, 57 + rnd(q, 1) * 15, 8.4 + rnd(q, 2) * 5, Z, q);
  });
}

export const bridges: Record<string, (p: Params) => LandmarkSprite | null> = { suspension, cableStayed, towerBridge, coveredBridge, archBridge };
