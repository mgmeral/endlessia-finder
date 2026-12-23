import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch010');

/**
 * CHAPTER-010 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The frames read 1958, 1911, 1987, 1934. Handovers at 8.20, 9.10, 10.00, 10.50: the next is 11.40.
 * The words in the order of the keepers: the lantern, the bowl, the weight, the card.
 */
export const CH010_SECRETS = {
  puzzles: {
    'pz-frames': { answer: 'botanist,astronomer,cartographer,puppeteer' },
    'pz-clock': { answer: '11,40' },
    'pz-find-mirror': { target: 'c-books' },
    'pz-set-mirror': { target: 'a-stand', item: 'item-nine-mirror' },
    'pz-center-door': { answer: '6382' },
  },
  reveals: {},
  hints: {
    'pz-read-roll': hints('roll'),
    'pz-frames': hints('frames'),
    'pz-read-clocks': hints('clocks'),
    'pz-clock': hints('clock'),
    'pz-read-note': hints('note'),
    'pz-find-mirror': hints('mirror'),
    'pz-set-mirror': hints('stand'),
    'pz-read-words': hints('words'),
    'pz-center-door': hints('door'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
