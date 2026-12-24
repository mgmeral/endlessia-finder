/**
 * Isometric props of the chapters, drawn with the scenery kit like the rest of the world.
 * Chapter 1, the Silent Observatory (05 §10): telescopes, tubes, books, the lectern, the coat rack,
 * the record case. Chapter 2, the Archive Below: the spiral stair, card catalogues, typewriter,
 * ledger, archive boxes and deposit boxes. Chapter 3, the Drowned Cistern: valves, pumps, the boiler
 * and its feed pipe, buckets, columns, the watchman's things. `p.lift` raises a prop onto a table (px).
 */
import type { IsoItem } from '../../shared/world/iso/types';
import { PAINTS } from '../assets/procedural/paints';
import { CHAPTER_004_PROPS } from './chapters/chapter004';
import { CHAPTER_005_PROPS } from './chapters/chapter005';
import { CHAPTER_006_PROPS } from './chapters/chapter006';
import { CHAPTER_007_PROPS } from './chapters/chapter007';
import { CHAPTER_008_PROPS } from './chapters/chapter008';
import { CHAPTER_009_PROPS } from './chapters/chapter009';
import { CHAPTER_010_PROPS } from './chapters/chapter010';
import { CHAPTER_011_PROPS } from './chapters/chapter011';
import { CHAPTER_012_PROPS } from './chapters/chapter012';
import { CHAPTER_013_PROPS } from './chapters/chapter013';
import { CHAPTER_014_PROPS } from './chapters/chapter014';
import { CHAPTER_015_PROPS } from './chapters/chapter015';
import { CHAPTER_016_PROPS } from './chapters/chapter016';
import { CHAPTER_017_PROPS } from './chapters/chapter017';
import { CHAPTER_018_PROPS } from './chapters/chapter018';
import { CHAPTER_019_PROPS } from './chapters/chapter019';
import { CHAPTER_020_PROPS } from './chapters/chapter020';
import { CHAPTER_021_PROPS } from './chapters/chapter021';
import { CHAPTER_022_PROPS } from './chapters/chapter022';
import { CHAPTER_023_PROPS } from './chapters/chapter023';
import { CHAPTER_024_PROPS } from './chapters/chapter024';
import { CHAPTER_025_PROPS } from './chapters/chapter025';
import { CHAPTER_026_PROPS } from './chapters/chapter026';
import { CHAPTER_027_PROPS } from './chapters/chapter027';
import { CHAPTER_028_PROPS } from './chapters/chapter028';
import { CHAPTER_029_PROPS } from './chapters/chapter029';
import { CHAPTER_030_PROPS } from './chapters/chapter030';
import { BRASS, HOLE, NAVY, STEEL, glint, lift, prop, type PropSet } from './chapters/kit';
import { faceLabel } from './furniture-kit';
import { h2, px, shade } from './raster';
import { ZS, grit, noise, wood, type Hit, type Kit, type KitSprite } from './scenery-kit';

const GLASS = '#a8d8ff';

// ---------------------------------------------------------------- chapter 1

/** The workshop telescope: tripod, navy tube, and an empty lens mount at the front. */
function telescopeBroken(): KitSprite {
  return prop(20, 12, (k) => {
    for (const [i, j] of [[3, 2], [15, 2], [9, 11]]) k.rod([i, j, 0], [9, 6, 16], 0.45, wood('#5d4037', 'z'));
    k.box(7.5, 4.5, 15, 3, 3, 3, '#3e2a1f', { soft: 0.3 });
    k.wheel('i', 9, 6, 21, 2, 16, (h) => (h.f === 0 ? (Math.hypot(h.u, h.v) < 1.3 ? HOLE : BRASS) : h.v > 13.4 && h.v < 15 ? BRASS : NAVY), { gloss: true });
    // the front part that was taken off lies under it
    k.wheel('i', 13, 9.5, 0.9, 0.9, 3, (h) => (h.f === 0 ? HOLE : BRASS));
  });
}

/** The observation room telescope: turned pier, a long tube raised to the sky, finder and eyepiece. */
function telescopeLarge(): KitSprite {
  return prop(24, 16, (k) => {
    k.box(8, 4, 0, 8, 8, 2, wood('#4e342e'), { soft: 0.3 });
    k.turn(12, 8, [[2, 1.6], [4, 1.1], [16, 0.9], [18, 1.5], [20, 1.5]], wood('#5d4037', 'z'));
    k.box(10.5, 6.5, 20, 3, 3, 3, '#3a3f46', { soft: 0.3 });
    k.rod([3, 8, 19], [21, 8, 46], 2.1, NAVY, 2.5, { gloss: true });
    for (const t of [0.12, 0.55, 0.97]) {
      const i = 3 + 18 * t;
      const z = 19 + 27 * t;
      k.rod([i - 0.35, 8, z - 0.5], [i + 0.35, 8, z + 0.5], 2.5 + 0.4 * t, BRASS, 2.5 + 0.4 * t, { gloss: true });
    }
    k.rod([3, 8, 19], [1, 8, 16], 0.7, BRASS);
    k.rod([6, 5.6, 26], [14, 5.6, 38], 0.6, '#1f3358');
  });
}

/** The hidden object: a navy tube with a brass ring, the lens showing at its end until it is taken. */
function telescopeTube(it: IsoItem): KitSprite {
  const z = lift(it);
  const open = !!it.p.open;
  return prop(8, 3, (k, f) => {
    k.wheel('i', 4, 1.5, z + 1.5, 1.4, 7, (h) => {
      if (h.f === 0) return Math.hypot(h.u, h.v) < 0.9 ? (open ? HOLE : GLASS) : BRASS;
      return h.v > 5 && h.v < 6.2 ? BRASS : NAVY;
    }, { gloss: true });
    if (!open && f === 1) glint(k, 7.6, 1.5, z + 3);
  }, open ? 1 : 2, 1);
}

/** A rusty water pipe with a flange. */
function pipe(it: IsoItem): KitSprite {
  const z = lift(it);
  const rust = grit('#8e9598', 0.1);
  return prop(8, 3, (k) => {
    k.wheel('i', 4, 1.5, z + 1.1, 1, 8, (h) => (h.f === 0 ? (Math.hypot(h.u, h.v) < 0.6 ? '#2b2b2b' : '#7d8487') : noise(h.i * 0.9, h.z * 0.6, 3) > 0.6 ? '#8a5a3b' : rust(h)));
    k.wheel('i', 2.4, 1.5, z + 1.1, 1.25, 0.6, '#7a8285');
  });
}

/** An empty star chart, rolled up and tied with a red band. */
function paperRoll(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(8, 3, (k) => {
    k.wheel('i', 4, 1.5, z + 1.4, 1.3, 8, (h) => (h.f === 0 ? (Math.floor(Math.hypot(h.u, h.v) * 3) % 2 ? '#e8dcc0' : '#d4c7a6') : h.v > 3 && h.v < 4 ? '#b03a2e' : '#f1e6cc'));
  });
}

/** A closed book lying flat: covers, the page block between them, a gold frame on the top cover. */
function book(k: Kit, z: number, a: number, b: number, cover: string, gold: string, title?: (u: number, v: number) => boolean) {
  k.box(0, 0, z, a, b, 0.6, cover);
  k.box(0.2, 0.3, z + 0.6, a - 0.4, b - 0.5, 1.6, (h) => (h.f === 0 ? '#f2ead6' : (h.v * 4) % 1 < 0.5 ? '#e6dcc3' : '#f6efdc'));
  k.box(0, 0, z + 2.2, a, b, 0.7, (h) => {
    if (h.f !== 0) return cover;
    const e = Math.min(h.u, h.v, a - h.u, b - h.v);
    return (e > 0.45 && e < 0.7) || title?.(h.u, h.v) ? gold : cover;
  }, { soft: 0.2 });
  k.box(-0.15, 0, z, 0.5, b, 2.9, shade(cover, 0.85), { soft: 0.25 }); // spine
}

/** E.V.'s astronomy journal: worn brown leather, a gold frame and the initials. */
function journalBook(it: IsoItem): KitSprite {
  return prop(6, 4, (k) => book(k, lift(it), 6, 4, '#7a3f1f', '#d9b04f', (u, v) => v > 1.5 && v < 2.5 && (Math.abs(u - 2.2) < 0.35 || Math.abs(u - 3.8) < 0.35)));
}

/** The red book of the founders, standing up: gold bands and lettering on its spine. */
function foundersBook(it: IsoItem): KitSprite {
  const z = lift(it);
  const red = '#a8322a';
  return prop(3, 4, (k) => {
    k.box(0, 0, z, 3, 4, 7, (h) => {
      if (h.f === 0) return h.u > 0.3 && h.u < 2.7 && h.v > 0.3 && h.v < 3.7 ? '#efe6cf' : red;
      if (h.f === 1) {
        if ((h.v > 0.8 && h.v < 1.3) || (h.v > 5.7 && h.v < 6.2)) return '#e2b84e';
        if (h.v > 2.6 && h.v < 4.4 && h.u > 1 && h.u < 3 && h2(Math.floor(h.u * 4), Math.floor(h.v * 2)) % 3) return '#e2b84e';
      }
      return red;
    }, { soft: 0.15 });
  });
}

/** The visitor book's lectern: a turned post, a sloping desk and the book lying open on it. */
function lectern(): KitSprite {
  return prop(10, 8, (k) => {
    k.box(2, 1.5, 0, 6, 5, 1.2, wood('#4e342e'), { soft: 0.3 });
    k.turn(5, 4, [[1.2, 1.3], [2.5, 0.9], [14, 0.8], [16.5, 1.4]], wood('#6d4c41', 'z'));
    k.box(0.5, 0.5, 16.5, 9, 7, 1.5, wood('#5d4037'));
    k.quad([0, 0, 22], [10, 0, 22], [10, 8, 18], [0, 8, 18], wood('#7b5a45', 'i'));
    k.box(0.4, 7.5, 17.6, 9.2, 0.6, 1.4, wood('#5d4037')); // the lip that holds the book
    const pages = (h: Hit) => ((h.v * 9) % 1 < 0.35 && h.v > 0.1 && h.v < 0.9 && Math.abs(h.u - 0.5) > 0.06 && h.u > 0.08 && h.u < 0.92 ? '#a9a291' : '#fbf6e8');
    k.skin(12, 6, (u, v) => {
      const j = 1 + v * 6;
      const bulge = Math.sin(Math.min(u, 1 - u) * 2 * 1.5) * 0.9;
      return [1 + u * 8, j, 22.5 - (4 * j) / 8 + bulge];
    }, pages);
  });
}

/** Coat stand: turned pole on three feet, brass hooks, the one coat left behind and a hat. */
function coatRack(): KitSprite {
  return prop(4, 4, (k) => {
    k.turn(2, 2, [[0, 1.3], [0.8, 1.1], [1.4, 0.45], [38, 0.38], [40, 0.6], [41, 0.2]], wood('#5d4037', 'z'));
    for (const a of [0.4, 2.5, 4.6]) k.rod([2, 2, 1.4], [2 + Math.cos(a) * 2, 2 + Math.sin(a) * 2, 0.3], 0.3, '#4e342e');
    for (const a of [0, 1.6, 3.2, 4.8]) k.rod([2, 2, 36], [2 + Math.cos(a) * 1.6, 2 + Math.sin(a) * 1.6, 37.6], 0.18, BRASS);
    const coat = '#3d4a5c';
    k.ell(3.1, 2.4, 25, 1.4, 1.7, 10, (h) => (Math.abs(h.j - 2.4) < 0.15 && h.z < 33 ? shade(coat, 0.7) : coat));
    k.ell(2.9, 2.3, 33.5, 1.2, 1.6, 2.6, coat);
    k.tube(2, 2, 40.4, 1.7, 0.3, '#2f2a26');
    k.tube(2, 2, 40.6, 1.1, 1.8, '#2f2a26', { r2: 0.9 });
  });
}

/** Glass case on an oak cabinet with the sealed record file; empty once it is taken. */
function recordCase(it: IsoItem): KitSprite {
  const empty = !!it.p.empty;
  return prop(12, 10, (k, f) => {
    k.box(0, 0, 0, 12, 10, 12, (h) => {
      if (h.f === 2 && Math.abs(h.v - 6) < 0.25) return '#2b1d14';
      if (h.f === 2 && Math.abs(h.v - 9) < 0.5 && Math.abs(h.u - 6) < 0.6) return BRASS;
      return wood('#5d4037', h.f === 1 ? 'j' : 'i')(h);
    }, { soft: 0.3 });
    if (!empty) {
      k.box(3, 2.5, 12, 6, 5, 0.8, '#e9dcc0');
      k.box(5.6, 2.4, 12.8, 0.8, 5.2, 0.35, '#a83232');
      k.ell(6, 5, 13.4, 1, 1, 0.9, '#9e2a2a', { gloss: true });
    }
    for (const [i, j] of [[0, 0], [12, 0], [0, 10], [12, 10]]) k.rod([i, j, 12], [i, j, 24], 0.3, BRASS);
    for (const [p, q] of [[[0, 0], [12, 0]], [[0, 10], [12, 10]], [[0, 0], [0, 10]], [[12, 0], [12, 10]]] as const) k.rod([p[0], p[1], 24], [q[0], q[1], 24], 0.3, BRASS);
    k.box(0.1, 0.1, 12, 11.8, 9.8, 12, '#d6ecff', { alpha: 0.16 });
    if (!empty && f === 1) glint(k, 10.5, 8.5, 22);
  }, empty ? 1 : 2, 1);
}

// ---------------------------------------------------------------- chapter 2

/** Iron spiral stair up to the observatory: a steel column, chequer-plate treads and a railing. */
function spiralStair(): KitSprite {
  return prop(16, 16, (k) => {
    const c = 8;
    const step = 0.62;
    const tread = (h: Hit) => ((Math.floor(h.u * 6) + Math.floor(h.v * 5)) % 2 ? '#5b6168' : '#666c73');
    k.tube(c, c, 0, 0.9, 64, '#3a3f45');
    const rail: [number, number, number][] = [];
    for (let n = 0; n < 13; n++) {
      const a0 = n * step - 1.2;
      const z = 3 + n * 4.4;
      k.skin(6, 3, (u, v) => {
        const an = a0 + u * step;
        const r = 0.8 + v * 6.6;
        return [c + Math.cos(an) * r, c + Math.sin(an) * r, z];
      }, tread);
      k.skin(6, 1, (u, v) => {
        const an = a0 + u * step;
        return [c + Math.cos(an) * 7.4, c + Math.sin(an) * 7.4, z - v * 1.1];
      }, '#4a4f55');
      const an = a0 + step / 2;
      const x = c + Math.cos(an) * 7;
      const y = c + Math.sin(an) * 7;
      k.rod([x, y, z], [x, y, z + 9], 0.16, '#2e3237');
      rail.push([x, y, z + 9]);
    }
    k.path(rail, 0.3, '#2e3237');
  });
}

/** Card catalogue: an oak cabinet of small drawers with brass label holders. `locked`: the red 1987 drawer; `open`: pulled out, its card showing. */
function cardCatalog(it: IsoItem): KitSprite {
  const a = it.a;
  const b = it.b;
  const H = 26;
  const locked = !!it.p.locked;
  // the cabinet with the red drawer is darker, with six large drawers, so the red one can be seen on a phone
  const cols = Math.max(2, Math.round(a / (locked ? 7 : 3.4)));
  const cw = a / cols;
  const rows = locked ? 3 : 6;
  const rh = (H - 5) / rows;
  const red = { col: Math.floor(cols / 2), row: 0 };
  const open = locked && !!it.p.open;
  const oak = locked ? '#5f3b26' : '#8a5a36';
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 3, wood('#5a3a24'));
    k.box(0, 0, 3, a, b, H - 3, (h) => {
      if (h.f !== 2) return wood(oak, h.f === 0 ? 'i' : 'z')(h);
      const col = Math.floor(h.u / cw);
      const row = Math.floor((h.v - 1) / rh);
      const du = h.u - col * cw;
      const dv = h.v - 1 - row * rh;
      if (h.v < 1 || row >= rows || du < 0.2 || du > cw - 0.2 || dv < 0.3 || dv > rh - 0.2) return '#3e2a1c';
      const isRed = locked && col === red.col && rows - 1 - row === red.row;
      if (isRed && open) return '#1b120c';
      const tag = Math.abs(du - cw / 2) < cw * 0.24 && dv > rh * 0.5 && dv < rh * 0.8;
      if (isRed && !tag && Math.abs(du - cw / 2) < cw * 0.44 && dv > rh * 0.36 && dv < rh * 0.94) return '#e0402f';
      if (Math.abs(du - cw / 2) < cw * 0.28 && dv > rh * 0.55 && dv < rh * 0.85) return Math.abs(du - cw / 2) < cw * 0.22 && dv > rh * 0.6 && dv < rh * 0.8 ? '#efe6cf' : BRASS;
      if (Math.abs(du - cw / 2) < 0.35 && Math.abs(dv - rh * 0.3) < 0.4) return isRed ? HOLE : '#8a6d2f';
      return wood(shade(oak, 1.05), 'i')(h);
    }, { soft: 0.15 });
    k.box(-0.3, -0.3, H, a + 0.6, b + 0.6, 1, wood('#6d452b'), { soft: 0.3 });
    if (open) {
      const i0 = red.col * cw + 0.25;
      const z0 = 3 + 1 + (rows - 1 - red.row) * rh + 0.3;
      k.box(i0, b - 1, z0, cw - 0.5, 5, rh - 0.5, (h) => (h.f === 2 && h.v > rh * 0.35 && h.v < rh * 0.85 && Math.abs(h.u - cw / 2 + 0.25) < cw * 0.36 ? '#e0402f' : wood(oak, 'j')(h)));
      k.box(i0 + 0.5, b + 1.5, z0 + rh - 0.6, cw - 1.5, 0.3, 3.2, '#f6f0dc');
    }
  });
}

/** A black office typewriter with a half-typed card in the roller. */
function typewriter(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(7, 5, (k) => {
    k.box(0.4, 0.8, z, 6.2, 4, 1.6, '#262b29', { soft: 0.4 });
    k.box(0.8, 0.6, z + 1.6, 5.4, 2.2, 2, '#2f3532', { soft: 0.5, gloss: true });
    k.quad([0.6, 4.7, z + 1.4], [6.4, 4.7, z + 1.4], [6.4, 2.6, z + 3], [0.6, 2.6, z + 3], (h) =>
      (Math.floor(h.u * 10) + Math.floor(h.v * 4)) % 2 === 0 && h.u > 0.05 && h.u < 0.95 ? '#e9e4d6' : '#1b1f1d');
    k.wheel('i', 3.5, 1.2, z + 4.3, 0.8, 7, (h) => (h.f === 0 ? '#c9ced1' : '#161a19'));
    k.quad([1.5, 1.0, z + 4.8], [5.5, 1.0, z + 4.8], [5.5, 0.4, z + 10.5], [1.5, 0.4, z + 10.5], (h) =>
      h.v > 0.5 && (h.v * 8) % 1 < 0.3 && h.u > 0.12 && h.u < (h.v > 0.8 ? 0.5 : 0.85) ? '#4a4a4a' : '#f4efe2');
  });
}

/** E.V.'s archive ledger: a thick cloth-bound book with a paper label. */
function ledgerBook(it: IsoItem): KitSprite {
  return prop(6, 4, (k) => {
    const cloth = grit('#35523f', 0.07, 3);
    const z = lift(it);
    k.box(0, 0, z, 6, 4, 0.7, cloth);
    k.box(0.2, 0.3, z + 0.7, 5.6, 3.5, 2.6, (h) => (h.f === 0 ? '#f0e8d2' : (h.v * 5) % 1 < 0.5 ? '#e3d9bf' : '#f4ecd8'));
    k.box(0, 0, z + 3.3, 6, 4, 0.8, (h) => (h.f === 0 && h.u > 1.4 && h.u < 4.6 && h.v > 1.1 && h.v < 2.9 ? (h.v > 1.8 && h.v < 2.2 && h.u > 1.9 && h.u < 4.1 ? '#6b5a48' : '#efe6cf') : cloth(h)), { soft: 0.2 });
    k.box(-0.15, 0, z, 0.6, 4, 4.1, '#2b4333', { soft: 0.3 });
  });
}

/** Cardboard archive box tied with string (`tape`: taped shut instead); its label shows a year or, on E.V.'s own box, the initials. `open`: the lid is off. */
function archiveBox(it: IsoItem): KitSprite {
  const label = String(it.p.label ?? it.p.year ?? '');
  const mine = !!it.p.label;
  const open = !!it.p.open;
  const tape = !!it.p.tape;
  const card = grit(mine ? '#5f6f7d' : '#b58b5a', 0.06);
  const H = 7;
  const a = it.a;
  return prop(a, 6, (k) => {
    k.box(0, 0, 0, a, 6, H, (h) => (h.f === 0 ? (open ? '#2b2119' : card(h)) : card(h)));
    if (open) {
      for (const [p, q] of [[[0, 0], [a, 0]], [[0, 0], [0, 6]], [[a, 0], [a, 6]], [[0, 6], [a, 6]]] as const) k.rod([p[0], p[1], H], [q[0], q[1], H], 0.2, mine ? '#4d5b67' : '#9c754a');
    } else {
      k.box(-0.25, -0.25, H - 1.6, a + 0.5, 6.5, 2, grit(mine ? '#526170' : '#a57c4d', 0.06), { soft: 0.2 });
      if (tape) k.box(a / 2 - 0.8, -0.3, H + 0.4, 1.6, 6.6, 0.15, '#c8a86a');
      else {
        k.rod([a / 2, -0.3, H + 0.45], [a / 2, 6.3, H + 0.45], 0.14, '#e8dcc0');
        k.rod([-0.3, 3, H + 0.45], [a + 0.3, 3, H + 0.45], 0.14, '#e8dcc0');
      }
    }
    if (label) k.after((ctx) => faceLabel(ctx, k.gx, k.gy, 'y', 0.5, 6, H - (open ? 1.5 : 2.2), a - 1, label, '#2b2b2b', '#efe6cf'));
  });
}

/** Period writing desk: oak, two drawer pedestals, a green leather blotter, a brass lamp; `note`: a folded sheet on top. Its top is at 14 px. */
function writingDesk(it: IsoItem): KitSprite {
  const a = it.a;
  const oak = String(it.p.c ?? '#6d4c41');
  return prop(a, 12, (k) => {
    for (const i0 of [1, a - 7]) {
      k.box(i0, 1.5, 0, 6, 9.5, 12, (h) => {
        if (h.f !== 2) return wood(oak, h.f === 1 ? 'j' : 'z')(h);
        if (Math.abs(h.v % 4 - 0.1) < 0.2) return shade(oak, 0.55);
        if (Math.abs(h.u - 3) < 0.7 && Math.abs((h.v % 4) - 2.4) < 0.35) return BRASS;
        return wood(shade(oak, 1.06), 'i')(h);
      });
    }
    k.box(7, 2, 9, a - 14, 0.6, 3, wood(shade(oak, 0.85), 'i'));
    k.box(0, 0, 12, a, 12, 2, (h) => {
      if (h.f) return shade(oak, 0.9);
      const e = Math.min(h.u - 4, h.v - 2.5, a - 4 - h.u, 9.5 - h.v);
      return e > 0 ? (e < 0.25 ? '#c9a14a' : grit('#2f5d47', 0.05)(h)) : wood(shade(oak, 1.1), 'i')(h);
    }, { soft: 0.2 });
    const lamp = a - 3;
    k.tube(lamp, 2.6, 14, 1, 0.7, BRASS, { r2: 0.7 });
    k.path([[lamp, 2.6, 14.6], [lamp, 2.4, 19.5]], 0.22, '#d9b04f');
    k.skin(10, 8, (u, v) => {
      const an = v * Math.PI;
      return [lamp - 2.2 + u * 4.4, 3.2 - Math.cos(an) * 1.4, 19 + Math.sin(an) * 2.6];
    }, (h) => (h.v < 0.08 || h.v > 0.92 ? BRASS : '#1f8a55'), { gloss: true });
    if (it.p.note) {
      k.box(a / 2 - 2, 4.5, 14, 4, 3, 0.25, '#f4ecd8');
      k.quad([a / 2 - 2, 4.5, 14.25], [a / 2 + 2, 4.5, 14.25], [a / 2 + 2, 6, 15.2], [a / 2 - 2, 6, 15.2], '#fbf6e8');
    }
  });
}

/** A plank crate with its lid nailed down and a stencilled mark. */
function woodCrate(): KitSprite {
  const pine = '#a8814f';
  return prop(8, 8, (k) => {
    k.box(0, 0, 0, 8, 8, 7, (h) => {
      if (h.f === 0) return wood(pine, 'i', 2)(h);
      if (h.u < 0.6 || h.u > 7.4) return shade(pine, 0.86);
      if (h.v % 2.3 < 0.25) return shade(pine, 0.6);
      if (h.v > 2.6 && h.v < 4.3 && h.u > 1.6 && h.u < 6.4 && Math.floor(h.u * 2) % 3 !== 2) return '#3a2c1f';
      return wood(pine, 'z')(h);
    }, { soft: 0.15 });
  });
}

/** A wall of small steel deposit boxes, every door standing open and every box empty. `axis: 'y'` runs it along the other wall. */
function depositWall(it: IsoItem): KitSprite {
  const alongY = it.p.axis === 'y';
  const a = it.a;
  const b = it.b;
  const len = alongY ? b : a;
  const depth = alongY ? a : b;
  const H = 40;
  const cols = Math.max(2, Math.round(len / 3));
  const cw = len / cols;
  const rows = 6;
  const rh = (H - 4) / rows;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, H, (h) => {
      if (h.f !== (alongY ? 1 : 2)) return grit(STEEL, 0.05)(h);
      const du = h.u % cw;
      const dv = h.v - 2;
      const r = Math.floor(dv / rh);
      if (dv < 0 || r >= rows || du < 0.25 || du > cw - 0.25 || dv % rh < 0.3 || dv % rh > rh - 0.3) return '#9ca5ab';
      return '#22272b';
    });
    for (let c = 0; c < cols; c++)
      for (let r = 0; r < rows; r++) {
        const u = c * cw + 0.3;
        const z = 2 + r * rh + 0.3;
        // each door swung open, standing out from the face
        if (alongY) k.box(depth, u, z, 2, 0.2, rh - 0.6, '#a9b2b8');
        else k.box(u, depth, z, 0.2, 2, rh - 0.6, '#a9b2b8');
      }
  });
}

// ---------------------------------------------------------------- chapter 3

const IRON = '#4a5358';
const CAST = '#4f6f66';

/** Hand wheel of a valve facing +Y: rim, spokes and hub; `turn` rotates the spokes. */
function handWheel(k: Kit, i: number, j: number, z: number, r: number, c: string, turn: number) {
  const at = (an: number, q: number): [number, number, number] => [i + Math.cos(an) * q, j, z + Math.sin(an) * q * ZS];
  for (let n = 0; n < 5; n++) k.rod([i, j, z], at(turn + (n / 5) * Math.PI * 2, r), 0.32, shade(c, 0.82));
  for (let n = 0; n < 24; n++) k.rod(at((n / 24) * Math.PI * 2, r), at(((n + 1) / 24) * Math.PI * 2, r), 0.62, c, 0.62, { gloss: true });
  k.wheel('j', i, j + 0.3, z, 0.95, 1.2, BRASS);
}

/** Five valves in a row on one header pipe, each with a wheel in its own paint. `open`: the wheels are turned and the needles up. */
function valveManifold(it: IsoItem): KitSprite {
  const open = !!it.p.open;
  const ids = Object.keys(PAINTS);
  const step = it.a / ids.length;
  return prop(it.a, it.b, (k) => {
    const steel = grit(STEEL, 0.06);
    k.wheel('i', it.a / 2, 4, 7, 2, it.a, (h) => (h.f && h.v % step < 0.8 ? '#6c767c' : steel(h)));
    for (const [n, id] of ids.entries()) {
      const c = PAINTS[id];
      const i = step * (n + 0.5);
      k.box(i - 2, 2, 0, 4, 4, 3, '#5c6469', { soft: 0.3 });
      k.tube(i, 4, 7, 1.5, 32, (h) => (h.f && h.v > 17 && h.v < 25 ? c : steel(h)));
      k.tube(i, 4, 11, 2.1, 1.4, '#6c767c');
      k.tube(i, 4, 36, 2.1, 1.4, '#6c767c');
      k.path([[i, 4, 39], [i, 3, 41], [i, 0, 41]], 1.5, steel);
      k.ell(i, 4.2, 20, 2.3, 2.3, 5, shade(c, 0.9));
      k.wheel('j', i, 6.4, 20, 0.6, 3.6, BRASS);
      handWheel(k, i, 8.2, 20, 3.4, c, open ? 1.2 : 0.3);
      // pressure gauge above each wheel
      k.wheel('j', i, 5.8, 32, 1.3, 1.2, (h) => (h.f ? BRASS : Math.hypot(h.u, h.v) > 1 ? BRASS : Math.abs(h.u + (open ? -0.7 : 0.7) * h.v) < 0.22 && h.v > -0.2 ? '#a83232' : '#f2f0e6'));
    }
  });
}

/** Two cast-iron pumps on one concrete bed, each with its flywheel and a steel outlet. */
function pumpSet(): KitSprite {
  return prop(24, 12, (k) => {
    k.box(0, 0, 0, 24, 12, 3.4, grit('#8d8a83', 0.08), { soft: 0.3 });
    for (const i of [6, 18]) {
      k.box(i - 4, 2, 3.4, 8, 7, 2, shade(CAST, 0.75), { soft: 0.3 });
      k.wheel('j', i - 0.6, 4.6, 14, 3.6, 5, (h) => (h.f === 0 && Math.abs(Math.hypot(h.u, h.v) - 3) < 0.3 ? shade(CAST, 0.75) : CAST), { gloss: true });
      k.tube(i + 2.6, 3.6, 12, 1.2, 14, grit(STEEL, 0.06));
      k.tube(i + 2.6, 3.6, 25, 1.9, 1.3, '#6c767c');
      k.turn(i - 2.6, 4, [[20, 1.4], [26, 1.4], [29, 0.8], [30, 0.2]], '#6f8f86', { gloss: true });
      handWheel(k, i - 0.6, 8.2, 14, 3, '#a8322a', 0.4);
    }
  });
}

/** Sump: a pit with a stone kerb. Brimful of water, or `dry` with mud at the bottom. */
function sumpPit(it: IsoItem): KitSprite {
  const { a, b } = it;
  const stone = grit('#98948b', 0.08);
  return prop(a, b, (k, f) => {
    for (const [i, j, w, d] of [[0, 0, a, 1.4], [0, 0, 1.4, b], [a - 1.4, 0, 1.4, b], [0, b - 1.4, a, 1.4]]) k.box(i, j, 0, w, d, 2.6, stone, { soft: 0.2 });
    k.quad([1.4, 1.4, 1.4], [a - 1.4, 1.4, 1.4], [a - 1.4, b - 1.4, 1.4], [1.4, b - 1.4, 1.4], (h) => {
      const x = h.i - 1.4;
      const y = h.j - 1.4;
      if (!it.p.dry) return Math.sin(x * 1.1 + y * 0.5 + f * 2) + Math.sin(y * 1.7 - f) > 1.5 ? '#8fc3cf' : noise(x * 0.5, y * 0.5, 4) > 0.6 ? '#2f6d83' : '#275f76';
      // looking down: the back walls show as far as the view reaches, then the bottom
      const t = Math.min(x, y);
      if (t > 5.4) return noise(x, y, 6) > 0.55 ? '#4a3d2c' : '#3b3124';
      return shade(t % 1.8 < 0.2 ? '#4c4a45' : '#6d6a63', 1 - t * 0.09);
    });
    for (const j of [3.4, b - 3.4]) k.path([[0.7, j, 2.6], [0.7, j, 11]], 0.3, BRASS);
    k.path([[0.7, 3.4, 11], [0.7, b - 3.4, 11]], 0.3, BRASS);
  }, it.p.dry ? 1 : 2, 1);
}

/** The steam boiler: a riveted drum on a brick bed, the firebox glowing at its end, the chimney going up. */
function boilerTank(): KitSprite {
  return prop(36, 18, (k, f) => {
    const brick = (h: Hit) => {
      const row = Math.floor(h.v / 2.6);
      const u = h.u + (row % 2) * 1.4;
      return h.f && (h.v % 2.6 < 0.4 || u % 2.8 < 0.22) ? '#5d4a40' : shade('#96553f', 0.92 + (h2(Math.floor(u / 2.8), row) % 4) * 0.05);
    };
    k.box(0, 1, 0, 34, 16, 11, brick);
    k.wheel('i', 16.5, 9, 27, 7.6, 31, (h) => {
      if (h.f === 0) {
        const d = Math.hypot(h.u, h.v);
        if (Math.abs(h.u) < 3 && h.v > -5 && h.v < -1.2) return Math.abs(h.u) > 2.5 || h.v > -1.7 || h.v < -4.5 ? '#2b2f32' : (h.u * 3 + f) % 1.6 < 0.5 && h.u % 1 !== 0 ? '#2b2f32' : f ? '!#ff9a3c' : '!#ffb04d';
        return d > 7 ? '#39424a' : d > 6 && (Math.atan2(h.v, h.u) * 6 + 20) % 1 < 0.35 ? '#87929a' : IRON;
      }
      const seam = h.v % 7.6;
      return seam < 0.9 ? ((h.u * 7 + 40) % 1 < 0.4 ? '#8d989f' : '#39424a') : IRON;
    }, { gloss: true });
    // pressure gauge and the water glass beside it
    k.wheel('i', 32.4, 9, 36.5, 1.7, 0.8, (h) => (h.f ? BRASS : Math.hypot(h.u, h.v) > 1.35 ? BRASS : Math.abs(h.u - h.v * 0.6) < 0.25 && h.v > 0 ? '#a83232' : '#f2f0e6'));
    k.rod([32.6, 13.6, 20], [32.6, 13.6, 32], 0.4, '#9fd3e6');
    k.tube(7, 9, 43, 2.6, 34, (h) => (h.f && h.v % 11 < 1 ? '#39424a' : '#2f373d'));
    k.tube(20, 9, 45, 1.6, 5, BRASS, { r2: 1.1 });
    k.path([[20, 9, 50], [20, 5, 53], [20, 0, 53]], 0.7, BRASS);
  }, 2, 2);
}

/** The feed pipe: out of the floor and into the boiler behind it, painted like one of the valves (`paint`). */
function boilerPipe(it: IsoItem): KitSprite {
  const c = PAINTS[String(it.p.paint)] ?? STEEL;
  return prop(7, 7, (k) => {
    k.tube(3.5, 3.5, 0, 3, 1.4, '#6c767c');
    k.tube(3.5, 3.5, 1.4, 1.75, 19, c, { gloss: true });
    k.path([[3.5, 3.5, 20], [3.5, 2.6, 23.4], [3.5, 0.8, 24.6], [3.5, -2.4, 24.6]], 1.75, c, { gloss: true });
    k.tube(3.5, 3.5, 9, 2.3, 1.6, '#6c767c');
    for (const an of [0.2, 0.8, 1.4]) k.dot(3.5 + Math.cos(an) * 2.7, 3.5 + Math.sin(an) * 2.7, 1.8, 2, 2, '#c4ccd0');
  });
}

/** A heap of coal with a shovel stuck in it. */
function coalHeap(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    const top = (i: number, j: number) => Math.max(0, 15 * (1 - Math.hypot((i - a / 2) / (a / 2), (j - b / 2) / (b / 2)) ** 1.5));
    k.skin(20, 16, (u, v) => [u * a, v * b, top(u * a, v * b) * 0.9], '#1d2023', { keep: (i, j) => top(i, j) > 0.2 });
    for (let n = 0; n < 150; n++) {
      const i = ((h2(n, 1) % 1000) / 1000) * a;
      const j = ((h2(n, 2) % 1000) / 1000) * b;
      const z = top(i, j);
      if (z < 0.6) continue;
      const s = 0.8 + (h2(n, 3) % 5) * 0.16;
      k.ell(i, j, z * 0.92, s, s * 0.8, s * 1.9, ['#24282c', '#2f3439', '#17191c', '#3d444a'][h2(n, 4) % 4], { gloss: h2(n, 5) % 5 === 0 });
    }
    k.rod([a * 0.62, b * 0.6, 11], [a * 0.86, b * 0.72, 33], 0.42, wood('#a4744a', 'z'));
    k.rod([a * 0.86 - 1.1, b * 0.72 + 1.1, 33], [a * 0.86 + 1.1, b * 0.72 - 1.1, 33], 0.42, wood('#8a5f3a'));
  });
}

/** Galvanised ash pail; `brush`: the wooden handle of the wire brush sticks out of it. */
function ashBucket(it: IsoItem): KitSprite {
  return prop(8, 8, (k) => {
    k.tube(4, 4, 0, 2.5, 9, (h) => {
      if (h.f) return h.v > 8 || Math.abs(h.v - 2.4) < 0.4 ? '#b9c3c8' : '#8d999f';
      const d = Math.hypot(h.u, h.v);
      return d > 2.9 ? '#b9c3c8' : h.u + h.v < -1.4 ? '#5b656b' : noise(h.u * 2, h.v * 2, 5) > 0.55 ? '#6f6a64' : '#57534e';
    }, { r2: 3.3 });
    // the bail hangs over the front rim
    k.path([[7.2, 2.6, 8.4], [6.9, 5.4, 4.6], [5.4, 6.9, 4.6], [2.6, 7.2, 8.4]], 0.22, '#5b656b');
    if (it.p.brush) {
      k.rod([4.6, 4.4, 8], [2.6, 3, 20], 0.85, wood('#c08a4e', 'z'), 0.7);
      k.ell(2.5, 2.9, 20.6, 0.85, 0.85, 1.7, '#a8322a');
      for (let n = 0; n < 7; n++) k.wire([4 + n * 0.28, 5 - n * 0.2, 8.6], [4.4 + n * 0.36, 5.4 - n * 0.3, 12], '#dfe6e9');
    }
  });
}

/** A column of the cistern: square foot, round shaft, a capital; dark and slimy up to the old waterline. */
function stoneColumn(it: IsoItem): KitSprite {
  const v = Number(it.p.v ?? 0);
  const LINE = 46;
  return prop(10, 10, (k) => {
    const stone = (h: Hit) => {
      const wet = h.z < LINE + noise(h.i * 0.8 - h.j * 0.8, v, 3) * 3;
      const c = wet ? (noise(h.i * 0.7 - h.j * 0.7, h.z * 0.18, v) > 0.62 ? '#5d7a62' : '#6b746d') : '#a9a698';
      return grit(Math.abs(h.z - LINE - 1.5) < 1 && !wet ? '#c9c6b6' : c, 0.07)(h);
    };
    k.box(0, 0, 0, 10, 10, 6, stone, { soft: 0.4 });
    k.tube(5, 5, 6, 4.2, 3, stone, { r2: 3.6 });
    k.tube(5, 5, 9, 3.6, 49, (h) => (h.f && h.v % 12.4 < 0.7 ? '#4f5751' : stone(h)), { r2: 3.3 });
    k.tube(5, 5, 58, 3.4, 5, stone, { r2: 4.8 });
    k.box(0.2, 0.2, 63, 9.6, 9.6, 4, stone, { soft: 0.3 });
  });
}

/** A bottle sealed with red wax on a squared stone, the folded paper inside it. */
function noteBottle(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 9, grit('#9a988c', 0.09), { soft: 0.5 });
    const ci = a / 2;
    const cj = b / 2;
    k.turn(ci, cj, [[9, 1.6], [10, 1.9], [17, 1.9], [20, 1.4], [22, 0.75], [26, 0.7]], (h) => (h.z > 10.6 && h.z < 18 && Math.abs(h.u - 0.15 - (h.z - 14) * 0.012) < 0.06 ? '#f1e8cd' : '#3f8a68'), { gloss: true });
    k.tube(ci, cj, 25.4, 0.95, 3, '#a83232');
  });
}

/** Folding camp bed: canvas on crossed legs, a pillow and the blanket folded at the foot. */
function campBed(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const j of [2.5, b / 2, b - 2.5]) for (const s of [0, 1]) k.rod([s ? a - 0.6 : 0.6, j, 0], [s ? 1 : a - 1, j, 9], 0.38, wood('#8a5f3a', 'z'));
    for (const i of [0.5, a - 0.5]) k.rod([i, 0, 9.6], [i, b, 9.6], 0.5, wood('#9b6c42', 'j'));
    k.box(0.5, 0.6, 8.8, a - 1, b - 1.2, 1.6, grit('#8c8a63', 0.06), { soft: 0.3 });
    k.ell(a / 2, 3.4, 12, 3.4, 1.9, 2.4, '#e6e2d3');
    for (const [n, c] of ['#5a6f86', '#4d6077', '#5a6f86'].entries()) k.box(1.2, b - 7, 10.4 + n * 1.5, a - 2.4, 5.4, 1.5, (h) => (h.f === 0 && Math.abs(h.v - 2.7) < 0.4 ? '#c9c2ae' : c), { soft: 0.4 });
  });
}

/** The watchman's log lying open: written pages, a ribbon and a pencil. */
function dutyLog(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(8, 6, (k) => {
    k.box(0, 0, z, 8, 6, 0.6, '#6b2f2a', { soft: 0.2 });
    k.skin(16, 6, (u, v) => [0.3 + u * 7.4, 0.3 + v * 5.4, z + 0.9 + Math.sin(Math.min(u, 1 - u) * 2 * 1.5) * 1.5], (h) => {
      if (Math.abs(h.u - 0.5) < 0.02) return '#b9ab8c';
      const side = h.u < 0.5 ? h.u * 2 : h.u * 2 - 1;
      if (side > 0.12 && side < (h.u > 0.5 && h.v > 0.6 ? 0.5 : 0.86) && h.v > 0.1 && h.v < 0.9 && (h.v * 7) % 1 < 0.34) return '#5b6475';
      return '#f5eeda';
    });
    k.quad([4, 0.4, z + 1.2], [4.5, 0.4, z + 1.2], [4.5, 6.8, z + 0.8], [4, 6.8, z + 0.8], '#a83232');
    k.rod([5.2, 5, z + 2.6], [7.8, 3.2, z + 2.4], 0.2, '#e0a83a');
  });
}

/** Storm lantern, lit: tin base, a glass with a flame, a cap and the carrying wire. */
function stormLantern(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(4, 4, (k, f) => {
    k.tube(2, 2, z, 1.7, 2.4, '#8c3b2e', { r2: 1.4, gloss: true });
    k.turn(2, 2, [[z + 2.4, 0.9], [z + 4.6, 1.4], [z + 7.4, 1.2], [z + 9, 0.8]], (h) => (Math.abs(h.z - z - 5.4 - f * 0.4) < 2 && h.u > 0.04 && h.u < 0.22 ? '!#fff0a8' : f ? '!#ffc864' : '!#ffbe55'));
    k.tube(2, 2, z + 9, 1.2, 1.4, '#8c3b2e', { r2: 0.7 });
    for (const [i, j] of [[0.5, 2.6], [2.6, 0.5], [3.3, 2.9]]) k.wire([i, j, z + 2], [i, j, z + 9.6], '#5f2a21', 2);
    k.path([[0.6, 3.4, z + 9], [1.2, 2.8, z + 14], [2.8, 1.2, z + 14], [3.4, 0.6, z + 9]], 0.16, '#6c767c');
  }, 2, 3);
}

/** Every chapter prop by kind; the chapters from 4 on bring their own file. */
const PROPS: PropSet = {
  telescopeBroken, telescopeLarge, telescopeTube, pipe, paperRoll, journalBook, lectern, coatRack, recordCase,
  foundersBook, spiralStair, cardCatalog, typewriter, ledgerBook, archiveBox, woodCrate, writingDesk,
  depositWall, valveManifold, pumpSet, sumpPit, boilerTank, boilerPipe, coalHeap, ashBucket, stoneColumn,
  noteBottle, campBed, dutyLog, stormLantern,
  ...CHAPTER_004_PROPS,
  ...CHAPTER_005_PROPS,
  ...CHAPTER_006_PROPS,
  ...CHAPTER_007_PROPS,
  ...CHAPTER_008_PROPS,
  ...CHAPTER_009_PROPS,
  ...CHAPTER_010_PROPS,
  ...CHAPTER_011_PROPS,
  ...CHAPTER_012_PROPS,
  ...CHAPTER_013_PROPS,
  ...CHAPTER_014_PROPS,
  ...CHAPTER_015_PROPS,
  ...CHAPTER_016_PROPS,
  ...CHAPTER_017_PROPS,
  ...CHAPTER_018_PROPS,
  ...CHAPTER_019_PROPS,
  ...CHAPTER_020_PROPS,
  ...CHAPTER_021_PROPS,
  ...CHAPTER_022_PROPS,
  ...CHAPTER_023_PROPS,
  ...CHAPTER_024_PROPS,
  ...CHAPTER_025_PROPS,
  ...CHAPTER_026_PROPS,
  ...CHAPTER_027_PROPS,
  ...CHAPTER_028_PROPS,
  ...CHAPTER_029_PROPS,
  ...CHAPTER_030_PROPS,
};

export const chapterSprite = (it: IsoItem): KitSprite | null => PROPS[it.kind]?.(it) ?? null;
