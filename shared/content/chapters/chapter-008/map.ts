import type { IsoCell, IsoItem } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { HEAPS, layout008 } from './variant';

/**
 * CHAPTER-008 map: a cable car station on a snowy summit. What changes with progress: the scraper on
 * the tool board, the ice on the plate, the heap with the disc, the discs on their rack, the gate of
 * the landing bay and the record case.
 *
 *                             (1,0) E landing bay
 *                                   ═╪═ gate
 *   (0,1) A waiting room ───── (1,1) B machine room
 *           │                        │
 *   (0,2) C terrace ────────── (1,2) D workshop
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-008', 0x08ae, x, y, kind, parts);

const NONE = { kind: 'none', door: 0 } as const;

/** Fresh footprints from the door of the terrace to a heap: left and right in turn, not up to the heap itself. */
function tracks([hi, hj]: readonly [number, number]): IsoItem[] {
  const from = [63, 8];
  const to = [hi + 5, hj + 5];
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [di, dj] = [(to[0] - from[0]) / len, (to[1] - from[1]) / len];
  const n = Math.floor((len - 4) / 6);
  return Array.from({ length: n }, (_, k) => {
    const side = k % 2 ? 1.8 : -1.8;
    return item('snowPrint', from[0] + di * k * 6 - dj * side - 1.5, from[1] + dj * k * 6 + di * side - 1.5, 3, 3, 'c-tracks', { under: true, yaw: Math.round(Math.atan2(dj, di) * 8) / 8 });
  });
}

export function chapter008Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const up = has('cabin-up');
  const { left, total, missing, mine } = layout008(view.variant ?? 0);

  const waitingRoom = cell(0, 1, 'mountain', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#a97f52', trim: '#5b3d28' },
    floor: { kind: 'wood', base: '#8f6b48', alt: '#846141', seam: '#5a4029' },
    art: [
      art('ne', 6, 51, 'peakWindow', 'a-window'),
      art('ne', 40, 52, 'liftLine', 'a-line', { up }),
      art('ne', 80, 50, 'freightBill', 'a-bill'),
      art('nw', 16, 51, 'peakWindow', 'a-window', { v: 1 }),
      art('nw', 78, 46, 'hillPrint', null),
    ],
    items: [
      item('ironStove', 5, 5, 9, 9, 'a-stove'),
      item('writingDesk', 78, 5, 24, 12, null),
      item('dutyLog', 86, 9, 8, 6, 'a-log', { lift: 14 }),
      item('coatRack', 5, 40, 4, 4, null),
      item('waitingBench', 34, 42, 26, 8, 'a-bench'),
      item('rug', 28, 56, 38, 28, null, { c: '#8c2f2a' }),
      item('sideTable', 40, 64, 14, 10, null),
      item('snowGlobe', 44, 66, 6, 6, 'a-globe', { lift: 12 }),
      item('freightCrate', 88, 74, 14, 12, 'a-crate', { v: left }),
      item('skiRack', 6, 92, 28, 7, null, { v: 1 }),
    ],
  });

  const machineRoom = cell(1, 1, 'mechanic', {
    ne: up ? door(56) : WALL,
    nw: door(56),
    wall: { base: '#8d979c', trim: '#3f4a50' },
    floor: { kind: 'metal', base: '#737d82', alt: '#6a7479', seam: '#4a5358' },
    art: [
      art('ne', 50, 43, 'bayGate', 'b-gate', { open: up }),
      art('ne', 61, 55, 'meridianSeal', 'b-seal'),
      art('ne', 84, 51, 'balanceBoard', 'b-rule'),
      art('nw', 78, 46, 'signalBell', 'b-bell'),
    ],
    items: [
      item('hoistWheel', 8, 14, 36, 18, 'b-wheel', { up }),
      item('frozenEngine', 8, 78, 34, 16, 'b-engine'),
      item('discRack', 52, 58, 52, 9, 'b-rack', { missing: has('disc-hung') ? 0 : missing, gone: up ? total : 0, down: up }),
      item('oilDrum', 96, 22, 6, 6, null),
      item('oilDrum', 96, 30, 6, 6, null, { v: 1 }),
      item('toolChest', 84, 92, 12, 8, null),
    ],
  });

  const heaps = HEAPS.map(([i, j], k): IsoItem =>
    k === mine ? item('snowHeap', i, j, 12, 11, 'c-disc-heap', { v: k, disc: !has('disc-found'), dug: has('disc-found') }) : item('snowHeap', i, j, 12, 11, 'c-heaps', { v: k }),
  );
  const terrace = cell(0, 2, 'mountain', {
    ne: door(56),
    nw: NONE,
    wall: { base: '#b9c4ca', trim: '#7b8a93' },
    floor: { kind: 'concrete', base: '#e4ebef', alt: '#d8e2e8', seam: '#dde6eb' },
    art: [art('ne', 2, 54, 'lodgeWall', null), art('ne', 76, 54, 'lodgeWall', null, { v: 1 })],
    items: [
      item('icePlate', 34, 6, 14, 6, 'c-plate', { ice: !has('plate-clear') }),
      item('snowRail', 1, 20, 4, 42, null),
      item('coinScope', 10, 62, 8, 8, 'c-scope'),
      item('cableMast', 3, 84, 20, 20, 'c-mast'),
      item('snowman', 88, 75, 11, 11, 'c-snowman'),
      item('tree', 96, 96, 10, 10, null, { species: 'spruce', snow: true, v: 1 }),
      item('tree', 62, 92, 10, 10, null, { species: 'spruce', snow: true }),
      ...tracks(HEAPS[mine]),
      ...heaps,
    ],
  });

  const workshop = cell(1, 2, 'carpentry', {
    ne: door(56),
    nw: door(56),
    wall: { base: '#98866a', trim: '#4b3b28' },
    floor: { kind: 'wood', base: '#7f6547', alt: '#755c40', seam: '#4d3b27' },
    art: [art('ne', 76, 50, 'iceTools', 'd-tools', { scraper: !has('scraper-taken') }), art('ne', 8, 50, 'peakWindow', null, { v: 1 })],
    items: [
      item('workbench', 76, 4, 26, 12, 'd-bench', { v: 1 }),
      item('skiRack', 8, 4, 28, 7, 'd-skis'),
      item('cableCabin', 32, 48, 40, 24, 'd-cabin', { old: true }),
      item('cableReel', 6, 86, 18, 16, 'd-reel'),
      item('oilDrum', 98, 50, 6, 6, null, { v: 1 }),
      item('lumberStack', 80, 86, 22, 10, null),
    ],
  });

  const landingBay = cell(1, 0, 'mountain', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#4d5a66', trim: '#28323b' },
    floor: { kind: 'concrete', base: '#7e8990', alt: '#747f86', seam: '#5c666d' },
    art: [art('ne', 3, 55, 'bayMouth', 'e-view'), art('nw', 22, 50, 'ticketBoard', 'e-tickets'), art('nw', 74, 51, 'peakWindow', null, { v: 2 })],
    items: [
      item('safetyLine', 0, 46, 128, 3, null),
      item('cableCabin', 26, 14, 40, 24, 'e-cabin'),
      item('recordCase', 60, 64, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      ...[0, 1, 2, 3].filter((v) => v !== left).map((v, n) => item('freightCrate', [92, 86, 74][n], [58, 76, 90][n], 14, 12, 'e-crates', { v })),
      item('sideTable', 10, 70, 14, 10, null),
      item('sealedLetter', 14, 73, 6, 4, 'e-letter', { lift: 12 }),
      item('stormLantern', 20, 72, 4, 4, null, { lift: 12 }),
      item('ropeCoil', 8, 94, 8, 8, null),
    ],
  });

  return [landingBay, waitingRoom, machineRoom, terrace, workshop];
}
