/** The syrup of Chapter 28: three vessels without a line on them, and what can be measured by pouring from one into another. */

/** A the fat one, B the tall one, C the tiny one; the first is full of syrup when the day begins. */
export const VESSELS = ['a', 'b', 'c'] as const;
export type Vessel = (typeof VESSELS)[number];

/** Spoons that go into each vessel, or that are in it now. */
export type Spoons = readonly [number, number, number];
export type Pour = readonly [from: number, to: number];

export const full = (caps: Spoons): Spoons => [caps[0], 0, 0];

/** Pours one vessel into another until the one is empty or the other full; nothing in between can be measured. */
export function pour(caps: Spoons, now: Spoons, [from, to]: Pour): Spoons {
  const n = Math.min(now[from], caps[to] - now[to]);
  return now.map((x, k) => (k === from ? x - n : k === to ? x + n : x)) as unknown as Spoons;
}

/** The fewest pours after which some vessel holds each amount; an amount that is not in it cannot be measured. */
export function measures(caps: Spoons): Map<number, Pour[]> {
  const out = new Map<number, Pour[]>();
  const seen = new Set<string>();
  let row: [Spoons, Pour[]][] = [[full(caps), []]];
  while (row.length) {
    const next: typeof row = [];
    for (const [now, way] of row) {
      if (seen.has(now.join())) continue;
      seen.add(now.join());
      for (const n of now) if (n && !out.has(n)) out.set(n, way);
      for (let f = 0; f < 3; f++) for (let t = 0; t < 3; t++) if (f !== t && now[f] && now[t] < caps[t]) next.push([pour(caps, now, [f, t]), [...way, [f, t]]]);
    }
    row = next;
  }
  return out;
}

/** How the strongest hint writes a way: A → B, B → C. */
export const written = (way: readonly Pour[]) => way.map(([f, t]) => `${VESSELS[f]} → ${VESSELS[t]}`.toUpperCase()).join(', ');

/** The five syrups: the bottles carry an animal instead of a word, for patients who cannot read yet. */
export const SYRUPS = ['bear', 'fox', 'owl', 'frog', 'hedgehog'] as const;
export type Syrup = (typeof SYRUPS)[number];

/** More than this is in no vessel. */
export const MOST = 16;
