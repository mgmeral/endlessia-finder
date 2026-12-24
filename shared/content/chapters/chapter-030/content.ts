import type { ChapterContent } from '../../../puzzle/model';
import { writer } from '../write';
import { LAMPS } from './board';

/**
 * CHAPTER-030 — The Moody Lamps. The workshop where the fifty lamps were made in summer 1953, by a
 * master and an apprentice eight and a half years old. Behind the hall somebody is stirring tea who
 * for once does not run away: the end of the third story.
 * Public content: everything here may be shown to the player; the answers live in `secret.ts`.
 *
 * Chain: the lamps in the cabinet get no air, for the wing nut of the flap has flown off to the lamps in
 * the yard, where it sits among the moths and is the only one that keeps still. The two notebooks: who
 * of the nine lamps meddles with whom. Then all nine have to burn at once, with five touches and no
 * more, and the dark between the hall and the shop is gone.
 */

const { areas, clue, deduce, doc, find, flag, look, note, open, read, record, then, thing, use } = writer('ch030');

export const CH030: ChapterContent = {
  id: 'chapter-030',
  contentVersion: 1,
  title: 'ch030.title',
  intro: 'ch030.intro',
  startAreas: ['master-corner', 'lamp-hall', 'apprentice-corner', 'trial-yard'],
  areas: areas(['shop', 1, 0], ['master-corner', 0, 1], ['lamp-hall', 1, 1], ['apprentice-corner', 2, 1], ['trial-yard', 1, 2]),
  items: [thing('wing-nut')],
  clues: [note('nut'), note('master'), note('apprentice'), note('seal', { seal: true }), note('voice'), note('order'), note('map'), note('keeper'), note('window')],
  documents: [doc('master'), doc('apprentice'), doc('letter')],
  records: [{ id: 'record-meridian-030', title: 'ch030.record.title', quote: 'ch030.record.quote' }],
  collectibles: [{ id: 'col-last-match', title: 'ch030.col.last-match' }],
  interactions: [
    // A — the master's corner
    look('a-book', 'master-corner', { verb: 'read', doc: 'doc-master' }),
    look('a-order', 'master-corner', { onExamine: [clue('order')] }),
    look('a-globes', 'master-corner'),
    look('a-aprons', 'master-corner'),
    look('a-marks', 'master-corner'),
    // B — the hall of the lamps
    look('b-board', 'lamp-hall', { verb: 'moods', puzzle: 'pz-lamps', onExamine: [clue('nut')], ...then('b-board', ['lamps-awake', 'awake'], ['lamps-lit', 'done']) }),
    look('b-door', 'lamp-hall', { onExamine: [clue('voice')], ...then('b-door', ['lamps-lit', 'open']) }),
    look('b-seal', 'lamp-hall', { onExamine: [clue('seal')] }),
    look('b-bench', 'lamp-hall'),
    look('b-oven', 'lamp-hall'),
    // C — the apprentice's corner
    look('c-book', 'apprentice-corner', { verb: 'read', doc: 'doc-apprentice' }),
    look('c-map', 'apprentice-corner', { onExamine: [clue('map')] }),
    look('c-bank', 'apprentice-corner'),
    look('c-stubs', 'apprentice-corner'),
    look('c-matches', 'apprentice-corner', { onExamine: [{ type: 'grantCollectible', id: 'col-last-match' }] }),
    // D — the yard where lamps are tried
    look('d-lamp', 'trial-yard', then('d-lamp', ['nut-found', 'empty'])),
    look('d-lamps', 'trial-yard'),
    look('d-rain', 'trial-yard'),
    look('d-wind', 'trial-yard'),
    look('d-dark', 'trial-yard'),
    // E — the shop
    look('e-keeper', 'shop', { verb: 'read', doc: 'doc-letter', onExamine: [clue('keeper'), flag('keeper-met')], ...then('e-keeper', ['keeper-met', 'met']) }),
    look('e-tea', 'shop', { onExamine: [flag('tea-drunk')], ...then('e-tea', ['tea-drunk', 'empty']) }),
    look('e-lamp', 'shop', { onExamine: [flag('lamp-30')], ...then('e-lamp', ['lamp-30', 'lit']) }),
    look('e-lamps', 'shop', then('e-lamps', ['lamp-30', 'more'])),
    look('e-window', 'shop', { onExamine: [clue('window')], ...then('e-window', ['lamp-30', 'more']) }),
    look('e-trike', 'shop'),
    look('e-record-case', 'shop', { verb: 'take', ...then('e-record-case', ['record-taken', 'empty']) }),
  ],
  puzzles: [
    find('pz-find-nut', 'trial-yard', { type: 'grantItem', id: 'item-wing-nut' }, flag('nut-found')),
    use('pz-fix-flap', 'lamp-hall', 'item-wing-nut', flag('lamps-awake'), { type: 'reveal', id: 'rv-moods' }),
    read('pz-read-master', 'master-corner', 'a-book', 'master', 'master'),
    read('pz-read-apprentice', 'apprentice-corner', 'c-book', 'apprentice', 'apprentice'),
    deduce('pz-find-moods', 'pz-lamps', 'master', 'apprentice'),
    {
      id: 'pz-lamps',
      type: 'row',
      area: 'lamp-hall',
      steps: [...LAMPS],
      requires: [{ type: 'flag', id: 'lamps-awake' }],
      onSolve: [open('shop'), flag('lamps-lit')],
    },
    record('shop', 'e-record-case', 'record-meridian-030'),
  ],
};
