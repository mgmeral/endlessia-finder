import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';
import { STEPS } from './board';

/**
 * CHAPTER-018 — The Forgetful Duck. A toy shop with a town for one wind-up duck that forgot how to
 * walk. The eighth letter of the architect: a winter of doll's houses without doors, and the first of
 * the fifty rooms, built in a shoebox.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: one of the shop's bears wears the winding key. With it the drum in the duck can be filled with
 * pegs. The children's song tells the three stones the duck steps on; the repair book tells which of
 * them broke, what lies there now, and how many holes the drum has. Only one walk fits all of it. The
 * duck rings the bell of the big doll's house, and the whole house opens.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch018');

export const CH018: ChapterContent = {
  id: 'chapter-018',
  contentVersion: 1,
  title: 'ch018.title',
  intro: 'ch018.intro',
  startAreas: ['toy-shop', 'toy-town', 'workshop', 'play-corner'],
  areas: areas(['shoebox-rooms', 1, 0], ['toy-shop', 0, 1], ['toy-town', 1, 1], ['workshop', 2, 1], ['play-corner', 1, 2]),
  items: [thing('duck-key')],
  clues: [note('town'), note('pegs'), note('song'), note('mended'), note('seal', { seal: true }), note('houses')],
  documents: [doc('song'), doc('repairs'), doc('letter')],
  records: [{ id: 'record-meridian-018', title: 'ch018.record.title', quote: 'ch018.record.quote' }],
  collectibles: [{ id: 'col-top', title: 'ch018.col.top' }],
  interactions: [
    // A — the shop
    look('a-bears', 'toy-shop'),
    look('a-key-bear', 'toy-shop', then('a-key-bear', ['key-found', 'empty'])),
    look('a-shelf', 'toy-shop'),
    look('a-horse', 'toy-shop'),
    look('a-counter', 'toy-shop'),
    look('a-window', 'toy-shop'),
    look('a-top', 'toy-shop', { onExamine: [{ type: 'grantCollectible', id: 'col-top' }] }),
    // B — the toy town
    look('b-town', 'toy-town', { verb: 'steps', puzzle: 'pz-duck', onExamine: [clue('town')], ...then('b-town', ['key-set', 'ready'], ['duck-walks', 'open']) }),
    look('b-house', 'toy-town', then('b-house', ['duck-walks', 'open'])),
    look('b-chairs', 'toy-town'),
    look('b-train', 'toy-town'),
    look('b-seal', 'toy-town', { onExamine: [clue('seal')] }),
    // C — the repair workshop
    look('c-book', 'workshop', { verb: 'read', doc: 'doc-repairs' }),
    look('c-drum', 'workshop', { onExamine: [clue('pegs')] }),
    look('c-hospital', 'workshop'),
    look('c-eyes', 'workshop'),
    look('c-tools', 'workshop'),
    // D — the children's corner
    look('d-song', 'play-corner', { verb: 'read', doc: 'doc-song' }),
    look('d-houses', 'play-corner', { onExamine: [clue('houses')] }),
    look('d-tea', 'play-corner'),
    look('d-blocks', 'play-corner'),
    look('d-heights', 'play-corner'),
    // E — the shoebox rooms
    look('e-record-case', 'shoebox-rooms', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'shoebox-rooms', { verb: 'read', doc: 'doc-letter' }),
    look('e-duck', 'shoebox-rooms'),
    look('e-first-room', 'shoebox-rooms'),
    look('e-boxes', 'shoebox-rooms'),
    look('e-bench', 'shoebox-rooms'),
  ],
  puzzles: [
    find('pz-find-key', 'toy-shop', { type: 'grantItem', id: 'item-duck-key' }, flag('key-found')),
    use('pz-set-key', 'toy-town', 'item-duck-key', flag('key-set'), { type: 'reveal', id: 'rv-town' }),
    read('pz-read-song', 'play-corner', 'd-song', 'song', 'song'),
    read('pz-read-repairs', 'workshop', 'c-book', 'repairs', 'mended'),
    deduce('pz-choose-stones', 'pz-duck', 'song', 'mended'),
    {
      id: 'pz-duck',
      type: 'row',
      area: 'toy-town',
      steps: [...STEPS],
      requires: [{ type: 'flag', id: 'key-set' }],
      onSolve: [open('shoebox-rooms'), flag('duck-walks')],
    },
    record('shoebox-rooms', 'e-record-case', 'record-meridian-018'),
  ],
};
