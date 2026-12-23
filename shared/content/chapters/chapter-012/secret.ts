import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';

const { hints } = writer('ch012');

/**
 * CHAPTER-012 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * From the lightest to the heaviest: Bread (300) once, the number the rust took (10 - 2 - 3 - 4);
 * Wedding (690 - 230 = 460) three times; Fire (640) four times; Storm (860) twice.
 */
export const CH012_SECRETS = {
  puzzles: {
    'pz-find-clapper': { target: 'd-sand-box' },
    'pz-hang-clapper': { target: 'c-mute-bell', item: 'item-clapper' },
    'pz-bells': { answer: 'bread,wedding,wedding,wedding,fire,fire,fire,fire,storm,storm' },
  },
  reveals: {},
  hints: {
    'pz-find-clapper': hints('clapper'),
    'pz-hang-clapper': hints('hang'),
    'pz-read-calls': hints('calls'),
    'pz-read-book': hints('book'),
    'pz-read-casting': hints('casting'),
    'pz-bells': hints('bells'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
