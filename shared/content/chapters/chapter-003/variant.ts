import type { Variation } from '../index';
import { shuffled, variantRng } from '../kit';
import { CH003, VALVES } from './content';
import { CH003_SECRETS } from './secret';
import { CH003_TEXT } from './text';

/**
 * What changes from game to game in Chapter 3: the room the game starts in, the painted lines on the
 * water gauge and the colour of the boiler's pipe (so the order of the valves), and which of the
 * buckets in the boiler room holds the wire brush. Variant 0 is the chapter as designed.
 */

/** The bucket places in the boiler room: [i, j]. The fourth holds the brush as designed. */
const BUCKETS: readonly (readonly [number, number])[] = [[74, 34], [88, 32], [68, 52], [88, 54], [76, 72]];
const DESIGNED = { start: { x: 1, y: 1 }, marks: CH003_SECRETS.reveals['rv-marks'].colours, boiler: CH003_SECRETS.reveals['rv-boiler'].colours[0], buckets: BUCKETS, mine: 3 };

/** `marks`: the gauge's lines from the top down. */
export function layout003(variant: number) {
  if (!variant) return DESIGNED;
  const rnd = variantRng(variant);
  const rooms = CH003.areas.filter((a) => CH003.startAreas.includes(a.id));
  const start = rooms[Math.floor(rnd() * rooms.length)].cell;
  const marks = shuffled(VALVES, rnd);
  // never the top line: that one goes last anyway, and the log's exception would not matter
  const boiler = marks[1 + Math.floor(rnd() * (marks.length - 1))];
  return { start, marks, boiler, buckets: shuffled(BUCKETS, rnd), mine: Math.floor(rnd() * BUCKETS.length) };
}

export function vary003(variant: number): Variation {
  const l = layout003(variant);
  const order = [...l.marks.filter((c) => c !== l.boiler).reverse(), l.boiler];
  const say = (lang: 'tr' | 'en') => order.map((c) => CH003_TEXT[lang][`ch003.colour.${c}`]).join(', ');
  return {
    start: l.start,
    secrets: {
      ...CH003_SECRETS,
      puzzles: { ...CH003_SECRETS.puzzles, 'pz-valves': { answer: order.join(',') } },
      reveals: { 'rv-marks': { colours: l.marks }, 'rv-boiler': { colours: [l.boiler] } },
    },
    // the strongest hint names the colours in its own language
    vars: { sira: say('tr'), order: say('en') },
  };
}
