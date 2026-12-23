/**
 * Isometric people, 3/4 view. Two drawings cover all four directions:
 *  front = facing +X (towards the viewer, down-right); mirrored it faces +Y (down-left)
 *  back  = facing -X (away, up-left);                 mirrored it faces -Y (up-right)
 * Canvas 36 x 52, feet centre at (18, 50) (room above the head for umbrellas).
 */
import type { IsoPose } from '../../shared/world/iso/types';
import type { CharacterLook } from '../../shared/world/types';
import { h2, hiCanvas, outline, px, shade, type C2 } from './raster';

export const PW = 36;
export const PH = 52;
export const PAX = 18;
export const PAY = 50;

export const POSE_FRAMES: Record<IsoPose, number> = {
  stand: 2, chat: 2, walk: 4, typeBack: 2, standType: 2, call: 2, sit: 2, coffee: 2, phone: 2, play: 2, cut: 2, fix: 2, carry: 4, spray: 3, dance: 4, swim: 2, guitar: 2, fish: 2, climb: 2,
  sitChat: 2, sitPhone: 2, sitCoffee: 2,
};
export const POSE_FPS: Record<IsoPose, number> = {
  stand: 0.6, chat: 3, walk: 8, typeBack: 6, standType: 6, call: 3, sit: 0.5, coffee: 0.8, phone: 1.2, play: 5, cut: 5, fix: 2, carry: 8, spray: 8, dance: 6, swim: 2, guitar: 6, fish: 0.6, climb: 2,
  sitChat: 3, sitPhone: 1.2, sitCoffee: 0.8,
};
const SEATED: IsoPose[] = ['typeBack', 'call', 'sit', 'play', 'fish', 'sitChat', 'sitPhone', 'sitCoffee'];
/** Same arms as the standing pose, on a seat. */
const UPPER: Partial<Record<IsoPose, IsoPose>> = { sitChat: 'chat', sitPhone: 'phone', sitCoffee: 'coffee' };

type Pen = (x: number, y: number, w: number, h: number, c: string) => void;

/** Rounded limb from (x0, y0) to (x1, y1): dark on the left, lit on the right. */
function tube(S: Pen, x0: number, y0: number, x1: number, y1: number, w0: number, w1: number, c: string) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = dx * dx + dy * dy || 1;
  const m = Math.max(w0, w1) / 2 + 0.5;
  const snap = (v: number) => Math.floor(v * 2) / 2;
  const tones = [shade(c, 0.72), c, shade(c, 1.13)];
  for (let y = snap(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y += 0.5)
    for (let x = snap(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x += 0.5) {
      const X = x + 0.25 - x0;
      const Y = y + 0.25 - y0;
      const t = Math.max(0, Math.min(1, (X * dx + Y * dy) / len));
      const r = (w0 + (w1 - w0) * t) / 2;
      const ox = X - dx * t;
      const oy = Y - dy * t;
      if (ox * ox + oy * oy > r * r) continue;
      S(x, y, 0.5, 0.5, tones[ox < -r * 0.25 ? 0 : ox > r * 0.5 ? 2 : 1]);
    }
}
/** A body part given by its left and right edge per height, shaded round. */
function mass(S: Pen, y0: number, y1: number, l: (t: number) => number, r: (t: number) => number, c: string) {
  const tones = [shade(c, 0.7), shade(c, 0.88), c, shade(c, 1.12)];
  for (let y = y0; y < y1; y += 0.5) {
    const t = (y - y0) / Math.max(0.5, y1 - y0);
    const a = Math.round(l(t) * 2) / 2;
    const b = Math.round(r(t) * 2) / 2;
    for (let x = a; x < b; x += 0.5) {
      const u = (x - a) / (b - a);
      S(x, y, 0.5, 0.5, tones[u < 0.17 ? 0 : u < 0.36 ? 1 : u < 0.8 ? 2 : 3]);
    }
  }
}
/** The skull, 7 wide and 8 tall with a narrower jaw; `grow` widens it for hair and hats. */
function skull(hy: number, grow: number, fn: (x: number, y: number, side: number) => void) {
  for (let y = hy - 1.5; y < hy + 9; y += 0.5)
    for (let x = -5; x < 5.5; x += 0.5) {
      const v = (y + 0.25 - (hy + 3.8)) / (4 + grow);
      const jaw = v > 0.25 ? 1 - (v - 0.25) * 0.42 : 1;
      const u = (x + 0.25 - 0.4) / ((3.5 + grow) * jaw);
      if (u * u + v * v <= 1) fn(x, y, u);
    }
}

function hair(S: Pen, L: CharacterLook, hy: number, back: boolean) {
  const h = L.hair;
  const d = shade(h, 0.7);
  const hi = shade(h, 1.18);
  const strand = (x: number, y: number, u: number) => (u < -0.45 || h2(x * 2 + 40, Math.floor(y / 1.5) + 60, 7) % 6 === 0 ? d : u > 0.05 && u < 0.5 && y < hy + 1 ? hi : h);
  const line = back ? 6.2 : 1.8;
  const crop = (x: number, y: number) => y < hy + line || (!back && x < -1.7 && y < hy + 3.6);
  const cover = (grow: number, on: (x: number, y: number) => boolean, col: (x: number, y: number, u: number) => string) =>
    skull(hy, grow, (x, y, u) => { if (on(x, y)) S(x, y, 0.5, 0.5, col(x, y, u)); });
  const round = (c: string) => (_x: number, y: number, u: number) => shade(c, u < -0.4 ? 0.74 : u > 0.25 && y < hy + 1 ? 1.15 : 1);
  switch (L.hairStyle) {
    case 'bald': S(0.5, hy + 0.5, 1.5, 0.5, shade(L.skin, 1.25)); break;
    case 'cap':
      cover(0.2, crop, strand);
      cover(0.6, (_x, y) => y < hy + 2, round(L.shirt));
      if (back) S(-1.5, hy + 1.5, 3.5, 0.5, shade(L.shirt, 0.55));
      else { S(0.5, hy + 1.5, 5.5, 1, shade(L.shirt, 0.62)); S(1, hy + 1.5, 4.5, 0.5, shade(L.shirt, 0.85)); }
      break;
    case 'helmet': {
      const c = L.shirt === '#f5f6fa' ? '#f5f6fa' : '#f1c40f';
      cover(1, (_x, y) => y < hy + 2, round(c));
      S(-4.5, hy + 1.5, back ? 9.5 : 10.5, 1, shade(c, 0.78));
      S(0, hy - 1.5, 1, 3, shade(c, 1.3));
      break;
    }
    case 'chef':
      cover(0.2, crop, strand);
      mass(S, hy - 6, hy - 1, (t) => -4 + (t < 0.15 ? 1 : t > 0.7 ? 0.5 : 0), (t) => 5 - (t < 0.15 ? 1 : t > 0.7 ? 0.5 : 0), '#f4f4f2');
      mass(S, hy - 1.5, hy + 1.5, () => -3.5, () => 4.5, '#ffffff');
      for (const x of [-2, 0.5, 2.5]) S(x, hy - 5, 0.5, 3, '#d5d8dc');
      break;
    case 'hood': {
      const c = shade(L.coat ?? L.shirt, 0.86);
      cover(1, (x, y) => back || y < hy + 1.2 || x < -1.5 || y > hy + 7.5, round(c));
      break;
    }
    default: {
      const afro = L.hairStyle === 'afro';
      if (L.hairStyle === 'mohawk') {
        cover(0.1, crop, () => shade(L.skin, 0.8));
        mass(S, hy - 3, hy + (back ? 5 : 1.5), () => -0.5, () => 1.5, h);
        break;
      }
      cover(afro ? 1.7 : 0.55, (x, y) => crop(x, y) || (afro && !back && (x < -1.2 || (x > 4 && y < hy + 3))), strand);
      if (!back && !afro) { S(1, hy + 1.5, 2.5, 0.5, h); S(2.5, hy + 2, 1.5, 0.5, d); }
      if (L.hairStyle === 'long') {
        if (back) mass(S, hy + 4, hy + 11, () => -3.5, () => 4.5, h);
        else mass(S, hy + 3, hy + 11, (t) => -4 + t * 0.5, (t) => -1.5 - t * 0.5, h);
        for (let y = hy + 5; y < hy + 10.5; y += 1.5) S(back ? 1 : -3, y, 0.5, 1, d);
      }
      if (L.hairStyle === 'bun') tube(S, back ? 0.5 : -3, hy - 0.8, back ? 0.5 : -3, hy - 0.8, 3.2, 3.2, h);
      if (L.hairStyle === 'ponytail') tube(S, back ? 0.5 : -3.6, hy + 2.5, back ? 1 : -4.4, hy + 9, 2.4, 1.2, h);
    }
  }
  if (L.headphones) {
    skull(hy, 1, (x, y) => { if (y < hy - 0.5) S(x, y, 0.5, 0.5, '#2d3436'); });
    if (back) for (const x of [-4, 3.5]) mass(S, hy + 2.5, hy + 5.5, () => x, () => x + 1.5, '#e17055');
    else mass(S, hy + 2, hy + 5.5, () => -3, () => -0.5, '#e17055');
  }
}

function head(S: Pen, L: CharacterLook, hy: number, back: boolean, blink: boolean, talking: boolean) {
  const k = L.skin;
  const dark = shade(k, 0.72);
  skull(hy, 0, (x, y, u) => S(x, y, 0.5, 0.5, u < -0.55 ? dark : u < -0.2 || y > hy + 7 ? shade(k, 0.88) : u > 0.45 && y < hy + 5 ? shade(k, 1.12) : k));
  if (!back) {
    const ink = '#1d1d24';
    for (const [x, w] of [[0.5, 1], [3, 0.5]]) {
      S(x, hy + 2.8, w + 0.5, 0.5, shade(L.hairStyle === 'bald' ? '#5d4037' : L.hair, 0.7)); // brow
      if (blink) S(x, hy + 4.4, w, 0.5, dark);
      else { S(x, hy + 3.9, w, 1, ink); if (w > 0.5) S(x, hy + 3.9, 0.5, 0.5, '#f5f6fa'); }
    }
    S(2.5, hy + 4, 0.5, 1.5, shade(k, 1.2)); S(2.5, hy + 5.4, 1, 0.5, dark); // nose
    if (talking) S(1.5, hy + 6.3, 1.5, 1, '#7a2e28');
    else S(1.5, hy + 6.5, 1.5, 0.5, shade(k, 0.6));
    S(-2, hy + 3.8, 1, 1.5, shade(k, 0.95)); S(-1.5, hy + 4.2, 0.5, 0.5, dark); // ear
    if (L.glasses) { for (const x of [0, 2.5]) { S(x, hy + 3.5, 1.5, 0.5, '#2d3436'); S(x, hy + 5, 1.5, 0.5, '#2d3436'); } S(-1.5, hy + 3.5, 1.5, 0.5, '#2d3436'); }
    if (L.sunglasses) { S(-1.5, hy + 3.5, 5.5, 0.5, ink); S(0, hy + 3.5, 1.8, 1.5, ink); S(2.5, hy + 3.5, 1.5, 1.5, ink); S(0.5, hy + 3.5, 0.5, 0.5, '#7f8c8d'); }
  }
  hair(S, L, hy, back);
  if (L.beanie) {
    const c = L.beanie;
    skull(hy, 0.8, (x, y, u) => { if (y < hy + 2) S(x, y, 0.5, 0.5, y > hy + 0.6 ? shade(c, 0.72) : shade(c, (u < -0.4 ? 0.8 : 1) * ((x * 2) % 3 === 0 ? 0.9 : 1))); });
    tube(S, 0.5, hy - 1.8, 0.5, hy - 1.8, 2.2, 2.2, shade(c, 1.25));
  }
}

function robot(S: Pen, back: boolean, seated: boolean, f: number) {
  const m = '#aab6c2';
  const md = '#747d8c';
  const y = seated ? 4 : 0;
  if (!seated) { for (const x of [-2, 2.5]) { tube(S, x, -9, x, -2, 2.4, 2, md); mass(S, -2, 0, () => x - 2, () => x + 2, '#3a4150'); } }
  mass(S, -21 + y, -8 + y, (t) => -4.5 + t, (t) => 5 - t, m);
  S(-4, -10.5 + y, 8, 0.5, md);
  if (!back) { S(-1.5, -18.5 + y, 5, 4, '#1e272e'); S(-1, -17 + y, 1 + (f % 3), 0.5, '#7bed9f'); S(-1, -15.5 + y, 2, 0.5, '#ffa502'); }
  else for (const z of [18, 16.5, 15]) S(-2, -z + y, 5, 0.5, md);
  S(-0.5, -22 + y, 2, 1, '#3a4150');
  mass(S, -29 + y, -22 + y, (t) => (t < 0.1 ? -3 : -4), (t) => (t < 0.1 ? 4 : 5), '#d5dde4');
  if (!back) { S(-1.5, -27 + y, 6, 2.5, '#1e272e'); S(-0.5, -26.5 + y, 1, 1, '#4fd8ff'); S(2.5, -26.5 + y, 1, 1, '#4fd8ff'); }
  S(0, -32 + y, 0.5, 3, md); tube(S, 0.25, -32.5 + y, 0.25, -32.5 + y, 1.6, 1.6, f % 2 ? '#2ed573' : '#ffa502');
  for (const x of [-5.5, 6]) { tube(S, x, -19 + y, x, -12 + y, 2.2, 1.8, md); tube(S, x, -11 + y, x, -10.5 + y, 2, 2, '#3a4150'); }
}

function dino(S: Pen, L: CharacterLook, back: boolean, f: number) {
  const g = '#2ecc71';
  const gd = '#1e9e56';
  const st = [2, 0, -2, 0][f % 4];
  S(-4 - st, -9, 4, 9, gd); S(1 + st, -9, 4, 9, g);
  S(-6, -24, 12, 16, g); S(-6, -24, 2, 16, gd);
  if (!back) S(1, -21, 4, 11, '#b8e994');
  S(-11, -14, 6, 4, gd); S(-14, -12, 3, 2, gd);
  for (let i = 0; i < 4; i++) S(-7, -28 + i * 5, 2, 2, '#f6b93b');
  S(-4, -34, 10, 10, g); S(5, -31, 5, 5, g);
  if (!back) { S(-1, -31, 5, 5, L.skin); S(1, -29, 1, 1, '#1d1d24'); S(3, -29, 1, 1, '#1d1d24'); S(6, -27, 4, 1, '#ffffff'); }
}

function drawIsoPerson(ctx: C2, L: CharacterLook, whole: IsoPose, back: boolean, f: number) {
  const S: Pen = (x, y, w, h, c) => px(ctx, PAX + x, PAY + y, w, h, c);
  const seated = SEATED.includes(whole);
  const pose = UPPER[whole] ?? whole;
  if (L.type === 'robot') return robot(S, back, seated, f);
  if (L.type === 'dino') return dino(S, L, back, f);

  if (pose === 'swim') {
    // only head and shoulders above the water, arms paddling
    const sy = f ? -1 : 0;
    S(-6, -5.5 + sy, 13, 1, 'rgba(255,255,255,0.75)'); S(-4.5, -4.5 + sy, 10, 0.5, 'rgba(255,255,255,0.55)');
    mass(S, -9 + sy, -5.5 + sy, (t) => -3 - t * 1.5, (t) => 3.5 + t * 1.5, L.skin);
    tube(S, f ? 4 : -4, -8 + sy, f ? 7.5 : -7, -6 + sy, 2.2, 1.6, L.skin);
    head(S, L, -17 + sy, back, false, false);
    return;
  }
  const kid = !!L.kid;
  const coated = L.top === 'coat' || L.top === 'raincoat' || L.top === 'puffer';
  const body = coated && L.coat ? L.coat : L.shirt;
  const tee = L.top === 'tee' && !coated;
  const walking = pose === 'walk' || pose === 'carry';
  const bob = (walking || pose === 'dance') && f % 2 ? -0.5 : 0;
  const swing = walking ? [1, 0, -1, 0][f % 4] : 0;
  const hip = kid ? -9 : -12.5;
  const th = kid ? 9 : 11;
  const ty = (seated ? (kid ? -15.5 : -19) : hip - th) + bob;

  // ---------------- legs
  const bare = !!L.skirt || L.lower === 'shorts';
  const legC = bare ? L.skin : L.pants;
  if (seated && back) {
    for (const x of [-1.8, 2.3]) { shoe(S, L, x, 0, true); tube(S, x, -6.5, x, -2, 2.8, 2.2, shade(legC, x < 0 ? 0.75 : 0.88)); }
    mass(S, ty + th - 0.5, -5, () => -3.8, () => 4.6, L.lower === 'shorts' || L.skirt ? L.pants : legC);
  } else if (seated) {
    for (const [hx, kx] of [[-1.8, -0.8], [2, 3.2]]) {
      shoe(S, L, kx, 0, false);
      tube(S, kx, -6.5, kx, -2, 2.8, 2.2, kx < 0 ? shade(legC, 0.85) : legC);
      tube(S, hx, -8, kx, -6.8, 3.4, 3.2, bare && !L.skirt ? L.pants : L.skirt ? L.pants : legC);
    }
  } else {
    const leg = (x: number, sw: number, c: string, shorts: string) => {
      const lift = sw < 0 && walking ? 1 : pose === 'climb' && (x > 0 ? f : 1 - f) ? 3 : 0;
      const fx = x + sw * 2.4;
      const fy = sw * 0.8 - lift;
      const kx = x + sw * 0.9 + (lift ? 0.8 : 0.2);
      const ky = hip / 2 - 0.5 - lift * 0.4;
      shoe(S, L, fx, fy, back);
      tube(S, kx, ky, fx, fy - 2, 2.7, 2.1, c);
      tube(S, x, hip + 0.8, kx, ky, 3.6, 2.8, c);
      if (L.lower === 'shorts' && !L.skirt) tube(S, x, hip + 0.8, kx, ky - 1, 4, 3.6, shorts);
      else if (!bare) { S(kx - 0.5, ky + 0.5, 1.5, 0.5, shade(c, 0.8)); } // crease at the knee
    };
    leg(-1.5, -swing, shade(legC, 0.84), shade(L.pants, 0.84));
    leg(2.1, swing, legC, L.pants);
    if (L.skirt) {
      mass(S, hip - 0.5, hip + 4.5, (t) => -3 - t * 1.4, (t) => 3.8 + t * 1.4, L.pants);
      for (const x of [-2, 0.5, 2.5]) S(x, hip + 1.5, 0.5, 3, shade(L.pants, 0.8));
    }
  }

  // ---------------- torso: shoulders, waist, hem
  const wide = L.top === 'puffer' ? 1 : coated ? 0.5 : 0;
  const slope = (t: number) => (t < 0.05 ? 1.6 : t < 0.1 ? 0.7 : 0);
  S(-1, ty - 1.5, 3, 2.5, shade(L.skin, 0.78)); // neck
  mass(S, ty, ty + th, (t) => -4 - wide + slope(t) + Math.sin(t * 2.6) * 0.9, (t) => 4.8 + wide - slope(t) - Math.sin(t * 2.6) * 0.8, body);
  const fold = shade(body, 0.8);
  if (coated) {
    // the coat hangs below the waist (raincoats and long coats to the knee)
    const hem = L.top === 'puffer' ? 2 : kid ? 3 : 5;
    if (!seated) mass(S, ty + th, ty + th + hem, (t) => -3.6 - wide - t * 0.6, (t) => 4.4 + wide + t * 0.6, body);
    if (L.top === 'puffer') for (let q = 2.5; q < th + 1; q += 2.5) { S(-4, ty + q, 9, 0.5, shade(body, 0.76)); S(-3, ty + q + 0.5, 7, 0.5, shade(body, 1.14)); }
  } else {
    S(-2.5, ty + th * 0.62, 2, 0.5, fold); S(1.5, ty + th * 0.75, 2, 0.5, fold); S(-3, ty + th - 0.5, 7, 0.5, L.skirt ? fold : '#2b2320'); // folds, belt
  }
  if (L.top === 'sweater') { S(-3.5, ty + th - 1.5, 8, 1.5, shade(body, 0.85)); for (let x = -3; x < 4; x += 1) S(x, ty + th - 1.5, 0.5, 1.5, shade(body, 0.7)); }
  if (!back) {
    if (coated) {
      S(0, ty, 2.5, 2.5, L.shirt); S(-0.5, ty, 0.5, 3, shade(body, 0.7)); S(2.5, ty, 0.5, 3, shade(body, 0.7)); // lapels
      S(1, ty + 2.5, 0.5, th + 1, shade(body, 0.62));
      for (let q = 4; q < th; q += 2.5) S(1.8, ty + q, 0.5, 0.5, '#2b2320');
    } else if (L.top === 'shirt') {
      S(-0.5, ty, 1, 1, shade(body, 1.3)); S(1.5, ty, 1, 1, shade(body, 1.3)); S(1, ty + 1, 0.5, th - 2, fold);
    } else { S(-0.5, ty, 2.5, 0.5, L.skin); S(0, ty + 0.5, 1.5, 0.5, fold); } // round neck
    if (L.shirt === '#ecf0f1' && !coated) { S(0.5, ty + 0.5, 1, 5.5, '#b03a2e'); S(1, ty + 0.5, 0.5, 5, '#d35445'); }
  } else { S(0.5, ty + 2, 0.5, th - 4, fold); S(-1, ty, 3, 0.5, fold); }
  if (L.scarf) {
    mass(S, ty - 1, ty + 1, () => -2.5, () => 3.5, L.scarf);
    mass(S, ty + 1, ty + 6, () => (back ? -2.5 : 1), () => (back ? -0.5 : 3), shade(L.scarf, 0.88));
    S(back ? -2.5 : 1, ty + 5.5, 2, 0.5, shade(L.scarf, 0.6));
  }

  // ---------------- arms: elbow and hand offsets from the shoulder line
  const arm = (left: boolean, ex: number, ey: number, hx: number, hyy: number) => {
    const c = left ? shade(body, 0.82) : body;
    const skin = left ? shade(L.skin, 0.88) : L.skin;
    const sx = left ? -3.6 - wide : 4.4 + wide;
    const w = L.top === 'puffer' ? 3.2 : 2.6;
    const kx = kid ? 0.85 : 1;
    const y = (v: number) => ty + v * kx;
    tube(S, ex, y(ey), hx, y(hyy), w - 0.4, 1.8, tee ? skin : c);
    tube(S, hx, y(hyy), hx, y(hyy) + 0.4, 2, 1.8, skin);
    tube(S, sx, ty + 1.6, ex, y(ey), w, w - 0.4, c);
  };
  const restL = () => arm(true, -5, 5.5 - swing * 0.3, -4.8 + swing * 1.6, 10.5 - Math.abs(swing));
  const restR = () => arm(false, 5.8, 5.5, 5.8 - swing * 1.6, 10.5 - Math.abs(swing));
  // seen from behind, whatever is held in front of the chest is hidden by the body
  const hidden = back && (pose === 'play' || pose === 'guitar' || pose === 'carry');
  if (hidden) {
    if (pose === 'guitar') { for (let q = 0; q < 5; q += 0.5) S(5 + q, ty + 4.5 - q * 0.45, 0.5, 1, '#4e3424'); S(9.5, ty + 1.5, 1.5, 1.5, '#3b2a1e'); }
    if (pose === 'carry') for (const x of [-5.5, 5]) mass(S, ty + 3, ty + 9.5, () => x, () => x + 1, '#7fbdf0');
    arm(true, -5.2, 5, -4.2, 7.5); arm(false, 6, 5, 5, 7.5);
  } else switch (pose) {
    case 'typeBack':
    case 'call':
    case 'standType': {
      const e = f ? 0.5 : 0;
      if (back) { arm(true, -5, 5, -4, 7); arm(false, 5.8, 5, 4.8, 6.5 + e); } else { arm(true, -4.6, 5.5, -0.5, 7 - e); arm(false, 5.6, 5.5, 5.5, 7 + e); }
      break;
    }
    case 'chat':
      restL();
      if (f) arm(false, 6.2, 4.5, 7, 0); else arm(false, 6, 5, 7, 6.5);
      break;
    case 'coffee': {
      const up = f ? -1.5 : 4;
      restL(); arm(false, 6, 5, 4.6, up + 1.5);
      mass(S, ty + up - 1, ty + up + 1.5, () => 4, () => 6, '#f5f6fa'); S(4, ty + up - 1, 2, 0.5, '#6b4a32');
      break;
    }
    case 'phone':
      restL(); arm(false, 6.6, 2.5, 4.8, -3); S(4, ty - 6, 1, 3.5, '#22272b'); S(4.5, ty - 5.5, 0.5, 2.5, '#74b9ff');
      break;
    case 'play':
      arm(true, -4.4, 5.5, -0.5, 7.5); arm(false, 5.8, 5.5, 3.5, 7.5);
      mass(S, ty + 6.5, ty + 8.5, () => -1.5, () => 4.5, '#3a4147'); S(f ? 2.5 : 0, ty + 7, 0.5, 0.5, '#ff4757'); S(3.5, ty + 7, 0.5, 0.5, '#2ed573');
      break;
    case 'fish': {
      // a rod held out over the water, the line twitching now and then
      arm(true, -4, 5.5, 3, 5); arm(false, 6, 5, 7.5, 3.5);
      for (let q = 0; q < 12; q += 0.5) S(7.5 + q, ty + 2 - q * 0.55, 0.5, 0.5, q < 3 ? '#3b2a1e' : '#8a6240');
      S(19.5, ty - 4.5, 0.5, 9.5 + f, 'rgba(235,240,245,0.8)'); S(19, ty + 5 + f, 1, 1, '#e74c3c');
      break;
    }
    case 'climb':
      // both arms up on the rock, legs pushing alternately
      arm(true, -5.5, -2 + f, -4.5, -8 + f); arm(false, 6.5, -2 - f, 5.5, -7 - f);
      break;
    case 'dance':
      if (f % 2 === 0) { arm(true, -6.5, 0, -6, -6); arm(false, 6.5, 5, 7.5, 9); } else { arm(true, -6, 5, -6.8, 9); arm(false, 7.2, 0, 7, -6); }
      break;
    case 'guitar':
      for (let q = 0; q < 7; q += 0.5) S(3 + q, ty + 5 - q * 0.45, 0.5, 1, '#4e3424');
      S(9.5, ty + 1, 1.5, 1.5, '#3b2a1e');
      tube(S, -2, ty + 7.5, 1.5, ty + 6.2, 5, 3.8, '#a5622e'); tube(S, -0.6, ty + 7, -0.6, ty + 7, 1.6, 1.6, '#2b1d16');
      arm(true, -5.4, 5, -1.5, f ? 6 : 7.5); arm(false, 6.5, 5, 7.5, 3.5);
      break;
    case 'cut':
      restL(); arm(false, 6.6, 3, 6.5, -1);
      S(6.5, ty - 3.5, 3, 0.5, '#ccd3d8'); S(6.5, ty - 2.5 - f * 0.5, 3, 0.5, '#9aa4ab');
      break;
    case 'fix':
      restL(); arm(false, 6.8, 0, 5.5 + f * 0.5, -5);
      S(5 + f * 0.5, ty - 9, 1, 3.5, '#8d999f'); S(4.5 + f * 0.5, ty - 10, 2, 1.5, '#b2bec3'); S(5 + f * 0.5, ty - 10, 1, 0.5, '#5f6b70');
      break;
    case 'carry':
      mass(S, ty + 1.5, ty + 10.5, (t) => (t < 0.08 || t > 0.94 ? -0.5 : -1.5), (t) => (t < 0.08 || t > 0.94 ? 4 : 5), '#7fbdf0');
      S(-1, ty + 4, 5.5, 0.5, '#4a90d9'); S(-1, ty + 7, 5.5, 0.5, '#4a90d9'); S(0.5, ty - 0.5, 2.5, 2, '#2a6fc0');
      arm(true, -5, 5.5, -1, 8.5); arm(false, 6.2, 5.5, 4.5, 8.5);
      break;
    case 'spray':
      restL(); arm(false, 6, 5, 7, 5);
      S(7, ty + 4, 3, 1, '#2d3436'); S(7, ty + 5, 1, 1.5, '#2d3436');
      for (let q = 0; q < 6; q++) S(10 + q * 1.3 + (f % 3) * 0.5, ty + 4.2 + ((q * 7 + f) % 5) * 0.12 * q, 1, 0.5, q % 2 ? 'rgba(165,216,255,0.9)' : 'rgba(116,185,255,0.9)');
      break;
    default:
      restL(); restR();
  }

  // ---------------- head
  const hy = ty - 8;
  const blink = (pose === 'stand' || pose === 'sit') && f === 1;
  const talking = (pose === 'chat' || pose === 'call' || pose === 'phone') && f === 1;
  head(S, L, hy, back, blink, talking);
  if (L.umbrella) umbrella(S, L.umbrella, hy, back, f);
}

/** One shoe with its sole on the ground at y, centred under the leg: sneakers, heels, dress shoes, boots, sandals. */
function shoe(S: Pen, L: CharacterLook, x: number, y: number, back: boolean) {
  const toe = back ? 1.5 : 2.6;
  const low = (c: string, sole: string) => { S(x - 1.5, y - 2, 2.6, 1, shade(c, 0.85)); S(x - 1.5, y - 1.5, 1.5 + toe, 1, c); S(x - 1.5, y - 0.5, 1.5 + toe, 0.5, sole); };
  const shaft = (h: number, c: string) => { mass(S, y - h, y - 1.5, () => x - 1.5, () => x + 1.5, c); low(c, '#1d1512'); };
  switch (L.shoe) {
    case 'sneaker': low(L.shoes, '#f5f6fa'); break;
    case 'heel': {
      const c = L.shoes === '#f5f6fa' ? '#c0392b' : L.shoes;
      S(x - 1, y - 2, 1.5, 1, c); S(x, y - 1.5, toe, 1, c); S(x + 1, y - 0.5, toe - 1, 0.5, c); S(x - 1, y - 1, 0.5, 1, shade(c, 0.7));
      break;
    }
    case 'dress': low('#33231c', '#14100e'); S(x + 0.5, y - 1.5, 1, 0.5, '#6d5040'); break;
    case 'boot': shaft(4, '#6d4c41'); break;
    case 'tallBoot': shaft(7, '#2a2a32'); break;
    case 'sandal': low(L.skin, '#8b5e3c'); S(x, y - 1.5, 0.5, 1, '#8b5e3c'); break;
    default: low(L.shoes, shade(L.shoes, 0.6));
  }
}

/** An open umbrella held over the head (a parasol in the sun). */
function umbrella(S: Pen, c: string, hy: number, back: boolean, f: number) {
  const top = hy - 15 + (f % 2);
  const hx = back ? -5 : 6;
  for (let y = 0; y < 6; y++) {
    const w = [8, 14, 17, 19, 20, 20][y];
    for (let x = -w / 2; x < w / 2; x++) {
      const seg = Math.floor((x + 10) / 5);
      const col = c === 'rainbow' ? ['#e74c3c', '#f39c12', '#f1c40f', '#27ae60'][seg & 3]
        : c === 'dots' ? ((x + y) % 4 === 0 ? '#f5f6fa' : '#e84393')
        : seg % 2 ? shade(c, 0.82) : c;
      S(Math.round(x), top + y, 1, 1, y === 5 ? shade(col, 0.7) : col);
    }
  }
  S(0, top - 2, 1, 2, '#2d3436'); // tip
  for (let x = -10; x < 10; x += 5) S(x, top + 6, 1, 1, '#2d3436'); // rib tips
  S(hx > 0 ? 1 : -1, top + 6, 1, 18, '#3d3d46'); // shaft down to the hand
  S(hx > 0 ? 1 : -2, top + 23, 2, 1, '#3d3d46'); // handle hook
}

const cache = new Map<string, HTMLCanvasElement>();
export function personCanvas(L: CharacterLook, pose: IsoPose, back: boolean, f: number): HTMLCanvasElement {
  const key = JSON.stringify(L) + pose + back + f;
  let c = cache.get(key);
  if (!c) {
    c = outline(hiCanvas(PW, PH, (ctx) => drawIsoPerson(ctx, L, pose, back, f)), 0.38);
    cache.set(key, c);
  }
  return c;
}
