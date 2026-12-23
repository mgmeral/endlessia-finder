import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { CABINETS, layout014 } from './variant';

/**
 * CHAPTER-014 map: the printing house of a newspaper. What changes with progress: the composing stick
 * in the open drawer and then on the press, the sheet in the press once the lever was pulled, the page
 * on the wall that becomes a door, and the record case. The hidden room is as white as an empty page.
 *
 *                      (1,0) E the unprinted day
 *                        ═╪═  the front page on B's NE wall
 *   (0,1) A composing ─ (1,1) B press hall ──── (2,1) C newsroom
 *                         │
 *                      (1,2) D paper store
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-014', 0x0b14, x, y, kind, parts);

export function chapter014Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const printed = has('printed');
  const { mine, word } = layout014(view.variant ?? 0);

  const press = cell(1, 1, 'server', {
    ne: printed ? door(56) : WALL,
    nw: door(56),
    wall: { base: '#8a8f86', trim: '#33382f' },
    floor: { kind: 'concrete', base: '#77756e', alt: '#6c6a63', seam: '#4a4842' },
    art: [
      art('ne', 8, 53, 'sheetLine', 'b-sheets'),
      ...(printed ? [] : [art('ne', 53, 44, 'frontPage', 'b-page')]),
      art('ne', 82, 53, 'sheetLine', 'b-sheets', { v: 1 }),
      art('nw', 26, 46, 'meridianSeal', 'b-seal'),
      art('nw', 84, 50, 'hallWindow', null),
    ],
    items: [
      item('rollerTable', 10, 14, 20, 10, 'b-roller'),
      item('sheetPile', 86, 10, 18, 14, null),
      item('sheetPile', 88, 32, 18, 14, null, { v: 1 }),
      item('handPress', 40, 46, 36, 20, 'b-press', { stick: has('stick-set'), printed }),
      item('inkTubs', 8, 82, 18, 10, 'b-ink'),
    ],
  });

  const composing = cell(0, 1, 'lounge', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#a79a7c', trim: '#4d3f2c' },
    floor: { kind: 'wood', base: '#8b6a48', alt: '#7f6040', seam: '#54402b' },
    art: [art('ne', 10, 53, 'widthChart', 'a-widths'), art('nw', 86, 51, 'tomorrowPoster', 'a-poster')],
    items: [
      ...CABINETS.map(([i, j], k) => {
        const [a, b] = j === 4 ? [16, 9] : [9, 16];
        return k === mine ? item('typeCabinet', i, j, a, b, 'a-open-drawer', { open: true, stick: !has('stick-found') }) : item('typeCabinet', i, j, a, b, 'a-cabinets');
      }),
      item('caseTable', 34, 38, 28, 14, 'a-case'),
      item('roundStool', 45, 57, 6, 6, null),
      item('caseTable', 34, 72, 28, 14, 'a-case'),
      item('hellBox', 80, 48, 10, 8, 'a-hellbox'),
      item('paperPile', 82, 82, 11, 9, null),
    ],
  });

  const newsroom = cell(2, 1, 'callcenter', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#6f8394', trim: '#2f3a44' },
    floor: { kind: 'wood', base: '#96704c', alt: '#8a6543', seam: '#5c432c' },
    art: [art('ne', 12, 52, 'caseBoard', 'c-board'), art('ne', 62, 51, 'hallWindow', null)],
    items: [
      item('coatRack', 7, 12, 4, 4, 'c-coat'),
      item('tubePost', 94, 5, 8, 8, 'c-tube'),
      item('rug', 28, 32, 52, 62, null, { c: '#5b4a3c' }),
      item('floorLamp', 29, 37, 5, 5, null),
      item('writingDesk', 36, 40, 24, 12, null),
      item('typewriter', 40, 43, 7, 5, null, { lift: 14 }),
      item('journalBook', 49, 45, 6, 4, 'c-notebook', { lift: 14 }),
      item('paperBasket', 65, 46, 7, 7, 'c-basket'),
      item('writingDesk', 36, 76, 24, 12, null, { note: true }),
      item('armchair', 88, 62, 10, 10, null),
      item('plant', 8, 90, 8, 8, null),
    ],
  });

  const store = cell(1, 2, 'server', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#8e7f68', trim: '#40372a' },
    floor: { kind: 'concrete', base: '#8a867c', alt: '#7f7b71', seam: '#5b574e' },
    art: [art('nw', 30, 51, 'deliveryRack', null)],
    items: [
      item('paperReel', 6, 6, 14, 14, 'd-reels'),
      item('paperReel', 25, 6, 14, 14, 'd-reels'),
      item('paperReel', 82, 6, 14, 14, 'd-reels'),
      item('paperReel', 82, 26, 14, 14, 'd-reels', { lay: true }),
      item('packBench', 40, 44, 28, 12, null),
      item('paperHat', 43, 47, 6, 5, 'd-hat', { lift: 17 }),
      item('dutyLog', 55, 47, 8, 6, 'd-log', { lift: 17 }),
      item('newsBundle', 6, 64, 12, 9, 'd-bundles'),
      item('newsBundle', 6, 79, 12, 9, 'd-bundles', { n: 3 }),
      item('newsBundle', 22, 82, 12, 9, 'd-bundles', { n: 1 }),
      item('deliveryBike', 44, 82, 34, 10, 'd-bike'),
      item('newsBundle', 90, 62, 12, 9, 'd-bundles', { n: 2 }),
    ],
  });

  const unprinted = cell(1, 0, 'gallery', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#efeadc', trim: '#24252a' },
    floor: { kind: 'tile', base: '#e6e0d0', alt: '#dbd5c4', seam: '#b4ad9b' },
    art: [art('ne', 46, 54, 'lastCopy', 'e-copy', { word }), art('nw', 34, 51, 'blankPages', 'e-blank')],
    items: [
      item('penDome', 16, 14, 7, 7, 'e-pen'),
      item('floorLamp', 98, 10, 5, 5, null),
      item('rug', 34, 34, 44, 42, null, { c: '#2f3138' }),
      item('recordCase', 50, 48, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('sideTable', 86, 42, 14, 10, null),
      item('sealedLetter', 90, 45, 6, 4, 'e-letter', { lift: 12 }),
      item('armchair', 14, 78, 10, 10, null),
      item('newsPile', 88, 84, 8, 6, null),
    ],
  });

  return [unprinted, composing, press, newsroom, store];
}
