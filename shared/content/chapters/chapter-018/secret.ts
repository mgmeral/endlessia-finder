import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch018');

/**
 * CHAPTER-018 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * Fish, star, bell: up the right-hand street to the wall, left over the fish, down over the star,
 * round the corner to the bell and out. Twelve holes, twelve pegs.
 */
export const CH018_SECRETS = {
  puzzles: {
    'pz-find-key': { target: 'a-key-bear' },
    'pz-set-key': { target: 'b-town', item: 'item-duck-key' },
    'pz-duck': { answer: 'go,go,go,left,go,left,go,right,go,right,go,go' },
  },
  // the town as it stands on its table, and the holes of the drum
  reveals: { 'rv-town': { plan: ['.#....', '#....#', '##...#', '.....#', '....##'], stones: { fish: 3, star: 9, bell: 2, leaf: 15, flower: 19 }, start: 22, face: 0, gate: 2, holes: 12 } },
  hints: {
    'pz-find-key': hints('key'),
    'pz-set-key': hints('set'),
    'pz-read-song': hints('song'),
    'pz-read-repairs': hints('book'),
    'pz-duck': hints('town'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
