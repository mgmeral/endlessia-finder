import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { POTS, layout024 } from './variant';

/**
 * CHAPTER-024 map: the humming house behind the hill. What changes with progress: the sunflower that
 * cannot sleep, the garden table (without its sun, with it, with four flags), the four bees of the
 * hive, the wax door, and the record case.
 *
 *                     (1,0) E candles
 *                        ⌂  the wax door at B's NE wall
 *   (0,1) A kitchen ─── (1,1) B hive ─── (2,1) C school
 *                        │
 *                     (1,2) D sunflowers
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-024', 0x0b24, x, y, kind, parts);

export function chapter024Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const done = has('dance-read');
  const { mine, night, sun, answer } = layout024(view.variant ?? 0);
  const places = (ids: string[]) => night.flowers.filter((f) => ids.includes(f.id)).map((f) => `${f.hour}.${f.ring}`).join();

  const hive = cell(1, 1, 'farmyard', {
    ne: done ? door(56) : WALL,
    nw: door(56),
    wall: { base: '#e3bf7c', trim: '#7a4c22' },
    floor: { kind: 'wood', base: '#b58a56', alt: '#a97f4d', seam: '#72502c' },
    art: [
      art('ne', 41, 57, done ? 'openWaxDoor' : 'waxDoor', 'b-door'),
      art('ne', 82, 48, 'meridianSeal', 'b-seal'),
    ],
    items: [
      item('glassHive', 2, 6, 12, 34, 'b-hive', { dance: has('sun-in') && !done, done }),
      item('rug', 32, 32, 52, 52, null, { c: '#7a5a34' }),
      item('gardenTable', 40, 40, 34, 34, 'b-table', { flowers: places(night.flowers.map((f) => f.id)), flags: done ? places(answer) : '', sun: has('sun-in') ? (done ? sun : 0) : -1 }),
      item('beeShoes', 86, 12, 14, 7, 'b-shoes'),
      item('sideTable', 6, 80, 14, 10, null),
      item('beeSmoker', 8, 81, 10, 7, 'b-smoker', { lift: 12 }),
      item('floorLamp', 94, 88, 6, 6, null),
    ],
  });

  const kitchen = cell(0, 1, 'home', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#efd9a8', trim: '#8a5a2c' },
    floor: { kind: 'checker', base: '#e8d2a0', alt: '#d2a862', seam: '#a8803f' },
    art: [],
    items: [
      item('honeyShelf', 8, 1, 38, 8, 'a-jars'),
      item('beeSuit', 58, 4, 13, 10, 'a-suit'),
      item('honeyBear', 86, 10, 12, 12, 'a-bear'),
      item('rug', 30, 36, 48, 40, null, { c: '#c77f2e' }),
      item('honeyDesk', 42, 48, 24, 14, 'a-ledger'),
      item('roundStool', 52, 68, 6, 6, null),
      item('honeySpinner', 6, 58, 17, 17, 'a-spinner'),
      item('floorLamp', 6, 30, 6, 6, null),
    ],
  });

  const school = cell(2, 1, 'school', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#a9c3b4', trim: '#4a6a5a' },
    floor: { kind: 'wood', base: '#c59a66', alt: '#b98e5b', seam: '#82603a' },
    art: [art('ne', 8, 55, 'danceBoard', 'c-chart'), art('ne', 74, 48, 'beeClass', 'c-class')],
    items: [
      item('beeDesks', 28, 36, 40, 34, 'c-desks'),
      item('flowerModel', 80, 34, 18, 18, 'c-model'),
      item('sideTable', 78, 80, 14, 10, null),
      item('beeReport', 81, 82, 8, 6, 'c-report', { lift: 12 }),
      item('floorLamp', 8, 88, 6, 6, null),
      item('bookPile', 90, 8, 10, 10, null),
    ],
  });

  const garden = cell(1, 2, 'garden', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#46658a', trim: '#2c4a34' },
    floor: { kind: 'grass', base: '#5f8a4c', alt: '#568044', seam: '#3f6434' },
    art: [art('nw', 34, 50, 'beeWeather', 'd-weather')],
    items: [
      ...POTS.map(([i, j], n) => {
        const here = n === mine;
        return item('sunPot', i, j, 10, 10, here ? 'd-awake' : 'd-flowers', { n, awake: here && !has('sun-found') });
      }),
      item('beeBath', 78, 70, 15, 15, 'd-bath'),
      item('shushGnome', 88, 38, 9, 9, 'd-gnome'),
      item('stormLantern', 70, 88, 6, 6, null),
    ],
  });

  const candles = cell(1, 0, 'textile', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#8a5f3a', trim: '#46301c' },
    floor: { kind: 'wood', base: '#a07446', alt: '#946a3f', seam: '#5f4024' },
    art: [],
    items: [
      item('candleRack', 16, 2, 44, 9, 'e-candles'),
      item('orderShelf', 1, 28, 9, 40, 'e-books'),
      item('candleBoxes', 78, 6, 20, 18, 'e-boxes'),
      item('rug', 34, 34, 40, 40, null, { c: '#8a3a2e' }),
      item('queenThrone', 48, 42, 12, 12, 'e-queen'),
      item('recordCase', 82, 48, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('sideTable', 62, 82, 14, 10, null),
      item('sealedLetter', 66, 85, 6, 4, 'e-letter', { lift: 12 }),
      item('stormLantern', 12, 84, 6, 6, null),
    ],
  });

  return [candles, kitchen, hive, school, garden];
}
