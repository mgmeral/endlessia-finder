import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { layout002 } from './variant';

/**
 * CHAPTER-002 map: the five rooms under the observatory, laid out like Chapter 1's so its doors
 * fall in the same places. What changes with progress: the vault door, the red drawer, E.V.'s box
 * and the record case.
 *
 *            (1,0) E vault
 *               │  locked door in A's NE wall
 *   (1,1) A stair landing ── (2,1) B catalogue room
 *               │                   │
 *   (1,2) C reading room ───── (2,2) D stacks
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-002', 0x0a2c, x, y, kind, parts);

const STONE = { base: '#9a948a', trim: '#4f4a44' };
const PANEL = { base: '#6f5a46', trim: '#33261b' };

export function chapter002Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const vaultOpen = has('vault-open');
  const { boxes, mine } = layout002(view.variant ?? 0);
  // E.V.'s own box takes one of the box places this game; the dated boxes take the others
  const years = [1984, 1985, 1986, 1983];
  const box = (k: number) => {
    const [i, j] = boxes[k];
    return k === mine ? item('archiveBox', i, j, 10, 6, 'd-ev-box', { label: 'E.V.', open: has('box-opened') }) : item('archiveBox', i, j, 10, 6, 'd-boxes', { year: years[k - (k > mine ? 1 : 0)] });
  };

  const landing = cell(1, 1, 'gallery', {
    ne: vaultOpen ? door(56) : WALL,
    nw: WALL,
    wall: STONE,
    floor: { kind: 'tile', base: '#8d877c', alt: '#857f74', seam: '#5f5a52' },
    art: [
      art('ne', 18, 40, 'plaque', 'a-plaque'),
      ...(vaultOpen ? [] : [art('ne', 56, 40, 'vaultDoor', 'a-vault-door')]),
      art('ne', 57, 55, 'meridianSeal', 'a-seal'),
      art('ne', 78, 32, 'vaultDial', 'a-dial'),
      art('nw', 60, 44, 'painting', null, { v: 2 }),
    ],
    items: [
      item('spiralStair', 4, 4, 16, 16, 'a-stairs'),
      item('woodCrate', 84, 64, 8, 8, 'a-crates'),
      item('woodCrate', 86, 76, 8, 8, 'a-crates'),
      item('bench', 6, 44, 7, 20, null, { c: '#5d4037', axis: 'y' }),
    ],
  });

  const catalogue = cell(2, 1, 'library', {
    ne: WALL,
    nw: door(40),
    wall: PANEL,
    floor: { kind: 'wood', base: '#7d5f43', alt: '#735740', seam: '#4f3b2a' },
    art: [art('ne', 82, 46, 'clock', null), art('nw', 76, 46, 'rulesFrame', 'b-rules')],
    items: [
      item('cardCatalog', 8, 3, 24, 9, 'b-catalogue', { v: 1 }),
      item('cardCatalog', 34, 3, 14, 9, 'b-red-drawer', { v: 2, locked: true, open: has('drawer-open') }),
      item('cardCatalog', 50, 3, 14, 9, 'b-catalogue', { v: 3 }),
      item('writingDesk', 52, 52, 24, 12, 'b-desk'),
      item('typewriter', 60, 55, 7, 5, 'b-typewriter', { lift: 14 }),
      item('cabinet', 88, 4, 12, 8, null, { v: 3 }),
    ],
  });

  const reading = cell(1, 2, 'library', {
    ne: door(40),
    nw: WALL,
    wall: PANEL,
    floor: { kind: 'carpet', base: '#2f4a3c', alt: '#2a4336', seam: '#1f3329' },
    art: [art('nw', 22, 46, 'archivePlan', 'c-map'), art('ne', 96, 48, 'painting', null, { v: 1 })],
    items: [
      item('bookshelf', 4, 3, 20, 7, 'c-shelves', { dark: true, v: 13 }),
      item('bookshelf', 62, 3, 20, 7, 'c-shelves', { dark: true, v: 29 }),
      item('bookshelf', 3, 56, 7, 20, 'c-shelves', { dark: true, v: 31, axis: 'y' }),
      item('bookshelf', 3, 80, 7, 20, 'c-shelves', { dark: true, v: 43, axis: 'y' }),
      item('readingTable', 40, 58, 26, 12, 'c-reading-table'),
      item('ledgerBook', 45, 61, 6, 4, 'c-ledger', { lift: 14 }),
      item('armchair', 88, 70, 10, 10, 'c-armchair'),
    ],
  });

  const stacks = cell(2, 2, 'library', {
    ne: door(56),
    nw: door(40),
    wall: STONE,
    floor: { kind: 'concrete', base: '#7c776e', alt: '#767168', seam: '#5b5750' },
    art: [],
    items: [
      item('bookshelf', 4, 3, 18, 7, 'd-shelves', { dark: true, v: 5 }),
      item('bookshelf', 24, 3, 18, 7, 'd-shelves', { dark: true, v: 17 }),
      item('bookshelf', 72, 3, 20, 7, 'd-shelves', { dark: true, v: 19 }),
      item('bookshelf', 30, 36, 24, 7, 'd-shelves', { dark: true, v: 7 }),
      item('bookshelf', 30, 62, 24, 7, 'd-shelves', { dark: true, v: 11 }),
      item('libraryLadder', 14, 11, 6, 4, 'd-ladder'),
      ...boxes.map((_, k) => box(k)),
    ],
  });

  const vault = cell(1, 0, 'library', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#7f868a', trim: '#3d4245' },
    floor: { kind: 'metal', base: '#8f979b', alt: '#899195', seam: '#666d71' },
    art: [],
    items: [
      item('depositWall', 8, 3, 36, 6, 'e-deposit'),
      item('depositWall', 3, 30, 6, 30, 'e-deposit', { axis: 'y' }),
      item('recordCase', 56, 54, 12, 10, 'e-record-case', { empty: has('record-taken'), n: '002' }),
      item('writingDesk', 20, 80, 24, 12, 'e-desk-note', { c: '#4e342e', note: true }),
    ],
  });

  return [vault, landing, catalogue, reading, stacks];
}
