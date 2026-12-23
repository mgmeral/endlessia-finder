import type { ChapterSecrets } from '../../../puzzle/model';

/**
 * CHAPTER-001 answers (05 §4.2). Once a server decides puzzles this file moves to the Worker and must
 * never reach a client. In the local prototype (DECISION-2026-12-05 VS-2) LocalAuthority imports it,
 * so it ships in the app bundle; nothing else may import it.
 */
export const CH001_SECRETS = {
  puzzles: {
    'pz-archive-lock': { answer: '2714' },
    'pz-find-lens': { target: 'b-telescope-tube' },
    'pz-reveal-inscription': { target: 'd-faint-marks', item: 'item-brass-lens' },
  },
  reveals: { 'rv-inscription': { symbols: ['crescent', 'eye', 'key', 'star'] } },
  hints: {
    'pz-find-lens': ['ch001.hint.lens.1', 'ch001.hint.lens.2', 'ch001.hint.lens.3'],
    'pz-read-journal': ['ch001.hint.journal.1', 'ch001.hint.journal.2', 'ch001.hint.journal.3'],
    'pz-reveal-inscription': ['ch001.hint.reveal.1', 'ch001.hint.reveal.2', 'ch001.hint.reveal.3'],
    'pz-archive-lock': ['ch001.hint.lock.1', 'ch001.hint.lock.2', 'ch001.hint.lock.3'],
    'pz-collect-record': ['ch001.hint.record.1', 'ch001.hint.record.2', 'ch001.hint.record.3'],
  },
} satisfies ChapterSecrets;
