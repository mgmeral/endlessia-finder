import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch013');

/**
 * CHAPTER-013 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * Lamp light takes 10 to 30 seconds: plates 4 (12 s), 6 (18 s) and 2 (24 s), in this order. The cut
 * corner starts at the lower left and goes round clockwise: lower left, upper left, upper right.
 */
export const CH013_SECRETS = {
  puzzles: {
    'pz-find-cloth': { target: 'a-black-sheet' },
    'pz-make-dark': { target: 'b-window', item: 'item-cloth' },
    'pz-plates': { answer: 'off,ne,off,sw,off,nw' },
  },
  // what is on the glass: a part of the picture, and the corner (0 upper left, then clockwise) at which it stands upright
  reveals: {
    'rv-plates': {
      plates: [
        { part: 'sail', turn: 2 },
        { part: 'light', turn: 1 },
        { part: 'mast', turn: 0 },
        { part: 'leaf', turn: 3 },
        { part: 'palm', turn: 1 },
        { part: 'frame', turn: 0 },
      ],
    },
  },
  hints: {
    'pz-find-cloth': hints('cloth'),
    'pz-make-dark': hints('dark'),
    'pz-read-light': hints('light'),
    'pz-read-diary': hints('diary'),
    'pz-read-register': hints('register'),
    'pz-plates': hints('plates'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
