import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { SHAFTS } from './board';
import { SACKS, answer017, layout017 } from './variant';

/**
 * CHAPTER-017 map: a water mill. What changes with progress: the sack with the gear in it, the gear
 * wall, the millstones, the old stone that rolls away from its opening, and the record case.
 *
 *                      (1,0) E behind the water
 *                        ◯  the old stone at B's NE wall
 *   (0,1) A flour store ─ (1,1) B stone hall ─ (2,1) C wheel room
 *                         │
 *                      (1,2) D the miller's room
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-017', 0x0b17, x, y, kind, parts);

export function chapter017Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const done = has('stone-turns');
  const l = layout017(view.variant ?? 0);
  const answer = answer017(l);
  const on = done ? SHAFTS.filter((_, k) => answer[k] !== 'off').join('') : '';

  const hall = cell(1, 1, 'mechanic', {
    ne: done ? door(56) : WALL,
    nw: door(56),
    wall: { base: '#a8997f', trim: '#4e3b28' },
    floor: { kind: 'wood', base: '#a08560', alt: '#957a56', seam: '#66502f' },
    art: [
      art('ne', 4, 52, 'gearWall', 'b-gears', { state: done ? 2 : has('gear-set') ? 1 : 0, flip: l.wall.flip, on }),
      art('nw', 6, 48, 'ruleBoard', 'b-rule'),
      art('nw', 37, 44, 'meridianSeal', 'b-seal'),
      art('nw', 82, 48, 'streamWindow', 'b-stream'),
    ],
    items: [
      item('stoneRail', 51, 2, 53, 5, null, { under: true }),
      item('rollStone', done ? 79 : 53, 2, 22, 5, 'b-old-stone'),
      item('millStones', 30, 44, 30, 36, 'b-stones', { on: done }),
      item('sandSacks', 72, 82, 28, 13, null),
      item('woodCrate', 8, 88, 12, 12, null),
      item('barrel', 24, 94, 8, 8, null),
      item('roundStool', 72, 50, 6, 6, null),
      item('gearStack', 8, 32, 16, 8, null),
    ],
  });

  const store = cell(0, 1, 'carpentry', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#cbbfa4', trim: '#5c452c' },
    floor: { kind: 'wood', base: '#b59a72', alt: '#a98e67', seam: '#735a3a' },
    art: [art('ne', 38, 48, 'seasonsBoard', 'a-seasons')],
    items: [
      item('sackPile', 6, 4, 28, 14, 'a-sacks'),
      item('sackScale', 70, 4, 32, 12, 'a-scale'),
      ...SACKS.map(([i, j], v) =>
        v === l.mine ? item('flourSack', i, j, 11, 11, 'a-gear-sack', has('gear-found') ? { v, hole: true } : { v, gear: true }) : item('flourSack', i, j, 11, 11, 'a-sacks', { v }),
      ),
      item('millCat', 10, 34, 14, 12, 'a-cat'),
      item('woodCrate', 6, 62, 12, 12, null),
      item('wheatEar', 8, 66, 8, 5, 'a-wheat', { lift: 11 }),
      item('wheelbarrow', 6, 88, 12, 8, null),
      item('barrel', 36, 96, 8, 8, null),
    ],
  });

  const wheel = cell(2, 1, 'mechanic', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#7e8b8d', trim: '#33413f' },
    floor: { kind: 'tile', base: '#7b8684', alt: '#727d7b', seam: '#4c5755' },
    art: [art('ne', 5, 50, 'gearPlan', 'c-plan'), art('nw', 14, 50, 'floodMarks', 'c-marks')],
    items: [
      item('waterWheel', 40, 2, 36, 17, 'c-wheel', { back: l.wall.turn < 0 }),
      item('sluiceGate', 84, 4, 15, 8, 'c-sluice'),
      item('toothBench', 34, 52, 28, 14, 'c-teeth'),
      item('roundStool', 44, 70, 6, 6, null),
      item('gearStack', 74, 88, 16, 8, null),
      item('barrel', 88, 44, 8, 8, null),
      item('stormLantern', 6, 40, 4, 4, null),
      item('woodCrate', 8, 88, 12, 12, null),
    ],
  });

  const miller = cell(1, 2, 'home', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#d6c3a0', trim: '#6b4a30' },
    floor: { kind: 'wood', base: '#9c7448', alt: '#906a41', seam: '#5e4226' },
    art: [art('nw', 44, 48, 'duckSketch', 'd-duck')],
    items: [
      item('patchBed', 6, 3, 14, 26, 'd-beds', { v: 0 }),
      item('patchBed', 28, 3, 14, 26, 'd-beds', { v: 1 }),
      item('sideTable', 43, 5, 9, 9, null),
      item('drawKit', 44, 6, 7, 7, 'd-beds', { lift: 12 }),
      item('ironStove', 90, 4, 9, 9, null),
      item('rug', 40, 44, 40, 34, null, { c: '#7a4a3a' }),
      item('breadTable', 48, 50, 24, 16, 'd-bread'),
      item('roundStool', 56, 70, 6, 6, null),
      item('roundStool', 40, 55, 6, 6, null),
      item('sideTable', 90, 46, 12, 10, null),
      item('ledgerBook', 93, 49, 6, 4, 'd-book', { lift: 12 }),
      item('stoneBench', 8, 74, 26, 26, 'd-stone'),
      item('flourSack', 66, 92, 11, 11, null, { v: 1 }),
      item('barrel', 84, 94, 8, 8, null),
    ],
  });

  const behind = cell(1, 0, 'gallery', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#7c8f95', trim: '#3a4a4e' },
    floor: { kind: 'concrete', base: '#8a9795', alt: '#818e8c', seam: '#5a6766' },
    art: [art('nw', 36, 48, 'duckShelf', 'e-shelf')],
    items: [
      item('waterGlow', 24, 14, 52, 44, null, { under: true, flush: true }),
      item('waterFall', 24, 1, 52, 12, 'e-falls'),
      item('waterBench', 40, 32, 21, 8, 'e-bench'),
      item('recordCase', 50, 62, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('sideTable', 86, 42, 14, 10, null),
      item('sealedLetter', 90, 45, 6, 4, 'e-letter', { lift: 12 }),
      item('plant', 90, 8, 8, 8, null),
      item('plant', 8, 88, 8, 8, null, { v: 2 }),
      item('stormLantern', 30, 90, 4, 4, null),
    ],
  });

  return [behind, store, hall, wheel, miller];
}
