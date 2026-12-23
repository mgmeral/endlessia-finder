/**
 * Isometric pixel-art rasteriser. Everything is drawn with integer rects (no anti-aliasing),
 * on a 2:1 grid: one "step" along X moves (+2, +1) px, along Y moves (-2, +1) px, Z moves (0, -1).
 * A floor tile is 8 x 8 steps (16 x 8 px).
 */
export type C2 = CanvasRenderingContext2D;

// steps per tile

/**
 * Sprites are drawn at RES x the logical resolution (hiCanvas): coordinates stay logical, but
 * shapes are rasterised on a grid of 1/RES px, so slopes, domes and curves get finer steps.
 */
export const RES = 2;
/** Logical size of one fine pixel. */
export const FINE = 1 / RES;

export function px(ctx: C2, x: number, y: number, w: number, h: number, c: string) {
  if (w <= 0 || h <= 0) return;
  // snap to the fine grid so a scaled context never anti-aliases an edge
  const x0 = Math.round(x * RES);
  const y0 = Math.round(y * RES);
  const x1 = Math.round((x + w) * RES);
  const y1 = Math.round((y + h) * RES);
  if (x1 <= x0 || y1 <= y0) return;
  ctx.fillStyle = c;
  ctx.fillRect(x0 / RES, y0 / RES, (x1 - x0) / RES, (y1 - y0) / RES);
}


const shadeCache = new Map<string, string>();
export function shade(hex: string, f: number): string {
  const key = hex + f;
  const hit = shadeCache.get(key);
  if (hit) return hit;
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f)));
  const out = '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => ch(v).toString(16).padStart(2, '0')).join('');
  shadeCache.set(key, out);
  return out;
}

export interface BoxStyle {
  top: string;
  left?: string; // face toward +Y (lower-left on screen)
  right?: string; // face toward +X (lower-right on screen)
  edge?: boolean; // light rim on the top's back edges
}

/**
 * Solid iso box whose back-bottom corner sits at screen (gx, gy).
 * a = length along X (steps), b = length along Y (steps), h = height (px).
 */
export function box(ctx: C2, gx: number, gy: number, a: number, b: number, h: number, st: BoxStyle | string) {
  const s: BoxStyle = typeof st === 'string' ? { top: st } : st;
  const left = s.left ?? shade(s.top, 0.72);
  const right = s.right ?? shade(s.top, 0.86);
  // everything walks the fine grid: a half step moves (1, 0.5) px, so the 2:1 slopes come out as
  // clean, even stairs of fine pixels instead of chunky ones
  const f = FINE;
  // front-left face (j = b)
  for (let i = 0; i < a; i += f) px(ctx, gx + 2 * (i - b), gy + i + b - h, 2 * f, h, left);
  // front-right face (i = a)
  for (let j = 0; j < b; j += f) px(ctx, gx + 2 * (a - j) - 2 * f, gy + a + j - h, 2 * f, h, right);
  // top face
  for (let i = 0; i < a; i += f) for (let j = 0; j < b; j += f) px(ctx, gx + 2 * (i - j) - 2 * f, gy + i + j - h, 4 * f, f, s.top);
  if (h >= 4 && left[0] === '#' && right[0] === '#') {
    // contact shading along the bottom of both side faces, and a lit front corner: gives every
    // box a crisper, more solid read
    for (let i = 0; i < a; i += f) px(ctx, gx + 2 * (i - b), gy + i + b - 1, 2 * f, 1, shade(left, 0.8));
    for (let j = 0; j < b; j += f) px(ctx, gx + 2 * (a - j) - 2 * f, gy + a + j - 1, 2 * f, 1, shade(right, 0.8));
    if (a > 0 && b > 0) px(ctx, gx + 2 * (a - b), gy + a + b - h, f, h - 1, shade(right, 1.12));
    if (h >= 10) {
      // a soft vertical gradient: faces are a touch lighter near the top
      for (let i = 0; i < a; i += f) px(ctx, gx + 2 * (i - b), gy + i + b - h, 2 * f, 1, shade(left, 1.08));
      for (let j = 0; j < b; j += f) px(ctx, gx + 2 * (a - j) - 2 * f, gy + a + j - h, 2 * f, 1, shade(right, 1.06));
    }
    if (h >= 16) {
      // big faces weather: broad soft stains, darker toward the ground, so walls never read as flat fills
      const stain = (len: number, col: string, at: (u: number) => { x: number; y: number }, seed: number) => {
        if (len < 7) return;
        const low = Math.min(10, h * 0.3);
        for (let u = 0; u < len; u += f) {
          const q = at(u);
          const edge = h2(Math.floor(u * 2), seed) % 3;
          px(ctx, q.x, q.y - low + edge, 2 * f, low - edge - 1, shade(col, 0.94));
          for (let z = low + 1; z < h - 3; z += 3) {
            const n = h2(Math.floor((u + Math.floor(z / 6)) / 2.5), Math.floor(z / 6), seed) % 11;
            if (n < 2) px(ctx, q.x, q.y - z - 3, 2 * f, 3, shade(col, n ? 1.03 : 0.97));
          }
        }
      };
      if (left[0] === '#') stain(a, left, (u) => ({ x: gx + 2 * (u - b), y: gy + u + b }), 17);
      if (right[0] === '#') stain(b, right, (u) => ({ x: gx + 2 * (a - u) - 2 * f, y: gy + a + u }), 29);
    }
  }
  if (s.edge !== false && h > 0) {
    const rim = shade(s.top, 1.18);
    for (let i = 0; i < a; i += f) px(ctx, gx + 2 * i - 2 * f, gy + i - h, 4 * f, f, rim);
    for (let j = 0; j < b; j += f) px(ctx, gx - 2 * j - 2 * f, gy + j - h, 4 * f, f, rim);
  }
}


/**
 * Copy flat art onto an iso wall with a 2:1 shear.
 * 'x' walls run along X (art goes right and down), 'y' walls run along Y (art goes left and down).
 * (gx, gy) is where the art's top-left column starts.
 */
export function shearOnto(ctx: C2, src: CanvasImageSource & { width: number; height: number }, gx: number, gy: number, axis: 'x' | 'y') {
  const w = src.width;
  const h = src.height;
  // on a 2x canvas the slope can move half a pixel per column, so lettering shears smoothly
  const fine = ctx.getTransform().a > 1;
  for (let u = 0; u < w; u++) {
    const dx = axis === 'x' ? gx + u : gx - 1 - u;
    ctx.drawImage(src, u, 0, 1, h, dx, gy + (fine ? u / 2 : Math.floor(u / 2)), 1, h);
  }
}

/** Mirror a canvas left-right (text on walls that run along Y must be flipped to read correctly). */
export function flipX(src: HTMLCanvasElement): HTMLCanvasElement {
  return canvas(src.width, src.height, (ctx) => {
    ctx.translate(src.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(src, 0, 0);
  });
}

/** Make a scratch canvas and draw into it. */
export function canvas(w: number, h: number, draw?: (ctx: C2) => void): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, w);
  c.height = Math.max(1, h);
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = false;
  draw?.(ctx);
  return c;
}

/** A canvas drawn at RES x: callers use logical coordinates, the pixels are RES times finer. */
export function hiCanvas(w: number, h: number, draw?: (ctx: C2) => void): HTMLCanvasElement {
  const c = canvas(Math.max(1, w) * RES, Math.max(1, h) * RES, (ctx) => {
    ctx.setTransform(RES, 0, 0, RES, 0, 0);
    draw?.(ctx);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  });
  (c as HTMLCanvasElement & { res?: number }).res = RES;
  return c;
}
/** Pixels per logical px of a canvas (RES for hiCanvas, 1 otherwise). */
export const resOf = (c: HTMLCanvasElement) => (c as HTMLCanvasElement & { res?: number }).res ?? 1;

/**
 * Pixel-art outline: every transparent pixel touching an opaque one becomes a darker version of
 * that neighbour. Gives sprites the crisp, inked look of hand-made pixel art. On a hiCanvas the
 * ink is one logical px wide but follows the fine contour, so slopes stay smooth.
 */
export function outline(c: HTMLCanvasElement, strength = 0.42) {
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  const { width: w, height: h } = c;
  const r = resOf(c);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  // alpha map and the opaque span of every row: everything outside the spans (headroom, side margins)
  // is skipped. Ink only lands on see-through pixels and copies opaque ones, so it can write in place.
  const word = new Uint32Array(d.buffer);
  const solid = new Uint8Array(w * h);
  const lo = new Int32Array(h).fill(w);
  const hi = new Int32Array(h).fill(-1);
  for (let y = 0, k = 0; y < h; y++)
    for (let x = 0; x < w; x++, k++)
      if (word[k] >>> 24 > 200) {
        solid[k] = 1;
        if (hi[y] < 0) lo[y] = x;
        hi[y] = x;
      }
  let top = -1;
  let bottom = -1;
  for (let y = 0; y < h; y++) {
    let x0 = w;
    let x1 = -1;
    for (let yy = Math.max(0, y - r); yy <= Math.min(h - 1, y + r); yy++) {
      if (lo[yy] < x0) x0 = lo[yy];
      if (hi[yy] > x1) x1 = hi[yy];
    }
    if (x1 < 0) continue;
    if (top < 0) top = y;
    bottom = y;
    x0 = Math.max(0, x0 - r);
    x1 = Math.min(w - 1, x1 + r);
    const row = y * w;
    for (let x = x0; x <= x1; x++) {
      const k = row + x;
      if (solid[k] || word[k] >>> 24 > 40) continue;
      let src = -1;
      for (let s = 1; s <= r && src < 0; s++) {
        if (x >= s && solid[k - s]) src = k - s;
        else if (x + s < w && solid[k + s]) src = k + s;
        else if (y >= s && solid[k - s * w]) src = k - s * w;
        else if (y + s < h && solid[k + s * w]) src = k + s * w;
        else if (s > 1 && x > 0 && y > 0 && solid[k - w - 1]) src = k - w - 1;
        else if (s > 1 && x + 1 < w && y + 1 < h && solid[k + w + 1]) src = k + w + 1;
      }
      if (src < 0) continue;
      d[k * 4] = d[src * 4] * strength;
      d[k * 4 + 1] = d[src * 4 + 1] * strength;
      d[k * 4 + 2] = (d[src * 4 + 2] * strength) | 0;
      d[k * 4 + 3] = 235;
    }
  }
  if (top >= 0) ctx.putImageData(img, 0, 0, 0, top, w, bottom - top + 1);
  return c;
}

/** Small deterministic hash for decorative noise. */
export function h2(a: number, b: number, c = 0): number {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b ^ 0xc2b2ae35, 0x27d4eb2f) ^ Math.imul(c, 0x165667b1);
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  h ^= h >>> 12;
  return h >>> 0;
}
