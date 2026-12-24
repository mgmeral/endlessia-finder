import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch027');

/**
 * CHAPTER-027 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The answer: what each of the five things casts, in the order of `PARTS`.
 */
export const CH027_SECRETS = {
  puzzles: {
    'pz-find-cap': { target: 'd-lump' },
    'pz-cap-lamp': { target: 'b-lamp', item: 'item-pin-cap' },
    'pz-shadow': { answer: 'round,trunk,wings,two,fish' },
  },
  reveals: {},
  hints: {
    'pz-find-cap': hints('cap'),
    'pz-cap-lamp': hints('lamp'),
    'pz-read-file': hints('file'),
    'pz-read-book': hints('book'),
    'pz-shadow': hints('shadow'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
