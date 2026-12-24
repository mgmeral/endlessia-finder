import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { SEATS, layout021 } from './variant';

/**
 * CHAPTER-021 map: an old cinema. What changes with progress: the seat that is down, the projector
 * (without its crank, with an open drawer, running), the screen that rolls up from a door, and the
 * record case.
 *
 *                     (1,0) E behind the screen
 *                        ⌂  the screen at B's NE wall
 *   (0,1) A balcony ─ (1,1) B hall ─ (2,1) C cutting room
 *                        │
 *                     (1,2) D the pianist's room
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-021', 0x0b21, x, y, kind, parts);

export function chapter021Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const done = has('film-run');
  const { mine } = layout021(view.variant ?? 0);

  const hall = cell(1, 1, 'cinema', {
    ne: done ? door(56) : WALL,
    nw: door(56),
    wall: { base: '#7a3b45', trim: '#371820' },
    floor: { kind: 'wood', base: '#8a5f48', alt: '#805742', seam: '#51362a' },
    art: [
      done ? art('ne', 36, 59, 'rolledScreen', 'b-screen') : art('ne', 36, 54, 'filmScreen', 'b-screen'),
      art('ne', 91, 48, 'meridianSeal', 'b-seal'),
      art('nw', 8, 51, 'comingSoon', 'b-coming'),
    ],
    items: [
      item('rug', 44, 16, 32, 88, null, { c: '#a8353f' }),
      item('filmProjector', 50, 46, 16, 28, 'b-projector', { cranked: has('cranked'), run: done }),
      ...[[18, 34], [30, 34], [82, 34], [94, 34], [18, 82], [30, 82], [82, 60], [94, 60]].map(([i, j]) => item('cinemaSeat', i, j, 8, 8, null)),
      item('sideTable', 86, 86, 14, 10, null),
      item('usherTorch', 89, 88, 9, 5, 'b-torch', { lift: 12 }),
    ],
  });

  const balcony = cell(0, 1, 'cinema', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#4f5f7a', trim: '#232c3c' },
    floor: { kind: 'wood', base: '#9a7350', alt: '#8f6a49', seam: '#5c422c' },
    art: [art('ne', 34, 54, 'flamePoster', 'a-poster')],
    items: [
      item('rug', 18, 28, 66, 58, null, { c: '#7c2f3a' }),
      item('popcornStand', 72, 4, 12, 10, 'a-corn'),
      item('sideTable', 6, 8, 14, 10, null),
      item('operaGlasses', 10, 10, 7, 6, 'a-glasses', { lift: 12 }),
      ...SEATS.map(([i, j], n) => {
        const down = n === mine && !has('crank-found');
        return item('balconySeat', i, j, 11, 13, n === mine ? 'a-crank-seat' : 'a-seats', { n: n === mine ? 50 : 41 + n, down });
      }),
      item('floorLamp', 6, 92, 6, 6, null),
    ],
  });

  const cutting = cell(2, 1, 'photo', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#5d7f7a', trim: '#26403d' },
    floor: { kind: 'checker', base: '#d6d0c0', alt: '#6d7f7c', seam: '#8e8a7e' },
    art: [art('ne', 26, 52, 'spliceRules', 'c-rules')],
    items: [
      item('reelShelf', 1, 6, 9, 44, 'c-reels'),
      item('rug', 34, 34, 60, 42, null, { c: '#3f4a5f' }),
      item('spliceTable', 42, 44, 40, 18, 'c-table'),
      item('roundStool', 58, 66, 6, 6, null),
      item('filmBin', 84, 8, 16, 12, 'c-bin'),
      item('filmBit', 78, 86, 9, 7, 'c-film-bit', { flush: true }),
      item('floorLamp', 94, 30, 6, 6, null),
      item('strapSuitcase', 24, 90, 10, 6, null, { c: '#5a4636' }),
    ],
  });

  const pianist = cell(1, 2, 'music', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#b98a5c', trim: '#573a22' },
    floor: { kind: 'wood', base: '#a67d55', alt: '#9b734d', seam: '#664a30' },
    art: [art('ne', 8, 50, 'quietSign', 'd-sign')],
    items: [
      item('uprightPiano', 1, 34, 17, 40, 'd-piano'),
      item('metronome', 4, 60, 6, 6, 'd-metronome', { lift: 34 }),
      item('rug', 22, 30, 44, 48, null, { c: '#3f5f5a' }),
      item('roundStool', 26, 51, 6, 6, null),
      item('musicStand', 30, 28, 10, 9, 'd-notes'),
      item('soundChest', 76, 34, 22, 14, 'd-chest'),
      item('milkBowl', 60, 88, 10, 9, 'd-bowl', { flush: true }),
      item('armchair', 86, 74, 10, 10, null),
      item('floorLamp', 10, 90, 6, 6, null),
    ],
  });

  const behind = cell(1, 0, 'home', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#5a5668', trim: '#26232f' },
    floor: { kind: 'wood', base: '#93714f', alt: '#886847', seam: '#574029' },
    art: [art('ne', 10, 52, 'paperMoon', 'e-window'), art('ne', 72, 51, 'backDoor', 'e-back-door')],
    items: [
      item('rug', 26, 26, 56, 46, null, { c: '#6a3f4a' }),
      item('poleLamp', 50, 30, 9, 9, 'e-lamp'),
      item('stepStool', 48, 42, 11, 13, 'e-stool'),
      item('starCat', 26, 58, 13, 11, 'e-cat'),
      item('recordCase', 80, 56, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('sideTable', 62, 84, 14, 10, null),
      item('sealedLetter', 66, 87, 6, 4, 'e-letter', { lift: 12 }),
      item('strapSuitcase', 10, 84, 10, 6, null, { c: '#4a4f5a' }),
    ],
  });

  return [behind, balcony, hall, cutting, pianist];
}
