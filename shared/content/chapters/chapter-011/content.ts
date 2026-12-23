import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';

/**
 * CHAPTER-011 — The Ringing Line. The first room no keeper ever found: a telephone exchange that went
 * silent in 1961. The second story starts here (who built Meridian?): the letters from now on are the
 * architect's, signed with a small open door instead of a name.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: one of the five cords is missing from the board (a knitting basket in the rest room, its brass
 * plug sticks out). The night log says who calls whom, one line of it lost under a stain; the notice in
 * the rest room says which two are never called at night, which leaves one for the stained line; the
 * directory gives the numbers, and the fault book says which two of them have changed places.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch011');

/** The lines that light up every night, as they hang on the board from left to right. */
export const LINES = ['observatory', 'station', 'theatre', 'lighthouse', 'greenhouse'];
/** The subscribers, in the order of the directory. */
export const SUBS = ['baker', 'doctor', 'pharmacy', 'hotel', 'post', 'watchmaker', 'harbour'];
/** The numbered jacks of the board. */
export const JACKS = ['12', '27', '31', '44', '58', '63', '79'];

export const CH011: ChapterContent = {
  id: 'chapter-011',
  contentVersion: 1,
  title: 'ch011.title',
  intro: 'ch011.intro',
  startAreas: ['office', 'hall', 'rest-room', 'relay-room'],
  areas: areas(['quiet-room', 1, 0], ['office', 0, 1], ['hall', 1, 1], ['rest-room', 2, 1], ['relay-room', 1, 2]),
  items: [thing('cord')],
  clues: [note('ringing'), note('calls'), note('asleep'), note('numbers'), note('swap'), note('seal', { seal: true }), note('plan')],
  documents: [doc('log'), doc('directory'), doc('faults'), doc('letter')],
  records: [{ id: 'record-meridian-011', title: 'ch011.record.title', quote: 'ch011.record.quote' }],
  collectibles: [{ id: 'col-token', title: 'ch011.col.token' }],
  interactions: [
    // A — the subscribers' office
    look('a-directory', 'office', { verb: 'read', doc: 'doc-directory' }),
    look('a-counter', 'office'),
    look('a-booths', 'office', { onExamine: [{ type: 'grantCollectible', id: 'col-token' }] }),
    look('a-map', 'office'),
    look('a-bench', 'office'),
    // B — the exchange hall
    look('b-board', 'hall', { verb: 'cords', puzzle: 'pz-cords', ...then('b-board', ['cords-complete', 'ready'], ['connected', 'open']) }),
    look('b-cabin', 'hall', { onExamine: [clue('ringing')] }),
    look('b-log', 'hall', { verb: 'read', doc: 'doc-log' }),
    look('b-covered', 'hall'),
    look('b-seal', 'hall', { onExamine: [clue('seal')] }),
    look('b-chairs', 'hall'),
    // C — the operators' rest room
    look('c-baskets', 'rest-room'),
    look('c-cord-basket', 'rest-room', then('c-cord-basket', ['cord-found', 'empty'])),
    look('c-notice', 'rest-room', { onExamine: [clue('asleep')] }),
    look('c-headsets', 'rest-room'),
    look('c-tea', 'rest-room'),
    look('c-bed', 'rest-room'),
    // D — the relay room
    look('d-faults', 'relay-room', { verb: 'read', doc: 'doc-faults' }),
    look('d-relays', 'relay-room', then('d-relays', ['connected', 'open'])),
    look('d-batteries', 'relay-room'),
    look('d-reel', 'relay-room'),
    // E — the room at the end of the eleventh line
    look('e-record-case', 'quiet-room', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'quiet-room', { verb: 'read', doc: 'doc-letter' }),
    look('e-voice', 'quiet-room'),
    look('e-plan', 'quiet-room', { onExamine: [clue('plan')] }),
    look('e-desk', 'quiet-room'),
  ],
  puzzles: [
    find('pz-find-cord', 'rest-room', { type: 'grantItem', id: 'item-cord' }, flag('cord-found')),
    use('pz-hang-cord', 'hall', 'item-cord', flag('cords-complete')),
    read('pz-read-log', 'hall', 'b-log', 'log', 'calls'),
    read('pz-read-directory', 'office', 'a-directory', 'directory', 'numbers'),
    read('pz-read-faults', 'relay-room', 'd-faults', 'faults', 'swap'),
    deduce('pz-work-out-calls', 'pz-cords', 'calls', 'numbers', 'swap'),
    {
      id: 'pz-cords',
      type: 'mechanical',
      area: 'hall',
      controls: LINES.map((id) => ({ id, options: JACKS })),
      distinct: true,
      requires: [{ type: 'flag', id: 'cords-complete' }],
      onSolve: [open('quiet-room'), flag('connected')],
    },
    record('quiet-room', 'e-record-case', 'record-meridian-011'),
  ],
};
