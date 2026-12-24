import type { Variation } from '../index';
import { oneOf, shuffled, startRoom, variantRng } from '../kit';
import { FILM, changes, eventOf, films, inOrder, shows, type Piece } from './board';
import { CH021 } from './content';
import { CH021_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 21: the room the game starts in, the seat with the handle,
 * what happens in the film, the letters on its pieces, the second take and the three things the
 * pianist wrote down. Variant 0 is the chapter as designed.
 */

/** The seats of the balcony: [i, j]. */
export const SEATS: readonly (readonly [number, number])[] = [[24, 34], [46, 34], [68, 34], [24, 66], [46, 66], [68, 66]];

export interface Layout021 {
  start: { x: number; y: number };
  /** Which of `SEATS` is down. */
  mine: number;
  pieces: Piece[];
  /** The letters of the film in order, and the letter of the second take. */
  order: string[];
  spare: string;
  /** Three things that happen once, in their order. */
  notes: string[];
}

type Step = { from: number; to: number };

/** A film that comes back to the same picture again and again: from a dark lamp to a lit one with nobody there. */
function shoot(rnd: () => number): Step[] | null {
  let now = Math.floor(rnd() * 32);
  if (shows(now, 'lamp')) return null;
  const film: Step[] = [];
  const been = [now];
  while (film.length < FILM) {
    const next = changes(now).filter((to) => !film.some((p) => p.from === now && p.to === to));
    if (!next.length) return null;
    const back = next.filter((to) => been.includes(to));
    const to = oneOf(back.length && rnd() < 0.75 ? back : next, rnd);
    film.push({ from: now, to });
    been.push(to);
    now = to;
  }
  return shows(now, 'lamp') && !shows(now, 'who') ? film : null;
}

/** Three things in their order that leave one film of `all`, or null. */
function listen(film: readonly Step[], all: readonly (readonly Step[])[], rnd: () => number): string[] | null {
  const events = film.map(eventOf);
  const once = events.filter((e) => events.indexOf(e) === events.lastIndexOf(e));
  const threes = once.flatMap((a, x) => once.slice(x + 1).flatMap((b, y) => once.slice(x + y + 2).map((c) => [a, b, c])));
  return shuffled(threes, rnd).find((notes) => all.filter((f) => inOrder(f, notes)).length === 1) ?? null;
}

function lay(variant: number): Layout021 {
  if (!variant) {
    const { pieces } = CH021_SECRETS.reveals['rv-film'];
    return { start: { x: 1, y: 1 }, mine: 4, pieces, order: CH021_SECRETS.puzzles['pz-film'].answer.split(','), spare: 'b', notes: ['cat-off', 'moon-off', 'door-on'] };
  }
  const rnd = variantRng(variant);
  const start = startRoom(CH021, rnd);
  const mine = Math.floor(rnd() * SEATS.length);
  for (;;) {
    const film = shoot(rnd);
    if (!film) continue;
    const all = films(film);
    if (all.length < 4) continue;
    const notes = listen(film, all, rnd);
    if (!notes) continue;
    // the second take shows a thing the pianist heard
    const twice = oneOf(notes, rnd);
    const letters = shuffled([...'abcdefghi'], rnd);
    const pieces = [...film.map((p) => ({ ...p, second: false })), { ...film.find((p) => eventOf(p) === twice)!, second: true }].map((p, k): Piece => ({ id: letters[k], ...p }));
    return { start, mine, pieces: pieces.sort((p, q) => (p.id < q.id ? -1 : 1)), order: letters.slice(0, FILM), spare: letters[FILM], notes };
  }
}

/** The map asks for it often. */
let last: { variant: number; layout: Layout021 } | null = null;
export function layout021(variant: number): Layout021 {
  if (last?.variant !== variant) last = { variant, layout: lay(variant) };
  return last.layout;
}

export function vary021(variant: number): Variation {
  const l = layout021(variant);
  const [p, q, r] = l.notes.map((e) => `@ch021.event.${e}`);
  const film = l.order.map((id) => l.pieces.find((x) => x.id === id)!);
  const letters = l.order.map((id) => id.toUpperCase());
  return {
    start: l.start,
    secrets: {
      ...CH021_SECRETS,
      puzzles: { ...CH021_SECRETS.puzzles, 'pz-film': { answer: l.order.join() } },
      reveals: { 'rv-film': { pieces: l.pieces } },
    },
    vars: {
      p,
      q,
      r,
      spare: l.spare.toUpperCase(),
      first: letters[0],
      opens: `@ch021.event.${eventOf(film[0])}`,
      ends: `@ch021.event.${eventOf(film[FILM - 1])}`,
      order: letters.join(', '),
    },
  };
}
