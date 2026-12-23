import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch007');

/**
 * CHAPTER-007 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * In the order of the stands: before the glass, by the pool, in the middle, under the arch, at the
 * foot of the wall.
 */
export const CH007_SECRETS = {
  puzzles: {
    'pz-find-handle': { target: 'b-handle-pot' },
    'pz-open-press': { target: 'c-press', item: 'item-press-handle' },
    'pz-garden': { answer: 'blue-eye,glass-grass,star-vine,lantern,quiet-fern' },
  },
  reveals: {},
  hints: {
    'pz-read-gardener': hints('gardener'),
    'pz-find-handle': hints('handle'),
    'pz-open-press': hints('press'),
    'pz-read-sheet': hints('sheet'),
    'pz-read-water': hints('water'),
    'pz-read-seeds': hints('seeds'),
    'pz-read-plan': hints('plan'),
    'pz-garden': hints('garden'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
