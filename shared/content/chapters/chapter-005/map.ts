import type { IsoCell, IsoItem } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { HATBOXES, layout005 } from './variant';

/**
 * CHAPTER-005 map: a puppet theatre. What changes with progress: the rack and the stage (who hangs
 * where), the painted backdrop and the door behind it, the hat box and the record case.
 *
 *                      (1,0) E behind the stage
 *                        ═╪═  backdrop in B's NE wall
 *   (0,1) A workshop ─ (1,1) B theatre ─ (2,1) C costume room
 *                         │
 *                      (1,2) D foyer
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-005', 0x05ce, x, y, kind, parts);

const WINE = { base: '#7a3f42', trim: '#33191b' };
const LINEN = { base: '#b9a27c', trim: '#4d3a28' };

/** Where the stage stands in the theatre, and its hooks along it. */
const STAGE = { i: 26, j: 2 };
const HOOKS = [6, 20, 34, 48, 62];

export function chapter005Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const set = has('stage-set');
  const { order, lost, mine } = layout005(view.variant ?? 0);

  const theatre = cell(1, 1, 'concert', {
    ne: set ? door(56) : WALL,
    nw: door(56),
    wall: WINE,
    floor: { kind: 'wood', base: '#6d4a38', alt: '#644332', seam: '#432b20' },
    art: [art('ne', STAGE.i, 55, 'stageBackdrop', 'b-backdrop', { up: set }), art('nw', 34, 44, 'meridianSeal', 'b-seal')],
    items: [
      item('puppetStage', STAGE.i, STAGE.j, 76, 24, 'b-stage', { under: true }),
      ...(set ? order.map((who, k) => item('puppet', STAGE.i + HOOKS[k], STAGE.j + 13, 8, 6, 'b-stage', { who, lift: 9 })) : []),
      item('stageFrame', STAGE.i, STAGE.j + 9, 76, 2, 'b-stage', { under: true }),
      item('promptStand', 10, 28, 8, 7, 'b-play'),
      item('puppetRack', 6, 90, 42, 6, 'b-rack', { who: ['king', 'fisher', 'moon', 'fox', 'bird'].filter((p) => !set && (p !== lost || has('cast-complete'))).join() }),
      ...[48, 66].flatMap((j) => [item('velvetSeats', 34, j, 30, 9, 'b-seats'), item('velvetSeats', 72, j, 30, 9, 'b-seats')]),
      item('velvetSeats', 72, 84, 30, 9, 'b-seats'),
    ],
  });

  const workshop = cell(0, 1, 'carpentry', {
    ne: WALL,
    nw: WALL,
    wall: LINEN,
    floor: { kind: 'wood', base: '#93734f', alt: '#886947', seam: '#5f4730' },
    art: [art('ne', 70, 47, 'maskRow', 'a-masks'), art('nw', 30, 47, 'theatrePoster', null, { v: 2 })],
    items: [
      item('headShelf', 8, 3, 30, 8, 'a-heads'),
      item('spoolRack', 44, 3, 20, 7, 'a-spools'),
      item('puppetBench', 34, 40, 36, 13, 'a-bench'),
      item('sideTable', 78, 76, 14, 10, null),
      item('dutyLog', 81, 78, 8, 6, 'a-manager', { lift: 12 }),
      item('ironStove', 3, 92, 9, 9, null),
      item('woodCrate', 6, 46, 8, 8, null),
      item('sceneryFlats', 34, 94, 34, 8, null, { v: 1 }),
    ],
  });

  const boxes = HATBOXES.map(([i, j], k): IsoItem =>
    k === mine
      ? item('hatBox', i, j, 9, 9, 'c-string-box', { c: '#8c3f4a', strings: !has('puppet-found'), open: has('puppet-found') })
      : item('hatBox', i, j, 9, 9, 'c-boxes', { c: ['#5a6f8c', '#7d6a3f', '#4f6b52', '#6b4a72', '#8a5a3a', '#4a6b70'][k], two: k % 2 === 0 }),
  );
  const costumes = cell(2, 1, 'textile', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#8c7f96', trim: '#3c3344' },
    floor: { kind: 'wood', base: '#80614a', alt: '#765842', seam: '#4f3a2a' },
    art: [art('ne', 12, 50, 'dressingMirror', 'c-mirror'), art('ne', 86, 47, 'theatrePoster', null, { v: 1 })],
    items: [
      item('costumeRail', 38, 4, 40, 8, 'c-rail'),
      item('mannequin', 12, 84, 6, 6, 'c-mannequin', { c: '#3a3d4a' }),
      item('rug', 50, 74, 34, 24, null, { c: '#5b3f5e' }),
      ...boxes,
    ],
  });

  const foyer = cell(1, 2, 'cinema', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#a8875c', trim: '#4a2a26' },
    floor: { kind: 'checker', base: '#c9b691', alt: '#7a4a44', seam: '#54352f' },
    art: [
      art('ne', 10, 47, 'theatrePoster', 'd-posters', { v: 0 }),
      art('ne', 24, 47, 'theatrePoster', 'd-posters', { v: 1 }),
      art('ne', 38, 47, 'theatrePoster', 'd-posters', { v: 2 }),
      art('nw', 42, 48, 'troupePhoto', 'd-photo'),
    ],
    items: [
      item('puppetBooth', 82, 10, 20, 14, 'd-booth'),
      item('rug', 38, 46, 44, 30, null, { c: '#7a2f35' }),
      item('sideTable', 52, 56, 14, 10, null),
      item('playbill', 56, 59, 6, 4, 'd-programme', { lift: 12 }),
      item('coatRack', 6, 20, 4, 4, 'd-coat'),
      item('coatRack', 6, 28, 4, 4, 'd-coat'),
      item('velvetSeats', 8, 88, 30, 9, null),
      item('plant', 94, 88, 8, 8, null),
    ],
  });

  const backstage = cell(1, 0, 'concert', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#5b5566', trim: '#27232e' },
    floor: { kind: 'wood', base: '#5f4a3c', alt: '#574335', seam: '#3a2c22' },
    art: [art('ne', 22, 50, 'faceRow', 'e-faces')],
    items: [
      item('sceneryFlats', 6, 88, 34, 8, 'e-flats'),
      item('recordCase', 48, 48, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('puppetChair', 16, 32, 10, 10, 'e-puppet'),
      item('sideTable', 78, 34, 14, 10, null),
      item('sealedLetter', 82, 37, 6, 4, 'e-letter', { lift: 12 }),
      item('steamerTrunk', 88, 66, 12, 16, null),
    ],
  });

  return [backstage, workshop, theatre, costumes, foyer];
}
