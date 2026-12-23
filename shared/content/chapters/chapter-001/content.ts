import type { ChapterContent, Effect, Interaction } from '../../../puzzle/model';

/**
 * CHAPTER-001 — The Silent Observatory (05). Public content: everything here may be shown to the
 * player. The answers live in `secret.ts`.
 */

const clue = (id: string): Effect => ({ type: 'grantClue', id });
const look = (iid: string, area: string, extra: Partial<Interaction> = {}): Interaction => ({
  iid,
  area,
  title: `ch001.${iid}.title`,
  text: `ch001.${iid}.text`,
  ...extra,
});

export const CH001: ChapterContent = {
  id: 'chapter-001',
  contentVersion: 1,
  title: 'ch001.title',
  intro: 'ch001.intro',
  startAreas: ['entrance-hall', 'workshop', 'library', 'observation-room'],
  areas: [
    { id: 'archive', cell: { x: 1, y: 0 }, title: 'ch001.area.archive' },
    { id: 'entrance-hall', cell: { x: 1, y: 1 }, title: 'ch001.area.entrance-hall' },
    { id: 'workshop', cell: { x: 2, y: 1 }, title: 'ch001.area.workshop' },
    { id: 'library', cell: { x: 1, y: 2 }, title: 'ch001.area.library' },
    { id: 'observation-room', cell: { x: 2, y: 2 }, title: 'ch001.area.observation-room' },
  ],
  items: [{ id: 'item-brass-lens', title: 'ch001.item.lens.title', text: 'ch001.item.lens.text' }],
  clues: [
    { id: 'clue-archive-needs-code', kind: 'note', text: 'ch001.clue.needs-code' },
    { id: 'clue-seal', kind: 'symbol', text: 'ch001.clue.seal', show: { seal: true } },
    { id: 'clue-symbol-table', kind: 'note', text: 'ch001.clue.symbol-table' },
    { id: 'clue-symbol-names', kind: 'symbol', text: 'ch001.clue.symbol-names', show: { glyphs: ['crescent', 'eye', 'key', 'star'] } },
    { id: 'clue-inscription-order', kind: 'symbol', text: 'ch001.clue.inscription', show: { reveal: 'rv-inscription' } },
    { id: 'clue-telescope-empty', kind: 'note', text: 'ch001.clue.telescope-empty' },
  ],
  documents: [
    { id: 'doc-visitor-book', title: 'ch001.doc.visitor.title', body: 'ch001.doc.visitor.body' },
    {
      id: 'doc-astronomy-journal',
      title: 'ch001.doc.journal.title',
      body: 'ch001.doc.journal.body',
      // the body's "Crescent is two…" as a table with the pictures, so the wall's symbols can be matched
      table: [
        { symbol: 'crescent', value: '2' },
        { symbol: 'eye', value: '7' },
        { symbol: 'key', value: '1' },
        { symbol: 'star', value: '4' },
      ],
    },
    { id: 'doc-founders', title: 'ch001.doc.founders.title', body: 'ch001.doc.founders.body' },
    { id: 'doc-archive-note', title: 'ch001.doc.archive.title', body: 'ch001.doc.archive.body' },
  ],
  records: [{ id: 'record-meridian-001', title: 'ch001.record.title', quote: 'ch001.record.quote' }],
  collectibles: [{ id: 'col-postcard-observatory', title: 'ch001.col.postcard' }],
  interactions: [
    // A — entrance hall
    look('a-archive-door', 'entrance-hall', { onExamine: [clue('clue-archive-needs-code')], after: [{ flag: 'archive-open', text: 'ch001.a-archive-door.open' }] }),
    look('a-keypad', 'entrance-hall', { verb: 'keypad', puzzle: 'pz-archive-lock', onExamine: [clue('clue-archive-needs-code')], after: [{ flag: 'archive-open', text: 'ch001.a-keypad.open' }] }),
    look('a-meridian-seal', 'entrance-hall', { onExamine: [clue('clue-seal')] }),
    look('a-plaque', 'entrance-hall'),
    look('a-visitor-book', 'entrance-hall', { verb: 'read', doc: 'doc-visitor-book' }),
    look('a-coat-rack', 'entrance-hall'),
    look('a-bench', 'entrance-hall', { onExamine: [{ type: 'grantCollectible', id: 'col-postcard-observatory' }] }),
    // B — workshop
    look('b-telescope', 'workshop', { onExamine: [clue('clue-telescope-empty')], useText: { 'item-brass-lens': 'ch001.b-telescope.use' } }),
    look('b-workbench', 'workshop'),
    look('b-tube-1', 'workshop'),
    look('b-tube-2', 'workshop'),
    look('b-roll', 'workshop'),
    look('b-telescope-tube', 'workshop', { after: [{ flag: 'tube-opened', text: 'ch001.b-telescope-tube.open' }] }),
    look('b-pegboard', 'workshop'),
    look('b-globe', 'workshop'),
    look('b-cabinet', 'workshop'),
    // C — library
    look('c-shelves', 'library'),
    look('c-reading-table', 'library'),
    look('c-astronomy-journal', 'library', { verb: 'read', doc: 'doc-astronomy-journal' }),
    look('c-symbol-chart', 'library', { onExamine: [clue('clue-symbol-names')] }),
    look('c-founders-book', 'library', { verb: 'read', doc: 'doc-founders' }),
    look('c-ladder', 'library'),
    look('c-armchair', 'library'),
    // D — observation room
    look('d-main-telescope', 'observation-room', { useText: { 'item-brass-lens': 'ch001.d-main-telescope.use' } }),
    look('d-star-chart', 'observation-room'),
    look('d-astro-drawing', 'observation-room'),
    look('d-faint-marks', 'observation-room', {
      after: [{ flag: 'inscription-revealed', title: 'ch001.d-inscription.title', text: 'ch001.d-inscription.text' }],
    }),
    // E — archive
    look('e-shelves', 'archive'),
    look('e-boxes', 'archive'),
    look('e-record-case', 'archive', { verb: 'take', after: [{ flag: 'record-taken', text: 'ch001.e-record-case.empty' }] }),
    look('e-desk-note', 'archive', { verb: 'read', doc: 'doc-archive-note' }),
  ],
  puzzles: [
    {
      id: 'pz-find-lens',
      type: 'hidden-object',
      area: 'workshop',
      requires: [{ type: 'area', id: 'workshop' }],
      onSolve: [{ type: 'grantItem', id: 'item-brass-lens' }, { type: 'setFlag', id: 'tube-opened' }],
    },
    {
      id: 'pz-read-journal',
      type: 'document',
      area: 'library',
      target: 'c-astronomy-journal',
      requires: [{ type: 'area', id: 'library' }],
      onSolve: [clue('clue-symbol-table'), { type: 'grantDocument', id: 'doc-astronomy-journal' }],
    },
    {
      id: 'pz-reveal-inscription',
      type: 'environmental-reveal',
      area: 'observation-room',
      requires: [{ type: 'item', id: 'item-brass-lens' }, { type: 'area', id: 'observation-room' }],
      onSolve: [
        clue('clue-inscription-order'),
        { type: 'setFlag', id: 'inscription-revealed' },
        { type: 'reveal', id: 'rv-inscription' },
        { type: 'consumeItem', id: 'item-brass-lens' },
      ],
    },
    {
      id: 'pz-decode-symbols',
      type: 'symbol-cipher',
      completesWith: 'pz-archive-lock',
      requires: [{ type: 'clue', id: 'clue-symbol-table' }, { type: 'clue', id: 'clue-inscription-order' }],
      onSolve: [],
    },
    {
      id: 'pz-archive-lock',
      type: 'numeric-lock',
      area: 'entrance-hall',
      digits: 4,
      // none: the code may be tried at any time, it just cannot be known without the clues (05 §4.2)
      requires: [],
      onSolve: [{ type: 'unlockArea', id: 'archive' }, { type: 'setFlag', id: 'archive-open' }],
    },
    {
      id: 'pz-collect-record',
      type: 'document',
      area: 'archive',
      target: 'e-record-case',
      requires: [{ type: 'area', id: 'archive' }],
      onSolve: [{ type: 'grantRecord', id: 'record-meridian-001' }, { type: 'setFlag', id: 'record-taken' }, { type: 'completeChapter' }],
    },
  ],
};
