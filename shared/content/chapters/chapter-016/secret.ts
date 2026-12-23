import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch016');

/**
 * CHAPTER-016 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The cartoon, seen from outside: moon, sun, ship, tree from the upper left. Inside it is sun, moon,
 * tree, ship; in the second window moon and tree changed places. The bird is between sun and tree,
 * the key between tree and moon, the leaf between ship and sun: the fish goes to the bottom.
 */
export const CH016_SECRETS = {
  puzzles: {
    'pz-find-glass': { target: 'a-bird-crate' },
    'pz-set-glass': { target: 'b-table', item: 'item-glass' },
    'pz-window': { answer: 'sun,tree,moon,ship,bird,key,fish,leaf' },
  },
  // the glass on the table, as it lies there
  reveals: { 'rv-panes': { wide: ['ship', 'moon', 'sun', 'tree'], narrow: ['fish', 'bird', 'leaf', 'key'] } },
  hints: {
    'pz-find-glass': hints('glass'),
    'pz-set-glass': hints('set'),
    'pz-read-cartoon': hints('cartoon'),
    'pz-read-book': hints('book'),
    'pz-read-lead': hints('lead'),
    'pz-window': hints('window'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
