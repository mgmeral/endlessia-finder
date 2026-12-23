import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';

/**
 * CHAPTER-006 — The Language of Light. A lighthouse that went dark in 1987; the last keeper saw a
 * record brought by ship and shut into the rock on the shore, which answers to one call only.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: the lamp needs its spare bulb (a crate of straw in the engine room). The keeper's log tells
 * the port and the cargo of a ship, the ship register its call of three letters, the chart in the
 * lamp room the flashes of a letter, and the rule beside it how a call ends.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch006');

/** The letters of the calls and their flashes (international Morse): `.` short, `-` long. */
export const LETTERS: Readonly<Record<string, string>> = { A: '.-', D: '-..', K: '-.-', N: '-.', R: '.-.', S: '...', T: '-', U: '..-' };
/** A ship's call as it is sent: its letters in order, closed with one long flash. */
export const callOf = (sign: string) => [...sign].map((l) => LETTERS[l]).join('') + '-';

export const CH006: ChapterContent = {
  id: 'chapter-006',
  contentVersion: 1,
  title: 'ch006.title',
  intro: 'ch006.intro',
  startAreas: ['house', 'lamp-room', 'shore', 'engine-room'],
  areas: areas(['cave', 0, 0], ['lamp-room', 1, 0], ['shore', 0, 1], ['house', 1, 1], ['engine-room', 1, 2]),
  items: [thing('lamp-bulb')],
  clues: [note('ship'), note('register'), note('letters'), note('rule'), note('eye', { seal: true }), note('board'), note('lanterns')],
  documents: [doc('log'), doc('register'), doc('chart'), doc('rule'), doc('letter')],
  records: [{ id: 'record-meridian-006', title: 'ch006.record.title', quote: 'ch006.record.quote' }],
  collectibles: [{ id: 'col-sea-glass', title: 'ch006.col.sea-glass' }],
  interactions: [
    // A — keeper's house
    look('a-log', 'house', { verb: 'read', doc: 'doc-log' }),
    look('a-register', 'house', { verb: 'read', doc: 'doc-register' }),
    look('a-board', 'house', { onExamine: [clue('board')] }),
    look('a-window', 'house'),
    look('a-oilskins', 'house'),
    look('a-barometer', 'house'),
    look('a-bed', 'house'),
    // B — lamp room
    look('b-lamp', 'lamp-room', { verb: 'lamp', puzzle: 'pz-signal', ...then('b-lamp', ['bulb-fitted', 'ready'], ['rock-open', 'answered']) }),
    look('b-chart', 'lamp-room', { verb: 'read', doc: 'doc-chart' }),
    look('b-rule', 'lamp-room', { verb: 'read', doc: 'doc-rule' }),
    look('b-glass', 'lamp-room'),
    look('b-winch', 'lamp-room'),
    // C — shore
    look('c-rock', 'shore', then('c-rock', ['rock-open', 'open'])),
    look('c-eye', 'shore', { onExamine: [clue('eye')] }),
    look('c-pool', 'shore', { onExamine: [{ type: 'grantCollectible', id: 'col-sea-glass' }] }),
    look('c-boat', 'shore'),
    look('c-buoy', 'shore'),
    look('c-nets', 'shore'),
    // D — engine room
    look('d-crates', 'engine-room'),
    look('d-bulb-crate', 'engine-room', then('d-bulb-crate', ['bulb-found', 'empty'])),
    look('d-engine', 'engine-room'),
    look('d-jars', 'engine-room'),
    look('d-switches', 'engine-room'),
    look('d-bench', 'engine-room'),
    // E — the cave in the rock
    look('e-record-case', 'cave', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'cave', { verb: 'read', doc: 'doc-letter' }),
    look('e-lanterns', 'cave', { onExamine: [clue('lanterns')] }),
    look('e-marks', 'cave'),
    look('e-skiff', 'cave'),
  ],
  puzzles: [
    read('pz-read-log', 'house', 'a-log', 'log', 'ship'),
    find('pz-find-bulb', 'engine-room', { type: 'grantItem', id: 'item-lamp-bulb' }, flag('bulb-found')),
    use('pz-fit-bulb', 'lamp-room', 'item-lamp-bulb', flag('bulb-fitted')),
    read('pz-read-register', 'house', 'a-register', 'register', 'register'),
    read('pz-read-chart', 'lamp-room', 'b-chart', 'chart', 'letters'),
    read('pz-read-rule', 'lamp-room', 'b-rule', 'rule', 'rule'),
    deduce('pz-work-out-call', 'pz-signal', 'ship', 'register', 'letters', 'rule'),
    {
      id: 'pz-signal',
      type: 'signal',
      area: 'lamp-room',
      requires: [{ type: 'flag', id: 'bulb-fitted' }],
      onSolve: [open('cave'), flag('rock-open')],
    },
    record('cave', 'e-record-case', 'record-meridian-006'),
  ],
};
