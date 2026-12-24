import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, dark, door, item, lantern, room, type MapView, type RoomParts } from '../kit';
import { LUMPS, layout027 } from './variant';

/**
 * CHAPTER-027 map: a museum at night, dark but for the player's own lanterns. What changes with
 * progress: the dark itself, the cap of the show lamp and with it the shadow on the empty wall, the
 * door that is only a shadow, the poster, the stool under the sheet, the lamp and the record case.
 *
 *                     (1,0) E behind the wall
 *                        ⌂  the shadow of a door on B's NE wall
 *   (0,1) A tickets ──── (1,1) B Shadow Hall ─── (2,1) C the guard
 *                        │
 *                     (1,2) D store room
 */

const cell = (x: number, y: number, kind: RoomKind, parts: RoomParts) => room('chapter-027', 0x0b27, x, y, kind, parts);

const PLASTER = { base: '#c9b48e', trim: '#6a4630' };
const PARQUET = { kind: 'wood', base: '#a5764a', alt: '#996c42', seam: '#5f4028' } as const;

/** What the covered things look like from above: all the same. */
const LUMP = 14;
/** The light that throws a shadow on a wall, `at` its middle. */
const patch = (wall: 'ne' | 'nw', at: number, r = 62) => (wall === 'ne' ? { i: at, j: 0, z: 34, r } : { i: 0, j: at, z: 34, r });

export function chapter027Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const [sharp, home] = [has('lamp-sharp'), has('shadow-home')];
  const { figures, cap, said, real } = layout027(view.variant ?? 0);
  const night = home ? 0 : 0.7;

  const show = [
    item('shadowTable', 14, 40, 40, 18, 'b-table', { turned: home }),
    item('showLamp', 28, 78, 12, 14, 'b-lamp', { cap: sharp }),
    item('museumBench', 78, 40, 12, 32, 'b-bench'),
    lantern(86, 14),
    lantern(66, 92),
  ];
  const hall = cell(1, 1, 'gallery', {
    ne: home ? door(56) : WALL,
    nw: door(56),
    wall: { base: '#b9a27c', trim: '#5f3f2c' },
    floor: PARQUET,
    gloom: dark(night, show, patch('ne', 22, 104), { i: 34, j: 52, z: 18, r: 100 }),
    art: [
      // the wall tells the shadow only when it is home
      art('ne', 2, 56, 'wantedShadow', 'b-wall', { shade: home ? real.join() : '', sharp }),
      art('ne', 42, 57, home ? 'openShadowDoor' : 'doorShadow', 'b-door'),
      art('ne', 84, 48, 'meridianSeal', 'b-seal'),
      art('nw', 82, 50, 'shadowRules', null),
    ],
    items: show,
  });

  const desk = [
    item('museumCase', 2, 28, 15, 15, 'a-clock', { what: 'clock' }),
    item('museumCase', 2, 74, 15, 15, 'a-teapot', { what: 'teapot' }),
    item('rug', 38, 38, 48, 44, null, { c: '#7a2f3c' }),
    item('ticketDesk', 44, 48, 32, 15, 'a-file'),
    lantern(82, 24),
    lantern(28, 58),
    lantern(82, 78),
  ];
  const tickets = cell(0, 1, 'gallery', {
    ne: WALL,
    nw: WALL,
    wall: PLASTER,
    floor: { kind: 'checker', base: '#d8c8a4', alt: '#8f6e58', seam: '#5f4838' },
    gloom: dark(night, desk, patch('nw', 28, 74), patch('nw', 74, 74)),
    art: [
      art('ne', 6, 52, 'witnessDrawings', 'a-sketches', Object.fromEntries(said.map((w, n) => [`w${n}`, w.join()]))),
      art('ne', 86, 54, 'wantedPoster', 'a-poster', { found: home }),
      art('nw', 16, 54, 'wallShadow', 'a-clock', { figure: 'owl' }),
      art('nw', 62, 54, 'wallShadow', 'a-teapot', { figure: 'elephant' }),
    ],
    items: desk,
  });

  const lodge = [
    item('armchair', 22, 6, 10, 10, 'c-chair'),
    item('guardDesk', 74, 4, 30, 14, 'c-book'),
    item('rug', 30, 40, 42, 36, null, { c: '#3f5f5a' }),
    item('noonCat', 44, 50, 13, 12, 'c-cat'),
    item('lostThings', 84, 66, 14, 18, 'c-lost'),
    lantern(60, 22),
    lantern(18, 84),
    lantern(74, 88),
  ];
  const guard = cell(2, 1, 'home', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#8f9a82', trim: '#4a4a38' },
    floor: { kind: 'wood', base: '#8f6e48', alt: '#856440', seam: '#553c26' },
    gloom: dark(night, lodge, patch('ne', 16, 74)),
    art: [
      art('ne', 6, 55, 'wallShadow', 'c-chair', { figure: 'throne' }),
      art('nw', 14, 50, 'keyShadows', 'c-keys'),
    ],
    items: lodge,
  });

  const sheets = [
    ...LUMPS.map((l, n) => item('sheetLump', l.i, l.j, LUMP, LUMP, n === cap ? 'd-lump' : 'd-lumps', { open: n === cap && has('cap-found') })),
    item('shadowCrate', 74, 40, 22, 20, 'd-crate'),
    item('museumLadder', 50, 60, 14, 22, 'd-ladder'),
    lantern(44, 26),
    lantern(28, 52),
    lantern(28, 88),
    lantern(80, 84),
  ];
  const store = cell(1, 2, 'gallery', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#b0a48c', trim: '#5a5044' },
    floor: { kind: 'concrete', base: '#a89c86', alt: '#9c907a', seam: '#7a7060' },
    gloom: dark(night, sheets, ...LUMPS.map((l) => patch(l.wall, l.at + 10, 58))),
    art: LUMPS.map((l, n) => art(l.wall, l.at, 55, 'wallShadow', 'd-figures', { figure: figures[n] })),
    items: sheets,
  });

  const lamp = has('lamp-27');
  const behind = [
    item('fiftyLamps', 6, 0, 60, 3, 'e-lamps', { n: lamp ? 27 : 26 }),
    item('puppetShelf', 78, 1, 26, 9, 'e-puppets'),
    item('rug', 32, 32, 40, 40, null, { c: '#4a3f6a' }),
    item('stageLamp', 44, 44, 16, 16, 'e-lamp', { lit: lamp }),
    item('recordCase', 84, 46, 12, 10, 'e-record-case', { empty: has('record-taken') }),
    item('shadowBed', 48, 82, 22, 17, 'e-bed'),
    item('letterStick', 0, 82, 24, 8, 'e-letter'),
  ];
  const stage = cell(1, 0, 'gallery', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#8a7890', trim: '#4a3a50' },
    floor: { kind: 'wood', base: '#8a6248', alt: '#7f5840', seam: '#4a3226' },
    gloom: lamp ? undefined : { level: 0.45, lights: [{ i: 0, j: 42, z: 32, r: 120 }, { i: 52, j: 52, z: 24, r: 80 }, { i: 90, j: 50, z: 10, r: 60 }] },
    art: [art('nw', 24, 55, 'twoAtTheWall', 'e-shadow')],
    items: behind,
  });

  return [stage, tickets, hall, guard, store];
}
