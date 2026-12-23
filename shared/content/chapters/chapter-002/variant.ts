import type { Variation } from '../index';
import { shuffled, variantRng } from '../kit';
import { CH002 } from './content';
import { CH002_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 2: the room the game starts in, the catalogue number on
 * the card (so the code, the number read the right way round, changes), and which of the box places
 * in the stacks holds E.V.'s own box. Variant 0 is the chapter as designed: the landing, card 6381,
 * code 1836, E.V.'s box third.
 */

/** The box places in the stacks: [i, j]. The third holds E.V.'s box as designed. */
const BOXES: readonly (readonly [number, number])[] = [[72, 28], [84, 28], [72, 46], [86, 46], [80, 70]];
const DESIGNED = { start: { x: 1, y: 1 }, card: '6381', boxes: BOXES, mine: 2 };

export function layout002(variant: number) {
  if (!variant) return DESIGNED;
  const rnd = variantRng(variant);
  const rooms = CH002.areas.filter((a) => CH002.startAreas.includes(a.id));
  const start = rooms[Math.floor(rnd() * rooms.length)].cell;
  // a number that reads differently backwards, so the rule of the ledger always matters
  let card = '';
  do card = Array.from({ length: 4 }, () => String(Math.floor(rnd() * 10))).join('');
  while (card === [...card].reverse().join(''));
  return { start, card, boxes: shuffled(BOXES, rnd), mine: Math.floor(rnd() * BOXES.length) };
}

export function vary002(variant: number): Variation {
  const l = layout002(variant);
  const code = [...l.card].reverse().join('');
  return {
    start: l.start,
    secrets: {
      ...CH002_SECRETS,
      puzzles: { ...CH002_SECRETS.puzzles, 'pz-vault-lock': { answer: code } },
      reveals: { 'rv-card': { code: l.card } },
    },
    vars: { code },
  };
}
