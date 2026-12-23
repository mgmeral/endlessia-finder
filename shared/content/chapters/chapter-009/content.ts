import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';

/**
 * CHAPTER-009 — The Paper World. The narrow house of the cartographer who signed as E.V. in 1987: globes,
 * a copper press, drawers full of maps, and a city map with the places of all earlier records.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: the journal (map room) says that the compass rose of the city map is pasted over and in which
 * globe (globe hall) the knife lies. The rose shows that the sheet does not have north at the top. The
 * travel note and the scale (workshop) and the atlas of the records (map room) give the start, the
 * directions and the distances; the pin goes into the square where the way ends.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch009');

export const COLS = [...'ABCDEFGH'];
export const ROWS = [...'12345678'];
/** Where the earlier records were hidden, in the order of the records: the landmarks of the map. */
export const PLACES = ['observatory', 'archive', 'cistern', 'station', 'theatre', 'lighthouse', 'greenhouse', 'cableway'];
/** The globes of the hall; one of them can be opened. */
export const GLOBES = ['moon', 'stars', 'mars', 'monsters', 'slate', 'daynight'];

export const CH009: ChapterContent = {
  id: 'chapter-009',
  contentVersion: 1,
  title: 'ch009.title',
  intro: 'ch009.intro',
  startAreas: ['drawing-room', 'globe-hall', 'workshop', 'map-room'],
  areas: areas(['paper-room', 0, 0], ['drawing-room', 0, 1], ['globe-hall', 1, 1], ['workshop', 1, 2], ['map-room', 2, 2]),
  items: [thing('map-knife')],
  clues: [note('globe'), note('rose'), note('index'), note('route'), note('scale'), note('seal', { seal: true }), note('tea'), note('signatures')],
  documents: [doc('journal'), doc('index'), doc('route'), doc('scale'), doc('letter')],
  records: [{ id: 'record-meridian-009', title: 'ch009.record.title', quote: 'ch009.record.quote' }],
  collectibles: [{ id: 'col-paper-boat', title: 'ch009.col.paper-boat' }],
  interactions: [
    // A — drawing room
    look('a-map', 'drawing-room', { verb: 'map', puzzle: 'pz-pin', onExamine: [{ type: 'reveal', id: 'rv-map' }], ...then('a-map', ['rose-bare', 'bare'], ['door-open', 'open']) }),
    look('a-wall', 'drawing-room', then('a-wall', ['door-open', 'open'])),
    look('a-seal', 'drawing-room', { onExamine: [clue('seal')] }),
    look('a-desk', 'drawing-room'),
    look('a-window', 'drawing-room'),
    look('a-rolls', 'drawing-room'),
    // B — globe hall
    ...GLOBES.map((id) => look(`b-${id}`, 'globe-hall')),
    look('b-great', 'globe-hall'),
    look('b-window', 'globe-hall'),
    // C — workshop
    look('c-route', 'workshop', { verb: 'read', doc: 'doc-route' }),
    look('c-scale', 'workshop', { verb: 'read', doc: 'doc-scale' }),
    look('c-press', 'workshop'),
    look('c-tools', 'workshop'),
    look('c-line', 'workshop'),
    look('c-boat', 'workshop', { onExamine: [{ type: 'grantCollectible', id: 'col-paper-boat' }] }),
    look('c-theodolite', 'workshop'),
    // D — map room
    look('d-journal', 'map-room', { verb: 'read', doc: 'doc-journal' }),
    look('d-index', 'map-room', { verb: 'read', doc: 'doc-index' }),
    look('d-tea', 'map-room', { onExamine: [clue('tea')] }),
    look('d-cabinet', 'map-room'),
    look('d-prints', 'map-room'),
    look('d-stove', 'map-room'),
    // E — paper room
    look('e-record-case', 'paper-room', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'paper-room', { verb: 'read', doc: 'doc-letter' }),
    look('e-city', 'paper-room'),
    look('e-signatures', 'paper-room', { onExamine: [clue('signatures')] }),
    look('e-walls', 'paper-room'),
  ],
  puzzles: [
    read('pz-read-journal', 'map-room', 'd-journal', 'journal', 'globe'),
    read('pz-read-index', 'map-room', 'd-index', 'index', 'index'),
    read('pz-read-route', 'workshop', 'c-route', 'route', 'route'),
    read('pz-read-scale', 'workshop', 'c-scale', 'scale', 'scale'),
    find('pz-find-knife', 'globe-hall', { type: 'grantItem', id: 'item-map-knife' }, flag('knife-found')),
    use('pz-bare-rose', 'drawing-room', 'item-map-knife', flag('rose-bare'), clue('rose'), { type: 'reveal', id: 'rv-rose' }),
    deduce('pz-follow-route', 'pz-pin', 'route', 'index', 'scale', 'rose'),
    {
      id: 'pz-pin',
      type: 'mechanical',
      area: 'drawing-room',
      controls: [
        { id: 'col', options: COLS },
        { id: 'row', options: ROWS },
      ],
      requires: [{ type: 'area', id: 'drawing-room' }, { type: 'flag', id: 'rose-bare' }],
      onSolve: [open('paper-room'), flag('door-open')],
    },
    record('paper-room', 'e-record-case', 'record-meridian-009'),
  ],
};
