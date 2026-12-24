import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';

/**
 * CHAPTER-020 — The Open Door. The architect's house, where the post found the sign. The tenth letter of
 * the architect and the end of the second ten rooms: here they have a face, but no name yet.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: the first door the architect ever cut out of cardboard is a bookmark in the library. It is the
 * front door of the model of the fifty rooms. The light that comes in has to reach the twenty rooms
 * found so far: they turn, and every door must look at a door (the paper in the workshop). More than one
 * house can be made like that; the book of the neighbours tells the right one. Then a drawn door opens.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch020');

export const CH020: ChapterContent = {
  id: 'chapter-020',
  contentVersion: 1,
  title: 'ch020.title',
  intro: 'ch020.intro',
  startAreas: ['entry', 'study', 'library', 'workshop'],
  areas: areas(['long-table', 1, 0], ['entry', 0, 1], ['study', 1, 1], ['library', 2, 1], ['workshop', 1, 2]),
  items: [thing('paper-door')],
  clues: [note('model'), note('rules'), note('neighbours'), note('seal', { seal: true }), note('face')],
  documents: [doc('rules'), doc('neighbours'), { ...doc('portrait'), picture: 'long-table' }, doc('letter')],
  records: [{ id: 'record-meridian-020', title: 'ch020.record.title', quote: 'ch020.record.quote' }],
  collectibles: [{ id: 'col-pencil', title: 'ch020.col.pencil' }],
  interactions: [
    // A — the entry
    look('a-door', 'entry'),
    look('a-mirror', 'entry'),
    look('a-coats', 'entry'),
    look('a-mail', 'entry'),
    look('a-slippers', 'entry'),
    // B — the study with the model
    look('b-model', 'study', { verb: 'rooms', puzzle: 'pz-house', onExamine: [clue('model')], ...then('b-model', ['front-door', 'ready'], ['house-lit', 'open']) }),
    look('b-drawn-door', 'study', then('b-drawn-door', ['house-lit', 'open'])),
    look('b-desk', 'study'),
    look('b-plans', 'study'),
    look('b-seal', 'study', { onExamine: [clue('seal')] }),
    // C — the library
    look('c-piles', 'library'),
    look('c-door-pile', 'library', then('c-door-pile', ['door-found', 'empty'])),
    look('c-neighbours', 'library', { verb: 'read', doc: 'doc-neighbours' }),
    look('c-shelf', 'library'),
    look('c-stove', 'library'),
    look('c-chair', 'library'),
    // D — the workshop
    look('d-rules', 'workshop', { verb: 'read', doc: 'doc-rules' }),
    look('d-boxes', 'workshop'),
    look('d-bench', 'workshop'),
    look('d-people', 'workshop'),
    look('d-pencil', 'workshop', { onExamine: [{ type: 'grantCollectible', id: 'col-pencil' }] }),
    // E — the long table
    look('e-record-case', 'long-table', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'long-table', { verb: 'read', doc: 'doc-letter' }),
    look('e-portrait', 'long-table', { verb: 'read', doc: 'doc-portrait', onExamine: [clue('face')] }),
    look('e-table', 'long-table'),
    look('e-chair', 'long-table'),
  ],
  puzzles: [
    find('pz-find-door', 'library', { type: 'grantItem', id: 'item-paper-door' }, flag('door-found')),
    use('pz-front-door', 'study', 'item-paper-door', flag('front-door'), { type: 'reveal', id: 'rv-model' }),
    read('pz-read-rules', 'workshop', 'd-rules', 'rules', 'rules'),
    read('pz-read-neighbours', 'library', 'c-neighbours', 'neighbours', 'neighbours'),
    deduce('pz-plan-doors', 'pz-house', 'rules', 'neighbours'),
    {
      id: 'pz-house',
      type: 'row',
      area: 'study',
      // the doors of a room as one number, see `board.ts`
      steps: Array.from({ length: 14 }, (_, k) => String(k + 1)),
      requires: [{ type: 'flag', id: 'front-door' }],
      onSolve: [open('long-table'), flag('house-lit')],
    },
    record('long-table', 'e-record-case', 'record-meridian-020'),
  ],
};
