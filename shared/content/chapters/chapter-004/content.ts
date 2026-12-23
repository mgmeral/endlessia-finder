import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';

/**
 * CHAPTER-004 — The Stopped Clock. On 14 April 1958 a traveller called E.V. missed the morning
 * train, and the big clock of the station stopped as it left. In 1987 another E.V. put the fourth
 * record in the left-luggage room, wired its shutter to the clock and let the hands drop.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: the station master's log (office) says how late the train left and where the winding key is
 * (the roped suitcase on the platform); the key winds the clock (waiting hall); the ticket in the
 * lost book (ticket office) says which train it was, the board when it was due. Due time plus delay,
 * set on the clock, raises the shutter.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch004');

const hours = Array.from({ length: 12 }, (_, k) => String(k + 1));
const minutes = Array.from({ length: 12 }, (_, k) => String(k * 5).padStart(2, '0'));

export const CH004: ChapterContent = {
  id: 'chapter-004',
  contentVersion: 1,
  title: 'ch004.title',
  intro: 'ch004.intro',
  startAreas: ['waiting-hall', 'ticket-office', 'platform', 'master-office'],
  areas: areas(['luggage-room', 0, 1], ['waiting-hall', 1, 1], ['ticket-office', 2, 1], ['platform', 1, 2], ['master-office', 2, 2]),
  items: [thing('winding-key')],
  clues: [note('slack'), note('shutter'), note('seal', { seal: true }), note('delay'), note('ticket'), note('timetable'), note('two-names')],
  documents: [doc('log'), doc('timetable'), doc('register'), doc('letter')],
  records: [{ id: 'record-meridian-004', title: 'ch004.record.title', quote: 'ch004.record.quote' }],
  collectibles: [{ id: 'col-luggage-tag', title: 'ch004.col.luggage-tag' }],
  interactions: [
    // A — waiting hall
    look('a-clock', 'waiting-hall', { verb: 'clock', puzzle: 'pz-clock', onExamine: [clue('slack')], ...then('a-clock', ['clock-wound', 'wound'], ['clock-set', 'open']) }),
    look('a-board', 'waiting-hall', { verb: 'read', doc: 'doc-timetable' }),
    look('a-shutter', 'waiting-hall', { onExamine: [clue('shutter')], ...then('a-shutter', ['clock-set', 'open']) }),
    look('a-seal', 'waiting-hall', { onExamine: [clue('seal')] }),
    look('a-benches', 'waiting-hall'),
    look('a-stove', 'waiting-hall'),
    look('a-plaque', 'waiting-hall'),
    // B — ticket office
    look('b-book', 'ticket-office', then('b-book', ['ticket-found', 'found'])),
    look('b-shelf', 'ticket-office'),
    look('b-counter', 'ticket-office', { onExamine: [{ type: 'grantCollectible', id: 'col-luggage-tag' }] }),
    look('b-rack', 'ticket-office'),
    look('b-register', 'ticket-office', { verb: 'read', doc: 'doc-register', onExamine: [clue('two-names')] }),
    // C — platform
    look('c-suitcases', 'platform'),
    look('c-roped-suitcase', 'platform', then('c-roped-suitcase', ['key-taken', 'empty'])),
    look('c-rails', 'platform'),
    look('c-buffer', 'platform'),
    look('c-lamp', 'platform'),
    look('c-sign', 'platform'),
    // D — station master's office
    look('d-log', 'master-office', { verb: 'read', doc: 'doc-log' }),
    look('d-desk', 'master-office'),
    look('d-telegraph', 'master-office'),
    look('d-coat', 'master-office'),
    look('d-shelf', 'master-office'),
    look('d-picture', 'master-office'),
    // E — left-luggage room
    look('e-record-case', 'luggage-room', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'luggage-room', { verb: 'read', doc: 'doc-letter' }),
    look('e-shelves', 'luggage-room'),
    look('e-trunk', 'luggage-room'),
  ],
  puzzles: [
    read('pz-read-log', 'master-office', 'd-log', 'log', 'delay'),
    find('pz-find-key', 'platform', { type: 'grantItem', id: 'item-winding-key' }, flag('key-taken')),
    use('pz-wind-clock', 'waiting-hall', 'item-winding-key', flag('clock-wound')),
    find('pz-find-ticket', 'ticket-office', clue('ticket'), flag('ticket-found')),
    read('pz-read-board', 'waiting-hall', 'a-board', 'timetable', 'timetable'),
    deduce('pz-work-out-time', 'pz-clock', 'delay', 'ticket', 'timetable'),
    {
      id: 'pz-clock',
      type: 'mechanical',
      area: 'waiting-hall',
      controls: [{ id: 'hour', options: hours }, { id: 'minute', options: minutes }],
      requires: [{ type: 'flag', id: 'clock-wound' }],
      onSolve: [open('luggage-room'), flag('clock-set')],
    },
    record('luggage-room', 'e-record-case', 'record-meridian-004'),
  ],
};
