import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { layout004, SUITCASES } from './variant';

/**
 * CHAPTER-004 map: a small railway station. What changes with progress: the hands of the clock, the
 * shutter of the left-luggage room, the roped suitcase, the lost book and the record case.
 *
 *   (0,1) E left luggage ═╪═ (1,1) A waiting hall ───── (2,1) B ticket office
 *              shutter in A's NW wall    │                       │
 *                          (1,2) C platform ───────── (2,2) D station master
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-004', 0x0e27, x, y, kind, parts);

const CREAM = { base: '#c9b98f', trim: '#4a5b3f' };
const GREEN = { base: '#8c9a78', trim: '#3e3a2a' };

export function chapter004Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const set = has('clock-set');
  const { mine, train, late } = layout004(view.variant ?? 0);
  // before it is wound the hands just hang
  const time = set ? train[1] + late : 6 * 60 + 30;

  const hall = cell(1, 1, 'library', {
    ne: WALL,
    nw: set ? door(56) : WALL,
    wall: CREAM,
    floor: { kind: 'checker', base: '#cfc4a6', alt: '#7f8b7a', seam: '#5b6155' },
    art: [
      art('ne', 5, 52, 'trainBoard', 'a-board'),
      art('ne', 82, 54, 'stationClock', 'a-clock', { at: time }),
      art('ne', 90, 16, 'plaque', 'a-plaque'),
      // the wire from the shutter to the clock
      art('ne', 5, 55, 'wallWire', null),
      art('nw', 5, 55, 'wallWire', null, { w: 26 }),
      ...(set ? [] : [art('nw', 56, 40, 'rollerShutter', 'a-shutter')]),
      art('nw', 65, 55, 'meridianSeal', 'a-seal'),
      art('nw', 22, 46, 'oldPoster', null),
    ],
    items: [
      item('ironStove', 3, 94, 9, 9, 'a-stove'),
      item('waitingBench', 36, 34, 26, 8, 'a-benches'),
      item('waitingBench', 36, 60, 26, 8, 'a-benches'),
      item('strapSuitcase', 68, 60, 10, 6, null, { c: '#6a4a34' }),
      item('plant', 74, 5, 8, 8, null),
    ],
  });

  const tickets = cell(2, 1, 'library', {
    ne: WALL,
    nw: door(56),
    wall: GREEN,
    floor: { kind: 'wood', base: '#8a6a48', alt: '#7f6141', seam: '#5a432c' },
    art: [art('ne', 26, 48, 'ticketRack', 'b-rack'), art('ne', 56, 46, 'oldPoster', null, { v: 1 })],
    items: [
      item('lostShelf', 74, 3, 26, 9, 'b-shelf'),
      item('ticketCounter', 22, 34, 40, 10, 'b-counter'),
      item('sideTable', 74, 40, 14, 10, null),
      item('lostBook', 77, 43, 6, 5, 'b-book', { lift: 12, open: has('ticket-found') }),
      item('sideTable', 32, 76, 14, 10, null),
      item('dutyLog', 35, 78, 8, 6, 'b-register', { lift: 12 }),
      item('armchair', 8, 84, 10, 10, null),
      item('steamerTrunk', 88, 78, 12, 16, null),
    ],
  });

  const platform = cell(1, 2, 'metro', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#9a7d63', trim: '#3f4a44' },
    floor: { kind: 'concrete', base: '#a49b8b', alt: '#9b9283', seam: '#736b5f' },
    art: [art('ne', 36, 55, 'stationSign', 'c-sign'), art('nw', 26, 46, 'oldPoster', null, { v: 1 }), art('nw', 44, 46, 'oldPoster', null)],
    items: [
      item('platformLamp', 6, 24, 5, 5, 'c-lamp'),
      item('platformLamp', 96, 24, 5, 5, 'c-lamp'),
      item('railTrack', 0, 80, 92, 22, 'c-rails', { under: true }),
      item('bufferStop', 92, 82, 10, 18, 'c-buffer'),
      ...SUITCASES.map(([i, j], k) =>
        k === mine
          ? item('strapSuitcase', i, j, 10, 6, 'c-roped-suitcase', { c: '#7d5a3c', rope: !has('key-taken'), open: has('key-taken') })
          : item('strapSuitcase', i, j, 10, 6, 'c-suitcases', { c: ['#4f5a48', '#6b3f38', '#3f4d63', '#5b4a3c', '#54483e', '#7d6a4a'][k] }),
      ),
    ],
  });

  const office = cell(2, 2, 'library', {
    ne: door(40),
    nw: door(56),
    wall: { base: '#a58a66', trim: '#46352a' },
    floor: { kind: 'wood', base: '#7a5c42', alt: '#71553c', seam: '#4d3a29' },
    art: [art('ne', 72, 46, 'hillPrint', 'd-picture')],
    items: [
      item('coatRack', 6, 6, 4, 4, 'd-coat'),
      item('bookshelf', 14, 3, 20, 7, 'd-shelf', { dark: true, v: 61 }),
      item('rug', 40, 42, 40, 32, null, { c: '#6b3b34' }),
      item('writingDesk', 48, 50, 24, 12, 'd-desk', { c: '#5d4433' }),
      item('dutyLog', 55, 53, 8, 6, 'd-log', { lift: 14 }),
      item('telegraph', 49, 53, 6, 5, 'd-telegraph', { lift: 14 }),
      item('armchair', 56, 36, 10, 10, null),
      item('ironStove', 95, 4, 9, 9, null),
      item('waitingBench', 72, 94, 26, 8, null),
    ],
  });

  const luggage = cell(0, 1, 'library', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#857763', trim: '#38302a' },
    floor: { kind: 'wood', base: '#6d553d', alt: '#654e37', seam: '#453424' },
    art: [],
    items: [
      item('trunkShelf', 6, 3, 34, 10, 'e-shelves', { v: 1 }),
      item('trunkShelf', 46, 3, 34, 10, 'e-shelves', { v: 2 }),
      item('steamerTrunk', 8, 44, 12, 16, 'e-trunk'),
      item('recordCase', 48, 48, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('sideTable', 74, 70, 14, 10, null),
      item('sealedLetter', 78, 73, 6, 4, 'e-letter', { lift: 12 }),
      item('strapSuitcase', 24, 82, 10, 6, null, { c: '#3f4d63' }),
    ],
  });

  return [luggage, hall, tickets, platform, office];
}
