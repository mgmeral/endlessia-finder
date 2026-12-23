import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';
import { SHAFTS, SIZES } from './board';

/**
 * CHAPTER-017 — The Still Stone. A water mill whose wheel turns while its stone stands still. The
 * seventh letter of the architect: the night they stopped the wheel and woke the whole valley.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: one gear lies in a sack of flour. With all six on the shelf the gear wall can be built: the
 * plan tells how many teeth two neighbours need together, so every shaft takes one gear only; the
 * miller's book tells which way the stone has to turn; two neighbours turn against each other, so the
 * number of gears between wheel and stone decides which of the two ways is the right one. The stone
 * pulls the old millstone away from the hidden room.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch017');

export const CH017: ChapterContent = {
  id: 'chapter-017',
  contentVersion: 1,
  title: 'ch017.title',
  intro: 'ch017.intro',
  startAreas: ['flour-store', 'stone-hall', 'wheel-room', 'miller-room'],
  areas: areas(['behind-water', 1, 0], ['flour-store', 0, 1], ['stone-hall', 1, 1], ['wheel-room', 2, 1], ['miller-room', 1, 2]),
  items: [thing('gear')],
  clues: [note('gears'), note('wheel'), note('gaps'), note('rule'), note('stone'), note('seal', { seal: true }), note('duck')],
  documents: [doc('plan'), doc('book'), doc('letter')],
  records: [{ id: 'record-meridian-017', title: 'ch017.record.title', quote: 'ch017.record.quote' }],
  collectibles: [{ id: 'col-wheat', title: 'ch017.col.wheat' }],
  interactions: [
    // A — the flour store
    look('a-sacks', 'flour-store'),
    look('a-gear-sack', 'flour-store', then('a-gear-sack', ['gear-found', 'empty'])),
    look('a-scale', 'flour-store'),
    look('a-cat', 'flour-store'),
    look('a-seasons', 'flour-store'),
    look('a-wheat', 'flour-store', { onExamine: [{ type: 'grantCollectible', id: 'col-wheat' }] }),
    // B — the stone hall
    look('b-gears', 'stone-hall', { verb: 'gears', puzzle: 'pz-gears', onExamine: [clue('gears')], ...then('b-gears', ['gear-set', 'ready'], ['stone-turns', 'open']) }),
    look('b-old-stone', 'stone-hall', then('b-old-stone', ['stone-turns', 'open'])),
    look('b-stones', 'stone-hall', then('b-stones', ['stone-turns', 'open'])),
    look('b-rule', 'stone-hall', { onExamine: [clue('rule')] }),
    look('b-stream', 'stone-hall'),
    look('b-seal', 'stone-hall', { onExamine: [clue('seal')] }),
    // C — the wheel room
    look('c-wheel', 'wheel-room', { onExamine: [clue('wheel')] }),
    look('c-plan', 'wheel-room', { verb: 'read', doc: 'doc-plan' }),
    look('c-sluice', 'wheel-room'),
    look('c-marks', 'wheel-room'),
    look('c-teeth', 'wheel-room'),
    // D — the miller's room
    look('d-book', 'miller-room', { verb: 'read', doc: 'doc-book' }),
    look('d-stone', 'miller-room'),
    look('d-bread', 'miller-room'),
    look('d-beds', 'miller-room'),
    look('d-duck', 'miller-room', { onExamine: [clue('duck')] }),
    // E — behind the water
    look('e-record-case', 'behind-water', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'behind-water', { verb: 'read', doc: 'doc-letter' }),
    look('e-falls', 'behind-water'),
    look('e-bench', 'behind-water'),
    look('e-shelf', 'behind-water'),
  ],
  puzzles: [
    find('pz-find-gear', 'flour-store', { type: 'grantItem', id: 'item-gear' }, flag('gear-found')),
    use('pz-set-gear', 'stone-hall', 'item-gear', flag('gear-set'), { type: 'reveal', id: 'rv-gears' }),
    read('pz-read-plan', 'wheel-room', 'c-plan', 'plan', 'gaps'),
    read('pz-read-book', 'miller-room', 'd-book', 'book', 'stone'),
    deduce('pz-choose-way', 'pz-gears', 'gaps', 'stone'),
    {
      id: 'pz-gears',
      type: 'mechanical',
      area: 'stone-hall',
      controls: SHAFTS.map((id) => ({ id, options: ['off', ...SIZES.map(String)] })),
      requires: [{ type: 'flag', id: 'gear-set' }],
      onSolve: [open('behind-water'), flag('stone-turns')],
    },
    record('behind-water', 'e-record-case', 'record-meridian-017'),
  ],
};
