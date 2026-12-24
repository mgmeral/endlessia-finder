import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';
import { MIRRORS } from './board';

/**
 * CHAPTER-026 — The Deepest Room. The first room nobody has lit before: from here on the player goes
 * ahead with the lamp, and the one who lit the first twenty-five follows a room behind.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: one of the miners' boots hides the oil can. The oil wakes the great lamp above the shaft, and
 * its light falls on eleven mirrors. The foreman's light book: how many times the light turns, and that
 * the bats must get none of it. The stableman's page: past which rooms it came, in order. Together they
 * leave one way of the light down to the deepest room.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch026');

export const CH026: ChapterContent = {
  id: 'chapter-026',
  contentVersion: 1,
  title: 'ch026.title',
  intro: 'ch026.intro',
  startAreas: ['foreman-office', 'pit-head', 'pony-stable', 'change-room'],
  areas: areas(['crystal-room', 1, 0], ['foreman-office', 0, 1], ['pit-head', 1, 1], ['pony-stable', 2, 1], ['change-room', 1, 2]),
  items: [thing('oil-can')],
  clues: [note('lamp'), note('canary'), note('book'), note('diary'), note('seal', { seal: true }), note('shadows'), note('basket')],
  documents: [doc('book'), doc('diary'), doc('letter')],
  records: [{ id: 'record-meridian-026', title: 'ch026.record.title', quote: 'ch026.record.quote' }],
  collectibles: [{ id: 'col-miner-tag', title: 'ch026.col.miner-tag' }],
  interactions: [
    // A — the office of the foreman
    look('a-book', 'foreman-office', { verb: 'read', doc: 'doc-book' }),
    look('a-canary', 'foreman-office', { onExamine: [clue('canary')] }),
    look('a-tags', 'foreman-office', { onExamine: [{ type: 'grantCollectible', id: 'col-miner-tag' }] }),
    look('a-map', 'foreman-office'),
    look('a-helmets', 'foreman-office'),
    // B — above the shaft
    look('b-table', 'pit-head', { verb: 'mirrors', puzzle: 'pz-mirrors', ...then('b-table', ['lamp-lit', 'ready'], ['way-open', 'open']) }),
    look('b-lamp', 'pit-head', { onExamine: [clue('lamp')], ...then('b-lamp', ['lamp-lit', 'lit']) }),
    look('b-door', 'pit-head', then('b-door', ['way-open', 'open'])),
    look('b-lift', 'pit-head'),
    look('b-bell', 'pit-head'),
    look('b-seal', 'pit-head', { onExamine: [clue('seal')] }),
    // C — the stable under the ground
    look('c-diary', 'pony-stable', { verb: 'read', doc: 'doc-diary' }),
    look('c-stall', 'pony-stable'),
    look('c-photo', 'pony-stable'),
    look('c-mole', 'pony-stable', then('c-mole', ['lamp-lit', 'lit'])),
    look('c-cart', 'pony-stable'),
    // D — where the miners change
    look('d-boots', 'change-room'),
    look('d-boot', 'change-room', then('d-boot', ['oil-found', 'empty'])),
    look('d-clothes', 'change-room'),
    look('d-lamps', 'change-room'),
    look('d-bench', 'change-room'),
    look('d-rules', 'change-room'),
    // E — the deepest room
    look('e-record-case', 'crystal-room', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-lamp', 'crystal-room', { onExamine: [flag('lamp-26')], ...then('e-lamp', ['lamp-26', 'lit']) }),
    look('e-letter', 'crystal-room', { verb: 'read', doc: 'doc-letter', onExamine: [clue('basket')] }),
    look('e-shadows', 'crystal-room', { onExamine: [clue('shadows')] }),
    look('e-crystals', 'crystal-room'),
    look('e-lamps', 'crystal-room', then('e-lamps', ['lamp-26', 'more'])),
  ],
  puzzles: [
    find('pz-find-oil', 'change-room', { type: 'grantItem', id: 'item-oil-can' }, flag('oil-found')),
    use('pz-light-lamp', 'pit-head', 'item-oil-can', flag('lamp-lit'), { type: 'reveal', id: 'rv-mine' }),
    read('pz-read-book', 'foreman-office', 'a-book', 'book', 'book'),
    read('pz-read-diary', 'pony-stable', 'c-diary', 'diary', 'diary'),
    deduce('pz-find-way', 'pz-mirrors', 'book', 'diary'),
    {
      id: 'pz-mirrors',
      type: 'row',
      area: 'pit-head',
      steps: [...MIRRORS],
      requires: [{ type: 'flag', id: 'lamp-lit' }],
      onSolve: [open('crystal-room'), flag('way-open')],
    },
    record('crystal-room', 'e-record-case', 'record-meridian-026'),
  ],
};
