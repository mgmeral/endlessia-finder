import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { BOXES, layout019 } from './variant';

/**
 * CHAPTER-019 map: a museum of stamps and post. What changes with progress: the post box with its flag
 * up, the hand stamps with ink on them, the wall of pigeonholes that rolls apart, and the record case.
 *
 *                      (1,0) E waiting letters
 *                        ⌂  the pigeonholes at B's NE wall
 *   (0,1) A boxes ─ (1,1) B postmark hall ─ (2,1) C stamp room
 *                        │
 *                     (1,2) D postmaster's office
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-019', 0x0b19, x, y, kind, parts);

export function chapter019Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const done = has('letter-home');
  const { mine } = layout019(view.variant ?? 0);

  const hall = cell(1, 1, 'gallery', {
    ne: done ? door(56) : WALL,
    nw: door(56),
    wall: { base: '#7f9aa6', trim: '#2f4453' },
    floor: { kind: 'wood', base: '#b58d5e', alt: '#aa8255', seam: '#775433' },
    art: [art('nw', 84, 44, 'meridianSeal', 'b-seal'), art('nw', 20, 52, 'postPoster', 'b-poster')],
    items: [
      ...(done ? [item('sortLeaf', 24, 1, 20, 6, 'b-wall', { side: 0 }), item('sortLeaf', 84, 1, 20, 6, 'b-wall', { side: 1 })] : [item('sortWall', 44, 1, 40, 6, 'b-wall')]),
      item('rug', 32, 26, 62, 46, null, { c: '#8a3f3a' }),
      item('markTable', 40, 34, 46, 24, 'b-table', { ink: has('inked'), done }),
      item('postSacks', 8, 84, 24, 16, 'b-sacks'),
      item('parcelScale', 92, 82, 11, 11, 'b-scale'),
    ],
  });

  const boxes = cell(0, 1, 'gallery', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#d3bc8c', trim: '#6b4a2c' },
    floor: { kind: 'checker', base: '#ddd3bd', alt: '#56707f', seam: '#8f8a7a' },
    art: [art('ne', 26, 52, 'uniformHook', 'a-uniform')],
    items: [
      item('parcelPile', 78, 5, 24, 16, 'a-parcels'),
      ...BOXES.map(([i, j], v) =>
        v === mine ? item('postBox', i, j, 11, 11, 'a-ink-box', { v, flag: has('ink-found') ? 'down' : 'up', open: has('ink-found') }) : item('postBox', i, j, 11, 11, 'a-boxes', { v, flag: 'down' }),
      ),
      item('mailCart', 6, 88, 34, 14, 'a-cart'),
    ],
  });

  const stamps = cell(2, 1, 'gallery', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#b98074', trim: '#5a332c' },
    floor: { kind: 'wood', base: '#a8865f', alt: '#9d7c56', seam: '#6a5033' },
    art: [art('ne', 8, 52, 'bigStamps', 'c-stamps'), art('ne', 66, 53, 'markChart', 'c-guide')],
    items: [
      item('rug', 40, 36, 50, 44, null, { c: '#4a6a7a' }),
      item('stampPress', 48, 44, 30, 20, 'c-press'),
      item('stampLens', 10, 26, 20, 16, 'c-lens'),
      item('looseStamp', 82, 86, 9, 7, 'c-stamp', { flush: true }),
      item('postSacks', 8, 88, 24, 16, null),
      item('floorLamp', 96, 30, 6, 6, null),
    ],
  });

  const office = cell(1, 2, 'home', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#8fa585', trim: '#3c4f3d' },
    floor: { kind: 'wood', base: '#b48a58', alt: '#a97f4f', seam: '#745031' },
    art: [art('nw', 34, 52, 'routeMap', 'd-map'), art('ne', 86, 52, 'postNotice', 'd-circular')],
    items: [
      item('pigeonLoft', 6, 8, 18, 14, 'd-loft'),
      item('rug', 34, 34, 56, 46, null, { c: '#7a4a35' }),
      item('postDesk', 44, 42, 34, 18, 'd-desk'),
      item('roundStool', 58, 66, 6, 6, null),
      item('parcelPile', 8, 86, 24, 16, null),
      item('sideTable', 90, 60, 14, 11, null),
      item('telegraph', 93, 63, 6, 5, null, { lift: 12 }),
    ],
  });

  const waiting = cell(1, 0, 'library', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#66718f', trim: '#2f3852' },
    floor: { kind: 'wood', base: '#8f7657', alt: '#856c4f', seam: '#55432e' },
    art: [art('nw', 24, 52, 'threadMap', 'e-threads'), art('ne', 14, 52, 'letterShelf', 'e-holes')],
    items: [
      item('rug', 36, 24, 44, 34, null, { c: '#4a3f63' }),
      item('twoLetters', 46, 32, 24, 14, 'e-two'),
      item('letterBasket', 84, 8, 14, 14, 'e-basket'),
      item('recordCase', 48, 66, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('sideTable', 86, 44, 14, 10, null),
      item('sealedLetter', 90, 47, 6, 4, 'e-letter', { lift: 12 }),
      item('floorLamp', 32, 66, 6, 6, null),
      item('postSacks', 6, 88, 24, 16, null),
    ],
  });

  return [waiting, boxes, hall, stamps, office];
}
