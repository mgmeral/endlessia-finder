import type { ChapterContent, Effect, Interaction } from '../../../puzzle/model';

/**
 * CHAPTER-002 — The Archive Below. Under the observatory E.V. kept the second record in an archive
 * that locks the way an archive speaks: by its catalogue. The vault code is the catalogue number of
 * the folder that went missing in 1987 (Chapter 1's archive), written the Society's way, mirrored.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: the key in E.V.'s own box (stacks) opens the red drawer (catalogue room), which holds the
 * folder's card; the archivist's ledger (reading room) says how to read it; the code opens the vault.
 */

const clue = (id: string): Effect => ({ type: 'grantClue', id });
const look = (iid: string, area: string, extra: Partial<Interaction> = {}): Interaction => ({
  iid,
  area,
  title: `ch002.${iid}.title`,
  text: `ch002.${iid}.text`,
  ...extra,
});

export const CH002: ChapterContent = {
  id: 'chapter-002',
  contentVersion: 1,
  title: 'ch002.title',
  intro: 'ch002.intro',
  startAreas: ['stair-landing', 'catalogue-room', 'reading-room', 'stacks'],
  areas: [
    { id: 'vault', cell: { x: 1, y: 0 }, title: 'ch002.area.vault' },
    { id: 'stair-landing', cell: { x: 1, y: 1 }, title: 'ch002.area.stair-landing' },
    { id: 'catalogue-room', cell: { x: 2, y: 1 }, title: 'ch002.area.catalogue-room' },
    { id: 'reading-room', cell: { x: 1, y: 2 }, title: 'ch002.area.reading-room' },
    { id: 'stacks', cell: { x: 2, y: 2 }, title: 'ch002.area.stacks' },
  ],
  items: [{ id: 'item-drawer-key', title: 'ch002.item.key.title', text: 'ch002.item.key.text' }],
  clues: [
    { id: 'clue-vault-needs-code', kind: 'note', text: 'ch002.clue.needs-code' },
    { id: 'clue-seal', kind: 'symbol', text: 'ch002.clue.seal', show: { seal: true } },
    { id: 'clue-missing-folder', kind: 'note', text: 'ch002.clue.missing-folder' },
    { id: 'clue-drawer-locked', kind: 'note', text: 'ch002.clue.drawer-locked' },
    { id: 'clue-read-mirrored', kind: 'note', text: 'ch002.clue.read-mirrored' },
    { id: 'clue-catalogue-card', kind: 'note', text: 'ch002.clue.card', show: { reveal: 'rv-card' } },
  ],
  documents: [
    { id: 'doc-rules', title: 'ch002.doc.rules.title', body: 'ch002.doc.rules.body' },
    { id: 'doc-ledger', title: 'ch002.doc.ledger.title', body: 'ch002.doc.ledger.body' },
    { id: 'doc-vault-note', title: 'ch002.doc.vault.title', body: 'ch002.doc.vault.body' },
  ],
  records: [{ id: 'record-meridian-002', title: 'ch002.record.title', quote: 'ch002.record.quote' }],
  collectibles: [{ id: 'col-reader-card', title: 'ch002.col.reader-card' }],
  interactions: [
    // A — stair landing
    look('a-vault-door', 'stair-landing', { onExamine: [clue('clue-vault-needs-code')], after: [{ flag: 'vault-open', text: 'ch002.a-vault-door.open' }] }),
    look('a-dial', 'stair-landing', { verb: 'keypad', puzzle: 'pz-vault-lock', onExamine: [clue('clue-vault-needs-code')], after: [{ flag: 'vault-open', text: 'ch002.a-dial.open' }] }),
    look('a-seal', 'stair-landing', { onExamine: [clue('clue-seal')] }),
    look('a-stairs', 'stair-landing'),
    look('a-plaque', 'stair-landing'),
    look('a-crates', 'stair-landing'),
    // B — catalogue room
    look('b-catalogue', 'catalogue-room'),
    look('b-red-drawer', 'catalogue-room', {
      onExamine: [clue('clue-drawer-locked')],
      after: [{ flag: 'drawer-open', title: 'ch002.b-card.title', text: 'ch002.b-card.text' }],
    }),
    look('b-desk', 'catalogue-room', { onExamine: [{ type: 'grantCollectible', id: 'col-reader-card' }] }),
    look('b-typewriter', 'catalogue-room'),
    look('b-rules', 'catalogue-room', { verb: 'read', doc: 'doc-rules' }),
    // C — reading room
    look('c-reading-table', 'reading-room'),
    look('c-ledger', 'reading-room', { verb: 'read', doc: 'doc-ledger' }),
    look('c-shelves', 'reading-room'),
    look('c-armchair', 'reading-room'),
    look('c-map', 'reading-room'),
    // D — stacks
    look('d-shelves', 'stacks', { onExamine: [clue('clue-missing-folder')] }),
    look('d-boxes', 'stacks'),
    look('d-ev-box', 'stacks', { after: [{ flag: 'box-opened', text: 'ch002.d-ev-box.open' }] }),
    look('d-ladder', 'stacks'),
    // E — vault
    look('e-deposit', 'vault'),
    look('e-record-case', 'vault', { verb: 'take', after: [{ flag: 'record-taken', text: 'ch002.e-record-case.empty' }] }),
    look('e-desk-note', 'vault', { verb: 'read', doc: 'doc-vault-note' }),
  ],
  puzzles: [
    {
      id: 'pz-find-key',
      type: 'hidden-object',
      area: 'stacks',
      requires: [{ type: 'area', id: 'stacks' }],
      onSolve: [{ type: 'grantItem', id: 'item-drawer-key' }, { type: 'setFlag', id: 'box-opened' }],
    },
    {
      id: 'pz-read-ledger',
      type: 'document',
      area: 'reading-room',
      target: 'c-ledger',
      requires: [{ type: 'area', id: 'reading-room' }],
      onSolve: [clue('clue-read-mirrored'), { type: 'grantDocument', id: 'doc-ledger' }],
    },
    {
      id: 'pz-open-drawer',
      type: 'environmental-reveal',
      area: 'catalogue-room',
      requires: [{ type: 'item', id: 'item-drawer-key' }, { type: 'area', id: 'catalogue-room' }],
      onSolve: [
        clue('clue-catalogue-card'),
        { type: 'setFlag', id: 'drawer-open' },
        { type: 'reveal', id: 'rv-card' },
        { type: 'consumeItem', id: 'item-drawer-key' },
      ],
    },
    {
      id: 'pz-read-card',
      type: 'symbol-cipher',
      completesWith: 'pz-vault-lock',
      requires: [{ type: 'clue', id: 'clue-catalogue-card' }, { type: 'clue', id: 'clue-read-mirrored' }],
      onSolve: [],
    },
    {
      id: 'pz-vault-lock',
      type: 'numeric-lock',
      area: 'stair-landing',
      digits: 4,
      // as in Chapter 1: the code may be tried at any time, it just cannot be known without the clues
      requires: [],
      onSolve: [{ type: 'unlockArea', id: 'vault' }, { type: 'setFlag', id: 'vault-open' }],
    },
    {
      id: 'pz-collect-record',
      type: 'document',
      area: 'vault',
      target: 'e-record-case',
      requires: [{ type: 'area', id: 'vault' }],
      onSolve: [{ type: 'grantRecord', id: 'record-meridian-002' }, { type: 'setFlag', id: 'record-taken' }, { type: 'completeChapter' }],
    },
  ],
};
