import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';

/**
 * CHAPTER-008 — Counterweight. A cable car station on a snowy summit; the engine froze in the winter
 * of 1987 and an E.V. with a pair of compasses let the cabin with the record down into the fog. Only
 * the right counterweight brings it back.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: the station log (waiting room) says which crate never got into the cabin and that one iron
 * disc lies in the snow (terrace; fresh tracks lead to it). The freight bill gives the weight of the
 * crates, the plate on the terrace the weight of the cabin once the ice is off it (scraper from the
 * workshop), and the rule board says how they make the counterweight.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch008');

/** The iron discs of the counterweight, kg. */
export const DISCS = [5, 10, 20, 40, 80, 160];
/** The crates on the freight bill, in its order. */
export const CRATES = ['puppets', 'lenses', 'seeds', 'clocks'];

const plate = read('pz-read-plate', 'terrace', 'c-plate', 'plate', 'cabin');

export const CH008: ChapterContent = {
  id: 'chapter-008',
  contentVersion: 1,
  title: 'ch008.title',
  intro: 'ch008.intro',
  startAreas: ['waiting-room', 'machine-room', 'terrace', 'workshop'],
  areas: areas(['landing-bay', 1, 0], ['waiting-room', 0, 1], ['machine-room', 1, 1], ['terrace', 0, 2], ['workshop', 1, 2]),
  items: [thing('ice-scraper'), thing('iron-disc')],
  clues: [note('left'), note('bill'), note('rule'), note('cabin'), note('seal', { seal: true }), note('compasses'), note('tracks'), note('tickets')],
  documents: [doc('log'), doc('bill'), doc('rule'), doc('plate'), doc('letter')],
  records: [{ id: 'record-meridian-008', title: 'ch008.record.title', quote: 'ch008.record.quote' }],
  collectibles: [{ id: 'col-snow-globe', title: 'ch008.col.snow-globe' }],
  interactions: [
    // A — waiting room
    look('a-log', 'waiting-room', { verb: 'read', doc: 'doc-log', onExamine: [clue('compasses')] }),
    look('a-bill', 'waiting-room', { verb: 'read', doc: 'doc-bill' }),
    look('a-crate', 'waiting-room'),
    look('a-globe', 'waiting-room', { onExamine: [{ type: 'grantCollectible', id: 'col-snow-globe' }] }),
    look('a-stove', 'waiting-room'),
    look('a-bench', 'waiting-room'),
    look('a-window', 'waiting-room'),
    look('a-line', 'waiting-room', then('a-line', ['cabin-up', 'up'])),
    // B — machine room
    look('b-rack', 'machine-room', { verb: 'weights', puzzle: 'pz-lift', ...then('b-rack', ['disc-hung', 'full'], ['cabin-up', 'open']) }),
    look('b-rule', 'machine-room', { verb: 'read', doc: 'doc-rule' }),
    look('b-wheel', 'machine-room', then('b-wheel', ['cabin-up', 'up'])),
    look('b-engine', 'machine-room'),
    look('b-gate', 'machine-room', then('b-gate', ['cabin-up', 'open'])),
    look('b-seal', 'machine-room', { onExamine: [clue('seal')] }),
    look('b-bell', 'machine-room'),
    // C — terrace
    look('c-plate', 'terrace', { verb: 'read', doc: 'doc-plate', ...then('c-plate', ['plate-clear', 'clear']) }),
    look('c-tracks', 'terrace', { onExamine: [clue('tracks')] }),
    look('c-heaps', 'terrace'),
    look('c-disc-heap', 'terrace', then('c-disc-heap', ['disc-found', 'empty'])),
    look('c-snowman', 'terrace'),
    look('c-scope', 'terrace'),
    look('c-mast', 'terrace'),
    // D — workshop
    look('d-tools', 'workshop', then('d-tools', ['scraper-taken', 'taken'])),
    look('d-cabin', 'workshop'),
    look('d-reel', 'workshop'),
    look('d-skis', 'workshop'),
    look('d-bench', 'workshop'),
    // E — landing bay
    look('e-record-case', 'landing-bay', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'landing-bay', { verb: 'read', doc: 'doc-letter' }),
    look('e-cabin', 'landing-bay'),
    look('e-crates', 'landing-bay'),
    look('e-tickets', 'landing-bay', { onExamine: [clue('tickets')] }),
    look('e-view', 'landing-bay'),
  ],
  puzzles: [
    read('pz-read-log', 'waiting-room', 'a-log', 'log', 'left'),
    read('pz-read-bill', 'waiting-room', 'a-bill', 'bill', 'bill'),
    read('pz-read-rule', 'machine-room', 'b-rule', 'rule', 'rule'),
    find('pz-find-scraper', 'workshop', { type: 'grantItem', id: 'item-ice-scraper' }, flag('scraper-taken')),
    use('pz-clear-plate', 'terrace', 'item-ice-scraper', flag('plate-clear')),
    { ...plate, requires: [...plate.requires, { type: 'flag', id: 'plate-clear' }] },
    find('pz-find-disc', 'terrace', { type: 'grantItem', id: 'item-iron-disc' }, flag('disc-found')),
    use('pz-hang-disc', 'machine-room', 'item-iron-disc', flag('disc-hung')),
    deduce('pz-work-out-weight', 'pz-lift', 'left', 'bill', 'rule', 'cabin'),
    {
      id: 'pz-lift',
      type: 'balance',
      area: 'machine-room',
      weights: DISCS,
      requires: [{ type: 'area', id: 'machine-room' }, { type: 'flag', id: 'disc-hung' }],
      onSolve: [open('landing-bay'), flag('cabin-up')],
    },
    record('landing-bay', 'e-record-case', 'record-meridian-008'),
  ],
};
