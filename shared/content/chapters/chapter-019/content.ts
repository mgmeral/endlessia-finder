import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';
import { CITIES } from './board';

/**
 * CHAPTER-019 — The Waiting Letter. A museum of stamps and post, and the letter about the duck that went
 * from city to city and never found its mill. The ninth letter of the architect: a wall for letters
 * without an owner, and why a small open door stands where a name should be.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: an ink pad was posted in one of the old boxes. With it the hand stamps of the postmark table
 * print again. The table wants the cities in the order the letter went. The marks on the envelope show
 * it: by their dates, and where a date can't be read, by which mark lies on top (the guide). One post
 * office stamped the wrong month (the circular). Then the sorting wall rolls apart.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch019');

export const CH019: ChapterContent = {
  id: 'chapter-019',
  contentVersion: 1,
  title: 'ch019.title',
  intro: 'ch019.intro',
  startAreas: ['box-hall', 'mark-hall', 'stamp-room', 'office'],
  areas: areas(['waiting-letters', 1, 0], ['box-hall', 0, 1], ['mark-hall', 1, 1], ['stamp-room', 2, 1], ['office', 1, 2]),
  items: [thing('ink-pad')],
  clues: [note('envelope'), note('guide'), note('month'), note('mills'), note('seal', { seal: true }), note('sign')],
  documents: [doc('guide'), doc('circular'), doc('letter')],
  records: [{ id: 'record-meridian-019', title: 'ch019.record.title', quote: 'ch019.record.quote' }],
  collectibles: [{ id: 'col-stamp', title: 'ch019.col.stamp' }],
  interactions: [
    // A — the old post boxes
    look('a-boxes', 'box-hall'),
    look('a-ink-box', 'box-hall', then('a-ink-box', ['ink-found', 'empty'])),
    look('a-cart', 'box-hall'),
    look('a-uniform', 'box-hall'),
    look('a-parcels', 'box-hall'),
    // B — the postmark hall
    look('b-table', 'mark-hall', { verb: 'stamps', puzzle: 'pz-letter', onExamine: [clue('envelope')], ...then('b-table', ['inked', 'ready'], ['letter-home', 'open']) }),
    look('b-wall', 'mark-hall', then('b-wall', ['letter-home', 'open'])),
    look('b-poster', 'mark-hall'),
    look('b-sacks', 'mark-hall'),
    look('b-scale', 'mark-hall'),
    look('b-seal', 'mark-hall', { onExamine: [clue('seal')] }),
    // C — the stamp room
    look('c-guide', 'stamp-room', { verb: 'read', doc: 'doc-guide' }),
    look('c-stamps', 'stamp-room'),
    look('c-press', 'stamp-room', { onExamine: [clue('sign')] }),
    look('c-lens', 'stamp-room'),
    look('c-stamp', 'stamp-room', { onExamine: [{ type: 'grantCollectible', id: 'col-stamp' }] }),
    // D — the postmaster's office
    look('d-circular', 'office', { verb: 'read', doc: 'doc-circular' }),
    look('d-map', 'office', { onExamine: [clue('mills')] }),
    look('d-loft', 'office'),
    look('d-desk', 'office'),
    // E — the letters that wait
    look('e-record-case', 'waiting-letters', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'waiting-letters', { verb: 'read', doc: 'doc-letter' }),
    look('e-two', 'waiting-letters'),
    look('e-threads', 'waiting-letters'),
    look('e-holes', 'waiting-letters'),
    look('e-basket', 'waiting-letters'),
  ],
  puzzles: [
    find('pz-find-ink', 'box-hall', { type: 'grantItem', id: 'item-ink-pad' }, flag('ink-found')),
    use('pz-ink-stamps', 'mark-hall', 'item-ink-pad', flag('inked'), { type: 'reveal', id: 'rv-envelope' }),
    read('pz-read-guide', 'stamp-room', 'c-guide', 'guide', 'guide'),
    read('pz-read-circular', 'office', 'd-circular', 'circular', 'month'),
    deduce('pz-order-marks', 'pz-letter', 'guide', 'month'),
    {
      id: 'pz-letter',
      type: 'row',
      area: 'mark-hall',
      steps: Object.keys(CITIES),
      requires: [{ type: 'flag', id: 'inked' }],
      onSolve: [open('waiting-letters'), flag('letter-home')],
    },
    record('waiting-letters', 'e-record-case', 'record-meridian-019'),
  ],
};
