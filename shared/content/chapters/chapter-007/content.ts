import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';

/**
 * CHAPTER-007 — The Glass Garden. A greenhouse in the snow, warm since 1911; in 1958 an E.V. who
 * pressed flowers wrote down what light each plant wants, in 1987 another one shut the night garden
 * behind five stone stands, each of which sinks under its own plant only.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: the crank of the flower press is buried in one of the pots (potting room); the pressed page
 * (drying room) says which plants want sun, shade or neither. The watering list goes by seed number,
 * the seed cabinet turns numbers into names, and the plan (glasshouse) tells the light and the soil
 * of the five stands. Light and water together leave one place for every plant.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch007');

/** The plants, in the order they stand on the cart. */
export const PLANTS = ['lantern', 'blue-eye', 'glass-grass', 'star-vine', 'quiet-fern'];
/** The stands: sun and dry, sun and wet, half shade and wet, half shade and dry, shade and wet. */
export const STANDS = ['glass', 'pool', 'middle', 'arch', 'wall'];

const press = read('pz-read-sheet', 'drying-room', 'c-press', 'sheet', 'light');

export const CH007: ChapterContent = {
  id: 'chapter-007',
  contentVersion: 1,
  title: 'ch007.title',
  intro: 'ch007.intro',
  startAreas: ['glasshouse', 'drying-room', 'potting-room', 'seed-room'],
  areas: areas(['night-garden', 0, 0], ['glasshouse', 1, 0], ['drying-room', 2, 0], ['potting-room', 1, 1], ['seed-room', 2, 1]),
  items: [thing('press-handle')],
  clues: [note('stands'), note('plan'), note('light'), note('water'), note('seeds'), note('seal', { seal: true }), note('ink'), note('labels')],
  documents: [doc('gardener'), doc('plan'), doc('sheet'), doc('water'), doc('seeds'), doc('letter')],
  records: [{ id: 'record-meridian-007', title: 'ch007.record.title', quote: 'ch007.record.quote' }],
  collectibles: [{ id: 'col-seed-amber', title: 'ch007.col.seed-amber' }],
  interactions: [
    // A — glasshouse
    look('a-stands', 'glasshouse', { verb: 'places', puzzle: 'pz-garden', ...then('a-stands', ['garden-set', 'open']) }),
    look('a-plants', 'glasshouse', then('a-plants', ['garden-set', 'empty'])),
    look('a-plan', 'glasshouse', { verb: 'read', doc: 'doc-plan' }),
    look('a-gate', 'glasshouse', then('a-gate', ['garden-set', 'open'])),
    look('a-seal', 'glasshouse', { onExamine: [clue('seal')] }),
    look('a-pool', 'glasshouse'),
    look('a-arch', 'glasshouse'),
    look('a-glass', 'glasshouse'),
    // B — potting room
    look('b-gardener', 'potting-room', { verb: 'read', doc: 'doc-gardener', onExamine: [clue('ink')] }),
    look('b-water', 'potting-room', { verb: 'read', doc: 'doc-water' }),
    look('b-pots', 'potting-room'),
    look('b-handle-pot', 'potting-room', then('b-handle-pot', ['handle-found', 'empty'])),
    look('b-bench', 'potting-room'),
    look('b-cans', 'potting-room'),
    look('b-stove', 'potting-room'),
    // C — drying room
    look('c-press', 'drying-room', { verb: 'read', doc: 'doc-sheet', ...then('c-press', ['press-open', 'open']) }),
    look('c-bundles', 'drying-room'),
    look('c-frames', 'drying-room'),
    look('c-table', 'drying-room'),
    look('c-window', 'drying-room'),
    // D — seed room
    look('d-cabinet', 'seed-room', { verb: 'read', doc: 'doc-seeds' }),
    look('d-scale', 'seed-room', { onExamine: [{ type: 'grantCollectible', id: 'col-seed-amber' }] }),
    look('d-jars', 'seed-room'),
    look('d-chart', 'seed-room'),
    look('d-sacks', 'seed-room'),
    // E — night garden
    look('e-record-case', 'night-garden', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
    look('e-letter', 'night-garden', { verb: 'read', doc: 'doc-letter' }),
    look('e-bed', 'night-garden', { onExamine: [clue('labels')] }),
    look('e-tree', 'night-garden'),
    look('e-glass', 'night-garden'),
  ],
  puzzles: [
    read('pz-read-gardener', 'potting-room', 'b-gardener', 'gardener', 'stands'),
    find('pz-find-handle', 'potting-room', { type: 'grantItem', id: 'item-press-handle' }, flag('handle-found')),
    use('pz-open-press', 'drying-room', 'item-press-handle', flag('press-open')),
    { ...press, requires: [...press.requires, { type: 'flag', id: 'press-open' }] },
    read('pz-read-water', 'potting-room', 'b-water', 'water', 'water'),
    read('pz-read-seeds', 'seed-room', 'd-cabinet', 'seeds', 'seeds'),
    read('pz-read-plan', 'glasshouse', 'a-plan', 'plan', 'plan'),
    deduce('pz-work-out-garden', 'pz-garden', 'plan', 'light', 'water', 'seeds'),
    {
      id: 'pz-garden',
      type: 'mechanical',
      area: 'glasshouse',
      controls: STANDS.map((id) => ({ id, options: PLANTS })),
      distinct: true,
      requires: [{ type: 'area', id: 'glasshouse' }],
      onSolve: [open('night-garden'), flag('garden-set')],
    },
    record('night-garden', 'e-record-case', 'record-meridian-007'),
  ],
};
