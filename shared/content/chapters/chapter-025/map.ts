import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { BUSHES, layout025 } from './variant';

/**
 * CHAPTER-025 map: the hedge maze and what belongs to it. What changes with progress: the bush with
 * the shears, the table (under ivy, free, with a light in the tiny house), the peacock, the door of
 * leaves, and the record case.
 *
 *                     (1,0) E the house in the middle
 *                        ⌂  the door of leaves at B's NE wall
 *   (0,1) A shed ────── (1,1) B entrance ─── (2,1) C snail hotel
 *                        │
 *                     (1,2) D cut bushes
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-025', 0x0b25, x, y, kind, parts);

export function chapter025Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const done = has('way-open');
  const { mine, maze, ways } = layout025(view.variant ?? 0);

  const court = cell(1, 1, 'garden', {
    ne: done ? door(56) : WALL,
    nw: door(56),
    wall: { base: '#3f6f42', trim: '#2a4a30' },
    floor: { kind: 'grass', base: '#6f9a54', alt: '#66904c', seam: '#4a7038' },
    art: [
      art('ne', 5, 50, 'leafWall', null),
      art('ne', 41, 57, done ? 'openHedgeDoor' : 'hedgeDoor', 'b-door'),
      art('ne', 82, 48, 'meridianSeal', 'b-seal'),
      art('nw', 78, 50, 'leafWall', null),
    ],
    items: [
      item('mazePeacock', 12, 10, 20, 20, 'b-peacock', { open: done }),
      item('mazeBooth', 2, 34, 14, 20, 'b-booth'),
      item('mazeTable', 40, 40, 36, 36, 'b-table', {
        odd: maze.odd,
        gate: maze.gate,
        // the wind has turned them all
        ways: done ? ways.join('') : 'vvvvvvvv',
        marks: maze.marks.map((m) => `${m.id}.${m.court}`).join(),
        ivy: !has('ivy-cut'),
        done,
      }),
      item('mazeSigns', 88, 24, 10, 10, 'b-sign'),
      item('stormLantern', 90, 88, 6, 6, null),
    ],
  });

  const shed = cell(0, 1, 'florist', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#b99a6c', trim: '#5a3f26' },
    floor: { kind: 'wood', base: '#9a7448', alt: '#8f6a40', seam: '#5f4428' },
    art: [art('ne', 6, 50, 'gardenTools', 'a-tools')],
    items: [
      item('seedDrawers', 68, 2, 30, 9, 'a-seeds'),
      item('bootPlants', 10, 6, 26, 8, 'a-boots'),
      item('bushBarber', 8, 38, 17, 17, 'a-barber'),
      item('rug', 36, 40, 46, 38, null, { c: '#4f7a4a' }),
      item('gardenDesk', 46, 50, 26, 12, 'a-book'),
      item('roundStool', 56, 68, 6, 6, null),
      item('floorLamp', 6, 84, 6, 6, null),
    ],
  });

  const hotel = cell(2, 1, 'cafe', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#d8c2a4', trim: '#7a4a34' },
    floor: { kind: 'checker', base: '#e8dcc4', alt: '#b9c8a8', seam: '#8a9a7c' },
    art: [art('ne', 50, 50, 'missingPosters', 'c-posters')],
    items: [
      item('snailInn', 12, 6, 30, 22, 'c-hotel'),
      item('snailDesk', 38, 44, 24, 12, 'c-diary'),
      item('snailRace', 40, 78, 46, 16, 'c-race'),
      item('sideTable', 84, 36, 14, 10, null),
      item('snailKey', 87, 38, 8, 6, 'c-key', { lift: 12 }),
      item('floorLamp', 8, 90, 6, 6, null),
    ],
  });

  const bushes = cell(1, 2, 'garden', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#4a7a8a', trim: '#2c4a34' },
    floor: { kind: 'grass', base: '#7fa65a', alt: '#769c52', seam: '#54783c' },
    art: [art('nw', 32, 50, 'bushPlan', 'd-plans')],
    items: [
      ...BUSHES.map(([i, j], n) => item('cutBush', i, j, 14, 14, n === mine ? 'd-half' : 'd-bushes', { n, half: n === mine, shears: n === mine && !has('shears-found') })),
      item('leafCart', 74, 80, 20, 13, 'd-cart'),
      item('birdTower', 92, 46, 9, 9, 'd-birdhouse'),
      item('stormLantern', 30, 94, 6, 6, null),
    ],
  });

  const house = cell(1, 0, 'home', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#c98a5a', trim: '#6a3f28' },
    floor: { kind: 'wood', base: '#b0804e', alt: '#a57646', seam: '#6a4a2c' },
    art: [art('ne', 72, 56, 'darkDoor', 'e-door'), art('nw', 34, 50, 'hedgeView', 'e-window')],
    items: [
      item('fiftyLamps', 6, 0, 60, 3, 'e-lamps', { n: 25 }),
      item('ironStove', 6, 84, 12, 12, null),
      item('rug', 30, 32, 46, 46, null, { c: '#a8423a' }),
      item('teaForTwo', 44, 46, 16, 16, 'e-tea'),
      item('rockingChair', 48, 28, 10, 10, 'e-chair'),
      item('footStool', 62, 34, 7, 6, 'e-chair'),
      item('armchair', 28, 50, 10, 10, null),
      item('recordCase', 84, 46, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('sideTable', 82, 18, 14, 10, null),
      item('giftLamp', 85, 19, 8, 8, 'e-gift', { lift: 12 }),
      item('sideTable', 62, 84, 14, 10, null),
      item('sealedLetter', 66, 87, 6, 4, 'e-letter', { lift: 12 }),
    ],
  });

  return [house, shed, court, hotel, bushes];
}
