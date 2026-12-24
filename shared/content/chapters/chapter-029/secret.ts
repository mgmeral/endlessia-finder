import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';
import type { Sky } from './board';

const { hints } = writer('ch029');

/**
 * CHAPTER-029 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The reveal: the land from above and its winds; the panel flies in them and names none of them.
 * The answer: what the balloon was over, in its order, and the hill it came down on.
 */
export const CH029_SECRETS = {
  puzzles: {
    'pz-find-patch': { target: 'd-sock' },
    'pz-mend-balloon': { target: 'b-balloon', item: 'item-duck-patch' },
    'pz-flight': { answer: 'lighthouse,mill,maze,hill' },
  },
  reveals: {
    'rv-sky': { sky: { hangar: 15, hill: 8, places: [10, 4, 26, 7, 2, 18, 16, 17], winds: ['south', 'west', 'north', 'east'], gas: 13 } as Sky },
  },
  hints: {
    'pz-find-patch': hints('patch'),
    'pz-mend-balloon': hints('mend'),
    'pz-read-log': hints('log'),
    'pz-read-winds': hints('winds'),
    'pz-flight': hints('flight'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
