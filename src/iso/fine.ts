/**
 * Fine-grid drawing helpers: paint on the two visible faces of a box, and true iso-projected domes
 * and drums. Round surfaces are solved per fine pixel and lit in a few flat tones, so they keep the
 * pixel-art look while following the real curve.
 */
import { FINE, px, shade, type C2 } from './raster';

type Paint = (u: number, z: number) => string | null;

/** Paint the face toward +Y (plane j): u runs along X, z up from the floor. */
export function paintY(ctx: C2, gx: number, gy: number, j: number, i0: number, i1: number, z0: number, z1: number, fn: Paint) {
  for (let u = i0; u < i1; u += FINE / 2)
    for (let z = z0; z < z1; z += FINE) {
      const c = fn(u, z);
      if (c) px(ctx, gx + 2 * (u - j), gy + u + j - z - FINE, FINE, FINE, c);
    }
}
/** Paint the face toward +X (plane i): u runs along Y, z up from the floor. */
export function paintX(ctx: C2, gx: number, gy: number, i: number, j0: number, j1: number, z0: number, z1: number, fn: Paint) {
  for (let u = j0; u < j1; u += FINE / 2)
    for (let z = z0; z < z1; z += FINE) {
      const c = fn(u, z);
      if (c) px(ctx, gx + 2 * (i - u) - FINE, gy + i + u - z - FINE, FINE, FINE, c);
    }
}

/** Is (u, z) inside a round-headed opening centred on cu? w = half width (steps), zs = spring line. */
export const inArch = (u: number, z: number, cu: number, w: number, zb: number, zs: number) =>
  z >= zb && Math.abs(u - cu) < w && (z < zs || ((u - cu) / w) ** 2 + ((z - zs) / (w * 2.2)) ** 2 < 1);

/** px of height that look as long as one step along the floor. */
const Z_PER_STEP = 2.45;
const TONES = [0.58, 0.7, 0.82, 0.93, 1.04, 1.16, 1.3];
/** Flat tone for a surface normal: light falls from above and from the right (+X). */
function tone(ni: number, nj: number, nz: number): number {
  const len = Math.hypot(ni, nj, nz) || 1;
  const l = (0.56 * ni - 0.05 * nj + 0.82 * nz) / len;
  return TONES[Math.max(0, Math.min(TONES.length - 1, Math.floor((l + 0.35) * 5.2)))];
}

interface DomeOpts {
  /** Number of ribs all the way round. */
  ribs?: number;
  /** Keep only part of the dome, e.g. a half dome leaning on a wall. */
  keep?: (di: number, dj: number) => boolean;
}
/** Dome on a circle of radius r (steps) at (ci, cj, z0), h px high. */
export function dome3(ctx: C2, gx: number, gy: number, ci: number, cj: number, z0: number, r: number, h: number, c: string, o: DomeOpts = {}) {
  const cx = 2 * (ci - cj);
  const cy = ci + cj - z0;
  const rx = Math.ceil(2 * Math.SQRT2 * r);
  const A = 2 / (r * r) + 4 / (h * h);
  for (let y = Math.floor(cy - h - 1.5 * r); y <= cy + 1.5 * r; y += FINE)
    for (let x = cx - rx; x <= cx + rx; x += FINE) {
      // the view ray runs along (1, 1, 2): walk it to the surface point nearest the viewer
      const D = (x + FINE / 2) / 2;
      const e = D - (ci - cj);
      const k = 2 * ci - D - (y + FINE / 2) - z0;
      const Bq = (-2 * e) / (r * r) + (4 * k) / (h * h);
      const disc = Bq * Bq - 4 * A * ((e * e) / (r * r) + (k * k) / (h * h) - 1);
      if (disc < 0) continue;
      const di = (-Bq + Math.sqrt(disc)) / (2 * A);
      const dj = di - e;
      const z = 2 * di + k;
      if (z < 0 || (o.keep && !o.keep(di, dj))) continue;
      const hz = h / Z_PER_STEP;
      let f = tone(di / (r * r), dj / (r * r), z / Z_PER_STEP / (hz * hz));
      if (o.ribs && z < h * 0.93) {
        const a = ((Math.atan2(dj, di) / (2 * Math.PI)) * o.ribs + o.ribs) % 1;
        const w = 0.13 + 0.12 * (z / h);
        if (a < w) f *= 0.84;
        else if (a > 1 - w) f *= 1.07;
      }
      px(ctx, gx + x, gy + y, FINE, FINE, shade(c, f));
    }
}

/** Upright drum of radius r (steps), h px high. `fn` may recolour a point by azimuth (0..1) and height. */
export function drum3(ctx: C2, gx: number, gy: number, ci: number, cj: number, z0: number, r: number, h: number, c: string, fn?: (az: number, z: number) => string | null, keep?: DomeOpts['keep'], top?: string) {
  const cx = gx + 2 * (ci - cj);
  const cy = gy + ci + cj - z0;
  const rx = 2 * Math.SQRT2 * r;
  for (let x = -rx; x < rx; x += FINE) {
    const t = Math.min(1, Math.max(-1, (x + FINE / 2) / rx));
    const diff = Math.SQRT2 * r * t;
    const sum = Math.SQRT2 * r * Math.sqrt(1 - t * t);
    if (top && !keep) px(ctx, cx + x, cy - sum - h, FINE, 2 * sum, top);
    const di = (sum + diff) / 2;
    const dj = (sum - diff) / 2;
    if (keep && !keep(di, dj)) continue;
    const f = tone(di, dj, r * 0.45);
    if (!fn) {
      px(ctx, cx + x, cy + sum - h, FINE, h, shade(c, f));
      continue;
    }
    const az = (Math.atan2(dj, di) / (2 * Math.PI) + 1) % 1;
    for (let z = 0; z < h; z += FINE) px(ctx, cx + x, cy + sum - z - FINE, FINE, FINE, shade(fn(az, z) ?? c, f));
  }
}
