/** Isometric props of Chapter 1, the Silent Observatory (05 §10). `p.lift` raises a prop onto a table. */
import type { IsoItem } from '../../shared/world/iso/types';
import { hiCanvas, box, outline, px, shade, type BoxStyle, type C2 } from './raster';

interface ChapterSprite {
  frames: HTMLCanvasElement[];
  fps: number;
  gx: number;
  gy: number;
}

const HMAX = 80;
type Draw = (ctx: C2, gx: number, gy: number, f: number) => void;
function prop(a: number, b: number, draw: Draw, frames = 1, fps = 1): ChapterSprite {
  const gx = 2 * b + 12;
  const gy = HMAX + 6;
  const list: HTMLCanvasElement[] = [];
  for (let f = 0; f < frames; f++) list.push(outline(hiCanvas(2 * (a + b) + 24, a + b + HMAX + 12, (ctx) => draw(ctx, gx, gy, f)), 0.45));
  return { frames: list, fps, gx, gy };
}
const P = (gx: number, gy: number, i: number, j: number, z = 0) => ({ x: gx + 2 * (i - j), y: gy + i + j - z });
const B = (ctx: C2, gx: number, gy: number, i: number, j: number, z: number, a: number, b: number, h: number, st: BoxStyle | string) => {
  const p = P(gx, gy, i, j, z);
  box(ctx, p.x, p.y, a, b, h, st);
};

const NAVY = { top: '#2e4a7d', left: '#1f3358', right: '#27406b' };
const BRASS = { top: '#e0b354', left: '#a37b2c', right: '#c3963f' };

/** A telescope tube lying along X from i = 0 to `len`, on a mount of height `z`. */
function tube(ctx: C2, gx: number, gy: number, len: number, z: number, front: boolean) {
  B(ctx, gx, gy, 0, 1, z, len, 4, 4, NAVY);
  B(ctx, gx, gy, len - 3, 1, z, 2, 4, 4, BRASS);
  if (front) B(ctx, gx, gy, len, 1, z, 3, 4, 4, { top: '#3d5d96', left: '#27406b', right: '#a8d8ff' });
}

function telescopeBroken(): ChapterSprite {
  return prop(20, 12, (ctx, gx, gy) => {
    for (const [li, lj] of [[4, 2], [14, 2], [9, 9]]) B(ctx, gx, gy, li, lj, 0, 2, 2, 14, '#5d4037');
    tube(ctx, gx, gy, 16, 14, false);
    // the empty lens mount: a dark ring
    const m = P(gx, gy, 16, 3, 18);
    px(ctx, m.x - 1, m.y - 2, 3, 3, '#111');
  });
}

function telescopeLarge(): ChapterSprite {
  return prop(24, 16, (ctx, gx, gy) => {
    for (const [li, lj] of [[4, 4], [18, 4], [11, 13]]) B(ctx, gx, gy, li, lj, 0, 2, 2, 22, '#4e342e');
    B(ctx, gx, gy, 9, 6, 22, 6, 6, 3, '#6d4c41');
    for (let k = 0; k < 6; k++) B(ctx, gx, gy, 4 + k * 3, 6, 25 + k * 3, 4, 5, 5, k === 5 ? BRASS : NAVY);
  });
}

/** The hidden object: a navy tube with a brass ring. Glints every other frame until it is opened. */
function telescopeTube(it: IsoItem): ChapterSprite {
  const z = Number(it.p.lift ?? 0);
  const open = !!it.p.open;
  return prop(8, 3, (ctx, gx, gy, f) => {
    B(ctx, gx, gy, 0, 0, z, 7, 3, 3, NAVY);
    B(ctx, gx, gy, 5, 0, z, 2, 3, 3, BRASS);
    if (open) {
      const m = P(gx, gy, 7, 1, z + 2);
      px(ctx, m.x - 1, m.y - 1, 2, 2, '#111');
    } else if (f === 1) {
      const g = P(gx, gy, 6, 1, z + 4);
      px(ctx, g.x - 1, g.y - 3, 1, 5, '#fff8d6');
      px(ctx, g.x - 3, g.y - 1, 5, 1, '#fff8d6');
    }
  }, open ? 1 : 2, 1);
}

function pipe(it: IsoItem): ChapterSprite {
  const z = Number(it.p.lift ?? 0);
  return prop(8, 3, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0, 0, z, 8, 2, 2, { top: '#95a5a6', left: '#6c7a7b', right: '#7f8c8d' });
    B(ctx, gx, gy, 2, 0, z + 2, 1, 2, 1, '#a0522d');
  });
}

function paperRoll(it: IsoItem): ChapterSprite {
  const z = Number(it.p.lift ?? 0);
  return prop(8, 3, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0, 0, z, 8, 3, 3, { top: '#f5ecd7', left: '#d9cfb8', right: '#e8dfc7' });
    B(ctx, gx, gy, 3, 0, z, 1, 3, 3, '#c0392b');
  });
}

function journalBook(it: IsoItem): ChapterSprite {
  const z = Number(it.p.lift ?? 0);
  const taken = !!it.p.read;
  return prop(6, 4, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0, 0, z, 6, 4, 2, { top: taken ? '#7b4b2a' : '#8e4b23', left: '#5d3317', right: '#6e3d1c' });
    B(ctx, gx, gy, 1, 1, z + 2, 4, 2, 0, '#c9a25b');
  });
}

function lectern(): ChapterSprite {
  return prop(10, 8, (ctx, gx, gy) => {
    B(ctx, gx, gy, 3, 2, 0, 4, 4, 18, { top: '#6d4c41', left: '#4e342e', right: '#5d4037' });
    B(ctx, gx, gy, 0, 0, 18, 10, 8, 2, { top: '#8d6e63', left: '#5d4037', right: '#6d4c41' });
    // the open visitor book
    B(ctx, gx, gy, 1, 1, 20, 4, 6, 1, '#f5f0e1');
    B(ctx, gx, gy, 5, 1, 20, 4, 6, 1, '#ece4cf');
    const l = P(gx, gy, 2, 3, 21);
    px(ctx, l.x, l.y, 5, 1, '#8a8073');
  });
}

function coatRack(): ChapterSprite {
  return prop(4, 4, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0, 0, 0, 4, 4, 1, '#4e342e');
    B(ctx, gx, gy, 1, 1, 1, 2, 2, 38, '#5d4037');
    B(ctx, gx, gy, -1, 1, 30, 3, 2, 8, '#6d5a4b');
    B(ctx, gx, gy, 2, -1, 34, 2, 3, 6, '#3d4a5c');
  });
}

/** Glass case with the sealed file of Meridian Record 001; empty once taken. */
function recordCase(it: IsoItem): ChapterSprite {
  const empty = !!it.p.empty;
  return prop(12, 10, (ctx, gx, gy, f) => {
    B(ctx, gx, gy, 0, 0, 0, 12, 10, 14, { top: '#5d4037', left: '#3e2723', right: '#4e342e' });
    if (!empty) {
      B(ctx, gx, gy, 3, 3, 14, 6, 4, 1, '#efe3c6');
      B(ctx, gx, gy, 5, 4, 15, 2, 2, 0, '#a83232');
    }
    // glass: only the frame and a highlight, so the file shows through
    for (const [li, lj] of [[0, 0], [11, 0], [0, 9], [11, 9]]) B(ctx, gx, gy, li, lj, 14, 1, 1, 12, '#b08d57');
    B(ctx, gx, gy, 0, 0, 26, 12, 10, 1, { top: 'rgba(200,230,255,0.25)', left: 'rgba(200,230,255,0.2)', right: 'rgba(200,230,255,0.2)', edge: false });
    if (!empty && f === 1) {
      const g = P(gx, gy, 10, 8, 22);
      px(ctx, g.x, g.y - 2, 1, 4, '#ffffff');
    }
  }, empty ? 1 : 2, 1);
}

/** A highlighted book on a shelf: the founders' history (05 §3 C). */
function foundersBook(): ChapterSprite {
  return prop(3, 4, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0, 0, 0, 3, 4, 7, { top: '#c0392b', left: '#922b21', right: shade('#c0392b', 0.9) });
    B(ctx, gx, gy, 0, 1, 7, 3, 1, 0, '#f1c40f');
  });
}

/** Steady motes of dust in the light (05 §2), drawn only when the player has not asked for less motion. */
function dustMotes(): ChapterSprite {
  return prop(20, 20, (ctx, gx, gy, f) => {
    for (let k = 0; k < 10; k++) {
      const p = P(gx, gy, (k * 7) % 20, (k * 11) % 20, 20 + ((k * 13 + f * 3) % 30));
      px(ctx, p.x, p.y, 1, 1, 'rgba(255,244,214,0.7)');
    }
  }, 4, 2);
}

export function chapterSprite(it: IsoItem): ChapterSprite | null {
  switch (it.kind) {
    case 'telescopeBroken': return telescopeBroken();
    case 'telescopeLarge': return telescopeLarge();
    case 'telescopeTube': return telescopeTube(it);
    case 'pipe': return pipe(it);
    case 'paperRoll': return paperRoll(it);
    case 'journalBook': return journalBook(it);
    case 'lectern': return lectern();
    case 'coatRack': return coatRack();
    case 'recordCase': return recordCase(it);
    case 'foundersBook': return foundersBook();
    case 'dustMotes': return dustMotes();
    default: return null;
  }
}
