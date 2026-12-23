/**
 * Fourth batch, part A of the landmark drawers (rows in shared/world/rows4/a.ts): Istanbul and
 * Anatolia, the British Isles, France, Italy, Iberia, the Low Countries and Germany. Every arch
 * name ends in "A". Same conventions as landmarkProps.ts: iso boxes and fine pixels, light from the
 * upper right (the +X face is the lit one), painted back to front, deterministic noise from h2.
 */
import { P, R, line, ell, poly, type LandmarkSprite, type Params } from '../landmarkProps';
import { dome3, drum3, inArch } from '../fine';
import { FINE, h2, px, shade, type C2 } from '../raster';
import {
  B, CLOTH, SKIN, TR_FLAG, archesX, archesY, balloon, band, battlements, bicycle, boat, bush, chimney, clamp, cliff, cobbles, column, cone,
  cornice, crowd, cyl, cypress, dabs, dome, faceJ, faceX, faceY, fbm, ferry, flagS, flat, floor, gull, hip, horse, hull, hump, lamp, lathe, lawn, minaret,
  oval, palm, pedimentX, pedimentY, person, pick, pine, plane, poplar, prop, ridge, riverBoat, roofX, roofY, rowboat, shadow, signY, st,
  still, stonePine, surf, terrain, tree, umbrella, vn, wallX, wallY, water, willow, windowsX, windowsY, yacht,
} from './a-kit';

const Sv = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
const PASTEL = ['#e9c0b4', '#ecd9a0', '#b9cfd8', '#cfdcc4', '#e6cfc8', '#d6cbdb', '#efe8da'];
const VIVID = ['#c8483c', '#dfb32c', '#3f86b4', '#3f965a', '#cf7430', '#8a5aa0', '#dd7ba4', '#2b8f7c'];
const TILE_RED = '#b5532f';
const SLATE = '#4f5862';

// ---------------------------------------------------------------- Byzantine brick churches

const BRICK = '#a4553c';
const LEAD = '#8d979e';
/** Brick box with pale stone bands on its visible faces (Byzantine banded masonry). */
function banded(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, brick = BRICK, bandC = '#d3c4a6') {
  B(ctx, gx, gy, i, j, z, a, b, h, st(brick, 'brick'));
  const stone = (u: number, zz: number) => {
    const r = zz - z - 3;
    if (r < 0 || r % 7 > 2.4) return null;
    return shade(bandC, r % 7 < 0.5 ? 0.7 : (u * 0.6 + Math.floor(r / 7)) % 1 < 0.16 ? 0.82 : h2(Math.floor(u * 0.6 + Math.floor(r / 7)), Math.floor(r / 7), 3) % 4 ? 1 : 0.92);
  };
  wallY(ctx, gx, gy, j + b, i, i + a, z, z + h - 1, (u, zz) => { const c = stone(u, zz); return c && shade(c, 0.78); });
  wallX(ctx, gx, gy, i + a, j, j + b, z, z + h - 1, (u, zz) => { const c = stone(u, zz); return c && shade(c, 0.95); });
}
/** Colour of a drum pierced by n round-headed windows between heights z0 and z1. */
const pierced = (n: number, z0: number, z1: number, wall: string, glass = '#33302f') => (az: number, z: number) => {
  const s = Math.abs(((az * n) % 1) - 0.5);
  if (s < 0.2 && z > z0 && z < z1 - (s / 0.2) ** 2 * 1.6) return glass;
  if (s < 0.28 && z > z0 - 0.7 && z < z1 + 1 - (s / 0.28) ** 2 * 1.6) return shade(wall, 1.12);
  return Math.floor(z) % 3 === 0 ? shade(wall, 0.9) : null;
};
/** Windowed drum of radius r steps carrying a ribbed lead dome and a finial. */
function drumDome(ctx: C2, gx: number, gy: number, ci: number, cj: number, z: number, r: number, dh: number, domeH: number, c = BRICK, dc = LEAD, n = 16) {
  drum3(ctx, gx, gy, ci, cj, z, r, dh, c, pierced(n, 1.5, dh - 2, c));
  drum3(ctx, gx, gy, ci, cj, z + dh - 1, r + 0.4, 1.5, shade(c, 1.15));
  dome3(ctx, gx, gy, ci, cj, z + dh, r + 0.3, domeH, dc, { ribs: n });
  const q = P(gx, gy, ci, cj, z + dh + domeH);
  px(ctx, q.x - 0.25, q.y - 4, 0.5, 5, '#d9b13b');
}
function cat(ctx: C2, x: number, y: number) {
  px(ctx, x - 4, y - 0.5, 8, 1, 'rgba(18,20,30,0.25)');
  px(ctx, x - 3, y - 3.5, 5.5, 2.5, '#d07a34');
  px(ctx, x - 2, y - 3.5, 0.5, 2, '#a85a20');
  px(ctx, x, y - 3.5, 0.5, 2, '#a85a20');
  for (const k of [-3, -1.5, 1, 2]) px(ctx, x + k, y - 1.5, 0.5, 1.5, '#b8652a');
  px(ctx, x + 2, y - 5.5, 2.5, 2.5, '#dc8a44');
  px(ctx, x + 2, y - 6, 0.5, 0.5, '#d07a34');
  px(ctx, x + 4, y - 6, 0.5, 0.5, '#d07a34');
  line(ctx, x - 3, y - 3, x - 5.5, y - 6.5, '#d07a34', 0.5);
}
/** Ottoman wooden house: stone footing, painted weatherboards, jettied upper floor, tile roof. */
function woodHouse(ctx: C2, gx: number, gy: number, i: number, j: number, a: number, b: number, h: number, c: string, roof = TILE_RED) {
  const g = Math.min(8, h * 0.4);
  shadow(ctx, gx, gy, i, j, a, b, h);
  B(ctx, gx, gy, i, j, 0, a, b, g, st('#9a8f80'));
  windowsY(ctx, gx, gy, i + 2, i + a - 1, j + b, 2, g, '#4b3c30', 4, 9);
  B(ctx, gx, gy, i, j, g, a, b + 1.5, h - g, st(c, 'wood'));
  for (let u = 1; u < a; u += 2) { const q = P(gx, gy, i + u, j + b, g); line(ctx, q.x, q.y + 2, q.x - 3, q.y + 1, '#5a4636', 0.5); }
  windowsY(ctx, gx, gy, i + 1.5, i + a - 1, j + b + 1.5, g + 2, h - 2, '#41505e', 2.6, 7.5);
  windowsX(ctx, gx, gy, i + a, j + 1.5, j + b, g + 2, h - 2, '#41505e', 2.6, 7.5);
  band(ctx, gx, gy, i, j, a, b + 1.5, h - 1.5, '#efe9dc');
  for (const [u, v] of [[0, b + 1.5], [a, b + 1.5], [a, 0]]) { const q = P(gx, gy, i + u, j + v, g); px(ctx, q.x - 0.5, q.y - h + g, 1, h - g, '#e6dfd0'); }
  hip(ctx, gx, gy, i - 1, j - 1, h, a + 2, b + 3.5, 6, roof);
}

function byzChurch(p: Params): LandmarkSprite {
  const s = Sv(p.style, 'irene');
  const DARK = '#33261f';
  return prop(128, 84, (ctx, gx, gy, f) => {
    if (s === 'irene') {
      // Topkapı's outer wall with the Imperial Gate behind, plane trees, then the great brick basilica
      const W = '#c2b59a';
      lawn(ctx, gx, gy, 0, 6, 128, 78, '#789c54');
      B(ctx, gx, gy, 0, 2, 0, 128, 4, 32, st(W));
      battlements(ctx, gx, gy, 0, 2, 128, 4, 32, W, 4, 3.5);
      B(ctx, gx, gy, 12, 0, 0, 18, 8, 46, st('#d2c8b2'));
      archesY(ctx, gx, gy, 16, 26, 8, 0, 10, 30, 12, '#8d8068');
      archesY(ctx, gx, gy, 18, 24, 8, 0, 6, 20, 12, '#2f2822');
      for (const i of [13, 27]) archesY(ctx, gx, gy, i, i + 2, 8, 6, 2, 10, 4, '#8d8068');
      battlements(ctx, gx, gy, 12, 0, 18, 8, 46, '#d2c8b2', 4, 2.6);
      B(ctx, gx, gy, 100, 0, 0, 12, 10, 44, st(W));
      battlements(ctx, gx, gy, 100, 0, 12, 10, 44, W, 4, 2.6);
      for (const [i, j, r] of [[6, 16, 15], [116, 16, 17], [92, 14, 13]] as const) { const q = P(gx, gy, i, j); plane(ctx, q.x, q.y, r); }
      lawn(ctx, gx, gy, 10, 62, 84, 7, '#c9bda2');
      shadow(ctx, gx, gy, 14, 24, 70, 34, 40);
      // atrium and narthex
      banded(ctx, gx, gy, 10, 28, 0, 16, 26, 20);
      archesY(ctx, gx, gy, 11.5, 26, 54, 0, 3, 12, 4.6, DARK);
      hip(ctx, gx, gy, 9.5, 27.5, 20, 17, 27, 5, LEAD);
      // the aisles, two storeys of windows between brick piers
      banded(ctx, gx, gy, 26, 24, 0, 58, 34, 27);
      for (let i = 26; i <= 82; i += 11) B(ctx, gx, gy, i, 58, 0, 2, 2, 24, st(BRICK, 'brick'));
      archesY(ctx, gx, gy, 29.5, 82, 58, 3, 2.6, 10, 3.65, DARK);
      archesY(ctx, gx, gy, 29.5, 82, 58, 16, 2, 7, 3.65, DARK);
      archesX(ctx, gx, gy, 84, 26, 33, 6, 2.4, 11, 3.6, DARK);
      archesX(ctx, gx, gy, 84, 50, 57, 6, 2.4, 11, 3.6, DARK);
      hip(ctx, gx, gy, 25.5, 23.5, 27, 59, 35, 7, LEAD);
      // the nave above: a great blind arch full of windows under the square of the dome
      banded(ctx, gx, gy, 30, 30, 26, 26, 22, 10);
      const wd = 42.5;
      drum3(ctx, gx, gy, wd - 1, 41, 36, 9, 3, BRICK);
      dome3(ctx, gx, gy, wd - 1, 41, 39, 9.4, 11, LEAD, { ribs: 28 });
      banded(ctx, gx, gy, 52, 28, 24, 28, 26, 24);
      wallY(ctx, gx, gy, 54, 54, 78, 25, 46, (u, z) => {
        if (!inArch(u, z, 66, 10.5, 24, 28)) return inArch(u, z, 66, 11.6, 24, 28) ? shade('#d8caae', Math.floor(Math.atan2(z - 28, (u - 66) * 2.2) * 12) % 2 ? 0.85 : 0.66) : null;
        if (!inArch(u + 0.8, z + 1.2, 66, 10.5, 24, 28)) return shade(BRICK, 0.42);
        const cu = 66 + Math.round((u - 66) / 3.4) * 3.4;
        if (inArch(u, z, cu, 0.95, 27, 33) || (Math.abs(u - 66) < 5.5 && inArch(u, z, cu, 0.85, 38, 41))) return '#2e2a2c';
        return shade(BRICK, Math.floor(z) % 2 ? 0.66 : 0.6);
      });
      archesX(ctx, gx, gy, 80, 32, 50, 34, 2.6, 9, 5, DARK);
      hip(ctx, gx, gy, 51.5, 27.5, 48, 29, 27, 3, LEAD);
      drumDome(ctx, gx, gy, 66, 41, 49, 11, 13, 19, BRICK, LEAD, 20);
      // the apse, polygonal outside, with its three windows
      drum3(ctx, gx, gy, 84, 41, 0, 6.5, 25, BRICK, (az, z) => {
        const c = Math.abs(((az * 13) % 1) - 0.5);
        if (z > 9 && z < 19 && c < 0.2) return DARK;
        return (z - 3) % 7 < 2.4 && z > 3 ? '#d3c4a6' : Math.floor(z) % 2 ? shade(BRICK, 0.92) : null;
      }, (di) => di >= 0);
      dome3(ctx, gx, gy, 84, 41, 25, 6.8, 9, LEAD, { ribs: 20, keep: (di) => di >= 0 });
      crowd(ctx, gx, gy, 8, 62, 110, 12, 22, 3, 0, f);
      for (const [i, j, r] of [[8, 74, 14], [110, 68, 16], [98, 80, 11]] as const) { const q = P(gx, gy, i, j); plane(ctx, q.x, q.y, r); }
      return;
    }
    if (s === 'chora') {
      // painted wooden houses behind, then the small church with its lively roofline of domes and gables
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#b4a994');
      for (let i = 0; i < 126; i += 16) woodHouse(ctx, gx, gy, i, 3, 14, 12, 22 + (h2(i, 4) % 8), pick(PASTEL, h2(i, 9)));
      shadow(ctx, gx, gy, 34, 26, 48, 30, 34);
      banded(ctx, gx, gy, 42, 26, 0, 26, 20, 30);
      archesY(ctx, gx, gy, 45, 66, 46, 18, 3, 9, 6, DARK);
      hip(ctx, gx, gy, 41.5, 25.5, 30, 27, 21, 4, LEAD);
      drumDome(ctx, gx, gy, 55, 36, 32, 7.2, 12, 12, BRICK, LEAD, 16);
      // side chapel (parecclesion) with its own pumpkin dome
      banded(ctx, gx, gy, 68, 28, 0, 13, 26, 20);
      archesX(ctx, gx, gy, 81, 30, 52, 3, 3.2, 13, 5, DARK);
      hip(ctx, gx, gy, 67.5, 27.5, 20, 14, 27, 4, LEAD);
      drumDome(ctx, gx, gy, 74.5, 41, 22, 4.4, 8, 8, BRICK, LEAD, 12);
      for (const ci of [43, 62]) drumDome(ctx, gx, gy, ci, 48, 18, 3, 5, 5, BRICK, LEAD, 8);
      // the outer narthex: five recessed bays under wave-shaped gables
      const bay = 9.4, i0 = 34;
      const wave = (u: number) => 17 + 5.5 * Math.sqrt(Math.max(0, 1 - ((((u - i0) % bay) - bay / 2) / (bay / 2)) ** 2));
      for (let j = 48; j <= 56; j += 0.5) for (let u = i0; u < i0 + 5 * bay; u += 0.5) {
        const q = P(gx, gy, u, j, 0);
        const w = wave(u + 0.01), t = ((u - i0) % bay) / bay;
        px(ctx, q.x, q.y - w - 1, 1, 2, shade(LEAD, (t > 0.5 ? 1.08 : 0.8) * (j % 2 < 0.5 ? 0.9 : 1)));
      }
      wallY(ctx, gx, gy, 56, i0, i0 + 5 * bay, 0, 23.5, (u, z) => {
        const w = wave(u);
        if (z > w) return null;
        const c = i0 + (Math.floor((u - i0) / bay) + 0.5) * bay;
        if (z > w - 1.2) return shade('#d8caae', 0.92);
        const mid = Math.abs(c - (i0 + 2.5 * bay)) < 1;
        if (inArch(u, z, c, 3.6, 0, 10)) {
          if (!inArch(u + 0.7, z + 1, c, 3.6, -1, 10)) return shade(BRICK, 0.45);
          if (mid && inArch(u, z, c, 2.4, 10.5, 12)) return (Math.floor(u * 2) + Math.floor(z)) % 3 ? '#d6a82e' : Math.abs(u - c) < 0.6 ? '#4a5f8a' : '#b98a22';
          if (inArch(u, z, c, mid ? 1.8 : 1.1, mid ? 0 : 4, mid ? 8 : 10)) return mid ? '#4a2f20' : DARK;
          return shade('#cbbfa6', Math.floor(z) % 4 === 0 ? 0.6 : 0.7);
        }
        if (inArch(u, z, c, 4.3, 0, 10)) return shade(Math.floor(z * 0.7 + Math.abs(u - c)) % 2 ? BRICK : '#d8caae', 0.8);
        return shade(z % 6 < 2.5 ? '#d3c4a6' : BRICK, 0.76 - (Math.floor(z * 2) % 4 === 0 ? 0.08 : 0));
      });
      const mq = P(gx, gy, 84, 55);
      minaret(ctx, mq.x, mq.y, 78, '#e2dbcb');
      woodHouse(ctx, gx, gy, 2, 60, 16, 12, 24, '#a8483a');
      woodHouse(ctx, gx, gy, 106, 58, 16, 12, 26, '#5f86a0');
      for (const [i, j] of [[24, 66], [98, 46], [94, 76]] as const) { const q = P(gx, gy, i, j); tree(ctx, q.x, q.y, 9, '#4f8038'); }
      crowd(ctx, gx, gy, 40, 62, 50, 14, 12, 11, 0, f);
      const c = P(gx, gy, 70, 72);
      cat(ctx, c.x, c.y);
      return;
    }
    // Trabzon: a cross-plan stone church in a garden above the Black Sea, the belfry on its own
    const STN = '#cbb78f', RT = '#a5694c';
    water(ctx, gx, gy, 0, 67, 128, 17, f, '#2b6f8f');
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 66, '#6a9a4c');
      B(ctx, gx, gy, 0, 64, 0, 128, 3, 4, st('#9a948a'));
      lawn(ctx, gx, gy, 30, 54, 70, 5, '#c4b89e');
      for (const [i, j] of [[4, 34], [32, 8], [104, 10], [120, 34]] as const) { const q = P(gx, gy, i, j); plane(ctx, q.x, q.y, 13); }
      shadow(ctx, gx, gy, 10, 10, 13, 13, 60);
      B(ctx, gx, gy, 10, 10, 0, 13, 13, 58, st(STN));
      for (const z of [18, 40]) cornice(ctx, gx, gy, 10, 10, 13, 13, z, STN, 1);
      archesY(ctx, gx, gy, 12, 22, 23, 44, 3.4, 11, 5, '#3d3428');
      archesX(ctx, gx, gy, 23, 12, 22, 44, 3.4, 11, 5, '#3d3428');
      archesY(ctx, gx, gy, 14.5, 19, 23, 0, 4, 12, 5, '#3d3428');
      hip(ctx, gx, gy, 9, 9, 58, 15, 15, 11, RT);
      shadow(ctx, gx, gy, 36, 24, 48, 30, 30);
      // nave, transept and corner bays under separate tiled roofs
      B(ctx, gx, gy, 36, 24, 0, 46, 28, 18, st(STN));
      hip(ctx, gx, gy, 35.5, 23.5, 18, 47, 29, 4, RT);
      drum3(ctx, gx, gy, 82, 38, 0, 5, 22, STN, pierced(11, 9, 17, STN), (d) => d >= 0);
      dome3(ctx, gx, gy, 82, 38, 22, 5.2, 5, RT, { keep: (d) => d >= 0 });
      B(ctx, gx, gy, 36, 31, 18, 46, 14, 11, st(STN));
      roofX(ctx, gx, gy, 35.5, 30.5, 29, 47, 15, 6, RT, shade(STN, 0.94));
      B(ctx, gx, gy, 50, 22, 0, 16, 36, 27, st(STN));
      roofY(ctx, gx, gy, 49.5, 21.5, 27, 17, 37, 8, RT, shade(STN, 0.76));
      // south porch: three arches under a great one, with the carved frieze of Adam and Eve
      wallY(ctx, gx, gy, 58, 50, 66, 0, 30, (u, z) => {
        if (inArch(u, z, 58, 6.6, 0, 12)) {
          if (z > 12.5 && !inArch(u, z, 58, 1.3, 16, 20)) return shade(STN, z < 15 ? (h2(Math.floor(u * 2), Math.floor(z), 3) % 2 ? 0.86 : 0.62) : 0.66);
          const c = 58 + Math.round((u - 58) / 4.2) * 4.2;
          return inArch(u, z, c, 1.7, 0, 9) || z > 12.5 ? '#2f2822' : shade(STN, 0.82);
        }
        return inArch(u, z, 58, 7.4, 0, 12) ? shade(STN, 0.92) : null;
      });
      archesX(ctx, gx, gy, 82, 26, 31, 5, 2.4, 9, 5, '#3d3428');
      archesX(ctx, gx, gy, 66, 47, 56, 6, 2.6, 13, 4.4, '#3d3428');
      archesY(ctx, gx, gy, 39, 49, 52, 5, 2.4, 9, 5, '#3d3428');
      archesY(ctx, gx, gy, 68, 81, 52, 5, 2.4, 9, 5, '#3d3428');
      drum3(ctx, gx, gy, 58, 38, 30, 5.6, 19, STN, pierced(12, 4, 14, STN));
      drum3(ctx, gx, gy, 58, 38, 48, 6, 1.5, shade(STN, 1.1));
      const dq = P(gx, gy, 58, 38, 49.5);
      cone(ctx, dq.x, dq.y, 17.5, 9, RT);
      px(ctx, dq.x - 0.25, dq.y - 14, 0.5, 6, '#d9b13b');
      for (const [i, j, c] of [[24, 60, '#c8483c'], [92, 50, '#dfb32c'], [106, 58, '#dd7ba4']] as const) for (let k = 0; k < 6; k++) { const q = P(gx, gy, i + k * 2.4, j); bush(ctx, q.x, q.y, 3, '#4a7c38'); px(ctx, q.x - 1, q.y - 4, 1, 1, c); px(ctx, q.x + 1, q.y - 3, 1, 1, c); }
    });
    crowd(ctx, gx, gy, 30, 55, 60, 7, 9, 5, 0, f);
    const bq = P(gx, gy, 90, 76);
    boat(ctx, bq.x, bq.y + f * 0.5, 13, '#2f6f9f');
  }, s === 'trabzon' ? 2 : 1, 2);
}

// ---------------------------------------------------------------- Galata Bridge

/** Classical Ottoman mosque in small: arcaded body, buttress towers and domes climbing to the great one. */
function smallMosque(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, c: string) {
  B(ctx, gx, gy, i, j, z, 30, 20, 13, st(c));
  archesY(ctx, gx, gy, i + 1, i + 30, j + 20, z, 2.4, 9, 3.1, '#3f4048');
  windowsX(ctx, gx, gy, i + 30, j + 2, j + 19, z + 3, z + 12, '#4a5568', 3, 9);
  cornice(ctx, gx, gy, i, j, 30, 20, z + 12, c, 1);
  for (let k = 0; k < 5; k++) dome3(ctx, gx, gy, i + 4 + k * 5.5, j + 17.5, z + 13, 2.2, 4, LEAD);
  B(ctx, gx, gy, i + 5, j + 1, z + 13, 20, 14, 9, st(c));
  windowsY(ctx, gx, gy, i + 6, i + 24, j + 15, z + 14.5, z + 21, '#4a5568', 2.6, 9);
  windowsX(ctx, gx, gy, i + 25, j + 2, j + 14, z + 14.5, z + 21, '#4a5568', 2.6, 9);
  for (const [u, v] of [[6, 2], [24, 2], [6, 14], [24, 14]]) drumDome(ctx, gx, gy, i + u, j + v, z + 20, 1.7, 5, 4, c, LEAD, 8);
  dome3(ctx, gx, gy, i + 15, j + 14, z + 22, 6, 7, LEAD, { ribs: 20, keep: (_, d) => d >= 0 });
  dome3(ctx, gx, gy, i + 24, j + 8, z + 22, 5.6, 7, LEAD, { ribs: 20, keep: (d) => d >= 0 });
  drumDome(ctx, gx, gy, i + 15, j + 8, z + 24, 7, 6, 15, c, LEAD, 24);
}
/** Galata Tower: rubble shaft, arched gallery floor, balcony and the tall lead cone. */
function galataTower(ctx: C2, gx: number, gy: number, i: number, j: number, z: number) {
  const c = '#c3b294';
  drum3(ctx, gx, gy, i, j, z, 3, 44, c, (az, zz) => {
    const s = (az * 14) % 1;
    if (zz > 12 && Math.floor(zz) % 9 < 3 && s > 0.4 && s < 0.6) return '#3a332c';
    return h2(Math.floor(az * 60 + (Math.floor(zz / 2) % 2) * 0.5), Math.floor(zz / 2), 5) % 4 ? null : shade(c, 0.88);
  });
  drum3(ctx, gx, gy, i, j, z + 38, 3.2, 8, c, pierced(12, 1, 7, c));
  drum3(ctx, gx, gy, i, j, z + 45, 3.7, 1.5, '#8a8478');
  drum3(ctx, gx, gy, i, j, z + 46, 2.7, 6, c, pierced(12, 1, 5, c));
  const q = P(gx, gy, i, j, z + 51);
  cone(ctx, q.x, q.y, 9, 19, '#5f6c78');
  px(ctx, q.x - 0.25, q.y - 25, 0.5, 7, '#d9b13b');
}
function galataBridge(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    water(ctx, gx, gy, 0, 0, 128, 84, f, '#2f7595');
    still(ctx, (ctx) => {
      // Yeni Cami on the Eminönü shore (back left), Galata climbing to its tower (back right)
      B(ctx, gx, gy, 0, 0, 0, 44, 25, 4, st('#b8b0a0'));
      const back = P(gx, gy, 3, 3, 4), side = P(gx, gy, 39, 3, 4);
      minaret(ctx, back.x, back.y, 84, '#ddd6c6');
      smallMosque(ctx, gx, gy, 6, 2, 4, '#d3ccbc');
      minaret(ctx, side.x, side.y, 84, '#ddd6c6');
      terrain(ctx, gx, gy, 90, 0, 38, 22, (i, j) => Math.min(16, 4 + Math.max(0, 16 - j) * 0.6 + Math.max(0, i - 100) * 0.15), () => '#a39a88', { rock: '#9a9080', rough: 0 });
      for (const [i, j, c] of [[92, 2, '#dcc9a6'], [100, 1, '#c99f78'], [120, 1, '#dccfb4'], [93, 11, '#d8b48c'], [101, 11, '#b9826a'], [109, 12, '#e2d6bc'], [118, 11, '#caa27c']] as const) {
        const z = 4 + Math.max(0, 14 - j) * 0.6, h = 13 + (h2(i, j) % 7);
        if (i === 109) galataTower(ctx, gx, gy, 112, 5, 12);
        B(ctx, gx, gy, i, j, z, 7, 7, h, st(c, 'plaster'));
        windowsY(ctx, gx, gy, i + 1, i + 7, j + 7, z + 2, z + h - 1, '#4a4e58', 2, 6);
        windowsX(ctx, gx, gy, i + 7, j + 1, j + 7, z + 2, z + h - 1, '#4a4e58', 2, 6);
        hip(ctx, gx, gy, i - 0.4, j - 0.4, z + h, 7.8, 7.8, 3, TILE_RED);
      }
      // piers, then the lower deck: fish restaurants under the road with awnings and tables
      for (let i = 6; i < 128; i += 14) B(ctx, gx, gy, i, 39, 0, 5, 14.5, 4, st('#6a7076', 'none'));
      faceY(ctx, gx, gy, 0, 53, 0, 128, 3, 'rgba(12,26,40,0.55)');
      B(ctx, gx, gy, 0, 38, 3, 128, 16, 1.5, st('#8b9094', 'none'));
      B(ctx, gx, gy, 0, 38, 4.5, 128, 13, 7, { top: '#7d858c', left: '#4b4038', right: '#6a5a4c' });
    });
    for (let i = 0; i < 128; i += 6) {
      faceY(ctx, gx, gy, i + 0.5, 51, 5, 5, 4, (i + f * 6) % 12 ? '#f1d694' : '#e8c27c');
      for (const u of [1.8, 3.6]) faceY(ctx, gx, gy, i + u, 51, 5, 0.5, 4, '#54463a');
      const a = pick(['#a8443a', '#36688f', '#c88a34', '#3d7f56'], i >> 2);
      for (let k = 0; k < 5; k += 0.5) { const q = P(gx, gy, i + 0.5 + k, 52, 10), e = P(gx, gy, i + 0.5 + k, 53.4, 8.6); line(ctx, q.x, q.y, e.x, e.y, Math.floor(k * 2) % 2 ? a : '#eee7d8', 0.5); px(ctx, e.x, e.y, 1, 1, shade(a, 0.8)); }
      const tq = P(gx, gy, i + 3, 53.2, 4.5);
      px(ctx, tq.x - 1.5, tq.y - 2, 3, 0.5, '#f5f1e8');
      px(ctx, tq.x - 0.25, tq.y - 2, 0.5, 2, '#6d4c41');
    }
    still(ctx, (ctx) => {
      // upper deck: asphalt, tram tracks, pavements and the four bascule towers
      B(ctx, gx, gy, 0, 36, 11.5, 128, 15, 2, { top: '#6f757b', left: '#8f969c', right: '#a5abb0', edge: false });
      B(ctx, gx, gy, 0, 36, 13.5, 128, 3, 0.5, { top: '#a6a49c', left: '#7d7c76', right: '#8a8982', edge: false });
      B(ctx, gx, gy, 0, 48, 13.5, 128, 3, 0.5, { top: '#b0aea6', left: '#7d7c76', right: '#8a8982', edge: false });
      for (const j of [42, 43.4, 45, 46.4]) { const a0 = P(gx, gy, 0, j, 13.5), a1 = P(gx, gy, 128, j, 13.5); line(ctx, a0.x, a0.y, a1.x, a1.y, '#464c52', 0.5); }
      for (const i of [56, 68]) for (const j of [35.5, 48.5]) { B(ctx, gx, gy, i, j, 13.5, 4, 3.5, 11, st('#9aa3ab', 'none')); windowsY(ctx, gx, gy, i + 1, i + 4, j + 3.5, 17, 23, '#46586a', 2, 9); hip(ctx, gx, gy, i - 0.4, j - 0.4, 24.5, 4.8, 4.3, 2, '#5c6a74'); }
    });
    // the tram
    const ti = 18 + f * 3;
    B(ctx, gx, gy, ti, 41.5, 14, 28, 3.6, 10, { top: '#c9ced3', left: '#b9c0c6', right: '#e3e8ec' });
    faceY(ctx, gx, gy, ti, 45.1, 15.5, 28, 1.5, '#b13a35');
    for (let k = 0.6; k < 27; k += 3) faceY(ctx, gx, gy, ti + k, 45.1, 18.5, 2.3, 4, '#3b4c5c');
    faceX(ctx, gx, gy, ti + 28, 42, 18.5, 2.6, 4, '#4d6274');
    const pq = P(gx, gy, ti + 14, 43, 24);
    line(ctx, pq.x, pq.y, pq.x + 4, pq.y - 5, '#2d3436', 0.5);
    line(ctx, pq.x + 4, pq.y - 5, pq.x, pq.y - 8, '#2d3436', 0.5);
    crowd(ctx, gx, gy, 72, 38, 50, 2, 8, 21, 14, f);
    // anglers shoulder to shoulder along both railings
    for (let i = 3; i < 128; i += 5) for (const back of [true, false]) {
      if ((i + (back ? 3 : 0)) % 12 === 9) continue;
      const q = P(gx, gy, i, back ? 37 : 50, 14);
      person(ctx, q.x, q.y, pick(CLOTH, h2(i, back ? 1 : 2)), pick(SKIN, h2(3, i)));
      const tip = back ? P(gx, gy, i + 1, 32, 26) : P(gx, gy, i + 1, 56, 22);
      line(ctx, q.x + 1, q.y - 5, tip.x, tip.y, '#5d4a3a', 0.5);
      const wl = back ? P(gx, gy, i + 1, 32, 0) : P(gx, gy, i + 1, 56, 0);
      line(ctx, tip.x, tip.y, wl.x, wl.y, 'rgba(230,236,240,0.28)', 0.5);
    }
    for (const j of [36, 51]) {
      for (let i = 0; i < 128; i += 1) { const q = P(gx, gy, i, j, 14); px(ctx, q.x, q.y - 3, 0.5, 3, '#434d57'); }
      const a0 = P(gx, gy, 0, j, 17), a1 = P(gx, gy, 128, j, 17);
      line(ctx, a0.x, a0.y, a1.x, a1.y, '#5b6671', 0.5);
    }
    const fq = P(gx, gy, 92, 70);
    ferry(ctx, fq.x - f, fq.y, 1.25);
    const f2 = P(gx, gy, 26, 72);
    ferry(ctx, f2.x + f, f2.y, 1.05);
    for (let k = 0; k < 7; k++) gull(ctx, 80 + ((k * 41) % 300), 90 + ((k * 37) % 110), f + k);
  }, 2, 2);
}

// ---------------------------------------------------------------- Haydarpaşa station

function station(_p: Params): LandmarkSprite {
  const STN = '#cbb892';
  return prop(128, 84, (ctx, gx, gy, f) => {
    water(ctx, gx, gy, 96, 0, 32, 84, f, '#2e7396');
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 96, 84, '#b3aa98');
      B(ctx, gx, gy, 93, 0, 0, 3.5, 84, 4, st('#9a948a'));
      // ballast, sleepers and rails on the land side
      floor(ctx, gx, gy, 0, 45, 88, 24, (u, v) => (h2(Math.floor(u * 2), Math.floor(v * 2), 3) % 5 ? '#847a6c' : '#6a6156'));
      for (const jt of [48, 56, 64]) {
        for (let i = 0; i < 88; i += 1.6) { const a = P(gx, gy, i, jt - 1), b = P(gx, gy, i, jt + 3); line(ctx, a.x, a.y, b.x, b.y, '#54463a', 1); }
        for (const d of [0, 2]) { const a0 = P(gx, gy, 0, jt + d, 1), a1 = P(gx, gy, 88, jt + d, 1); line(ctx, a0.x, a0.y + 1, a1.x, a1.y + 1, '#4a4640', 0.5); line(ctx, a0.x, a0.y, a1.x, a1.y, '#b9c0c4', 0.5); }
      }
      // the station: ashlar on a rusticated base, steep slate roof with dormers
      shadow(ctx, gx, gy, 26, 8, 60, 30, 46);
      B(ctx, gx, gy, 26, 8, 0, 60, 30, 46, st(STN));
      for (const z of [2, 4.5, 7, 9.5]) band(ctx, gx, gy, 26, 8, 60, 30, z, shade(STN, 0.93), 1.5);
      archesY(ctx, gx, gy, 28, 85, 38, 1, 2.4, 9, 4.2, '#3b4450');
      windowsY(ctx, gx, gy, 28.4, 85, 38, 15, 26, '#435466', 4.2, 12, undefined, 1.6, 8);
      windowsY(ctx, gx, gy, 28.4, 85, 38, 28, 36, '#435466', 4.2, 12, undefined, 1.6, 6);
      windowsY(ctx, gx, gy, 28.4, 85, 38, 37.5, 43, '#435466', 4.2, 12, undefined, 1.6, 4);
      archesX(ctx, gx, gy, 86, 15, 31, 5, 3, 13, 4.4, '#3b4450');
      windowsX(ctx, gx, gy, 86, 13, 34, 21, 33, '#435466', 3.4, 12, undefined, 1.6, 8);
      windowsX(ctx, gx, gy, 86, 13, 34, 35, 44, '#435466', 3.4, 12, undefined, 1.6, 6);
      cornice(ctx, gx, gy, 26, 8, 60, 30, 13, STN);
      cornice(ctx, gx, gy, 26, 8, 60, 30, 45, STN, 2);
      hip(ctx, gx, gy, 25, 7, 47, 62, 32, 23, SLATE);
      for (let i = 32; i < 80; i += 8) {
        B(ctx, gx, gy, i, 33, 49, 3.4, 4.4, 6, st(STN));
        windowsY(ctx, gx, gy, i + 0.9, i + 3, 37.4, 50.5, 55, '#3b4450', 4, 9);
        roofY(ctx, gx, gy, i - 0.4, 32, 55, 4.2, 5.6, 4.5, SLATE, STN);
      }
      // the seaward gable with its clock between the two round towers
      B(ctx, gx, gy, 80, 16, 45, 6.5, 14, 14, st(STN));
      wallX(ctx, gx, gy, 86.5, 15, 31, 44, 78, (u, z) => {
        const t = Math.abs(u - 23);
        const top = 60 + (t < 3 ? 14 - t * 1.6 : t < 5 ? 7 : t < 7 ? 3 : 0);
        if (t > 7 || z > top) return null;
        if (z > top - 1.2) return shade(STN, 1.16);
        if ((t * 2.2) ** 2 + (z - 60) ** 2 < 24) { const d = (t * 2.2) ** 2 + (z - 60) ** 2; return d > 17 ? '#7a6a4c' : (Math.abs(u - 23) < 0.25 && z > 60) || (Math.abs(z - 60) < 0.5 && u < 23 && u > 21.6) ? '#23262a' : '#f3efe4'; }
        if (z < 53 && z > 47 && Math.abs((t % 3) - 0.8) < 0.8) return '#435466';
        return null;
      });
      for (const tj of [10, 36]) {
        drum3(ctx, gx, gy, 86, tj, 0, 4.2, 62, STN, (az, z) => {
          const s = Math.abs(((az * 10) % 1) - 0.5);
          if (z > 14 && z % 11 > 3 && z % 11 < 9 && s < 0.17) return '#435466';
          return Math.abs(z - 13) < 1 || Math.abs(z - 46) < 1 ? shade(STN, 1.14) : Math.floor(z) % 3 === 0 ? shade(STN, 0.91) : null;
        });
        drum3(ctx, gx, gy, 86, tj, 61, 4.8, 2, shade(STN, 1.08));
        const q = P(gx, gy, 86, tj, 63);
        cone(ctx, q.x, q.y, 14, 27, SLATE);
        px(ctx, q.x - 0.25, q.y - 33, 0.5, 7, '#6f7a80');
      }
      for (let k = 0; k < 5; k++) B(ctx, gx, gy, 86.5 + k * 1.3, 15, 0, 1.3, 16, 6 - k * 1.2, st('#c4b89f', 'none'));
      // platform canopy
      for (let i = 48; i < 78; i += 5) { const q = P(gx, gy, i, 44); px(ctx, q.x, q.y - 9, 0.5, 9, '#3a4248'); }
      B(ctx, gx, gy, 46, 40.5, 9, 32, 5.5, 1, { top: '#6b7680', left: '#4a535b', right: '#58626b' });
      // the tiled ferry pier
      B(ctx, gx, gy, 98, 50, 0, 21, 14, 2.5, st('#8a7f70'));
      B(ctx, gx, gy, 101, 52, 2.5, 15, 10, 12, st('#e6e2d4', 'plaster'));
      archesY(ctx, gx, gy, 102, 116, 62, 2.5, 2.2, 8, 3.2, '#2f5a56');
      faceY(ctx, gx, gy, 101, 62, 12, 15, 1.5, '#2f7f86');
      faceX(ctx, gx, gy, 116, 52, 12, 10, 1.5, '#3a95a0');
      archesX(ctx, gx, gy, 116, 53, 62, 2.5, 2.2, 8, 3.2, '#2f5a56');
      hip(ctx, gx, gy, 99.5, 50.5, 14.5, 18, 13, 6, '#5f6f68');
    });
    // the eastern express at the platform
    for (let k = 0; k < 3; k++) {
      const i = 4 + k * 17, loco = k === 2, c = loco ? '#2f3438' : '#7f2b2b';
      B(ctx, gx, gy, i, 55, 2.5, 15.5, 4, 9, { top: loco ? '#3d4348' : '#8f8a80', left: shade(c, 0.9), right: shade(c, 1.15) });
      B(ctx, gx, gy, i + 0.5, 55.6, 11.5, 14.5, 2.8, 1, { top: loco ? '#4a5157' : '#a39d92', left: '#5f5a52', right: '#77726a', edge: false });
      windowsY(ctx, gx, gy, i + 1.2, i + 15, 59, 6, 10, loco ? '#c98a3a' : '#e8d6a4', 2.4, 9, undefined, 1.4, 3);
      faceY(ctx, gx, gy, i, 59, 4.5, 15.5, 0.5, '#d8b95c');
      for (const u of [2, 5, 10.5, 13.5]) { const w = P(gx, gy, i + u, 59, 1.5); ell(ctx, w.x, w.y, 1.5, 1.5, '#1f2326'); }
    }
    const fq = P(gx, gy, 114, 26);
    ferry(ctx, fq.x, fq.y + f * 0.5, 1.2);
    crowd(ctx, gx, gy, 50, 41, 38, 5, 12, 4, 0, f);
    crowd(ctx, gx, gy, 8, 70, 80, 12, 10, 14, 0, f);
    for (let k = 0; k < 9; k++) gull(ctx, 260 + ((k * 53) % 170), 90 + ((k * 31) % 120), f + k);
  }, 2, 2);
}

// ---------------------------------------------------------------- Büyükada

function islandTown(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    // Aya Yorgi hill behind, dark with pines, the little monastery on top
    const hillAt = (x: number) => Math.max(hump(x, 150, 140, 120), hump(x, 340, 130, 70));
    ridge(ctx, gx, gy, 24, 448, hillAt, '#567a42', { rock: '#a38f74' });
    still(ctx, (ctx) => {
      const mx = 150, my = gy + Math.abs(mx - gx) / 2 - 118;
      B(ctx, mx, my, -6, -4, 0, 12, 7, 8, st('#ece6d8', 'plaster'));
      windowsY(ctx, mx, my, -5, 5, 3, 2, 6, '#4a4e58', 3, 9);
      roofX(ctx, mx, my, -6.5, -4.5, 8, 13, 8, 4, TILE_RED, '#ece6d8');
      B(ctx, mx, my, 6, -2, 0, 3, 3, 14, st('#ece6d8', 'plaster'));
      hip(ctx, mx, my, 5.7, -2.3, 14, 3.6, 3.6, 4, TILE_RED);
    });
    water(ctx, gx, gy, 0, 66, 128, 18, f, '#2c77a0');
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 66, '#8aa262');
      lawn(ctx, gx, gy, 0, 34, 128, 9, '#cbbfa6');
      B(ctx, gx, gy, 0, 64, 0, 128, 2, 3, st('#a39b8c'));
      for (let k = 0; k < 9; k++) { const q = P(gx, gy, 4 + k * 15, 3 + (k % 3) * 2); stonePine(ctx, q.x, q.y, 17 + (k % 3) * 3); }
      // timber mansions: white-trimmed boards, verandas, bay towers, shutters
      const mansion = (i: number, j: number, a: number, b: number, h: number, c: string, turret: boolean, shut: string) => {
        shadow(ctx, gx, gy, i, j, a, b, h);
        B(ctx, gx, gy, i, j, 0, a, b, 4, st('#a89c88'));
        B(ctx, gx, gy, i, j, 4, a, b, h - 4, st(c, 'wood'));
        windowsY(ctx, gx, gy, i + 2, i + a - 1, j + b, 7, h - 2, '#3d4a5c', 4, 9.5, shut);
        windowsX(ctx, gx, gy, i + a, j + 2, j + b - 1, 7, h - 2, '#3d4a5c', 4, 9.5, shut);
        for (const z of [4, 14]) band(ctx, gx, gy, i, j, a, b, z, '#f0ebdf');
        for (const [u, v] of [[0, b], [a, b], [a, 0]]) { const q = P(gx, gy, i + u, j + v, 4); px(ctx, q.x - 0.5, q.y - h + 4, 1, h - 4, '#f0ebdf'); }
        cornice(ctx, gx, gy, i, j, a, b, h - 1.5, '#e9e2d2');
        hip(ctx, gx, gy, i - 1, j - 1, h, a + 2, b + 2, 9, '#8f5a44');
        chimney(ctx, gx, gy, i + a * 0.3, j + 4, h + 4, 6, '#a5694c');
        // veranda with a balcony over it
        const v0 = i + a / 2 - 4;
        for (const u of [0, 2.6, 5.2, 7.8]) { const q = P(gx, gy, v0 + u, j + b + 3.5); px(ctx, q.x, q.y - 12, 1, 12, '#efe9dc'); }
        B(ctx, gx, gy, v0 - 0.5, j + b, 12, 9, 4, 1.5, st('#efe9dc', 'none'));
        for (let u = 0; u < 9; u += 0.8) { const q = P(gx, gy, v0 - 0.5 + u, j + b + 4, 13.5); px(ctx, q.x, q.y - 3, 0.5, 3, '#fffaf0'); }
        faceY(ctx, gx, gy, v0 - 0.5, j + b + 4, 16.5, 9, 0.5, '#fffaf0');
        faceY(ctx, gx, gy, v0 + 3, j + b, 0, 2.4, 9, '#5a4434');
        if (turret) {
          drum3(ctx, gx, gy, i + a, j + b, 0, 3, h + 5, c, pierced(9, 8, 14, c, '#3d4a5c'));
          drum3(ctx, gx, gy, i + a, j + b, h - 4, 3, 8, c, pierced(9, 1.5, 7, c, '#3d4a5c'));
          const q = P(gx, gy, i + a, j + b, h + 5);
          cone(ctx, q.x, q.y, 9.5, 14, '#66727c');
        }
      };
      mansion(4, 8, 22, 14, 31, '#ece6d8', true, '#4f7a5c');
      mansion(40, 5, 21, 17, 35, '#dcbf92', false, '#7a4a34');
      mansion(74, 8, 20, 14, 31, '#bcd0d6', true, '#56707c');
      mansion(104, 9, 18, 14, 27, '#e0bcb0', false, '#8a4a44');
      for (const [i, j] of [[33, 28], [66, 27], [99, 29], [1, 29], [125, 28]] as const) { const q = P(gx, gy, i, j); bush(ctx, q.x, q.y, 6, '#4f7f3a'); for (let k = 0; k < 7; k++) px(ctx, q.x - 5 + (h2(k, i) % 9), q.y - 8 + (h2(i, k) % 6), 1, 1, k % 2 ? '#c8488a' : '#dd6aa8'); }
      for (let i = 0; i < 128; i += 1.2) { const q = P(gx, gy, i, 33); if (Math.floor(i / 4) % 7 !== 3) px(ctx, q.x, q.y - 3, 0.5, 3, '#e6e0d0'); }
      // the domed ferry terminal of 1915
      B(ctx, gx, gy, 48, 52, 0, 32, 13, 3, st('#a39b8c'));
      B(ctx, gx, gy, 52, 54, 3, 24, 9, 13, st('#e0d6c0', 'plaster'));
      archesY(ctx, gx, gy, 53, 76, 63, 3, 2.6, 9, 3.3, '#39424e');
      archesX(ctx, gx, gy, 76, 55, 63, 3, 2.4, 9, 3.8, '#39424e');
      faceY(ctx, gx, gy, 52, 63, 13, 24, 1.5, '#2f7f86');
      cornice(ctx, gx, gy, 52, 54, 24, 9, 16, '#e0d6c0');
      hip(ctx, gx, gy, 51.5, 53.5, 17.5, 25, 10, 4, '#77838a');
      drum3(ctx, gx, gy, 64, 58.5, 18, 3.4, 7, '#e0d6c0', pierced(8, 1.5, 6, '#e0d6c0', '#39424e'));
      dome3(ctx, gx, gy, 64, 58.5, 25, 3.6, 7, '#77838a', { ribs: 14 });
    });
    // electric carriages and bicycles on the lane
    for (const ci of [20 + f * 2, 86 - f * 2]) {
      const s0 = P(gx, gy, ci + 4, 41); px(ctx, s0.x - 10, s0.y - 1, 18, 2, 'rgba(18,20,30,0.25)');
      B(ctx, gx, gy, ci, 37, 2, 9, 4, 3, { top: '#8a3a34', left: '#5f2824', right: '#7a322c' });
      B(ctx, gx, gy, ci + 5, 37.3, 5, 1, 3.4, 3, st('#3a2c26', 'none'));
      for (const [u, v] of [[0.5, 37.2], [8, 37.2], [0.5, 40.8], [8, 40.8]]) { const q = P(gx, gy, ci + u, v, 5); px(ctx, q.x, q.y - 7, 0.5, 7, '#2d3436'); }
      B(ctx, gx, gy, ci, 36.8, 12, 9, 4.4, 1, st('#d8cfba', 'none'));
      for (const k of [ci + 1.5, ci + 7.5]) { const w = P(gx, gy, k, 41, 0); ell(ctx, w.x, w.y - 1.5, 2, 2, '#23272b'); ell(ctx, w.x, w.y - 1.5, 0.8, 0.8, '#a39b8c'); }
    }
    for (let k = 0; k < 4; k++) { const q = P(gx, gy, 40 + k * 14 - f * 2, 40 - (k % 2) * 3); bicycle(ctx, q.x, q.y, pick(VIVID, k)); person(ctx, q.x, q.y - 3, pick(CLOTH, k + 3), pick(SKIN, k)); }
    crowd(ctx, gx, gy, 46, 45, 36, 7, 14, 7, 0, f);
    const fq = P(gx, gy, 102, 76);
    ferry(ctx, fq.x - f, fq.y, 1.15);
    for (let k = 0; k < 5; k++) gull(ctx, 120 + ((k * 61) % 260), 150 + ((k * 23) % 60), f + k);
  }, 2, 2);
}

// ---------------------------------------------------------------- lighthouses on the shore (Şile, Seven Sisters)

/** Smooth patches for ground cover: true on about the share n of the land. */
const patch = (i: number, j: number, n: number, s = 0) => fbm(i * 0.11, j * 0.11, 200 + s) > 1 - n * 0.55 - 0.2;
/** Dark opening cut into the face of a height function, w steps wide at height z. */
function cave(ctx: C2, gx: number, gy: number, hf: (i: number, j: number) => number, i: number, z: number, w: number, h: number, c = '#2f241b') {
  const j = faceJ(hf, i + w / 2, z + h / 2) + 0.6;
  for (let u = -0.5; u < w + 0.5; u += FINE) {
    const t = (u + 0.25 - w / 2) / (w / 2);
    const q = P(gx, gy, i + u, j, z);
    if (Math.abs(t) >= 1) continue;
    const hh = h * (0.45 + 0.55 * Math.sqrt(1 - t * t));
    px(ctx, q.x, q.y - hh - 0.5, 1, 0.5, 'rgba(255,240,212,0.5)');
    px(ctx, q.x, q.y - hh, 1, hh, u > w * 0.72 ? shade(c, 0.6) : c);
    px(ctx, q.x, q.y - 0.5, 1, 0.5, 'rgba(255,240,212,0.35)');
  }
  return P(gx, gy, i + w / 2, j, z);
}
/** Fairy chimney: a fluted tuff cone under its cap of hard dark rock. */
function fairy(ctx: C2, x: number, y: number, r: number, h: number, c: string, capped = true) {
  const s = Math.abs(R(x + y * 3)) % 50;
  lathe(ctx, x, y + r * 0.3, h, (t) => r * (0.34 + 0.66 * Math.pow(1 - t, 0.9)) * (0.94 + 0.14 * vn(t * 6, s, 201)), (t, az) => shade(c, 0.94 + 0.12 * vn(az * 5, t * 2, 202 + s) + (Math.floor(t * h) % 7 === 0 ? -0.08 : 0)));
  if (capped) {
    lathe(ctx, x, y - h + r * 0.3 + 1, r * 0.55, (t) => r * 0.62 * Math.sqrt(1 - (t * 0.95) ** 2) + 0.4, '#8a6f55');
    px(ctx, x - r * 0.5, y - h + r * 0.3 + 2.5, r, 1, 'rgba(50,34,24,0.4)');
  }
}
/** Banded lighthouse tower with gallery, lantern room and dome. */
function lightTower(ctx: C2, x: number, y: number, h: number, r: number, bands: string[], n: number, lit: boolean) {
  lathe(ctx, x, y + r * 0.4, h, (t) => r * (1 - 0.28 * t), (t) => bands[Math.min(n - 1, Math.floor(t * n)) % bands.length]);
  for (const t of [0.22, 0.48, 0.74]) { px(ctx, x + 0.5, y - h * t, 1.5, 3, '#2c3238'); px(ctx, x + 0.5, y - h * t + 3, 1.5, 0.5, '#e6e0d4'); }
  const g = r * 0.72;
  cyl(ctx, x, y - h + 1, g + 1.5, 1.5, '#4a5056', '#6c747b', 'none');
  for (let k = -g - 1.5; k <= g + 1.5; k += 1) px(ctx, x + k, y - h - 3 + Math.sqrt(Math.max(0, (g + 1.5) ** 2 - k * k)) * 0.5, 0.5, 2.5, '#3a4046');
  cyl(ctx, x, y - h, g * 0.72, 6, lit ? '#fff0b0' : '#dfe6d8', null, 'none');
  for (let k = -2; k <= 2; k++) px(ctx, x + k * g * 0.33, y - h - 5, 0.5, 6, '#4a5056');
  dome(ctx, x, y - h - 6, g * 0.86, 4, '#a5382e', 0);
  px(ctx, x - 0.25, y - h - 13, 0.5, 4, '#4a5056');
}
function lighthouse(p: Params): LandmarkSprite {
  const s = Sv(p.style, 'sile');
  return prop(128, 84, (ctx, gx, gy, f) => {
    if (s === 'chalk') {
      // the Seven Sisters: rolling turf cut off sheer into white chalk, rubble and surf at the foot
      water(ctx, gx, gy, 0, 40, 128, 44, f, '#2f7f9c');
      floor(ctx, gx, gy, 0, 38, 128, 20, (u, v) => (v < 50 + 4 * vn(u * 0.1, 1) ? (h2(Math.floor(u * 2), Math.floor(v * 2), 4) % 5 ? '#c9c4b4' : '#e9e6da') : null));
      const brow = (i: number) => 46 + 12 * Math.cos(((i - 8) / 18.5) * Math.PI * 2) + 9 * Math.sin(i / 40);
      const face = (i: number) => 43 + 2.5 * Math.cos(((i - 8) / 18.5) * Math.PI * 2);
      const hf = (i: number, j: number) => {
        const d = face(i) + (vn(i * 0.5, 0, 205) - 0.5) * 2 - j;
        const rub = 5 * vn(i * 0.4, j * 0.4, 206);
        if (d < -4) return 0;
        if (d < 0) return Math.max(0, rub * (1 + d / 4));
        const top = brow(i) * (0.55 + 0.45 * Math.min(1, j / 40)) + 6;
        return d < 1.6 ? Math.max(rub, top * (0.15 + d * 0.53)) : top;
      };
      terrain(ctx, gx, gy, 0, 0, 128, 50, hf, (i, j, h) => (h < 0.6 ? '' : h < 12 ? '#dedacb' : fbm(i * 0.1, j * 0.1, 7) > 0.62 ? '#8fa552' : '#78a04a'), { rock: '#f2f0e6', strata: 9, steep: 3.4, rough: 0.6 });
      const ti = 93, tj = 20, lt = P(gx, gy, ti, tj, hf(ti, tj));
      still(ctx, (ctx) => {
        B(ctx, lt.x, lt.y, -5, -2, 0, 5, 7, 8, st('#e9e4d6', 'plaster'));
        roofX(ctx, lt.x, lt.y, -5.4, -2.4, 8, 5.8, 7.8, 4, SLATE, '#e9e4d6');
        for (let u = 0; u < 126; u += 1) { const j = face(u) - 5, q = P(gx, gy, u, j, hf(u, j)); px(ctx, q.x - 1, q.y, 1.5, 0.5, '#c3b48a'); }
      });
      lightTower(ctx, lt.x + 6, lt.y + 2, 24, 5, ['#ece7da'], 1, !!f);
      for (let k = 0; k < 7; k++) { const i = 8 + k * 18, j = 36; const q = P(gx, gy, i, j, hf(i, j)); person(ctx, q.x, q.y, pick(CLOTH, k), pick(SKIN, k)); }
      for (let k = 0; k < 9; k++) { const i = 12 + (k * 37) % 110, j = 6 + (k * 11) % 18; const q = P(gx, gy, i, j, hf(i, j)); px(ctx, q.x - 1.5, q.y - 2.5, 3, 2, '#f1ede2'); px(ctx, q.x + 1.5, q.y - 3, 1, 1.5, '#3a332c'); }
      surf(ctx, gx, gy, 0, 128, (i) => 54 + 4 * vn(i * 0.1, 1), f);
      return;
    }
    // Şile: a black-and-white banded lighthouse on the headland, the castle islet, beach and boats
    water(ctx, gx, gy, 0, 40, 128, 44, f, '#2b6f8f');
    const hf = (i: number, j: number) => {
      const head = cliff((x) => 46 + 5 * Math.sin(x / 9) - Math.max(0, x - 46) * 0.9, (x) => 24 - Math.max(0, x - 44) * 0.5, { run: 5, ledges: 3, scree: 4, seed: 3 })(i, j);
      const shore = i > 48 ? clamp((50 - j) / 5) * 4 + clamp((40 - j) / 30) * 9 : 0;
      return Math.max(head, shore);
    };
    terrain(ctx, gx, gy, 0, 0, 128, 56, hf, (i, j, h) => (h < 0.5 ? '' : i > 52 && j > 37 ? '#dcc99a' : patch(i, j, 0.35) ? '#8c9a56' : '#6d9648'), { rock: '#a08e76', strata: 6, rough: 1 });
    surf(ctx, gx, gy, 58, 128, () => 51, f);
    still(ctx, (ctx) => {
      for (let k = 0; k < 8; k++) {
        const i = 66 + (k % 4) * 15 + (k > 3 ? 5 : 0), j = k > 3 ? 20 : 3, z = hf(i + 5, j + 9);
        const o = P(gx, gy, 0, 0, z);
        woodHouse(ctx, o.x, o.y, i, j, 10, 9, 15 + (k % 3) * 2, pick(PASTEL, k));
      }
      for (const [i, j, r] of [[8, 8, 9], [16, 4, 8], [44, 8, 9], [60, 4, 8], [122, 24, 8]] as const) { const q = P(gx, gy, i, j, hf(i, j)); tree(ctx, q.x, q.y, r, '#4c7a3a'); }
      // the keepers' house
      const o = P(gx, gy, 0, 0, hf(28, 28) - 1);
      B(ctx, o.x, o.y, 18, 16, 0, 15, 9, 12, st('#ece6d8', 'plaster'));
      windowsY(ctx, o.x, o.y, 19.5, 32, 25, 3, 10, '#44525e', 3, 9);
      windowsX(ctx, o.x, o.y, 33, 17.5, 25, 3, 10, '#44525e', 3, 9);
      hip(ctx, o.x, o.y, 17.3, 15.3, 12, 16.4, 10.4, 6, TILE_RED);
      // the Genoese keep on its rock
      const ik = (i: number, j: number) => { const d = Math.hypot((i - 98) / 13, (j - 68) / 9) + (vn(i * 0.3, j * 0.3, 208) - 0.5) * 0.3; return d > 1 ? 0 : 13 * Math.min(1, (1 - d) * 3); };
      terrain(ctx, gx, gy, 82, 56, 32, 24, ik, (_i, _j, h) => (h < 0.8 ? '' : '#8c8a62'), { rock: '#85786a', strata: 5 });
      const z = 12;
      B(ctx, gx, gy, 92, 63, z, 12, 9, 17, st('#ab9a80'));
      windowsY(ctx, gx, gy, 94, 104, 72, z + 6, z + 14, '#3a3028', 4, 9);
      battlements(ctx, gx, gy, 92, 63, 12, 9, z + 17, '#ab9a80', 3, 2.4);
      B(ctx, gx, gy, 103, 65, z, 4, 6, 11, st('#a08f76'));
    });
    const lq = P(gx, gy, 37, 29, hf(37, 29));
    lightTower(ctx, lq.x, lq.y, 62, 7.5, ['#eeeae0', '#33383d'], 9, !!f);
    if (f) { poly(ctx, [[lq.x + 5, lq.y - 66], [lq.x + 74, lq.y - 78], [lq.x + 74, lq.y - 56]], 'rgba(255,243,190,0.2)'); }
    for (const [i, j, c] of [[54, 66, '#b5443a'], [70, 76, '#2f6f9f'], [36, 74, '#d9b13b'], [120, 78, '#3f8a5a']] as const) {
      const q = P(gx, gy, i, j);
      boat(ctx, q.x, q.y + (f && i % 4 ? 0.5 : 0), 10, c, ['#e9e2cf']);
    }
    crowd(ctx, gx, gy, 68, 42, 54, 7, 11, 9, 3, f);
    for (let k = 0; k < 4; k++) { const q = P(gx, gy, 72 + k * 13, 43 + (k % 2) * 3, 3); umbrella(ctx, q.x, q.y, pick(VIVID, k), 5); }
  }, 2, 2);
}

// ---------------------------------------------------------------- Emirgan Park

const TULIPS = ['#c93a34', '#e2b52c', '#d9689a', '#7a4a96', '#ece8dc', '#d9762e'];
/** Tulip on its stalk: cup with a lit side. */
function tulip(ctx: C2, x: number, y: number, c: string) {
  px(ctx, x, y - 1, 0.5, 1.5, '#4d7a3a');
  px(ctx, x - 0.5, y - 2.5, 1.5, 1.5, c);
  px(ctx, x + 0.5, y - 2.5, 0.5, 1, shade(c, 1.25));
}
function emirgan(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const stream = (u: number) => 74 + 3 * Math.sin(u / 11);
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#6c9a4c');
      // gravel walks winding between the lawns
      floor(ctx, gx, gy, 0, 0, 128, 84, (u, v) => {
        const a = Math.abs(v - (66 + 2 * Math.sin(u / 14))), b = Math.abs(v - (27 + 3 * Math.sin(u / 18))), c = Math.abs(u - (56 + 3 * Math.sin(v / 9)));
        const w = Math.min(a, b, v > 27 && v < 66 ? c : 9);
        return w < 1.9 ? (h2(Math.floor(u * 2), Math.floor(v * 2), 6) % 6 ? '#cfc09c' : '#bba985') : w < 2.3 ? '#8c8468' : null;
      });
      for (const [i, j, r] of [[4, 4, 16], [38, 3, 13], [46, 8, 11], [74, 3, 15], [119, 5, 15], [124, 20, 11]] as const) { const q = P(gx, gy, i, j); (i % 3 ? plane : tree)(ctx, q.x, q.y, r, '#4f7f3a'); }
      // the three timber pavilions with their deep eaves: yellow, pink and white
      const kiosk = (i: number, j: number, a: number, b: number, h: number, c: string, bay: number) => {
        shadow(ctx, gx, gy, i, j, a, b, h);
        B(ctx, gx, gy, i, j, 0, a, b, 4, st('#b3a78f'));
        B(ctx, gx, gy, i, j, 4, a, b, h - 4, st(c, 'wood'));
        const wall = (u: number, v: number, w: number, d: number) => {
          windowsY(ctx, gx, gy, u + 1.2, u + w - 0.6, v + d, 6.5, h - 2, '#3d4a5c', 2.6, 9.5, undefined, 1.4, 6);
          windowsX(ctx, gx, gy, u + w, v + 1.2, v + d - 0.6, 6.5, h - 2, '#3d4a5c', 2.6, 9.5, undefined, 1.4, 6);
          for (const z of [4, 14]) band(ctx, gx, gy, u, v, w, d, z, '#f2ede0');
        };
        wall(i, j, a, b);
        B(ctx, gx, gy, i + a / 2 - bay / 2, j + b, 14, bay, 3, h - 14, st(c, 'wood'));
        wall(i + a / 2 - bay / 2, j + b, bay, 3);
        for (const u of [0.4, bay - 0.8]) { const q = P(gx, gy, i + a / 2 - bay / 2 + u, j + b + 2.6); px(ctx, q.x, q.y - 14, 1, 14, '#f2ede0'); }
        faceY(ctx, gx, gy, i + a / 2 - 1, j + b, 0, 2.4, 9, '#5a4434');
        hip(ctx, gx, gy, i - 2, j - 2, h, a + 4, b + 5.5, 7, '#96604a');
        B(ctx, gx, gy, i + a / 2 - 2.5, j + b / 2 - 1.5, h + 4, 5, 3, 5, st('#efe9dc', 'none'));
        hip(ctx, gx, gy, i + a / 2 - 3.3, j + b / 2 - 2.3, h + 9, 6.6, 4.6, 3, '#96604a');
      };
      kiosk(10, 8, 24, 11, 25, '#dcb44c', 9);
      kiosk(52, 7, 18, 11, 24, '#dba79c', 7);
      kiosk(88, 7, 24, 12, 26, '#eee9dc', 9);
      // beds: curling bands of tulips, thickly planted
      for (let j = 31; j < 63; j += 1) for (let i = 3; i < 52; i += 1) {
        const w = j - 5 * Math.sin(i / 8) - 38;
        const k = Math.floor(w / 3.2);
        if (w < 0 || k > 5 || Math.abs(i - 27) > 23) continue;
        const q = P(gx, gy, i + (j % 2) * 0.5, j);
        if (w % 3.2 > 2.6) px(ctx, q.x - 1, q.y - 1, 2, 1, '#4d7a3a');
        else tulip(ctx, q.x + (h2(i, j) % 2) * 0.5, q.y, TULIPS[k]);
      }
      const c = P(gx, gy, 86, 53);
      for (let r = 25; r > 0; r -= 2) for (let a = 0; a < 6.28; a += 1.5 / r) {
        const x = c.x + Math.cos(a) * r, y = c.y + Math.sin(a) * r * 0.5;
        const petal = Math.cos(a * 6 + r * 0.12) > 0;
        if (Math.sin(a) < 0 || true) tulip(ctx, x, y, r > 21 ? TULIPS[1] : r < 6 ? TULIPS[4] : petal ? TULIPS[r > 13 ? 0 : 3] : TULIPS[r > 13 ? 2 : 5]);
      }
    });
    water(ctx, gx, gy, 0, 68, 128, 16, f, '#3a7f8f', 0, (u, v) => Math.abs(v - stream(u) - 2) < 4.6);
    still(ctx, (ctx) => {
      // stones on the banks, reeds and the pond's cypress
      for (let i = 0; i < 128; i += 2.4) for (const s of [-1, 1]) { const q = P(gx, gy, i, stream(i) + 2 + s * 4.8); if (q.y < gy + 211) ell(ctx, q.x, q.y, 1.5 + (h2(R(i * 3), s + 2) % 3) * 0.5, 1, h2(R(i), 3) % 2 ? '#a69c8a' : '#8c8373'); }
      const pq = P(gx, gy, 68, 34);
      ell(ctx, pq.x, pq.y + 1, 20, 10, '#8a8170');
      ell(ctx, pq.x, pq.y, 20, 10, '#c4b99f');
    });
    const pq = P(gx, gy, 68, 34);
    ell(ctx, pq.x, pq.y + 0.5, 17.5, 8.5, '#3a7f93');
    oval(ctx, pq.x, pq.y + 2, 6 + f * 2, 2.5 + f, '#9fd0dc');
    cyl(ctx, pq.x, pq.y + 1, 2, 4, '#c4b99f', undefined, 'none');
    for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.28; for (let t = 0; t < 1; t += 0.06) px(ctx, pq.x + Math.cos(a) * t * 8, pq.y - 4 + Math.sin(a) * t * 4 - 40 * t * (0.9 - t), 0.5, 1, (R(t * 16) + k + f) % 3 ? '#cfeaf2' : '#ffffff'); }
    for (let t = 0; t < 13 + f; t += 1) px(ctx, pq.x - 0.5, pq.y - 4 - t, 1, 1, (t + f) % 3 ? '#e6f6fb' : '#bfe2ee');
    for (const [i, j] of [[76, 58], [98, 66], [115, 30], [112, 40]] as const) { const q = P(gx, gy, i, j); if (i > 100) tree(ctx, q.x, q.y, 9, '#5a8a40'); }
    // tea garden by the water
    for (let k = 0; k < 6; k++) {
      const q = P(gx, gy, 106 + (k % 3) * 8, 47 + (k >> 1) * 6 + (k % 2) * 3);
      if (k % 2 === 0) umbrella(ctx, q.x, q.y - 3, '#b5443a', 6);
      px(ctx, q.x - 2.5, q.y - 3.5, 5, 1, '#efe9da');
      px(ctx, q.x, q.y - 3, 0.5, 3, '#6d4c41');
      person(ctx, q.x - 5, q.y, pick(CLOTH, k), pick(SKIN, k));
      person(ctx, q.x + 5, q.y + 0.5, pick(CLOTH, k + 4), pick(SKIN, k + 2));
    }
    crowd(ctx, gx, gy, 6, 65, 100, 3, 13, 17, 0, f);
    const sq = P(gx, gy, 62 - f, 77);
    rowboat(ctx, sq.x, sq.y);
  }, 2, 2);
}

// ---------------------------------------------------------------- Ottoman house rows (Cumalıkızık, Odunpazarı)

function konakRow(p: Params): LandmarkSprite {
  const s = Sv(p.style, 'cumalikizik');
  const odun = s === 'odunpazari';
  const walls = odun ? ['#dcb64e', '#cf8246', '#7fa9c2', '#c97868', '#86a878', '#a68ab0', '#ece6d6'] : ['#d6b48c', '#8f9fc0', '#e0c89c', '#c98f5a', '#b096b4', '#e8dcc0'];
  const base = odun ? '#cfc3aa' : '#938975';
  const roof = odun ? '#ab5238' : '#a2583f';
  return prop(128, 84, (ctx, gx, gy, f) => {
    still(ctx, (ctx) => {
      if (odun) lawn(ctx, gx, gy, 0, 0, 128, 84, '#b7ab96');
      else ridge(ctx, gx, gy, 24, 448, (x) => 84 + 30 * Math.sin(x / 50) + 10 * Math.sin(x / 19), '#4a7038');
      cobbles(ctx, gx, gy, 0, 0, 128, 84, odun ? '#a49a8a' : '#968c7c', 1.6);
      // the runnel down the middle of the lane
      floor(ctx, gx, gy, 0, 50, 128, 2, (u, v) => (v < 50.4 || v > 51.6 ? '#6f675a' : h2(R(u), 4) % 4 ? '#7d8f94' : '#a9bcc0'));
      const TIMBER = '#5c4535';
      const house = (i: number, j: number, a: number, b: number, k: number) => {
        const c = pick(walls, h2(i, j, k + 3));
        const H = 24 + (h2(i, j) % 4);
        shadow(ctx, gx, gy, i, j, a, b, H);
        // rubble ground floor tied with timber courses, studded double door
        B(ctx, gx, gy, i, j, 0, a, b, 11, st(base, 'ashlar'));
        for (const z of [3.5, 8]) band(ctx, gx, gy, i, j, a, b, z, TIMBER, 0.5);
        faceY(ctx, gx, gy, i + 1.5, j + b, 0, 3.4, 8.5, shade(TIMBER, 0.9));
        faceY(ctx, gx, gy, i + 3.1, j + b, 0, 0.5, 8, '#2f221a');
        faceY(ctx, gx, gy, i + 1, j + b, 8.5, 4.4, 1, shade(base, 1.2));
        windowsY(ctx, gx, gy, i + 7, i + a - 1, j + b, 5, 9, '#33291f', 3.4, 9, undefined, 1.2, 3);
        // plastered upper floor with exposed studs, jettied over the lane on struts
        const J = 2.6;
        for (let u = 0.5; u < a; u += 2.6) { const q = P(gx, gy, i + u, j + b, 11), e = P(gx, gy, i + u, j + b + J, 12); line(ctx, q.x, q.y + 3, e.x, e.y, TIMBER, 0.5); }
        faceY(ctx, gx, gy, i, j + b, 9.5, a, 1.5, 'rgba(20,16,20,0.35)');
        B(ctx, gx, gy, i, j, 11.5, a, b + J, H - 11.5, st(c, 'plaster'));
        wallY(ctx, gx, gy, j + b + J, i, i + a, 11.5, H, (u, z) => {
          const t = (u - i) % 3.5, q = (z - 11.5) / (H - 11.5);
          return t < 0.45 || z < 12.5 || z > H - 1 || Math.abs(q - 0.32) < 0.03 || (Math.abs(t / 3.5 - q * 3) < 0.09 && q < 0.32) ? shade(TIMBER, 0.95) : null;
        });
        wallX(ctx, gx, gy, i + a, j, j + b + J, 11.5, H, (u, z) => ((u - j) % 3.6 < 0.45 || z < 12.5 || z > H - 1 ? shade(TIMBER, 1.15) : null));
        windowsY(ctx, gx, gy, i + 1.1, i + a - 0.6, j + b + J, 16, H - 2, odun ? '#48586a' : '#3d3a38', 3.5, 9, odun ? '#ece6d6' : undefined, 1.7, 6);
        windowsX(ctx, gx, gy, i + a, j + 1.3, j + b, 16, H - 2, '#3d4a5c', 3.6, 9, undefined, 1.5, 5);
        if (h2(i, k) % 3) {
          // bay window (cumba) over the door
          const u = i + a / 2 - 2.6;
          B(ctx, gx, gy, u, j + b + J, 14, 5.4, 1.8, H - 14, st(shade(c, 1.06), 'plaster'));
          windowsY(ctx, gx, gy, u + 0.6, u + 5.2, j + b + J + 1.8, 16.5, H - 1.5, '#48586a', 1.7, 9, undefined, 1.1, 5.5);
          faceY(ctx, gx, gy, u, j + b + J + 1.8, 14, 5.4, 0.8, TIMBER);
        }
        hip(ctx, gx, gy, i - 1.2, j - 1.2, H, a + 2.4, b + J + 3.2, 7, roof);
        chimney(ctx, gx, gy, i + a * 0.7, j + b * 0.4, H + 3, 6, shade(base, 1.05));
      };
      if (odun) {
        // Kurşunlu Camii behind the houses
        smallMosque(ctx, gx, gy, 47, 0, 0, '#cbbb98');
        const mq = P(gx, gy, 80, 3);
        minaret(ctx, mq.x, mq.y, 76, '#d8cbb0');
      }
      for (let i = 0; i < 128; i += 16) if (!odun || i < 40 || i > 80) house(i, 2, 13, 9, 0);
      for (let k = 0; k < 8; k++) house(2 + R(k * 15.6), 22, 14, 16, 1);
      if (!odun) for (const [i, j] of [[16, 19], [84, 19], [118, 18]] as const) { const q = P(gx, gy, i, j); plane(ctx, q.x, q.y, 11); }
      // vines and flower tins on the walls
      for (let k = 0; k < 9; k++) { const q = P(gx, gy, 7.5 + k * 14, 42.5); bush(ctx, q.x, q.y, 2.5, '#4d7a3a'); px(ctx, q.x - 1, q.y - 4, 1, 1, pick(['#c8483c', '#dd7ba4', '#e6e0d0'], k)); }
      if (odun) {
        B(ctx, gx, gy, 54, 56, 0, 14, 4, 6, st('#8d6e53', 'wood'));
        for (let k = 0; k < 10; k++) { const q = P(gx, gy, 55 + k * 1.3, 58, 6); px(ctx, q.x, q.y - 2.5, 0.5, 2.5, '#f5f1e8'); px(ctx, q.x + 0.5, q.y - 3, 1.5, 1.5, k % 3 ? '#f1ecdf' : '#c9985a'); }
        signY(ctx, gx, gy, 52, 56, 13, 18, 7, '#4a3528', 'LÜLETAŞI', '#f1e6cc');
        for (const u of [52, 69.5]) { const q = P(gx, gy, u, 56); px(ctx, q.x, q.y - 14, 1, 14, '#5c4535'); }
      } else {
        for (let k = 0; k < 3; k++) {
          const i = 28 + k * 22;
          B(ctx, gx, gy, i, 55, 0, 9, 4, 5, st('#8d6e53', 'wood'));
          for (let m = 0; m < 16; m++) { const q = P(gx, gy, i + 0.7 + (m % 8), 56 + (m >> 3) * 1.6, 5); px(ctx, q.x, q.y - 1, 1.5, 1.5, pick(['#b83a4a', '#7a2f4a', '#d9a03a'], k + (m >> 2))); px(ctx, q.x + 0.5, q.y - 1, 0.5, 0.5, '#f0a0a0'); }
          const q = P(gx, gy, i + 4.5, 57);
          umbrella(ctx, q.x, q.y - 8, pick(['#b5443a', '#3f78a8', '#4a8a5a'], k), 9);
        }
        B(ctx, gx, gy, 97, 45, 0, 9, 3, 15, st('#b3a88f'));
        archesY(ctx, gx, gy, 98.5, 105, 48, 2, 6, 10, 7, '#8f856f');
        roofX(ctx, gx, gy, 96.4, 44.4, 15, 10.2, 4.2, 3, roof, '#b3a88f');
        B(ctx, gx, gy, 98, 48, 0, 7, 2.6, 3, st('#a1967e', 'none'));
      }
    });
    if (!odun) { const sp = P(gx, gy, 101.5, 48.6, 7); px(ctx, sp.x, sp.y, 0.5, 5, f ? '#d6eef6' : '#a9d2e2'); px(ctx, sp.x - 1, sp.y + 5, 2.5, 0.5, '#e6f6fb'); }
    crowd(ctx, gx, gy, 4, 46, 120, 14, 18, odun ? 5 : 8, 0, f);
    still(ctx, (ctx) => { for (const i of [2, 107]) woodHouse(ctx, gx, gy, i, 66, 17, 12, 23, pick(walls, i + 2), roof); });
  }, 2, 2);
}

// ---------------------------------------------------------------- Phrygian Valley (Midas Monument)

function midas(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy) => {
    const TUFF = '#d3b98c', I0 = 34, W = 40, J = 27;
    lawn(ctx, gx, gy, 0, 0, 128, 84, '#a39f5c');
    // the outcrop, broken and weathered, with the monument's plane cut flat into it
    const crag = cliff((i) => 27 + 3 * Math.sin(i / 13), (i) => (i < 10 ? i * 7 : i > 84 ? 78 - (i - 84) * 3 : 84 + 10 * Math.sin(i / 9)), { run: 6, ledges: 4, scree: 6, seed: 5 });
    const tombs = cliff((i) => 52 - Math.abs(i - 110) * 0.35, (i) => 40 - Math.abs(i - 111) * 1.1, { run: 6, ledges: 2, scree: 4, seed: 8 });
    const hf = (i: number, j: number) => {
      if (i > I0 - 2 && i < I0 + W + 2 && j > J - 14) return j > J ? 0 : 97 - Math.max(0, Math.abs(i - I0 - W / 2) - 6) * 0.7 + 3 * vn(i * 0.5, 2, 210);
      return Math.max(crag(i, j), i > 88 ? tombs(i, j) : 0);
    };
    terrain(ctx, gx, gy, 0, 0, 128, 60, hf, (i, j, h) => (h < 0.8 ? '' : h > 30 ? (patch(i, j, 0.3) ? '#a5a066' : '#cbb488') : '#b3a368'), { rock: TUFF, strata: 11, rough: 1.4 });
    // the carved facade: a woven key pattern framed by lozenge bands, under a gable with its scrolls
    const mid = I0 + W / 2, Z1 = 66;
    wallY(ctx, gx, gy, J, I0 - 2, I0 + W + 2, 0, 94, (u, z) => {
      const x = Math.abs(u - mid), L = shade(TUFF, 0.92), D = shade(TUFF, 0.56), M = shade(TUFF, 0.78);
      const roofZ = Z1 + 3 + (W / 2 - x) * 0.78;
      if (z > Z1 + 2) {
        if (x < 4.6 && z > Z1 + 17 && z < Z1 + 27) { const d = Math.hypot((x - 2.2) * 2.2, z - Z1 - 22); return d < 4.4 ? (Math.floor(d * 1.2) % 2 ? D : L) : z < roofZ ? M : null; }
        if (z > roofZ) return null;
        if (z > roofZ - 1) return shade(TUFF, 1.05);
        if (z > roofZ - 4) return (Math.floor(u * 1.4) + Math.floor(z / 1.5)) % 2 ? L : M;
        if (x < 1) return L;
        return (x - 1) % 7 < 0.6 || z < Z1 + 3.4 ? D : M;
      }
      if (x > W / 2) return null;
      if (z > Z1 - 3) return z % 1.5 < 0.5 ? D : L;
      if (x > W / 2 - 4) {
        const dx = Math.abs(((z + 2) % 6) - 3) / 3 + Math.abs(x - W / 2 + 2) / 1.8;
        return dx < 0.55 ? D : dx < 1 ? L : M;
      }
      if (z < 16 && x < 4) return x > 3 || z > 14.5 ? L : x > 2.2 || z > 12.5 ? M : shade(TUFF, 0.34);
      if (z < 2) return M;
      const a = Math.floor(((x + 100) % 5.6) / 0.7), b = Math.floor((z % 11.2) / 1.4);
      const on = a === 0 || b === 0 || (a === 4 && b !== 2 && b !== 6) || (b === 4 && a !== 2 && a !== 6) || (a === 2 && b === 2) || (a === 6 && b === 6);
      return on ? L : shade(TUFF, 0.63);
    });
    for (const [i, z, w] of [[96, 12, 4], [104, 20, 3.4], [110, 9, 4.4], [118, 14, 3.4]] as const) cave(ctx, gx, gy, hf, i, z, w, 9);
    for (const [i, z, w] of [[12, 30, 2.6], [22, 44, 2.4], [82, 40, 2.6]] as const) cave(ctx, gx, gy, hf, i, z, w, 6);
    for (const [i, j, h, r] of [[8, 46, 36, 9], [29, 44, 30, 7], [18, 57, 28, 8], [5, 65, 22, 7], [86, 70, 30, 8]] as const) { const q = P(gx, gy, i, j); ell(ctx, q.x - 5, q.y + 1, r + 3, r / 2 + 1, 'rgba(30,28,20,0.25)'); fairy(ctx, q.x, q.y, r, h, '#d9c193'); }
    for (let k = 0; k < 260; k++) { const hv = h2(k, 31); const q = P(gx, gy, hv % 128, 50 + ((hv >>> 8) % 34)); px(ctx, q.x, q.y - 1.5, 0.5, 2, k % 3 ? '#c9b86a' : '#7d8a44'); if (k % 11 === 0) px(ctx, q.x - 0.5, q.y - 2.5, 1.5, 1, k % 2 ? '#d9b13b' : '#b85a8a'); }
    for (const [i, j, r] of [[62, 62, 6], [102, 64, 8], [42, 76, 7], [70, 78, 5]] as const) { const q = P(gx, gy, i, j); tree(ctx, q.x, q.y, r, '#6a7f42'); }
    for (let k = 0; k < 6; k++) { const q = P(gx, gy, 40 + k * 6, 40 + (k % 2) * 3); person(ctx, q.x, q.y, pick(CLOTH, k), pick(SKIN, k)); }
  });
}

// ---------------------------------------------------------------- gorges and valleys

function raft(ctx: C2, x: number, y: number, n = 5) {
  ell(ctx, x - 1, y + 1.5, 10, 4, 'rgba(8,40,48,0.35)');
  ell(ctx, x, y, 9.5, 4, '#b85a1e');
  ell(ctx, x, y - 1, 9.5, 4, '#e07a2c');
  ell(ctx, x, y - 1, 7, 2.6, '#8a4a24');
  px(ctx, x - 6, y - 4, 9, 0.5, '#f2a35c');
  for (let k = 0; k < n; k++) {
    const xx = x - 6 + k * 3, yy = y - 2 + (k % 2) * 1.5;
    px(ctx, xx - 0.5, yy - 3.5, 2, 3, pick(['#b5443a', '#3f78a8', '#4a8a5a'], k));
    px(ctx, xx, yy - 5, 1, 1.5, pick(SKIN, k));
    px(ctx, xx - 0.5, yy - 6, 2, 1, '#e2b52c');
    line(ctx, xx + 0.5, yy - 2, xx + (k % 2 ? 4 : -4), yy + 3, '#4a4038', 0.5);
  }
}

/** Falling water, w wide, in broken white strands. */
function falls(ctx: C2, x: number, y: number, h: number, w: number, f: number) {
  for (let k = -w / 2; k < w / 2; k += FINE) for (let z = 0; z < h; z += 1) {
    const n = h2(R(k * 2), Math.floor((z + f * 4 + R(k * 6)) / 3), 5) % 5;
    if (Math.abs(k) > w / 2 - 1 && n < 2) continue;
    px(ctx, x + k + Math.sin(z / 9) * 0.6, y - h + z, 0.5, 1, n ? (n < 3 ? '#e3f1f6' : '#c3dde8') : '#ffffff');
  }
  for (let k = 0; k < 7; k++) ell(ctx, x - 4 + (h2(k, f) % 9), y - (k % 3), 2, 1, 'rgba(255,255,255,0.5)');
}
function gorge(p: Params): LandmarkSprite {
  const s = Sv(p.style, 'ihlara');
  return prop(128, 84, (ctx, gx, gy, f) => {
    if (s === 'butterfly') {
      // a V-shaped valley between two steep mountains, a waterfall at its head, beach and sea in front
      water(ctx, gx, gy, 0, 50, 128, 34, f, '#1f86ae');
      floor(ctx, gx, gy, 0, 0, 128, 70, (u, v) => {
        const e = 63 + 2 * Math.sin((u - 50) / 8);
        if (v > e || u < 46 || u > 86) return null;
        if (v > 51) return h2(Math.floor(u * 2), Math.floor(v * 2), 5) % 6 ? '#e3d3a8' : '#d3c092';
        return patch(u, v, 0.5) ? '#7a9a4c' : '#8fa65c';
      });
      const hf = (i: number, j: number) => {
        const c = 64 + 6 * Math.sin(j / 13);
        const wide = 7 + Math.max(0, j - 30) * 0.32 + (vn(i * 0.12, j * 0.12, 211) - 0.5) * 7;
        const d = Math.abs(i - c) - wide;
        const head = clamp((8 - j) / 5) * 88;
        const sea = clamp((61 + 3 * vn(i * 0.2, 1, 212) - j) / 7);
        const wall = d <= 0 ? 0 : i > c ? Math.min(34, d * 7) + d * 0.5 : Math.min(96, d * 11) + d * 1.35;
        return Math.max(head, wall * (1 - j / 210)) * Math.pow(sea, 0.6);
      };
      terrain(ctx, gx, gy, 0, 0, 128, 64, hf, (i, j, h) => (h < 0.8 ? '' : patch(i, j, 0.5, 4) ? '#5f7f40' : '#7f8a54'), { rock: '#b09a80', strata: 13, rough: 4, steep: 1.5 });
      surf(ctx, gx, gy, 46, 87, (i) => 63 + 2 * Math.sin((i - 50) / 8), f);
      const wf = P(gx, gy, 64, 8.5, 0);
      falls(ctx, wf.x, wf.y, 78, 4, f);
      for (let k = 0; k < 14; k++) { const q = P(gx, gy, 58 + (h2(k, 6) % 14), 13 + k * 2.4); tree(ctx, q.x, q.y, 5 + (k % 3), k % 2 ? '#4a7a38' : '#5c8a42'); }
      for (let k = 0; k < 5; k++) { const i = 54 + k * 5, j = 49 + (k % 2) * 3, q = P(gx, gy, i, j); poly(ctx, [[q.x - 5, q.y], [q.x + 1, q.y + 2.5], [q.x - 1, q.y - 5]], pick(['#d9762e', '#3f7fa8', '#dcc34a'], k)); poly(ctx, [[q.x + 1, q.y + 2.5], [q.x + 5, q.y], [q.x - 1, q.y - 5]], shade(pick(['#d9762e', '#3f7fa8', '#dcc34a'], k), 1.2)); }
      for (let k = 0; k < 4; k++) { const q = P(gx, gy, 56 + k * 7, 58); umbrella(ctx, q.x, q.y, pick(VIVID, k + 1), 5); }
      crowd(ctx, gx, gy, 52, 53, 30, 8, 11, 6, 0, f);
      for (let k = 0; k < 14; k++) {
        // Jersey tiger moths: dark forewings, orange hindwings
        const q = P(gx, gy, 56 + (h2(k, 1) % 16), 14 + (h2(k, 2) % 34), 10 + (h2(k, 3) % 30));
        const w = f ? 2 : 1;
        px(ctx, q.x - w, q.y, w, 1, '#4a3428'); px(ctx, q.x + 0.5, q.y, w, 1, '#4a3428');
        px(ctx, q.x - w, q.y + 1, w, 1, '#e0702c'); px(ctx, q.x + 0.5, q.y + 1, w, 1, '#ee8a3c');
      }
      const bq = P(gx, gy, 84, 75);
      boat(ctx, bq.x, bq.y + f * 0.5, 15, '#e9e6dc', ['#3f78a8', '#b5443a']);
      return;
    }
    if (s === 'ihlara') {
      const TUFF = '#c79f76';
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#7fa056');
      const hf = cliff((i) => 21 + 3 * Math.sin(i / 10), (i) => 112 + 12 * Math.sin(i / 17), { run: 7, ledges: 3, scree: 12, seed: 1 });
      terrain(ctx, gx, gy, 0, 0, 128, 36, hf, (i, j, h) => (h < 0.8 ? '' : h > 80 ? '#c2ab7c' : patch(i, j, 0.6) ? '#8a9a58' : '#b59a70'), { rock: TUFF, strata: 16, rough: 3 });
      // rock-cut churches in the cliff, some with painted interiors
      still(ctx, (ctx) => {
        for (const [i, z, w] of [[8, 16, 5], [26, 40, 4], [44, 20, 6], [62, 52, 4], [78, 24, 6], [98, 44, 4], [112, 18, 5], [36, 70, 3], [90, 72, 3], [18, 66, 3], [70, 78, 3]] as const) {
          const q = cave(ctx, gx, gy, hf, i, z, w, w * 2.4);
          if (w > 4) { px(ctx, q.x - 2, q.y - 8, 3, 5, '#96503a'); px(ctx, q.x - 1, q.y - 7, 1, 3, '#d8b06a'); px(ctx, q.x - 1, q.y - 8, 1, 1, '#e6cfa0'); for (let k = 0; k < 4; k++) px(ctx, q.x - w * 2 - 1 + k, q.y + 1 + k, w * 4 - k * 2, 1, shade(TUFF, 1.12 - k * 0.12)); }
        }
      });
      const rj = (i: number) => 43 + 5 * Math.sin(i / 12);
      water(ctx, gx, gy, 0, 30, 128, 26, f, '#4f8a86', 0, (u, v) => Math.abs(v - rj(u)) < 3 + vn(u * 0.3, 2));
      still(ctx, (ctx) => {
        for (let i = 0; i < 128; i += 1.7) for (const side of [-3.6, 3.6]) { const q = P(gx, gy, i, rj(i) + side); const n = h2(R(i * 5), side + 9); if (n % 3) ell(ctx, q.x, q.y, 1 + (n % 4) * 0.5, 0.5 + (n % 3) * 0.5, n % 2 ? '#a89a84' : '#8a7f6c'); }
        const at: [number, number, number][] = [];
        for (let i = 2; i < 128; i += 5.5) for (const side of [-7, 7]) at.push([i, rj(i) + side + (h2(R(i), side + 9) % 3), h2(R(i), side + 11)]);
        at.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
        for (const [i, j, n] of at) { const q = P(gx, gy, i, j); if (n % 4) poplar(ctx, q.x, q.y, 25 + (n % 9), n % 3 ? '#769a48' : '#8aa850'); else willow(ctx, q.x, q.y, 8); }
        const bj = rj(60);
        B(ctx, gx, gy, 58, bj - 6, 2, 4, 12, 1.5, st('#94724e', 'wood'));
        for (const u of [58, 62]) { for (let k = 0; k <= 12; k += 2) { const q = P(gx, gy, u, bj - 6 + k, 3.5); px(ctx, q.x, q.y - 4, 0.5, 4, '#6d4c41'); } const a = P(gx, gy, u, bj - 6, 7.5), b = P(gx, gy, u, bj + 6, 7.5); line(ctx, a.x, a.y, b.x, b.y, '#7d5a48', 0.5); }
      });
      for (let k = 0; k < 7; k++) { const q = P(gx, gy, 10 + k * 16 + f, 59 + (k % 2) * 2); person(ctx, q.x, q.y, pick(['#b5443a', '#3f78a8', '#cf7a34'], k), pick(SKIN, k)); px(ctx, q.x - 2.5, q.y - 6.5, 1.5, 3, '#5d4037'); }
      const rim = (i: number, j: number) => clamp((j - 68 - 3 * Math.sin(i / 9)) / 4) * (15 + 5 * Math.sin(i / 14) + 4 * vn(i * 0.2, 3, 213));
      terrain(ctx, gx, gy, 0, 63, 128, 21, rim, (i, j, h) => (h < 0.8 ? '' : patch(i, j, 0.5) ? '#a3a05e' : '#c4b07c'), { rock: TUFF, strata: 7 });
      still(ctx, (ctx) => { for (let k = 0; k < 15; k++) { const i = 4 + k * 8.4, j = 74 + (h2(k, 3) % 8); const q = P(gx, gy, i, j, rim(i, j)); bush(ctx, q.x, q.y, 2.5 + (k % 3), k % 2 ? '#7a8a48' : '#93985a'); } });
      return;
    }
    if (s === 'koprulu') {
      const LIME = '#bdb09a';
      water(ctx, gx, gy, 0, 18, 128, 50, f, '#2a9a98');
      const hf = cliff((i) => 21 + 3 * Math.sin(i / 9), (i) => 88 + 14 * Math.sin(i / 14), { run: 9, ledges: 4, scree: 9, seed: 2 });
      terrain(ctx, gx, gy, 0, 0, 128, 38, hf, (i, j, h) => (h < 0.8 ? '' : patch(i, j, 0.7) ? '#567a3c' : '#7c9150'), { rock: LIME, strata: 10, rough: 3, wood: true, steep: 1.5 });
      still(ctx, (ctx) => {
        for (let k = 0; k < 40; k++) { const i = (k * 37 + 3) % 126, j = 4 + (k * 7) % 17; const q = P(gx, gy, i, j, hf(i, j)); if (j < 13 || k % 3 === 0) (k % 4 ? pine : cypress)(ctx, q.x, q.y, 14 + (k % 5), '#3a6440'); }
        // the Roman bridge: one steep arch of cut stone springing from the living rock
        const C = 43, HW = 20, zi = (j: number) => 8 + 27 * Math.sqrt(Math.max(0, 1 - ((j - C) / HW) ** 2));
        const deck = (j: number) => 41 - Math.abs(j - C) * 0.22;
        const o = 66, w = 6;
        for (let j = C - 26; j < C + 26; j += 0.5) {
          const inside = Math.abs(j - C) < HW;
          const z0 = inside ? zi(j) : 0;
          for (let i = o; i < o + w; i += 1) { const q = P(gx, gy, i, j, deck(j)); px(ctx, q.x - 1, q.y, 2.5, 1, h2(R(i), R(j)) % 4 ? '#cabd9f' : '#b3a688'); }
          if (inside && j < C) for (let i = o; i < o + w; i += 0.5) { const q = P(gx, gy, i, j, z0); px(ctx, q.x, q.y - 1, 1, 1.5, '#6f6654'); }
        }
        wallX(ctx, gx, gy, o + w, C - 26, C + 26, 0, 45, (u, z) => {
          const d = deck(u);
          if (z > d + 3) return null;
          if (z > d) return shade('#c9bb9c', Math.floor(u) % 3 ? 1.02 : 0.9);
          const inside = Math.abs(u - C) < HW;
          if (inside && z < zi(u)) return null;
          if (inside && z < zi(u) + 3.2) return shade('#d3c6a8', Math.floor(Math.atan2(z - 8, (u - C) * 1.4) * 14) % 2 ? 1 : 0.86);
          return shade('#b9ab8c', (Math.floor(z) % 3 === 0 ? 0.86 : 1) * (h2(Math.floor(u / 2 + (Math.floor(z / 3) % 2) * 0.5), Math.floor(z / 3), 5) % 4 ? 1 : 0.92));
        });
        faceX(ctx, gx, gy, o, C - 26, 41, 52, 2, '#a99c80');
      });
      for (const [i, j] of [[16, 40], [40, 54], [92, 38], [106, 54]] as const) { const q = P(gx, gy, i + f * 1.5, j); raft(ctx, q.x, q.y); }
      const rim = (i: number, j: number) => clamp((j - 64 - 3 * Math.sin(i / 8)) / 4) * (12 + 4 * vn(i * 0.15, 3, 214));
      terrain(ctx, gx, gy, 0, 58, 128, 26, rim, (i, j, h) => (h < 0.8 ? '' : patch(i, j, 0.6) ? '#5f8440' : '#86985a'), { rock: LIME, strata: 6 });
      still(ctx, (ctx) => { for (let k = 0; k < 24; k++) { const i = 2 + ((k * 53) % 124), j = 69 + ((k * 5) % 13); const q = P(gx, gy, i, j, rim(i, j)); (k % 3 ? pine : cypress)(ctx, q.x, q.y, 15 + (k % 6), '#3a6440'); } });
      return;
    }
    if (s === 'saklikent') {
      const ROCK = '#ac9c86';
      floor(ctx, gx, gy, 0, 0, 128, 84, (u, v) => { const n = h2(Math.floor(u * 1.1 + (Math.floor(v) % 2) * 0.5), Math.floor(v), 7) % 7; return pick(['#a79b88', '#988c7a', '#b5a996', '#8d8270'], n); });
      const hf = cliff((i) => 29 + 3 * Math.sin(i / 7), (i) => 172 + 20 * Math.sin(i / 13), { run: 6, ledges: 3, scree: 3, seed: 4 });
      terrain(ctx, gx, gy, 0, 0, 128, 38, hf, (i, j, h) => (h < 0.8 ? '' : h > 100 ? (patch(i, j, 0.6) ? '#6f8448' : '#8f9660') : '#a99a84'), { rock: (i, _j, z) => (vn(i * 0.12, z * 0.01, 215) > 0.62 ? '#8f8578' : vn(i * 0.3, z * 0.02, 216) > 0.74 ? '#c2a27c' : ROCK), strata: 18, rough: 3 });
      water(ctx, gx, gy, 0, 30, 128, 26, f, '#8fb3b4', 0, (u, v) => v > 32 + 2 * Math.sin(u / 7) && v < 53 + 3 * Math.sin(u / 15), 2);
      still(ctx, (ctx) => {
        // the timber boardwalk on brackets along the cliff foot
        for (let i = 1; i < 128; i += 5) { const q = P(gx, gy, i, 36, 0); px(ctx, q.x, q.y - 12, 1, 12, '#5f4634'); const w = P(gx, gy, i, 31, 5); line(ctx, q.x, q.y - 11, w.x, w.y, '#5f4634', 0.5); }
        B(ctx, gx, gy, 0, 32, 11, 128, 4.4, 1.5, st('#96744e', 'none'));
        for (let i = 0; i < 128; i += 0.8) { const a = P(gx, gy, i, 32, 12.5), b = P(gx, gy, i, 36.4, 12.5); line(ctx, a.x, a.y, b.x, b.y, h2(R(i * 5), 3) % 3 ? '#7f6040' : '#a98558', 0.5); }
      });
      crowd(ctx, gx, gy, 4, 33, 120, 2, 11, 31, 12.5, f);
      still(ctx, (ctx) => {
        for (let i = 0; i < 128; i += 3) { const q = P(gx, gy, i, 36.4, 12.5); px(ctx, q.x, q.y - 5, 0.5, 5, '#5f4634'); }
        for (const z of [15, 17.5]) { const a0 = P(gx, gy, 0, 36.4, z), a1 = P(gx, gy, 128, 36.4, z); line(ctx, a0.x, a0.y, a1.x, a1.y, '#8a6a4a', 0.5); }
        for (let k = 0; k < 46; k++) { const i = (k * 29) % 126, j = 52 + (h2(k, 4) % 14), r = 1.5 + (h2(k, 5) % 4); const q = P(gx, gy, i, j); ell(ctx, q.x - 1, q.y + 1, r + 1, r / 2 + 0.5, 'rgba(40,34,28,0.3)'); ell(ctx, q.x, q.y - r * 0.3, r, r * 0.7, k % 3 ? '#9c8f7c' : '#b8ac98'); ell(ctx, q.x + r * 0.2, q.y - r * 0.55, r * 0.6, r * 0.35, k % 3 ? '#b8ab96' : '#cdc2ae'); }
        const mq = P(gx, gy, 26, 60);
        ell(ctx, mq.x, mq.y, 22, 9, '#7d7263');
        ell(ctx, mq.x + 1, mq.y + 1, 19, 7, '#978a78');
      });
      for (let k = 0; k < 6; k++) { const q = P(gx, gy, 19 + k * 3, 58 + (k % 3) * 2); person(ctx, q.x, q.y + 2, '#8a7f70', '#a39684'); }
      for (let k = 0; k < 7; k++) { const q = P(gx, gy, 46 + k * 11, 45 + (k % 3) * 4); person(ctx, q.x, q.y, pick(CLOTH, k), pick(SKIN, k)); px(ctx, q.x - 3, q.y - 0.5, 6, 0.5, '#e6f2f2'); }
      // the near wall of the slot, broken down to a low cliff of tilted blocks with gaps to the river
      const rim = (i: number, j: number) => {
        const block = Math.floor((i + 5 * vn(j * 0.2, 1, 217)) / 11), n = h2(block, 3, 218);
        const gap = block === 3 || block === 7;
        const foot = 68 + (n % 5) - 2 + 3 * vn(i * 0.3, 3, 219);
        const crown = (gap ? 5 : 17 + ((n >>> 6) % 17)) + 7 * (vn(i * 0.22, j * 0.16, 220) - 0.5) + ((i + 60) % 11) * (n % 2 ? 0.5 : -0.4);
        const e = j - foot;
        return e <= 0 ? 0 : crown * clamp(e / 3 > 0.55 ? 0.7 + (e - 1.65) / 8 : e / 2.4) + 3 * vn(i * 0.5, j * 0.5, 221);
      };
      terrain(ctx, gx, gy, 0, 60, 128, 24, rim, (i, j, h) => (h < 0.8 ? '' : h > 13 && patch(i, j, 0.55) ? '#718848' : patch(i, j, 0.8) ? '#969a68' : '#a99a84'), { rock: ROCK, strata: 8, rough: 3 });
      still(ctx, (ctx) => { for (let k = 0; k < 26; k++) { const i = 3 + ((k * 47) % 122), j = 73 + ((k * 7) % 10), z = rim(i, j); if (z < 9) continue; const q = P(gx, gy, i, j, z); k % 5 === 0 ? pine(ctx, q.x, q.y, 13, '#4a6e42') : bush(ctx, q.x, q.y, 2 + (k % 3), k % 2 ? '#5f7d42' : '#7f9250'); } });
      return;
    }
    // Caminito del Rey: a boardwalk pinned to a sheer gorge wall, the old path below, a footbridge
    const LIM = '#bba88c', Z = 78;
    water(ctx, gx, gy, 0, 20, 128, 50, f, '#3f8f82');
    const face = (i: number) => 25 + 2 * Math.sin(i / 8);
    const hf = (i: number, j: number) => {
      const top = 170 + 18 * Math.sin(i / 15) + 8 * vn(i * 0.2, 2, 220);
      const d = face(i) + (vn(i * 0.3, 1, 221) - 0.5) * 2 - j;
      return d < 0 ? Math.max(0, 6 * (1 + d / 4)) : d < 3 ? 10 + (top - 10) * (d / 3) : top;
    };
    terrain(ctx, gx, gy, 0, 0, 128, 34, hf, (i, j, h) => (h < 0.8 ? '' : patch(i, j, 0.5) ? '#7a8a52' : '#98986a'), { rock: (i, _j, z) => (vn(i * 0.16, z * 0.012, 222) > 0.63 ? '#998a78' : vn(i * 0.22, z * 0.015, 223) > 0.68 ? '#c99c70' : LIM), strata: 0, rough: 1 });
    still(ctx, (ctx) => {
      // tilted limestone beds show as long slanting joints
      for (let k = 0; k < 26; k++) { const i0 = (k * 31) % 120, z0 = 14 + (h2(k, 2) % 150); for (let t = 0; t < 14; t += 0.5) { const i = i0 + t, z = z0 + t * 3.1; if (i > 127 || z > 160) break; const q = P(gx, gy, i, faceJ(hf, i, z) + 0.2, z); px(ctx, q.x, q.y, 1, 0.5, 'rgba(70,56,42,0.4)'); } }
      for (let i = 0; i < 128; i += 1) {
        const d = face(i) + 1.6;
        if (h2(i >> 3, 9) % 3) B(ctx, gx, gy, i, d, Z - 9, 1, 2, 1, st('#9d968a', 'none'));
        if (i % 4 === 0) { const q = P(gx, gy, i, d + 4, Z), w = P(gx, gy, i, d, Z - 7); line(ctx, q.x, q.y, w.x, w.y, '#5b5f62', 0.5); }
        B(ctx, gx, gy, i, d, Z, 1, 4, 1, st(h2(i, 3) % 3 ? '#a98455' : '#94704a', 'none'));
      }
    });
    for (let k = 0; k < 8; k++) {
      const i = 6 + k * 15 + f;
      const q = P(gx, gy, i, face(i) + 4, Z + 1);
      person(ctx, q.x, q.y, pick(CLOTH, k), pick(SKIN, k));
      px(ctx, q.x - 1, q.y - 9.5, 2.5, 1.5, pick(['#eceae2', '#c8483c', '#dfb32c'], k));
    }
    still(ctx, (ctx) => {
      for (let i = 0; i < 128; i += 0.5) { const q = P(gx, gy, i, face(i) + 5.6, Z + 1); if (i % 3 === 0) px(ctx, q.x, q.y - 6, 0.5, 6, '#4a4f55'); for (const z of [2, 4, 6]) px(ctx, q.x, q.y - z, 1, 0.5, 'rgba(90,98,104,0.8)'); }
    });
    const rimH = (i: number) => 60 + 12 * Math.sin(i / 11 + 1);
    const rim = (i: number, j: number) => clamp((j - 65 - 2 * Math.sin(i / 7)) / 3.5) * (rimH(i) + 6 * vn(i * 0.2, j * 0.2, 224));
    terrain(ctx, gx, gy, 0, 60, 128, 24, rim, (i, j, h) => (h < 0.8 ? '' : patch(i, j, 0.5) ? '#78884e' : '#9a986a'), { rock: LIM, strata: 0 });
    // the suspended footbridge from one wall to the other
    const zb = rim(84, 70), b0 = P(gx, gy, 84, 29, Z), b1 = P(gx, gy, 84, 70, zb);
    for (let k = 0; k <= 60; k++) {
      const t = k / 60;
      const x = b0.x + (b1.x - b0.x) * t, y = b0.y + (b1.y - b0.y) * t + 9 * Math.sin(Math.PI * t);
      px(ctx, x - 2, y, 4, 1, k % 2 ? '#94704a' : '#a98455');
      for (const s2 of [-2, 2]) { px(ctx, x + s2, y - 5, 1, 0.5, '#4a4f55'); if (k % 4 === 0) px(ctx, x + s2, y - 5, 0.5, 5, '#6a7076'); }
    }
    still(ctx, (ctx) => { for (let k = 0; k < 18; k++) { const i = 3 + ((k * 41) % 122), j = 72 + ((k * 5) % 11); const q = P(gx, gy, i, j, rim(i, j)); (k % 3 ? bush : pine)(ctx, q.x, q.y, k % 3 ? 3.5 : 13, '#5f7a42'); } });
  }, 2, 2);
}

// ---------------------------------------------------------------- Uçhisar Castle

function uchisar(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const TUFF = '#dcc297';
    // the castle rock: steep eroded tuff rising in shoulders to a blunt peak
    const MASS = [[62, 28, 14, 146, 1.7], [54, 24, 24, 112, 2.2], [78, 30, 17, 86, 2.4], [34, 24, 20, 74, 2.3], [94, 24, 18, 56, 2.2], [48, 42, 11, 44, 2.4], [84, 44, 10, 38, 2.2], [16, 20, 13, 34, 2]] as const;
    const hf = (i: number, j: number) => {
      let h = 0;
      const wob = (vn(i * 0.22, j * 0.22, 230) - 0.5) * 0.22 + (vn(i * 0.6, j * 0.6, 231) - 0.5) * 0.08;
      for (const [ci, cj, r, top, p2] of MASS) {
        const d = Math.hypot(i - ci, j - cj) / r + wob;
        if (d < 1) h = Math.max(h, top * Math.pow(1 - Math.pow(Math.max(0, d), p2), 0.72));
      }
      return h;
    };
    const land0 = (i: number, j: number) => 10 * clamp(1 - Math.hypot((i - 60) / 62, (j - 26) / 38));
    const all = (i: number, j: number) => Math.max(land0(i, j), hf(i, j));
    lawn(ctx, gx, gy, 0, 0, 128, 84, '#cdb688');
    terrain(ctx, gx, gy, 0, 0, 128, 66, all, (i, j, h) => (h < 0.4 ? '' : h < 12 && patch(i, j, 0.4) ? '#b5a878' : TUFF), { rock: (i, _j, z) => (vn(i * 0.1, z * 0.05, 232) > 0.66 ? '#c9a077' : z > 104 ? '#d0ac86' : TUFF), strata: 0, rough: 1.5, steep: 1 });
    still(ctx, (ctx) => {
      // rooms, dovecotes and windows eaten into every face
      for (let k = 0; k < 150; k++) {
        const i = 16 + (h2(k, 40) % 900) / 10, z = 14 + (h2(k, 41) % 118);
        const j = faceJ(all, i, z, 60);
        if (j < 2 || all(i, j + 1.2) > z - 1 || all(i, j - 3) < z + 3) continue;
        const q = P(gx, gy, i, j + 0.4, z);
        const w = 1 + (h2(k, 42) % 3) * 0.5, hh = 2 + (h2(k, 43) % 3);
        px(ctx, q.x, q.y - hh - 0.5, w, 0.5, '#efdcb6');
        px(ctx, q.x, q.y - hh, w, hh, '#54402d');
        px(ctx, q.x + w - 0.5, q.y - hh, 0.5, hh, '#3a2a1e');
      }
      // stone houses climbing its foot
      const HS: [number, number][] = [];
      for (let k = 0; k < 15; k++) HS.push([4 + ((k * 8.3) % 116), 45 + (k % 3) * 6 + (k > 11 ? 4 : 0)]);
      HS.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
      HS.forEach(([i, j], k) => {
        const h = 11 + (h2(k, 6) % 7), c = pick(['#d8c49a', '#cdb588', '#e0cfa8'], k), z = land0(i + 4, j + 4);
        B(ctx, gx, gy, i, j, z, 8, 7, h, st(c, 'ashlar'));
        B(ctx, gx, gy, i, j, z + h, 8, 7, 1.5, st(shade(c, 1.05), 'none'));
        B(ctx, gx, gy, i + 0.6, j + 0.6, z + h + 1, 6.8, 5.8, 0.5, flat(shade(c, 0.86)));
        archesY(ctx, gx, gy, i + 1, i + 4, j + 7, z, 2.2, 6, 3, '#4a3826');
        windowsY(ctx, gx, gy, i + 4.6, i + 8, j + 7, z + 5, z + h - 1, '#4a4a50', 2, 6);
        windowsX(ctx, gx, gy, i + 8, j + 1.5, j + 6, z + 5, z + h - 1, '#4a4a50', 2.4, 6);
      });
      // the evil-eye tree
      const nt = P(gx, gy, 20, 74);
      line(ctx, nt.x, nt.y, nt.x + 1, nt.y - 18, '#6d5040', 2);
      for (const [dx, dy] of [[-10, -28], [9, -30], [-4, -34], [7, -22], [-13, -20], [3, -36]]) line(ctx, nt.x + 1, nt.y - 16, nt.x + dx, nt.y + dy, '#7d5e4a', 1);
      for (let k = 0; k < 24; k++) { const x = nt.x - 12 + (h2(k, 4) % 23), y = nt.y - 18 - (h2(k, 5) % 17); px(ctx, x + 0.5, y - 3, 0.5, 2, '#b8b0a0'); ell(ctx, x + 0.5, y, 1.5, 1.5, '#1f4f9f'); px(ctx, x, y - 0.5, 1, 1, '#e9f2f8'); px(ctx, x + 0.5, y, 0.5, 0.5, '#15202c'); }
      // Pigeon Valley: fairy chimneys with dovecote holes
      for (const [i, j, h, r] of [[120, 52, 38, 9], [106, 64, 44, 10], [116, 72, 32, 8], [96, 77, 27, 7]] as const) {
        const q = P(gx, gy, i, j);
        ell(ctx, q.x - 5, q.y + 2, r + 3, r / 2 + 1, 'rgba(60,44,28,0.25)');
        fairy(ctx, q.x, q.y, r, h, '#dfc79e');
        for (let k = 0; k < 7; k++) px(ctx, q.x - 3 + (h2(k, i) % 6), q.y - 6 - k * h * 0.09, 1, 1.5, '#4a3826');
      }
    });
    const tz = hf(62, 28);
    const tq = P(gx, gy, 62, 28, tz);
    TR_FLAG(ctx, tq.x, tq.y - 22, f);
    crowd(ctx, gx, gy, 30, 70, 50, 9, 10, 13, 0, f);
    for (const [x, y, c1, c2] of [[70, 74, '#b8443a', '#e2b84a'], [318, 62, '#3f78a8', '#ece8dc'], [390, 112, '#4a8a5a', '#d9913a'], [130, 118, '#7d5a96', '#e2b84a']] as const) balloon(ctx, x + f, y - f, c1, c2);
  }, 2, 2);
}

// ---------------------------------------------------------------- Gök Medrese, Sivas

function gokMedrese(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const STN = '#c6b48f', MAR = '#dcd2bc', DARK = '#3d3428', BR = '#a8623f', TQ = '#2f8a9a';
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#b5ac9a');
      shadow(ctx, gx, gy, 16, 8, 92, 58, 24);
      // courtyard: domed cells behind arcades on marble columns, the tiled iwan at the back
      B(ctx, gx, gy, 16, 8, 0, 92, 10, 24, st(STN));
      for (let i = 20; i < 106; i += 8) if (i < 50 || i > 70) dome3(ctx, gx, gy, i + 2, 13, 24, 3, 5, '#a59c8a');
      archesY(ctx, gx, gy, 27, 51, 18, 0, 4, 15, 5, DARK);
      archesY(ctx, gx, gy, 74, 98, 18, 0, 4, 15, 5, DARK);
      B(ctx, gx, gy, 52, 8, 0, 20, 10, 36, st(STN));
      wallY(ctx, gx, gy, 18, 52, 72, 0, 36, (u, z) => {
        if (inArch(u, z, 62, 7, 0, 14)) {
          if (!inArch(u + 1.2, z + 1.5, 62, 7, -2, 14)) return shade(STN, 0.42);
          return z > 9 ? ((Math.floor(u * 1.4) + Math.floor(z / 1.5)) % 3 === 0 ? '#1f4a5a' : (Math.floor(u * 1.4) - Math.floor(z / 1.5)) % 4 === 0 ? '#8a5a40' : '#2a7080') : z > 8 ? '#cdbf9c' : inArch(u, z, 62, 1.4, 0, 5) ? '#241c16' : shade(STN, 0.62);
        }
        return inArch(u, z, 62, 8, 0, 14) ? ((Math.floor(z) + Math.floor(u)) % 2 ? TQ : '#1f5a6a') : null;
      });
      B(ctx, gx, gy, 16, 18, 0, 10, 40, 22, st(STN));
      for (let j = 22; j < 56; j += 8) dome3(ctx, gx, gy, 21, j + 2, 22, 3, 5, '#a59c8a');
      archesX(ctx, gx, gy, 26, 20, 56, 0, 4, 14, 5, DARK);
      lawn(ctx, gx, gy, 26, 18, 72, 40, '#c8bda4');
      for (let i = 29; i < 97; i += 5) if (i < 52 || i > 70) column(ctx, gx, gy, i, 21, 0, 11, 1, MAR);
      const sq = P(gx, gy, 62, 38);
      ell(ctx, sq.x, sq.y + 1.5, 13, 6.5, '#a0957f');
      ell(ctx, sq.x, sq.y - 0.5, 13, 6.5, '#d3c8ae');
      B(ctx, gx, gy, 98, 18, 0, 10, 40, 22, st(STN));
      for (let j = 22; j < 56; j += 8) dome3(ctx, gx, gy, 103, j + 2, 22, 3, 5, '#a59c8a');
      windowsX(ctx, gx, gy, 108, 22, 56, 11, 18, DARK, 8, 9, undefined, 1, 4);
    });
    const sq = P(gx, gy, 62, 38);
    ell(ctx, sq.x, sq.y, 11, 5.5, '#3f8394');
    oval(ctx, sq.x, sq.y, 5 + f * 2, 2 + f, '#a5d2dc');
    for (let t = 0; t < 7 + f; t++) px(ctx, sq.x - 0.5, sq.y - t, 1, 1, (t + f) % 3 ? '#dcf0f5' : '#b5dbe6');
    still(ctx, (ctx) => {
      // the front wall with its buttress towers and tomb window
      B(ctx, gx, gy, 16, 58, 0, 92, 8, 25, st(STN));
      cornice(ctx, gx, gy, 16, 58, 92, 8, 24, STN);
      for (const u of [30, 88]) wallY(ctx, gx, gy, 66, u, u + 8, 3, 22, (x, z) => { const e = Math.min(x - u, u + 8 - x, z - 3, 22 - z); return e < 1.4 ? shade(MAR, (Math.floor(x * 2) + Math.floor(z)) % 2 ? 0.7 : 0.88) : inArch(x, z, u + 4, 2, 6, 14) ? ((Math.floor(x * 2) % 2 || Math.floor(z) % 3 === 0) ? '#5a5148' : DARK) : shade(MAR, 0.8); });
      for (const [i, j] of [[17, 65], [107, 65]] as const) { drum3(ctx, gx, gy, i, j, 0, 3.4, 29, STN, (az, z) => (z > 22 && z < 27 ? shade(MAR, (Math.floor(az * 40) + Math.floor(z)) % 2 ? 0.75 : 1.05) : Math.floor(z) % 4 === 0 ? shade(STN, 0.88) : null)); }
      // crown portal: marble, deep-carved bands round a stalactite niche
      B(ctx, gx, gy, 49, 55, 0, 26, 15, 56, st(MAR, 'ashlar'));
      const C = 62;
      wallY(ctx, gx, gy, 70, 49, 75, 0, 56, (u, z) => {
        const x = Math.abs(u - C), e = Math.min(13 - x, 56 - z);
        const a = Math.floor(u * 2), b = Math.floor(z);
        if (e < 1) return shade(MAR, 0.98);
        if (e < 3.4) return (a + b) % 3 === 0 || (a - b) % 4 === 0 ? shade(MAR, 0.56) : shade(MAR, 0.86);
        if (e < 4) return shade(MAR, 0.6);
        if (e < 5.8) return (a * 2 + b) % 5 < 2 ? shade(MAR, 0.62) : shade(MAR, 0.92);
        if (e < 6.3) return shade(MAR, 0.55);
        const nh = 41 - x * x * 0.22 - x * 1.7;
        if (x < 6 && z < nh) {
          if (z > 22) { const tier = Math.floor((z - 22) / 3.4); const cell = ((x + (tier % 2) * 0.9) % 1.8) / 1.8; return shade(MAR, cell < 0.22 ? 0.36 : (z - 22) % 3.4 < 0.9 ? 0.42 : 0.62 + 0.24 * cell); }
          if (x > 4.6) return shade(MAR, (a + b) % 3 ? 0.62 : 0.46);
          if (inArch(u, z, C, 2.8, 0, 9)) return x < 0.3 || z % 6 < 0.6 ? '#3a271c' : '#5a3d2a';
          if (z > 12 && z < 17) return (a + b) % 4 ? shade(MAR, 0.7) : TQ;
          return shade(MAR, 0.56);
        }
        if (x < 6 && z < nh + 1.2) return shade(MAR, 1.02);
        if (z > 40 && x > 3 && Math.hypot((x - 4.6) * 2, z - 44) < 2.4) return '#9a8f78';
        return (a + b * 2) % 7 === 0 ? shade(MAR, 0.7) : null;
      });
      for (const z of [10, 26, 40]) for (const j of [57.5, 62, 66.5]) wallX(ctx, gx, gy, 75, j - 1.4, j + 1.4, z, z + 11, (u, zz) => (inArch(u, zz, j, 1.3, z, z + 7) ? shade(MAR, 0.7) : null));
      cornice(ctx, gx, gy, 49, 55, 26, 15, 55, MAR);
      // twin brick minarets, fluted and glazed in turquoise
      for (const mi of [53, 71]) {
        B(ctx, gx, gy, mi - 3, 60, 56, 6, 6, 9, st(BR, 'brick'));
        wallY(ctx, gx, gy, 66, mi - 3, mi + 3, 57, 64, (u, z) => ((Math.floor(u * 2) + Math.floor(z)) % 3 ? null : TQ));
        wallX(ctx, gx, gy, mi + 3, 60, 66, 57, 64, (u, z) => ((Math.floor(u * 2) + Math.floor(z)) % 3 ? null : shade(TQ, 1.2)));
        const skin = (az: number, z: number) => {
          const fl = (az * 12) % 1;
          if (fl < 0.2) return shade(TQ, 0.9);
          if ((Math.floor(z / 1.5) + Math.floor(az * 24)) % 5 === 0) return TQ;
          return Math.floor(z) % 2 ? shade(BR, 0.86) : null;
        };
        drum3(ctx, gx, gy, mi, 63, 65, 2.1, 38, BR, skin);
        drum3(ctx, gx, gy, mi, 63, 101, 2.5, 2, TQ);
        drum3(ctx, gx, gy, mi, 63, 103, 3, 3, shade(BR, 1.1), (az) => (Math.floor(az * 30) % 2 ? '#e0d3b4' : null));
        drum3(ctx, gx, gy, mi, 63, 105, 1.6, 9, BR, skin);
        const q = P(gx, gy, mi, 63, 114);
        cone(ctx, q.x, q.y, 5, 9, '#6f7f88');
      }
    });
    crowd(ctx, gx, gy, 20, 72, 90, 10, 14, 8, 0, f);
  }, 2, 2);
}

// ---------------------------------------------------------------- Harran beehive houses

/** Dromedary standing side on, with a saddle cloth. */
function camel(ctx: C2, x: number, y: number, c = '#b98f58', cloth = '#a8443a') {
  px(ctx, x - 8, y - 0.5, 16, 1.5, 'rgba(50,36,20,0.28)');
  for (const [k, s] of [[-5, 0.74], [-3.5, 0.9], [3, 0.74], [4.5, 0.9]] as const) { px(ctx, x + k, y - 7, 1, 7, shade(c, s)); px(ctx, x + k - 0.5, y - 0.5, 1.5, 0.5, shade(c, 0.6)); }
  ell(ctx, x, y - 9, 6.5, 3, shade(c, 0.9));
  ell(ctx, x, y - 10, 6, 2, c);
  poly(ctx, [[x - 4, y - 10], [x, y - 15], [x + 4, y - 10]], c);
  px(ctx, x - 2.5, y - 12.5, 5, 3.5, cloth);
  px(ctx, x - 2.5, y - 10, 5, 0.5, '#dcb44c');
  line(ctx, x + 6, y - 9, x + 9, y - 11, c, 2);
  line(ctx, x + 9, y - 11, x + 9.5, y - 17, c, 1.5);
  px(ctx, x + 9, y - 18.5, 4, 2, shade(c, 1.08));
  px(ctx, x + 9, y - 19.5, 0.5, 1, c);
  px(ctx, x + 11, y - 18, 0.5, 0.5, '#2a1d14');
  line(ctx, x - 6.5, y - 9, x - 7.5, y - 4, shade(c, 0.7), 0.5);
}
function beehive(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const MUD = '#c7a478', BRK = '#b58d64';
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#c9ad7c');
      // the ruined Great Mosque: square minaret, one standing arch, fallen blocks
      shadow(ctx, gx, gy, 80, 3, 10, 10, 84);
      B(ctx, gx, gy, 80, 3, 0, 10, 10, 44, st('#c3aa82', 'ashlar'));
      B(ctx, gx, gy, 80.4, 3.4, 44, 9.2, 9.2, 42, st(BRK, 'brick'));
      for (const z of [44, 60, 74]) band(ctx, gx, gy, 80.4, 3.4, 9.2, 9.2, z, '#d2b48a');
      archesY(ctx, gx, gy, 83, 88, 12.6, 63, 3.4, 9, 5, '#3f2f22');
      archesX(ctx, gx, gy, 89.6, 6, 11, 63, 3.4, 9, 5, '#3f2f22');
      archesY(ctx, gx, gy, 83.4, 88, 13, 0, 3, 9, 5, '#3f2f22');
      for (let k = 0; k < 9; k++) B(ctx, gx, gy, 80.4 + (k % 3) * 3.1, 3.4 + Math.floor(k / 3) * 3.1, 86, 3, 3, 1 + (h2(k, 3) % 5), st(BRK, 'brick'));
      for (const [i, h] of [[98, 24], [114, 24]] as const) B(ctx, gx, gy, i, 6, 0, 4, 4, h, st('#c3aa82', 'ashlar'));
      for (let i = 100; i < 116; i += 0.5) { const t = (i - 108) / 8; const z = 24 + 10 * Math.sqrt(Math.max(0, 1 - t * t)); B(ctx, gx, gy, i, 6.4, z, 0.5, 3.2, 4 - Math.abs(t), st(h2(R(i), 3) % 3 ? '#c3aa82' : '#ad9470', 'none')); }
      B(ctx, gx, gy, 118, 6, 0, 8, 4, 11, st('#b79e78', 'ashlar'));
      for (let k = 0; k < 14; k++) { const q = P(gx, gy, 92 + (h2(k, 5) % 32), 13 + (h2(k, 6) % 12)); B(ctx, q.x, q.y, 0, 0, 0, 1.5 + (k % 2), 1.5, 2, st('#bda47c', 'none')); }
      // groups of conical mud-brick domes over square rooms, sharing their walls
      const cells: [number, number, number, number][] = [];
      for (const [ci, cj, na, nb] of [[6, 10, 4, 2], [44, 20, 3, 2], [8, 42, 3, 2], [48, 50, 3, 2], [88, 38, 3, 2]] as const) {
        for (let a = 0; a < na; a++) for (let b = 0; b < nb; b++) cells.push([ci + a * 10.5, cj + b * 10.5, a === 0 ? 1 : 0, b === nb - 1 ? 1 : 0]);
        shadow(ctx, gx, gy, ci, cj, na * 10.5, nb * 10.5, 22);
      }
      cells.sort((p, q) => p[0] + p[1] - (q[0] + q[1]));
      for (const [i, j, , front] of cells) {
        const H = 27 + (h2(R(i), R(j)) % 5);
        B(ctx, gx, gy, i, j, 0, 10.5, 10.5, 8, st(MUD, 'plaster'));
        const q = P(gx, gy, i + 5.25, j + 5.25, 8);
        lathe(ctx, q.x, q.y + 4, H, (t) => Math.max(1, 14.2 * Math.pow(1 - t, 0.72)), (t, az) => {
          const row = Math.floor(t * H / 1.6);
          const fr = (t * H) % 1.6;
          const b = h2(Math.floor(az * 9 + row * 0.5), row, 3) % 7;
          return shade(MUD, (fr < 0.5 ? 0.8 : 1) * (b === 0 ? 0.9 : b === 1 ? 1.08 : 1) * (vn(az * 2 + i, t * 3, 233) > 0.62 ? 0.93 : 1));
        });
        px(ctx, q.x - 1, q.y + 4 - H - 1, 2, 1.5, '#5a4430');
        for (const [dx, t] of [[-6, 0.3], [6, 0.3], [0, 0.42]]) px(ctx, q.x + dx, q.y + 6 - H * t, 1.5, 2.5, '#6d5338');
        if (front && h2(R(i), 7) % 3) archesY(ctx, gx, gy, i + 3.6, i + 8, j + 10.5, 0, 3, 7, 5, '#3f2e20');
        else if (front) windowsY(ctx, gx, gy, i + 4.4, i + 7, j + 10.5, 3, 7, '#4a3826', 4, 6);
      }
      // a rug, jars and a low yard wall
      for (let u = 0; u < 30; u += 1) B(ctx, gx, gy, 80 + u * 0.9, 64, 0, 0.9, 1.4, 3 + (h2(u, 3) % 2), st('#bd9a6c', 'none'));
      const r = P(gx, gy, 52, 75); poly(ctx, [[r.x - 8, r.y], [r.x, r.y - 4], [r.x + 8, r.y], [r.x, r.y + 4]], '#93382f'); poly(ctx, [[r.x - 5, r.y], [r.x, r.y - 2.5], [r.x + 5, r.y], [r.x, r.y + 2.5]], '#c99a4a');
      for (const [i, j] of [[44, 73], [46, 74], [83, 62]] as const) { const q = P(gx, gy, i, j); lathe(ctx, q.x, q.y, 6, (t) => 2.4 * Math.sin(0.5 + t * 2.3), '#b8703f'); }
      const pq = P(gx, gy, 38, 77); palm(ctx, pq.x, pq.y, 26);
    });
    for (const [i, j, c] of [[84, 76, '#a8443a'], [97, 74, '#36688f'], [112, 74, '#8a5aa0']] as const) { const q = P(gx, gy, i + f, j); camel(ctx, q.x, q.y, '#b98f58', c); }
    crowd(ctx, gx, gy, 30, 70, 40, 11, 10, 4, 0, f);
  }, 2, 2);
}

// ---------------------------------------------------------------- Walls of Diyarbakır and the Ten-Eyed Bridge

function basaltWall(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const BAS = '#5b5752', PALE = '#c9b88f';
    water(ctx, gx, gy, 82, 0, 34, 84, f, '#4d7f80');
    still(ctx, (ctx) => {
      // Hevsel Gardens: poplar-hedged plots running down to the river
      const bank = (v: number) => 85 + 2.5 * Math.sin(v / 9);
      floor(ctx, gx, gy, 0, 0, 90, 84, (u, v) => {
        if (u > bank(v)) return null;
        if (u > bank(v) - 2) return h2(Math.floor(u * 2), Math.floor(v * 2), 3) % 3 ? '#a89a7a' : '#8c8066';
        const a = Math.floor(u / 17), b = Math.floor((v - 18) / 13), k = h2(a, b, 60) % 5;
        if (u % 17 < 1 || (v - 18) % 13 < 1) return '#9a8a62';
        const row = k % 2 ? u % 2 : v % 2;
        const c = ['#5f8a3c', '#7a9a48', '#96a552', '#4f7a38', '#86703f'][k];
        return shade(c, row < 0.8 ? 0.8 : h2(Math.floor(u * 2), Math.floor(v * 2), 5) % 5 ? 1 : 1.14);
      });
      for (let k = 0; k < 30; k++) { const q = P(gx, gy, 10 + (k % 6) * 13 + (h2(k, 2) % 4), 27 + Math.floor(k / 6) * 12 + (h2(k, 3) % 4)); if (k % 3 === 1) poplar(ctx, q.x, q.y, 20, '#6f9444'); else tree(ctx, q.x, q.y, 5 + (k % 3), '#4d7a38'); }
      floor(ctx, gx, gy, 112, 0, 16, 84, (u, v) => (u < 113 + 2 * Math.sin(v / 7) ? null : u < 115 + 2 * Math.sin(v / 7) ? '#a89a7a' : h2(Math.floor(u * 2), Math.floor(v * 2), 4) % 6 ? '#7f9c56' : '#6c8a48'));
      // the black basalt walls: rampart walk, battlements and huge round towers
      const tower = (i: number, j: number, r: number, h: number, seal: boolean) => {
        drum3(ctx, gx, gy, i, j, 0, r, h, BAS, (az, z) => {
          const row = Math.floor(z / 3), n = h2(Math.floor(az * 46 + (row % 2) * 0.5), row, 3) % 8;
          if (z % 3 < 0.5) return shade(BAS, 0.72);
          if (z > h - 12 && z < h - 10) return PALE;
          if (seal && z > h - 24 && z < h - 15 && az > 0.14 && az < 0.36) return (Math.floor(az * 90) + Math.floor(z)) % 3 ? '#a8946c' : '#6a5a42';
          if (z > 12 && z < 17 && Math.abs(((az * 9) % 1) - 0.5) < 0.05) return '#1c1a18';
          return n === 0 ? shade(BAS, 0.86) : n === 1 ? shade(BAS, 1.14) : n === 2 ? '#6a645a' : null;
        });
        for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283; const q = P(gx, gy, i + Math.cos(a) * (r - 0.6), j + Math.sin(a) * (r - 0.6), h); if (Math.sin(a + 0.78) > -2) { px(ctx, q.x - 1, q.y - 4, 2.5, 4, shade(BAS, 0.86 + 0.24 * Math.cos(a - 0.4))); px(ctx, q.x - 1, q.y - 4, 2.5, 0.5, shade(BAS, 1.3)); } }
      };
      B(ctx, gx, gy, 0, 5, 0, 84, 6, 32, st(BAS, 'ashlar'));
      floor(ctx, gx, gy, 0, 5, 84, 6, (u, v) => (h2(Math.floor(u), Math.floor(v), 3) % 4 ? null : '#6f6a62'), 32);
      battlements(ctx, gx, gy, 0, 5, 84, 6, 32, BAS, 5, 3);
      archesY(ctx, gx, gy, 33, 40, 11, 0, 6, 20, 12, '#1d1b1a');
      for (const u of [18, 54, 74]) wallY(ctx, gx, gy, 11, u, u + 5, 18, 24, (x, z) => (Math.min(x - u, u + 5 - x, z - 18, 24 - z) < 0.7 ? '#a8946c' : (Math.floor(x * 2) + Math.floor(z)) % 3 ? '#8a7856' : '#5a4c38'));
      B(ctx, gx, gy, 0, 11, 0, 6, 42, 28, st(BAS, 'ashlar'));
      battlements(ctx, gx, gy, 0, 11, 6, 42, 28, BAS, 5, 3);
      for (const [i, j, r, h, s] of [[6, 10, 6, 45, 0], [28, 11, 5.4, 42, 0], [47, 11, 5.4, 42, 1], [67, 11, 6.4, 47, 1], [84, 9, 5, 40, 0], [6, 33, 5.2, 38, 1], [5, 54, 5, 36, 0]] as const) tower(i, j, r, h, !!s);
      // the Ten-Eyed Bridge: black basalt, cutwaters, a hump over the wide middle arches
      const j0 = 44, j1 = 53, dk = (u: number) => 11 + 5 * (1 - ((u - 99) / 24) ** 2);
      for (let i = 76; i < 122; i += 0.5) for (let j = j0; j < j1; j += 1) { const q = P(gx, gy, i, j, dk(i)); px(ctx, q.x - 1, q.y, 2.5, 1, h2(R(i), R(j)) % 4 ? '#8a8378' : '#76706a'); }
      wallY(ctx, gx, gy, j1, 76, 122, 0, 21, (u, z) => {
        const d = dk(u);
        if (z > d + 2.5) return null;
        if (z > d) return shade(BAS, Math.floor(u) % 4 ? 1.05 : 0.86);
        const k = Math.floor((u - 78) / 4.2), c = 78 + (k + 0.5) * 4.2, hw = 1.65;
        const zs = d - 6.5;
        if (k >= 0 && k < 10 && inArch(u, z, c, hw, 0, zs)) return u < c - hw * 0.4 ? '#2a2826' : z < 2 ? '#27474a' : '#191817';
        if (k >= 0 && k < 10 && inArch(u, z, c, hw + 0.4, 0, zs)) return shade(PALE, 0.62);
        return shade(BAS, (Math.floor(z) % 3 === 0 ? 0.66 : 0.82) * (h2(Math.floor(u), Math.floor(z / 3), 5) % 4 ? 1 : 1.12));
      });
      for (let k = 0; k <= 10; k++) { const q = P(gx, gy, 78 + k * 4.2, j1); poly(ctx, [[q.x - 1.5, q.y - 1], [q.x + 1.5, q.y + 0.5], [q.x - 1, q.y + 2]], '#3f3c38'); px(ctx, q.x - 1, q.y - 5, 1.5, 5.5, '#4d4944'); }
      for (const [i, j, h] of [[118, 6, 26], [124, 16, 24], [119, 26, 28], [123, 34, 22], [124, 64, 26], [119, 74, 24], [125, 80, 22]] as const) { const q = P(gx, gy, i, j); poplar(ctx, q.x, q.y, h); }
    });
    for (let k = 0; k < 9; k++) { const i = 80 + ((k * 13 + f) % 38); const q = P(gx, gy, i, 46 + (k % 3) * 2, 11 + 5 * (1 - ((i - 99) / 24) ** 2)); person(ctx, q.x, q.y, pick(CLOTH, h2(k, 2)), pick(SKIN, k)); }
    const bq = P(gx, gy, 98, 70); boat(ctx, bq.x, bq.y + f * 0.5, 13, '#7a5a40');
  }, 2, 2);
}

// ---------------------------------------------------------------- Kızkalesi

/** Curtain wall round an open ward, with round or square towers and battlements. */
function castleBlock(ctx: C2, gx: number, gy: number, i: number, j: number, a: number, b: number, h: number, c: string, towers: [number, number][], ward = shade(c, 0.86), z = 0) {
  const T = 2.4;
  const tw = (list: [number, number][]) => {
    for (const [ti, tj] of list) {
      drum3(ctx, gx, gy, ti, tj, z, 2.9, h + 9, c, (az, zz) => {
        const row = Math.floor(zz / 3);
        if (zz % 3 < 0.5) return shade(c, 0.84);
        if (zz > h - 4 && zz < h + 2 && Math.abs(((az * 7) % 1) - 0.5) < 0.09) return '#3a3026';
        return h2(Math.floor(az * 26 + (row % 2) * 0.5), row, 4) % 5 ? null : shade(c, 0.92);
      });
      for (let k = 0; k < 9; k++) { const an = (k / 9) * 6.283; const q = P(gx, gy, ti + Math.cos(an) * 2.4, tj + Math.sin(an) * 2.4, z + h + 9); px(ctx, q.x - 1, q.y - 3, 1.5, 3.5, shade(c, 0.9 + 0.2 * Math.cos(an - 0.4))); }
    }
  };
  const mid = i + j + (a + b) / 2;
  const back = towers.filter(([u, v]) => u + v < mid - 4), front = towers.filter(([u, v]) => u + v >= mid - 4);
  B(ctx, gx, gy, i, j, z, a, T, h, st(c));
  battlements(ctx, gx, gy, i, j, a, T, z + h, c, 3, 2.4);
  B(ctx, gx, gy, i, j, z, T, b, h, st(c));
  tw(back);
  lawn(ctx, gx, gy, i + T, j + T, a - 2 * T, b - 2 * T, ward, z + 1);
  return () => {
    B(ctx, gx, gy, i, j + b - T, z, a, T, h, st(c));
    battlements(ctx, gx, gy, i, j + b - T, a, T, z + h, c, 3, 2.4);
    B(ctx, gx, gy, i + a - T, j, z, T, b, h, st(c));
    battlements(ctx, gx, gy, i + a - T, j, T, b, z + h, c, 3, 2.4);
    windowsY(ctx, gx, gy, i + 4, i + a - 3, j + b, z + h * 0.55, z + h - 1, '#3a3026', 5, 30, undefined, 0.6, 4);
    windowsX(ctx, gx, gy, i + a, j + 4, j + b - 3, z + h * 0.55, z + h - 1, '#3a3026', 5, 30, undefined, 0.6, 4);
    tw(front.sort((p, q) => p[0] + p[1] - q[0] - q[1]));
  };
}
function seaCastle(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const STN = '#d0bd97', shore = (i: number) => 31 + 2 * Math.sin(i / 14);
    water(ctx, gx, gy, 0, 26, 128, 58, f, '#2690b0');
    still(ctx, (ctx) => {
      // shallows round the beach and the islet
      floor(ctx, gx, gy, 0, 28, 128, 56, (u, v) => { const d = v - shore(u); const e = (Math.hypot((u - 79) / 24, (v - 60) / 18) - 1) * 18; const m = Math.min(d, e) + 4 * vn(u * 0.3, v * 0.3, 236); return m < 4 ? '#5fb8bb' : m < 6.5 ? '#44a6b6' : null; });
      floor(ctx, gx, gy, 0, 0, 128, 36, (u, v) => (v > shore(u) ? null : v > shore(u) - 2 ? '#cdb686' : h2(Math.floor(u * 2), Math.floor(v * 2), 6) % 7 ? '#e0cda0' : '#d0ba8a'));
      // Korykos land castle: double walls in ruins on the shore
      for (const [k, h] of [[0, 14], [1, 9], [2, 16], [3, 11]] as const) B(ctx, gx, gy, 2 + k * 11, 24, 0, 9, 1.6, h, st('#ad9c7c'));
      castleBlock(ctx, gx, gy, 6, 2, 36, 18, 18, '#b3a282', [[6, 2], [42, 2], [6, 20], [42, 20], [24, 20]], '#b8a678')();
      archesY(ctx, gx, gy, 14, 18, 20, 0, 4, 11, 6, '#3d3428');
      for (const [i, j] of [[52, 4], [62, 3], [118, 5], [124, 12], [90, 3]] as const) { const q = P(gx, gy, i, j); palm(ctx, q.x, q.y, 24); }
      for (let k = 0; k < 12; k++) { const q = P(gx, gy, 54 + k * 6, 13 + (k % 3) * 5); px(ctx, q.x + 3, q.y, 6, 1, '#e9e2d2'); px(ctx, q.x + 3, q.y + 1, 6, 0.5, 'rgba(60,44,28,0.3)'); umbrella(ctx, q.x, q.y, pick(['#b8443a', '#dcae3a', '#3f7fa8', '#4a8f62'], k), 6); }
      // the islet, ringed by low rocks
      const isl = (i: number, j: number) => { const d = Math.hypot((i - 79) / 22, (j - 59.5) / 16) + (vn(i * 0.25, j * 0.25, 235) - 0.5) * 0.22; return d > 1 ? 0 : 5 * Math.min(1, (1 - d) * 4); };
      terrain(ctx, gx, gy, 54, 40, 50, 40, isl, (_i, _j, h) => (h < 0.6 ? '' : '#bfae84'), { rock: '#93846a', strata: 3, rough: 0 });
    });
    surf(ctx, gx, gy, 0, 128, shore, f);
    still(ctx, (ctx) => {
      const close = castleBlock(ctx, gx, gy, 63, 48, 32, 23, 22, STN, [[63, 48], [95, 48], [63, 71], [95, 71], [79, 71], [95, 60], [79, 48]], '#c3b184', 5);
      B(ctx, gx, gy, 71, 53, 6, 7, 8, 9, st('#c0ad86'));
      archesY(ctx, gx, gy, 72, 78, 61, 6, 2, 6, 2.6, '#3d3428');
      close();
      archesY(ctx, gx, gy, 85, 89, 71, 5, 3.4, 10, 4, '#3d3428');
    });
    for (let k = 0; k < 60; k++) { const a = (k / 60) * 6.283; const q = P(gx, gy, 79 + Math.cos(a) * 22.5, 59.5 + Math.sin(a) * 16.5); if (h2(k, f) % 3) px(ctx, q.x - 2, q.y, 3, 0.5, '#eef9fa'); }
    crowd(ctx, gx, gy, 50, 6, 74, 22, 26, 2, 0, f);
    for (const [i, j, c] of [[28, 50, '#dcae3a'], [42, 64, '#b8443a'], [22, 70, '#4a8f62'], [114, 46, '#3f7fa8']] as const) {
      // pedalos
      const q = P(gx, gy, i + (f ? 0.5 : 0), j);
      for (const d of [-2, 2]) hull(ctx, q.x + d, q.y - d / 2, 3.6, 0.7, 2, '#ece8dc', '#dcd6c6');
      B(ctx, q.x, q.y, -1.5, -1.6, 2, 3, 3.2, 1.5, st(c, 'none'));
      person(ctx, q.x - 1, q.y - 2.5, pick(CLOTH, i), pick(SKIN, j));
      person(ctx, q.x + 2.5, q.y - 1.5, pick(CLOTH, i + 2), pick(SKIN, j + 1));
    }
  }, 2, 2);
}

// ---------------------------------------------------------------- Cennet and Cehennem sinkholes

function sinkhole(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const Z = 46;
    const plateau = (i: number, j: number) => Z * smoothstep((86 - j) / 16) * smoothstep((132 - i) / 13) + 4 * (fbm(i * 0.07, j * 0.07, 240) - 0.5);
    const rim1 = (i: number, j: number) => Math.hypot((i - 48) / 40, (j - 34) / 25) + (vn(i * 0.16, j * 0.16, 241) - 0.5) * 0.16;
    const rim2 = (i: number, j: number) => Math.hypot((i - 104) / 12.5, (j - 52) / 11.5) + (vn(i * 0.3, j * 0.3, 242) - 0.5) * 0.16;
    const hf = (i: number, j: number) => {
      const z = plateau(i, j), a = rim1(i, j), b = rim2(i, j);
      if (a < 1) return Math.min(z, 1.5 + Math.max(0, (a - 0.8) / 0.2) * z + Math.max(0, a - 0.45) * 12);
      if (b < 1) return Math.min(z, Math.max(0, (b - 0.86) / 0.14) * z + 1.5);
      return z;
    };
    // Cennet: a wide wooded chasm with a chapel at the cave mouth; Cehennem: narrow, sheer and dark
    terrain(ctx, gx, gy, 0, 0, 128, 84, hf, (i, j, h) => (rim2(i, j) < 0.95 ? '#1f1a16' : rim1(i, j) < 0.95 ? (h > 14 ? '#8a8a5c' : patch(i, j, 0.6) ? '#55803c' : '#6c9046') : patch(i, j, 0.45) ? '#9a9f5c' : '#b1a474'), {
      rock: (i, j, z) => (rim2(i, j) < 1.04 && i > 88 ? shade('#a08a70', R((0.35 + 0.65 * clamp(z / Z)) * 10) / 10) : z < 8 ? '#a48c6c' : vn(i * 0.2, z * 0.03, 243) > 0.64 ? '#c08a62' : '#c6b18e'),
      strata: 9, rough: 2, steep: 1.3,
    });
    still(ctx, (ctx) => {
      // the cave at the deep end, the little chapel of the Virgin before it
      const o = P(gx, gy, 22, 24, 3);
      ell(ctx, o.x - 2, o.y - 6, 15, 10, '#2a2019');
      ell(ctx, o.x - 1, o.y - 4, 13, 8, '#171210');
      B(ctx, o.x, o.y, 0, 0, 0, 7, 5, 8, st('#d6c39c'));
      archesY(ctx, o.x, o.y, 2.4, 6, 5, 0, 2.4, 6, 4, '#3d3125');
      windowsX(ctx, o.x, o.y, 7, 1.5, 4, 3, 7, '#3d3125', 3, 8);
      // woodland on the chasm floor, only where the rim lets it be seen
      const T: [number, number][] = [];
      for (let k = 0; k < 90; k++) { const i = 18 + (h2(k, 3) % 62), j = 14 + (h2(k, 4) % 34); if (rim1(i, j) < 0.72 && i + j < 82 && !(i < 36 && j < 34)) T.push([i, j]); }
      T.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
      T.forEach(([i, j], k) => { const q = P(gx, gy, i, j, hf(i, j)); tree(ctx, q.x, q.y, 5 + (k % 3), pick(['#4a7a38', '#3a6a34', '#5c8a40'], k)); });
      // 452 steps zigzagging down the far wall
      let a = [74, 13];
      for (const b of [[66, 12], [76, 18], [66, 16], [74, 22], [62, 20], [58, 26]]) {
        for (let t = 0; t <= 1; t += 0.03) { const i = a[0] + (b[0] - a[0]) * t, j = a[1] + (b[1] - a[1]) * t; const q = P(gx, gy, i, j, hf(i, j)); px(ctx, q.x - 1, q.y - 0.5, 2, 1, R(t * 33) % 2 ? '#efe6d2' : '#b9a988'); px(ctx, q.x + 1, q.y - 3, 0.5, 0.5, '#6d5c48'); }
        a = b;
      }
      for (let k = 0; k < 120; k++) { const i = (h2(k, 77) % 1270) / 10, j = (h2(k, 78) % 800) / 10; if (rim1(i, j) < 1.08 || rim2(i, j) < 1.25) continue; const q = P(gx, gy, i, j, hf(i, j)); if (k % 6 === 0) tree(ctx, q.x, q.y, 7, '#6a7f44'); else bush(ctx, q.x, q.y, 2 + (k % 3), k % 2 ? '#6a7a40' : '#838c52'); }
      // viewing platform jutting over the pit
      const pz = plateau(104, 36);
      B(ctx, gx, gy, 98, 36, pz - 1, 9, 8, 1.5, st('#7d858c', 'none'));
    });
    const pz = plateau(104, 36);
    crowd(ctx, gx, gy, 99, 37, 7, 6, 5, 8, pz + 0.5, 0);
    for (let k = 0; k <= 9; k += 1) { const q = P(gx, gy, 98 + k, 44, pz + 0.5); px(ctx, q.x, q.y - 5, 0.5, 5, '#4a4f55'); }
    for (const z of [2.5, 5]) faceY(ctx, gx, gy, 98, 44, pz + z, 9, 0.5, '#6a7076');
    for (let k = 0; k < 6; k++) { const i = 78 + k * 3 + f, j = 8 + (k % 2) * 3; const q = P(gx, gy, i, j, hf(i, j)); person(ctx, q.x, q.y, pick(CLOTH, k), pick(SKIN, k)); }
  }, 2, 2);
}

// ---------------------------------------------------------------- Chimaera flames, Olympos

const smoothstep = (t: number) => { const c = clamp(t); return c * c * (3 - 2 * c); };
function chimaera(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    // the rocky slope of Mount Chimaera rising behind, pines all around
    ridge(ctx, gx, gy, 24, 448, (x) => 66 + 76 * Math.max(0, 1 - Math.abs(x - 230) / 220) + 8 * Math.sin(x / 21), '#4d6a3c', { rock: '#98897a' });
    const hf = (i: number, j: number) => Math.max(0, (54 - j) * 0.95 + 7 * Math.sin(i / 11) * clamp((50 - j) / 20) + 5 * (vn(i * 0.12, j * 0.12, 245) - 0.5));
    const bare = (i: number, j: number) => Math.hypot((i - 60) / 44, (j - 24) / 19) + (vn(i * 0.1, j * 0.1, 246) - 0.5) * 0.7 < 1;
    lawn(ctx, gx, gy, 0, 0, 128, 84, '#7d9452');
    terrain(ctx, gx, gy, 0, 0, 128, 58, hf, (i, j, h) => (h < 0.5 ? '' : bare(i, j) ? (patch(i, j, 0.4, 2) ? '#8d8274' : '#a79a88') : patch(i, j, 0.5) ? '#6a8344' : '#8c9458'), { rock: '#9c8f7e', rough: 3.5, steep: 0.62, strata: 5 });
    still(ctx, (ctx) => {
      for (let k = 0; k < 46; k++) { const i = (k * 41) % 127, j = (k * 17) % 48; if (bare(i, j)) { if (k % 3) continue; const q = P(gx, gy, i, j, hf(i, j)); bush(ctx, q.x, q.y, 2.5, '#7a8248'); continue; } const q = P(gx, gy, i, j, hf(i, j)); pine(ctx, q.x, q.y, 15 + (k % 5), '#35603c'); }
      for (let k = 0; k < 18; k++) { const i = 20 + (h2(k, 6) % 80), j = 10 + (h2(k, 7) % 32); const q = P(gx, gy, i, j, hf(i, j)); ell(ctx, q.x, q.y, 6, 3, 'rgba(250,150,60,0.25)'); ell(ctx, q.x, q.y, 3.5, 1.6, '#3a302a'); ell(ctx, q.x, q.y + 0.5, 2, 0.8, '#1d1714'); }
    });
    // flames licking out of the rock cracks
    for (let k = 0; k < 18; k++) {
      const i = 20 + (h2(k, 6) % 80), j = 10 + (h2(k, 7) % 32);
      const q = P(gx, gy, i, j, hf(i, j));
      const hh = 7 + ((k + f) % 3) * 2 + (k % 4);
      for (let y = 0; y < hh; y += 0.5) {
        const t = y / hh, w = 2.4 * Math.pow(1 - t, 0.8) * (0.8 + 0.4 * Math.sin(t * 5 + f * 2 + k)), dx = Math.sin(t * 4 + f * 2.1 + k) * t * 1.6;
        px(ctx, q.x + dx - w, q.y - y, 2 * w, 0.5, t > 0.75 ? '#c8502a' : '#e67a2a');
        if (t < 0.7) px(ctx, q.x + dx - w * 0.6, q.y - y, 1.2 * w, 0.5, '#f6b545');
        if (t < 0.42) px(ctx, q.x + dx - w * 0.3, q.y - y, 0.6 * w, 0.5, '#fdf0b8');
      }
    }
    for (let k = 0; k < 9; k++) { const i = 34 + k * 7, j = 46 + (k % 3) * 2; const q = P(gx, gy, i, j, hf(i, j)); person(ctx, q.x, q.y, pick(CLOTH, k), pick(SKIN, k)); }
    still(ctx, (ctx) => {
      // Olympos: tree houses on stilts, and the temple door standing among fallen blocks
      for (const [i, j] of [[12, 62], [32, 72], [104, 62]] as const) {
        const q = P(gx, gy, i, j);
        plane(ctx, q.x - 8, q.y - 4, 13, '#4f7f3a');
        for (const [u, v] of [[-4, -3], [4, -3], [-4, 4], [4, 4]]) { const w = P(gx, gy, i + u, j + v); px(ctx, w.x - 0.5, w.y - 13, 1, 13, '#6a4e3a'); }
        B(ctx, gx, gy, i - 5, j - 4, 13, 10, 9, 1, st('#94704a', 'none'));
        B(ctx, gx, gy, i - 4, j - 4, 14, 7, 7, 9, st('#a57c50', 'wood'));
        windowsY(ctx, gx, gy, i - 3, i + 3, j + 3, 17, 22, '#e2b45a', 3, 9);
        archesX(ctx, gx, gy, i + 3, j - 2, j + 2, 14, 2, 7, 4, '#3a2a1e');
        roofX(ctx, gx, gy, i - 5, j - 5, 23, 9.4, 9.4, 6, '#7a6248', '#a57c50');
        for (let k = 0; k < 7; k++) { const w = P(gx, gy, i + 5 + k * 0.7, j + 1, 13 - k * 2); px(ctx, w.x - 2, w.y, 4, 1, '#8a6846'); }
        for (let u = -5; u <= 5; u += 1.2) { const w = P(gx, gy, i + u, j + 5, 14); px(ctx, w.x, w.y - 3, 0.5, 3, '#6a4e3a'); }
        faceY(ctx, gx, gy, i - 5, j + 5, 17, 10, 0.5, '#8a6846');
      }
      const RU = '#c6b99c';
      B(ctx, gx, gy, 62, 66, 0, 4, 3, 26, st(RU));
      B(ctx, gx, gy, 72, 66, 0, 4, 3, 26, st(RU));
      B(ctx, gx, gy, 61, 65.6, 26, 16, 3.8, 5, st(RU));
      cornice(ctx, gx, gy, 61, 65.6, 16, 3.8, 30, RU);
      B(ctx, gx, gy, 76, 66, 0, 9, 3, 13, st(RU));
      B(ctx, gx, gy, 54, 66, 0, 8, 3, 8, st(RU));
      for (const [i, j] of [[88, 70], [84, 76], [58, 74], [50, 72]] as const) B(ctx, gx, gy, i, j, 0, 4, 2.6, 3, st(shade(RU, 0.95), 'none'));
      const dq = P(gx, gy, 92, 76); cyl(ctx, dq.x, dq.y, 4, 5, RU);
      for (const [i, j] of [[48, 79], [120, 78], [46, 60], [122, 62]] as const) { const q = P(gx, gy, i, j); pine(ctx, q.x, q.y, 22, '#35603c'); }
    });
  }, 3, 4);
}

// ---------------------------------------------------------------- Greek temples and their ruins

/** Fallen column drum lying on its bed, fluted round the edge. */
function drum(ctx: C2, x: number, y: number, r: number, c: string) {
  ell(ctx, x - 1.5, y + 1, r + 1, r / 2 + 0.5, 'rgba(40,32,24,0.28)');
  cyl(ctx, x, y, r, r * 0.8, c, shade(c, 1.12), 'none');
  for (let k = -r + 1; k < r; k += 1.5) px(ctx, x + k, y - r * 0.8 + (r / 2) * Math.sqrt(1 - (k / r) ** 2), 0.5, r * 0.8, shade(c, 0.74));
  px(ctx, x - 0.5, y - r * 0.8 - 0.5, 1, 1, shade(c, 0.7));
}
function almond(ctx: C2, x: number, y: number, r: number) {
  tree(ctx, x, y, r, '#e8b9c6');
  for (let k = 0; k < 12; k++) px(ctx, x - r + (h2(k, R(x)) % (2 * r)), y + (h2(k, R(y)) % 5) - 2, 1, 0.5, k % 2 ? '#f6e2e6' : '#e0a0b2');
}

/** Entablature on two axes: architrave, triglyph frieze and a cornice, over a rectangle of columns. */
function frieze(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, c: string, step = 3) {
  B(ctx, gx, gy, i, j, z, a, b, h, st(c));
  const at = (u: number, zz: number, o: number) => {
    const t = (u - o) % step;
    if (zz < z + h * 0.36) return null;
    if (zz < z + h * 0.44) return shade(c, 1.1);
    if (t < step * 0.4) return shade(c, Math.floor(t * 5) % 2 ? 0.6 : 0.84);
    return null;
  };
  wallY(ctx, gx, gy, j + b, i, i + a, z, z + h - 1, (u, zz) => { const r = at(u, zz, i); return r && shade(r, 0.86); });
  wallX(ctx, gx, gy, i + a, j, j + b, z, z + h - 1, (u, zz) => at(u, zz, j));
  cornice(ctx, gx, gy, i, j, a, b, z + h - 1, c, 1.5);
}
function templeRuin(p: Params): LandmarkSprite {
  const s = Sv(p.style, 'side');
  return prop(128, 84, (ctx, gx, gy, f) => {
    if (s === 'side') {
      // sunset over the sea: warm light on the marble, orange glints on the water
      const W = '#ecd8b6', shore = (u: number) => 51 + 2.5 * Math.sin(u / 11);
      water(ctx, gx, gy, 0, 46, 128, 38, f, '#4a6f96');
      for (let k = 0; k < 150; k++) {
        const u = 34 + (h2(k, 21) % 90) * (0.4 + (k % 5) * 0.15), v = 55 + (h2(k, 22) % 280) / 10;
        if ((k + f) % 3 === 0) continue;
        const q = P(gx, gy, u, v);
        px(ctx, q.x, q.y, 3 + (k % 3), 0.5, k % 4 ? '#f0a868' : '#ffd9a0');
      }
      still(ctx, (ctx) => {
        floor(ctx, gx, gy, 0, 0, 128, 56, (u, v) => {
          if (v > shore(u)) return null;
          const n = h2(Math.floor(u * 2), Math.floor(v * 2), 5) % 9;
          if (v > shore(u) - 2) return n < 3 ? '#9c8a6e' : '#b5a282';
          return patch(u, v, 0.35) ? (n ? '#a9a06a' : '#8c8c50') : n ? '#d3bd94' : '#c0a87e';
        });
        for (let k = 0; k < 40; k++) { const u = (k * 3.3) % 128; const q = P(gx, gy, u, shore(u) + 0.5 + (k % 3) * 0.6); const r = 2 + (h2(k, 3) % 4); ell(ctx, q.x, q.y - 1, r, r * 0.6, '#8d7d68'); ell(ctx, q.x + 0.5, q.y - 1.5 - r * 0.15, r * 0.65, r * 0.35, '#b9a588'); }
        shadow(ctx, gx, gy, 28, 12, 46, 30, 40);
        for (let k = 0; k < 4; k++) B(ctx, gx, gy, 28 + k * 1.6, 12 + k * 1.6, k * 2, 48 - k * 3.2, 31 - k * 3.2, 2, st('#d6c5a4'));
        // the re-erected corner: five columns with their medusa frieze and one half gable
        const Z = 8, H = 54;
        for (const i of [38, 46, 54]) column(ctx, gx, gy, i, 19, Z, 5 + (i % 9), 3, shade(W, 0.94));
        for (const j of [22, 30]) column(ctx, gx, gy, 70, j, Z, H, 3.4, W, true);
        for (let i = 38; i <= 70; i += 8) column(ctx, gx, gy, i, 38, Z, H, 3.4, W, true);
        B(ctx, gx, gy, 68, 20, Z + H + 2, 4, 16, 9, st(W));
        B(ctx, gx, gy, 35.6, 36, Z + H + 2, 36.4, 4, 9, st(W));
        wallY(ctx, gx, gy, 40, 35.6, 72, Z + H + 2, Z + H + 11, (u, z) => {
          const w = z - Z - H - 2;
          if (w < 1 || (w > 3 && w < 3.6) || w > 8.2) return shade(W, w > 8.2 ? 1 : 0.62);
          const t = (u - 36) % 4 - 2;
          if (w > 3.6) return Math.hypot(t * 1.7, w - 5.9) < 1.8 ? (Math.abs(t) < 0.3 && w < 5.6 ? shade(W, 0.5) : shade(W, 0.96)) : shade(W, 0.66);
          return null;
        });
        cornice(ctx, gx, gy, 35.6, 36, 36.4, 4, Z + H + 10, W);
        cornice(ctx, gx, gy, 68, 20, 4, 16, Z + H + 10, W);
        // broken gable climbing from the front corner
        wallX(ctx, gx, gy, 72, 21, 40, Z + H + 12, Z + H + 26, (u, z) => { const top = (40 - u) * 1.15 + (vn(u * 1.2, 3, 251) - 0.5) * 2; const w = z - Z - H - 12; return u < 27 || w > top ? null : w > top - 1.5 ? shade(W, 1.1) : shade(W, Math.floor(w) % 4 === 0 ? 0.76 : 0.9); });
        for (const [i, j] of [[20, 30], [23, 43], [84, 40], [92, 32], [14, 20], [83, 24]] as const) { const q = P(gx, gy, i, j); drum(ctx, q.x, q.y, 4.5, W); }
        // the Byzantine basilica's broken walls behind
        for (const [i, j, a, h] of [[84, 6, 9, 16], [96, 5, 12, 26], [112, 8, 10, 12]] as const) { B(ctx, gx, gy, i, j, 0, a, 3, h, st('#bfa67e')); if (h > 20) archesY(ctx, gx, gy, i + 3, i + 9, j + 3, 0, 5, 17, 8, '#5c4b38'); B(ctx, gx, gy, i + 1, j, h, a * 0.4, 3, 5, st('#bfa67e')); }
        for (const [i, j, c] of [[118, 26, '#c44a78'], [6, 12, '#c44a78'], [106, 34, '#7a8a48']] as const) { const q = P(gx, gy, i, j); bush(ctx, q.x, q.y, 6, '#5d7a3c'); for (let k = 0; k < 9; k++) px(ctx, q.x - 5 + (h2(k, i) % 10), q.y - 8 + (h2(i, k) % 7), 1, 1, c); }
      });
      surf(ctx, gx, gy, 0, 128, (i) => shore(i) + 1.5, f);
      crowd(ctx, gx, gy, 20, 42, 66, 7, 12, 6, 0, 0);
      for (const [i, j] of [[40, 66], [90, 74]] as const) { const q = P(gx, gy, i, j); boat(ctx, q.x, q.y + f * 0.5, 15, '#6d4a34', ['#e9dcc0']); }
      return;
    }
    if (s === 'didyma') {
      const M = '#ddd2ba', Z = 16;
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#a59d7c');
      shadow(ctx, gx, gy, 8, 6, 106, 66, 26);
      for (let k = 0; k < 7; k++) B(ctx, gx, gy, 8 + k * 1.5, 6 + k * 1.5, k * 2.3, 106 - k * 3, 66 - k * 3, 2.3, st('#cfc4ab'));
      // the open inner court sunk behind walls of huge blocks, a little shrine in it
      const wall = (i: number, j: number, a: number, b: number, h: number) => { B(ctx, gx, gy, i, j, Z, a, b, h, st('#d3c8b0')); band(ctx, gx, gy, i, j, a, b, Z + h * 0.62, '#d3c8b0', 1); };
      const list: [number, number, () => void][] = [
        [34, 24, () => wall(34, 24, 48, 3.4, 30)],
        [34, 27, () => wall(34, 27.4, 3.4, 22, 28)],
        [52, 34, () => { lawn(ctx, gx, gy, 37.4, 27.4, 41, 20, '#b9ad8c', Z); for (let k = 0; k < 2; k++) B(ctx, gx, gy, 46 + k, 33 + k, Z + k * 1.5, 12 - k * 2, 8 - k * 2, 1.5, st('#c9bea6')); }],
        [78, 27, () => { wall(78.6, 27.4, 3.4, 22, 24); wallX(ctx, gx, gy, 82, 34, 43, Z, Z + 22, (u, z) => (Math.min(u - 34, 43 - u) < 1 || z > Z + 20 ? shade(M, 1.08) : '#5a5244')); }],
        [56, 49, () => { wall(34, 47.4, 20, 3.4, 9); wall(54, 47.4, 14, 3.4, 16); wall(68, 47.4, 14, 3.4, 7); }],
      ];
      const cols: [number, number][] = [];
      for (let i = 22; i <= 100; i += 6.5) for (const j of [16, 21, 55, 60.5]) cols.push([i, j]);
      for (let j = 28; j <= 50; j += 6) for (const i of [22, 28.5, 87, 93.5, 100]) cols.push([i, j]);
      for (const [i, j] of cols) list.push([i, j, () => {
        const q = P(gx, gy, i, j, Z);
        B(ctx, gx, gy, i - 1.7, j - 1.7, Z, 3.4, 3.4, 1, st(M, 'none'));
        if ((i === 87 || i === 93.5) && j === 21) {
          // two columns still 20 m tall, carrying their architrave
          column(ctx, gx, gy, i, j, Z + 1, 118, 4, M, true);
          if (i === 93.5) { frieze(ctx, gx, gy, 85, 19, Z + 121, 10.5, 4, 8, M, 2.4); }
          return;
        }
        if (i === 28.5 && j === 60.5) { column(ctx, gx, gy, i, j, Z + 1, 100, 4, shade(M, 0.96)); return; }
        const h = 4 + (h2(R(i * 2), R(j)) % 15);
        cyl(ctx, q.x, q.y - 1, 5, 2, M, shade(M, 1.1), 'none');
        cyl(ctx, q.x, q.y - 2.5, 4.2, h, M, shade(M, 1.12), 'none');
        for (let k = -3.5; k <= 3.5; k += 1) px(ctx, q.x + k, q.y - 2.5 - h + 2.1 * Math.sqrt(1 - (k / 4.2) ** 2), 0.5, h, shade(M, 0.72));
      }]);
      list.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
      for (const it of list) it[2]();
      // the toppled column, its drums fanned out like coins
      for (let k = 0; k < 10; k++) { const q = P(gx, gy, 62 + k * 3.6, 76 + Math.sin(k) * 0.6); ell(ctx, q.x - 1, q.y + 1, 4, 2, 'rgba(40,32,24,0.3)'); ell(ctx, q.x - 1.5, q.y - 3, 2.5, 4, shade(M, 0.74)); ell(ctx, q.x, q.y - 3, 2.5, 4, shade(M, 1.02)); ell(ctx, q.x, q.y - 3, 1, 1.5, shade(M, 0.86)); }
      // the Medusa head from the frieze: snake locks, heavy brow, drilled eyes
      const mq = P(gx, gy, 34, 77), D = shade(M, 0.42);
      B(ctx, gx, gy, 28, 74, 0, 12, 5, 3, st('#b9ae96'));
      ell(ctx, mq.x, mq.y - 13, 13, 11, shade(M, 0.72));
      for (let k = 0; k < 16; k++) { const an = Math.PI * (0.9 + (k / 15) * 1.2); const x = mq.x + Math.cos(an) * 11, y = mq.y - 13 + Math.sin(an) * 9.5; ell(ctx, x, y, 2.6, 2.2, shade(M, k > 8 ? 1.02 : 0.88)); ell(ctx, x, y + 0.5, 1, 0.8, shade(M, 0.55)); }
      ell(ctx, mq.x, mq.y - 11, 8.5, 9.5, shade(M, 0.94));
      ell(ctx, mq.x + 1.5, mq.y - 11.5, 6.5, 8, shade(M, 1.06));
      for (const sx of [-1, 1]) { px(ctx, mq.x + sx * 3.8 - 2, mq.y - 15.5, 4, 1, D); px(ctx, mq.x + sx * 3.8 - 1.5, mq.y - 14, 3, 1.5, shade(M, 1.16)); px(ctx, mq.x + sx * 3.8 - 0.5, mq.y - 14, 1, 1.5, D); }
      px(ctx, mq.x - 0.5, mq.y - 14, 1.5, 5, shade(M, 0.86)); px(ctx, mq.x - 1.5, mq.y - 9.5, 3.5, 1, shade(M, 0.7));
      px(ctx, mq.x - 2.5, mq.y - 6.5, 5.5, 1, D); px(ctx, mq.x - 2, mq.y - 5.5, 4.5, 0.5, shade(M, 1.16));
      crowd(ctx, gx, gy, 46, 72, 70, 10, 14, 3, 0, f);
      for (const [i, j] of [[4, 6], [122, 8], [120, 70]] as const) { const q = P(gx, gy, i, j); tree(ctx, q.x, q.y, 9, '#7a8a50'); }
      return;
    }
    if (s === 'agrigento') {
      const G = '#d6b07a', Z = 10, H = 42;
      const hf = (i: number, j: number) => 3.5 * (fbm(i * 0.05, j * 0.05, 255) - 0.4) * clamp((84 - j) / 12) * clamp((128 - i) / 10);
      ridge(ctx, gx, gy, 24, 448, (x) => 34 + 12 * Math.sin(x / 40) + 5 * Math.sin(x / 13), '#93965e', { kind: 'grass', haze: 0.3, rock: '#a39c6c' });
      terrain(ctx, gx, gy, 0, 0, 128, 84, hf, (i, j) => (Math.abs(j - 62 - 3 * Math.sin(i / 16)) < 3 ? '#cbb384' : patch(i, j, 0.5) ? '#929a55' : '#b5a966'), { rough: 0 });
      // the Temple of Juno's few columns behind, then the intact Concordia
      for (let k = 0; k < 2; k++) B(ctx, gx, gy, 3 + k, 4 + k, k * 2.5, 24 - k * 2, 11 - k * 2, 2.5, st(G));
      for (const i of [7, 12, 17, 22]) column(ctx, gx, gy, i, 9, 5, i === 22 ? 14 : 28, 2.8, shade(G, 0.96));
      B(ctx, gx, gy, 5.5, 7.8, 35, 13, 2.6, 4, st(G));
      shadow(ctx, gx, gy, 28, 17, 66, 36, 50);
      for (let k = 0; k < 4; k++) B(ctx, gx, gy, 28 + k * 1.5, 17 + k * 1.5, k * 2.5, 66 - k * 3, 36 - k * 3, 2.5, st('#cba670'));
      for (let i = 36; i <= 86; i += 5) column(ctx, gx, gy, i, 25, Z, H, 2.8, G);
      for (let j = 30; j <= 45; j += 5) column(ctx, gx, gy, 36, j, Z, H, 2.8, G);
      // the cella with the arches cut by its Christian builders
      B(ctx, gx, gy, 43, 30, Z, 36, 14, H - 2, st('#c69e68'));
      archesY(ctx, gx, gy, 46, 78, 44, Z, 3, 20, 5.4, '#6d5232');
      archesX(ctx, gx, gy, 79, 34.5, 41, Z, 5, 26, 8, '#5c452c');
      frieze(ctx, gx, gy, 34.4, 23.4, Z + H + 2, 53.4, 3.2, 9, G, 2.5);
      for (let j = 25; j <= 45; j += 5) column(ctx, gx, gy, 86, j, Z, H, 2.8, G);
      for (let i = 36; i <= 86; i += 5) column(ctx, gx, gy, i, 47, Z, H, 2.8, G);
      frieze(ctx, gx, gy, 34.4, 45.4, Z + H + 2, 53.4, 3.2, 9, G, 2.5);
      frieze(ctx, gx, gy, 84.6, 23.4, Z + H + 2, 3.2, 25.2, 9, G, 2.5);
      pedimentX(ctx, gx, gy, 34.6, 23, 49, Z + H + 12, 11, shade(G, 0.86));
      pedimentX(ctx, gx, gy, 88.3, 23, 49, Z + H + 12, 11, shade(G, 1.02));
      for (const [i, j, r] of [[8, 40, 8], [18, 56, 9], [104, 20, 8], [114, 48, 9], [58, 72, 8], [5, 76, 8], [120, 78, 7]] as const) { const q = P(gx, gy, i, j); almond(ctx, q.x, q.y, r); }
      for (const [i, j, r] of [[24, 44, 8], [106, 34, 10], [84, 76, 9], [34, 80, 7]] as const) { const q = P(gx, gy, i, j); tree(ctx, q.x, q.y, r, '#7d8c5a'); }
      for (const [i, j] of [[96, 56], [100, 52], [24, 28]] as const) { const q = P(gx, gy, i, j); drum(ctx, q.x, q.y, 4.5, G); }
      crowd(ctx, gx, gy, 30, 59, 66, 6, 14, 5, 0, f);
      return;
    }
    // Assos: the Temple of Athena on the acropolis, a stone village down to the harbour
    const hill = (i: number, j: number) => {
      const t = Math.max(0, 88 - (i * 0.62 + j * 0.8));
      const top = 72;
      return (t > top ? top + (t - top) * 0.1 : t) * clamp((67 - j) / 9 + 0.12) + 3 * Math.sin(i / 7) * clamp((60 - j) / 20);
    };
    water(ctx, gx, gy, 0, 60, 128, 24, f, '#2b6f92');
    terrain(ctx, gx, gy, 0, 0, 128, 66, hill, (i, j, h) => (h < 0.5 ? '' : patch(i, j, 0.45) ? '#7f9050' : '#a09a68'), { rock: '#8f887c', strata: 6, steep: 0.62, rough: 3 });
    still(ctx, (ctx) => {
      const AND = '#8b867d', hz = 71;
      for (let k = 0; k < 3; k++) B(ctx, gx, gy, 2 + k * 1.4, 2 + k * 1.4, hz - 4 + k * 2, 33 - k * 2.8, 21 - k * 2.8, 2, st('#9a958b'));
      for (const [i, j] of [[8, 7], [14, 7], [29, 7], [29, 13]] as const) column(ctx, gx, gy, i, j, hz + 2, 6 + (i % 7), 2.4, AND);
      for (let i = 8; i <= 29; i += 5.2) column(ctx, gx, gy, i, 19, hz + 2, 27, 2.6, AND);
      frieze(ctx, gx, gy, 6.4, 17.6, hz + 31, 16.6, 2.8, 5, AND, 2);
      const HS: [number, number][] = [[52, 18], [70, 14], [88, 10], [44, 36], [62, 30], [80, 26], [98, 22], [36, 50], [54, 45], [72, 41], [90, 38], [108, 34], [112, 14]];
      HS.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
      HS.forEach(([i, j], k) => {
        const z = Math.max(0, hill(i + 5, j + 5) - 2), h = 12 + (k % 3) * 2;
        shadow(ctx, gx, gy, i, j, 10, 9, h, z);
        B(ctx, gx, gy, i, j, z, 10, 9, h, st(pick(['#a59d8c', '#978f80', '#b0a692'], k)));
        archesY(ctx, gx, gy, i + 1.4, i + 4, j + 9, z, 2, 6, 4, '#4a3a2c');
        windowsY(ctx, gx, gy, i + 5, i + 9.6, j + 9, z + 5, z + h - 1, '#4a5058', 2.4, 8, k % 2 ? '#47708c' : undefined);
        windowsX(ctx, gx, gy, i + 10, j + 2, j + 8.4, z + 5, z + h - 1, '#4a5058', 2.8, 8);
        hip(ctx, gx, gy, i - 0.7, j - 0.7, z + h, 11.4, 10.4, 5, TILE_RED);
      });
      for (let k = 0; k < 34; k++) { const i = (k * 47) % 124, j = 8 + ((k * 19) % 50); if (HS.some(([a, b]) => Math.abs(i - a - 5) < 9 && Math.abs(j - b - 5) < 9) || (i < 40 && j < 28)) continue; const q = P(gx, gy, i, j, hill(i, j)); k % 3 ? tree(ctx, q.x, q.y, 5 + (k % 3), '#6f8248') : cypress(ctx, q.x, q.y, 16); }
      B(ctx, gx, gy, 60, 62, 0, 68, 5, 4, st('#9c9486'));
      B(ctx, gx, gy, 60, 67, 0, 4, 13, 4, st('#9c9486'));
      const lq = P(gx, gy, 62, 78, 4);
      cyl(ctx, lq.x, lq.y, 2.5, 9, '#e8e2d4'); cyl(ctx, lq.x, lq.y - 9, 1.5, 3, '#c0473c');
    });
    for (const [i, j, c] of [[74, 71, '#2f6f9f'], [92, 73, '#b5443a'], [110, 71, '#ece6d8'], [84, 79, '#3f8a72']] as const) { const q = P(gx, gy, i, j); boat(ctx, q.x, q.y + ((i + f) % 2) * 0.5, 12, c, ['#d9b04a']); }
    for (let k = 0; k < 5; k++) { const q = P(gx, gy, 72 + k * 10, 64, 4); umbrella(ctx, q.x, q.y, pick(['#b5443a', '#3f78a8'], k), 5); }
    crowd(ctx, gx, gy, 66, 63, 58, 4, 11, 7, 4, f);
  }, s === 'side' || s === 'assos' ? 2 : 1, 2);
}

// ---------------------------------------------------------------- Dalyan: Kaunos rock tombs over the reed channel

function dalyan(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const ROCK = '#bd9472';
    water(ctx, gx, gy, 0, 34, 128, 32, f, '#4b8276');
    lawn(ctx, gx, gy, 0, 0, 128, 40, '#7d9a4e');
    const hf = cliff((i) => 25 + 2 * Math.sin(i / 9), (i) => 122 + 18 * Math.sin(i / 16), { run: 8, ledges: 2, scree: 11, seed: 6 });
    const TOMBS = [[8, 42, 13, 34], [27, 60, 15, 38], [48, 46, 18, 42], [71, 64, 13, 32], [88, 40, 17, 38], [110, 56, 12, 30]] as const;
    terrain(ctx, gx, gy, 0, 0, 128, 40, hf, (i, j, h) => (h < 0.8 ? '' : patch(i, j, 0.7) ? '#7f8a4c' : '#a3965e'), { rock: (i, _j, z) => (vn(i * 0.1, z * 0.02, 260) > 0.63 ? '#a88e7a' : vn(i * 0.25, z * 0.015, 261) > 0.7 ? '#c97f55' : ROCK), strata: 0, rough: 3 });
    still(ctx, (ctx) => {
      // temple-fronted tombs high in the cliff: Ionic columns, dentils, pediment with acroteria, false door
      for (const [i0, z0, w, h] of TOMBS) {
        const d = faceJ(hf, i0 + w / 2, z0 + h * 0.4) + 0.8, C = i0 + w / 2, L = '#d9b592';
        wallY(ctx, gx, gy, d, i0 - 1.4, i0 + w + 1.4, z0 - 3, z0 + h + 14, (u, z) => {
          const x = Math.abs(u - C), y = z - z0;
          const gable = h + 1 + (w / 2 + 1 - x) * 0.95;
          if (y < 0) return shade(L, y < -1.5 ? 0.62 : 0.86);
          if (y > h) {
            if (y > gable + 1 || x > w / 2 + 1) return x < 0.8 && y < gable + 3 ? shade(L, 1.05) : null;
            return y > gable - 0.5 || y < h + 1.4 ? shade(L, 1.02) : y > gable - 1.6 ? shade(L, 0.62) : shade(L, 0.8);
          }
          if (y > h - 3.4) return y < h - 2 && Math.floor(u * 2) % 2 ? shade(L, 0.56) : shade(L, y < h - 2 ? 0.94 : 1);
          if (y > h - 6) return y > h - 4 ? shade(L, 0.7) : shade(L, 0.92);
          if (x > w / 2 + 0.4) return null;
          if (x > w / 2 - 1.6) return shade(L, Math.floor(y) % 5 === 0 ? 0.78 : 0.94);
          const c = w * 0.17, dx = Math.abs(x - c);
          if (dx < 0.8) return y > h - 8 ? shade(L, 1.06) : y < 1.5 ? shade(L, 1.04) : shade(L, u < C - c + 0.2 || (u > C && u < C + c + 0.2) ? 0.78 : 1);
          if (y > h - 8 && dx < 1.4) return shade(L, 0.92);
          if (x < 1.7 && y < h * 0.66) return x > 1.2 || Math.abs(y - h * 0.33) < 0.4 ? '#7a5a42' : '#2a1d15';
          return shade('#6d4f3a', y > h * 0.6 ? 0.7 : u > C ? 1 : 0.84);
        });
      }
      for (const [i, z, w] of [[20, 26, 3], [66, 30, 3], [84, 78, 2.6], [104, 28, 3], [40, 84, 2.4], [2, 24, 3]] as const) cave(ctx, gx, gy, hf, i, z, w, 7);
      for (let k = 0; k < 26; k++) { const i = (k * 37) % 126, j = 27 + (k % 5) * 2; const q = P(gx, gy, i, j, hf(i, j)); bush(ctx, q.x, q.y, 3 + (k % 3), k % 2 ? '#5f7d3a' : '#76904a'); }
    });
    const reeds = (j0: number, w: number, seed: number) => still(ctx, (ctx) => {
      for (let i = 0; i < 128; i += 0.55) for (let r = 0; r < 3; r++) {
        const n = h2(R(i * 20), r, seed);
        const q = P(gx, gy, i, j0 + r * w + (n % 5) * 0.3);
        const hh = 7 + ((n >>> 4) % 9);
        line(ctx, q.x, q.y, q.x + ((n >>> 9) % 3) - 1, q.y - hh, pick(['#6d8a38', '#86a04a', '#9caa58', '#5a7a34'], n >>> 12), 0.5);
        if (n % 5 === 0) px(ctx, q.x - 0.5, q.y - hh - 2, 1, 3, '#a5814c');
      }
    });
    reeds(35, 1.4, 1);
    for (const [i, j, c] of [[20, 46, '#b5443a'], [66, 52, '#3f78a8'], [104, 45, '#4a8a5a']] as const) {
      // flat excursion boats under striped awnings
      const q = P(gx, gy, i + f * 1.5, j);
      hull(ctx, q.x, q.y, 9, 2.2, 3, '#8b5e3c', '#b98f5c', '#e6dcc4');
      for (let k = 0; k < 4; k++) { const w = P(q.x, q.y, -6 + k * 3.4, k % 2 ? 0.8 : -0.8, 3); person(ctx, w.x, w.y + 1, pick(CLOTH, i + k), pick(SKIN, k)); }
      for (const u of [-7, 0, 6]) { const w = P(q.x, q.y, u, 1.8, 3); px(ctx, w.x, w.y - 11, 0.5, 11, '#6d4c41'); }
      B(ctx, q.x, q.y, -8, -2, 14, 15, 4, 1, { top: c, left: shade(c, 0.76), right: shade(c, 0.9), edge: false });
      for (let u = -7; u < 7; u += 2.2) { const a = P(q.x, q.y, u, -2, 15), b = P(q.x, q.y, u, 2, 15); line(ctx, a.x, a.y, b.x, b.y, '#efe8d8', 1); }
    }
    // a loggerhead turtle just under the surface
    const tq = P(gx, gy, 44, 57);
    for (const [dx, dy] of [[-5, -3], [-5, 2], [4, -3.5], [4, 2.5]]) ell(ctx, tq.x + dx, tq.y + dy + (f ? 0.5 : 0), 2, 1, '#8a8a5c');
    ell(ctx, tq.x, tq.y, 6, 3.4, '#5f4a30');
    ell(ctx, tq.x + 0.5, tq.y - 0.5, 5, 2.6, '#8a6a42');
    for (const k of [-2.5, 0, 2.5]) px(ctx, tq.x + k, tq.y - 2.5, 0.5, 4, '#5f4a30');
    ell(ctx, tq.x + 7, tq.y, 2, 1.4, '#9a9468');
    still(ctx, (ctx) => { lawn(ctx, gx, gy, 0, 66, 128, 18, '#86a254'); });
    reeds(61, 1.6, 2);
    still(ctx, (ctx) => { for (let i = 5; i < 128; i += 11) { const j = 73 + (h2(i, 1) % 8); const q = P(gx, gy, i, j); i % 3 ? tree(ctx, q.x, q.y, 7, '#4f7f3a') : cypress(ctx, q.x, q.y, 18); } });
  }, 2, 2);
}

// ---------------------------------------------------------------- Lake Tuz

function flamingo(ctx: C2, x: number, y: number, f: number) {
  px(ctx, x - 3, y, 7, 0.5, 'rgba(120,40,70,0.3)');
  px(ctx, x - 0.5, y - 7, 0.5, 7, '#c8607c');
  if (h2(R(x), 3) % 2) px(ctx, x + 1, y - 7, 0.5, 7, '#c8607c');
  else { px(ctx, x + 1, y - 7, 0.5, 3, '#c8607c'); px(ctx, x - 0.5, y - 4, 1.5, 0.5, '#c8607c'); }
  ell(ctx, x, y - 8.5, 3, 1.75, '#efa3b6');
  px(ctx, x - 3, y - 8.5, 3, 1, '#d6708c');
  px(ctx, x - 1, y - 10, 3, 0.5, '#fad3dc');
  const down = (f + R(x)) % 3 === 0;
  if (down) { line(ctx, x + 2.5, y - 9, x + 4.5, y - 7, '#efa3b6', 1); line(ctx, x + 4.5, y - 7, x + 4.5, y - 2, '#efa3b6', 1); px(ctx, x + 4, y - 1.5, 1, 1, '#2d2a2c'); }
  else { line(ctx, x + 2.5, y - 9, x + 4, y - 11, '#efa3b6', 1); line(ctx, x + 4, y - 11, x + 3, y - 14, '#efa3b6', 1); px(ctx, x + 3, y - 15, 2, 1.5, '#f6bccb'); px(ctx, x + 5, y - 14.5, 1, 1.5, '#2d2a2c'); }
}
function saltLake(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    ridge(ctx, gx, gy, 24, 448, (x) => 30 + 10 * Math.sin(x / 33) + 6 * Math.sin(x / 15), '#b3a27c', { kind: 'grass', haze: 0.45, rock: '#a3937a' });
    const POOLS = [[42, 42, 17, 10], [96, 58, 14, 8], [20, 70, 11, 7], [102, 26, 11, 6]] as const;
    const wet = (u: number, v: number) => { let d = 9; for (const [i, j, a, b] of POOLS) d = Math.min(d, Math.hypot((u - i) / a, (v - j) / b)); return d + (vn(u * 0.14, v * 0.14, 262) - 0.5) * 0.5; };
    // polygons of dried salt, each with a raised and glittering rim
    floor(ctx, gx, gy, 0, 0, 128, 84, (u, v) => {
      const w = wet(u, v);
      if (w < 1) return '#dc8fa4';
      let a = 9, b = 9;
      const X = Math.floor(u / 5), Y = Math.floor(v / 5);
      for (let p2 = X - 1; p2 <= X + 1; p2++) for (let q = Y - 1; q <= Y + 1; q++) {
        const n = h2(p2, q, 263);
        const d = Math.hypot(u / 5 - p2 - 0.15 - (n % 70) / 100, v / 5 - q - 0.15 - ((n >>> 8) % 70) / 100);
        if (d < a) { b = a; a = d; } else if (d < b) b = d;
      }
      const base = w < 1.35 ? '#f0d3d8' : patch(u, v, 0.3) ? '#e9e6de' : '#f3f1eb';
      const n = h2(Math.floor(u * 2), Math.floor(v * 2), 5) % 13;
      return b - a < 0.055 ? shade(base, 0.86) : b - a < 0.12 ? '#fdfdfb' : n === 0 ? shade(base, 0.95) : base;
    });
    // pink brine pools with flamingos mirrored in them
    water(ctx, gx, gy, 0, 0, 128, 84, f, '#dd92a6', 0, (u, v) => wet(u, v) < 0.93, 0.7);
    for (let k = 0; k < 24; k++) {
      const c = k < 14 ? P(gx, gy, 32 + (h2(k, 1) % 20), 37 + (h2(k, 2) % 10)) : P(gx, gy, 88 + (h2(k, 1) % 16), 54 + (h2(k, 2) % 7));
      px(ctx, c.x - 2, c.y + 5, 4, 2, 'rgba(255,220,228,0.4)');
      flamingo(ctx, c.x, c.y, f + k);
    }
    still(ctx, (ctx) => {
      // salt heaps, a conveyor and a truck at the works
      for (let k = 0; k < 5; k++) {
        const i = 9 + k * 13, H = 22 + (k % 3) * 4;
        terrain(ctx, gx, gy, i - 8, 0, 16, 17, (u, v) => { const d = Math.hypot(u - i, v - 8.5) / 8 + (vn(u * 0.5, v * 0.5, 264 + k) - 0.5) * 0.16; return d < 1 ? H * Math.pow(1 - d, 0.9) : 0; }, (_u, _v, h) => (h < 0.6 ? '' : '#f4f3ee'), { rock: '#eeece6', strata: 0, steep: 9, rough: 1 });
      }
      const a = P(gx, gy, 76, 14, 2), b = P(gx, gy, 62, 9, 27);
      line(ctx, a.x, a.y, b.x, b.y, '#4a535b', 2);
      line(ctx, a.x, a.y - 1.5, b.x, b.y - 1.5, '#d9a23a', 0.5);
      for (const t of [0.3, 0.7]) { const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t; line(ctx, x, y, x - 2, y + 26 * t, '#4a535b', 0.5); line(ctx, x, y, x + 3, y + 26 * t, '#4a535b', 0.5); }
      const T = '#c4622c';
      for (const i of [84, 88, 96]) { const w = P(gx, gy, i, 13, 1.5); ell(ctx, w.x, w.y, 2, 2, '#25282b'); ell(ctx, w.x, w.y, 0.8, 0.8, '#9aa0a4'); }
      B(ctx, gx, gy, 82, 8, 2.5, 11, 5, 6, st(T, 'none'));
      for (let u = 83; u < 93; u += 2) faceY(ctx, gx, gy, u, 13, 3, 0.5, 5, shade(T, 0.6));
      for (let u = 0; u < 10; u += 0.5) for (let v = 0; v < 4; v += 0.5) { const q = P(gx, gy, 82.5 + u, 8.5 + v, 8.5 + 3 * Math.sin((u / 10) * 3.14) * Math.sin((v / 4) * 3.14)); px(ctx, q.x - 1, q.y - 0.5, 2, 1, v < 2 ? '#ffffff' : '#e6e4de'); }
      B(ctx, gx, gy, 94, 8.2, 2.5, 4, 4.6, 7.5, st('#e8e4da', 'none'));
      faceX(ctx, gx, gy, 98, 8.8, 6, 3.4, 3, '#4a6274');
      faceY(ctx, gx, gy, 95, 12.8, 6, 2, 3, '#3c5060');
    });
    crowd(ctx, gx, gy, 54, 66, 34, 12, 14, 5, 0, f);
  }, 2, 2);
}

// ---------------------------------------------------------------- museums: British Museum, Prado

function museum(p: Params): LandmarkSprite {
  const s = Sv(p.style, 'british');
  return prop(128, 84, (ctx, gx, gy, f) => {
    if (s === 'prado') {
      const BR = '#b06a4e', SN = '#e0d5c0', GL = '#46525e';
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#c9bda2');
      shadow(ctx, gx, gy, 4, 8, 120, 26, 34);
      // end pavilions and the long wings: brick panels between granite, a gallery of columns above
      const wing = (i: number, a: number, j: number, b: number, H: number) => {
        B(ctx, gx, gy, i, j, 0, a, b, 5, st(SN));
        B(ctx, gx, gy, i, j, 5, a, b, H - 5, st(BR, 'brick'));
      };
      wing(16, 96, 11, 22, 32);
      wallY(ctx, gx, gy, 33, 16, 112, 5, 32, (u, z) => {
        const t = ((u - 16) % 5) - 2.5, x = Math.abs(t);
        if (z < 20) {
          if (inArch(t + 9, z, 9, 1.2, 6, 14)) return x > 0.9 || Math.abs(z - 11) < 0.4 ? shade(SN, 0.7) : t > 0.5 ? shade(GL, 0.7) : GL;
          return inArch(t + 9, z, 9, 1.8, 5, 14) || z > 19 ? shade(SN, 0.84) : null;
        }
        if (z > 30.5) return shade(SN, 0.86);
        if (x > 1.9) return t < 0 ? shade(SN, 0.98) : shade(SN, 0.72);
        return z > 28.5 ? shade(SN, 0.7) : x < 0.9 && z < 27 ? '#3a4048' : '#5a5048';
      });
      cornice(ctx, gx, gy, 16, 11, 96, 22, 31, SN, 2);
      hip(ctx, gx, gy, 15.5, 10.5, 33, 97, 23, 9, '#83858a');
      for (const i of [3, 111]) {
        wing(i, 14, 9, 27, 36);
        for (const z of [6, 21]) { windowsY(ctx, gx, gy, i + 2, i + 13, 36, z, z + 12, GL, 4.2, 20, undefined, 2, 10); if (i > 50) windowsX(ctx, gx, gy, i + 14, 12, 34, z, z + 12, GL, 5, 20, undefined, 2, 10); }
        for (const u of [0, 12.6]) faceY(ctx, gx, gy, i + u, 36, 0, 1.4, 35, shade(SN, 0.88));
        faceX(ctx, gx, gy, i + 14, 34.6, 0, 1.4, 35, SN);
        cornice(ctx, gx, gy, i, 9, 14, 27, 35, SN, 2);
        hip(ctx, gx, gy, i - 0.5, 8.5, 37, 15, 28, 9, '#83858a');
      }
      // the Velázquez portico: six giant Tuscan columns under a square attic with its relief
      B(ctx, gx, gy, 50, 33, 0, 28, 9, 3, st('#cfc4ae'));
      B(ctx, gx, gy, 51, 33, 3, 26, 2, 33, st(shade(BR, 0.7), 'brick'));
      for (const i of [52.5, 57, 61.5, 66, 70.5, 75]) column(ctx, gx, gy, i, 40, 3, 29, 2.2, SN);
      B(ctx, gx, gy, 50, 33, 34, 28, 8.6, 5, st(SN));
      cornice(ctx, gx, gy, 50, 33, 28, 8.6, 38, SN, 1.5);
      B(ctx, gx, gy, 52, 33, 39.5, 24, 7, 12, st(SN));
      wallY(ctx, gx, gy, 40, 53.5, 74.5, 41, 50, (u, z) => { const e = Math.min(u - 53.5, 74.5 - u, z - 41, 50 - z); if (e < 0.6) return shade(SN, 0.6); const n = h2(Math.floor(u * 1.3), 4) % 6; return z - 41.6 < 3 + n ? shade(SN, (Math.floor(u * 2) % 3) * 0.1 + 0.72) : shade(SN, 0.66); });
      cornice(ctx, gx, gy, 52, 33, 24, 7, 50.5, SN, 1.5);
      // Velázquez seated with palette and brush
      B(ctx, gx, gy, 61.5, 53, 0, 6, 6, 3, st('#b8b0a0'));
      B(ctx, gx, gy, 62.3, 53.8, 3, 4.4, 4.4, 9, st('#cbc2b0'));
      const vq = P(gx, gy, 64.5, 56, 12), Z2 = '#4f5a4a';
      px(ctx, vq.x - 3, vq.y - 4, 6, 4, shade(Z2, 0.8)); px(ctx, vq.x - 2, vq.y - 10, 4, 6.5, Z2); px(ctx, vq.x + 1, vq.y - 10, 1, 6, shade(Z2, 1.3));
      px(ctx, vq.x - 1, vq.y - 13, 2, 2.5, shade(Z2, 1.15)); line(ctx, vq.x + 2, vq.y - 8, vq.x + 6, vq.y - 10, Z2, 1); ell(ctx, vq.x - 4, vq.y - 6, 2, 1.5, shade(Z2, 1.2));
      for (let k = 0; k < 28; k++) { const q = P(gx, gy, 22 + k * 3, 64 + (k % 2)); person(ctx, q.x, q.y, pick(CLOTH, h2(k, 5)), pick(SKIN, k)); }
      for (const [i, j] of [[8, 50], [28, 48], [16, 76], [104, 48], [120, 56], [98, 78], [60, 80]] as const) { const q = P(gx, gy, i, j); plane(ctx, q.x, q.y, 12); }
      for (const [i, j] of [[40, 48], [90, 47]] as const) { const q = P(gx, gy, i, j); lamp(ctx, q.x, q.y, 20); }
      return;
    }
    // British Museum: Greek-revival colonnade between projecting wings, the Great Court's glass roof
    const PS = '#d6cdb8';
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#c5bdac');
      for (const [i, a] of [[4, 40], [84, 40]] as const) lawn(ctx, gx, gy, i, 58, a, 16, '#7a9c56');
      shadow(ctx, gx, gy, 8, 4, 112, 46, 40);
      B(ctx, gx, gy, 8, 4, 0, 112, 31, 40, st(PS));
      windowsX(ctx, gx, gy, 120, 7, 33, 6, 36, '#4a5560', 5, 15, undefined, 1.8, 9);
      // the glass roof (triangulated lattice) and the round Reading Room
      for (let i = 22; i < 106; i += 0.5) for (let j = 7; j < 31; j += 0.5) {
        const su = Math.sin((Math.PI * (j - 7)) / 24), sv = Math.sin((Math.PI * (i - 22)) / 84);
        const z = 40 + 8 * Math.sqrt(su * sv);
        const grid = Math.abs((i - j * 1.5 + 200) % 3.5) < 0.5 || Math.abs((i + j * 1.5) % 3.5) < 0.5;
        const q = P(gx, gy, i, j, z);
        px(ctx, q.x - 1, q.y - 0.5, 1.5, 1, grid ? '#dfe9ec' : j > 24 ? '#7fa3b2' : (h2(Math.floor(i / 2), Math.floor(j / 2)) % 7 === 0 ? '#c9e0e8' : '#96b9c6'));
      }
      drum3(ctx, gx, gy, 64, 18, 44, 7, 9, '#ddd5c2', pierced(20, 2, 7, '#ddd5c2', '#5a6670'));
      dome3(ctx, gx, gy, 64, 18, 53, 7.3, 8, '#9aa6a8', { ribs: 20 });
      cornice(ctx, gx, gy, 8, 4, 112, 31, 38, PS, 2);
      // recessed back wall, then the columns: wings first at the far side
      wallY(ctx, gx, gy, 35, 22, 106, 0, 36, (u, z) => (z < 33 && Math.abs(((u - 22) % 5.6) - 2.8) < 1.2 && z > 5 && z % 17 < 12 ? '#565c62' : shade(PS, 0.62)));
      const ion = (i: number, j: number) => column(ctx, gx, gy, i, j, 3, 29, 1.9, PS, true);
      B(ctx, gx, gy, 8, 35, 0, 14, 15, 3, st(PS));
      B(ctx, gx, gy, 9.5, 35, 3, 11, 12, 32, st(shade(PS, 0.92)));
      windowsX(ctx, gx, gy, 20.5, 38, 46, 8, 30, '#565c62', 4.6, 30, undefined, 1.8, 12);
      for (let j = 37; j <= 48; j += 3.7) ion(21, j);
      for (let i = 9.5; i <= 21; i += 3.8) ion(i, 48.5);
      frieze(ctx, gx, gy, 8, 35, 34, 14, 15, 7, PS, 99);
      B(ctx, gx, gy, 22, 35, 0, 84, 4, 3, st(PS));
      for (let i = 24; i <= 105; i += 3.7) if (i < 47 || i > 81) ion(i, 37.5);
      frieze(ctx, gx, gy, 22, 35, 34, 84, 4, 7, PS, 99);
      // the portico: eight columns abreast, Westmacott's figures in the pediment
      for (let k = 0; k < 5; k++) B(ctx, gx, gy, 45 - k * 0.2, 39, 0, 38 + k * 0.4, 12 - k * 1.2, 3 - (4 - k) * 0.6, st('#cbc2ae', 'none'));
      for (let i = 48.5; i <= 80; i += 4.4) ion(i, 40.5);
      for (let i = 48.5; i <= 80; i += 4.4) ion(i, 45.5);
      frieze(ctx, gx, gy, 46.4, 38, 34, 35.4, 9, 7, PS, 99);
      roofY(ctx, gx, gy, 46, 38, 42, 36.2, 9.4, 14, '#8f958f', shade(PS, 0.7));
      pedimentY(ctx, gx, gy, 46.4, 81.8, 47.5, 42, 14, PS);
      // the right-hand wing
      B(ctx, gx, gy, 106, 35, 0, 14, 15, 3, st(PS));
      B(ctx, gx, gy, 107.5, 35, 3, 11, 12, 32, st(shade(PS, 0.92)));
      for (let i = 107.5; i <= 119; i += 3.8) ion(i, 48.5);
      for (let j = 37; j <= 48.6; j += 3.8) ion(119, j);
      frieze(ctx, gx, gy, 106, 35, 34, 14, 15, 7, PS, 99);
      // the Rosetta Stone on a plinth in the forecourt
      B(ctx, gx, gy, 24, 58, 0, 9, 5, 4, st('#b8b0a0'));
      B(ctx, gx, gy, 25, 60, 4, 7, 1.6, 17, st('#45423f', 'none'));
      wallY(ctx, gx, gy, 61.6, 25, 32, 4, 21, (u, z) => ((u < 26.4 && z > 18) || (u > 30.2 && z > 17 + (32 - u)) ? shade('#b8b0a0', 0.9) : z % 1.5 < 0.5 && h2(Math.floor(u * 2), Math.floor(z)) % 4 ? (z > 15 ? '#8f8a82' : '#7a756e') : null));
      for (let i = 0; i < 128; i += 1.2) { if (Math.abs(i - 64) < 8) continue; const q = P(gx, gy, i, 82); px(ctx, q.x, q.y - 8, 0.5, 8, '#262b30'); px(ctx, q.x, q.y - 9, 0.5, 1, '#c79f3c'); }
      for (const z of [2, 6.5]) for (const [a, b] of [[0, 56], [72, 56]]) faceY(ctx, gx, gy, a, 82, z, b, 0.5, '#262b30');
      for (const i of [55, 71.5]) { B(ctx, gx, gy, i, 80.5, 0, 2, 2.4, 11, st('#a8a294')); }
    });
    crowd(ctx, gx, gy, 34, 52, 60, 28, 34, 12, 0, f);
  }, s === 'prado' ? 1 : 2, 2);
}

// ---------------------------------------------------------------- Piccadilly Circus

function doubleDecker(ctx: C2, gx: number, gy: number, i: number, j: number, alongI = true) {
  const C0 = '#c02a30', GL = '#33424f';
  const a = alongI ? 23 : 6.4, b = alongI ? 6.4 : 23;
  shadow(ctx, gx, gy, i, j, a, b, 12);
  B(ctx, gx, gy, i, j, 1.5, a, b, 19, { top: shade(C0, 1.05), left: shade(C0, 0.8), right: shade(C0, 1.02), edge: false });
  B(ctx, gx, gy, i + 0.5, j + 0.5, 20.5, a - 1, b - 1, 1, { top: shade(C0, 1.2), left: shade(C0, 0.9), right: shade(C0, 1.1), edge: false });
  for (const z of [6.5, 14]) { faceY(ctx, gx, gy, i + 0.6, j + b, z, a - 1.2, 4, GL); faceX(ctx, gx, gy, i + a, j + 0.6, z, b - 1.2, 4, shade(GL, 1.25)); }
  const s = (u: number) => (alongI ? P(gx, gy, i + u, j + b) : P(gx, gy, i + a, j + u));
  for (let u = 2.6; u < 22; u += 2.6) for (const z of [6.5, 14]) { const q = s(u); px(ctx, q.x, q.y - z - 4, 0.5, 4, C0); }
  if (alongI) { faceY(ctx, gx, gy, i + 3, j + b, 11.2, 16, 2, '#e9e2d0'); faceX(ctx, gx, gy, i + a, j + 1.4, 18.5, 3.6, 1.5, '#e8c34a'); } else { faceX(ctx, gx, gy, i + a, j + 3, 11.2, 16, 2, '#f0e9d8'); faceY(ctx, gx, gy, i + 1.4, j + b, 18.5, 3.6, 1.5, '#e8c34a'); }
  for (const u of [4, 18]) { const q = s(u); ell(ctx, q.x, q.y - 1.5, 2.5, 2.5, '#1d1f22'); ell(ctx, q.x, q.y - 1.5, 1, 1, '#9aa0a4'); }
}
/** Black cab. */
function cab(ctx: C2, gx: number, gy: number, i: number, j: number) {
  shadow(ctx, gx, gy, i, j, 9, 4.4, 5);
  const K = { top: '#34383d', left: '#1b1e21', right: '#2a2e33', edge: false };
  B(ctx, gx, gy, i, j, 1, 9, 4.4, 4, K);
  B(ctx, gx, gy, i + 1.2, j + 0.3, 5, 5.4, 3.8, 3.5, K);
  faceY(ctx, gx, gy, i + 1.7, j + 4.1, 5.5, 4.4, 2.5, '#6f8a9a');
  faceX(ctx, gx, gy, i + 6.6, j + 0.7, 5.5, 3, 2.5, '#8fa9b6');
  const q = P(gx, gy, i + 6, j + 2, 8.5); px(ctx, q.x - 1.5, q.y - 1.5, 3, 1.5, '#f0b53a');
  for (const u of [1.8, 7]) { const w = P(gx, gy, i + u, j + 4.4); ell(ctx, w.x, w.y - 1, 1.5, 1.5, '#0f1012'); ell(ctx, w.x, w.y - 1, 0.5, 0.5, '#a5abb0'); }
  const h = P(gx, gy, i + 9, j + 3.6, 3); px(ctx, h.x - 1, h.y - 1, 1, 1, '#fff2c0');
}
/** One LED advert: gradient ground with a big simple motif. */
function advert(k: number, u: number, v: number): string {
  const n = k % 6;
  const g = (a: string, t: number) => shade(a, 0.75 + 0.5 * t);
  if (n === 0) return Math.hypot(u - 0.5, (v - 0.5) * 1.2) < 0.32 ? (Math.abs(v - 0.5 - 0.09 * Math.sin(u * 9)) < 0.07 ? '#ffffff' : '#7a0f1c') : g('#d0202c', v);
  if (n === 1) return Math.abs(u - 0.5) < 0.12 + 0.1 * Math.max(0, 0.6 - v) && v < 0.86 ? (v > 0.7 ? '#e9e6da' : v > 0.3 && v < 0.5 ? '#f1c232' : '#8a3f1c') : g('#2352a0', 1 - v);
  if (n === 2) return v < 0.35 + 0.25 * Math.sin(u * 6 + 1) ? '#173a2c' : (u - 0.7) ** 2 + (v - 0.75) ** 2 < 0.012 ? '#fff6c8' : g('#35a07a', v);
  if (n === 3) return Math.floor((u + v) * 5) % 2 ? '#f0a02c' : '#2a2c30';
  if (n === 4) return Math.hypot(u - 0.42, v - 0.62) < 0.17 ? '#e8b594' : v < 0.45 - Math.abs(u - 0.42) * 0.7 ? '#f3f0ea' : g('#8a4aa4', u);
  return Math.abs(v - 0.5) < 0.12 && u > 0.12 && u < 0.88 ? (Math.floor(u * 22) % 3 ? '#ffffff' : '#0f7ab0') : g('#1f9ccf', v);
}
function piccadilly(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const CR = '#d3c7ae';
    // Regency fronts: rusticated shops, tall windows, a balustrade, mansard with dormers
    const block = (ctx: C2, i: number, j: number, a: number, b: number, h: number) => {
      B(ctx, gx, gy, i, j, 0, a, b, h, st(CR));
      archesY(ctx, gx, gy, i + 1.5, i + a - 0.5, j + b, 0, 3.6, 11, 5, '#3f4850');
      archesX(ctx, gx, gy, i + a, j + 1.5, j + b - 0.5, 0, 3.6, 11, 5, '#4a545c');
      for (let z = 16; z < h - 6; z += 12) { windowsY(ctx, gx, gy, i + 2, i + a - 1, j + b, z, z + 9, '#4a5866', 3.6, 20, undefined, 1.7, 7.5); windowsX(ctx, gx, gy, i + a, j + 2, j + b - 1, z, z + 9, '#4a5866', 3.6, 20, undefined, 1.7, 7.5); }
      cornice(ctx, gx, gy, i, j, a, b, 13, CR, 1.5);
      cornice(ctx, gx, gy, i, j, a, b, h - 1.5, CR, 2);
      hip(ctx, gx, gy, i + 1, j + 1, h + 0.5, a - 2, b - 2, 12, SLATE);
      for (let u = 4; u < a - 4; u += 7.2) { B(ctx, gx, gy, i + u, j + b - 4.5, h + 1, 2.6, 3, 5, st('#e0d6c2', 'none')); windowsY(ctx, gx, gy, i + u + 0.7, i + u + 2.6, j + b - 1.5, h + 2, h + 6, '#3d4a58', 3, 9); hip(ctx, gx, gy, i + u - 0.3, j + b - 4.8, h + 6, 3.2, 3.6, 2, SLATE); }
      for (let v = 4; v < b - 4; v += 7.2) { B(ctx, gx, gy, i + a - 4.5, j + v, h + 1, 3, 2.6, 5, st('#e0d6c2', 'none')); windowsX(ctx, gx, gy, i + a - 1.5, j + v + 0.7, j + v + 2.6, h + 2, h + 6, '#46566a', 3, 9); }
      for (const u of [0.2, 0.75]) chimney(ctx, gx, gy, i + a * u, j + b / 2 - 1, h + 8, 8, '#a5694c');
    };
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#5d6063');
      floor(ctx, gx, gy, 0, 0, 128, 84, (u, v) => {
        const d = Math.hypot(u - 81, (v - 46) * 1.1);
        const pave = d < 17 || (u < 82 && v < 31) || (u < 32 && v < 68) || (u > 96 && v < 6);
        const kerb = Math.abs(d - 17) < 0.6 || (Math.abs(v - 31) < 0.5 && u < 82 && u > 32) || (Math.abs(u - 32) < 0.5 && v > 31 && v < 68);
        if (kerb) return '#d8d3c8';
        if (pave) return u % 3 < 0.26 || v % 3 < 0.3 ? '#968f82' : h2(Math.floor(u / 3), Math.floor(v / 3)) % 4 ? '#b3ab9c' : '#a8a092';
        if ((Math.abs(v - 72) < 0.4 && u % 8 < 4) || Math.abs(v - 82.4) < 0.3 || Math.abs(v - 81.4) < 0.3) return '#dcdad2';
        if (u > 44 && u < 58 && v > 31.5 && v < 40 && Math.floor(u / 1.5) % 2) return '#e3e1da';
        return null;
      });
      block(ctx, 0, 0, 80, 25, 56);
      B(ctx, gx, gy, 98, 0, 0, 30, 5, 50, st(CR));
      windowsY(ctx, gx, gy, 100, 127, 5, 8, 48, '#4a5866', 3.6, 12, undefined, 1.7, 7.5);
      block(ctx, 0, 25, 26, 41, 54);
      // the lamp-black frame of the giant screens, wrapped round the inner corner
      B(ctx, gx, gy, 26, 25, 13, 45, 1, 34, st('#202327', 'none'));
      B(ctx, gx, gy, 26, 26, 13, 1, 36, 34, st('#202327', 'none'));
    });
    const wide = [[27.5, 14, 0], [42, 14, 1], [56.5, 13.5, 2]] as const;
    wallY(ctx, gx, gy, 26, 27, 70.5, 15, 46, (u, z) => {
      if (z > 30 && z < 31) return null;
      for (const [i, w, n] of wide) if (u >= i && u < i + w) return advert(n + (z > 30 ? 0 : 3) + f, (u - i) / w, (z > 30 ? z - 31 : z - 15) / 15);
      return null;
    });
    wallX(ctx, gx, gy, 27, 27.5, 61, 15, 46, (u, z) => { const k = Math.floor((u - 27.5) / 11.4), t = (u - 27.5 - k * 11.4) / 11; return t > 1 ? null : advert(k + 4 + f, t, (z - 15) / 31); });
    still(ctx, (ctx) => {
      signY(ctx, gx, gy, 31, 26.2, 5, 36, 7, '#1f2a4a', 'PICCADILLY CIRCUS', '#f1ede2');
      // the Underground stair
      B(ctx, gx, gy, 62, 60, 0, 11, 5, 1, st('#4a4e52', 'none'));
      for (const v of [60, 65]) for (let u = 0; u < 11; u += 1) { const q = P(gx, gy, 62 + u, v, 1); px(ctx, q.x, q.y - 5, 0.5, 5, '#22262a'); }
      const uq = P(gx, gy, 62, 65); px(ctx, uq.x - 0.5, uq.y - 18, 1, 18, '#22262a'); ell(ctx, uq.x, uq.y - 20, 4.5, 4.5, '#c8313a'); ell(ctx, uq.x, uq.y - 20, 2.8, 2.8, '#f1ede2'); px(ctx, uq.x - 5.5, uq.y - 21, 11, 2.5, '#24407c');
      // the Shaftesbury fountain: stepped basin, bronze tiers, and winged Anteros on one foot
      const e = P(gx, gy, 81, 46), BZ = '#6f7a5c';
      for (let k = 0; k < 4; k++) cyl(ctx, e.x, e.y - k * 1.8, 23 - k * 2.5, 2, '#b0a999', undefined, 'none');
      cyl(ctx, e.x, e.y - 7, 11, 5, BZ, shade(BZ, 0.7));
      for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283 + 0.4; if (Math.sin(a) > -0.2) { px(ctx, e.x + Math.cos(a) * 11 - 1, e.y - 12 + Math.sin(a) * 5.5, 2, 4, shade(BZ, 1.25)); } }
      cyl(ctx, e.x, e.y - 12, 5, 8, BZ);
      cyl(ctx, e.x, e.y - 19, 8, 2, shade(BZ, 1.1), '#5f8a94', 'none');
      cyl(ctx, e.x, e.y - 21, 3, 7, BZ);
      cyl(ctx, e.x, e.y - 27, 4.5, 1.5, shade(BZ, 1.1), '#5f8a94', 'none');
      cyl(ctx, e.x, e.y - 28.5, 1.5, 5, BZ);
      const t = e.y - 33, AL = '#c3cacc';
      line(ctx, e.x, t, e.x + 1, t - 6, shade(AL, 0.85), 1); line(ctx, e.x + 1, t - 5, e.x - 4, t - 3, shade(AL, 0.75), 1);
      px(ctx, e.x, t - 11, 2, 5, AL); px(ctx, e.x + 1.5, t - 11, 0.5, 5, '#eef2f2');
      ell(ctx, e.x + 1.5, t - 12.5, 1.2, 1.4, '#e3e8e8');
      poly(ctx, [[e.x, t - 10], [e.x - 8, t - 16], [e.x - 5, t - 9], [e.x - 1, t - 7.5]], shade(AL, 0.86));
      poly(ctx, [[e.x + 1, t - 10], [e.x + 4, t - 19], [e.x + 6, t - 13]], '#e9eeee');
      line(ctx, e.x + 2, t - 10, e.x + 8, t - 9, AL, 1);
      for (let k = -5; k <= 5; k += 0.5) px(ctx, e.x + 9 - (k * k) / 14, t - 9 + k, 0.5, 0.5, '#8a9498');
    });
    const e = P(gx, gy, 81, 46);
    for (let k = 0; k < 10; k++) px(ctx, e.x - 7 + k * 1.5, e.y - 17 + ((k * 3 + f * 2) % 5), 0.5, 2, '#cfe6ee');
    for (let k = 0; k < 13; k++) { const a = 0.1 + (k / 13) * 3; const x = e.x + Math.cos(a) * 21, y = e.y - 1 + Math.sin(a) * 10; person(ctx, x, y, pick(CLOTH, k), pick(SKIN, k)); }
    crowd(ctx, gx, gy, 34, 27, 44, 4, 16, 9, 0, f);
    crowd(ctx, gx, gy, 68, 36, 26, 5, 6, 3, 0, f);
    doubleDecker(ctx, gx, gy, 106, 12 + f * 2, false);
    doubleDecker(ctx, gx, gy, 24 + f * 3, 74);
    cab(ctx, gx, gy, 84 - f * 2, 75);
  }, 3, 1);
}

// ---------------------------------------------------------------- Radcliffe Camera, Oxford

/** Gothic pinnacle: a little square shaft and a crocketed spirelet. */
function pinnacle(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, h: number, c: string, w = 1.2) {
  B(ctx, gx, gy, i - w / 2, j - w / 2, z, w, w, h * 0.4, st(c, 'none'));
  const q = P(gx, gy, i, j, z + h * 0.4);
  for (let y = 0; y < h * 0.6; y += FINE) {
    const t = y / (h * 0.6), r = w * 1.7 * (1 - t) + (Math.floor(y) % 3 === 0 ? 0.6 : 0);
    px(ctx, q.x - r, q.y - y, r, FINE, shade(c, 0.8));
    px(ctx, q.x, q.y - y, r, FINE, shade(c, 1.05));
  }
  px(ctx, q.x - 0.5, q.y - h * 0.6 - 1, 1, 1, shade(c, 1.1));
}
function radcliffe(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const CW = '#d9c193';
    still(ctx, (ctx) => {
      cobbles(ctx, gx, gy, 0, 0, 128, 84, '#a0988a', 1.4);
      // college ranges with battlements and pinnacles; All Souls' twin towers
      const range = (i: number, j: number, a: number, b: number, h: number) => {
        B(ctx, gx, gy, i, j, 0, a, b, h, st(CW));
        for (let z = 6; z < h - 8; z += 12) {
          windowsY(ctx, gx, gy, i + 2, i + a - 1, j + b, z, z + 8, '#4c535c', 4.6, 20, undefined, 2.4, 6.5);
          windowsX(ctx, gx, gy, i + a, j + 2, j + b - 1, z, z + 8, '#4c535c', 4.6, 20, undefined, 2.4, 6.5);
          band(ctx, gx, gy, i, j, a, b, z + 9.5, CW);
        }
        battlements(ctx, gx, gy, i, j, a, b, h, CW, 2.5, 2.4);
      };
      for (const ti of [99, 112]) {
        B(ctx, gx, gy, ti, 2, 0, 8, 8, 62, st(CW));
        archesY(ctx, gx, gy, ti + 1.4, ti + 7, 10, 40, 2, 16, 3, '#4c535c');
        archesX(ctx, gx, gy, ti + 8, 3.4, 9, 40, 2, 16, 3, '#4c535c');
        for (const z of [36, 60]) cornice(ctx, gx, gy, ti, 2, 8, 8, z, CW, 1);
        B(ctx, gx, gy, ti + 1, 3, 62, 6, 6, 14, st(CW));
        archesY(ctx, gx, gy, ti + 1.8, ti + 6.6, 9, 63, 1.6, 9, 2.2, '#4c535c');
        archesX(ctx, gx, gy, ti + 7, 3.8, 8.6, 63, 1.6, 9, 2.2, '#4c535c');
        for (const [u, v] of [[0.5, 0.5], [7.5, 0.5], [0.5, 7.5], [7.5, 7.5]]) pinnacle(ctx, gx, gy, ti + u, 2 + v, 61, 26, CW, 1.4);
        for (const [u, v] of [[1.5, 1.5], [6.5, 1.5], [1.5, 6.5], [6.5, 6.5]]) pinnacle(ctx, gx, gy, ti + u, 2 + v, 76, 16, CW, 1);
      }
      range(0, 0, 90, 10, 40);
      for (let i = 3; i < 90; i += 9.2) { B(ctx, gx, gy, i - 0.8, 10, 0, 1.6, 1.6, 36, st(CW)); pinnacle(ctx, gx, gy, i, 10.6, 40, 12, CW); }
      range(0, 10, 11, 58, 38);
      for (let j = 14; j < 68; j += 9.2) pinnacle(ctx, gx, gy, 10.6, j, 38, 12, CW);
      range(92, 11, 36, 8, 30);
      // lawn ring and railings
      const c = P(gx, gy, 62, 44);
      ell(ctx, c.x, c.y + 0.5, 74, 37, '#8f8878');
      floor(ctx, gx, gy, 32, 14, 60, 60, (u, v) => (Math.hypot(u - 62, v - 44) < 25.4 ? shade('#6c9a4a', (Math.floor((u + v) / 3) % 2 ? 1.04 : 0.95) * (h2(Math.floor(u * 2), Math.floor(v * 2), 4) % 7 ? 1 : 0.92)) : null));
      const rail = (front: boolean) => { for (let k = 0; k < 190; k++) { const a = (k / 190) * 6.283; if (Math.sin(a) > 0 !== front) continue; const x = c.x + Math.cos(a) * 72, y = c.y + Math.sin(a) * 36; px(ctx, x, y - 5, 0.5, 5, '#23282c'); px(ctx, x - 0.5, y - 4, 1.5, 0.5, '#23282c'); } };
      rail(false);
      // the rotunda: rusticated base with eight pedimented bays, paired columns, ribbed lead dome
      ell(ctx, c.x - 12, c.y + 6, 44, 20, 'rgba(24,30,34,0.24)');
      const bay = (az: number, n: number) => ((az * n) % 1) - 0.5;
      drum3(ctx, gx, gy, 62, 44, 0, 14.6, 24, CW, (az, z) => {
        const t = bay(az, 16), x = Math.abs(t) * 5.7;
        if (z > 22) return shade(CW, 1.1);
        if (x < 1.5 && z < 12 + Math.sqrt(Math.max(0, 1 - (x / 1.5) ** 2)) * 4) return x > 1.1 || (Math.floor(z) % 4 === 0) ? shade(CW, 0.6) : '#3f3c38';
        if (x < 2 && z < 14 + Math.sqrt(Math.max(0, 1 - (x / 2) ** 2)) * 4) return Math.floor(z * 0.6 + x) % 2 ? shade(CW, 1.12) : shade(CW, 0.88);
        return z % 4 < 0.6 || (Math.floor(az * 60 + (Math.floor(z / 4) % 2) * 0.5) !== Math.floor(az * 60 + (Math.floor(z / 4) % 2) * 0.5 - 0.09)) ? shade(CW, 0.72) : null;
      });
      drum3(ctx, gx, gy, 62, 44, 24, 12, 36, CW, (az, z) => {
        const t = bay(az, 16), x = Math.abs(t) * 4.7;
        if (z > 33) return shade(CW, 0.86);
        if (Math.floor(az * 16) % 2) {
          if (x < 0.95 && z > 5 && z < 17) return x > 0.7 || Math.abs(z - 11) < 0.4 ? shade(CW, 0.72) : '#4c535c';
          if (x < 0.8 && z > 21 && z < 28) return '#4c535c';
          if (x < 1.4 && ((z > 17 && z < 19.5) || z < 5)) return shade(CW, 1.12);
        } else if (inArch(x, z, 0, 1, 5, 16)) return inArch(x, z, 0, 0.7, 5, 16) ? shade(CW, 0.66) : shade(CW, 1.1);
        return Math.floor(z) % 3 === 0 ? shade(CW, 0.92) : null;
      });
      // the giant paired Corinthian order standing off the drum
      for (let k = 0; k < 16; k++) for (const d of [-0.055, 0.055]) {
        const a = ((k + 0.5) / 16 + 0.03) * 6.283 + d;
        const u = Math.cos(a), v = Math.sin(a);
        if (u + v < 0.05) continue;
        const i = 62 + u * 13, j = 44 + v * 13, q = P(gx, gy, i, j, 25);
        for (let x = -1.25; x < 1.25; x += FINE) px(ctx, q.x + x, q.y - 32, 0.5, 32, shade(CW, 0.86 + (x + 1.25) * 0.14));
        px(ctx, q.x - 1.75, q.y - 1.5, 3.5, 1.5, shade(CW, 1.1));
        px(ctx, q.x - 1.75, q.y - 34, 3.5, 3, shade(CW, 1.06)); px(ctx, q.x - 1, q.y - 32.5, 0.5, 1, shade(CW, 0.7)); px(ctx, q.x + 0.5, q.y - 33.5, 0.5, 1, shade(CW, 0.76));
      }
      drum3(ctx, gx, gy, 62, 44, 59, 13.6, 4, shade(CW, 1.04), (az, z) => (z < 1 ? shade(CW, 0.7) : z > 2.4 ? null : Math.floor(az * 200) % 2 ? shade(CW, 0.74) : null));
      drum3(ctx, gx, gy, 62, 44, 63, 13, 4, CW, (az) => (Math.floor(az * 150) % 2 ? shade(CW, 0.72) : null));
      for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.283; const q = P(gx, gy, 62 + Math.cos(a) * 12.8, 44 + Math.sin(a) * 12.8, 67); px(ctx, q.x - 0.5, q.y - 4, 1.5, 4, shade(CW, 1.05)); px(ctx, q.x - 1, q.y - 4.5, 2.5, 1, shade(CW, 0.9)); }
      drum3(ctx, gx, gy, 62, 44, 63, 10.6, 8, CW, pierced(16, 2, 7, CW, '#4c535c'));
      dome3(ctx, gx, gy, 62, 44, 71, 11, 32, '#8b959b', { ribs: 16 });
      drum3(ctx, gx, gy, 62, 44, 101, 2.4, 12, CW, pierced(8, 2, 10, CW, '#4c535c'));
      dome3(ctx, gx, gy, 62, 44, 113, 2.7, 6, '#8b959b', { ribs: 8 });
      px(ctx, c.x - 0.25, c.y - 124, 0.5, 5, '#c79f3c');
      rail(true);
    });
    for (let k = 0; k < 11; k++) { const q = P(gx, gy, 18 + k * 6, 79); bicycle(ctx, q.x, q.y, pick(VIVID, k)); }
    for (let k = 0; k < 12; k++) {
      // students, some in gowns
      const q = P(gx, gy, 92 + (h2(k, 2) % 32) + (k % 2 ? f : -f), 24 + (h2(k, 3) % 56));
      person(ctx, q.x, q.y, k % 3 ? '#26282c' : pick(CLOTH, k), pick(SKIN, k));
      if (k % 3) px(ctx, q.x - 1.5, q.y - 5, 3.5, 3, '#26282c');
    }
  }, 2, 2);
}

// ---------------------------------------------------------------- King's College Chapel, Cambridge

/** Punt: long flat hull, passengers and the punter with the pole. */
function punt(ctx: C2, x: number, y: number, seed: number) {
  B(ctx, x, y, -9, -1.2, 0, 18, 2.6, 2, { top: '#a97c50', left: '#5f412c', right: '#7a563a', edge: false });
  B(ctx, x, y, -6, -0.8, 2, 10, 1.8, 0.5, { top: '#8f3f38', left: '#6a2e2a', right: '#7d3530', edge: false });
  for (let k = 0; k < 3; k++) { const q = P(x, y, -4.5 + k * 3, 0, 2); person(ctx, q.x, q.y + 1.5, pick(CLOTH, seed + k), pick(SKIN, seed + k)); }
  const q = P(x, y, 7.5, 0, 2);
  person(ctx, q.x, q.y, '#ece8dc', pick(SKIN, seed));
  px(ctx, q.x - 1.5, q.y - 9.5, 3.5, 0.5, '#d9bf86');
  line(ctx, q.x + 3, q.y - 22, q.x - 1, q.y + 7, '#c2a072', 0.5);
}
function kingsChapel(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const CS = '#d9cba8', GLZ = '#56687c';
    water(ctx, gx, gy, 0, 62, 128, 22, f, '#527a66');
    still(ctx, (ctx) => {
      floor(ctx, gx, gy, 0, 0, 128, 64, (u, v) => (v < 32 ? (h2(Math.floor(u * 2), Math.floor(v * 2)) % 8 ? '#b9ae96' : '#a69c86') : shade(Math.floor(v / 4) % 2 ? '#78a650' : '#6a9a45', h2(Math.floor(u * 2), Math.floor(v * 2), 3) % 7 ? 1 : 0.93)));
      lawn(ctx, gx, gy, 0, 47, 128, 3, '#cbbd9c');
      B(ctx, gx, gy, 0, 62, 0, 128, 2, 3, st('#a39b8a'));
      const I0 = 10, I1 = 98, J0 = 8, J1 = 25, H = 78, STEP = 7.33;
      shadow(ctx, gx, gy, I0, J0, I1 - I0, J1 - J0 + 6, H);
      const turret = (ti: number, tj: number) => {
        drum3(ctx, gx, gy, ti, tj, 0, 2.7, H + 13, CS, (az, z) => (z % 13 < 1 ? shade(CS, 1.12) : z % 13 < 1.6 ? shade(CS, 0.7) : (az * 8) % 1 < 0.13 ? shade(CS, 0.84) : z > H && Math.floor(z) % 3 && (az * 8) % 1 > 0.4 && (az * 8) % 1 < 0.72 ? '#5f5a4c' : null));
        const q = P(gx, gy, ti, tj, H + 13);
        cyl(ctx, q.x, q.y, 8.5, 2, shade(CS, 1.05), undefined, 'none');
        for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283; const x = q.x + Math.cos(a) * 7.5, y = q.y - 2 + Math.sin(a) * 3.7; for (let v = 0; v < 6; v += 0.5) px(ctx, x - (1 - v / 6), y - v, 2 * (1 - v / 6), 0.5, shade(CS, Math.cos(a) > 0 ? 1.05 : 0.8)); }
        lathe(ctx, q.x, q.y - 1, 17, (t) => 5.4 * Math.sqrt(Math.max(0, 1 - t)) * (t < 0.5 ? 1 : 1 - (t - 0.5) * 0.7), (t, az) => shade(CS, Math.floor(t * 9) % 2 && Math.floor(az * 4) % 2 ? 0.8 : 1));
        px(ctx, q.x - 0.5, q.y - 22, 1, 5, shade(CS, 1.1)); px(ctx, q.x - 1, q.y - 20, 2, 1, shade(CS, 0.9));
      };
      turret(I0, J0);
      B(ctx, gx, gy, I0, J0, 0, I1 - I0, J1 - J0, H, st(CS));
      roofX(ctx, gx, gy, I0, J0 + 1, H, I1 - I0, J1 - J0 - 2, 8, '#8d979e', shade(CS, 0.95));
      turret(I1, J0);
      // east front: the great nine-light window
      wallX(ctx, gx, gy, I1, J0, J1, 0, H + 8, (u, z) => {
        const C = (J0 + J1) / 2, x = Math.abs(u - C);
        const spring = 46, hw = 5.2;
        const top = spring + 14 * Math.sqrt(Math.max(0, 1 - (x / hw) ** 2)) * 0.8;
        if (z > 14 && x < hw && z < top) return x % 1.2 < 0.3 || Math.abs(z - 33) < 0.6 || (z > spring && (Math.floor(u * 1.7) + Math.floor(z / 2)) % 2) ? shade(CS, 0.9) : pick([GLZ, '#4a5a6c', '#6a6f84', '#5a5270'], h2(Math.floor(u * 2), Math.floor(z / 2), 7));
        if (z > 14 && x < hw + 0.8 && z < top + 1.6) return shade(CS, 1.12);
        if (inArch(u, z, C, 1.8, 0, 7)) return '#4a3526';
        if (z > H - 2) return Math.floor(u * 1.4) % 2 ? shade(CS, 1.04) : null;
        return null;
      });
      // twelve bays: side chapels at the foot, tall Perpendicular windows between stepped buttresses
      B(ctx, gx, gy, I0 + 3, J1, 0, I1 - I0 - 6, 4, 17, st(CS));
      wallY(ctx, gx, gy, J1, I0, I1, 17, H, (u, z) => {
        const t = ((u - I0) % STEP) - STEP / 2, x = Math.abs(t), hw = 2.5, sp = 54;
        const top = sp + 9 * Math.sqrt(Math.max(0, 1 - (x / hw) ** 2));
        if (z > 20 && x < hw && z < top) return x % 1 < 0.28 || Math.abs(z - 38) < 0.6 || (z > sp && (Math.floor(u * 2) + Math.floor(z / 1.5)) % 2 === 0) ? shade(CS, 0.86) : pick([GLZ, '#495a6e', '#66708a', '#584f68'], h2(Math.floor(u * 2), Math.floor(z / 2.5), 8));
        if (z > 19 && x < hw + 0.6 && z < top + 1.4) return shade(CS, 0.96);
        return z > H - 6 && z < H - 5 ? shade(CS, 0.94) : null;
      });
      wallY(ctx, gx, gy, J1 + 4, I0 + 3, I1 - 3, 0, 17, (u, z) => { const t = ((u - I0) % STEP) - STEP / 2, x = Math.abs(t); return z > 4 && x < 2 && z < 12 - x * 0.7 ? (x % 1 < 0.3 ? shade(CS, 0.8) : '#4a5868') : z > 15.4 ? shade(CS, 0.95) : null; });
      battlements(ctx, gx, gy, I0, J1 - 1, I1 - I0, 1, H, CS, 3.5, 1.8);
      for (let k = 0; k <= 12; k++) {
        const i = I0 + k * STEP;
        if (k && k < 12) for (const [d, h] of [[3.4, H - 34], [2.4, H - 16], [1.5, H - 3]] as const) { B(ctx, gx, gy, i - 0.7, J1, 0, 1.4, d + (h < 50 ? 1.5 : 0), h, st(CS)); }
        if (k && k < 12) pinnacle(ctx, gx, gy, i, J1 + 0.8, H - 3, 17, CS, 1.2);
      }
      turret(I0, J1);
      turret(I1, J1);
      // Gibbs' Building on the right
      B(ctx, gx, gy, 106, 4, 0, 20, 42, 38, st('#e0d6be'));
      for (const z of [3, 6, 9]) band(ctx, gx, gy, 106, 4, 20, 42, z, '#d6ccb4', 2);
      windowsX(ctx, gx, gy, 126, 7, 45, 14, 38, '#4c5660', 4, 11, undefined, 1.6, 7);
      windowsY(ctx, gx, gy, 108.5, 125, 46, 3, 38, '#4c5660', 4.4, 11, undefined, 1.6, 7);
      archesX(ctx, gx, gy, 126, 22, 28, 0, 6, 22, 6, '#4a4436');
      cornice(ctx, gx, gy, 106, 4, 20, 42, 37, '#e0d6be', 2);
      hip(ctx, gx, gy, 105.5, 3.5, 39, 21, 43, 7, SLATE);
      pedimentX(ctx, gx, gy, 126.5, 18, 32, 39, 8, '#e0d6be');
      for (const j of [12, 36]) chimney(ctx, gx, gy, 115, j, 44, 6, '#d6ccb4');
      for (const [i, j, r] of [[8, 57, 11], [60, 59, 9], [120, 57, 11]] as const) { const q = P(gx, gy, i, j); willow(ctx, q.x, q.y, r); }
      for (const [i, j] of [[34, 52], [38, 55], [84, 51], [88, 54]] as const) { const q = P(gx, gy, i, j); ell(ctx, q.x, q.y - 3, 4.5, 2.4, i % 4 ? '#7a5238' : '#e3dccb'); px(ctx, q.x + 4, q.y - 6, 2.5, 2.5, '#7a5238'); for (const d of [-3, -1.5, 1.5, 3]) px(ctx, q.x + d, q.y - 1.5, 0.5, 2, '#4a3425'); }
    });
    for (const [i, j] of [[18, 71], [54, 77], [92, 71]] as const) { const q = P(gx, gy, i + f * 2, j); punt(ctx, q.x, q.y, i); }
    crowd(ctx, gx, gy, 16, 44, 88, 6, 13, 6, 0, f);
  }, 2, 2);
}

// ---------------------------------------------------------------- Eilean Donan

function eileanDonan(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const wide = (x: number, c: number, r: number, h: number) => h * Math.pow(Math.max(0, Math.cos(clamp((x - c) / r, -1, 1) * 1.57)), 1.3);
    ridge(ctx, gx, gy, 24, 448, (x) => Math.max(wide(x, 120, 130, 126), wide(x, 262, 150, 158), wide(x, 404, 110, 104)), '#77805a', { kind: 'grass', haze: 0.34, rock: '#8f8a80', seed: 3 });
    ridge(ctx, gx, gy, 24, 448, (x) => 22 + Math.max(wide(x, 170, 110, 56), wide(x, 350, 110, 48)), '#5f7a48', { haze: 0.14, seed: 8 });
    water(ctx, gx, gy, 0, 0, 128, 84, f, '#3f6c82');
    const shore = (i: number, j: number) => 9 * clamp((23 + 4 * vn(j * 0.12, 1, 270) - i) / 6) + (i < 16 ? 2 : 0);
    const isl = (i: number, j: number) => { const d = Math.hypot((i - 80) / 25, (j - 43) / 19) + (vn(i * 0.2, j * 0.2, 271) - 0.5) * 0.3; return d > 1 ? 0 : 7 * Math.min(1, (1 - d) * 3.4); };
    terrain(ctx, gx, gy, 0, 0, 30, 84, shore, (i, j, h) => (h < 0.8 ? '' : patch(i, j, 0.4) ? '#8f8f56' : '#6f9050'), { rock: '#77705f', strata: 4 });
    terrain(ctx, gx, gy, 52, 20, 56, 46, isl, (i, j, h) => (h < 0.8 ? '' : h < 3 ? '#8a7f58' : patch(i, j, 0.4) ? '#8a9154' : '#6d8c4c'), { rock: '#6d675b', strata: 3 });
    still(ctx, (ctx) => {
      for (let k = 0; k < 14; k++) { const i = 2 + (k % 3) * 6, j = 3 + k * 4.4; const q = P(gx, gy, i, j, shore(i, j)); pine(ctx, q.x, q.y, 17 + (k % 4), '#35593c'); }
      const z = shore(7, 70);
      B(ctx, gx, gy, 4, 68, z, 11, 7, 9, st('#e8e2d4', 'plaster'));
      windowsY(ctx, gx, gy, 6, 14, 75, z + 3, z + 8, '#4a5560', 3, 9);
      roofX(ctx, gx, gy, 3.5, 67.5, z + 9, 12, 8, 6, SLATE, '#e8e2d4');
      for (const u of [4, 13.5]) chimney(ctx, gx, gy, u, 70.7, z + 12, 5, '#e0d8c8');
      // three-arched stone bridge from the shore
      const BR = '#857b6a';
      B(ctx, gx, gy, 18, 42, 7, 42, 4.4, 4, st(BR));
      wallY(ctx, gx, gy, 46.4, 18, 60, 0, 14, (u, zz) => {
        for (const c of [27, 38, 49]) { if (inArch(u, zz, c, 3.8, 0, 2)) return null; if (inArch(u, zz, c, 4.5, 0, 2)) return shade(BR, 1.02); }
        return zz > 11 && zz < 11.7 ? shade(BR, 0.6) : shade(BR, (Math.floor(zz) % 3 === 0 ? 0.64 : 0.78) * (h2(Math.floor(u), Math.floor(zz / 3), 3) % 4 ? 1 : 1.1));
      });
      faceY(ctx, gx, gy, 18, 42, 11, 42, 3, shade(BR, 0.94));
      for (const c of [32.5, 43.5]) { const q = P(gx, gy, c, 46.4); poly(ctx, [[q.x - 3, q.y - 1], [q.x + 3, q.y + 1], [q.x - 1, q.y + 3]], shade(BR, 0.7)); }
      // the castle: curtain wall, L-shaped ranges, the big square keep with its bartizans
      const ST = '#8f826e', Z = 6;
      shadow(ctx, gx, gy, 64, 28, 32, 26, 40, Z);
      B(ctx, gx, gy, 64, 28, Z, 32, 2, 13, st(ST));
      B(ctx, gx, gy, 64, 28, Z, 2, 27, 13, st(ST));
      B(ctx, gx, gy, 68, 29, Z, 17, 14, 46, st(ST));
      windowsY(ctx, gx, gy, 70.5, 84, 43, Z + 12, Z + 44, '#33302c', 4.4, 11, undefined, 1.4, 5);
      windowsX(ctx, gx, gy, 85, 31.5, 42, Z + 24, Z + 44, '#33302c', 4.4, 11, undefined, 1.4, 5);
      battlements(ctx, gx, gy, 68, 29, 17, 14, Z + 46, ST, 3, 2.4);
      roofX(ctx, gx, gy, 70, 31, Z + 46, 13, 10, 9, '#5f646a', ST);
      for (const u of [70, 81.5]) chimney(ctx, gx, gy, u, 35, Z + 50, 9, ST);
      for (const [i, j] of [[68, 43], [85, 43], [85, 29]] as const) { const q = P(gx, gy, i, j, Z + 38); cyl(ctx, q.x, q.y, 3, 13, ST); cone(ctx, q.x, q.y, 3, -4, shade(ST, 0.7)); cone(ctx, q.x, q.y - 13, 3.5, 6, '#5f646a'); }
      B(ctx, gx, gy, 85, 31, Z, 11, 13, 24, st(shade(ST, 1.04)));
      windowsY(ctx, gx, gy, 87, 95, 44, Z + 11, Z + 22, '#33302c', 3.6, 11, undefined, 1.3, 5);
      windowsX(ctx, gx, gy, 96, 33, 43, Z + 11, Z + 22, '#33302c', 3.6, 11, undefined, 1.3, 5);
      roofX(ctx, gx, gy, 84.6, 30.6, Z + 24, 11.8, 13.8, 9, '#5f646a', ST);
      B(ctx, gx, gy, 64, 53, Z, 32, 2, 12, st(ST));
      archesY(ctx, gx, gy, 68, 72, 55, Z, 3.4, 8, 4, '#33302c');
      battlements(ctx, gx, gy, 64, 53, 32, 2, Z + 12, ST, 2.5, 2.2);
      B(ctx, gx, gy, 94, 44, Z, 2, 11, 12, st(ST));
      battlements(ctx, gx, gy, 94, 44, 2, 11, Z + 12, ST, 2.5, 2.2);
      drum3(ctx, gx, gy, 95, 54, Z, 3, 17, ST, (az, zz) => (zz % 3 < 0.5 ? shade(ST, 0.82) : zz > 9 && zz < 13 && Math.abs(((az * 6) % 1) - 0.5) < 0.08 ? '#2d2a26' : null));
      const rt = P(gx, gy, 95, 54, Z + 17); cone(ctx, rt.x, rt.y, 9, 9, '#5f646a');
      for (const [i, j] of [[100, 36], [60, 33], [58, 52]] as const) { const q = P(gx, gy, i, j, isl(i, j)); tree(ctx, q.x, q.y, 7, '#4f7340'); }
    });
    for (let k = 0; k < 70; k++) { const a = (k / 70) * 6.283; const q = P(gx, gy, 80 + Math.cos(a) * 25.5, 43 + Math.sin(a) * 19.5); if (h2(k, f) % 3 === 0) px(ctx, q.x - 2, q.y + 1, 3, 0.5, 'rgba(240,248,250,0.7)'); }
    const fq = P(gx, gy, 77, 36, 62);
    flagS(ctx, fq.x, fq.y - 24, f, ['#2a5fa0']);
    for (let k = 0; k < 6.5; k += 0.5) { px(ctx, fq.x + 1 + k * 1.6, fq.y - 23 + k, 1.2, 0.5, '#ffffff'); px(ctx, fq.x + 1 + k * 1.6, fq.y - 16.5 - k, 1.2, 0.5, '#ffffff'); }
    crowd(ctx, gx, gy, 24, 43, 32, 2, 7, 6, 11, f);
  }, 2, 2);
}

// ---------------------------------------------------------------- Old Man of Storr

function storr(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    water(ctx, gx, gy, 0, 60, 128, 24, f, '#3d6478');
    const wall = cliff((i) => 13 + 3 * Math.sin(i / 8), (i) => 168 + 26 * Math.sin(i / 20), { run: 7, ledges: 5, scree: 8, seed: 7 });
    const slope = (i: number, j: number) => Math.max(0, (96 - j * 1.42 + 8 * Math.sin(i / 10) + 9 * (fbm(i * 0.07, j * 0.07, 275) - 0.5)) * clamp((70 + 3 * Math.sin(i / 9) - j) / 7));
    const hf = (i: number, j: number) => Math.max(slope(i, j), j < 24 ? wall(i, j) : 0);
    terrain(ctx, gx, gy, 0, 0, 128, 72, hf, (i, j, h) => (h < 0.6 ? '' : patch(i, j, 0.5) ? '#8b8a52' : '#75904c'), { rock: (i, _j, z) => (vn(i * 0.2, z * 0.02, 276) > 0.66 ? '#666a50' : '#645d55'), strata: 13, rough: 4, steep: 0.95 });
    still(ctx, (ctx) => {
      // boulders, then the pinnacles: the Old Man and his neighbours
      for (let k = 0; k < 46; k++) { const i = (k * 31) % 126, j = 22 + ((k * 13) % 42); const q = P(gx, gy, i, j, hf(i, j)); const r = 1 + (h2(k, 2) % 3); ell(ctx, q.x, q.y, r + 0.5, r * 0.6 + 0.5, '#5a544b'); ell(ctx, q.x + 0.5, q.y - 0.5, r * 0.7, r * 0.4, '#8f887a'); }
      const spire = (i: number, j: number, h: number, w: number, lean: number, seed: number) => {
        const z = hf(i, j) - 4, o = P(gx, gy, 0, 0, z);
        terrain(ctx, o.x, o.y, i - w - 4, j - w - 4, 2 * w + 8, 2 * w + 8, (u, v) => {
          const d0 = Math.hypot(u - i, v - j) / w;
          const c = lean * (1 - clamp(d0));
          const d = Math.hypot((u - i - c) * 1.12, v - j) / w + (vn(u * 0.7, v * 0.7, 280 + seed) - 0.5) * 0.34;
          return d > 1.15 ? 0 : h * clamp((1.12 - d) * 1.5) * (0.82 + 0.3 * vn(u * 0.5, v * 0.5, 290 + seed));
        }, (_u, _v, hh) => (hh < 3 ? '' : hh > h * 0.7 ? '#a39a8a' : '#8d8577'), { rock: '#8d8577', strata: 10, steep: 0.4, rough: 2 });
      };
      spire(30, 26, 40, 3.6, 0, 4);
      spire(80, 20, 58, 4, 1, 3);
      spire(46, 27, 66, 4.4, -1, 1);
      spire(96, 27, 34, 4.4, 0, 6);
      spire(68, 40, 122, 5.6, 1, 2);
      spire(73, 34, 28, 3.6, 0, 5);
      // the path zigzagging up to them
      let a = [16, 66];
      for (const b of [[44, 59], [26, 51], [58, 46], [40, 39], [58, 36]]) {
        for (let t = 0; t <= 1; t += 0.012) { const i = a[0] + (b[0] - a[0]) * t, j = a[1] + (b[1] - a[1]) * t + Math.sin(t * 9) * 0.6; const q = P(gx, gy, i, j, hf(i, j)); px(ctx, q.x - 1, q.y - 0.5, 2, 1, h2(R(t * 90), 3) % 3 ? '#c5b48f' : '#a89878'); }
        a = b;
      }
    });
    for (let k = 0; k < 15; k++) {
      const i = 6 + (h2(k, 1) % 116), j = 40 + (h2(k, 2) % 24);
      const q = P(gx, gy, i, j, hf(i, j)), x = q.x + (k % 2 ? f : 0);
      px(ctx, x - 2, q.y - 1, 0.5, 1.5, '#2d2a26'); px(ctx, x + 1, q.y - 1, 0.5, 1.5, '#2d2a26');
      ell(ctx, x, q.y - 2.5, 2.75, 1.75, '#dcd8cc'); ell(ctx, x + 0.5, q.y - 3, 2, 1, '#f7f5ef');
      px(ctx, x + 2, q.y - 4, 1.5, 1.5, '#33302c');
    }
    for (let k = 0; k < 7; k++) { const i = 26 + k * 5, j = 56 - k * 3; const q = P(gx, gy, i, j, hf(i, j)); person(ctx, q.x, q.y, pick(['#b8443a', '#3f78a8', '#d9983a'], k), pick(SKIN, k)); px(ctx, q.x - 2.5, q.y - 6.5, 1.5, 3, '#4a5a3a'); }
  }, 2, 2);
}

// ---------------------------------------------------------------- libraries: Trinity Long Room, Livraria Lello

/** Shelves of books on a wall: bays with moulded uprights, spines of varied height, width and colour. */
function shelves(ctx: C2, gx: number, gy: number, face: 'x' | 'y', fixed: number, from: number, to: number, z0: number, z1: number, wood: string, seed: number, bay = 6) {
  const BOOK = ['#7a3a2a', '#5a4630', '#8a6a3a', '#3f4a3a', '#6a2a2a', '#9a7a4a', '#4a3a2a', '#33465a', '#a08a5c', '#54302a'];
  const fn = (u: number, z: number) => {
    const b = (u - from) % bay, k = Math.floor((u - from) / bay);
    const lit = face === 'y' ? 0.82 : 1;
    if (b < 0.5) return shade(wood, 1.2 * lit);
    if (b < 0.9 || b > bay - 0.4) return shade(wood, 0.8 * lit);
    const row = Math.floor((z - z0) / 7), zz = (z - z0) % 7;
    if (zz < 1) return shade(wood, (zz < 0.5 ? 0.75 : 1.15) * lit);
    const n = h2(Math.floor(u * 2.2) + k * 40, row, seed);
    const top = 4.2 + (n % 5) * 0.4;
    if (zz > 1 + top) return shade(wood, 0.42);
    const c = pick(BOOK, n >>> 5);
    if (zz > 2 && zz < 2.6 && n % 3 === 0) return '#c9a24a';
    return shade(c, (zz > top ? 1.25 : (n >>> 9) % 3 ? 1 : 0.85) * lit);
  };
  (face === 'y' ? wallY : wallX)(ctx, gx, gy, fixed, from, to, z0, z1, fn);
}
/** Turned balustrade along a gallery edge. */
function balusters(ctx: C2, gx: number, gy: number, axis: 'x' | 'y', at: number, from: number, to: number, z: number, h: number, c: string) {
  for (let u = from; u < to; u += 1) { const q = axis === 'x' ? P(gx, gy, u, at, z) : P(gx, gy, at, u, z); px(ctx, q.x - 0.5, q.y - h, 0.5, h, c); px(ctx, q.x - 0.5, q.y - h * 0.55, 1, h * 0.3, shade(c, 1.15)); }
  for (const k of [h, 0.5]) (axis === 'x' ? faceY : faceX)(ctx, gx, gy, axis === 'x' ? from : at, axis === 'x' ? at : from, z + k, to - from, 0.75, shade(c, 1.25));
}
/** Marble bust on a dark plinth. */
function bust(ctx: C2, gx: number, gy: number, i: number, j: number, z = 0) {
  B(ctx, gx, gy, i - 1.3, j - 1.3, z, 2.6, 2.6, 1.5, st('#46362a', 'none'));
  B(ctx, gx, gy, i - 1, j - 1, z + 1.5, 2, 2, 10, st('#3a2c22', 'none'));
  const q = P(gx, gy, i, j, z + 11.5), M = '#ddd8cc';
  px(ctx, q.x - 1, q.y - 2, 2, 2, shade(M, 0.8));
  poly(ctx, [[q.x - 3, q.y - 2], [q.x + 3, q.y - 2], [q.x + 2.5, q.y - 5], [q.x - 2.5, q.y - 5]], shade(M, 0.86));
  px(ctx, q.x + 0.5, q.y - 5, 2, 3, M);
  ell(ctx, q.x, q.y - 8, 1.8, 2.4, shade(M, 0.88));
  ell(ctx, q.x + 0.5, q.y - 8, 1.2, 2, shade(M, 1.12));
  px(ctx, q.x - 1.5, q.y - 10.5, 3, 1.5, shade(M, 0.94));
}
/** Point of a stair's centre line: tread height and half width. */
interface Tread { i: number; j: number; z: number; w: number }
/** Evenly spaced points on a smooth curve through the given ones (n + 1 of them). */
function curve(p: [number, number][], n: number) {
  const fine: { i: number; j: number; l: number }[] = [];
  let l = 0;
  for (let k = 0; k < p.length - 1; k++) for (let s = 0; s < 24; s++) {
    const a = p[Math.max(0, k - 1)], b = p[k], c = p[k + 1], d = p[Math.min(p.length - 1, k + 2)], t = s / 24;
    const at = (m: 0 | 1) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3);
    const q = { i: at(0), j: at(1), l: 0 }, o = fine[fine.length - 1];
    if (o) l += Math.hypot(q.i - o.i, q.j - o.j);
    q.l = l;
    fine.push(q);
  }
  return Array.from({ length: n + 1 }, (_, k) => fine.find((q) => q.l >= (k / n) * l - 1e-6) ?? fine[fine.length - 1]);
}
/** Carved Gothic tracery: scrolls and leaves in relief. */
const carve = (u: number, z: number, c: string) => { const n = Math.sin(u * 1.5 + 1.6 * Math.sin(z * 0.8)) * Math.cos(z * 0.95 + Math.sin(u * 0.7)); return n > 0.45 ? shade(c, 1.28) : n > 0 ? shade(c, 1.04) : n > -0.4 ? shade(c, 0.84) : shade(c, 0.6); };
/**
 * Free-form stairs with separate wedge treads, red carpet, bright nosings, a carved string `deep` px
 * under the treads and a turned balustrade on both sides.
 */
function flight(ctx: C2, gx: number, gy: number, runs: Tread[][], c: string, deep: number) {
  const jobs: { d: number; go: () => void }[] = [];
  for (const run of runs) {
    const side = run.map((q, k) => {
      const a = run[Math.max(0, k - 1)], b = run[Math.min(run.length - 1, k + 1)], di = b.i - a.i, dj = b.j - a.j, l = Math.hypot(di, dj) || 1;
      return [[q.i - (dj / l) * q.w, q.j + (di / l) * q.w], [q.i + (dj / l) * q.w, q.j - (di / l) * q.w]] as [number, number][];
    });
    for (let k = 0; k < run.length - 1; k++) {
      const z = run[k].z, z1 = run[k + 1].z, mid = [(run[k].i + run[k + 1].i) / 2, (run[k].j + run[k + 1].j) / 2];
      const [L0, R0] = side[k], [L1, R1] = side[k + 1];
      /** Upright strip between two plan points; the fn colours by distance and height. */
      const strip = (a: number[], b: number[], za: number, h: number, fn: (u: number, y: number) => string | null, rise = 0) => {
        const A = P(gx, gy, a[0], a[1], za), D = P(gx, gy, b[0], b[1], za + rise), n = Math.max(1, Math.ceil(Math.abs(D.x - A.x) * 2)), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        for (let s = 0; s <= n; s++) { const x = A.x + ((D.x - A.x) * s) / n, y = A.y + ((D.y - A.y) * s) / n; for (let q = 0; q < h; q += 0.5) { const o = fn((s / n) * len, q); if (o) px(ctx, x, y - q - 0.5, 0.5, 0.5, o); } }
      };
      const front = (a: number[], b: number[]) => { const nx = (a[0] + b[0]) / 2 - mid[0], ny = (a[1] + b[1]) / 2 - mid[1]; return nx + ny > 0; };
      const lit = (a: number[], b: number[]) => ((a[0] + b[0]) / 2 - mid[0] > (a[1] + b[1]) / 2 - mid[1] ? 1.02 : 0.78);
      const rail = (a: number[], b: number[]) => strip(a, b, z + 1, 8, (u, y) => (y > 6.4 ? shade(c, y > 7 ? 1.35 : 0.8) : y < 1 ? shade(c, 1.1) : (u % 1.1) < 0.6 ? shade(c, y > 2.4 && y < 4.6 ? 1.2 : 0.86) : y > 4.8 ? shade(c, 0.6) : null), z1 - z);
      const d = mid[0] + mid[1];
      jobs.push({ d, go: () => {
        for (const [a, b] of [[L0, L1], [R0, R1]]) if (!front(a, b)) rail(a, b);
        const drop = Math.min(z, deep);
        for (const [a, b] of [[L0, L1], [R0, R1]]) if (front(a, b)) strip(a, b, z - drop, drop, (_u, y) => (y > drop - 1.2 ? shade(c, 1.25 * lit(a, b)) : y < 1 ? shade(c, 0.6) : carve((a[0] + a[1]) * 1.7 + _u * 1.7, z - drop + y, shade(c, lit(a, b)))));
        const quad = [L0, L1, R1, R0].map(([i, j]) => { const q = P(gx, gy, i, j, z); return [q.x, q.y] as [number, number]; });
        poly(ctx, quad, '#b5323e');
        // timber margins beside the runner
        for (const [a, b, e, g] of [[L0, L1, R0, R1], [R0, R1, L0, L1]]) { const m = 0.12, f = (p: number[], q: number[]) => { const s = P(gx, gy, p[0] + (q[0] - p[0]) * m, p[1] + (q[1] - p[1]) * m, z); return [s.x, s.y] as [number, number]; }; const pa = P(gx, gy, a[0], a[1], z), pb = P(gx, gy, b[0], b[1], z); poly(ctx, [[pa.x, pa.y], [pb.x, pb.y], f(b, g), f(a, e)], shade(c, 0.9)); }
        const rz = k ? z - run[k - 1].z : z;
        if (front(L0, R0)) strip(L0, R0, z - rz, rz, (_u, y) => (y > rz - 0.6 ? '#f0cf8e' : '#7d1f2b'));
        else { const a = P(gx, gy, L0[0], L0[1], z), b = P(gx, gy, R0[0], R0[1], z); line(ctx, a.x, a.y, b.x, b.y, '#e2b878', 0.5); }
        { const a = P(gx, gy, L1[0], L1[1], z), b = P(gx, gy, R1[0], R1[1], z); line(ctx, a.x, a.y, b.x, b.y, '#7d1f2b', 0.5); }
      } });
      for (const [a, b] of [[L0, L1], [R0, R1]]) if (front(a, b)) jobs.push({ d: d + 1.5, go: () => rail(a, b) });
    }
  }
  jobs.sort((a, b) => a.d - b.d).forEach((q) => q.go());
}
function library(p: Params): LandmarkSprite {
  const s = Sv(p.style, 'trinity');
  return prop(128, 84, (ctx, gx, gy, f) => {
    if (s === 'lello') {
      const W = '#6d452c', CV = '#a87a4c';
      still(ctx, (ctx) => {
        floor(ctx, gx, gy, 0, 0, 128, 84, (u, v) => { const r = Math.floor(v / 2), n = h2(Math.floor((u + (r % 2) * 6) / 12), r, 3) % 4; return v % 2 < 0.3 || (u + (r % 2) * 6) % 12 < 0.3 ? '#55331f' : pick(['#7d4c2e', '#85532f', '#734529', '#8c5a36'], n); });
        B(ctx, gx, gy, 0, 0, 0, 128, 4, 112, st(W, 'none'));
        B(ctx, gx, gy, 0, 4, 0, 4, 80, 112, st(W, 'none'));
        shelves(ctx, gx, gy, 'y', 4, 4, 128, 4, 42, W, 1, 7.75);
        shelves(ctx, gx, gy, 'y', 4, 4, 128, 58, 88, W, 2, 7.75);
        shelves(ctx, gx, gy, 'x', 4, 4, 84, 4, 42, W, 3, 8);
        shelves(ctx, gx, gy, 'x', 4, 4, 84, 58, 88, W, 4, 8);
        // neo-Gothic tracery over every bay, slim shafts between, busts of the writers
        const trac = (o: number, bay: number, dark: number) => (u: number, z: number) => {
          const t = ((u - o) % bay) - bay / 2, x = Math.abs(t);
          if (x > bay / 2 - 0.7) return shade(CV, (t < 0 ? 0.8 : 1.05) * dark);
          for (const [a, b] of [[38, 47], [84, 97]]) if (z > a && z < b) { const arch = a + (b - a - 1) * Math.pow(1 - x / (bay / 2), 0.55); if (z > arch) return shade(CV, dark * (z > arch + 1.4 ? 0.72 : 1.1)); if (z > arch - 2.4 && Math.floor(x * 2) % 2) return shade(CV, 0.86 * dark); }
          if (z > 97 && z < 112) return z < 98.5 || z > 110.5 ? shade(CV, dark) : Math.hypot(x - bay / 4, (z - 104) / 2.2) < 1.3 ? shade(W, 0.7 * dark) : shade(W, 1.05 * dark);
          return null;
        };
        wallY(ctx, gx, gy, 4.1, 4, 128, 0, 112, trac(4, 7.75, 0.84));
        wallX(ctx, gx, gy, 4.1, 4, 84, 0, 112, trac(4, 8, 1));
        // the stained-glass panel "Decus in Labore"
        wallY(ctx, gx, gy, 4.2, 44, 92, 90, 111, (u, z) => {
          const x = Math.abs(u - 68), y = z - 90;
          if (x > 23 || y > 20 || x > 23.4 - Math.max(0, y - 13) * 1.4) return shade(CV, 0.95);
          if (x < 5 && y > 5 && y < 16) return Math.hypot(x / 5, (y - 10.5) / 5.5) < 1 ? (Math.hypot(x / 5, (y - 10.5) / 5.5) > 0.75 ? '#e8c34a' : '#7a2f3a') : '#d9e4d8';
          if (u % 3 < 0.3 || y % 3.4 < 0.5) return '#4a3a2a';
          return pick(['#e6cf7a', '#9fc4b4', '#d98a5a', '#7fa8c4', '#e9e2c4', '#b5524a'], h2(Math.floor(u / 3), Math.floor(y / 3.4), 6) + (x > 16 ? 2 : 0));
        });
        // galleries on carved brackets with a pierced parapet
        B(ctx, gx, gy, 4, 4, 48, 124, 9, 3, st(CV, 'none'));
        B(ctx, gx, gy, 4, 13, 48, 9, 71, 3, st(CV, 'none'));
        for (let i = 8; i < 126; i += 7.75) { const q = P(gx, gy, i, 13, 48); poly(ctx, [[q.x, q.y], [q.x + 1.5, q.y + 0.5], [q.x - 1, q.y + 6]], shade(CV, 0.7)); }
        const par = (from: number, dark: number) => (u: number, z: number) => { const t = (u - from) % 2.4, y = z - 51; return y > 5.4 || y < 0.8 || t < 0.4 ? shade(CV, 1.15 * dark) : Math.hypot(t - 1.4, (y - 3) / 2) < 0.75 ? null : shade(CV, 0.85 * dark); };
        wallY(ctx, gx, gy, 13, 13, 40, 51, 57.5, par(13, 0.86));
        wallY(ctx, gx, gy, 13, 96, 128, 51, 57.5, par(96, 0.86));
        wallX(ctx, gx, gy, 13, 13, 84, 51, 57.5, par(13, 1));
        // the crimson stair: a flared flight to the landing, then two arms that swing out and curl back up to the gallery
        const arm = (d: number): Tread[] => curve([[68 + d * 8, 42], [68 + d * 19, 45], [68 + d * 30, 42], [68 + d * 35, 33], [68 + d * 31, 24], [68 + d * 24, 18], [68 + d * 23, 13]], 26).map((q, k) => ({ ...q, z: 27 + (k / 26) * 24, w: 4.6 }));
        const low = Array.from({ length: 17 }, (_, k) => ({ i: 68, j: 74 - k * 1.7, z: 1.6 + k * 1.52, w: 5.6 + ((16 - k) / 16) ** 2.4 * 5.5 }));
        // their shadows on the boards, following the curve
        for (const run of [arm(-1), arm(1), low]) {
          const edge = (s: number) => run.map((q, k) => { const a = run[Math.max(0, k - 1)], b = run[Math.min(run.length - 1, k + 1)], l = Math.hypot(b.i - a.i, b.j - a.j) || 1, p = P(gx, gy, q.i - (s * q.w * (b.j - a.j)) / l - 3, q.j + (s * q.w * (b.i - a.i)) / l + 2); return [p.x, p.y] as [number, number]; });
          poly(ctx, [...edge(1), ...edge(-1).reverse()], 'rgba(24,12,8,0.28)');
        }
        flight(ctx, gx, gy, [arm(-1), arm(1)], CV, 7);
        B(ctx, gx, gy, 58.5, 38, 19, 19, 8.4, 6.4, st(CV, 'none')); B(ctx, gx, gy, 59, 38, 25.4, 18, 8.2, 0.8, { top: '#c23844', left: '#e8c98a', right: '#f0d59a', edge: false });
        wallY(ctx, gx, gy, 46.5, 58.5, 77.5, 0, 25, (u, z) => { const x = Math.abs(u - 68); return x < 6 ? null : z > 23.4 ? shade(CV, 1.1) : x > 8.6 ? shade(CV, 0.8) : z > 2 ? carve(x * 2, z, shade(CV, 0.72)) : null; });
        flight(ctx, gx, gy, [low], CV, 40);
        for (const [i, j, z] of [[56.4, 75, 0], [79.6, 75, 0], [59.4, 46, 26], [76.6, 46, 26]] as const) { const q = P(gx, gy, i, j, z); cyl(ctx, q.x, q.y, 2, 9, CV, undefined, 'none'); cyl(ctx, q.x, q.y - 9, 2.6, 1, shade(CV, 1.2), undefined, 'none'); px(ctx, q.x - 0.5, q.y - 13, 1, 3, '#b08a3c'); ell(ctx, q.x, q.y - 15, 2, 2.2, '#f3e2b0'); px(ctx, q.x, q.y - 16.5, 1, 1.5, '#fffbe8'); }
        // tables heaped with books, the book cart on its rails
        for (const [i, j] of [[8, 34], [22, 50], [113, 30], [100, 54], [40, 70]] as const) { B(ctx, gx, gy, i, j, 0, 12, 6, 7, st('#7d5234', 'none')); for (let k = 0; k < 9; k++) B(ctx, gx, gy, i + 0.6 + (k % 5) * 2.3, j + 0.6 + Math.floor(k / 5) * 2.6, 7, 1.7, 2, 1 + (h2(k, i) % 4), st(pick(['#8a3a34', '#2f5a72', '#c9a45a', '#4a6a48', '#e0d6c0'], h2(i, k)), 'none')); }
      });
      crowd(ctx, gx, gy, 6, 59, 30, 9, 10, 5, 0, f);
      crowd(ctx, gx, gy, 84, 63, 36, 17, 11, 15, 0, f);
      return;
    }
    // Trinity College Long Room: two tiers of oak stalls, the barrel vault's end wall, marble busts
    const OAK = '#80532f', V = (j: number) => 112 + 54 * Math.sqrt(Math.max(0, 1 - ((j - 44) / 41) ** 2));
    still(ctx, (ctx) => {
      floor(ctx, gx, gy, 0, 0, 128, 84, (u, v) => {
        if (v > 34 && v < 52) return u % 8 < 0.3 || v < 34.6 || v > 51.4 ? '#4a3020' : h2(Math.floor(u * 2), Math.floor(v * 2)) % 9 ? '#7a2f2c' : '#8a3a34';
        const r = Math.floor(v / 1.6);
        return v % 1.6 < 0.3 ? '#4f3420' : pick(['#7a5232', '#70492c', '#83593a'], h2(r, Math.floor((u + r * 5) / 16), 3));
      });
      B(ctx, gx, gy, 0, 0, 0, 128, 4, 112, st('#5f3f28', 'none'));
      // the end wall under the vault: planked barrel, ribs, tall window, bookcases beneath
      wallX(ctx, gx, gy, 4, 3, 84, 0, 170, (u, z) => {
        const top = V(u);
        if (z > top) return null;
        if (z > top - 4) return shade(OAK, 1.3);
        if (z > top - 5) return shade(OAK, 0.6);
        const x = Math.abs(u - 44);
        const wt = 96 + 34 * Math.sqrt(Math.max(0, 1 - (x / 15) ** 2));
        if (x < 15 && z > 66 && z < wt) {
          if (x > 14 || z < 67.5 || z > wt - 1.5) return shade(OAK, 1.25);
          return x % 4.6 < 0.5 || z % 9 < 0.7 ? '#e9e4d6' : shade('#b9d3dc', 0.92 + 0.16 * vn(u * 0.2, z * 0.08, 300));
        }
        return z > 108 ? shade(OAK, (Math.floor((z - 108) / 3) % 2 ? 0.86 : 0.94)) : shade(OAK, u % 5 < 0.5 ? 0.62 : 0.8);
      });
      for (let j = 3; j < 84; j += 0.5) { const q = P(gx, gy, 4, j, V(j)); px(ctx, q.x - 5, q.y - 1.5, 5, 1.5, shade(OAK, 1.05)); }
      shelves(ctx, gx, gy, 'x', 4, 4, 28, 3, 50, OAK, 9);
      shelves(ctx, gx, gy, 'x', 4, 60, 84, 3, 50, OAK, 10);
      archesX(ctx, gx, gy, 4, 36, 52, 0, 16, 44, 20, '#38251a');
      // springing ribs of the vault along the back wall
      wallY(ctx, gx, gy, 4, 4, 128, 0, 112, (u, z) => ((u - 4) % 10.3 < 1 ? shade(OAK, 0.98) : z > 108 ? shade(OAK, 1.05) : z > 100 ? shade(OAK, 0.72) : null));
      for (let i = 4.5; i < 128; i += 10.3) for (let k = 0; k < 26; k++) { const t = k / 26 * 0.34; const q = P(gx, gy, i, 4 + 38 * (1 - Math.cos(t * 1.57)) * 2.4, 112 + 54 * Math.sin(t * 1.57)); px(ctx, q.x - 1, q.y - 1.5, 2.5, 2, shade(OAK, 1.15 - k * 0.008)); }
      // stalls standing out from the wall, shelved on both sides, one tier above the other
      const tier = (z: number, h: number, seed: number) => {
        shelves(ctx, gx, gy, 'y', 4, 4, 128, z, z + h - 4, OAK, seed, 10.3);
        for (let k = 0; k < 12; k++) {
          const i = 4 + k * 10.3;
          B(ctx, gx, gy, i, 4, z, 2.4, 11, h, st(OAK, 'none'));
          shelves(ctx, gx, gy, 'x', i + 2.4, 4.6, 14.4, z + 1, z + h - 3, OAK, seed + k + 1, 9.8);
          wallY(ctx, gx, gy, 15, i, i + 2.4, z, z + h, (u, zz) => { const y = zz - z; return y > h - 3 ? shade(OAK, 1.1) : y > h - 9 && y < h - 6 ? '#d8bd7a' : Math.min(u - i, i + 2.4 - u) < 0.5 ? shade(OAK, 1.02) : null; });
          B(ctx, gx, gy, i - 0.3, 4, z + h, 3, 11.4, 1.5, st(shade(OAK, 1.15), 'none'));
        }
      };
      tier(0, 50, 20);
      B(ctx, gx, gy, 4, 4, 52, 124, 13, 2.5, st(shade(OAK, 1.1), 'none'));
      tier(54.5, 44, 50);
      balusters(ctx, gx, gy, 'x', 17, 4, 128, 54.5, 7, '#6a4428');
      const lad = P(gx, gy, 29, 17), lt = P(gx, gy, 27.5, 9, 44);
      for (const d of [-1.2, 1.2]) line(ctx, lad.x + d, lad.y, lt.x + d, lt.y, '#c89a5c', 0.5);
      for (let t = 0.05; t < 1; t += 0.08) px(ctx, lad.x + (lt.x - lad.x) * t - 1.2, lad.y + (lt.y - lad.y) * t, 2.5, 0.5, '#c89a5c');
      for (let k = 0; k < 12; k++) bust(ctx, gx, gy, 5.2 + k * 10.3, 20);
      for (let i = 14; i < 118; i += 22) {
        // glass display cases down the middle
        B(ctx, gx, gy, i, 40, 0, 12, 6, 7, st('#5a3a26', 'none'));
        for (let k = 0; k < 3; k++) { const q = P(gx, gy, i + 2.5 + k * 3.4, 43, 7.5); poly(ctx, [[q.x - 3, q.y], [q.x, q.y - 1.5], [q.x + 3, q.y], [q.x, q.y + 1.5]], '#efe6cc'); px(ctx, q.x - 0.25, q.y - 1, 0.5, 2, '#a8905c'); }
        B(ctx, gx, gy, i, 40, 7, 12, 6, 5, { top: 'rgba(214,234,240,0.38)', left: 'rgba(160,190,205,0.34)', right: 'rgba(200,222,232,0.38)', edge: false });
        for (const [u, v] of [[0, 6], [12, 6], [12, 0]]) { const q = P(gx, gy, i + u, 40 + v, 7); px(ctx, q.x - 0.25, q.y - 5, 0.5, 5, '#d9c79a'); }
      }
    });
    crowd(ctx, gx, gy, 10, 28, 110, 9, 9, 3, 0, f);
    crowd(ctx, gx, gy, 10, 50, 110, 10, 10, 13, 0, f);
    still(ctx, (ctx) => { for (let k = 0; k < 12; k++) bust(ctx, gx, gy, 6 + k * 10.3, 68); });
  }, 2, 1);
}

// ---------------------------------------------------------------- Paris: Orsay, Garnier, Grande Arche

/** Station clock on the +Y face, sheared with the wall. */
function clockFace(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, r: number) {
  wallY(ctx, gx, gy, j, i - r / 2, i + r / 2, z - r, z + r, (u, zz) => {
    const x = (u - i) * 2, y = zz - z, d = Math.hypot(x, y);
    if (d > r) return null;
    if (d > r - 1.4) return d > r - 0.6 ? '#7a6238' : '#c9a450';
    if ((Math.abs(x) < 0.6 && y > 0 && y < r * 0.62) || (Math.abs(y + x * 0.4) < 0.6 && x > 0 && x < r * 0.45)) return '#23262a';
    const a = (Math.atan2(y, x) / 6.283) * 12;
    return d > r - 3.4 && Math.abs(a - Math.round(a)) < 0.14 ? '#33383d' : '#e9ecea';
  });
}
function orsay(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const STN = '#d6c8a8', GL = '#5f7c8c';
    water(ctx, gx, gy, 0, 60, 128, 24, f, '#4d7a84');
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 62, '#c5bba6');
      floor(ctx, gx, gy, 0, 50, 128, 5, (u, v) => (Math.abs(v - 52.5) < 0.3 && u % 6 < 3 ? '#dcdad2' : '#6d7073'));
      B(ctx, gx, gy, 0, 58, 0, 128, 3.5, 7, st('#b3a78f'));
      B(ctx, gx, gy, 0, 60.5, 7, 128, 1, 3, st('#c0b49c'));
      shadow(ctx, gx, gy, 8, 6, 112, 40, 44);
      // the hall: a zinc and glass barrel vault behind the arcade
      B(ctx, gx, gy, 10, 8, 0, 108, 34, 44, st(STN));
      for (let i = 24; i < 104; i += 0.5) for (let j = 9; j < 38; j += 0.5) {
        const t = (j - 9) / 29, z = 44 + 15 * Math.sin(Math.PI * t);
        const q = P(gx, gy, i, j, z);
        const rib = i % 5 < 0.5, bar = Math.abs(j % 3.6) < 0.5, glass = t > 0.16 && t < 0.84;
        px(ctx, q.x - 1, q.y - 0.5, 1.5, 1.5, shade(glass ? (rib || bar ? '#6a7a82' : '#9dbcc8') : '#7f8b92', (rib && !glass ? 1.1 : 1) * (1.1 - Math.max(0, t - 0.35) * 0.62)));
      }
      B(ctx, gx, gy, 26, 38, 0, 76, 6, 46, st(STN));
      // seven great glazed arches between paired pilasters, medallions with the towns served
      wallY(ctx, gx, gy, 44, 26, 102, 0, 46, (u, z) => {
        const n = 76 / 7, t = ((u - 26) % n) - n / 2, x = Math.abs(t);
        if (inArch(t + 50, z, 50, 3.7, 6, 24)) return x % 1.25 < 0.22 || (z % 6 < 0.6 && z < 26) || (z > 26 && Math.abs(Math.hypot(x * 2.2, z - 24) - 4.6) < 0.5) ? shade(STN, 0.62) : z > 22 ? '#6a8896' : shade(GL, 0.84 + 0.2 * vn(u * 0.4, z * 0.1, 301));
        if (inArch(t + 50, z, 50, 4.3, 5, 24)) return shade(STN, Math.floor(Math.atan2(z - 24, x * 2.2) * 7) % 2 ? 0.95 : 0.8);
        if (z > 36 && z < 38) return shade(STN, 0.92);
        if (x > 4.7) return z > 35 && z < 42 ? (Math.hypot((x - 5.4) * 2, z - 39) < 2.4 ? '#8a7f68' : null) : x > 5.1 ? shade(STN, 0.88) : shade(STN, 0.62);
        return z > 39 && z < 43 && x < 3.4 ? ((Math.floor(u * 2) + Math.floor(z)) % 3 ? shade(STN, 0.7) : '#6f654f') : null;
      });
      cornice(ctx, gx, gy, 26, 38, 76, 6, 45, STN, 2);
      balusters(ctx, gx, gy, 'x', 43.6, 26, 102, 47, 3.5, shade(STN, 0.95));
      // three allegorical figures over the cornice
      for (const i of [47, 64, 81]) { const q = P(gx, gy, i, 43, 48); px(ctx, q.x - 3, q.y - 3, 6, 3, shade(STN, 0.8)); px(ctx, q.x - 1.5, q.y - 9, 3, 6, shade(STN, 0.95)); px(ctx, q.x + 0.5, q.y - 9, 1, 6, shade(STN, 1.15)); ell(ctx, q.x, q.y - 10.5, 1.3, 1.5, shade(STN, 1.05)); }
      for (const pi of [8, 102]) {
        // the end pavilions: rusticated base, clock, curved slate mansard with a lucarne
        B(ctx, gx, gy, pi, 6, 0, 18, 40, 56, st(STN));
        for (const z of [2, 5, 8, 11]) band(ctx, gx, gy, pi, 6, 18, 40, z, shade(STN, 0.94), 2);
        archesY(ctx, gx, gy, pi + 6, pi + 12, 46, 0, 6, 15, 8, '#3d4a54');
        windowsY(ctx, gx, gy, pi + 2, pi + 5, 46, 18, 34, GL, 4, 10, undefined, 1.8, 7);
        windowsY(ctx, gx, gy, pi + 14, pi + 17, 46, 18, 34, GL, 4, 10, undefined, 1.8, 7);
        archesY(ctx, gx, gy, pi + 6.4, pi + 12, 46, 18, 5.2, 14, 8, GL);
        for (const u of [0.4, 5, 12.4, 16.6]) faceY(ctx, gx, gy, pi + u, 46, 15, 1, 37, shade(STN, 0.94));
        if (pi > 50) { windowsX(ctx, gx, gy, pi + 18, 9, 44, 18, 40, GL, 4.4, 11, undefined, 1.9, 8); archesX(ctx, gx, gy, pi + 18, 9, 45, 0, 2.6, 12, 4.4, '#46545e'); }
        cornice(ctx, gx, gy, pi, 6, 18, 40, 14, STN);
        cornice(ctx, gx, gy, pi, 6, 18, 40, 54.5, STN, 2);
        clockFace(ctx, gx, gy, pi + 9, 46.1, 42.5, 8.5);
        hip(ctx, gx, gy, pi, 6, 56, 18, 40, 15, SLATE);
        B(ctx, gx, gy, pi + 6, 42, 56, 6, 3.6, 8, st(STN));
        archesY(ctx, gx, gy, pi + 7.4, pi + 11, 45.6, 57, 3.2, 6.5, 4, '#3d4a54');
        roofY(ctx, gx, gy, pi + 5.4, 38, 64, 7.2, 8, 5, SLATE, STN);
        for (const u of [2, 16]) chimney(ctx, gx, gy, pi + u - 0.7, 12, 60, 12, STN);
      }
      for (const [i, k] of [[31, 0], [64, 1], [96, 2]] as const) {
        // the beasts on the forecourt: elephant, horse, rhinoceros
        B(ctx, gx, gy, i - 3, 46.4, 0, 7, 3, 4, st('#b8b0a0'));
        const q = P(gx, gy, i, 48, 4), c = '#4f574c';
        ell(ctx, q.x, q.y - 6, k === 1 ? 4 : 5, k === 1 ? 2 : 3, c); ell(ctx, q.x + 1, q.y - 7, 3, 1.4, shade(c, 1.3));
        for (const d of [-3.5, -2, 2, 3.5]) px(ctx, q.x + d - 0.5, q.y - 4, 1, 4, shade(c, 0.8));
        ell(ctx, q.x + 5, q.y - 7.5, 2, 2, c);
        if (k === 0) line(ctx, q.x + 6.5, q.y - 8, q.x + 8, q.y - 13, c, 1); else if (k === 1) line(ctx, q.x + 3, q.y - 7, q.x + 5, q.y - 11, c, 1.5); else px(ctx, q.x + 7, q.y - 11, 0.75, 3, shade(c, 1.4));
      }
      for (let i = 4; i < 128; i += 11) { const q = P(gx, gy, i, 57); tree(ctx, q.x, q.y, 7, '#5a8240'); }
      for (let i = 12; i < 128; i += 26) { const q = P(gx, gy, i, 49.6); lamp(ctx, q.x, q.y, 18); }
    });
    crowd(ctx, gx, gy, 20, 46, 88, 3, 14, 4, 0, f);
    cab(ctx, gx, gy, 40 + f * 3, 50.4);
    const bq = P(gx, gy, 60 + f * 3, 74);
    riverBoat(ctx, bq.x, bq.y);
  }, 2, 2);
}

function opera(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const CR = '#dccaa2', GOLD = '#cfa238', COP = '#6a9c84', MB = '#b98a78', DK = '#4a3a2c';
    /** Winged gilded group on a corner. */
    const gilt = (ctx: C2, x: number, y: number, k = 1) => {
      px(ctx, x - 4 * k, y - 3 * k, 8 * k, 3 * k, shade(GOLD, 0.7));
      for (const d of [-2.5, 2.5]) { px(ctx, x + d * k - 0.75, y - 8 * k, 1.5, 6 * k, shade(GOLD, d < 0 ? 0.8 : 1.05)); }
      px(ctx, x - 1, y - 12 * k, 2.5, 10 * k, GOLD); px(ctx, x + 0.5, y - 12 * k, 1, 9 * k, shade(GOLD, 1.35));
      ell(ctx, x, y - 13.5 * k, 1.3, 1.5, shade(GOLD, 1.2));
      poly(ctx, [[x - 1, y - 11 * k], [x - 8 * k, y - 19 * k], [x - 6 * k, y - 11 * k], [x - 2, y - 7 * k]], shade(GOLD, 0.86));
      poly(ctx, [[x + 1, y - 11 * k], [x + 8 * k, y - 19 * k], [x + 6 * k, y - 11 * k], [x + 2, y - 7 * k]], shade(GOLD, 1.24));
    };
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#c5bca8');
      floor(ctx, gx, gy, 0, 74, 128, 10, (u, v) => (v < 74.6 ? '#ddd8ca' : Math.abs(v - 79) < 0.3 && u % 6 < 3 ? '#dcdad2' : '#6a6d70'));
      shadow(ctx, gx, gy, 20, 6, 84, 56, 50);
      // the stage house: arched side windows, copper roof, gable crowned by Apollo with his lyre
      B(ctx, gx, gy, 38, 3, 0, 48, 21, 76, st(CR));
      archesX(ctx, gx, gy, 86, 6, 23, 50, 3, 18, 5.6, DK);
      cornice(ctx, gx, gy, 38, 3, 48, 21, 74, CR, 2.5);
      roofY(ctx, gx, gy, 37, 2, 77, 50, 22.6, 22, COP, shade(CR, 0.8));
      pedimentY(ctx, gx, gy, 37.4, 86.6, 24.8, 77, 22, CR);
      { const q = P(gx, gy, 62, 24.8, 99); px(ctx, q.x - 1.5, q.y - 12, 3, 12, shade(GOLD, 0.9)); px(ctx, q.x + 0.5, q.y - 12, 1, 12, shade(GOLD, 1.3)); ell(ctx, q.x, q.y - 13.5, 1.5, 1.7, GOLD); line(ctx, q.x + 1, q.y - 10, q.x + 4, q.y - 18, GOLD, 1); for (const d of [2, 6]) line(ctx, q.x + 4, q.y - 18, q.x + d, q.y - 24, shade(GOLD, 1.2), 0.75); px(ctx, q.x + 2, q.y - 24, 4.5, 0.5, GOLD); }
      for (const i of [38.5, 85.5]) { const q = P(gx, gy, i, 24.5, 77); gilt(ctx, q.x, q.y, 0.7); }
      // side pavilion with its own dome, the auditorium under the flat copper crown
      B(ctx, gx, gy, 22, 22, 0, 82, 28, 44, st(CR));
      archesX(ctx, gx, gy, 104, 24, 49, 4, 3, 13, 5, DK);
      windowsX(ctx, gx, gy, 104, 25, 49, 22, 38, '#56606a', 5, 20, undefined, 2, 12);
      cornice(ctx, gx, gy, 22, 22, 82, 28, 18, CR, 1.5);
      cornice(ctx, gx, gy, 22, 22, 82, 28, 42.5, CR, 2);
      drum3(ctx, gx, gy, 106, 34, 0, 7, 40, CR, (az, z) => { const s0 = Math.abs(((az * 10) % 1) - 0.5); return (z > 4 && z < 15 && s0 < 0.24) || (z > 21 && z < 34 && s0 < 0.2) ? DK : Math.abs(z - 18) < 1 || z > 38 ? shade(CR, 1.12) : s0 > 0.42 ? shade(CR, 1.08) : Math.floor(z) % 3 === 0 ? shade(CR, 0.9) : null; }, (d) => d > -1);
      dome3(ctx, gx, gy, 106, 34, 40, 7.2, 12, COP, { ribs: 14 });
      drum3(ctx, gx, gy, 62, 36, 44, 13, 12, CR, (az, z) => { const s0 = ((az * 28) % 1) - 0.5; return z > 3 && z < 9 && Math.abs(s0) < 0.24 ? '#5a4c3a' : z > 10.5 ? shade(GOLD, 0.95) : null; });
      dome3(ctx, gx, gy, 62, 36, 56, 13.4, 15, COP, { ribs: 28 });
      drum3(ctx, gx, gy, 62, 36, 69, 3.4, 5, COP, pierced(10, 1, 4, COP, GOLD));
      dome3(ctx, gx, gy, 62, 36, 74, 3.6, 4, GOLD, {});
      // the façade block
      B(ctx, gx, gy, 24, 48, 0, 76, 12, 52, st(CR));
      wallY(ctx, gx, gy, 60, 24, 100, 0, 52, (u, z) => {
        const end = u < 33 || u > 91, n = end ? 9 : 58 / 5, o = u < 33 ? 24 : u > 91 ? 91 : 33;
        const t = ((u - o) % n) - n / 2, x = Math.abs(t);
        if (z < 19) {
          // seven arches of the ground floor, statue groups on the piers
          if (inArch(t + 40, z, 40, end ? 2.6 : 3.3, 0, 9.5)) return !inArch(t + 40.7, z + 1, 40, end ? 2.6 : 3.3, -1, 9.5) ? shade(CR, 0.42) : z < 9 ? (x < 0.3 ? shade(GOLD, 0.7) : '#3a2f27') : '#51463a';
          if (inArch(t + 40, z, 40, end ? 3 : 3.8, 0, 9.5)) return shade(CR, 0.94);
          if (x > n / 2 - 1.2 && z > 3 && z < 12) return shade('#ece2cc', x > n / 2 - 0.5 ? 0.8 : 0.98);
          return z > 16 ? (z > 17.8 ? shade(CR, 0.98) : shade(CR, 0.72)) : z % 3 < 0.5 ? shade(CR, 0.68) : null;
        }
        if (z < 40) {
          // the loggia: dark bays with coloured marble, gilded balconies and busts
          if (end && x < 2.8) return inArch(t + 40, z, 40, 1.9, 21, 32) ? '#4a5058' : z > 35 ? shade(CR, 0.76) : shade(CR, 0.86);
          if (x < n / 2 - 2.3) {
            if (z < 23) return Math.floor(u * 2) % 2 ? shade(CR, 0.98) : shade(CR, 0.6);
            if (x < 1.9 && z < 33) return x > 1.5 ? GOLD : '#3a3a40';
            if (Math.hypot(x * 2, z - 36) < 2) return GOLD;
            return shade(MB, z > 33 ? 0.86 : 0.7);
          }
          return shade(CR, 0.6);
        }
        if (z < 44) return z < 41 || z > 43 ? shade(CR, 1) : Math.floor(u * 1.5) % 4 === 0 ? GOLD : shade(CR, 0.8);
        return z > 50.6 ? shade(CR, 1.05) : x < 2.2 && z < 49.5 && z > 45 ? shade(CR, (Math.floor(u * 3) + Math.floor(z)) % 3 ? 0.98 : 0.64) : Math.abs(x - n / 2 + 1.2) < 0.6 && z > 45.5 && z < 48.5 ? GOLD : null;
      });
      archesX(ctx, gx, gy, 100, 50, 59, 1, 5, 14, 8, DK);
      windowsX(ctx, gx, gy, 100, 51.5, 58, 22, 36, '#56606a', 6, 20, undefined, 3.4, 12);
      for (const z of [18, 40]) cornice(ctx, gx, gy, 24, 48, 76, 12, z, CR, 1.5);
      cornice(ctx, gx, gy, 24, 48, 76, 12, 51, CR, 2);
      // paired monolith columns of the loggia
      for (let k = 0; k <= 5; k++) for (const d of [-1, 1]) column(ctx, gx, gy, 33 + (k * 58) / 5 + d, 60.6, 20, 18, 1.2, '#e6d9bc');
      for (const i of [25.4, 31, 93, 98.6]) column(ctx, gx, gy, i, 60.6, 20, 18, 1.2, '#e6d9bc');
      for (let i = 26; i < 100; i += 3) { const q = P(gx, gy, i, 59.6, 53); px(ctx, q.x - 0.5, q.y - 2.5, 1.5, 2.5, shade(GOLD, 1.05)); }
      for (const i of [28.5, 95.5]) { B(ctx, gx, gy, i - 4.4, 50, 52, 9, 9.6, 5, st(CR)); const q = P(gx, gy, i, 56, 57); gilt(ctx, q.x, q.y, 1.1); }
      for (let k = 0; k < 6; k++) B(ctx, gx, gy, 22 - k * 0.3, 60 + k * 1.3, 0, 80 + k * 0.6, 1.3, 4 - k * 0.7, st('#cfc4ae', 'none'));
      for (const i of [12, 34, 90, 114]) { const q = P(gx, gy, i, 71); lamp(ctx, q.x, q.y, 22); }
    });
    crowd(ctx, gx, gy, 24, 62, 76, 5, 16, 7, 1, f);
    crowd(ctx, gx, gy, 8, 68, 112, 6, 18, 17, 0, f);
    cab(ctx, gx, gy, 20 + f * 3, 76);
    cab(ctx, gx, gy, 84 - f * 3, 79.4);
  }, 2, 2);
}

/** Curtain-walled office tower: floors, mullions, reflections of sky and neighbours, plant on the roof. */
function glassTower(ctx: C2, gx: number, gy: number, i: number, j: number, a: number, b: number, h: number, c: string, seed = 1) {
  shadow(ctx, gx, gy, i, j, a, b, 60);
  B(ctx, gx, gy, i, j, 0, a, b, h, { top: '#8f979c', left: shade(c, 0.72), right: c });
  const skin = (base: number) => (u: number, z: number) => {
    if (z > h - 4) return shade(c, base * 0.62);
    if (z % 4 < 0.6) return shade(c, base * 1.28);
    if (u % 1.5 < 0.26) return shade(c, base * 0.82);
    const n = h2(Math.floor(u / 1.5), Math.floor(z / 4), seed);
    const sky = vn(u * 0.13, z * 0.022, seed + 310);
    return n % 23 === 0 ? '#d9c48a' : shade(c, base * (0.82 + Math.round(sky * 6) * 0.09 + (z / h) * 0.14 + (n % 5 === 0 ? 0.06 : 0)));
  };
  wallY(ctx, gx, gy, j + b, i, i + a, 0, h, skin(0.74));
  wallX(ctx, gx, gy, i + a, j, j + b, 0, h, skin(1.02));
  B(ctx, gx, gy, i + a * 0.25, j + b * 0.25, h, a * 0.45, b * 0.4, 6, st('#7d868c', 'none'));
  const q = P(gx, gy, i + a / 2, j + b / 2, h + 6); px(ctx, q.x, q.y - 9, 0.5, 9, '#5a6268');
}
function grandeArche(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const W = '#e9e7e0', I = 38, J = 8, A = 48, D = 38, T = 8, Z = 9, H = 112;
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#c5beb0');
      floor(ctx, gx, gy, 30, 46, 64, 38, (u, v) => (u % 8 < 0.4 || v % 8 < 0.4 ? '#a59d90' : null));
      glassTower(ctx, gx, gy, 4, 2, 15, 15, 150, '#7896a8', 1);
      glassTower(ctx, gx, gy, 24, 0, 11, 7, 118, '#94a3a8', 2);
      glassTower(ctx, gx, gy, 94, 0, 14, 12, 168, '#5f8296', 3);
      glassTower(ctx, gx, gy, 114, 6, 12, 14, 128, '#8c9ca4', 4);
      glassTower(ctx, gx, gy, 6, 28, 12, 14, 100, '#6f93a4', 5);
      // the hollow cube: base, left leg, then the canopy inside, roof and right leg
      shadow(ctx, gx, gy, I, J, A, D, 70);
      B(ctx, gx, gy, I - 2, J - 1, 0, A + 4, D + 2, Z, st('#d3cfc4'));
      /** Leg or lintel face: white marble bevel round a dark glass grid. */
      const grid = (u0: number, u1: number, z0: number, z1: number, dim: number) => (u: number, z: number) => {
        const e = Math.min(u - u0, u1 - u), v = Math.min(z - z0, z1 - z);
        if (e < 1 || v < 2) return shade(W, dim * (e < 0.5 || v < 0.6 ? 1 : 0.92));
        const x = (u - u0 - 1) % 3, y = (z - z0 - 2) % 7;
        if (x < 0.4 || y < 1) return shade(W, dim * 0.9);
        return shade('#7f98a5', dim * (0.86 + 0.3 * vn(u * 0.3, z * 0.05, 320) + ((Math.floor((u - u0 - 1) / 3) + Math.floor((z - z0) / 7)) % 5 === 0 ? 0.12 : 0)));
      };
      const inner = (u: number, z: number) => { const x = (u - J) % 3.8, y = (z - Z) % 9; return x < 0.4 || y < 0.7 ? shade(W, 0.78) : x > 1.3 && x < 2.9 && y > 2 && y < 7 ? '#8fa3ac' : shade(W, 0.95); };
      B(ctx, gx, gy, I, J, Z, T, D, H, st(W, 'none'));
      wallX(ctx, gx, gy, I + T, J, J + D, Z, Z + H, inner);
      wallY(ctx, gx, gy, J + D, I, I + T, Z, Z + H, grid(I, I + T, Z, Z + H, 0.84));
      // far edge of the lintel seen through the opening
      wallX(ctx, gx, gy, I + T, J, J + D, Z + H - T * 2.4, Z + H, (_u, z) => shade(W, z < Z + H - T * 2.4 + 1 ? 0.6 : 0.7));
      // the "cloud": stretched fabric sails on cables, and the glass lift shafts
      for (const [u, v, r, z] of [[60, 22, 9, 36], [66, 32, 10, 30], [56, 36, 8, 28]] as const) {
        for (const [du, dv] of [[-r, 0], [r, 0], [0, -r], [0, r]]) { const a = P(gx, gy, u + du * 0.7, v + dv * 0.7, z), b = P(gx, gy, u + du, v + dv, z + 18); line(ctx, a.x, a.y, b.x, b.y, 'rgba(120,130,138,0.7)', 0.5); }
        const q = P(gx, gy, u, v, z);
        poly(ctx, [[q.x - r * 2, q.y], [q.x - r * 0.4, q.y - r * 0.9], [q.x + r * 1.8, q.y - 2], [q.x + r * 0.5, q.y + r * 0.8]], '#d5dad9');
        poly(ctx, [[q.x - r * 0.4, q.y - r * 0.9], [q.x + r * 1.8, q.y - 2], [q.x + r * 0.2, q.y]], '#f6f7f4');
      }
      for (const v of [18, 24]) { const q = P(gx, gy, I + T + 5, v, Z); px(ctx, q.x - 1.5, q.y - H + 20, 0.5, H - 20, '#9fb0b8'); px(ctx, q.x + 1.5, q.y - H + 20, 0.5, H - 20, '#9fb0b8'); for (let z = 6; z < H - 20; z += 6) px(ctx, q.x - 1.5, q.y - z, 3, 0.5, '#b8c6cc'); px(ctx, q.x - 1.5, q.y - 40 - v, 3, 5, '#dfeaf0'); }
      B(ctx, gx, gy, I + A - T, J, Z, T, D, H, st(W, 'none'));
      wallY(ctx, gx, gy, J + D, I + A - T, I + A, Z, Z + H, grid(I + A - T, I + A, Z, Z + H, 0.84));
      B(ctx, gx, gy, I, J, Z + H - T * 2.4, A, D, T * 2.4, st(W, 'none'));
      wallY(ctx, gx, gy, J + D, I + T - 1, I + A - T + 1, Z + H - T * 2.4, Z + H, grid(I - 5, I + A + 5, Z + H - T * 2.4, Z + H, 0.84));
      wallY(ctx, gx, gy, J + D, I, I + A, Z + H - T * 2.4, Z + H, (u, z) => (u < I + T - 1 || u > I + A - T + 1 ? grid(I, I + A, Z, Z + H, 0.84)(u, z) : null));
      wallX(ctx, gx, gy, I + A, J, J + D, Z, Z + H, grid(J, J + D, Z, Z + H, 1.04));
      for (const [u, v] of [[4, 5], [28, 5], [4, 22], [28, 22]]) { B(ctx, gx, gy, I + u, J + v, Z + H, 15, 11, 0.5, { top: '#c3c8c6', left: '#b0b5b3', right: '#b8bdbb', edge: false }); }
      glassTower(ctx, gx, gy, 112, 34, 13, 12, 96, '#7fa0ae', 6);
      // the great steps
      for (let k = 0; k < 9; k++) B(ctx, gx, gy, I - 4, J + D + 1 + k * 1.5, 0, A + 8, 1.5, Z - k, st('#d8d4ca', 'none'));
      for (const [i, j] of [[24, 62], [24, 76], [102, 62], [102, 76]] as const) { const q = P(gx, gy, i, j); tree(ctx, q.x, q.y, 7, '#5f8a48'); }
    });
    for (let k = 0; k < 16; k++) { const s0 = h2(k, 5) % 8; const q = P(gx, gy, I + ((h2(k, 3) + f) % 46), J + D + 2 + s0 * 1.5, Z - s0); person(ctx, q.x, q.y, pick(CLOTH, k), pick(SKIN, k)); }
    crowd(ctx, gx, gy, 28, 64, 70, 18, 28, 13, 0, f);
  }, 2, 2);
}

// ---------------------------------------------------------------- seafront promenades: Nice, San Sebastián

/** Broad rounded mountain on the skyline. */
const swell = (x: number, c: number, r: number, h: number) => h * Math.pow(Math.max(0, Math.cos(clamp((x - c) / r, -1, 1) * 1.57)), 1.3);
/** Upright wall along any plan line, for prows, bastions and rounded corners; u runs along it. */
function wallSeg(ctx: C2, gx: number, gy: number, i0: number, j0: number, i1: number, j1: number, z0: number, z1: number, fn: (u: number, z: number) => string | null) {
  const n = Math.max(1, Math.ceil(Math.abs(2 * (i1 - i0 - j1 + j0)) / FINE)), L = Math.hypot(i1 - i0, j1 - j0);
  for (let k = 0; k < n; k++) {
    const t = (k + 0.5) / n, q = P(gx, gy, i0 + (i1 - i0) * t, j0 + (j1 - j0) * t);
    let c0: string | null = null, zs = z0;
    for (let z = z0; z <= z1; z += FINE) {
      const c = z < z1 ? fn(t * L, z) : null;
      if (c === c0 && z < z1) continue;
      if (c0) px(ctx, q.x, q.y - z, FINE, z - zs, c0);
      c0 = c;
      zs = z;
    }
  }
}
/** Plastered town house: windows and cornice on both faces, optional shop arches, shutters and iron balconies. */
function townHouse(ctx: C2, gx: number, gy: number, i: number, j: number, a: number, b: number, h: number, c: string, o: { roof?: string; rh?: number; shut?: string; shop?: string; iron?: boolean; storey?: number; glass?: string; z?: number; stack?: string | null } = {}) {
  const z = o.z ?? 0, sh = o.shop ? 10 : 3, sz = o.storey ?? 9, GL = o.glass ?? '#4b5a68';
  shadow(ctx, gx, gy, i, j, a, b, h * 0.7, z);
  B(ctx, gx, gy, i, j, z, a, b, h, st(c, 'plaster'));
  if (o.shop) { archesY(ctx, gx, gy, i + 0.8, i + a - 0.4, j + b, z, 2.4, 8, 3.4, o.shop); archesX(ctx, gx, gy, i + a, j + 0.8, j + b - 0.4, z, 2.4, 8, 3.4, o.shop); band(ctx, gx, gy, i, j, a, b, z + 9.4, shade(c, 1.05)); }
  windowsY(ctx, gx, gy, i + 1.2, i + a - 0.6, j + b, z + sh, z + h - 2, GL, 3, sz, o.shut, 1.3, Math.min(6, sz * 0.62));
  windowsX(ctx, gx, gy, i + a, j + 1.4, j + b - 0.8, z + sh, z + h - 2, GL, 3.4, sz, o.shut, 1.3, Math.min(6, sz * 0.62));
  if (o.iron) for (let y = z + sh + sz; y < z + h - 6; y += sz) { faceY(ctx, gx, gy, i + 0.8, j + b + 0.6, y - 0.5, a - 1.6, 0.5, shade(c, 0.6)); wallY(ctx, gx, gy, j + b + 0.7, i + 0.8, i + a - 0.8, y, y + 2.5, (u, zz) => (zz > y + 1.9 || Math.floor(u * 4) % 2 ? '#2c3135' : null)); }
  cornice(ctx, gx, gy, i, j, a, b, z + h - 1.5, shade(c, 1.05), 1.5);
  hip(ctx, gx, gy, i - 0.4, j - 0.4, z + h, a + 0.8, b + 0.8, o.rh ?? 5, o.roof ?? TILE_RED);
  if (o.stack !== null) chimney(ctx, gx, gy, i + a * 0.22, j + b * 0.4, z + h + (o.rh ?? 5) * 0.4, 5, o.stack ?? '#a5694c');
}
/** Timber framing on a wall: posts, rails and crossed braces. */
const framing = (z0: number, storey: number, wall: string, wood: string, dim: number) => (u: number, z: number) => {
  const y = (z - z0) % storey, t = u % 3.4, row = Math.floor((z - z0) / storey), col = Math.floor(u / 3.4);
  if (y < 0.9 || t < 0.4) return shade(wood, dim);
  const n = (col + row) % 3, k = (y - 0.9) / (storey - 0.9), x = (t - 0.4) / 3;
  if (n === 1 && (Math.abs(x - k) < 0.1 || Math.abs(1 - x - k) < 0.1)) return shade(wood, dim);
  if (n !== 1 && x > 0.24 && x < 0.76 && k > 0.24 && k < 0.84) return x < 0.32 || x > 0.68 || k > 0.77 || k < 0.31 ? shade('#efe9dc', dim) : '#46525e';
  return shade(wall, dim);
};
/** Half-timbered house with a steep tiled roof; its gable faces the street. */
function timberHouse(ctx: C2, gx: number, gy: number, i: number, j: number, a: number, b: number, h: number, c: string, roof: string, rh = 14, z = 0, wood = '#58402f') {
  shadow(ctx, gx, gy, i, j, a, b, h, z);
  B(ctx, gx, gy, i, j, z, a, b, 7, st('#b9a48c'));
  archesY(ctx, gx, gy, i + 1, i + a - 0.6, j + b, z, 2.4, 6, 3.6, '#4a3a30');
  B(ctx, gx, gy, i, j, z + 7, a, b, h - 7, st(c, 'plaster'));
  wallY(ctx, gx, gy, j + b, i, i + a, z + 7, z + h, (u, zz) => framing(z + 7, 8, c, wood, 0.8)(u - i, zz));
  wallX(ctx, gx, gy, i + a, j, j + b, z + 7, z + h, (u, zz) => framing(z + 7, 8, c, wood, 1)(u - j, zz));
  roofY(ctx, gx, gy, i - 0.6, j - 0.4, z + h, a + 1.2, b + 0.8, rh, roof, shade(c, 0.8));
  wallY(ctx, gx, gy, j + b + 0.5, i, i + a, z + h, z + h + rh, (u, zz) => { const x = Math.abs(u - i - a / 2) / (a / 2), y = (zz - z - h) / rh; if (y > 1 - x - 0.1) return null; return Math.abs(u - i - a / 2) < 0.9 && y > 0.16 && y < 0.5 ? '#46525e' : y < 0.07 || Math.abs((u - i) % 3.4) < 0.4 || Math.abs(y - 0.56) < 0.03 ? shade(wood, 0.8) : null; });
  chimney(ctx, gx, gy, i + a * 0.7, j + b * 0.3, z + h + rh * 0.4, 6, '#9a5a42');
}
function promenade(p: Params): LandmarkSprite {
  const s = Sv(p.style, 'nice');
  return prop(128, 84, (ctx, gx, gy, f) => {
    if (s === 'concha') {
      // the shell-shaped bay: curved beach, white railing, Santa Clara island, Urgull and Igueldo either side
      const beach = (i: number) => 32 + 16 * (1 - ((i - 64) / 64) ** 2);
      ridge(ctx, gx, gy, 24, 448, (x) => 34 + 14 * Math.sin(x / 37) + 6 * Math.sin(x / 14), '#7f9470', { kind: 'grass', haze: 0.4 });
      water(ctx, gx, gy, 0, 30, 128, 54, f, '#2f7ba0');
      still(ctx, (ctx) => {
        lawn(ctx, gx, gy, 0, 0, 128, 19, '#cfc8ba');
        floor(ctx, gx, gy, 0, 19, 128, 32, (u, v) => { const d = beach(u) - v; if (d < 0) return null; const n = h2(Math.floor(u * 2), Math.floor(v * 2), 5) % 11; return d < 2.5 ? (n < 2 ? '#c2a878' : '#cdb484') : n === 0 ? '#d8c08e' : n === 1 ? '#efe0b8' : '#e6d3a4'; });
        for (let i = 0; i < 120; i += 12.8) townHouse(ctx, gx, gy, i, 1, 12.2, 9, 34 + (h2(R(i), 1) % 9), pick(['#efe9dc', '#e6dac0', '#dfd2b8', '#ece0cc'], R(i)), { roof: SLATE, rh: 8, iron: true, shop: '#4a4f52', stack: '#cfc4b0' });
        faceY(ctx, gx, gy, 0, 19, -3, 128, 3, '#b9ae98');
        // the famous white railing and its lamp posts
        for (let i = 0; i < 128; i += 1.2) { const q = P(gx, gy, i, 19); px(ctx, q.x, q.y - 4, 0.5, 4, '#e3e6e6'); if (Math.floor(i / 1.2) % 5 === 0) { px(ctx, q.x - 0.5, q.y - 5, 1.5, 5, '#f8f9f8'); ell(ctx, q.x + 1.2, q.y - 2, 1.2, 1.2, '#eef0ef'); } }
        for (const z of [4, 1]) faceY(ctx, gx, gy, 0, 19, z, 128, 0.5, '#f8f9f8');
        for (let i = 6; i < 128; i += 14) { const q = P(gx, gy, i, 16); lamp(ctx, q.x, q.y, 18); tree(ctx, q.x + 12, q.y + 4, 6, '#5f8a48'); }
        // the two headlands and the island with its lighthouse
        const head = (ci: number, cj: number, r: number, h: number, seed: number) => (i: number, j: number) => { const d = Math.hypot(i - ci, (j - cj) * 1.05) / r + (vn(i * 0.13, j * 0.13, seed) - 0.5) * 0.34; return d > 1 ? 0 : h * Math.min(1, (1 - d) * 1.7) * (0.8 + 0.2 * (1 - d)); };
        const wood = (i: number, j: number, h: number) => (h < 0.8 ? '' : patch(i, j, 0.4) ? '#5d8045' : '#4c7040');
        terrain(ctx, gx, gy, 0, 36, 30, 40, head(6, 56, 21, 60, 330), wood, { rock: '#8f8672', wood: true, steep: 1.6 });
        const uq = P(gx, gy, 6, 56, 62); px(ctx, uq.x - 2, uq.y - 14, 4, 14, '#c9bfa8'); px(ctx, uq.x - 1.5, uq.y - 21, 3, 7, '#d9d0bc'); px(ctx, uq.x, uq.y - 21, 1.5, 21, '#ece4d2');
        terrain(ctx, gx, gy, 46, 52, 36, 28, head(64, 66, 13, 26, 331), wood, { rock: '#9a907c', wood: true, steep: 1.3 });
        const lq = P(gx, gy, 66, 65, 22); cyl(ctx, lq.x, lq.y, 2.5, 12, '#efece2'); cyl(ctx, lq.x, lq.y - 12, 1.6, 3, '#6f8894'); dome(ctx, lq.x, lq.y - 15, 2, 2, '#c8d0d0');
        terrain(ctx, gx, gy, 100, 36, 28, 46, head(122, 58, 23, 66, 332), wood, { rock: '#8f8672', wood: true, steep: 1.6 });
        // the Igueldo tower
        const iq = P(gx, gy, 120, 57, 62); px(ctx, iq.x - 3, iq.y - 18, 6, 18, '#b9ab90'); px(ctx, iq.x, iq.y - 18, 3, 18, '#ded0b4'); px(ctx, iq.x - 4, iq.y - 20, 8, 2, '#c8ba9c');
      });
      surf(ctx, gx, gy, 24, 92, (i) => beach(i) + 1, f);
      crowd(ctx, gx, gy, 4, 13, 120, 4, 18, 23, 0, f);
      for (let k = 0; k < 16; k++) { const i = 8 + k * 7.2, j = 22 + (k % 3) * 5; if (j > beach(i) - 3) continue; const q = P(gx, gy, i, j); umbrella(ctx, q.x, q.y, pick(['#e8e4d8', '#3f78a8', '#b5443a'], k), 5); }
      crowd(ctx, gx, gy, 14, 22, 98, 14, 26, 3, 0, f);
      for (const [i, j] of [[44, 56], [88, 58], [78, 74]] as const) { const q = P(gx, gy, i, j); yacht(ctx, q.x, q.y + f * 0.5, 9, i); }
      return;
    }
    // Nice: Belle Époque hotels, the Negresco's pink dome, palms, blue chairs, pebbles and the bay
    const shore = (i: number) => 54 + 1.6 * Math.sin(i / 13);
    water(ctx, gx, gy, 0, 50, 128, 34, f, '#2a8fc0');
    still(ctx, (ctx) => {
      floor(ctx, gx, gy, 0, 0, 128, 57, (u, v) => {
        if (v > shore(u)) return null;
        const n = h2(Math.floor(u * 2.5), Math.floor(v * 3), 6) % 7;
        if (v > 45) return v > shore(u) - 2 ? pick(['#8d8a80', '#7d7a72', '#9a968c'], n) : pick(['#b9b5aa', '#a5a197', '#c9c5ba', '#aeaaa0', '#959187'], n);
        if (v > 34) return v > 44.4 ? '#ddd6c8' : v % 3 < 0.25 || u % 3 < 0.2 ? '#c3b7a4' : '#ded3c0';
        if (v > 23) return Math.abs(v - 28.5) < 0.3 && u % 6 < 3 ? '#e6e4dc' : v < 23.6 || v > 33.4 ? '#c9c3b4' : '#63676a';
        return '#cfc7b8';
      });
      const PAL = ['#efdcb4', '#ecc99c', '#e9dfc8', '#e6bfa8', '#f2e8d2'];
      for (const [i, k] of [[0, 0], [12, 1], [24, 2], [36, 3], [76, 4], [88, 1], [102, 3], [115, 0]] as const) townHouse(ctx, gx, gy, i, 4, k === 1 ? 13 : 11.6, 17, 40 + (h2(i, 2) % 12), PAL[k], { roof: '#a6634a', rh: 6, shut: k % 2 ? '#5f8a9a' : '#6f8f78', iron: true, shop: '#50504c' });
      // the Negresco: white wedding-cake front, slate mansard, and the pink dome on its corner turret
      const NW = '#f1ede2';
      B(ctx, gx, gy, 48, 3, 0, 25, 18.6, 46, st(NW, 'plaster'));
      archesY(ctx, gx, gy, 49.5, 68, 21.6, 0, 3, 10, 4.2, '#4a5560');
      for (let z = 14; z < 42; z += 10) { archesY(ctx, gx, gy, 49.5, 67, 21.6, z, 1.7, 7.5, 3.2, '#54687a'); windowsX(ctx, gx, gy, 73, 5, 16, z, z + 8, '#54687a', 3.4, 20, undefined, 1.6, 6.5); band(ctx, gx, gy, 48, 3, 25, 18.6, z - 2, '#fbf9f2'); }
      cornice(ctx, gx, gy, 48, 3, 25, 18.6, 45, NW, 2);
      hip(ctx, gx, gy, 48, 3, 47, 25, 18.6, 10, '#6d7780');
      for (let u = 51; u < 66; u += 4) { B(ctx, gx, gy, u, 17.5, 48, 2.2, 3, 5, st(NW, 'none')); windowsY(ctx, gx, gy, u + 0.6, u + 2.2, 20.5, 49, 53, '#54687a', 3, 9); }
      drum3(ctx, gx, gy, 71, 19.6, 0, 3.7, 54, NW, (az, z) => { const x = Math.abs(((az * 8) % 1) - 0.5), y = z % 10; return x < 0.17 && y > 3 && y < 9 && z < 44 ? '#54687a' : y < 1 ? shade(NW, 1.06) : z > 51 ? shade(NW, 0.86) : null; });
      dome3(ctx, gx, gy, 71, 19.6, 54, 4.3, 12, '#d9838e', { ribs: 12 });
      { const q = P(gx, gy, 71, 19.6, 65); cyl(ctx, q.x, q.y, 2, 4, '#e9d9c4', undefined, 'none'); dome(ctx, q.x, q.y - 4, 2.4, 3, '#7f9a90'); px(ctx, q.x - 0.25, q.y - 13, 0.5, 6, '#c9a13c'); }
      signY(ctx, gx, gy, 50, 21.7, 42, 16, 5, '#f1ede2', 'NEGRESCO', '#8a5a5a');
      for (let i = 4; i < 128; i += 9.5) { const q = P(gx, gy, i, 36); palm(ctx, q.x, q.y, 25); }
      // the blue chairs facing the sea
      for (let i = 2; i < 126; i += 3.4) { const q = P(gx, gy, i, 42.6); const BL = '#2f68a8'; px(ctx, q.x - 1.5, q.y - 3, 3, 0.75, '#4a86c4'); px(ctx, q.x + 0.5, q.y - 7, 0.5, 4, BL); px(ctx, q.x - 1.5, q.y - 7.5, 0.5, 4.5, BL); px(ctx, q.x - 1.5, q.y - 6.5, 2.5, 0.5, '#4a86c4'); px(ctx, q.x - 1.5, q.y - 5, 2.5, 0.5, '#4a86c4'); for (const d of [-1.5, 1]) px(ctx, q.x + d, q.y - 2.5, 0.5, 2.5, '#224e80'); }
      for (let k = 0; k < 7; k++) { const q = P(gx, gy, 8 + k * 17, 49); umbrella(ctx, q.x, q.y, pick(['#e9e4d6', '#3f78a8', '#d0a83c'], k), 5); poly(ctx, [[q.x + 5, q.y - 1], [q.x + 9, q.y + 1], [q.x + 6, q.y + 2.5], [q.x + 2, q.y + 0.5]], pick(['#b5443a', '#e9e4d6', '#3f78a8'], k)); }
    });
    surf(ctx, gx, gy, 0, 128, shore, f);
    cab(ctx, gx, gy, 20 + f * 3, 25);
    cab(ctx, gx, gy, 90 - f * 3, 29.4);
    crowd(ctx, gx, gy, 0, 37, 128, 5, 22, 5, 0, f);
    crowd(ctx, gx, gy, 4, 47, 120, 6, 10, 15, 0, 0);
    for (const [i, j] of [[40, 70], [100, 64]] as const) { const q = P(gx, gy, i, j); yacht(ctx, q.x, q.y + f * 0.5, 11, i); }
  }, 2, 2);
}

// ---------------------------------------------------------------- harbours: Marseille Vieux-Port, Funchal

/** Cruise liner seen from the side: tall white hull, balcony decks, funnel. */
function liner(ctx: C2, x: number, y: number, L: number) {
  hull(ctx, x, y, L, 4.4, 7, '#eef1f1', '#cfd4d2', '#2f5f8a');
  const W = { top: '#d9dedd', left: '#d3dadd', right: '#f4f6f5', edge: false, mat: 'none' as const };
  [[0.8, 1.44, 4], [0.76, 1.32, 4], [0.7, 1.16, 4], [0.5, 0.76, 3.4]].forEach(([s0, len, h], k) => {
    const z = 7 + k * 4, w = 3.5 - k * 0.35;
    B(ctx, x, y, -L * s0, -w, z, L * len, w * 2, h, W);
    wallY(ctx, x, y, w, -L * s0 + 0.6, -L * s0 + L * len - 0.6, z + 1, z + 3.2, (u, zz) => (zz < z + 1.5 ? '#aebbc2' : (u + 90) % 1.3 < 0.3 ? null : '#51687a'));
  });
  B(ctx, x, y, L * 0.3, -3.6, 19, 1.6, 7.2, 2.6, W);
  const q = P(x, y, -L * 0.3, 0, 22);
  poly(ctx, [[q.x - 4, q.y + 1], [q.x + 3, q.y + 1], [q.x + 1, q.y - 8], [q.x - 5, q.y - 8]], '#2f5f8a');
  px(ctx, q.x - 5, q.y - 9.5, 6, 2, '#b5443a');
  for (let u = -0.6; u < 0.6; u += 0.16) { const b = P(x, y, u * L, 3.8, 10); px(ctx, b.x - 1.5, b.y - 1.5, 3, 1.5, '#d98a3a'); }
}
function harbour(p: Params): LandmarkSprite {
  const s = Sv(p.style, 'marseille');
  return prop(128, 84, (ctx, gx, gy, f) => {
    if (s === 'funchal') {
      // steep green slopes dotted with white houses, the cable car, a wicker toboggan, the market, the harbour
      const hf = (i: number, j: number) => Math.max(0, (52 - j) * 2.5 + 7 * Math.sin(i / 11) + 10 * (fbm(i * 0.05, j * 0.05, 335) - 0.5)) * clamp((56 - j) / 6);
      water(ctx, gx, gy, 0, 56, 128, 28, f, '#2a6f96');
      ridge(ctx, gx, gy, 24, 448, (x) => 128 + 26 * Math.sin(x / 47) + 9 * Math.sin(x / 15), '#5a7a4c', { haze: 0.25, seed: 4 });
      still(ctx, (ctx) => {
        lawn(ctx, gx, gy, 0, 46, 128, 11, '#b9b0a0');
        terrain(ctx, gx, gy, 0, 0, 128, 57, hf, (i, j, h) => (h < 0.8 ? '' : Math.floor(h / 9 + vn(i * 0.1, 2, 336)) % 3 === 0 ? '#8aa258' : patch(i, j, 0.4) ? '#567a3c' : '#6d9148'), { rock: '#7f7460', strata: 0, steep: 4 });
        const items: [number, number, number][] = [];
        for (let k = 0; k < 62; k++) items.push([1 + (h2(k, 1) % 120), 2 + (h2(k, 2) % 44), k]);
        const kept: [number, number, number][] = [];
        for (const t of items) if (Math.abs(t[0] + 3 - 12) > 5 && kept.every((q) => Math.abs(q[0] - t[0]) > 6 || Math.abs(q[1] - t[1]) > 5)) kept.push(t);
        kept.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
        for (const [i, j, k] of kept) {
          const z = hf(i + 3, j + 5) - 1;
          if (k % 4 === 0) { const q = P(gx, gy, i, j, hf(i, j)); (k % 8 ? palm : tree)(ctx, q.x, q.y, k % 8 ? 14 : 6); continue; }
          B(ctx, gx, gy, i, j, z, 6, 4.6, 8, st(pick(['#f3f0e6', '#efe6d2', '#f6f4ee', '#ecd9b8'], k), 'plaster'));
          windowsY(ctx, gx, gy, i + 0.8, i + 5.6, j + 4.6, z + 2, z + 7, '#4f5f6a', 2, 9, undefined, 0.9, 3.5);
          windowsX(ctx, gx, gy, i + 6, j + 0.8, j + 4.2, z + 2, z + 7, '#4f5f6a', 2, 9, undefined, 0.9, 3.5);
          hip(ctx, gx, gy, i - 0.4, j - 0.4, z + 8, 6.8, 5.4, 3.4, TILE_RED);
        }
        // the paved toboggan street
        for (let j = 18; j < 50; j += 0.25) for (let u = 10; u < 14; u += 0.5) { const q = P(gx, gy, u, j, hf(u, j) + 0.3); px(ctx, q.x - 1, q.y - 1.5, 2, 2, u < 10.5 || u > 13.4 ? '#d3cbb9' : h2(Math.floor(u * 2), Math.floor(j * 2)) % 4 ? '#7d776c' : '#6b665c'); }
        // market stalls with flowers and fruit
        for (let k = 0; k < 7; k++) {
          const i = 28 + k * 11;
          B(ctx, gx, gy, i, 50.5, 0, 7.5, 3, 3.5, st('#8d6a4a', 'wood'));
          for (let m = 0; m < 26; m++) { const q = P(gx, gy, i + 0.4 + (m % 13) * 0.54, 51 + Math.floor(m / 13) * 1.4, 3.5); px(ctx, q.x - 0.5, q.y - 1.5 - (h2(m, k) % 2), 1.5, 1.5, pick(['#c8453c', '#e0b13c', '#d9799c', '#8a5aa0', '#dd8a3c', '#6d9a48'], h2(m, k, 2))); }
          for (const [u, v] of [[0, 3], [7.5, 3], [7.5, 0]]) { const q = P(gx, gy, i + u, 50.5 + v); px(ctx, q.x - 0.25, q.y - 12, 0.5, 12, '#5d4a3a'); }
          B(ctx, gx, gy, i - 0.4, 50, 12, 8.3, 4, 1, flat('#e9e1cc'));
          for (let u = 0; u < 8; u += 1.6) { const a = P(gx, gy, i - 0.2 + u, 50.2, 13), b = P(gx, gy, i - 0.2 + u, 54, 13); line(ctx, a.x, a.y, b.x, b.y, k % 2 ? '#b5443a' : '#4a7a52', 1); }
        }
        B(ctx, gx, gy, 0, 56, -3, 128, 1.4, 4, st('#a39a88'));
        for (const i of [110, 64, 20]) { const z = hf(i, 12 + (i - 20) * 0.35); const q = P(gx, gy, i, 12 + (i - 20) * 0.35, z); if (i !== 20) { px(ctx, q.x - 0.5, q.y - 22, 1, 22, '#59626a'); px(ctx, q.x - 3, q.y - 22, 6, 1, '#59626a'); } }
      });
      const c0 = P(gx, gy, 118, 50, 22), c1 = P(gx, gy, 20, 8, hf(20, 8) + 22);
      line(ctx, c0.x, c0.y, c1.x, c1.y, '#3a4248', 0.5);
      for (let k = 0; k < 6; k++) {
        const t = (k + f / 3) / 6, x = c0.x + (c1.x - c0.x) * t, y = c0.y + (c1.y - c0.y) * t;
        px(ctx, x, y, 0.5, 3, '#3a4248'); px(ctx, x - 2.5, y + 3, 5, 1, '#59626a'); px(ctx, x - 2.5, y + 4, 5, 2.5, '#5f7f92'); px(ctx, x, y + 4, 2.5, 2.5, '#a5c3d0'); px(ctx, x - 2.5, y + 6.5, 5, 1.5, k % 2 ? '#b5443a' : '#dfe3e2');
      }
      // wicker sledge steered by two carreiros in white and straw boaters
      const tj = 30 + f * 2, tq = P(gx, gy, 12, tj, hf(12, tj));
      B(ctx, tq.x, tq.y, -1.6, -2, 1, 3.2, 4, 3, st('#b98e54', 'none'));
      person(ctx, tq.x - 1, tq.y - 1, '#b5443a', SKIN[0]); person(ctx, tq.x + 2, tq.y - 1, '#3f78a8', SKIN[1]);
      for (const dx of [-7, 7]) { person(ctx, tq.x + dx, tq.y - 3, '#f0eee6', '#e0ac69'); px(ctx, tq.x + dx - 2, tq.y - 12.5, 4, 1, '#d9bf82'); }
      crowd(ctx, gx, gy, 24, 54.4, 84, 1.4, 14, 6, 0, f);
      const sp = P(gx, gy, 78, 70);
      liner(ctx, sp.x, sp.y, 30);
      return;
    }
    // Marseille: the basin full of masts, quays, the fish market and Notre-Dame de la Garde on its hill
    const hill = (x: number) => Math.max(swell(x, 128, 100, 116), 34 + 9 * Math.sin(x / 23));
    ridge(ctx, gx, gy, 24, 448, hill, '#8d9468', { kind: 'grass', rock: '#c2b59a', haze: 0.12 });
    still(ctx, (ctx) => {
      const nx = 139, ny = gy + Math.abs(nx - gx) / 2 - hill(nx) + 6;
      const strip = (x: number, y: number, w: number, h: number) => { for (let v = 0; v < h; v += 0.5) { const c = Math.floor(v / 2) % 2 ? '#e6dfcd' : '#9aa498'; px(ctx, x, y - v - 0.5, w * 0.55, 0.5, shade(c, 0.78)); px(ctx, x + w * 0.55, y - v - 0.5, w * 0.45, 0.5, c); } };
      // Romano-Byzantine basilica: striped stone, dome, bell tower and the gilded Virgin
      px(ctx, nx - 26, ny - 5, 48, 8, '#b5a88c'); px(ctx, nx - 26, ny - 6, 48, 1, '#d0c4a8');
      strip(nx - 20, ny - 5, 28, 16);
      for (let k = 0; k < 4; k++) { px(ctx, nx - 17 + k * 5, ny - 17, 2, 7, '#4c5458'); px(ctx, nx - 16.5 + k * 5, ny - 17.5, 1, 0.5, '#4c5458'); }
      cyl(ctx, nx - 12, ny - 19, 6, 5, '#d9d1bd'); dome(ctx, nx - 12, ny - 24, 6.4, 7, '#a9b0a8');
      strip(nx + 6, ny - 5, 11, 44);
      for (const y of [14, 26, 36]) { px(ctx, nx + 8, ny - 5 - y, 2, 6, '#4c5458'); px(ctx, nx + 13, ny - 5 - y, 2, 6, '#5a6468'); }
      px(ctx, nx + 5, ny - 50, 13, 1.5, '#efe9da');
      strip(nx + 8, ny - 50, 7, 8);
      px(ctx, nx + 9.5, ny - 61, 4, 4, '#c79a34'); px(ctx, nx + 10, ny - 70, 3, 9, '#d6aa40'); px(ctx, nx + 12, ny - 70, 1, 9, '#f2d67c'); ell(ctx, nx + 11.5, ny - 71.5, 1.5, 1.6, '#e8c052');
      lawn(ctx, gx, gy, 0, 0, 128, 23, '#c3b9a5');
      for (let i = 0; i < 128; i += 10.7) townHouse(ctx, gx, gy, i, 0, 10.1, 10, 25 + (h2(R(i), 4) % 12), pick(['#e6d9bc', '#dfc8a2', '#ead2a4', '#d9b58c', '#e8ddc8'], R(i)), { shut: pick(['#6f8f9a', '#7f9a7c', '#9a7a5a'], R(i)), shop: '#4a4640', iron: R(i) % 2 === 0 });
    });
    water(ctx, gx, gy, 14, 22, 100, 62, f, '#2f6a88');
    still(ctx, (ctx) => {
      B(ctx, gx, gy, 0, 22, 0, 14, 62, 3, st('#c3b9a5'));
      faceY(ctx, gx, gy, 14, 22.2, -3, 100, 3, '#8d8472');
    });
    // floating pontoons with moored boats either side
    for (const pj of [32, 48, 64]) {
      for (let i = 24; i < 104; i += 11.4) { const q = P(gx, gy, i, pj - 3.4); yacht(ctx, q.x, q.y + (f && h2(R(i), pj) % 2 ? 0.5 : 0), 9 + (h2(R(i), pj) % 3), h2(R(i), pj, 1)); }
      B(ctx, gx, gy, 18, pj, 0, 86, 1.4, 1.5, st('#a08462', 'wood'));
      for (let i = 20; i < 104; i += 9) { const q = P(gx, gy, i, pj + 1.4, 1.5); px(ctx, q.x, q.y - 4, 0.75, 4, '#dfe3e2'); }
      for (let i = 27; i < 100; i += 11.4) { const q = P(gx, gy, i, pj + 5); if (h2(R(i), pj, 5) % 5 === 0) boat(ctx, q.x, q.y, 11, pick(['#2f6f9f', '#b5443a', '#e9e4d6'], R(i)), ['#d9c79a']); else yacht(ctx, q.x, q.y + (f && h2(R(i), pj, 2) % 2 ? 0.5 : 0), 9 + (h2(R(i), pj, 3) % 3), h2(R(i), pj, 4)); }
    }
    still(ctx, (ctx) => {
      B(ctx, gx, gy, 114, 22, 0, 14, 62, 3, st('#c3b9a5'));
      for (let j = 26; j < 84; j += 5) { const q = P(gx, gy, 126, j, 3); px(ctx, q.x - 0.5, q.y - 2, 1.5, 2, '#2f353a'); }
      // the morning fish market
      for (let k = 0; k < 7; k++) {
        const i = 18 + k * 13.4;
        B(ctx, gx, gy, i, 16, 0, 8, 3.4, 4, st('#3f7a9a', 'none'));
        for (let m = 0; m < 14; m++) { const q = P(gx, gy, i + 0.8 + (m % 7), 16.8 + Math.floor(m / 7) * 1.4, 4.2); px(ctx, q.x - 1.5, q.y - 0.75, 3, 1, m % 3 ? '#c3ccd0' : '#c98a7a'); px(ctx, q.x - 1, q.y - 0.75, 1, 0.5, '#eef2f3'); }
        const u = P(gx, gy, i + 4, 17); umbrella(ctx, u.x, u.y, k % 2 ? '#b5443a' : '#e6e0cf', 8);
      }
    });
    crowd(ctx, gx, gy, 10, 12, 108, 9, 28, 3, 0, f);
    crowd(ctx, gx, gy, 2, 30, 10, 50, 8, 9, 3, f);
    crowd(ctx, gx, gy, 116, 26, 9, 54, 9, 19, 3, f);
  }, s === 'funchal' ? 3 : 2, 2);
}

// ---------------------------------------------------------------- Bordeaux: Place de la Bourse and the water mirror

function mirror(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const CR = '#dccdac', GL = '#4a5866';
    /** One bay of the façade: arcade, tall window with its mask keystone, mezzanine. */
    const bay = (u: number, z: number): string | null => {
      const t = (u % 4) - 2, x = Math.abs(t);
      if (z < 14) return inArch(t + 9, z, 9, 1.25, 0, 8) ? (x > 0.95 ? shade(CR, 0.6) : '#3f4650') : z > 12.6 ? shade(CR, 0.98) : z % 3 < 0.5 ? shade(CR, 0.66) : null;
      if (x > 1.65) return t > 0 ? shade(CR, 0.94) : shade(CR, 0.72);
      if (inArch(t + 9, z, 9, 0.95, 16, 24)) return Math.abs(x) < 0.15 || Math.abs(z - 21) < 0.3 ? '#dfe3e2' : GL;
      if (z > 26 && z < 28 && x < 0.4) return shade(CR, 1.1);
      if (z > 29.5 && z < 35 && x < 0.85) return Math.abs(x) < 0.15 ? '#dfe3e2' : GL;
      return z > 14.4 && z < 15.6 && x < 1.2 ? '#3a4046' : null;
    };
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 48, '#c7bda8');
      const pav = (i: number, j: number, a: number, b: number, h: number, o = 0) => {
        shadow(ctx, gx, gy, i, j, a, b, h);
        B(ctx, gx, gy, i, j, 0, a, b, h, st(CR));
        wallY(ctx, gx, gy, j + b, i, i + a, 0, h, (u, z) => bay(u - i + o, z));
        wallX(ctx, gx, gy, i + a, j, j + b, 0, h, (u, z) => { const c = bay(u - j, z); return c && shade(c, 1.2); });
        cornice(ctx, gx, gy, i, j, a, b, h - 1.5, CR, 2);
        hip(ctx, gx, gy, i, j, h + 0.5, a, b, 13, SLATE);
        for (let u = 4; u < a - 3; u += 8) { B(ctx, gx, gy, i + u, j + b - 3.6, h + 2, 2.2, 3, 5, st(CR, 'none')); windowsY(ctx, gx, gy, i + u + 0.5, i + u + 2.2, j + b - 0.6, h + 3, h + 7, GL, 3, 9); }
        for (const u of [0.18, 0.82]) chimney(ctx, gx, gy, i + a * u, j + b * 0.5, h + 9, 8, '#c9b896');
      };
      pav(16, 2, 96, 14, 38);
      // the central pavilion under its pediment
      B(ctx, gx, gy, 54, 14, 0, 20, 4, 41, st(CR));
      wallY(ctx, gx, gy, 18, 54, 74, 0, 38, (u, z) => bay(u - 54, z));
      cornice(ctx, gx, gy, 54, 14, 20, 4, 39.5, CR, 2);
      roofY(ctx, gx, gy, 53.4, 8, 42, 21.2, 10, 10, SLATE, CR);
      pedimentY(ctx, gx, gy, 53.6, 74.4, 18.2, 42, 10, shade(CR, 1.04));
      pav(16, 16, 16, 20, 38);
      pav(96, 16, 16, 20, 38);
      // the Three Graces fountain
      const fq = P(gx, gy, 64, 27);
      ell(ctx, fq.x, fq.y + 1, 17, 8.5, '#a79d88'); ell(ctx, fq.x, fq.y, 16, 8, '#cfc4ae'); ell(ctx, fq.x, fq.y - 0.5, 14, 7, '#5d94a8');
      cyl(ctx, fq.x, fq.y, 4, 9, '#b9ae98'); cyl(ctx, fq.x, fq.y - 9, 8, 2, '#6d7a6a', '#7fa9b4', 'none'); cyl(ctx, fq.x, fq.y - 10, 2.5, 6, '#a89d88');
      for (const dx of [-2.5, 2.5, 0]) { const g = dx ? '#55665a' : '#66786a'; px(ctx, fq.x + dx - 1, fq.y - 24, 2, 9, g); px(ctx, fq.x + dx + 0.5, fq.y - 24, 0.5, 9, shade(g, 1.4)); ell(ctx, fq.x + dx, fq.y - 25.2, 1.1, 1.3, shade(g, 1.15)); line(ctx, fq.x + dx, fq.y - 23, fq.x + dx * 1.8, fq.y - 28, g, 0.75); }
      ell(ctx, fq.x, fq.y - 29, 3, 1.2, '#5d6e60');
      for (let k = 0; k < 9; k++) { px(ctx, fq.x - 8 + k * 2, fq.y - 8 + (k % 2), 0.5, 6, '#cfe4ea'); }
      floor(ctx, gx, gy, 0, 37, 128, 10, (u, v) => (v > 40 && v < 45.6 ? (Math.abs(v - 41.4) < 0.25 || Math.abs(v - 44) < 0.25 ? '#a9b0b2' : (h2(Math.floor(u * 2), Math.floor(v * 2)) % 4 ? '#7d9a58' : '#6f8c4e')) : v < 40 ? '#6d7073' : null));
    });
    const ti = 10 + f * 3;
    // the tram, low and silver, with its long windows
    shadow(ctx, gx, gy, ti, 40.6, 36, 4.4, 10);
    for (const u of [0, 12.4, 24.8]) {
      B(ctx, gx, gy, ti + u, 40.6, 1, 11.8, 4.4, 9.5, { top: '#c9d0d3', left: '#97a6ae', right: '#d9e0e2', edge: false });
      wallY(ctx, gx, gy, 45, ti + u + 0.5, ti + u + 11.3, 2, 9, (w, z) => (z > 4 && z < 8.4 ? ((w - ti - u) % 3.6 < 0.4 ? null : '#33424f') : z < 3 ? '#5d6a72' : null));
    }
    faceX(ctx, gx, gy, ti + 36.6, 41.2, 4, 3.2, 5, '#33424f');
    // the granite slab under two centimetres of water, holding the façades upside down
    floor(ctx, gx, gy, 0, 47, 128, 37, (u, v) => {
      if (u < 1.5 || u > 126.5 || v < 48 || v > 82.8) return '#8d8980';
      // straight down on screen, as a real reflection falls
      const z = 2 * (v - 47), w = u - (v - 47) + (vn(z * 0.5, f * 2 + u * 0.04, 340) - 0.5) * 1.2 * (0.3 + z / 60);
      const top = w > 16 && w < 112 ? 38 : 0;
      let c = '#a8c0cb';
      if (z < top) { const b = bay(w - 16, z); c = b ? (b === GL || b === '#3f4650' ? '#77909e' : '#b8bdb4') : '#c3c4b6'; }
      else if (top && z < top + 12) c = '#8799a3';
      const n = h2(Math.floor((u - v) * 1.5), Math.floor(v * 2), 340 + f) % 60;
      return n === 0 ? '#eaf4f7' : n < 6 ? shade(c, 1.05) : c;
    });
    for (let k = 0; k < 7; k++) { const q = P(gx, gy, 14 + ((k * 23 + f * 6) % 96), 54 + (k % 3) * 9); for (let m = 0; m < 9; m++) ell(ctx, q.x - 9 + m * 2.2, q.y - 2 - (h2(m, k + f) % 5), 3.4, 2, 'rgba(240,247,249,0.28)'); }
    for (let k = 0; k < 24; k++) {
      // paddlers, each with a reflection
      const q = P(gx, gy, 8 + (h2(k, 8) % 112) + (k % 2 ? f : 0), 51 + (h2(k, 9) % 30)), c = pick(CLOTH, k);
      for (let y = 0; y < 9; y += 1) px(ctx, q.x - 1 + ((y + f) % 2) * 0.5, q.y + y, 2, 0.5, shade(c, 1.2));
      person(ctx, q.x, q.y, c, pick(SKIN, k));
    }
  }, 3, 2);
}

// ---------------------------------------------------------------- cathedrals: Strasbourg, Seville and the Giralda

function cathedral(p: Params): LandmarkSprite {
  const s = Sv(p.style, 'strasbourg');
  return prop(128, 84, (ctx, gx, gy, f) => {
    if (s === 'sevilla') {
      const OC = '#d3b988', DK = '#5a4c38', GI = '#bf8a5c', CRM = '#e6d9bc';
      still(ctx, (ctx) => {
        lawn(ctx, gx, gy, 0, 0, 128, 84, '#c5b89e');
        shadow(ctx, gx, gy, 16, 6, 84, 46, 50);
        // the largest Gothic hall church: chapels, double aisles, nave and transept stepping up
        const gothic = (i: number, j: number, a: number, b: number, z: number, h: number, step: number) => {
          B(ctx, gx, gy, i, j, z, a, b, h, st(OC));
          const face = (o: number, len: number) => (u: number, zz: number) => { const n = Math.max(1, Math.round(len / step)), w = len / n, t = ((u - o) % w) - w / 2, x = Math.abs(t), y = (zz - z) / h; if (x < w * 0.24 && y > 0.2 && y < 0.66 + 0.18 * Math.sqrt(Math.max(0, 1 - (x / (w * 0.24)) ** 2))) return x % 0.9 < 0.22 || (y > 0.64 && Math.floor(u * 2 + zz) % 2) ? shade(OC, 0.8) : DK; if (x < w * 0.3 && y > 0.18 && y < 0.72 + 0.18 * Math.sqrt(Math.max(0, 1 - (x / (w * 0.3)) ** 2))) return shade(OC, 0.98); return null; };
          wallY(ctx, gx, gy, j + b, i, i + a, z, z + h, face(i, a));
          wallX(ctx, gx, gy, i + a, j, j + b, z, z + h, face(j, b));
          cornice(ctx, gx, gy, i, j, a, b, z + h - 1.5, OC, 1.5);
          for (let u = 0; u < a; u += 0.8) { const q = P(gx, gy, i + u, j + b, z + h + 0.5); px(ctx, q.x, q.y - 2, 1, 2, shade(OC, Math.floor(u / 0.8) % 2 ? 0.9 : 1.08)); }
          for (let u = 0; u < b; u += 0.8) { const q = P(gx, gy, i + a, j + u, z + h + 0.5); px(ctx, q.x - 1, q.y - 2, 1, 2, shade(OC, Math.floor(u / 0.8) % 2 ? 0.95 : 1.14)); }
        };
        const pins = (i0: number, i1: number, j: number, z: number, h: number, step: number) => { for (let i = i0; i <= i1; i += step) pinnacle(ctx, gx, gy, i, j, z, h, OC, 1.3); };
        gothic(16, 8, 84, 44, 0, 28, 7);
        gothic(22, 13, 74, 34, 28, 16, 7);
        pins(24, 96, 13, 44, 13, 8);
        // flying buttresses from the aisle up to the nave
        gothic(26, 23, 66, 14, 44, 18, 7);
        gothic(54, 14, 14, 32, 44, 20, 8);
        roofX(ctx, gx, gy, 26, 23, 62, 66, 14, 3, '#b39a70');
        for (let i = 30; i < 92; i += 8) { if (i > 52 && i < 70) continue; for (let t = 0; t < 1; t += 0.02) { const q = P(gx, gy, i, 47 - t * 10, 46 + 12 * Math.sin(t * 1.57)); px(ctx, q.x - 0.5, q.y - 1.5, 1.5, 2, shade(OC, 1.02)); px(ctx, q.x - 0.5, q.y + 0.5, 1.5, 0.75, shade(OC, 0.66)); } }
        pins(26, 94, 46.5, 44, 16, 8);
        drum3(ctx, gx, gy, 61, 30, 64, 5.5, 8, OC, pierced(8, 1.5, 6.5, OC, DK));
        dome3(ctx, gx, gy, 61, 30, 72, 5.7, 6, '#b9a276', { ribs: 8 });
        for (let j = 14; j < 50; j += 8) pinnacle(ctx, gx, gy, 98, j, 28, 14, OC, 1.3);
        pins(18, 98, 51.4, 28, 15, 7);
        // the portal of the Assumption
        wallY(ctx, gx, gy, 52.2, 40, 56, 0, 30, (u, z) => { const x = Math.abs(u - 48), r = 20 + 9 * Math.sqrt(Math.max(0, 1 - (x / 7.4) ** 2)); if (x > 7.4 || z > r) return null; const k = Math.floor((r - z) / 1.6 + 0.01), e = Math.floor(7.4 - x); const m = Math.min(k, e); return m < 4 ? shade(OC, m % 2 ? 0.7 : 1) : z < 14 ? (x < 0.3 ? shade(OC, 0.9) : '#4a3324') : shade(OC, (Math.floor(u * 2) + Math.floor(z)) % 3 ? 0.84 : 0.62); });
        // the Giralda: Almohad shaft with sebka lattice and twin windows, Renaissance belfry, the Giraldillo
        shadow(ctx, gx, gy, 98, 52, 14, 14, 70);
        B(ctx, gx, gy, 98, 52, 0, 14, 14, 116, st(GI, 'brick'));
        const sebka = (o: number, dim: number) => (u: number, z: number) => {
          const x = u - o, y = z;
          if (y > 110) return y > 114 ? shade(CRM, dim) : Math.floor(x * 1.4) % 2 ? shade(GI, dim * 0.66) : shade(GI, dim * 1.1);
          if (y < 24) return null;
          const c = Math.abs(x - 7);
          if (c < 1.9) { const w = (y - 24) % 21; if (w > 4 && w < 13 + Math.sqrt(Math.max(0, 1 - ((c - 0.95) / 0.95) ** 2)) * 1.8) return c < 0.25 ? shade(CRM, dim) : '#3c2c20'; if (w > 2 && w < 17) return shade(CRM, dim * (w < 3 ? 1 : 0.9)); if (w < 1) return shade(GI, dim * 1.14); return null; }
          if (c > 2.6 && c < 6 && (y - 24) % 43 > 3 && (y - 24) % 43 < 38) { const e = (y - 24) % 43; if (c < 3 || c > 5.7 || e < 4 || e > 37) return shade(GI, dim * 1.14); return (Math.abs(((x * 2.4 + y) % 4) - 2) < 0.7 || Math.abs((((x * 2.4 - y) % 4) + 4) % 4 - 2) < 0.7) ? shade(GI, dim * 1.16) : shade(GI, dim * 0.62); }
          return null;
        };
        wallY(ctx, gx, gy, 66, 98, 112, 0, 116, sebka(98, 0.8));
        wallX(ctx, gx, gy, 112, 52, 66, 0, 116, sebka(52, 1));
        cornice(ctx, gx, gy, 98, 52, 14, 14, 115, CRM, 2);
        B(ctx, gx, gy, 99, 53, 117, 12, 12, 20, st(CRM));
        archesY(ctx, gx, gy, 100, 110.6, 65, 119, 2, 14, 2.6, '#4a3a2c');
        archesX(ctx, gx, gy, 111, 54, 64.6, 119, 2, 14, 2.6, '#4a3a2c');
        cornice(ctx, gx, gy, 99, 53, 12, 12, 136, CRM, 2);
        for (const [u, v] of [[99, 65], [111, 65], [111, 53]]) { const q = P(gx, gy, u, v, 138); px(ctx, q.x - 0.5, q.y - 6, 1.5, 6, '#59594a'); ell(ctx, q.x, q.y - 7, 1.6, 1.4, '#6a6a58'); }
        B(ctx, gx, gy, 101.4, 55.4, 138, 7.2, 7.2, 13, st(CRM));
        archesY(ctx, gx, gy, 102.4, 108, 62.6, 139, 1.8, 9, 2.4, '#4a3a2c');
        archesX(ctx, gx, gy, 108.6, 56.4, 62, 139, 1.8, 9, 2.4, '#4a3a2c');
        cornice(ctx, gx, gy, 101.4, 55.4, 7.2, 7.2, 150, CRM, 1.5);
        drum3(ctx, gx, gy, 105, 59, 151, 2.8, 9, CRM, pierced(8, 1, 7, CRM, '#4a3a2c'));
        drum3(ctx, gx, gy, 105, 59, 160, 1.9, 6, CRM, pierced(6, 1, 5, CRM, '#4a3a2c'));
        dome3(ctx, gx, gy, 105, 59, 166, 2.1, 4, '#c9b78e', {});
        const tq = P(gx, gy, 105, 59, 170);
        px(ctx, tq.x - 0.75, tq.y - 11, 2, 10, '#8a7a40'); px(ctx, tq.x + 0.5, tq.y - 11, 0.75, 10, '#c9b05a'); ell(ctx, tq.x, tq.y - 12.3, 1.2, 1.4, '#b59c4c'); line(ctx, tq.x + 1, tq.y - 8, tq.x + 4, tq.y - 15, '#8a7a40', 0.5); px(ctx, tq.x + 3, tq.y - 15, 3, 3.5, '#a08c48');
        // orange trees
        for (let k = 0; k < 9; k++) { const q = P(gx, gy, 6 + k * 13, 72 + (k % 2) * 6); tree(ctx, q.x, q.y, 7, '#47743a'); for (let m = 0; m < 9; m++) px(ctx, q.x - 5 + (h2(m, k) % 11), q.y - 7 - (h2(k, m) % 10), 1, 1, m % 3 ? '#e08a2c' : '#f0a850'); }
      });
      // horse carriage with yellow wheels
      const cq = P(gx, gy, 40 + f * 2, 64);
      horse(ctx, cq.x + 14, cq.y + 6, '#cfc4b0', 1, undefined, f);
      poly(ctx, [[cq.x - 9, cq.y - 12], [cq.x + 6, cq.y - 5], [cq.x + 5, cq.y], [cq.x - 8, cq.y - 6]], '#24282c'); poly(ctx, [[cq.x - 10, cq.y - 19], [cq.x - 4, cq.y - 17], [cq.x - 5, cq.y - 9], [cq.x - 9, cq.y - 11]], '#33383d');
      line(ctx, cq.x + 5, cq.y - 3, cq.x + 14, cq.y + 1, '#3a2e24', 0.5);
      for (const [dx, dy] of [[-6, -3], [4, 1]]) { ell(ctx, cq.x + dx, cq.y + dy, 3.4, 3.6, '#d0a53a'); ell(ctx, cq.x + dx, cq.y + dy, 2.4, 2.6, '#a59a88'); for (let k = 0; k < 4; k++) line(ctx, cq.x + dx - 2.6 * Math.cos(k * 0.785), cq.y + dy - 2.6 * Math.sin(k * 0.785), cq.x + dx + 2.6 * Math.cos(k * 0.785), cq.y + dy + 2.6 * Math.sin(k * 0.785), '#d0a53a', 0.5); }
      person(ctx, cq.x - 1, cq.y - 6, '#b5443a', SKIN[1]);
      crowd(ctx, gx, gy, 20, 54, 70, 12, 16, 4, 0, f);
      return;
    }
    // Strasbourg: rose sandstone west front, the single openwork spire, timbered houses and the Ill
    const PK = '#bb8573', DK = '#4a3835', GL = '#4d4a5c', ZP = 98;
    water(ctx, gx, gy, 0, 69, 128, 15, f, '#4f7a78');
    still(ctx, (ctx) => {
      cobbles(ctx, gx, gy, 0, 0, 128, 67, '#a89a88', 1.5);
      B(ctx, gx, gy, 0, 67, 0, 128, 2, 4, st('#a08d7c'));
      const RED = ['#a4523c', '#9a4a36', '#8f4a3a'], PL = ['#ebe2cc', '#e3c9a0', '#dcb9a4', '#e8dcc0', '#c9cfc4'];
      timberHouse(ctx, gx, gy, 0, 4, 11, 16, 26, PL[0], RED[0], 16);
      timberHouse(ctx, gx, gy, 0, 24, 11, 14, 24, PL[1], RED[1], 16);
      // nave with traceried windows, buttresses, green copper roof; lower aisle in front
      shadow(ctx, gx, gy, 14, 14, 78, 28, 60);
      const nave = (o: number, w: number, z0: number, h: number, zt: number) => (u: number, z: number) => { const t = ((u - o) % w) - w / 2, x = Math.abs(t), y = z - z0, top = h * 0.66 + h * 0.18 * Math.sqrt(Math.max(0, 1 - (x / 2.3) ** 2)); if (x < 2.3 && y > h * 0.14 && y < top) return x % 1.1 < 0.25 || (y > h * 0.6 && Math.floor(u * 2 + z) % 2) ? shade(PK, 0.86) : pick([GL, '#5a4a62', '#46586a'], h2(Math.floor(u * 2), Math.floor(z / 3), 5)); if (x < 2.8 && y > h * 0.12 && y < top + 1.4) return shade(PK, 0.96); return z > zt - 2 ? shade(PK, Math.floor(u * 1.5) % 2 ? 0.94 : 0.7) : null; };
      B(ctx, gx, gy, 12, 18, 0, 66, 16, 50, st(PK));
      wallY(ctx, gx, gy, 34, 12, 78, 20, 50, nave(12, 7.3, 20, 30, 50));
      roofX(ctx, gx, gy, 12, 18, 50, 66, 16, 13, '#6f9a86', PK);
      B(ctx, gx, gy, 12, 34, 0, 66, 7, 24, st(PK));
      wallY(ctx, gx, gy, 41, 12, 78, 0, 24, nave(12, 7.3, 0, 24, 24));
      B(ctx, gx, gy, 12, 34, 24, 66, 7, 1.5, st('#6f9a86', 'none'));
      for (let i = 12; i < 80; i += 7.3) {
        B(ctx, gx, gy, i - 0.7, 41, 0, 1.4, 2.4, 28, st(PK)); pinnacle(ctx, gx, gy, i, 42, 28, 13, PK, 1.3);
        for (let t = 0; t < 1; t += 0.03) { const q = P(gx, gy, i, 42 - t * 8, 31 + 13 * Math.sin(t * 1.57)); px(ctx, q.x - 0.5, q.y - 1, 1.5, 1.75, shade(PK, 1.02)); px(ctx, q.x - 0.5, q.y + 0.75, 1.5, 0.5, shade(PK, 0.6)); }
      }
      // west front, three storeys of free-standing tracery
      B(ctx, gx, gy, 78, 9, 0, 16, 36, ZP, st(PK));
      const lancets = (u: number, z: number, dim: number) => { const t = (u % 1.7) - 0.85, y = z % 24; return Math.abs(t) < 0.42 ? (y > 21 ? shade(PK, dim * 0.8) : shade(PK, dim * 0.58)) : y > 22.6 ? shade(PK, dim * 0.98) : shade(PK, dim * 1.1); };
      const front = (o: number, dim: number, rose: boolean) => (u: number, z: number) => {
        const v = u - o, w = rose ? 36 / 3 : 16, bayN = Math.floor(v / w), t = (v % w) - w / 2, x = Math.abs(t);
        if (z % 33 > 30.6 || z > ZP - 2) return shade(PK, dim * (z % 33 > 32 ? 1.14 : z % 1.6 < 0.8 ? 0.7 : 1));
        if (x > w / 2 - 1.2) return shade(PK, dim * (t > 0 ? 0.86 : 1.14) * (z % 9 < 0.7 ? 0.8 : 1));
        if (z < 31) {
          // the gabled portals with their ranks of figures
          const hw = rose ? (bayN === 1 ? 4.4 : 3.6) : 4, sp = bayN === 1 && rose ? 12 : 10, top = sp + hw * 2.2 * Math.sqrt(Math.max(0, 1 - (x / hw) ** 2));
          if (x < hw && z < top) { const e = Math.min((hw - x) * 1.5, (top - z) * 0.6); return e < 3 ? shade(PK, dim * (Math.floor(e * 1.3) % 2 ? 0.66 : 1.06)) : z < 9 ? (x < 0.25 ? shade(PK, dim) : DK) : shade(PK, dim * ((Math.floor(u * 3) + Math.floor(z)) % 3 ? 0.94 : 0.62)); }
          const gab = 30 - x * 3.2;
          return z < gab && z > gab - 1.4 ? shade(PK, dim * 1.2) : z < gab ? shade(PK, dim * ((Math.floor(u * 2) + Math.floor(z / 1.5)) % 2 ? 0.72 : 0.98)) : lancets(v, z, dim);
        }
        if (rose && bayN === 1 && z < 64) {
          const d = Math.hypot(x * 2.3, z - 47), a = (Math.atan2(z - 47, t * 2.3) / 6.283) * 16;
          if (d < 12.6) { if (d > 11.4) return shade(PK, dim * 1.18); if (d < 2) return '#b08a4a'; if (Math.abs(a - Math.round(a)) < 0.1 + 0.3 / d || Math.abs(d - 7) < 0.4) return shade(PK, dim * 1.1); return pick(['#6a4a7a', '#4a5a8a', '#8a4a4a', '#50507c'], Math.floor(a + 20) + (d > 7 ? 1 : 0)); }
          return lancets(v, z, dim);
        }
        const y = z % 33, tw = y > 3 && y < 21 + 6 * Math.sqrt(Math.max(0, 1 - (x / 2.8) ** 2));
        if (x < 2.8 && tw) return x % 1.4 < 0.28 || (y > 20 && Math.floor(u * 2 + z) % 2) ? shade(PK, dim * 1.04) : DK;
        return lancets(v, z, dim);
      };
      wallX(ctx, gx, gy, 94, 9, 45, 0, ZP, front(9, 1, true));
      wallY(ctx, gx, gy, 45, 78, 94, 0, ZP, front(78, 0.8, false));
      cornice(ctx, gx, gy, 78, 9, 16, 36, ZP - 1, PK, 1.5);
      for (const [i, j] of [[78, 21], [94, 9], [94, 21], [94, 33], [94, 45], [78, 45]] as const) pinnacle(ctx, gx, gy, i, j, ZP - 2, 13, PK, 1.4);
      // the little watchman's house on the platform, the octagon and the stepped openwork spire on the north tower
      B(ctx, gx, gy, 82, 13, ZP, 6, 6, 7, st('#c9a892')); hip(ctx, gx, gy, 81.6, 12.6, ZP + 7, 6.8, 6.8, 5, '#a4523c');
      const ci = 86, cj = 37.5;
      drum3(ctx, gx, gy, ci, cj, ZP, 5.4, 48, PK, (az, z) => { const x = Math.abs(((az * 8) % 1) - 0.5), y = z % 48; if (x > 0.4) return shade(PK, 1.12); if (z % 24 > 21.6) return shade(PK, 1.05); return (y < 40 ? x < 0.27 && z > 4 && y < 38 + (0.27 - x) * 12 : false) ? (x < 0.05 ? shade(PK, 1) : '#6d5658') : null; });
      for (let k = 0; k < 4; k++) { const a = k * 1.571 + 0.785, i = ci + Math.cos(a) * 6.6, j = cj + Math.sin(a) * 6.6; if (k === 2) continue; drum3(ctx, gx, gy, i, j, ZP, 1.5, 46, PK, (az, z) => (Math.abs((((az * 5 + z * 0.09) % 1) + 1) % 1 - 0.5) < 0.17 ? '#6d5658' : z % 9 < 1 ? shade(PK, 1.14) : null)); pinnacle(ctx, gx, gy, i, j, ZP + 46, 13, PK, 1.2); }
      const sq = P(gx, gy, ci, cj, ZP + 48);
      ell(ctx, sq.x, sq.y, 15, 7.5, shade(PK, 1.08)); ell(ctx, sq.x, sq.y - 1, 13.5, 6.5, shade(PK, 0.7));
      lathe(ctx, sq.x, sq.y + 4, 66, (t) => { const k = Math.floor(t * 8), r = 13.5 * Math.pow(1 - k / 8, 0.92); return Math.max(0.8, r * (1 - (t * 8 - k) * 0.12)); }, (t, az) => { const y = (t * 8) % 1, x = ((az * 16) % 1 + 1) % 1; return y > 0.86 ? shade(PK, 1.16) : y < 0.1 ? shade(PK, 0.7) : x < 0.42 ? '#6d5658' : shade(PK, 1.02); });
      px(ctx, sq.x - 0.5, sq.y - 72, 1, 10, shade(PK, 1.1)); px(ctx, sq.x - 2, sq.y - 69, 4, 1, shade(PK, 1.1));
      for (const [i, j, k] of [[104, 6, 2], [116, 6, 0], [104, 26, 1], [116, 26, 4]] as const) timberHouse(ctx, gx, gy, i, j, 11, 14, 22 + k, PL[k], RED[k % 3], 14);
      for (const [i, k] of [[2, 3], [15, 1], [28, 0], [41, 2], [54, 4], [67, 0], [104, 3], [116, 1]] as const) timberHouse(ctx, gx, gy, i, 53, 11.6, 11, 19 + (k % 3) * 2, PL[k], RED[k % 3], 12);
      for (let i = 4; i < 78; i += 4) { const q = P(gx, gy, i, 68.4, 4); px(ctx, q.x - 1, q.y - 1.5, 2.5, 1.5, i % 8 ? '#c8453c' : '#d9799c'); px(ctx, q.x - 1, q.y - 0.5, 2.5, 1, '#5d8a48'); }
      for (const i of [84, 92]) { const q = P(gx, gy, i, 64); tree(ctx, q.x, q.y, 8, '#5f8a48'); }
    });
    crowd(ctx, gx, gy, 96, 10, 7, 42, 14, 6, 0, f);
    crowd(ctx, gx, gy, 80, 47, 22, 16, 9, 16, 0, f);
    const bq = P(gx, gy, 60 + f * 2, 76);
    riverBoat(ctx, bq.x, bq.y);
  }, 2, 2);
}

// ---------------------------------------------------------------- Annecy

function swan(ctx: C2, x: number, y: number) {
  ell(ctx, x, y + 0.5, 3.5, 1.5, 'rgba(20,60,70,0.3)');
  ell(ctx, x, y - 1, 3, 1.6, '#dfe4e4'); ell(ctx, x - 0.5, y - 1.6, 2.4, 1, '#ffffff');
  line(ctx, x + 2, y - 1.5, x + 3, y - 4, '#ffffff', 0.75); line(ctx, x + 3, y - 4, x + 2.5, y - 6, '#ffffff', 0.75);
  px(ctx, x + 2.5, y - 6.5, 1.5, 1, '#ffffff'); px(ctx, x + 4, y - 6, 1, 0.75, '#d9822c');
}
function annecy(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    ridge(ctx, gx, gy, 24, 448, (x) => Math.max(swell(x, 130, 110, 120), swell(x, 268, 120, 150), swell(x, 390, 100, 104)) + 5 * Math.sin(x / 9), '#7a8a6c', { kind: 'rock', haze: 0.35, rock: '#a39c8e' });
    ridge(ctx, gx, gy, 24, 448, (x) => 38 + 10 * Math.sin(x / 41) + 5 * Math.sin(x / 13), '#54744a', { haze: 0.12 });
    still(ctx, (ctx) => { lawn(ctx, gx, gy, 0, 0, 128, 68, '#b9b0a0'); });
    water(ctx, gx, gy, 0, 34, 128, 14, f, '#4f9a94');
    water(ctx, gx, gy, 0, 68, 128, 16, f, '#4aa0ac');
    still(ctx, (ctx) => {
      // the arcaded pastel houses of the Thiou on both banks, the castle over the roofs
      const PC = ['#e6bd94', '#e8d08e', '#dfb3a4', '#b9c8c4', '#ece2cc', '#d9a07a', '#c9b7c4'];
      const CS = '#c3b69c';
      B(ctx, gx, gy, 10, 0, 0, 34, 11, 46, st(CS)); windowsY(ctx, gx, gy, 13, 42, 11, 24, 44, '#4b4c4a', 5, 10); hip(ctx, gx, gy, 9.4, -0.6, 46, 35.2, 12.2, 13, '#8a5a48');
      B(ctx, gx, gy, 6, 1, 0, 9, 9, 62, st(CS)); battlements(ctx, gx, gy, 6, 1, 9, 9, 62, CS, 3, 2.4); windowsY(ctx, gx, gy, 8, 14, 10, 30, 60, '#4b4c4a', 4, 12); hip(ctx, gx, gy, 6.6, 1.6, 62, 7.8, 7.8, 9, '#8a5a48');
      const row = (j: number, b: number) => { for (let i = 0, k = 0; i < 126; i += 10.6, k++) { if (j > 40 && i > 41 && i < 72) continue; townHouse(ctx, gx, gy, i, j, 10, b, 25 + (h2(k, j) % 11), pick(PC, h2(k, j, 3)), { roof: k % 3 ? '#9a6248' : '#7f6a5a', rh: 7, shop: '#4f463c', shut: pick(['#5f8a76', '#7a8fa0', '#a86a52', '#8a7a5c'], k) }); } };
      row(15, 17);
      faceY(ctx, gx, gy, 0, 34, -1, 128, 2, '#8d8472');
      for (let i = 1; i < 128; i += 1.8) { const q = P(gx, gy, i, 33.8, 1); px(ctx, q.x, q.y - 3.5, 0.5, 3.5, '#33393d'); if (Math.floor(i / 9) % 2 === 0) { px(ctx, q.x - 1, q.y - 4.5, 2.5, 1.5, pick(['#c8453c', '#d9799c', '#e0b13c'], R(i))); px(ctx, q.x - 1, q.y - 3, 2.5, 1, '#5d8a48'); } }
      // Palais de l'Isle: the old stone prison standing in the canal like a ship, prow upstream
      const IS = '#cdbf9f';
      B(ctx, gx, gy, 46, 36, 0, 24, 10, 22, st(IS));
      windowsY(ctx, gx, gy, 48, 69, 46, 7, 21, '#4a4a48', 3.6, 8, undefined, 1.4, 4.5);
      B(ctx, gx, gy, 48, 37, 22, 7, 7, 15, st(IS)); windowsY(ctx, gx, gy, 50, 54, 44, 25, 35, '#4a4a48', 3, 9); windowsX(ctx, gx, gy, 55, 39, 43, 25, 35, '#4a4a48', 3, 9); hip(ctx, gx, gy, 47.4, 36.4, 37, 8.2, 8.2, 9, '#7a5a4a');
      wallSeg(ctx, gx, gy, 70, 46, 79, 41, 0, 22, (u, z) => ((u % 3.4) > 1.3 && u % 3.4 < 2.6 && z % 8 > 2 && z % 8 < 6.4 && z > 6 ? '#4a4a48' : z % 3 < 0.5 || (u + Math.floor(z / 3) * 1.3) % 2.6 < 0.2 ? shade(IS, 0.78) : shade(IS, z < 2 ? 0.7 : 0.88)));
      { const a = P(gx, gy, 55, 41, 31), pr = P(gx, gy, 79.6, 41, 22), l = P(gx, gy, 55, 46.6, 22), m = P(gx, gy, 70, 46.6, 22), r = P(gx, gy, 71, 41, 30); poly(ctx, [[l.x, l.y], [m.x, m.y], [r.x, r.y], [a.x, a.y]], '#7f5c4a'); poly(ctx, [[m.x, m.y], [pr.x, pr.y], [r.x, r.y]], '#97705a'); for (let t = 0.12; t < 1; t += 0.13) { line(ctx, l.x + (a.x - l.x) * t, l.y + (a.y - l.y) * t, m.x + (r.x - m.x) * t, m.y + (r.y - m.y) * t, '#6a4a3c', 0.5); line(ctx, m.x + (r.x - m.x) * t, m.y + (r.y - m.y) * t, pr.x + (r.x - pr.x) * t, pr.y + (r.y - pr.y) * t, '#80604c', 0.5); } }
      // flowered bridges over the canal
      for (const bi of [22, 98]) {
        B(ctx, gx, gy, bi, 33, 2.5, 7, 16, 1.5, st('#bfb49c'));
        wallX(ctx, gx, gy, bi + 7, 33, 49, 0, 7, (u, z) => { const t = (u - 41) / 7; if (z < 2.6 * Math.sqrt(Math.max(0, 1 - t * t))) return null; return z > 4 ? (z > 6.2 || u % 1 < 0.25 ? '#33393d' : null) : '#a89c84'; });
        for (let m = 0; m < 16; m += 1.4) { const q = P(gx, gy, bi + 7, 33 + m, 6.4); px(ctx, q.x - 1.5, q.y - 1.5, 2.5, 1.5, pick(['#c8453c', '#d9799c', '#e0b13c', '#8a5aa0'], R(m * 3))); px(ctx, q.x - 1.5, q.y, 2.5, 1, '#5d8a48'); }
      }
      row(51, 14);
      faceY(ctx, gx, gy, 0, 68, -1, 128, 2, '#8d8472');
      for (const i of [46, 58, 68]) { const q = P(gx, gy, i, 62); tree(ctx, q.x, q.y, 8, '#5f8a48'); }
    });
    for (let k = 0; k < 7; k++) { const q = P(gx, gy, 8 + k * 17 + f * 0.6, 74 + (k % 2) * 5); swan(ctx, q.x, q.y); }
    { const q = P(gx, gy, 84 + f, 79); rowboat(ctx, q.x, q.y, 2); }
    crowd(ctx, gx, gy, 42, 51, 30, 14, 13, 2, 0, f);
    crowd(ctx, gx, gy, 23, 34, 5, 14, 3, 12, 4, f);
    crowd(ctx, gx, gy, 99, 34, 5, 14, 3, 14, 4, f);
  }, 2, 2);
}

// ---------------------------------------------------------------- Château de Chenonceau

function chenonceau(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const WS = '#e3d8c0', GL = '#46525e';
    ridge(ctx, gx, gy, 24, 448, (x) => 26 + 8 * Math.sin(x / 31) + 4 * Math.sin(x / 11), '#5d7f48', { haze: 0.1, rock: '#6d8552' });
    still(ctx, (ctx) => {
      // Diane's garden left, Catherine's right: box-edged lawns, scrolls of santolina, clipped yews
      floor(ctx, gx, gy, 0, 0, 128, 36, (u, v) => {
        const g = (x0: number, w: number) => { const x = (u - x0) / w, y = (v - 3) / 27; if (x < 0 || x > 1 || y < 0 || y > 1) return '#d6c8a6'; const d = Math.min(x, 1 - x) * w, e = Math.min(y, 1 - y) * 27; if (d < 0.8 || e < 0.8) return '#4a6f3a'; const cx = Math.abs(x - 0.5) * w, cy = Math.abs(y - 0.5) * 27, r = Math.hypot(cx, cy); if (r < 2.6) return r < 2 ? '#6fa0b0' : '#cfc4ac'; if (cx < 1 || cy < 1 || Math.abs(cx - cy * (w / 27)) < 1.1) return '#dccfae'; const sw = Math.hypot(cx - w * 0.28, cy - 7); return sw < 4 && sw > 3.1 ? '#a9b48c' : sw < 1.6 ? '#c56a86' : h2(Math.floor(u * 2), Math.floor(v * 2)) % 6 ? '#7ea552' : '#729a4a'; };
        return u < 42 ? g(3, 34) : u > 74 ? g(80, 44) : '#d6c8a6';
      });
      for (const [i0, w] of [[3, 34], [80, 44]]) for (const [u, v] of [[0.06, 5], [0.94, 5], [0.06, 28], [0.94, 28], [0.5, 5], [0.5, 28]]) { const q = P(gx, gy, i0 + w * u, v); cone(ctx, q.x, q.y, 2.4, 8, '#456a3a'); }
    });
    water(ctx, gx, gy, 0, 36, 128, 36, f, '#557f78');
    still(ctx, (ctx) => {
      const mt = P(gx, gy, 39, 28);
      cyl(ctx, mt.x, mt.y, 7, 38, shade(WS, 0.95)); for (const z of [12, 24]) px(ctx, mt.x + 1, mt.y - z - 3, 1.5, 5, GL);
      cyl(ctx, mt.x, mt.y - 38, 8, 3, WS, undefined, 'none'); cone(ctx, mt.x, mt.y - 41, 8, 16, SLATE);
      // the square logis on its two piers: corner turrets, tall dormers, steep slates
      shadow(ctx, gx, gy, 48, 16, 20, 20, 30);
      B(ctx, gx, gy, 48, 16, 0, 20, 20, 40, st(WS));
      const fen = (o: number) => (u: number, z: number) => { const t = ((u - o) % 5) - 2.5, x = Math.abs(t); if (z > 7 && z % 14 > 7.4 - (z > 21 ? 0 : 0) && z % 14 < 13.4 && x < 1.1) return x < 0.18 || Math.abs((z % 14) - 11.4) < 0.3 ? shade(WS, 1.04) : GL; if (z > 7 && z % 14 > 6.8 && x < 1.5 && z < 36) return shade(WS, 0.98); return z % 14 < 1 && z > 12 ? shade(WS, 0.98) : null; };
      wallY(ctx, gx, gy, 36, 50, 66, 0, 39, (u, z) => { const c = fen(50.5)(u, z); return c === GL || !c ? c : shade(c, 0.86); });
      wallX(ctx, gx, gy, 68, 18, 34, 0, 39, fen(18.5));
      cornice(ctx, gx, gy, 48, 16, 20, 20, 38.5, WS, 2);
      hip(ctx, gx, gy, 48, 16, 40, 20, 20, 20, SLATE);
      for (const u of [52, 60]) { B(ctx, gx, gy, u, 32, 40, 4, 4, 8, st(WS)); windowsY(ctx, gx, gy, u + 1, u + 4, 36, 42, 47, GL, 4, 9, undefined, 1.8, 5); roofY(ctx, gx, gy, u - 0.3, 29, 48, 4.6, 7.2, 7, SLATE, WS); const q = P(gx, gy, u + 2, 36.2, 55); px(ctx, q.x - 0.5, q.y - 4, 1, 4, WS); }
      for (const v of [20, 28]) { B(ctx, gx, gy, 64, v, 40, 4, 4, 8, st(WS)); windowsX(ctx, gx, gy, 68, v + 1, v + 4, 42, 47, GL, 4, 9, undefined, 1.8, 5); roofX(ctx, gx, gy, 61, v - 0.3, 48, 7.2, 4.6, 7, SLATE, WS); }
      for (const [i, j] of [[53, 22], [61, 24], [56, 29]] as const) { B(ctx, gx, gy, i, j, 46, 2.4, 2, 20, st(WS)); cornice(ctx, gx, gy, i, j, 2.4, 2, 64.5, WS, 1); }
      for (const [ti, tj] of [[68, 16], [48, 36], [68, 36]] as const) { const q = P(gx, gy, ti, tj, 14); for (let y = 0; y < 5; y += 0.5) px(ctx, q.x - 5 + (1 - y / 5) * 4, q.y - y + 2, 10 - (1 - y / 5) * 8, 0.5, shade(WS, 0.6 + y * 0.06)); drum3(ctx, gx, gy, ti, tj, 17, 1.9, 30, WS, (az, z) => (Math.abs(((az * 4) % 1) - 0.6) < 0.07 && z % 12 > 6 ? GL : z > 28 || Math.abs(z - 14) < 0.7 ? shade(WS, 1.1) : null)); cone(ctx, q.x, q.y - 32.5, 6.4, 18, SLATE); px(ctx, q.x - 0.25, q.y - 54, 0.5, 5, '#c9a13c'); }
      // the long gallery striding over the Cher on five arches with cutwater piers
      const R0 = 36, R1 = 72;
      B(ctx, gx, gy, 52, R0, 11, 12, R1 - R0, 25, st(WS));
      wallX(ctx, gx, gy, 64, R0, R1, 0, 36, (u, z) => {
        const n = (R1 - R0) / 5, t = ((u - R0) % n) - n / 2, x = Math.abs(t);
        if (z < 11) { const a = 9.4 * Math.sqrt(Math.max(0, 1 - (x / 2.7) ** 2)); return z < a ? '#2e4644' : z < a + 1.2 ? shade(WS, 1.02) : z % 3 < 0.5 ? shade(WS, 0.74) : shade(WS, 0.88); }
        if (z < 12.4 || Math.abs(z - 24) < 0.7 || z > 34) return shade(WS, 1.08);
        const w = ((u - R0) % (n / 2)) - n / 4, y = Math.abs(w);
        if (z < 24) return inArch(w + 9, z, 9, 0.95, 14, 20.4) ? (y < 0.14 ? '#dfe3e2' : GL) : y > 1.5 ? shade(WS, 0.98) : null;
        return y < 0.85 && z > 25.6 && z < 32 ? (y < 0.14 ? '#dfe3e2' : GL) : y < 1.2 && z > 25 && z < 33.4 ? shade(WS, 1.1) : null;
      });
      wallY(ctx, gx, gy, R1, 52, 64, 0, 36, (u, z) => { const x = Math.abs(u - 58); return z < 11 ? shade(WS, 0.7) : inArch(u, z, 58, 1.6, 11, 18) ? '#4a3a2c' : x > 2.4 && x < 4.2 && z % 12 > 3 && z % 12 < 9 && z > 24 ? GL : null; });
      for (let k = 1; k < 5; k++) { const v = R0 + (k * (R1 - R0)) / 5; const q = P(gx, gy, 64, v); for (let y = 0; y < 12; y += 0.5) { px(ctx, q.x - 3, q.y - y + 1, 3, 0.5, shade(WS, 0.72)); px(ctx, q.x, q.y - y + 1 - 0.5, 2, 0.5, shade(WS, 0.98)); } ell(ctx, q.x - 0.5, q.y - 11, 2.8, 1.4, shade(WS, 1.08)); }
      hip(ctx, gx, gy, 51.4, R0, 36, 13.2, R1 - R0 + 0.6, 11, SLATE);
      for (let k = 0; k < 5; k++) { const v = R0 + 3.6 + k * 7.2; B(ctx, gx, gy, 61.4, v - 1.3, 36, 3, 2.6, 5, st(WS, 'none')); ell(ctx, P(gx, gy, 64.4, v, 39.5).x, P(gx, gy, 64.4, v, 39.5).y, 1.4, 1.8, GL); roofX(ctx, gx, gy, 59.5, v - 1.6, 41, 5.2, 3.2, 2.6, SLATE, WS); }
      lawn(ctx, gx, gy, 0, 72, 128, 12, '#7ba050');
      faceY(ctx, gx, gy, 0, 72, 0, 0.1, 0.1, '#7ba050');
      for (let i = 3; i < 128; i += 10) { if (i > 50 && i < 68) continue; const q = P(gx, gy, i, 77 + (h2(i, 3) % 4)); i % 4 ? tree(ctx, q.x, q.y, 8, '#4f7a3a') : poplar(ctx, q.x, q.y, 26); }
    });
    for (const [i, j] of [[22, 50], [96, 58], [30, 64]] as const) { const q = P(gx, gy, i + f * 1.5, j); rowboat(ctx, q.x, q.y, 2); }
    for (const [i, j] of [[80, 46], [86, 48]] as const) { const q = P(gx, gy, i + f, j); swan(ctx, q.x, q.y); }
    crowd(ctx, gx, gy, 68, 6, 10, 28, 9, 4, 0, f);
    crowd(ctx, gx, gy, 40, 8, 8, 14, 4, 14, 0, f);
  }, 2, 2);
}

// ---------------------------------------------------------------- Avignon

function avignon(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const PS = '#d2bd92', DK = '#4b4032', Z = 8;
    water(ctx, gx, gy, 0, 48, 128, 36, f, '#5a8a8a');
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 48, '#c0b08c');
      B(ctx, gx, gy, 0, 0, 0, 128, 46, Z, { top: '#c6b692', left: '#a18e6c', right: '#b39f7a', edge: false });
      lawn(ctx, gx, gy, 0, 0, 128, 46, '#c6b692', Z);
      /** Fortress block: giant pointed blind arches carrying the machicolation, battlements over. */
      const keep = (i: number, j: number, a: number, b: number, h: number, arches = true) => {
        shadow(ctx, gx, gy, i, j, a, b, h * 0.6, Z);
        B(ctx, gx, gy, i, j, Z, a, b, h, st(PS));
        const face = (o: number, len: number, dim: number) => (u: number, z: number) => {
          const n = Math.max(1, Math.round(len / 5.6)), w = len / n, k = Math.floor((u - o) / w), t = ((u - o) % w) - w / 2, x = Math.abs(t), y = z - Z;
          if (y > h - 3) return y > h - 2.2 ? shade(PS, dim * 1.05) : Math.floor(u * 1.6) % 2 ? shade(PS, dim * 0.5) : shade(PS, dim * 0.95);
          if (!arches) return x < 0.7 && y > h * 0.55 && y < h * 0.55 + 6 ? DK : null;
          const hw = w * 0.36, top = h - 15 + 9 * (1 - Math.pow(x / hw, 1.7));
          if (x < hw && y < top) {
            if (x < 0.75 && y > h * 0.5 && y < h * 0.5 + 7 && k % 2 === 0) return DK;
            if (x < 0.5 && y > h * 0.22 && y < h * 0.22 + 3.5 && k % 2) return DK;
            return x > hw - 0.5 && t < 0 ? shade(PS, dim * 0.62) : shade(PS, dim * (z % 3 < 0.5 ? 0.76 : 0.85));
          }
          return null;
        };
        wallY(ctx, gx, gy, j + b, i, i + a, Z, Z + h, face(i, a, 0.8));
        wallX(ctx, gx, gy, i + a, j, j + b, Z, Z + h, face(j, b, 1));
        battlements(ctx, gx, gy, i, j, a, b, Z + h, PS, 3.5, 2.6);
      };
      keep(6, 3, 15, 15, 86, false);
      keep(20, 2, 40, 22, 52);
      keep(50, 0, 14, 13, 96, false);
      // Notre-Dame des Doms with the gilded Virgin on its square tower
      B(ctx, gx, gy, 92, 6, Z, 30, 16, 26, st(shade(PS, 1.03)));
      archesY(ctx, gx, gy, 95, 121, 22, Z + 10, 2, 11, 6, DK); archesX(ctx, gx, gy, 122, 9, 21, Z + 10, 2, 11, 6, DK);
      roofX(ctx, gx, gy, 92, 6, Z + 26, 30, 16, 6, '#b9895c', PS);
      B(ctx, gx, gy, 88, 8, Z, 11, 11, 50, st(PS));
      for (const z of [26, 38]) { archesY(ctx, gx, gy, 90, 98, 19, Z + z, 1.8, 8, 3.2, DK); archesX(ctx, gx, gy, 99, 10, 18, Z + z, 1.8, 8, 3.2, DK); cornice(ctx, gx, gy, 88, 8, 11, 11, Z + z - 2, PS, 1); }
      cornice(ctx, gx, gy, 88, 8, 11, 11, Z + 49, PS, 1.5);
      { const q = P(gx, gy, 93.5, 13.5, Z + 50); cyl(ctx, q.x, q.y, 6, 6, PS); cyl(ctx, q.x, q.y - 6, 3.5, 4, shade(PS, 1.05)); px(ctx, q.x - 1.5, q.y - 21, 3.5, 11, '#c0942f'); px(ctx, q.x + 0.5, q.y - 21, 1, 11, '#efcf70'); ell(ctx, q.x, q.y - 22.6, 1.5, 1.8, '#e0b54a'); for (const d of [-1, 1]) line(ctx, q.x, q.y - 18, q.x + d * 4, q.y - 15, '#d0a43c', 0.75); }
      keep(14, 18, 13, 14, 60);
      keep(27, 20, 44, 12, 46);
      // main gate between two pencil turrets
      wallY(ctx, gx, gy, 32.1, 43, 55, Z, Z + 22, (u, z) => { const x = Math.abs(u - 49), y = z - Z; const t = 9 + 5 * (1 - Math.pow(x / 3, 1.7)); return x < 3 && y < t ? (x > 2.4 ? shade(PS, 0.94) : '#3a2e24') : x < 2 && y > 15.4 && y < 20 ? '#a8443a' : null; });
      for (const u of [44, 54]) { const q = P(gx, gy, u, 32.4, Z + 34); cone(ctx, q.x, q.y, 2.4, -6, shade(PS, 0.7)); cyl(ctx, q.x, q.y, 2.4, 13, PS); lathe(ctx, q.x, q.y - 13, 15, (t) => 2.5 * (1 - t), shade(PS, 1.02)); }
      keep(70, 14, 14, 18, 72);
      for (const i of [90, 98, 106, 114, 122]) { const q = P(gx, gy, i, 34, Z); plane(ctx, q.x, q.y, 9); }
      // the city wall along the river
      B(ctx, gx, gy, 0, 45, 0, 128, 2, 15, st('#cbb68c')); battlements(ctx, gx, gy, 0, 45, 128, 2, 15, '#cbb68c', 3, 2.4);
      for (const i of [76, 98, 118]) { B(ctx, gx, gy, i, 44, 0, 7, 5, 21, st('#cbb68c')); battlements(ctx, gx, gy, i, 44, 7, 5, 21, '#cbb68c', 3, 2.2); faceY(ctx, gx, gy, i + 3, 49, 10, 1, 5, DK); }
      // Pont Saint-Bénézet: four surviving arches, cutwater piers, the chapel of Saint Nicholas
      const BR = '#c6b288';
      B(ctx, gx, gy, 0, 57, 10, 72, 6, 5, st(BR));
      wallY(ctx, gx, gy, 63, 0, 72, 0, 15, (u, z) => { const n = 18, t = ((u + 1) % n) - n / 2, x = Math.abs(t), a = 11.5 * Math.sqrt(Math.max(0, 1 - (x / 7.3) ** 2)); if (z < a) return '#35524f'; if (z < a + 1.6) return shade(BR, Math.floor(Math.atan2(z, t) * 12) % 2 ? 0.92 : 0.78); if (x > 8 && x < 8.8 && z > 5 && z < 11) return '#6a5a44'; return z > 13.6 ? shade(BR, 0.95) : z % 3 < 0.5 || (u + Math.floor(z / 3) * 1.7) % 3.4 < 0.25 ? shade(BR, 0.66) : shade(BR, 0.79); });
      for (const u of [17, 35, 53]) { const q = P(gx, gy, u, 63); poly(ctx, [[q.x - 5, q.y - 2.5], [q.x + 5, q.y + 2.5], [q.x - 3, q.y + 6]], shade(BR, 0.7)); poly(ctx, [[q.x - 5, q.y - 8], [q.x + 5, q.y - 3], [q.x - 3, q.y]], shade(BR, 1.02)); poly(ctx, [[q.x - 5, q.y - 8], [q.x - 3, q.y], [q.x - 3, q.y + 6], [q.x - 5, q.y - 2]], shade(BR, 0.74)); poly(ctx, [[q.x - 3, q.y], [q.x + 5, q.y - 3], [q.x + 5, q.y + 3], [q.x - 3, q.y + 6]], shade(BR, 0.9)); }
      wallX(ctx, gx, gy, 72, 57, 63, 0, 15, (u, z) => shade(BR, vn(u, z * 0.4, 350) > 0.5 ? 0.98 : 0.8));
      for (let k = 0; k < 9; k++) { const q = P(gx, gy, 72 + (k % 3) * 1.3, 58 + k * 0.6); ell(ctx, q.x, q.y, 2, 1.2, shade(BR, 0.7 + (k % 3) * 0.12)); }
      B(ctx, gx, gy, 26, 57.4, 15, 11, 5.6, 9, st(PS)); archesY(ctx, gx, gy, 28, 36, 63, 16, 1.4, 6, 3.6, DK); roofX(ctx, gx, gy, 25.6, 57, 24, 11.8, 6.4, 5, '#b9724c', PS); { const q = P(gx, gy, 37, 60, 29); px(ctx, q.x - 1.5, q.y - 5, 3, 5, PS); px(ctx, q.x - 0.5, q.y - 4, 1, 3, DK); }
      for (let i = 0; i < 72; i += 2) { if (i > 24 && i < 38) continue; const q = P(gx, gy, i, 62.8, 15); px(ctx, q.x, q.y - 3, 0.5, 3, '#4a4a46'); }
    });
    crowd(ctx, gx, gy, 2, 58, 22, 4, 5, 2, 15, f);
    crowd(ctx, gx, gy, 40, 58, 30, 4, 7, 12, 15, f);
    crowd(ctx, gx, gy, 14, 34, 104, 9, 20, 7, Z, f);
    const bq = P(gx, gy, 100 - f * 2, 66);
    riverBoat(ctx, bq.x, bq.y);
  }, 2, 2);
}

// ---------------------------------------------------------------- Dune du Pilat

function pilat(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const crest = (j: number) => 56 + 5 * Math.sin(j / 13) + 2 * Math.sin(j / 5);
    const shore = (j: number) => 104 + 3 * Math.sin(j / 9);
    const hf = (i: number, j: number) => {
      const c = crest(j), H = 104 + 8 * Math.sin(j / 19), e = clamp((c - i) / 34), w = clamp((i - c) / (shore(j) - c));
      const v = i < c ? H * Math.pow(1 - e, 1.15) : H * Math.pow(1 - w, 1.35);
      return clamp((84.5 - j) / 16) ** 0.6 * Math.max(0, v + 1.6 * Math.sin((i + j * 0.6) / 2.6 + 2 * vn(i * 0.1, j * 0.1, 360)) * clamp(v / 20));
    };
    water(ctx, gx, gy, 98, 0, 30, 84, f, '#3a86a6', 0, (u, v) => u > shore(v) - 1);
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 26, 84, '#7c8a50');
      // the Landes pine forest being buried on the landward side
      const T: [number, number][] = [];
      for (let k = 0; k < 90; k++) T.push([(h2(k, 1) % 250) / 10, (h2(k, 2) % 830) / 10]);
      T.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
      for (const [i, j] of T) { const q = P(gx, gy, i, j); stonePine(ctx, q.x, q.y, 15 + (h2(R(i * 9), R(j)) % 7)); }
      terrain(ctx, gx, gy, 20, 0, 90, 84, hf, (i, j, h) => (h < 0.5 ? (i > 60 && i < shore(j) ? '#d8c08c' : '') : i > crest(j) ? (vn(i * 0.06, j * 0.25, 361) > 0.6 ? '#ead7a8' : '#e4cf9c') : '#e0c994'), { rock: '#dcc48e', strata: 0, steep: 99, rough: 0 });
      // the stairway up the lee slope
      const sj = 60;
      for (let i = 26; i < crest(sj) - 1; i += 0.7) { const q = P(gx, gy, i, sj, hf(i, sj)); px(ctx, q.x - 2.5, q.y - 1, 5, 0.75, '#7d5a3c'); px(ctx, q.x - 2.5, q.y - 3.5, 0.5, 3, '#6a4a32'); px(ctx, q.x + 2, q.y - 3, 0.5, 3, '#6a4a32'); }
      for (let k = 0; k < 160; k++) { const j = 6 + k * 0.46, i = crest(j) + 2 + Math.sin(k * 0.6); const q = P(gx, gy, i, j, hf(i, j)); px(ctx, q.x, q.y - 0.5, 1, 0.5, '#c4a972'); }
    });
    for (let j = 0; j < 84; j += FINE) { const q = P(gx, gy, shore(j) + (vn(j * 0.3 + f, 2, 362) - 0.5) * 2, j); px(ctx, q.x - 1, q.y - 0.5, 2 + vn(j * 0.4, f, 363) * 3, 1, '#f6fbfb'); }
    // the Banc d'Arguin out in the pass
    still(ctx, (ctx) => { const q = P(gx, gy, 118, 46); ell(ctx, q.x, q.y, 15, 5, '#7fb4bc'); ell(ctx, q.x, q.y, 12.5, 3.75, '#dcc99a'); ell(ctx, q.x + 1, q.y - 0.5, 9, 2.25, '#ead9ae'); });
    for (let k = 0; k < 18; k++) { const j = 4 + k * 4.4, i = crest(j) + 0.5 + (k % 3) * 1.6 + (k % 2 ? f * 0.4 : 0); const q = P(gx, gy, i, j, hf(i, j)); px(ctx, q.x, q.y - 0.5, 6, 1, 'rgba(120,90,50,0.35)'); person(ctx, q.x, q.y, pick(CLOTH, k), pick(SKIN, k)); }
    for (const [i, j] of [[42, 60], [47, 60], [34, 60]] as const) { const q = P(gx, gy, i + f * 0.6, j, hf(i, j)); person(ctx, q.x, q.y - 1, pick(CLOTH, i), pick(SKIN, i)); }
    for (const [x, y, c] of [[320, 128, '#b5443a'], [384, 176, '#d9a83a'], [292, 88, '#3f78a8']] as const) {
      // paragliders riding the sea breeze
      const X = x + f * 1.5;
      for (let k = -11; k <= 11; k += 0.5) { const yy = y + (k * k) / 26 + k * 0.12; px(ctx, X + k, yy, 0.5, 3, shade(c, 1.15 - Math.abs(k) * 0.02)); px(ctx, X + k, yy + 2.5, 0.5, 1, shade(c, 0.7)); if (Math.abs(k % 4) < 0.3) px(ctx, X + k, yy, 0.5, 3, shade(c, 0.8)); }
      for (const k of [-10, -5, 0, 5, 10]) line(ctx, X + k, y + 3 + (k * k) / 26 + k * 0.12, X, y + 19, 'rgba(50,60,70,0.6)', 0.5);
      px(ctx, X - 1, y + 19, 2, 3, '#33424f'); px(ctx, X - 1, y + 17.5, 1.5, 1.5, '#e0ac69'); px(ctx, X + 1, y + 21, 2, 1, '#33424f');
    }
  }, 2, 2);
}

// ---------------------------------------------------------------- Giverny

function giverny(_p: Params): LandmarkSprite {
  const pond = (u: number, v: number) => Math.hypot((u - 66) / 52, (v - 60) / 16) + (vn(u * 0.09, v * 0.12, 370) - 0.5) * 0.36;
  return prop(128, 84, (ctx, gx, gy, f) => {
    const PINK = '#d99a92', GR = '#3f7d56';
    still(ctx, (ctx) => {
      ridge(ctx, gx, gy, 24, 448, (x) => 32 + 9 * Math.sin(x / 29) + 5 * Math.sin(x / 11), '#5d8248', { haze: 0.08, rock: '#6d8552' });
      floor(ctx, gx, gy, 0, 0, 128, 84, (u, v) => { const n = h2(Math.floor(u * 2), Math.floor(v * 2), 4) % 7; if (v > 14 && v < 36 && (Math.abs(((u - 4) % 10) - 5) > 4 || Math.abs(u - 36) < 2)) return n ? '#cdb88e' : '#bfa97e'; if (Math.abs(v - 38 - 1.5 * Math.sin(u / 9)) < 1.6) return n ? '#cdb88e' : '#bfa97e'; return n < 2 ? '#6b9446' : patch(u, v, 0.4) ? '#83aa55' : '#78a04c'; });
      // the long pink house: green shutters, veranda, roses up the walls
      shadow(ctx, gx, gy, 8, 2, 58, 10, 24);
      B(ctx, gx, gy, 8, 2, 0, 58, 10, 24, st(PINK, 'plaster'));
      for (const z of [4, 14.5]) windowsY(ctx, gx, gy, 10, 65, 12, z, z + 8, '#5a6a70', 4.6, 20, GR, 1.5, 6.5);
      windowsX(ctx, gx, gy, 66, 4, 11, 4, 23, '#5a6a70', 4, 10.5, GR, 1.4, 6);
      hip(ctx, gx, gy, 7.4, 1.4, 24, 59.2, 11.4, 9, '#7d6a5c');
      for (const u of [14, 34, 54]) { B(ctx, gx, gy, u, 8.4, 25, 3, 3, 4, st('#e6dccb', 'none')); windowsY(ctx, gx, gy, u + 0.7, u + 3, 11.4, 26, 29, '#5a6a70', 3, 9); hip(ctx, gx, gy, u - 0.3, 8, 29, 3.6, 3.8, 2, '#7d6a5c'); }
      for (const u of [10, 37, 62]) chimney(ctx, gx, gy, u, 5, 28, 7, '#a5694c');
      B(ctx, gx, gy, 24, 12, 0, 24, 3, 2.5, st('#b9ae98'));
      for (let u = 24; u <= 48; u += 4) { const q = P(gx, gy, u, 15, 2.5); px(ctx, q.x - 0.25, q.y - 9, 0.75, 9, GR); }
      faceY(ctx, gx, gy, 24, 15, 11, 24, 1, GR); for (let u = 24; u < 48; u += 1) { const a = P(gx, gy, u, 12, 13), b = P(gx, gy, u, 15.2, 12); line(ctx, a.x, a.y, b.x, b.y, shade(GR, 1.15), 0.5); }
      for (let k = 0; k < 170; k++) { const u = 8 + (h2(k, 1) % 580) / 10, z = (h2(k, 2) % 130) / 10; const q = P(gx, gy, u, 12.2, z * (0.4 + 0.6 * vn(u * 0.4, 1, 371))); px(ctx, q.x - 1, q.y - 1, 2, 1.5, k % 4 ? pick(['#5d8a48', '#4f7a3c'], k) : pick(['#d86a86', '#f0ccd4', '#c8453c'], h2(k, 3))); }
      // Clos Normand: long beds packed with colour, iron rose arches over the central path
      for (let v = 15; v < 36; v += 0.7) for (let u = 4; u < 125; u += 0.55) {
        const t = Math.abs(((u - 4) % 10) - 5); if (t > 3.6 || Math.abs(u - 36) < 2) continue;
        const n = h2(R(u * 10), R(v * 10), 372), bed = Math.floor((u - 4) / 10), q = P(gx, gy, u, v), hh = 1.5 + (n % 5) * 0.8 * (1 - t / 5);
        px(ctx, q.x, q.y - hh, 0.75, hh, pick(['#4f7a3a', '#5d8a44', '#6d9a4c'], n >>> 4));
        if (n % 10 < 6) px(ctx, q.x - 0.5, q.y - hh - 1, 1.5, 1.25, pick([['#c8453c', '#d9799c', '#e8c0cc'], ['#7a5a9c', '#a48ac0', '#5f6fae'], ['#dcb13c', '#e08a3c', '#efe2a0'], ['#e8e2ea', '#c98ab8', '#8a5aa0']][(bed + Math.floor(v / 5)) % 4], n >>> 7));
      }
      for (let v = 17; v < 36; v += 4.5) for (let a = 0; a <= 3.15; a += 0.05) { const q = P(gx, gy, 36 - 2.6 * Math.cos(a), v, 11 * Math.pow(Math.sin(a), 0.6)); px(ctx, q.x - 0.5, q.y - 0.5, 1, 1, '#3f6a48'); if (h2(R(a * 20), R(v)) % 3) px(ctx, q.x - 1, q.y - 1.5, 2, 1.5, pick(['#d9799c', '#f0d2da', '#5d8a48'], h2(R(a * 20), R(v), 2))); }
      floor(ctx, gx, gy, 0, 40, 128, 44, (u, v) => { const d = pond(u, v); return d > 1 && d < 1.07 ? '#4a6a38' : null; });
    });
    water(ctx, gx, gy, 0, 38, 128, 46, f, '#567f70', 0, (u, v) => pond(u, v) < 1, 0.5);
    still(ctx, (ctx) => {
      // willow and sky reflections, rafts of water lilies
      for (let k = 0; k < 240; k++) { const u = 14 + (h2(k, 5) % 1040) / 10, v = 44 + (h2(k, 6) % 330) / 10; if (pond(u, v) > 0.94) continue; const q = P(gx, gy, u, v); px(ctx, q.x, q.y, 0.75, 3 + (k % 5), k % 3 ? 'rgba(140,170,96,0.4)' : 'rgba(190,206,220,0.4)'); }
      for (let r = 0; r < 26; r++) { const cu = 18 + (h2(r, 7) % 960) / 10, cv = 45 + (h2(r, 8) % 300) / 10; for (let k = 0; k < 9; k++) { const u = cu + ((h2(k, r) % 100) / 100 - 0.5) * 8, v = cv + ((h2(r, k) % 100) / 100 - 0.5) * 4; if (pond(u, v) > 0.93) continue; const q = P(gx, gy, u, v); ell(ctx, q.x, q.y, 2, 1, k % 2 ? '#7a9f5c' : '#648c50'); px(ctx, q.x + 0.5, q.y - 0.5, 1.5, 0.5, '#4d7446'); if (k % 3 === 0) { px(ctx, q.x - 1, q.y - 1.5, 2, 1, pick(['#e8a4b8', '#f4ecec', '#e6c878'], r + k)); px(ctx, q.x - 0.5, q.y - 2, 1, 0.5, '#fbf4e8'); } } }
      // the green Japanese bridge under its wisteria
      const N = 60, I = 62, J0 = 42, J1 = 60;
      const at = (t: number, di: number, z: number) => P(gx, gy, I + di, J0 + (J1 - J0) * t, z + 7.5 * Math.sin(t * Math.PI));
      const rail = (di: number, dark: number) => { for (let k = 0; k <= N * 2; k++) { const t = k / N / 2, q = at(t, di, 0); if (k % 10 === 0) px(ctx, q.x - 0.5, q.y - 21, 1, 21, shade('#4a8a58', dark)); else if (k % 2 === 0) px(ctx, q.x - 0.25, q.y - 7, 0.5, 6, shade('#4a8a58', dark * 0.9)); px(ctx, q.x - 0.5, q.y - 7.5, 1, 1, shade('#5fa06c', dark)); px(ctx, q.x - 0.5, q.y - 21.5, 1, 1, shade('#5fa06c', dark)); } };
      rail(-2.4, 0.84);
      for (let k = 0; k <= N * 2; k++) { const t = k / N / 2; const a = at(t, -2.4, 0), b = at(t, 2.4, 0); line(ctx, a.x, a.y, b.x, b.y, k % 4 < 1 ? '#4a7a50' : '#6fa678', 1); px(ctx, b.x - 0.5, b.y, 1, 2.5, '#33623e'); }
      rail(2.4, 1);
      for (let k = 0; k < 260; k++) { const t = (h2(k, 9) % 100) / 100, q = at(t, ((h2(k, 10) % 60) / 10) - 3, 21), d = h2(k, 11) % 6; px(ctx, q.x - 1, q.y - 1.5, 2, 1.5, k % 3 ? '#6d9a4c' : '#5a8440'); if (k % 2) px(ctx, q.x - 0.5, q.y, 1, d, d > 3 ? '#8f78b8' : '#b3a0d0'); }
      for (const [i, j, r] of [[10, 52, 13], [106, 46, 14], [118, 60, 12], [30, 78, 12], [94, 80, 11]] as const) { const q = P(gx, gy, i, j); willow(ctx, q.x, q.y, r); }
      for (let k = 0; k < 34; k++) { const u = 12 + k * 3.4; let v = 84; while (v > 60 && pond(u, v) > 1.05) v -= 0.5; if (v <= 60) continue; const q = P(gx, gy, u, v + 1); for (let m = 0; m < 4; m++) line(ctx, q.x + m - 2, q.y, q.x + m * 1.8 - 3, q.y - 6 - (h2(k, m) % 4), '#5f8a4c', 0.5); px(ctx, q.x - 1, q.y - 9, 1.5, 2, k % 2 ? '#7a64a8' : '#d2b84a'); }
    });
    { const q = P(gx, gy, 40 + f, 68); rowboat(ctx, q.x, q.y, 1); }
    crowd(ctx, gx, gy, 6, 36.4, 110, 3, 14, 4, 0, f);
    for (const t of [0.35, 0.6]) { const q = P(gx, gy, 62.5, 42 + 18 * t, 7.5 * Math.sin(t * Math.PI)); person(ctx, q.x + (f && t > 0.5 ? 0.5 : 0), q.y, t > 0.5 ? '#e6e6e0' : '#3f78a8', SKIN[0]); px(ctx, q.x - 2, q.y - 9.5, 4, 0.75, '#dcc890'); }
  }, 2, 2);
}

// ---------------------------------------------------------------- Capri: the Blue Grotto and the Faraglioni

function blueGrotto(_p: Params): LandmarkSprite {
  const EI = 40;
  return prop(128, 84, (ctx, gx, gy, f) => {
    const hf = cliff((i) => 17 + 4 * Math.sin(i / 11) + Math.max(0, i - 92) * 0.2, (i) => 146 + 28 * Math.sin(i / 23 + 0.4), { run: 8, ledges: 4, scree: 3, seed: 9 });
    const d = faceJ(hf, EI, 4) + 0.6;
    water(ctx, gx, gy, 0, 0, 128, 84, f, '#1f6494');
    // electric-blue glow spilling out of the cave mouth
    for (let k = 0; k < 330; k++) {
      const a = (h2(k, 1) % 200) / 100 - 1, r = (h2(k, 2) % 100) / 100;
      const q = P(gx, gy, EI + a * 17 * Math.sqrt(r), d + r * 17);
      px(ctx, q.x - 2, q.y, 4, 0.75, (k + f) % 3 ? 'rgba(52,190,236,0.55)' : 'rgba(140,232,250,0.65)');
    }
    terrain(ctx, gx, gy, 0, 0, 128, 40, hf, (i, j, h) => (h < 0.8 ? '' : patch(i, j, 0.55) ? '#6f8a48' : '#8f9a5c'), { rock: (i, _j, z) => (z < 5 ? '#6f6552' : vn(i * 0.12, z * 0.02, 380) > 0.62 ? '#b98f6c' : vn(i * 0.3, z * 0.05, 381) > 0.72 ? '#8f8a78' : '#c9bca0'), strata: 11, rough: 4 });
    still(ctx, (ctx) => {
      // the mouth: a low ragged vault, black inside, lit electric blue from the water up
      wallY(ctx, gx, gy, d, EI - 13, EI + 13, 0, 29, (u, z) => {
        const x = (u - EI) / (10.5 + 1.6 * vn(u * 0.5, z * 0.3, 382)), x2 = x * x;
        if (x2 >= 1) return null;
        const t = (19 + 5 * vn(u * 0.45, 2, 383)) * Math.sqrt(1 - x2);
        if (z > t + 1.6) return null;
        if (z > t) return u < EI ? '#d8ccb0' : '#8d8068';
        if (z > t - 2.2) return '#4f4636';
        const g = z + 2.5 * vn(u * 0.6, z * 0.4, 384);
        return g < 2.4 ? '#7fe6f6' : g < 4.4 ? '#2fb4e2' : g < 7 ? '#1a7fb4' : g < 10.5 ? '#11507c' : g < 14 ? '#0d3150' : '#0a1a28';
      });
      for (const [i, z, w, h] of [[22, 3, 3, 8], [88, 4, 4, 9], [36, 60, 2.4, 6], [74, 74, 2.8, 7], [104, 40, 2.6, 6]] as const) cave(ctx, gx, gy, hf, i, z, w, h);
      for (let k = 0; k < 34; k++) { const i = (k * 37) % 126, j = 6 + (k % 7) * 2.1, z = hf(i, j); const q = P(gx, gy, i, j, z); if (z > 100) (k % 3 ? bush(ctx, q.x, q.y, 4 + (k % 3), k % 2 ? '#5d7d42' : '#76904c') : stonePine(ctx, q.x, q.y, 13)); else if (z > 20) bush(ctx, q.x, q.y, 2.4, '#6d8648'); }
      // the stair cut down to the landing and its white rail
      for (let t = 0; t < 1; t += 0.006) {
        const i = 100 - t * 30, z = 74 * (1 - t) + 3, q = P(gx, gy, i, faceJ(hf, i, z, 44) + 0.7, z), n = Math.floor(t * 167);
        px(ctx, q.x - 1.5, q.y + 1, 3, 2.5, '#6d5f4a');
        px(ctx, q.x - 1.5, q.y - 0.5, 3, 1.5, n % 3 ? '#e9dfc8' : '#b3a586');
        if (n % 9 === 0) px(ctx, q.x + 1, q.y - 5, 0.5, 5, '#f6f4ee');
        px(ctx, q.x + 1, q.y - 5.5, 1, 0.5, '#f6f4ee');
      }
    });
    for (let k = 0; k < 90; k++) { const i = (k / 90) * 128, j = faceJ(hf, i, 1, 44) + 0.6; if (Math.abs(i - EI) < 11 || h2(k, f) % 4 === 0) continue; const q = P(gx, gy, i, j); px(ctx, q.x - 1.5, q.y, 3, 0.75, 'rgba(238,248,250,0.8)'); }
    // the three Faraglioni, the middle one pierced by its arch
    const stack = (ci: number, cj: number, r: number, h: number, seed: number) => {
      terrain(ctx, gx, gy, ci - r - 2, cj - r - 2, 2 * r + 4, 2 * r + 4, (u, v) => { const q = Math.hypot(u - ci, v - cj) / r + (vn(u * 0.3, v * 0.3, seed) - 0.5) * 0.44; return q > 1 ? 0 : h * Math.min(1, (1 - q) * 2.6) * (0.66 + 0.4 * vn(u * 0.18, v * 0.18, seed + 1)) + 1; }, (_u, _v, hh) => (hh < 1 ? '' : hh > h * 0.62 ? '#83925a' : '#c0b08e'), { rock: '#c3b494', strata: 9, steep: 0.9, rough: 3 });
      const c = P(gx, gy, ci, cj);
      for (let k = 0; k < 44; k++) { const a = (k / 44) * 6.283; if (h2(k, f, seed) % 3 && Math.sin(a) > 0) px(ctx, c.x + Math.cos(a) * r * 3.2 - 1.5, c.y + Math.sin(a) * r * 1.6, 3, 0.75, 'rgba(238,248,250,0.8)'); }
    };
    stack(14, 42, 8, 84, 385);
    stack(9, 60, 7, 98, 388);
    stack(27, 63, 9.5, 62, 391);
    still(ctx, (ctx) => { const q = P(gx, gy, 31, 69, 0); for (let x = -5; x < 5; x += 0.5) { const t = 15 * Math.sqrt(1 - (x / 5) ** 2); px(ctx, q.x + x, q.y - 2 - t, 0.5, t, '#2f7aa6'); px(ctx, q.x + x, q.y - 2 - t, 0.5, x < 0 ? 5 : 2.5, '#6a5c48'); } });
    // rowboats waiting their turn, a motor launch with visitors
    for (let k = 0; k < 6; k++) { const q = P(gx, gy, 47 + (k % 3) * 13 + f * 0.6, d + 13 + Math.floor(k / 3) * 9); rowboat(ctx, q.x, q.y, 2); }
    const mq = P(gx, gy, 84 - f, 60);
    hull(ctx, mq.x, mq.y, 11, 2.8, 4, '#eef0ef', '#c9ad82', '#2f5f8a');
    for (let k = 0; k < 6; k++) { const q = P(mq.x, mq.y, -7 + k * 2.4, k % 2 ? 1 : -1, 4); person(ctx, q.x, q.y + 1, pick(CLOTH, k), pick(SKIN, k)); }
    B(ctx, mq.x, mq.y, -8.6, -2, 16, 13, 4, 1, flat('#e9e2cc'));
    for (const [u, v] of [[-8.6, 2], [4.4, 2], [4.4, -2]]) { const q = P(mq.x, mq.y, u, v, 4); px(ctx, q.x, q.y - 12, 0.5, 12, '#c3c9cb'); }
  }, 2, 2);
}

// ---------------------------------------------------------------- Siena: Piazza del Campo

function campo(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const BR = '#a5593f', TV = '#ddd2ba', DK = '#43342a';
    const PC = ['#c08a60', '#b07550', '#cf9f74', '#b98058', '#c9946a'];
    /** Sienese triple window: brick relieving arch, white colonnettes, black-and-white shield. */
    const triple = (o: number, w: number, z0: number, zs: number[], dim: number) => (u: number, z: number) => {
      const t = ((u - o) % w) - w / 2, x = Math.abs(t);
      for (const b of zs) {
        const y = z - z0 - b;
        if (y < 0 || y > 13 || x > 2.7) continue;
        const top = 7 + 4.6 * (1 - Math.pow(x / 2.7, 1.6));
        if (y > top) return y < top + 0.8 ? shade(BR, dim * 0.7) : null;
        if (y > 6.6) return Math.hypot(x, y - 8.6) < 0.8 ? (y > 8.6 ? '#ece6da' : '#25282b') : shade(BR, dim * 1.06);
        const s0 = ((t + 2.7) % 1.8) - 0.9;
        if (Math.abs(s0) > 0.72) return shade(TV, dim);
        return y < 5 + Math.sqrt(Math.max(0, 1 - (s0 / 0.75) ** 2)) * 1.4 ? DK : shade(TV, dim);
      }
      return null;
    };
    still(ctx, (ctx) => {
      // palazzi round the back of the shell
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#b3a48c');
      for (const [i, j, a, b, h, k] of [[0, 0, 14, 15, 48, 0], [15, 0, 15, 14, 42, 1], [98, 0, 14, 14, 44, 2], [113, 0, 15, 15, 50, 3], [0, 16, 13, 13, 42, 2], [0, 30, 13, 13, 46, 4]] as const) townHouse(ctx, gx, gy, i, j, a, b, h, PC[k], { shut: k % 2 ? '#5f7258' : '#7a5a44', shop: '#4a3a30', storey: 10, rh: 6 });
      // the shell: herringbone brick in nine wedges, travertine ribs, the earth track laid for the Palio
      floor(ctx, gx, gy, 0, 15, 128, 69, (u, v) => {
        const x = (u - 64) / 62, y = (v - 15) / 67, r = Math.hypot(x, y);
        if (r > 1) return u % 4 < 0.3 || v % 3 < 0.3 ? '#978a76' : '#aa9d87';
        const n = h2(Math.floor(u * 2), Math.floor(v * 2), 5);
        if (r > 0.965) return '#c9bfa8';
        if (r > 0.79) return n % 9 === 0 ? '#a98556' : n % 5 === 0 ? '#c9a472' : vn(u * 0.7, r * 60, 395) > 0.62 ? '#b08c5c' : '#bd9864';
        if (r > 0.765) return '#d9cfb8';
        const a = (Math.atan2(y, x) / Math.PI) * 9;
        if (Math.abs(a - Math.round(a)) < 0.045 / r * 0.6 || (r > 0.24 && r < 0.262)) return '#d8cdb6';
        const hb = (Math.floor(u * 1.6) + Math.floor(v * 1.6)) % 2 ? u * 2 % 1 < 0.2 : v * 2 % 1 < 0.2;
        return shade(Math.floor(a) % 2 ? '#a9583c' : '#b3633f', hb ? 0.84 : n % 7 === 0 ? 0.92 : 1);
      });
      // Fonte Gaia
      B(ctx, gx, gy, 54, 66, 0, 18, 6, 1, st('#cfc6b4'));
      lawn(ctx, gx, gy, 55, 67.4, 16, 4, '#5f9aa8', 1);
      B(ctx, gx, gy, 54, 66, 1, 18, 1.2, 7, st(TV)); wallY(ctx, gx, gy, 67.2, 54, 72, 1, 8, (u, z) => ((u % 3) < 0.5 || z > 6.8 ? null : (Math.floor(u * 2) + Math.floor(z)) % 3 ? '#a89c84' : '#c3b8a0'));
      for (const u of [54, 70.8]) B(ctx, gx, gy, u, 67, 1, 1.2, 5, 5, st(TV));
      // Palazzo Pubblico: stone ground floor of pointed arches, brick storeys of triple windows, swallowtail crest
      shadow(ctx, gx, gy, 30, 2, 58, 14, 50);
      const wing = (i: number, a: number, h: number) => {
        B(ctx, gx, gy, i, 2, 0, a, 14, 13, st(TV));
        B(ctx, gx, gy, i, 2, 13, a, 14, h - 13, st(BR, 'brick'));
        const n = Math.round(a / 6.4), w = a / n;
        wallY(ctx, gx, gy, 16, i, i + a, 0, 13, (u, z) => { const t = ((u - i) % w) - w / 2, x = Math.abs(t), top = 6 + 5 * (1 - Math.pow(x / 2, 1.6)); return x < 2 && z < top ? (x > 1.6 ? shade(TV, 0.62) : DK) : x < 2.5 && z < top + 1.2 ? shade(TV, 0.94) : z > 12 ? shade(TV, 0.96) : null; });
        wallY(ctx, gx, gy, 16, i, i + a, 13, h, triple(i, w, 13, h > 60 ? [2, 17, 32] : [2, 17], 0.86));
        for (let u = 0; u < a; u += 2.6) { B(ctx, gx, gy, i + u, 15, h, 1.6, 1, 3.4, st(BR, 'none')); const q = P(gx, gy, i + u + 0.8, 16, h + 3.4); px(ctx, q.x - 1.5, q.y - 1.5, 1, 1.5, shade(BR, 0.9)); px(ctx, q.x + 0.5, q.y - 1, 1, 1.5, shade(BR, 0.9)); }
        faceY(ctx, gx, gy, i, 16, h - 3, a, 0.75, shade(BR, 1)); for (let u = 0.4; u < a; u += 1.3) faceY(ctx, gx, gy, i + u, 16, h - 5, 0.7, 1.8, shade(BR, 0.56));
      };
      wing(30, 18, 46);
      wing(70, 16, 46);
      wing(48, 22, 66);
      { const q = P(gx, gy, 59, 16.2, 59); ell(ctx, q.x, q.y, 5, 5.5, '#24476a'); ell(ctx, q.x, q.y, 3.8, 4.3, '#d8b44c'); ell(ctx, q.x, q.y, 1.6, 1.8, '#f0ead6'); }
      // Torre del Mangia: slim brick shaft, corbelled travertine crown, bell frame
      B(ctx, gx, gy, 86, 6, 0, 9, 9, 166, st(BR, 'brick'));
      for (let z = 24; z < 158; z += 22) { faceY(ctx, gx, gy, 90, 15, z, 1, 5, DK); faceX(ctx, gx, gy, 95, 10, z + 8, 1, 5, DK); }
      for (let k = 0; k < 5; k++) B(ctx, gx, gy, 86 - k * 0.4, 6 - k * 0.4, 166 + k * 2, 9 + k * 0.8, 9 + k * 0.8, 2, st(TV, 'none'));
      wallY(ctx, gx, gy, 16.6, 84.4, 96.6, 169, 176, (u, z) => (z < 173 && Math.floor(u * 1.4) % 2 ? shade(TV, 0.5) : null)); wallX(ctx, gx, gy, 96.6, 4.4, 16.6, 169, 176, (u, z) => (z < 173 && Math.floor(u * 1.4) % 2 ? shade(TV, 0.62) : null));
      battlements(ctx, gx, gy, 84.4, 4.4, 12.2, 12.2, 176, TV, 4, 2.6);
      B(ctx, gx, gy, 87.4, 7.4, 176, 6.4, 6.4, 18, st(TV));
      archesY(ctx, gx, gy, 88.2, 93.4, 13.8, 178, 1.6, 11, 2.6, DK); archesX(ctx, gx, gy, 93.8, 8.2, 13.4, 178, 1.6, 11, 2.6, DK);
      battlements(ctx, gx, gy, 87.4, 7.4, 6.4, 6.4, 194, TV, 3, 2);
      const bt = P(gx, gy, 90.6, 10.6, 195); for (const d of [-3, 3]) line(ctx, bt.x + d, bt.y, bt.x, bt.y - 11, '#33383c', 0.75); ell(ctx, bt.x, bt.y - 5, 2, 2.4, '#6a7a5c'); px(ctx, bt.x - 0.25, bt.y - 17, 0.5, 6, '#33383c');
      // Cappella di Piazza at its foot
      B(ctx, gx, gy, 84, 15, 0, 12, 7, 2, st(TV)); for (const [u, v] of [[84, 21], [94.6, 21], [94.6, 15]]) B(ctx, gx, gy, u, v, 2, 1.4, 1, 14, st(TV, 'none')); B(ctx, gx, gy, 83.6, 15, 16, 12.8, 7.4, 4, st(TV)); hip(ctx, gx, gy, 83.6, 15, 20, 12.8, 7.4, 3, TILE_RED);
    });
    // the crowd packed in the shell, the horses racing round it
    for (let k = 0; k < 120; k++) {
      const an = 0.12 + (h2(k, 6) % 290) / 100, r = 0.3 + (h2(k, 7) % 42) / 100;
      const i = 64 + 62 * r * Math.cos(an), j = 15 + 67 * r * Math.sin(an);
      if (Math.abs(i - 63) < 12 && Math.abs(j - 69) < 6) continue;
      const q = P(gx, gy, i, j); person(ctx, q.x, q.y - ((k + f) % 5 ? 0 : 0.5), pick(CLOTH, h2(k, 8)), pick(SKIN, k));
    }
    const silks = ['#b5443a', '#d9b03c', '#3f8a5a', '#3f78a8', '#75508f', '#e6e6e0'];
    const run = silks.map((c, k) => { const an = Math.PI * (0.12 + ((k * 0.11 + f * 0.035) % 0.76)), r = 0.85 + (k % 2) * 0.06; return { an, c, k, i: 64 + 62 * r * Math.cos(an), j: 15 + 67 * r * Math.sin(an) }; }).sort((a, b) => a.i + a.j - b.i - b.j);
    for (const h of run) { const q = P(gx, gy, h.i, h.j); for (let m = 0; m < 4; m++) ell(ctx, q.x + (h2(m, h.k + f) % 14) - 7, q.y + 1, 2, 1, 'rgba(210,184,140,0.6)'); horse(ctx, q.x, q.y, pick(['#6d4c36', '#46312a', '#8a644a'], h.k), Math.sin(h.an) + Math.cos(h.an) > 0 ? -1 : 1, h.c, f); }
  }, 4, 4);
}

// ---------------------------------------------------------------- San Gimignano

function towersTown(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const hf = (i: number, j: number) => { const d = Math.hypot((i - 62) / 66, (j - 36) / 48); return Math.max(0, 46 * (1 - smoothstep((d - 0.42) / 0.62)) + 5 * (fbm(i * 0.05, j * 0.05, 400) - 0.5) * clamp(d * 3 - 1) * clamp((1.2 - d) * 4)); };
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#8a9a54');
      // hillside of vineyard rows, olives and stubble
      terrain(ctx, gx, gy, 0, 0, 128, 84, hf, (i, j) => { const m = Math.floor(vn(i * 0.045, j * 0.06, 401) * 9); return m % 3 === 0 ? '#b5a75e' : m % 3 === 1 ? '#87984e' : '#96a058'; }, { rough: 0, steep: 9 });
      for (let v = 60; v < 84; v += 1.7) for (let u = 4; u < 124; u += 0.9) { if (Math.floor(vn(u * 0.045, v * 0.06, 401) * 9) % 3 !== 1) continue; const q = P(gx, gy, u, v, hf(u, v)); px(ctx, q.x - 0.5, q.y - 2.5, 1.5, 2.5, h2(R(u * 9), R(v)) % 3 ? '#54703a' : '#6a8a44'); }
      const ST = '#c3ab82';
      const items: { i: number; j: number; a: number; b: number; h: number; t: boolean; k: number }[] = [];
      const TW = [[42, 21, 74], [52, 27, 88], [58, 18, 128], [67, 23, 104], [74, 30, 92], [47, 37, 70], [62, 39, 112], [80, 20, 78], [71, 43, 66], [56, 48, 80], [84, 37, 72], [38, 31, 54], [66, 13, 70]] as const;
      TW.forEach(([i, j, h], k) => items.push({ i, j, a: 5, b: 5, h, t: true, k }));
      for (let k = 0; k < 90; k++) {
        const i = 31 + (h2(k, 1) % 58), j = 10 + (h2(k, 2) % 46);
        if (Math.hypot((i + 4 - 62) / 33, (j + 3 - 33) / 24) > 1 || items.some((q) => i < q.i + q.a - 0.5 && i + 8 > q.i + 0.5 && j < q.j + q.b - 0.5 && j + 6.6 > q.j + 0.5)) continue;
        items.push({ i, j, a: 8, b: 6.6, h: 12 + (h2(k, 3) % 9), t: false, k });
      }
      items.sort((p, q) => p.i + p.a / 2 + p.j + p.b / 2 - q.i - q.a / 2 - q.j - q.b / 2);
      // back stretch of the walls
      const rampart = (front: boolean) => { for (let k = 0; k < 60; k++) { const a = (k / 60) * 6.283; if ((Math.cos(a) + Math.sin(a) > 0) !== front) continue; const i = 62 + Math.cos(a) * 36, j = 33 + Math.sin(a) * 27; const z = hf(i, j) - 3; B(ctx, gx, gy, i - 1.7, j - 1.7, z, 3.4, 3.4, 11 + (k % 10 === 0 ? 8 : 0), st('#b39c74')); } };
      rampart(false);
      for (const q of items) {
        const z = hf(q.i + q.a / 2, q.j + q.b / 2) - 1;
        if (!q.t) {
          const c = pick(['#cbb48a', '#bfa67c', '#d3c09a', '#c59f78'], q.k);
          B(ctx, gx, gy, q.i, q.j, z, q.a, q.b, q.h, st(c));
          windowsY(ctx, gx, gy, q.i + 1.4, q.i + q.a - 0.4, q.j + q.b, z + 4, z + q.h - 1, DKW, 2.6, 7, q.k % 3 ? '#6a5a44' : undefined, 0.9, 3.6);
          windowsX(ctx, gx, gy, q.i + q.a, q.j + 1.2, q.j + q.b - 0.4, z + 4, z + q.h - 1, DKW, 2.6, 7, undefined, 0.9, 3.6);
          hip(ctx, gx, gy, q.i - 0.5, q.j - 0.5, z + q.h, q.a + 1, q.b + 1, 3.5, pick(['#b0694a', '#a86044', '#b9785a'], q.k));
          continue;
        }
        const c = pick([ST, '#b9a27a', '#cbb58e'], q.k), h = q.h;
        shadow(ctx, gx, gy, q.i, q.j, 5, 5, h * 0.4, z);
        B(ctx, gx, gy, q.i, q.j, z, 5, 5, h, st(c));
        for (let y = 12; y < h - 14; y += 11) for (const [u, face] of [[1.4 + (y % 3), 0], [2.6, 1]] as const) (face ? faceX : faceY)(ctx, gx, gy, face ? q.i + 5 : q.i + u, face ? q.j + u : q.j + 5, z + y + face * 5, 0.5, 1, '#5a4a38');
        faceY(ctx, gx, gy, q.i + 1.8, q.j + 5, z + h - 13, 1.4, 6, DKW); faceX(ctx, gx, gy, q.i + 5, q.j + 1.8, z + h - 13, 1.4, 6, DKW);
        faceY(ctx, gx, gy, q.i + 1.8, q.j + 5, z + 3, 1.6, 7, DKW);
        if (h > 100) {
          // Torre Grossa and its sister: corbelled top and bell arch
          B(ctx, gx, gy, q.i - 0.6, q.j - 0.6, z + h - 4, 6.2, 6.2, 5, st(c)); battlements(ctx, gx, gy, q.i - 0.6, q.j - 0.6, 6.2, 6.2, z + h + 1, c, 3, 2);
          const t = P(gx, gy, q.i + 2.5, q.j + 2.5, z + h + 1); px(ctx, t.x - 3, t.y - 9, 1.5, 9, shade(c, 0.85)); px(ctx, t.x + 1.5, t.y - 9, 1.5, 9, c); px(ctx, t.x - 3, t.y - 10, 6, 1.5, shade(c, 1.1)); ell(ctx, t.x, t.y - 6, 1.2, 1.6, '#5f6a50');
        } else if (q.k % 3 === 0) { const t = P(gx, gy, q.i + 2, q.j + 2, z + h); bush(ctx, t.x, t.y, 2, '#6d8648'); } else hip(ctx, gx, gy, q.i + 0.2, q.j + 0.2, z + h, 4.6, 4.6, 1.5, '#a86a4c');
      }
      rampart(true);
      wallY(ctx, gx, gy, 61.8, 58, 66, 38, 58, (u, z) => { const b = hf(62, 60) - 3, x = Math.abs(u - 62); return z < b || z > b + 18 ? null : x < 1.8 && z < b + 7 + 3 * Math.sqrt(1 - (x / 1.8) ** 2) ? '#33291f' : shade('#b39c74', z > b + 16.5 && Math.floor(u) % 2 ? 1 : z % 3 < 0.5 ? 0.7 : 0.84); });
      // white road with its cypresses
      for (let t = 0; t < 1; t += 0.004) { const i = 62 + 40 * t, j = 63 + 20 * t - 6 * Math.sin(t * 3.1); const q = P(gx, gy, i, j, hf(i, j)); px(ctx, q.x - 2.5, q.y - 1, 5, 1.5, h2(R(t * 250), 1) % 5 ? '#ddd0ac' : '#c9ba94'); }
      for (let k = 0; k < 9; k++) { const t = 0.12 + k * 0.1, i = 64 + 40 * t, j = 59 + 20 * t - 6 * Math.sin(t * 3.1); const q = P(gx, gy, i, j, hf(i, j)); cypress(ctx, q.x, q.y, 17 + (k % 3)); }
      for (let k = 0; k < 26; k++) { const i = (k * 41) % 126, j = 58 + ((k * 17) % 25); if (i > 56) continue; const q = P(gx, gy, i, j, hf(i, j)); k % 5 ? tree(ctx, q.x, q.y, 5, '#8a9670') : cypress(ctx, q.x, q.y, 16); }
      { const z = hf(18, 72); townHouse(ctx, gx, gy, 14, 68, 11, 8, 11, '#d9b98a', { z, rh: 4, shut: '#6a5a44' }); }
    });
    for (let k = 0; k < 7; k++) { const t = (k + 0.5) / 7 + f * 0.01, i = 62 + 40 * t, j = 63 + 20 * t - 6 * Math.sin(t * 3.1); const q = P(gx, gy, i, j, hf(i, j)); person(ctx, q.x, q.y, pick(CLOTH, k), pick(SKIN, k)); }
  }, 2, 2);
}

// ---------------------------------------------------------------- Bellagio, Lake Como

const DKW = '#453829';
function lakeVilla(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    ridge(ctx, gx, gy, 24, 448, (x) => Math.max(swell(x, 110, 120, 138), swell(x, 250, 110, 104), swell(x, 380, 120, 160)) + 6 * Math.sin(x / 12), '#7f8f78', { kind: 'grass', haze: 0.42, rock: '#9a9a92', seed: 5 });
    ridge(ctx, gx, gy, 24, 448, (x) => 16 + Math.max(swell(x, 80, 70, 54), swell(x, 410, 80, 62)), '#58784c', { haze: 0.2, seed: 9 });
    water(ctx, gx, gy, 0, 0, 128, 84, f, '#38788c');
    // the wooded promontory between two arms of the lake
    const hf = (i: number, j: number) => { const w = 35 - j * 0.27 + 4 * (vn(j * 0.12, 1, 410) - 0.5), d = (w - Math.abs(i - 64)) / w; const e = clamp((77 - j) / 8); return d < 0 || e <= 0 ? 0 : (3 + Math.max(0, 40 - j * 0.62) * smoothstep(d * 1.5)) * Math.sqrt(e); };
    terrain(ctx, gx, gy, 26, 0, 76, 80, hf, (i, j, h) => (h < 1.2 ? '' : patch(i, j, 0.5) ? '#6b8f48' : '#7a9d50'), { rock: '#9a8f7a', strata: 5 });
    still(ctx, (ctx) => {
      const items: { i: number; j: number; go: () => void }[] = [];
      const add = (i: number, j: number, go: () => void) => items.push({ i, j, go });
      add(65, 16, () => {
        // the grand villa on its balustraded terrace
        const VY = '#e2c484', z = hf(64, 14) - 1;
        B(ctx, gx, gy, 49, 6, z - 5, 32, 21, 6, st('#cfc4ac'));
        shadow(ctx, gx, gy, 53, 8, 24, 12, 24, z + 1);
        B(ctx, gx, gy, 53, 8, z + 1, 24, 12, 25, st(VY, 'plaster'));
        for (const y of [4, 13]) { windowsY(ctx, gx, gy, 54.6, 76.6, 20, z + 1 + y, z + 9 + y, '#4b5a68', 3.4, 20, '#4f7a5c', 1.4, 6); windowsX(ctx, gx, gy, 77, 9.6, 19.6, z + 1 + y, z + 9 + y, '#4b5a68', 3.4, 20, '#4f7a5c', 1.4, 6); }
        band(ctx, gx, gy, 53, 8, 24, 12, z + 12.6, '#efe3c4'); cornice(ctx, gx, gy, 53, 8, 24, 12, z + 24.5, '#efe3c4', 1.5);
        archesY(ctx, gx, gy, 63, 67, 20, z + 1, 2.4, 8, 4, '#4a3a2c');
        hip(ctx, gx, gy, 52.4, 7.4, z + 26, 25.2, 13.2, 6, '#a8644a'); B(ctx, gx, gy, 61, 12, z + 29, 8, 6, 7, st(VY, 'plaster')); archesY(ctx, gx, gy, 62, 69, 18, z + 30, 1.5, 5, 2.4, '#4b5a68'); hip(ctx, gx, gy, 60.6, 11.6, z + 36, 8.8, 6.8, 3, '#a8644a');
        for (const u of [55, 73]) chimney(ctx, gx, gy, u, 13, z + 28, 5, '#c9a478');
        balusters(ctx, gx, gy, 'x', 27, 49, 81, z + 1, 3.5, '#d6ccb6'); balusters(ctx, gx, gy, 'y', 81, 6, 27, z + 1, 3.5, '#e0d6c0');
        for (const u of [51, 57, 63, 69, 75]) { const q = P(gx, gy, u, 25, z + 1); px(ctx, q.x - 1.5, q.y - 2.5, 3, 2.5, '#b9694a'); ell(ctx, q.x, q.y - 4.5, 2.4, 2.4, '#4f7a3a'); }
        for (let k = 0; k < 8; k++) B(ctx, gx, gy, 61, 27 + k, 0, 6, 1, Math.max(1, z - k * 1.4), st('#cfc4ac', 'none'));
      });
      const PC = ['#e0b48c', '#e6cc8c', '#d8a08a', '#e9dcc4', '#cf9068', '#dcc0a4'];
      [[44, 38], [56, 39], [68, 38], [80, 37], [48, 50], [59, 51], [70, 50], [52, 62], [63, 63]].forEach(([i, j], k) => add(i + 4, j + 3.6, () => townHouse(ctx, gx, gy, i, j, 9, 7.6, 17 + (h2(k, 5) % 7), PC[k % 6], { z: Math.max(0, hf(i + 5, j + 6) - 2), rh: 4, storey: 6.6, shut: k % 2 ? '#4f7a5c' : '#7a6248', roof: '#a8644a' })));
      { const i = 74, j = 55; add(i + 2, j + 2, () => { const z = Math.max(1, hf(i, j) - 2); B(ctx, gx, gy, i - 6, j, z, 10, 7, 13, st('#cbbb98')); roofX(ctx, gx, gy, i - 6.4, j - 0.4, z + 13, 10.8, 7.8, 5, '#a8644a', '#cbbb98'); B(ctx, gx, gy, i - 10, j + 1, z, 4.6, 4.6, 32, st('#bfae88')); archesY(ctx, gx, gy, i - 9.4, i - 5.8, j + 5.6, z + 23, 1.3, 6, 1.9, '#3f342a'); archesX(ctx, gx, gy, i - 5.4, j + 1.6, j + 5.4, z + 23, 1.3, 6, 1.9, '#3f342a'); hip(ctx, gx, gy, i - 10.4, j + 0.6, z + 32, 5.4, 5.4, 6, '#a8644a'); }); }
      for (const [i, j, h] of [[45, 12, 22], [47, 18, 20], [86, 10, 23], [84, 17, 21], [44, 28, 18], [88, 26, 19], [82, 47, 16], [45, 46, 17], [61, 72, 15]] as const) add(i, j, () => { const q = P(gx, gy, i, j, hf(i, j)); cypress(ctx, q.x, q.y, h); });
      for (let k = 0; k < 30; k++) { const i = 34 + (h2(k, 1) % 60), j = 2 + (h2(k, 2) % 70); if ((i > 42 && i < 86 && j > 34) || (i > 47 && i < 83 && j > 4 && j < 37) || hf(i, j) < 5) continue; add(i, j, () => { const q = P(gx, gy, i, j, hf(i, j)); k % 4 ? tree(ctx, q.x, q.y, 6 + (k % 3), k % 2 ? '#4f7a3e' : '#668a48') : stonePine(ctx, q.x, q.y, 17); }); }
      items.sort((a, b) => a.i + a.j - b.i - b.j);
      for (const t of items) t.go();
      // the landing stage
      B(ctx, gx, gy, 60, 76, 0, 14, 5, 2, st('#a08a6a', 'wood'));
      for (const [u, v] of [[60, 81], [67, 81], [74, 81]]) { const q = P(gx, gy, u, v); px(ctx, q.x - 0.5, q.y - 6, 1, 7, '#5d4a3a'); }
      for (const u of [62, 70]) { const q = P(gx, gy, u, 77.5, 2); umbrella(ctx, q.x, q.y, '#e6dfcc', 6); }
    });
    for (const [i, j] of [[14, 40], [104, 54], [26, 66]] as const) { const q = P(gx, gy, i + f, j); hull(ctx, q.x, q.y, 7, 1.7, 2, '#7a3f24', '#b98a54'); person(ctx, q.x - 2, q.y - 1, '#e6e6e0', SKIN[0]); B(ctx, q.x, q.y, 0, -1, 2, 2, 2, 2, st('#e9e2d0', 'none')); }
    crowd(ctx, gx, gy, 61, 77, 12, 3, 5, 4, 2, f);
    const fq = P(gx, gy, 104 - f, 74);
    ferry(ctx, fq.x, fq.y, 0.9);
  }, 2, 2);
}

// ---------------------------------------------------------------- Burano

function burano(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const COL = ['#c8453c', '#e0b13c', '#3f82b4', '#4f9a5c', '#dc7c3c', '#8a5aa0', '#dc8aa4', '#4aa39a', '#3f5490', '#dc9a4a'];
    still(ctx, (ctx) => {
      floor(ctx, gx, gy, 0, 0, 128, 84, (u, v) => { const r = Math.floor(v / 1.5), t = (u + (r % 2) * 1.4) % 2.8; return v % 1.5 < 0.22 || t < 0.22 ? '#a89e8c' : h2(Math.floor((u + (r % 2) * 1.4) / 2.8), r) % 4 ? '#c3b9a6' : '#b6ac98'; });
      // the leaning campanile of San Martino behind the houses
      const T = '#c39a7c', lean = (z: number) => z * 0.045;
      for (let z = 0; z < 108; z += 4) { const o = lean(z); B(ctx, gx, gy, 91 + o, 5 - o * 0.4, z, 8, 8, 4, { ...st(T, 'brick'), edge: false }); }
      for (const z of [0, 34, 68, 100]) { const o = lean(z); band(ctx, gx, gy, 91 + o, 5 - o * 0.4, 8, 8, z + 1, '#ddd0b8', 2); }
      for (let z = 12; z < 98; z += 12) { const o = lean(z); faceY(ctx, gx, gy, 94.6 + o, 13 - o * 0.4, z, 0.8, 4, '#4a3a2e'); for (const u of [1.2, 6.2]) { faceY(ctx, gx, gy, 91 + o + u, 13 - o * 0.4, z, 0.6, 10, shade(T, 0.66)); faceX(ctx, gx, gy, 99 + o, 5 - o * 0.4 + u, z, 0.6, 10, shade(T, 0.8)); } }
      const bo = lean(108); B(ctx, gx, gy, 91 + bo, 5 - bo * 0.4, 108, 8, 8, 14, st('#e0d6c2')); archesY(ctx, gx, gy, 92 + bo, 98.4 + bo, 13 - bo * 0.4, 110, 1.6, 9, 2.2, '#4a3a2e'); archesX(ctx, gx, gy, 99 + bo, 6 - bo * 0.4, 12.4 - bo * 0.4, 110, 1.6, 9, 2.2, '#4a3a2e'); cornice(ctx, gx, gy, 91 + bo, 5 - bo * 0.4, 8, 8, 121, '#e0d6c2', 1.5);
      const tq = P(gx, gy, 95 + bo, 9 - bo * 0.4, 122.5); cyl(ctx, tq.x, tq.y, 7.5, 5, '#d8ccb6'); cone(ctx, tq.x, tq.y - 5, 7.5, 16, '#a8705a'); px(ctx, tq.x - 0.25, tq.y - 26, 0.5, 6, '#6a5a44');
      // fishermen's houses, every one its own colour, white-framed windows and flared chimneys
      const house = (i: number, j: number, w: number, b: number, h: number, k: number, side: boolean) => {
        const c = pick(COL, k);
        B(ctx, gx, gy, i, j, 0, w, b, h, st(c, 'plaster'));
        wallY(ctx, gx, gy, j + b, i, i + w, 0, h, (u, z) => {
          const x = u - i;
          if (z < 1.6) return shade('#b9ae9a', 0.8);
          if (x > 0.7 && x < 2.5 && z < 8.6) return x < 1 || x > 2.2 || z > 8 ? '#e9e6dc' : (h2(k, 4) % 2 ? '#3f6a4c' : '#6a4a34');
          for (const [a, y0] of [[3.6, 3.4], [0.8, h - 7.6], [3.6, h - 7.6]] as const) { const y = z - y0; if (y > -0.5 && y < 5.4 && x > a - 0.9 && x < a + 2.3) return x < a - 0.1 || x > a + 1.5 ? (y > 0.2 && y < 4.8 ? (h2(k, 5) % 2 ? '#3f6a4c' : '#54706a') : null) : x < a + 0.15 || x > a + 1.25 || y < 0.4 || y > 4.7 ? '#ece9e0' : Math.abs(x - a - 0.7) < 0.12 ? '#ece9e0' : '#3c4852'; }
          return z > h - 0.8 ? '#e6e0d2' : null;
        });
        if (side) windowsX(ctx, gx, gy, i + w, j + 2, j + b - 1, 3, h - 1, '#3c4852', 4, 9, '#3f6a4c', 1.4, 5);
        hip(ctx, gx, gy, i - 0.3, j - 0.4, h, w + 0.6, b + 0.8, 3.6, '#b06a4a');
        const ch = P(gx, gy, i + w - 1.6, j + b * 0.4, h + 2);
        px(ctx, ch.x - 1.5, ch.y - 6, 1.5, 6, shade(c, 0.8)); px(ctx, ch.x, ch.y - 6, 1.5, 6, c);
        poly(ctx, [[ch.x - 1.5, ch.y - 5], [ch.x + 1.5, ch.y - 5], [ch.x + 3, ch.y - 9], [ch.x - 3, ch.y - 9]], shade('#d9cbb2', 0.92)); px(ctx, ch.x - 3, ch.y - 9.5, 6, 1, '#efe6d4');
        const fl = P(gx, gy, i + 4.4, j + b, 3); px(ctx, fl.x - 2, fl.y - 1.5, 3.5, 1.5, k % 2 ? '#d9455a' : '#e6a03c'); px(ctx, fl.x - 2, fl.y - 0.25, 3.5, 1, '#4f7a3c');
      };
      for (let k = 0; k < 18; k++) house(k * 7.1, 21, 6.9, 14, 19 + (h2(k, 1) % 8), (k * 7 + (k >> 2)) % 10, k === 17);
      // washing strung across the fronts
      for (const i of [10, 38, 66, 94]) { for (let u = 0; u <= 13; u += 0.25) { const q = P(gx, gy, i + u, 36.4, 14 - 1.4 * Math.sin((u / 13) * 3.14)); px(ctx, q.x, q.y, 0.5, 0.5, '#6d736f'); } for (let k = 0; k < 6; k++) { const u = 1 + k * 2, q = P(gx, gy, i + u, 36.4, 14 - 1.4 * Math.sin((u / 13) * 3.14)); px(ctx, q.x, q.y, 2.5, 4 + (k % 2), pick(['#f2f0e8', '#b5443a', '#e8e2d0', '#3f78a8', '#e0b13c'], k + i)); px(ctx, q.x + 2, q.y, 0.5, 4, 'rgba(0,0,0,0.12)'); } }
    });
    water(ctx, gx, gy, 0, 42, 128, 11, f, '#3f8a8a');
    // the coloured fronts broken up in the canal
    for (let k = 0; k < 190; k++) { const u = (h2(k, 12) % 1270) / 10, v = 42.5 + (h2(k, 13) % 60) / 10; const q = P(gx, gy, u, v); const w = Math.floor((u + (v - 42)) / 7.1); if ((k + f) % 4 === 0) continue; ctx.globalAlpha = 0.45; px(ctx, q.x - 1.5, q.y, 3, 0.75, pick(COL, (w * 7 + (w >> 2)) % 10)); ctx.globalAlpha = 1; }
    still(ctx, (ctx) => { faceY(ctx, gx, gy, 0, 42, -3, 128, 3, '#8f8673'); for (let i = 0; i < 128; i += 3) faceY(ctx, gx, gy, i, 42, -3, 0.25, 3, '#746b5a'); B(ctx, gx, gy, 0, 41.4, 0, 128, 0.8, 0.8, st('#d9d2c2', 'none')); for (let i = 7; i < 128; i += 14) { const q = P(gx, gy, i, 43); px(ctx, q.x - 0.5, q.y - 11, 1.25, 12, '#6a5240'); } });
    [[10, '#e9e7de'], [32, '#3f78a8'], [58, '#4f8a5c'], [84, '#b5443a'], [110, '#d9b03c']].forEach(([i, c], k) => { const q = P(gx, gy, (i as number) + (f && k % 2 ? 0.6 : 0), 47); boat(ctx, q.x, q.y, 14, c as string, k % 2 ? undefined : ['#d9cdb0']); });
    still(ctx, (ctx) => {
      B(ctx, gx, gy, 0, 52, 0, 128, 0.8, 0.8, st('#d9d2c2', 'none'));
      const COLS = COL;
      for (const [i, k] of [[0, 2], [7.1, 0], [14.2, 1], [21.3, 6], [28.4, 3], [35.5, 5], [85.4, 4], [92.5, 7], [99.6, 0], [106.7, 1], [113.8, 8], [120.9, 6]] as const) {
        const h = 16 + (h2(R(i), 2) % 6), c = COLS[k];
        B(ctx, gx, gy, i, 63, 0, 6.9, 13, h, st(c, 'plaster'));
        wallY(ctx, gx, gy, 76, i, i + 6.9, 0, h, (u, z) => { const x = u - i; if (x > 0.7 && x < 2.5 && z < 8.6) return x < 1 || x > 2.2 || z > 8 ? '#e9e6dc' : '#3f6a4c'; for (const y0 of [3, h - 6.6]) { const y = z - y0; for (const a of y0 === 3 ? [3.9] : [0.9, 3.9]) if (y > 0 && y < 5 && x > a - 0.7 && x < a + 2) return x < a || x > a + 1.3 ? '#54706a' : y < 0.5 || y > 4.4 || x < a + 0.2 || x > a + 1.1 ? '#ece9e0' : '#3c4852'; } return null; });
        if (i > 120 || i === 35.5) windowsX(ctx, gx, gy, i + 6.9, 65, 75, 3, h - 1, '#3c4852', 4, 8, '#3f6a4c', 1.4, 4.6);
        hip(ctx, gx, gy, i - 0.3, 62.6, h, 7.5, 13.8, 3.6, '#b06a4a');
      }
      // the lace shop with its cloths hung out
      B(ctx, gx, gy, 50, 62, 0, 26, 12, 17, st('#dc9a9a', 'plaster'));
      for (let u = 51.5; u < 74; u += 6) { faceY(ctx, gx, gy, u, 74, 0.5, 4.4, 8, '#ece9e0'); faceY(ctx, gx, gy, u + 0.4, 74, 1, 3.6, 7, '#46525c'); for (let k = 0; k < 3; k++) { const q = P(gx, gy, u + 0.8 + k * 1.2, 74, 7); for (let y = 0; y < 5; y += 0.5) for (let x = 0; x < 1.5; x += 0.5) if ((Math.floor(x * 2) + Math.floor(y * 2)) % 2 === 0 || y < 1) px(ctx, q.x + x, q.y + y, 0.5, 0.5, '#f8f6f0'); } }
      windowsX(ctx, gx, gy, 76, 64, 73, 3, 14, '#3c4852', 4, 9, '#3f6a4c', 1.4, 5);
      signY(ctx, gx, gy, 52, 74.1, 10.4, 22, 6, '#f1ede2', 'MERLETTI', '#3a4046');
      hip(ctx, gx, gy, 49.6, 61.6, 17, 26.8, 12.8, 4.5, '#b06a4a');
    });
    crowd(ctx, gx, gy, 4, 36.6, 120, 4, 13, 9, 0, f);
    crowd(ctx, gx, gy, 4, 54, 120, 7, 16, 19, 0, f);
  }, 2, 2);
}

// ---------------------------------------------------------------- Galleria Vittorio Emanuele II

/** Iron-ribbed barrel vault in thin glass, open enough to see the arcade under it. */
function glassVault(ctx: C2, gx: number, gy: number, axis: 'i' | 'j', from: number, to: number, c0: number, c1: number, z: number, rise: number) {
  const at = (u: number, t: number) => { const w = c0 + (c1 - c0) * (0.5 - 0.5 * Math.cos(t * Math.PI)), zz = z + rise * Math.sin(t * Math.PI); return axis === 'i' ? P(gx, gy, u, w, zz) : P(gx, gy, w, u, zz); };
  for (let u = from; u < to; u += 0.5) for (let t = 0; t < 1; t += 0.03) { const q = at(u, t); if (h2(Math.floor((u - from) / 4), Math.floor(t * 8), 420) % 5 !== 0) continue; px(ctx, q.x, q.y, 1, 0.75, 'rgba(214,234,242,0.24)'); }
  for (let u = from; u <= to; u += 4) for (let t = 0; t <= 1; t += 0.012) { const q = at(u, t); px(ctx, q.x - 0.25, q.y, 0.75, 0.75, t < 0.5 ? '#6a7a84' : '#8fa0a8'); }
  for (let t = 0; t <= 1.001; t += 0.125) { const a = at(from, t), b = at(to, t); line(ctx, a.x, a.y, b.x, b.y, 'rgba(120,138,148,0.75)', 0.5); }
}
function galleria(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const CR = '#dcc598', DK = '#3f3a36', GO = '#c79a3c', H = 58;
    /** Arcade elevation: black shopfronts lettered in gold, tall arched windows, caryatid mezzanine, iron balconies. */
    const face = (o: number, len: number, dim: number) => (u: number, z: number) => {
      const n = Math.max(1, Math.round(len / 7)), w = len / n, t = ((u - o) % w) - w / 2, x = Math.abs(t);
      if (x > w / 2 - 1) return z > 53 ? shade(CR, dim * 1.06) : shade(CR, dim * (t > 0 ? 0.82 : 1.12) * (z % 14 > 12.6 ? 1.1 : 1));
      if (z < 13) { const top = 9 + 3.4 * Math.sqrt(Math.max(0, 1 - (x / (w / 2 - 1.3)) ** 2)); if (x > w / 2 - 1.4 || z > top) return shade(CR, dim); if (z > 9) return x % 0.9 < 0.2 ? '#2a2826' : '#8fa2a8'; if (z > 7) return z > 7.5 && z < 8.5 && Math.floor(u * 3) % 4 ? GO : '#1f1f21'; return x < 0.15 || z < 1 ? '#1f1f21' : Math.floor(u * 2 + z) % 5 === 0 ? '#f1dca4' : '#c9a468'; }
      if (z < 14.4) return shade(CR, dim * 1.14);
      if (z < 27) { const y = z - 15; if (y < 2.4) return x < 2.2 ? (Math.floor(u * 4) % 2 ? '#2f3336' : shade(CR, dim * 0.7)) : null; return inArch(t + 20, y, 20, 1.5, 0, 8) ? (x < 0.16 || Math.abs(y - 6) < 0.3 ? shade(CR, dim) : DK) : inArch(t + 20, y, 20, 2, 0, 8.4) ? shade(CR, dim * 1.14) : null; }
      if (z < 30) return shade(CR, dim * (Math.floor(u * 2) % 3 ? 0.94 : 0.72));
      if (z < 42) { const y = z - 31; return x < 1.2 && y > 0.6 && y < 8 ? (x < 0.16 ? shade(CR, dim) : DK) : x < 1.7 && y < 9.4 ? shade(CR, dim * 1.12) : null; }
      if (z < 44) return shade(CR, dim * 1.14);
      if (z < 53) return x < 0.9 && z > 45.4 && z < 50.4 ? DK : x < 1.4 && z < 51.4 ? shade(CR, dim * 1.06) : null;
      return Math.floor(u * 1.6) % 2 ? shade(CR, dim * 0.74) : shade(CR, dim * 1.1);
    };
    still(ctx, (ctx) => {
      // marble floor: lozenges and borders of the cross-shaped arcade
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#c9bda6');
      floor(ctx, gx, gy, 0, 0, 128, 84, (u, v) => {
        const ina = v > 34 && v < 50, inb = u > 56 && u < 72;
        if (!ina && !inb) return null;
        const e = ina && inb ? 9 : ina ? Math.min(v - 34, 50 - v) : Math.min(u - 56, 72 - u);
        if (e < 0.6) return '#6a4a3c'; if (e < 1.6) return '#d9ceb8'; if (e < 2) return '#8a5a48';
        const a = (u + v) / 3, b = (u - v + 90) / 3, m = Math.abs((a % 1) - 0.5) + Math.abs((b % 1) - 0.5);
        return m > 0.84 ? '#7a4a3c' : (Math.floor(a) + Math.floor(b)) % 2 ? (m < 0.25 ? '#8a6a52' : '#ddd3bf') : m < 0.25 ? '#ece4d2' : '#c3a584';
      });
      // central octagon: the arms of Savoy and the bull of Turin
      floor(ctx, gx, gy, 54, 32, 20, 20, (u, v) => { const x = Math.abs(u - 64), y = Math.abs(v - 42), d = Math.max(x, y, (x + y) * 0.72); if (d > 9.6) return null; if (d > 9) return '#6a4a3c'; if (d > 7.4) return Math.floor(Math.atan2(v - 42, u - 64) * 9) % 2 ? '#c3a584' : '#e6dcc6'; if (d > 6.8) return '#33507a'; if (x < 1.1 || y < 1.1) return d < 4.6 ? '#ece4d2' : '#ddd3bf'; return d < 4.6 ? '#a8443a' : '#d3c5a8'; });
      { const q = P(gx, gy, 70, 47.4); ell(ctx, q.x, q.y, 6, 3, '#33507a'); ell(ctx, q.x, q.y, 5, 2.4, '#e9e0c8'); ell(ctx, q.x - 0.5, q.y - 0.25, 2.8, 1.1, '#7d5236'); ell(ctx, q.x + 2.5, q.y - 1, 1.1, 0.9, '#7d5236'); }
      const block = (i: number, j: number, a: number, b: number) => {
        B(ctx, gx, gy, i, j, 0, a, b, H, st(CR));
        wallY(ctx, gx, gy, j + b, i, i + a, 0, H - 2, face(i, a, 0.82));
        wallX(ctx, gx, gy, i + a, j, j + b, 0, H - 2, face(j, b, 1));
        cornice(ctx, gx, gy, i, j, a, b, H - 2, CR, 2);
        hip(ctx, gx, gy, i + 2, j + 2, H + 0.5, a - 4, b - 4, 6, '#8d6a58');
        for (let u = 8; u < a - 6; u += 11) chimney(ctx, gx, gy, i + u, j + b * 0.5, H + 5, 5, '#a5694c');
      };
      block(6, 1, 50, 33);
      block(72, 1, 52, 33);
      // the triumphal arch on the Piazza del Duomo
      B(ctx, gx, gy, 0, 28, 0, 7, 28, 72, st(CR));
      wallX(ctx, gx, gy, 7, 28, 56, 0, 72, (u, z) => { const x = Math.abs(u - 42), top = 40 + 14 * Math.sqrt(Math.max(0, 1 - (x / 7.4) ** 2)); if (x < 7.4 && z < top) return z > 40 && (x % 2.2 < 0.3 || Math.abs(Math.hypot(x * 1.9, z - 40) - 9) < 0.7) ? '#6a7a84' : z > 40 ? '#a9c0ca' : shade('#b9c7c9', 0.86 + z * 0.004); if (x < 8.6 && z < top + 2) return shade(CR, 1.14); if (z > 58 && z < 60.5) return shade(CR, 1.14); if (z > 69) return shade(CR, 1.1); if (x > 9.4 && x < 10.8) return shade(CR, 1.1); if (x > 11.4 && x < 13 && z % 16 > 5 && z % 16 < 13 && z < 56) return DK; return z > 62 && z < 67 && Math.floor(u * 2) % 5 < 3 ? shade(CR, 0.66) : null; });
      cornice(ctx, gx, gy, 0, 28, 7, 28, 71, CR, 2);
      glassVault(ctx, gx, gy, 'j', 0, 33, 56, 72, H - 2, 15);
      glassVault(ctx, gx, gy, 'i', 7, 55, 34, 50, H - 2, 15);
      glassVault(ctx, gx, gy, 'i', 73, 124, 34, 50, H - 2, 15);
      // the great iron and glass dome over the crossing, forty-seven metres up
      const dz = H + 4, dr = 11.4;
      for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.283, q = P(gx, gy, 64 + Math.cos(a) * dr, 42 + Math.sin(a) * dr, H - 2); px(ctx, q.x - 0.5, q.y - 7, 1, 7, '#8d9aa0'); }
      const dc = (a: number, e: number) => P(gx, gy, 64 + Math.cos(a) * dr * Math.cos(e), 42 + Math.sin(a) * dr * Math.cos(e), dz + 26 * Math.sin(e));
      for (let a = 0; a < 6.283; a += 0.03) for (let e = 0; e < 1.5; e += 0.07) if (h2(Math.floor(a * 5.1), Math.floor(e * 5), 421) % 3 === 0) { const q = dc(a, e); px(ctx, q.x, q.y, 1, 1, Math.cos(a - 5.5) > 0.3 ? 'rgba(232,245,250,0.4)' : 'rgba(160,194,208,0.3)'); }
      for (let k = 0; k < 32; k++) { const a = (k / 32) * 6.283, near = Math.cos(a) + Math.sin(a) > 0; for (let e = 0; e < 1.45; e += 0.02) { const q = dc(a, e); px(ctx, q.x, q.y, near ? 0.75 : 0.5, 0.75, near ? '#8fa0a8' : 'rgba(96,112,122,0.7)'); } }
      for (const e of [0, 0.35, 0.7, 1.05, 1.4]) for (let a = 0; a < 6.283; a += 0.02 / Math.max(0.2, Math.cos(e))) { const q = dc(a, e); px(ctx, q.x, q.y, 0.75, e ? 0.5 : 1.5, e ? '#7f919a' : '#b9c4c6'); }
      { const q = dc(0, 1.57); cyl(ctx, q.x, q.y + 1, 3, 5, '#a9b6ba', '#c9d4d6', 'none'); cone(ctx, q.x, q.y - 4, 3, 5, '#7f919a'); }
      glassVault(ctx, gx, gy, 'j', 52, 84, 56, 72, H - 2, 15);
    });
    crowd(ctx, gx, gy, 9, 36, 114, 12, 34, 3, 0, f);
    crowd(ctx, gx, gy, 58, 4, 12, 78, 14, 5, 0, f);
    still(ctx, (ctx) => {
      // near blocks cut down to a plan so the arcade shows: shops with counters and goods
      for (const [i, a] of [[6, 50], [72, 52]] as const) {
        lawn(ctx, gx, gy, i, 50, a, 34, '#b99a74');
        const n = Math.round(a / 8.4), w = a / n;
        for (let k = 0; k < n; k++) { B(ctx, gx, gy, i + k * w, 50, 0, 1, 34, 8, st(CR)); if (k % 2 === 0) { B(ctx, gx, gy, i + k * w + 2.6, 60, 0, w - 4, 3, 4.5, st('#7a5236', 'none')); for (let m = 0; m < 4; m++) { const q = P(gx, gy, i + k * w + 3.2 + m, 61.4, 4.5); px(ctx, q.x - 1, q.y - 2, 1.5, 2, pick(['#c8453c', '#e0b13c', '#f1ede2', '#3f78a8'], m + k)); } } else for (let m = 0; m < 3; m++) { const q = P(gx, gy, i + k * w + 4.4, 56 + m * 8); ell(ctx, q.x, q.y - 4, 3.4, 1.7, '#efe9dc'); px(ctx, q.x - 0.25, q.y - 4, 0.5, 4, '#4a3a2c'); for (const d of [-5, 5]) px(ctx, q.x + d - 1, q.y - 3, 2, 3, '#8a3a34'); } }
        B(ctx, gx, gy, i + a - 1, 50, 0, 1, 34, 8, st(CR));
        B(ctx, gx, gy, i, 83, 0, a, 1, 13, st(CR));
        wallY(ctx, gx, gy, 84, i, i + a, 0, 13, face(i, a, 0.82));
      }
    });
  }, 2, 2);
}

// ---------------------------------------------------------------- Castel Sant'Angelo

/** Bernini's marble angel: robe, raised wings. */
function angel(ctx: C2, x: number, y: number, c = '#e6e1d4') {
  poly(ctx, [[x - 0.5, y - 7.5], [x - 4, y - 11], [x - 3.5, y - 6], [x - 1, y - 4]], shade(c, 0.74));
  poly(ctx, [[x + 1, y - 7.5], [x + 4.5, y - 11], [x + 4, y - 6], [x + 1.5, y - 4]], shade(c, 1.06));
  poly(ctx, [[x - 2, y], [x + 2, y], [x + 1.5, y - 7.5], [x - 1, y - 7.5]], shade(c, 0.86));
  px(ctx, x + 0.5, y - 7.5, 1, 7.5, shade(c, 1.1)); px(ctx, x - 0.5, y - 5, 0.5, 5, shade(c, 0.7));
  ell(ctx, x + 0.25, y - 8.8, 1.1, 1.3, shade(c, 1.04));
}
function santAngelo(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const BR = '#a9835e', TV = '#d3c6aa', DK = '#3f3228';
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 54, '#8aa056');
      floor(ctx, gx, gy, 0, 46, 128, 7, (u, v) => (h2(Math.floor(u * 1.5), Math.floor(v * 1.5)) % 4 ? '#b0a590' : '#a29782'));
    });
    water(ctx, gx, gy, 0, 53, 128, 22, f, '#6a8468');
    still(ctx, (ctx) => {
      faceY(ctx, gx, gy, 0, 53, -4, 128, 6, '#a39880'); for (let i = 0; i < 128; i += 4) faceY(ctx, gx, gy, i, 53, -4, 0.3, 6, '#877c66');
      lawn(ctx, gx, gy, 0, 75, 128, 9, '#b3a890');
      // square enceinte with four pointed-prow bastions
      shadow(ctx, gx, gy, 24, 4, 74, 38, 20);
      B(ctx, gx, gy, 24, 4, 0, 74, 38, 17, st(BR, 'brick'));
      band(ctx, gx, gy, 24, 4, 74, 38, 14, TV, 1.2);
      battlements(ctx, gx, gy, 24, 4, 74, 38, 17, BR, 3, 3);
      const bastion = (ci: number, cj: number) => { shadow(ctx, gx, gy, ci - 6, cj - 6, 12, 12, 16); const q = P(gx, gy, ci, cj, 0); cyl(ctx, q.x, q.y, 18, 20, shade(BR, 1.04), shade(BR, 0.92), 'brick'); for (let k = -17.5; k < 17.5; k += 0.5) { const dy = 9 * Math.sqrt(1 - (k / 18) ** 2); px(ctx, q.x + k, q.y + dy - 17, 0.5, 1.25, shade(TV, 0.86 + k * 0.008)); if (Math.floor(k / 2 + 40) % 2) px(ctx, q.x + k, q.y + dy - 23, 0.5, 3, shade(BR, 0.9 + k * 0.01)); } };
      bastion(24, 4); bastion(98, 4); bastion(24, 42);
      // Hadrian's great drum: travertine footing, rough core, corbelled gallery and battlements
      drum3(ctx, gx, gy, 60, 23, 17, 17, 46, '#b08c66', (az, z) => {
        if (z < 11) return z % 3.6 < 0.5 || (az * 60 + (Math.floor(z / 3.6) % 2) * 0.5) % 1 < 0.08 ? shade(TV, 0.68) : h2(Math.floor(az * 60), Math.floor(z / 3.6)) % 4 ? shade(TV, 0.88) : shade(TV, 0.76);
        if (z > 44) return shade(TV, 0.96);
        if (z > 37) return z < 42 && (az * 72) % 1 < 0.45 ? shade('#b08c66', 0.52) : shade('#b08c66', 1.06);
        const n = vn(az * 60, z * 0.28, 430);
        if (z > 24 && z < 29 && Math.abs(((az * 18) % 1) - 0.5) < 0.07) return DK;
        return z % 1.8 < 0.5 ? shade('#b08c66', 0.84) : n > 0.62 ? '#c3a680' : n < 0.3 ? '#93724f' : null;
      });
      for (let k = 0; k < 56; k++) { const a = (k / 56) * 6.283, q = P(gx, gy, 60 + Math.cos(a) * 17, 23 + Math.sin(a) * 17, 63); px(ctx, q.x - 1, q.y - 4, 2, 4.5, shade('#b08c66', 0.94 + 0.16 * Math.cos(a - 5.5))); }
      // papal apartments with the loggia of Julius II, the upper keep, the bronze Archangel
      B(ctx, gx, gy, 48, 12, 62, 25, 22, 14, st('#cfae84'));
      windowsY(ctx, gx, gy, 50, 72, 34, 65, 75, '#4a4038', 4.2, 20, undefined, 1.5, 6); windowsX(ctx, gx, gy, 73, 14, 33, 65, 75, '#4a4038', 4.2, 20, undefined, 1.5, 6);
      wallY(ctx, gx, gy, 34, 55, 65, 63, 74, (u, z) => (inArch(((u - 55) % 3.4) + 10, z, 11.7, 1.2, 63, 69) ? DK : shade(TV, 0.92)));
      cornice(ctx, gx, gy, 48, 12, 25, 22, 75, TV, 1.5); hip(ctx, gx, gy, 47.6, 11.6, 76.5, 25.8, 22.8, 5, '#a8694c');
      B(ctx, gx, gy, 53, 15, 76, 14, 14, 17, st('#c9a67c')); windowsY(ctx, gx, gy, 55, 66, 29, 80, 91, '#4a4038', 4, 20, undefined, 1.5, 6); windowsX(ctx, gx, gy, 67, 17, 28, 80, 91, '#4a4038', 4, 20, undefined, 1.5, 6);
      cornice(ctx, gx, gy, 53, 15, 14, 14, 92, TV, 1.5); battlements(ctx, gx, gy, 53, 15, 14, 14, 93.5, '#c9a67c', 3, 2.4);
      B(ctx, gx, gy, 57.6, 19.6, 94, 4.8, 4.8, 7, st(TV));
      const s = P(gx, gy, 60, 22, 101), BZ = '#5a6f60';
      poly(ctx, [[s.x - 1, s.y - 16], [s.x - 10, s.y - 27], [s.x - 9, s.y - 16], [s.x - 6, s.y - 9], [s.x - 1, s.y - 7]], shade(BZ, 0.8));
      poly(ctx, [[s.x + 1.5, s.y - 16], [s.x + 10, s.y - 27], [s.x + 9.5, s.y - 16], [s.x + 6, s.y - 9], [s.x + 1.5, s.y - 7]], shade(BZ, 1.16));
      for (let k = 0; k < 4; k++) { line(ctx, s.x - 2 - k * 1.8, s.y - 15 - k * 2, s.x - 2 - k * 1.6, s.y - 9 - k * 1.2, shade(BZ, 0.6), 0.5); line(ctx, s.x + 2.5 + k * 1.8, s.y - 15 - k * 2, s.x + 2.5 + k * 1.6, s.y - 9 - k * 1.2, shade(BZ, 0.86), 0.5); }
      for (const d of [-1.75, 0.75]) px(ctx, s.x + d, s.y - 6, 1.25, 6, shade(BZ, 0.86)); poly(ctx, [[s.x - 3, s.y - 5], [s.x + 3, s.y - 5], [s.x + 2, s.y - 15], [s.x - 2, s.y - 15]], BZ); px(ctx, s.x + 1, s.y - 15, 1, 10, shade(BZ, 1.35));
      ell(ctx, s.x, s.y - 17, 1.6, 1.9, shade(BZ, 1.15)); line(ctx, s.x + 2, s.y - 14, s.x + 5, s.y - 10, BZ, 1); line(ctx, s.x + 5, s.y - 10, s.x + 2, s.y - 2, '#a9b3b0', 0.75);
      bastion(98, 42);
      // gate at the bridgehead
      B(ctx, gx, gy, 54, 42, 0, 12, 4, 18, st(TV)); wallY(ctx, gx, gy, 46, 54, 66, 0, 18, (u, z) => (inArch(u, z, 60, 2.6, 0, 9) ? DK : z > 16 ? shade(TV, 1) : Math.abs(u - 60) > 4.6 ? shade(TV, 0.92) : null));
      // Ponte Sant'Angelo with the angels on its parapets
      const BG = '#cfc5ae';
      B(ctx, gx, gy, 54, 47, 6, 12, 33, 4, st(BG));
      wallX(ctx, gx, gy, 66, 47, 80, 0, 13, (u, z) => { const w = 8.6, t = ((u - 51) % w + w) % w - w / 2, x = Math.abs(t); if (u > 51 && u < 77) { const a = 8.4 * Math.sqrt(Math.max(0, 1 - (x / 3.4) ** 2)); if (z < a) return '#37483e'; if (z < a + 1.2) return shade(BG, Math.floor(Math.atan2(z, t) * 9) % 2 ? 1.08 : 0.9); } if (z > 9.6) return z > 12.2 || z < 10.2 ? shade(BG, 1.08) : u % 1 < 0.4 ? '#4a504e' : null; return z % 2.6 < 0.4 ? shade(BG, 0.8) : shade(BG, 0.95); });
      for (const v of [51, 59.6, 68.2, 76.8]) { const q = P(gx, gy, 66, v); for (let y = 0; y < 5; y += 0.5) { px(ctx, q.x - 2.5, q.y - y + 0.5, 2.5, 0.5, shade(BG, 0.7)); px(ctx, q.x, q.y - y, 2, 0.5, shade(BG, 0.98)); } }
      faceX(ctx, gx, gy, 54.6, 47, 10, 33, 2.5, shade(BG, 0.86));
      for (let j = 49; j < 80; j += 6.4) for (const i of [54.6, 65.4]) { B(ctx, gx, gy, i - 0.9, j - 0.9, 10, 1.8, 1.8, 4, st(BG, 'none')); const q = P(gx, gy, i, j, 14); angel(ctx, q.x, q.y); }
      for (let i = 5; i < 128; i += 12) { if (i > 46 && i < 74) continue; const q = P(gx, gy, i, 79); plane(ctx, q.x, q.y, 10); }
      for (const i of [8, 116, 122]) { const q = P(gx, gy, i, 38); stonePine(ctx, q.x, q.y, 24); }
    });
    crowd(ctx, gx, gy, 57, 49, 6, 28, 11, 3, 10, f);
    crowd(ctx, gx, gy, 6, 47, 116, 5, 14, 13, 0, f);
  }, 2, 2);
}

// ---------------------------------------------------------------- San Siro

function sanSiro(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const CON = '#aaa79e', RED = '#b23a36', I0 = 16, J0 = 10, A = 96, D = 60, H = 48, PZ = 20;
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#9b988f');
      shadow(ctx, gx, gy, I0, J0, A, D, 60);
      // the bowl: three rings of seats falling to the pitch
      const S = 17;
      const edge = (u: number, v: number) => Math.min(u - I0, I0 + A - u, v - J0, J0 + D - v);
      terrain(ctx, gx, gy, I0, J0, A, D, (u, v) => { const e = edge(u, v); return e >= S ? PZ : PZ + (H - PZ) * Math.pow(1 - e / S, 0.8); }, (u, v) => {
        const e = edge(u, v);
        if (e >= S) { const x = u - I0 - S, y = v - J0 - S, a = A - 2 * S, b = D - 2 * S, m = Math.min(x, a - x, y, b - y); if (m < 1.6) return '#7a4a3c'; if (m < 2.1 || Math.abs(x - a / 2) < 0.25 || Math.abs(Math.hypot(x - a / 2, y - b / 2) - 4) < 0.3) return '#eef1ea'; const px0 = Math.min(x, a - x) - 1.6, py = Math.abs(y - b / 2); if ((Math.abs(px0 - 7) < 0.25 && py < 7) || (Math.abs(py - 7) < 0.25 && px0 < 7)) return '#eef1ea'; return Math.floor(x / 4) % 2 ? '#5c9a4c' : '#4f8c42'; }
        if (Math.abs(e - 6) < 0.6 || Math.abs(e - 12) < 0.6 || e < 0.8) return '#c9c5ba';
        const along = u - I0 === e || I0 + A - u === e ? v : u;
        if (along % 8 < 0.7) return '#b9b5aa';
        const n = h2(Math.floor(u * 2), Math.floor(v * 2), 440);
        const c = e < 6 ? '#8f3a38' : e < 12 ? '#34558a' : '#a8443c';
        return n % 4 === 0 ? pick(['#d9d2c4', '#2d3238', '#c98a5c', '#e6e0d2', '#5f7aa8'], n >>> 3) : c;
      }, { rough: 0, steep: 99, strata: 0, rock: CON });
      // outer walls wrapped in the inclined access ramps
      const ramps = (dim: number) => (u: number, z: number) => { const y = (((z + u * 0.07) % 5.4) + 5.4) % 5.4; if (z < 5) return u % 6 < 0.7 ? shade(CON, dim) : z > 4.2 ? shade(CON, dim * 1.1) : shade(CON, dim * 0.42); return y < 2.5 ? shade(CON, dim * (y > 2 ? 1.12 : 0.98)) : y < 3 ? shade(CON, dim * 0.34) : u % 3 < 0.4 ? shade(CON, dim * 0.7) : shade(CON, dim * 0.5); };
      wallY(ctx, gx, gy, J0 + D, I0, I0 + A, 0, H + 1, ramps(0.86));
      wallX(ctx, gx, gy, I0 + A, J0, J0 + D, 0, H + 1, ramps(1.06));
      const tower = (i: number, j: number, tall: boolean) => drum3(ctx, gx, gy, i, j, 0, tall ? 4 : 2.9, tall ? 82 : 53, CON, (az, z) => { const y = (((z + az * 9) % 5.4) + 5.4) % 5.4; return y < 3.3 ? (y > 2.8 ? shade(CON, 1.14) : null) : shade(CON, 0.5); });
      /** Red steel lattice girder carried on the four tall towers. */
      const girder = (axis: 'x' | 'y') => (at: number, from: number, to: number) => {
        const lat = (dim: number) => (u: number, z: number) => { const y = z - 80; if (y < 1.3 || y > 8.7) return shade(RED, dim * (y > 9.3 ? 1.2 : 1)); const t = ((u - from) % 7.4) / 7.4; return Math.abs(t - y / 10) < 0.1 || Math.abs(1 - t - y / 10) < 0.1 || t < 0.07 ? shade(RED, dim * 0.92) : null; };
        if (axis === 'x') { wallY(ctx, gx, gy, at - 3, from, to, 80, 90, lat(0.6)); wallY(ctx, gx, gy, at, from, to, 80, 90, lat(0.84)); for (let u = from; u < to; u += 3.7) { const a = P(gx, gy, u, at - 3, 90), b = P(gx, gy, u, at, 90); line(ctx, a.x, a.y, b.x, b.y, shade(RED, 1.1), 0.75); } }
        else { wallX(ctx, gx, gy, at - 3, from, to, 80, 90, lat(0.7)); wallX(ctx, gx, gy, at, from, to, 80, 90, lat(1.04)); for (let u = from; u < to; u += 3.7) { const a = P(gx, gy, at - 3, u, 90), b = P(gx, gy, at, u, 90); line(ctx, a.x, a.y, b.x, b.y, shade(RED, 1.1), 0.75); } }
      };
      // translucent roof sheets hung below the girders, open over the pitch
      const roof = (i: number, j: number, a: number, b: number, al: number) => { for (let u = 0; u < a; u += 2) { ctx.globalAlpha = al; const q = P(gx, gy, i + u, j, 79), r = P(gx, gy, i + u, j + b, 79), s0 = P(gx, gy, i + u + 1.7, j + b, 79), t = P(gx, gy, i + u + 1.7, j, 79); poly(ctx, [[q.x, q.y], [t.x, t.y], [s0.x, s0.y], [r.x, r.y]], '#dfe6e8'); ctx.globalAlpha = 1; line(ctx, q.x, q.y, r.x, r.y, 'rgba(120,132,140,0.6)', 0.5); } };
      tower(I0, J0, true); tower(I0 + 32, J0, false); tower(I0 + 64, J0, false); tower(I0, J0 + 30, false);
      girder('x')(J0 + 1, I0 - 4, I0 + A + 4); girder('y')(I0 + 1, J0, J0 + D);
      roof(I0, J0 + 1, A, 11, 0.7); roof(I0, J0 + 12, 12, D - 24, 0.7);
      tower(I0 + A, J0, true); tower(I0, J0 + D, true);
      roof(I0 + A - 12, J0 + 12, 12, D - 24, 0.3); roof(I0, J0 + D - 12, A, 11, 0.3);
      tower(I0 + 32, J0 + D, false); tower(I0 + 64, J0 + D, false); tower(I0 + A, J0 + 20, false); tower(I0 + A, J0 + 40, false);
      tower(I0 + A, J0 + D, true);
      girder('y')(I0 + A + 1, J0, J0 + D); girder('x')(J0 + D + 1, I0 - 4, I0 + A + 4);
      for (let i = 6; i < 128; i += 17) { const q = P(gx, gy, i, 81); lamp(ctx, q.x, q.y, 18); }
    });
    for (let k = 0; k < 34; k++) {
      const q = P(gx, gy, 4 + (h2(k, 1) % 120), 73 + (h2(k, 2) % 10));
      const milan = k % 2 === 0; person(ctx, q.x, q.y, milan ? '#b23a36' : '#2f6aa0', pick(SKIN, k)); px(ctx, q.x - 0.5, q.y - 5.5, 0.5, 3, '#1d1f22'); px(ctx, q.x + 0.75, q.y - 5.5, 0.5, 3, '#1d1f22');
      if (k % 5 === 0) flagS(ctx, q.x + 1, q.y - 26, f, milan ? ['#b23a36', '#1d1f22', '#b23a36', '#1d1f22'] : ['#2f6aa0', '#1d1f22', '#2f6aa0', '#1d1f22'], true);
    }
  }, 2, 2);
}

// ---------------------------------------------------------------- Madrid: Plaza Mayor

/** Bronze rider on a pacing horse, for square monuments. */
function rider(ctx: C2, x: number, y: number, c: string) {
  const d = shade(c, 0.72), l = shade(c, 1.35);
  for (const [a, b, u, v] of [[-7, -8, -8, 0], [-5, -8, -4.5, 0], [4, -8, 5, 0]]) line(ctx, x + a, y + b, x + u, y + v, d, 1.5);
  line(ctx, x + 6, y - 8, x + 10, y - 6, c, 1.5); line(ctx, x + 10, y - 6, x + 9, y - 3, c, 1.25);
  ell(ctx, x, y - 10, 8.5, 3.6, c); ell(ctx, x - 5, y - 10.5, 3.6, 3.4, c); ell(ctx, x + 1, y - 11.5, 6, 1.4, l);
  poly(ctx, [[x + 4, y - 9], [x + 8, y - 9], [x + 11, y - 18], [x + 8, y - 19.5]], c); line(ctx, x + 8, y - 10, x + 10.5, y - 17, l, 0.75);
  poly(ctx, [[x + 8, y - 20], [x + 11, y - 19.5], [x + 14, y - 15], [x + 12.5, y - 14]], c); line(ctx, x + 4, y - 12, x + 7.5, y - 19.5, d, 1.25);
  line(ctx, x - 8, y - 11, x - 11, y - 4, d, 2);
  poly(ctx, [[x - 3, y - 12], [x + 3, y - 12], [x + 2, y - 21], [x - 2, y - 21]], c); px(ctx, x + 0.75, y - 21, 1, 9, l);
  line(ctx, x + 1, y - 12, x + 2, y - 5, d, 1.5); line(ctx, x + 1, y - 18, x + 6, y - 15, c, 1.25);
  ell(ctx, x, y - 23, 1.6, 1.9, l); px(ctx, x - 2, y - 25, 4, 0.75, d);
}
function plazaMayor(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const RD = '#a5503c', GR = '#c9bda6', DK = '#33302f', H = 46;
    /** Four storeys over a granite arcade: tall balconied windows with white surrounds. */
    const front = (o: number, dim: number) => (u: number, z: number) => {
      const t = ((u - o) % 4) - 2, x = Math.abs(t);
      if (z < 12.5) return x > 1.45 ? shade(GR, dim * (t > 0 ? 0.88 : 1.1)) : z > 11 - (x > 1 ? 1 : 0) ? shade(GR, dim * 0.98) : z < 6 ? '#2a211d' : '#3a2c25';
      if (z < 13.6) return shade(GR, dim * 1.1);
      if (z > H - 1.6) return shade(GR, dim * 1.08);
      const y = (z - 13.6) % 10.2;
      if (x < 0.75 && y > 0.4 && y < 7.6) return y < 3 ? (Math.floor(u * 4) % 2 || y > 2.6 ? '#202326' : DK) : x < 0.12 ? '#e6e0d2' : '#46525c';
      if (x < 1.2 && y < 8.2 && y > 0.4) return y < 3 ? (Math.floor(u * 4) % 2 || y > 2.6 ? '#202326' : shade(GR, dim)) : shade('#e6dcc6', dim);
      return y < 0.4 && x < 1.4 ? '#202326' : null;
    };
    const roofed = (ctx: C2, i: number, j: number, a: number, b: number) => {
      hip(ctx, gx, gy, i - 0.4, j - 0.4, H, a + 0.8, b + 0.8, 9, SLATE);
      if (a > b) for (let u = 6; u < a - 4; u += 8) { B(ctx, gx, gy, i + u, j + b - 4, H + 0.6, 2.2, 3, 4.6, st('#ddd2bc', 'none')); windowsY(ctx, gx, gy, i + u + 0.5, i + u + 2.2, j + b - 1, H + 1.4, H + 5, DK, 3, 9); hip(ctx, gx, gy, i + u - 0.3, j + b - 4.3, H + 5.2, 2.8, 3.6, 1.8, SLATE); }
      else for (let v = 6; v < b - 4; v += 8) { B(ctx, gx, gy, i + a - 4, j + v, H + 0.6, 3, 2.2, 4.6, st('#ddd2bc', 'none')); windowsX(ctx, gx, gy, i + a - 1, j + v + 0.5, j + v + 2.2, H + 1.4, H + 5, DK, 3, 9); hip(ctx, gx, gy, i + a - 4.3, j + v - 0.3, H + 5.2, 3.6, 2.8, 1.8, SLATE); }
    };
    still(ctx, (ctx) => {
      floor(ctx, gx, gy, 0, 0, 128, 84, (u, v) => { const r = Math.floor(v / 1.1); if (v % 1.1 < 0.22 || (u + (r % 2)) % 2 < 0.22) return '#a3957e'; if (Math.abs(((u - 64) % 24 + 24) % 24 - 12) > 11.4 || Math.abs((v % 18) - 9) > 8.5) return '#d2c6ae'; return h2(Math.floor((u + (r % 2)) / 2), r) % 5 ? '#bfb098' : '#b2a38a'; });
      B(ctx, gx, gy, 0, 0, 0, 128, 14, H, st(RD, 'plaster'));
      wallY(ctx, gx, gy, 14, 0, 128, 0, H, front(0, 0.84));
      wallX(ctx, gx, gy, 128, 0, 14, 0, H, front(0, 1));
      cornice(ctx, gx, gy, 0, 0, 128, 14, H - 1, GR, 1.5);
      roofed(ctx, 0, 0, 128, 14);
      // Casa de la Panadería: frescoed front between two slate-spired towers
      wallY(ctx, gx, gy, 14.2, 46, 82, 13.6, H - 1, (u, z) => {
        const t = ((u - 46) % 4) - 2, x = Math.abs(t), y = (z - 13.6) % 10.2, n = vn(u * 0.7, z * 0.35, 450);
        if (x < 1.2 && y > 0.4 && y < 8.2) return front(46, 0.84)(u, z);
        if (y > 9) return '#c9a86a';
        if (x > 1.4) { const b = Math.abs(((u - 46) % 4 > 2 ? 4 : 0) - ((u - 46) % 4)); return y > 6.6 && b < 0.5 ? '#c99878' : y > 2 && y <= 6.6 && b < 0.75 - (y - 2) * 0.05 ? pick(['#5f7a94', '#a8604a', '#7f8a5c', '#c9a45c'], Math.floor(u / 4) + Math.floor(z / 10)) : '#b9705a'; }
        return n > 0.6 ? '#c98a6a' : '#b9705a';
      });
      { const q = P(gx, gy, 64, 14.3, H + 1); ell(ctx, q.x, q.y - 3, 3.6, 4.4, '#d9cbb0'); ell(ctx, q.x, q.y - 3, 2.4, 3, '#8a4a3c'); px(ctx, q.x - 1.5, q.y - 9, 3, 2, '#c79a3c'); }
      for (const ti of [42, 82]) {
        B(ctx, gx, gy, ti, 5, H, 7, 8, 14, st(RD, 'plaster')); archesY(ctx, gx, gy, ti + 1, ti + 6.6, 13, H + 4, 1.8, 7, 2.8, DK); archesX(ctx, gx, gy, ti + 7, 6, 12.6, H + 4, 1.8, 7, 2.8, DK); cornice(ctx, gx, gy, ti, 5, 7, 8, H + 13, GR, 1.5);
        hip(ctx, gx, gy, ti, 5, H + 14.5, 7, 8, 8, SLATE); const q = P(gx, gy, ti + 3.5, 9, H + 19); cyl(ctx, q.x, q.y, 2.2, 4, SLATE, undefined, 'none'); cone(ctx, q.x, q.y - 4, 2.8, 15, SLATE); px(ctx, q.x - 0.25, q.y - 24, 0.5, 6, '#c79a3c'); ell(ctx, q.x, q.y - 20, 1, 1, '#c79a3c');
      }
      B(ctx, gx, gy, 0, 14, 0, 14, 70, H, st(RD, 'plaster'));
      wallX(ctx, gx, gy, 14, 14, 84, 0, H, front(14, 1));
      wallY(ctx, gx, gy, 84, 0, 14, 0, H, front(1, 0.84));
      cornice(ctx, gx, gy, 0, 14, 14, 70, H - 1, GR, 1.5);
      roofed(ctx, 0, 14, 14, 70);
      // Philip III in the middle
      const s = P(gx, gy, 66, 46);
      ell(ctx, s.x - 4, s.y + 4, 24, 11, 'rgba(40,34,28,0.18)');
      B(ctx, gx, gy, 57, 40, 0, 18, 12, 1.5, st(GR, 'none')); B(ctx, gx, gy, 60, 42, 1.5, 12, 8, 14, st('#bdb3a0'));
      cornice(ctx, gx, gy, 60, 42, 12, 8, 14, GR, 1.5); faceY(ctx, gx, gy, 63, 50, 5, 6, 5, '#8f8573');
      const r = P(gx, gy, 66, 46, 15.5); rider(ctx, r.x, r.y, '#5f6654');
      for (let k = 0; k < 40; k++) { const u = k % 20, side = k < 20; const q = side ? P(gx, gy, 57 + u * 0.9, 52) : P(gx, gy, 75, 40 + u * 0.6); px(ctx, q.x, q.y - 5, 0.5, 5, '#2a2e32'); }
      for (const [i, j] of [[34, 32], [98, 32], [34, 62], [98, 62]] as const) { const q = P(gx, gy, i, j); lamp(ctx, q.x, q.y, 20); }
      for (let k = 0; k < 9; k++) for (const v of [18, 23]) { const q = P(gx, gy, 20 + k * 11.5, v); umbrella(ctx, q.x, q.y, k % 2 ? '#e6dfcc' : '#a8443a', 7); for (const d of [-5, 4]) { px(ctx, q.x + d, q.y - 3, 1.5, 3, '#6a4a34'); px(ctx, q.x + d, q.y - 5, 0.5, 3, '#6a4a34'); } }
      for (let k = 0; k < 7; k++) { const q = P(gx, gy, 19, 32 + k * 7); umbrella(ctx, q.x, q.y, k % 2 ? '#a8443a' : '#e6dfcc', 7); }
      // near ranges cut away to plan: granite piers and shop floors
      for (const [i, j, a, b] of [[114, 14, 14, 70], [14, 73, 100, 11]] as const) {
        lawn(ctx, gx, gy, i, j, a, b, '#a89880');
        const n = Math.floor((a > b ? a : b) / 6);
        for (let k = 0; k <= n; k++) for (const e of [0, 1]) { const u = a > b ? i + k * 6 + 0.4 : e ? i + a - 2 : i, v = a > b ? (e ? j + b - 2 : j) : j + k * 6 + 0.4; if (u > i + a - 1 || v > j + b - 1) continue; B(ctx, gx, gy, u, v, 0, 1.6, 1.6, 5 + (h2(k, e) % 3), st(GR)); }
      }
    });
    crowd(ctx, gx, gy, 18, 28, 92, 42, 44, 3, 0, f);
  }, 2, 2);
}

// ---------------------------------------------------------------- Cuenca: the Hanging Houses

function cuenca(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const LT = 88, RT = 74;
    const left = (i: number, j: number) => { const e = Math.min(66 + 5 * (vn(j * 0.12, 1, 460) - 0.5) + 2.4 * (vn(j * 0.5, 2, 461) - 0.5) - i, 84 + 4 * (vn(i * 0.14, 3, 462) - 0.5) - j); const t = clamp(e / 8), m = Math.floor(t * 4) / 4; return e <= 0 ? 0 : (LT + 2 * (vn(i * 0.1, j * 0.1, 463) - 0.5)) * clamp(m + Math.min(0.25, (t - m) * 1.8)); };
    const right = (i: number, j: number) => { const e = Math.min(i - 97 - 4 * (vn(j * 0.12, 5, 464) - 0.5), 41 + 4 * (vn(i * 0.14, 6, 465) - 0.5) - j); const t = clamp(e / 7), m = Math.floor(t * 3) / 3; return e <= 0 ? 0 : RT * clamp(m + Math.min(0.334, (t - m) * 1.8)); };
    const hf = (i: number, j: number) => Math.max(left(i, j), right(i, j), 5 * clamp((i - 86) / 16) + 1.5 * vn(i * 0.1, j * 0.1, 466));
    still(ctx, (ctx) => {
      terrain(ctx, gx, gy, 0, 0, 128, 84, hf, (i, j, h) => (h > 60 ? (patch(i, j, 0.5) ? '#a3a06a' : '#b8a985') : Math.abs(i - 80 - 3 * Math.sin(j / 9)) < 2.6 ? '#5f8f96' : patch(i, j, 0.45) ? '#6d8a48' : '#82994f'), { rock: (i, j, z) => (vn((i + j) * 0.09, z * 0.03, 467) > 0.66 ? '#c49a6c' : vn((i + j) * 0.2, z * 0.06, 468) > 0.74 ? '#a89f88' : '#c9b48a'), strata: 9, rough: 4 });
      // the convent of San Pablo on the far rim
      const CV = '#c9b38a';
      B(ctx, gx, gy, 104, 4, RT, 20, 27, 24, st(CV)); windowsX(ctx, gx, gy, 124, 6, 30, RT + 4, RT + 22, '#4a3f32', 4, 9); windowsY(ctx, gx, gy, 106, 123, 31, RT + 4, RT + 22, '#4a3f32', 4, 9); hip(ctx, gx, gy, 103.5, 3.5, RT + 24, 21, 28, 8, '#b06a48');
      B(ctx, gx, gy, 106, 29, RT, 8, 6, 40, st(CV)); archesY(ctx, gx, gy, 107, 113.6, 35, RT + 29, 1.8, 8, 3, '#4a3f32'); archesX(ctx, gx, gy, 114, 30, 34.6, RT + 29, 1.8, 8, 2.4, '#4a3f32'); hip(ctx, gx, gy, 105.5, 28.5, RT + 40, 9, 7, 6, '#b06a48');
      // the iron footbridge on stone piers, forty metres over the Huécar
      const IR = '#9a4032', bz = (i: number) => LT - ((i - 60) / 42) * (LT - RT);
      for (const i of [74, 87]) { B(ctx, gx, gy, i, 34, 0, 4, 5, bz(i + 2) - 8, st('#b3a284')); }
      for (const j of [34, 38.5]) {
        wallY(ctx, gx, gy, j, 60, 103, RT - 10, LT + 6, (u, z) => { const y = z - bz(u); if (y > 5.4 || y < -8) return null; if (y > 4.8 || Math.abs(y) < 0.8 || y < -7) return shade(IR, j > 36 ? 1 : 0.7); const t = (u % 5) / 5; if (y > 0) return u % 1.2 < 0.25 ? shade(IR, j > 36 ? 0.9 : 0.6) : null; return Math.abs(t + y / 7.4) < 0.09 || Math.abs(1 - t + y / 7.4) < 0.09 || t < 0.08 ? shade(IR, j > 36 ? 0.86 : 0.6) : null; });
        if (j < 36) for (let i = 60; i < 103; i += 0.5) { const a = P(gx, gy, i, 34, bz(i)), b = P(gx, gy, i, 38.5, bz(i)); line(ctx, a.x, a.y, b.x, b.y, Math.floor(i * 2) % 2 ? '#8f7a5c' : '#a08a68', 1); }
      }
      for (let k = 0; k < 13; k++) { const j = 42 + k * 3.4, i = k % 2 ? 73 : 87 + (k % 3) * 9; if (k % 4 === 3) { const q = P(gx, gy, i, j, hf(i, j)); tree(ctx, q.x, q.y, 7, '#6d8a45'); } else { const q = P(gx, gy, i, j, hf(i, j)); poplar(ctx, q.x, q.y, 26 + (k % 3) * 3); } }
      // the old town crowding the plateau
      const PC = ['#d9bd8e', '#c98f62', '#e0cda6', '#b9785a', '#d6b07c', '#cfa77c'];
      const T: [number, number, number, number, number][] = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if (r + c < 6) T.push([3 + c * 12.4, 3 + r * 17, 11, 11, 17 + (h2(r, c) % 8)]);
      T.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
      T.forEach(([i, j, a, b, h], k) => townHouse(ctx, gx, gy, i, j, a, b, h, PC[k % 6], { z: LT - 1, rh: 4, storey: 7.5, shut: k % 2 ? '#6a4a34' : undefined, roof: '#b06a48' }));
      // the Casas Colgadas: timber galleries thrown out over the void
      for (const [j, h, w] of [[42, 30, 9], [52.5, 34, 11], [65, 27, 9]] as const) {
        const z = LT - 6, WH = '#e6dcc6', WD = '#5f432e';
        shadow(ctx, gx, gy, 52, j, 12, w, 20, LT);
        B(ctx, gx, gy, 51, j, z, 14, w, h + 6, st(WH, 'plaster'));
        wallX(ctx, gx, gy, 65, j, j + w, z, z + 10, (u, y) => (y % 3 < 0.5 || (u + Math.floor(y / 3)) % 2.4 < 0.25 ? '#a08c68' : '#bba680'));
        windowsY(ctx, gx, gy, 53, 64, j + w, LT + 3, LT + h - 2, '#453a30', 3.6, 9, WD, 1.3, 5);
        windowsX(ctx, gx, gy, 65, j + 0.8, j + w - 0.4, LT + 21, LT + h - 1, '#453a30', 3, 9, WD, 1.2, 5);
        for (const y of [LT + 4, LT + 13]) {
          B(ctx, gx, gy, 65, j + 1, y, 3, w - 2, 1, st(WD, 'wood'));
          for (let u = j + 1; u <= j + w - 1; u += (w - 2) / 4) { const a = P(gx, gy, 68, u, y), b = P(gx, gy, 65, u, y - 5); line(ctx, a.x, a.y + 0.5, b.x, b.y, shade(WD, 0.8), 1); px(ctx, a.x - 0.5, a.y - 8.5, 1, 8, WD); }
          wallX(ctx, gx, gy, 65.1, j + 1.4, j + w - 1.4, y + 1, y + 7.6, (u) => (u % 2 < 1.2 ? '#3a2e26' : shade(WH, 0.8)));
          wallX(ctx, gx, gy, 68, j + 1, j + w - 1, y + 1, y + 4.4, (u, q) => (q > y + 3.7 || u % 0.8 < 0.3 ? shade(WD, 1.15) : null));
          B(ctx, gx, gy, 64.6, j + 0.8, y + 8.4, 3.8, w - 1.6, 0.8, st('#7a5638', 'none'));
        }
        hip(ctx, gx, gy, 50.4, j - 0.5, LT + h, 15.6, w + 1, 5, '#b06a48'); chimney(ctx, gx, gy, 55, j + 3, LT + h + 2, 5, '#c9a478');
      }
      for (let k = 0; k < 22; k++) { const j = (k * 23) % 80, i = 60 + (k % 4) * 3; const z = hf(i, j); if (z > LT - 8) continue; const q = P(gx, gy, i, j, z); bush(ctx, q.x, q.y, 2.5 + (k % 2), k % 2 ? '#6d8648' : '#83934f'); }
    });
    for (let k = 0; k < 6; k++) { const i = 66 + k * 5.6 + f; const q = P(gx, gy, i, 36.4, LT - ((i - 60) / 42) * (LT - RT)); person(ctx, q.x, q.y, pick(CLOTH, k), pick(SKIN, k)); }
    crowd(ctx, gx, gy, 6, 55, 40, 18, 11, 6, LT, f);
  }, 2, 2);
}

// ---------------------------------------------------------------- Montserrat

/** Crowd of rounded rock needles as a heightfield: each is [i, j, radius, height]. */
const needles = (list: readonly (readonly [number, number, number, number])[], seed: number) => {
  // which needles can reach each step of i
  const near = Array.from({ length: 130 }, (_, i) => list.filter(([a, , r]) => Math.abs(i + 0.5 - a) <= r * 1.15 + 0.5));
  return (i: number, j: number) => {
    let h = 0, n = -1;
    for (const [a, b, r, t] of near[Math.max(0, Math.floor(i))] ?? []) {
      const dx = (i - a) / r, dy = (j - b) / r, dd = dx * dx + dy * dy;
      if (dd > 1.3225) continue;
      if (n < 0) n = vn(i * 0.34, j * 0.34, seed);
      const d = Math.sqrt(dd) + (n - 0.5) * 0.3, q = d * d;
      if (d < 1) h = Math.max(h, t * (1 - 0.2 * q - 0.8 * q * q * q));
    }
    return h;
  };
};
function montserrat(_p: Params): LandmarkSprite {
  // the "saw-cut mountain": fat domes, thin spikes and fused clumps, no two alike
  const L: [number, number, number, number][] = [
    [3, 8, 9, 138], [9, 5, 6, 158], [17, 9, 7.5, 126], [22, 4, 5, 142], [31, 7, 11, 172], [37, 13, 7, 150], [41, 5, 7, 184], [46, 12, 5, 134],
    [56, 6, 5.5, 148], [61, 12, 9, 122], [72, 6, 12, 162], [79, 11, 7.5, 144], [84, 4, 4.6, 170], [90, 10, 5, 118], [101, 7, 9, 134], [107, 12, 6, 116], [112, 4, 6, 146], [122, 8, 8, 112],
    [12, 17, 4.5, 104], [27, 18, 6, 112], [52, 18, 4, 100], [68, 19, 5, 98], [88, 18, 6.5, 100], [97, 17, 3.6, 92], [116, 18, 5, 88],
  ];
  const nd = needles(L, 470);
  return prop(128, 84, (ctx, gx, gy, f) => {
    const Z = 42;
    const ledge = (i: number, j: number) => { const e = 57 + 3 * Math.sin(i / 9) + 3 * (vn(i * 0.2, 1, 471) - 0.5); return j < e ? Z : Math.max(0, Z * (1 - (j - e) / 13)) + (j < 82 ? 2 * vn(i * 0.15, j * 0.15, 472) : 0); };
    const wall = (i: number, j: number) => (j < 20 ? 92 + 16 * vn(i * 0.08, 2, 473) : j < 27 ? (92 + 16 * vn(i * 0.08, 2, 473)) * clamp((27 - j) / 6) : 0);
    const hf = (i: number, j: number) => Math.max(ledge(i, j), j < 30 ? wall(i, j) : 0, j < 28 ? nd(i, j) : 0);
    still(ctx, (ctx) => {
      terrain(ctx, gx, gy, 0, 0, 128, 84, hf, (i, j, h) => (h > 60 ? '#b9a08c' : h > Z - 2 && j > 26 ? '#c3b498' : patch(i, j, 0.6) ? '#5f7d42' : '#7d8f52'), { rock: (i, j, z) => (z < Z - 1 ? '#a39480' : vn(i * 0.3 + j * 0.2, z * 0.012, 474) > 0.62 ? '#a88f7e' : vn(i * 0.12, z * 0.03, 475) > 0.62 ? '#cbb29c' : '#bda48f'), strata: 24, rough: 3, steep: 1.1 });
      for (let k = 0; k < 46; k++) { const i = (k * 29) % 126, j = 20 + (k % 5) * 1.7, z = hf(i, j); const q = P(gx, gy, i, j, z); if (z > Z + 3) bush(ctx, q.x, q.y, 2.5 + (k % 2), '#5d7a42'); }
      // the abbey on its shelf: basilica front, bell tower, long pilgrim blocks
      const MS = '#cdb68c', DK = '#4a3d2f';
      const wing = (i: number, j: number, a: number, b: number, h: number, sz = 7) => { shadow(ctx, gx, gy, i, j, a, b, h * 0.5, Z); B(ctx, gx, gy, i, j, Z, a, b, h, st(MS)); windowsY(ctx, gx, gy, i + 1.4, i + a - 0.8, j + b, Z + 3, Z + h - 2, DK, 3, sz, undefined, 1.1, sz * 0.6); windowsX(ctx, gx, gy, i + a, j + 1.4, j + b - 0.8, Z + 3, Z + h - 2, DK, 3, sz, undefined, 1.1, sz * 0.6); cornice(ctx, gx, gy, i, j, a, b, Z + h - 1.5, MS, 1.5); hip(ctx, gx, gy, i - 0.4, j - 0.4, Z + h, a + 0.8, b + 0.8, 5, '#a8694c'); };
      wing(6, 29, 16, 13, 44);
      B(ctx, gx, gy, 40, 27, Z, 9, 9, 62, st(MS)); for (const z of [38, 50]) { archesY(ctx, gx, gy, 41.4, 48.4, 36, Z + z, 1.8, 8, 3, DK); archesX(ctx, gx, gy, 49, 28.4, 35.4, Z + z, 1.8, 8, 3, DK); cornice(ctx, gx, gy, 40, 27, 9, 9, Z + z - 2, MS, 1); } hip(ctx, gx, gy, 39.4, 26.4, Z + 62, 10.2, 10.2, 9, '#a8694c');
      B(ctx, gx, gy, 23, 30, Z, 22, 15, 46, st(shade(MS, 1.05)));
      wallY(ctx, gx, gy, 45, 23, 45, Z, Z + 46, (u, z) => { const y = z - Z, x = Math.abs(u - 34); if (Math.abs(y - 16) < 0.7 || y > 44) return shade(MS, 0.98); if (y < 15) { const t = ((u - 25) % 6) - 3, top = 8 + 4 * Math.sqrt(Math.max(0, 1 - (t / 2) ** 2)); return u > 25 && u < 43 && Math.abs(t) < 2 && y < top ? (Math.abs(t) > 1.6 ? shade(MS, 0.64) : '#33291f') : null; } if (y < 27) { const t = ((u - 24.5) % 1.9) - 0.95; return u > 24.5 && u < 43.5 && y > 18 ? (Math.abs(t) < 0.55 && y < 24.6 ? (y < 22 ? shade(MS, 1) : shade(MS, 0.7)) : shade(MS, 0.56)) : null; } const d = Math.hypot(x * 2, y - 35); if (d < 6) return d > 5 ? shade(MS, 1.02) : d < 1.4 ? shade(MS, 0.95) : Math.abs(((Math.atan2(y - 35, u - 34) / 6.283) * 12) % 1) < 0.18 ? shade(MS, 0.9) : '#4f5a70'; return null; });
      cornice(ctx, gx, gy, 23, 30, 22, 15, Z + 45, MS, 1.5); roofX(ctx, gx, gy, 23, 30, Z + 46, 22, 15, 6, '#a8694c', MS);
      wing(52, 28, 30, 13, 40); wing(83, 30, 24, 12, 32); wing(110, 34, 14, 11, 24);
      B(ctx, gx, gy, 50, 41, Z, 34, 1.6, 9, st(MS)); archesY(ctx, gx, gy, 51, 83, 42.6, Z, 2.6, 7.5, 3.6, DK);
      for (let i = 2; i < 126; i += 1.4) { const j = 56 + 3 * Math.sin(i / 9); const q = P(gx, gy, i, j, Z); px(ctx, q.x - 0.5, q.y - 3, 0.75, 3, '#d8ccb0'); px(ctx, q.x - 1, q.y - 3.5, 2.5, 0.75, '#e6dcc4'); }
      for (const [i, j] of [[48, 50], [66, 51], [90, 50], [104, 52], [14, 50]] as const) { const q = P(gx, gy, i, j, Z); cypress(ctx, q.x, q.y, 18); }
      for (let k = 0; k < 46; k++) { const i = (k * 37) % 126, j = 62 + ((k * 13) % 21); const q = P(gx, gy, i, j, hf(i, j)); if (Math.abs(i - rail(j)) < 5) continue; k % 3 ? bush(ctx, q.x, q.y, 4 + (k % 3), k % 2 ? '#547440' : '#6b8648') : stonePine(ctx, q.x, q.y, 13); }
      for (let j = 55; j < 84; j += 0.25) { const q = P(gx, gy, rail(j), j, hf(rail(j), j)); px(ctx, q.x - 2.5, q.y - 0.5, 5, 1, Math.floor(j * 2) % 2 ? '#8f8573' : '#6d5a45'); px(ctx, q.x - 1.5, q.y - 1, 0.5, 1, '#c3c7c8'); px(ctx, q.x + 1.5, q.y - 1, 0.5, 1, '#c3c7c8'); }
    });
    // the green and white rack train
    for (let c = 2; c >= 0; c--) { const j = 63 + c * 4.6 + f * 1.4, i = rail(j); const q = P(gx, gy, i, j, hf(i, j)), e = P(gx, gy, rail(j + 4.2), j + 4.2, hf(rail(j + 4.2), j + 4.2)); poly(ctx, [[q.x - 3, q.y], [q.x + 3, q.y], [q.x + 3, q.y - 8], [q.x - 3, q.y - 8]], '#cfd6d2'); poly(ctx, [[q.x - 3, q.y - 8], [q.x + 3, q.y - 8], [e.x + 3, e.y - 8], [e.x - 3, e.y - 8]], '#e6ebe7'); poly(ctx, [[e.x - 3, e.y], [e.x + 3, e.y], [e.x + 3, e.y - 8], [e.x - 3, e.y - 8]], '#3f8a5c'); poly(ctx, [[e.x - 2.2, e.y - 3.4], [e.x + 2.2, e.y - 3.4], [e.x + 2.2, e.y - 7], [e.x - 2.2, e.y - 7]], '#33424f'); poly(ctx, [[q.x + 3, q.y], [q.x + 3, q.y - 8], [e.x + 3, e.y - 8], [e.x + 3, e.y]], '#58a474'); }
    crowd(ctx, gx, gy, 8, 47, 112, 8, 24, 5, Z, f);
  }, 2, 2);
}

// ---------------------------------------------------------------- Casa Milà (La Pedrera)

/** Track of the Montserrat rack railway up the slope. */
const rail = (j: number) => 104 + (j - 55) * 0.5;
function pedrera(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const SN = '#d9ccaf', H = 78;
    // plan of the façade: long side, rounded corner, short side; everything swells in and out
    const L1 = 84, RC = 14, L2 = 42, LA = (RC * Math.PI) / 2, S = L1 + LA + L2;
    const plan = (s: number) => { if (s < L1) return { i: 8 + s, j: 60, a: Math.PI / 2 }; if (s < L1 + LA) { const a = Math.PI / 2 - (s - L1) / RC; return { i: 92 + RC * Math.cos(a), j: 46 + RC * Math.sin(a), a }; } return { i: 92 + RC, j: 46 - (s - L1 - LA), a: 0 }; };
    const swellAt = (s: number, z: number) => 1.5 * Math.sin(s / 4.6 + 0.5 * Math.sin(z / 19)) + 0.8 * Math.sin(s / 2.3 + 1 + z / 40);
    const at = (s: number, z: number, o = 0) => { const p = plan(s), w = swellAt(s, z) + o; return P(gx, gy, p.i + Math.cos(p.a) * w, p.j + Math.sin(p.a) * w, z); };
    still(ctx, (ctx) => {
      floor(ctx, gx, gy, 0, 0, 128, 84, (u, v) => (v > 74 ? (Math.abs(v - 79) < 0.3 && u % 6 < 3 ? '#dcdad2' : '#6a6d70') : v > 73.2 ? '#d3ccbd' : Math.hypot((u % 3) - 1.5, (v % 2.6) - 1.3) > 1.3 ? '#a89e8d' : '#beb4a3'));
      { const q = P(gx, gy, 58, 60); poly(ctx, [[q.x - 110, q.y - 48], [q.x + 60, q.y + 36], [q.x + 40, q.y + 42], [q.x - 128, q.y - 40]], 'rgba(34,30,40,0.18)'); }
      // body, then the wave-like stone wall column by column
      const ring: [number, number][] = [];
      const tl = P(gx, gy, 8, 4, H); ring.push([tl.x, tl.y]);
      for (let s = 0; s <= S; s += 1) { const q = at(s, H); ring.push([q.x, q.y]); }
      const tr = P(gx, gy, 105, 4, H); ring.push([tr.x, tr.y]);
      poly(ctx, ring, shade(SN, 1.04));
      const F0 = 13, FH = 10.6;
      const tints = new Map<string, string[]>();
      const wob = Array.from({ length: H * 2 }, (_, k) => 0.5 * Math.sin(k / 38));
      dabs(ctx, 0, gy - H, 2 * gx + 200, gy + 150, (dab) => { for (let s = 0; s < S; s += 0.2) {
        const p = plan(s), pc = Math.cos(p.a), ps = Math.sin(p.a);
        const bay = (e: number, z: number) => 1.5 * Math.sin((s + e) / 4.6 + wob[z * 2]) + 0.8 * Math.sin((s + e) / 2.3 + 1 + z / 40);
        for (let z = 0; z < H; z += 0.5) {
          const sl = (bay(0.4, z) - bay(-0.4, z)) / 0.8, ang = p.a - Math.atan(-sl) * 1;
          let lum = 0.72 + 0.27 * Math.cos(clamp(ang, -0.6, 2.2) - 0.1);
          const wav = 1.1 * Math.sin(s / 3.7 + z / 30), zz = z - F0 + wav, k = Math.floor(zz / FH), y = zz - k * FH;
          let c = SN;
          if (z < F0 - 1) {
            const t = (s % 9.4) - 4.7, x = Math.abs(t);
            const top = 9.6 - (x / 3.3) ** 4 * 3;
            if (x < 3.3 && z < top) { c = z < 1 ? '#5a5044' : x % 1.6 < 0.2 ? '#2c2a28' : '#46423c'; lum = 1; }
          } else {
            const o = 3.2 * h2(k, 480) % 5, t = ((s + o) % 7) - 3.5, x = Math.abs(t);
            const top = 8.6 - (x / 2.4) ** 4 * 1.6;
            if (x < 2.4 && y > 1.6 && y < top) { const glass = t > -1.9 && y < top - 0.8; c = glass ? (x < 0.16 || Math.abs(y - 6.2) < 0.25 ? '#8a7a62' : '#3b4148') : '#7a6d58'; lum = glass ? 1 : 0.8; }
            else if (y > 8.9 && y < 9.8) lum *= 1.12;
            else if (y >= 9.8 || y < 0.6) lum *= y < 0.6 ? 0.9 : 0.78;
            // wrought-iron balconies like tangled seaweed
            if (y > 0.9 && y < 3.9 && x < 3 && h2(k, Math.floor((s + o) / 7), 481) % 4) { const n = Math.sin(s * 3.1 + y * 2) + Math.sin(s * 1.7 - y * 3.4 + k); if (n > 0.1) { c = n > 1.2 ? '#4a4a46' : '#2b2c2c'; lum = 1; } }
          }
          const w = bay(0, z), q = P(gx, gy, p.i + pc * w, p.j + ps * w, z);
          if (c === SN && h2(Math.floor(s * 2), Math.floor(z), 482) % 9 === 0) lum *= 0.95;
          const l = Math.round(lum * 40), m = tints.get(c) ?? tints.set(c, []).get(c)!;
          dab(q.x - 0.25, q.y - 0.5, 0.75, 0.75, (m[l] ??= shade(c, l / 40)));
        }
      } });
      // attic storey set back under a wavy parapet
      dabs(ctx, 0, gy - H - 20, 2 * gx + 200, gy + 150, (dab) => {
        for (let s = 1; s < S; s += 0.2) { const p = plan(s), n = 5 + 2.2 * Math.sin(s / 6.4) + Math.sin(s / 2.9); const lum = 0.8 + 0.24 * Math.cos(p.a - 0.1); const q = at(s, H, -4); for (let z = H; z < H + n + 4; z += 0.5) { const hole = z > H + 2 && z < H + 5 && (s % 5) < 1.4; dab(q.x - 0.25, q.y - (z - H) - 0.5, 0.75, 0.75, hole ? '#4a4640' : shade('#e9e1cd', z > H + n + 3 ? lum * 1.1 : lum)); } }
      });
      // roof terrace: light wells, stair towers and the helmeted chimneys
      const top = (i: number, j: number) => P(gx, gy, i, j, H + 7);
      { const a = P(gx, gy, 9, 4, H + 9), b = P(gx, gy, 9, 55, H + 9), c0 = P(gx, gy, 88, 55, H + 9), d = P(gx, gy, 101, 44, H + 9), e = P(gx, gy, 101, 4, H + 9); poly(ctx, [[a.x, a.y], [b.x, b.y], [c0.x, c0.y], [d.x, d.y], [e.x, e.y]], '#cdbfa4');
        // paving that climbs and dips over the attic arches
        dabs(ctx, 0, gy - H - 20, 2 * gx + 200, gy + 60, (dab) => {
          for (let u = 12; u < 100; u += 0.5) for (let v = 5; v < Math.min(54, 142 - u); v += 0.5) { const w = Math.sin(u / 5 + Math.sin(v / 9)) * 0.5 + 0.5 * Math.sin(v / 4.4); const q = P(gx, gy, u, v, H + 9); if (Math.abs(w) < 0.05) dab(q.x, q.y, 1, 0.5, '#a8987c'); else if (w > 0.55) dab(q.x, q.y, 1, 0.5, '#dacdb3'); else if (u % 2.5 < 0.5 || v % 2.5 < 0.5) dab(q.x, q.y, 1, 0.5, '#c0b195'); }
        }); }
      for (const [i, j, r] of [[34, 28, 9], [76, 26, 8]] as const) { const q = P(gx, gy, i, j, H + 9); ell(ctx, q.x, q.y, r * 2.4, r * 1.1, '#e2d8c2'); ell(ctx, q.x, q.y + 0.5, r * 2.1, r * 0.95, '#5f574a'); ell(ctx, q.x - 1, q.y - 1.5, r * 1.9, r * 0.66, '#8a7f6c'); for (let k = -r * 1.6; k < r * 1.6; k += 3) px(ctx, q.x + k, q.y - 3, 1.25, 3, '#4a5058'); }
      const items: { i: number; j: number; k: number }[] = [];
      [[16, 12], [16, 44], [24, 49], [32, 50], [52, 12], [54, 48], [60, 48], [66, 47], [88, 12], [92, 18], [92, 40], [84, 47], [14, 28], [56, 28]].forEach(([i, j], k) => items.push({ i, j, k }));
      [[44, 46], [74, 46], [94, 28], [22, 8]].forEach(([i, j], k) => items.push({ i, j, k: 100 + k }));
      items.sort((a, b) => a.i + a.j - b.i - b.j);
      for (const { i, j, k } of items) {
        const q = top(i, j);
        ell(ctx, q.x - 3, q.y + 1.5, k >= 100 ? 9 : 4, k >= 100 ? 3.5 : 1.6, 'rgba(60,46,36,0.28)');
        if (k >= 100) {
          // stair tower: swelling body in white tile shards, four-armed cross on top
          const W = '#ece4d2';
          lathe(ctx, q.x, q.y, 21, (t) => 6.6 * (1 - t * 0.34) * (1 + 0.12 * Math.sin(t * 9)), (t, az) => (h2(Math.floor(az * 50), Math.floor(t * 26), 483) % 5 ? shade(W, 1 - (Math.sin(az * 12.57 + t * 3) > 0.7 ? 0.14 : 0)) : shade(W, 0.86)));
          px(ctx, q.x - 1.5, q.y - 9, 3, 7, '#4a4238'); cyl(ctx, q.x, q.y - 20, 2.4, 4, W, undefined, 'none');
          px(ctx, q.x - 4, q.y - 28, 8, 2, shade(W, 0.94)); px(ctx, q.x - 1.25, q.y - 31, 2.5, 7, W); px(ctx, q.x + 0.25, q.y - 31, 1, 7, '#fbf6ea');
        } else {
          const mos = k % 5 === 0, C0 = mos ? '#6f8f6a' : pick(['#c9b896', '#d9ccb0', '#bfae8c'], k);
          lathe(ctx, q.x, q.y, 9, (t) => 2 + 0.5 * Math.sin(t * 5), (t, az) => (((az * 3 + t * 1.6) % 1) < 0.16 ? shade(C0, 0.72) : mos && h2(Math.floor(az * 30), Math.floor(t * 9)) % 4 === 0 ? pick(['#3f6a4c', '#a8bf7a', '#d9d2b0'], Math.floor(t * 9)) : C0));
          lathe(ctx, q.x, q.y - 9, 7, (t) => (t < 0.2 ? 3 : 3 * Math.sqrt(Math.max(0, 1 - ((t - 0.2) / 0.8) ** 2)) + 0.3), shade(C0, 1.06));
          px(ctx, q.x - 1.75, q.y - 11.5, 1.25, 1.75, '#3a342c'); px(ctx, q.x + 0.5, q.y - 11.5, 1.25, 1.75, '#3a342c'); px(ctx, q.x - 0.5, q.y - 17, 1, 2, shade(C0, 1.1));
        }
      }
      for (const i of [10, 36, 62, 88, 114]) { const q = P(gx, gy, i, 71); plane(ctx, q.x, q.y, 9); }
      for (const i of [24, 76]) { const q = P(gx, gy, i, 72); lamp(ctx, q.x, q.y, 22); }
    });
    cab(ctx, gx, gy, 30 + f * 3, 75);
    cab(ctx, gx, gy, 92 - f * 3, 79.6);
    crowd(ctx, gx, gy, 6, 64, 118, 9, 26, 7, 0, f);
  }, 2, 2);
}

// ---------------------------------------------------------------- Magic Fountain of Montjuïc

function magicFountain(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const PN = '#d3c096', DK = '#4d4638', Z = 24, LEADC = '#8f8a78';
    const JC = ['#e87ab0', '#7ac0ec', '#f0cc7a', '#93d99a'];
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#b9ae9a');
      floor(ctx, gx, gy, 0, 46, 128, 38, (u, v) => { const r = Math.hypot(u - 64, (v - 62) * 1.05); return r % 7 < 0.5 ? '#a0947e' : h2(Math.floor(u * 1.5), Math.floor(v * 1.5)) % 5 ? null : '#afa490'; });
      B(ctx, gx, gy, 6, 0, 0, 116, 24, Z, st('#bfae8c'));
      for (const i of [8, 100]) { lawn(ctx, gx, gy, i, 24, 20, 18, '#6f9148'); for (let k = 0; k < 6; k++) { const q = P(gx, gy, i + 2 + (k % 3) * 7, 28 + Math.floor(k / 3) * 9); cypress(ctx, q.x, q.y, 20); } }
      // Palau Nacional: long wings, paired corner towers, the great dome between four lanterns
      shadow(ctx, gx, gy, 14, 2, 100, 16, 30, Z);
      B(ctx, gx, gy, 14, 1, Z, 100, 17, 34, st(PN));
      wallY(ctx, gx, gy, 18, 14, 114, Z, Z + 34, (u, z) => { const y = z - Z, t = ((u - 14) % 5) - 2.5, x = Math.abs(t); if (y < 9) return y > 8 ? shade(PN, 0.98) : x < 1.1 && y > 2 && y < 6.6 ? DK : y % 2.6 < 0.5 ? shade(PN, 0.66) : null; if (y > 31) return y > 32.6 ? shade(PN, 1) : shade(PN, Math.floor(u * 2) % 2 ? 0.62 : 0.86); if (x > 1.9) return shade(PN, t > 0 ? 0.7 : 0.98); return inArch(t + 20, y, 20, 1.15, 12, 22) ? (x < 0.15 ? shade(PN, 0.8) : DK) : y > 25 && y < 28.6 && x < 0.9 ? DK : null; });
      windowsX(ctx, gx, gy, 114, 3, 17, Z + 10, Z + 30, DK, 4, 11, undefined, 1.6, 8);
      cornice(ctx, gx, gy, 14, 1, 100, 17, Z + 33, PN, 2);
      hip(ctx, gx, gy, 14, 1, Z + 34.5, 100, 17, 5, '#a08468');
      const tower = (i: number, j: number, w: number, h: number) => { B(ctx, gx, gy, i, j, Z, w, w, h, st(PN)); for (const y of [h * 0.52, h * 0.78]) { archesY(ctx, gx, gy, i + 0.8, i + w - 0.3, j + w, Z + y, 1.5, h * 0.17, 2.4, DK); archesX(ctx, gx, gy, i + w, j + 0.8, j + w - 0.3, Z + y, 1.5, h * 0.17, 2.4, DK); cornice(ctx, gx, gy, i, j, w, w, Z + y + h * 0.2, PN, 1.2); } const c = P(gx, gy, i + w / 2, j + w / 2, Z + h); cyl(ctx, c.x, c.y, w * 1.05, 5, PN); dome(ctx, c.x, c.y - 5, w * 1.1, w * 1.2, LEADC, 10); px(ctx, c.x - 0.5, c.y - 5 - w * 1.2 - 5, 1, 5, PN); };
      tower(15, 3, 7, 66); tower(106, 3, 7, 66);
      B(ctx, gx, gy, 49, 0, Z, 30, 21, 44, st(PN));
      wallY(ctx, gx, gy, 21, 49, 79, Z, Z + 44, (u, z) => { const y = z - Z, t = ((u - 49) % 6) - 3, x = Math.abs(t); if (y > 41) return shade(PN, 0.96); if (inArch(t + 20, y, 20, 1.7, 1, 24)) return x < 0.16 || y % 7 < 0.5 ? shade(PN, 0.76) : DK; if (x > 2.2) return shade(PN, t > 0 ? 0.72 : 1); return y > 33 && y < 38 && x < 1 ? DK : null; });
      cornice(ctx, gx, gy, 49, 0, 30, 21, Z + 43, PN, 2);
      pedimentY(ctx, gx, gy, 56, 72, 21.2, Z + 45, 7, PN);
      for (const [i, j] of [[52, 3], [76, 3], [52, 17], [76, 17]] as const) { if (j === 17) continue; const c = P(gx, gy, i, j, Z + 45); cyl(ctx, c.x, c.y, 4, 12, PN); dome(ctx, c.x, c.y - 12, 4.3, 5, LEADC, 8); }
      drum3(ctx, gx, gy, 64, 10, Z + 45, 8, 14, PN, pierced(18, 2.5, 11, PN, DK));
      dome3(ctx, gx, gy, 64, 10, Z + 59, 8.6, 22, LEADC, { ribs: 16 });
      drum3(ctx, gx, gy, 64, 10, Z + 80, 1.8, 6, PN, pierced(6, 1, 5, PN, DK)); dome3(ctx, gx, gy, 64, 10, Z + 86, 2, 4, LEADC, {});
      for (const i of [52, 76]) { const c = P(gx, gy, i, 17, Z + 45); cyl(ctx, c.x, c.y, 4, 12, PN); dome(ctx, c.x, c.y - 12, 4.3, 5, LEADC, 8); }
      // flights of steps either side of the cascades
      for (let k = 0; k < 14; k++) { const h = Z - k * 1.7; for (const [i, a] of [[34, 20], [74, 20]] as const) B(ctx, gx, gy, i, 24 + k * 1.5, 0, a, 1.5, h, st('#c9bc9e', 'none')); B(ctx, gx, gy, 54, 24 + k * 1.5, 0, 20, 1.5, Math.max(1, h - (k % 4 === 3 ? 3 : 0)), st('#a89c84', 'none')); }
      for (const i of [44, 84]) { const q = P(gx, gy, i, 46); px(ctx, q.x - 1, q.y - 30, 2, 30, '#c9bc9e'); }
      const c = P(gx, gy, 64, 63);
      ell(ctx, c.x, c.y + 2, 57, 27, '#8a806c'); ell(ctx, c.x, c.y, 57, 27, '#cbbfa6'); ell(ctx, c.x, c.y + 0.5, 54, 25.5, '#3f5f7a');
    });
    // water sheeting down the cascades
    for (let k = 0; k < 14; k++) for (let u = 55; u < 73; u += 0.5) { const q = P(gx, gy, u, 25.5 + k * 1.5, Math.max(1, Z - k * 1.7 - (k % 4 === 3 ? 3 : 0))); const n = h2(R(u * 2), k, f); px(ctx, q.x - 0.5, q.y - 1, 1, 2 + (k % 4 === 3 ? 3 : 0), n % 3 ? 'rgba(206,230,240,0.85)' : '#9cc6da'); }
    const c = P(gx, gy, 64, 63), J = JC[f % 4], J2 = JC[(f + 1) % 4];
    // glow on the pool, then arcs of lit water, the tall central plume last
    ell(ctx, c.x, c.y, 40, 18, J + '55'); ell(ctx, c.x, c.y, 24, 11, J + '66');
    for (let k = 0; k < 40; k++) px(ctx, c.x - 48 + (h2(k, f) % 96), c.y - 18 + (h2(k, f, 2) % 36), 3, 0.5, 'rgba(255,255,255,0.5)');
    /** One jet: drops thrown from (x,y) with sideways drift, fraying as they fall. */
    const jet = (x: number, y: number, h: number, dx: number, col: string, w: number, seed: number) => { for (let t = 0; t < 1; t += 0.5 / h) { const yy = 4 * h * t * (1 - t), xx = x + dx * t, fr = w * (0.4 + t * 1.6); for (let m = 0; m < 2; m++) { const n = h2(R(t * h * 2), m, seed + f * 7); px(ctx, xx + ((n % 20) / 10 - 1) * fr, y - yy, 0.75, 1.25, n % 4 === 0 ? '#ffffff' : n % 3 ? col : shade(col, 1.12)); } } };
    const JT: { x: number; y: number; k: number; r: number }[] = [];
    for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.283; JT.push({ x: c.x + Math.cos(a) * 46, y: c.y + Math.sin(a) * 21, k, r: 46 }); }
    for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283 + 0.2; JT.push({ x: c.x + Math.cos(a) * 24, y: c.y + Math.sin(a) * 11, k: k + 50, r: 24 }); }
    JT.push({ x: c.x, y: c.y, k: 99, r: 0 });
    JT.sort((a, b) => a.y - b.y);
    for (const q of JT) { if (q.r === 46) jet(q.x, q.y, 15 + ((q.k + f) % 3) * 3, (c.x - q.x) * 0.36, J2, 0.8, q.k); else if (q.r) jet(q.x, q.y, 34 + ((q.k + f) % 2) * 7, (q.x - c.x) * 0.2, J, 1.3, q.k); else for (let m = 0; m < 7; m++) jet(q.x + (m - 3) * 1.2, q.y, 78 - Math.abs(m - 3) * 9, (m - 3) * 5, m % 2 ? '#f4f8fa' : J, 1.8, 90 + m); }
    for (let k = 0; k < 9; k++) ell(ctx, c.x - 24 + k * 6, c.y + (k % 3) - 1, 7, 3.5, 'rgba(255,255,255,0.16)');
    crowd(ctx, gx, gy, 4, 44, 26, 34, 20, 9, 0, 0);
    crowd(ctx, gx, gy, 28, 78, 90, 5, 26, 19, 0, 0);
    crowd(ctx, gx, gy, 98, 48, 26, 30, 18, 29, 0, 0);
  }, 4, 2);
}

// ---------------------------------------------------------------- Sete Cidades

function craterLakes(_p: Params): LandmarkSprite {
  const r = (i: number, j: number) => Math.hypot(i - 64, (j - 40) * 1.32) + (vn(i * 0.09, j * 0.09, 490) - 0.5) * 9;
  const rimH = (i: number, j: number) => 13 + 66 * Math.pow(clamp(1 - (j + i * 0.18) / 92), 1.1) + 10 * (vn(i * 0.07, j * 0.07, 491) - 0.5);
  const hf = (i: number, j: number) => {
    const d = r(i, j);
    if (d < 36) return 0;
    const H = rimH(i, j);
    return Math.max(0, d < 50 ? H * smoothstep((d - 36) / 14) : H * (1 - (d - 50) / 44)) * (0.92 + 0.16 * vn(i * 0.3, j * 0.3, 492));
  };
  const lake = (u: number, v: number) => r(u, v) < 33 && !(u < 46 && v > 48) && !(Math.abs(u - 64) < 1.6);
  return prop(128, 84, (ctx, gx, gy, f) => {
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#8aa85a');
      terrain(ctx, gx, gy, 0, 0, 128, 84, hf, (i, j, h) => {
        const d = r(i, j);
        if (h < 1) return patch(i, j, 0.4) ? '#7ea24e' : '#93b05e';
        if (Math.abs(d - 50) < 1.1) return '#c9b992';
        if (d < 50) return patch(i, j, 0.75) ? '#48703a' : '#5f8a45';
        return Math.floor(vn(i * 0.08, j * 0.08, 493) * 8) % 2 ? '#86a856' : '#769a4b';
      }, { rock: '#6d7a50', strata: 0, steep: 2.6, wood: false });
    });
    // blue lake, green lake, and the causeway between them
    water(ctx, gx, gy, 20, 8, 44, 66, f, '#3a6fa4', 0, (u, v) => lake(u, v) && u < 64, 0.6);
    water(ctx, gx, gy, 64, 8, 44, 66, f, '#4f8a62', 0, (u, v) => lake(u, v) && u > 64, 0.6);
    still(ctx, (ctx) => {
      for (let j = 14; j < 70; j++) if (r(64, j) < 34) B(ctx, gx, gy, 62.6, j, 0, 2.8, 1, 2, { top: '#8d8a80', left: '#a8a08e', right: '#c3baa6', edge: false });
      archesX(ctx, gx, gy, 65.4, 32, 46, 0, 2.6, 1.6, 3.6, '#2f5a4a');
      // hydrangea hedges and trees on the crater floor, the white village and its church
      for (let k = 0; k < 44; k++) { const a = (k / 44) * 6.283, i = 64 + Math.cos(a) * 34, j = 40 + (Math.sin(a) * 34) / 1.32; if (lake(i, j) || r(i, j) > 40) continue; const q = P(gx, gy, i, j, hf(i, j)); k % 3 ? tree(ctx, q.x, q.y, 4 + (k % 2), '#4f7a40') : pine(ctx, q.x, q.y, 12, '#3f6640'); }
      const V: [number, number][] = [[28, 50], [35, 49], [42, 51], [30, 56], [38, 57], [45, 57], [36, 63], [44, 63]];
      V.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
      V.forEach(([i, j], k) => { if (hf(i + 2, j + 2) > 8) return; const z = hf(i + 2, j + 2); B(ctx, gx, gy, i, j, z, 5, 4, 6, st('#eeeae0', 'plaster')); windowsY(ctx, gx, gy, i + 0.8, i + 4.8, j + 4, z + 1.5, z + 5.5, '#4f5a60', 1.8, 9, undefined, 0.8, 3); hip(ctx, gx, gy, i - 0.3, j - 0.3, z + 6, 5.6, 4.6, 3, TILE_RED); if (k === 3) { B(ctx, gx, gy, i + 6, j - 1, z, 3, 3, 14, st('#eeeae0', 'plaster')); const q = P(gx, gy, i + 7.5, j + 0.5, z + 14); cone(ctx, q.x, q.y, 4, 9, '#6f7a80'); } });
      for (let k = 0; k < 190; k++) { const a = Math.PI * (-0.12 + (k / 190) * 1.24), rr = 48.6 + (h2(k, 2) % 30) / 10, i = 64 + Math.cos(a) * rr, j = 40 + (Math.sin(a) * rr) / 1.32; if (i < 1 || i > 127 || j > 83) continue; const q = P(gx, gy, i, j, hf(i, j)); bush(ctx, q.x, q.y, 2, pick(['#5f86b8', '#7f98d0', '#6f8a4c', '#b48ac0', '#87a2c8'], k)); }
      // Vista do Rei: a railed terrace on the near rim
      const z = hf(70, 76) + 1; B(ctx, gx, gy, 62, 73, z - 4, 18, 6, 5, st('#a89c86')); for (let u = 62; u <= 80; u += 1.5) { const q = P(gx, gy, u, 73.4, z + 1); px(ctx, q.x, q.y - 3, 0.5, 3, '#6a5a44'); }
    });
    crowd(ctx, gx, gy, 63, 74.6, 15, 3.4, 8, 5, hf(70, 76) + 2, f);
    for (const [i, j] of [[8, 74], [16, 80], [116, 72], [121, 66], [108, 80]] as const) {
      // Holstein cows on the outer pasture
      const q = P(gx, gy, i + f * 0.5, j, hf(i, j));
      ell(ctx, q.x, q.y + 0.5, 5, 1.6, 'rgba(30,50,20,0.25)'); for (const d of [-3, -2, 2, 3]) px(ctx, q.x + d, q.y - 2, 0.75, 2.5, '#cfcabd');
      ell(ctx, q.x, q.y - 4, 4.4, 2.3, '#e9e6dc'); ell(ctx, q.x - 1.5, q.y - 4.6, 1.6, 1.4, '#26262a'); ell(ctx, q.x + 2, q.y - 3.8, 1.2, 1.2, '#26262a');
      px(ctx, q.x + 3.6, q.y - 6 + (f ? 1.5 : 0), 2, 2.5, '#26262a'); px(ctx, q.x + 4, q.y - 4 + (f ? 1.5 : 0), 1.5, 0.75, '#d9a8a0');
    }
  }, 2, 2);
}

// ---------------------------------------------------------------- Giethoorn

/** Dutch farmhouse under a deep rounded reed thatch. */
function thatched(ctx: C2, gx: number, gy: number, i: number, j: number, wall: string, a = 16, b = 10) {
  const TH = '#94815a';
  shadow(ctx, gx, gy, i, j, a, b, 16);
  B(ctx, gx, gy, i, j, 0, a, b, 11, st(wall, wall === '#e9e3d4' ? 'plaster' : wall === '#3f6a54' ? 'wood' : 'brick'));
  windowsY(ctx, gx, gy, i + 1.4, i + a * 0.45, j + b, 2, 8, '#4a5a64', 3, 9, '#3f6a4c', 1.4, 4.6);
  windowsY(ctx, gx, gy, i + a * 0.65, i + a - 0.4, j + b, 2, 8, '#4a5a64', 3, 9, '#3f6a4c', 1.4, 4.6);
  faceY(ctx, gx, gy, i + a * 0.5, j + b, 0, 1.8, 6.4, '#3f6a4c'); faceY(ctx, gx, gy, i + a * 0.5 + 0.4, j + b, 3.6, 1, 2, '#e6e0d0');
  windowsX(ctx, gx, gy, i + a, j + 1.6, j + b - 1, 2, 8, '#4a5a64', 3.4, 9, '#3f6a4c', 1.4, 4.6);
  const ci = i + a / 2, cj = j + b / 2;
  terrain(ctx, gx, gy - 9.5, i - 1.1, j - 1.1, a + 2.2, b + 2.2, (u, v) => { const y = Math.abs(v - cj) / (b / 2 + 1), x = Math.max(0, (Math.abs(u - ci) - (a / 2 - 3)) / 4.5); const e = Math.max(0, 1 - Math.pow(Math.pow(y, 1.5) + Math.pow(x, 2.2), 0.8)); return y >= 1 || x >= 1 ? 0 : 15 * Math.pow(e, 0.86) + 1; }, (u, v, h) => (h < 0.5 ? '' : h > 14.4 ? '#75653f' : h2(Math.floor(u * 3), Math.floor(v * 1.2), 495) % 3 ? TH : '#85734c'), { rock: TH, strata: 0, steep: 99, rough: 0 });
  chimney(ctx, gx, gy, i + a * 0.3, cj - 0.8, 21, 8, '#9a5a42');
}
function giethoorn(_p: Params): LandmarkSprite {
  const cj = (i: number) => 42 + 5 * Math.sin(i / 16);
  const canal = (u: number, v: number) => Math.min(Math.abs(v - cj(u)) - 4.4, v < cj(u) ? Math.abs(u - 62 - 2 * Math.sin(v / 9)) - 3.2 : 9);
  return prop(128, 84, (ctx, gx, gy, f) => {
    still(ctx, (ctx) => {
      floor(ctx, gx, gy, 0, 0, 128, 84, (u, v) => { const d = canal(u, v), n = h2(Math.floor(u * 2), Math.floor(v * 2), 3) % 8; if (d < 0.7) return '#7d6244'; if (d < 1.1) return '#4f7038'; if (d > 2 && d < 3.8 && v > cj(u)) return n < 2 ? '#a8937a' : '#b9a68a'; return n < 2 ? '#6a9546' : patch(u, v, 0.4) ? '#82ac54' : '#77a24c'; });
    });
    water(ctx, gx, gy, 0, 0, 128, 62, f, '#4a7468', 0, (u, v) => canal(u, v) < 0, 0.7);
    still(ctx, (ctx) => {
      const items: { d: number; go: () => void }[] = [];
      const FARMS: [number, number, string][] = [[6, 18, '#9a5444'], [32, 20, '#3f6a54'], [76, 14, '#9a5444'], [102, 18, '#e9e3d4'], [12, 58, '#3f6a54'], [42, 62, '#9a5444'], [78, 60, '#e9e3d4'], [104, 58, '#9a5444'], [38, 2, '#e9e3d4'], [88, 0, '#3f6a54']];
      for (const [i, j, w] of FARMS) items.push({ d: i + j + 13, go: () => { thatched(ctx, gx, gy, i, j, w); for (let k = 0; k < 16; k++) { const q = P(gx, gy, i + k, j + 12); bush(ctx, q.x, q.y, 1.6, pick(['#c86a94', '#5f8f48', '#7f9ad0', '#6d9a4c', '#e0b84c'], h2(k, i))); } } });
      for (let k = 0; k < 24; k++) { const i = (k * 41) % 126, j = 2 + ((k * 23) % 80); if (canal(i, j) < 3 || FARMS.some(([a, b]) => i > a - 6 && i < a + 21 && j > b - 5 && j < b + 15)) continue; items.push({ d: i + j, go: () => { const q = P(gx, gy, i, j); k % 5 === 0 ? willow(ctx, q.x, q.y, 9) : tree(ctx, q.x, q.y, 6 + (k % 4), k % 2 ? '#558040' : '#6b9348'); } }); }
      // high wooden footbridges
      for (const i of [24, 55, 94, 118]) items.push({ d: i + cj(i) + 6, go: () => {
        const J0 = cj(i) - 7.5, J1 = cj(i) + 7.5, z = (t: number) => 9 * Math.sin(t * Math.PI) * 0.9 + 0.5;
        for (const di of [0, 3]) { for (let t = 0; t <= 1; t += 0.01) { const a = P(gx, gy, i, J0 + (J1 - J0) * t, z(t)), b = P(gx, gy, i + 3, J0 + (J1 - J0) * t, z(t)); if (!di) line(ctx, a.x, a.y, b.x, b.y, Math.floor(t * 34) % 2 ? '#8f7654' : '#a48a64', 1); else px(ctx, b.x - 0.5, b.y, 1, 1.75, '#5f4a34'); const e = di ? b : a; px(ctx, e.x - 0.5, e.y - 6, 1, 0.75, '#e9e4d6'); if (Math.floor(t * 100) % 12 === 0) px(ctx, e.x - 0.5, e.y - 6, 0.75, 6, '#d9d3c2'); } }
        for (const t of [0.28, 0.72]) for (const di of [0.2, 2.8]) { const q = P(gx, gy, i + di, J0 + (J1 - J0) * t, 0); px(ctx, q.x - 0.5, q.y - z(t), 1, z(t), '#5f4a34'); }
      } });
      items.sort((a, b) => a.d - b.d);
      for (const it of items) it.go();
      for (let i = 1; i < 128; i += 0.8) if (h2(R(i * 5), 7) % 3 === 0 && Math.abs(i - 62) > 6) { const q = P(gx, gy, i, cj(i) + 5.2); line(ctx, q.x, q.y, q.x + (h2(R(i * 9), 1) % 3) - 1, q.y - 4, '#7f9a4c', 0.5); }
    });
    for (const [i, d] of [[8, 1], [74, -1], [106, 1], [40, 1]] as const) {
      // quiet electric "whisper boats"
      const u = i + f * 1.5 * d, q = P(gx, gy, u, cj(u));
      hull(ctx, q.x, q.y, 6, 1.7, 2, i % 4 ? '#3f6a54' : '#e6e2d6', '#b99a6c');
      for (let k = 0; k < 4; k++) { const w = P(q.x, q.y, -3.6 + k * 2.2, k % 2 ? 0.6 : -0.6, 2); person(ctx, w.x, w.y + 1.5, pick(CLOTH, i + k), pick(SKIN, k)); }
    }
    crowd(ctx, gx, gy, 2, 52, 120, 4, 9, 7, 0, f);
    for (const i of [70, 100]) { const q = P(gx, gy, i, cj(i) + 7.4); bicycle(ctx, q.x, q.y, i === 70 ? '#b5443a' : '#2f5f8a'); }
  }, 2, 2);
}

// ---------------------------------------------------------------- Manneken Pis

function manneken(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const GL = '#414c58';
    /** Brussels town house: shopfront, tall mullioned windows between pilasters, stepped or scrolled gable. */
    const guild = (ctx: C2, i: number, a: number, b: number, h: number, c: string, step: boolean) => {
      const J = 18;
      B(ctx, gx, gy, i, J, 0, a, b - J, h, st(c, c === '#a5624a' ? 'brick' : 'ashlar'));
      roofY(ctx, gx, gy, i, J, h, a, b - J - 1.5, 17, step ? '#8a5340' : '#59544f', shade(c, 0.8));
      chimney(ctx, gx, gy, i + a - 3.4, J + 3, h + 7, 10, '#a5694c');
      // dormer on the sunny slope
      B(ctx, gx, gy, i + a * 0.68, J + 9, h + 6, 3, 3, 5, st('#ddd2ba', 'none')); windowsX(ctx, gx, gy, i + a * 0.68 + 3, J + 9.6, J + 12, h + 7, h + 11, GL, 3, 9); hip(ctx, gx, gy, i + a * 0.68 - 0.3, J + 8.7, h + 11, 3.6, 3.6, 2, SLATE);
      const n = Math.max(2, Math.round(a / 4.6)), w = a / n, TR = '#ddd2ba';
      wallY(ctx, gx, gy, b, i, i + a, 0, h + 21, (u, z) => {
        const x = Math.abs(u - i - a / 2);
        if (z > h) { const y = z - h, lim = step ? a / 2 - Math.floor(y / 4) * (a / 10) : (a / 2) * (1 - Math.pow(y / 21, 1.5)) + Math.sin(y * 0.6); if (x > lim || y > 20) return null; if (y < 1 || x > lim - 0.6 || (step && y % 4 > 3.2 && x > lim - a / 10)) return shade(TR, 0.86); return y > 4 && y < 11 && x < 1.2 ? (x < 0.16 ? TR : GL) : y > 13 && Math.hypot(x * 2, y - 14.6) < 1.6 ? GL : shade(c, z % 2 < 0.4 ? 0.7 : 0.82); }
        if (z < 13) return null;
        const t = ((u - i) % w) - w / 2, d = Math.abs(t), y = (z - 14) % 11.5;
        if (d > w / 2 - 0.55) return shade(TR, t > 0 ? 0.76 : 0.94);
        if (y > 10.4 || z < 14) return shade(TR, 0.88);
        return d < w / 2 - 1.1 && y > 1 && y < 9 ? (d < 0.16 || Math.abs(y - 6.2) < 0.3 ? '#e6e0d0' : GL) : d < w / 2 - 0.8 && y > 0.6 && y < 9.6 ? shade(TR, 0.9) : null;
      });
    };
    still(ctx, (ctx) => {
      cobbles(ctx, gx, gy, 0, 0, 128, 84, '#8f877a', 1.5);
      for (const v of [48, 49]) for (let u = 0; u < 60; u += 0.5) { const q = P(gx, gy, u, v); px(ctx, q.x, q.y, 1, 0.5, '#6f685d'); }
      shadow(ctx, gx, gy, 0, 0, 74, 40, 50);
      // lower back range across the yards
      [0, 14.6, 29.2, 43.8].forEach((i, k) => townHouse(ctx, gx, gy, i, 0, 14, 12, 30 + (k % 3) * 4, ['#d9cba9', '#c9b08a', '#a5624a', '#d6c6a0'][k], { roof: k % 2 ? '#59544f' : '#8a5340', rh: 7 }));
      guild(ctx, 0, 14, 40, 44, '#cbb58e', true); guild(ctx, 14, 15, 40, 50, '#a5624a', true); guild(ctx, 29, 14, 40, 42, '#d9cba9', false); guild(ctx, 43, 15, 40, 48, '#bfa888', false);
      // waffles and chocolate
      for (const [i, w, s, bg, fg] of [[1, 12, 'BIERE', '#3f5a44', '#e9dfc4'], [15, 13, 'GAUFRES', '#d9ad3c', '#33291f'], [30, 12, 'CHOCO', '#5a3a2c', '#e9dfc4'], [44, 13, 'FRITES', '#a8443a', '#f1ead8']] as const) {
        faceY(ctx, gx, gy, i, 40, 0, w, 9.4, '#2c2a28'); faceY(ctx, gx, gy, i + 0.6, 40, 2.4, w - 4, 6.4, '#d9bd84'); faceY(ctx, gx, gy, i + w - 2.8, 40, 0.4, 2, 8.4, '#6a7a80');
        for (let k = 0; k < 14; k++) { const q = P(gx, gy, i + 1 + (k % 7) * ((w - 5) / 7), 40, 2.6 + Math.floor(k / 7) * 3); px(ctx, q.x - 0.5, q.y - 1.75, 1.75, 1.75, pick(['#c98a3c', '#7a4a2c', '#e9d6a8', '#b5443a'], h2(k, i))); }
        signY(ctx, gx, gy, i, 40.1, 9.8, w, 4.6, bg, '', fg); txtY(ctx, gx, gy, i + 0.7, 40.2, 10.6, s, fg);
        for (let u = 0; u < w; u += 1) { const a = P(gx, gy, i + u, 40, 9.6), b = P(gx, gy, i + u, 43, 7.6); line(ctx, a.x, a.y, b.x, b.y, Math.floor(u) % 2 ? '#e9e2d0' : bg, 1.5); }
      }
      // corner house with quoins, and the stone niche built into its angle
      const CH = '#c9b793', N = '#b3a88f';
      B(ctx, gx, gy, 58, 0, 0, 18, 34, 54, st(CH)); windowsX(ctx, gx, gy, 76, 2, 26, 14, 52, GL, 4.6, 12, undefined, 2, 8); archesX(ctx, gx, gy, 76, 2, 26, 0, 3.2, 10, 5.4, '#33302c');
      for (const z of [12, 25, 37]) band(ctx, gx, gy, 58, 0, 18, 34, z, CH, 1); cornice(ctx, gx, gy, 58, 0, 18, 34, 53, CH, 2); hip(ctx, gx, gy, 57.6, -0.4, 55, 18.8, 34.8, 14, SLATE);
      for (const [u, v] of [[62, 16], [70, 8]] as const) chimney(ctx, gx, gy, u, v, 63, 8, '#a5694c');
      B(ctx, gx, gy, 60, 32, 0, 16, 12, 46, st(N));
      wallY(ctx, gx, gy, 44, 60, 76, 0, 46, (u, z) => { const x = Math.abs(u - 68), top = 26 + 6 * Math.sqrt(Math.max(0, 1 - (x / 5) ** 2)); if (x < 5 && z < top) { const s0 = z > 26 ? Math.floor(((Math.atan2(z - 26, (u - 68) * 1.2) / Math.PI) * 9)) % 2 : 0; return s0 ? shade(N, 0.66) : shade(N, 0.5 + 0.1 * ((u - 63) / 10)); } if (x < 6 && z < top + 2) return shade(N, 0.98); if (x > 6.4 && x < 7.7) return shade(N, z % 3 < 0.5 ? 0.76 : 0.98); return z > 37 && z < 38.4 ? shade(N, 1) : null; });
      cornice(ctx, gx, gy, 60, 32, 16, 12, 45, N, 2); pedimentY(ctx, gx, gy, 60, 76, 44.4, 47, 9, N, false);
      const q0 = P(gx, gy, 68, 44.5, 50); ell(ctx, q0.x, q0.y - 1, 3, 2.4, shade(N, 1.1)); ell(ctx, q0.x, q0.y - 1, 1.6, 1.3, shade(N, 0.6));
      const b = P(gx, gy, 69, 50);
      ell(ctx, b.x - 2, b.y + 4, 23, 11, 'rgba(30,26,22,0.28)');
      cyl(ctx, b.x, b.y + 2, 20, 5, N, shade(N, 1.12)); ell(ctx, b.x, b.y - 3, 17, 8, '#5d8f9c'); ell(ctx, b.x + 2, b.y - 2, 13, 5.5, '#79abb6');
      // carved pedestal
      lathe(ctx, b.x - 1, b.y - 4, 17, (t) => (t < 0.1 ? 8 : t < 0.8 ? 5.4 + 1.2 * Math.cos(t * 7) : 7.4), (t, az) => (t > 0.3 && t < 0.7 && Math.floor(az * 14) % 2 ? shade(N, 0.86) : N));
    });
    const b = P(gx, gy, 69, 50), x = b.x - 1, y = b.y - 21, BZ = '#5a4a34', L = '#8a734c', D = '#3a2f22';
    still(ctx, (ctx) => {
      // the boy: chubby bronze, back arched, hand at the front, curls
      ell(ctx, x, y + 0.5, 5.5, 2, D);
      for (const [a0, a1, s1] of [[-2.6, -3.2, D], [2, 3, BZ]] as const) { line(ctx, x + a0, y - 9, x + a1, y - 4.5, s1, 3); line(ctx, x + a1, y - 5, x + a1 - 0.3, y, s1, 2.25); px(ctx, x + a1 - 1.4, y - 0.75, 3.8, 1.25, s1); }
      line(ctx, x + 3.2, y - 9, x + 3.8, y - 1, L, 0.75);
      ell(ctx, x, y - 13, 4.8, 5.4, BZ); ell(ctx, x - 0.4, y - 18, 4.4, 4, BZ); ell(ctx, x + 1.8, y - 12.4, 2.8, 4, shade(BZ, 1.22)); ell(ctx, x + 2, y - 17.6, 2, 2.4, shade(BZ, 1.2)); ell(ctx, x + 2.6, y - 13, 1.2, 2.2, L);
      line(ctx, x - 4, y - 19, x - 6.6, y - 14, D, 2); line(ctx, x - 6.6, y - 14, x - 3.4, y - 11, D, 2);
      line(ctx, x + 3.6, y - 19, x + 6.2, y - 14.6, BZ, 2.25); line(ctx, x + 6.2, y - 14.6, x + 3.4, y - 9.6, shade(BZ, 1.1), 1.75); line(ctx, x + 4.4, y - 18.6, x + 6.8, y - 14.8, L, 0.5);
      px(ctx, x - 1.2, y - 22.5, 2.6, 2, D); ell(ctx, x + 0.4, y - 25.6, 3.8, 4.2, BZ); ell(ctx, x + 1.8, y - 25.2, 2.2, 3, shade(BZ, 1.25));
      for (let k = 0; k < 9; k++) { const a = Math.PI * (0.95 + k * 0.13); ell(ctx, x + 0.2 + Math.cos(a) * 3.8, y - 26.4 + Math.sin(a) * 3.6, 1.4, 1.3, k > 5 ? shade(BZ, 1.1) : D); }
      px(ctx, x + 1, y - 26, 0.75, 0.75, D); px(ctx, x + 3, y - 26, 0.75, 0.75, D); px(ctx, x + 1.5, y - 23.5, 1.5, 0.5, D);
    });
    for (let t = 0; t < 1; t += 0.03) { const w = h2(R(t * 40), f) % 2; px(ctx, x + 4 + t * 10, y - 9 + t * t * 29 - t * 1.5, 1 + t, 1.25, w ? '#e6f4f8' : '#a9d3e0'); }
    for (let k = 0; k < 7; k++) px(ctx, x + 11 + (h2(k, f) % 7), y + 16 + (h2(k, f, 2) % 4), 1.5, 0.75, '#eef8fa');
    still(ctx, (ctx) => { for (let k = 0; k <= 46; k++) { const a = Math.PI * (-0.12 + k * 0.0265); const X = b.x + Math.cos(a) * 28, Y = b.y + 3 + Math.sin(a) * 14; px(ctx, X, Y - 10, 0.75, 10, '#23272b'); px(ctx, X - 0.25, Y - 11.5, 1.25, 1.5, '#b08d3c'); px(ctx, X - 0.75, Y - 8.5, 2, 0.75, '#23272b'); px(ctx, X - 0.75, Y - 2, 2, 0.75, '#23272b'); } });
    // tourists pressing round with cameras, waffles in hand
    const T = Array.from({ length: 34 }, (_, k) => ({ i: 46 + (h2(k, 1) % 70), j: 52 + (h2(k, 2) % 28), k })).filter((t) => Math.hypot(t.i - 69, t.j - 50) > 13).sort((p, q) => p.i + p.j - q.i - q.j);
    for (const { i, j, k } of T) { const q = P(gx, gy, i + (k % 3 ? 0 : f * 0.5), j); person(ctx, q.x, q.y, pick(CLOTH, k), pick(SKIN, k)); if (k % 3 === 0) { px(ctx, q.x - 3, q.y - 8.5, 2, 1.5, '#1d1f22'); if (f) px(ctx, q.x - 3, q.y - 9, 0.75, 0.75, '#ffffff'); } if (k % 4 === 1) px(ctx, q.x + 2, q.y - 6, 2, 1.5, '#d99a42'); }
    crowd(ctx, gx, gy, 2, 45, 50, 6, 10, 21, 0, f);
  }, 2, 3);
}

// ---------------------------------------------------------------- Dresden Frauenkirche

/** Text sheared onto a +Y wall. */
function txtY(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, s: string, c: string) {
  signY(ctx, gx, gy, i, j, z, s.length * 1.7 + 0.6, 3.4, 'rgba(0,0,0,0)', s, c);
}
/** Swelling round roof on a true iso ellipse: w(t) is the half width in px. */
function bell(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, h: number, w: (t: number) => number, fn: (t: number, az: number) => string) {
  const c = P(gx, gy, i, j, z);
  for (let y = 0; y < h; y += 0.5) {
    const r = w(y / h);
    for (let x = -r; x < r; x += 0.5) { const s = clamp((x + 0.25) / r, -1, 1); px(ctx, c.x + x, c.y - y + (r / 2) * Math.sqrt(1 - s * s), 0.5, 2, shade(fn(y / h, Math.asin(s)), Math.round((0.86 + 0.24 * s - 0.2 * s * s * (s < 0 ? 1.4 : 0.8)) * 40) / 40)); }
  }
}
function frauenkirche(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    const SS = '#d9c69c', DK = '#46443e', H = 46;
    /** New pale sandstone set with the blackened blocks saved from the ruin. */
    const stone = (u: number, z: number, dim: number, seed: number): string | null => { const r = Math.floor(z / 3), k = Math.floor(u / 2.6 + (r % 2) * 0.5), n = h2(k * 31, r * 17, seed) >>> 5; return n % 17 === 0 ? shade('#6b6353', dim * 1.05) : n % 13 === 0 ? shade('#8a7d66', dim) : null; };
    const PC = ['#e3c98e', '#dfae84', '#e6dcc4', '#c3ccc8', '#d9b9a0'];
    still(ctx, (ctx) => {
      cobbles(ctx, gx, gy, 0, 0, 128, 84, '#ada28e', 1.4);
      [[0, 0], [13, 1], [26, 2], [92, 3], [105, 0], [117, 4]].forEach(([i, k]) => townHouse(ctx, gx, gy, i, 0, k === 4 ? 11 : 12.4, 13, 33 + (h2(i, 2) % 7), PC[k], { rh: 11, roof: '#a5604a', shop: '#4a4640', storey: 9 }));
      townHouse(ctx, gx, gy, 0, 15, 12, 16, 34, PC[2], { rh: 10, roof: '#a5604a', shop: '#4a4640' });
      const I0 = 40, J0 = 16, S = 44, CI = 62, CJ = 38, CH = 9;
      shadow(ctx, gx, gy, I0, J0, S, S, 80);
      const stair = (i: number, j: number) => {
        // corner stair towers with their open belfries
        drum3(ctx, gx, gy, i, j, H - 4, 3.7, 24, SS, (az, z) => { const x = Math.abs(((az * 6) % 1) - 0.5); return z > 21.6 ? shade(SS, 1.08) : x < 0.2 && z > 5 && z < 17 + (0.2 - x) * 12 ? DK : x > 0.4 ? shade(SS, 1.08) : stone(az * 26, z, 0.9, 501); });
        drum3(ctx, gx, gy, i, j, H + 20, 3.2, 8, SS, pierced(6, 1.5, 6.5, SS, DK)); dome3(ctx, gx, gy, i, j, H + 28, 3.5, 8, shade(SS, 0.96), { ribs: 6 }); drum3(ctx, gx, gy, i, j, H + 35, 1.3, 6, SS, pierced(4, 1, 5, SS, DK)); const q = P(gx, gy, i, j, H + 41); cone(ctx, q.x, q.y, 2.4, 7, SS); px(ctx, q.x - 0.25, q.y - 10, 0.5, 4, '#c79a3c');
      };
      stair(I0 + 4, J0 + 4);
      // square body with cut corners: giant pilasters, tall round windows, pedimented centre bays
      const wall = (o: number, len: number, dim: number, centre: boolean) => (u: number, z: number) => {
        const v = u - o, x = Math.abs(v - len / 2);
        if (z > H - 5) return z > H - 1.4 ? shade(SS, dim * 1.14) : z > H - 3.4 ? shade(SS, dim * (Math.floor(u * 1.8) % 2 ? 0.72 : 1.04)) : shade(SS, dim * 0.96);
        if (z < 3) return shade(SS, dim * 0.78);
        if (centre) {
          if (x < 2.6 && z < 13 + 2.6 * Math.sqrt(Math.max(0, 1 - (x / 2.6) ** 2)) * 1.8) return x < 0.2 ? '#7a5a3c' : z < 11 ? '#5a4230' : DK;
          if (x < 4.4 && z > 17 && z < 21 - x * 0.7) return shade(SS, dim * 1.12);
          const t = x < 3 ? x : Math.abs(x - 8.4), w = x < 3 ? 2.2 : 1.5, z0 = x < 3 ? 23 : 8;
          if (t < w && z > z0 && z < 32 + w * 2 * Math.sqrt(Math.max(0, 1 - (t / w) ** 2))) return t % 1.1 < 0.2 || z % 4 < 0.4 ? '#cfc6b2' : '#4a5660';
          if (t < w + 0.7 && z > z0 - 1 && z < 33.6 + w * 2 * Math.sqrt(Math.max(0, 1 - (t / (w + 0.7)) ** 2))) return shade(SS, dim * 1.12);
          for (const p0 of [5.4, 11.6]) if (Math.abs(x - p0) < 0.8) return z > H - 9 ? shade(SS, dim * 1.16) : shade(SS, dim * (v > len / 2 === x > p0 ? 0.92 : 1.12));
        } else { if (x < 1.6 && ((z > 6 && z < 14) || (z > 20 && z < 34))) return x < 0.18 || z % 4 < 0.4 ? '#cfc6b2' : '#4a5660'; if (x > len / 2 - 1.1) return shade(SS, dim * 1.1); }
        return stone(u, z, dim, 500) ?? (z % 3 < 0.4 ? shade(SS, dim * 0.86) : shade(SS, dim));
      };
      const top: [number, number][] = ([[I0 + CH, J0], [I0 + S - CH, J0], [I0 + S, J0 + CH], [I0 + S, J0 + S - CH], [I0 + S - CH, J0 + S], [I0 + CH, J0 + S], [I0, J0 + S - CH], [I0, J0 + CH]] as const).map(([i, j]) => { const q = P(gx, gy, i, j, H); return [q.x, q.y]; });
      wallSeg(ctx, gx, gy, I0 + S - CH, J0, I0 + S, J0 + CH, 0, H, wall(0, CH * 1.414, 1.02, false));
      wallSeg(ctx, gx, gy, I0, J0 + S - CH, I0 + CH, J0 + S, 0, H, wall(0, CH * 1.414, 0.72, false));
      wallSeg(ctx, gx, gy, I0 + CH, J0 + S, I0 + S - CH, J0 + S, 0, H, wall(0, S - 2 * CH, 0.8, true));
      wallSeg(ctx, gx, gy, I0 + S, J0 + S - CH, I0 + S, J0 + CH, 0, H, wall(0, S - 2 * CH, 1.02, true));
      wallSeg(ctx, gx, gy, I0 + S - CH, J0 + S, I0 + S, J0 + S - CH, 0, H, wall(0, CH * 1.414, 0.92, false));
      poly(ctx, top, shade(SS, 0.98));
      for (let k = 0; k < 8; k++) { const a = top[k], b = top[(k + 1) % 8]; line(ctx, a[0], a[1], b[0], b[1], shade(SS, 1.14), 1); }
      stair(I0 + S - 4, J0 + 4); stair(I0 + 4, J0 + S - 4);
      // the "Stone Bell": skirt roof, drum with dormers, swelling dome, lantern
      bell(ctx, gx, gy, CI, CJ, H, 10, (t) => 52 - 10 * Math.pow(t, 0.6), (t, az) => stone(az * 150, t * 14, 0.98, 502) ?? (Math.floor(t * 8) % 2 ? shade(SS, 0.94) : SS));
      drum3(ctx, gx, gy, CI, CJ, H + 9, 14.4, 9, SS, (az, z) => { const x = Math.abs(((az * 16) % 1) - 0.5); return z > 7.6 || z < 1 ? shade(SS, 1.1) : x < 0.2 && z > 2 && z < 6.6 ? DK : stone(az * 100, z, 0.95, 503); });
      bell(ctx, gx, gy, CI, CJ, H + 18, 64, (t) => { const k = t < 0.12 ? 39.5 - 4 * (t / 0.12) : 35.5 * Math.pow(Math.max(0, Math.cos(((t - 0.12) / 0.88) * 1.33)), 0.72); return Math.max(9, k); }, (t, az) => {
        const z = t * 64, x = Math.abs((((az * 8) % 1) + 1) % 1 - 0.5);
        if (x > 0.455) return shade(SS, 1.08);
        if (z > 12 && z < 19 && x < 0.075) return z > 18 || x > 0.058 ? shade(SS, 1.14) : DK;
        if (z > 31 && z < 35.6 && x < 0.07) return x > 0.05 ? shade(SS, 1.14) : DK;
        if (z > 45 && z < 48 && x < 0.07) return DK;
        return stone(az * 88, z, 1, 504) ?? (z % 3 < 0.5 ? shade(SS, 0.88) : SS);
      });
      const L0 = H + 80;
      drum3(ctx, gx, gy, CI, CJ, L0, 4, 3, shade(SS, 1.04)); drum3(ctx, gx, gy, CI, CJ, L0 + 3, 2.9, 15, SS, pierced(8, 2, 12.5, SS, DK)); drum3(ctx, gx, gy, CI, CJ, L0 + 17, 3.5, 2, shade(SS, 1.08));
      dome3(ctx, gx, gy, CI, CJ, L0 + 19, 3.1, 8, shade(SS, 0.94), { ribs: 8 });
      const g = P(gx, gy, CI, CJ, L0 + 27); ell(ctx, g.x, g.y - 1.5, 1.8, 1.8, '#c79a3c'); px(ctx, g.x - 0.5, g.y - 13, 1, 11, '#d6aa48'); px(ctx, g.x - 3, g.y - 10, 6, 1, '#d6aa48'); px(ctx, g.x - 2, g.y - 7.5, 4, 0.75, '#d6aa48');
      stair(I0 + S - 4, J0 + S - 4);
      // Martin Luther in bronze on the Neumarkt
      B(ctx, gx, gy, 98, 62, 0, 9, 9, 1.5, st('#b3a890', 'none')); B(ctx, gx, gy, 100, 64, 1.5, 5, 5, 11, st('#a89c86'));
      const l = P(gx, gy, 102.5, 66.5, 12.5), BZ = '#4c5548'; poly(ctx, [[l.x - 4, l.y], [l.x + 4, l.y], [l.x + 2, l.y - 14], [l.x - 2, l.y - 14]], BZ); px(ctx, l.x + 0.75, l.y - 14, 1, 14, shade(BZ, 1.4)); line(ctx, l.x - 1, l.y - 12, l.x - 2, l.y, shade(BZ, 0.66), 0.75); ell(ctx, l.x, l.y - 16, 1.8, 2, shade(BZ, 1.25)); px(ctx, l.x - 2, l.y - 18.5, 4, 1.25, shade(BZ, 0.7)); px(ctx, l.x + 1.5, l.y - 11, 3, 3.5, shade(BZ, 1.15));
      for (const i of [10, 34, 118]) { const q = P(gx, gy, i, 72); lamp(ctx, q.x, q.y, 20); }
      for (let k = 0; k < 6; k++) { const q = P(gx, gy, 6 + (k % 3) * 9, 44 + Math.floor(k / 3) * 8); umbrella(ctx, q.x, q.y, k % 2 ? '#e6dfcc' : '#7a4038', 7); }
    });
    crowd(ctx, gx, gy, 6, 62, 116, 20, 32, 6, 0, f);
    crowd(ctx, gx, gy, 90, 18, 32, 40, 14, 16, 0, f);
  }, 2, 2);
}

// ---------------------------------------------------------------- Bastei Bridge

function paddleSteamer(ctx: C2, x: number, y: number, f: number) {
  hull(ctx, x, y, 17, 2.8, 3.4, '#eceeea', '#c9ad82', '#a8443a');
  const W = { top: '#e4e4da', left: '#d3d6d2', right: '#f2f2ec', edge: false, mat: 'none' as const };
  B(ctx, x, y, -13, -2.2, 3.4, 23, 4.4, 4.4, W); windowsY(ctx, x, y, -12.4, 9.6, 2.2, 4, 7.6, '#46545e', 1.7, 9, undefined, 1, 2.4);
  B(ctx, x, y, -13.6, -2.5, 7.8, 24.4, 5, 0.6, W);
  for (let u = -13; u <= 10; u += 2.3) { const q = P(x, y, u, 2.5, 8.4); px(ctx, q.x, q.y - 5, 0.5, 5, '#e9e9e2'); }
  for (let k = 0; k < 9; k++) { const q = P(x, y, -12 + k * 2.4, k % 2 ? 1 : -1, 8.4); person(ctx, q.x, q.y + 1.5, pick(CLOTH, k), pick(SKIN, k)); }
  B(ctx, x, y, -11, -2.4, 13.4, 17, 4.8, 0.6, { top: '#efe9d8', left: '#c9c0a8', right: '#ddd5c0', edge: false });
  const s = P(x, y, 2, 0, 9); px(ctx, s.x - 1.5, s.y - 17, 3.5, 17, '#26292c'); px(ctx, s.x + 0.75, s.y - 17, 0.75, 17, '#5a6064'); px(ctx, s.x - 1.5, s.y - 13, 3.5, 2.5, '#a8443a');
  for (let k = 0; k < 6; k++) ell(ctx, s.x - 2 - k * 3 - f, s.y - 19 - k * 1.6, 2 + k * 0.7, 1.3 + k * 0.35, 'rgba(220,222,220,0.35)');
  const p = P(x, y, 0, 2.9, 3); ell(ctx, p.x, p.y, 6, 6, '#a8443a'); ell(ctx, p.x, p.y, 4.6, 4.6, '#f0ece0'); for (let k = 0; k < 7; k++) { const a = Math.PI * (1 + k / 6) + f * 0.2; line(ctx, p.x, p.y, p.x + Math.cos(a) * 4.6, p.y + Math.sin(a) * 4.6, '#a8443a', 0.5); }
  for (let k = 0; k < 9; k++) px(ctx, p.x - 6 + (h2(k, f) % 12), p.y + 3 + (k % 3), 2, 0.75, '#f4fafa');
}
function bastei(_p: Params): LandmarkSprite {
  // two sandstone massifs, the bridge striding between them past a free-standing needle
  const TOP: [number, number, number, number][] = [[7, 18, 9, 150], [20, 13, 8, 136], [17, 26, 7, 126], [108, 15, 9, 146], [121, 20, 8, 132], [111, 27, 7, 124], [64, 9, 8.5, 168], [44, 6, 7, 138], [85, 6, 7.4, 146], [30, 4, 7, 152], [99, 4, 7, 128], [4, 5, 8, 128]];
  const nd = needles([...TOP, [4, 38, 6, 82], [25, 38, 5, 66], [124, 38, 6, 78], [100, 38, 5, 60], [62, 36, 4.6, 66]], 510);
  return prop(128, 84, (ctx, gx, gy, f) => {
    const SN = '#c2aa80', BZ = 104, I0 = 22, I1 = 107;
    const hf = (i: number, j: number) => { const g = Math.max(0, (58 - j) * 0.95) * clamp((60 - j) / 5) + 5 * vn(i * 0.12, j * 0.12, 511) * clamp((58 - j) / 6); const n = nd(i, j); return Math.max(g, n ? n * (0.985 + 0.03 * vn(i, j, 512)) - 3 * (Math.floor(n / 11) % 2) : 0); };
    water(ctx, gx, gy, 0, 58, 128, 26, f, '#55787a');
    still(ctx, (ctx) => {
      terrain(ctx, gx, gy, 0, 0, 128, 60, hf, (i, j, h) => (h < 0.5 ? '' : h > 64 ? (patch(i, j, 0.7) ? '#7f8a50' : '#b3a078') : patch(i, j, 0.5) ? '#54713c' : '#648048'), { rock: (i, j, z) => (vn((i + j) * 0.3, z * 0.02, 513) > 0.66 ? '#8f836c' : vn((i - j) * 0.2, z * 0.03, 514) > 0.68 ? '#d6b27c' : SN), strata: 9, rough: 4, steep: 1.3 });
      // pines rooted on the summits and thick on the lower slope
      const T: [number, number, number][] = [];
      for (const [i, j, r] of TOP) for (const [u, v] of [[-0.3, -0.2], [0.3, 0.05], [0, -0.45]]) T.push([i + u * r, j + v * r, 9]);
      for (let k = 0; k < 130; k++) { const i = (k * 37) % 127, j = 25 + ((k * 17) % 32); if (nd(i, j) > 10 || nd(i + 2, j + 2) > 20) continue; T.push([i, j, 13 + (k % 4) * 2]); }
      T.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
      const plant = (list: typeof T) => { for (const [i, j, h] of list) { const q = P(gx, gy, i, j, hf(i, j)); (h < 10 || h2(R(i * 7), R(j)) % 4 ? pine(ctx, q.x, q.y, h, '#38583a') : tree(ctx, q.x, q.y, h * 0.42, '#5d7c40')); } };
      plant(T.filter((q) => q[1] < 21));
      // seven tooled arches on tall piers rooted in the wooded gorge
      const BR = '#bfa67c', W = (I1 - I0) / 7;
      B(ctx, gx, gy, I0, 20, BZ, I1 - I0, 5, 2, st(BR));
      const foot = new Map<number, number>();
      const ground = (u: number) => { let v = foot.get(u); if (v === undefined) foot.set(u, (v = hf(u, 25.5) - 1)); return v; };
      for (let k = 1; k < 7; k++) wallX(ctx, gx, gy, I0 + k * W + 1.3, 20, 25, 30, BZ, (u, z) => (z > ground(I0 + k * W) ? shade(BR, z % 3 < 0.5 ? 0.86 : 1.04 - (u < 21 ? 0.1 : 0)) : null));
      wallY(ctx, gx, gy, 25, I0, I1, 20, BZ + 2, (u, z) => {
        const t = ((u - I0) % W) - W / 2, x = Math.abs(t), hw = W / 2 - 1.3, sp = BZ - 10, a = sp + 7 * Math.sqrt(Math.max(0, 1 - (x / hw) ** 2));
        if (z < ground(u) || (x < hw && z < a)) return null;
        if (x < hw + 0.2 && z < a + 1.8 && z > sp - 1) return shade(BR, Math.floor(Math.atan2(z - sp, t * 2) * 7) % 2 ? 0.96 : 0.84);
        if (z > BZ) return shade(BR, 1);
        const row = Math.floor(z / 3), v = (u + row * 1.2) / 2.6;
        return z % 3 < 0.5 || v % 1 < 0.09 ? shade(BR, 0.66) : shade(BR, h2(Math.floor(v) * 7, row, 515) % 4 ? 0.82 : 0.73);
      });
      wallY(ctx, gx, gy, 25, I0, I1, BZ + 2, BZ + 6, (u, z) => (z > BZ + 5.2 ? shade(BR, 1) : u % 1.6 < 0.6 ? shade(BR, 0.86) : null));
      plant(T.filter((q) => q[1] >= 21));
    });
    for (let k = 0; k < 16; k++) { const i = I0 + 3 + k * 5 + (k % 2 ? f * 0.6 : 0); const q = P(gx, gy, i, 22.6, BZ + 2); person(ctx, q.x, q.y, pick(CLOTH, k), pick(SKIN, k)); }
    // two climbers roped on the end tower
    { const at = (z: number) => P(gx, gy, 116, faceJ(hf, 116, z, 32) + 0.4, z); const a = at(112), b = at(56); line(ctx, a.x, a.y, b.x, b.y, '#d9683c', 0.5); for (const z of [98, 76]) { const q = at(z + f); person(ctx, q.x + 0.5, q.y, z > 90 ? '#d9a83a' : '#3f78a8', SKIN[1]); } }
    const sq = P(gx, gy, 62 - f * 1.5, 70);
    paddleSteamer(ctx, sq.x, sq.y, f);
  }, 2, 2);
}

// ---------------------------------------------------------------- Burg Eltz

function eltz(_p: Params): LandmarkSprite {
  const cj = (i: number) => 71 + 4 * Math.sin(i / 14);
  return prop(128, 84, (ctx, gx, gy, f) => {
    ridge(ctx, gx, gy, 24, 448, (x) => Math.max(swell(x, 110, 130, 128), swell(x, 370, 140, 136), 74) + 8 * Math.sin(x / 17), '#4a6b3c', { haze: 0.16, seed: 3, rock: '#4f6a42' });
    const hf = (i: number, j: number) => { const d = Math.hypot((i - 63) / 34, (j - 38) / 27) + (vn(i * 0.13, j * 0.13, 520) - 0.5) * 0.26; const spur = 27 * clamp((1 - d) * 3.2); const back = Math.max(0, (16 - j) * 1.6) + Math.max(0, (18 - i) * 0.9); return Math.max(spur, back + 2.5 * vn(i * 0.1, j * 0.1, 521)) * clamp((Math.abs(j - cj(i)) - 3) / 3) * (j > cj(i) ? 0.5 : 1); };
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#5f7f42');
      terrain(ctx, gx, gy, 0, 0, 128, 84, hf, (i, j, h) => (h > 24 ? '#a89c84' : patch(i, j, 0.5) ? '#54753c' : '#688848'), { rock: '#857a68', strata: 5, rough: 4 });
    });
    water(ctx, gx, gy, 0, 60, 128, 24, f, '#557f7c', 0, (u, v) => Math.abs(v - cj(u)) < 2.8);
    still(ctx, (ctx) => {
      const items: { d: number; go: () => void }[] = [];
      for (let k = 0; k < 110; k++) { const i = (k * 41) % 127, j = (k * 29) % 83; const d = Math.hypot((i - 63) / 36, (j - 38) / 28); if (d < 1.02 || Math.abs(j - cj(i)) < 4.4 || (j > 51 && j < 62 && i < 42)) continue; items.push({ d: i + j, go: () => { const q = P(gx, gy, i, j, hf(i, j)); k % 3 ? tree(ctx, q.x, q.y, 6 + (k % 4), pick(['#48703a', '#5d8242', '#6f8c44', '#3f6638'], k)) : pine(ctx, q.x, q.y, 18 + (k % 4), '#35573a'); } }); }
      const W = '#d9c8a4', PLS = '#ece2cc', WD = '#7a3c2e', DK = '#3a332b', SL = '#535c66', Z = 26;
      /** Eltz tower house: rubble walls, small windows, a timbered top storey, needle roof and corner turrets. */
      const keep = (i: number, j: number, a: number, b: number, h: number, rh: number, turrets: boolean, tim = true) => {
        B(ctx, gx, gy, i, j, Z, a, b, h, st(W));
        windowsY(ctx, gx, gy, i + 1.6, i + a - 1, j + b, Z + 8, Z + h - 2, DK, 3.4, 11, undefined, 1.1, 4.4); windowsX(ctx, gx, gy, i + a, j + 1.6, j + b - 1, Z + 8, Z + h - 2, DK, 3.4, 11, undefined, 1.1, 4.4);
        for (let z = Z + 2; z < Z + h; z += 3.6) for (const [u, v] of [[0, b], [a - 1, b]]) faceY(ctx, gx, gy, i + u, j + v, z, 1, 1.8, '#a88a6a');
        const zt = Z + h, th = tim ? 13 : 0;
        if (tim) { B(ctx, gx, gy, i - 0.7, j - 0.7, zt, a + 1.4, b + 1.4, th, st(PLS, 'plaster')); wallY(ctx, gx, gy, j + b + 0.7, i - 0.7, i + a + 0.7, zt, zt + th, (u, z) => framing(zt, 6.5, PLS, WD, 0.82)(u - i + 0.7, z)); wallX(ctx, gx, gy, i + a + 0.7, j - 0.7, j + b + 0.7, zt, zt + th, (u, z) => framing(zt, 6.5, PLS, WD, 1.02)(u - j + 0.7, z)); }
        const o = tim ? 1.2 : 0.4; hip(ctx, gx, gy, i - o, j - o, zt + th, a + 2 * o, b + 2 * o, rh, SL);
        { const q = P(gx, gy, i + a / 2 + (a > b ? (a - b) / 2 : 0), j + b / 2 + (b > a ? (b - a) / 2 : 0), zt + th + rh); px(ctx, q.x - 0.25, q.y - 5, 0.5, 6, '#4a4f52'); ell(ctx, q.x, q.y - 3, 0.9, 0.9, '#c79a3c'); }
        for (const u of [a * 0.25, a * 0.65]) { B(ctx, gx, gy, i + u, j + b - 1.4, zt + th + 1, 1.8, 2, 4, st(PLS, 'none')); faceY(ctx, gx, gy, i + u + 0.5, j + b + 0.6, zt + th + 2, 0.9, 2.2, DK); hip(ctx, gx, gy, i + u - 0.3, j + b - 1.8, zt + th + 5, 2.4, 2.8, 3.4, SL); }
        if (turrets) for (const [u, v] of [[0, b], [a, b], [a, 0]]) { const q = P(gx, gy, i + u, j + v, zt - 3); cone(ctx, q.x, q.y, 3.2, -5, shade(W, 0.66)); cyl(ctx, q.x, q.y, 3.2, th + 8, PLS, undefined, 'none'); for (const y of [4, 11]) { px(ctx, q.x - 0.5, q.y - y - 1, 1.25, 3, DK); } px(ctx, q.x - 3, q.y - 9, 6, 0.75, WD); px(ctx, q.x - 3, q.y - 1, 6, 0.75, WD); cone(ctx, q.x, q.y - th - 8, 4, 13, SL); px(ctx, q.x - 0.25, q.y - th - 24, 0.5, 4, '#4a4f52'); }
      };
      ([[42, 20, 13, 13, 50, 22, true, true], [58, 16, 13, 14, 78, 24, true, false], [74, 22, 12, 13, 62, 22, true, true], [36, 36, 13, 12, 38, 18, false, true], [52, 34, 13, 13, 60, 24, true, true], [70, 38, 13, 12, 46, 20, true, true], [58, 50, 12, 8, 24, 13, false, true], [46, 50, 9, 7, 15, 10, false, false], [84, 38, 7, 12, 22, 10, false, false]] as const).forEach((q) => items.push({ d: q[0] + q[1] + (q[2] + q[3]) / 2, go: () => keep(q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]) }));
      // low ward wall and the gatehouse at the head of the bridge
      items.push({ d: 106, go: () => { B(ctx, gx, gy, 42, 59, Z - 8, 36, 1.6, 16, st(W)); battlements(ctx, gx, gy, 42, 59, 36, 1.6, Z + 8, W, 2.6, 2.4); B(ctx, gx, gy, 38, 53, 4, 6, 7, 34, st(W)); wallY(ctx, gx, gy, 60, 38, 44, 4, 38, (u, z) => (inArch(u, z, 41, 1.8, 16, 22) ? DK : null)); hip(ctx, gx, gy, 37.6, 52.6, 38, 6.8, 7.8, 9, SL); } });
      items.push({ d: 86, go: () => {
        const BR = '#a39680', z = (u: number) => 7 + (u / 40) * 9;
        for (let u = 0; u < 39; u += 0.5) B(ctx, gx, gy, u, 54, 0, 0.5, 4, z(u), { top: '#b5a78e', left: shade(BR, 0.8), right: shade(BR, 0.9), edge: false });
        wallY(ctx, gx, gy, 58, 0, 39, 0, 20, (u, y) => { const t = ((u - 2) % 9) - 4.5, x = Math.abs(t), top = z(u); if (y > top + 3.4) return null; if (y > top) return y > top + 2.6 ? shade(BR, 1.02) : shade(BR, 0.84); return u > 8 && x < 3 && y < top - 6 + 3.6 * Math.sqrt(1 - (x / 3) ** 2) ? '#3a4a34' : y % 2.6 < 0.4 || (u + Math.floor(y / 2.6) * 1.2) % 2.6 < 0.2 ? shade(BR, 0.66) : shade(BR, 0.8); });
      } });
      items.sort((a, b) => a.d - b.d);
      for (const it of items) it.go();
    });
    for (let k = 0; k < 7; k++) { const u = 4 + k * 5 + f * 0.6; const q = P(gx, gy, u, 56, 7 + (u / 40) * 9); person(ctx, q.x, q.y, pick(CLOTH, k), pick(SKIN, k)); }
    for (let k = 0; k < 14; k++) { const i = 8 + k * 9; const q = P(gx, gy, i, cj(i) + ((k + f) % 3) - 1); px(ctx, q.x - 3, q.y, 5, 0.5, '#d9eaea'); }
  }, 2, 2);
}

// ---------------------------------------------------------------- Triberg: the giant cuckoo clock

function cuckoo(_p: Params): LandmarkSprite {
  return prop(128, 84, (ctx, gx, gy, f) => {
    ridge(ctx, gx, gy, 24, 448, (x) => Math.max(swell(x, 130, 140, 150), swell(x, 360, 150, 138), 84) + 7 * Math.sin(x / 15), '#3d5f3c', { haze: 0.16, seed: 6, rock: '#46623f' });
    const ax = (j: number) => 17 + 2.5 * Math.sin(j / 5);
    const bed = (j: number) => 96 * Math.pow(clamp((46 - j) / 46), 0.9);
    const step = (j: number) => { const h = bed(j), k = Math.floor(h / 15); return k * 15 + Math.min(15, Math.max(0, (h - k * 15) * 4 - 42)); };
    const hf = (i: number, j: number) => { const d = Math.abs(i - ax(j)); const side = Math.max(0, d - 3) * 1.5; return Math.max(0, (step(j) + Math.min(13, side) + 5 * (vn(i * 0.2, j * 0.2, 530) - 0.5) * clamp(d / 5)) * clamp((44 - i) / 12) * clamp((56 - j) / 8)); };
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 84, '#72964c');
      terrain(ctx, gx, gy, 0, 0, 46, 58, hf, (i, j, h) => (h < 0.6 ? '' : patch(i, j, 0.5) ? '#4f7038' : '#64864a'), { rock: '#6f6a60', strata: 5, rough: 5 });
      for (let v = 60; v < 74; v += 0.5) for (let u = 0; u < 128; u += 0.5) { const q = P(gx, gy, u, v); if (Math.abs(v - 67) < 6 + vn(u * 0.2, 1, 531)) px(ctx, q.x - 0.5, q.y, 1.5, 0.5, h2(R(u * 2), R(v * 2)) % 6 ? '#bfae90' : '#ac9b7e'); }
    });
    // the Gutach falling over its granite steps
    for (let j = 0; j < 58; j += 0.25) { const h = hf(ax(j), j), h1 = hf(ax(j + 0.25), j + 0.25), drop = h - h1; for (let d = -2.4; d <= 2.4; d += 0.4) { const q = P(gx, gy, ax(j) + d, j, h); const n = h2(R(d * 5), R(j * 4), f); if (drop > 0.8) px(ctx, q.x - 0.5, q.y, 1, drop + 1, n % 4 ? '#f1f7f8' : '#bcd6de'); else px(ctx, q.x - 0.5, q.y - 0.5, 1.25, 0.75, n % 3 ? '#8fb6bf' : '#f1f7f8'); } if (drop > 0.8 && h2(R(j * 4), f) % 2) { const q = P(gx, gy, ax(j), j + 1, h1); ell(ctx, q.x, q.y - 1, 6, 3, 'rgba(240,248,250,0.28)'); } }
    water(ctx, gx, gy, 6, 50, 26, 9, f, '#5f8a8a', 0, (u, v) => Math.hypot((u - 18) / 11, (v - 54) / 3.8) < 1);
    const WD = '#7a4f34', CARVE = '#d9bd8c', I0 = 46, J0 = 24, A = 46, D = 32, H = 42, JF = J0 + D, RH = 44;
    still(ctx, (ctx) => {
      const T: [number, number, number][] = [];
      for (let k = 0; k < 40; k++) { const i = (k * 37) % 126, j = (k * 23) % 58; if (Math.abs(i - ax(j)) < 6 || (i > 38 && i < 100 && j > 14)) continue; T.push([i, j, 20 + (k % 5) * 2]); }
      T.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
      for (const [i, j, h] of T) { const q = P(gx, gy, i, j, hf(i, j)); pine(ctx, q.x, q.y, h, '#335238'); }
      // the clock house: log walls, shingled gable roof with deep eaves, scalloped barge boards
      shadow(ctx, gx, gy, I0, J0, A, D, 60);
      B(ctx, gx, gy, I0, J0, 0, A, D, 5, st('#a39a88')); B(ctx, gx, gy, I0, J0, 5, A, D, H - 5, st(WD, 'wood'));
      windowsX(ctx, gx, gy, I0 + A, J0 + 3, J0 + D - 2, 8, 38, '#e6cf96', 7, 16, '#4a6a48', 2.4, 8);
      for (let v = J0 + 2; v < J0 + D - 2; v += 7) for (const z of [7, 23]) { const q = P(gx, gy, I0 + A, v + 1.2, z); for (let k = 0; k < 7; k++) px(ctx, q.x + 1 - k, q.y - 1 + k * 0.5 - (k % 2), 1.5, 1.5, k % 2 ? '#c8453c' : '#5d8a48'); }
      roofY(ctx, gx, gy, I0 - 5, J0 - 2, H - 5, A + 10, D + 8, RH + 5, '#5f4634', shade(WD, 0.9));
      const C = I0 + A / 2, slope = (RH + 5) / (A / 2 + 5), eave = (x: number) => H - 5 + (A / 2 + 5 - x) * slope;
      wallY(ctx, gx, gy, JF, I0, I0 + A, 0, H + RH, (u, z) => {
        const x = Math.abs(u - C); if (z > eave(x) - 1) return null;
        if (z < 5) return null;
        if (x < 3.2 && z < 15) return x < 0.2 || x > 2.8 ? shade(CARVE, 0.8) : '#4a3222';
        for (const w of [10, 17.4]) if (Math.abs(x - w) < 2.6 && z > 9 && z < 19) return Math.abs(x - w) < 1.5 ? (Math.abs(x - w) < 0.16 || Math.abs(z - 14.6) < 0.3 ? shade(CARVE, 0.9) : '#e6cf96') : '#4a6a48';
        if (z > 5 && z < 9 && Math.abs(x - 13.7) < 7) return z > 7.6 ? pick(['#c8453c', '#d9799c', '#5d8a48', '#c8453c'], Math.floor(u * 2)) : shade(WD, 1.05);
        if (Math.abs(z - 21) < 0.9 || Math.abs(z - 23) < 0.4) return shade(CARVE, 0.78);
        return z % 3.4 < 0.6 ? shade(WD, 0.56) : shade(WD, 0.8 + 0.1 * vn(u * 0.3, z * 1.4, 532));
      });
      // carved oak-leaf frame and the dial
      const DZ = 47, DR = 15;
      wallY(ctx, gx, gy, JF + 0.4, C - 13, C + 13, DZ - 24, DZ + 24, (u, z) => {
        const x = (u - C) * 2, y = z - DZ, d = Math.hypot(x, y), a = Math.atan2(y, x);
        const leaf = 19.4 + 2.6 * Math.sin(a * 9) + 1.2 * Math.sin(a * 23);
        if (d > leaf) return null;
        if (d > DR + 1.4) return Math.abs(Math.sin(a * 4.5)) < 0.12 ? '#3a2a1c' : shade('#5f7a3e', 0.72 + 0.5 * vn(a * 9, d * 0.8, 533));
        if (d > DR) return '#4a3222';
        if (d > DR - 1) return '#d6b45c';
        const n = (a / 6.283) * 12, k = Math.abs(n - Math.round(n));
        if (d > 9.6 && d < 13 && k < (Math.round(n + 12) % 3 === 0 ? 0.13 : 0.08)) return '#3a2f26';
        return d < 5.4 ? (d < 1.6 ? '#c79a3c' : Math.sin(a * 8) > 0.2 ? '#c9a878' : '#dcc396') : '#efe6cc';
      });
      for (const [a, l, w] of [[1.05, 8, 1.5], [2.3, 11.5, 1]] as const) { const o = P(gx, gy, C, JF + 0.6, DZ), e = P(gx, gy, C + (Math.cos(a) * l) / 2, JF + 0.6, DZ + Math.sin(a) * l); line(ctx, o.x, o.y, e.x, e.y, '#33271d', w); }
      // barge boards, carved bird at the ridge
      for (let u = -(A / 2 + 5); u <= A / 2 + 5; u += 0.25) { const x = Math.abs(u), q = P(gx, gy, C + u, J0 + D + 6, eave(x)); px(ctx, q.x - 0.25, q.y - 1.5, 0.75, 3, shade(CARVE, u < 0 ? 0.86 : 1)); if (Math.floor(x * 1.4) % 2) px(ctx, q.x - 0.25, q.y + 1.5, 0.75, 2, shade(CARVE, 0.78)); }
      { const q = P(gx, gy, C, J0 + D + 6, eave(0)); poly(ctx, [[q.x - 9, q.y - 3], [q.x - 2, q.y - 7], [q.x, q.y - 2]], '#6a4a30'); poly(ctx, [[q.x + 9, q.y - 1], [q.x + 2, q.y - 7], [q.x, q.y - 2]], '#8a6440'); ell(ctx, q.x, q.y - 6, 2.6, 4, '#7a5636'); ell(ctx, q.x + 0.5, q.y - 11, 1.9, 2, '#8a6440'); px(ctx, q.x + 2, q.y - 11, 2, 1, '#d9a83a'); px(ctx, q.x + 0.75, q.y - 11.5, 0.75, 0.75, '#1d1a16'); }
      chimney(ctx, gx, gy, I0 + A - 9, J0 + 8, H + 16, 12, '#a08a72');
      signY(ctx, gx, gy, C - 12, JF + 0.4, 15.6, 24, 5, '#5a3a26', 'KUCKUCKSUHR', '#e9d6a8');
    });
    // the cuckoo at its little door, swinging pendulum, pine-cone weights
    const C = I0 + A / 2, d = P(gx, gy, C, JF + 0.6, 69);
    poly(ctx, [[d.x - 5, d.y - 1], [d.x + 5, d.y + 4], [d.x + 5, d.y - 6], [d.x, d.y - 12], [d.x - 5, d.y - 11]], '#8a6440'); poly(ctx, [[d.x - 3.5, d.y - 1], [d.x + 3.5, d.y + 2.5], [d.x + 3.5, d.y - 5.5], [d.x - 3.5, d.y - 9]], '#241a12');
    if (f % 2) { ell(ctx, d.x + 1, d.y - 2.5, 4, 2.6, '#8f8a84'); ell(ctx, d.x + 2, d.y - 1.6, 2.6, 1.4, '#e6e0d2'); ell(ctx, d.x + 5, d.y - 4.5, 2.1, 2, '#7d7872'); px(ctx, d.x + 7, d.y - 4.5, 2.5, 1, '#d9a83a'); px(ctx, d.x + 5.5, d.y - 5.25, 0.75, 0.75, '#1d1a16'); line(ctx, d.x - 3, d.y - 2, d.x - 5, d.y - 4, '#6a655f', 1.25); }
    else { poly(ctx, [[d.x - 3.5, d.y - 1], [d.x, d.y + 0.7], [d.x, d.y - 7.2], [d.x - 3.5, d.y - 9]], '#a87c50'); poly(ctx, [[d.x, d.y + 0.7], [d.x + 3.5, d.y + 2.5], [d.x + 3.5, d.y - 5.5], [d.x, d.y - 7.2]], '#b98a5a'); }
    const o = P(gx, gy, C, JF + 1.4, 31), sw = f % 2 ? 6 : -6;
    line(ctx, o.x, o.y, o.x + sw, o.y + 20, '#b08d3c', 1); ell(ctx, o.x + sw, o.y + 22, 4.2, 4.2, '#8f6a28'); ell(ctx, o.x + sw, o.y + 22, 3.4, 3.4, '#d9b04c'); ell(ctx, o.x + sw + 1, o.y + 21, 1.4, 1.4, '#f6e2a0');
    for (const [u, y] of [[-6, 24 + f * 1.5], [6, 27 - f * 1.5]]) { const q = P(gx, gy, C + u, JF + 1.4, 31); for (let k = 0; k < y - 5; k += 1.5) px(ctx, q.x, q.y + k, 0.75, 1, '#8a7a4c'); lathe(ctx, q.x, q.y + y + 7, 12, (t) => 2.9 * Math.pow(Math.sin(Math.PI * clamp(t * 0.86 + 0.1)), 0.7), (t, az) => ((Math.floor(t * 9) + Math.floor(az * 7 + (Math.floor(t * 9) % 2) * 0.5)) % 2 ? '#8a5f36' : '#6a4526')); }
    crowd(ctx, gx, gy, 34, 62, 74, 11, 22, 4, 0, f);
    { const q = P(gx, gy, 108, 66); bush(ctx, q.x, q.y, 5, '#5d8a48'); }
  }, 2, 1);
}

// ---------------------------------------------------------------- castles: Conwy, Nuremberg Kaiserburg

/** Medieval drum tower: rubble courses, arrow slits, battlements, optional watch turret. */
function roundTower(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, r: number, h: number, c: string, turret = false) {
  const crown = (ci: number, cj: number, cr: number, cz: number) => { const n = Math.round(cr * 5); for (let k = 0; k < n; k++) { const a = (k / n) * 6.283 - 2; const q = P(gx, gy, ci + Math.cos(a) * cr * 0.95, cj + Math.sin(a) * cr * 0.95, cz); if (k % 2) px(ctx, q.x - 1, q.y - 3, 2, 3.5, shade(c, 0.88 + 0.22 * Math.cos(a - 5.5))); } };
  drum3(ctx, gx, gy, i, j, z, r, h, c, (az, zz) => { const row = Math.floor(zz / 2.4), n = h2(Math.floor(az * r * 9 + (row % 2) * 0.5), row, 540); if (zz > h - 6 && zz < h - 5) return shade(c, 1.12); if (Math.abs(((az * 5 + Math.floor(zz / 14) * 0.31) % 1) - 0.5) < 0.05 && zz % 14 > 7 && zz % 14 < 11) return '#2d2a26'; return zz % 2.4 < 0.4 ? shade(c, 0.82) : n % 6 === 0 ? shade(c, 0.86) : n % 7 === 0 ? shade(c, 1.1) : vn(az * 20, zz * 0.1, 541) > 0.72 ? '#7f8464' : null; });
  { const q = P(gx, gy, i, j, z + h); ell(ctx, q.x, q.y, r * 2.4, r * 1.2, shade(c, 0.62)); }
  if (turret) { drum3(ctx, gx, gy, i - r * 0.35, j - r * 0.1, z + h, r * 0.42, 13, c, (_a, zz) => (zz % 2.4 < 0.4 ? shade(c, 0.82) : null)); crown(i - r * 0.35, j - r * 0.1, r * 0.42, z + h + 13); }
  crown(i, j, r, z + h);
}
function castleA(p: Params): LandmarkSprite {
  const s = Sv(p.style, 'conwy');
  return prop(128, 84, (ctx, gx, gy, f) => {
    if (s === 'nuremberg') {
      // the Kaiserburg along its sandstone ridge, timbered houses and the Christmas market below
      const SS = '#b58460', RT = '#a5503a', DK = '#3a2c22', Z = 42;
      const hf = (i: number, j: number) => { const e = 31 + 4 * (vn(i * 0.12, 1, 550) - 0.5) + 2 * (vn(i * 0.5, 2, 551) - 0.5) - j; return j < 25 ? Z : Math.max(0, Z * clamp(e / 7 + 0.1)) * (0.94 + 0.12 * vn(i * 0.4, j * 0.4, 552)); };
      still(ctx, (ctx) => {
        cobbles(ctx, gx, gy, 0, 30, 128, 54, '#9a8f80', 1.5);
        terrain(ctx, gx, gy, 0, 0, 128, 42, hf, (i, j, h) => (h < 0.8 ? '' : patch(i, j, 0.5) ? '#6f8a48' : '#8b9458'), { rock: '#b07c58', strata: 6, rough: 4 });
        for (let k = 0; k < 24; k++) { const i = (k * 31) % 126, j = 27 + (k % 4) * 2; const q = P(gx, gy, i, j, hf(i, j)); bush(ctx, q.x, q.y, 3 + (k % 3), k % 2 ? '#5f7d40' : '#748c4a'); }
        // Sinwell tower at the back, palas, chapel tower, half-timbered well house, curtain wall
        const hall = (i: number, j: number, a: number, b: number, h: number, rh: number) => { shadow(ctx, gx, gy, i, j, a, b, h * 0.5, Z); B(ctx, gx, gy, i, j, Z, a, b, h, st(SS)); windowsY(ctx, gx, gy, i + 2, i + a - 1, j + b, Z + 5, Z + h - 2, DK, 4, 10, undefined, 1.6, 5.6); windowsX(ctx, gx, gy, i + a, j + 2, j + b - 1, Z + 5, Z + h - 2, DK, 4, 10, undefined, 1.6, 5.6); cornice(ctx, gx, gy, i, j, a, b, Z + h - 1.5, SS, 1.5); hip(ctx, gx, gy, i - 0.6, j - 0.6, Z + h, a + 1.2, b + 1.2, rh, RT); for (let u = 4; u < a - 3; u += 7) { B(ctx, gx, gy, i + u, j + b - 2.6, Z + h + 1.6, 2, 2.4, 3.6, st('#ddcaa4', 'none')); faceY(ctx, gx, gy, i + u + 0.5, j + b - 0.2, Z + h + 2.4, 1, 2, DK); hip(ctx, gx, gy, i + u - 0.3, j + b - 3, Z + h + 5.2, 2.6, 3.2, 2.4, RT); } };
        const sq = (i: number, j: number, w: number, h: number, rh: number) => { B(ctx, gx, gy, i, j, Z, w, w, h, st(SS)); for (const y of [h * 0.35, h * 0.62]) { faceY(ctx, gx, gy, i + w / 2 - 0.5, j + w, Z + y, 1, 4, DK); faceX(ctx, gx, gy, i + w, j + w / 2 - 0.5, Z + y, 1, 4, DK); } archesY(ctx, gx, gy, i + 1, i + w - 0.3, j + w, Z + h - 10, 1.7, 7, 2.8, DK); archesX(ctx, gx, gy, i + w, j + 1, j + w - 0.3, Z + h - 10, 1.7, 7, 2.8, DK); cornice(ctx, gx, gy, i, j, w, w, Z + h - 1.5, SS, 1.5); hip(ctx, gx, gy, i - 0.6, j - 0.6, Z + h, w + 1.2, w + 1.2, rh, RT); };
        B(ctx, gx, gy, 2, 1, Z, 122, 2.4, 14, st(SS)); battlements(ctx, gx, gy, 2, 1, 122, 2.4, Z + 14, SS, 3, 2.6);
        sq(12, 5, 11, 52, 14);
        hall(26, 6, 34, 14, 30, 17);
        sq(61, 5, 9, 44, 16);
        { const i = 73, j = 8, a = 15, b = 12, PL = '#e6dac0'; B(ctx, gx, gy, i, j, Z, a, b, 22, st(PL, 'plaster')); wallY(ctx, gx, gy, j + b, i, i + a, Z, Z + 22, (u, z) => framing(Z, 7.4, PL, '#6a3f2e', 0.82)(u - i, z)); wallX(ctx, gx, gy, i + a, j, j + b, Z, Z + 22, (u, z) => framing(Z, 7.4, PL, '#6a3f2e', 1.02)(u - j, z)); hip(ctx, gx, gy, i - 0.8, j - 0.8, Z + 22, a + 1.6, b + 1.6, 13, RT); }
        roundTower(ctx, gx, gy, 102, 12, Z, 5.2, 60, SS);
        drum3(ctx, gx, gy, 102, 12, Z + 60, 4.4, 8, '#c9a07a', pierced(10, 2, 6, '#c9a07a', DK)); { const q = P(gx, gy, 102, 12, Z + 68); cone(ctx, q.x, q.y, 14, 9, RT); cyl(ctx, q.x, q.y - 8, 3, 6, '#c9a07a', undefined, 'none'); cone(ctx, q.x, q.y - 14, 4, 11, RT); px(ctx, q.x - 0.25, q.y - 30, 0.5, 6, '#4a4f52'); }
        hall(110, 10, 14, 13, 20, 11);
        B(ctx, gx, gy, 2, 23, Z - 6, 122, 2, 15, st(SS)); battlements(ctx, gx, gy, 2, 23, 122, 2, Z + 9, SS, 3, 2.6); for (let u = 8; u < 122; u += 9) faceY(ctx, gx, gy, u, 25, Z + 1, 0.6, 4, DK);
        const PL = ['#e9dfc6', '#e0c48e', '#d9ae92', '#e6d8b8', '#c9ccba'];
        for (let k = 0; k < 11; k++) timberHouse(ctx, gx, gy, k * 11.6, 44, 11.2, 11, 20 + (h2(k, 3) % 6), PL[(k * 3) % 5], pick([RT, '#96483a', '#ab5a40'], k), 14);
      });
      // Christkindlesmarkt: canvas-roofed booths, warm bulbs, the great fir
      for (let r = 0; r < 2; r++) for (let k = 0; k < 7; k++) {
        const i = 3 + k * 17.6 + r * 5, j = 62 + r * 11;
        if (r === 0 && k === 3) { const q = P(gx, gy, 62, 64); pine(ctx, q.x, q.y, 44, '#2f5438'); for (let m = 0; m < 44; m++) { const y = (h2(m, 1) % 38) + 3, w = (42 - y) * 0.26; px(ctx, q.x + ((h2(m, 2) % 200) / 100 - 1) * w, q.y - y - 2, 1, 1, (m + f) % 3 ? '#ffd97a' : pick(['#e05a4a', '#fff4cc'], m)); } px(ctx, q.x - 1, q.y - 48, 2, 4, '#ffd97a'); px(ctx, q.x - 2, q.y - 46.5, 4, 1, '#ffd97a'); continue; }
        still(ctx, (ctx) => {
          shadow(ctx, gx, gy, i, j, 11, 6, 9);
          B(ctx, gx, gy, i, j, 0, 11, 6, 9, st('#8a6040', 'wood')); faceY(ctx, gx, gy, i + 1, j + 6, 3.4, 9, 4.6, '#f0cf84'); faceY(ctx, gx, gy, i + 0.6, j + 6.2, 2.6, 9.8, 1, '#a87c50');
          for (let m = 0; m < 12; m++) { const q = P(gx, gy, i + 1.2 + m * 0.72, j + 6.1, 3.6); px(ctx, q.x, q.y - 1.5 - (h2(m, k) % 2), 1.25, 1.75, pick(['#b5443a', '#6a4028', '#e9dfc4', '#c79a3c', '#4f7a4c'], h2(m, k, r))); }
          roofX(ctx, gx, gy, i - 0.8, j - 0.8, 9, 12.6, 7.8, 5, '#d9d0ba', '#e6dcc4');
          for (let u = 0; u < 12.4; u += 2.4) { const a = P(gx, gy, i - 0.8 + u, j + 3.1, 14), b = P(gx, gy, i - 0.8 + u, j + 7, 9); poly(ctx, [[a.x, a.y], [a.x + 2.4, a.y + 1.2], [b.x + 2.4, b.y + 1.2], [b.x, b.y]], '#a8443a'); }
        });
        for (let m = 0; m < 12; m++) { const q = P(gx, gy, i - 0.4 + m, j + 7, 8.6); px(ctx, q.x, q.y + (m % 2) * 0.5, 1, 1, (m + f) % 3 ? '#ffdc84' : '#fff6d6'); }
      }
      crowd(ctx, gx, gy, 2, 69, 124, 4, 26, 6, 0, f);
      crowd(ctx, gx, gy, 2, 57, 124, 4, 16, 16, 0, f);
      crowd(ctx, gx, gy, 2, 80, 124, 3, 14, 26, 0, f);
      return;
    }
    // Conwy: eight drum towers on a rock by the estuary, Telford's bridge, the harbour, the Welsh flag
    const GS = '#98907f', Z = 11;
    ridge(ctx, gx, gy, 24, 448, (x) => Math.max(swell(x, 120, 150, 62), swell(x, 330, 170, 70), 20) + 5 * Math.sin(x / 15), '#74845a', { kind: 'grass', haze: 0.35, rock: '#87846f' });
    water(ctx, gx, gy, 0, 16, 128, 68, f, '#4a7484', 0, (u, v) => v > 44 || u > 96);
    const hf = (i: number, j: number) => { const e = Math.min(103 - i + 3 * (vn(j * 0.2, 1, 560) - 0.5), 51 + 4 * (vn(i * 0.13, 2, 561) - 0.5) - j); return e <= 0 ? 0 : Z * clamp(e / 4) * (0.94 + 0.1 * vn(i * 0.3, j * 0.3, 562)); };
    still(ctx, (ctx) => {
      lawn(ctx, gx, gy, 0, 0, 128, 24, '#7a9a50');
      terrain(ctx, gx, gy, 0, 0, 106, 56, hf, (i, j, h) => (h < 0.6 ? '' : h < 4 ? '#7d7460' : patch(i, j, 0.5) ? '#7f8f50' : '#6f9049'), { rock: '#7a7264', strata: 4, rough: 5 });
      // town wall running off to the left
      B(ctx, gx, gy, 0, 8, Z - 2, 18, 3, 20, st(GS)); battlements(ctx, gx, gy, 0, 8, 18, 3, Z + 18, GS, 3, 2.4); roundTower(ctx, gx, gy, 4, 9.5, Z - 2, 3.4, 26, GS);
      const TW: [number, number, boolean][] = [[22, 13, false], [47, 12, false], [71, 12, true], [95, 14, true], [22, 39, false], [47, 41, false], [71, 41, true], [95, 39, true]];
      shadow(ctx, gx, gy, 22, 13, 73, 27, 30, Z);
      const curtain = (i0: number, j0: number, i1: number, j1: number) => { const a = Math.max(1.8, i1 - i0), b = Math.max(1.8, j1 - j0); B(ctx, gx, gy, i0, j0, Z - 3, a, b, 31, st(GS)); battlements(ctx, gx, gy, i0, j0, a, b, Z + 28, GS, 3.4, 2.6); if (a > b) for (let u = i0 + 7; u < i1 - 5; u += 6) faceY(ctx, gx, gy, u, j0 + b, Z + 12, 0.6, 5, '#2d2a26'); else for (let v = j0 + 7; v < j1 - 5; v += 6) faceX(ctx, gx, gy, i0 + a, v, Z + 12, 0.6, 5, '#2d2a26'); };
      curtain(22, 12, 95, 13.8); curtain(21, 13, 22.8, 39);
      for (const t of TW.slice(0, 4)) roundTower(ctx, gx, gy, t[0], t[1], Z - 3, 5.4, 52, GS, t[2]);
      // wards: roofless great hall, the cross wall
      lawn(ctx, gx, gy, 24, 15, 69, 24, '#86a058', Z);
      B(ctx, gx, gy, 28, 31, Z, 34, 1.4, 14, st(GS)); archesY(ctx, gx, gy, 31, 60, 32.4, Z + 3, 2.4, 9, 6, '#4a453a'); B(ctx, gx, gy, 28, 31, Z, 1.4, 7, 19, st(GS));
      curtain(66, 14, 67.8, 40);
      curtain(94, 14, 95.8, 39); curtain(22, 39.4, 95, 41.2);
      for (const t of TW.slice(4)) roundTower(ctx, gx, gy, t[0], t[1], Z - 3, 5.4, 52, GS, t[2]);
      B(ctx, gx, gy, 0, 52, 0, 90, 4, 4, st('#a39a86')); for (let u = 4; u < 90; u += 8) { const q = P(gx, gy, u, 55.4, 4); px(ctx, q.x - 0.5, q.y - 2, 1.5, 2, '#33383c'); }
      // the smallest house in Britain and its neighbours on the quay
      for (const [i, c, h, w] of [[4, '#e6dfcc', 12, 6], [10.4, '#a8443a', 9, 3], [13.8, '#c9d0cc', 13, 6], [20.2, '#e0cfa4', 12, 6]] as const) { B(ctx, gx, gy, i, 46, 4, w, 5, h, st(c, 'plaster')); windowsY(ctx, gx, gy, i + 0.8, i + w - 0.3, 51, 5.4, 4 + h - 1, '#46525c', 2.4, 6, undefined, 1, 3.4); hip(ctx, gx, gy, i - 0.3, 45.7, 4 + h, w + 0.6, 5.6, 3.6, SLATE); }
      // Telford's suspension bridge between castellated towers
      const BT = '#a89e8a', DZ = 12;
      const gate = (i: number) => { for (const v of [22, 31.4]) { B(ctx, gx, gy, i, v, 0, 5, 4, 34, st(BT)); battlements(ctx, gx, gy, i - 0.3, v - 0.3, 5.6, 4.6, 34, BT, 2.6, 1.8); } B(ctx, gx, gy, i, 26, 25, 5, 5.4, 8, st(BT)); battlements(ctx, gx, gy, i, 26, 5, 5.4, 33, BT, 2.4, 1.8); };
      gate(98);
      B(ctx, gx, gy, 98, 26, DZ - 2, 30, 5.4, 2, st('#7a7468'));
      for (const j of [26, 31.4]) for (let i = 103; i <= 122; i += 0.25) { const t = (i - 112.5) / 9.5, z = DZ + 3 + 17 * t * t; const q = P(gx, gy, i, j, z); px(ctx, q.x - 0.5, q.y - 0.5, 1, 1, '#4a4a46'); if (R(i * 4) % 6 === 0) { const d = P(gx, gy, i, j, DZ); px(ctx, d.x, q.y, 0.5, d.y - q.y, '#5f5d56'); } }
      gate(122);
    });
    // red dragon on white and green
    const fq = P(gx, gy, 93, 14, Z + 64);
    px(ctx, fq.x, fq.y - 22, 0.75, 22, '#c3c9cb');
    for (let k = 0; k < 15; k += 0.5) { const o = Math.sin(k * 0.6 + f * 2) * 0.9; px(ctx, fq.x + 1 + k, fq.y - 22 + o, 0.5, 4.5, '#f1f0ea'); px(ctx, fq.x + 1 + k, fq.y - 17.5 + o, 0.5, 4.5, '#3f8f58'); if (k > 3 && k < 12) px(ctx, fq.x + 1 + k, fq.y - 19.5 + o - (k > 9 ? 1 : 0) - (k > 5 && k < 7 ? 1.25 : 0), 0.5, 3 + (Math.floor(k * 2) % 3 === 0 ? 1.25 : 0), '#b8343a'); }
    for (const [i, j, k] of [[14, 64, 1], [36, 72, 3], [58, 63, 4], [80, 73, 1], [108, 62, 2], [100, 78, 4]] as const) { const q = P(gx, gy, i, j); yacht(ctx, q.x, q.y + (f && i % 4 ? 0.5 : 0), 11, k); }
    for (const [i, j] of [[24, 60], [70, 66]] as const) { const q = P(gx, gy, i, j); boat(ctx, q.x, q.y, 11, i === 24 ? '#2f5f8a' : '#a8443a'); }
    crowd(ctx, gx, gy, 28, 52.6, 60, 2.6, 13, 8, 4, f);
  }, 2, 2);
}

// ---------------------------------------------------------------- registry

const DRAWERS: Record<string, (p: Params) => LandmarkSprite> = {
  byzChurchA: byzChurch, galataBridgeA: galataBridge, stationA: station, islandTownA: islandTown, lighthouseA: lighthouse,
  emirganA: emirgan, konakRowA: konakRow, midasA: midas,
  gorgeA: gorge, uchisarA: uchisar, gokMedreseA: gokMedrese, beehiveA: beehive, basaltWallA: basaltWall, seaCastleA: seaCastle,
  sinkholeA: sinkhole, chimaeraA: chimaera, templeRuinA: templeRuin, dalyanA: dalyan, saltLakeA: saltLake,
  museumA: museum, piccadillyA: piccadilly, radcliffeA: radcliffe, kingsChapelA: kingsChapel, eileanDonanA: eileanDonan, storrA: storr,
  libraryA: library, orsayA: orsay, operaA: opera, grandeArcheA: grandeArche, promenadeA: promenade, harbourA: harbour, mirrorA: mirror,
  cathedralA: cathedral, annecyA: annecy, chenonceauA: chenonceau, avignonA: avignon, pilatA: pilat, givernyA: giverny,
  blueGrottoA: blueGrotto, campoA: campo, towersTownA: towersTown, lakeVillaA: lakeVilla, buranoA: burano, galleriaA: galleria,
  santAngeloA: santAngelo, sanSiroA: sanSiro, plazaMayorA: plazaMayor, cuencaA: cuenca, montserratA: montserrat, pedreraA: pedrera,
  magicFountainA: magicFountain, craterLakesA: craterLakes, giethoornA: giethoorn, mannekenA: manneken, frauenkircheA: frauenkirche,
  basteiA: bastei, eltzA: eltz, cuckooA: cuckoo, castleA: castleA,
};

export function sprites4A(p: Params): LandmarkSprite | null {
  const a = String(p.arch);
  return Object.prototype.hasOwnProperty.call(DRAWERS, a) ? DRAWERS[a](p) : null;
}
