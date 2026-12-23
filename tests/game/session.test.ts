/** Game mode played on the server (shared/game/session.ts): clicks, hints, clock and view. */
import { describe, expect, it } from 'vitest';
import { START_SPREAD, cellKey, generateIsoCell } from '../../shared/world';
import { SIDES, hiddenIn } from '../../shared/game/hidden';
import { HINT_AFTER, finish, hint, newGame, pause, pick, playMs, resume, view } from '../../shared/game/session';

const cellAt = (x: number, y: number) => generateIsoCell(x, y);
const T0 = 1_000_000;

/** A new game and the four hidden ids of its start room. */
function setup(seed = 424242) {
  const g = newGame(seed, T0);
  const [sx, sy] = g.start!;
  return { g, sx, sy, hid: hiddenIn(cellAt(sx, sy), g.seed) };
}

describe('newGame / view', () => {
  it('starts in a room derived from the seed, within START_SPREAD, with only that room open', () => {
    const { g, sx, sy } = setup();
    expect(newGame(424242, 0).start).toEqual(g.start);
    expect(Math.abs(sx) <= START_SPREAD && Math.abs(sy) <= START_SPREAD).toBe(true);
    expect(g.opened).toEqual([cellKey(sx, sy)]);
  });

  it('the view never contains the seed or the hidden objects', () => {
    const { g } = setup();
    const v = view(g, T0 + 5000);
    expect(Object.keys(v).sort()).toEqual(['finished', 'opened', 'rooms', 'running', 'score', 'seconds', 'start', 'submitted']);
    expect(JSON.stringify(v)).not.toContain(String(g.seed));
  });
});

describe('pick()', () => {
  it('a hidden object opens the neighbour on its side', () => {
    const { g, sx, sy, hid } = setup();
    const r = pick(g, cellAt, sx, sy, [hid[0]], null, T0 + 1000);
    expect(r).toMatchObject({ kind: 'found', side: 0, x: sx + SIDES[0][0], y: sy + SIDES[0][1], id: hid[0] });
    expect(g.opened).toContain(cellKey(sx + 1, sy));
    expect(view(g, T0 + 1000).rooms).toBe(1);
  });

  it('clicking the same object again finds nothing (its side is open now)', () => {
    const { g, sx, sy, hid } = setup();
    pick(g, cellAt, sx, sy, [hid[0]], null, T0 + 1000);
    expect(pick(g, cellAt, sx, sy, [hid[0]], null, T0 + 2000).kind).toBe('miss');
    expect(g.opened).toHaveLength(2);
  });

  it('ignores malformed and foreign ids, and reads at most four ids per click', () => {
    const { g, sx, sy, hid } = setup();
    expect(pick(g, cellAt, sx, sy, ['../x', 'i99999', 'x1', 42, null, { id: hid[0] }], null, T0 + 1000).kind).toBe('miss');
    expect(pick(g, cellAt, sx, sy, 'i1', null, T0 + 2000).kind).toBe('miss'); // not an array
    const decoys = ['p900', 'p901', 'p902', 'p903'].filter((d) => !hid.includes(d));
    expect(pick(g, cellAt, sx, sy, [...decoys.slice(0, 4), hid[1]], null, T0 + 3000).kind).toBe('miss'); // 5th id dropped
    expect(g.opened).toHaveLength(1);
  });

  it('refuses clicks faster than the minimum gap, in closed rooms and after the end', () => {
    const { g, sx, sy, hid } = setup();
    pick(g, cellAt, sx, sy, ['p999'], null, T0 + 1000);
    expect(pick(g, cellAt, sx, sy, [hid[0]], null, T0 + 1100).kind).toBe('slow');
    expect(pick(g, cellAt, sx + 5, sy + 5, [hid[0]], null, T0 + 2000).kind).toBe('closed');
    finish(g, T0 + 3000);
    expect(pick(g, cellAt, sx, sy, [hid[0]], null, T0 + 4000).kind).toBe('over');
  });

  it('is deterministic: the same clicks on the same seed give the same game', () => {
    const play = () => {
      const { g, sx, sy, hid } = setup(7);
      const out = [pick(g, cellAt, sx, sy, [hid[2]], null, T0 + 500), pick(g, cellAt, sx, sy, ['i0'], { i: 50, j: 50 }, T0 + 900)];
      return { out, g };
    };
    expect(play()).toEqual(play());
  });
});

describe('hint()', () => {
  it('gives nothing before HINT_AFTER seconds without a find, then a live hidden object', () => {
    const { g, sx, sy, hid } = setup();
    expect(hint(g, cellAt, sx, sy, T0 + (HINT_AFTER - 1) * 1000)).toBeNull();
    const h = hint(g, cellAt, sx, sy, T0 + (HINT_AFTER + 1) * 1000);
    expect(h && hid.includes(h.id)).toBe(true);
    expect(hint(g, cellAt, sx + 9, sy, T0 + 60_000)).toBeNull(); // closed room
  });
});

describe('clock', () => {
  it('pause stops the clock, resume restarts it, finish stops it for good', () => {
    const { g } = setup();
    pause(g, T0 + 10_000);
    expect(playMs(g, T0 + 50_000)).toBe(10_000);
    resume(g, T0 + 50_000);
    expect(playMs(g, T0 + 55_000)).toBe(15_000);
    finish(g, T0 + 60_000);
    resume(g, T0 + 70_000);
    expect(playMs(g, T0 + 90_000)).toBe(20_000);
    expect(view(g, T0 + 90_000)).toMatchObject({ running: false, finished: true });
  });
});
