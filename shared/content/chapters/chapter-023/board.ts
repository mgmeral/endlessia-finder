/** The four pools of Chapter 23 and the gates between them. The variants, the lock panel, the pools in the room and the tests share it. */

/** Pools on the hill, 1 the lowest. The river below them is 0, the lake above them is 5. */
export const POOLS = 4;
export const LAKE = POOLS + 1;
/** The marks on the wall of a pool; more water does not fit in. */
export const EDGE = 8;
/** The fish need this much in every pool. */
export const FISH = 1;

/** A gate lets `n` marks of water down from one place to a lower one. */
export interface Gate {
  id: string;
  from: number;
  to: number;
  n: number;
}
export interface Stairs {
  /** The marks of water in the pools, the lowest pool first. */
  levels: number[];
  gates: Gate[];
}
/** What the papers say about tonight. */
export interface Limits {
  /** The red line: no pool may stand higher. */
  line: number;
  /** The pool with the boat, and the water the boat needs under it. */
  boat: { pool: number; needs: number };
  /** The pool with the heron, and how far up its knees are. */
  heron: { pool: number; knees: number };
}

/** The pools after this gate. */
export const after = (levels: readonly number[], g: Gate) => levels.map((w, k) => w + (g.to === k + 1 ? g.n : 0) - (g.from === k + 1 ? g.n : 0));
/** A gate can only give water that is there, and only into a pool that can hold it. */
export const flows = (levels: readonly number[]) => levels.every((w) => w >= 0 && w <= EDGE);

export const chartOk = (levels: readonly number[], l: Limits) => levels.every((w) => w >= FISH && w <= l.line);
export const logOk = (levels: readonly number[], l: Limits) => levels[l.boat.pool - 1] >= l.boat.needs && levels[l.heron.pool - 1] <= l.heron.knees;

/** Every order of all the gates in which `ok` stays true (at most `limit`); `stuck` counts the ways that end too early. */
export function orders(stairs: Stairs, ok: (levels: readonly number[]) => boolean, limit = 50): { ways: string[][]; stuck: number } {
  const ways: string[][] = [];
  let stuck = 0;
  const go = (levels: readonly number[], way: readonly string[]) => {
    if (ways.length === limit) return;
    if (way.length === stairs.gates.length) return void ways.push([...way]);
    let any = false;
    for (const g of stairs.gates) {
      if (way.includes(g.id)) continue;
      const next = after(levels, g);
      if (!flows(next) || !ok(next)) continue;
      any = true;
      go(next, [...way, g.id]);
    }
    if (!any) stuck++;
  };
  go(stairs.levels, []);
  return { ways, stuck };
}
