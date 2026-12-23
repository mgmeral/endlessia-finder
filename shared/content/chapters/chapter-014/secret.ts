import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch014');

/**
 * CHAPTER-014 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The R is broken, so MARKAB, RUKBAT and ANTARES are out. The gap is 72 - 49 = 23 units: SHAULA takes
 * 22, KOCHAB 25, THUBAN 3 + 4 + 4 + 4 + 4 + 4 = 23.
 */
export const CH014_SECRETS = {
  puzzles: {
    'pz-find-stick': { target: 'a-open-drawer' },
    'pz-set-stick': { target: 'b-press', item: 'item-stick' },
    'pz-headline': { answer: 'T,H,U,B,A,N' },
  },
  // the compartment of the case that is empty
  reveals: { 'rv-case': { broken: 'R' } },
  hints: {
    'pz-find-stick': hints('stick'),
    'pz-set-stick': hints('set'),
    'pz-read-widths': hints('widths'),
    'pz-read-notebook': hints('notebook'),
    'pz-read-log': hints('log'),
    'pz-headline': hints('headline'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
