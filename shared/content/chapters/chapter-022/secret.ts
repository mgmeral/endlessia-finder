import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch022');

/**
 * CHAPTER-022 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The two cards of each row above the band, from the bottom up; card b is from another carpet.
 */
export const CH022_SECRETS = {
  puzzles: {
    'pz-find-shuttle': { target: 'd-shuttle-vat' },
    'pz-shuttle': { target: 'b-loom', item: 'item-shuttle' },
    'pz-carpet': { answer: 'a,h,e,f,g,i,c,d' },
  },
  // the carpet as it hangs there and the cards in the box of the loom
  reveals: {
    'rv-cards': {
      rows: [25, 140, 198, 107],
      cards: [123, 220, 89, 57, 214, 206, 188, 239, 204].map((holes, k) => ({ id: 'abcdefghi'[k], holes })),
    },
  },
  hints: {
    'pz-find-shuttle': hints('shuttle'),
    'pz-shuttle': hints('loom'),
    'pz-read-rules': hints('rules'),
    'pz-read-order': hints('order'),
    'pz-carpet': hints('carpet'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
