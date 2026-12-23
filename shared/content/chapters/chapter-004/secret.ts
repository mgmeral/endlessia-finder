import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch004');

/**
 * CHAPTER-004 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The train to Sarnıçbaşı was due at 9.30 and left 25 minutes late: the clock stopped at 9.55.
 */
export const CH004_SECRETS = {
  puzzles: {
    'pz-find-key': { target: 'c-roped-suitcase' },
    'pz-wind-clock': { target: 'a-clock', item: 'item-winding-key' },
    'pz-find-ticket': { target: 'b-book' },
    'pz-clock': { answer: '9,55' },
  },
  reveals: {},
  hints: {
    'pz-read-log': hints('log'),
    'pz-find-key': hints('key'),
    'pz-wind-clock': hints('wind'),
    'pz-find-ticket': hints('ticket'),
    'pz-read-board': hints('board'),
    'pz-clock': hints('clock'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
