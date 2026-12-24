import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';
import { PLANTS } from './board';

/**
 * CHAPTER-024 — What Did the Bee Say? The humming house behind the hill, where the candles of the
 * light-keeper come from. Four bees dance in a hive of glass, each with a habit of its own.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: one sunflower does not sleep, and it is no flower: the brass sun of the garden table. With it
 * the ring of hours turns. The blackboard says how a dance is read, the ledger says what is odd about
 * each bee, and that one of them comes from the linden tree. By the distance two could; only one place
 * of the sun leaves a flower for every bee. When the four flags stand right, the bees take the door away.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch024');

export const CH024: ChapterContent = {
  id: 'chapter-024',
  contentVersion: 1,
  title: 'ch024.title',
  intro: 'ch024.intro',
  startAreas: ['honey-kitchen', 'hive-room', 'bee-school', 'sun-garden'],
  areas: areas(['candle-room', 1, 0], ['honey-kitchen', 0, 1], ['hive-room', 1, 1], ['bee-school', 2, 1], ['sun-garden', 1, 2]),
  items: [thing('sun')],
  clues: [note('table'), note('chart'), note('ledger'), note('seal', { seal: true }), note('print'), note('years'), note('half')],
  documents: [doc('chart'), doc('ledger'), doc('letter')],
  records: [{ id: 'record-meridian-024', title: 'ch024.record.title', quote: 'ch024.record.quote' }],
  collectibles: [{ id: 'col-report', title: 'ch024.col.report' }],
  interactions: [
    // A — the kitchen of the beekeeper
    look('a-ledger', 'honey-kitchen', { verb: 'read', doc: 'doc-ledger' }),
    look('a-jars', 'honey-kitchen'),
    look('a-suit', 'honey-kitchen'),
    look('a-bear', 'honey-kitchen'),
    look('a-spinner', 'honey-kitchen'),
    // B — the room of the hive
    look('b-table', 'hive-room', { verb: 'dance', puzzle: 'pz-dance', onExamine: [clue('table')], ...then('b-table', ['sun-in', 'ready'], ['dance-read', 'open']) }),
    look('b-hive', 'hive-room', then('b-hive', ['dance-read', 'open'])),
    look('b-door', 'hive-room', then('b-door', ['dance-read', 'open'])),
    look('b-shoes', 'hive-room'),
    look('b-smoker', 'hive-room'),
    look('b-seal', 'hive-room', { onExamine: [clue('seal')] }),
    // C — the school of the bees
    look('c-chart', 'bee-school', { verb: 'read', doc: 'doc-chart' }),
    look('c-desks', 'bee-school'),
    look('c-model', 'bee-school'),
    look('c-class', 'bee-school'),
    look('c-report', 'bee-school', { onExamine: [{ type: 'grantCollectible', id: 'col-report' }] }),
    // D — the sunflowers
    look('d-flowers', 'sun-garden'),
    look('d-awake', 'sun-garden', then('d-awake', ['sun-found', 'empty'])),
    look('d-bath', 'sun-garden'),
    look('d-gnome', 'sun-garden'),
    look('d-weather', 'sun-garden'),
    // E — the candles
    look('e-record-case', 'candle-room', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'candle-room', { verb: 'read', doc: 'doc-letter' }),
    look('e-candles', 'candle-room', { onExamine: [clue('print')] }),
    look('e-books', 'candle-room', { onExamine: [clue('years')] }),
    look('e-boxes', 'candle-room', { onExamine: [clue('half')] }),
    look('e-queen', 'candle-room'),
  ],
  puzzles: [
    find('pz-find-sun', 'sun-garden', { type: 'grantItem', id: 'item-sun' }, flag('sun-found')),
    use('pz-sun', 'hive-room', 'item-sun', flag('sun-in'), { type: 'reveal', id: 'rv-dances' }),
    read('pz-read-chart', 'bee-school', 'c-chart', 'chart', 'chart'),
    read('pz-read-ledger', 'honey-kitchen', 'a-ledger', 'ledger', 'ledger'),
    deduce('pz-read-dances', 'pz-dance', 'chart', 'ledger'),
    {
      id: 'pz-dance',
      type: 'row',
      area: 'hive-room',
      steps: [...PLANTS],
      requires: [{ type: 'flag', id: 'sun-in' }],
      onSolve: [open('candle-room'), flag('dance-read')],
    },
    record('candle-room', 'e-record-case', 'record-meridian-024'),
  ],
};
