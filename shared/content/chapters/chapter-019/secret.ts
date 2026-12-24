import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch019');

/**
 * CHAPTER-019 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * Ship first, on the postage stamp. Tower 3 March; fish, no date, over tower and under mountain;
 * mountain says 27 February and means March; bell 2 May; flower, no date, over bell and under tree;
 * tree 19 June. The shell is not on the envelope.
 */
export const CH019_SECRETS = {
  puzzles: {
    'pz-find-ink': { target: 'a-ink-box' },
    'pz-ink-stamps': { target: 'b-table', item: 'item-ink-pad' },
    'pz-letter': { answer: 'ship,tower,fish,mountain,bell,flower,tree' },
  },
  // the envelope under the glass, and the hand stamps on the rack
  reveals: {
    'rv-envelope': {
      marks: [
        { city: 'bell', face: 1, x: 92, y: 120, date: [2, 4] },
        { city: 'flower', face: 1, x: 129, y: 104, date: null },
        { city: 'tree', face: 1, x: 167, y: 118, date: [19, 5] },
        { city: 'ship', face: 0, x: 252, y: 44, date: [14, 1] },
        { city: 'tower', face: 0, x: 48, y: 52, date: [3, 2] },
        { city: 'fish', face: 0, x: 86, y: 40, date: null },
        { city: 'mountain', face: 0, x: 124, y: 52, date: [27, 1] },
      ],
      rack: ['bell', 'mountain', 'ship', 'shell', 'tree', 'fish', 'tower', 'flower'],
    },
  },
  hints: {
    'pz-find-ink': hints('ink'),
    'pz-ink-stamps': hints('table'),
    'pz-read-guide': hints('guide'),
    'pz-read-circular': hints('circular'),
    'pz-letter': hints('letter'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
