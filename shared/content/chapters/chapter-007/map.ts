import type { IsoCell, IsoItem } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { PLANTS } from './content';
import { POTS, layout007 } from './variant';

/**
 * CHAPTER-007 map: a greenhouse in the snow. What changes with progress: the plants (on their cart,
 * on the stands), the gate to the night garden, the pot with the crank, the flower press and the
 * record case.
 *
 *   (0,0) E night garden ═╪═ (1,0) A glasshouse ─── (2,0) C drying room
 *                        gate      │                     │
 *                            (1,1) B potting room ─ (2,1) D seed room
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-007', 0x07ae, x, y, kind, parts);

/** Where the stands are in the glasshouse, in the order of STANDS. */
const AT: readonly (readonly [number, number])[] = [[88, 10], [86, 40], [42, 62], [22, 17], [5, 80]];

export function chapter007Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const set = has('garden-set');
  const { order, mine } = layout007(view.variant ?? 0);

  const glasshouse = cell(1, 0, 'florist', {
    ne: WALL,
    nw: set ? door(56) : WALL,
    wall: { base: '#8f938a', trim: '#4b5a4c' },
    floor: { kind: 'tile', base: '#a9a28f', alt: '#9d9684', seam: '#7d7868' },
    art: [
      ...[3, 34, 65, 96].map((at) => art('ne', at, 54, 'glassPanes', 'a-glass')),
      art('nw', 2, 55, 'ivyWall', null, { v: 0 }),
      art('nw', 79, 55, 'ivyWall', null, { v: 1 }),
      art('nw', 103, 55, 'ivyWall', null, { v: 2 }),
      art('nw', 50, 43, 'ironGate', 'a-gate', { open: set }),
      art('nw', 61, 55, 'meridianSeal', 'a-seal'),
      art('nw', 26, 47, 'gardenPlan', 'a-plan'),
    ],
    items: [
      item('vineArch', 14, 10, 28, 6, 'a-arch'),
      item('lilyPool', 48, 28, 32, 24, 'a-pool'),
      ...AT.map(([i, j]) => item('plantStand', i, j, 12, 12, 'a-stands', { down: set })),
      ...(set ? order.map((who, k) => item('gardenPlant', AT[k][0] + 2, AT[k][1] + 2, 8, 8, 'a-stands', { who, lift: 9 })) : []),
      item('plantCart', 54, 94, 48, 10, 'a-plants', { under: true }),
      ...(set ? [] : PLANTS.map((who, k) => item('gardenPlant', 55 + k * 9.4, 95, 8, 8, 'a-plants', { who, lift: 13 }))),
      item('flowerBed', 56, 4, 24, 12, null, { v: 1 }),
      item('flowerBed', 24, 94, 24, 12, null, { v: 2 }),
    ],
  });

  const pots = POTS.map(([i, j], k): IsoItem =>
    k === mine ? item('soilPot', i, j, 10, 10, 'b-handle-pot', { handle: !has('handle-found'), v: k }) : item('soilPot', i, j, 10, 10, 'b-pots', { v: k }),
  );
  const pottingRoom = cell(1, 1, 'garden', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#b08f74', trim: '#5b3f2e' },
    floor: { kind: 'tile', base: '#9a6a50', alt: '#8f6149', seam: '#6d4736' },
    art: [art('ne', 80, 50, 'waterList', 'b-water'), art('nw', 72, 46, 'seedChart', null, { v: 1 })],
    items: [
      item('pottingBench', 6, 4, 38, 13, 'b-bench'),
      item('heatBoiler', 5, 30, 15, 15, 'b-stove'),
      item('sideTable', 34, 40, 14, 10, null),
      item('dutyLog', 37, 42, 8, 6, 'b-gardener', { lift: 12 }),
      item('barrel', 5, 58, 8, 8, null),
      item('waterCans', 6, 90, 22, 9, 'b-cans'),
      ...pots,
    ],
  });

  const dryingRoom = cell(2, 0, 'home', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#c2b594', trim: '#6b5439' },
    floor: { kind: 'wood', base: '#a58358', alt: '#99784f', seam: '#6f5538' },
    art: [
      art('ne', 6, 52, 'pressedFrames', 'c-frames'),
      art('ne', 66, 54, 'glassPanes', 'c-window', { v: 1 }),
      art('nw', 18, 46, 'seedChart', null, { v: 2 }),
    ],
    items: [
      item('sortTable', 8, 6, 30, 12, 'c-table'),
      item('dryingRack', 56, 28, 44, 9, 'c-bundles'),
      item('flowerPress', 42, 62, 20, 16, 'c-press', { open: has('press-open') }),
      item('rug', 34, 54, 38, 32, null, { c: '#5d6b46' }),
      item('flowerBucket', 14, 90, 6, 6, null),
      item('flowerBucket', 22, 93, 6, 6, null),
      item('flowerShelf', 80, 90, 22, 9, null),
    ],
  });

  const seedRoom = cell(2, 1, 'home', {
    ne: door(56),
    nw: door(56),
    wall: { base: '#8fa08a', trim: '#4a4231' },
    floor: { kind: 'wood', base: '#8d6b48', alt: '#826140', seam: '#5a4229' },
    art: [art('nw', 30, 50, 'seedChart', 'd-chart'), art('nw', 82, 48, 'pressedFrames', null, { v: 1 })],
    items: [
      item('seedCabinet', 5, 3, 46, 9, 'd-cabinet'),
      item('seedShelf', 76, 3, 28, 8, 'd-jars'),
      item('rug', 30, 44, 36, 30, null, { c: '#7a4a3a' }),
      item('sideTable', 40, 54, 14, 10, null),
      item('seedScale', 43, 56, 9, 6, 'd-scale', { lift: 12 }),
      item('soilSacks', 80, 72, 24, 14, 'd-sacks'),
      item('libraryLadder', 6, 22, 6, 4, null),
      item('wheelbarrow', 8, 88, 12, 8, null),
    ],
  });

  const nightGarden = cell(0, 0, 'garden', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#2b3350', trim: '#171c30' },
    floor: { kind: 'grass', base: '#33523f', alt: '#2c4937', seam: '#2c4937' },
    art: [
      ...[3, 34, 65, 96].map((at, k) => art('ne', at, 54, 'glassPanes', 'e-glass', { v: 2 + (k % 2) })),
      ...[3, 34, 65, 96].map((at, k) => art('nw', at, 54, 'glassPanes', 'e-glass', { v: 3 - (k % 2) })),
    ],
    items: [
      item('moonBed', 30, 8, 52, 16, 'e-bed'),
      item('moonTree', 14, 52, 20, 20, 'e-tree'),
      item('recordCase', 58, 52, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('sideTable', 78, 80, 14, 10, null),
      item('sealedLetter', 82, 83, 6, 4, 'e-letter', { lift: 12 }),
      item('stoneLantern', 92, 28, 4, 4, null),
      item('stoneLantern', 30, 92, 4, 4, null),
    ],
  });

  return [nightGarden, glasshouse, dryingRoom, pottingRoom, seedRoom];
}
