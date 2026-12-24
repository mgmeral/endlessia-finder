import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';
import { PARTS, SHADES } from './board';

/**
 * CHAPTER-027 — The Wanted Shadow. A museum of ordinary things with extraordinary shadows; the most
 * famous of them has run away. The one who lights the lamps is seen for the first time, as a shadow.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: the lamp of the Shadow Hall lost its cap, and without it every shadow is a grey blur. Its note
 * says what the shadow of the hiding place looks like. The file of the wanted shadow: what three
 * witnesses saw. The guard's night book: each of them is wrong exactly twice, and one thing it surely
 * did not have. Together they leave one shadow, and five ordinary things to turn until they cast it.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch027');

export const CH027: ChapterContent = {
  id: 'chapter-027',
  contentVersion: 1,
  title: 'ch027.title',
  intro: 'ch027.intro',
  startAreas: ['ticket-hall', 'shadow-hall', 'guard-room', 'store-room'],
  areas: areas(['back-stage', 1, 0], ['ticket-hall', 0, 1], ['shadow-hall', 1, 1], ['guard-room', 2, 1], ['store-room', 1, 2]),
  items: [thing('pin-cap')],
  clues: [note('lamp'), note('sketches'), note('file'), note('book'), note('seal', { seal: true }), note('duck'), note('stick')],
  documents: [doc('file'), doc('book'), doc('letter')],
  records: [{ id: 'record-meridian-027', title: 'ch027.record.title', quote: 'ch027.record.quote' }],
  collectibles: [{ id: 'col-ladybird-button', title: 'ch027.col.ladybird-button' }],
  interactions: [
    // A — tickets, and the file of the wanted shadow
    look('a-file', 'ticket-hall', { verb: 'read', doc: 'doc-file' }),
    look('a-sketches', 'ticket-hall', { onExamine: [clue('sketches')] }),
    look('a-poster', 'ticket-hall', then('a-poster', ['shadow-home', 'found'])),
    look('a-clock', 'ticket-hall'),
    look('a-teapot', 'ticket-hall'),
    // B — the Shadow Hall
    look('b-table', 'shadow-hall', { verb: 'shadow', puzzle: 'pz-shadow', ...then('b-table', ['lamp-sharp', 'ready'], ['shadow-home', 'open']) }),
    look('b-lamp', 'shadow-hall', { onExamine: [clue('lamp')], ...then('b-lamp', ['lamp-sharp', 'sharp']) }),
    look('b-wall', 'shadow-hall', then('b-wall', ['lamp-sharp', 'sharp'], ['shadow-home', 'home'])),
    look('b-door', 'shadow-hall', then('b-door', ['shadow-home', 'open'])),
    look('b-bench', 'shadow-hall'),
    look('b-seal', 'shadow-hall', { onExamine: [clue('seal')] }),
    // C — the room of the guard
    look('c-book', 'guard-room', { verb: 'read', doc: 'doc-book' }),
    look('c-cat', 'guard-room'),
    look('c-lost', 'guard-room', { onExamine: [{ type: 'grantCollectible', id: 'col-ladybird-button' }] }),
    look('c-keys', 'guard-room'),
    look('c-chair', 'guard-room'),
    // D — covered things and what they cast
    look('d-lump', 'store-room', then('d-lump', ['cap-found', 'empty'])),
    look('d-lumps', 'store-room'),
    look('d-figures', 'store-room'),
    look('d-crate', 'store-room'),
    look('d-ladder', 'store-room'),
    // E — behind the wall
    look('e-record-case', 'back-stage', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-lamp', 'back-stage', { onExamine: [flag('lamp-27')], ...then('e-lamp', ['lamp-27', 'lit']) }),
    look('e-shadow', 'back-stage', { onExamine: [clue('duck')] }),
    look('e-letter', 'back-stage', { verb: 'read', doc: 'doc-letter', onExamine: [clue('stick')] }),
    look('e-bed', 'back-stage'),
    look('e-puppets', 'back-stage'),
    look('e-lamps', 'back-stage', then('e-lamps', ['lamp-27', 'more'])),
  ],
  puzzles: [
    find('pz-find-cap', 'store-room', { type: 'grantItem', id: 'item-pin-cap' }, flag('cap-found')),
    use('pz-cap-lamp', 'shadow-hall', 'item-pin-cap', flag('lamp-sharp')),
    read('pz-read-file', 'ticket-hall', 'a-file', 'file', 'file'),
    read('pz-read-book', 'guard-room', 'c-book', 'book', 'book'),
    deduce('pz-find-shadow', 'pz-shadow', 'file', 'book'),
    {
      id: 'pz-shadow',
      type: 'mechanical',
      area: 'shadow-hall',
      controls: PARTS.map((id) => ({ id, options: [...SHADES[id]] })),
      requires: [{ type: 'flag', id: 'lamp-sharp' }],
      onSolve: [open('back-stage'), flag('shadow-home')],
    },
    record('back-stage', 'e-record-case', 'record-meridian-027'),
  ],
};
