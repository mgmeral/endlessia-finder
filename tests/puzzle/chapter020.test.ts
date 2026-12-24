/** CHAPTER-020: the way through it, and the one house the two facts leave in its variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_020 as C } from '../../shared/content/chapters/chapter-020';
import { ROOMS, arrows, beyond, joined, lit, turned, ways, type Model } from '../../shared/content/chapters/chapter-020/board';
import { PILES, layout020 } from '../../shared/content/chapters/chapter-020/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const ANSWER = '2,14,10,14,8,6,11,8,7,8,5,6,14,11,8,1,1,3,14,8';
const modelOf = (variant: number) => C.vary(variant).secrets.reveals!['rv-model'] as Model;

describe('chapter-020', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'c-door-pile' },
      { type: 'use', item: 'item-paper-door', iid: 'b-model' },
      { type: 'activate', iid: 'd-rules' },
      { type: 'activate', iid: 'c-neighbours' },
      { type: 'submit', puzzle: 'pz-house', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('opens for the true house only, and not before the front door is in', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-house', answer }, 0).outcome;
    expect(submit(ANSWER)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'c-door-pile' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-paper-door', iid: 'b-model' }, 0).state;
    // the other houses with light in every room put a neighbour where they don't want one
    const { doors, front } = modelOf(0);
    const all = ways(doors, front, 99).map((d) => d.join());
    expect(all).toHaveLength(3);
    for (const other of all) expect(submit(other, s)).toBe(other === ANSWER ? 'solved' : 'wrong');
    expect(submit(doors.join(), s)).toBe('wrong');
  });

  it('turns a room with the clock, and lets the light through a door only', () => {
    expect([1, 2, 4, 8].map((d) => turned(d))).toEqual([2, 4, 8, 1]);
    expect(turned(3, 5)).toBe(turned(3));
    expect(arrows(11)).toBe('↑→←');
    expect([beyond(4, 1), beyond(4, 2), beyond(5, 3), beyond(5, 0)]).toEqual([-1, 9, -1, 0]);
    const row = Array<number>(20).fill(0);
    const front = { at: 0, side: 0 };
    // the second room looks back at the first; the third one shows it a wall
    expect([...lit([3, 10, 2, ...row.slice(3)], front)]).toEqual([0, 1]);
    expect(lit([2, 10, 2, ...row.slice(3)], front).size).toBe(0);
  });

  it('every game: light in all rooms leaves a few houses, the two facts leave one', () => {
    for (let n = 1; n <= 300; n++) {
      const v = n * 7919;
      const { model, right, apart, close } = layout020(v);
      const { secrets, vars } = C.vary(v);
      const { answer } = secrets.puzzles['pz-house'];
      expect(modelOf(v)).toEqual(model);
      expect(answer).toBe(right.join());
      expect([...model.rooms].sort()).toEqual([...ROOMS].sort());
      expect(model.rooms[model.front.at]).toBe('star');
      expect(beyond(model.front.at, model.front.side)).toBe(-1);
      // the answer is made of the rooms on the table, turned
      right.forEach((d, at) => expect([0, 1, 2, 3].map((k) => turned(model.doors[at], k))).toContain(d));
      const all = ways(model.doors, model.front, 99);
      const [wall, door] = [all.filter((d) => !joined(d, apart)), all.filter((d) => joined(d, close))];
      expect(wall.length).toBeGreaterThan(1);
      expect(door.length).toBeGreaterThan(1);
      expect(wall.filter((d) => door.includes(d)).map((d) => d.join())).toEqual([answer]);
      expect(lit(model.doors, model.front).size).toBeLessThanOrEqual(2);
      const name = (at: number) => `@ch020.room.${model.rooms[at]}`;
      expect(vars).toMatchObject({ p: name(apart[0]), q: name(beyond(...apart)), r: name(close[0]), t: name(beyond(...close)) });
    }
  });

  it('shows what happened: the pile, the front door, the light, the drawn door that opens', () => {
    const room = (flags: string[], x: number, y: number, variant = 0) => C.cells({ flags, reveals: {}, variant }).find((c) => c.x === x && c.y === y)!;
    const pile = (flags: string[], variant = 0) => room(flags, 2, 1, variant).items.find((i) => i.p.iid === 'c-door-pile')!.p;
    const model = (flags: string[]) => room(flags, 1, 1).items.find((i) => i.kind === 'roomModel')!.p;
    const drawn = (flags: string[]) => [...room(flags, 1, 1).art.map((a) => a.asset), ...room(flags, 1, 1).items.map((i) => i.kind)].filter((k) => k === 'drawnDoor' || k === 'paperLeaf');
    const done = ['door-found', 'front-door', 'house-lit'];
    expect([pile([]).mark, pile(['door-found']).mark]).toEqual([true, false]);
    expect([model([]), model(['door-found', 'front-door']), model(done)]).toMatchObject([{ door: false, done: false }, { door: true, done: false }, { door: true, done: true, doors: ANSWER }]);
    expect([drawn([]), drawn(done)]).toEqual([['drawnDoor'], ['paperLeaf']]);
    expect([room([], 1, 1).ne, room(done, 1, 1).ne]).toMatchObject([{ kind: 'wall' }, { kind: 'door' }]);
    // the cardboard door is in another pile in another game
    const spots = new Set(Array.from({ length: 40 }, (_, n) => pile([], n * 7919).v));
    expect(spots.size).toBe(PILES.length);
  });
});
