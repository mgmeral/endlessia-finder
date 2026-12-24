/** The cut film of Chapter 21: nine pieces, eight of them make the film. The variants, the lock panel and the tests share it. */

/** What a picture shows, one bit each: the door is open, someone stands at the lamp, the lamp is lit, the cat sits there, the moon is out. */
export const BITS = ['door', 'who', 'lamp', 'cat', 'moon'] as const;
const [DOOR, WHO, LAMP, CAT, MOON] = BITS.map((_, k) => 1 << k);
/** How many pieces make the film. */
export const FILM = 8;

/** A piece of film by its first and its last picture; in between one thing changes. `second`: a second take, with a star on its edge. */
export interface Piece {
  id: string;
  from: number;
  to: number;
  second: boolean;
}
type Step = Pick<Piece, 'from' | 'to'>;

export const shows = (picture: number, bit: (typeof BITS)[number]) => (picture & (1 << BITS.indexOf(bit))) > 0;
/** What happens in a piece, e.g. `cat-on`: the cat comes. */
export const eventOf = (p: Step) => `${BITS[Math.log2(p.from ^ p.to)]}-${p.to > p.from ? 'on' : 'off'}`;
/** The first piece that does not go on from the one before it, or 0. */
export const skip = (film: readonly Step[]) => Math.max(0, film.findIndex((p, k) => k > 0 && film[k - 1].to !== p.from));

/** What can change in a picture: the cat and the keeper of the lamp need an open door, the lamp needs its keeper. */
export const changes = (picture: number) =>
  [DOOR, WHO, LAMP, CAT, MOON].filter((bit) => (bit === WHO || bit === CAT ? picture & DOOR : bit === LAMP ? picture & WHO : true)).map((bit) => picture ^ bit);

/** Every order in which `FILM` of the pieces run on without a skip (at most `limit` of them). */
export function films<T extends Step>(pieces: readonly T[], limit = 50): T[][] {
  const out: T[][] = [];
  const go = (film: T[]) => {
    if (out.length === limit) return;
    if (film.length === FILM) return void out.push(film);
    for (const p of pieces) if (!film.includes(p) && (!film.length || film[film.length - 1].to === p.from)) go([...film, p]);
  };
  go([]);
  return out;
}

/** Do these things happen in the film in this order? Each of them happens once. */
export function inOrder(film: readonly Step[], events: readonly string[]): boolean {
  const at = events.map((e) => film.findIndex((p) => eventOf(p) === e));
  return at.every((k, n) => k >= 0 && (!n || k > at[n - 1]));
}
