import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';

/**
 * CHAPTER-022 — Half a Carpet. A weaver's workshop; the end of its carpet hung out from under the cloth
 * of the model. The architect ordered it, the old master wove one half. Someone still weaves here at night.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: a small boat swims in one of the dye vats, and it is no boat: the shuttle of the loom. With it
 * the box of cards opens. Two cards on top of each other weave a row, a dark knot where both have a
 * hole (the chart); the order book says how the upper half follows from the lower one. One set of
 * pairs weaves it, with one card left over. When the carpet is done, the curtain opens.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch022');

export const CH022: ChapterContent = {
  id: 'chapter-022',
  contentVersion: 1,
  title: 'ch022.title',
  intro: 'ch022.intro',
  startAreas: ['yarn-room', 'loom-hall', 'card-room', 'dye-house'],
  areas: areas(['night-room', 1, 0], ['yarn-room', 0, 1], ['loom-hall', 1, 1], ['card-room', 2, 1], ['dye-house', 1, 2]),
  items: [thing('shuttle')],
  clues: [note('loom'), note('rules'), note('order'), note('seal', { seal: true }), note('books'), note('wax'), note('knots')],
  documents: [doc('rules'), doc('order'), doc('letter')],
  records: [{ id: 'record-meridian-022', title: 'ch022.record.title', quote: 'ch022.record.quote' }],
  collectibles: [{ id: 'col-bead', title: 'ch022.col.bead' }],
  interactions: [
    // A — the yarn room
    look('a-order', 'yarn-room', { verb: 'read', doc: 'doc-order' }),
    look('a-shelf', 'yarn-room'),
    look('a-wheel', 'yarn-room'),
    look('a-sheep', 'yarn-room'),
    look('a-basket', 'yarn-room'),
    // B — the hall with the loom
    look('b-loom', 'loom-hall', { verb: 'cards', puzzle: 'pz-carpet', onExamine: [clue('loom')], ...then('b-loom', ['threaded', 'ready'], ['carpet-done', 'open']) }),
    look('b-curtain', 'loom-hall', then('b-curtain', ['carpet-done', 'open'])),
    look('b-books', 'loom-hall', { onExamine: [clue('books')] }),
    look('b-samples', 'loom-hall'),
    look('b-shears', 'loom-hall'),
    look('b-seal', 'loom-hall', { onExamine: [clue('seal')] }),
    // C — the card room
    look('c-rules', 'card-room', { verb: 'read', doc: 'doc-rules' }),
    look('c-punch', 'card-room'),
    look('c-chain', 'card-room'),
    look('c-dots', 'card-room'),
    look('c-bead', 'card-room', { onExamine: [{ type: 'grantCollectible', id: 'col-bead' }] }),
    // D — the dye house
    look('d-vats', 'dye-house'),
    look('d-shuttle-vat', 'dye-house', then('d-shuttle-vat', ['shuttle-found', 'empty'])),
    look('d-recipes', 'dye-house'),
    look('d-line', 'dye-house'),
    look('d-gloves', 'dye-house', { onExamine: [clue('wax')] }),
    // E — the room of the night weaver
    look('e-record-case', 'night-room', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'night-room', { verb: 'read', doc: 'doc-letter' }),
    look('e-night-loom', 'night-room', { onExamine: [clue('knots')] }),
    look('e-rolls', 'night-room'),
    look('e-lamp', 'night-room'),
    look('e-window', 'night-room'),
  ],
  puzzles: [
    find('pz-find-shuttle', 'dye-house', { type: 'grantItem', id: 'item-shuttle' }, flag('shuttle-found')),
    use('pz-shuttle', 'loom-hall', 'item-shuttle', flag('threaded'), { type: 'reveal', id: 'rv-cards' }),
    read('pz-read-rules', 'card-room', 'c-rules', 'rules', 'rules'),
    read('pz-read-order', 'yarn-room', 'a-order', 'order', 'order'),
    deduce('pz-pick-cards', 'pz-carpet', 'rules', 'order'),
    {
      id: 'pz-carpet',
      type: 'row',
      area: 'loom-hall',
      steps: [...'abcdefghi'],
      requires: [{ type: 'flag', id: 'threaded' }],
      onSolve: [open('night-room'), flag('carpet-done')],
    },
    record('night-room', 'e-record-case', 'record-meridian-022'),
  ],
};
