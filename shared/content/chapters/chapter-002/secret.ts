import type { ChapterSecrets } from '../../../puzzle/model';

/**
 * CHAPTER-002 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The card is written mirrored (6381); the vault takes it read the right way round (1836).
 */
export const CH002_SECRETS = {
  puzzles: {
    'pz-vault-lock': { answer: '1836' },
    'pz-find-key': { target: 'd-ev-box' },
    'pz-open-drawer': { target: 'b-red-drawer', item: 'item-drawer-key' },
  },
  reveals: { 'rv-card': { code: '6381' } },
  hints: {
    'pz-find-key': ['ch002.hint.key.1', 'ch002.hint.key.2', 'ch002.hint.key.3'],
    'pz-read-ledger': ['ch002.hint.ledger.1', 'ch002.hint.ledger.2', 'ch002.hint.ledger.3'],
    'pz-open-drawer': ['ch002.hint.drawer.1', 'ch002.hint.drawer.2', 'ch002.hint.drawer.3'],
    'pz-vault-lock': ['ch002.hint.lock.1', 'ch002.hint.lock.2', 'ch002.hint.lock.3'],
    'pz-collect-record': ['ch002.hint.record.1', 'ch002.hint.record.2', 'ch002.hint.record.3'],
  },
} satisfies ChapterSecrets;
