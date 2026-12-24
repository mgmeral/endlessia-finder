import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';
import type { Moods } from './board';

/**
 * CHAPTER-030 – solutions, hidden targets, reveal data and hints of variant 0.
 *
 * Nobody but the reel meddles with the mirror. So whoever decides about the reel knows about the mirror,
 * from there about the snail, then about the duck, and so on once round the board.
 */

const { hints } = writer('ch030');

const MOODS: Moods = { lit: [0, 2, 6], pokes: [[2, 5], [0], [8], [7], [6], [4, 8], [2, 3], [1, 0], [7]] };

export const CH030_SECRETS = {
  puzzles: {
    'pz-find-nut': { target: 'd-lamp' },
    'pz-fix-flap': { target: 'b-board', item: 'item-wing-nut' },
    'pz-lamps': { answer: 'reel,carpet,snail,duck,balloon' },
  },
  reveals: { 'rv-moods': { moods: MOODS } },
  hints: {
    'pz-find-nut': hints('nut'),
    'pz-fix-flap': hints('flap'),
    'pz-read-master': hints('master'),
    'pz-read-apprentice': hints('apprentice'),
    'pz-lamps': hints('lamps'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
