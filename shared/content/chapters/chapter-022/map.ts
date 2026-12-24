import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { missing } from './board';
import { VATS, layout022 } from './variant';

/**
 * CHAPTER-022 map: a weaver's workshop. What changes with progress: the vat with the small boat, the
 * loom (without its shuttle, with an open box of cards, with a whole carpet), the curtain, and the
 * record case.
 *
 *                     (1,0) E night room
 *                        ⌂  the curtain at B's NE wall
 *   (0,1) A yarn ─── (1,1) B loom ─── (2,1) C cards
 *                        │
 *                     (1,2) D dye house
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-022', 0x0b22, x, y, kind, parts);

export function chapter022Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const done = has('carpet-done');
  const { mine, carpet, rule } = layout022(view.variant ?? 0);
  const knots = [...carpet.rows, ...(done ? missing(carpet.rows, rule) : [])].join();

  const hall = cell(1, 1, 'textile', {
    ne: done ? door(56) : WALL,
    nw: door(56),
    wall: { base: '#c99f6c', trim: '#5f4226' },
    floor: { kind: 'wood', base: '#a07850', alt: '#956e48', seam: '#604429' },
    art: [
      art('ne', 16, 47, 'sampleBoard', 'b-samples'),
      art('ne', 41, 57, done ? 'pulledCurtain' : 'woolCurtain', 'b-curtain'),
      art('ne', 80, 48, 'meridianSeal', 'b-seal'),
    ],
    items: [
      item('carpetLoom', 1, 2, 13, 42, 'b-loom', { knots, threaded: has('threaded') }),
      item('weaverBench', 22, 10, 8, 20, 'b-books'),
      item('rug', 46, 14, 22, 88, null, { c: '#8a3a40' }),
      item('sideTable', 82, 24, 14, 10, null),
      item('carpetShears', 84, 25, 10, 8, 'b-shears', { lift: 12 }),
      item('knitBasket', 86, 78, 8, 8, null, { v: 2 }),
      item('floorLamp', 6, 92, 6, 6, null),
      item('roundStool', 30, 86, 6, 6, null),
    ],
  });

  const yarn = cell(0, 1, 'textile', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#7d8f7a', trim: '#33402f' },
    floor: { kind: 'wood', base: '#b08a5e', alt: '#a58055', seam: '#6c5033' },
    art: [],
    items: [
      item('yarnShelf', 1, 8, 9, 46, 'a-shelf'),
      item('orderDesk', 56, 6, 16, 14, 'a-order'),
      item('rug', 30, 34, 54, 44, null, { c: '#c9b088' }),
      item('spinningWheel', 34, 36, 17, 9, 'a-wheel'),
      item('jumperSheep', 58, 54, 16, 10, 'a-sheep'),
      item('knitBasket', 24, 76, 9, 9, 'a-basket', { v: 1 }),
      item('armchair', 10, 72, 10, 10, null),
      item('floorLamp', 92, 8, 6, 6, null),
    ],
  });

  const cards = cell(2, 1, 'textile', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#5f7f8c', trim: '#273a44' },
    floor: { kind: 'checker', base: '#dbd2bd', alt: '#8f9a92', seam: '#968f7e' },
    art: [art('ne', 24, 53, 'cardChart', 'c-rules')],
    items: [
      item('cardRack', 1, 4, 9, 40, 'c-chain'),
      item('rug', 36, 32, 54, 44, null, { c: '#3f5566' }),
      item('cardPunch', 50, 42, 18, 14, 'c-punch'),
      item('dotBox', 78, 60, 12, 10, 'c-dots'),
      item('sideTable', 84, 14, 14, 10, null),
      item('eyeBead', 90, 17, 5, 5, 'c-bead', { lift: 12 }),
      item('roundStool', 54, 64, 6, 6, null),
      item('floorLamp', 12, 90, 6, 6, null),
    ],
  });

  const dye = cell(1, 2, 'textile', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#a9b0a2', trim: '#434a40' },
    floor: { kind: 'tile', base: '#b9b2a2', alt: '#aca594', seam: '#837c6d' },
    art: [art('ne', 8, 48, 'dyeRecipes', 'd-recipes')],
    items: [
      item('skeinLine', 2, 6, 7, 50, 'd-line'),
      ...VATS.map(([i, j], n) => {
        const here = n === mine;
        return item('dyeVat', i, j, 14, 14, here ? 'd-shuttle-vat' : 'd-vats', { c: n, boat: here && !has('shuttle-found'), rings: here && has('shuttle-found') });
      }),
      item('sideTable', 10, 82, 14, 10, null),
      item('wetGloves', 13, 84, 8, 7, 'd-gloves', { lift: 12 }),
      item('floorLamp', 92, 10, 6, 6, null),
    ],
  });

  const night = cell(1, 0, 'home', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#4f5a7a', trim: '#1f2740' },
    floor: { kind: 'wood', base: '#8f6c4a', alt: '#846343', seam: '#543c26' },
    art: [art('ne', 62, 52, 'hillWindow', 'e-window')],
    items: [
      item('carpetRolls', 2, 14, 18, 24, 'e-rolls'),
      item('rug', 32, 26, 50, 46, null, { c: '#6a3f52' }),
      item('nightLoom', 34, 30, 8, 28, 'e-night-loom', { done: 22 }),
      item('stepStool', 48, 38, 11, 13, null),
      item('sideTable', 14, 66, 14, 10, null),
      item('candleLantern', 15, 67, 12, 8, 'e-lamp', { lift: 12 }),
      item('recordCase', 78, 48, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('sideTable', 60, 84, 14, 10, null),
      item('sealedLetter', 64, 87, 6, 4, 'e-letter', { lift: 12 }),
      item('armchair', 84, 82, 10, 10, null),
    ],
  });

  return [night, yarn, hall, cards, dye];
}
