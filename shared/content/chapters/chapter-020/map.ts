import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { ROOMS } from './board';
import { PILES, layout020 } from './variant';

/**
 * CHAPTER-020 map: the house of the architect. What changes with progress: the pile of books that keeps
 * the cardboard door, the model (dark, with its front door, all lit), the drawn door that opens for
 * real, and the record case.
 *
 *                      (1,0) E the long table
 *                        ⌂  the drawn door at B's NE wall
 *   (0,1) A entry ─ (1,1) B study ─ (2,1) C library
 *                        │
 *                     (1,2) D model workshop
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-020', 0x0b20, x, y, kind, parts);

export function chapter020Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const done = has('house-lit');
  const { mine, model, right } = layout020(view.variant ?? 0);

  const study = cell(1, 1, 'library', {
    ne: done ? door(56) : WALL,
    nw: door(56),
    wall: { base: '#6f8f8a', trim: '#2d4442' },
    floor: { kind: 'wood', base: '#b98f60', alt: '#ae8457', seam: '#785535' },
    art: [
      art('ne', 90, 48, 'meridianSeal', 'b-seal'),
      ...(done ? [] : [art('ne', 50, 53, 'drawnDoor', 'b-drawn-door')]),
      art('nw', 5, 52, 'fiftyPlans', 'b-plans'),
    ],
    items: [
      ...(done ? [item('paperLeaf', 77, 1, 5, 14, 'b-drawn-door')] : []),
      item('drawingDesk', 14, 8, 26, 16, 'b-desk'),
      item('rug', 24, 28, 76, 62, null, { c: '#7a3f3a' }),
      item('roomModel', 34, 34, 54, 46, 'b-model', {
        rooms: model.rooms.map((id) => ROOMS.indexOf(id as (typeof ROOMS)[number])).join(),
        doors: (done ? right : model.doors).join(),
        front: `${model.front.at},${model.front.side}`,
        door: has('front-door'),
        done,
      }),
      item('roundStool', 50, 86, 6, 6, null),
      item('floorLamp', 96, 88, 6, 6, null),
    ],
  });

  const entry = cell(0, 1, 'home', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#d6b98f', trim: '#6b4a30' },
    floor: { kind: 'checker', base: '#e2d8c4', alt: '#7c5a4a', seam: '#988c7a' },
    art: [art('nw', 44, 54, 'houseDoor', 'a-door'), art('ne', 12, 50, 'hallMirror', 'a-mirror')],
    items: [
      item('rug', 6, 40, 26, 30, null, { c: '#5b6b4a' }),
      item('coatStand', 8, 14, 8, 8, 'a-coats'),
      item('slipperRow', 40, 3, 62, 9, 'a-slippers'),
      item('mailTable', 56, 32, 30, 16, 'a-mail'),
      item('umbrellaStand', 8, 88, 8, 8, null),
      item('strapSuitcase', 30, 86, 10, 6, null, { c: '#4f5a48' }),
      item('floorLamp', 94, 34, 6, 6, null),
    ],
  });

  const library = cell(2, 1, 'library', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#9a6f56', trim: '#4a2f22' },
    floor: { kind: 'wood', base: '#a27f58', alt: '#97754f', seam: '#664a30' },
    art: [],
    items: [
      item('handleShelf', 8, 1, 46, 8, 'c-shelf'),
      item('ironStove', 88, 5, 9, 9, 'c-stove'),
      item('rug', 48, 44, 52, 40, null, { c: '#4f5f7a' }),
      item('armchair', 84, 56, 10, 10, 'c-chair'),
      item('sideTable', 62, 56, 14, 10, null),
      item('ledgerBook', 66, 59, 6, 4, 'c-neighbours', { lift: 12 }),
      item('floorLamp', 98, 50, 6, 6, null),
      ...PILES.map(([i, j], v) =>
        v === mine ? item('bookPile', i, j, 11, 11, 'c-door-pile', { v, mark: !has('door-found'), here: true }) : item('bookPile', i, j, 11, 11, 'c-piles', { v }),
      ),
    ],
  });

  const workshop = cell(1, 2, 'mechanic', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#c9a94f', trim: '#5f4a1f' },
    floor: { kind: 'wood', base: '#b99a70', alt: '#ae8f66', seam: '#7a5f3e' },
    art: [art('nw', 34, 52, 'modelRules', 'd-rules')],
    items: [
      item('emptyBoxes', 80, 4, 24, 18, 'd-boxes'),
      item('rollRack', 8, 3, 30, 9, null),
      item('rug', 32, 36, 54, 44, null, { c: '#4a6b6a' }),
      item('cutTable', 46, 46, 26, 14, 'd-bench'),
      item('peopleTable', 12, 82, 24, 13, 'd-people'),
      item('pencilStub', 78, 88, 9, 5, 'd-pencil', { flush: true }),
      item('floorLamp', 96, 46, 6, 6, null),
    ],
  });

  const table = cell(1, 0, 'home', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#8a4f4a', trim: '#40221f' },
    floor: { kind: 'wood', base: '#a5805a', alt: '#9a7550', seam: '#674930' },
    art: [art('ne', 34, 53, 'longTablePhoto', 'e-portrait')],
    items: [
      item('rug', 8, 34, 96, 46, null, { c: '#3f4f6b' }),
      item('longTable', 12, 40, 80, 32, 'e-table'),
      item('guestChair', 94, 52, 10, 10, 'e-chair'),
      item('recordCase', 40, 88, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('floorLamp', 28, 92, 6, 6, null),
      item('sideTable', 68, 88, 14, 10, null),
      item('sealedLetter', 72, 91, 6, 4, 'e-letter', { lift: 12 }),
    ],
  });

  return [table, entry, study, library, workshop];
}
