/** CHAPTER-022: the way through it, and the one way to use the cards in its variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_022 as C } from '../../shared/content/chapters/chapter-022';
import { HALF, RULES, flipped, missing, pairsFor, through, weaves, type Carpet } from '../../shared/content/chapters/chapter-022/board';
import { VATS, layout022 } from '../../shared/content/chapters/chapter-022/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const ANSWER = 'a,h,e,f,g,i,c,d';
const boxOf = (variant: number) => C.vary(variant).secrets.reveals!['rv-cards'] as Carpet;
const letters = (way: { id: string }[][]) => way.map((pair) => pair.map((c) => c.id).sort()).join();

describe('chapter-022', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'd-shuttle-vat' },
      { type: 'use', item: 'item-shuttle', iid: 'b-loom' },
      { type: 'activate', iid: 'c-rules' },
      { type: 'activate', iid: 'a-order' },
      { type: 'submit', puzzle: 'pz-carpet', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('opens for the true rows only, and not before the shuttle is in', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-carpet', answer }, 0).outcome;
    expect(submit(ANSWER)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'd-shuttle-vat' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-shuttle', iid: 'b-loom' }, 0).state;
    // the rows from the top down, the card of the other carpet, two rows changed
    for (const other of ['c,d,g,i,e,f,a,h', ANSWER.replace('h', 'b'), 'e,f,a,h,g,i,c,d']) expect(submit(other, s)).toBe('wrong');
    expect(submit(ANSWER, s)).toBe('solved');
  });

  it('knows water, playing cards and the night', () => {
    const rows = [0b00000001, 0b00000011, 0b00000111, 0b00001111];
    expect(missing(rows, 'water')).toEqual([0b1111, 0b111, 0b11, 0b1]);
    expect(missing(rows, 'turn')).toEqual([0b11110000, 0b11100000, 0b11000000, 0b10000000]);
    expect(missing(rows, 'night')).toEqual([0b11110000, 0b11111000, 0b11111100, 0b11111110]);
    expect([through(0b1100, 0b0110), flipped(0b00010011)]).toEqual([0b0100, 0b11001000]);
    const cards = [{ id: 'a', holes: 0b110 }, { id: 'b', holes: 0b011 }, { id: 'c', holes: 0b1010 }];
    expect(pairsFor(cards, 0b010).map(([p, q]) => p.id + q.id)).toEqual(['ab', 'ac', 'bc']);
    expect(weaves(cards, [0b010, 0b010])).toEqual([]);
  });

  it('every game: some rows take more than one pair, the whole takes one', () => {
    const seen = new Set<string>();
    for (let n = 1; n <= 300; n++) {
      const v = n * 7919;
      const { carpet, rule, pairs, spare } = layout022(v);
      const { secrets, vars } = C.vary(v);
      seen.add(rule);
      expect(boxOf(v)).toEqual(carpet);
      expect(secrets.puzzles['pz-carpet'].answer).toBe(pairs.flat().join());
      expect([carpet.rows.length, carpet.cards.length, [...pairs.flat(), spare].sort().join('')]).toEqual([HALF, 2 * HALF + 1, 'abcdefghi']);
      const rows = missing(carpet.rows, rule);
      expect(weaves(carpet.cards, rows).map(letters)).toEqual([pairs.join()]);
      expect(rows.filter((r) => pairsFor(carpet.cards, r).length > 1).length).toBeGreaterThan(1);
      // the cards don't fit another rule, so the order book counts
      for (const other of RULES) if (other !== rule) expect(weaves(carpet.cards, missing(carpet.rows, other))).toEqual([]);
      expect(vars).toMatchObject({ rule: `@ch022.rule.${rule}`, short: `@ch022.short.${rule}`, spare: spare.toUpperCase() });
    }
    expect([...seen].sort()).toEqual([...RULES].sort());
  });

  it('shows what happened: the vat, the loom, the carpet, the curtain in front of a door', () => {
    const room = (flags: string[], x: number, y: number, variant = 0) => C.cells({ flags, reveals: {}, variant }).find((c) => c.x === x && c.y === y)!;
    const vat = (flags: string[], variant = 0) => room(flags, 1, 2, variant).items.find((i) => i.p.iid === 'd-shuttle-vat')!;
    const loom = (flags: string[]) => room(flags, 1, 1).items.find((i) => i.kind === 'carpetLoom')!.p;
    const curtain = (flags: string[]) => room(flags, 1, 1).art.find((a) => a.p.iid === 'b-curtain')!.asset;
    const done = ['shuttle-found', 'threaded', 'carpet-done'];
    expect([vat([]).p, vat(['shuttle-found']).p]).toMatchObject([{ boat: true, rings: false }, { boat: false, rings: true }]);
    expect([loom([]), loom(['shuttle-found', 'threaded']), loom(done)]).toMatchObject([
      { threaded: false, knots: '25,140,198,107' },
      { threaded: true, knots: '25,140,198,107' },
      { threaded: true, knots: '25,140,198,107,107,198,140,25' },
    ]);
    expect([curtain([]), curtain(done)]).toEqual(['woolCurtain', 'pulledCurtain']);
    expect([room([], 1, 1).ne, room(done, 1, 1).ne]).toMatchObject([{ kind: 'wall' }, { kind: 'door' }]);
    // the boat swims in another vat in another game
    const spots = new Set(Array.from({ length: 60 }, (_, n) => [vat([], n * 7919).i, vat([], n * 7919).j].join()));
    expect(spots.size).toBe(VATS.length);
  });
});
