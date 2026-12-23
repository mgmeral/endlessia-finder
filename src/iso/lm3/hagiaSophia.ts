/**
 * Hagia Sophia (Ayasofya, İstanbul), seen from the south-east. The nave runs along X: the great
 * shallow dome sits on a ring of forty windows, the half dome and the apse step down toward +X
 * (east), and the +Y (south) side shows the huge arch filled with windows between two tower-like
 * buttresses. Three minarets are pale stone, the south-eastern one is slender red brick. Domed
 * sultans' tombs stand in the garden to the south.
 * The minarets at (62, 6) and (6, 62) carry the mahya wire (see landmarkProps.ts): keep them there.
 */
import { B, P, cone, poly, prop, type LandmarkSprite } from '../landmarkProps';
import { dome3, drum3, inArch, paintX, paintY } from '../fine';
import { h2, px, shade, type C2 } from '../raster';

const PINK = '#dca38a';
const STONE = '#d8cdb8';
const BRICK = '#c07a5c';
const LEAD = '#98a5b1';
const GLASS = '#3b4658';
const GOLD = '#f1c40f';
const MINARET_H = 118;

const walls = (c: string, top = LEAD) => ({ top, left: shade(c, 0.78), right: shade(c, 0.95) });

/** Weathered plaster: soft patches, a few bare brick courses, damp near the ground. */
function plaster(c: string, face: number, seed: number) {
  const base = shade(c, face);
  return (u: number, z: number): string => {
    const n = h2(Math.floor(u / 3), Math.floor(z / 5), seed) % 9;
    if (n === 0) return shade(base, 0.93);
    if (n === 1) return shade(base, 1.07);
    if (Math.floor(z) % 6 === 0 && h2(Math.floor(u / 5), Math.floor(z / 6), seed + 1) % 3 === 0) return shade(base, 0.88);
    return base;
  };
}

/** A round-headed window with a pale surround; null outside it. */
function windowAt(u: number, z: number, cu: number, w: number, zb: number, zs: number, surround: string): string | null {
  if (inArch(u, z, cu, w, zb, zs)) return Math.abs(u - cu) < 0.13 && w > 0.8 ? shade(GLASS, 1.35) : z > zs ? shade(GLASS, 0.8) : GLASS;
  if (inArch(u, z, cu, w + 0.4, zb - 0.8, zs)) return surround;
  return null;
}

function finial(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, h: number) {
  const q = P(gx, gy, i, j, z);
  px(ctx, q.x - 0.5, q.y - h, 1, h, GOLD);
  px(ctx, q.x - 1, q.y - h * 0.45, 2, 1.5, shade(GOLD, 1.25));
  px(ctx, q.x - 1, q.y - h - 0.5, 2, 1, GOLD);
}

function minaret(ctx: C2, gx: number, gy: number, i: number, j: number, c: string, r: number, brick = false) {
  const foot = 22;
  B(ctx, gx, gy, i - r - 1, j - r - 1, 4, 2 * r + 2, 2 * r + 2, foot, walls(brick ? STONE : c, shade(c, 1.05)));
  const courses = (_: number, z: number) => (Math.floor(z) % 4 === 0 ? shade(c, 0.9) : null);
  const flutes = (az: number, z: number) => (Math.floor(az * 24) % 2 ? shade(c, 0.93) : Math.floor(z) % 9 === 0 ? shade(c, 0.88) : null);
  const top = MINARET_H + 4;
  const gallery = 4 + MINARET_H * 0.74;
  drum3(ctx, gx, gy, i, j, 4 + foot, r + 0.35, 5, c);
  drum3(ctx, gx, gy, i, j, 9 + foot, r, gallery - 9 - foot, c, brick ? courses : flutes);
  // the gallery: corbels, a pierced parapet, then the thinner upper shaft
  drum3(ctx, gx, gy, i, j, gallery - 4, r + 0.35, 2, shade(c, 0.86));
  drum3(ctx, gx, gy, i, j, gallery - 2, r + 0.7, 2, shade(c, 0.92));
  drum3(ctx, gx, gy, i, j, gallery, r + 1, 4.5, shade(STONE, 1.05), (az, z) => (z > 1 && z < 3.5 && Math.floor(az * 40) % 2 ? shade(STONE, 0.72) : null), undefined, shade(c, 0.7));
  drum3(ctx, gx, gy, i, j, gallery + 1, r - 0.3, top - gallery - 1, c, brick ? courses : flutes);
  drum3(ctx, gx, gy, i, j, top - 2, r, 2, shade(STONE, 1.1));
  const q = P(gx, gy, i, j, top);
  cone(ctx, q.x, q.y + 1, 2.83 * r + 0.5, 21, '#6f7f90');
  finial(ctx, gx, gy, i, j, top + 19, 6);
}

/** Domed tomb in the garden. */
function tomb(ctx: C2, gx: number, gy: number, i: number, j: number, r: number) {
  drum3(ctx, gx, gy, i, j, 4, r, 15, '#e6dfd0', (az, z) => {
    const s = (az * 16) % 1;
    if (z > 13.5) return '#cfc5b0';
    return s > 0.32 && s < 0.68 && ((z > 2 && z < 6) || (z > 8 && z < 12)) ? '#56657a' : null;
  });
  dome3(ctx, gx, gy, i, j, 19, r + 0.3, r * 2.1, LEAD, { ribs: 20 });
  finial(ctx, gx, gy, i, j, 19 + r * 2.1, 4);
}

function tree(ctx: C2, gx: number, gy: number, i: number, j: number, r: number, c: string, seed: number) {
  const q = P(gx, gy, i, j, 4);
  px(ctx, q.x - 1, q.y - 6, 2, 6, '#5d4030');
  for (let k = 0; k < 110; k++) {
    const hv = h2(k, seed);
    const a = (hv % 628) / 100;
    const d = Math.sqrt(((hv >>> 10) % 100) / 100) * r;
    const x = Math.cos(a) * d;
    const y = Math.sin(a) * d * 0.95;
    px(ctx, q.x + x - 1, q.y - 6 - r + y, 2, 1.5, shade(c, y + (hv % 3) < -r * 0.2 + 1 - x * 0.2 ? 1.18 : y > r * 0.35 ? 0.66 : 0.9));
  }
}

export function hagiaSophia(): LandmarkSprite {
  const a = 68;
  return prop(a, a, (ctx, gx, gy) => {
    // terrace: paving with lawns along the south and east sides
    B(ctx, gx, gy, 0, 0, 0, a, a, 4, { top: '#c9c0ae', left: '#8f8676', right: '#a89f8d' });
    B(ctx, gx, gy, 10, 58, 4, 48, 8.5, 0.5, { top: '#7fa653', left: '#5f8040', right: '#6c9148', edge: false });
    B(ctx, gx, gy, 60, 12, 4, 6, 40, 0.5, { top: '#7fa653', left: '#5f8040', right: '#6c9148', edge: false });

    minaret(ctx, gx, gy, 6, 6, STONE, 1.9);
    minaret(ctx, gx, gy, 62, 6, STONE, 1.6);

    // ---- north buttresses, mostly hidden behind the nave
    for (const i of [15, 43]) B(ctx, gx, gy, i, 9, 4, 7, 10, 48, walls(PINK));

    // ---- aisles and galleries: a broad, low block with a lead roof
    const AH = 22;
    B(ctx, gx, gy, 8, 12, 4, 50, 44, AH, walls(PINK));
    const south = plaster(PINK, 0.78, 3);
    const east = plaster(PINK, 0.95, 5);
    paintY(ctx, gx, gy, 56, 8, 58, 4, 4 + AH, (u, z) => {
      if (z < 7) return shade(STONE, 0.7);
      if (z > 3 + AH || Math.abs(z - 15) < 0.6) return shade(STONE, 0.86);
      const cu = Math.floor(u / 4) * 4 + 2;
      return windowAt(u, z, cu, 0.75, 9, 11.5, shade(PINK, 0.95)) ?? windowAt(u, z, cu, 0.75, 17.5, 20.5, shade(PINK, 0.95)) ?? south(u, z);
    });
    paintX(ctx, gx, gy, 58, 12, 56, 4, 4 + AH, (u, z) => {
      if (z < 8) return shade(STONE, 0.9);
      if (z > 3 + AH || Math.abs(z - 15) < 0.6) return shade(STONE, 1.05);
      const cu = Math.floor(u / 4) * 4 + 2;
      return windowAt(u, z, cu, 0.75, 9.5, 12, shade(PINK, 1.12)) ?? windowAt(u, z, cu, 0.75, 17.5, 20.5, shade(PINK, 1.12)) ?? east(u, z);
    });
    // standing seams of the lead roof
    for (let k = 10; k < 58; k += 2)
      for (let j = 12; j < 56; j += 0.5) {
        const q = P(gx, gy, k, j, 4 + AH);
        px(ctx, q.x, q.y, 0.5, 0.5, shade(LEAD, 0.88));
      }

    // ---- the nave: a tall square carrying the dome
    const z0 = 4 + AH;
    const NT = 53;
    B(ctx, gx, gy, 19, 19, z0, 28, 28, NT - z0, walls(PINK));
    const nave = plaster(PINK, 0.78, 11);
    paintY(ctx, gx, gy, 47, 19, 47, z0, NT, (u, z) => {
      if (z > NT - 1.5) return shade(STONE, 0.88);
      const w = 9.2;
      const zs = z0 + 4;
      if (inArch(u, z, 33, w, z0, zs)) {
        // the tympanum sits back in the shade of the arch, pierced by rows of windows
        if (!inArch(u + 0.7, z + 1.4, 33, w, z0 - 2, zs)) return shade(BRICK, 0.55);
        const hit =
          windowAt(u, z, 33 + Math.round((u - 33) / 2.5) * 2.5, 0.72, z0 + 3, z0 + 6, shade(PINK, 0.86)) ??
          (Math.abs(u - 33) < 6.3 ? windowAt(u, z, 33 + Math.round((u - 33) / 2.5) * 2.5, 0.72, z0 + 10, z0 + 13, shade(PINK, 0.86)) : null) ??
          (Math.abs(u - 33) < 3.4 ? windowAt(u, z, 33 + Math.round((u - 33) / 2.5) * 2.5, 0.6, z0 + 17, z0 + 19, shade(PINK, 0.86)) : null);
        return hit ?? shade(BRICK, z > z0 + 15 ? 0.72 : 0.8);
      }
      if (inArch(u, z, 33, w + 1.1, z0, zs)) return (Math.floor(Math.atan2(z - zs, (u - 33) * 2.2) * 14) & 1) === 0 ? shade(STONE, 0.92) : shade(BRICK, 0.86);
      return nave(u, z);
    });
    paintX(ctx, gx, gy, 47, 19, 47, z0, NT, (u, z) => (z > NT - 1.5 ? shade(STONE, 1.08) : plaster(PINK, 0.95, 13)(u, z)));

    // ---- east end: small domes, the great half dome on its curved wall, then the apse
    const eastward = (di: number) => di >= 0;
    const ringed = (n: number, zb: number, zt: number, wall: string) => (az: number, z: number) => {
      const s = (az * n) % 1;
      return z > zb && z < zt && s > 0.3 && s < 0.7 ? GLASS : z > zt + 1.5 ? shade(STONE, 1.02) : wall;
    };
    const nook = (j: number) => {
      drum3(ctx, gx, gy, 49, j, z0, 5, 8, PINK, ringed(18, 2, 5.5, PINK));
      dome3(ctx, gx, gy, 49, j, z0 + 8, 5.2, 9, LEAD, { ribs: 20 });
    };
    nook(22);
    drum3(ctx, gx, gy, 47, 33, z0, 10.6, 11, PINK, ringed(34, 3, 8, PINK), eastward);
    dome3(ctx, gx, gy, 47, 33, z0 + 11, 11, 14, LEAD, { ribs: 40, keep: eastward });
    nook(44);
    drum3(ctx, gx, gy, 58, 33, 4, 4.6, 26, PINK, (az, z) => {
      const s = (az * 14) % 1;
      const lit = (z > 7 && z < 12) || (z > 16 && z < 21);
      return z < 4 ? STONE : z > 24.5 ? shade(STONE, 1.05) : lit && s > 0.28 && s < 0.72 ? GLASS : null;
    }, eastward);
    dome3(ctx, gx, gy, 58, 33, 30, 4.9, 8, LEAD, { ribs: 20, keep: eastward });

    // ---- the great dome: forty windows between short buttresses, then the ribbed shell
    drum3(ctx, gx, gy, 33, 33, NT, 13.4, 2, shade(STONE, 1.02), undefined, undefined, shade(LEAD, 0.8));
    drum3(ctx, gx, gy, 33, 33, NT + 2, 12.6, 8, LEAD, (az, z) => {
      const s = (az * 40) % 1;
      if (z > 6.8) return shade(LEAD, 1.15);
      return s < 0.4 ? shade(LEAD, 0.92) : z < 1 ? shade(STONE, 0.9) : z > 5.2 && (s < 0.5 || s > 0.9) ? STONE : '#2f3a4a';
    });
    dome3(ctx, gx, gy, 33, 33, NT + 10, 12.4, 21, shade(LEAD, 1.08), { ribs: 40 });
    finial(ctx, gx, gy, 33, 33, NT + 31, 9);

    // ---- the pair of tower buttresses framing the southern arch
    for (const i of [15.5, 43.5]) {
      B(ctx, gx, gy, i, 45, 4, 7, 12.5, 46, walls(PINK));
      const f = plaster(PINK, 0.78, Math.floor(i));
      paintY(ctx, gx, gy, 57.5, i, i + 7, 4, 50, (u, z) => {
        if (z < 8) return shade(STONE, 0.72);
        if (u < i + 0.5 || u > i + 6.5) return shade(PINK, 0.88);
        return windowAt(u, z, i + 3.5, 0.7, 20, 23.5, shade(PINK, 0.95)) ?? windowAt(u, z, i + 3.5, 0.7, 34, 37.5, shade(PINK, 0.95)) ?? f(u, z);
      });
      paintX(ctx, gx, gy, i + 7, 45, 57.5, z0, 50, (u, z) => plaster(PINK, 0.95, 21)(u, z));
      // rounded gable with a lead cap
      for (let j = 45; j <= 57.5; j += 0.5)
        for (let u = 0; u < 7; u += 0.25) {
          const z = 50 + Math.sqrt(Math.max(0, 1 - ((u - 3.5) / 3.5) ** 2)) * 7;
          const q = P(gx, gy, i + u, j, 0);
          px(ctx, q.x - 0.5, q.y - z, 1, z - 49, j >= 57.5 ? shade(PINK, 0.8) : shade(LEAD, u < 2 ? 0.82 : u < 5 ? 1.02 : 1.14));
        }
      const m = P(gx, gy, i + 3.5, 57.5, 51);
      px(ctx, m.x - 1, m.y - 2.5, 2, 2, shade(STONE, 0.95));
    }

    // ---- sloping stone buttresses against the east wall
    for (const j of [15, 24, 42, 50]) {
      const t0 = P(gx, gy, 58, j, 22);
      const t1 = P(gx, gy, 58, j + 2.5, 22);
      const b0 = P(gx, gy, 64, j, 4);
      const b1 = P(gx, gy, 64, j + 2.5, 4);
      const w1 = P(gx, gy, 58, j + 2.5, 4);
      poly(ctx, [[t1.x, t1.y], [w1.x, w1.y], [b1.x, b1.y]], shade(STONE, 0.74));
      poly(ctx, [[t0.x, t0.y], [t1.x, t1.y], [b1.x, b1.y], [b0.x, b0.y]], shade(STONE, 1.08));
    }

    // ---- the garden and the near minarets
    tomb(ctx, gx, gy, 17, 63, 4.4);
    tomb(ctx, gx, gy, 30, 63.4, 3.8);
    minaret(ctx, gx, gy, 6, 62, STONE, 1.9);
    tree(ctx, gx, gy, 40, 63, 7, '#5f8f3e', 4);
    tree(ctx, gx, gy, 49, 64, 6, '#b5723a', 9);
    tree(ctx, gx, gy, 64, 19, 6, '#5f8f3e', 7);
    tree(ctx, gx, gy, 64, 46, 5, '#76993f', 2);
    minaret(ctx, gx, gy, 62.5, 61.5, BRICK, 1.4, true);
  });
}
