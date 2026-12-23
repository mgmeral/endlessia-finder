import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch017');

/**
 * CHAPTER-017 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The water wheel turns clockwise and so must the stone: that takes an odd number of gears between
 * them, the long way. By the plan 14 + C = 24, C + D = 28, D + E = 34, E + 14 = 30.
 */
export const CH017_SECRETS = {
  puzzles: {
    'pz-find-gear': { target: 'a-gear-sack' },
    'pz-set-gear': { target: 'b-gears', item: 'item-gear' },
    'pz-gears': { answer: 'off,off,10,18,16' },
  },
  // the wall, and the gears on its shelf as they lie there
  reveals: { 'rv-gears': { water: 14, stone: 14, turn: 1, gaps: [26, 32, 34, 24, 28, 34, 30], flip: false, gears: [20, 10, 16, 12, 18, 8] } },
  hints: {
    'pz-find-gear': hints('gear'),
    'pz-set-gear': hints('set'),
    'pz-read-plan': hints('plan'),
    'pz-read-book': hints('book'),
    'pz-gears': hints('wall'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
