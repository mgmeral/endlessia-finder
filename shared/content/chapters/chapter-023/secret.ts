import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch023');

/**
 * CHAPTER-023 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The six gates in the only order that keeps the red line, the fish, the boat and the heron happy.
 */
export const CH023_SECRETS = {
  puzzles: {
    'pz-find-float': { target: 'd-frog-boots' },
    'pz-float': { target: 'b-desk', item: 'item-float' },
    'pz-pools': { answer: 'd,a,f,c,b,e' },
  },
  // the water in the pools tonight, the lowest first, and what each gate lets through
  reveals: {
    'rv-pools': {
      levels: [3, 2, 2, 4],
      gates: [
        { id: 'a', from: 5, to: 3, n: 4 },
        { id: 'b', from: 2, to: 1, n: 1 },
        { id: 'c', from: 1, to: 0, n: 3 },
        { id: 'd', from: 3, to: 2, n: 1 },
        { id: 'e', from: 4, to: 2, n: 1 },
        { id: 'f', from: 3, to: 1, n: 2 },
      ],
    },
  },
  hints: {
    'pz-find-float': hints('float'),
    'pz-float': hints('desk'),
    'pz-read-rules': hints('rules'),
    'pz-read-log': hints('log'),
    'pz-pools': hints('pools'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
