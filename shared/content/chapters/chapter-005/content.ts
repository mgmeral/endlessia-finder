import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';

/**
 * CHAPTER-005 — The Stage of Strings. A puppet theatre founded in 1934 by an E.V. who made the
 * puppets; in 1987 another E.V. closed the room behind the stage and tied its painted backdrop to
 * the hooks of the puppets.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: one of the five puppets is missing from the rack (a hat box in the costume room, its
 * strings hang out); the play (theatre) says who stands beside whom, the stage manager's book
 * (workshop) who can only hang at the far left. Both together give all five places.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch005');

/** The cast, in the order of the programme. */
export const CAST = ['king', 'fisher', 'moon', 'fox', 'bird'];
/** The hooks over the stage, as the audience sees them from left to right. */
export const PLACES = ['far-left', 'left', 'middle', 'right', 'far-right'];

export const CH005: ChapterContent = {
  id: 'chapter-005',
  contentVersion: 1,
  title: 'ch005.title',
  intro: 'ch005.intro',
  startAreas: ['workshop', 'theatre', 'costume-room', 'foyer'],
  areas: areas(['backstage', 1, 0], ['workshop', 0, 1], ['theatre', 1, 1], ['costume-room', 2, 1], ['foyer', 1, 2]),
  items: [thing('lost-puppet')],
  clues: [note('cast'), note('backdrop'), note('seal', { seal: true }), note('scene'), note('short-string'), note('programme'), note('faces')],
  documents: [doc('play'), doc('manager'), doc('programme'), doc('letter')],
  records: [{ id: 'record-meridian-005', title: 'ch005.record.title', quote: 'ch005.record.quote' }],
  collectibles: [{ id: 'col-puppet-eye', title: 'ch005.col.puppet-eye' }],
  interactions: [
    // A — puppet workshop
    look('a-manager', 'workshop', { verb: 'read', doc: 'doc-manager' }),
    look('a-bench', 'workshop', { onExamine: [{ type: 'grantCollectible', id: 'col-puppet-eye' }] }),
    look('a-heads', 'workshop'),
    look('a-spools', 'workshop'),
    look('a-masks', 'workshop'),
    // B — theatre
    look('b-stage', 'theatre', { verb: 'places', puzzle: 'pz-stage', ...then('b-stage', ['cast-complete', 'ready'], ['stage-set', 'open']) }),
    look('b-rack', 'theatre', { onExamine: [clue('cast')], ...then('b-rack', ['cast-complete', 'full'], ['stage-set', 'empty']) }),
    look('b-backdrop', 'theatre', { onExamine: [clue('backdrop')], ...then('b-backdrop', ['stage-set', 'open']) }),
    look('b-play', 'theatre', { verb: 'read', doc: 'doc-play' }),
    look('b-seal', 'theatre', { onExamine: [clue('seal')] }),
    look('b-seats', 'theatre'),
    // C — costume room
    look('c-boxes', 'costume-room'),
    look('c-string-box', 'costume-room', then('c-string-box', ['puppet-found', 'empty'])),
    look('c-rail', 'costume-room'),
    look('c-mirror', 'costume-room'),
    look('c-mannequin', 'costume-room'),
    // D — foyer
    look('d-programme', 'foyer', { verb: 'read', doc: 'doc-programme', onExamine: [clue('programme')] }),
    look('d-photo', 'foyer'),
    look('d-posters', 'foyer'),
    look('d-booth', 'foyer'),
    look('d-coat', 'foyer'),
    // E — the room behind the stage
    look('e-record-case', 'backstage', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'backstage', { verb: 'read', doc: 'doc-letter' }),
    look('e-faces', 'backstage', { onExamine: [clue('faces')] }),
    look('e-puppet', 'backstage'),
    look('e-flats', 'backstage'),
  ],
  puzzles: [
    read('pz-read-manager', 'workshop', 'a-manager', 'manager', 'short-string'),
    find('pz-find-puppet', 'costume-room', { type: 'grantItem', id: 'item-lost-puppet' }, flag('puppet-found')),
    use('pz-hang-puppet', 'theatre', 'item-lost-puppet', flag('cast-complete')),
    read('pz-read-play', 'theatre', 'b-play', 'play', 'scene'),
    deduce('pz-work-out-places', 'pz-stage', 'scene', 'short-string'),
    {
      id: 'pz-stage',
      type: 'mechanical',
      area: 'theatre',
      controls: PLACES.map((id) => ({ id, options: CAST })),
      distinct: true,
      requires: [{ type: 'flag', id: 'cast-complete' }],
      onSolve: [open('backstage'), flag('stage-set')],
    },
    record('backstage', 'e-record-case', 'record-meridian-005'),
  ],
};
