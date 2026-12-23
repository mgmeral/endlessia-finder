import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch009');

/**
 * CHAPTER-009 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * East is up: from the theatre (A5) three squares east, which is up, and four south, which is right.
 */
export const CH009_SECRETS = {
  puzzles: {
    'pz-find-knife': { target: 'b-moon' },
    'pz-bare-rose': { target: 'a-map', item: 'item-map-knife' },
    'pz-pin': { answer: 'E,2' },
  },
  reveals: {
    'rv-map': { marks: { observatory: 'E1', archive: 'B2', cistern: 'G3', station: 'D4', theatre: 'A5', lighthouse: 'H6', greenhouse: 'C7', cableway: 'F8' } },
    'rv-rose': { top: 'east' },
  },
  hints: {
    'pz-read-journal': hints('journal'),
    'pz-read-index': hints('index'),
    'pz-read-route': hints('route'),
    'pz-read-scale': hints('scale'),
    'pz-find-knife': hints('knife'),
    'pz-bare-rose': hints('rose'),
    'pz-pin': hints('pin'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
