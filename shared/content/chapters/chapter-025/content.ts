import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';
import { GATES, WAYS } from './board';

/**
 * CHAPTER-025 — The Middle of the Hedges. The twenty-fifth of fifty rooms is a little house in the
 * middle of a maze, and the one who lights the lamps has promised to sit down there and wait.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: the gardener left the shears in a bush that is only half cut. They free the model of the maze
 * from its ivy, and its eight gates turn. The gardener's book: no court may be closed off, two of the
 * gates always stand the same way, two never do. The guest book of the Snail Hotel: what a snail walked
 * past, in order, and that it saw nothing else. Together they leave one maze, and the hedge steps aside.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch025');

export const CH025: ChapterContent = {
  id: 'chapter-025',
  contentVersion: 1,
  title: 'ch025.title',
  intro: 'ch025.intro',
  startAreas: ['garden-shed', 'hedge-court', 'snail-hotel', 'topiary-garden'],
  areas: areas(['middle-house', 1, 0], ['garden-shed', 0, 1], ['hedge-court', 1, 1], ['snail-hotel', 2, 1], ['topiary-garden', 1, 2]),
  items: [thing('shears')],
  clues: [note('table'), note('tools'), note('book'), note('diary'), note('seal', { seal: true }), note('tea'), note('chair'), note('lamps')],
  documents: [doc('book'), doc('diary'), doc('letter')],
  records: [{ id: 'record-meridian-025', title: 'ch025.record.title', quote: 'ch025.record.quote' }],
  collectibles: [{ id: 'col-snail-key', title: 'ch025.col.snail-key' }],
  interactions: [
    // A — the shed of the gardener
    look('a-book', 'garden-shed', { verb: 'read', doc: 'doc-book' }),
    look('a-tools', 'garden-shed', { onExamine: [clue('tools')] }),
    look('a-barber', 'garden-shed'),
    look('a-boots', 'garden-shed'),
    look('a-seeds', 'garden-shed'),
    // B — the court in front of the maze
    look('b-table', 'hedge-court', { verb: 'maze', puzzle: 'pz-maze', onExamine: [clue('table')], ...then('b-table', ['ivy-cut', 'ready'], ['way-open', 'open']) }),
    look('b-door', 'hedge-court', then('b-door', ['way-open', 'open'])),
    look('b-peacock', 'hedge-court', then('b-peacock', ['way-open', 'open'])),
    look('b-booth', 'hedge-court'),
    look('b-sign', 'hedge-court'),
    look('b-seal', 'hedge-court', { onExamine: [clue('seal')] }),
    // C — the Snail Hotel
    look('c-diary', 'snail-hotel', { verb: 'read', doc: 'doc-diary' }),
    look('c-hotel', 'snail-hotel'),
    look('c-race', 'snail-hotel'),
    look('c-posters', 'snail-hotel'),
    look('c-key', 'snail-hotel', { onExamine: [{ type: 'grantCollectible', id: 'col-snail-key' }] }),
    // D — the bushes
    look('d-bushes', 'topiary-garden'),
    look('d-half', 'topiary-garden', then('d-half', ['shears-found', 'empty'])),
    look('d-cart', 'topiary-garden'),
    look('d-birdhouse', 'topiary-garden'),
    look('d-plans', 'topiary-garden'),
    // E — the little house
    look('e-record-case', 'middle-house', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'middle-house', { verb: 'read', doc: 'doc-letter' }),
    look('e-tea', 'middle-house', { onExamine: [clue('tea')] }),
    look('e-chair', 'middle-house', { onExamine: [clue('chair')] }),
    look('e-lamps', 'middle-house', { onExamine: [clue('lamps')] }),
    look('e-gift', 'middle-house'),
    look('e-window', 'middle-house'),
    look('e-door', 'middle-house'),
  ],
  puzzles: [
    find('pz-find-shears', 'topiary-garden', { type: 'grantItem', id: 'item-shears' }, flag('shears-found')),
    use('pz-ivy', 'hedge-court', 'item-shears', flag('ivy-cut'), { type: 'reveal', id: 'rv-maze' }),
    read('pz-read-book', 'garden-shed', 'a-book', 'book', 'book'),
    read('pz-read-diary', 'snail-hotel', 'c-diary', 'diary', 'diary'),
    deduce('pz-find-way', 'pz-maze', 'book', 'diary'),
    {
      id: 'pz-maze',
      type: 'mechanical',
      area: 'hedge-court',
      controls: GATES.map((id) => ({ id, options: [...WAYS] })),
      requires: [{ type: 'flag', id: 'ivy-cut' }],
      onSolve: [open('middle-house'), flag('way-open')],
    },
    record('middle-house', 'e-record-case', 'record-meridian-025'),
  ],
};
