import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { layout003 } from './variant';

/**
 * CHAPTER-003 map: the pump station under the archive and the cistern behind it, laid out like the
 * chapters above so the doors fall in the same places. What changes with progress: the cistern door
 * and the sump, the water gauge, the bucket with the brush and the record case.
 *
 *          (1,0) E cistern
 *               │  flooded door in A's NE wall
 *   (1,1) A pump hall ───── (2,1) B valve room
 *               │                   │
 *   (1,2) C watch room ──── (2,2) D boiler room
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-003', 0x0d15, x, y, kind, parts);

const BRICK = { base: '#8a7d72', trim: '#3f4a4e' };
const TILE = { base: '#8fa5a1', trim: '#3c5558' };

export function chapter003Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const drained = has('drained');
  const marks = (view.reveals['rv-marks'] as { colours?: string[] } | null | undefined)?.colours;
  const { boiler, buckets, mine } = layout003(view.variant ?? 0);

  const hall = cell(1, 1, 'mechanic', {
    ne: drained ? door(56) : WALL,
    nw: WALL,
    wall: TILE,
    floor: { kind: 'tile', base: '#7f8c8a', alt: '#778482', seam: '#56615f' },
    art: [
      art('ne', 28, 40, 'plaque', 'a-plaque'),
      ...(drained ? [] : [art('ne', 56, 40, 'floodDoor', 'a-flood-door')]),
      art('ne', 61, 55, 'meridianSeal', 'a-seal'),
      art('ne', 84, 52, 'waterGauge', 'a-gauge', marks ? { marks: marks.join(',') } : {}),
      art('nw', 44, 40, 'lifebuoy', null),
      art('nw', 84, 40, 'hoseReel', null),
    ],
    items: [
      item('spiralStair', 4, 4, 16, 16, 'a-stairs'),
      item('pumpSet', 74, 62, 24, 12, 'a-pumps'),
      item('sumpPit', 34, 56, 18, 14, 'a-sump', { dry: drained }),
      item('barrel', 6, 84, 8, 8, null),
    ],
  });

  const valves = cell(2, 1, 'mechanic', {
    ne: WALL,
    nw: door(40),
    wall: BRICK,
    floor: { kind: 'metal', base: '#767f83', alt: '#70797d', seam: '#565e62' },
    art: [art('nw', 76, 46, 'rulesFrame', 'b-notice')],
    items: [
      item('valveManifold', 12, 3, 45, 9, 'b-valves', { open: drained }),
      item('locker', 74, 3, 10, 8, 'b-lockers', { v: 1 }),
      item('locker', 85, 3, 10, 8, 'b-lockers', { v: 1 }),
      item('workbench', 60, 60, 26, 12, 'b-bench', { v: 5 }),
      item('oilDrum', 6, 84, 6, 6, null, { v: 3 }),
      item('ropeCoil', 34, 72, 8, 8, null),
    ],
  });

  const watch = cell(1, 2, 'library', {
    ne: door(40),
    nw: WALL,
    wall: { base: '#a39274', trim: '#4d3b2a' },
    floor: { kind: 'wood', base: '#80664a', alt: '#765d43', seam: '#523f2d' },
    art: [art('ne', 66, 44, 'calendar', 'c-calendar', { c: '#a83232' }), art('nw', 34, 46, 'painting', null, { v: 0 })],
    items: [
      item('coatRack', 26, 6, 4, 4, 'c-coat'),
      item('bookshelf', 82, 3, 20, 7, null, { dark: true, v: 47 }),
      item('campBed', 5, 60, 10, 24, 'c-cot'),
      item('rug', 40, 48, 38, 30, null, { c: '#5b4a6b' }),
      item('writingDesk', 46, 54, 24, 12, 'c-desk', { c: '#5d4433' }),
      item('dutyLog', 52, 57, 8, 6, 'c-log', { lift: 14 }),
      item('stormLantern', 47, 56, 4, 4, 'c-lantern', { lift: 14 }),
      item('armchair', 90, 74, 10, 10, null),
    ],
  });

  const boilers = cell(2, 2, 'mechanic', {
    ne: door(56),
    nw: door(40),
    wall: { base: '#7d6456', trim: '#372b26' },
    floor: { kind: 'concrete', base: '#6d6762', alt: '#66605b', seam: '#4b4642' },
    art: [],
    items: [
      item('boilerTank', 8, 4, 36, 18, 'd-boiler'),
      item('boilerPipe', 22, 23, 7, 7, 'd-boiler-pipe', { paint: boiler }),
      item('coalHeap', 80, 6, 18, 14, 'd-coal'),
      item('wheelbarrow', 34, 78, 12, 8, null),
      ...buckets.map(([i, j], k) => (k === mine ? item('ashBucket', i, j, 8, 8, 'd-brush-bucket', { brush: !has('brush-taken') }) : item('ashBucket', i, j, 8, 8, 'd-buckets'))),
    ],
  });

  const tide = [0, 32, 64, 96].flatMap((at) => [art('ne', at, 42, 'tideMark', null, { v: at }), art('nw', at, 42, 'tideMark', null, { v: at + 1 })]);
  const cistern = cell(1, 0, 'mechanic', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#8b9188', trim: '#454c48' },
    floor: { kind: 'tile', base: '#5f6a66', alt: '#59645f', seam: '#424c48' },
    art: tide,
    items: [
      item('waterFloor', 6, 66, 40, 34, null),
      item('waterFloor', 70, 18, 28, 22, null),
      item('stoneColumn', 14, 14, 10, 10, 'e-columns', { v: 1 }),
      item('stoneColumn', 48, 14, 10, 10, 'e-columns', { v: 2 }),
      item('stoneColumn', 84, 14, 10, 10, 'e-columns', { v: 3 }),
      item('stoneColumn', 14, 48, 10, 10, 'e-columns', { v: 4 }),
      item('stoneColumn', 14, 84, 10, 10, 'e-columns', { v: 5 }),
      item('recordCase', 54, 50, 12, 10, 'e-record-case', { empty: has('record-taken'), n: '003' }),
      item('rowboat', 34, 80, 20, 9, 'e-boat'),
      item('noteBottle', 84, 66, 9, 8, 'e-bottle'),
    ],
  });

  return [cistern, hall, valves, watch, boilers];
}
