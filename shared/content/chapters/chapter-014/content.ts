import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';

/**
 * CHAPTER-014 — The Unprinted Issue. The printing house of a newspaper that stopped in one night, on
 * the last day of 1910. The fourth letter of the architect: the journalist who found out, and did not print it.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: the composing stick, without which no letter can be set, lies in the one drawer of the type
 * cabinets that was left open. With it on the press, the name that is missing in the headline can be
 * set letter by letter. The journalist's notebook gives six star names for it; the foreman's log gives
 * the room that is left in the line and the letter that broke that night; the rule in the composing
 * room says how wide a letter is. Only one name fills the gap and has all its letters in the case.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch014');

/** The compartments of the headline case. */
export const LETTERS = [...'ABCDEFGHKLMNOPRSTUVY'];

export const CH014: ChapterContent = {
  id: 'chapter-014',
  contentVersion: 1,
  title: 'ch014.title',
  intro: 'ch014.intro',
  startAreas: ['composing-room', 'press-hall', 'newsroom', 'paper-store'],
  areas: areas(['unprinted-room', 1, 0], ['composing-room', 0, 1], ['press-hall', 1, 1], ['newsroom', 2, 1], ['paper-store', 1, 2]),
  items: [thing('stick')],
  clues: [note('page'), note('press'), note('widths'), note('names'), note('gap'), note('seal', { seal: true }), note('copy')],
  documents: [doc('widths'), doc('notebook'), doc('log'), doc('letter')],
  records: [{ id: 'record-meridian-014', title: 'ch014.record.title', quote: 'ch014.record.quote' }],
  collectibles: [{ id: 'col-hat', title: 'ch014.col.hat' }],
  interactions: [
    // A — the composing room
    look('a-widths', 'composing-room', { verb: 'read', doc: 'doc-widths' }),
    look('a-cabinets', 'composing-room'),
    look('a-open-drawer', 'composing-room', then('a-open-drawer', ['stick-found', 'empty'])),
    look('a-case', 'composing-room'),
    look('a-hellbox', 'composing-room'),
    look('a-poster', 'composing-room'),
    // B — the press hall
    look('b-press', 'press-hall', {
      verb: 'type',
      puzzle: 'pz-headline',
      onExamine: [clue('press'), { type: 'reveal', id: 'rv-case' }],
      ...then('b-press', ['stick-set', 'ready'], ['printed', 'open']),
    }),
    look('b-page', 'press-hall', { onExamine: [clue('page')] }),
    look('b-sheets', 'press-hall'),
    look('b-ink', 'press-hall'),
    look('b-roller', 'press-hall'),
    look('b-seal', 'press-hall', { onExamine: [clue('seal')] }),
    // C — the newsroom
    look('c-notebook', 'newsroom', { verb: 'read', doc: 'doc-notebook' }),
    look('c-board', 'newsroom'),
    look('c-basket', 'newsroom'),
    look('c-tube', 'newsroom'),
    look('c-coat', 'newsroom'),
    // D — the paper store
    look('d-log', 'paper-store', { verb: 'read', doc: 'doc-log' }),
    look('d-reels', 'paper-store'),
    look('d-bundles', 'paper-store'),
    look('d-bike', 'paper-store'),
    look('d-hat', 'paper-store', { onExamine: [{ type: 'grantCollectible', id: 'col-hat' }] }),
    // E — the day that was not printed
    look('e-record-case', 'unprinted-room', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'unprinted-room', { verb: 'read', doc: 'doc-letter' }),
    look('e-copy', 'unprinted-room', { onExamine: [clue('copy')] }),
    look('e-blank', 'unprinted-room'),
    look('e-pen', 'unprinted-room'),
  ],
  puzzles: [
    find('pz-find-stick', 'composing-room', { type: 'grantItem', id: 'item-stick' }, flag('stick-found')),
    use('pz-set-stick', 'press-hall', 'item-stick', flag('stick-set')),
    read('pz-read-widths', 'composing-room', 'a-widths', 'widths', 'widths'),
    read('pz-read-notebook', 'newsroom', 'c-notebook', 'notebook', 'names'),
    read('pz-read-log', 'paper-store', 'd-log', 'log', 'gap'),
    deduce('pz-choose-name', 'pz-headline', 'widths', 'names', 'gap'),
    {
      id: 'pz-headline',
      type: 'row',
      area: 'press-hall',
      steps: LETTERS,
      requires: [{ type: 'flag', id: 'stick-set' }],
      onSolve: [open('unprinted-room'), flag('printed')],
    },
    record('unprinted-room', 'e-record-case', 'record-meridian-014'),
  ],
};
