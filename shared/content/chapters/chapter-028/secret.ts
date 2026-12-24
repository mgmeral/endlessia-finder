import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';
import type { Spoons } from './board';

const { hints } = writer('ch028');

/**
 * CHAPTER-028 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The reveal: how many spoons go into the three vessels; the panel draws them and gives no number.
 * The answer: the syrup and how many spoons of it go into the patient's bottle.
 */
export const CH028_SECRETS = {
  puzzles: {
    'pz-find-glasses': { target: 'd-chest' },
    'pz-clear-scrip': { target: 'b-scrip', item: 'item-reading-glasses' },
    'pz-syrup': { answer: 'owl,13' },
  },
  reveals: { 'rv-vessels': { caps: [16, 9, 4] as Spoons } },
  hints: {
    'pz-find-glasses': hints('glasses'),
    'pz-clear-scrip': hints('clear'),
    'pz-read-scrip': hints('scrip'),
    'pz-read-chart': hints('chart'),
    'pz-read-book': hints('book'),
    'pz-syrup': hints('syrup'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
