/**
 * The track board of Chapter 15: four tracks that run from the sidings on the left to the platforms on
 * the right, and eight switches between them. Everybody may see it; which way the train has to go is
 * in `secret.ts`.
 */

/** The tracks, from the top; siding n and platform n are the two ends of track n. */
export const TRACKS = [1, 2, 3, 4] as const;
export const COLUMNS = 5;
/** The switches as they are read: the column each stands in, and the upper one of the two tracks it joins. */
export const SWITCHES = [
  { id: 'A', col: 1, top: 1 },
  { id: 'B', col: 1, top: 3 },
  { id: 'C', col: 2, top: 2 },
  { id: 'D', col: 3, top: 1 },
  { id: 'E', col: 3, top: 3 },
  { id: 'F', col: 4, top: 2 },
  { id: 'G', col: 5, top: 1 },
  { id: 'H', col: 5, top: 3 },
] as const;
/** The numbered stretches between the switches: the track, and the columns each lies between. */
export const STRETCHES = [
  { no: '11', track: 1, from: 1, to: 3 },
  { no: '12', track: 1, from: 3, to: 5 },
  { no: '21', track: 2, from: 1, to: 2 },
  { no: '22', track: 2, from: 2, to: 3 },
  { no: '23', track: 2, from: 3, to: 4 },
  { no: '24', track: 2, from: 4, to: 5 },
  { no: '31', track: 3, from: 1, to: 2 },
  { no: '32', track: 3, from: 2, to: 3 },
  { no: '33', track: 3, from: 3, to: 4 },
  { no: '34', track: 3, from: 4, to: 5 },
  { no: '41', track: 4, from: 1, to: 3 },
  { no: '42', track: 4, from: 3, to: 5 },
] as const;

export interface Run {
  siding: number;
  platform: number;
  /** The track the train is on before the first column and after each one. */
  tracks: number[];
  /** The numbered stretches it rolls over. */
  over: string[];
  /** The switches it passes, and those of them that stand crossed. */
  passed: string[];
  crossed: string[];
}

/** Where a train from this siding goes: straight switches keep it on its track, crossed ones take it to the next. */
export function run(siding: number, crossed: readonly string[]): Run {
  const r: Run = { siding, platform: siding, tracks: [siding], over: [], passed: [], crossed: [] };
  let track = siding;
  for (let col = 1; col <= COLUMNS; col++) {
    const at = SWITCHES.find((s) => s.col === col && (s.top === track || s.top + 1 === track));
    if (at) r.passed.push(at.id);
    if (at && crossed.includes(at.id)) {
      r.crossed.push(at.id);
      track = at.top === track ? track + 1 : track - 1;
    }
    r.tracks.push(track);
    const stretch = STRETCHES.find((s) => s.track === track && s.from <= col && col < s.to);
    if (stretch && !r.over.includes(stretch.no)) r.over.push(stretch.no);
  }
  return { ...r, platform: track };
}

/** Every way through the board, with the switches that are not on it left straight. */
export const RUNS: readonly Run[] = TRACKS.flatMap((siding) =>
  Array.from({ length: 2 ** SWITCHES.length }, (_, n) => SWITCHES.filter((_s, k) => n & (1 << k)).map((s) => s.id as string))
    .map((crossed) => ({ crossed, r: run(siding, crossed) }))
    .filter(({ crossed, r }) => crossed.length === r.crossed.length)
    .map(({ r }) => r),
);
