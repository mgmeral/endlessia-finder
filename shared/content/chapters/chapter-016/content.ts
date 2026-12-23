import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';
import { NARROW, NARROW_AT, WIDE, WIDE_AT } from './board';

/**
 * CHAPTER-016 — The Broken Window. A glass workshop whose furnace never went out. The sixth letter of
 * the architect: the window that had their face in the middle, and the hammer.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: one glass of the round window lies in the broken glass of the store. With all eight on the
 * table the window can be put together: the cartoon shows where the wide ones were in the first window,
 * seen from outside; the plate beside it says that inside left and right change places; the glassmaker's
 * book says which two were exchanged in the second window; the lead worker's note tells the narrow ones
 * by the wide ones beside them. The window is the door of the hidden room.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch016');

export const CH016: ChapterContent = {
  id: 'chapter-016',
  contentVersion: 1,
  title: 'ch016.title',
  intro: 'ch016.intro',
  startAreas: ['batch-room', 'furnace-hall', 'drawing-room', 'lead-room'],
  areas: areas(['light-room', 1, 0], ['batch-room', 0, 1], ['furnace-hall', 1, 1], ['drawing-room', 2, 1], ['lead-room', 1, 2]),
  items: [thing('glass')],
  clues: [note('window'), note('table'), note('cartoon'), note('mirror'), note('second'), note('lead'), note('seal', { seal: true }), note('sacks')],
  documents: [doc('cartoon'), doc('book'), doc('lead'), doc('letter')],
  records: [{ id: 'record-meridian-016', title: 'ch016.record.title', quote: 'ch016.record.quote' }],
  collectibles: [{ id: 'col-marble', title: 'ch016.col.marble' }],
  interactions: [
    // A — the sand store
    look('a-crates', 'batch-room'),
    look('a-bird-crate', 'batch-room', then('a-bird-crate', ['glass-found', 'empty'])),
    look('a-sand', 'batch-room'),
    look('a-sacks', 'batch-room', { onExamine: [clue('sacks')] }),
    look('a-recipe', 'batch-room'),
    look('a-marble', 'batch-room', { onExamine: [{ type: 'grantCollectible', id: 'col-marble' }] }),
    // B — the furnace hall
    look('b-table', 'furnace-hall', { verb: 'glass', puzzle: 'pz-window', onExamine: [clue('table')], ...then('b-table', ['glass-set', 'ready'], ['window-open', 'open']) }),
    look('b-window', 'furnace-hall', { onExamine: [clue('window')], ...then('b-window', ['window-open', 'open']) }),
    look('b-furnace', 'furnace-hall'),
    look('b-logs', 'furnace-hall'),
    look('b-bench', 'furnace-hall'),
    look('b-tunnel', 'furnace-hall'),
    look('b-seal', 'furnace-hall', { onExamine: [clue('seal')] }),
    // C — the drawing room
    look('c-cartoon', 'drawing-room', { verb: 'read', doc: 'doc-cartoon' }),
    look('c-rule', 'drawing-room', { onExamine: [clue('mirror')] }),
    look('c-shelf', 'drawing-room'),
    look('c-sketches', 'drawing-room'),
    look('c-samples', 'drawing-room'),
    // D — the lead room
    look('d-lead', 'lead-room', { verb: 'read', doc: 'doc-lead' }),
    look('d-book', 'lead-room', { verb: 'read', doc: 'doc-book' }),
    look('d-hammer', 'lead-room'),
    look('d-racks', 'lead-room'),
    look('d-oven', 'lead-room'),
    // E — the room of the coloured light
    look('e-record-case', 'light-room', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'light-room', { verb: 'read', doc: 'doc-letter' }),
    look('e-lump', 'light-room'),
    look('e-hourglass', 'light-room'),
    look('e-windows', 'light-room'),
  ],
  puzzles: [
    find('pz-find-glass', 'batch-room', { type: 'grantItem', id: 'item-glass' }, flag('glass-found')),
    use('pz-set-glass', 'furnace-hall', 'item-glass', flag('glass-set'), { type: 'reveal', id: 'rv-panes' }),
    read('pz-read-cartoon', 'drawing-room', 'c-cartoon', 'cartoon', 'cartoon'),
    read('pz-read-book', 'lead-room', 'd-book', 'book', 'second'),
    read('pz-read-lead', 'lead-room', 'd-lead', 'lead', 'lead'),
    deduce('pz-choose-places', 'pz-window', 'cartoon', 'second', 'lead'),
    {
      id: 'pz-window',
      type: 'mechanical',
      area: 'furnace-hall',
      controls: [...WIDE_AT.map((id) => ({ id, options: Object.keys(WIDE) })), ...NARROW_AT.map((id) => ({ id, options: Object.keys(NARROW) }))],
      requires: [{ type: 'flag', id: 'glass-set' }],
      onSolve: [open('light-room'), flag('window-open')],
    },
    record('light-room', 'e-record-case', 'record-meridian-016'),
  ],
};
