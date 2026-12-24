import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, dark, door, item, lantern, room, type MapView, type RoomParts } from '../kit';
import { SOCKS, layout029 } from './variant';

/**
 * CHAPTER-029 map: a hangar at night, dark but for the player's own lanterns, and the hill behind it.
 * What changes with progress: the dark, the balloon (asleep, awake), the wind sock with the patch, the
 * gate, the lantern on the hill, the windows of the town and the record case.
 *
 *                     (1,0) E hill
 *                        ⌂  the gate on B's NE wall
 *   (0,1) A pilot ────── (1,1) B hangar ───── (2,1) C weather
 *                        │
 *                     (1,2) D wind yard
 */

const cell = (x: number, y: number, kind: RoomKind, parts: RoomParts) => room('chapter-029', 0x0b29, x, y, kind, parts);

/** Lamplight on a wall, `at` its middle. */
const patch = (wall: 'ne' | 'nw', at: number, r = 62) => (wall === 'ne' ? { i: at, j: 0, z: 34, r } : { i: 0, j: at, z: 34, r });

export function chapter029Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const [up, flown, found] = [has('balloon-awake'), has('flight-flown'), has('patch-found')];
  const { limp } = layout029(view.variant ?? 0);
  const night = flown ? 0 : 0.7;

  const hall = [
    item('bigBalloon', 40, 40, 46, 46, 'b-balloon', { up }),
    item('sandBags', 8, 86, 22, 16, 'b-bags'),
    item('ropeWinch', 90, 14, 14, 18, 'b-winch'),
    lantern(16, 30),
    lantern(76, 24),
    lantern(94, 58),
    lantern(40, 94),
    lantern(94, 94),
  ];
  const hangar = cell(1, 1, 'balloon', {
    ne: flown ? door(56) : WALL,
    nw: door(56),
    wall: { base: '#93a2ac', trim: '#4a5a66' },
    floor: { kind: 'concrete', base: '#b4b0a4', alt: '#a8a498', seam: '#7c786c' },
    gloom: dark(night, hall, patch('ne', 57, 80), patch('nw', 30, 60), { i: 63, j: 63, z: 30, r: 110 }),
    art: [art('ne', 42, 57, flown ? 'openHangarGate' : 'hangarGate', 'b-gate'), art('ne', 12, 48, 'meridianSeal', 'b-seal'), art('nw', 14, 53, 'balloonPlan', null)],
    items: hall,
  });

  const den = [
    item('rug', 34, 40, 46, 42, null, { c: '#8a4a3c' }),
    item('flightDesk', 42, 48, 30, 15, 'a-log'),
    item('basketBed', 6, 72, 24, 32, 'a-bed'),
    item('lidKettle', 8, 8, 15, 15, 'a-kettle'),
    item('capStand', 88, 34, 14, 14, 'a-caps'),
    lantern(34, 20),
    lantern(82, 16),
    lantern(38, 90),
    lantern(82, 84),
  ];
  const pilot = cell(0, 1, 'balloon', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#c9a878', trim: '#6a4a2c' },
    floor: { kind: 'wood', base: '#9a7048', alt: '#8f663f', seam: '#583c22' },
    gloom: dark(night, den, patch('ne', 48, 80), { i: 56, j: 54, z: 22, r: 66 }),
    art: [art('ne', 34, 55, 'flightOf1783', 'a-first'), art('nw', 30, 46, 'barometers', null)],
    items: den,
  });

  const station = [
    item('cloudShelf', 8, 1, 38, 10, 'c-clouds'),
    item('rug', 36, 42, 44, 40, null, { c: '#3f6a8a' }),
    item('windBook', 44, 50, 28, 15, 'c-book'),
    item('weatherHouse', 88, 40, 14, 18, 'c-house'),
    item('indoorCock', 8, 84, 15, 15, 'c-cock'),
    lantern(28, 28),
    lantern(82, 20),
    lantern(34, 92),
    lantern(82, 82),
  ];
  const weather = cell(2, 1, 'library', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#a4c0cc', trim: '#3f5f70' },
    floor: { kind: 'tile', base: '#d8dcd6', alt: '#c6ccc8', seam: '#8a9492' },
    gloom: dark(night, station, patch('ne', 72, 80), { i: 58, j: 56, z: 22, r: 66 }),
    art: [art('ne', 60, 56, 'skyStoreys', 'c-storeys'), art('nw', 12, 46, 'barometers', null)],
    items: station,
  });

  const outside = [
    ...SOCKS.map((s, n) => {
      const it = n === limp && !found;
      return item('windSock', s.i, s.j, 20, 10, n === limp ? 'd-sock' : 'd-socks', { limp: it, c: n });
    }),
    item('sockLine', 40, 36, 44, 8, 'd-line'),
    item('flyingSheep', 48, 78, 17, 12, 'd-sheep'),
    item('kiteTree', 82, 78, 20, 20, 'd-kite'),
    lantern(34, 24),
    lantern(76, 22),
    lantern(36, 60),
    lantern(74, 60),
    lantern(36, 96),
  ];
  const yard = cell(1, 2, 'field', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#b07a5c', trim: '#6a4030' },
    floor: { kind: 'grass', base: '#739a58', alt: '#6a9050', seam: '#4c703a' },
    gloom: dark(night, outside, { i: 60, j: 40, z: 24, r: 60 }),
    art: [],
    items: outside,
  });

  const lamp = has('lamp-29');
  const top = [
    item('landingMark', 34, 66, 40, 20, 'e-mark'),
    item('hillLamp', 44, 34, 13, 13, 'e-lamp', { lit: lamp }),
    item('recordCase', 84, 38, 12, 10, 'e-record-case', { empty: has('record-taken') }),
    item('paperPlane', 8, 80, 14, 14, 'e-letter'),
    item('picnicTracks', 82, 74, 24, 28, 'e-basket'),
  ];
  const hill = cell(1, 0, 'mountain', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#1c2848', trim: '#33563c' },
    floor: { kind: 'grass', base: '#5f8a54', alt: '#57804c', seam: '#3c6038' },
    gloom: lamp ? { level: 0.18, lights: [{ i: 50, j: 40, z: 24, r: 120 }] } : { level: 0.45, lights: [{ i: 60, j: 0, z: 34, r: 110 }, { i: 0, j: 60, z: 32, r: 70 }, { i: 52, j: 44, z: 20, r: 60 }, { i: 90, j: 44, z: 22, r: 50 }, { i: 16, j: 88, z: 12, r: 46 }] },
    art: [art('ne', 4, 55, 'valleyWindows', 'e-windows', { n: lamp ? 29 : 28 }), art('nw', 4, 55, 'streamHouse', 'e-house')],
    items: top,
  });

  return [hill, pilot, hangar, weather, yard];
}
