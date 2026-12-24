import type { IsoCell, IsoItem } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView, type RoomParts } from '../kit';
import { BOOTS, layout026 } from './variant';

/**
 * CHAPTER-026 map: a mine nobody has lit yet. Every room is dark but for the player's own lanterns;
 * what changes with progress: the dark itself (great lamp, then the light in the deepest room), the
 * light table, the mole, the gallery door, the oily boots, the lamp and the record case.
 *
 *                     (1,0) E crystal room
 *                        ⌂  the gallery door at B's NE wall
 *   (0,1) A office ──── (1,1) B pit head ─── (2,1) C underground stable
 *                        │
 *                     (1,2) D changing room
 */

const cell = (x: number, y: number, kind: RoomKind, parts: RoomParts) => room('chapter-026', 0x0b26, x, y, kind, parts);

/** The lanterns stand on the floor and light only what is right beside them. */
const lantern = (i: number, j: number) => item('stormLantern', i, j, 6, 6, null);
const dark = (level: number, items: IsoItem[], ...more: { i: number; j: number; z: number; r: number }[]) =>
  level ? { level, lights: [...items.filter((o) => o.kind === 'stormLantern').map((o) => ({ i: o.i + 3, j: o.j + 3, z: 14, r: 92 })), ...more] } : undefined;

const ROCK = { base: '#6a6058', trim: '#4a3a2c' };

export function chapter026Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const [lit, done] = [has('lamp-lit'), has('way-open')];
  const { mine, board, way } = layout026(view.variant ?? 0);
  const night = done ? 0 : lit ? 0.3 : 0.74;

  const top = [
    item('pitLift', 6, 8, 24, 24, 'b-lift'),
    item('greatLamp', 24, 82, 18, 18, 'b-lamp', { lit }),
    item('mirrorTable', 38, 44, 38, 22, 'b-table', {
      mirrors: board.mirrors.join(),
      rooms: board.rooms.join(),
      lamp: board.lamp,
      end: board.end,
      lit,
      // the light and its mirrors are only told here when the lock is open
      leans: done ? way.leans.map((l) => l ?? 'r').join('') : 'rrrrrrrrrrr',
      way: done ? way.path.join() : '',
    }),
    lantern(82, 72),
    lantern(88, 22),
  ];
  const head = cell(1, 1, 'mechanic', {
    ne: done ? door(56) : WALL,
    nw: door(56),
    wall: ROCK,
    floor: { kind: 'wood', base: '#7a6248', alt: '#715a42', seam: '#43342a' },
    gloom: dark(lit ? 0 : night, top),
    art: [
      art('ne', 41, 57, done ? 'openMineDoor' : 'mineDoor', 'b-door'),
      art('ne', 82, 48, 'meridianSeal', 'b-seal'),
      art('nw', 76, 56, 'bellCode', 'b-bell'),
    ],
    items: top,
  });

  const desk = [
    item('minerHelmets', 8, 2, 34, 8, 'a-helmets'),
    item('canaryCage', 88, 22, 14, 14, 'a-canary'),
    item('rug', 34, 40, 48, 40, null, { c: '#7a3f34' }),
    item('foremanDesk', 42, 48, 30, 15, 'a-book'),
    item('roundStool', 54, 70, 6, 6, null),
    lantern(76, 60),
    lantern(12, 26),
  ];
  const office = cell(0, 1, 'library', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#8a6e50', trim: '#4a3322' },
    floor: { kind: 'wood', base: '#8f6e48', alt: '#856440', seam: '#553c26' },
    gloom: dark(night, desk),
    art: [art('ne', 46, 52, 'brassTags', 'a-tags'), art('nw', 38, 54, 'mineMap', 'a-map')],
    items: desk,
  });

  const straw = [
    item('ponyStall', 6, 2, 36, 24, 'c-stall'),
    item('hayDesk', 42, 46, 24, 14, 'c-diary'),
    item('coalCart', 22, 78, 26, 16, 'c-cart'),
    item('moleHole', 80, 72, 16, 16, 'c-mole', { shades: lit }),
    lantern(72, 40),
    lantern(60, 84),
  ];
  const stable = cell(2, 1, 'mountain', {
    ne: WALL,
    nw: door(56),
    wall: ROCK,
    floor: { kind: 'concrete', base: '#8f7a58', alt: '#857150', seam: '#6a5840' },
    gloom: dark(night, straw),
    art: [art('ne', 62, 52, 'ponyPhoto', 'c-photo')],
    items: straw,
  });

  const lockers = [
    item('lampRack', 6, 2, 32, 9, 'd-lamps'),
    item('chainClothes', 78, 1, 28, 14, 'd-clothes'),
    item('minersBench', 38, 54, 32, 11, 'd-bench'),
    ...BOOTS.map(([i, j], n) => item('minerBoots', i, j, 9, 9, n === mine ? 'd-boot' : 'd-boots', { n, oil: n === mine && !has('oil-found') })),
    lantern(44, 34),
    lantern(76, 72),
    lantern(20, 88),
  ];
  const changing = cell(1, 2, 'mechanic', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#9aa39a', trim: '#5a6460' },
    floor: { kind: 'tile', base: '#a8aca2', alt: '#9ca096', seam: '#70746c' },
    gloom: dark(night, lockers),
    art: [art('nw', 8, 52, 'minerRules', 'd-rules')],
    items: lockers,
  });

  const lamp = has('lamp-26');
  const deep = [
    item('fiftyLamps', 6, 0, 60, 3, 'e-lamps', { n: lamp ? 26 : 25 }),
    item('crystals', 78, 6, 24, 18, 'e-crystals', { n: 1 }),
    item('crystals', 8, 84, 18, 16, 'e-crystals', { n: 2 }),
    item('crystals', 88, 82, 12, 12, 'e-crystals', { n: 3 }),
    item('lampStone', 40, 36, 18, 18, 'e-lamp', { lit: lamp }),
    item('recordCase', 84, 46, 12, 10, 'e-record-case', { empty: has('record-taken') }),
    item('ropeBasket', 56, 76, 11, 11, 'e-letter'),
  ];
  const bottom = cell(1, 0, 'mountain', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#5a5468', trim: '#3a3444' },
    floor: { kind: 'concrete', base: '#6a6478', alt: '#625c70', seam: '#4a4458' },
    gloom: lamp ? undefined : { level: 0.45, lights: [{ i: 0, j: 40, z: 34, r: 130 }, { i: 48, j: 45, z: 20, r: 80 }, { i: 88, j: 24, z: 30, r: 70 }] },
    art: [art('nw', 22, 58, 'twoShadows', 'e-shadows')],
    items: deep,
  });

  return [bottom, office, head, stable, changing];
}
