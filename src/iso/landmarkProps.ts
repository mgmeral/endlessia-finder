/**
 * Monument sprites for real-world landmark cells. One parametric drawer per architecture type
 * (`arch`), tuned per landmark through its params (colours, minaret count, roof...). Everything is
 * drawn with integer rects on the 2:1 iso grid, like the rest of the prop library.
 */
import type { IsoItem } from '../../shared/world/iso/types';
import { FINE, box, canvas, h2, hiCanvas, outline, px, resOf, shade, type BoxStyle, type C2 } from './raster';
import { landmarkSprite3 } from './lm3';
import { drawText, drawTextCentered, textWidth, tr } from '../assets/procedural/font';
import { flipX, shearOnto } from './raster';
import { cistern3 } from './lm3/cistern';
import { hagiaSophia } from './lm3/hagiaSophia';
import { realSprite } from './real';

export interface LandmarkSprite {
  frames: HTMLCanvasElement[];
  fps: number;
  gx: number;
  gy: number;
}

/** Tallest a monument may rise above its footprint (px). */
export const LANDMARK_HMAX = 230;
const HMAX = LANDMARK_HMAX;
export type Draw = (ctx: C2, gx: number, gy: number, f: number) => void;
export type Params = IsoItem['p'];

export function prop(a: number, b: number, draw: Draw, frames = 1, fps = 1): LandmarkSprite {
  const gx = 2 * b + 24;
  const gy = HMAX + 8;
  const list: HTMLCanvasElement[] = [];
  for (let f = 0; f < frames; f++) list.push(outline(hiCanvas(2 * (a + b) + 48, a + b + HMAX + 20, (ctx) => draw(ctx, gx, gy, f)), 0.5));
  return { frames: list, fps, gx, gy };
}

export const P = (gx: number, gy: number, i: number, j: number, z = 0) => ({ x: gx + 2 * (i - j), y: gy + i + j - z });
export const B = (ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, st: BoxStyle | string) => {
  const p = P(gx, gy, i, j, z);
  box(ctx, p.x, p.y, a, b, h, st);
};
export const R = Math.round;
export const S = (n: unknown, d: string) => (typeof n === 'string' ? n : d);

// ---------------------------------------------------------------- screen-space primitives

/** Scanline polygon fill (no anti-aliasing), one fine pixel row at a time. */
export function poly(ctx: C2, pts: [number, number][], c: string) {
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const [, y] of pts) {
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  const f = FINE;
  for (let y = Math.floor(y0); y <= Math.ceil(y1); y += f) {
    const xs: number[] = [];
    const yy = y + f / 2;
    for (let k = 0; k < pts.length; k++) {
      const [ax, ay] = pts[k];
      const [bx, by] = pts[(k + 1) % pts.length];
      if (ay === by) continue;
      if ((yy >= ay && yy < by) || (yy >= by && yy < ay)) xs.push(ax + ((yy - ay) * (bx - ax)) / (by - ay));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) px(ctx, xs[k], y, xs[k + 1] - xs[k], f, c);
  }
}
export function ell(ctx: C2, cx: number, cy: number, rx: number, ry: number, c: string) {
  const f = FINE;
  if (ry <= 0) return px(ctx, cx - rx, cy, 2 * rx, f, c);
  for (let y = -ry; y <= ry; y += f) {
    const t = (y + f / 2) / ry;
    const w = rx * Math.sqrt(Math.max(0, 1 - t * t));
    px(ctx, cx - w, cy + y, 2 * w, f, c);
  }
}
/** Ring between two ellipses (same centre). */
export function ring(ctx: C2, cx: number, cy: number, rx: number, ry: number, inner: number, c: string) {
  const f = FINE;
  for (let y = -ry; y <= ry; y += f) {
    const w = rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)));
    const iry = ry * inner;
    const wi = Math.abs(y) < iry ? rx * inner * Math.sqrt(Math.max(0, 1 - (y * y) / (iry * iry))) : 0;
    if (wi <= 0) px(ctx, cx - w, cy + y, 2 * w, f, c);
    else {
      px(ctx, cx - w, cy + y, w - wi, f, c);
      px(ctx, cx + wi, cy + y, w - wi, f, c);
    }
  }
}
/** Light comes from the upper right: the left side is darker. */
export const sideShade = (c: string, t: number) =>
  shade(c, t < -0.82 ? 0.7 : t < -0.55 ? 0.66 : t < -0.25 ? 0.76 : t < 0.08 ? 0.86 : t < 0.38 ? 0.96 : t < 0.72 ? 1.06 : t < 0.9 ? 1 : 0.92);
export function cyl(ctx: C2, cx: number, by: number, rx: number, h: number, c: string, top: string | null = shade(c, 1.12)) {
  const ry = Math.max(1, R(rx / 2));
  const f = FINE;
  for (let x = -rx; x < rx; x += f) {
    const t = (x + f / 2) / rx;
    const dy = ry * Math.sqrt(Math.max(0, 1 - t * t));
    px(ctx, cx + x, by - h - dy, f, h + 2 * dy, sideShade(c, t));
  }
  if (top) ell(ctx, cx, by - h, rx, ry, top);
}
export function dome(ctx: C2, cx: number, by: number, rx: number, h: number, c: string) {
  const f = FINE;
  for (let x = -rx; x < rx; x += f) {
    const t = (x + f / 2) / rx;
    const hh = h * Math.sqrt(Math.max(0, 1 - t * t));
    px(ctx, cx + x, by - hh, f, hh + 1, sideShade(c, t));
  }
  if (rx < 5) return px(ctx, R(cx + rx * 0.3), by - R(h * 0.85), 1.5, 1.5, shade(c, 1.25));
  // light a real hemisphere: brighter toward the crown and the right, seams converging on the top
  const seams = Math.max(8, Math.min(18, R(rx * 0.7)));
  for (let y = f; y < h; y += f) {
    const v = y / h;
    const w = rx * Math.sqrt(1 - v * v);
    for (let x = -w; x < w; x += f) {
      const nx = (x + f / 2) / rx;
      const nf = Math.sqrt(Math.max(0, 1 - nx * nx - v * v));
      const l = 0.5 * nx + 0.72 * v + 0.28 * nf;
      const tone = l > 0.86 ? 1.2 : l > 0.7 ? 1.1 : l > 0.5 ? 1.0 : l > 0.28 ? 0.9 : l > 0.05 ? 0.79 : 0.68;
      const a = (Math.asin(Math.max(-1, Math.min(1, x / Math.max(0.5, w)))) / Math.PI + 0.5) * seams;
      const seam = v < 0.92 && a % 1 < Math.min(0.5, 0.6 / Math.max(1, (w * 3) / seams));
      px(ctx, cx + x, by - y, f, f, shade(c, seam ? tone * 0.9 : tone));
    }
  }
}
export function cone(ctx: C2, cx: number, by: number, rx: number, h: number, c: string) {
  const f = FINE;
  for (let x = -rx; x < rx; x += f) {
    const t = (x + f / 2) / rx;
    const hh = h * (1 - Math.abs(t));
    px(ctx, cx + x, by - hh, f, hh + 1, sideShade(c, t));
  }
  // courses of slate or lead sheets
  if (rx >= 4 && h >= 10)
    for (let y = 2.5; y < h - 3; y += 2.5) {
      const w = rx * (1 - y / h) - f;
      for (let x = -w; x < w; x += f) px(ctx, cx + x, by - y + Math.sqrt(Math.max(0, 1 - (x / w) ** 2)) * w * 0.3, f, f, shade(sideShade(c, x / rx), 0.88));
    }
}
export function line(ctx: C2, x0: number, y0: number, x1: number, y1: number, c: string, w = 1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) / FINE;
  for (let k = 0; k <= n; k++) px(ctx, x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, w, w, c);
}
/** Pitched roof over a box: ridge along X. */
export function roofX(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, c: string) {
  const l0 = P(gx, gy, i, j + b, z);
  const l1 = P(gx, gy, i + a, j + b, z);
  const r0 = P(gx, gy, i + a, j, z);
  const t0 = P(gx, gy, i, j + b / 2, z + h);
  const t1 = P(gx, gy, i + a, j + b / 2, z + h);
  poly(ctx, [[t0.x, t0.y], [t1.x, t1.y], [l1.x, l1.y], [l0.x, l0.y]], shade(c, 0.78));
  poly(ctx, [[t1.x, t1.y], [r0.x, r0.y], [l1.x, l1.y]], c);
  // rows of tiles with staggered joints, a lit ridge and a shaded eave
  const len = Math.hypot(l0.x - t0.x, l0.y - t0.y);
  if (len < 5 || a < 5) return;
  const rows = Math.max(3, R(len / 1.75));
  for (let r = 1; r < rows; r++)
    for (let u = 0; u < a; u += FINE) {
      const t = r / rows;
      const q = { x: t0.x + (l0.x - t0.x) * t + 2 * u, y: t0.y + (l0.y - t0.y) * t + u };
      const joint = (Math.floor(u * 2) + r) % 3 === 0;
      const n = h2(Math.floor(u / 1.5), r, 5) % 9;
      if (joint || n < 2) px(ctx, q.x, q.y, 2 * FINE, FINE, shade(c, joint ? 0.66 : n ? 0.88 : 0.71));
    }
  line(ctx, t0.x, t0.y, t1.x, t1.y, shade(c, 1.16), FINE);
  line(ctx, l0.x, l0.y - FINE, l1.x, l1.y - FINE, shade(c, 0.56), FINE);
}
/** One small window: sheared with its wall, a shaded head, a glint and a lit sill. */
function pane(ctx: C2, x: number, y: number, c: string, dir: 1 | -1) {
  for (let k = 0; k < 4; k++) {
    const dy = dir > 0 ? k * 0.25 : 0.75 - k * 0.25;
    const at = x + k * FINE;
    const solid = c[0] === '#';
    px(ctx, at, y - 4 + dy, FINE, 4, c);
    if (solid) px(ctx, at, y - 4 + dy, FINE, 1, shade(c, 0.7));
    if (solid && k === 2) px(ctx, at, y - 2.5 + dy, FINE, 1, shade(c, 1.3));
    px(ctx, at, y + dy, FINE, FINE, 'rgba(255,250,235,0.45)');
  }
}
/** Window/door dots on the +Y face of a box. */
export function windowsY(ctx: C2, gx: number, gy: number, i0: number, i1: number, jp: number, z0: number, z1: number, c: string, si = 6, sz = 10) {
  for (let i = i0; i < i1; i += si)
    for (let z = z0; z < z1; z += sz) {
      const p = P(gx, gy, i, jp, z);
      pane(ctx, p.x, p.y, c, 1);
    }
}
export function windowsX(ctx: C2, gx: number, gy: number, ip: number, j0: number, j1: number, z0: number, z1: number, c: string, sj = 6, sz = 10) {
  for (let j = j0; j < j1; j += sj)
    for (let z = z0; z < z1; z += sz) {
      const p = P(gx, gy, ip, j, z);
      pane(ctx, p.x - 2, p.y, c, -1);
    }
}
export function rocks(ctx: C2, cx: number, cy: number, rx: number, ry: number, c = '#7f7a70') {
  ell(ctx, cx, cy, rx, ry, shade(c, 0.75));
  ell(ctx, cx + 2, cy - 2, rx - 4, ry - 2, c);
  for (let k = 0; k < 10; k++) {
    const hv = h2(k, rx, ry);
    px(ctx, cx - rx + (hv % (2 * rx)), cy - ry + ((hv >>> 8) % (2 * ry)), 3, 2, shade(c, 1.15));
  }
}
export function flag(ctx: C2, x: number, y: number, f: number, c = '#e30a17', star = true) {
  px(ctx, x, y, 1, 30, '#b2bec3');
  for (let k = 0; k < 12; k++) px(ctx, x + 1 + k, y + 1 + (f ? (k >> 2) % 2 : 0), 1, 7, c);
  if (star) {
    px(ctx, x + 4, y + 3, 3, 3, '#ffffff');
    px(ctx, x + 5, y + 4, 2, 1, c);
    px(ctx, x + 8, y + 4, 1, 1, '#ffffff');
  }
}

// ---------------------------------------------------------------- statues (screen-space figures)

type Pose = 'stand' | 'torch' | 'arms' | 'sword' | 'seated' | 'buddhaStand' | 'thinker';
/** A monumental figure standing on (cx, by), `h` px tall. */
export function figure(ctx: C2, cx: number, by: number, h: number, pose: Pose, c: string, c2: string, f = 0) {
  const u = h / 20; // body unit
  const D = shade(c, 0.74);
  const L = shade(c, 1.12);
  const rect = (x: number, y: number, w: number, hh: number, col = c) => {
    const X = R(cx + x * u);
    const Y = R(by - y * u);
    const W = Math.max(1, R(w * u));
    const H = Math.max(1, R(hh * u));
    px(ctx, X, Y, W, H, col);
    px(ctx, X, Y, Math.max(1, R(W * 0.35)), H, D === col ? D : shade(col, 0.76));
  };
  const head = (x: number, y: number, r = 1.3, col = c) => {
    ell(ctx, R(cx + x * u), R(by - y * u), Math.max(1, R(r * u)), Math.max(1, R(r * u * 1.1)), col);
    px(ctx, R(cx + (x - r * 0.8) * u), R(by - (y + 0.3) * u), Math.max(1, R(u * 0.6)), Math.max(1, R(r * u)), D);
  };
  if (pose === 'seated' || pose === 'thinker') {
    if (pose === 'seated') {
      rect(-5, 7, 10, 7, c2 === c ? D : c2); // throne / lotus base
      rect(-4.5, 11, 9, 5); // crossed legs and lap
      rect(-3, 17, 6, 7); // torso
      rect(-4.2, 16, 1.6, 6); // arms
      rect(2.6, 16, 1.6, 6);
      rect(-1.5, 11.5, 3, 1.2, L); // hands on lap
      head(0, 19, 1.7);
      ell(ctx, cx, R(by - 20.6 * u), Math.max(1, R(u * 1.1)), Math.max(1, R(u * 0.6)), D); // ushnisha / hair
    } else {
      rect(-4, 6, 8, 6, shade(c, 0.6)); // rock seat
      rect(-3, 10, 7, 4); // thighs
      rect(2.2, 10, 2, 6); // shins
      rect(-3, 15, 5, 6); // hunched torso
      rect(0.5, 15, 1.6, 5); // arm to chin
      head(1.5, 16.5, 1.5);
    }
    return;
  }
  if (pose === 'buddhaStand') {
    rect(-3.6, 17, 7.2, 17); // robe
    rect(-4.4, 15, 1.4, 8);
    rect(3, 15, 1.4, 8);
    rect(3.2, 16, 1.2, 2, L); // raised hand
    head(0, 19, 1.8);
    ell(ctx, cx, R(by - 21 * u), Math.max(1, R(u)), Math.max(1, R(u * 0.6)), D);
    return;
  }
  // standing figures
  rect(-1.8, 9, 1.6, 9); // legs
  rect(0.3, 9, 1.6, 9);
  rect(-2.6, 16, 5.2, 8); // torso
  if (pose === 'arms') {
    rect(-2.8, 9, 5.6, 9); // long robe
    rect(-9, 15.5, 18, 1.6); // arms outstretched
  } else if (pose === 'torch') {
    rect(-2.6, 9, 5.2, 7); // robe skirt
    rect(2, 22, 1.4, 7); // raised arm
    rect(1.5, 24.5, 2.4, 2, '#8d6e63');
    const fl = f % 2 ? '#fdcb6e' : '#f39c12';
    ell(ctx, R(cx + 2.7 * u), R(by - 26 * u), Math.max(1, R(u * 1.2)), Math.max(1, R(u * 1.4)), fl);
    rect(-3.8, 15, 1.4, 5); // tablet arm
    rect(-4.4, 12, 2, 3, L);
    for (let k = -2; k <= 2; k++) px(ctx, R(cx + k * u * 0.8), R(by - 20.2 * u), 1, Math.max(1, R(u)), L); // crown spikes
  } else if (pose === 'sword') {
    rect(-2.8, 9, 6, 8); // dress
    rect(-6, 17.5, 4, 1.4); // arm calling forward
    rect(2.2, 22, 1.4, 6); // raised arm
    for (let k = 0; k < 10; k++) px(ctx, R(cx + (3 + k * 0.5) * u), R(by - (24 + k * 0.9) * u), Math.max(1, R(u * 0.7)), Math.max(1, R(u * 0.7)), '#dfe6e9');
    for (let k = 0; k < 8; k++) rect(-4 - k * 0.5, 16 - k * 0.6, 1.2, 1, shade(c, 0.85)); // cloak flying
  } else {
    rect(-3.8, 15.5, 1.4, 7);
    rect(2.4, 15.5, 1.4, 7);
  }
  head(0, 18.5, 1.5);
}
// ---------------------------------------------------------------- registry

const cache = new Map<string, LandmarkSprite>();
export function landmarkSprite(it: IsoItem): LandmarkSprite | null {
  if (it.kind !== 'monument') return null;
  const key = JSON.stringify(it.p);
  const hit = cache.get(key);
  if (hit) return hit;
  const { mahya: lights, banner, ...p } = it.p;
  let s: LandmarkSprite | null;
  if (typeof lights === 'number' || typeof banner === 'number') {
    // this visit's lights or banner go over the plain monument, which is drawn only once
    s = landmarkSprite({ ...it, p });
    if (s && typeof banner === 'number') s = overlay(s, (ctx, gx, gy) => bridgeBanner(ctx, gx, gy, it.p));
    if (s && typeof lights === 'number') s = overlay(s, (ctx, gx, gy) => mahya(ctx, gx, gy, it.p));
  } else {
    s = realSprite(p);
    if (!s) switch (p.arch) {
      case 'mosque': s = hagiaSophia(); break;
      case 'cistern': s = cistern3(); break;
      default: s = landmarkSprite3(p);
    }
  }
  if (s) cache.set(key, s);
  return s;
}

// ---------------------------------------------------------------- per-visit extras: mahya lights and bridge banners

function overlay(s: LandmarkSprite, draw: (ctx: C2, gx: number, gy: number) => void): LandmarkSprite {
  const frames = s.frames.map((f) => {
    const r = resOf(f);
    return hiCanvas(f.width / r, f.height / r, (ctx) => {
      ctx.drawImage(f, 0, 0, f.width / r, f.height / r);
      draw(ctx, s.gx, s.gy);
    });
  });
  return { ...s, frames };
}

/** Mahya: words written in light bulbs on a wire strung between two minarets. */
const MAHYA = ['HOŞ GELDİN RAMAZAN', 'RAMAZAN BEREKETTİR', 'ORUÇ SAĞLIKTIR', 'PAYLAŞMAK GÜZELDİR', 'KARDEŞLİK', 'SABIR', 'İYİLİK YAP', 'BAYRAMINIZ MÜBAREK'];
function mahya(ctx: C2, gx: number, gy: number, p: Params) {
  const n = Number(p.minarets ?? 4);
  const mh = p.tall ? 140 : 118;
  const [a, b] = n === 2 ? [[58, 8], [8, 58]] : [[62, 6], [6, 62]];
  const qa = P(gx, gy, a[0], a[1], 4);
  const qb = P(gx, gy, b[0], b[1], 4);
  const y = Math.min(qa.y, qb.y) - R(mh * 0.8);
  const x0 = Math.min(qa.x, qb.x);
  const x1 = Math.max(qa.x, qb.x);
  for (let x = x0; x <= x1; x++) px(ctx, x, y + R(Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 3), 1, 1, 'rgba(60,60,60,0.8)'); // the wire
  const text = MAHYA[Number(p.mahya) % MAHYA.length];
  const w = textWidth(text, 2);
  const tx = R((x0 + x1 - w) / 2);
  drawText((xx, yy, ww, hh, c) => px(ctx, xx - 1, yy - 1, ww + 2, hh + 2, c), tx, y + 6, text, 'rgba(255,214,120,0.35)', 2, true);
  drawText((xx, yy, ww, hh, c) => px(ctx, xx, yy, ww, hh, c), tx, y + 6, text, '#fff3c4', 2, true);
}

const BANNERS = (bosphorus: boolean) =>
  bosphorus
    ? ['İSTANBUL MARATONU', 'HOŞ GELDİNİZ', 'İYİ YOLCULUKLAR', '15 TEMMUZ ŞEHİTLER KÖPRÜSÜ']
    : [tr('HOŞ GELDİNİZ', 'WELCOME'), tr('ŞEHİR MARATONU', 'CITY MARATHON'), tr('İYİ YOLCULUKLAR', 'SAFE TRAVELS'), tr('BİSİKLET TURU', 'BRIDGE RUN 10K')];
/** A cloth banner hung on the bridge's front face, readable when zoomed in. */
function bridgeBanner(ctx: C2, gx: number, gy: number, p: Params) {
  const list = BANNERS(p.k === 'bosphorus');
  const text = list[Number(p.banner) % list.length];
  const w = textWidth(text, 2) + 8;
  const cloth = canvas(w, 16, (c) => {
    c.fillStyle = '#c0392b';
    c.fillRect(0, 0, w, 16);
    c.fillStyle = '#f5f6fa';
    c.fillRect(1, 1, w - 2, 14);
    drawTextCentered((x, y, ww, hh, col) => { c.fillStyle = col; c.fillRect(x, y, ww, hh); }, 0, w, 3, text, '#c0392b', 2);
  });
  const [j, z] = p.arch === 'towerBridge' ? [14, 26] : p.arch === 'coveredBridge' ? [18, 36] : [14, p.arch === 'cableStayed' ? (p.gorge ? 70 : 44) : 30];
  const q = P(gx, gy, 64 - w / 4, j, z);
  shearOnto(ctx, cloth, R(q.x), q.y, 'x');
  void flipX;
}

// ---------------------------------------------------------------- small props for seed-grid places

const extraCache = new Map<string, LandmarkSprite>();
/** Props that are not monuments: Ürgüp's fairy chimneys in the balloon field. */
export function extraSprite(it: { kind: string; p: Params }): LandmarkSprite | null {
  if (it.kind !== 'fairyChimney') return null;
  const v = Number(it.p.v ?? 0);
  const key = 'fc' + (v % 12);
  const hit = extraCache.get(key);
  if (hit) return hit;
  const h = 44 + (v % 12) * 3;
  const s = prop(10, 10, (ctx, gx, gy) => {
    const q = P(gx, gy, 5, 5);
    cone(ctx, q.x, q.y, 11, h, (v % 3) ? '#e2c9a0' : '#d6b88a');
    for (let k = 0; k < 4; k++) px(ctx, q.x - 6 + ((k * 5) % 10), q.y - 10 - k * 7, 1, 1, 'rgba(120,90,60,0.6)'); // erosion lines
    ell(ctx, q.x, q.y - h + 4, 7, 4, '#6e5a46');
    ell(ctx, q.x + 1, q.y - h + 3, 5, 2, '#857057');
    if (v % 2) { px(ctx, q.x - 3, q.y - 16, 3, 4, '#5d4630'); px(ctx, q.x + 2, q.y - 26, 2, 3, '#5d4630'); } // carved windows
  });
  extraCache.set(key, s);
  return s;
}
