/**
 * Shared brushes for the furniture and shop props: sprite frames with a static layer, flat patches,
 * discs and wheels on a face, rounded cushions, shaded balls, rods, steam and wood grain.
 * Colours handed to anything that shades must be '#rrggbb'.
 */
import type { IsoItem } from '../../shared/world/iso/types';
import { drawTextCentered, textWidth } from '../assets/procedural/font';
import { FINE, box, canvas, flipX, h2, hiCanvas, outline, px, shade, shearOnto, type BoxStyle, type C2 } from './raster';
import { drum3, paintX, paintY } from './fine';

export interface Sprite {
  frames: HTMLCanvasElement[];
  fps: number;
  gx: number;
  gy: number;
}
export type Params = IsoItem['p'];
export type Draw = (ctx: C2, gx: number, gy: number, f: number) => void;
interface PropOpts {
  frames?: number;
  fps?: number;
  outlined?: boolean;
  /** Parts that never move: drawn once and copied under every frame. */
  base?: Draw;
}
/** Sprite maker for a file: headroom above the footprint and side padding (px). */
export const rig = (HMAX: number, pad: number) => (a: number, b: number, draw: Draw, o: PropOpts = {}): Sprite => {
  const gx = 2 * b + pad;
  const gy = HMAX + 6;
  const w = 2 * (a + b) + 2 * pad;
  const h = a + b + HMAX + 12;
  const still = o.base ? hiCanvas(w, h, (ctx) => o.base!(ctx, gx, gy, 0)) : null;
  const list: HTMLCanvasElement[] = [];
  for (let f = 0; f < (o.frames ?? 1); f++) {
    const c = hiCanvas(w, h, (ctx) => {
      if (still) ctx.drawImage(still, 0, 0, w, h);
      draw(ctx, gx, gy, f);
    });
    list.push(o.outlined === false ? c : outline(c, 0.45));
  }
  return { frames: list, fps: o.fps ?? 1, gx, gy };
};

export const P = (gx: number, gy: number, i: number, j: number, z = 0) => ({ x: gx + 2 * (i - j), y: gy + i + j - z });
export const B = (ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, st: BoxStyle | string) => {
  const p = P(gx, gy, i, j, z);
  box(ctx, p.x, p.y, a, b, h, st);
};
export const pick = <T,>(arr: readonly T[], n: number) => arr[Math.abs(n) % arr.length];

/** Box style from one colour, with the usual light: bright top, dark left face, mid right face. */
export const mat = (c: string, t = 1.08): BoxStyle => ({ top: shade(c, t), left: shade(c, 0.74), right: shade(c, 0.92) });

/** Paint a flat patch lying at height z; fn gets local (u, v) in steps. */
export function top(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, fn: (u: number, v: number) => string | null) {
  for (let u = 0; u < a; u += FINE / 2)
    for (let v = 0; v < b; v += FINE / 2) {
      const c = fn(u, v);
      if (!c) continue;
      const q = P(gx, gy, i + u, j + v, z);
      px(ctx, q.x - FINE, q.y, 2 * FINE, FINE, c);
    }
}
/** The same on a half-size grid, for big floors: one fill per half step. */
export function wide(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, fn: (u: number, v: number) => string | null) {
  for (let u = 0; u < a; u += FINE)
    for (let v = 0; v < b; v += FINE) {
      const c = fn(u, v);
      if (!c) continue;
      const q = P(gx, gy, i + u, j + v, z);
      px(ctx, q.x - 2 * FINE, q.y, 4 * FINE, FINE, c);
    }
}
/** Turned body: r(z) is its radius (steps) at height z (px); fn recolours by azimuth and height. */
export function lathe(ctx: C2, gx: number, gy: number, ci: number, cj: number, z0: number, h: number, r: (z: number) => number, c: string, fn?: (az: number, z: number) => string | null, lid?: string) {
  for (let z = 0; z < h; z += FINE) {
    const R = r(z);
    if (R > 0.05) drum3(ctx, gx, gy, ci, cj, z0 + z, R, FINE, c, fn ? (az) => fn(az, z) : undefined, undefined, z + FINE >= h ? lid ?? shade(c, 1.15) : shade(c, 1.1));
  }
}
/** Paint the front of a prop standing against a wall: its +X face when it runs along Y, else its +Y face. */
export function front(ctx: C2, gx: number, gy: number, alongY: boolean, at: number, u0: number, u1: number, z0: number, z1: number, fn: (u: number, z: number) => string | null) {
  if (alongY) paintX(ctx, gx, gy, at, u0, u1, z0, z1, fn);
  else paintY(ctx, gx, gy, at, u0, u1, z0, z1, fn);
}

/** How far (u, z) lies from (cu, cz) on an upright face, in px as the eye reads it. */
export const far = (u: number, z: number, cu: number, cz: number) => Math.hypot((u - cu) * 2.45, z - cz);

/** Straight rod between two screen points. */
export function rod(ctx: C2, a: { x: number; y: number }, b: { x: number; y: number }, w: number, c: string) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) * 2));
  for (let k = 0; k <= n; k++) px(ctx, a.x + ((b.x - a.x) * k) / n - w / 2, a.y + ((b.y - a.y) * k) / n - w / 2, w, w, c);
}

const TONES = [0.56, 0.7, 0.84, 1, 1.14, 1.32, 1.6];
/** Shaded ellipsoid in screen space (px), lit from the upper right; fn may recolour by (nx, ny). */
export function ball(ctx: C2, x: number, y: number, rx: number, ry: number, c: string, fn?: (nx: number, ny: number) => string | null) {
  for (let v = -ry; v < ry; v += FINE)
    for (let u = -rx; u < rx; u += FINE) {
      const nx = (u + FINE / 2) / rx;
      const ny = (v + FINE / 2) / ry;
      const r = nx * nx + ny * ny;
      if (r > 1) continue;
      const l = 0.42 * nx - 0.55 * ny + 0.62 * Math.sqrt(1 - r);
      px(ctx, x + u, y + v, FINE, FINE, shade(fn?.(nx, ny) ?? c, TONES[Math.max(0, Math.min(6, Math.floor((l + 0.5) * 4.6)))]));
    }
}

/** Wheel standing in the X-Z plane: a tyre `w` steps thick whose outer side is at j. Rim colour, spokes. */
export function wheelY(ctx: C2, gx: number, gy: number, i: number, j: number, R: number, w: number, rim = '#b9c2c7', spokes = 5, turn = 0) {
  const r = R / 2.45;
  const tyre = '#23262b';
  for (let k = 0; k < w; k += 0.25) paintY(ctx, gx, gy, j - w + k, i - r, i + r, 0, 2 * R, (u, z) => (far(u, z, i, R) < R ? '#17191d' : null));
  paintY(ctx, gx, gy, j, i - r, i + r, 0, 2 * R, (u, z) => {
    const d = far(u, z, i, R);
    if (d >= R) return null;
    if (d > R * 0.68) return d > R - 0.6 ? '#33373d' : tyre;
    if (d < R * 0.18) return '#5d666c';
    if (d > R * 0.56) return shade(rim, 1.15);
    const a = Math.atan2(z - R, (u - i) * 2.45) / (2 * Math.PI) + turn + 1;
    return (a * spokes) % 1 < 0.45 ? rim : '#3a4046';
  });
}
/** Upholstered block: a box whose top edge is rounded off, with a piping line and a soft sheen. */
export function cushion(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, c: string) {
  B(ctx, gx, gy, i, j, z, a, b, h - 1, { top: c, left: shade(c, 0.72), right: shade(c, 0.88), edge: false });
  B(ctx, gx, gy, i + 0.25, j + 0.25, z + h - 1, a - 0.5, b - 0.5, 0.5, { top: c, left: shade(c, 0.84), right: shade(c, 1.02), edge: false });
  B(ctx, gx, gy, i + 0.5, j + 0.5, z + h - 0.5, a - 1, b - 1, 0.5, { top: shade(c, 1.1), left: shade(c, 0.98), right: shade(c, 1.12), edge: false });
  if (a > 2 && b > 2) top(ctx, gx, gy, i + 1, j + 1, z + h, a - 2, b - 2, (u, v) => (h2(Math.floor(u * 2), Math.floor(v * 2), 9) % 17 === 0 ? shade(c, 1.07) : u + v < 1 ? shade(c, 1.2) : null));
}

/** Wisps of steam rising from a screen point. */
export function steam(ctx: C2, x: number, y: number, f: number, n = 3) {
  for (let k = 0; k < n * 4; k++) {
    const t = k / 2 + f * 1.3;
    px(ctx, x + Math.sin(t * 0.9 + f) * 1.4, y - k * 0.8 - 1, k < 3 ? 1 : 0.5, 1, `rgba(255,255,255,${(0.6 * (1 - k / (n * 4))).toFixed(2)})`);
  }
}

/** Board texture for tops and fronts: long grain lines, board joints every `w` steps across. */
export function grain(c: string, seed: number, w = 3) {
  return (along: number, across: number): string => {
    const plank = Math.floor(across / w);
    if (across % w < 0.25) return shade(c, 0.72);
    const tone = 0.95 + (h2(plank, seed) % 5) * 0.03;
    const line = h2(Math.floor(across * 4), Math.floor((along + (h2(plank, 3) % 9)) / 5), seed) % 6;
    return shade(c, line === 0 ? tone * 0.9 : line === 1 ? tone * 1.05 : tone);
  };
}

/** Cup on a saucer. */
export function cup(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, c = '#f5f6fa', drink = '#5d3a2a') {
  drum3(ctx, gx, gy, i, j, z, 1.15, 0.5, '#e4e8ea', undefined, undefined, '#f7f9fa');
  drum3(ctx, gx, gy, i, j, z + 0.5, 0.65, 2, c, undefined, undefined, drink);
  const q = P(gx, gy, i, j, z);
  px(ctx, q.x + 1.5, q.y - 2, 1, 0.5, c);
  px(ctx, q.x + 2, q.y - 1.5, 0.5, 0.5, c);
}
/** Bottle: body, shoulders, neck and cap; label band in its own colour. */
export function bottle(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, h: number, c: string, label = '#f2ead8', r = 0.65) {
  drum3(ctx, gx, gy, i, j, z, r, h * 0.62, c, (_, y) => (y > h * 0.15 && y < h * 0.42 ? label : null), undefined, c);
  drum3(ctx, gx, gy, i, j, z + h * 0.62, r * 0.7, h * 0.12, c, undefined, undefined, c);
  drum3(ctx, gx, gy, i, j, z + h * 0.74, r * 0.42, h * 0.26, c, (_, y) => (y > h * 0.16 ? '#c9a25b' : null), undefined, '#c9a25b');
}

/**
 * Solid extruded across Y from a side profile along X: zt(u) is the top line. Slopes that fall towards
 * +X are filled, so a windscreen or bonnet reads as a real sloping plane. tint(u, v, slope) paints it.
 */
export function hull(ctx: C2, gx: number, gy: number, i0: number, i1: number, j0: number, j1: number, zt: (u: number) => number, tint: (u: number, v: number, slope: number) => string) {
  const d = FINE / 2;
  for (let u = i0; u < i1; u += d) {
    const z = zt(u);
    const zn = u + d < i1 ? zt(u + d) : z;
    const slope = (z - zn) / d;
    for (let v = j0; v < j1; v += d) {
      const q = P(gx, gy, u, v, z);
      px(ctx, q.x - FINE, q.y, 2 * FINE, Math.max(FINE, z - zn + 2 * d), tint(u, v, slope));
    }
  }
}

/**
 * A text label lying flat on a face: +Y face (runs along X) or +X face (runs along Y). (i, j) is where
 * it starts on that face, zTop its top edge, len its length in steps. Of several texts the first that
 * fits is written; when none does the label is left out.
 */
export function faceLabel(ctx: C2, gx: number, gy: number, face: 'y' | 'x', i: number, j: number, zTop: number, len: number, texts: string | string[], fg: string, bg: string | null, rim?: string) {
  const w = Math.floor(len * 2);
  const text = (Array.isArray(texts) ? texts : [texts]).find((t) => textWidth(t) <= w - 2);
  if (!text) return;
  const lab = canvas(w, 7, (c) => {
    if (bg) {
      c.fillStyle = bg;
      c.fillRect(0, 0, w, 7);
    }
    if (rim) {
      c.fillStyle = rim;
      c.fillRect(0, 6, w, 1);
    }
    drawTextCentered((x, y, ww, hh, col) => { c.fillStyle = col; c.fillRect(x, y, ww, hh); }, 0, w, 1, text, fg);
  });
  const q = P(gx, gy, i, j, zTop);
  if (face === 'y') shearOnto(ctx, lab, q.x, q.y, 'x');
  else shearOnto(ctx, flipX(lab), q.x, q.y, 'y');
}

/** Round parasol or tent roof: gores in turn c1 and c2, a scalloped hem, z = height of the rim. */
export function canopy(ctx: C2, gx: number, gy: number, ci: number, cj: number, z: number, r: number, h: number, c1: string, c2: string, gores = 8, turn = 0) {
  const d = FINE / 2;
  const gore = (di: number, dj: number) => ((Math.atan2(dj, di) / (2 * Math.PI) + turn + 2) * gores) % 2;
  for (let s = -r * 1.42; s <= r * 1.42; s += d * 2)
    for (let e = -r * 1.42; e <= r * 1.42; e += d) {
      const di = (s + e) / 2;
      const dj = (s - e) / 2;
      const m = Math.hypot(di, dj);
      if (m > r) continue;
      const g = gore(di, dj);
      const c = g < 1 ? c1 : c2;
      const lit = m < 0.4 ? 1 : (0.75 * di - 0.35 * dj) / m; // the side turned to the sun
      const seam = g % 1 < 0.06 * (r / Math.max(m, 0.6)) ? 0.86 : 1;
      const q = P(gx, gy, ci + di, cj + dj, z + h * (1 - (m / r) ** 1.35));
      px(ctx, q.x - FINE / 2, q.y, FINE, Math.max(1, 2 - (s * h) / (r * r * 2)), shade(c, (lit > 0.45 ? 1.12 : lit > 0 ? 1 : lit > -0.45 ? 0.9 : 0.78) * seam));
    }
  // hem: a short valance hanging from the near half of the rim
  for (let a = -0.8; a < 2.4; a += 0.02) {
    const di = Math.cos(a) * r;
    const dj = Math.sin(a) * r;
    const g = gore(di, dj);
    const q = P(gx, gy, ci + di, cj + dj, z);
    px(ctx, q.x - FINE / 2, q.y, FINE, 1.5 + Math.sin((g % 1) * Math.PI) * 1.5, shade(g < 1 ? c1 : c2, a < 0.8 ? 0.92 : 0.72));
  }
}
