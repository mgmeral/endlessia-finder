import type { ChapterSecrets } from '../../../puzzle/model';
import { writer } from '../write';
import { callOf } from './content';

const { hints } = writer('ch006');

/**
 * CHAPTER-006 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The ship from the Stone Jetty with salt is the Seafire, her call N U R.
 */
export const CH006_SECRETS = {
  puzzles: {
    'pz-find-bulb': { target: 'd-bulb-crate' },
    'pz-fit-bulb': { target: 'b-lamp', item: 'item-lamp-bulb' },
    'pz-signal': { answer: callOf('NUR') },
  },
  reveals: {},
  hints: {
    'pz-read-log': hints('log'),
    'pz-find-bulb': hints('bulb'),
    'pz-fit-bulb': hints('fit'),
    'pz-read-register': hints('register'),
    'pz-read-chart': hints('chart'),
    'pz-read-rule': hints('rule'),
    'pz-signal': hints('signal'),
    'pz-collect-record': hints('record'),
  },
} satisfies ChapterSecrets;
