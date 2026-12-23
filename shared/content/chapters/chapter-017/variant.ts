import type { Variation } from '../index';
import { shuffled, startRoom, variantRng } from '../kit';
import { LONG, PAIRS, SHAFTS, SHORT, SIZES, against, fitting, spread, stoneTurn, type GearWall, type Turn } from './board';
import { CH017 } from './content';
import { CH017_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 17: the room the game starts in, the sack with the missing
 * gear, the way the water wheel and the stone turn, and with them the gears and the shafts of the
 * wall. Variant 0 is the chapter as designed.
 */

/** The sacks of flour that stand alone in the store: [i, j]. */
export const SACKS: readonly (readonly [number, number])[] = [[34, 46], [54, 42], [76, 48], [32, 74], [54, 78], [76, 74]];

export interface Layout017 {
  start: { x: number; y: number };
  /** Which of `SACKS` has the gear in it. */
  mine: number;
  wall: GearWall;
  /** The way the stone has to turn. */
  stone: Turn;
  /** The gear that is missing at first; it belongs on the way that is needed. */
  missing: number;
  /** The six gears as they lie on the shelf: one for every shaft and one that fits nowhere. */
  gears: number[];
}

export function layout017(variant: number): Layout017 {
  const { gears, ...designed } = CH017_SECRETS.reveals['rv-gears'];
  if (!variant) return { start: { x: 1, y: 1 }, mine: 1, wall: designed as GearWall, stone: 1, missing: 18, gears };
  const rnd = variantRng(variant);
  const some = (n: number) => Math.floor(rnd() * n);
  const start = startRoom(CH017, rnd);
  const mine = some(SACKS.length);
  const turn: Turn = rnd() < 0.5 ? 1 : -1;
  const stone: Turn = rnd() < 0.5 ? 1 : -1;
  const flip = rnd() < 0.5;
  for (;;) {
    const six = shuffled(SIZES, rnd).slice(0, 6);
    const teeth: Record<string, number> = { water: 12 + some(3) * 2, stone: 12 + some(3) * 2 };
    SHAFTS.forEach((id, k) => (teeth[id] = six[k]));
    const wall: GearWall = { water: teeth.water, stone: teeth.stone, turn, gaps: PAIRS.map(([a, b]) => teeth[a] + teeth[b]), flip };
    const room = spread(wall);
    // room for all of it on a small screen, and no gear that touches one of the other way
    if (!room || room.w > 128 || room.h > 92) continue;
    const way = stoneTurn(turn, SHORT.length) === stone ? SHORT : LONG;
    return { start, mine, wall, stone, missing: teeth[way[some(way.length)]], gears: shuffled(six, rnd) };
  }
}

/** The gear that belongs on every shaft of the way that is needed; the other shafts stay bare. */
export function answer017({ wall, stone }: Layout017): string[] {
  const way = stoneTurn(wall.turn, SHORT.length) === stone ? SHORT : LONG;
  const teeth = fitting(wall);
  return SHAFTS.map((id) => (way.includes(id) ? String(teeth[id]) : 'off'));
}

export function vary017(variant: number): Variation {
  const l = layout017(variant);
  const answer = answer017(l);
  const turn = (t: Turn) => `@ch017.turn.${t === 1 ? 'with' : 'against'}`;
  const used = SHAFTS.filter((_, k) => answer[k] !== 'off');
  const vars: Record<string, string> = {
    water: turn(l.wall.turn),
    turn: turn(l.stone),
    old: turn(against(l.stone)),
    d: String(l.wall.water),
    t: String(l.wall.stone),
    m: String(l.missing),
    n: String(used.length),
    way: `@ch017.way.${used.length === SHORT.length ? 'short' : 'long'}`,
    answer: used.map((id) => `${id} → ${answer[SHAFTS.indexOf(id)]}`).join(', '),
  };
  l.wall.gaps.forEach((g, k) => (vars[`g${k + 1}`] = String(g)));
  return {
    start: l.start,
    secrets: {
      ...CH017_SECRETS,
      puzzles: { ...CH017_SECRETS.puzzles, 'pz-gears': { answer: answer.join() } },
      reveals: { 'rv-gears': { ...l.wall, gears: l.gears } },
    },
    vars,
  };
}
