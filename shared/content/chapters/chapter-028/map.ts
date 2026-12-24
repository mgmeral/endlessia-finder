import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, dark, door, item, lantern, room, type MapView, type RoomParts } from '../kit';
import { CHESTS, layout028 } from './variant';

/**
 * CHAPTER-028 map: an old pharmacy on night duty, dark but for the player's own lanterns. What changes
 * with progress: the dark itself, the glasses before the prescription, the patient's bottle on the
 * counter, the wall of drawers, the herb chest, the lamp and the record case.
 *
 *                     (1,0) E behind the drawers
 *                        ⌂  the wall of drawers on B's NE wall
 *   (0,1) A waiting ──── (1,1) B pharmacy ─── (2,1) C laboratory
 *                        │
 *                     (1,2) D herb store
 */

const cell = (x: number, y: number, kind: RoomKind, parts: RoomParts) => room('chapter-028', 0x0b28, x, y, kind, parts);

const TILES = { kind: 'checker', base: '#e4e2d2', alt: '#7f9c90', seam: '#566a60' } as const;

/** The herb chests are as wide as they are deep: the picture is on both sides one can see. */
const CHEST = 15;
/** Lamplight on a wall, `at` its middle. */
const patch = (wall: 'ne' | 'nw', at: number, r = 62) => (wall === 'ne' ? { i: at, j: 0, z: 34, r } : { i: 0, j: at, z: 34, r });

export function chapter028Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const [clear, given] = [has('scrip-clear'), has('syrup-given')];
  const { herbs, glasses } = layout028(view.variant ?? 0);
  const night = given ? 0 : 0.7;

  const shop = [
    item('rug', 34, 62, 44, 32, null, { c: '#4f7a68' }),
    item('pourCounter', 18, 34, 46, 17, 'b-counter', { ready: clear && !given, done: given }),
    item('scripStand', 82, 38, 10, 14, 'b-scrip', { clear }),
    item('bellPost', 22, 86, 11, 11, 'b-bell'),
    lantern(86, 16),
    lantern(70, 88),
    lantern(8, 34),
  ];
  const pharmacy = cell(1, 1, 'pharmacy', {
    ne: given ? door(56) : WALL,
    nw: door(56),
    wall: { base: '#b4cdb8', trim: '#4f6a55' },
    floor: TILES,
    gloom: dark(night, shop, patch('ne', 24, 80), { i: 44, j: 46, z: 24, r: 84 }, { i: 86, j: 46, z: 24, r: 56 }),
    art: [
      art('ne', 6, 56, 'bottleShelves', null, { n: 1 }),
      art('ne', 42, 57, given ? 'openDrawerWall' : 'drawerWall', 'b-drawers'),
      art('ne', 84, 48, 'meridianSeal', 'b-seal'),
      art('nw', 80, 56, 'bottleShelves', null, { n: 2 }),
      art('nw', 18, 52, 'dutySign', null),
    ],
    items: shop,
  });

  const seats = [
    item('rug', 34, 38, 46, 44, null, { c: '#9a5a4a' }),
    item('heelBench', 5, 26, 14, 44, 'a-bench'),
    item('leechJar', 6, 84, 13, 13, 'a-leeches'),
    item('weighScale', 88, 36, 13, 16, 'a-scale'),
    lantern(28, 22),
    lantern(78, 20),
    lantern(28, 82),
    lantern(72, 88),
  ];
  const waiting = cell(0, 1, 'pharmacy', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#d8c69c', trim: '#6f5636' },
    floor: { kind: 'wood', base: '#a87e52', alt: '#9c7348', seam: '#614429' },
    gloom: dark(night, seats, patch('ne', 34, 84), patch('ne', 88, 70), patch('nw', 48, 70)),
    art: [
      art('ne', 6, 55, 'coughChart', 'a-chart'),
      art('ne', 74, 54, 'eyeTest', 'a-eyes'),
      art('nw', 30, 54, 'quietPlease', null),
    ],
    items: seats,
  });

  const bench = [
    item('stillKettle', 6, 6, 32, 20, 'c-still'),
    item('cureShelf', 60, 1, 34, 10, 'c-shelf'),
    item('rug', 34, 42, 44, 40, null, { c: '#54688a' }),
    item('measureDesk', 42, 46, 30, 15, 'c-book'),
    item('lensTable', 6, 82, 14, 16, 'c-lens'),
    item('bigMortar', 86, 74, 14, 14, 'c-mortar'),
    lantern(46, 18),
    lantern(28, 40),
    lantern(28, 94),
    lantern(82, 34),
  ];
  const laboratory = cell(2, 1, 'pharmacy', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#a9bcc4', trim: '#46565e' },
    floor: { kind: 'tile', base: '#d4d6cc', alt: '#c6c9be', seam: '#8a9088' },
    gloom: dark(night, bench, patch('ne', 76, 70), { i: 56, j: 52, z: 22, r: 70 }),
    art: [art('nw', 14, 52, 'dropLesson', null)],
    items: bench,
  });

  const store = [
    ...CHESTS.map((c, n) => item('herbChest', c.i, c.j, CHEST, CHEST, n === glasses ? 'd-chest' : 'd-chests', { herb: herbs[n], open: n === glasses && has('glasses-found') })),
    item('herbRack', 40, 40, 44, 10, 'd-bundles'),
    item('leafPress', 40, 84, 15, 13, 'd-press'),
    item('catnipSack', 84, 76, 15, 15, 'd-mouse'),
    lantern(28, 28),
    lantern(76, 26),
    lantern(28, 62),
    lantern(28, 96),
    lantern(68, 72),
  ];
  const herbStore = cell(1, 2, 'pharmacy', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#c4b48a', trim: '#5f5232' },
    floor: { kind: 'wood', base: '#8f7048', alt: '#856640', seam: '#523d24' },
    gloom: dark(night, store, { i: 62, j: 46, z: 40, r: 64 }),
    art: [art('nw', 34, 54, 'leafPictures', null)],
    items: store,
  });

  const lamp = has('lamp-28');
  const behind = [
    item('fiftyLamps', 6, 0, 60, 3, 'e-lamps', { n: lamp ? 28 : 27 }),
    item('rug', 30, 34, 44, 42, null, { c: '#7a4a5a' }),
    item('doseLamp', 44, 46, 15, 15, 'e-lamp', { lit: lamp }),
    item('recordCase', 84, 46, 12, 10, 'e-record-case', { empty: has('record-taken') }),
    item('pushedDrawer', 80, 2, 20, 13, 'e-letter'),
    item('spoonTray', 46, 84, 14, 12, 'e-spoon'),
    item('armchair', 6, 84, 10, 10, null),
  ];
  const back = cell(1, 0, 'home', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#c0a48c', trim: '#5f4030' },
    floor: { kind: 'wood', base: '#96683f', alt: '#8a5e38', seam: '#523620' },
    gloom: lamp ? undefined : { level: 0.45, lights: [{ i: 36, j: 0, z: 34, r: 110 }, { i: 0, j: 48, z: 32, r: 64 }, { i: 52, j: 52, z: 20, r: 70 }, { i: 90, j: 10, z: 22, r: 50 }] },
    art: [art('nw', 28, 54, 'streamPicture', 'e-picture')],
    items: behind,
  });

  return [back, waiting, pharmacy, laboratory, herbStore];
}
