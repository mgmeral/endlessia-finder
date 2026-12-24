import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';
import type { Night } from './board';

const { hints } = writer('ch024');

/** The dances and the garden of the designed game. */
const NIGHT: Night = {
  dances: [
    { hour: 3, wiggles: 4 },
    { hour: 7, wiggles: 2 },
    { hour: 2, wiggles: 3 },
    { hour: 3, wiggles: 2 },
  ],
  flowers: [
    { id: 'a', hour: 5, ring: 2 },
    { id: 'b', hour: 1, ring: 4 },
    { id: 'c', hour: 9, ring: 2 },
    { id: 'd', hour: 0, ring: 4 },
    { id: 'e', hour: 4, ring: 3 },
    { id: 'f', hour: 6, ring: 3 },
    { id: 'g', hour: 11, ring: 3 },
    { id: 'h', hour: 10, ring: 3 },
    { id: 'i', hour: 2, ring: 4 },
    { id: 'j', hour: 8, ring: 3 },
    { id: 'k', hour: 3, ring: 1 },
    { id: 'l', hour: 6, ring: 1 },
  ],
};

/**
 * CHAPTER-024 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The answer: the flowers of the bees with one, two, three and four dots.
 */
export const CH024_SECRETS = {
  puzzles: {
    'pz-find-sun': { target: 'd-awake' },
    'pz-sun': { target: 'b-table', item: 'item-sun' },
    'pz-dance': { answer: 'g,c,h,a' },
  },
  reveals: { 'rv-dances': NIGHT },
  hints: {
    'pz-find-sun': hints('sun'),
    'pz-sun': hints('table'),
    'pz-read-chart': hints('chart'),
    'pz-read-ledger': hints('ledger'),
    'pz-dance': hints('dance'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
