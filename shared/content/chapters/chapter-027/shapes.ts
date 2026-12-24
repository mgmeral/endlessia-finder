import { PARTS, type Part, type Shade } from './board';

/**
 * The shadows of Chapter 27 as shapes on a wall of 100 × 70, y downwards. The panel draws them as SVG
 * and the wall art point by point, so the player sees the same animal in both.
 */
export interface Shape {
  /** The corners of a filled shape: x, y, x, y, … */
  p?: readonly number[];
  /** A round shape: centre and radii. */
  c?: readonly [x: number, y: number, rx: number, ry: number];
  /** A thick line and its width. */
  l?: readonly number[];
  w?: number;
  /** Light again: a hole in the shadow. */
  cut?: boolean;
}

const line = (w: number, ...l: number[]): Shape => ({ l, w });
const round = (x: number, y: number, rx: number, ry = rx): Shape => ({ c: [x, y, rx, ry] });

/** What the cushion casts: a belly and a neck, whichever way it is turned. */
export const BODY: readonly Shape[] = [round(47, 38, 21, 12.5), line(11, 60, 33, 75, 26), round(76, 25, 9, 8.6)];

export const CAST: Record<Part, Record<string, readonly Shape[]>> = {
  head: {
    long: [line(5.4, 73, 19, 67, 4), line(5.4, 79, 18, 80, 3)],
    round: [round(67, 15, 6), round(85, 14.5, 6)],
    horns: [line(3.6, 71, 19, 64, 14, 65, 5), line(3.6, 81, 18, 88, 13, 87, 4)],
    crown: [{ p: [66, 19, 64, 5, 71, 11, 76, 2, 81, 11, 88, 5, 86, 19] }],
  },
  face: {
    beak: [{ p: [80, 17, 99, 23, 80, 26.5] }, { p: [80, 26, 95, 31, 80, 33] }],
    trunk: [line(6.4, 82, 25, 90, 29, 92, 39), line(4.6, 92, 39, 93, 47, 98, 49)],
    snout: [{ p: [78, 17, 99, 28, 99, 32, 78, 34] }, round(97, 28.5, 3.4)],
    whiskers: [line(1.4, 82, 23, 98, 17), line(1.4, 82, 26, 99, 26), line(1.4, 82, 29, 98, 35)],
  },
  back: {
    wings: [{ p: [58, 32, 54, 16, 42, 5, 22, 1, 30, 9, 23, 11, 32, 17, 27, 20, 38, 32] }],
    shell: [round(46, 26, 19), { l: [60, 27, 57, 16, 46, 12, 36, 18, 35, 28, 43, 34, 52, 30, 52, 23, 46, 20, 42, 25, 46, 27], w: 1.7, cut: true }],
    humps: [round(37, 25, 8.4, 14), round(55, 25, 8.4, 14)],
    spikes: [{ p: [27, 34, 24, 17, 33, 25, 34, 9, 41, 20, 46, 6, 51, 20, 58, 9, 59, 24, 68, 16, 65, 34] }],
  },
  legs: {
    two: [line(2.8, 41, 47, 41, 64, 49, 64), line(2.8, 54, 47, 54, 64, 62, 64)],
    four: [line(6.6, 32, 43, 31, 62), line(6.6, 42, 46, 42, 63), line(6.6, 53, 46, 53, 63), line(6.6, 63, 43, 64, 62)],
    many: [26, 32, 38, 44, 50, 56, 62, 68].map((x) => line(2.2, 47 + (x - 47) * 0.8, 44, x - 2.5, 55, x, 65)),
    wheels: [round(34, 57, 9), { ...round(34, 57, 3), cut: true }, round(61, 57, 9), { ...round(61, 57, 3), cut: true }],
  },
  tail: {
    curl: [line(2.8, 29, 37, 21, 41, 13, 38, 11, 30, 16, 24, 22, 27, 21, 33, 16, 33)],
    fish: [{ p: [32, 34, 18, 34, 5, 20, 9, 38, 4, 55, 18, 43, 32, 43] }],
    bushy: [{ p: [32, 41, 26, 31, 20, 14, 11, 8, 4, 16, 4, 30, 11, 41, 22, 46] }],
    fan: [[6, 49], [4.5, 35], [7, 21], [15, 10]].flatMap(([x, y]) => [line(2.4, 32, 38, x, y), round(x, y, 4)]),
  },
};

/** Every shape of a whole shadow. */
export const shadowOf = (shade: Shade): Shape[] => [...BODY, ...PARTS.flatMap((p, k) => CAST[p][shade[k]] ?? [])];

const inside = (p: readonly number[], x: number, y: number) => {
  let hit = false;
  for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) {
    if (p[a + 1] > y !== p[b + 1] > y && x < ((p[b] - p[a]) * (y - p[a + 1])) / (p[b + 1] - p[a + 1]) + p[a]) hit = !hit;
  }
  return hit;
};
const near = (l: readonly number[], x: number, y: number) => {
  let d = Infinity;
  for (let k = 0; k + 3 < l.length; k += 2) {
    const [ax, ay, dx, dy] = [l[k], l[k + 1], l[k + 2] - l[k], l[k + 3] - l[k + 1]];
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    d = Math.min(d, Math.hypot(x - ax - t * dx, y - ay - t * dy));
  }
  return d;
};
const covers = (s: Shape, x: number, y: number) =>
  s.p ? inside(s.p, x, y) : s.c ? ((x - s.c[0]) / s.c[2]) ** 2 + ((y - s.c[1]) / s.c[3]) ** 2 <= 1 : near(s.l!, x, y) <= s.w! / 2;

/** Is this point of the wall in the shadow? */
export const inShadow = (shapes: readonly Shape[], x: number, y: number) => shapes.reduce((on, s) => (covers(s, x, y) ? !s.cut : on), false);
