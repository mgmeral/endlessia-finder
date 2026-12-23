import type { IsoCell, IsoItem } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { CRATES, layout006 } from './variant';

/**
 * CHAPTER-006 map: a lighthouse on the coast. What changes with progress: the lamp (dead, lit), the
 * crate with the bulb, the door in the rock on the shore and the record case behind it.
 *
 *   (0,0) E cave in the rock   (1,0) B lamp room
 *           ═╪═ rock door            │
 *   (0,1) C shore ───────────── (1,1) A keeper's house
 *                                    │
 *                              (1,2) D engine room
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-006', 0x06ae, x, y, kind, parts);

const ROCK = { base: '#6f7478', trim: '#3b4145' };
const NONE = { kind: 'none', door: 0 } as const;

export function chapter006Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const open = has('rock-open');
  const { mine } = layout006(view.variant ?? 0);

  const lampRoom = cell(1, 0, 'ship', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#d9d4c4', trim: '#8c2f2a' },
    floor: { kind: 'metal', base: '#6d777c', alt: '#646e73', seam: '#454e53' },
    art: [
      ...[6, 36, 66, 96].map((at) => art('ne', at, 52, 'galleryGlass', 'b-glass')),
      art('nw', 14, 52, 'galleryGlass', 'b-glass'),
      art('nw', 47, 51, 'callChart', 'b-chart'),
      art('nw', 78, 47, 'callRule', 'b-rule'),
    ],
    items: [
      item('lensLamp', 46, 40, 34, 34, 'b-lamp', { bulb: has('bulb-fitted'), lit: open }),
      item('lensWinch', 8, 84, 12, 12, 'b-winch'),
      item('woodCrate', 94, 8, 8, 8, null),
      item('ropeCoil', 90, 88, 8, 8, null),
    ],
  });

  const shore = cell(0, 1, 'harbor', {
    ne: open ? door(56) : WALL,
    nw: NONE,
    wall: ROCK,
    floor: { kind: 'concrete', base: '#cbb383', alt: '#b9a072', seam: '#c3aa7a' },
    art: [art('ne', 2, 55, 'rockFace', 'c-rock', { open }), art('ne', 61, 54, 'meridianSeal', 'c-eye')],
    items: [
      item('waterFloor', 0, 72, 128, 56, null),
      item('rock', 8, 4, 10, 8, null),
      item('rock', 34, 3, 10, 8, null),
      item('rock', 92, 4, 10, 8, null),
      item('tidePool', 78, 22, 20, 14, 'c-pool'),
      item('fishingNets', 12, 34, 28, 8, 'c-nets'),
      item('bellBuoy', 96, 48, 10, 10, 'c-buoy'),
      item('pier', 40, 60, 12, 44, null, { under: true }),
      item('rowboat', 56, 88, 20, 9, 'c-boat'),
    ],
  });

  const house = cell(1, 1, 'home', {
    ne: door(56),
    nw: door(56),
    wall: { base: '#a9b7ad', trim: '#4b4236' },
    floor: { kind: 'wood', base: '#8f7152', alt: '#84684a', seam: '#5b4531' },
    art: [
      art('ne', 20, 49, 'stormWindow', 'a-window'),
      art('ne', 82, 54, 'keeperBoard', 'a-board'),
      art('ne', 110, 47, 'barometer', 'a-barometer'),
      art('nw', 24, 51, 'oilskins', 'a-oilskins'),
    ],
    items: [
      item('ironStove', 4, 4, 9, 9, null),
      item('writingDesk', 80, 4, 24, 12, null),
      item('dutyLog', 84, 8, 8, 6, 'a-log', { lift: 14 }),
      item('stormLantern', 94, 5, 4, 4, null, { lift: 14 }),
      item('sideTable', 88, 50, 14, 10, null),
      item('shipRegister', 91, 52, 9, 6, 'a-register', { lift: 12 }),
      item('campBed', 4, 78, 10, 24, 'a-bed'),
      item('rug', 40, 48, 36, 26, null, { c: '#34506b' }),
      item('barrel', 92, 92, 8, 8, null),
    ],
  });

  const crates = CRATES.map(([i, j], k): IsoItem =>
    k === mine ? item('strawCrate', i, j, 10, 10, 'd-bulb-crate', { bulb: !has('bulb-found'), v: k }) : item('strawCrate', i, j, 10, 10, 'd-crates', { v: k }),
  );
  const engineRoom = cell(1, 2, 'mechanic', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#8b8f86', trim: '#3a3f3c' },
    floor: { kind: 'tile', base: '#77736a', alt: '#6c685f', seam: '#4f4c45' },
    art: [art('ne', 22, 53, 'switchBoard', 'd-switches'), art('nw', 40, 46, 'oldPoster', null, { v: 1 })],
    items: [
      item('jarBatteries', 76, 4, 30, 9, 'd-jars'),
      item('lightEngine', 14, 38, 42, 20, 'd-engine'),
      item('workbench', 4, 80, 26, 12, 'd-bench'),
      item('oilDrum', 6, 8, 6, 6, null),
      item('oilDrum', 13, 6, 6, 6, null, { v: 1 }),
      ...crates,
    ],
  });

  const cave = cell(0, 0, 'mountain', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#565c62', trim: '#2c3135' },
    floor: { kind: 'concrete', base: '#666b6c', alt: '#5b6061', seam: '#62676a' },
    art: [art('ne', 2, 55, 'caveWall', 'e-marks'), art('ne', 64, 55, 'caveWall', 'e-marks', { v: 1 }), art('nw', 2, 55, 'caveWall', 'e-marks', { v: 2 }), art('nw', 64, 55, 'caveWall', 'e-marks', { v: 1 })],
    items: [
      item('waterFloor', 0, 84, 48, 44, null),
      item('rowboat', 12, 92, 20, 9, 'e-skiff'),
      item('lanternRow', 44, 5, 44, 9, 'e-lanterns'),
      item('recordCase', 60, 50, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('sideTable', 88, 40, 14, 10, null),
      item('sealedLetter', 92, 43, 6, 4, 'e-letter', { lift: 12 }),
      item('rock', 6, 30, 10, 8, null),
      item('rock', 92, 84, 10, 8, null),
    ],
  });

  return [cave, lampRoom, shore, house, engineRoom];
}
