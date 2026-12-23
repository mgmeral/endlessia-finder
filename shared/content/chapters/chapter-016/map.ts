import type { IsoCell } from '../../../world/iso/types';
import type { RoomKind } from '../../../world/types';
import { WALL, art, door, item, room, type MapView } from '../kit';
import { COLOURS } from './board';
import { CRATES, layout016 } from './variant';

/**
 * CHAPTER-016 map: a glass workshop. What changes with progress: the crate with the red glass, the glass
 * on the light table, the round window that opens like a door, and the record case.
 *
 *                      (1,0) E light room
 *                        ◉  the round window in B's NE wall
 *   (0,1) A sand store ─ (1,1) B furnace hall ─ (2,1) C drawing room
 *                         │
 *                      (1,2) D lead room
 */

const cell = (x: number, y: number, kind: RoomKind, parts: Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art'>) => room('chapter-016', 0x0b16, x, y, kind, parts);

export function chapter016Cells(view: MapView): IsoCell[] {
  const has = (f: string) => view.flags.includes(f);
  const done = has('window-open');
  const { mine, table } = layout016(view.variant ?? 0);
  // the colours on the light table; the place of the bird stays empty until it is brought
  const panes = done ? '' : [...table.wide, ...table.narrow].map((id) => (id === 'bird' && !has('glass-set') ? 'none' : COLOURS[id])).join();

  const hall = cell(1, 1, 'mechanic', {
    ne: done ? door(56) : WALL,
    nw: door(56),
    wall: { base: '#8a7a68', trim: '#3d3028' },
    floor: { kind: 'tile', base: '#7d7064', alt: '#75685c', seam: '#4c4239' },
    art: [
      ...(done ? [art('ne', 80, 47, 'roseLeaf', 'b-window')] : [art('ne', 53, 48, 'roseWindow', 'b-window')]),
      art('nw', 6, 50, 'tunnelMouth', 'b-tunnel', { gone: true }),
      art('nw', 41, 44, 'meridianSeal', 'b-seal'),
      art('nw', 80, 48, 'pipeWall', 'b-bench'),
    ],
    items: [
      item('lightPatch', 12, 27, 34, 22, null, { under: true, flush: true, glow: true }),
      item('glassFurnace', 12, 2, 34, 24, 'b-furnace'),
      item('logStack', 20, 52, 20, 10, 'b-logs'),
      item('glassTable', 62, 40, 28, 16, 'b-table', { panes }),
      item('roundStool', 72, 60, 6, 6, null),
      item('blowBench', 20, 82, 32, 12, 'b-bench'),
      item('barrel', 6, 86, 8, 8, null),
      item('barrel', 97, 4, 8, 8, null),
    ],
  });

  const store = cell(0, 1, 'carpentry', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#a39580', trim: '#54452f' },
    floor: { kind: 'wood', base: '#8c7350', alt: '#826a49', seam: '#57452d' },
    art: [art('ne', 38, 50, 'recipeBoard', 'a-recipe')],
    items: [
      item('sandSacks', 6, 4, 28, 13, 'a-sacks'),
      item('sandHeap', 70, 4, 32, 26, 'a-sand'),
      ...CRATES.map(([i, j], k) =>
        k === mine
          ? item('culletCrate', i, j, 15, 13, 'a-bird-crate', has('glass-found') ? { v: k, hole: true } : { v: k, pane: true })
          : item('culletCrate', i, j, 15, 13, 'a-crates', { v: k }),
      ),
      item('wheelbarrow', 6, 32, 12, 8, null),
      item('woodCrate', 4, 60, 12, 12, null),
      item('glassMarble', 8, 64, 4, 4, 'a-marble', { lift: 11 }),
      item('barrel', 6, 90, 8, 8, null),
      item('stormLantern', 8, 78, 4, 4, null),
    ],
  });

  const drawing = cell(2, 1, 'gallery', {
    ne: WALL,
    nw: door(56),
    wall: { base: '#cfc4ad', trim: '#6b4a30' },
    floor: { kind: 'wood', base: '#a07a50', alt: '#94704a', seam: '#64492e' },
    art: [
      art('ne', 4, 53, 'windowCartoon', 'c-cartoon'),
      art('ne', 48, 46, 'mirrorRule', 'c-rule'),
      art('nw', 12, 50, 'sampleWindow', 'c-samples'),
      art('nw', 84, 48, 'sampleWindow', 'c-samples', { v: 1 }),
    ],
    items: [
      item('colourShelf', 88, 3, 18, 7, 'c-shelf'),
      item('rug', 30, 36, 46, 40, null, { c: '#4d5f6b' }),
      item('drawingDesk', 40, 42, 26, 16, 'c-sketches'),
      item('roundStool', 52, 62, 6, 6, null),
      item('floorLamp', 32, 44, 5, 5, null),
      item('rollRack', 60, 92, 30, 9, null),
      item('armchair', 84, 52, 10, 10, null),
      item('plant', 6, 30, 8, 8, null),
    ],
  });

  const lead = cell(1, 2, 'mechanic', {
    ne: door(56),
    nw: WALL,
    wall: { base: '#7f8a8f', trim: '#2f383d' },
    floor: { kind: 'concrete', base: '#7a7d7c', alt: '#717473', seam: '#4b4e4e' },
    art: [art('nw', 14, 50, 'hammerBoard', 'd-hammer'), art('nw', 52, 48, 'pipeWall', null)],
    items: [
      item('coolingOven', 14, 3, 28, 18, 'd-oven'),
      item('paneRack', 76, 3, 28, 11, 'd-racks'),
      item('leadBench', 32, 48, 36, 14, 'd-lead'),
      item('roundStool', 46, 66, 6, 6, null),
      item('lectern', 80, 50, 10, 8, 'd-book'),
      item('paneRack', 44, 90, 28, 11, 'd-racks', { v: 1 }),
      item('glassCrate', 8, 82, 11, 10, null),
      item('floorLamp', 24, 52, 5, 5, null),
    ],
  });

  const light = cell(1, 0, 'gallery', {
    ne: WALL,
    nw: WALL,
    wall: { base: '#d8d0c0', trim: '#5a4a3a' },
    floor: { kind: 'tile', base: '#c9c2b4', alt: '#bfb8aa', seam: '#8f897c' },
    art: [
      ...[10, 44, 78].map((at, v) => art('ne', at, 54, 'tallWindow', 'e-windows', { v })),
      ...[22, 66].map((at, v) => art('nw', at, 54, 'tallWindow', 'e-windows', { v: v + 3 })),
    ],
    items: [
      item('lightPatch', 32, 30, 48, 48, null, { under: true, flush: true }),
      item('recordCase', 50, 49, 12, 10, 'e-record-case', { empty: has('record-taken') }),
      item('faceLump', 18, 36, 10, 10, 'e-lump'),
      item('sideTable', 86, 42, 14, 10, null),
      item('sealedLetter', 90, 45, 6, 4, 'e-letter', { lift: 12 }),
      item('sideTable', 10, 78, 10, 10, null),
      item('hourglass', 12, 80, 6, 6, 'e-hourglass', { lift: 12 }),
      item('waitingBench', 40, 90, 26, 8, null),
    ],
  });

  return [light, store, hall, drawing, lead];
}
