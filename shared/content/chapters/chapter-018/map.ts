import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { walk } from './board';
import { BEARS, layout018 } from './variant';

/**
 * CHAPTER-018 map: a toy shop. What changes with progress: the bear with the key, the duck in its toy
 * town, the front of the big doll's house that opens down the middle, and the record case.
 *
 *                   (1,0) E shoebox rooms
 *                     ⌂  the doll's house at B's NE wall
 *   (0,1) A shop ─ (1,1) B toy town ─ (2,1) C repair workshop
 *                     │
 *                  (1,2) D children's corner
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-018', 0x0b18, x, y, kind, parts);

export function chapter018Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const done = has('duck-walks');
  const { town, mine, steps } = layout018(view.variant ?? 0);

  const streets = cell(1, 1, 'gallery', {
    ne: done ? door(56) : WALL,
    nw: door(56),
    wall: { base: '#c98f7c', trim: '#6b3a32' },
    floor: { kind: 'wood', base: '#b98d5c', alt: '#ae8354', seam: '#7a5632' },
    art: [art('nw', 84, 44, 'meridianSeal', 'b-seal')],
    items: [
      ...(done ? [item('dollLeaf', 24, 1, 20, 4, 'b-house', { side: 0 }), item('dollLeaf', 84, 1, 20, 4, 'b-house', { side: 1 })] : [item('dollFront', 44, 1, 40, 5, 'b-house', { gate: town.gate })]),
      item('toyTown', 40, 11, 48, 40, 'b-town', {
        plan: town.plan.join('/'),
        stones: Object.entries(town.stones).join(';'),
        gate: town.gate,
        ...(done ? { trail: walk(town, steps).poses.filter((_, k) => steps[k - 1] === 'go').map((p) => `${p.cell},${p.face}`).join(';') } : { duck: town.start, face: town.face, key: has('key-set') }),
      }),
      item('rug', 36, 58, 56, 34, null, { c: '#3f6f73' }),
      item('toyChair', 44, 64, 7, 7, 'b-chairs', { c: '#d9a72e' }),
      item('toyChair', 56, 66, 7, 7, 'b-chairs', { c: '#4a8fb8' }),
      item('toyChair', 68, 64, 7, 7, 'b-chairs', { c: '#5d9a4b' }),
      item('toyChair', 80, 66, 9, 9, 'b-chairs', { c: '#a8493d', big: true }),
      item('toyTrain', 8, 88, 40, 10, 'b-train'),
      item('balloons', 12, 34, 8, 8, null),
      item('toyBall', 96, 94, 7, 7, null),
    ],
  });

  const shop = cell(0, 1, 'home', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#d9b877', trim: '#7a4c2c' },
    floor: { kind: 'checker', base: '#d8cbb0', alt: '#b8654f', seam: '#8f7a5c' },
    art: [art('ne', 6, 52, 'toyShelf', 'a-shelf'), art('nw', 34, 50, 'shopWindow', 'a-window')],
    items: [
      item('toyCounter', 66, 8, 36, 13, 'a-counter'),
      item('rug', 30, 34, 62, 62, null, { c: '#4a6a8a' }),
      ...BEARS.map(([i, j], v) =>
        v === mine ? item('teddy', i, j, 11, 11, 'a-key-bear', { v, neck: has('key-found') ? 'bare' : 'key' }) : item('teddy', i, j, 11, 11, 'a-bears', { v, neck: 'ribbon' }),
      ),
      item('spinTop', 64, 60, 5, 5, 'a-top'),
      item('rockingHorse', 6, 88, 22, 10, 'a-horse'),
      item('toyBall', 12, 12, 7, 7, null),
      item('balloons', 6, 74, 8, 8, null),
    ],
  });

  const workshop = cell(2, 1, 'mechanic', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#8fa39a', trim: '#3f4f49' },
    floor: { kind: 'wood', base: '#a3805a', alt: '#987652', seam: '#66502f' },
    art: [art('ne', 6, 50, 'toolWall', 'c-tools')],
    items: [
      item('dollBeds', 62, 6, 40, 17, 'c-hospital'),
      item('drumModel', 34, 50, 30, 16, 'c-drum'),
      item('roundStool', 46, 70, 6, 6, null),
      item('sideTable', 80, 50, 14, 11, null),
      item('ledgerBook', 84, 53, 6, 4, 'c-book', { lift: 12 }),
      item('eyeDrawers', 6, 30, 10, 18, 'c-eyes'),
      item('woodCrate', 8, 88, 12, 12, null),
      item('toyBall', 24, 92, 7, 7, null),
      item('floorLamp', 94, 92, 6, 6, null),
    ],
  });

  const corner = cell(1, 2, 'home', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#a9c3a4', trim: '#5b6f4a' },
    floor: { kind: 'wood', base: '#c79d69', alt: '#bb925f', seam: '#8a6439' },
    art: [art('nw', 38, 52, 'duckSong', 'd-song'), art('ne', 88, 52, 'heightMarks', 'd-heights')],
    items: [
      item('dollHouses', 5, 4, 44, 14, 'd-houses'),
      item('rug', 40, 46, 44, 42, null, { c: '#b8654f' }),
      item('toyTea', 46, 50, 32, 32, 'd-tea'),
      item('blockTower', 88, 50, 12, 12, 'd-blocks'),
      item('rockingHorse', 78, 92, 22, 10, null),
      item('toyBall', 34, 94, 7, 7, null),
      item('teddy', 8, 86, 11, 11, null, { v: 3, neck: 'ribbon' }),
    ],
  });

  const boxes = cell(1, 0, 'gallery', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#6f6a86', trim: '#3a3550' },
    floor: { kind: 'wood', base: '#8d7355', alt: '#836a4e', seam: '#54422d' },
    art: [art('nw', 28, 50, 'boxShelf', 'e-boxes')],
    items: [
      item('rug', 38, 20, 40, 34, null, { c: '#46587a' }),
      item('turnRoom', 48, 27, 20, 18, 'e-first-room'),
      item('cutTable', 78, 5, 26, 14, 'e-bench'),
      item('recordCase', 48, 62, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('sideTable', 86, 44, 14, 10, null),
      item('sealedLetter', 90, 47, 6, 4, 'e-letter', { lift: 12 }),
      item('woodDuck', 68, 88, 9, 6, 'e-duck', { key: true }),
      item('floorLamp', 32, 64, 6, 6, null),
      item('woodCrate', 8, 90, 12, 12, null),
    ],
  });

  return [boxes, shop, streets, workshop, corner];
}
