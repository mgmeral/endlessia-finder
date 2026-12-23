import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch011');

/**
 * CHAPTER-011 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The Observatory calls the doctor (27), the Station the watchmaker (44: changed places with the
 * baker), the Theatre the baker (58), the Lighthouse the harbour (31), and the Greenhouse, whose
 * entry is stained, the pharmacy (63), the only one left that is awake.
 */
export const CH011_SECRETS = {
  puzzles: {
    'pz-find-cord': { target: 'c-cord-basket' },
    'pz-hang-cord': { target: 'b-board', item: 'item-cord' },
    'pz-cords': { answer: '27,44,58,31,63' },
  },
  reveals: {},
  hints: {
    'pz-find-cord': hints('cord'),
    'pz-hang-cord': hints('hang'),
    'pz-read-log': hints('log'),
    'pz-read-directory': hints('directory'),
    'pz-read-faults': hints('faults'),
    'pz-cords': hints('cords'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
