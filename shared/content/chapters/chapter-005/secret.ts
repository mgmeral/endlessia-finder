import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch005');

/**
 * CHAPTER-005 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * From left to right: the Fox, whose string is short, the King beside it, the Moon in the middle,
 * the Fisher, and the Bird at the end of the stage.
 */
export const CH005_SECRETS = {
  puzzles: {
    'pz-find-puppet': { target: 'c-string-box' },
    'pz-hang-puppet': { target: 'b-rack', item: 'item-lost-puppet' },
    'pz-stage': { answer: 'fox,king,moon,fisher,bird' },
  },
  reveals: {},
  hints: {
    'pz-read-manager': hints('manager'),
    'pz-find-puppet': hints('puppet'),
    'pz-hang-puppet': hints('hang'),
    'pz-read-play': hints('play'),
    'pz-stage': hints('stage'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
