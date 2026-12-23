/** The rest of the office row: special desks, seating, tables, kitchen corner, machines and playthings. */
import type { IsoItem } from '../../shared/world/iso/types';
import { FINE, h2, px, shade, type BoxStyle, type C2 } from './raster';
import { drum3, paintX, paintY } from './fine';
import { mug, screen } from './officeProps';
import { B, P, ball, cup, cushion, far, front, grain, mat, pick, rig, rod, steam, top, type Draw, type Params, type Sprite } from './furniture-kit';

const prop = rig(72, 6);
type Paint = (u: number, z: number) => string | null;

/** Keyboard lying on a desk: a tray with separate keys. */
function keyboard(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, w: number, body: string, key: string) {
  B(ctx, gx, gy, i, j, z, w, 3, 0.75, { top: body, left: shade(body, 0.7), right: shade(body, 0.85), edge: false });
  top(ctx, gx, gy, i + 0.3, j + 0.3, z + 0.75, w - 0.6, 2.4, (u, v) => ((u * 2) % 1.5 < 1 && v % 0.8 < 0.55 ? (v > 1.7 && u > 1.6 && u < w - 2.6 ? shade(key, 1.2) : key) : null));
}
/** Four square legs with a lit edge. */
function legs(ctx: C2, gx: number, gy: number, a: number, b: number, h: number, c: string, w = 1, inset = 0.75) {
  for (const [i, j] of [[inset, inset], [a - inset - w, inset], [inset, b - inset - w], [a - inset - w, b - inset - w]]) B(ctx, gx, gy, i, j, 0, w, w, h, mat(c, 1.2));
}

// ---------------------------------------------------------------- desks

/** Seventies lab desk: oak pedestals, a beige terminal with a curved tube, drives, floppies. */
export function retroDesk(p: Params): Sprite {
  const v = Number(p.v ?? 0);
  const a = Number(p.w ?? 24);
  const wood = '#8f6238';
  const beige = '#dcd3b6';
  const glow = p.amber ? '#ffb52e' : '#4dff88';
  const dim = p.amber ? '#a8701a' : '#1fa653';
  const base: Draw = (ctx, gx, gy) => {
    top(ctx, gx, gy, 1, 2, 0, a - 2, 9.5, () => '#2c1e18');
    B(ctx, gx, gy, 7, 2.5, 3, a - 14, 0.5, 9, shade(wood, 0.5));
    for (const i of [0.75, a - 7.25]) {
      B(ctx, gx, gy, i, 2, 0.5, 6.5, 9, 11.5, mat(wood));
      paintY(ctx, gx, gy, 11, i, i + 6.5, 0.5, 12, (u, z) => {
        const s = (z - 1) % 3.6;
        const x = u - i;
        if (z < 1 || s < 0.5 || x < 0.4 || x > 6.1) return shade(wood, 0.46);
        if (s > 1.5 && s < 2.4 && Math.abs(x - 3.2) < 0.9) return '#d9ae52';
        return shade(wood, h2(Math.floor(z * 2), Math.floor(x / 2), v) % 5 === 0 ? 0.66 : 0.76);
      });
    }
    B(ctx, gx, gy, 0, 1, 12, a, 11, 2, mat(wood, 1.16));
    const g = grain(shade(wood, 1.14), v, 2.75);
    top(ctx, gx, gy, 0.5, 1.5, 14, a - 1, 10, g);
    // terminal: drive box, then the case with its deep bezel and vents
    B(ctx, gx, gy, 6, 2, 14, 13, 7.5, 3, mat(beige));
    paintY(ctx, gx, gy, 9.5, 6, 19, 14, 17, (u, z) => (z > 15 && z < 16.2 && ((u > 7 && u < 11) || (u > 12 && u < 16)) ? (z > 15.4 && z < 15.8 ? '#14161a' : '#5b5648') : u > 17 && u < 17.8 && z > 15 && z < 16 ? '#ff5b45' : null));
    B(ctx, gx, gy, 6.75, 2, 17, 11.5, 6.5, 11, { top: shade(beige, 1.18), left: shade(beige, 0.8), right: shade(beige, 0.95) });
    paintX(ctx, gx, gy, 18.25, 2.5, 7, 19, 26, (_, z) => (z % 1.5 < 0.5 ? shade(beige, 0.7) : null));
    top(ctx, gx, gy, 9, 2.8, 28, 7, 2.5, (u) => (u % 1 < 0.4 ? shade(beige, 0.75) : null));
    keyboard(ctx, gx, gy, 7.5, 9.3, 14, 8, shade(beige, 0.92), '#6a6353');
    // a fan-fold listing, two floppies, a coffee
    B(ctx, gx, gy, 1, 6, 14, 4, 5, 1, { top: '#f3f1e2', left: '#cfcbb6', right: '#dedac6' });
    top(ctx, gx, gy, 1, 6, 15, 4, 5, (u, w) => (u < 0.35 || u > 3.65 ? (w % 0.7 < 0.35 ? '#b7b29c' : null) : w % 1.4 < 0.7 ? '#cfe3cf' : (u * 3 + Math.floor(w * 2)) % 3 < 1.4 && w % 0.7 < 0.3 ? '#8a8672' : null));
    for (const [k, w] of [[0, 0], [0.9, 0.8]]) top(ctx, gx, gy, a - 4.2 + k * 0.4, 4 + w * 1.6, 14 + k * 0.5, 2.6, 2.6, (u, t) => (Math.hypot(u - 1.3, t - 1.3) < 0.45 ? '#8d979d' : t < 0.8 && u > 0.4 && u < 2.2 ? '#f0e6c8' : '#23262b'));
    mug(ctx, gx, gy, a - 2.6, 9.8, 14, pick(['#b5483f', '#e9e2cf', '#3b75a8'], v), 0);
  };
  return prop(a, 12, (ctx, gx, gy, f) => {
    paintY(ctx, gx, gy, 8.5, 7.25, 17.75, 18, 27.4, (uu, z) => {
      const u = uu - 7.25;
      const x = (u - 5.25) / 4.6;
      const y = (z - 22.8) / 3.9;
      if (x ** 4 + y ** 4 > 1) return x ** 4 + y ** 4 < 1.7 ? '#4d483b' : null;
      const row = Math.floor((26.4 - z) / 1.5);
      const ink = (26.4 - z) % 1.5 < 0.9;
      const len = 2 + (h2(row, v, 2) % 6);
      if (u - 0.9 < len && ink && u > 1.1 && row < 5 && h2(Math.floor(u * 2.4), row, v) % 5) return h2(Math.floor(u * 2), row, f) % 9 === 0 ? '#eafff0' : row === 4 ? glow : dim;
      if (row === 4 && ink && f && u > len + 1.2 && u < len + 1.9) return glow; // cursor
      if (x + y > 1.05 && x + y < 1.25) return p.amber ? '#5d431a' : '#285c3c'; // glare on the tube
      return p.amber ? '#241703' : '#06200f';
    });
  }, { frames: 2, fps: 1.5, base });
}

/** Sit-stand desk at standing height: two telescopic legs, a controller, monitor, laptop side by side. */
export function standDesk(p: Params): Sprite {
  const v = Number(p.v ?? 0);
  const col = String(p.dark ? '#2b2e38' : p.c ?? '#d9c3a1');
  const a = Number(p.w ?? (Number(p.monitors) === 3 ? 32 : 24));
  const H = 18;
  const steel = '#59636a';
  return prop(a, 12, (ctx, gx, gy, f) => {
    for (const i of [2.5, a - 4]) {
      B(ctx, gx, gy, i - 0.3, 1.5, 0, 2.1, 10, 1, mat(steel));
      B(ctx, gx, gy, i, 5, 1, 1.5, 2, 10, mat(shade(steel, 0.85)));
      B(ctx, gx, gy, i + 0.25, 5.25, 11, 1, 1.5, H - 11, mat('#a9b4ba'));
    }
    B(ctx, gx, gy, 2.5, 5.5, H - 2, a - 5, 1.2, 1.5, mat(steel));
    B(ctx, gx, gy, 0, 1, H, a, 11, 1.5, mat(col));
    const z = H + 1.5;
    if (!p.dark) top(ctx, gx, gy, 0.5, 1.5, z, a - 1, 10, (u, w) => (h2(Math.floor(w * 2), Math.floor(u / 4), v) % 6 === 0 ? shade(col, 0.96) : null));
    paintY(ctx, gx, gy, 12, 0, a, H + 1, H + 1.5, () => shade(col, 1.14));
    B(ctx, gx, gy, a - 5, 11.4, H - 1, 3, 0.7, 1, '#2b3035'); // height buttons
    paintY(ctx, gx, gy, 12.1, a - 5, a - 2, H - 1, H, (u) => (u % 1 < 0.4 ? '#7fe3c0' : null));
    const mons = Number(p.monitors ?? 1);
    if (mons >= 3) [1, 11, 21].forEach((m, n) => screen(ctx, gx, gy, m, 2, z, 10, v + n, !!p.dark, f));
    else if (mons === 2) [a / 2 - 10.5, a / 2 + 0.5].forEach((m, n) => screen(ctx, gx, gy, m, 2, z, 10, v + n, !!p.dark, f));
    else screen(ctx, gx, gy, a / 2 - 6, 2, z, 12, v, !!p.dark, f);
    top(ctx, gx, gy, a / 2 - 6, 6.2, z, 12, 4.8, () => pick(['#3b4252', '#54606e', '#6b4f5b', '#3f5c58'], v));
    keyboard(ctx, gx, gy, a / 2 - 4.5, 7, z, 7, '#c2cace', '#f4f6f7');
    ball(ctx, P(gx, gy, a / 2 + 4.3, 8.4, z).x, P(gx, gy, a / 2 + 4.3, 8.4, z).y - 0.5, 1.6, 1, '#e9edef');
    mug(ctx, gx, gy, 2.6, 9.4, z, pick(['#e17055', '#0984e3', '#f5f6fa', '#00b894'], v), f);
    if (v % 2) {
      top(ctx, gx, gy, a - 5, 5, z, 3, 3.6, (u, w) => (w > 0.7 && w % 0.9 < 0.3 && u > 0.4 && u < 2.5 ? '#9aa5ab' : '#fbfaf5'));
    } else {
      drum3(ctx, gx, gy, a - 3, 4, z, 1.1, 3, '#e9e4d8', undefined, undefined, '#4a3426');
      for (let k = 0; k < 7; k++) {
        const q = P(gx, gy, a - 3, 4, z + 3);
        rod(ctx, q, { x: q.x + (k - 3) * 1.3, y: q.y - 4 + Math.abs(k - 3) * 0.7 }, 1, k % 2 ? '#2f9e5a' : '#5cc47e');
      }
    }
  }, { frames: 2, fps: 1.5 });
}

/** Call-centre cubicle: tweed panels in aluminium rails, pinned notes, a phone and a customer screen. */
export function cubicle(p: Params): Sprite {
  const v = Number(p.v ?? 0);
  const a = 22;
  const panel = String(p.panel ?? '#5d7a9b');
  const col = String(p.c ?? '#d9c3a1');
  const alu = '#c3ccd1';
  const tweed = (f: number, len: number, H: number): Paint => (u, z) => {
    if (z < 1.5) return '#3a4248';
    if (z > H - 1 || u < 0.4 || u > len - 0.4) return shade(alu, f * 1.1);
    if (Math.abs(z - 13) < 0.4) return shade(panel, f * 0.75);
    return shade(panel, f * (h2(Math.floor(u * 4), Math.floor(z * 2), 5) % 3 === 0 ? 0.9 : h2(Math.floor(u * 4), Math.floor(z * 2), 6) % 5 === 0 ? 1.1 : 1));
  };
  return prop(a, 12, (ctx, gx, gy, f) => {
    B(ctx, gx, gy, 0, 0, 0, a, 1.5, 26, { top: shade(alu, 1.1), left: shade(panel, 0.8), right: shade(alu, 0.9) });
    paintY(ctx, gx, gy, 1.5, 0, a, 0, 26, tweed(0.86, a, 26));
    paintY(ctx, gx, gy, 1.55, 14.5, 21, 15, 24.5, (u, z) => {
      // month sheet, two notes, a photo
      if (u < 17.4 && z > 17) return z > 23 ? '#d9534f' : (u * 2) % 1 < 0.55 && z % 1.5 < 0.8 ? '#aeb8be' : '#fbfaf5';
      if (u > 18 && u < 20.4 && z > 20.5 && z < 24) return z < 21.5 ? '#eadb7a' : z % 1 < 0.4 && u < 20 ? '#b9a13c' : '#ffe66d';
      if (u > 18.4 && u < 20.6 && z > 16 && z < 19.4) return z > 17 && far(u, z, 19.5, 18) < 1.2 ? '#e8b48e' : '#9fd3e8';
      return null;
    });
    B(ctx, gx, gy, 0, 1.5, 0, 1.5, 10.5, 22, { top: shade(alu, 1.1), left: shade(alu, 0.8), right: shade(panel, 0.95) });
    paintX(ctx, gx, gy, 1.5, 1.5, 12, 0, 22, (u, z) => tweed(1, 10.5, 22)(u - 1.5, z));
    // laminate top on a side pedestal and a leg
    B(ctx, gx, gy, a - 6.5, 3, 0.5, 5.5, 8, 11.5, mat('#c8d0d4'));
    paintY(ctx, gx, gy, 11, a - 6.5, a - 1, 0.5, 12, (u, z) => ((z - 0.5) % 3.8 < 0.5 ? '#7d878d' : (z - 0.5) % 3.8 > 2 && (z - 0.5) % 3.8 < 2.7 && Math.abs(u - a + 3.75) < 1 ? '#5a646b' : null));
    B(ctx, gx, gy, 2, 10, 0, 1, 1, 12, mat('#5a646b'));
    B(ctx, gx, gy, 1.5, 1.5, 12, a - 1.5, 10.5, 1.5, mat(col));
    const z = 13.5;
    screen(ctx, gx, gy, 5.5, 2, z, 11, -1, false, f);
    keyboard(ctx, gx, gy, 6.5, 7.4, z, 7, '#c2cace', '#f4f6f7');
    // desk phone with its handset and keypad
    B(ctx, gx, gy, 16.5, 7, z, 3.6, 3.4, 1, mat('#333a40', 1.25));
    top(ctx, gx, gy, 18, 7.4, z + 1, 1.8, 2.6, (u, w) => (w < 0.8 ? '#8fd6b4' : (u * 2) % 1 < 0.6 && w % 0.6 < 0.35 ? '#dfe6e9' : null));
    B(ctx, gx, gy, 16.6, 7, z + 1, 1, 3.4, 1, mat('#23282c', 1.4));
    B(ctx, gx, gy, 2.6, 7, z, 3, 3.4, 0.75, { top: '#fbfaf5', left: '#c9ced1', right: '#dfe3e5' });
    if (v % 3 === 0) mug(ctx, gx, gy, 4, 5, z, pick(['#e17055', '#0984e3', '#00b894'], v), f);
  }, { frames: 2, fps: 1.5 });
}

// ---------------------------------------------------------------- seating

/** High-backed executive chair in buttoned leather on a polished five-star base. */
export function ceoChair(p: Params): Sprite {
  const col = '#4a2c1e';
  const near = Number(p.facing ?? 1) === 3;
  return prop(7, 7, (ctx, gx, gy) => {
    const c = P(gx, gy, 3.5, 3.5, 1.5);
    for (let k = 0; k < 5; k++) {
      const an = (k / 5) * Math.PI * 2 + 0.5;
      const e = { x: c.x + Math.cos(an) * 6.5, y: c.y + Math.sin(an) * 3.2 };
      rod(ctx, c, e, 1, '#c3a05a');
      px(ctx, e.x - 1, e.y, 2, 1.5, '#23282d');
    }
    px(ctx, c.x - 0.5, c.y - 5, 1.5, 5, '#9aa5ab');
    const back = (j: number) => {
      cushion(ctx, gx, gy, 0.25, j, 9, 6.5, 1.5, 19, col);
      paintY(ctx, gx, gy, j + 1.5, 0.75, 6.25, 10, 27, (u, z) => {
        const row = Math.floor(z / 3.2);
        const x = (u + (row % 2) * 0.9) % 1.8;
        return Math.abs(x - 0.9) < 0.2 && z % 3.2 < 0.6 ? '#24130b' : Math.abs(Math.abs(x - 0.9) - (z % 3.2) * 0.28) < 0.13 ? shade(col, 0.66) : null;
      });
    };
    if (!near) back(0);
    cushion(ctx, gx, gy, 0.25, 0.75, 6, 6.5, 6, 3.5, shade(col, 1.08));
    for (const i of [-0.1, 6.1]) {
      B(ctx, gx, gy, i, 4.4, 8, 0.9, 0.9, 4, '#c3a05a');
      cushion(ctx, gx, gy, i - 0.1, 1.2, 12, 1.1, 4.6, 1.75, col);
    }
    if (near) back(5.5);
  });
}

/** Three-part sofa outline shared by both directions: plinth, back, arms, seat cushions, pillows. */
export function sofa(p: Params): Sprite {
  const col = String(p.c ?? '#40739e');
  return prop(26, 9, (ctx, gx, gy) => {
    for (const [i, j] of [[1, 1], [24, 1], [1, 7.5], [24, 7.5]]) B(ctx, gx, gy, i, j, 0, 1, 1, 1.5, '#5c3a21');
    B(ctx, gx, gy, 0.25, 0.25, 1.5, 25.5, 8.5, 3.5, mat(shade(col, 0.88)));
    cushion(ctx, gx, gy, 0, 0, 5, 26, 2.5, 11, shade(col, 0.95));
    cushion(ctx, gx, gy, 3, 2, 8, 10, 1.75, 7, shade(col, 1.06));
    cushion(ctx, gx, gy, 13, 2, 8, 10, 1.75, 7, shade(col, 1.06));
    cushion(ctx, gx, gy, 0, 0.5, 1.5, 3, 8.5, 9.5, col);
    cushion(ctx, gx, gy, 3, 3, 5, 10, 6, 3.5, shade(col, 1.1));
    cushion(ctx, gx, gy, 13, 3, 5, 10, 6, 3.5, shade(col, 1.1));
    cushion(ctx, gx, gy, 23, 0.5, 1.5, 3, 8.5, 9.5, col);
    // two scatter pillows propped against the back
    for (const [i, c] of [[4, '#f0c15c'], [18, '#f2ead8']] as const) {
      B(ctx, gx, gy, i, 3.5, 8.5, 4, 1.2, 5, { top: shade(c, 1.1), left: shade(c, 0.86), right: shade(c, 0.96), edge: false });
      paintY(ctx, gx, gy, 4.7, i, i + 4, 8.5, 13.5, (u, z) => (Math.min(u - i, i + 4 - u) < 0.25 || z < 9 ? shade(c, 0.66) : Math.abs((u - i) % 1.3 - 0.65) < 0.14 ? shade(c, 0.76) : null));
    }
  });
}

/** Beanbag: a slumped sack, higher at the back, with a seat hollow, creases and a carrying loop. */
export function beanbag(p: Params): Sprite {
  const col = String(p.c ?? '#e84393');
  return prop(10, 10, (ctx, gx, gy) => {
    const c = P(gx, gy, 5, 5, 0);
    // one soft body: outline as wide as the footprint, crown shifted to the back
    for (let y = -15.5; y < 5.4; y += FINE) {
      const t = (y + 15.5) / 20.9;
      const w = 13 * Math.sqrt(Math.max(0, 1 - ((t - 0.72) / (t < 0.72 ? 0.72 : 0.29)) ** 2)) * (t < 0.5 ? 0.86 + t * 0.28 : 1);
      for (let x = -w; x < w; x += FINE) {
        const nx = x / (w + 0.01);
        const hx = x / 8.4;
        const hy = (y + 3.4) / 2.9;
        const dip = hx * hx + hy * hy;
        let l = 0.95 + nx * 0.2 - Math.abs(nx) ** 4 * 0.24 - Math.max(0, t - 0.72) * 1.5 + (t < 0.25 ? 0.2 : 0);
        if (dip < 1) l = 0.8 + hy * 0.24 + nx * 0.06; // the hollow
        else if (dip < 1.35 && hy > 0) l += 0.16; // its plump front lip
        const seam = Math.abs(nx - 0.34 - Math.sin(t * 5) * 0.05) < 0.03 && t > 0.62;
        const crease = t > 0.6 && t < 0.86 && Math.abs(Math.abs(nx) - 0.62 - (t - 0.6) * 0.7) < 0.03;
        px(ctx, c.x + x, c.y + y, FINE, FINE, shade(col, seam || crease ? 0.62 : [0.55, 0.68, 0.8, 0.92, 1.04, 1.16, 1.3][Math.max(0, Math.min(6, Math.floor((l - 0.48) * 8.5)))]));
      }
    }
    px(ctx, c.x - 1.5, c.y - 16.5, 3, 1, shade(col, 0.6));
    px(ctx, c.x - 0.5, c.y - 15.5, 1, 1, '#f5f6fa');
  });
}

// ---------------------------------------------------------------- tables

export function coffeeTable(): Sprite {
  const wood = '#94664a';
  return prop(14, 7, (ctx, gx, gy) => {
    top(ctx, gx, gy, 0.5, 0.5, 0, 13, 6, () => 'rgba(20,16,20,0.3)');
    legs(ctx, gx, gy, 14, 7, 6, shade(wood, 0.7));
    B(ctx, gx, gy, 1.2, 1.2, 2, 11.6, 4.6, 0.75, mat(shade(wood, 0.8)));
    B(ctx, gx, gy, 6, 1.6, 2.75, 4, 3.4, 1, { top: '#c8553d', left: '#e8e2d2', right: '#d6cfbc' });
    B(ctx, gx, gy, 0, 0, 6, 14, 7, 1.5, mat(wood, 1.14));
    top(ctx, gx, gy, 0.4, 0.4, 7.5, 13.2, 6.2, grain(shade(wood, 1.12), 3, 2.1));
    // magazines fanned out, a cup, a little bowl
    B(ctx, gx, gy, 7.6, 1.6, 7.5, 3.6, 2.8, 0.5, { top: '#3b75a8', left: '#e9e4d6', right: '#d8d2c0' });
    top(ctx, gx, gy, 8, 2.4, 8, 3.6, 2.8, (u, v) => (v < 0.8 ? '#f4d35e' : u > 0.5 && u < 2 && v > 1.2 && v < 2.4 ? '#f5d0b5' : '#e0604c'));
    cup(ctx, gx, gy, 3.4, 4, 7.5);
    drum3(ctx, gx, gy, 12.3, 4.6, 7.5, 0.9, 1.25, '#7fb7a8', undefined, undefined, '#d9b45a');
  });
}

/** Round bistro table on a cast pedestal: coffee, a slice of cake, sugar. */
export function cafeTable(p: Params): Sprite {
  const col = String(p.c ?? '#f5f6fa');
  const v = parseInt(col.slice(1, 3), 16);
  return prop(10, 10, (ctx, gx, gy) => {
    drum3(ctx, gx, gy, 5, 5, 0, 2.6, 1, '#3a4248', undefined, undefined, '#525c63');
    drum3(ctx, gx, gy, 5, 5, 1, 1.1, 1.5, '#3a4248', undefined, undefined, '#525c63');
    drum3(ctx, gx, gy, 5, 5, 2, 0.55, 9, '#4a545a');
    const vein = (u: number, w: number) => Math.abs(Math.sin(u * 0.9 + Math.sin(w * 1.3) * 1.2 + w * 0.5)) < 0.08;
    drum3(ctx, gx, gy, 5, 5, 11, 4.9, 1.75, shade(col, 0.92), (_, z) => (z > 1.2 ? shade(col, 1.1) : null), undefined, shade(col, 1.08));
    top(ctx, gx, gy, 0, 0, 12.75, 10, 10, (u, w) => {
      const d = Math.hypot(u - 5, w - 5);
      return d > 4.6 ? null : d > 4.3 ? shade(col, 0.88) : vein(u, w) ? shade(col, 0.88) : null;
    });
    cup(ctx, gx, gy, 3.3, 6.2, 12.75);
    if (v % 2) cup(ctx, gx, gy, 7, 4, 12.75);
    drum3(ctx, gx, gy, 6.4, 7.2, 12.75, 1.3, 0.5, '#e4e8ea', undefined, undefined, '#f7f9fa');
    const q = P(gx, gy, 6.4, 7.2, 13.25);
    for (let k = 0; k < 4; k++) px(ctx, q.x - 1.5, q.y - 0.5 - k * 0.75, 3, 0.75, k === 3 ? '#fff3e2' : k % 2 ? '#f3dcb8' : '#8a4a2c');
    ball(ctx, q.x, q.y - 3.8, 0.8, 0.7, '#d8323a');
    drum3(ctx, gx, gy, 4.3, 3.2, 12.75, 0.6, 2.5, '#dfe6e9', (_, z) => (z > 1.8 ? '#8d979d' : null), undefined, '#aeb8be');
  });
}

/** Boardroom table: veneered top with an inlay, panel feet, laptops, papers, water and a phone. */
export function meetingTable(it: IsoItem): Sprite {
  const { a, b } = it;
  const col = String(it.p.c ?? '#7a5130');
  const v = Number(it.p.v ?? 0);
  return prop(a, b, (ctx, gx, gy) => {
    top(ctx, gx, gy, 2, 2, 0, a - 4, b - 4, () => 'rgba(20,16,20,0.35)');
    for (const i of [5, a - 8]) {
      B(ctx, gx, gy, i - 1, 3, 0, 5, b - 6, 1, '#3a4248');
      B(ctx, gx, gy, i, 4, 1, 3, b - 8, 11, mat(shade(col, 0.72)));
    }
    B(ctx, gx, gy, 8, b / 2 - 0.5, 5, a - 16, 1, 6, shade(col, 0.5));
    B(ctx, gx, gy, 0.5, 0.5, 12, a - 1, b - 1, 1, mat(shade(col, 0.82)));
    B(ctx, gx, gy, 0, 0, 13, a, b, 1.25, mat(col, 1.12));
    const g = grain(shade(col, 1.08), v, 6);
    const z = 14.25;
    top(ctx, gx, gy, 0.4, 0.4, z, a - 0.8, b - 0.8, (u, w) => {
      const e = Math.min(u, w, a - 0.8 - u, b - 0.8 - w);
      return e > 1.4 && e < 1.8 ? shade(col, 0.7) : g(u, w);
    });
    const place = (i: number, j: number, near: boolean, n: number) => {
      const s = h2(n, v) % 4;
      if (s < 2) {
        // laptop: the far row shows its lid, the near row its screen
        B(ctx, gx, gy, i, j, z, 5, 3.4, 0.5, mat('#b9c2c7', 1.2));
        if (near) {
          B(ctx, gx, gy, i, j - 0.4, z + 0.5, 5, 0.4, 5.5, mat('#8d979d'));
          paintY(ctx, gx, gy, j, i + 0.3, i + 4.7, z + 1, z + 5.6, (u, zz) => (zz > z + 4.8 ? '#4f86c6' : (u * 3 + Math.floor(zz)) % 4 < 1.5 && zz % 1 < 0.5 ? '#9fb6c9' : '#f4f7fa'));
          top(ctx, gx, gy, i + 0.4, j + 0.3, z + 0.5, 4.2, 1.7, (u, w) => ((u * 2) % 1 < 0.6 && w % 0.6 < 0.4 ? '#4a545a' : null));
        } else {
          B(ctx, gx, gy, i, j + 3.2, z + 0.5, 5, 0.4, 5.5, mat('#c3ccd1'));
          paintY(ctx, gx, gy, j + 3.6, i + 2, i + 3, z + 2.6, z + 4.4, () => '#f4f7fa');
        }
      } else {
        top(ctx, gx, gy, i, j, z, 3.2, 3.8, (u, w) => (w > 0.6 && w % 0.8 < 0.3 && u > 0.4 && u < 2.7 ? '#9aa5ab' : '#fbfaf5'));
        top(ctx, gx, gy, i + 3.5, j + 0.6, z, 0.4, 2.6, () => '#2f6fb0');
        cup(ctx, gx, gy, i + 5.4, j + 1.4, z);
      }
    };
    for (let k = 7, n = 0; k < a - 9; k += 12, n++) place(k - 1, 1.6, false, n);
    // tray with a jug and glasses, a conference phone, a low plant
    const m = a / 2;
    B(ctx, gx, gy, m - 9, b / 2 - 2, z, 7, 4, 0.5, mat('#8d979d'));
    drum3(ctx, gx, gy, m - 7.4, b / 2, z + 0.5, 1, 5.5, '#a9d6ea', (_, zz) => (zz > 4 ? '#e3f3fa' : null), undefined, '#d6edf6');
    for (const [di, dj] of [[-5, -0.9], [-3.6, 0.6], [-5, 1]]) drum3(ctx, gx, gy, m + di, b / 2 + dj, z + 0.5, 0.5, 2, '#cfe7f1', undefined, undefined, '#eef8fc');
    for (let k = 0; k < 3; k++) {
      const an = (k / 3) * Math.PI * 2 + 0.5;
      rod(ctx, P(gx, gy, m + 2, b / 2, z + 0.5), P(gx, gy, m + 2 + Math.cos(an) * 2.2, b / 2 + Math.sin(an) * 2.2, z + 0.5), 1.5, '#2b3035');
    }
    drum3(ctx, gx, gy, m + 2, b / 2, z, 1.2, 1, '#3a4248', undefined, undefined, '#5d676d');
    drum3(ctx, gx, gy, m + 9, b / 2, z, 1.4, 2.5, '#e9e4d8', undefined, undefined, '#4a3426');
    for (let k = 0; k < 9; k++) {
      const q = P(gx, gy, m + 9, b / 2, z + 2.5);
      rod(ctx, q, { x: q.x + (k - 4) * 1.2, y: q.y - 4.5 + Math.abs(k - 4) * 0.7 }, 1, pick(['#2f9e5a', '#5cc47e', '#3f8a55'], k));
    }
    for (let k = 7, n = 9; k < a - 9; k += 12, n++) place(k - 1, b - 5.4, true, n);
  });
}

/** Birthday cake on a cloth-covered table: two iced tiers, candles, plates. */
export function cakeTable(): Sprite {
  const cloth = '#f3f0f5';
  return prop(10, 10, (ctx, gx, gy) => {
    legs(ctx, gx, gy, 10, 10, 6, '#7a5538', 1, 1);
    B(ctx, gx, gy, 0, 0, 5, 10, 10, 7, { top: '#ffffff', left: shade(cloth, 0.84), right: shade(cloth, 0.95) });
    const folds = (f: number): Paint => (u, z) => (z < 5.6 + Math.sin(u * 2.4) * 0.7 ? '#e88fb4' : z < 6.8 ? '#f7c6da' : Math.sin(u * 2.4) > 0.6 ? shade(cloth, f * 0.88) : null);
    paintY(ctx, gx, gy, 10, 0, 10, 5, 12, folds(0.84));
    paintX(ctx, gx, gy, 10, 0, 10, 5, 12, folds(0.95));
    drum3(ctx, gx, gy, 5, 5, 12, 3.4, 0.75, '#cfd8dc', undefined, undefined, '#eef2f4');
    drum3(ctx, gx, gy, 5, 5, 12.75, 2.9, 4.5, '#f6b3cd', (az, z) => (z < 0.8 ? '#fff6fa' : z > 3.2 - Math.abs(((az * 14) % 1) - 0.5) * 2.2 ? '#fff6fa' : null), undefined, '#fff6fa');
    drum3(ctx, gx, gy, 5, 5, 17.25, 1.8, 3.5, '#fbe3ec', (az, z) => (z < 0.7 ? '#e88fb4' : z > 2.4 - Math.abs(((az * 10) % 1) - 0.5) * 1.6 ? '#8a4a2c' : null), undefined, '#8a4a2c');
    for (let k = 0; k < 8; k++) {
      const an = (k / 8) * Math.PI * 2;
      const q = P(gx, gy, 5 + Math.cos(an) * 2.35, 5 + Math.sin(an) * 2.35, 17.25);
      if (Math.sin(an) + Math.cos(an) > -0.9) ball(ctx, q.x, q.y - 0.7, 1, 0.9, '#d8323a');
    }
    [[-0.9, -0.3], [0.1, -0.9], [0, 0.4], [0.9, 0]].forEach(([di, dj], k) => {
      const q = P(gx, gy, 5 + di, 5 + dj, 20.75);
      px(ctx, q.x, q.y - 3.5, 0.5, 3.5, pick(['#74b9ff', '#f7d154', '#7ed6a5'], k));
      px(ctx, q.x, q.y - 5, 0.5, 1.5, '#ffd257');
      px(ctx, q.x, q.y - 4, 0.5, 0.5, '#ff8a3a');
    });
    for (let k = 0; k < 3; k++) drum3(ctx, gx, gy, 2, 8, 12 + k * 0.5, 1.1, 0.5, '#d6dcdf', undefined, undefined, '#ffffff');
  });
}

/** Executive desk: panelled mahogany with a leather writing surface; the screen has its back to visitors. */
export function ceoDesk(p: Params): Sprite {
  const wood = '#6d3f24';
  const v = Number(p.v ?? 0);
  const brass = '#d9ae52';
  return prop(36, 14, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0.75, 0.75, 0, 34.5, 12.5, 1.5, shade(wood, 0.6));
    B(ctx, gx, gy, 1, 1, 1.5, 34, 12, 12.5, mat(wood));
    const panels = (len: number, n: number, f: number): Paint => (u, z) => {
      const w = len / n;
      const x = (u % w) / w;
      const e = Math.min(x * w, (1 - x) * w, z - 2, 13.6 - z);
      const g = h2(Math.floor(u * 3), Math.floor(z / 4), v) % 5 === 0 ? 0.93 : 1;
      if (z < 2 || z > 13.4) return shade(wood, f * 1.1);
      if (e < 1.1) return shade(wood, f * g);
      if (e < 1.5) return x < 0.5 ? shade(wood, f * 0.6) : shade(wood, f * 1.25);
      return shade(wood, f * 0.88 * g);
    };
    paintY(ctx, gx, gy, 13, 1, 35, 1.5, 14, (u, z) => panels(34, 4, 0.76)(u - 1, z));
    paintX(ctx, gx, gy, 35, 1, 13, 1.5, 14, (u, z) => panels(12, 1, 0.95)(u - 1, z));
    B(ctx, gx, gy, 0, 0, 14, 36, 14, 2, mat(wood, 1.16));
    paintY(ctx, gx, gy, 14, 0, 36, 14.5, 15, () => brass);
    paintX(ctx, gx, gy, 36, 0, 14, 14.5, 15, () => shade(brass, 1.15));
    const g = grain(shade(wood, 1.14), v, 3.5);
    top(ctx, gx, gy, 0.4, 0.4, 16, 35.2, 13.2, (u, w) => {
      if (u > 9 && u < 27 && w > 2 && w < 11) return u < 9.4 || u > 26.6 || w < 2.4 || w > 10.6 ? brass : h2(Math.floor(u * 2), Math.floor(w * 2), 3) % 7 === 0 ? '#2c5a44' : '#2a5340';
      return g(u, w);
    });
    // banker's lamp
    B(ctx, gx, gy, 3, 3, 16, 3, 2.4, 0.75, mat(brass));
    drum3(ctx, gx, gy, 4.5, 4.2, 16.75, 0.3, 7, brass);
    for (let u = 0; u < 5.5; u += FINE / 2) for (let t = 0; t < Math.PI; t += 0.12) {
      const q = P(gx, gy, 1.8 + u, 4.2 - Math.cos(t) * 1.3, 23 + Math.sin(t) * 2.6);
      px(ctx, q.x, q.y, 1, 1, shade('#1f8a58', t > 2.4 ? 0.8 : t > 1.6 ? 1.35 : 1.1));
    }
    paintY(ctx, gx, gy, 5.5, 2, 7, 22.4, 23, () => '#fff1b8');
    // monitor from behind, keyboard, papers, pen stand and name plate
    B(ctx, gx, gy, 15.5, 4.5, 16, 5, 3, 0.5, '#8d979d');
    B(ctx, gx, gy, 17.5, 6, 16.5, 1, 0.8, 6, '#a9b4ba');
    B(ctx, gx, gy, 12, 5, 20, 12, 0.8, 11, mat('#c3ccd1'));
    paintY(ctx, gx, gy, 5.8, 12, 24, 20, 31, (u, z) => (far(u, z, 18, 26) < 1.4 ? '#f7fafb' : z < 20.6 || z > 30.4 ? '#8d979d' : null));
    B(ctx, gx, gy, 9.6, 6.6, 16, 3.6, 3.4, 0.6, { top: '#fbfaf5', left: '#c9ced1', right: '#dfe3e5' });
    top(ctx, gx, gy, 9.6, 6.6, 16.6, 3.6, 3.4, (u, w) => (w > 0.5 && w % 0.8 < 0.3 && u > 0.4 && u < 3.1 ? '#a3adb3' : null));
    B(ctx, gx, gy, 28.5, 4, 16, 4.6, 4.4, 1.5, { top: '#8a4a34', left: '#e8e2d2', right: '#d6cfbc' });
    B(ctx, gx, gy, 28.8, 4.3, 17.5, 4.2, 3.8, 1.2, { top: '#2f4a68', left: '#e8e2d2', right: '#d6cfbc' });
    drum3(ctx, gx, gy, 31, 10.4, 16, 0.9, 3, '#2b3035', undefined, undefined, '#14171a');
    for (const k of [-0.4, 0.1, 0.6]) rod(ctx, P(gx, gy, 31 + k * 0.4, 10.4, 18.5), P(gx, gy, 31 + k * 1.6, 10.2, 23), 0.5, k > 0 ? '#d9ae52' : '#c0392b');
    B(ctx, gx, gy, 14, 11.6, 16, 8, 1, 2, mat(brass));
    paintY(ctx, gx, gy, 12.6, 14, 22, 16, 18, (u, z) => (z > 16.6 && z < 17.6 && u > 15 && u < 21 && (u * 2) % 1.5 < 1 ? '#4a3416' : null));
  });
}

// ---------------------------------------------------------------- storage and appliances

/** Steel double locker: vents, number plates, latches; the paint chipped near the floor. */
export function locker(p: Params, alongY: boolean): Sprite {
  const v = Number(p.v ?? 0);
  const col = pick(['#7f8fa6', '#6d8296', '#b8392a', '#40739e'], v);
  const a = alongY ? 8 : 10;
  const b = alongY ? 10 : 8;
  return prop(a, b, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0.25, 0.25, 0, a - 0.5, b - 0.5, 1.5, '#23282c');
    B(ctx, gx, gy, 0, 0, 1.5, a, b, 34, { top: shade(col, 1.15), left: shade(col, 0.74), right: shade(col, 0.95) });
    const f = alongY ? 0.95 : 0.74;
    front(ctx, gx, gy, alongY, alongY ? a : b, 0, 10, 1.5, 35.5, (u, z) => {
      const x = u % 5;
      const y = z - 1.5;
      if (u < 0.3 || u > 9.7 || y < 0.6 || y > 33.4) return shade(col, f * 1.06);
      if (Math.abs(u - 5) < 0.2) return shade(col, f * 0.45);
      if (x > 1.1 && x < 3.9 && ((y > 26 && y < 31.5) || (y > 3 && y < 7)) && y % 1.5 < 0.6) return shade(col, f * 0.42);
      if (x > 1.7 && x < 3.3 && y > 22 && y < 24) return y > 22.4 && y < 23.6 && x > 2.2 && x < 2.8 ? '#3a4248' : '#f0ecd8';
      if (Math.abs(x - 4) < 0.35 && y > 15 && y < 19) return y > 18 ? '#eef2f4' : '#8b969d';
      if (x > 0.3 && x < 0.55) return shade(col, f * 1.18);
      return y < 3 && h2(Math.floor(u * 3), Math.floor(y * 2), v) % 9 === 0 ? shade(col, f * 0.7) : null;
    });
    if (v % 3 === 1) B(ctx, gx, gy, alongY ? 2 : 2, 2, 35.5, 4, 4, 4, mat('#c8b183'));
  });
}

/** Office copier: paper drawers, output slot with sheets, scanner lid and a tilted touch panel. */
export function printer(): Sprite {
  const w = '#e6eaec';
  return prop(12, 9, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0.25, 0.25, 0, 11.5, 8.5, 1, '#23282c');
    B(ctx, gx, gy, 0, 0, 1, 12, 9, 13, { top: w, left: shade(w, 0.76), right: shade(w, 0.93) });
    paintY(ctx, gx, gy, 9, 0, 12, 1, 14, (u, z) => {
      const s = (z - 1) % 4.4;
      if (s < 0.5) return '#7d878d';
      if (s > 2.2 && s < 3 && Math.abs(u - 6) < 1.4) return '#4a545a';
      return u > 10.4 && u < 11.2 && s > 1.6 && s < 3.4 ? (z % 1 < 0.5 ? '#f4f6f7' : '#4a545a') : null;
    });
    paintX(ctx, gx, gy, 12, 1.5, 7.5, 3, 11, (_, z) => (z % 1.5 < 0.5 ? '#b3bdc2' : null));
    B(ctx, gx, gy, 0, 0, 14, 3, 9, 5, mat('#4a545a'));
    B(ctx, gx, gy, 3, 0, 14, 9, 2, 5, mat('#4a545a'));
    top(ctx, gx, gy, 3, 2, 14, 9, 7, () => '#5f6a70'); // output well with fresh copies in it
    for (let k = 0; k < 3; k++) top(ctx, gx, gy, 4.2 + k * 0.3, 3.4 - k * 0.2, 14.5 + k * 0.5, 6, 4.4, (u, t) => (t > 0.8 && t % 0.9 < 0.3 && u > 0.6 && u < 5.2 ? '#aab4ba' : '#ffffff'));
    B(ctx, gx, gy, 0, 0, 19, 12, 6.5, 2.5, { top: '#f7f9fa', left: shade(w, 0.72), right: shade(w, 0.9) });
    B(ctx, gx, gy, 0.5, 0.4, 21.5, 11, 5.8, 1.25, { top: '#cfd6da', left: '#8b969d', right: '#a9b4ba' });
    B(ctx, gx, gy, 7.4, 6.5, 18.6, 4.4, 2, 1.6, mat('#39424a'));
    top(ctx, gx, gy, 7.7, 6.8, 20.2, 2.6, 1.5, (u, t) => (t < 0.4 ? '#d6ecfb' : u < 1.2 ? '#58b0e8' : '#8fd0f3'));
    top(ctx, gx, gy, 10.7, 7, 20.2, 0.8, 0.8, () => '#44d07a');
  });
}

/** Coffee corner: panelled base units under a stone top, espresso machine, cups, fruit. */
export function counter(p: Params, alongY: boolean): Sprite {
  const a = alongY ? 10 : 32;
  const b = alongY ? 32 : 10;
  const col = String(p.c ?? '#8b5e3c');
  const at = (u: number, w: number) => (alongY ? [w, u] : [u, w]) as [number, number];
  const base: Draw = (ctx, gx, gy) => {
    const S = (u: number, w: number, z: number, len: number, dep: number, h: number, st: BoxStyle | string) => (alongY ? B(ctx, gx, gy, w, u, z, dep, len, h, st) : B(ctx, gx, gy, u, w, z, len, dep, h, st));
    S(0.5, 0, 0, 31, 9, 1.5, '#23282c');
    S(0, 0, 1.5, 32, 9.5, 11, mat(col));
    const f = alongY ? 0.92 : 0.74;
    front(ctx, gx, gy, alongY, 9.5, 0, 32, 1.5, 12.5, (u, z) => {
      const x = u % 8;
      const e = Math.min(x, 8 - x, z - 1.5, 12.3 - z);
      if (e < 0.25) return shade(col, f * 0.5);
      if (Math.abs(x - (Math.floor(u / 8) % 2 ? 1.6 : 6.4)) < 0.2 && z > 8 && z < 11) return '#dfe6e9';
      return e > 1.2 && e < 1.5 ? shade(col, f * 0.7) : h2(Math.floor(u * 3), Math.floor(z / 3), 2) % 6 === 0 ? shade(col, f * 0.92) : null;
    });
    const stone = '#dcdfe0';
    S(-0.3, 0, 12.5, 32.6, 10.3, 1.5, mat(stone, 1.2));
    top(ctx, gx, gy, 0, 0, 14, a, b, (u, w) => (Math.abs(Math.sin(u * 0.5 + Math.sin(w * 0.6) * 1.4 + w * 0.3)) < 0.04 ? '#ccd1d2' : null));
    // espresso machine: chrome body, two groups, cups warming on top
    S(2, 1.5, 14, 10, 5.5, 2, mat('#59636a'));
    S(2, 1.5, 16, 10, 3, 9, mat('#c0392b'));
    S(1.6, 1.3, 22, 10.8, 6, 3.5, mat('#cdd6da', 1.25));
    front(ctx, gx, gy, alongY, 7.3, 1.6, 12.4, 22, 25.5, (u, z) => (far(u, z, 7, 23.8) < 1.3 ? (far(u, z, 7, 23.8) < 0.7 ? '#e74c3c' : '#ffffff') : (u < 5 || u > 9) && z > 23.2 && z < 24.2 && u % 1 < 0.5 ? '#3a4248' : null));
    for (const u of [4.4, 9.6]) {
      const [i, j] = at(u, 5.8);
      drum3(ctx, gx, gy, i, j, 20.2, 0.8, 1.8, '#5d676d');
      S(u - 0.2, 6, 20.4, 0.5, 2.2, 0.8, '#23282c');
      drum3(ctx, gx, gy, i, j, 16, 0.6, 1.8, '#fbfaf5', undefined, undefined, '#5d3a2a');
    }
    for (let n = 0; n < 8; n++) {
      const [i, j] = at(3 + (n % 4) * 2.6, 2.6 + Math.floor(n / 4) * 2.4);
      drum3(ctx, gx, gy, i, j, 25.5, 0.8, 1.75, '#f5f6fa', undefined, undefined, '#8d979d');
    }
    // stacked plates and paper cups, a fruit bowl
    for (let k = 0; k < 5; k++) drum3(ctx, gx, gy, ...at(16, 4), 14 + k * 0.6, 1.8, 0.5, k % 2 ? '#dfe4e6' : '#f5f7f8', undefined, undefined, '#ffffff');
    for (const u of [20, 21.8]) drum3(ctx, gx, gy, ...at(u, 3.4), 14, 0.75, u === 20 ? 7 : 5, '#e9dcc0', (_, z) => (z % 1.5 < 0.5 ? '#c9b78f' : null), undefined, '#8a7754');
    const [bi, bj] = at(27, 5);
    drum3(ctx, gx, gy, bi, bj, 14, 2.4, 2.5, '#5f8f8a', (_, z) => (z > 2 ? '#8fc0ba' : null), undefined, '#3f635f');
    const F = ['#d8323a', '#f39c2e', '#f4d03f', '#7cb342', '#e8552f'];
    for (let k = 0; k < 7; k++) {
      const an = k * 2.4;
      const q = P(gx, gy, bi + Math.cos(an) * (k < 5 ? 1.3 : 0.3), bj + Math.sin(an) * (k < 5 ? 1.3 : 0.3), 16.5 + (k < 5 ? 0 : 1.8));
      ball(ctx, q.x, q.y - 0.8, 1.8, 1.7, F[k % 5]);
    }
  };
  return prop(a, b, (ctx, gx, gy, f) => {
    const [i, j] = at(4.4, 6.2);
    const q = P(gx, gy, i, j, 19);
    steam(ctx, q.x + 3, q.y - 6, f, 3);
  }, { frames: 3, fps: 4, base });
}

/** Rounded two-door fridge with chrome handles, a badge, magnets and notes. */
export function fridge(p: Params, alongY: boolean): Sprite {
  const v = Number(p.v ?? 0);
  const col = pick(['#dfe6e9', '#e2705f', '#7fb6da', '#8fd0b4'], v);
  const a = alongY ? 10 : 12;
  const b = alongY ? 12 : 10;
  return prop(a, b, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0.5, 0.5, 0, a - 1, b - 1, 1.5, '#23282c');
    B(ctx, gx, gy, 0, 0, 1.5, a, b, 34, { top: col, left: shade(col, 0.76), right: shade(col, 0.94), edge: false });
    B(ctx, gx, gy, 0.4, 0.4, 35.5, a - 0.8, b - 0.8, 1, { top: shade(col, 1.25), left: shade(col, 0.92), right: shade(col, 1.12), edge: false });
    const f = alongY ? 0.94 : 0.76;
    front(ctx, gx, gy, alongY, alongY ? a : b, 0, 12, 1.5, 35.5, (u, z) => {
      if (Math.abs(z - 24.5) < 0.35) return shade(col, f * 0.42);
      if (u < 0.35 || u > 11.65) return shade(col, f * 0.8);
      if (u > 1.2 && u < 2 && ((z > 14 && z < 22.5) || (z > 26 && z < 31))) return u < 1.6 ? '#ffffff' : '#8b969d';
      if (u > 2 && u < 2.3 && ((z > 13.5 && z < 22) || (z > 25.5 && z < 30.5))) return shade(col, f * 0.7);
      if (z > 32 && z < 33.2 && u > 7.5 && u < 10.5) return (u * 2) % 1 < 0.6 ? '#f4f6f7' : '#8b969d';
      if (v % 2 === 0 && u > 5 && u < 7.6 && z > 16.5 && z < 21) return z > 20 && Math.abs(u - 6.3) < 0.4 ? '#e74c3c' : z % 1 < 0.4 && u < 7.2 && u > 5.4 ? '#a9b4ba' : '#fff7c9';
      if (u > 8.6 && u < 9.8 && z > 18 && z < 20) return pick(['#f4d03f', '#58b0e8', '#e84393'], v);
      if (u > 10.4 && u < 10.9) return shade(col, f * 1.14); // sheen down the door
      return null;
    });
  });
}

/** Snack machine: lit window with coils of packets, keypad, note slot and the flap. */
export function vending(p: Params, alongY: boolean): Sprite {
  const col = String(p.c ?? '#c0392b');
  const a = alongY ? 10 : 14;
  const b = alongY ? 14 : 10;
  const C = ['#e2603f', '#f2b632', '#3f9e63', '#4f86c6', '#8a4a9c', '#f0ead8', '#c0392b'];
  return prop(a, b, (ctx, gx, gy, f) => {
    B(ctx, gx, gy, 0.5, 0.5, 0, a - 1, b - 1, 1.5, '#23282c');
    B(ctx, gx, gy, 0, 0, 1.5, a, b, 40, { top: shade(col, 1.18), left: shade(col, 0.72), right: shade(col, 0.94) });
    const s = alongY ? 0.94 : 0.74;
    front(ctx, gx, gy, alongY, alongY ? a : b, 0, 14, 1.5, 41.5, (u, z) => {
      if (z > 37.5 && z < 40.5 && u > 1 && u < 13) return z > 38.2 && z < 39.8 && (Math.floor(u * 2) + f) % 5 < 3 && u > 2 && u < 12 ? '#ffffff' : shade(col, s * 1.4);
      if (u > 0.8 && u < 9.8 && z > 11 && z < 36.5) {
        if (u < 1.2 || u > 9.4 || z < 11.6 || z > 36) return '#2b3035';
        const row = Math.floor((z - 11.6) / 4.9);
        const y = (z - 11.6) % 4.9;
        const slot = Math.floor((u - 1.2) / 1.65);
        const x = (u - 1.2) % 1.65;
        if (y < 0.6) return Math.floor(u * 4) % 3 ? '#8b969d' : '#f4f6f7'; // shelf edge with price tags
        const c = pick(C, h2(slot, row, 5));
        if (y < 4 && x > 0.2 && x < 1.45 && h2(slot, row, 8) % 9) {
          if (y > 3.6) return shade(c, 0.7);
          return y > 1.6 && y < 2.6 ? '#fbf4e2' : x < 0.5 ? shade(c, 1.25) : c;
        }
        return y > 4.4 ? (f ? '#f2f6da' : '#fbfdf0') : '#5a666c';
      }
      if (u > 10.4 && u < 13.2) {
        if (z > 27 && z < 30) return u > 10.8 && u < 12.8 && z > 27.6 && z < 29.4 ? '#7fe3c0' : '#1c2125';
        if (z > 19 && z < 26) return (u - 10.4) % 0.95 < 0.65 && (z - 19) % 1.75 < 1.2 ? '#dfe6e9' : '#3a4248';
        if (z > 14 && z < 17) return z > 15.2 && z < 15.8 ? '#0f1214' : '#9aa5ab';
      }
      if (u > 1.5 && u < 9 && z > 4 && z < 9) return z > 8.4 ? '#9aa5ab' : z < 6.5 ? '#23282c' : '#3a4248';
      return null;
    });
    // reflection across the glass
    front(ctx, gx, gy, alongY, alongY ? a : b, 1.2, 9.4, 12, 36, (u, z) => (Math.abs(u + z * 0.22 - 11) < 0.35 ? 'rgba(255,255,255,0.4)' : null));
  }, { frames: 2, fps: 1 });
}

/** 42U rack: servers, switches with patch leads and a disk shelf behind a frame; mesh on the side. */
export function rack(p: Params): Sprite {
  const v = Number(p.v ?? 0);
  const H = 50;
  // stack the units once: [bottom, height, type]
  const units: [number, number, number][] = [];
  for (let z = 3, k = 0; z < H - 3; k++) {
    const t = h2(k, v) % 6;
    const h = t === 0 ? 5.5 : t < 3 ? 3.5 : 2;
    units.push([z, Math.min(h, H - 2 - z), t]);
    z += h + 0.5;
  }
  const base: Draw = (ctx, gx, gy) => {
    B(ctx, gx, gy, 0, 0, 0, 10, 16, H, { top: '#4a5164', left: '#1d2129', right: '#2c323e' });
    top(ctx, gx, gy, 2, 3, H, 6, 10, (u, w) => ((Math.floor(u * 2) + Math.floor(w * 2)) % 2 ? '#2c323e' : null));
    // vented side panel with a handle
    paintX(ctx, gx, gy, 10, 0, 16, 0, H, (u, z) => {
      if (u < 0.5 || u > 15.5 || z < 1.5 || z > H - 1) return '#3d4452';
      if (Math.abs(u - 8) < 0.2) return '#1a1d24';
      return z > 6 && z < H - 6 && Math.min(u % 8, 8 - (u % 8)) > 1.4 ? ((Math.floor(u * 4) + Math.floor(z)) % 2 && z % 1 < 0.5 ? '#191c22' : null) : null;
    });
    paintY(ctx, gx, gy, 16, 0, 10, 0, H, (u, z) => {
      if (u < 0.75 || u > 9.25) return z % 2 < 0.5 ? '#15181d' : u < 0.25 || u > 9.75 ? '#4a5164' : '#343a46';
      if (z < 2 || z > H - 2) return '#343a46';
      const x = u - 0.75;
      for (const [z0, h, t] of units) {
        if (z < z0 || z >= z0 + h) continue;
        const y = z - z0;
        if (y < 0.5) return '#0e1013';
        if (y > h - 0.5) return t >= 3 ? '#6b7686' : '#5b6472';
        if (t === 0) return x > 0.4 && x < 8 ? (x % 1.3 < 0.25 ? '#0e1013' : y > h - 1.5 ? '#8b97a6' : '#4d5868') : '#39414e'; // disk shelf
        if (t < 3) return x < 1.6 ? '#4d5868' : (Math.floor(x * 4) + Math.floor(y * 2)) % 2 ? '#1a1e25' : '#39414e'; // server grille
        return x % 0.75 < 0.5 && x > 1 && x < 7 ? '#0c0e11' : '#4a5563'; // switch ports
      }
      return '#0b0d10';
    });
    // patch leads drooping between switches
    const sw = units.filter((n) => n[2] >= 3);
    for (let k = 0; k + 1 < sw.length; k++) {
      const c = pick(['#3f8fe0', '#e2a23a', '#4bb872', '#d9534f'], h2(k, v, 3));
      const u0 = 2 + (h2(k, v, 4) % 10) / 2;
      const u1 = 2 + (h2(k, v, 6) % 10) / 2;
      for (let t = 0; t <= 1; t += 0.04) {
        const q = P(gx, gy, u0 + (u1 - u0) * t, 16, sw[k][0] + 1 + (sw[k + 1][0] - sw[k][0]) * t - Math.sin(t * Math.PI) * 1.5);
        px(ctx, q.x, q.y, 0.5, 1, c);
      }
    }
  };
  return prop(10, 16, (ctx, gx, gy, f) => {
    units.forEach(([z0, h, t], k) => {
      for (let n = 0; n < (t >= 3 ? 7 : 2); n++) {
        if (h2(k * 9 + n, v, f) % 3 === 0) continue;
        const q = P(gx, gy, t >= 3 ? 1.9 + n * 0.75 : 1.1 + n * 0.5, 16, z0 + h - 0.8);
        px(ctx, q.x, q.y, 0.5, 0.5, t >= 3 ? '#5dff9b' : n ? '#ffb13d' : '#5dff9b');
        if (t < 3 && !n) px(ctx, q.x, q.y, 1, 1, '#5dff9b');
      }
    });
  }, { frames: 4, fps: 3, base });
}

// ---------------------------------------------------------------- old machines

/** Mainframe: a processor console with lamp rows, dials and toggles beside louvred cabinets. */
export function mainframe(p: Params): Sprite {
  const v = Number(p.v ?? 0);
  const cream = '#d9d2bb';
  const blue = '#3f6f94';
  const lamps: [number, number, number][] = [];
  for (let r = 0; r < 5; r++) for (let k = 0; k < 18; k++) lamps.push([9.9 + k * 0.8, 38.6 - r * 1.75, r * 40 + k]);
  const base: Draw = (ctx, gx, gy) => {
    B(ctx, gx, gy, 0.5, 0.5, 0, 25, 9, 2, '#23282c');
    B(ctx, gx, gy, 0, 0, 2, 26, 10, 42, { top: shade(cream, 1.12), left: shade(cream, 0.76), right: shade(cream, 0.93) });
    paintX(ctx, gx, gy, 26, 0, 10, 2, 44, (u, z) => (z > 40 ? shade(blue, 1.05) : u > 1.5 && u < 8.5 && z > 6 && z < 16 && z % 1.5 < 0.5 ? '#8f8973' : Math.abs(u - 5) < 0.14 && z < 40 ? '#a39c84' : null));
    paintY(ctx, gx, gy, 10, 0, 26, 2, 44, (u, z) => {
      if (z > 40.5) return z < 41 ? '#e9e4d2' : blue;
      if (Math.abs(u - 8.4) < 0.18 || u < 0.25 || u > 25.7) return '#7d765f';
      if (u < 8.4) {
        // plain cabinet: louvres, a maker's plate, a recessed handle
        if (z > 8 && z < 18 && u > 1.2 && u < 7.2) return z % 1.75 < 0.75 ? '#6f6954' : null;
        if (z > 33 && z < 36 && u > 2 && u < 6.4) return z > 33.6 && z < 35.4 && (u * 2) % 1.5 < 1 && u > 2.6 && u < 5.8 ? '#dfe6e9' : '#23282c';
        return u > 6.8 && u < 7.4 && z > 22 && z < 27 ? '#5b5648' : null;
      }
      if (z > 29.5 && u > 9.2 && u < 25) return z < 30 || z > 39.8 || u < 9.5 || u > 24.7 ? '#8b969d' : '#1f262c';
      if (z > 22 && z < 28.5 && u > 9.2 && u < 25) {
        for (const cu of [11, 14, 17]) {
          const d = far(u, z, cu, 25.2);
          if (d < 2.5) return d > 1.8 ? '#8b969d' : Math.abs((u - cu) * 2.45 - (z - 25.2) * (cu === 14 ? -0.7 : 0.6)) < 0.5 ? '#f4f6f7' : '#23282c';
        }
        if (u > 19.4) return (u - 19.4) % 1.1 < 0.7 && (z - 22.4) % 2.1 < 1.4 ? pick(['#e2603f', '#f0ead8', '#f2b632', '#4f86c6'], h2(Math.floor((u - 19.4) / 1.1), Math.floor((z - 22.4) / 2.1), v)) : '#4a4638';
        return '#b3ab91';
      }
      if (z > 18.6 && z < 21.2 && u > 9.4 && u < 24.8) return (u - 9.4) % 0.9 < 0.35 ? ((Math.floor((u - 9.4) / 0.9) * 7 + v) % 3 ? (z > 20 ? '#f4f6f7' : '#5b5648') : z < 19.8 ? '#f4f6f7' : '#5b5648') : '#8f8973'; // toggles
      if (z > 5 && z < 15 && u > 9.6 && u < 24.6) return Math.abs(u - 17.1) < 0.14 ? '#7d765f' : z > 13 && z < 14 && Math.abs((u % 7.5) - 5.5) < 0.7 ? '#5b5648' : null;
      return null;
    });
    // console shelf with a printed log
    B(ctx, gx, gy, 9.2, 10, 16, 15.8, 2, 1.25, mat(shade(cream, 0.9)));
    top(ctx, gx, gy, 12, 10, 17.25, 5, 2, (u, w) => (w % 0.8 < 0.4 ? '#cfe3cf' : (u * 4) % 3 < 2 ? '#fbfaf5' : '#c9c4ae'));
  };
  return prop(26, 10, (ctx, gx, gy, f) => {
    for (const [u, z, n] of lamps) {
      const on = h2(n, f, v) % 5 < 2;
      const q = P(gx, gy, u, 10, z);
      px(ctx, q.x, q.y, 1, 1, on ? (n < 40 ? '#ff5b45' : n < 120 ? '#ffc24a' : '#6dffa0') : n < 40 ? '#5a2320' : n < 120 ? '#57431c' : '#1f4a30');
    }
  }, { frames: 3, fps: 2, base });
}

/** Tape unit: two reels turning behind glass, the loop columns below, a row of buttons. */
export function tapeDrive(): Sprite {
  const cream = '#ddd6bf';
  const blue = '#3f6f94';
  const base: Draw = (ctx, gx, gy) => {
    B(ctx, gx, gy, 0.5, 0.5, 0, 11, 8, 2, '#23282c');
    B(ctx, gx, gy, 0, 0, 2, 12, 9, 40, { top: shade(cream, 1.12), left: shade(cream, 0.78), right: shade(cream, 0.94) });
    paintX(ctx, gx, gy, 12, 0, 9, 2, 42, (u, z) => (z > 38.5 ? blue : u > 1.5 && u < 7.5 && z > 8 && z < 18 && z % 1.5 < 0.5 ? '#8f8973' : null));
    paintY(ctx, gx, gy, 9, 0, 12, 2, 42, (u, z) => {
      if (z > 38.5) return u > 1 && u < 5 && z > 39.6 && z < 41 && (u * 2) % 1.5 < 1 ? '#f0ead8' : shade(blue, 0.85);
      if (z > 34.8 && z < 37.8 && u > 1 && u < 11) return (u - 1) % 1.7 < 1.2 && z > 35.4 && z < 37.2 ? pick(['#f0ead8', '#6dffa0', '#f0ead8', '#ff5b45', '#ffc24a', '#f0ead8'], Math.floor((u - 1) / 1.7)) : '#4a4638';
      if (u > 0.8 && u < 11.2 && z > 10 && z < 34) {
        if (u < 1.2 || u > 10.8 || z < 10.7 || z > 33.3) return '#9aa5ab';
        if (z < 19) return (u > 2.4 && u < 4.8) || (u > 7.2 && u < 9.6) ? (Math.abs(((u - 2.4) % 4.8) - 0.4) < 0.15 || Math.abs(((u - 2.4) % 4.8) - 2) < 0.15 ? '#7a4a2a' : '#11161a') : '#39434a'; // vacuum columns
        if (Math.abs(u - 6) < 0.6 && z < 23) return '#cdd6da'; // the head block
        return '#2b343a';
      }
      return null;
    });
  };
  return prop(12, 9, (ctx, gx, gy, f) => {
    for (const [cu, fill] of [[3.55, 0.88], [8.45, 0.6]]) {
      paintY(ctx, gx, gy, 9, cu - 2.3, cu + 2.3, 21, 33.2, (u, z) => {
        const d = far(u, z, cu, 27.4) / 5.4;
        if (d > 1) return null;
        const an = Math.atan2(z - 27.4, (u - cu) * 2.45) / (2 * Math.PI) + 1 + f / 12;
        if (d > 0.93) return '#dfe6e9';
        if (d < 0.14) return '#c0392b';
        if (d < 0.36) return (an * 3) % 1 < 0.4 ? '#2b343a' : '#f4f6f7';
        if (d < fill) return (an * 3) % 1 < 0.28 ? '#6b4128' : '#4d2d1a';
        return (an * 3) % 1 < 0.28 ? '#56626a' : '#b4bfc5';
      });
    }
    paintY(ctx, gx, gy, 9, 1.2, 10.8, 11, 33.2, (u, z) => (Math.abs(u + z * 0.25 - 12.4) < 0.3 ? 'rgba(255,255,255,0.4)' : null));
  }, { frames: 4, fps: 4, base });
}

// ---------------------------------------------------------------- play corner

/** Low media unit with a console and a big flat TV: 0 platform game, 1 racing, 2 space shooter. */
export function tvStand(p: Params): Sprite {
  const g = Number(p.g ?? 0);
  const wood = '#6b5646';
  const base: Draw = (ctx, gx, gy) => {
    for (const j of [1.5, 23.5]) B(ctx, gx, gy, 7, j, 0, 1, 1, 1.5, '#23282c');
    B(ctx, gx, gy, 0, 0, 1.5, 9, 26, 7, mat(wood, 1.2));
    paintX(ctx, gx, gy, 9, 0, 26, 1.5, 8.5, (u, z) => {
      if (z < 2 || z > 8 || u < 0.4 || u > 25.6) return null;
      if (u < 8 || u > 18) return Math.abs(u - (u < 8 ? 7.7 : 18.3)) < 0.2 ? shade(wood, 0.5) : z > 6.4 && z < 7 && Math.abs(u - (u < 8 ? 4 : 22)) < 1 ? '#d9ae52' : null;
      if (u > 9 && u < 13.4 && z < 4.4) return z > 3.8 ? '#5d676d' : u > 12.4 && u < 13 ? '#6dffa0' : '#14171a'; // console
      if (u > 14.2 && u < 17.4 && z < 6.8) return pick(['#3f8f5f', '#b5483f', '#3b75a8', '#d9ae52', '#7d5a9c'], Math.floor(u * 2)); // game cases
      return '#2c221b';
    });
    B(ctx, gx, gy, 3, 9, 8.5, 3, 8, 0.75, '#2b3035');
    B(ctx, gx, gy, 4, 12, 9, 0.8, 2, 2, '#2b3035');
    B(ctx, gx, gy, 3.8, 1, 10, 1, 24, 18, { top: '#4a545a', left: '#1c2125', right: '#0f1214' });
    ball(ctx, P(gx, gy, 7.4, 21.6, 8.5).x, P(gx, gy, 7.4, 21.6, 8.5).y - 0.8, 1.8, 1, '#e8ecee'); // a pad left on top
  };
  return prop(9, 26, (ctx, gx, gy, f) => {
    // the picture reads left to right on screen, so it runs against j
    paintX(ctx, gx, gy, 4.8, 1.5, 24.5, 11, 27.3, (u, z) => {
      const x = 24.5 - u;
      const y = z - 11;
      if (g === 1) {
        const road = 0.8 + (9.5 - y) * 0.95;
        const cx = 11.5 + Math.sin(f * 0.8 + y * 0.25) * (y / 5);
        if (y > 9.5) return Math.hypot((x - 17) * 2.4, y - 12.5) < 2 ? '#ffd98a' : y > 9.5 + ((h2(Math.floor(x), 4) % 5) / 2) ? '#f2a56b' : '#5a4a78';
        if (y < 3.4 && Math.abs(x - 11.5) < 1.5) return y > 2.4 ? '#5fb4d6' : y < 1 && Math.abs(x - 11.5) > 0.8 ? '#14171a' : '#e2372e';
        const d = Math.abs(x - cx);
        if (d < road) return d < 0.16 && Math.floor(y * 1.2 + f * 2) % 3 === 0 ? '#ffffff' : '#50565c';
        return d < road + 0.5 ? (Math.floor(y + f * 2) % 2 ? '#ffffff' : '#e2372e') : Math.floor(y / 1.5 + f) % 2 ? '#4f9b48' : '#5aa952';
      }
      if (g === 2) {
        if (Math.hypot((x - 18.5) * 2.4, y - 12) < 4) return Math.hypot((x - 18) * 2.4, y - 12.8) < 3 ? '#d98a5a' : '#8a4a3a';
        if (y < 3 && y > 0.8 && Math.abs(x - 6 - (f % 4)) < 1.4 - (y - 0.8) * 0.5) return y < 1.3 ? '#ffb13d' : '#dfe6e9';
        if (Math.abs(x - 6 - (f % 4)) < 0.15 && y > 3 && (Math.floor(y) + f) % 4 < 2) return '#7dffd0';
        for (let k = 0; k < 4; k++) if (Math.abs(x - 3 - k * 3.4 - Math.sin(f * 0.8) * 1.2) < 0.9 && Math.abs(y - 11 + (k % 2) * 3) < 0.9) return '#ff5b8a';
        return h2(Math.floor(x * 4), Math.floor(y * 2 + f), 3) % 41 === 0 ? '#ffffff' : '#141a3a';
      }
      const wx = x + f * 1.5; // the level scrolls by
      const hop = [0, 2.4, 3.8, 4.2, 3.8, 2.4, 0, 0][f];
      if (y > 2 && Math.abs(x - 7) < 0.9 && y > 2.6 + hop && y < 6 + hop) return y > 5 + hop ? '#d8323a' : y > 4 + hop ? '#f2c39a' : '#2f5fb0';
      if (y < 2.6) return y > 1.9 ? '#6fc24a' : (Math.floor(wx * 1.4) + Math.floor(y)) % 3 === 0 ? '#8a5632' : '#a86c40';
      const m = wx % 12;
      if (m > 8 && m < 10 && y < 6) return y > 5.2 ? '#4fbf5a' : m < 8.5 ? '#7fe08a' : '#2f9a45'; // pipe
      if (m > 2 && m < 5 && y > 8 && y < 9.8) return m % 1 < 0.15 || y < 8.3 ? '#8a4a1e' : '#e2a23a'; // blocks
      if (m > 5.5 && Math.hypot((m - 7.5) * 1.7, (y - 13) * 1.5) < 2.4) return '#ffffff';
      return y < 5 && Math.sin(wx * 0.5) * 2 + 2.6 > y ? '#8fd694' : '#79c7f2';
    });
  }, { frames: 8, fps: 5, base });
}

/** Upright arcade cabinet: side panels, lit marquee, a raked screen, stick, buttons, coin door. */
export function arcade(p: Params, alongY: boolean): Sprite {
  const col = String(p.c ?? '#6c5ce7');
  const v = Number(p.v ?? 0);
  const a = alongY ? 9 : 10;
  const b = alongY ? 10 : 9;
  const neon = pick(['#ffe14d', '#5df2ff', '#ff6bb0', '#8dff7a'], v);
  // u runs across the cabinet, w from its back to its front
  return prop(a, b, (ctx, gx, gy, f) => {
    const S = (u: number, w: number, z: number, len: number, dep: number, h: number, st: BoxStyle | string) => (alongY ? B(ctx, gx, gy, w, u, z, dep, len, h, st) : B(ctx, gx, gy, u, w, z, len, dep, h, st));
    const F = (at: number, u0: number, u1: number, z0: number, z1: number, fn: Paint) => front(ctx, gx, gy, alongY, at, u0, u1, z0, z1, fn);
    const f0 = alongY ? 0.94 : 0.74;
    S(0.3, 0.3, 0, 9.4, 8, 1.5, '#14171a');
    S(0, 0, 1.5, 10, 8, 13, mat(col));
    F(8, 0, 10, 1.5, 14.5, (u, z) => {
      if (u > 2.6 && u < 7.4 && z > 3 && z < 11) {
        if (u < 2.9 || u > 7.1 || z < 3.5 || z > 10.5) return '#8b969d';
        if (z > 7 && z < 9.4 && ((u > 3.4 && u < 4.6) || (u > 5.4 && u < 6.6))) return z > 8.8 ? '#5d676d' : '#ffb13d';
        return '#23282c';
      }
      return z > 12 && z < 13 ? neon : null;
    });
    // screen housing set back behind the side panels
    S(0, 0, 14.5, 10, 5, 19, { top: '#23282c', left: '#1a1e22', right: '#20252a' });
    const pic: Paint = (u, z) => {
      const x = u - 1.6;
      const y = z - 19.5;
      if (u < 1.2 || u > 8.8 || z < 19 || z > 32) return '#14171a';
      if (x < 0 || x > 6.8 || y < 0 || y > 12) return '#2b3035';
      if (y > 11) return x < 3 ? '#ff5b45' : '#ffffff';
      if (v % 2) {
        // maze: walls, pellets and the hungry disc
        const cx = 0.8 + ((f * 1.1) % 5.4);
        if (Math.hypot((x - cx) * 2.45, y - 5) < 1.5) return f % 2 && x > cx && Math.abs(y - 5) < 0.5 ? '#0b1030' : '#ffe14d';
        if (Math.hypot((x - ((cx + 3) % 6.4)) * 2.45, y - 9) < 1.3) return '#ff6bb0';
        if ((y % 4 < 0.6 && Math.floor(x) % 3 !== 1) || x < 0.2 || x > 6.6) return '#3f5fff';
        return Math.abs((y % 4) - 1.2) < 0.3 && (x * 2) % 1 < 0.4 ? '#ffd9b0' : '#0b1030';
      }
      // invaders marching down on a lone cannon
      const s = Math.sin(f) * 0.4;
      const mx = (x - s) % 1.7;
      const my = (y - 4.5) % 2.4;
      if (y > 4.5 && y < 10.8 && mx > 0.3 && mx < 1.3 && my > 0.5 && my < 1.8 && !(my < 1 && Math.abs(mx - 0.8) < 0.2)) return pick(['#5df2ff', '#8dff7a', '#ff6bb0'], Math.floor((y - 4.5) / 2.4));
      if (y < 1.4 && Math.abs(x - 3.4 - Math.cos(f)) < (y > 0.8 ? 0.2 : 0.7)) return '#8dff7a';
      return Math.abs(x - 3.4 - Math.cos(f)) < 0.12 && (Math.floor(y) + f) % 5 === 0 ? '#ffffff' : '#090c1c';
    };
    F(5, 0, 10, 14.5, 33.5, pic);
    S(0, 5, 14.5, 0.8, 2.4, 19, mat(col)); // near side seen from outside, far side from within
    // control deck
    S(0.8, 5, 14.5, 9.2, 4, 2, { top: '#2b3035', left: '#1a1e22', right: '#20252a' });
    const D = (u: number, w: number, z: number) => (alongY ? P(gx, gy, w, u, z) : P(gx, gy, u, w, z));
    const st = D(3, 7, 16.5);
    rod(ctx, st, { x: st.x + (f % 2), y: st.y - 3 }, 0.5, '#cdd6da');
    ball(ctx, st.x + (f % 2), st.y - 3.5, 1.2, 1.2, '#e2372e');
    for (let k = 0; k < 6; k++) {
      const q = D(5.2 + (k % 3) * 1.4, 6.4 + Math.floor(k / 3) * 1.3, 16.5);
      px(ctx, q.x - 1, q.y - 0.5, 2, 1, pick(['#ffe14d', '#5df2ff', '#ff6bb0'], k));
      px(ctx, q.x - 0.5, q.y - 1, 1, 0.5, '#ffffff');
    }
    S(9.2, 0, 14.5, 0.8, 7, 19, mat(col));
    // marquee, lit from inside
    S(0, 0, 33.5, 10, 8, 6.5, mat(col, 1.2));
    F(8, 0, 10, 33.5, 40, (u, z) => {
      if (u < 0.6 || u > 9.4 || z < 34.2 || z > 39.3) return shade(col, f0 * 0.6);
      const y = z - 35;
      return y > 0.6 && y < 3 && u > 1.6 && u < 8.4 && (h2(Math.floor((u - 1.6) * 2), Math.floor(y * 1.4), v) % 3 || Math.floor((u - 1.6) * 2) % 3 === 0) ? '#23144a' : (Math.floor(u) + f) % 6 === 0 ? '#ffffff' : neon;
    });
    if (!alongY) paintX(ctx, gx, gy, 10, 0, 8, 1.5, 40, (u, z) => (Math.abs(u * 2.4 + z * 0.8 - 26) < 1.3 ? neon : Math.abs(u * 2.4 + z * 0.8 - 30) < 0.8 ? '#ffffff' : u > 7.7 && (z < 14.5 || z > 33.5) ? '#14171a' : null));
    else paintY(ctx, gx, gy, 10, 0, 8, 1.5, 40, (u, z) => (Math.abs(u * 2.4 + z * 0.8 - 26) < 1.3 ? shade(neon, 0.8) : Math.abs(u * 2.4 + z * 0.8 - 30) < 0.8 ? '#cdd6da' : null));
  }, { frames: 6, fps: 6 });
}

/** Stack of pizza boxes; the top one is open on uneven stacks. */
export function pizzaBox(p: Params): Sprite {
  const n = Math.max(1, Number(p.n ?? 1));
  const card = '#d9b487';
  const open = n % 2 === 1;
  return prop(8, 8, (ctx, gx, gy) => {
    for (let k = 0; k < n; k++) {
      const s = k ? ((h2(k, 3) % 3) - 1) * 0.3 : 0;
      B(ctx, gx, gy, s, -s, k * 2, 8, 8, 2, { top: shade(card, 1.1), left: shade(card, 0.74), right: shade(card, 0.9) });
      paintY(ctx, gx, gy, 8 - s, s, 8 + s, k * 2 + 1, k * 2 + 1.5, () => shade(card, 0.52));
      paintX(ctx, gx, gy, 8 + s, -s, 8 - s, k * 2 + 1, k * 2 + 1.5, () => shade(card, 0.64));
    }
    const z = n * 2;
    if (open) {
      // lid folded back, two slices already gone
      for (let t = 0; t < 7; t += FINE) for (let u = 0; u < 8; u += FINE / 2) {
        const q = P(gx, gy, u, -t * 0.25, z + t);
        px(ctx, q.x, q.y - 0.5, 0.5, 1, u < 0.4 || u > 7.6 || t > 6.4 ? shade(card, 0.8) : Math.hypot(u - 4, (t - 3.5) * 0.7) < 1.6 ? '#c8a071' : shade(card, 0.98));
      }
      top(ctx, gx, gy, 0.4, 0.4, z, 7.2, 7.2, (u, w) => {
        const d = Math.hypot(u - 3.6, w - 3.6);
        const an = (Math.atan2(w - 3.6, u - 3.6) / (2 * Math.PI) + 1) % 1;
        if (d > 3.3 || an < 0.24) return d < 3.3 && h2(Math.floor(u * 3), Math.floor(w * 3), 1) % 9 === 0 ? '#b98a55' : '#e8cfa6';
        if (d > 2.75) return an > 0.6 ? '#d99a4e' : '#bb7a34';
        if ((an * 8) % 1 < 0.06) return '#c4502e';
        for (let k = 0; k < 7; k++) if (Math.hypot(u - 3.6 - Math.cos(k * 2.3) * (1 + (k % 3) * 0.6), w - 3.6 - Math.sin(k * 2.3) * (1 + (k % 3) * 0.6)) < 0.42) return '#b52f22';
        return h2(Math.floor(u * 4), Math.floor(w * 4), 4) % 11 === 0 ? '#4f8a3a' : h2(Math.floor(u * 3), Math.floor(w * 3), 2) % 3 ? '#f2c452' : '#eaa93a';
      });
    } else top(ctx, gx, gy, 0, 0, z, 8, 8, (u, w) => {
      const d = Math.hypot(u - 4, w - 4);
      return d < 2.8 && d > 2.4 ? '#c0392b' : d < 1.6 && Math.abs(u - 4) < (w - 2.6) * 0.45 ? (w > 4.9 ? '#b5702c' : '#e2603f') : null;
    });
  });
}

/** Table-tennis table: lined top on folding legs with wheels, a real net, bats and the ball in play. */
export function pingpong(): Sprite {
  const green = '#1f7d56';
  const base: Draw = (ctx, gx, gy) => {
    top(ctx, gx, gy, 2, 2, 0, 32, 16, () => 'rgba(20,16,20,0.3)');
    for (const i of [4, 14, 21, 31]) {
      for (const j of [2.5, 16.5]) {
        B(ctx, gx, gy, i, j, 1.5, 1, 1, 10.5, mat('#59636a'));
        ball(ctx, P(gx, gy, i + 0.5, j + 0.5).x, P(gx, gy, i + 0.5, j + 0.5).y - 1, 1.2, 1.2, '#23282c');
      }
      B(ctx, gx, gy, i + 0.2, 3, 5, 0.6, 14, 0.75, '#59636a');
    }
    B(ctx, gx, gy, 0.3, 0.3, 11, 35.4, 19.4, 1.5, '#3a4248');
    B(ctx, gx, gy, 0, 0, 12.5, 36, 20, 1.5, { top: green, left: shade(green, 0.66), right: shade(green, 0.82) });
    top(ctx, gx, gy, 0, 0, 14, 36, 20, (u, w) => (u < 0.6 || u > 35.4 || w < 0.6 || w > 19.4 || Math.abs(w - 10) < 0.2 ? '#f5f6fa' : Math.abs(u - 18) < 0.3 ? '#14583c' : u + w * 1.4 > 30 && u + w * 1.4 < 34 ? shade(green, 1.07) : null));
    paintY(ctx, gx, gy, 20, 0, 36, 13.4, 14, () => '#dfe6e9');
    // net on its clamps
    B(ctx, gx, gy, 17.7, -1, 13, 0.6, 0.8, 5, '#2b3035');
    paintX(ctx, gx, gy, 18, -0.5, 20.5, 14, 18, (u, z) => (z > 17.2 ? '#ffffff' : (u * 2) % 1 < 0.26 || z % 1 < 0.5 ? '#e9eef0' : 'rgba(40,60,60,0.35)'));
    B(ctx, gx, gy, 17.7, 20.2, 13, 0.6, 0.8, 5, '#2b3035');
    // bats at rest
    for (const [i, j, c] of [[5, 15, '#c0392b'], [30, 4, '#2b3035']] as const) {
      drum3(ctx, gx, gy, i, j, 14, 1.4, 0.5, '#8a5a34', undefined, undefined, c);
      B(ctx, gx, gy, i + 1.2, j - 0.3, 14, 1.8, 0.6, 0.6, '#c8965a');
    }
  };
  return prop(36, 20, (ctx, gx, gy, f) => {
    const t = f / 6;
    const i = 3 + (f < 3 ? t * 2 : 2 - t * 2) * 30;
    const h = Math.abs(Math.sin(t * Math.PI * 2)) * 9;
    const s = P(gx, gy, i, 10, 14);
    px(ctx, s.x - 1, s.y - 0.5, 2, 1, 'rgba(10,30,20,0.45)');
    const q = P(gx, gy, i, 10, 16 + h);
    ball(ctx, q.x, q.y, 1.25, 1.25, '#ffa52e');
  }, { frames: 6, fps: 6, base });
}

// ---------------------------------------------------------------- living and decorative things

/** Planted aquarium on a cabinet: gravel, rocks, weeds, fish of three kinds, bubbles, a lit hood. */
export function aquarium(): Sprite {
  const wood = '#4d3222';
  const base: Draw = (ctx, gx, gy) => {
    B(ctx, gx, gy, 0.4, 0.4, 0, 23.2, 7.2, 1.5, '#1c130d');
    B(ctx, gx, gy, 0, 0, 1.5, 24, 8, 10.5, mat(wood, 1.25));
    paintY(ctx, gx, gy, 8, 0, 24, 1.5, 12, (u, z) => {
      const x = u % 8;
      const e = Math.min(x, 8 - x, z - 1.5, 12 - z);
      return e < 0.25 ? '#1c130d' : e > 1 && e < 1.3 ? shade(wood, 0.55) : Math.abs(x - 6.8) < 0.25 && z > 6 && z < 8 ? '#d9ae52' : null;
    });
    B(ctx, gx, gy, 0, 0, 12, 24, 8, 18, { top: '#8fd3ea', left: '#2f86ad', right: '#46a0c4' });
    const water = (f: number, seed: number): Paint => (u, z) => {
      const y = z - 12;
      if (y < 0.5 || y > 17.5) return '#2b3035';
      if (y < 2.5 + Math.sin(u * 0.9 + seed) * 0.7) return pick(['#d9c08a', '#c2a56c', '#e9d6a6', '#a88c58'], h2(Math.floor(u * 4), Math.floor(z * 2), seed));
      const rx = (u - (seed ? 4 : 15)) / 2.4;
      if (rx * rx + ((y - 2) / 4) ** 2 < 1) return h2(Math.floor(u * 2), Math.floor(z), 5) % 4 === 0 ? '#5d6a70' : rx > 0.2 ? '#99a6ab' : '#76848a';
      return shade('#3f9dc6', f * (0.72 + (y / 18) * 0.5 + (Math.sin(u * 1.4 - z * 0.3) > 0.8 ? 0.1 : 0)));
    };
    paintY(ctx, gx, gy, 8, 0, 24, 12, 30, water(0.88, 0));
    paintX(ctx, gx, gy, 24, 0, 8, 12, 30, water(1.02, 2));
    B(ctx, gx, gy, 0, 0, 30, 24, 8, 2, mat('#343c42', 1.3));
    top(ctx, gx, gy, 3, 2, 32, 18, 4, (_, w) => (w > 1.6 && w < 2.4 ? '#23282c' : null));
    paintY(ctx, gx, gy, 8, 0.5, 23.5, 29.3, 30, () => '#f2fbff');
  };
  return prop(24, 8, (ctx, gx, gy, f) => {
    const on = (u: number, z: number) => P(gx, gy, u, 8, z);
    // weeds swaying
    for (const [u, h, c] of [[2.4, 11, '#3f9e52'], [3.6, 8, '#6cc26a'], [5, 13, '#2f8a48'], [18.4, 9, '#c2566a'], [19.6, 12, '#3f9e52'], [21.4, 7, '#6cc26a']] as const)
      for (let t = 0; t < h; t += 0.5) {
        const q = on(u + Math.sin(t * 0.45 + f * 0.78 + u) * 0.05 * t, 14.4 + t);
        px(ctx, q.x - (Math.floor(t) % 2 ? 1 : 0), q.y, 1.5, 0.5, Math.floor(t) % 3 ? c : shade(c, 1.25));
      }
    const fish = (u: number, z: number, dir: number, c: string, stripe: string, L: number) => {
      const q = on(u, z);
      for (let x = -L; x <= L; x += FINE) {
        const h = L * 0.62 * Math.sqrt(Math.max(0, 1 - (x / L) ** 2));
        for (let y = -h; y < h; y += FINE) px(ctx, q.x + x * dir, q.y + x * dir * 0.5 + y, FINE, FINE, Math.abs(x - L * 0.1) < L * 0.2 ? stripe : y < -h * 0.3 ? shade(c, 1.2) : c);
      }
      for (let k = 0; k < L * 0.8; k += FINE) px(ctx, q.x - dir * (L + k), q.y - dir * (L + k) * 0.5 - k * 0.6, FINE, k * 1.2 + 0.5, shade(c, 0.85));
      px(ctx, q.x + dir * L * 0.55, q.y + dir * L * 0.27 - 0.5, 0.5, 0.5, '#14171a');
    };
    const go = (k: number) => 0.5 - 0.5 * Math.cos(((f + k) / 8) * Math.PI * 2);
    const right = (k: number) => (Math.sin(((f + k) / 8) * Math.PI * 2) >= 0 ? 1 : -1);
    fish(4.5 + go(0) * 14, 25, right(0), '#ff8a2b', '#fff3e2', 3);
    fish(6 + go(3) * 11, 20.5, right(3), '#f7d13d', '#3a3a52', 2.2);
    for (let k = 0; k < 4; k++) fish(8 + go(5) * 7 + (k % 2) * 1.6, 23 + (k - 1.5) * 1.6, right(5), '#4fd0e8', '#e2372e', 1.3);
    for (let k = 0; k < 5; k++) {
      const q = on(11.5 + Math.sin(k + f) * 0.3, 15 + ((k * 3 + f * 1.8) % 14));
      px(ctx, q.x, q.y, 1, 1, '#d9f3ff');
    }
    paintY(ctx, gx, gy, 8, 1, 23, 13, 29, (u, z) => (Math.abs(((u + z * 0.35) % 13) - 4) < 0.3 ? 'rgba(255,255,255,0.35)' : null));
  }, { frames: 8, fps: 3, base });
}

/** Floor globe: a lit sphere with real continents, in a brass meridian on a turned stand. */
export function globe(): Sprite {
  // land seen from the Atlantic side: [longitude, latitude, half width, half height] in sphere units
  const LAND = [[-0.62, 0.42, 0.34, 0.26], [-0.45, 0.12, 0.12, 0.14], [-0.34, -0.3, 0.2, 0.36], [0.34, 0.1, 0.26, 0.24], [0.42, -0.22, 0.17, 0.3], [0.36, 0.52, 0.26, 0.16], [0.72, 0.4, 0.26, 0.28], [-0.12, 0.76, 0.16, 0.1]];
  return prop(8, 8, (ctx, gx, gy) => {
    for (let k = 0; k < 3; k++) {
      const an = (k / 3) * Math.PI * 2 + 0.5;
      rod(ctx, P(gx, gy, 4, 4, 4), P(gx, gy, 4 + Math.cos(an) * 2.8, 4 + Math.sin(an) * 2.8, 0.5), 1.5, '#6d452a');
    }
    drum3(ctx, gx, gy, 4, 4, 3, 0.9, 1.5, '#7a4e30');
    drum3(ctx, gx, gy, 4, 4, 4.5, 0.55, 5, '#6d452a', (_, z) => (z > 2 && z < 3 ? '#a87a4a' : null));
    const c = P(gx, gy, 4, 4, 17.5);
    const R = 7;
    for (let t = -0.25; t < 1.3; t += 0.01) for (const r of [R + 0.75, R + 1.25]) px(ctx, c.x + Math.cos(t * Math.PI + 0.35) * r, c.y + Math.sin(t * Math.PI + 0.35) * r, 0.5, 0.5, r > R + 1 ? '#a87f36' : '#f0cd74');
    ball(ctx, c.x, c.y, R, R, '#2f7fc4', (nx, ny) => {
      const lat = -ny * 0.93 + nx * 0.36; // axis tilt
      const lon = nx * 0.93 + ny * 0.36;
      const w = Math.sin(lon * 17 + lat * 5) * 0.05 + Math.sin(lat * 23) * 0.04;
      if (lat > 0.9 || lat < -0.88) return '#eef5f8';
      for (const [x, y, a, b] of LAND) if (((lon - x) / a) ** 2 + ((lat - y) / b) ** 2 < 1 + w * 5) return Math.abs(lat - 0.2) < 0.12 && lon > 0 ? '#d9b45a' : lat > 0.5 ? '#5f9a58' : '#4bab57';
      return Math.abs(lat) < 0.035 ? '#5aa3dc' : null;
    });
  });
}

/** A ring of torn space: glowing rim, swirling throat, sparks. */
export function portal(): Sprite {
  return prop(10, 6, (ctx, gx, gy, f) => {
    const c = P(gx, gy, 5, 3, 22);
    const C = ['#3a2a9c', '#6c5ce7', '#a29bfe', '#24c7d6', '#b6f6ff'];
    for (let y = -20; y < 20; y += FINE)
      for (let x = -11; x < 11; x += FINE) {
        const d = Math.hypot(x / 10.5, y / 19.5);
        if (d > 1) continue;
        const an = Math.atan2(y / 19.5, x / 10.5) / (2 * Math.PI);
        const s = (((an * 3 + d * 2.2 - f / 4) % 1) + 1) % 1;
        const col = d > 0.93 ? '#e9fbff' : d > 0.85 ? '#7ee9f7' : d < 0.13 ? '#ffffff' : d < 0.24 ? '#d8f8ff' : C[Math.min(4, Math.floor(s * 3.4 + (1 - d) * 1.6))];
        px(ctx, c.x + x, c.y + y, FINE, FINE, col);
      }
    for (let k = 0; k < 9; k++) {
      const an = (k / 9) * Math.PI * 2 + f * 0.17;
      px(ctx, c.x + Math.cos(an) * (12 + (k % 3)), c.y + Math.sin(an) * (21 + (k % 2)), 1, 1, C[2 + (k % 3)]);
    }
  }, { frames: 4, fps: 6 });
}

/** A cat on its feet, looking our way; the tail curls from side to side. */
export function cat(p: Params): Sprite {
  const col = String(p.c ?? '#f39c12');
  const dark = parseInt(col.slice(1, 3), 16) < 90;
  const stripe = shade(col, dark ? 1.18 : 0.74);
  const belly = dark ? shade(col, 1.1) : shade(col, 1.6);
  return prop(6, 4, (ctx, gx, gy, f) => {
    const q = P(gx, gy, 3, 2, 0);
    // tail: a curve that sways
    for (let t = 0; t < 1; t += 0.05) {
      const x = q.x - 5 - Math.sin(t * 2.4) * (2 + f);
      const y = q.y - 7 - t * 7;
      px(ctx, x, y, 1.5, 1, t > 0.85 ? belly : Math.floor(t * 8) % 2 ? col : stripe);
    }
    for (const [x, y] of [[-4, -1.5], [2.5, 1]]) px(ctx, q.x + x, q.y + y - 3.5, 1.5, 4, shade(col, 0.66)); // far legs
    ball(ctx, q.x - 0.5, q.y - 5.5, 6, 3.4, col, (nx, ny) => (ny > 0.55 ? belly : Math.sin(nx * 14) > 0.6 && ny < 0.25 ? stripe : null));
    for (const [x, y] of [[-4.5, 0], [3, 2]]) {
      px(ctx, q.x + x, q.y + y - 4, 1.5, 4, col);
      px(ctx, q.x + x, q.y + y - 0.5, 2, 1, belly);
    }
    const h = { x: q.x + 5.5, y: q.y - 8 };
    for (const s of [-1, 1]) for (let k = 0; k < 3; k += 0.5) px(ctx, h.x + s * 2 - (3 - k) * 0.35, h.y - 2.6 - k, (3 - k) * 0.7, 0.5, k > 0.4 && k < 1.6 ? '#e79a9a' : col);
    ball(ctx, h.x, h.y, 3.4, 3, col, (nx, ny) => (ny > 0.35 && Math.abs(nx) < 0.5 ? belly : ny < -0.4 && Math.abs(nx) < 0.5 && Math.floor(nx * 8) % 2 === 0 ? stripe : null));
    for (const s of [-1.8, 0.8]) {
      px(ctx, h.x + s, h.y - 0.5, 1, 1, '#c8e06a');
      px(ctx, h.x + s + 0.5, h.y - 0.5, 0.5, 1, '#14171a');
    }
    px(ctx, h.x - 0.5, h.y + 0.8, 1, 0.5, '#d9707a');
  }, { frames: 2, fps: 2 });
}

