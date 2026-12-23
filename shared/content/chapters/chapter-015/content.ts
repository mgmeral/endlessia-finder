import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';
import { SWITCHES } from './board';

/**
 * CHAPTER-015 — The Erased Stop. An underground stop that has been on no map since 1938, and the empty
 * train that still came at night. The fifth letter of the architect: the one thing they ever rubbed out.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: the switches at the end of the platform cannot be moved without their handle; it stands in one
 * of the fire buckets of the siding tunnel. The old plan has four directions with their platforms, the
 * new one only three: the direction that was erased gives the platform. The signalman's log gives the
 * siding where the train waits, the tracks that are closed, and the rule for the switches that are not
 * needed. Only one way leads there.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch015');

export const CH015: ChapterContent = {
  id: 'chapter-015',
  contentVersion: 1,
  title: 'ch015.title',
  intro: 'ch015.intro',
  startAreas: ['ticket-hall', 'platform', 'signal-cabin', 'siding-tunnel'],
  areas: areas(['empty-carriage', 1, 0], ['ticket-hall', 0, 1], ['platform', 1, 1], ['signal-cabin', 2, 1], ['siding-tunnel', 1, 2]),
  items: [thing('handle')],
  clues: [note('gap'), note('levers'), note('rule'), note('new'), note('old'), note('log'), note('seal', { seal: true }), note('strip')],
  documents: [doc('new'), doc('old'), doc('log'), doc('letter')],
  records: [{ id: 'record-meridian-015', title: 'ch015.record.title', quote: 'ch015.record.quote' }],
  collectibles: [{ id: 'col-ticket', title: 'ch015.col.ticket' }],
  interactions: [
    // A — the ticket hall
    look('a-map', 'ticket-hall', { verb: 'read', doc: 'doc-new' }),
    look('a-booth', 'ticket-hall'),
    look('a-gate', 'ticket-hall'),
    look('a-exit', 'ticket-hall'),
    look('a-clock', 'ticket-hall'),
    look('a-ticket', 'ticket-hall', { onExamine: [{ type: 'grantCollectible', id: 'col-ticket' }] }),
    // B — the platform
    look('b-levers', 'platform', { verb: 'points', puzzle: 'pz-points', onExamine: [clue('levers')], ...then('b-levers', ['handle-set', 'ready'], ['train-here', 'open']) }),
    look('b-gap', 'platform', { onExamine: [clue('gap')] }),
    look('b-track', 'platform', then('b-track', ['train-here', 'train'])),
    look('b-sign', 'platform'),
    look('b-machine', 'platform'),
    look('b-seal', 'platform', { onExamine: [clue('seal')] }),
    // C — the signalman's cabin
    look('c-log', 'signal-cabin', { verb: 'read', doc: 'doc-log' }),
    look('c-rule', 'signal-cabin', { onExamine: [clue('rule')] }),
    look('c-lamps', 'signal-cabin'),
    look('c-stove', 'signal-cabin'),
    look('c-bed', 'signal-cabin'),
    // D — the siding tunnel
    look('d-map', 'siding-tunnel', { verb: 'read', doc: 'doc-old' }),
    look('d-handle-bucket', 'siding-tunnel', then('d-handle-bucket', ['handle-found', 'empty'])),
    look('d-buckets', 'siding-tunnel'),
    look('d-tunnel', 'siding-tunnel', then('d-tunnel', ['train-here', 'gone'])),
    look('d-handcar', 'siding-tunnel'),
    look('d-rails', 'siding-tunnel'),
    // E — the empty carriage
    look('e-record-case', 'empty-carriage', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'empty-carriage', { verb: 'read', doc: 'doc-letter' }),
    look('e-strip', 'empty-carriage', { onExamine: [clue('strip')] }),
    look('e-window', 'empty-carriage'),
    look('e-cap', 'empty-carriage'),
    look('e-straps', 'empty-carriage'),
  ],
  puzzles: [
    find('pz-find-handle', 'siding-tunnel', { type: 'grantItem', id: 'item-handle' }, flag('handle-found')),
    use('pz-set-handle', 'platform', 'item-handle', flag('handle-set')),
    read('pz-read-new', 'ticket-hall', 'a-map', 'new', 'new'),
    read('pz-read-old', 'siding-tunnel', 'd-map', 'old', 'old'),
    read('pz-read-log', 'signal-cabin', 'c-log', 'log', 'log'),
    deduce('pz-choose-way', 'pz-points', 'new', 'old', 'log'),
    {
      id: 'pz-points',
      type: 'mechanical',
      area: 'platform',
      controls: SWITCHES.map(({ id }) => ({ id, options: ['straight', 'crossed'] })),
      requires: [{ type: 'flag', id: 'handle-set' }],
      onSolve: [{ type: 'reveal', id: 'rv-train' }, open('empty-carriage'), flag('train-here')],
    },
    record('empty-carriage', 'e-record-case', 'record-meridian-015'),
  ],
};
