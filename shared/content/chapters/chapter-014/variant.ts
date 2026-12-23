import type { Variation } from '../index';
import { oneOf, shuffled, startRoom, variantRng } from '../kit';
import { CH014 } from './content';
import { CH014_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 14: the room the game starts in, the cabinet whose drawer
 * was left open, how wide the letters are, the six names in the notebook, the letter that broke, and
 * the measure of the line. Variant 0 is the chapter as designed.
 */

/** The type cabinets of the composing room, along both walls: [i, j]. */
export const CABINETS: readonly (readonly [number, number])[] = [[48, 4], [67, 4], [86, 4], [4, 22], [4, 44], [4, 66]];

/** Stars whose names are spelled the same in both languages, all of them from the letters of the case. */
export const STARS =
  'ADHARA ALDEBARAN ALGOL ALHENA ALKES ALPHARD ALUDRA ANKAA ANTARES ARNEB ATLAS CANOPUS CAPELLA DENEB DUBHE FURUD HADAR HAMAL HOMAM KOCHAB MARKAB MENKAR MERAK MEROPE NEKKAR NUSAKAN PHECDA PROPUS REGULUS RUKBAT SARGAS SCHEAT SCHEDAR SHAULA THUBAN VEGA'.split(' ');
export const NARROW = 'EFLST';
export const WIDE = 'GMO';
/** Narrow, middle and wide letters, in units. */
type Widths = readonly [number, number, number];
const WIDTHS: readonly Widths[] = [[3, 4, 5], [2, 3, 5], [3, 5, 6], [4, 5, 7], [2, 4, 5]];
/** The letters that can break: some of the names need them, others do not. */
const FRAGILE = [...'BCDEGHKLMNPRSTU'];

export const widthOf = (name: string, [narrow, middle, wide]: Widths) => [...name].reduce((sum, x) => sum + (NARROW.includes(x) ? narrow : WIDE.includes(x) ? wide : middle), 0);

export interface Layout014 {
  start: { x: number; y: number };
  /** Which of `CABINETS` has the open drawer. */
  mine: number;
  widths: Widths;
  /** The six names as they stand in the notebook, and the one that fits. */
  names: string[];
  word: string;
  /** The letter that is not in the case any more. */
  broken: string;
  /** The whole line, and what the words that are already set take of it. */
  total: number;
  used: number;
}

export function layout014(variant: number): Layout014 {
  if (!variant)
    return {
      start: { x: 1, y: 1 },
      mine: 4,
      widths: WIDTHS[0],
      names: ['MARKAB', 'SHAULA', 'RUKBAT', 'THUBAN', 'ANTARES', 'KOCHAB'],
      word: 'THUBAN',
      broken: 'R',
      total: 72,
      used: 49,
    };
  const rnd = variantRng(variant);
  const start = startRoom(CH014, rnd);
  const mine = Math.floor(rnd() * CABINETS.length);
  const widths = oneOf(WIDTHS, rnd);
  for (;;) {
    const word = oneOf(STARS, rnd);
    const broken = oneOf(FRAGILE, rnd);
    if (word.includes(broken)) continue;
    const gap = widthOf(word, widths);
    const fits = (name: string) => widthOf(name, widths) === gap;
    // three names need the broken letter, and one of them would fill the gap; two others do not fill it
    const lost = shuffled(STARS.filter((x) => x.includes(broken)), rnd);
    const trap = lost.find(fits);
    const other = shuffled(STARS.filter((x) => x !== word && !x.includes(broken) && !fits(x)), rnd).slice(0, 2);
    if (!trap || lost.length < 3 || other.length < 2) continue;
    const total = 60 + 2 * Math.floor(rnd() * 16);
    const names = shuffled([word, trap, ...lost.filter((x) => x !== trap).slice(0, 2), ...other], rnd);
    return { start, mine, widths, names, word, broken, total, used: total - gap };
  }
}

export function vary014(variant: number): Variation {
  const l = layout014(variant);
  const [narrow, middle, wide] = l.widths.map(String);
  const vars: Record<string, string> = { narrow, middle, wide, word: l.word, broken: l.broken, total: String(l.total), used: String(l.used), gap: String(l.total - l.used) };
  l.names.forEach((n, k) => (vars[`n${k + 1}`] = n));
  return {
    start: l.start,
    secrets: { ...CH014_SECRETS, puzzles: { ...CH014_SECRETS.puzzles, 'pz-headline': { answer: [...l.word].join() } }, reveals: { 'rv-case': { broken: l.broken } } },
    vars,
  };
}
