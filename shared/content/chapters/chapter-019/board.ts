/** The envelope of Chapter 19: two faces with postmarks, some of them one over the other. The variants, the lock panel and the tests share it. */

/** The cities and the colour of their ink. */
export const CITIES: Readonly<Record<string, string>> = {
  ship: '#2f5f8a',
  tree: '#3c6b3f',
  tower: '#6a4a86',
  mountain: '#4a5f6b',
  fish: '#1f6f74',
  bird: '#7d5426',
  flower: '#a83a5e',
  bell: '#8a2f2a',
  shell: '#a8562f',
  sun: '#8a6a12',
};
/** How many of them the letter went to. */
export const ROUTE = 7;

/** The envelope and the radius of a mark, in units of the drawing; the middle of the postage stamp on the front. */
export const W = 300;
export const H = 180;
export const R = 28;
export const STAMP = { x: 252, y: 44 } as const;

export interface Mark {
  city: string;
  /** 0 the front, 1 the back. */
  face: number;
  x: number;
  y: number;
  /** Day and month (0–11) as the mark shows them; null where the ink ran. */
  date: readonly [day: number, month: number] | null;
}

/** Do two marks lie one over the other? The later one in the list is on top. */
export const touches = (a: Mark, b: Mark) => a.face === b.face && Math.hypot(a.x - b.x, a.y - b.y) < 2 * R;
export const onStamp = (m: Mark) => !m.face && Math.hypot(m.x - STAMP.x, m.y - STAMP.y) < 4;

/**
 * The only order the envelope allows, read by the rules of the guide: the mark on the stamp is the
 * first, dates go up (the ones of `slow` a month later than they look), and of two marks that touch
 * the one on top is later. Null when more than one order, or none, fits.
 */
export function onlyOrder(marks: readonly Mark[], slow: string | null): string[] | null {
  const day = (m: Mark) => (m.date ? (m.date[1] + (m.city === slow ? 1 : 0)) * 40 + m.date[0] : null);
  const before = (a: Mark, b: Mark) => {
    const [p, q] = [day(a), day(b)];
    return onStamp(a) || (p !== null && q !== null && p < q) || (touches(a, b) && marks.indexOf(a) < marks.indexOf(b));
  };
  const out: string[] = [];
  let left = [...marks];
  while (left.length) {
    const next = left.filter((m) => !left.some((o) => o !== m && before(o, m)));
    if (next.length !== 1) return null;
    out.push(next[0].city);
    left = left.filter((m) => m !== next[0]);
  }
  return out;
}
