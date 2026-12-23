import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { BUCKETS, layout015 } from './variant';

/**
 * CHAPTER-015 map: an underground stop. What changes with progress: the bucket with the handle, the
 * handle and the lamps of the switch board, the train along the platform with its open door, the red
 * lamps in the tunnel, and the record case. The hidden room is the carriage that has come in.
 *
 *                      (1,0) E the empty carriage
 *                        ═╪═  the track along B's NE wall
 *   (0,1) A ticket hall ─ (1,1) B platform ──── (2,1) C signal cabin
 *                         │
 *                      (1,2) D siding tunnel
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-015', 0x0b15, x, y, kind, parts);

export function chapter015Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const train = has('train-here');
  const { mine } = layout015(view.variant ?? 0);

  const platform = cell(1, 1, 'metro', {
    ne: train ? door(56) : WALL,
    nw: door(56),
    wall: { base: '#c9d2c6', trim: '#2f5d4f' },
    floor: { kind: 'tile', base: '#a9ada3', alt: '#9da197', seam: '#6f736b' },
    art: [
      art('ne', 2, 46, 'trackBay', 'b-track', { train }),
      ...(train ? [] : [art('ne', 54, 46, 'trackGap', 'b-gap')]),
      art('ne', 74, 46, 'trackBay', 'b-track', { train, v: 1 }),
      art('nw', 34, 46, 'meridianSeal', 'b-seal'),
      art('nw', 82, 45, 'nameSign', 'b-sign'),
    ],
    items: [
      item('platformEdge', 0, 3, 128, 3, null),
      item('platformLamp', 30, 14, 5, 5, null),
      item('platformLamp', 96, 14, 5, 5, null),
      item('sweetMachine', 4, 16, 9, 9, 'b-machine'),
      item('leverFrame', 50, 42, 36, 14, 'b-levers', { handle: has('handle-set'), done: train }),
      item('waitingBench', 30, 86, 26, 8, null),
      item('waitingBench', 64, 86, 26, 8, null),
    ],
  });

  const hall = cell(0, 1, 'metro', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#d3cdb8', trim: '#5b3f2a' },
    floor: { kind: 'checker', base: '#c7bfa8', alt: '#8f8773', seam: '#6d6655' },
    art: [
      art('ne', 8, 52, 'lineMap', 'a-map'),
      art('ne', 100, 52, 'stationClock', 'a-clock', { at: 47 }),
      art('nw', 40, 50, 'brickedExit', 'a-exit'),
    ],
    items: [
      item('ticketBooth', 58, 5, 26, 16, 'a-booth'),
      item('turnstile', 76, 36, 12, 10, 'a-gate'),
      item('turnstile', 76, 50, 12, 10, 'a-gate'),
      item('turnstile', 76, 76, 12, 10, 'a-gate'),
      item('waitingBench', 30, 50, 26, 8, null),
      item('oldTicket', 45, 52, 6, 4, 'a-ticket', { lift: 10 }),
      item('waitingBench', 30, 80, 26, 8, null),
      item('plant', 6, 94, 8, 8, null),
    ],
  });

  const cabin = cell(2, 1, 'server', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#7f8f80', trim: '#2f3d34' },
    floor: { kind: 'wood', base: '#8b6a48', alt: '#7f6040', seam: '#54402b' },
    art: [art('ne', 10, 52, 'leverRule', 'c-rule')],
    items: [
      item('lampShelf', 60, 4, 22, 8, 'c-lamps'),
      item('ironStove', 95, 5, 9, 9, 'c-stove'),
      item('teaTable', 89, 19, 14, 14, 'c-stove'),
      item('relayRack', 3, 6, 10, 38, null, { v: 2, on: train }),
      item('cableReel', 60, 86, 18, 16, null),
      item('coatRack', 4, 49, 4, 4, null),
      item('rug', 28, 34, 48, 40, null, { c: '#5a4538' }),
      item('writingDesk', 36, 40, 24, 12, null),
      item('dutyLog', 46, 43, 8, 6, 'c-log', { lift: 14 }),
      item('telegraph', 38, 43, 6, 5, null, { lift: 14 }),
      item('roundStool', 46, 58, 6, 6, null),
      item('floorLamp', 64, 38, 5, 5, null),
      item('campBed', 4, 78, 10, 24, 'c-bed'),
      item('armchair', 80, 54, 10, 10, null),
    ],
  });

  const tunnel = cell(1, 2, 'metro', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#6e6a60', trim: '#2c2a26' },
    floor: { kind: 'concrete', base: '#6b6963', alt: '#615f5a', seam: '#403f3b' },
    art: [
      art('ne', 2, 51, 'lineMap', 'd-map', { old: true }),
      art('nw', 42, 50, 'tunnelMouth', 'd-tunnel', { gone: train }),
    ],
    items: [
      item('tunnelTrack', 0, 48, 92, 20, null, { under: true }),
      item('bufferStop', 94, 49, 10, 18, null),
      item('handcar', 46, 49, 24, 18, 'd-handcar', { lift: 4.5 }),
      ...BUCKETS.map(([i, j], k) =>
        k === mine ? item('fireBucket', i, j, 7, 7, 'd-handle-bucket', has('handle-found') ? { hole: true } : { handle: true }) : item('fireBucket', i, j, 7, 7, 'd-buckets'),
      ),
      item('railPile', 44, 84, 40, 12, 'd-rails'),
    ],
  });

  const carriage = cell(1, 0, 'metro', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#e9dfc3', trim: '#2f5d4f' },
    floor: { kind: 'wood', base: '#94704c', alt: '#876543', seam: '#5c432c' },
    art: [
      art('ne', 12, 55, 'stripMap', 'e-strip'),
      art('ne', 8, 38, 'carWindow', null),
      art('ne', 43, 38, 'carWindow', null),
      art('ne', 78, 38, 'carWindow', null),
      art('nw', 42, 52, 'rearWindow', 'e-window'),
    ],
    items: [
      item('carBench', 8, 1, 44, 12, null),
      item('carBench', 60, 1, 44, 12, null),
      item('sealedLetter', 26, 7, 6, 4, 'e-letter', { lift: 10.4 }),
      item('driverCap', 74, 5, 7, 6, 'e-cap', { lift: 10.4 }),
      item('strapRail', 34, 28, 40, 4, 'e-straps'),
      item('recordCase', 50, 50, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('strapRail', 34, 78, 40, 4, 'e-straps'),
      item('carBench', 8, 92, 44, 10, null, { low: true }),
      item('carBench', 60, 92, 44, 10, null, { low: true }),
    ],
  });

  return [carriage, hall, platform, cabin, tunnel];
}
