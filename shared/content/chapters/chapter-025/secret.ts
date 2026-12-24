import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';
import { MARKS, type Maze } from './board';

const { hints } = writer('ch025');

/** The maze of the designed game: the way in is two courts from the house, and still the longest way round. */
const COURTS = [2, 0, 15, 14, 11, 20, 8];
const MAZE: Maze = { odd: 1, gate: 2, marks: MARKS.map((id, k) => ({ id, court: COURTS[k] })) };

/**
 * CHAPTER-025 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The answer: how the gates A to H stand, across (`h`) or along (`v`).
 */
export const CH025_SECRETS = {
  puzzles: {
    'pz-find-shears': { target: 'd-half' },
    'pz-ivy': { target: 'b-table', item: 'item-shears' },
    'pz-maze': { answer: 'v,h,v,h,h,v,h,v' },
  },
  reveals: { 'rv-maze': MAZE },
  hints: {
    'pz-find-shears': hints('shears'),
    'pz-ivy': hints('ivy'),
    'pz-read-book': hints('book'),
    'pz-read-diary': hints('diary'),
    'pz-maze': hints('maze'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
