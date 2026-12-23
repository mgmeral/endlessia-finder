/** The gear wall of Chapter 17: a gear on the shaft of the water wheel, one on the shaft of the stone, and two ways from one to the other. */

/** The teeth a gear can have, and its colour. */
export const GEARS: Readonly<Record<number, string>> = { 8: '#c8553d', 10: '#d98a3a', 12: '#c9a53a', 14: '#6f9a4a', 16: '#3f8f8a', 18: '#4a78ad', 20: '#7d62a8', 22: '#9c5a78' };
export const SIZES = Object.keys(GEARS).map(Number);

/** The bare shafts, by the letter painted beside them: two on the short way, three on the long one. */
export const SHORT = ['A', 'B'];
export const LONG = ['C', 'D', 'E'];
export const SHAFTS = [...SHORT, ...LONG];
export const WAYS = [SHORT, LONG].map((way) => ['water', ...way, 'stone']);
/** The pairs that stand side by side, as the plan lists them. */
export const PAIRS = WAYS.flatMap((way) => way.slice(1).map((id, k) => [way[k], id] as const));

/** Which way something turns: 1 clockwise, -1 the other way. */
export type Turn = 1 | -1;
export const against = (t: Turn): Turn => (t === 1 ? -1 : 1);

export interface GearWall {
  /** The teeth of the two gears that stay on the wall. */
  water: number;
  stone: number;
  /** Which way the water wheel turns. */
  turn: Turn;
  /** For every pair of `PAIRS`: how many teeth its two gears need together to touch each other. */
  gaps: number[];
  /** The short way runs below the long one. */
  flip: boolean;
}

/** Neighbours turn against each other: the way the stone turns when `between` gears lead to it. */
export const stoneTurn = (water: Turn, between: number): Turn => (between % 2 ? water : against(water));

/** The one gear that fits on every shaft, worked out along the two ways. */
export function fitting(w: GearWall): Record<string, number> {
  const teeth: Record<string, number> = { water: w.water, stone: w.stone };
  PAIRS.forEach(([a, b], k) => {
    if (b !== 'stone') teeth[b] = w.gaps[k] - teeth[a];
  });
  return teeth;
}

/** Points with these distances between them on an arc from (0, 0) to (span, 0), bent to the side of `side`. */
function arc(links: number[], span: number, side: number) {
  const walk = (r: number) => {
    let [x, y, h] = [0, 0, 0];
    return links.map((d, k) => {
      const half = Math.asin(Math.min(1, d / 2 / r));
      if (k) h += half;
      x += Math.cos(h) * d;
      y += Math.sin(h) * d;
      h += half;
      return [x, y];
    });
  };
  let [lo, hi] = [Math.max(...links) / 2, 1e5];
  for (let n = 0; n < 60; n++) {
    const r = Math.sqrt(lo * hi);
    if (Math.hypot(...walk(r)[links.length - 1]) < span) lo = r;
    else hi = r;
  }
  const points = walk(hi);
  const [ex, ey] = points[links.length - 1];
  const [c, s] = [ex / Math.hypot(ex, ey), -ey / Math.hypot(ex, ey)];
  return points.map(([x, y]) => ({ x: x * c - y * s, y: side * (x * s + y * c) }));
}

/** How far a tooth stands out over the radius; a radius is as long as the gear has teeth. */
export const TOOTH = 1.7;
export interface Spread {
  at: Record<string, { x: number; y: number }>;
  w: number;
  h: number;
}

/** Where the shafts stand: both ways are arcs, as wide apart as they need to be. Null when gears of the two ways would touch. */
export function spread(wall: GearWall): Spread | null {
  const teeth = fitting(wall);
  const ids = Object.keys(teeth);
  const links = [wall.gaps.slice(0, 3), wall.gaps.slice(3)];
  const shortest = Math.min(...links.map((l) => l.reduce((a, b) => a + b, 0)));
  let best: Spread | null = null;
  for (let part = 0.6; part < 0.97; part += 0.02) {
    const at: Spread['at'] = { water: { x: 0, y: 0 } };
    WAYS.forEach((way, k) => arc(links[k], shortest * part, (k === 0) === wall.flip ? 1 : -1).forEach((p, n) => (at[way[n + 1]] = p)));
    const beside = (a: string, b: string) => PAIRS.some((p) => p.includes(a) && p.includes(b));
    const free = ids.every((a, n) => ids.slice(n + 1).every((b) => beside(a, b) || Math.hypot(at[a].x - at[b].x, at[a].y - at[b].y) > teeth[a] + teeth[b] + 5));
    if (!free) continue;
    const edge = (f: 'x' | 'y', s: Turn) => Math.max(...ids.map((id) => s * at[id][f] + teeth[id] + TOOTH));
    const [w, h] = [edge('x', 1) + edge('x', -1), edge('y', 1) + edge('y', -1)];
    if (best && Math.max(w, h * 1.4) >= Math.max(best.w, best.h * 1.4)) continue;
    best = { at: Object.fromEntries(ids.map((id) => [id, { x: at[id].x + edge('x', -1), y: at[id].y + edge('y', -1) }])), w, h };
  }
  return best;
}
