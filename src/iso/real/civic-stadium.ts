/**
 * Stadiums as true bowls on the floor grid: two raked tiers with a speckled crowd, a lined pitch,
 * the roof ring with its trusses and a facade of its own for every ground. The pitch sits a little
 * high and the near roof is kept narrow, so the match can be seen over the near stand.
 */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { FINE, px, type C2 } from '../raster';
import { C, Scene, ZP, mix, rnd, sh, still, vn, type Tex, type V } from './civic-scene';
import { folk } from './civic-kit';

const F = Math.floor;
const mod = (a: number, b: number) => ((a % b) + b) % b;
const TAU = Math.PI * 2;
const MID = 38;
/** Height of the grass. */
const PZ = 13;
/** Half length and half width of the pitch, steps. */
const PL = 17;
const PW = 11;

interface Bowl {
  /** Half sizes of the outside and how square it is (2 = oval). */
  a: number;
  b: number;
  n: number;
  /** Facade: [scale of the outline, height] from the ground up. */
  wall: [number, number][];
  skin: Tex;
  /** Rim height by angle (0 = +X, 0.25 = +Y, the near left side). */
  rim?: (t: number) => number;
  /** Inner edge of the roof (0 = at the pitch, 1 = outside); null = open sky. */
  roof?: ((t: number) => number | null) | null;
  /** How much the inner roof edge rises over the rim. */
  lift?: number;
  top?: Tex;
  field?: [number, number];
  extra?: (s: Scene, at: At) => void;
}
/** Point of the bowl: w 0 at the pitch side, 1 at the outer wall. */
type At = (w: number, t: number, z: number) => V;

const oval = (a: number, b: number, n: number, t: number): [number, number] => {
  const c = Math.cos(t * TAU);
  const d = Math.sin(t * TAU);
  const r = (Math.abs(c / a) ** n + Math.abs(d / b) ** n) ** (-1 / n);
  return [c * r, d * r];
};
const near = (t: number) => Math.max(0, Math.sin((t - 0.125 + 0.25) * TAU)); // 1 straight toward the viewer

/** Seats filled with people; sections split by stairs, club colours in big blocks. */
function crowd(seat: number, seat2: number, seed: number): Tex {
  const shirt = [seat, seat, seat2, 0xf0ede4, 0x3a4152, 0xd8a07a, 0x8a5a3c, 0xc9b9a0];
  return (u, q) => {
    if (mod(u, 5) < 0.3) return 0xc9c6bd;
    const row = F(q / 1.15);
    const base = F(u / 5) % 4 === 1 || (row % 9 > 6 && F(u / 5) % 2) ? seat2 : seat;
    if (mod(q, 1.15) < 0.5) return sh(base, 0.55);
    const k = rnd(u * 4, row, seed);
    return k < 0.3 ? sh(base, 0.92) : sh(shirt[F(rnd(u * 4, row, seed + 1) * 7.99)], 0.85 + k * 0.3);
  };
}

/** The pitch with its markings, seen in floor steps from the middle. */
function grass(hl: number, hw: number, track: boolean): Tex {
  const L = 0.26;
  return (u, q, W, H) => {
    const x = u - W / 2;
    const y = (q - H / 2) / ZP;
    if (track) {
      // running track: eight lanes round the grass
      const r = Math.hypot(Math.max(0, Math.abs(x) - (hl - hw + 1)), y);
      const o = hw + 2;
      if (r > o + 4) return 0x8fa38a;
      if (r > o) return mod(r - o, 0.8) < 0.25 ? 0xe8c9b8 : 0xb9553a;
    }
    const g = sh(F((x + 40) / 3) % 2 ? 0x3f9a42 : 0x4cab4d, 0.95 + rnd(u * 3, q * 2, 5) * 0.08);
    const ax = Math.abs(x);
    const ay = Math.abs(y);
    if (ax > hl + L || ay > hw + L) return g;
    const on = (d: number) => Math.abs(d) < L / 2 + 0.03;
    if (on(ax - hl) || on(ay - hw) || on(x)) return 0xf2f5f0;
    const c = Math.hypot(x, y);
    if (on(c - 3.1) || c < 0.35) return 0xf2f5f0;
    const e = hl - ax;
    if ((on(e - 5) && ay < 6.4) || (on(ay - 6.4) && e < 5) || (on(e - 1.9) && ay < 3) || (on(ay - 3) && e < 1.9)) return 0xf2f5f0;
    if (e > 5 && on(Math.hypot(e - 3.6, y) - 3)) return 0xf2f5f0;
    return g;
  };
}

/** A strip of the bowl between two ring lines, u counted all the way round. */
function hoop(s: Scene, lo: (t: number) => V, hi: (t: number) => V, tex: Tex, o: { from?: number; to?: number; glow?: boolean; seg?: number } = {}) {
  const seg = o.seg ?? 72;
  const [from, to] = [o.from ?? 0, o.to ?? 1];
  let run = 0;
  const h = (p: V, q: V) => Math.hypot(p[0] - q[0], p[1] - q[1], (p[2] - q[2]) / ZP);
  for (let k = 0; k < seg; k++) {
    const t0 = from + ((to - from) * k) / seg;
    const t1 = from + ((to - from) * (k + 1)) / seg;
    const [a, b, c, d] = [lo(t0), lo(t1), hi(t1), hi(t0)];
    const at = run;
    run += h(a, b);
    s.face([a, b, c, d], (u, q, W, H) => tex(at + u, q, W, H), { glow: o.glow });
  }
}

// ---------------------------------------------------------------- facades

const ribs = (c: number, gap: number, w = 0.3): Tex => (u, q) => sh(c, mod(u, gap) < w ? 0.74 : mod(q, 9) < 0.5 ? 0.86 : 0.98 + vn(u / 5, q / 9, 3) * 0.06);
/** Glass between floors and posts. */
const glazed = (frame: number, glass: number, pitch = 2.4, floor = 8): Tex => (u, q) => {
  if (mod(u, pitch) < 0.35) return frame;
  if (mod(q, floor) < 1.3) return sh(frame, mod(q, floor) < 0.5 ? 0.76 : 1.04);
  return sh(glass, (mod(u, pitch) < 0.6 ? 0.78 : 1) * (0.86 + rnd(u / pitch, q / floor, 5) * 0.4));
};
const ribbed = (c: number, gap = 3.2): Tex => (u, q, _W, H) => (mod(u, gap) < 0.3 ? sh(c, 0.72) : q < 1 || q > H - 1 ? sh(c, 1.12) : sh(c, 0.98 + vn(u / 6, q / 8, 2) * 0.05 - (mod(q, 7) < 0.5 ? 0.06 : 0)));

/** Tubular truss along a line. */
function lattice(s: Scene, a: V, b: V, h: number, c: number, n: number) {
  const at = (t: number, up: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + up];
  s.line(at(0, 0), at(1, 0), c, 2);
  s.line(at(0, h), at(1, h), sh(c, 1.1), 2);
  for (let k = 0; k < n; k++) {
    s.line(at(k / n, 0), at((k + 0.5) / n, h), sh(c, 0.9), 1);
    s.line(at((k + 0.5) / n, h), at((k + 1) / n, 0), sh(c, 0.9), 1);
  }
}

function plan(p: Params): Bowl {
  const c = C(String(p.c ?? '#dfe6e9'));
  const seat = C(String(p.seat ?? '#c0392b'));
  const seat2 = C(String(p.seat2 ?? '#2d3436'));
  const cover = (deep: number, shallow = 0.74) => (t: number) => deep + (shallow - deep) * near(t);
  const base: Bowl = { a: 37.5, b: 35.5, n: 2.7, wall: [[0.99, 0], [1, 33]], skin: ribs(c, 2), roof: p.roof ? cover(0.42) : null, top: ribbed(sh(c, 1.02)) };
  switch (p.k) {
    case 'bernabeu': // the new skin: steel slats twisting round a rounded box
      return { ...base, n: 4, wall: [[0.93, 0], [0.97, 6], [1.01, 20], [1, 34], [0.96, 38]], top: (u, q, W, H) => (q > H * 0.55 ? ribbed(0xb4bcc4, 1.6)(u, q, W, H) : ribbed(0xd7dde2, 4)(u, q, W, H)),
        skin: (u, q) => {
          const wave = Math.sin(u * 0.17 + Math.sin(q * 0.12) * 1.4) * 0.5 + Math.sin(u * 0.07 + 2) * 0.5;
          const slat = mod(q + wave * 3, 1.6) < 0.5;
          return sh(0xc3ccd4, (slat ? 0.66 : 0.92) + wave * 0.17);
        } };
    case 'campNou':
      return { ...base, a: 38.5, b: 36.5, n: 2.35, wall: [[0.96, 0], [0.98, 12], [1.02, 36]], roof: null,
        skin: (u, q) => {
          // concrete frame, open galleries in the shade, the coloured rim
          if (q > 32) return F(u / 6) % 2 ? seat : seat2;
          if (mod(u, 3) < 0.6) return sh(0xcfcabd, 1.04);
          if (mod(q, 7.6) < 2) return sh(0xcfcabd, mod(q, 7.6) < 0.5 ? 0.74 : 1);
          return q < 7 ? sh(0x55636f, 0.8 + rnd(u / 3, 1) * 0.5) : sh(0x4a4a4c, 0.8 + rnd(u, q / 7.6, 3) * 0.25);
        },
        extra: (s, at) => { // the canopy over the main stand
          hoop(s, (t) => at(1.02, t, 39), (t) => at(0.62, t, 45), ribbed(0xd9dcdd, 2.4), { from: 0.62, to: 0.88, seg: 20 });
          for (let k = 0; k <= 8; k++) s.line(at(1, 0.62 + k * 0.0325, 34), at(0.66, 0.62 + k * 0.0325, 45), 0x9aa0a6, 1);
        } };
    case 'wembley':
      return { ...base, a: 38, b: 35.5, n: 2.5, skin: (u, q, W, H) => (q > 25 ? ribs(0xe4e9ec, 1.2, 0.28)(u, q, W, H) : glazed(0xeef1f3, 0x5d7f9a, 1.8, 6)(u, q, W, H)),
        extra: (s) => {
          // the great lattice arch, leaning over the far stand
          const at = (t: number, r: number, side: number): V => {
            const a = Math.PI * t;
            return [MID - Math.cos(a) * (37 + r * 0.4), 17 + Math.sin(a) * 6 + side, 6 + Math.sin(a) * (134 + r)];
          };
          const N = 46;
          for (let k = 0; k < N; k++) {
            const [a, b] = [k / N, (k + 1) / N];
            for (const [r, d] of [[0, -0.9], [0, 0.9], [7, 0]] as const) s.line(at(a, r, d), at(b, r, d), d < 0 ? 0xd3dade : 0xf6f8fa, 2);
            s.line(at(a, 0, 0.9), at(b, 7, 0), 0xdfe5e9, 1);
            s.line(at(a, 7, 0), at(b, 0, -0.9), 0xc4ccd2, 1);
          }
          for (const [t, x] of [[0.3, 20], [0.42, 30], [0.58, 46], [0.7, 56]] as const) s.line(at(t, 0, 0), [x, 15, 37], 0xcdd5da, 1, 0.65);
        } };
    case 'allianz':
      return { ...base, a: 38, b: 35.5, n: 2.4, wall: [[0.9, 0], [0.93, 4], [0.99, 12], [1.02, 22], [0.99, 32], [0.9, 38]], lift: -1,
        skin: cushions(c), top: cushions(c) };
    case 'lusail':
      return { ...base, n: 2, a: 38, b: 37, wall: [[0.8, 0], [0.87, 9], [0.96, 21], [1.02, 34], [1.0, 40]], lift: -2, top: ribbed(0xf0eadb, 2.4),
        skin: (u, q) => {
          // golden bowl pierced by triangles, like a fanar lantern
          const [x, y] = [u / 2.4, q / 5];
          const e = Math.min(mod(x + y / 2, 1), mod(x - y / 2, 1), mod(y, 1));
          return e < 0.17 ? sh(c, 1.18) : (F(x + y / 2) + F(x - y / 2)) % 2 ? sh(c, 0.92) : rnd(F(x + y / 2), F(y), 4) > 0.45 ? 0x5a3c1c : sh(c, 0.72);
        } };
    case 'ramsPark':
      return { ...base, n: 3.2, skin: (u, q, W, H) => {
        if (q > 27) return q > 31 ? seat : mod(u, 1.2) < 0.25 ? sh(c, 0.8) : c;
        const k = F(u / 2.6);
        return q < 8 ? glazed(0xc9ced2, 0x4a6078, 2.6, 8)(u, q, W, H) : mod(u, 2.6) < 0.3 ? 0x8a9096 : k % 5 === 0 ? sh(seat, 0.95) : k % 5 === 2 ? c : sh(0xc3c8cc, mod(q, 3) < 0.5 ? 0.82 : 1);
      }, top: (u, q, W, H) => (q < 1.2 || q > H - 1.4 ? c : q > H * 0.3 && q < H * 0.72 ? (mod(u, 1.6) < 0.25 || mod(q, 3) < 0.5 ? 0x7f8c99 : 0x24344e) : ribbed(0xe4e7e9, 3.2)(u, q, W, H)) }; // solar panels
    case 'tupras':
      return { ...base, n: 3.4, skin: (u, q, W, H) => {
        if (q < 9) return glazed(0x4a4f54, 0x7f97a8, 2.2, 9)(u, q, W, H);
        const k = Math.abs(mod(u, 7) - 3.5);
        return q > 30 || Math.abs((q - 10) / 5.4 - k) < 0.35 ? 0xe9ebec : mod(u, 0.75) < 0.25 ? 0x1d2022 : 0x33383c; // white wing strokes on black louvres
      }, top: (u, q, W, H) => (F(u / 8) % 4 === 1 ? ribbed(0x3a3f44, 2)(u, q, W, H) : ribbed(0xe6eaec, 2)(u, q, W, H)) };
    case 'sukruSaracoglu':
      return { ...base, n: 6.5, a: 36, b: 33.5, skin: (u, q, W, H) => (q > 27 ? (mod(u, 6) < 3 ? seat : c) : q > 25.6 ? 0xf0f2f4 : glazed(0xd9dde0, F(u / 9) % 2 ? 0x2b4a80 : 0x51708c, 2, 7)(u, q, W, H)),
        top: ribbed(0xdfe4e8, 2.8), extra: (s, at) => {
          for (const t of [0.125, 0.375, 0.625, 0.875]) {
            const q = at(0.97, t, 0);
            s.box(q[0] - 1.6, q[1] - 1.6, 0, 3.2, 3.2, 50, (u, z) => (mod(z, 9) < 1 ? 0xf0f2f4 : mod(u, 1) < 0.25 ? sh(c, 0.7) : c), seat);
          }
          for (const [t0, t1] of [[0.125, 0.375], [0.375, 0.625], [0.625, 0.875], [0.875, 1.125]] as const) { const w = t0 < 0.3 || t0 > 0.8 ? 0.93 : 0.66; lattice(s, at(w, t0, 37), at(w, t1, 37), 5, seat, 16); }
        } };
    case 'fnb':
      return { ...base, n: 2, a: 38, b: 36.5, wall: [[0.82, 0], [0.93, 7], [1.01, 18], [1.03, 28], [0.99, 36], [0.9, 40]], lift: -1,
        skin: (u, q) => {
          // the calabash: a mosaic of earth-coloured panels, open slots, glowing at the foot
          if (q < 3 && mod(u, 1.5) > 0.4) return 0xf2a04a;
          const [k, r] = [F(u / 1.6), F(q / 2.6)];
          if (mod(u, 1.6) < 0.25 || mod(q, 2.6) < 0.5) return sh(c, 0.6);
          const n = rnd(k, r, 8);
          return n > 0.9 ? 0x352a22 : [0x8a4a22, c, 0xd98a45, 0xb5622c, 0x6e3c20, 0xe0a468][F(n * 6.5) % 6];
        }, top: ribbed(0xc98a56, 2.2) };
    case 'birdsNest': {
      const nest: Tex = (u, q) => {
        for (let k = 0; k < 9; k++) {
          const a = (rnd(k, 1, 3) - 0.5) * 1.5;
          if (Math.abs(mod(u / 2.45 * 1.6 + (q / ZP) * a + k * 1.7, 5.4) - 2.7) < 0.17) return sh(0xb9bdc0, 0.74 + (k % 4) * 0.11);
        }
        if (mod(u, 6.2) < 0.9) return 0xc9cdcf;
        return q < 4 ? 0x3a2f30 : sh(0x8f2a22, 0.55 + rnd(u, q / 3, 5) * 0.4); // red bowl glowing through
      };
      return { ...base, a: 38.5, b: 36, n: 2.1, wall: [[0.88, 0], [0.95, 6], [1.02, 18], [1.03, 28], [0.98, 36], [0.86, 40]], skin: nest, top: nest, lift: -2, rim: (t) => 4 * Math.cos(t * 2 * TAU) };
    }
    case 'maracana':
      return { ...base, n: 2.1, a: 38.5, b: 37, wall: [[0.94, 0], [0.96, 10], [1.01, 30], [1, 32]],
        skin: (u, q, W, H) => (q > 28 ? sh(0xe9ebea, 1) : mod(u, 2.6) < 0.7 ? sh(0xdcd9cf, 1 - (0.7 - mod(u, 2.6)) * 0.1) : q > 11 && q < 13 ? 0xcfccc2 : q > 21 && q < 22.5 ? 0xcfccc2 : q < 11 ? glazed(0xbdb9ae, 0x4d6275, 1.3, 11)(u, q, W, H) : 0x5c6066),
        top: (u, q, _W, H) => { const m = Math.abs(mod(u, 3.4) - 1.7) / 1.7; return q > H - 1 ? 0xaab2b6 : sh(0xf3f4f1, 0.86 + m * 0.16); }, lift: 3 };
    case 'singaporeNational':
      return { ...base, n: 2, a: 38.5, b: 38, wall: [[0.94, 0], [1, 6], [1, 20]], roof: null,
        skin: (u, q, W, H) => (mod(u, 4) < 0.8 ? 0xeceff1 : glazed(0xd0d6da, 0x5a748c, 2, 9)(u, q, W, H)),
        extra: (s, at) => {
          // the sliding dome: a white ribbed shell, open over the pitch
          const height = (w: number) => 18 + 50 * Math.sqrt(Math.max(0, 1 - ((w - 0.2) / 0.8) ** 2));
          const lip = (t: number) => 0.36 + 0.6 * Math.min(1, near(t) * 1.5) ** 0.7;
          const row = (k: number) => (t: number) => { const w = 1 - (1 - lip(t)) * (k / 8); return at(w, t, height(w)); };
          const shell: Tex = (u, q) => (mod(u, 4.4) < 0.45 ? 0xb9c2c9 : q < 0.5 ? 0xd3dade : sh(0xf1f3f4, 0.96 + rnd(u / 4.4, q / 4, 2) * 0.06));
          for (let k = 0; k < 8; k++) hoop(s, row(k), row(k + 1), shell);
          hoop(s, (t) => at(0.99, t, 18), (t) => at(0.99, t, 21), () => 0xffffff);
        } };
    case 'ataturkOlympic':
      return { ...base, a: 38.5, b: 37.5, n: 2.05, wall: [[0.98, 0], [1, 24]], rim: (t) => 8 * Math.max(0, -Math.sin(t * TAU)), field: [23.5, 15.5], roof: null,
        skin: (u, q) => (mod(u, 3) < 0.6 ? 0xe2e4e2 : mod(q, 8) < 1.6 ? 0xd2d4d2 : q < 8 ? 0x5a6f80 : 0x66696c),
        extra: (s, at) => {
          // two crescent roofs hung from tall masts, the western one much larger
          for (const [m, span, deep, h] of [[0.75, 0.24, 0.62, 60], [0.25, 0.13, 0.3, 46]] as const) {
            const edge = (t: number) => 1.05 - deep * Math.max(0, Math.cos(((t - m) / span) * Math.PI / 2)) ** 0.8;
            hoop(s, (t) => at(1.06, t, h - 8), (t) => at(edge(t), t, h), ribbed(0xeef1f2, 1.8), { from: m - span, to: m + span, seg: 34 });
            for (let k = 0; k < 12; k++) { const t = m - span * 0.86 + (span * 1.72 * k) / 12; lattice(s, at(edge(t), t, h), at(edge(t + span * 0.143), t + span * 0.143, h), 4, 0xd9dee1, 2); }
            for (const g of [-1, 1]) {
              const f = at(1.02, m + g * span * 0.92, 0);
              s.lathe(f[0], f[1], 0, [[1.5, 0], [0.9, h + (m > 0.5 ? 42 : 12)]], () => 0xe9ecee, { seg: 12 });
              for (const w of [0.25, 0.5, 0.75]) { const t = m + g * span * (0.92 - w); s.line([f[0], f[1], h + (m > 0.5 ? 40 : 10)], at(edge(t), t, h + 3), 0xdfe4e7, 1, 0.7); }
            }
          }
        } };
    case 'oldTrafford':
    case 'anfield': {
      const ot = p.k === 'oldTrafford';
      const redC = ot ? 0xb3202a : seat;
      return { ...base, n: 8, a: 35.5, b: 33.5, rim: (t) => 9 * Math.max(0, -Math.sin(t * TAU)) ** 0.5, wall: [[0.99, 0], [1, 30]],
        skin: (u, q, W, H) => {
          if (q > 26) return q > 27 ? (ot ? 0xe8eaec : redC) : 0xf4f5f6;
          if (q < 9) return mod(q, 1.5) < 0.5 ? 0x8a4433 : sh(0xa4543f, 0.9 + rnd(u, q / 1.5, 3) * 0.2);
          return ot ? glazed(0xc9ced2, 0x33485c, 2.4, 8.5)(u, q, W, H) : F(u / 5) % 3 ? ribs(0xb9bec2, 1.4)(u, q, W, H) : glazed(redC, 0x54687c, 1.6, 6)(u, q, W, H);
        },
        top: ribbed(ot ? 0xe3e6e8 : 0xb4bbc1, 2.4), extra: (s, at) => {
          // roof trusses above each stand
          for (const [t0, t1, z, w] of [[0.17, 0.33, 32, 0.9], [0.4, 0.6, 38, 0.5], [0.67, 0.83, 46, 0.5], [0.92, 1.08, 32, 0.9]] as const) {
            lattice(s, at(w, t0, z), at(w, t1, z), 6, ot ? 0xf0f1f2 : redC, 14);
            if (w < 0.6) for (let k = 0; k <= 6; k++) { const t = t0 + ((t1 - t0) * k) / 6; s.line(at(w, t, z + 6), at(0.94, t, z - 2), ot ? redC : 0xd9dde0, 2); }
          }
          for (const t of [0.125, 0.375, 0.625, 0.875]) { const q = at(0.93, t, 0); s.box(q[0] - 2, q[1] - 2, 0, 4, 4, 32, glazed(ot ? 0xe8eaec : 0xb9bec2, 0x3f566c, 1.4, 8), redC); }
        } };
    }
    default: return base;
  }
}
/** Air cushions of the Allianz Arena: glowing diamonds with dark seams. */
const cushions = (c: number): Tex => (u, q) => {
  const [x, y] = [u / 3.2 + q / 11, u / 3.2 - q / 11];
  const [a, b] = [Math.abs(mod(x, 1) - 0.5), Math.abs(mod(y, 1) - 0.5)];
  if (a > 0.44 || b > 0.44) return sh(c, 0.58);
  const puff = 1.16 - (a * a + b * b) * 1.5;
  return sh(mix(c, 0xffffff, rnd(F(x), F(y), 3) > 0.86 ? 0.5 : 0.04), Math.max(0.8, puff));
};

interface Kit { a: string; b: string; shorts: string; pattern: string }
/** Football kit: 'shirt,second,shorts,pattern' (pattern: solid | stripes | hoops | halves). */
const kitOf = (v: unknown, fallback: string): Kit => {
  const [a = fallback, b = a, shorts = a, pattern = 'solid'] = typeof v === 'string' ? v.split(',') : [];
  return { a, b, shorts, pattern };
};
/** A tiny player, 2 x 5.5 px, feet at y, running when `leg` flips. */
function player(ctx: C2, x: number, y: number, k: Kit, leg: number) {
  const f = FINE;
  px(ctx, x - 1.5, y - 0.5, 3.5, 0.5, 'rgba(18,48,20,0.45)');
  px(ctx, x + f, y - 5.5, 1, 1, '#d9a47a');
  px(ctx, x + f, y - 5.5, 1, f, '#3b2a20');
  for (let cx = 0; cx < 4; cx++)
    for (let cy = 0; cy < 4; cy++) {
      const alt = k.pattern === 'stripes' ? cx % 2 === 1 : k.pattern === 'hoops' ? cy % 2 === 1 : k.pattern === 'halves' ? cx > 1 : false;
      px(ctx, x + cx * f, y - 4.5 + cy * f, f, f, alt ? k.b : k.a);
    }
  px(ctx, x, y - 2.5, 2, 1, k.shorts);
  px(ctx, x - (leg ? f : 0), y - 1.5, f, 1.5, '#d9a47a');
  px(ctx, x + 1.5, y - 1.5, f, leg ? 1 : 1.5, '#c08a62');
}

function stadium(p: Params): LandmarkSprite {
  const o = plan(p);
  const seat = C(String(p.seat ?? '#c0392b'));
  const seat2 = C(String(p.seat2 ?? '#2d3436'));
  const track = !!p.track;
  const [hl, hw] = track ? [14, 9.4] : [PL, PW];
  const [fa, fb] = o.field ?? [PL + 3, PW + 3];
  const at: At = (w, t, z) => {
    const [i0, j0] = oval(fa, fb, track ? 2.4 : 5, t);
    const [i1, j1] = oval(o.a, o.b, o.n, t);
    return [MID + i0 + (i1 - i0) * w, MID + j0 + (j1 - j0) * w, z];
  };
  const out = (k: number, t: number, z: number): V => {
    const [i, j] = oval(o.a, o.b, o.n, t);
    return [MID + i * k, MID + j * k, z];
  };
  const H = o.wall[o.wall.length - 1][1];
  const rim = (t: number) => o.rim?.(t) ?? 0;
  const lastK = o.wall[o.wall.length - 1][0];

  return still(76, 76, (s) => {
    s.flat(MID - fa, MID - fb, PZ, 2 * fa, 2 * fb, grass(hl, hw, track));
    // goals
    for (const g of [-1, 1]) {
      const i = MID + g * hl;
      s.wall(i + g * 1.1, MID - 1.7, i + g * 1.1, MID + 1.7, PZ, PZ + 4, 0xe8ecec, { cut: (u, q) => (F(u * 4) + F(q * 2)) % 2 === 0, noShadow: true });
      s.line([i, MID - 1.7, PZ], [i, MID - 1.7, PZ + 4], 0xffffff, 1);
      s.line([i, MID + 1.7, PZ], [i, MID + 1.7, PZ + 4], 0xffffff, 1);
      s.line([i, MID - 1.7, PZ + 4], [i, MID + 1.7, PZ + 4], 0xffffff, 1);
    }
    // boards round the pitch, lower tier, the lit balcony, upper tier
    const ads = [0xf2f4f5, seat, 0x1f3f7a, 0xf1c40f, 0x1c1f22];
    hoop(s, (t) => at(0.01, t, PZ), (t) => at(0.01, t, PZ + 1.8), (u, q) => (q > 1.5 ? 0xffffff : mod(u, 5) > 1.4 && mod(u, 5) < 3.6 && mod(u, 0.75) < 0.4 ? 0xffffff : ads[F(u / 5) % 5]), { glow: true });
    const z1 = PZ + 1 + (H - PZ) * 0.42;
    const zt = (t: number) => H - 2 + rim(t);
    hoop(s, (t) => at(0.03, t, PZ + 1), (t) => at(0.44, t, z1), crowd(seat, seat2, 3));
    hoop(s, (t) => at(0.44, t, z1), (t) => at(0.44, t, z1 + 2.6), (u, q) => (q < 0.6 ? 0x2b2e33 : mod(u, 6) < 3.4 ? sh(seat, 1.08) : 0xf2f4f5), { glow: true });
    hoop(s, (t) => at(0.44, t, z1 + 2.6), (t) => at(0.95, t, zt(t)), crowd(seat, seat2, 8));
    // the outer skin, following the rim up and down
    for (let k = 0; k + 1 < o.wall.length; k++) {
      const [k0, h0] = o.wall[k];
      const [k1, h1] = o.wall[k + 1];
      const lift = (t: number, h: number) => h + (rim(t) * h) / H;
      hoop(s, (t) => out(k0, t, lift(t, h0)), (t) => out(k1, t, lift(t, h1)), (u, q, W, hh) => o.skin(u, h0 + (q / hh) * (h1 - h0), W, H));
    }
    const cap = H + 0.5;
    if (o.roof) {
      const w1 = (lastK - 1) * 1.6 + 1.02;
      const lift = o.lift ?? 3;
      const inner = (t: number) => at(o.roof!(t) ?? 1, t, cap + lift + rim(t) * 0.9);
      hoop(s, (t) => at(w1, t, cap + rim(t)), inner, o.top ?? ribbed(0xe4e7e9));
      hoop(s, (t) => { const q = inner(t); return [q[0], q[1], q[2] - 1.6]; }, inner, () => 0x4a4f55); // fascia with floodlights
      for (let k = 0; k < 44; k++) { const t = k / 44; if (near(t) < 0.35) { const q = inner(t); s.mark(q[0], q[1], q[2] - 1.2, 0xfff6d0, 2, 1); } }
    } else hoop(s, (t) => at(0.95, t, zt(t)), (t) => out(lastK, t, H + rim(t)), () => 0xc9c6bd);
    o.extra?.(s, at);
    // people arriving
    for (let k = 0; k < 26; k++) { const t = 0.02 + (k / 26) * 0.46; const q = out(1.03 + rnd(k, 2) * 0.05, t, 0); folk(s, q[0], q[1], 0, k); }
  }, (ctx, s, f) => {
    const home = kitOf(p.kit, String(p.seat ?? '#c0392b'));
    const away = kitOf(p.away, '#f5f6fa');
    // both sides in a loose 4-4-2, drifting a little from frame to frame; keepers in their own colours
    const shape = [[-0.94, 0], [-0.62, -0.7], [-0.66, -0.25], [-0.66, 0.25], [-0.6, 0.7], [-0.3, -0.65], [-0.36, -0.2], [-0.34, 0.24], [-0.26, 0.68], [0.08, -0.22], [0.02, 0.3]];
    const list: [number, number, Kit, number][] = [];
    for (let k = 0; k < 22; k++) {
      const left = k < 11;
      const [a, b] = shape[k % 11];
      const g = left ? 1 : -1;
      const keeper = k % 11 === 0;
      const dx = keeper ? 0 : (rnd(k, f, 1) - 0.5) * 2.4 + (rnd(k, 0, 5) - 0.5) * 4;
      const dy = (rnd(k, f, 2) - 0.5) * (keeper ? 1 : 2.2) + (keeper ? 0 : (rnd(k, 0, 6) - 0.5) * 3);
      const own = left ? '#27ae60' : '#e67e22';
      list.push([MID + g * a * hl + dx, MID + b * hw + dy, keeper ? { a: own, b: own, shorts: '#2d3436', pattern: 'solid' } : left ? home : away, k]);
    }
    list.push([MID + 1, MID + 2 + f * 0.6, { a: '#1c1f22', b: '#1c1f22', shorts: '#1c1f22', pattern: 'solid' }, 30]);
    list.sort((u, v) => u[0] + u[1] - v[0] - v[1]);
    const on = (i: number, j: number): [number, number] => [s.gx + 2 * (i - j), s.gy + i + j - PZ];
    for (const [i, j, k, n] of list) if (s.sees(i, j, PZ)) { const [x, y] = on(i, j); player(ctx, x - 1, y, k, (f + n) % 2); }
    const ball = on(MID - 6 + ((f * 13) % 14), MID - 3 + ((f * 7) % 9));
    px(ctx, ball[0], ball[1] - 1, 1, 1, '#ffffff');
  }, 4, 2);
}

export const stadiums: Record<string, (p: Params) => LandmarkSprite | null> = { stadium };
