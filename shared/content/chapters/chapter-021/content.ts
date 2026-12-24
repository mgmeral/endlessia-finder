import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';

/**
 * CHAPTER-021 — The Cut Film. An old cinema; the light under the cloth of the model was its screen. The
 * third story starts here: who lights the lamps? The film shows somebody at a lamp, from behind.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: one of the folding seats on the balcony is down, so something lies on it: the handle of the
 * projector. The film was cut into pieces. The last picture of a piece is the first of the next one,
 * and a star on the edge means a second take (the chart). A few orders run on without a skip; what the
 * pianist wrote down leaves one. When the film has run, the screen rolls up.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch021');

export const CH021: ChapterContent = {
  id: 'chapter-021',
  contentVersion: 1,
  title: 'ch021.title',
  intro: 'ch021.intro',
  startAreas: ['balcony', 'hall', 'cutting-room', 'piano-room'],
  areas: areas(['behind-screen', 1, 0], ['balcony', 0, 1], ['hall', 1, 1], ['cutting-room', 2, 1], ['piano-room', 1, 2]),
  items: [thing('crank')],
  clues: [note('projector'), note('rules'), note('notes'), note('seal', { seal: true }), note('flame'), note('warm'), note('stool')],
  documents: [doc('rules'), doc('notes'), doc('letter')],
  records: [{ id: 'record-meridian-021', title: 'ch021.record.title', quote: 'ch021.record.quote' }],
  collectibles: [{ id: 'col-film-bit', title: 'ch021.col.film-bit' }],
  interactions: [
    // A — the balcony
    look('a-seats', 'balcony'),
    look('a-crank-seat', 'balcony', then('a-crank-seat', ['crank-found', 'empty'])),
    look('a-corn', 'balcony'),
    look('a-glasses', 'balcony'),
    look('a-poster', 'balcony', { onExamine: [clue('flame')] }),
    // B — the hall
    look('b-projector', 'hall', { verb: 'film', puzzle: 'pz-film', onExamine: [clue('projector')], ...then('b-projector', ['cranked', 'ready'], ['film-run', 'open']) }),
    look('b-screen', 'hall', then('b-screen', ['film-run', 'open'])),
    look('b-coming', 'hall'),
    look('b-torch', 'hall'),
    look('b-seal', 'hall', { onExamine: [clue('seal')] }),
    // C — the cutting room
    look('c-rules', 'cutting-room', { verb: 'read', doc: 'doc-rules' }),
    look('c-table', 'cutting-room'),
    look('c-reels', 'cutting-room'),
    look('c-bin', 'cutting-room'),
    look('c-film-bit', 'cutting-room', { onExamine: [{ type: 'grantCollectible', id: 'col-film-bit' }] }),
    // D — the piano room
    look('d-notes', 'piano-room', { verb: 'read', doc: 'doc-notes' }),
    look('d-piano', 'piano-room'),
    look('d-chest', 'piano-room'),
    look('d-metronome', 'piano-room'),
    look('d-bowl', 'piano-room'),
    look('d-sign', 'piano-room'),
    // E — behind the screen
    look('e-record-case', 'behind-screen', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'behind-screen', { verb: 'read', doc: 'doc-letter' }),
    look('e-lamp', 'behind-screen', { onExamine: [clue('warm')] }),
    look('e-stool', 'behind-screen', { onExamine: [clue('stool')] }),
    look('e-cat', 'behind-screen'),
    look('e-window', 'behind-screen'),
    look('e-back-door', 'behind-screen'),
  ],
  puzzles: [
    find('pz-find-crank', 'balcony', { type: 'grantItem', id: 'item-crank' }, flag('crank-found')),
    use('pz-crank', 'hall', 'item-crank', flag('cranked'), { type: 'reveal', id: 'rv-film' }),
    read('pz-read-rules', 'cutting-room', 'c-rules', 'rules', 'rules'),
    read('pz-read-notes', 'piano-room', 'd-notes', 'notes', 'notes'),
    deduce('pz-order-film', 'pz-film', 'rules', 'notes'),
    {
      id: 'pz-film',
      type: 'row',
      area: 'hall',
      steps: [...'abcdefghi'],
      requires: [{ type: 'flag', id: 'cranked' }],
      onSolve: [open('behind-screen'), flag('film-run')],
    },
    record('behind-screen', 'e-record-case', 'record-meridian-021'),
  ],
};
