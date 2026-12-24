import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';
import type { Mine } from './board';

const { hints } = writer('ch026');

/** The mine of the designed game: eight turns, and other ways of eight turns that miss a room or wake the bats. */
const MINE: Mine = { lamp: 1, end: 4, mirrors: [0, 1, 3, 5, 6, 8, 9, 16, 18, 20, 23], rooms: [14, 11, 24, 7] };

/**
 * CHAPTER-026 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The answer: the mirrors the light meets, in order.
 */
export const CH026_SECRETS = {
  puzzles: {
    'pz-find-oil': { target: 'd-boot' },
    'pz-light-lamp': { target: 'b-lamp', item: 'item-oil-can' },
    'pz-mirrors': { answer: 'b,a,d,e,h,i,f,g' },
  },
  reveals: { 'rv-mine': MINE },
  hints: {
    'pz-find-oil': hints('oil'),
    'pz-light-lamp': hints('lamp'),
    'pz-read-book': hints('book'),
    'pz-read-diary': hints('diary'),
    'pz-mirrors': hints('mirrors'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
