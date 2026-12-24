/** CHAPTER-021: the way through it, and the one film the pianist's notes leave in its variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_021 as C } from '../../shared/content/chapters/chapter-021';
import { FILM, changes, eventOf, films, inOrder, shows, skip, type Piece } from '../../shared/content/chapters/chapter-021/board';
import { SEATS, layout021 } from '../../shared/content/chapters/chapter-021/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const ANSWER = 'f,h,c,a,i,e,g,d';
const piecesOf = (variant: number) => (C.vary(variant).secrets.reveals!['rv-film'] as { pieces: Piece[] }).pieces;
const letters = (film: readonly Piece[]) => film.map((p) => p.id).join();

describe('chapter-021', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'a-crank-seat' },
      { type: 'use', item: 'item-crank', iid: 'b-projector' },
      { type: 'activate', iid: 'c-rules' },
      { type: 'activate', iid: 'd-notes' },
      { type: 'submit', puzzle: 'pz-film', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('opens for the true film only, and not before the handle is on', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-film', answer }, 0).outcome;
    expect(submit(ANSWER)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'a-crank-seat' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-crank', iid: 'b-projector' }, 0).state;
    // the other films without a skip have things in another order
    const all = films(piecesOf(0).filter((p) => !p.second)).map(letters);
    expect(all.length).toBeGreaterThan(3);
    for (const other of all) expect(submit(other, s)).toBe(other === ANSWER ? 'solved' : 'wrong');
    expect(submit(ANSWER.replace('h', 'b'), s)).toBe('wrong');
  });

  it('names what happens in a piece and finds the first skip', () => {
    expect([eventOf({ from: 1, to: 3 }), eventOf({ from: 23, to: 7 }), eventOf({ from: 23, to: 22 })]).toEqual(['who-on', 'moon-off', 'door-off']);
    // nobody comes in through a shut door, and no lamp lights itself
    expect(changes(0)).toEqual([1, 16]);
    const step = (from: number, to: number) => ({ from, to });
    expect(skip([step(0, 1), step(1, 3), step(3, 7)])).toBe(0);
    expect(skip([step(0, 1), step(1, 3), step(7, 3)])).toBe(2);
    const film = [step(0, 1), step(1, 3), step(3, 7)];
    expect([inOrder(film, ['door-on', 'lamp-on']), inOrder(film, ['lamp-on', 'door-on']), inOrder(film, ['cat-on'])]).toEqual([true, false, false]);
  });

  it('every game: a few films run without a skip, the notes leave one', () => {
    for (let n = 1; n <= 300; n++) {
      const v = n * 7919;
      const { pieces, order, spare, notes } = layout021(v);
      const { secrets, vars } = C.vary(v);
      expect(piecesOf(v)).toEqual(pieces);
      expect(secrets.puzzles['pz-film'].answer).toBe(order.join());
      const film = order.map((id) => pieces.find((p) => p.id === id)!);
      const second = pieces.find((p) => p.id === spare)!;
      expect(pieces.filter((p) => p.second)).toEqual([second]);
      expect([skip(film), film.length, shows(film[0].from, 'lamp'), shows(film[FILM - 1].to, 'lamp'), shows(film[FILM - 1].to, 'who')]).toEqual([0, FILM, false, true, false]);
      for (const p of film) expect(changes(p.from)).toContain(p.to);
      const twin = film.find((p) => p.from === second.from && p.to === second.to)!;
      expect(notes).toContain(eventOf(twin));
      const all = films(film);
      expect(all.length).toBeGreaterThan(3);
      expect(all.filter((f) => inOrder(f, notes)).map(letters)).toEqual([order.join()]);
      expect(vars).toMatchObject({ p: `@ch021.event.${notes[0]}`, q: `@ch021.event.${notes[1]}`, r: `@ch021.event.${notes[2]}` });
    }
  });

  it('shows what happened: the seat, the projector, the screen that rolls up from a door', () => {
    const room = (flags: string[], x: number, y: number, variant = 0) => C.cells({ flags, reveals: {}, variant }).find((c) => c.x === x && c.y === y)!;
    const seat = (flags: string[], variant = 0) => room(flags, 0, 1, variant).items.find((i) => i.p.iid === 'a-crank-seat')!;
    const projector = (flags: string[]) => room(flags, 1, 1).items.find((i) => i.kind === 'filmProjector')!.p;
    const screen = (flags: string[]) => room(flags, 1, 1).art.find((a) => a.p.iid === 'b-screen')!.asset;
    const done = ['crank-found', 'cranked', 'film-run'];
    expect([seat([]).p.down, seat(['crank-found']).p.down]).toEqual([true, false]);
    expect([projector([]), projector(['crank-found', 'cranked']), projector(done)]).toMatchObject([{ cranked: false, run: false }, { cranked: true, run: false }, { cranked: true, run: true }]);
    expect([screen([]), screen(done)]).toEqual(['filmScreen', 'rolledScreen']);
    expect([room([], 1, 1).ne, room(done, 1, 1).ne]).toMatchObject([{ kind: 'wall' }, { kind: 'door' }]);
    // the handle lies on another seat in another game
    const spots = new Set(Array.from({ length: 60 }, (_, n) => [seat([], n * 7919).i, seat([], n * 7919).j].join()));
    expect(spots.size).toBe(SEATS.length);
  });
});
