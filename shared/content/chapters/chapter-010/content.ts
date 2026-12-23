import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';

/**
 * CHAPTER-010 — Meridian. The round hall under the city where the society began: four keepers, every one
 * of whom signed as E.V., and one thing from each of the nine earlier records. The end of the first
 * story: E.V. is an office, and the player is the next to hold it. Forty more records are still to find.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: the roll (gallery) tells what each keeper was like, so the portraits go back under their years
 * and the clock room opens. Its four small clocks stopped at the four handovers, each the same time after
 * the one before; the great clock set to the fifth lets light into the hall. The nine-sided mirror (hidden,
 * the note in the study says where) spreads it to the nine things, whose numbers light up. The four words
 * (study), in the order the keepers came, name four of the things: the code of the centre.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch010');

/** What stands in the hall, in the order of the records: the thing with number 1 comes first. */
export const TRACES = ['lens', 'card', 'bowl', 'watch', 'puppet', 'lantern', 'seed', 'weight', 'map'];
/** The keepers in the order they came, and the years they came in. */
export const KEEPERS = ['astronomer', 'puppeteer', 'botanist', 'cartographer'];
export const YEARS = [1911, 1934, 1958, 1987];
/** The frames in the gallery, from left to right. */
export const FRAMES = ['first', 'second', 'third', 'fourth'];
/** Where the mirror may lie. */
export const SPOTS = { coat: 'b-coat', umbrellas: 'b-umbrellas', books: 'c-books', suitcase: 'c-suitcase', armchair: 'c-armchair' };

const hours = Array.from({ length: 12 }, (_, k) => String(k + 1));
const minutes = Array.from({ length: 12 }, (_, k) => String(k * 5).padStart(2, '0'));
const mirror = use('pz-set-mirror', 'hall', 'item-nine-mirror', flag('things-lit'), clue('numbers'));

export const CH010: ChapterContent = {
  id: 'chapter-010',
  contentVersion: 1,
  title: 'ch010.title',
  intro: 'ch010.intro',
  startAreas: ['hall', 'gallery', 'study'],
  areas: areas(['center', 1, 0], ['clock-room', 0, 1], ['hall', 1, 1], ['study', 2, 1], ['gallery', 1, 2]),
  items: [thing('nine-mirror')],
  clues: [note('keepers'), note('mirror'), note('words'), note('hours'), note('numbers'), note('seal', { seal: true }), note('fifth'), note('lamps')],
  documents: [doc('roll'), doc('note'), doc('words'), doc('clocks'), doc('book'), doc('letter')],
  records: [{ id: 'record-meridian-010', title: 'ch010.record.title', quote: 'ch010.record.quote' }],
  collectibles: [{ id: 'col-badge', title: 'ch010.col.badge' }],
  interactions: [
    // A — hall
    look('a-door', 'hall', { verb: 'keypad', puzzle: 'pz-center-door', ...then('a-door', ['things-lit', 'lit'], ['door-open', 'open']) }),
    look('a-clock-door', 'hall', then('a-clock-door', ['frames-set', 'open'])),
    look('a-seal', 'hall', { onExamine: [clue('seal')] }),
    look('a-stand', 'hall', then('a-stand', ['light-on', 'light'], ['things-lit', 'lit'])),
    ...TRACES.map((id) => look(`a-${id}`, 'hall', then(`a-${id}`, ['things-lit', 'lit']))),
    look('a-vault', 'hall'),
    // B — gallery
    look('b-frames', 'gallery', { verb: 'places', puzzle: 'pz-frames', ...then('b-frames', ['frames-set', 'open']) }),
    look('b-portraits', 'gallery', then('b-portraits', ['frames-set', 'empty'])),
    look('b-fifth', 'gallery', { onExamine: [clue('fifth')] }),
    look('b-roll', 'gallery', { verb: 'read', doc: 'doc-roll' }),
    look('b-coat', 'gallery'),
    look('b-umbrellas', 'gallery'),
    // C — study
    look('c-note', 'study', { verb: 'read', doc: 'doc-note' }),
    look('c-words', 'study', { verb: 'read', doc: 'doc-words' }),
    look('c-books', 'study'),
    look('c-suitcase', 'study'),
    look('c-armchair', 'study'),
    look('c-badge', 'study', { onExamine: [{ type: 'grantCollectible', id: 'col-badge' }] }),
    look('c-calendar', 'study'),
    look('c-stove', 'study'),
    // D — clock room
    look('d-clock', 'clock-room', { verb: 'clock', puzzle: 'pz-clock', ...then('d-clock', ['light-on', 'set']) }),
    look('d-clocks', 'clock-room', { verb: 'read', doc: 'doc-clocks' }),
    look('d-gears', 'clock-room', then('d-gears', ['light-on', 'run'])),
    look('d-weights', 'clock-room'),
    look('d-bench', 'clock-room'),
    // E — centre
    look('e-record-case', 'center', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'center', { verb: 'read', doc: 'doc-letter' }),
    look('e-book', 'center', { verb: 'read', doc: 'doc-book', ...then('e-book', ['record-taken', 'signed']) }),
    look('e-mirror', 'center'),
    look('e-lamps', 'center', { onExamine: [clue('lamps')], ...then('e-lamps', ['record-taken', 'ten']) }),
    look('e-shaft', 'center'),
  ],
  puzzles: [
    read('pz-read-roll', 'gallery', 'b-roll', 'roll', 'keepers'),
    deduce('pz-name-keepers', 'pz-frames', 'keepers'),
    {
      id: 'pz-frames',
      type: 'mechanical',
      area: 'gallery',
      controls: FRAMES.map((id) => ({ id, options: KEEPERS })),
      distinct: true,
      requires: [{ type: 'area', id: 'gallery' }],
      onSolve: [open('clock-room'), flag('frames-set')],
    },
    read('pz-read-clocks', 'clock-room', 'd-clocks', 'clocks', 'hours'),
    deduce('pz-count-on', 'pz-clock', 'hours'),
    {
      id: 'pz-clock',
      type: 'mechanical',
      area: 'clock-room',
      controls: [
        { id: 'hour', options: hours },
        { id: 'minute', options: minutes },
      ],
      requires: [{ type: 'area', id: 'clock-room' }],
      onSolve: [flag('light-on')],
    },
    read('pz-read-note', 'study', 'c-note', 'note', 'mirror'),
    find('pz-find-mirror', 'study', { type: 'grantItem', id: 'item-nine-mirror' }, flag('mirror-found')),
    { ...mirror, requires: [...mirror.requires, { type: 'flag', id: 'light-on' }] },
    read('pz-read-words', 'study', 'c-words', 'words', 'words'),
    deduce('pz-order-words', 'pz-center-door', 'keepers', 'words', 'numbers'),
    {
      id: 'pz-center-door',
      type: 'numeric-lock',
      area: 'hall',
      digits: 4,
      requires: [{ type: 'area', id: 'hall' }, { type: 'flag', id: 'things-lit' }],
      onSolve: [open('center'), flag('door-open')],
    },
    record('center', 'e-record-case', 'record-meridian-010'),
  ],
};
