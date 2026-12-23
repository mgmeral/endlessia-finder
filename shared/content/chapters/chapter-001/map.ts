import type { IsoCell, IsoItem, WallArt, WallSpec } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';

/**
 * CHAPTER-001 map (05 §2, CH001-001): five hand-made rooms in their own coordinate space. What the
 * rooms look like depends on progress (the archive door, the opened tube, the inscription, the
 * empty case), so the map is a function of the player's flags and reveals.
 *
 *            (1,0) E archive
 *               │  locked door in A's NE wall
 *   (1,1) A entrance hall ── (2,1) B workshop
 *               │                   │
 *   (1,2) C library ───────── (2,2) D observation room
 */

export interface MapView {
  flags: readonly string[];
  reveals: Readonly<Record<string, unknown>>;
}

const item = (kind: string, i: number, j: number, a: number, b: number, iid: string | null, p: IsoItem['p'] = {}): IsoItem => ({
  kind,
  i,
  j,
  a,
  b,
  p: iid ? { ...p, iid } : p,
});
const art = (wall: 'ne' | 'nw', at: number, z: number, asset: string, iid: string | null, p: WallArt['p'] = {}): WallArt => ({
  wall,
  at,
  z,
  asset,
  p: iid ? { ...p, iid } : p,
});
const WALL: WallSpec = { kind: 'wall', door: 0 };
const door = (at: number): WallSpec => ({ kind: 'door', door: at });

function cell(x: number, y: number, room: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>): IsoCell {
  return {
    x,
    y,
    seed: 0x0b5e + x * 31 + y,
    conceptId: 0,
    templateId: `chapter-001:${x},${y}`,
    room,
    outdoor: false,
    people: [],
    story: { id: 'chapter', a: '' },
    ...parts,
  };
}

const STONE = { base: '#cfc4b0', trim: '#6d5a4b' };
const NIGHT = { base: '#3d4766', trim: '#c9a25b' };

export function chapter001Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const archiveOpen = has('archive-open');
  const order = (view.reveals['rv-inscription'] as { symbols?: string[] } | null | undefined)?.symbols;

  const hall = cell(1, 1, 'gallery', {
    ne: archiveOpen ? door(56) : WALL,
    nw: WALL,
    wall: STONE,
    floor: { kind: 'checker', base: '#e8e2d6', alt: '#e8e2d6', seam: '#5b5048' },
    art: [
      art('ne', 18, 40, 'plaque', 'a-plaque'),
      ...(archiveOpen ? [] : [art('ne', 56, 40, 'archiveDoor', 'a-archive-door')]),
      art('ne', 57, 55, 'meridianSeal', 'a-meridian-seal'),
      art('ne', 76, 32, 'keypad', 'a-keypad'),
      art('nw', 24, 46, 'window', null, { sky: 'night' }),
      art('nw', 76, 46, 'window', null, { sky: 'night', v: 3 }),
    ],
    items: [
      item('lectern', 84, 66, 10, 8, 'a-visitor-book'),
      item('bench', 6, 44, 7, 20, 'a-bench', { c: '#5d4037', axis: 'y' }),
      item('coatRack', 8, 14, 4, 4, 'a-coat-rack'),
      item('plant', 94, 10, 8, 8, null, { v: 2 }),
    ],
  });

  const workshop = cell(2, 1, 'carpentry', {
    ne: WALL,
    nw: door(40),
    wall: { base: '#b9a58a', trim: '#5d4037' },
    floor: { kind: 'wood', base: '#9c7a54', alt: '#8d6c48', seam: '#6b4f33' },
    art: [art('ne', 70, 46, 'window', null, { sky: 'night', v: 1 }), art('nw', 76, 48, 'pegboard', 'b-pegboard')],
    items: [
      item('workbench', 14, 4, 26, 12, 'b-workbench', { v: 3 }),
      item('pipe', 16, 7, 8, 3, 'b-tube-1', { lift: 17 }),
      item('paperRoll', 24, 11, 8, 3, 'b-roll', { lift: 17 }),
      item('telescopeTube', 31, 6, 8, 3, 'b-telescope-tube', { lift: 17, open: has('tube-opened') }),
      item('pipe', 30, 12, 8, 3, 'b-tube-2', { lift: 17 }),
      item('telescopeBroken', 56, 44, 20, 12, 'b-telescope'),
      item('globe', 72, 22, 8, 8, 'b-globe'),
      item('cabinet', 88, 4, 12, 8, 'b-cabinet', { v: 1 }),
    ],
  });

  const library = cell(1, 2, 'library', {
    ne: door(40),
    nw: WALL,
    wall: { base: '#7b5e45', trim: '#3e2a1c' },
    floor: { kind: 'carpet', base: '#7a2e2e', alt: '#6e2828', seam: '#5a2020' },
    art: [art('nw', 22, 46, 'symbolChart', 'c-symbol-chart'), art('ne', 96, 48, 'painting', null, { v: 1 })],
    items: [
      item('bookshelf', 4, 3, 20, 7, 'c-shelves', { dark: true, v: 11 }),
      item('bookshelf', 62, 3, 20, 7, 'c-shelves', { dark: true, v: 23 }),
      item('bookshelf', 3, 56, 7, 20, 'c-shelves', { dark: true, v: 37, axis: 'y' }),
      item('bookshelf', 3, 80, 7, 20, 'c-shelves', { dark: true, v: 41, axis: 'y' }),
      item('readingTable', 40, 58, 26, 12, 'c-reading-table'),
      item('journalBook', 44, 61, 6, 4, 'c-astronomy-journal', { lift: 14 }),
      item('foundersBook', 58, 61, 3, 4, 'c-founders-book', { lift: 14 }),
      item('libraryLadder', 86, 4, 6, 4, 'c-ladder'),
      item('armchair', 88, 70, 10, 10, 'c-armchair'),
    ],
  });

  const observation = cell(2, 2, 'gallery', {
    ne: door(56),
    nw: door(40),
    wall: NIGHT,
    floor: { kind: 'wood', base: '#4b3a2f', alt: '#433328', seam: '#2f241c' },
    art: [
      art('ne', 14, 46, 'starChart', 'd-star-chart', { v: 1 }),
      art('ne', 32, 46, 'starChart', 'd-star-chart', { v: 2 }),
      order ? art('ne', 86, 38, 'inscription', 'd-faint-marks', { order: order.join(',') }) : art('ne', 86, 38, 'faintMarks', 'd-faint-marks'),
      art('nw', 14, 46, 'starChart', 'd-star-chart', { v: 3 }),
      art('nw', 72, 44, 'painting', 'd-astro-drawing', { v: 0 }),
    ],
    items: [item('telescopeLarge', 50, 40, 24, 16, 'd-main-telescope'), item('armchair', 88, 80, 10, 10, null)],
  });

  const archive = cell(1, 0, 'library', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#8a8170', trim: '#4a4237' },
    floor: { kind: 'tile', base: '#a39b8b', alt: '#a39b8b', seam: '#7d7668' },
    art: [art('nw', 40, 44, 'painting', null, { v: 3 })],
    items: [
      item('cabinet', 10, 4, 12, 8, 'e-shelves', { v: 3 }),
      item('cabinet', 24, 4, 12, 8, 'e-shelves', { v: 3 }),
      item('cabinet', 4, 30, 8, 12, 'e-shelves', { v: 2, axis: 'y' }),
      item('crate', 84, 16, 8, 8, 'e-boxes', { goods: 0 }),
      item('crate', 90, 28, 8, 8, 'e-boxes', { goods: 0 }),
      item('recordCase', 56, 54, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('desk', 20, 80, 24, 12, 'e-desk-note', { c: '#5d4037', monitors: 0, v: 7 }),
    ],
  });

  return [archive, hall, workshop, library, observation];
}

/** The interaction id of a picked object (engine pick ids: `i<k>` items, `a<k>` wall art). */
export function iidOf(c: IsoCell, pickId: string): string | null {
  const k = Number(pickId.slice(1));
  const v = pickId[0] === 'i' ? c.items[k]?.p.iid : pickId[0] === 'a' ? c.art[k]?.p.iid : undefined;
  return typeof v === 'string' ? v : null;
}
