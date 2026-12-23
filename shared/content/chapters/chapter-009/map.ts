import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { layout009, squareName, way } from './variant';

/**
 * CHAPTER-009 map: the narrow house of a cartographer, its rooms one step below the other. What changes
 * with progress: the globe with the knife, the compass rose and the pin on the city map, the wall map
 * over the door and the record case.
 *
 *   (0,0) E paper room
 *     ═╪═ wall map
 *   (0,1) A drawing room ── (1,1) B globe hall
 *                                 │
 *                           (1,2) C workshop ── (2,2) D map room
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-009', 0x09ae, x, y, kind, parts);

/** Where the globes stand in the hall. */
const SPOTS = [[8, 14], [90, 10], [96, 54], [84, 94], [42, 96], [8, 90]] as const;

export function chapter009Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const open = has('door-open');
  const l = layout009(view.variant ?? 0);

  const paperRoom = cell(0, 0, 'library', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#cbb98a', trim: '#7a5c36' },
    floor: { kind: 'wood', base: '#a08058', alt: '#957650', seam: '#6b5236' },
    art: [
      art('ne', 2, 55, 'mapSheets', 'e-walls'),
      art('ne', 64, 55, 'mapSheets', 'e-walls', { v: 1 }),
      art('ne', 44, 47, 'letterFrames', 'e-signatures'),
      art('nw', 2, 55, 'mapSheets', 'e-walls', { v: 2 }),
      art('nw', 64, 55, 'mapSheets', 'e-walls', { v: 3 }),
    ],
    items: [
      item('paperCity', 30, 34, 56, 44, 'e-city'),
      item('recordCase', 92, 84, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('sideTable', 8, 88, 14, 10, null),
      item('sealedLetter', 12, 91, 6, 4, 'e-letter', { lift: 12 }),
      item('stormLantern', 17, 90, 4, 4, null, { lift: 12 }),
      item('rollBasket', 6, 8, 8, 8, null),
      item('paperPile', 94, 8, 11, 9, null),
    ],
  });

  const drawingRoom = cell(0, 1, 'library', {
    ne: open ? door(56) : WALL,
    nw: WALL,
    wall: { base: '#466463', trim: '#22393a' },
    floor: { kind: 'wood', base: '#9a734c', alt: '#8e6a45', seam: '#5f4529' },
    art: [
      art('ne', 49, 43, 'paperDoor', 'a-wall', { open }),
      art('ne', 61, 55, 'meridianSeal', 'a-seal'),
      art('ne', 12, 53, 'atticWindow', 'a-window'),
      art('ne', 84, 52, 'coastPrint', null, { v: 2 }),
      art('nw', 26, 53, 'atticWindow', 'a-window', { v: 1 }),
      art('nw', 74, 52, 'coastPrint', null, { v: 1 }),
    ],
    items: [
      item('rollRack', 8, 4, 30, 9, 'a-rolls'),
      item('rug', 30, 34, 60, 56, null, { c: '#7a3b35' }),
      item('mapTable', 40, 40, 40, 40, 'a-map', { marks: l.marks.map(squareName).join(''), bare: has('rose-bare'), pin: open ? squareName(way(l)[2]) : '' }),
      item('drawingDesk', 6, 82, 26, 16, 'a-desk'),
      item('floorLamp', 6, 66, 5, 5, null),
      item('rollBasket', 94, 14, 8, 8, null),
      item('globe', 92, 90, 8, 8, null),
    ],
  });

  const globeHall = cell(1, 1, 'library', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#3d4d76', trim: '#1f2a47' },
    floor: { kind: 'checker', base: '#d9cfb4', alt: '#5a6a8c', seam: '#8a8672' },
    art: [art('ne', 38, 54, 'hallWindow', 'b-window'), art('nw', 24, 50, 'starChart', null), art('nw', 84, 50, 'starChart', null, { v: 1 })],
    items: [
      item('greatGlobe', 46, 46, 30, 30, 'b-great'),
      ...SPOTS.map(([i, j], k) => {
        const who = l.globes[k];
        const mine = who === l.knife;
        return item('deskGlobe', i, j, 10, 10, `b-${who}`, { who, gap: mine && !has('knife-found'), open: mine && has('knife-found') });
      }),
    ],
  });

  const workshop = cell(1, 2, 'library', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#bfae8b', trim: '#6b5236' },
    floor: { kind: 'wood', base: '#83664a', alt: '#785d43', seam: '#4f3c2a' },
    art: [
      art('ne', 8, 50, 'scalePlate', 'c-scale', { n: l.scale }),
      art('ne', 37, 51, 'routeNote', 'c-route'),
      art('ne', 76, 52, 'instrumentWall', 'c-tools'),
      art('nw', 16, 53, 'atticWindow', null, { v: 2 }),
      art('nw', 70, 53, 'atticWindow', null, { v: 3 }),
    ],
    items: [
      item('mapPress', 40, 48, 34, 18, 'c-press'),
      item('sideTable', 6, 44, 14, 10, null),
      item('paperBoat', 10, 47, 6, 4, 'c-boat', { lift: 12 }),
      item('paperLine', 8, 96, 48, 4, 'c-line'),
      item('theodolite', 88, 82, 10, 10, 'c-theodolite'),
      item('copperPlates', 88, 14, 14, 10, null),
      item('paperPile', 92, 48, 11, 9, null),
    ],
  });

  const mapRoom = cell(2, 2, 'library', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#74403d', trim: '#3c1f1e' },
    floor: { kind: 'carpet', base: '#8a7350', alt: '#80694a', seam: '#5f4d34' },
    art: [
      art('ne', 26, 53, 'atticWindow', null, { v: 4 }),
      art('ne', 54, 53, 'coastPrint', 'd-prints'),
      art('ne', 80, 53, 'coastPrint', 'd-prints', { v: 1 }),
      art('nw', 24, 50, 'hillPrint', null),
      art('nw', 82, 50, 'starChart', null),
    ],
    items: [
      item('ironStove', 8, 6, 9, 9, 'd-stove'),
      item('mapCabinet', 58, 4, 40, 14, 'd-cabinet'),
      item('rug', 48, 58, 50, 40, null, { c: '#33506b' }),
      item('writingDesk', 30, 42, 24, 12, null),
      item('journalBook', 38, 46, 6, 4, 'd-journal', { lift: 14 }),
      item('stormLantern', 31, 43, 4, 4, null, { lift: 14 }),
      item('atlasStand', 92, 44, 12, 10, 'd-index'),
      item('armchair', 52, 76, 10, 10, null),
      item('teaTable', 68, 74, 14, 14, 'd-tea'),
      item('armchair', 88, 76, 10, 10, null),
      item('rollBasket', 6, 88, 8, 8, null),
      item('paperPile', 20, 90, 11, 9, null),
    ],
  });

  return [paperRoom, drawingRoom, globeHall, workshop, mapRoom];
}
