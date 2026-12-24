/**
 * The toy town of Chapter 18: a board of streets and houses, five picture stones in the streets, a duck
 * that is wound up, and a small door at the upper edge. The duck does what the pegs of its drum tell it,
 * one after the other.
 */

export const COLS = 6;
export const ROWS = 5;

/** What a peg tells the duck. It turns where it stands. */
export type Step = 'go' | 'left' | 'right';
export const STEPS: readonly Step[] = ['go', 'left', 'right'];
/** The steps as the texts write them. */
export const SIGN: Readonly<Record<Step, string>> = { go: '↑', left: '←', right: '→' };

/** The pictures a stone can have, and their colours. */
export const STONES: Readonly<Record<string, string>> = { fish: '#4a8fb8', star: '#d9a72e', moon: '#6a6fb5', sun: '#dd7d2c', ship: '#a8493d', flower: '#c9629a', leaf: '#5d9a4b', bell: '#8a6a3c' };

export interface Town {
  /** The rows of the board, from the wall outwards: `#` a house, `.` a street. */
  plan: readonly string[];
  /** Where the picture stones lie: picture → cell. */
  stones: Readonly<Record<string, number>>;
  /** Where the duck stands, and where it looks: 0 to the side of the small door, then on to the right. */
  start: number;
  face: number;
  /** The column of the small door. */
  gate: number;
}

const DX = [0, 1, 0, -1];
const DY = [-1, 0, 1, 0];
export const turned = (face: number, step: Step) => (step === 'go' ? face : (face + (step === 'left' ? 3 : 1)) % 4);
export const stoneAt = (town: Town, cell: number) => Object.keys(town.stones).find((id) => town.stones[id] === cell);

/** The cell in front of the duck: `gate` is the small door, null a house or the edge. */
export function ahead(town: Town, cell: number, face: number): number | 'gate' | null {
  const x = (cell % COLS) + DX[face];
  const y = Math.floor(cell / COLS) + DY[face];
  if (y === -1 && x === town.gate) return 'gate';
  return x < 0 || y < 0 || x >= COLS || y >= ROWS || town.plan[y][x] === '#' ? null : y * COLS + x;
}

/** How the duck stands after each of its steps, the stones it stepped on, and how the walk ends. */
export function walk(town: Town, steps: readonly Step[]) {
  const poses = [{ cell: town.start, face: town.face }];
  const pressed: string[] = [];
  let end: 'still' | 'bump' | 'gate' = 'still';
  for (const step of steps) {
    const { cell, face } = poses[poses.length - 1];
    const next = step === 'go' ? ahead(town, cell, face) : cell;
    if (next === null || next === 'gate') {
      end = next ?? 'bump';
      break;
    }
    poses.push({ cell: next, face: turned(face, step) });
    const stone = step === 'go' && stoneAt(town, next);
    if (stone) pressed.push(stone);
  }
  return { poses, pressed, end };
}

/** The shortest walk over the stones of `order`, no others, and out through the small door; null if there is none, or more than one. */
export function onlyWay(town: Town, order: readonly string[], longest = 14): Step[] | null {
  interface Node { cell: number; face: number; done: number; steps: Step[]; more: boolean }
  const seen = new Set<number>();
  let now: Node[] = [{ cell: town.start, face: town.face, done: 0, steps: [], more: false }];
  for (let n = 1; n <= longest && now.length; n++) {
    const next = new Map<number, Node>();
    const out: Node[] = [];
    for (const at of now)
      for (const step of STEPS) {
        const cell = step === 'go' ? ahead(town, at.cell, at.face) : at.cell;
        if (cell === null) continue;
        const steps = [...at.steps, step];
        if (cell === 'gate') {
          if (at.done === order.length) out.push({ ...at, steps });
          continue;
        }
        const stone = step === 'go' ? stoneAt(town, cell) : undefined;
        if (stone && stone !== order[at.done]) continue;
        const [face, done] = [turned(at.face, step), at.done + (stone ? 1 : 0)];
        const key = (cell * 4 + face) * 4 + done;
        if (seen.has(key)) continue;
        const same = next.get(key);
        if (same) same.more = true;
        else next.set(key, { cell, face, done, steps, more: at.more });
      }
    if (out.length) return out.length > 1 || out[0].more ? null : out[0].steps;
    for (const key of next.keys()) seen.add(key);
    now = [...next.values()];
  }
  return null;
}
