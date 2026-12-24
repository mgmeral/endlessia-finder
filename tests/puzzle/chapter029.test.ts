/** CHAPTER-029: the way through it, and the winds, the land and the flight of 1953 in the variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_029 as C } from '../../shared/content/chapters/chapter-029';
import { COLS, PLACES, ROWS, WINDS, flownOver, fly, moored, shortest, trail, written, type Move, type Place, type Wind } from '../../shared/content/chapters/chapter-029/board';
import { LONG, SHORT, SOCKS, SPARE, layout029 } from '../../shared/content/chapters/chapter-029/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const ANSWER = 'lighthouse,mill,maze,hill';

describe('chapter-029', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'd-sock' },
      { type: 'use', item: 'item-duck-patch', iid: 'b-balloon' },
      { type: 'activate', iid: 'a-log' },
      { type: 'activate', iid: 'c-book' },
      { type: 'submit', puzzle: 'pz-flight', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('opens for the flight of the logbook only, and not while the balloon has a hole', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-flight', answer }, 0).outcome;
    expect(submit(ANSWER)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'd-sock' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-duck-patch', iid: 'b-balloon' }, 0).state;
    expect(s.reveals['rv-sky']).toEqual({ sky: layout029(0).sky });
    // the pages as they were sewn in, the way back, one place too many or too few, and what the panel says of any other landing
    for (const x of ['mill,lighthouse,maze,hill', 'maze,mill,lighthouse,hill', 'lighthouse,mill,maze', 'lighthouse,mill,station,maze,hill', 'mill,maze,hill', 'hill', 'lost']) expect(submit(x, s), x).toBe('wrong');
    expect(submit(ANSWER, s)).toBe('solved');
  });

  it('is blown by the wind of its storey, and never off the map', () => {
    const winds: Wind[] = ['south', 'west', 'north', 'east'];
    const at = moored({ hangar: 15 });
    expect([fly(winds, at, 'stay'), fly(winds, at, 'down')]).toEqual([null, null]);
    // a south wind comes from the south: north is up on the map
    expect(fly(winds, at, 'up')).toEqual({ cell: 15 - COLS, height: 1 });
    expect(fly(winds, { cell: 15, height: 1 }, 'up')).toEqual({ cell: 16, height: 2 });
    expect(fly(winds, { cell: 15, height: 2 }, 'up')).toEqual({ cell: 15 + COLS, height: 3 });
    expect(fly(winds, { cell: 15, height: 3 }, 'up')).toEqual({ cell: 14, height: 4 });
    expect(fly(winds, { cell: 15, height: 4 }, 'up')).toBeNull();
    // no wind on the ground, and an end to the map on every side
    expect(fly(winds, { cell: 15, height: 1 }, 'down')).toEqual({ cell: 15, height: 0 });
    expect([fly(winds, { cell: 3, height: 1 }, 'stay'), fly(winds, { cell: 5, height: 2 }, 'stay'), fly(winds, { cell: 27, height: 3 }, 'stay'), fly(winds, { cell: 6, height: 4 }, 'stay')]).toEqual([null, null, null, null]);
  });

  it('counts a place once while it is over it, and the hill for who lands there only', () => {
    const sky = { places: PLACES.map((_, n) => n), hill: 10 };
    const over = (...cells: number[]) => cells.map((cell) => ({ cell, height: 1 }));
    expect(flownOver(sky, over(20, 0, 0, 10, 1))).toEqual(['mill', 'lighthouse']);
    expect(flownOver(sky, over(20, 0, 1, 0))).toEqual(['mill', 'lighthouse', 'mill']);
    expect(flownOver(sky, [...over(20, 0, 10), { cell: 10, height: 0 }])).toEqual(['mill', 'hill']);
  });

  it('can be flown in every variant, and only the bags tell the order', () => {
    for (let n = 0; n <= 300; n++) {
      const v = n * 7919;
      const { sky, route, way, pages } = layout029(v);
      const { secrets, vars } = C.vary(v);
      const answer = [...route, 'hill'];
      expect(secrets.puzzles['pz-flight'].answer).toBe(answer.join());
      expect(secrets.reveals['rv-sky']).toEqual({ sky });
      expect(flownOver(sky, trail(sky, way)).join(), `${v}`).toBe(answer.join());
      expect(shortest(sky, route)).toHaveLength(way.length);
      expect(way.length >= SHORT && way.length <= LONG).toBe(true);
      expect(sky.gas).toBe(way.length + SPARE);
      // ten things in ten squares, four winds in four storeys
      const cells = [sky.hangar, sky.hill, ...sky.places];
      expect(new Set(cells).size).toBe(PLACES.length + 2);
      expect(cells.every((c) => c >= 0 && c < COLS * ROWS)).toBe(true);
      expect([...sky.winds].sort()).toEqual([...WINDS].sort());
      expect(route).toContain('mill');
      expect(new Set(route).size).toBe(3);
      // the pages are not in their order, but the sandbags get fewer on the way
      const told = pages.map((p) => p.stop).join();
      expect(told).not.toBe(answer.join());
      expect([...pages].sort((a, b) => b.bags - a.bags).map((p) => p.stop)).toEqual(answer);
      expect(new Set(pages.map((p) => p.bags)).size).toBe(4);
      // the texts say the same
      expect([1, 2, 3, 4].map((k) => vars![`wind${k}`])).toEqual(sky.winds.map((w) => `@ch029.wind.${w}`));
      expect([1, 2, 3, 4].map((k) => [vars![`page${k}`], vars![`bags${k}`]])).toEqual(pages.map((p) => [`@ch029.page.${p.stop}`, `${p.bags}`]));
      expect(vars).toMatchObject({ gas: `${sky.gas}`, way: written(way) });
    }
  });

  it('is not flown by going up and down again', () => {
    // whoever thinks that a wind is called after where it goes flies this way backwards
    const back: Record<Wind, Wind> = { north: 'south', south: 'north', east: 'west', west: 'east' };
    let fooled = 0;
    for (let n = 0; n <= 300; n++) {
      const { sky, route, way } = layout029(n * 7919);
      const wrong = shortest({ ...sky, winds: sky.winds.map((w) => back[w]) }, route);
      if (wrong && flownOver(sky, trail(sky, wrong)).join() === [...route, 'hill'].join()) fooled++;
      const lazy: Move[] = ['up', 'down'];
      expect(flownOver(sky, trail(sky, lazy))).not.toEqual([...route, 'hill'] as Place[]);
      expect(way.at(0)).toBe('up');
      expect(way.at(-1)).toBe('down');
    }
    expect(fooled).toBe(0);
  });

  it('shows what happened: the sock, the balloon, the gate, the lamp the player lit', () => {
    const room = (flags: string[], x: number, y: number, variant = 0) => C.cells({ flags, reveals: {}, variant }).find((c) => c.x === x && c.y === y)!;
    const item = (flags: string[], x: number, y: number, iid: string, variant = 0) => room(flags, x, y, variant).items.find((i) => i.p.iid === iid)!;
    const awake = ['patch-found', 'balloon-awake'];
    const flown = [...awake, 'flight-flown'];
    expect([item([], 1, 2, 'd-sock').p.limp, item(awake, 1, 2, 'd-sock').p.limp]).toEqual([true, false]);
    expect([item([], 1, 1, 'b-balloon').p.up, item(awake, 1, 1, 'b-balloon').p.up]).toEqual([false, true]);
    expect([room(awake, 1, 1).ne, room(flown, 1, 1).ne]).toMatchObject([{ kind: 'wall' }, { kind: 'door' }]);
    const dark = (flags: string[]) => [[1, 1], [0, 1], [2, 1], [1, 2]].map(([x, y]) => room(flags, x, y).gloom?.level ?? 0);
    expect([dark([]), dark(awake), dark(flown)]).toEqual([[0.7, 0.7, 0.7, 0.7], [0.7, 0.7, 0.7, 0.7], [0, 0, 0, 0]]);
    expect([room(flown, 1, 0).gloom?.level, room([...flown, 'lamp-29'], 1, 0).gloom?.level]).toEqual([0.45, 0.18]);
    const windows = (flags: string[]) => room(flags, 1, 0).art!.find((a) => a.p?.iid === 'e-windows')!.p!.n;
    expect([windows(flown), windows([...flown, 'lamp-29'])]).toEqual([28, 29]);
    // the sock that hangs is the one with the patch, wherever it stands
    const spots = new Set<string>();
    for (let n = 0; n < 60; n++) {
      const sock = item([], 1, 2, 'd-sock', n * 7919);
      const { limp } = layout029(n * 7919);
      spots.add([sock.i, sock.j].join());
      expect([sock.i, sock.j, sock.p.c]).toEqual([SOCKS[limp].i, SOCKS[limp].j, limp]);
      expect(room([], 1, 2, n * 7919).items.filter((i) => i.p.limp)).toHaveLength(1);
    }
    expect(spots.size).toBe(SOCKS.length);
  });
});
