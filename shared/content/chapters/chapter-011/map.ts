import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { BASKETS, layout011 } from './variant';

/**
 * CHAPTER-011 map: a manual telephone exchange. What changes with progress: the board (which cord is
 * missing, the five calls), the basket, the cabin that turns out to be a door, and the record case.
 *
 *                      (1,0) E the room of the eleventh line
 *                        ═╪═  cabin 11 in B's NE wall
 *   (0,1) A office ─── (1,1) B exchange hall ─ (2,1) C rest room
 *                         │
 *                      (1,2) D relay room
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-011', 0x0b11, x, y, kind, parts);

const SAGE = { base: '#8fa394', trim: '#3a4a40' };
const CREAM = { base: '#cdbb93', trim: '#5a4329' };

export function chapter011Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const on = has('connected');
  const { lost, mine } = layout011(view.variant ?? 0);

  const hall = cell(1, 1, 'callcenter', {
    ne: on ? door(56) : WALL,
    nw: door(56),
    wall: SAGE,
    floor: { kind: 'checker', base: '#b9b49c', alt: '#6f7f76', seam: '#56625b' },
    art: [...(on ? [] : [art('ne', 53, 44, 'cabinEleven', 'b-cabin')]), art('nw', 34, 46, 'meridianSeal', 'b-seal')],
    items: [
      item('switchboard', 4, 2, 46, 14, 'b-board', { gap: has('cords-complete') ? -1 : lost, on }),
      item('switchboard', 84, 2, 22, 14, 'b-covered', { cloth: true }),
      item('operatorChair', 14, 22, 8, 8, 'b-chairs'),
      item('operatorChair', 34, 24, 8, 8, 'b-chairs'),
      item('operatorChair', 90, 24, 8, 8, 'b-chairs'),
      item('rug', 44, 48, 44, 30, null, { c: '#5f3b3b' }),
      item('writingDesk', 54, 56, 24, 12, null, { c: '#5d4037' }),
      item('dutyLog', 62, 59, 8, 6, 'b-log', { lift: 14 }),
      item('floorLamp', 82, 58, 5, 5, null),
      item('plant', 6, 92, 8, 8, null),
      item('cabinet', 90, 90, 12, 8, null, { v: 1 }),
    ],
  });

  const office = cell(0, 1, 'lounge', {
    ne: WALL,
    nw: WALL,
    wall: CREAM,
    floor: { kind: 'tile', base: '#a88f6a', alt: '#9d8460', seam: '#6f5b3f' },
    art: [art('ne', 64, 50, 'lineMap', 'a-map'), art('nw', 40, 47, 'plaque', null)],
    items: [
      ...[4, 21, 38].map((i, k) => item('phoneBooth', i, 3, 14, 14, 'a-booths', { v: k })),
      item('phoneCounter', 62, 30, 40, 11, 'a-counter'),
      item('ledgerBook', 74, 34, 6, 4, 'a-directory', { lift: 17 }),
      item('rug', 30, 58, 40, 28, null, { c: '#3f5a56' }),
      item('bench', 6, 42, 7, 20, 'a-bench', { c: '#5d4037', axis: 'y' }),
      item('bench', 6, 74, 7, 20, 'a-bench', { c: '#5d4037', axis: 'y' }),
      item('plant', 94, 92, 8, 8, null),
      item('umbrellaStand', 28, 94, 8, 8, null),
    ],
  });

  const rest = cell(2, 1, 'lounge', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#b08f8a', trim: '#4d302e' },
    floor: { kind: 'wood', base: '#93704f', alt: '#886647', seam: '#5c4430' },
    art: [art('ne', 14, 49, 'nightNotice', 'c-notice'), art('ne', 50, 46, 'headsetRail', 'c-headsets')],
    items: [
      item('ironStove', 94, 4, 9, 9, null),
      item('rug', 48, 28, 40, 34, null, { c: '#6b4a3f' }),
      item('armchair', 52, 24, 10, 10, 'c-tea'),
      item('armchair', 74, 24, 10, 10, 'c-tea', { v: 1 }),
      item('teaTable', 62, 42, 14, 14, 'c-tea'),
      item('campBed', 5, 78, 10, 24, 'c-bed'),
      item('coatRack', 6, 12, 4, 4, null),
      ...BASKETS.map(([i, j], k) =>
        k === mine ? item('knitBasket', i, j, 9, 9, 'c-cord-basket', { v: k, plug: !has('cord-found') }) : item('knitBasket', i, j, 9, 9, 'c-baskets', { v: k }),
      ),
    ],
  });

  const relays = cell(1, 2, 'server', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#7d8a92', trim: '#333c42' },
    floor: { kind: 'metal', base: '#5f6970', alt: '#586168', seam: '#434b51' },
    art: [art('nw', 90, 47, 'plaque', null)],
    items: [
      item('relayRack', 3, 6, 10, 38, 'd-relays', { tags: true, on }),
      item('relayRack', 3, 48, 10, 38, 'd-relays', { v: 1, on }),
      item('jarBatteries', 20, 4, 30, 9, 'd-batteries'),
      item('cableReel', 80, 8, 18, 16, 'd-reel'),
      item('writingDesk', 52, 50, 24, 12, null, { c: '#4d4a44' }),
      item('dutyLog', 60, 53, 8, 6, 'd-faults', { lift: 14 }),
      item('woodCrate', 92, 40, 8, 8, null),
      item('ropeCoil', 34, 90, 8, 8, null),
      item('toolChest', 88, 88, 12, 8, null),
    ],
  });

  const quiet = cell(1, 0, 'gallery', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#4c5a66', trim: '#9a7a3c' },
    floor: { kind: 'wood', base: '#6a5240', alt: '#614a39', seam: '#3f3025' },
    art: [art('ne', 14, 52, 'roomsPlan', 'e-plan')],
    items: [
      item('rollRack', 72, 4, 30, 9, null),
      item('rug', 34, 34, 44, 40, null, { c: '#3b4a63' }),
      item('recordCase', 50, 48, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('voiceTable', 10, 34, 18, 12, 'e-voice'),
      item('drawingDesk', 8, 72, 26, 16, 'e-desk'),
      item('sideTable', 82, 40, 14, 10, null),
      item('sealedLetter', 86, 43, 6, 4, 'e-letter', { lift: 12 }),
      item('armchair', 88, 72, 10, 10, null),
    ],
  });

  return [quiet, office, hall, rest, relays];
}
