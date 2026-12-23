import type { ChapterContent, Effect, Interaction } from '../../../puzzle/model';

/**
 * CHAPTER-003 — The Drowned Cistern. Below the archive's vault lies the cistern that fed the
 * observatory, and its pump station. In 1987 E.V. had the third record put in the empty cistern and
 * the water let back in. Five painted valves drain it, in one order only.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: the watchman's log (watch room) gives the rule and says where the wire brush is (a bucket in
 * the boiler room); the brush cleans the water gauge (pump hall), whose painted lines are the order;
 * the boiler's pipe is the exception that goes last; the valves (valve room) drain the cistern.
 */

const clue = (id: string): Effect => ({ type: 'grantClue', id });
const look = (iid: string, area: string, extra: Partial<Interaction> = {}): Interaction => ({
  iid,
  area,
  title: `ch003.${iid}.title`,
  text: `ch003.${iid}.text`,
  ...extra,
});

/** The valves as they stand in the row, left to right. */
export const VALVES = ['red', 'blue', 'green', 'yellow', 'white'];

export const CH003: ChapterContent = {
  id: 'chapter-003',
  contentVersion: 1,
  title: 'ch003.title',
  intro: 'ch003.intro',
  startAreas: ['pump-hall', 'valve-room', 'watch-room', 'boiler-room'],
  areas: [
    { id: 'cistern', cell: { x: 1, y: 0 }, title: 'ch003.area.cistern' },
    { id: 'pump-hall', cell: { x: 1, y: 1 }, title: 'ch003.area.pump-hall' },
    { id: 'valve-room', cell: { x: 2, y: 1 }, title: 'ch003.area.valve-room' },
    { id: 'watch-room', cell: { x: 1, y: 2 }, title: 'ch003.area.watch-room' },
    { id: 'boiler-room', cell: { x: 2, y: 2 }, title: 'ch003.area.boiler-room' },
  ],
  items: [{ id: 'item-wire-brush', title: 'ch003.item.brush.title', text: 'ch003.item.brush.text' }],
  clues: [
    { id: 'clue-cistern-flooded', kind: 'note', text: 'ch003.clue.flooded' },
    { id: 'clue-seal', kind: 'symbol', text: 'ch003.clue.seal', show: { seal: true } },
    { id: 'clue-gauge-scaled', kind: 'note', text: 'ch003.clue.scaled' },
    { id: 'clue-five-valves', kind: 'note', text: 'ch003.clue.five-valves' },
    { id: 'clue-order-rule', kind: 'note', text: 'ch003.clue.order-rule' },
    { id: 'clue-gauge-marks', kind: 'note', text: 'ch003.clue.marks', show: { reveal: 'rv-marks' } },
    { id: 'clue-boiler-colour', kind: 'note', text: 'ch003.clue.boiler', show: { reveal: 'rv-boiler' } },
  ],
  documents: [
    { id: 'doc-notice', title: 'ch003.doc.notice.title', body: 'ch003.doc.notice.body' },
    { id: 'doc-log', title: 'ch003.doc.log.title', body: 'ch003.doc.log.body' },
    { id: 'doc-bottle-note', title: 'ch003.doc.bottle.title', body: 'ch003.doc.bottle.body' },
  ],
  records: [{ id: 'record-meridian-003', title: 'ch003.record.title', quote: 'ch003.record.quote' }],
  collectibles: [{ id: 'col-whistle', title: 'ch003.col.whistle' }],
  interactions: [
    // A — pump hall
    look('a-flood-door', 'pump-hall', { onExamine: [clue('clue-cistern-flooded')], after: [{ flag: 'drained', text: 'ch003.a-flood-door.open' }] }),
    look('a-gauge', 'pump-hall', { onExamine: [clue('clue-gauge-scaled')], after: [{ flag: 'gauge-clean', text: 'ch003.a-gauge.clean' }] }),
    look('a-seal', 'pump-hall', { onExamine: [clue('clue-seal')] }),
    look('a-stairs', 'pump-hall'),
    look('a-plaque', 'pump-hall'),
    look('a-pumps', 'pump-hall', { after: [{ flag: 'drained', text: 'ch003.a-pumps.on' }] }),
    look('a-sump', 'pump-hall', { after: [{ flag: 'drained', text: 'ch003.a-sump.dry' }] }),
    // B — valve room
    look('b-valves', 'valve-room', { verb: 'valves', puzzle: 'pz-valves', onExamine: [clue('clue-five-valves')], after: [{ flag: 'drained', text: 'ch003.b-valves.open' }] }),
    look('b-notice', 'valve-room', { verb: 'read', doc: 'doc-notice' }),
    look('b-bench', 'valve-room'),
    look('b-lockers', 'valve-room'),
    // C — watch room
    look('c-log', 'watch-room', { verb: 'read', doc: 'doc-log' }),
    look('c-desk', 'watch-room', { onExamine: [{ type: 'grantCollectible', id: 'col-whistle' }] }),
    look('c-lantern', 'watch-room'),
    look('c-cot', 'watch-room'),
    look('c-coat', 'watch-room'),
    look('c-calendar', 'watch-room'),
    // D — boiler room
    look('d-boiler', 'boiler-room'),
    look('d-boiler-pipe', 'boiler-room', { after: [{ flag: 'boiler-traced', text: 'ch003.d-boiler-pipe.traced' }] }),
    look('d-coal', 'boiler-room'),
    look('d-buckets', 'boiler-room'),
    look('d-brush-bucket', 'boiler-room', { after: [{ flag: 'brush-taken', text: 'ch003.d-brush-bucket.empty' }] }),
    // E — cistern
    look('e-columns', 'cistern'),
    look('e-boat', 'cistern'),
    look('e-record-case', 'cistern', { verb: 'take', after: [{ flag: 'record-taken', text: 'ch003.e-record-case.empty' }] }),
    look('e-bottle', 'cistern', { verb: 'read', doc: 'doc-bottle-note' }),
  ],
  puzzles: [
    {
      id: 'pz-read-log',
      type: 'document',
      area: 'watch-room',
      target: 'c-log',
      requires: [{ type: 'area', id: 'watch-room' }],
      onSolve: [clue('clue-order-rule'), { type: 'grantDocument', id: 'doc-log' }],
    },
    {
      id: 'pz-find-brush',
      type: 'hidden-object',
      area: 'boiler-room',
      requires: [{ type: 'area', id: 'boiler-room' }],
      onSolve: [{ type: 'grantItem', id: 'item-wire-brush' }, { type: 'setFlag', id: 'brush-taken' }],
    },
    {
      id: 'pz-clean-gauge',
      type: 'environmental-reveal',
      area: 'pump-hall',
      requires: [{ type: 'item', id: 'item-wire-brush' }, { type: 'area', id: 'pump-hall' }],
      onSolve: [
        clue('clue-gauge-marks'),
        { type: 'setFlag', id: 'gauge-clean' },
        { type: 'reveal', id: 'rv-marks' },
        { type: 'consumeItem', id: 'item-wire-brush' },
      ],
    },
    {
      id: 'pz-trace-boiler',
      type: 'hidden-object',
      area: 'boiler-room',
      requires: [{ type: 'area', id: 'boiler-room' }],
      onSolve: [clue('clue-boiler-colour'), { type: 'setFlag', id: 'boiler-traced' }, { type: 'reveal', id: 'rv-boiler' }],
    },
    {
      id: 'pz-work-out-order',
      type: 'symbol-cipher',
      completesWith: 'pz-valves',
      requires: [{ type: 'clue', id: 'clue-order-rule' }, { type: 'clue', id: 'clue-gauge-marks' }, { type: 'clue', id: 'clue-boiler-colour' }],
      onSolve: [],
    },
    {
      id: 'pz-valves',
      type: 'sequence',
      area: 'valve-room',
      steps: VALVES,
      // as with the locks before: any order may be tried at any time
      requires: [],
      onSolve: [{ type: 'unlockArea', id: 'cistern' }, { type: 'setFlag', id: 'drained' }],
    },
    {
      id: 'pz-collect-record',
      type: 'document',
      area: 'cistern',
      target: 'e-record-case',
      requires: [{ type: 'area', id: 'cistern' }],
      onSolve: [{ type: 'grantRecord', id: 'record-meridian-003' }, { type: 'setFlag', id: 'record-taken' }, { type: 'completeChapter' }],
    },
  ],
};
