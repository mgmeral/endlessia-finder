import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch008');

/**
 * CHAPTER-008 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The cabin (120) and the three crates that are in it (30 + 20 + 40); the lenses stayed behind.
 */
export const CH008_SECRETS = {
  puzzles: {
    'pz-find-scraper': { target: 'd-tools' },
    'pz-clear-plate': { target: 'c-plate', item: 'item-ice-scraper' },
    'pz-find-disc': { target: 'c-disc-heap' },
    'pz-hang-disc': { target: 'b-rack', item: 'item-iron-disc' },
    'pz-lift': { answer: '210' },
  },
  reveals: {},
  hints: {
    'pz-read-log': hints('log'),
    'pz-read-bill': hints('bill'),
    'pz-read-rule': hints('rule'),
    'pz-find-scraper': hints('scraper'),
    'pz-clear-plate': hints('ice'),
    'pz-read-plate': hints('plate'),
    'pz-find-disc': hints('disc'),
    'pz-hang-disc': hints('hook'),
    'pz-lift': hints('lift'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
