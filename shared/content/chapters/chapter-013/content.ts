import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';

/**
 * CHAPTER-013 — The Dark Room. A photographer's studio that closed in 1948. The third letter of the
 * architect: the portrait that was never taken, and the one that was taken without asking.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: light comes in through a crack in the shutter of the dark room; the black cloth that keeps it
 * out lies under one of the dust sheets of the studio. Then the magic lantern can throw a picture on
 * the grey plate in the wall. Its door was split over three of six glass plates: the diary says that they
 * were taken by lamp light, each evening longer than the one before, and how the cut corner went round;
 * the table of exposures says how long lamp light takes, the register how long each plate was open.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch013');

/** Where the cut corner of a plate can lie, clockwise. */
export const CORNERS = ['nw', 'ne', 'se', 'sw'];
/** The numbers of the glass plates in the rack. */
export const PLATES = [1, 2, 3, 4, 5, 6];

export const CH013: ChapterContent = {
  id: 'chapter-013',
  contentVersion: 1,
  title: 'ch013.title',
  intro: 'ch013.intro',
  startAreas: ['studio', 'dark-room', 'parlour', 'archive'],
  areas: areas(['picture-room', 1, 0], ['studio', 0, 1], ['dark-room', 1, 1], ['parlour', 2, 1], ['archive', 1, 2]),
  items: [thing('cloth')],
  clues: [note('door'), note('leak'), note('light'), note('evenings'), note('seconds'), note('seal', { seal: true }), note('portrait')],
  documents: [doc('light'), doc('diary'), doc('register'), doc('letter')],
  records: [{ id: 'record-meridian-013', title: 'ch013.record.title', quote: 'ch013.record.quote' }],
  collectibles: [{ id: 'col-photo', title: 'ch013.col.photo' }],
  interactions: [
    // A — the studio
    look('a-table', 'studio', { verb: 'read', doc: 'doc-light' }),
    look('a-camera', 'studio'),
    look('a-sheets', 'studio'),
    look('a-black-sheet', 'studio', then('a-black-sheet', ['cloth-found', 'empty'])),
    look('a-backdrop', 'studio'),
    look('a-chair', 'studio'),
    look('a-bird', 'studio'),
    // B — the dark room
    look('b-lantern', 'dark-room', { verb: 'plates', puzzle: 'pz-plates', onExamine: [{ type: 'reveal', id: 'rv-plates' }], ...then('b-lantern', ['dark', 'ready'], ['projected', 'open']) }),
    look('b-door', 'dark-room', { onExamine: [clue('door')] }),
    look('b-window', 'dark-room', { onExamine: [clue('leak')], ...then('b-window', ['dark', 'dark']) }),
    look('b-trays', 'dark-room'),
    look('b-line', 'dark-room'),
    look('b-seal', 'dark-room', { onExamine: [clue('seal')] }),
    // C — the parlour
    look('c-diary', 'parlour', { verb: 'read', doc: 'doc-diary' }),
    look('c-portraits', 'parlour'),
    look('c-cameras', 'parlour'),
    look('c-envelopes', 'parlour', { onExamine: [{ type: 'grantCollectible', id: 'col-photo' }] }),
    look('c-sofa', 'parlour'),
    // D — the archive of glass
    look('d-register', 'archive', { verb: 'read', doc: 'doc-register' }),
    look('d-racks', 'archive'),
    look('d-broken', 'archive'),
    look('d-retouch', 'archive'),
    look('d-flash', 'archive'),
    // E — the room in the picture
    look('e-record-case', 'picture-room', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'picture-room', { verb: 'read', doc: 'doc-letter' }),
    look('e-portrait', 'picture-room', { onExamine: [clue('portrait')] }),
    look('e-doors', 'picture-room'),
    look('e-chair', 'picture-room'),
  ],
  puzzles: [
    find('pz-find-cloth', 'studio', { type: 'grantItem', id: 'item-cloth' }, flag('cloth-found')),
    use('pz-make-dark', 'dark-room', 'item-cloth', flag('dark')),
    read('pz-read-light', 'studio', 'a-table', 'light', 'light'),
    read('pz-read-diary', 'parlour', 'c-diary', 'diary', 'evenings'),
    read('pz-read-register', 'archive', 'd-register', 'register', 'seconds'),
    deduce('pz-choose-plates', 'pz-plates', 'light', 'evenings', 'seconds'),
    {
      id: 'pz-plates',
      type: 'mechanical',
      area: 'dark-room',
      controls: PLATES.map((n) => ({ id: String(n), options: ['off', ...CORNERS] })),
      requires: [{ type: 'flag', id: 'dark' }],
      onSolve: [open('picture-room'), flag('projected')],
    },
    record('picture-room', 'e-record-case', 'record-meridian-013'),
  ],
};
