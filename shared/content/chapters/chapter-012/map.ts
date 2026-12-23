import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { BELLS } from './content';
import { BOXES, layout012 } from './variant';

/**
 * CHAPTER-012 map: an old bell tower and the foundry below it. What changes with progress: the bell
 * without a clapper and its loose rope, the moulding box, the oak door that hears the peal, and the record case.
 *
 *                      (1,0) E the room under the bells
 *                        ═╪═  the oak door in B's NE wall
 *   (0,1) A lodge ──── (1,1) B rope room ───── (2,1) C belfry
 *                         │
 *                      (1,2) D foundry
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-012', 0x0b12, x, y, kind, parts);

const STONE = { base: '#8c8778', trim: '#4a463c' };

export function chapter012Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const on = has('pealed');
  const { order, count, rust, mute, mine } = layout012(view.variant ?? 0);
  const silent = has('bells-complete') ? '' : mute;

  const ropes = cell(1, 1, 'gallery', {
    ne: on ? door(56) : WALL,
    nw: door(56),
    wall: STONE,
    floor: { kind: 'wood', base: '#8a6a48', alt: '#7e6041', seam: '#54402c' },
    art: [
      art('ne', 12, 50, 'pealBoard', 'b-peals'),
      ...(on ? [] : [art('ne', 53, 44, 'bellDoor', 'b-door')]),
      art('nw', 34, 46, 'meridianSeal', 'b-seal'),
    ],
    items: [
      item('rug', 38, 42, 52, 30, null, { c: '#5a3a34' }),
      item('bellRopes', 42, 52, 44, 10, 'b-ropes', { mute: silent, on }),
      item('lectern', 18, 84, 10, 8, 'b-book'),
      item('stepBoxes', 82, 82, 18, 8, 'b-steps'),
      item('bench', 6, 14, 7, 20, null, { c: '#5d4037', axis: 'y' }),
      item('ropeCoil', 94, 10, 8, 8, null),
      item('stormLantern', 44, 94, 4, 4, null),
    ],
  });

  const lodge = cell(0, 1, 'lounge', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#b59a74', trim: '#4f3a26' },
    floor: { kind: 'wood', base: '#93704f', alt: '#886647', seam: '#5c4430' },
    art: [art('ne', 38, 50, 'callBoard', 'a-calls', { n: BELLS.map((b) => (b === rust ? 0 : count[b])).join('') }), art('nw', 44, 48, 'ringersPhoto', 'a-photo')],
    items: [
      item('ironStove', 92, 6, 9, 9, 'a-stove'),
      item('campBed', 5, 78, 10, 24, 'a-bed'),
      item('rug', 38, 40, 42, 32, null, { c: '#3f4f5f' }),
      item('handbells', 46, 48, 18, 8, 'a-handbells'),
      item('armchair', 50, 66, 10, 10, null),
      item('coatRack', 8, 14, 4, 4, null),
      item('cabinet', 20, 5, 12, 8, null),
      item('woodCrate', 92, 28, 8, 8, null),
      item('sideTable', 84, 88, 14, 10, null),
    ],
  });

  const belfry = cell(2, 1, 'gallery', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#9a9486', trim: '#4a463c' },
    floor: { kind: 'wood', base: '#7d6448', alt: '#725a40', seam: '#46362a' },
    art: [art('nw', 20, 50, 'louvres', 'c-windows'), art('nw', 86, 50, 'louvres', 'c-windows')],
    items: [
      ...BELLS.map((b, k) => item('towerBell', 4 + k * 26, 8, 22, 18, b === mute ? 'c-mute-bell' : 'c-bells', { v: b, r: order.indexOf(b), mute: b === silent, on })),
      item('birdNest', 88, 62, 12, 12, 'c-nest'),
      item('ropeCoil', 20, 90, 8, 8, 'c-rope'),
      item('woodCrate', 32, 92, 8, 8, null),
      item('stormLantern', 60, 70, 4, 4, null),
      item('bench', 6, 30, 7, 20, null, { c: '#5d4037', axis: 'y' }),
    ],
  });

  const foundry = cell(1, 2, 'server', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#8a6a58', trim: '#3f2c24' },
    floor: { kind: 'concrete', base: '#77706a', alt: '#6d6660', seam: '#4d4742' },
    art: [art('nw', 74, 50, 'profileBoard', 'd-profile')],
    items: [
      item('castFurnace', 6, 6, 20, 16, 'd-furnace'),
      item('mouldCore', 12, 40, 14, 14, 'd-core'),
      item('workbench', 38, 44, 26, 12, null),
      item('ledgerBook', 48, 48, 6, 4, 'd-casting', { lift: 17 }),
      item('woodCrate', 34, 8, 8, 8, null),
      ...BOXES.map(([i, j], k) => (k === mine ? item('sandBox', i, j, 10, 8, 'd-sand-box', { ring: !has('clapper-found'), dent: has('clapper-found') }) : item('sandBox', i, j, 10, 8, 'd-boxes', { v: k }))),
    ],
  });

  const under = cell(1, 0, 'gallery', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#4c5a66', trim: '#9a7a3c' },
    floor: { kind: 'wood', base: '#6a5240', alt: '#614a39', seam: '#3f3025' },
    art: [art('ne', 26, 52, 'stairSheet', 'e-sheet')],
    items: [
      item('rollRack', 72, 4, 30, 9, null),
      item('rug', 34, 34, 44, 40, null, { c: '#4a3b57' }),
      item('recordCase', 50, 48, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('stairModel', 10, 38, 14, 14, 'e-model'),
      item('drawingDesk', 8, 76, 26, 16, null),
      item('sideTable', 84, 40, 14, 10, null),
      item('sealedLetter', 88, 43, 6, 4, 'e-letter', { lift: 12 }),
      item('sideTable', 80, 80, 14, 10, 'e-handbell'),
      item('handbell', 85, 83, 4, 4, 'e-handbell', { lift: 12 }),
    ],
  });

  return [under, lodge, ropes, belfry, foundry];
}
