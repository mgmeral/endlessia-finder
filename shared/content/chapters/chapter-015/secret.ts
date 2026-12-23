import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch015');

/**
 * CHAPTER-015 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The tower is on the old plan only: platform 2. From siding 3 the tracks 23, 32 and 41 are closed, so
 * the train goes over 31, C to 22, D to 12 and G to platform 2; A, B, E, F and H stay straight.
 */
export const CH015_SECRETS = {
  puzzles: {
    'pz-find-handle': { target: 'd-handle-bucket' },
    'pz-set-handle': { target: 'b-levers', item: 'item-handle' },
    'pz-points': { answer: 'straight,straight,crossed,crossed,straight,straight,crossed,straight' },
  },
  // where the lamps of the board begin to light up once the train is called
  reveals: { 'rv-train': { siding: 3 } },
  hints: {
    'pz-find-handle': hints('handle'),
    'pz-set-handle': hints('set'),
    'pz-read-new': hints('new'),
    'pz-read-old': hints('old'),
    'pz-read-log': hints('log'),
    'pz-points': hints('points'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
