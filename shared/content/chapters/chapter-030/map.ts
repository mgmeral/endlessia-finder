import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, dark, door, item, lantern, room, type MapView, type RoomParts } from '../kit';
import { LAMPS } from './board';
import { POSTS, layout030 } from './variant';

/**
 * CHAPTER-030 map: a workshop full of lamps, dark but for the player's own lanterns, and the shop behind
 * it. What changes with progress: the dark, the cabinet with the nine lamps (no air, some burn, all
 * burn), the lamp with the wing nut, the door that is ajar, the lamp above the street door and those on
 * the wall, the lights of the town, the tea and the record case.
 *
 *                     (1,0) E shop
 *                        ⌂  the door on B's NE wall, ajar
 *   (0,1) A master ───── (1,1) B lamps ────── (2,1) C apprentice
 *                        │
 *                     (1,2) D yard
 */

const cell = (x: number, y: number, kind: RoomKind, parts: RoomParts) => room('chapter-030', 0x0b30, x, y, kind, parts);

/** Lamplight on a wall, `at` its middle. */
const patch = (wall: 'ne' | 'nw', at: number, r = 62) => (wall === 'ne' ? { i: at, j: 0, z: 34, r } : { i: 0, j: at, z: 34, r });

export function chapter030Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const [awake, done, found, lamp] = [has('lamps-awake'), has('lamps-lit'), has('nut-found'), has('lamp-30')];
  const { moods, nut } = layout030(view.variant ?? 0);
  const night = done ? 0 : 0.7;
  const lit = done ? LAMPS.map((_, n) => n) : awake ? moods.lit : [];

  const hall = [
    item('moodCabinet', 40, 44, 46, 16, 'b-board', { air: awake, lit: lit.join() }),
    item('wickBench', 6, 74, 16, 32, 'b-bench'),
    item('glassOven', 86, 12, 20, 20, 'b-oven'),
    lantern(18, 30),
    lantern(82, 22),
    lantern(36, 74),
    lantern(92, 72),
    lantern(60, 98),
  ];
  const lamps = cell(1, 1, 'gallery', {
    ne: done ? door(56) : WALL,
    nw: door(56),
    wall: { base: '#a8805a', trim: '#4f3420' },
    floor: { kind: 'wood', base: '#8f6a46', alt: '#84603e', seam: '#4e3420' },
    gloom: dark(night, hall, patch('ne', 57, 80), patch('nw', 30, 60), { i: 63, j: 58, z: 30, r: awake ? 110 : 84 }),
    art: [art('ne', 42, 57, done ? 'shopDoorOpen' : 'shopDoorAjar', 'b-door'), art('ne', 12, 48, 'meridianSeal', 'b-seal'), art('nw', 12, 50, 'lampPlans', null)],
    items: hall,
  });

  const corner = [
    item('globeShelf', 6, 1, 40, 9, 'a-globes'),
    item('rug', 36, 42, 44, 40, null, { c: '#6a4a3a' }),
    item('burntBook', 42, 50, 30, 15, 'a-book'),
    item('twoAprons', 92, 30, 9, 24, 'a-aprons'),
    item('heightBoard', 2, 78, 6, 20, 'a-marks'),
    lantern(28, 26),
    lantern(82, 18),
    lantern(34, 92),
    lantern(82, 84),
  ];
  const master = cell(0, 1, 'carpentry', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#b89468', trim: '#5a3c22' },
    floor: { kind: 'wood', base: '#946c44', alt: '#89623c', seam: '#52361e' },
    gloom: dark(night, corner, patch('ne', 60, 86), patch('nw', 84, 50), { i: 56, j: 56, z: 22, r: 66 }),
    art: [art('ne', 58, 55, 'lampOrder', 'a-order'), art('nw', 18, 50, 'lampPlans', null)],
    items: corner,
  });

  const nook = [
    item('rug', 36, 44, 44, 40, null, { c: '#d8a03c' }),
    item('lowDesk', 46, 52, 24, 14, 'c-book'),
    item('gluedBank', 86, 34, 12, 12, 'c-bank'),
    item('stubTray', 8, 8, 22, 14, 'c-stubs'),
    item('lastMatch', 8, 88, 13, 13, 'c-matches'),
    lantern(38, 26),
    lantern(82, 20),
    lantern(32, 94),
    lantern(84, 80),
  ];
  const apprentice = cell(2, 1, 'nursery', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#a8c4b4', trim: '#4a6a58' },
    floor: { kind: 'wood', base: '#b08a5c', alt: '#a58052', seam: '#6a4a2c' },
    gloom: dark(night, nook, patch('ne', 72, 80), { i: 58, j: 58, z: 20, r: 66 }),
    art: [art('ne', 40, 54, 'crayonTown', 'c-map'), art('nw', 14, 48, 'crayonDuck', null)],
    items: nook,
  });

  const outside = [
    ...POSTS.map((p, n) => item('trialLamp', p.i, p.j, 12, 12, n === nut ? 'd-lamp' : 'd-lamps', { nut: n === nut && !found })),
    item('rainCan', 40, 44, 18, 12, 'd-rain'),
    item('windBellows', 82, 44, 18, 26, 'd-wind'),
    item('darkChest', 46, 82, 22, 16, 'd-dark'),
    lantern(28, 30),
    lantern(76, 24),
    lantern(32, 66),
    lantern(78, 82),
    lantern(34, 100),
  ];
  const yard = cell(1, 2, 'garden', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#a8745a', trim: '#5f3c2c' },
    floor: { kind: 'tile', base: '#a49c8c', alt: '#988f80', seam: '#6a6458' },
    gloom: dark(night, outside, { i: 60, j: 40, z: 24, r: 60 }),
    art: [],
    items: outside,
  });

  const drunk = has('tea-drunk');
  const home = [
    item('fiftyLamps', 6, 0, 60, 3, 'e-lamps', { n: lamp ? 30 : 29 }),
    item('rug', 30, 38, 56, 48, null, { c: '#8a3c3c' }),
    item('lampKeeper', 34, 40, 20, 24, 'e-keeper'),
    item('teaTogether', 58, 48, 18, 18, 'e-tea', { empty: drunk }),
    item('roundStool', 66, 74, 9, 9, null),
    item('wickTrike', 4, 86, 32, 18, 'e-trike'),
    item('recordCase', 94, 30, 12, 10, 'e-record-case', { empty: has('record-taken') }),
  ];
  const shop = cell(1, 0, 'home', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#d8a878', trim: '#6a3f28' },
    floor: { kind: 'wood', base: '#a8784c', alt: '#9d6e44', seam: '#5e3c22' },
    gloom: { level: lamp ? 0.1 : 0.32, lights: [{ i: 36, j: 0, z: 34, r: 90 }, { i: 96, j: 0, z: 34, r: 60 }, { i: 0, j: 56, z: 44, r: lamp ? 110 : 40 }, { i: 56, j: 56, z: 24, r: 90 }, { i: 100, j: 36, z: 22, r: 50 }, { i: 20, j: 98, z: 16, r: 50 }] },
    art: [art('ne', 74, 54, 'countedTown', 'e-window', { n: lamp ? 30 : 29 }), art('nw', 40, 56, 'streetDoor', 'e-lamp', { lit: lamp })],
    items: home,
  });

  return [shop, master, lamps, apprentice, yard];
}
