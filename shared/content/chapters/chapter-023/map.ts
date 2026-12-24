import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { after } from './board';
import { BOOTS, layout023 } from './variant';

/**
 * CHAPTER-023 map: a canal that climbs a hill. What changes with progress: the boots with the frog, the
 * gate desk (without its float, awake, all levers down), the four pools and their boat, the water door,
 * and the record case.
 *
 *                     (1,0) E top pool
 *                        ⌂  the water door at B's NE wall
 *   (0,1) A keeper ─── (1,1) B pools ─── (2,1) C pumps
 *                        │
 *                     (1,2) D boathouse
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-023', 0x0b23, x, y, kind, parts);

export function chapter023Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const done = has('pools-level');
  const { mine, stairs, limits } = layout023(view.variant ?? 0);
  const levels = done ? stairs.gates.reduce((w, g) => after(w, g), stairs.levels) : stairs.levels;

  const hall = cell(1, 1, 'harbor', {
    ne: done ? door(56) : WALL,
    nw: door(56),
    wall: { base: '#8fa3a0', trim: '#3d4f50' },
    floor: { kind: 'tile', base: '#a3aaa2', alt: '#969e97', seam: '#6f7873' },
    art: [
      art('ne', 41, 57, done ? 'openWaterDoor' : 'waterDoor', 'b-gates'),
      art('ne', 82, 48, 'meridianSeal', 'b-seal'),
    ],
    items: [
      item('poolStairs', 50, 28, 28, 76, 'b-pools', { levels: levels.join(), boat: done ? 0 : limits.boat.pool, heron: limits.heron.pool }),
      item('gateDesk', 14, 72, 14, 26, 'b-desk', { float: has('float-in'), done }),
      item('tollBox', 90, 14, 9, 9, 'b-toll'),
      item('barrel', 6, 8, 8, 8, null),
      item('floorLamp', 6, 30, 6, 6, null),
    ],
  });

  const house = cell(0, 1, 'home', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#d8b884', trim: '#6a4a2c' },
    floor: { kind: 'wood', base: '#a87e54', alt: '#9d744c', seam: '#66482e' },
    art: [art('ne', 18, 52, 'canalMap', 'a-map')],
    items: [
      item('gullGlass', 8, 16, 16, 12, 'a-glass'),
      item('logDesk', 60, 6, 24, 13, 'a-log'),
      item('rug', 32, 34, 50, 44, null, { c: '#3f6f7c' }),
      item('armchair', 42, 42, 10, 10, null),
      item('stairTank', 10, 66, 16, 10, 'a-fish'),
      item('rainCoat', 88, 40, 11, 11, 'a-coat'),
      item('floorLamp', 92, 8, 6, 6, null),
      item('roundStool', 66, 60, 6, 6, null),
    ],
  });

  const pumps = cell(2, 1, 'mechanic', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#7a8c96', trim: '#2e3c45' },
    floor: { kind: 'concrete', base: '#a5a59c', alt: '#9b9b92', seam: '#73736b' },
    art: [art('ne', 8, 54, 'poolChart', 'c-rules'), art('ne', 70, 50, 'spannerBoard', 'c-spanners')],
    items: [
      item('pipeKnot', 1, 4, 11, 38, 'c-pipes'),
      item('rug', 38, 36, 46, 40, null, { c: '#6b5a48' }),
      item('handPump', 50, 46, 16, 12, 'c-pump'),
      item('letterBottle', 84, 74, 8, 6, 'c-bottle'),
      item('barrel', 92, 14, 8, 8, null),
      item('floorLamp', 10, 88, 6, 6, null),
    ],
  });

  const boats = cell(1, 2, 'harbor', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#9a6f4a', trim: '#4a3220' },
    floor: { kind: 'wood', base: '#8c8474', alt: '#827a6a', seam: '#575041' },
    art: [art('nw', 30, 54, 'oarRow', 'd-oars'), art('ne', 76, 50, 'lifeRing', 'd-rings')],
    items: [
      item('upturnedBoat', 32, 40, 40, 22, 'd-boat'),
      ...BOOTS.map(([i, j], n) => {
        const here = n === mine;
        return item('rubberBoots', i, j, 10, 10, here ? 'd-frog-boots' : 'd-boots', { c: n, frog: here, float: here && !has('float-found') });
      }),
      item('stormLantern', 30, 84, 6, 6, null),
      item('woodCrate', 8, 84, 12, 12, null),
    ],
  });

  const top = cell(1, 0, 'harbor', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#3f5570', trim: '#1c2a3c' },
    floor: { kind: 'tile', base: '#9aa39c', alt: '#8e9891', seam: '#66706b' },
    art: [art('ne', 12, 56, 'cityView', 'e-view')],
    items: [
      item('boatRow', 2, 28, 34, 72, 'e-boats'),
      item('tallSlide', 70, 6, 30, 24, 'e-slide'),
      item('recordCase', 78, 50, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('sideTable', 46, 80, 14, 10, null),
      item('duckWhistle', 50, 82, 7, 6, 'e-whistle', { lift: 12 }),
      item('sideTable', 72, 80, 14, 10, null),
      item('sealedLetter', 76, 83, 6, 4, 'e-letter', { lift: 12 }),
      item('stormLantern', 54, 34, 6, 6, null),
    ],
  });

  return [top, house, hall, pumps, boats];
}
