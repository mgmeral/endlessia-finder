export type Ctx2D = CanvasRenderingContext2D;

const shadeCache = new Map<string, string>();

/** Multiply a #rrggbb colour (f<1 darker, f>1 lighter). */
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

function rect(ctx: Ctx2D, x: number, y: number, w: number, h: number, c: string) {
  if (w <= 0 || h <= 0) return;
  ctx.fillStyle = c;
  ctx.fillRect(x, y, w, h);
}

/** Pen with a local origin; ly is negative upwards from a feet line. */
export function pen(ctx: Ctx2D, ox: number, oy: number) {
  return (lx: number, ly: number, w: number, h: number, c: string) => rect(ctx, ox + lx, oy + ly, w, h, c);
}

/** Small integer hash for decorative noise (deterministic, not for world logic). */
export function h2(a: number, b: number, c = 0): number {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b ^ 0xc2b2ae35, 0x27d4eb2f) ^ Math.imul(c, 0x165667b1);
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  h ^= h >>> 12;
  return h >>> 0;
}

type SkyKind = 'day' | 'dusk' | 'night';
/** Windows show the viewer's own time of day. */
export function skyNow(): SkyKind {
  const hr = new Date().getHours();
  if (hr >= 20 || hr < 6) return 'night';
  if (hr >= 18 || hr < 7) return 'dusk';
  return 'day';
}
