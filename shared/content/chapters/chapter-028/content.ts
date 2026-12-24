import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';
import { MOST, SYRUPS } from './board';

/**
 * CHAPTER-028 — The Unfinished Prescription. An old pharmacy with more drawers than anybody has
 * counted. A prescription from the winter of 1952 was never finished, and it tells why somebody began
 * to light a lamp every night.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: nobody can read the doctor's hand without the pharmacist's glasses; a note on the prescription
 * names the herb chest they lie in. The prescription: what kind of cough, how many spoons, how many
 * days. The chart in the waiting room: which animal is on the bottle for that cough. The book in the
 * laboratory: how much goes into the three vessels without lines, and that one spoon more is needed.
 * Then the syrup is poured from vessel to vessel until one of them holds exactly that.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch028');

const scrip = read('pz-read-scrip', 'dispensary', 'b-scrip', 'scrip', 'scrip');

export const CH028: ChapterContent = {
  id: 'chapter-028',
  contentVersion: 1,
  title: 'ch028.title',
  intro: 'ch028.intro',
  startAreas: ['waiting-room', 'dispensary', 'laboratory', 'herb-store'],
  areas: areas(['back-room', 1, 0], ['waiting-room', 0, 1], ['dispensary', 1, 1], ['laboratory', 2, 1], ['herb-store', 1, 2]),
  items: [thing('reading-glasses')],
  clues: [note('glasses'), note('scrip'), note('chart'), note('book'), note('seal', { seal: true }), note('bench'), note('picture'), note('drawer')],
  documents: [doc('scrip'), doc('chart'), doc('book'), doc('letter')],
  records: [{ id: 'record-meridian-028', title: 'ch028.record.title', quote: 'ch028.record.quote' }],
  collectibles: [{ id: 'col-courage-drops', title: 'ch028.col.courage-drops' }],
  interactions: [
    // A — the waiting room
    look('a-chart', 'waiting-room', { verb: 'read', doc: 'doc-chart' }),
    look('a-bench', 'waiting-room', { onExamine: [clue('bench')] }),
    look('a-eyes', 'waiting-room'),
    look('a-leeches', 'waiting-room'),
    look('a-scale', 'waiting-room'),
    // B — the dispensary
    look('b-scrip', 'dispensary', { verb: 'read', doc: 'doc-scrip', onExamine: [clue('glasses')], ...then('b-scrip', ['scrip-clear', 'clear']) }),
    look('b-counter', 'dispensary', { verb: 'pour', puzzle: 'pz-syrup', ...then('b-counter', ['scrip-clear', 'ready'], ['syrup-given', 'done']) }),
    look('b-drawers', 'dispensary', then('b-drawers', ['syrup-given', 'open'])),
    look('b-seal', 'dispensary', { onExamine: [clue('seal')] }),
    look('b-bell', 'dispensary'),
    // C — the laboratory
    look('c-book', 'laboratory', { verb: 'read', doc: 'doc-book' }),
    look('c-still', 'laboratory'),
    look('c-lens', 'laboratory'),
    look('c-mortar', 'laboratory'),
    look('c-shelf', 'laboratory', { onExamine: [{ type: 'grantCollectible', id: 'col-courage-drops' }] }),
    // D — the herbs
    look('d-chest', 'herb-store', then('d-chest', ['glasses-found', 'empty'])),
    look('d-chests', 'herb-store'),
    look('d-bundles', 'herb-store'),
    look('d-press', 'herb-store'),
    look('d-mouse', 'herb-store'),
    // E — behind the drawers
    look('e-record-case', 'back-room', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-lamp', 'back-room', { onExamine: [flag('lamp-28')], ...then('e-lamp', ['lamp-28', 'lit']) }),
    look('e-picture', 'back-room', { onExamine: [clue('picture')] }),
    look('e-letter', 'back-room', { verb: 'read', doc: 'doc-letter', onExamine: [clue('drawer')] }),
    look('e-spoon', 'back-room'),
    look('e-lamps', 'back-room', then('e-lamps', ['lamp-28', 'more'])),
  ],
  puzzles: [
    find('pz-find-glasses', 'herb-store', { type: 'grantItem', id: 'item-reading-glasses' }, flag('glasses-found')),
    use('pz-clear-scrip', 'dispensary', 'item-reading-glasses', flag('scrip-clear'), { type: 'reveal', id: 'rv-vessels' }),
    { ...scrip, requires: [{ type: 'flag', id: 'scrip-clear' }, ...scrip.requires] },
    read('pz-read-chart', 'waiting-room', 'a-chart', 'chart', 'chart'),
    read('pz-read-book', 'laboratory', 'c-book', 'book', 'book'),
    deduce('pz-find-dose', 'pz-syrup', 'scrip', 'chart', 'book'),
    {
      id: 'pz-syrup',
      type: 'mechanical',
      area: 'dispensary',
      controls: [
        { id: 'syrup', options: [...SYRUPS] },
        { id: 'dose', options: Array.from({ length: MOST }, (_, n) => `${n + 1}`) },
      ],
      requires: [{ type: 'flag', id: 'scrip-clear' }],
      onSolve: [open('back-room'), flag('syrup-given')],
    },
    record('back-room', 'e-record-case', 'record-meridian-028'),
  ],
};
