import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { KEEPERS, SPOTS, TRACES, YEARS } from './content';
import { handover, layout010 } from './variant';

/**
 * CHAPTER-010 map: the hall under the city, the middle of all the places so far. What changes with
 * progress: the portraits and the two doors, the clock, the light and the mirror in the hall, the
 * numbers of the nine things, the lamps and the book in the centre.
 *
 *                      (1,0) E centre
 *                        ═╪═ brass door
 *   (0,1) D clock room ═╪═ (1,1) A hall ── (2,1) C keeper's room
 *                        │
 *                      (1,2) B gallery
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-010', 0x0a10, x, y, kind, parts);

/** The nine places in the ring as angles round the middle of the hall; both doors stay clear. */
const RING = [195, 225, 255, -55, -15, 25, 65, 105, 145];
const MIDDLE = 54;
const PLINTH = 11;

/** Where the light of the mirror shows on each thing it may lie in: [i, j, lift]. */
const SHINE: Record<string, readonly [number, number, number]> = { coat: [87, 12, 18], umbrellas: [102, 12, 26], books: [44, 12, 24], suitcase: [15, 94, 9], armchair: [42, 88, 13] };

export function chapter010Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const l = layout010(view.variant ?? 0);
  const framed = has('frames-set');
  const light = has('light-on');
  const lit = has('things-lit');
  const open = has('door-open');
  const taken = has('record-taken');
  const minutes = (k: number) => {
    const [h, m] = handover(l, k);
    return (Number(h) % 12) * 60 + Number(m);
  };
  const shine = (spot: keyof typeof SPOTS) => {
    const [i, j, up] = SHINE[spot];
    return l.spot === spot && !has('mirror-found') ? [item('sparkle', i, j, 2, 2, SPOTS[spot], { lift: up })] : [];
  };

  const center = cell(1, 0, 'library', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#2f3c60', trim: '#8f7434' },
    floor: { kind: 'tile', base: '#3a456a', alt: '#333e61', seam: '#59648a' },
    art: [art('nw', 46, 55, 'mirrorFrame', 'e-mirror'), art('nw', 14, 50, 'starChart', null), art('nw', 88, 50, 'starChart', null, { v: 1 })],
    items: [
      item('fiftyLamps', 18, 0, 88, 3, 'e-lamps', { n: taken ? 10 : 9 }),
      item('lightWell', 38, 38, 32, 32, 'e-shaft'),
      item('recordCase', 88, 44, 12, 10, 'e-record-case', { empty: taken }),
      item('watchBook', 12, 78, 16, 11, 'e-book', { signed: taken }),
      item('teaTable', 78, 84, 14, 14, null),
      item('sideTable', 48, 92, 14, 10, null),
      item('sealedLetter', 52, 95, 6, 4, 'e-letter', { lift: 12 }),
      item('starColumn', 4, 4, 10, 10, null),
    ],
  });

  const clockRoom = cell(0, 1, 'library', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#5d4636', trim: '#33241a' },
    floor: { kind: 'wood', base: '#8a6a49', alt: '#7e6042', seam: '#523d2a' },
    art: [...l.clocks.map((k, n) => art('ne', 14 + n * 23, 54, 'tradeClock', 'd-clocks', { who: KEEPERS[k], at: minutes(k) })), art('ne', 12, 5.5, 'clockPlate', 'd-clocks')],
    items: [
      item('clockWeights', 3, 8, 8, 20, 'd-weights'),
      item('greatClock', 2, 36, 12, 26, 'd-clock', { at: light ? minutes(4) : 6 * 60 + 30, run: light }),
      item('clockGears', 2, 68, 6, 34, 'd-gears', { run: light }),
      item('rug', 36, 40, 44, 40, null, { c: '#5a3a2a' }),
      item('clockBench', 70, 88, 26, 12, 'd-bench'),
      item('floorLamp', 98, 60, 5, 5, null),
      item('woodCrate', 40, 94, 8, 8, null),
    ],
  });

  const hall = cell(1, 1, 'library', {
    ne: open ? door(56) : WALL,
    nw: framed ? door(56) : WALL,
    wall: { base: '#a9a28d', trim: '#7d7768' },
    floor: { kind: 'tile', base: '#8b8573', alt: '#827c6b', seam: '#6f6a5b' },
    art: [
      art('ne', 2, 55, 'hallArcade', 'a-vault', { gap: open }),
      art('nw', 2, 55, 'hallArcade', 'a-vault', { gap: framed }),
      art('ne', 49, 43, 'centerDoor', 'a-door', { open, lit }),
      art('ne', 80, 32, 'keypad', 'a-door'),
      art('nw', 49, 43, 'clockDoor', 'a-clock-door', { open: framed }),
    ],
    items: [
      item('hallSeal', 4, 4, 100, 100, 'a-seal', { rays: RING.join(','), lit, under: true, flush: true }),
      item('lightStand', MIDDLE - 6, MIDDLE - 6, 12, 12, 'a-stand', { light, mirror: lit }),
      ...l.ring.map((t, k) => {
        const a = (RING[k] * Math.PI) / 180;
        const at = (v: number) => Math.round(MIDDLE + 43 * v - PLINTH / 2);
        return item('tracePlinth', at(Math.cos(a)), at(Math.sin(a)), PLINTH, PLINTH, `a-${TRACES[t]}`, { n: t + 1, lit });
      }),
    ],
  });

  const study = cell(2, 1, 'library', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#5a3f3a', trim: '#2f1f1c' },
    floor: { kind: 'wood', base: '#8f6c4a', alt: '#836243', seam: '#573f2a' },
    art: [
      art('ne', 58, 52, 'fourSayings', 'c-words', { order: l.page.map((k) => KEEPERS[k]).join(',') }),
      art('ne', 7, 50, 'lastLeaf', 'c-calendar'),
      art('nw', 22, 50, 'hillPrint', null),
      art('nw', 86, 50, 'starChart', null, { v: 1 }),
    ],
    items: [
      item('bookshelf', 34, 4, 20, 7, 'c-books', { dark: true }),
      ...shine('books'),
      item('rug', 28, 56, 52, 44, null, { c: '#33506b' }),
      item('writingDesk', 66, 36, 24, 12, null),
      item('dutyLog', 72, 40, 8, 6, 'c-note', { lift: 14 }),
      item('meridianBadge', 83, 42, 5, 5, 'c-badge', { lift: 14 }),
      item('stormLantern', 67, 37, 4, 4, null, { lift: 14 }),
      item('armchair', 36, 80, 10, 10, 'c-armchair'),
      ...shine('armchair'),
      item('ironStove', 82, 82, 9, 9, 'c-stove'),
      item('strapSuitcase', 8, 90, 10, 6, 'c-suitcase', { c: '#8a5a34' }),
      ...shine('suitcase'),
      item('globe', 96, 10, 8, 8, null),
    ],
  });

  const gallery = cell(1, 2, 'gallery', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#3f5a4c', trim: '#22332a' },
    floor: { kind: 'wood', base: '#a07a4e', alt: '#947047', seam: '#66492c' },
    art: [
      ...l.frames.map((k, n) => art('nw', 102 - n * 24, 54, 'yearFrame', 'b-frames', { year: YEARS[k], who: framed ? KEEPERS[k] : '' })),
      art('nw', 6, 54, 'yearFrame', 'b-fifth'),
    ],
    items: [
      item('portraitStack', 8, 2, 40, 9, 'b-portraits', { empty: framed }),
      item('coatStand', 82, 6, 8, 8, 'b-coat'),
      ...shine('coat'),
      item('umbrellaStand', 97, 6, 8, 8, 'b-umbrellas'),
      ...shine('umbrellas'),
      item('rug', 30, 40, 40, 56, null, { c: '#6b2f35' }),
      item('lectern', 46, 60, 10, 8, 'b-roll'),
      item('bench', 92, 44, 7, 20, null, { axis: 'y' }),
      item('stoneLantern', 96, 96, 4, 4, null),
    ],
  });

  return [center, clockRoom, hall, study, gallery];
}
