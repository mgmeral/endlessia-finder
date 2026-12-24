import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';

/**
 * CHAPTER-023 — the Canal That Went Uphill. A canal climbs a hill in four pools; the small light seen from
 * the night room of the weaver was the lamp of a boat. It goes up every night, and nobody saw it come down.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: a frog sits in one of the boots of the boathouse, on the red float of the gate desk. With the
 * float the desk shows the water and what each gate lets through. Every gate opens once. The chart says how
 * high and how low the water may be, the log says what the boat and the heron need tonight. One order
 * keeps all of it after every gate. Then the pools are level, and the boat goes up through the last gate.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch023');

export const CH023: ChapterContent = {
  id: 'chapter-023',
  contentVersion: 1,
  title: 'ch023.title',
  intro: 'ch023.intro',
  startAreas: ['keeper-house', 'pool-hall', 'pump-room', 'boat-house'],
  areas: areas(['top-pool', 1, 0], ['keeper-house', 0, 1], ['pool-hall', 1, 1], ['pump-room', 2, 1], ['boat-house', 1, 2]),
  items: [thing('float')],
  clues: [note('desk'), note('rules'), note('log'), note('seal', { seal: true }), note('duck'), note('lights'), note('slide')],
  documents: [doc('rules'), doc('log'), doc('letter')],
  records: [{ id: 'record-meridian-023', title: 'ch023.record.title', quote: 'ch023.record.quote' }],
  collectibles: [{ id: 'col-bottle', title: 'ch023.col.bottle' }],
  interactions: [
    // A — the house of the lock-keeper
    look('a-log', 'keeper-house', { verb: 'read', doc: 'doc-log' }),
    look('a-map', 'keeper-house'),
    look('a-glass', 'keeper-house'),
    look('a-fish', 'keeper-house'),
    look('a-coat', 'keeper-house'),
    // B — the four pools
    look('b-desk', 'pool-hall', { verb: 'pools', puzzle: 'pz-pools', onExamine: [clue('desk')], ...then('b-desk', ['float-in', 'ready'], ['pools-level', 'open']) }),
    look('b-pools', 'pool-hall', then('b-pools', ['pools-level', 'open'])),
    look('b-gates', 'pool-hall', then('b-gates', ['pools-level', 'open'])),
    look('b-toll', 'pool-hall'),
    look('b-seal', 'pool-hall', { onExamine: [clue('seal')] }),
    // C — the pump room
    look('c-rules', 'pump-room', { verb: 'read', doc: 'doc-rules' }),
    look('c-pump', 'pump-room'),
    look('c-pipes', 'pump-room'),
    look('c-spanners', 'pump-room'),
    look('c-bottle', 'pump-room', { onExamine: [{ type: 'grantCollectible', id: 'col-bottle' }] }),
    // D — the boathouse
    look('d-boots', 'boat-house'),
    look('d-frog-boots', 'boat-house', then('d-frog-boots', ['float-found', 'empty'])),
    look('d-boat', 'boat-house'),
    look('d-oars', 'boat-house'),
    look('d-rings', 'boat-house'),
    // E — the pool at the top
    look('e-record-case', 'top-pool', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'top-pool', { verb: 'read', doc: 'doc-letter' }),
    look('e-boats', 'top-pool'),
    look('e-slide', 'top-pool', { onExamine: [clue('slide')] }),
    look('e-whistle', 'top-pool', { onExamine: [clue('duck')] }),
    look('e-view', 'top-pool', { onExamine: [clue('lights')] }),
  ],
  puzzles: [
    find('pz-find-float', 'boat-house', { type: 'grantItem', id: 'item-float' }, flag('float-found')),
    use('pz-float', 'pool-hall', 'item-float', flag('float-in'), { type: 'reveal', id: 'rv-pools' }),
    read('pz-read-rules', 'pump-room', 'c-rules', 'rules', 'rules'),
    read('pz-read-log', 'keeper-house', 'a-log', 'log', 'log'),
    deduce('pz-pick-order', 'pz-pools', 'rules', 'log'),
    {
      id: 'pz-pools',
      type: 'row',
      area: 'pool-hall',
      steps: [...'abcdef'],
      requires: [{ type: 'flag', id: 'float-in' }],
      onSolve: [open('top-pool'), flag('pools-level')],
    },
    record('top-pool', 'e-record-case', 'record-meridian-023'),
  ],
};
