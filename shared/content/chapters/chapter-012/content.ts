import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';

/**
 * CHAPTER-012 — The Silent Bells. A bell tower that has not been heard since 1952. The second letter of
 * the architect: a drawing that another hand signed, and why the open door became a signature.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: one of the four bells has no clapper (in a moulding box of the foundry, its iron ring sticks out
 * of the sand). The board of the calls says how often each bell rings, one line of it eaten by rust; no
 * two are alike and all together make ten. The ringers' book says that the farewell peal goes by weight,
 * and which way; the casting book gives the weights, and one bell that was cast again and came out lighter.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch012');

/** The four bells, each named after what it was rung for, as they hang in the frame. */
export const BELLS = ['storm', 'wedding', 'fire', 'bread'];

export const CH012: ChapterContent = {
  id: 'chapter-012',
  contentVersion: 1,
  title: 'ch012.title',
  intro: 'ch012.intro',
  startAreas: ['lodge', 'ringing-room', 'belfry', 'foundry'],
  areas: areas(['under-room', 1, 0], ['lodge', 0, 1], ['ringing-room', 1, 1], ['belfry', 2, 1], ['foundry', 1, 2]),
  items: [thing('clapper')],
  clues: [note('door'), note('mute'), note('calls'), note('rule'), note('weights'), note('seal', { seal: true }), note('drawing')],
  documents: [doc('calls'), doc('book'), doc('casting'), doc('letter')],
  records: [{ id: 'record-meridian-012', title: 'ch012.record.title', quote: 'ch012.record.quote' }],
  collectibles: [{ id: 'col-feather', title: 'ch012.col.feather' }],
  interactions: [
    // A — the sexton's lodge
    look('a-calls', 'lodge', { verb: 'read', doc: 'doc-calls' }),
    look('a-handbells', 'lodge'),
    look('a-photo', 'lodge'),
    look('a-stove', 'lodge'),
    look('a-bed', 'lodge'),
    // B — the ringing room
    look('b-ropes', 'ringing-room', { verb: 'bells', puzzle: 'pz-bells', ...then('b-ropes', ['bells-complete', 'ready'], ['pealed', 'open']) }),
    look('b-door', 'ringing-room', { onExamine: [clue('door')] }),
    look('b-book', 'ringing-room', { verb: 'read', doc: 'doc-book' }),
    look('b-steps', 'ringing-room'),
    look('b-seal', 'ringing-room', { onExamine: [clue('seal')] }),
    look('b-peals', 'ringing-room'),
    // C — the belfry
    look('c-bells', 'belfry', then('c-bells', ['pealed', 'open'])),
    look('c-mute-bell', 'belfry', { onExamine: [clue('mute')], ...then('c-mute-bell', ['bells-complete', 'ready'], ['pealed', 'open']) }),
    look('c-windows', 'belfry'),
    look('c-nest', 'belfry', { onExamine: [{ type: 'grantCollectible', id: 'col-feather' }] }),
    look('c-rope', 'belfry'),
    // D — the foundry
    look('d-boxes', 'foundry'),
    look('d-sand-box', 'foundry', then('d-sand-box', ['clapper-found', 'empty'])),
    look('d-casting', 'foundry', { verb: 'read', doc: 'doc-casting' }),
    look('d-furnace', 'foundry'),
    look('d-core', 'foundry'),
    look('d-profile', 'foundry'),
    // E — the room under the bells
    look('e-record-case', 'under-room', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'under-room', { verb: 'read', doc: 'doc-letter' }),
    look('e-sheet', 'under-room', { onExamine: [clue('drawing')] }),
    look('e-model', 'under-room'),
    look('e-handbell', 'under-room'),
  ],
  puzzles: [
    find('pz-find-clapper', 'foundry', { type: 'grantItem', id: 'item-clapper' }, flag('clapper-found')),
    use('pz-hang-clapper', 'belfry', 'item-clapper', flag('bells-complete')),
    read('pz-read-calls', 'lodge', 'a-calls', 'calls', 'calls'),
    read('pz-read-book', 'ringing-room', 'b-book', 'book', 'rule'),
    read('pz-read-casting', 'foundry', 'd-casting', 'casting', 'weights'),
    deduce('pz-work-out-peal', 'pz-bells', 'calls', 'rule', 'weights'),
    {
      id: 'pz-bells',
      type: 'row',
      area: 'ringing-room',
      steps: BELLS,
      requires: [{ type: 'flag', id: 'bells-complete' }],
      onSolve: [open('under-room'), flag('pealed')],
    },
    record('under-room', 'e-record-case', 'record-meridian-012'),
  ],
};
