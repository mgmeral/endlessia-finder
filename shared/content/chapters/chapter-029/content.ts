import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';
import { STOPS } from './board';

/**
 * CHAPTER-029 — The Sleeping Balloon. A hangar with a door as high as its roof, and in it something
 * that breathes in its sleep. In spring 1953 it carried an architect, a child and a wooden duck over
 * the town at night; it knows no other way than that one.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: the balloon has a hole; its label says that the patch is in one of the wind socks, and a sock
 * with something in it does not fly. The logbook: what the flight of 1953 went over, on pages in the
 * wrong order, each with the sandbags that were left. The wind book: which wind blows in which storey,
 * and that a wind is called after where it comes from. Then the flight is flown again, with nothing to
 * steer but up, down and wait, and it ends on the hill where the record lies.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch029');

export const CH029: ChapterContent = {
  id: 'chapter-029',
  contentVersion: 1,
  title: 'ch029.title',
  intro: 'ch029.intro',
  startAreas: ['pilot-room', 'hangar', 'weather-room', 'sock-yard'],
  areas: areas(['hill', 1, 0], ['pilot-room', 0, 1], ['hangar', 1, 1], ['weather-room', 2, 1], ['sock-yard', 1, 2]),
  items: [thing('duck-patch')],
  clues: [note('patch'), note('log'), note('winds'), note('seal', { seal: true }), note('caps'), note('windows'), note('house'), note('plane')],
  documents: [doc('log'), doc('winds'), doc('letter')],
  records: [{ id: 'record-meridian-029', title: 'ch029.record.title', quote: 'ch029.record.quote' }],
  collectibles: [{ id: 'col-jar-cloud', title: 'ch029.col.jar-cloud' }],
  interactions: [
    // A — the pilot's room
    look('a-log', 'pilot-room', { verb: 'read', doc: 'doc-log' }),
    look('a-caps', 'pilot-room', { onExamine: [clue('caps')] }),
    look('a-bed', 'pilot-room'),
    look('a-kettle', 'pilot-room'),
    look('a-first', 'pilot-room'),
    // B — the hangar
    look('b-balloon', 'hangar', { verb: 'fly', puzzle: 'pz-flight', onExamine: [clue('patch')], ...then('b-balloon', ['balloon-awake', 'awake'], ['flight-flown', 'done']) }),
    look('b-gate', 'hangar', then('b-gate', ['flight-flown', 'open'])),
    look('b-seal', 'hangar', { onExamine: [clue('seal')] }),
    look('b-bags', 'hangar'),
    look('b-winch', 'hangar'),
    // C — the weather
    look('c-book', 'weather-room', { verb: 'read', doc: 'doc-winds' }),
    look('c-storeys', 'weather-room'),
    look('c-house', 'weather-room'),
    look('c-cock', 'weather-room'),
    look('c-clouds', 'weather-room', { onExamine: [{ type: 'grantCollectible', id: 'col-jar-cloud' }] }),
    // D — the yard of the wind socks
    look('d-sock', 'sock-yard', then('d-sock', ['patch-found', 'empty'])),
    look('d-socks', 'sock-yard'),
    look('d-sheep', 'sock-yard'),
    look('d-line', 'sock-yard'),
    look('d-kite', 'sock-yard'),
    // E — the hill
    look('e-record-case', 'hill', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-lamp', 'hill', { onExamine: [flag('lamp-29')], ...then('e-lamp', ['lamp-29', 'lit']) }),
    look('e-windows', 'hill', { onExamine: [clue('windows')], ...then('e-windows', ['lamp-29', 'more']) }),
    look('e-house', 'hill', { onExamine: [clue('house')] }),
    look('e-letter', 'hill', { verb: 'read', doc: 'doc-letter', onExamine: [clue('plane')] }),
    look('e-mark', 'hill'),
    look('e-basket', 'hill'),
  ],
  puzzles: [
    find('pz-find-patch', 'sock-yard', { type: 'grantItem', id: 'item-duck-patch' }, flag('patch-found')),
    use('pz-mend-balloon', 'hangar', 'item-duck-patch', flag('balloon-awake'), { type: 'reveal', id: 'rv-sky' }),
    read('pz-read-log', 'pilot-room', 'a-log', 'log', 'log'),
    read('pz-read-winds', 'weather-room', 'c-book', 'winds', 'winds'),
    deduce('pz-find-flight', 'pz-flight', 'log', 'winds'),
    {
      id: 'pz-flight',
      type: 'row',
      area: 'hangar',
      steps: [...STOPS],
      requires: [{ type: 'flag', id: 'balloon-awake' }],
      onSolve: [open('hill'), flag('flight-flown')],
    },
    record('hill', 'e-record-case', 'record-meridian-029'),
  ],
};
