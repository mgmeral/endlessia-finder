import type { ChapterSecrets } from '../../../puzzle/model';

/**
 * CHAPTER-003 answers. As with Chapter 1 (DECISION-2026-12-05 VS-2) LocalAuthority imports this,
 * so it ships in the app bundle until a server decides puzzles; nothing else may import it.
 * The gauge is read from the bottom up (green, blue, white, red, yellow); the boiler's red goes last.
 */
export const CH003_SECRETS = {
  puzzles: {
    'pz-valves': { answer: 'green,blue,white,yellow,red' },
    'pz-find-brush': { target: 'd-brush-bucket' },
    'pz-clean-gauge': { target: 'a-gauge', item: 'item-wire-brush' },
    'pz-trace-boiler': { target: 'd-boiler-pipe' },
  },
  reveals: { 'rv-marks': { colours: ['yellow', 'red', 'white', 'blue', 'green'] }, 'rv-boiler': { colours: ['red'] } },
  hints: {
    'pz-read-log': ['ch003.hint.log.1', 'ch003.hint.log.2', 'ch003.hint.log.3'],
    'pz-find-brush': ['ch003.hint.brush.1', 'ch003.hint.brush.2', 'ch003.hint.brush.3'],
    'pz-clean-gauge': ['ch003.hint.gauge.1', 'ch003.hint.gauge.2', 'ch003.hint.gauge.3'],
    'pz-trace-boiler': ['ch003.hint.boiler.1', 'ch003.hint.boiler.2', 'ch003.hint.boiler.3'],
    'pz-valves': ['ch003.hint.valves.1', 'ch003.hint.valves.2', 'ch003.hint.valves.3'],
    'pz-collect-record': ['ch003.hint.record.1', 'ch003.hint.record.2', 'ch003.hint.record.3'],
  },
} satisfies ChapterSecrets;
