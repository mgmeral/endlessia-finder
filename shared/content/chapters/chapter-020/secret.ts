import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch020');

/**
 * CHAPTER-020 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The plan can be finished in three ways. No door between the telephone exchange and the bell tower,
 * and one between the mill and the toy shop: this one is left.
 */
export const CH020_SECRETS = {
  puzzles: {
    'pz-find-door': { target: 'c-door-pile' },
    'pz-front-door': { target: 'b-model', item: 'item-paper-door' },
    'pz-house': { answer: '2,14,10,14,8,6,11,8,7,8,5,6,14,11,8,1,1,3,14,8' },
  },
  // the model, as it stands when the light comes in
  reveals: {
    'rv-model': {
      rooms: ['cabin', 'compass', 'light', 'drop', 'book', 'leaf', 'camera', 'phone', 'bell', 'puppet', 'clock', 'train', 'wheel', 'duck', 'window', 'moon', 'house', 'news', 'star', 'letter'],
      doors: [8, 14, 10, 13, 4, 3, 14, 4, 11, 1, 10, 6, 7, 13, 8, 4, 1, 6, 14, 2],
      front: { at: 18, side: 2 },
    },
  },
  hints: {
    'pz-find-door': hints('piles'),
    'pz-front-door': hints('model'),
    'pz-read-rules': hints('rules'),
    'pz-read-neighbours': hints('neighbours'),
    'pz-house': hints('house'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
