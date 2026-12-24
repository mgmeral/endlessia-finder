import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch021');

/**
 * CHAPTER-021 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The film: the lamp goes on; the cat comes and goes; the moon hides and comes out; the door shuts and
 * opens; the one at the lamp leaves. Piece b is a second take of the cat coming.
 */
export const CH021_SECRETS = {
  puzzles: {
    'pz-find-crank': { target: 'a-crank-seat' },
    'pz-crank': { target: 'b-projector', item: 'item-crank' },
    'pz-film': { answer: 'f,h,c,a,i,e,g,d' },
  },
  // the pieces beside the projector
  reveals: {
    'rv-film': {
      pieces: [
        { id: 'a', from: 23, to: 7, second: false },
        { id: 'b', from: 23, to: 31, second: true },
        { id: 'c', from: 31, to: 23, second: false },
        { id: 'd', from: 23, to: 21, second: false },
        { id: 'e', from: 23, to: 22, second: false },
        { id: 'f', from: 19, to: 23, second: false },
        { id: 'g', from: 22, to: 23, second: false },
        { id: 'h', from: 23, to: 31, second: false },
        { id: 'i', from: 7, to: 23, second: false },
      ],
    },
  },
  hints: {
    'pz-find-crank': hints('crank'),
    'pz-crank': hints('projector'),
    'pz-read-rules': hints('rules'),
    'pz-read-notes': hints('notes'),
    'pz-film': hints('film'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
