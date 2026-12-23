import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { SHEETS, layout013 } from './variant';

/**
 * CHAPTER-013 map: a photographer's studio. What changes with progress: the dust sheet with the black
 * cloth, the shutter it is hung over, the dark room itself (red once it is dark), the grey plate that
 * becomes a door, and the record case. The hidden room has no colours: it is the inside of a picture.
 *
 *                      (1,0) E inside the picture
 *                        ═╪═  the grey plate in B's NE wall
 *   (0,1) A studio ─── (1,1) B dark room ───── (2,1) C waiting room
 *                         │
 *                      (1,2) D archive of glass
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-013', 0x0b13, x, y, kind, parts);

export function chapter013Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const on = has('projected');
  const dark = has('dark');
  const { mine } = layout013(view.variant ?? 0);

  const darkRoom = cell(1, 1, 'gallery', {
    ne: on ? door(56) : WALL,
    nw: door(56),
    wall: dark ? { base: '#6e2a2a', trim: '#2c1012' } : { base: '#8d7b70', trim: '#3f3230' },
    floor: dark ? { kind: 'tile', base: '#5a2525', alt: '#4c1e20', seam: '#341416' } : { kind: 'tile', base: '#8f8580', alt: '#7f7570', seam: '#5b5350' },
    art: [
      art('ne', 42, 50, 'redLamp', null, { on: dark }),
      ...(on ? [] : [art('ne', 53, 44, 'silverDoor', 'b-door')]),
      art('ne', 84, 50, 'photoLine', 'b-line'),
      art('nw', 26, 46, 'meridianSeal', 'b-seal'),
      art('nw', 86, 50, 'leakyShutter', 'b-window', { dark }),
    ],
    items: [
      item('chemShelf', 12, 4, 22, 7, null),
      item('developTrays', 5, 14, 11, 30, 'b-trays'),
      item('magicLantern', 57, 56, 14, 22, 'b-lantern', { on }),
      ...(on ? [item('lightBeam', 57, 6, 14, 48, null)] : []),
      item('cabinet', 93, 40, 12, 8, null),
      item('woodCrate', 94, 86, 8, 8, null),
      ...(dark ? [] : [item('lightStreak', 4, 88, 60, 16, null)]),
    ],
  });

  const studio = cell(0, 1, 'lounge', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#b9ae96', trim: '#5a4a38' },
    floor: { kind: 'wood', base: '#a5835c', alt: '#997852', seam: '#6a5138' },
    art: [art('ne', 20, 52, 'exposureTable', 'a-table'), art('ne', 64, 52, 'studioWindow', null)],
    items: [
      item('photoBackdrop', 5, 32, 7, 42, 'a-backdrop'),
      item('rug', 16, 34, 34, 38, null, { c: '#7a4a3c' }),
      item('posingChair', 24, 48, 10, 10, 'a-chair'),
      item('studioLamp', 18, 20, 7, 7, null),
      item('studioLamp', 20, 80, 7, 7, null),
      item('studioCamera', 62, 44, 16, 14, 'a-camera'),
      item('birdStand', 56, 68, 5, 5, 'a-bird'),
      ...SHEETS.map(([i, j], k) =>
        k === mine ? item('coveredProp', i, j, 10, 10, 'a-black-sheet', { v: k, black: !has('cloth-found'), off: has('cloth-found') }) : item('coveredProp', i, j, 10, 10, 'a-sheets', { v: k }),
      ),
    ],
  });

  const parlour = cell(2, 1, 'lounge', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#5f7a72', trim: '#33413c' },
    floor: { kind: 'wood', base: '#8c6748', alt: '#815d40', seam: '#573d29' },
    art: [art('ne', 34, 52, 'portraitWall', 'c-portraits')],
    items: [
      item('velvetSofa', 5, 14, 12, 32, 'c-sofa'),
      item('sideTable', 5, 78, 14, 10, null),
      item('mirrorSet', 8, 80, 8, 6, 'c-sofa', { lift: 12 }),
      item('rug', 30, 34, 60, 46, null, { c: '#7d3b3f' }),
      item('cameraCase', 42, 46, 36, 11, 'c-cameras'),
      item('ledgerBook', 66, 49, 6, 4, 'c-diary', { lift: 21 }),
      item('envelopeBox', 48, 48, 8, 6, 'c-envelopes', { lift: 21 }),
      item('floorLamp', 98, 8, 5, 5, null),
      item('coatStand', 12, 6, 8, 8, null),
      item('plant', 94, 88, 8, 8, null),
    ],
  });

  const archive = cell(1, 2, 'server', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#7e8890', trim: '#3a434a' },
    floor: { kind: 'concrete', base: '#8b8d8c', alt: '#808281', seam: '#5e605f' },
    art: [art('nw', 26, 50, 'negativeWindow', 'd-racks')],
    items: [
      item('plateRack', 12, 4, 32, 9, 'd-racks'),
      item('plateRack', 74, 4, 32, 9, 'd-racks', { v: 1 }),
      item('retouchDesk', 46, 46, 28, 14, 'd-retouch'),
      item('dutyLog', 65, 49, 8, 6, 'd-register', { lift: 16 }),
      item('roundStool', 56, 66, 6, 6, null),
      item('glassCrate', 14, 78, 11, 10, 'd-broken'),
      item('flashPan', 88, 52, 14, 10, 'd-flash'),
      item('archiveBox', 90, 88, 8, 6, null),
      item('archiveBox', 79, 90, 8, 6, null),
      item('libraryLadder', 48, 6, 6, 4, null),
    ],
  });

  const picture = cell(1, 0, 'gallery', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#a39c90', trim: '#3a3733' },
    floor: { kind: 'wood', base: '#8b857b', alt: '#7f796f', seam: '#4f4b45' },
    art: [art('ne', 46, 53, 'backPortrait', 'e-portrait'), art('nw', 34, 52, 'doorSheet', 'e-doors')],
    items: [
      item('rug', 34, 34, 44, 42, null, { c: '#5b5751' }),
      item('recordCase', 50, 48, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('posingChair', 14, 80, 10, 10, 'e-chair', { v: 'new' }),
      item('studioLamp', 10, 10, 7, 7, null, { c: '#5b5751' }),
      item('sideTable', 86, 42, 14, 10, null),
      item('sealedLetter', 90, 45, 6, 4, 'e-letter', { lift: 12 }),
      item('studioCamera', 76, 82, 16, 14, null, { cloth: true, grey: true }),
    ],
  });

  return [picture, studio, darkRoom, parlour, archive];
}
