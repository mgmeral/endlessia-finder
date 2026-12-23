/**
 * Ambient props: small animals that wander about, birds in the sky, boats on the water, the tree
 * species library and a handful of street details. Animals are drawn in profile facing +X (lower
 * right); the engine mirrors them when they walk back.
 */
import type { IsoItem } from '../../shared/world/iso/types';
import { FINE, box, h2, hiCanvas, outline, px, shade, type BoxStyle, type C2 } from './raster';
import { cone, cyl, dome, ell, line, poly } from './landmarkProps';

interface AmbientSprite {
  frames: HTMLCanvasElement[];
  fps: number;
  gx: number;
  gy: number;
}

const HMAX = 150;
type Draw = (ctx: C2, gx: number, gy: number, f: number) => void;
function prop(a: number, b: number, draw: Draw, frames = 1, fps = 1): AmbientSprite {
  const gx = 2 * b + 14;
  const gy = HMAX + 6;
  const list: HTMLCanvasElement[] = [];
  for (let f = 0; f < frames; f++) {
    const c = hiCanvas(2 * (a + b) + 28, a + b + HMAX + 12, (ctx) => draw(ctx, gx, gy, f));
    list.push(outline(c, 0.45));
  }
  return { frames: list, fps, gx, gy };
}
type Pt = { x: number; y: number };
const P = (gx: number, gy: number, i: number, j: number, z = 0): Pt => ({ x: gx + 2 * (i - j), y: gy + i + j - z });
const B = (ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, st: BoxStyle | string) => {
  const p = P(gx, gy, i, j, z);
  box(ctx, p.x, p.y, a, b, h, st);
};
/** Paint on the face looking toward +Y (lower-left), i in [i0, i1), z in [z0, z1). */
const onFaceY = (ctx: C2, gx: number, gy: number, i0: number, i1: number, jp: number, z0: number, z1: number, c: string) => {
  for (let i = i0; i < i1 - 1e-6; i += FINE) {
    const q = P(gx, gy, i, jp, z1);
    px(ctx, q.x, q.y, 2 * Math.min(FINE, i1 - i), z1 - z0, c);
  }
};
/** Paint on the face looking toward +X (lower-right), j in [j0, j1), z in [z0, z1). */
const onFaceX = (ctx: C2, gx: number, gy: number, ip: number, j0: number, j1: number, z0: number, z1: number, c: string) => {
  for (let j = j0; j < j1 - 1e-6; j += FINE) {
    const w = 2 * Math.min(FINE, j1 - j);
    const q = P(gx, gy, ip, j, z1);
    px(ctx, q.x - w, q.y, w, z1 - z0, c);
  }
};
/** Screen-space painter relative to an anchor point. */
const sp = (ctx: C2, c: Pt) => (x: number, y: number, w: number, h: number, col: string) => px(ctx, c.x + x, c.y + y, w, h, col);
/** Soft ground shadow (translucent, so the outline pass leaves it alone). */
const shadow = (ctx: C2, x: number, y: number, rx: number, ry: number, a = 0.2) => ell(ctx, x, y, rx, ry, `rgba(0,0,0,${a})`);
const rnd = (s: number, k: number, m: number) => h2(s, k, 77) % m;

const NAMED: Record<string, string> = {
  brown: '#7b4a2a', black: '#2b2b2e', white: '#eeeeea', chestnut: '#9c4a1e', grey: '#8e9197', gray: '#8e9197',
  orange: '#e0843a', ginger: '#e0843a', golden: '#d9a441', gold: '#d9a441', cream: '#e8d8b0', tabby: '#9a7b56',
  red: '#c0392b', blue: '#2e6fbf', green: '#2e8b57', yellow: '#f1c40f', pink: '#e88aa8', purple: '#8e44ad', tan: '#c49a6c',
};
function col(v: unknown, d: string): string {
  if (typeof v !== 'string' || !v) return d;
  if (/^#[0-9a-f]{6}$/i.test(v)) return v;
  return NAMED[v.toLowerCase()] ?? d;
}
const EYE = '#1e272e';

// ---------------------------------------------------------------- animals

function cat(it: IsoItem): AmbientSprite {
  const fur = col(it.p.c, '#e0843a');
  const sit = Boolean(it.p.sit);
  const dk = shade(fur, 0.72);
  const lt = shade(fur, 1.3);
  return prop(6, 6, (ctx, gx, gy, f) => {
    const c = P(gx, gy, 3, 3);
    const s = sp(ctx, c);
    if (sit) {
      shadow(ctx, c.x, c.y, 4, 1.3);
      // tail curled round the paws, the tip flicks
      line(ctx, c.x - 2.5, c.y - 0.5, c.x + 2.5, c.y - 0.5, dk, 1);
      if (f) line(ctx, c.x + 2.5, c.y - 0.5, c.x + 3.5, c.y - 2.5, dk, 1);
      else line(ctx, c.x + 2.5, c.y - 0.5, c.x + 4, c.y - 1, dk, 1);
      ell(ctx, c.x - 0.5, c.y - 3.5, 2.6, 3, fur);
      ell(ctx, c.x - 1.5, c.y - 2.2, 1.8, 1.8, shade(fur, 0.85));
      ell(ctx, c.x + 1, c.y - 4.5, 1.1, 1.8, lt);
      s(0.5, -2.5, 0.5, 2.5, fur);
      s(1.5, -2.5, 0.5, 2.5, lt);
      s(-1.5, -5, 1, 0.5, dk);
      s(-2, -4, 1, 0.5, dk);
      ell(ctx, c.x + 0.8, c.y - 8, 2, 1.7, fur);
      poly(ctx, [[c.x - 1.1, c.y - 8.7], [c.x - 0.7, c.y - 11], [c.x + 0.5, c.y - 9.4]], fur);
      poly(ctx, [[c.x + 1.3, c.y - 9.4], [c.x + 2.4, c.y - 11], [c.x + 2.8, c.y - 8.7]], fur);
      s(-0.5, -10, 0.5, 0.5, '#f8a5c2');
      s(2, -10, 0.5, 0.5, '#f8a5c2');
      s(0, -8.5, 0.5, 0.5, EYE);
      s(1.5, -8.5, 0.5, 0.5, EYE);
      s(1, -7.5, 0.5, 0.5, '#f8a5c2');
      return;
    }
    shadow(ctx, c.x, c.y, 5, 1.3);
    // legs: far pair darker, pairs swap on the step
    const a = f ? 0.5 : -0.5;
    s(-3.5 - a, -2.5, 1, 2.5, dk);
    s(2 + a, -2.5, 1, 2.5, dk);
    s(-3 + a, -2.5, 1, 2.5, fur);
    s(2.5 - a, -2.5, 1, 2.5, fur);
    // tail: raised, tip curls back on the flick frame
    line(ctx, c.x - 4, c.y - 4.5, c.x - 5.5, c.y - 7.5, fur, 1);
    if (f) line(ctx, c.x - 5.5, c.y - 7.5, c.x - 4.5, c.y - 9.5, fur, 1);
    else line(ctx, c.x - 5.5, c.y - 7.5, c.x - 6, c.y - 9.5, fur, 1);
    ell(ctx, c.x - 0.5, c.y - 4.2, 4.2, 1.8, fur);
    px(ctx, c.x - 3.5, c.y - 3, 6.5, 0.5, dk);
    for (const sx of [-2.5, -1, 0.5]) s(sx, -5.8, 0.5, 1.5, dk);
    // head
    ell(ctx, c.x + 4.2, c.y - 6.2, 1.8, 1.6, fur);
    poly(ctx, [[c.x + 2.6, c.y - 7], [c.x + 3, c.y - 9], [c.x + 4, c.y - 7.5]], fur);
    poly(ctx, [[c.x + 4.4, c.y - 7.5], [c.x + 5.2, c.y - 9], [c.x + 5.8, c.y - 6.8]], fur);
    s(3, -8, 0.5, 0.5, '#f8a5c2');
    s(4.5, -6.5, 0.5, 0.5, EYE);
    s(5.5, -5.5, 0.5, 0.5, '#f8a5c2');
    s(4, -5, 1.5, 0.5, lt);
  }, 2, 2);
}

function dog(it: IsoItem): AmbientSprite {
  const v = Number(it.p.v ?? 0) % 3;
  // half length, leg height, body radius, head radius, snout length, leg width
  const T = [
    { L: 4.5, lh: 3, ry: 2, hr: 1.8, sn: 1.5, lw: 1, d: '#d8c8a8' },
    { L: 7, lh: 5.5, ry: 2.8, hr: 2.4, sn: 2.2, lw: 1.5, d: '#d9a441' },
    { L: 6.5, lh: 1.5, ry: 1.8, hr: 1.8, sn: 2, lw: 1, d: '#8b4a22' },
  ][v];
  const fur = col(it.p.c, T.d);
  const dk = shade(fur, 0.7);
  const lt = shade(fur, 1.22);
  return prop(8, 8, (ctx, gx, gy, f) => {
    const c = P(gx, gy, 4, 4);
    const s = sp(ctx, c);
    shadow(ctx, c.x, c.y, T.L + 1.5, 1.6);
    const by = -(T.lh + T.ry);
    const st = f ? 0.5 : -0.5;
    // far legs, then near legs (opposite phase)
    s(-T.L + 1 - st, -T.lh - 1, T.lw, T.lh + 1, dk);
    s(T.L - 2.5 + st, -T.lh - 1, T.lw, T.lh + 1, dk);
    // tail wag
    const tb = { x: c.x - T.L + 0.5, y: c.y + by - T.ry * 0.5 };
    const tl = v === 1 ? 5 : 3.5;
    const tip = f ? { x: tb.x - tl * 0.35, y: tb.y - tl } : { x: tb.x - tl * 0.9, y: tb.y - tl * 0.55 };
    line(ctx, tb.x, tb.y, tip.x, tip.y, v === 1 ? fur : dk, v === 1 ? 1.5 : 1);
    if (v === 1) line(ctx, tb.x - 0.5, tb.y + 0.5, tip.x - 0.5, tip.y + 1, lt, 0.5);
    ell(ctx, c.x, c.y + by, T.L, T.ry, fur);
    px(ctx, c.x - T.L + 1, c.y + by - T.ry + 0.5, T.L * 1.6, 0.5, lt);
    px(ctx, c.x - T.L + 1.5, c.y + by + T.ry - 0.5, T.L * 1.5, 0.5, dk);
    s(-T.L + 1.5 + st, -T.lh - 1, T.lw, T.lh + 1, fur);
    s(T.L - 2 - st, -T.lh - 1, T.lw, T.lh + 1, fur);
    // head + snout
    const hx = c.x + T.L + T.hr * 0.3;
    const hy = c.y + by - T.ry - T.hr * 0.4;
    ell(ctx, hx, hy, T.hr, T.hr * 0.9, fur);
    px(ctx, hx + T.hr * 0.5, hy, T.sn + 0.5, T.hr * 0.8, fur);
    px(ctx, hx + T.hr * 0.5, hy + T.hr * 0.8 - 0.5, T.sn + 0.5, 0.5, dk);
    px(ctx, hx + T.hr * 0.5 + T.sn, hy - 0.5, 1, 1, EYE);
    px(ctx, hx + 0.5, hy - T.hr * 0.4, 0.5, 0.5, EYE);
    if (v === 0) {
      // terrier: pricked ears, wiry beard and brows
      poly(ctx, [[hx - 1.2, hy - 1.2], [hx - 0.8, hy - 3.3], [hx + 0.2, hy - 1.5]], dk);
      px(ctx, hx + 1, hy + 1, T.sn, 1, lt);
      px(ctx, hx + 0.5, hy - 1, 1, 0.5, lt);
      for (const k of [-3, -1.5, 0, 1.5]) s(k, by - T.ry - 0.5, 0.5, 0.5, dk);
    } else {
      // floppy ear hanging behind the eye
      ell(ctx, hx - T.hr * 0.4, hy + 0.4, T.hr * 0.45, T.hr * 0.8, dk);
    }
    if (v === 1) px(ctx, hx + T.hr * 0.3 + T.sn * 0.5, hy + T.hr * 0.8 + 0.5, 1, 1.5, '#e17055');
  }, 2, 4);
}

function pigeon(it: IsoItem): AmbientSprite {
  const body = col(it.p.c, '#8a99ad');
  return prop(3, 3, (ctx, gx, gy, f) => {
    const c = P(gx, gy, 1.5, 1.5);
    const s = sp(ctx, c);
    shadow(ctx, c.x, c.y, 2.5, 0.8);
    s(-0.5, -1, 0.5, 1, '#e17055');
    s(0.5, -1, 0.5, 1, '#e17055');
    s(-3.5, -3, 1.5, 1, '#4b5563');
    ell(ctx, c.x - 0.3, c.y - 2.4, 2.2, 1.4, body);
    s(-2, -3, 2, 0.5, '#5d6b80');
    s(-1.5, -2, 2, 0.5, '#5d6b80');
    const peck = f === 1;
    const hx = peck ? c.x + 2.6 : c.x + 1.8;
    const hy = peck ? c.y - 1.6 : c.y - 4;
    // iridescent neck
    s(1, -3.5, 1, 1, '#3f9a78');
    s(1, -3, 1, 0.5, '#8e5ea2');
    ell(ctx, hx, hy, 1, 0.9, shade(body, 0.85));
    px(ctx, hx + 0.9, hy, 0.5, 0.5, '#3d3d3d');
    px(ctx, hx, hy - 0.5, 0.5, 0.5, '#e67e22');
  }, 2, 3);
}

function seagull(it: IsoItem): AmbientSprite {
  const z = typeof it.p.z === 'number' ? Math.min(120, it.p.z) : 0;
  const W = '#f7f7f4';
  const G = '#a4b0be';
  return prop(6, 6, (ctx, gx, gy, f) => {
    const g = P(gx, gy, 3, 3);
    if (z > 0) {
      shadow(ctx, g.x, g.y, 3, 0.8, 0.12);
      const c = { x: g.x, y: g.y - z };
      // wings: raised V or swept down
      const wy = f ? 1.5 : -4.5;
      for (const sx of [-1, 1]) {
        line(ctx, c.x + sx, c.y - 0.5, c.x + sx * 4, c.y + wy * 0.6 - 0.5, G, 1);
        line(ctx, c.x + sx * 4, c.y + wy * 0.6 - 0.5, c.x + sx * 7.5, c.y + wy, G, 1);
        px(ctx, c.x + sx * 7.5 - (sx < 0 ? 0 : 1), c.y + wy - 0.5, 1, 1, '#2d3436');
      }
      ell(ctx, c.x, c.y, 3, 1.1, W);
      px(ctx, c.x - 3.5, c.y - 0.5, 1, 1, W);
      ell(ctx, c.x + 3, c.y - 0.7, 1.1, 0.9, W);
      px(ctx, c.x + 4, c.y - 0.5, 1.2, 0.5, '#f1c40f');
      px(ctx, c.x + 3.2, c.y - 1, 0.5, 0.5, EYE);
      return;
    }
    const c = g;
    const s = sp(ctx, c);
    shadow(ctx, c.x, c.y, 3.5, 1);
    s(-0.5, -2.5, 0.5, 2.5, '#e1a23a');
    s(1, -2.5, 0.5, 2.5, '#e1a23a');
    ell(ctx, c.x, c.y - 4, 3.5, 1.9, W);
    ell(ctx, c.x - 0.8, c.y - 4.6, 3, 1.2, G);
    s(-5, -5, 2, 1, '#2d3436');
    s(-4.5, -4.5, 0.5, 0.5, '#f7f7f4');
    s(1.5, -7, 1, 2.5, W);
    ell(ctx, c.x + 2.8, c.y - 7, 1.4, 1.2, W);
    s(4, -7, 1.5, 0.5, '#f1c40f');
    s(4.5, -6.5, 0.5, 0.5, '#e74c3c');
    s(3, -7.5, 0.5, 0.5, EYE);
  }, 2, z > 0 ? 4 : 1);
}

function bird(it: IsoItem): AmbientSprite {
  const z = typeof it.p.z === 'number' ? Math.min(130, it.p.z) : 30;
  const c0 = col(it.p.c, '#2d3436');
  return prop(4, 4, (ctx, gx, gy, f) => {
    const c = P(gx, gy, 2, 2, z);
    const wy = f ? 0.5 : -2.5;
    for (const sx of [-1, 1]) line(ctx, c.x + sx * 0.5, c.y, c.x + sx * 3.5, c.y + wy, c0, 0.5);
    px(ctx, c.x - 1, c.y - 0.5, 2.5, 1, c0);
    px(ctx, c.x + 1.5, c.y - 0.5, 0.5, 0.5, c0);
  }, 2, 6);
}

function rabbit(it: IsoItem): AmbientSprite {
  const fur = col(it.p.c, '#a0826d');
  const dk = shade(fur, 0.72);
  return prop(4, 4, (ctx, gx, gy, f) => {
    const c = P(gx, gy, 2, 2);
    const s = sp(ctx, c);
    shadow(ctx, c.x, c.y, 2.8, 0.9);
    if (!f) {
      ell(ctx, c.x - 0.4, c.y - 2.2, 2.3, 2, fur);
      ell(ctx, c.x - 1.2, c.y - 1.5, 1.4, 1.3, dk);
      s(-3, -2.5, 1, 1, '#f5f6fa');
      s(1, -1, 1.5, 1, fur);
      ell(ctx, c.x + 1.8, c.y - 4.6, 1.3, 1.1, fur);
      s(0.5, -8, 0.5, 3, dk);
      s(1.5, -8.5, 0.5, 3.5, fur);
      s(2.5, -5, 0.5, 0.5, EYE);
      s(3, -4, 0.5, 0.5, '#f8a5c2');
    } else {
      // mid hop: stretched, airborne, ears laid back
      s(-4, -2.5, 2, 1, dk);
      ell(ctx, c.x - 0.5, c.y - 3.6, 3, 1.5, fur);
      s(-3.5, -4.5, 1, 1, '#f5f6fa');
      s(1.5, -2.5, 1.5, 0.5, fur);
      ell(ctx, c.x + 2.6, c.y - 4.8, 1.3, 1, fur);
      line(ctx, c.x + 1.5, c.y - 5.5, c.x - 0.5, c.y - 7, dk, 0.5);
      line(ctx, c.x + 2, c.y - 5.5, c.x, c.y - 7.5, fur, 0.5);
      s(3, -5, 0.5, 0.5, EYE);
    }
  }, 2, 3);
}

function horse(it: IsoItem): AmbientSprite {
  const coat = col(it.p.c, '#7b4a2a');
  const dk = shade(coat, 0.72);
  const lt = shade(coat, 1.18);
  const mane = coat === NAMED.white ? '#6b6b6b' : shade(coat, 0.35);
  return prop(14, 8, (ctx, gx, gy, f) => {
    const c = P(gx, gy, 7, 4);
    const s = sp(ctx, c);
    shadow(ctx, c.x + 1, c.y, 11, 2.2);
    // far legs
    s(-6.5, -12, 1.5, 12, dk);
    s(5, -12, 1.5, 12, dk);
    s(-6.5, -1, 1.5, 1, '#2d2016');
    s(5, -1, 1.5, 1, '#2d2016');
    // tail
    line(ctx, c.x - 8, c.y - 17, c.x - 10, c.y - 12, mane, 1.5);
    line(ctx, c.x - 10, c.y - 12, c.x - 9.5, c.y - 7, mane, 1);
    // body
    ell(ctx, c.x - 0.5, c.y - 15.5, 8.5, 4, coat);
    ell(ctx, c.x - 5.5, c.y - 15.5, 3.5, 3.6, shade(coat, 0.9));
    px(ctx, c.x - 6, c.y - 19, 11, 0.5, lt);
    px(ctx, c.x - 5, c.y - 12, 9, 0.5, dk);
    // near legs with hooves
    s(-5, -13, 1.5, 13, coat);
    s(6, -13, 1.5, 13, coat);
    s(-5, -1, 1.5, 1, '#2d2016');
    s(6, -1, 1.5, 1, '#2d2016');
    if (!f) {
      // grazing: neck down to the grass
      poly(ctx, [[c.x + 4, c.y - 19], [c.x + 8, c.y - 17], [c.x + 12, c.y - 6], [c.x + 9.5, c.y - 5.5], [c.x + 4, c.y - 13]], coat);
      line(ctx, c.x + 4, c.y - 19.5, c.x + 8, c.y - 17.5, mane, 1.2);
      line(ctx, c.x + 8, c.y - 17.5, c.x + 11.5, c.y - 7.5, mane, 1);
      poly(ctx, [[c.x + 9.5, c.y - 7], [c.x + 12.5, c.y - 7], [c.x + 14, c.y - 1.5], [c.x + 12, c.y - 1]], coat);
      px(ctx, c.x + 12, c.y - 2, 2, 1, dk);
      px(ctx, c.x + 11.5, c.y - 5.5, 0.5, 0.5, EYE);
      px(ctx, c.x + 10, c.y - 8, 1, 1.5, coat);
    } else {
      // head up, looking ahead
      poly(ctx, [[c.x + 4, c.y - 18], [c.x + 7.5, c.y - 15], [c.x + 10.5, c.y - 23], [c.x + 8, c.y - 26]], coat);
      line(ctx, c.x + 4.5, c.y - 19, c.x + 8, c.y - 26, mane, 1.2);
      poly(ctx, [[c.x + 8, c.y - 26.5], [c.x + 11, c.y - 25], [c.x + 14.5, c.y - 21.5], [c.x + 13.5, c.y - 20], [c.x + 10, c.y - 21.5]], coat);
      px(ctx, c.x + 13, c.y - 21.5, 1.5, 1, dk);
      px(ctx, c.x + 10.5, c.y - 24.5, 0.5, 0.5, EYE);
      poly(ctx, [[c.x + 8.5, c.y - 26.5], [c.x + 9, c.y - 28.5], [c.x + 9.8, c.y - 26.2]], coat);
    }
  }, 2, 1);
}

// ---------------------------------------------------------------- boats

function ferry(it: IsoItem): AmbientSprite {
  const fun = col(it.p.c, '#1f1f22');
  const HULL = '#f4f3ee';
  const BAND = '#1f2a36';
  const WIN = '#2c3e50';
  const hw = (i: number) => {
    if (i < 4) return 3 + 3.5 * Math.sqrt(Math.max(0, 1 - ((4 - i) / 4.5) ** 2));
    if (i > 34) return Math.max(0.5, 6.5 * (1 - ((i - 34) / 10) ** 1.7));
    return 6.5;
  };
  return prop(44, 16, (ctx, gx, gy, f) => {
    // wake behind the stern and ripples along the side
    const foam = 'rgba(255,255,255,0.75)';
    for (let k = 0; k < 9; k++) {
      const t = (k + f * 0.5) % 9;
      const q = P(gx, gy, -t * 1.2, 8 - 1 - t * 0.6 + (k % 2) * (1 + t * 1.2), 0);
      px(ctx, q.x - 1.5, q.y - 0.5, 3, 1, foam);
    }
    for (let i = 4 + f; i < 40; i += 4) { const q = P(gx, gy, i, 8 + hw(i) + 0.5, 0); px(ctx, q.x - 1, q.y, 2.5, 0.5, foam); }
    // hull: dark lower band, white sheer
    for (let i = 0; i < 44; i += FINE) {
      const w = hw(i);
      B(ctx, gx, gy, i, 8 - w, 0, FINE, 2 * w, 2.5, { top: BAND, left: BAND, right: shade(BAND, 1.25), edge: false });
    }
    for (let i = 0; i < 44; i += FINE) {
      const w = hw(i);
      B(ctx, gx, gy, i, 8 - w, 2.5, FINE, 2 * w, 4.5, { top: '#b9b2a2', left: shade(HULL, 0.86), right: HULL, edge: false });
    }
    for (let i = 0; i < 44; i += FINE) {
      const w = hw(i);
      const q = P(gx, gy, i, 8 + w, 7);
      px(ctx, q.x, q.y, 1, 0.5, '#ffffff');
      const r = P(gx, gy, i, 8 + w, 3.5);
      px(ctx, r.x, r.y, 1, 0.5, BAND);
      const wl = P(gx, gy, i, 8 + w, 0.5);
      px(ctx, wl.x, wl.y, 1, 0.5, 'rgba(70,130,180,0.55)');
    }
    // lower saloon
    B(ctx, gx, gy, 5, 3, 7, 30, 10, 7, { top: '#dcdcd6', left: shade(HULL, 0.84), right: HULL });
    for (let i = 6; i < 34; i += 1.5) onFaceY(ctx, gx, gy, i, i + 1, 13, 9, 12, WIN);
    for (let j = 4; j < 12; j += 1.5) onFaceX(ctx, gx, gy, 35, j, j + 1, 9, 12, WIN);
    // upper saloon and roof
    B(ctx, gx, gy, 8, 4, 14, 24, 8, 6, { top: '#dcdcd6', left: shade(HULL, 0.84), right: HULL });
    for (let i = 9; i < 31; i += 1.5) onFaceY(ctx, gx, gy, i, i + 1, 12, 15.5, 18, WIN);
    onFaceY(ctx, gx, gy, 8, 32, 12, 14, 14.5, '#c0392b');
    B(ctx, gx, gy, 7.5, 3.5, 20, 25, 9, 1, { top: '#ecf0f1', left: '#aab2b5', right: '#c8d0d3' });
    // wheelhouse at the bow end
    B(ctx, gx, gy, 27, 5, 21, 5, 6, 5, { top: '#ecf0f1', left: shade(HULL, 0.84), right: HULL });
    onFaceX(ctx, gx, gy, 32, 5.5, 10.5, 23, 25, WIN);
    onFaceY(ctx, gx, gy, 27.5, 31.5, 11, 23, 25, WIN);
    B(ctx, gx, gy, 26.5, 4.5, 26, 6, 7, 0.5, '#d0d5d8');
    // funnel with its band, smoke drifting aft
    const fc = P(gx, gy, 18, 8, 21);
    const band = fun === '#1f1f22' ? '#f5f6fa' : '#1f1f22';
    cyl(ctx, fc.x, fc.y, 2.5, 6, fun, null);
    cyl(ctx, fc.x, fc.y - 6, 2.5, 1.5, band, null);
    cyl(ctx, fc.x, fc.y - 7.5, 2.5, 3, fun, '#111');
    for (let k = 0; k < 3; k++) {
      const t = k * 3 + f * 1.5;
      ell(ctx, fc.x - 2 - t * 1.6, fc.y - 13 - t * 0.9, 1.5 + k * 0.6, 1 + k * 0.4, `rgba(120,120,125,${0.55 - k * 0.12})`);
    }
    // stern flag
    const fl = P(gx, gy, 1.5, 8, 7);
    px(ctx, fl.x, fl.y - 9, 0.5, 9, '#7f8c8d');
    px(ctx, fl.x - 3, fl.y - 9 + (f ? 0.5 : 0), 3, 2, '#e30a17');
    px(ctx, fl.x - 2, fl.y - 8.5 + (f ? 0.5 : 0), 0.5, 1, '#ffffff');
    // passengers on the open aft decks
    const folk = ['#c0392b', '#2980b9', '#27ae60', '#8e44ad', '#f39c12', '#34495e'];
    const spots: [number, number, number][] = [[2, 6, 7], [3, 10, 7], [1.5, 8.5, 7], [4, 7.5, 7], [6, 5, 14], [7, 9, 14], [6.5, 11, 14], [33, 8, 14], [36, 6, 7], [37, 9.5, 7]];
    spots.sort((p, q) => p[0] + p[1] - q[0] - q[1]);
    spots.forEach(([i, j, z], k) => {
      const q = P(gx, gy, i, j, z);
      px(ctx, q.x - 0.5, q.y - 2.5, 1, 2.5, folk[k % folk.length]);
      px(ctx, q.x - 0.5, q.y - 3.5, 1, 1, k % 3 ? '#f1c27d' : '#c68642');
    });
  }, 2, 2);
}

function fishingBoat(it: IsoItem): AmbientSprite {
  const hull = col(it.p.c, '#2e86de');
  const wood = '#8b5e3c';
  const hw = (i: number) => (i > 11 ? Math.max(0.4, 3 * (1 - ((i - 11) / 7) ** 1.5)) : i < 1.5 ? 2.4 + i * 0.4 : 3);
  return prop(18, 8, (ctx, gx0, gy0, f) => {
    const gx = gx0;
    const gy = gy0 - (f ? 0.5 : 0);
    const r0 = P(gx0, gy0, -1, 7, 0);
    px(ctx, r0.x - 1, r0.y, 3, 0.5, 'rgba(255,255,255,0.6)');
    for (let i = 0; i < 18; i += FINE) {
      const w = hw(i);
      B(ctx, gx, gy, i, 4 - w, 0, FINE, 2 * w, 4, { top: shade(wood, 0.7), left: shade(hull, 0.82), right: hull, edge: false });
    }
    for (let i = 0; i < 18; i += FINE) {
      const w = hw(i);
      const a = P(gx, gy, i, 4 + w, 4);
      const b = P(gx, gy, i, 4 - w, 4);
      px(ctx, a.x, a.y, 1, 0.5, '#f5f6fa');
      px(ctx, b.x, b.y, 1, 0.5, shade(wood, 1.2));
      const l = P(gx, gy, i, 4 + w, 1.5);
      px(ctx, l.x, l.y, 1, 0.5, '#f5f6fa');
      const wl = P(gx, gy, i, 4 + w, 0.5);
      px(ctx, wl.x, wl.y, 1, 0.5, 'rgba(40,90,140,0.5)');
    }
    // thwarts
    for (const ti of [4, 9]) B(ctx, gx, gy, ti, 1.2, 3, 1, 5.6, 0.5, wood);
    // lantern on a pole at the stern
    const lp = P(gx, gy, 1, 4, 4);
    px(ctx, lp.x, lp.y - 10, 0.5, 10, '#5d4037');
    px(ctx, lp.x - 1, lp.y - 13, 2.5, 3, '#2d3436');
    px(ctx, lp.x - 0.5, lp.y - 12.5, 1.5, 2, f ? '#ffe082' : '#ffd54f');
    // fisherman on the thwart
    const m = P(gx, gy, 5, 4, 3.5);
    px(ctx, m.x - 1.5, m.y - 6, 3, 4, '#e67e22');
    px(ctx, m.x - 1.5, m.y - 2, 3.5, 1.5, '#34495e');
    px(ctx, m.x - 1, m.y - 8.5, 2, 2.5, '#f1c27d');
    px(ctx, m.x - 1.5, m.y - 9.5, 3, 1, '#2c3e50');
    px(ctx, m.x + 0.5, m.y - 7.5, 0.5, 0.5, EYE);
    px(ctx, m.x + 1, m.y - 5, 2, 1, '#e67e22');
    // net pile with floats
    const n = P(gx, gy, 12, 4, 3.5);
    ell(ctx, n.x, n.y - 1.2, 3, 1.5, '#4d6b50');
    for (let k = 0; k < 6; k++) px(ctx, n.x - 2.5 + k, n.y - 1.5 - (k % 2) * 0.5, 0.5, 0.5, '#2f4632');
    px(ctx, n.x - 1.5, n.y - 2.5, 1, 1, '#f39c12');
    px(ctx, n.x + 1.5, n.y - 2, 1, 1, '#f39c12');
    // rod over the side and the line to the water
    const h = { x: m.x + 2.5, y: m.y - 5 };
    const tip = P(gx, gy, 6, 12, 13);
    line(ctx, h.x, h.y, tip.x, tip.y, '#3d2b1f', 0.5);
    const end = P(gx0, gy0, 6, 12 + (f ? 0.3 : 0), 0);
    line(ctx, tip.x, tip.y, end.x, end.y - (f ? 0.5 : 0), 'rgba(230,230,230,0.8)', 0.5);
    px(ctx, end.x - 0.5, end.y - (f ? 1 : 0.5), 1, 1, '#e74c3c');
  }, 2, 2);
}

// ---------------------------------------------------------------- trees

type Pal = [string, string, string, string];
/** A leafy clump: dark base, lit upper right, speckle and a ragged rim. */
function foliage(ctx: C2, cx: number, cy: number, rx: number, ry: number, pal: Pal, seed: number) {
  ell(ctx, cx, cy, rx, ry, pal[0]);
  ell(ctx, cx + rx * 0.12, cy - ry * 0.14, rx * 0.8, ry * 0.76, pal[1]);
  ell(ctx, cx + rx * 0.32, cy - ry * 0.36, rx * 0.42, ry * 0.38, pal[2]);
  const n = Math.round(rx * ry * 0.5);
  for (let k = 0; k < n; k++) {
    const hv = h2(seed, k, 3);
    const a = ((hv % 360) * Math.PI) / 180;
    const r = ((hv >>> 9) % 100) / 100;
    const dx = Math.cos(a) * rx * r;
    const dy = Math.sin(a) * ry * r;
    const lit = dx / rx - dy / ry;
    const c = lit > 0.5 ? pal[3] : lit > -0.2 ? pal[2] : pal[0];
    px(ctx, cx + dx, cy + dy, 1, (hv >>> 20) % 2 ? 1 : 0.5, c);
  }
  const m = Math.round((rx + ry) * 1.6);
  for (let k = 0; k < m; k++) {
    const hv = h2(seed, k, 9);
    const a = (k / m) * Math.PI * 2 + ((hv % 10) - 5) * 0.03;
    const r = 0.92 + ((hv >>> 8) % 14) / 100;
    const dx = Math.cos(a) * rx * r;
    const dy = Math.sin(a) * ry * r;
    px(ctx, cx + dx - 0.5, cy + dy - 0.5, 1.5, 1, dx - dy * 2 > 0 ? pal[1] : pal[0]);
  }
}
type Clump = [number, number, number, number];
function crown(ctx: C2, c: Pt, clumps: Clump[], pal: Pal, seed: number, k = 1) {
  [...clumps].sort((a, b) => a[1] - b[1]).forEach(([dx, dy, rx, ry], n) => foliage(ctx, c.x + dx * k, c.y + dy * k, rx * k, ry * k, pal, seed + n * 31));
}
/** Straight trunk, shaded left, lit right edge, flared roots. */
function trunk(ctx: C2, c: Pt, w: number, h: number, bark: string) {
  px(ctx, c.x - w / 2 - 0.5, c.y - 1.5, w + 1, 1.5, shade(bark, 0.85));
  px(ctx, c.x - w / 2, c.y - h, w / 2, h, shade(bark, 0.75));
  px(ctx, c.x, c.y - h, w / 2, h, bark);
  px(ctx, c.x + w / 2 - 0.5, c.y - h, 0.5, h, shade(bark, 1.15));
}
/** Thick polyline limb with a darker left edge. */
function limb(ctx: C2, pts: [number, number][], w: number, bark: string) {
  for (let k = 0; k + 1 < pts.length; k++) {
    const [x0, y0] = pts[k];
    const [x1, y1] = pts[k + 1];
    line(ctx, x0 - w / 2, y0, x1 - w / 2, y1, shade(bark, 0.72), w);
    line(ctx, x0 - w / 2 + w * 0.45, y0, x1 - w / 2 + w * 0.45, y1, bark, Math.max(0.5, w * 0.55));
  }
}
/** Recursive bare branches for winter. */
function branches(ctx: C2, x: number, y: number, ang: number, len: number, w: number, d: number, seed: number, bark: string) {
  const ex = x + Math.cos(ang) * len;
  const ey = y - Math.sin(ang) * len;
  line(ctx, x - w / 2, y, ex - w / 2, ey, bark, w);
  if (d <= 0) return;
  const sp1 = 0.35 + (rnd(seed, d, 30) / 100);
  const sp2 = 0.3 + (rnd(seed, d + 7, 30) / 100);
  const nw = Math.max(0.5, w * 0.68);
  branches(ctx, ex, ey, ang + sp1, len * 0.74, nw, d - 1, seed * 3 + 1, bark);
  branches(ctx, ex, ey, ang - sp2, len * 0.72, nw, d - 1, seed * 3 + 2, bark);
}
function bareCrown(ctx: C2, top: Pt, len: number, w: number, seed: number, bark: string, spread = 1) {
  for (const a of [Math.PI / 2 + 0.75 * spread, Math.PI / 2, Math.PI / 2 - 0.75 * spread]) branches(ctx, top.x, top.y, a, len, w, 4, seed + Math.round(a * 10), bark);
}

const AUTUMN: Pal[] = [
  ['#7a3410', '#b8541b', '#de7d2c', '#f6b04a'],
  ['#6e1a1a', '#a12a20', '#cf4a2e', '#ef7a52'],
  ['#7d5f10', '#b8901b', '#e3bc3a', '#f7e27a'],
];
const DECIDUOUS = new Set(['oak', 'plane', 'broadleaf', 'willow', 'birch', 'sakura']);

function tree(it: IsoItem): AmbientSprite {
  const sp0 = String(it.p.species ?? 'broadleaf');
  const v = Number(it.p.v ?? 0) | 0;
  const season = String(it.p.season ?? '');
  const snow = Boolean(it.p.snow);
  const k = 0.88 + (v % 5) * 0.06;
  const seed = 1000 + v * 17 + sp0.length * 131;
  const decid = DECIDUOUS.has(sp0);
  const bare = decid && season === 'winter';
  const fall = decid && season === 'autumn';
  const autumnPal = (d: number) => AUTUMN[(v + d) % 3];
  return prop(10, 10, (ctx, gx, gy) => {
    const c = P(gx, gy, 5, 5);
    const leaves = (pal: Pal, n = 10, spread = 9) => {
      for (let q = 0; q < n; q++) {
        const hv = h2(seed, q, 5);
        px(ctx, c.x + (hv % (spread * 2)) - spread, c.y - 2 + ((hv >>> 8) % 6) - 1, 1, 0.5, pal[1 + ((hv >>> 14) % 3)]);
      }
    };
    switch (sp0) {
      case 'pine': {
        shadow(ctx, c.x + 2, c.y, 14 * k, 4 * k);
        const bark = '#7a5a44';
        limb(ctx, [[c.x, c.y], [c.x + 1, c.y - 16 * k], [c.x - 1, c.y - 30 * k]], 2.5, bark);
        limb(ctx, [[c.x - 1, c.y - 30 * k], [c.x - 8 * k, c.y - 38 * k]], 1.5, bark);
        limb(ctx, [[c.x - 1, c.y - 30 * k], [c.x + 7 * k, c.y - 39 * k]], 1.5, bark);
        crown(ctx, { x: c.x, y: c.y }, [[-10, -41, 9, 4], [9, -42, 10, 4.5], [0, -46, 12, 4.5], [-4, -38, 8, 3], [5, -38, 7, 3], [-14, -38, 5, 2.5], [14, -39, 5, 2.5]], ['#24452b', '#2f5e36', '#3f7a43', '#5c9a52'], seed, k);
        break;
      }
      case 'spruce': {
        shadow(ctx, c.x + 1, c.y, 9 * k, 3 * k);
        trunk(ctx, c, 2.5, 8, '#4a3426');
        const H = 72 * k;
        const tiers = 7;
        for (let t = 0; t < tiers; t++) {
          const yb = c.y - 5 - t * (H - 12) / tiers;
          const w = 11 * k * (1 - t / (tiers + 1.2));
          const th = (H - 8) / tiers + 7;
          poly(ctx, [[c.x - w, yb], [c.x, yb - th], [c.x + w, yb]], '#14301f');
          poly(ctx, [[c.x, yb - th], [c.x + w, yb], [c.x + 0.5, yb]], '#1f4a31');
          poly(ctx, [[c.x + 0.5, yb - th * 0.7], [c.x + w * 0.6, yb - th * 0.15], [c.x + 1.5, yb - th * 0.2]], '#2a5e3e');
          for (let q = -w; q < w; q += 2) px(ctx, c.x + q, yb - 0.5 + (Math.abs(q) % 4 === 0 ? 0.5 : 0), 1, 1, q < 0 ? '#102718' : '#1f4a31');
          if (snow) {
            line(ctx, c.x - w * 0.85, yb - 1, c.x - w * 0.2, yb - th * 0.75, '#f4f8fb', 1);
            line(ctx, c.x + w * 0.2, yb - th * 0.75, c.x + w * 0.85, yb - 1, '#ffffff', 1);
          }
        }
        if (snow) px(ctx, c.x - 0.5, c.y - 5 - H + 4, 1.5, 1.5, '#ffffff');
        break;
      }
      case 'cypress': {
        shadow(ctx, c.x + 1, c.y, 6, 2);
        trunk(ctx, c, 2, 4, '#4a3426');
        const H = 78 * k;
        const W = 5.5 * k;
        for (let y = 0; y < H; y += FINE) {
          const t = y / H;
          const w = W * Math.min(1, (t + 0.06) * 5) * Math.pow(1 - t, 0.85) + ((h2(seed, y * 2) % 3) - 1) * 0.5;
          if (w <= 0.2) continue;
          px(ctx, c.x - w, c.y - 3 - y, w, FINE, '#142b1d');
          px(ctx, c.x, c.y - 3 - y, w, FINE, '#1d3d29');
          px(ctx, c.x + w * 0.2, c.y - 3 - y, w * 0.45, FINE, (Math.floor(y) % 5) < 2 ? '#2b5639' : '#1d3d29');
        }
        break;
      }
      case 'cedar': {
        shadow(ctx, c.x + 2, c.y, 16 * k, 5 * k);
        trunk(ctx, c, 3.5, 52 * k, '#5a4031');
        const pal: Pal = ['#1f3f3f', '#2d5a57', '#3f7672', '#6a9c94'];
        // wide, flat, slightly lopsided shelves of foliage
        const tiers: [number, number, number][] = [[-17, 25, -2], [-29, 21, 3], [-40, 15, -2], [-49, 9, 1], [-55, 4, 0]];
        tiers.forEach(([y, w, o], t) => {
          line(ctx, c.x - w * k * 0.75 + o, c.y + y * k + 1, c.x + w * k * 0.75 + o, c.y + y * k + 0.5, '#4a3426', 1);
          crown(ctx, c, [[o - w * 0.55, y + 0.5, w * 0.48, 2.6], [o + w * 0.55, y, w * 0.48, 2.6], [o, y - 1, w * 0.62, 3]], pal, seed + t * 97, k);
        });
        break;
      }
      case 'olive': {
        shadow(ctx, c.x + 1, c.y, 12 * k, 3.5 * k);
        const bark = '#6b5d4f';
        limb(ctx, [[c.x - 1, c.y], [c.x - 3, c.y - 6], [c.x - 1, c.y - 12], [c.x - 5, c.y - 19 * k]], 3, bark);
        limb(ctx, [[c.x + 1, c.y], [c.x + 3, c.y - 7], [c.x + 2, c.y - 12], [c.x + 6, c.y - 18 * k]], 2.5, bark);
        px(ctx, c.x - 2, c.y - 9, 1, 2, '#3e342b');
        crown(ctx, c, [[-9, -23, 8, 5.5], [8, -24, 9, 5.5], [0, -29, 10, 6], [-4, -19, 6, 3.5], [5, -19, 6, 3.5]], ['#4f5b3c', '#6f7d55', '#93a07a', '#c3ccaa'], seed, k);
        for (let q = 0; q < 6; q++) { const hv = h2(seed, q, 8); px(ctx, c.x + (hv % 18) - 9, c.y - 20 * k - ((hv >>> 6) % 10), 0.5, 0.5, '#2d2a3a'); }
        break;
      }
      case 'palm': {
        shadow(ctx, c.x + 6, c.y, 10 * k, 3 * k);
        const H = 64 * k;
        const lean = (v % 2 ? -1 : 1) * 7 * k;
        let top: Pt = c;
        for (let y = 0; y < H; y += FINE) {
          const t = y / H;
          const x = c.x + lean * t * t;
          const w = 3.4 - t * 1.2;
          px(ctx, x - w / 2, c.y - y, w / 2, FINE, '#7d6146');
          px(ctx, x, c.y - y, w / 2, FINE, '#a0805c');
          if (Math.floor(y * 2) % 6 === 0) px(ctx, x - w / 2, c.y - y, w, FINE, '#5e4733');
          top = { x, y: c.y - y };
        }
        for (const [dx, dy] of [[-1.5, 1.5], [1, 2], [0, 3]]) ell(ctx, top.x + dx, top.y + dy, 1.2, 1.1, '#6d4c2f');
        const fronds = [2.9, 2.3, 1.6, 0.9, 0.3, 3.5, -0.2];
        fronds.forEach((a, n) => {
          const L = (15 + (n % 3) * 2) * k;
          let px0 = top.x;
          let py0 = top.y;
          for (let s = 1; s <= 10; s++) {
            const t = s / 10;
            const x = top.x + Math.cos(a) * L * t;
            const y = top.y - Math.sin(a) * L * t * 0.6 - 5 * t + 11 * t * t;
            line(ctx, px0, py0, x, y, n % 2 ? '#2e6b2e' : '#3f8a3a', 1);
            if (s > 1) {
              px(ctx, x - 0.5, y + 0.5, 0.5, 1.5 + t * 1.5, n % 2 ? '#24572a' : '#2e6b2e');
              px(ctx, x + 0.5, y + 0.5, 0.5, 1 + t, '#5aa84a');
            }
            px0 = x;
            py0 = y;
          }
        });
        break;
      }
      case 'willow': {
        shadow(ctx, c.x + 1, c.y, 17 * k, 5 * k);
        const bark = '#5d4a3a';
        limb(ctx, [[c.x, c.y], [c.x - 1, c.y - 12], [c.x + 1, c.y - 24 * k]], 4, bark);
        if (bare) {
          bareCrown(ctx, { x: c.x + 0.5, y: c.y - 24 * k }, 9 * k, 1.5, seed, bark, 1.1);
          for (let x = -16; x <= 16; x += 2.5) line(ctx, c.x + x * k, c.y - 36 * k + Math.abs(x) * 0.6, c.x + x * k * 1.1, c.y - 6 - (h2(seed, x * 2) % 6), '#a08a4a', 0.5);
          break;
        }
        const pal: Pal = fall ? AUTUMN[2] : ['#4d6b22', '#6b8e23', '#8fb339', '#b5d65c'];
        foliage(ctx, c.x, c.y - 36 * k, 15 * k, 8 * k, pal, seed);
        for (let x = -18; x <= 18; x += 1) {
          const y0 = c.y - 36 * k + Math.sqrt(Math.max(0, 1 - (x / 18) ** 2)) * -6 * k + 2;
          const len = (c.y - 3 - (h2(seed, x + 40) % 7)) - y0;
          const sway = ((h2(seed, x + 90) % 3) - 1) * 0.5;
          const cc = pal[(x + 40) % 3 === 0 ? 0 : (x + 40) % 3 === 1 ? 1 : 2];
          for (let t = 0; t < len; t += FINE) px(ctx, c.x + x * k * (1 + (t / len) * 0.12) + sway * (t / len), y0 + t, 0.5 + ((x + 40) % 2) * 0.5, FINE, cc);
        }
        if (fall) leaves(pal, 10, 14);
        break;
      }
      case 'birch': {
        shadow(ctx, c.x + 1, c.y, 10 * k, 3 * k);
        const W = '#ece9e2';
        const drawTrunk = (x0: number, lean: number, h: number, w: number, s: number) => {
          for (let y = 0; y < h; y += FINE) {
            const x = x0 + lean * (y / h);
            px(ctx, x - w / 2, c.y - y, w / 2, FINE, '#cfcac0');
            px(ctx, x, c.y - y, w / 2, FINE, W);
            const hv = h2(s, Math.floor(y));
            if (hv % 4 === 0 && (y * 2) % 2 === 0) px(ctx, x - w / 2 + (hv >>> 4) % 2 * 0.5, c.y - y, w * 0.6, FINE, '#2d2d2d');
          }
        };
        drawTrunk(c.x, 1, 50 * k, 2.5, seed);
        drawTrunk(c.x - 1, -6 * k, 40 * k, 1.5, seed + 5);
        if (bare) {
          bareCrown(ctx, { x: c.x + 1, y: c.y - 50 * k }, 7 * k, 1, seed, '#5a4a40', 0.8);
          break;
        }
        const pal: Pal = fall ? AUTUMN[2] : ['#5d8a2e', '#7bab3c', '#9cc853', '#c8e27a'];
        line(ctx, c.x + 1, c.y - 30 * k, c.x + 8 * k, c.y - 40 * k, '#5a4a40', 0.5);
        line(ctx, c.x - 3 * k, c.y - 28 * k, c.x - 10 * k, c.y - 36 * k, '#5a4a40', 0.5);
        crown(ctx, c, [[-8, -38, 4.5, 4], [8, -42, 5, 4], [1, -50, 5.5, 4.5], [-4, -46, 4, 3.5], [5, -33, 4, 3.5], [-9, -30, 3.5, 3], [3, -56, 3.5, 3]], pal, seed, k);
        if (fall) leaves(pal, 8, 8);
        break;
      }
      default: {
        // round-crowned deciduous: oak, plane, broadleaf, sakura
        const cfg = {
          oak: { tw: 5, th: 16, bark: '#5b4636', pal: ['#2a4a1f', '#3a6b2a', '#4f8a36', '#78ad4c'] as Pal, au: 0,
            cl: [[-12, -30, 10, 8], [11, -31, 10, 8], [0, -40, 13, 10], [-7, -43, 9, 7], [8, -44, 9, 7], [0, -28, 11, 7], [-2, -50, 8, 5]] as Clump[] },
          plane: { tw: 5, th: 30, bark: '#b8b09a', pal: ['#3d6b2a', '#548a35', '#6ea844', '#9cc95e'] as Pal, au: 2,
            cl: [[-15, -47, 10, 7], [15, -48, 10, 7], [0, -57, 14, 9], [-8, -63, 9, 6], [9, -64, 9, 6], [0, -45, 12, 7], [-21, -42, 6, 4], [21, -43, 6, 4], [1, -71, 7, 4]] as Clump[] },
          sakura: { tw: 3.5, th: 14, bark: '#3b2a2a', pal: ['#c46a90', '#e899b8', '#f7c6d9', '#fff0f5'] as Pal, au: 1,
            cl: [[-12, -27, 9, 6], [11, -29, 9, 6], [0, -35, 11, 7], [-6, -40, 7, 5], [7, -41, 7, 5], [-1, -26, 8, 5], [-17, -24, 5, 3.5], [17, -25, 5, 3.5]] as Clump[] },
          broadleaf: { tw: 3, th: 18, bark: '#6b4a32', pal: ['#1e5631', '#2e7d32', '#43a047', '#7cc362'] as Pal, au: v,
            cl: [[-8, -33, 9, 8], [8, -34, 9, 8], [0, -42, 11, 9], [0, -30, 9, 6]] as Clump[] },
        }[sp0 === 'oak' || sp0 === 'plane' || sp0 === 'sakura' ? sp0 : 'broadleaf'];
        const top = { x: c.x, y: c.y - cfg.th * k };
        shadow(ctx, c.x + 2, c.y, (sp0 === 'plane' ? 20 : 15) * k, 5 * k);
        if (sp0 === 'oak') {
          limb(ctx, [[c.x - 1, c.y], [c.x - 1, c.y - 10], [c.x - 7 * k, c.y - 22 * k]], 3, cfg.bark);
          limb(ctx, [[c.x + 1, c.y - 8], [c.x + 3, c.y - 14], [c.x + 8 * k, c.y - 24 * k]], 2.5, cfg.bark);
        }
        trunk(ctx, c, cfg.tw, cfg.th * k + (bare ? 0 : 4), cfg.bark);
        if (sp0 === 'oak') px(ctx, c.x - 1, c.y - 9, 1.5, 2, '#3a2c22');
        if (sp0 === 'plane') {
          for (let q = 0; q < 14; q++) {
            const hv = h2(seed, q, 2);
            px(ctx, c.x - cfg.tw / 2 + (hv % 4) * 0.5 + 0.5, c.y - 3 - ((hv >>> 4) % Math.floor(cfg.th * k - 4)), 1.5, 1 + ((hv >>> 12) % 2), ['#8e8a72', '#d8d3bd', '#7d8a6a'][q % 3]);
          }
        }
        if (sp0 === 'plane' && !bare) {
          limb(ctx, [[c.x - 1, top.y + 4], [c.x - 12 * k, top.y - 8 * k]], 2, cfg.bark);
          limb(ctx, [[c.x + 1, top.y + 4], [c.x + 12 * k, top.y - 9 * k]], 2, cfg.bark);
        }
        if (sp0 === 'sakura') {
          limb(ctx, [[c.x, top.y + 2], [c.x - 9 * k, top.y - 10 * k]], 1.5, cfg.bark);
          limb(ctx, [[c.x, top.y + 2], [c.x + 9 * k, top.y - 12 * k]], 1.5, cfg.bark);
        }
        if (bare) {
          bareCrown(ctx, top, (sp0 === 'plane' ? 12 : 9) * k, sp0 === 'oak' ? 2 : 1.5, seed, shade(cfg.bark, sp0 === 'plane' ? 0.7 : 1), sp0 === 'oak' ? 1.2 : 1);
          break;
        }
        const pal = fall ? autumnPal(cfg.au) : cfg.pal;
        crown(ctx, c, cfg.cl, pal, seed, k);
        if (sp0 === 'sakura') {
          // a few branch tips peeking out, and petals on the grass
          line(ctx, c.x - 3 * k, c.y - 24 * k, c.x - 7 * k, c.y - 29 * k, cfg.bark, 0.5);
          line(ctx, c.x + 4 * k, c.y - 25 * k, c.x + 9 * k, c.y - 28 * k, cfg.bark, 0.5);
          if (!fall) leaves(pal, 14, 12);
        }
        if (fall) leaves(pal, 12, 12);
      }
    }
  });
}

// ---------------------------------------------------------------- street details

function stoneLantern(): AmbientSprite {
  const G = '#9a9a92';
  return prop(4, 4, (ctx, gx, gy) => {
    const st = { top: shade(G, 1.08), left: shade(G, 0.72), right: shade(G, 0.88) };
    B(ctx, gx, gy, 0.5, 0.5, 0, 3, 3, 2, st);
    const c = P(gx, gy, 2, 2, 2);
    cyl(ctx, c.x, c.y, 1.3, 6, G);
    B(ctx, gx, gy, 0.25, 0.25, 8, 3.5, 3.5, 1.5, st);
    B(ctx, gx, gy, 0.75, 0.75, 9.5, 2.5, 2.5, 4, st);
    onFaceY(ctx, gx, gy, 1.25, 2.75, 3.25, 10.5, 12.5, '#f6d365');
    onFaceX(ctx, gx, gy, 3.25, 1.25, 2.75, 10.5, 12.5, '#ffe7a0');
    B(ctx, gx, gy, -0.25, -0.25, 13.5, 4.5, 4.5, 1, { top: shade(G, 0.95), left: shade(G, 0.62), right: shade(G, 0.78) });
    const r = P(gx, gy, 2, 2, 14.5);
    cone(ctx, r.x, r.y, 6.5, 3.5, shade(G, 0.92));
    ell(ctx, r.x, r.y - 4, 1, 0.8, G);
    px(ctx, r.x - 0.5, r.y - 6, 1, 1.5, shade(G, 1.1));
    px(ctx, r.x - 4, r.y + 1, 1, 0.5, '#6b8e4e');
    px(ctx, c.x - 2, c.y + 1, 1, 0.5, '#6b8e4e');
  });
}

function phoneBox(): AmbientSprite {
  const R = '#c8102e';
  const st = { top: shade(R, 1.1), left: shade(R, 0.72), right: shade(R, 0.88) };
  return prop(5, 5, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0, 0, 0, 5, 5, 1.5, '#9aa0a3');
    B(ctx, gx, gy, 0.25, 0.25, 1.5, 4.5, 4.5, 22, st);
    // glazing: 3 x 8 panes per face behind red bars
    const gl = (axis: 'x' | 'y') => {
      const paint = axis === 'y'
        ? (a: number, b: number, z0: number, z1: number, cc: string) => onFaceY(ctx, gx, gy, a, b, 4.75, z0, z1, cc)
        : (a: number, b: number, z0: number, z1: number, cc: string) => onFaceX(ctx, gx, gy, 4.75, a, b, z0, z1, cc);
      paint(1, 4, 4, 18.5, axis === 'y' ? '#9fb8c4' : '#c6dde6');
      for (const b of [2, 3]) paint(b - 0.125, b + 0.125, 4, 18.5, axis === 'y' ? shade(R, 0.72) : shade(R, 0.88));
      for (let z = 5.75; z < 18; z += 1.75) paint(1, 4, z, z + 0.5, axis === 'y' ? shade(R, 0.72) : shade(R, 0.88));
      paint(1, 4, 19.5, 21, '#f2eee0');
      for (let q = 1.375; q < 3.8; q += 0.375) paint(q, q + 0.125, 20, 20.5, '#555');
      paint(3.5, 3.75, 10, 12, '#d9d9d9');
    };
    gl('y');
    gl('x');
    B(ctx, gx, gy, 0, 0, 23.5, 5, 5, 1.5, st);
    const r = P(gx, gy, 2.5, 2.5, 25);
    dome(ctx, r.x, r.y, 9, 4, R);
    // the little crown on each face
    const cy = P(gx, gy, 2.5, 5, 24.5);
    px(ctx, cy.x - 0.5, cy.y - 1, 1.5, 1, '#e8c547');
    const cx = P(gx, gy, 5, 2.5, 24.5);
    px(ctx, cx.x - 1, cx.y - 1, 1.5, 1, '#e8c547');
  });
}

function bicycle(it: IsoItem): AmbientSprite {
  const fc = col(it.p.c, '#2e86de');
  return prop(10, 4, (ctx, gx, gy) => {
    const j = 2;
    const rz = 4.6;
    const at = (i: number, z: number) => P(gx, gy, i, j, z);
    shadow(ctx, at(5, 0).x, at(5, 0).y, 10, 1.5, 0.15);
    const wheel = (ci: number) => {
      const h = at(ci, rz);
      for (let s = 0; s < 6; s++) {
        const a = (s / 6) * Math.PI * 2;
        line(ctx, h.x, h.y, h.x + 2 * 2.1 * Math.cos(a), h.y + 2.1 * Math.cos(a) - rz * 0.95 * Math.sin(a), '#b2bec3', 0.5);
      }
      for (let s = 0; s < 96; s++) {
        const a = (s / 96) * Math.PI * 2;
        const i = 2.2 * Math.cos(a);
        const zz = rz * Math.sin(a);
        px(ctx, h.x + 2 * i - 0.25, h.y + i - zz - 0.25, 0.5, 0.5, '#2d3436');
      }
      px(ctx, h.x - 0.5, h.y - 0.5, 1, 1, '#636e72');
    };
    wheel(1.5);
    const L = (a: Pt, b: Pt, w = 1, cc = fc) => line(ctx, a.x - w / 2, a.y - w / 2, b.x - w / 2, b.y - w / 2, cc, w);
    const rh = at(1.5, rz), fh = at(8.5, rz), bb = at(4.4, rz - 1), seat = at(3.6, rz + 6), head = at(7.6, rz + 6.5);
    L(rh, bb);
    L(rh, seat);
    L(bb, seat);
    L(seat, head);
    L(bb, head);
    wheel(8.5);
    L(head, fh, 1, shade(fc, 0.8));
    // saddle, bars, crank and kickstand
    const sa = at(3.4, rz + 7);
    px(ctx, sa.x - 1.5, sa.y - 0.5, 3, 1, '#1e272e');
    const h1 = P(gx, gy, 7.4, 0.8, rz + 8), h2b = P(gx, gy, 7.4, 3.2, rz + 8);
    line(ctx, h1.x, h1.y, h2b.x, h2b.y, '#2d3436', 0.5);
    L(head, at(7.4, rz + 8), 0.5, '#2d3436');
    px(ctx, bb.x - 1, bb.y - 1, 2, 2, '#636e72');
    line(ctx, bb.x, bb.y, bb.x + 1.5, bb.y + 2, '#2d3436', 0.5);
    line(ctx, rh.x + 1, rh.y, rh.x + 2.5, rh.y + 4.5, '#636e72', 0.5);
  });
}

function tulipBed(): AmbientSprite {
  const cols = ['#e74c3c', '#f1c40f', '#f78fb3', '#8e44ad', '#f5f6fa', '#e67e22'];
  return prop(20, 8, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0, 0, 0, 20, 8, 3.5, { top: '#5d4037', left: '#8d6e63', right: '#a1887f' });
    const fl: [number, number][] = [];
    for (let j = 1.3; j < 7.5; j += 1.6) for (let i = 1 + ((j * 10) % 2 ? 0.7 : 0); i < 19.5; i += 1.4) fl.push([i, j]);
    fl.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
    fl.forEach(([i, j], n) => {
      const b = P(gx, gy, i, j, 3.5);
      const cc = cols[h2(n, Math.round(i * 10), Math.round(j * 10)) % cols.length];
      px(ctx, b.x, b.y - 3.5, 0.5, 3.5, '#2e7d32');
      px(ctx, b.x - 1, b.y - 2, 1, 1.5, '#43a047');
      px(ctx, b.x - 0.5, b.y - 5.5, 1.5, 2, cc);
      px(ctx, b.x - 0.5, b.y - 6, 0.5, 0.5, cc);
      px(ctx, b.x + 0.5, b.y - 6, 0.5, 0.5, cc);
      px(ctx, b.x - 0.5, b.y - 4.5, 0.5, 1, shade(cc, 0.78));
      px(ctx, b.x + 0.5, b.y - 5.5, 0.5, 0.5, shade(cc, 1.3));
    });
  });
}

export function ambientSprite(it: IsoItem): AmbientSprite | null {
  switch (it.kind) {
    case 'cat': return cat(it);
    case 'dog': return dog(it);
    case 'pigeon': return pigeon(it);
    case 'seagull': return seagull(it);
    case 'bird': return bird(it);
    case 'rabbit': return rabbit(it);
    case 'horse': return horse(it);
    case 'ferry': return ferry(it);
    case 'fishingBoat': return fishingBoat(it);
    case 'tree': return tree(it);
    case 'stoneLantern': return stoneLantern();
    case 'phoneBox': return phoneBox();
    case 'bicycle': return bicycle(it);
    case 'tulipBed': return tulipBed();
    default: return null;
  }
}
