import type { Variation } from '../index';
import { shuffled, startRoom, variantRng } from '../kit';
import { CH006, LETTERS, callOf } from './content';
import { CH006_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 6: the room the game starts in, the ship that brought
 * the record, the ports, cargoes and calls of all five ships and the crate the bulb lies in.
 * Variant 0 is the chapter as designed.
 */

/** The places of the crates in the engine room: [i, j]. */
export const CRATES: readonly (readonly [number, number])[] = [[82, 28], [95, 46], [78, 64], [46, 86], [68, 92], [94, 84]];

/** The ships in the order of the register. */
export const SHIPS = ['seagull', 'northeaster', 'seafire', 'coral', 'pole-star'];
const PORTS = ['north', 'old-quay', 'stone', 'island'];
const CARGOES = ['salt', 'wheat', 'timber', 'cloth'];

export function layout006(variant: number) {
  if (!variant)
    return {
      start: { x: 1, y: 1 },
      ship: 2,
      ports: ['stone', 'island', 'stone', 'north', 'island'],
      cargoes: ['timber', 'salt', 'salt', 'cloth', 'timber'],
      signs: ['TAR', 'SKA', 'NUR', 'DUN', 'KRA'],
      mine: 2,
    };
  const rnd = variantRng(variant);
  const start = startRoom(CH006, rnd);
  const order = shuffled([0, 1, 2, 3, 4], rnd);
  const [p1, p2, p3] = shuffled(PORTS, rnd);
  const [c1, c2, c3] = shuffled(CARGOES, rnd);
  // the first ship of `order` is the one: another shares its port, a third its cargo
  const ports: string[] = [];
  const cargoes: string[] = [];
  [[p1, c1], [p1, c2], [p2, c1], [p2, c2], [p3, c3]].forEach(([p, c], k) => {
    ports[order[k]] = p;
    cargoes[order[k]] = c;
  });
  // five calls that differ even without the gaps between the letters
  const signs: string[] = [];
  while (signs.length < 5) {
    const s = shuffled(Object.keys(LETTERS), rnd).slice(0, 3).join('');
    if (!signs.some((x) => callOf(x) === callOf(s))) signs.push(s);
  }
  return { start, ship: order[0], ports, cargoes, signs, mine: Math.floor(rnd() * CRATES.length) };
}

export function vary006(variant: number): Variation {
  const { start, ship, ports, cargoes, signs } = layout006(variant);
  const call = callOf(signs[ship]);
  const vars: Record<string, string> = {
    ship: `@ch006.ship.${SHIPS[ship]}`,
    port: `@ch006.port.${ports[ship]}`,
    cargo: `@ch006.cargo.${cargoes[ship]}`,
    sign: [...signs[ship]].join(' '),
    call: [...call].map((x) => (x === '.' ? '•' : '—')).join(' '),
  };
  SHIPS.forEach((_, k) => {
    vars[`p${k + 1}`] = `@ch006.port.${ports[k]}`;
    vars[`c${k + 1}`] = `@ch006.cargo.${cargoes[k]}`;
    vars[`s${k + 1}`] = [...signs[k]].join(' ');
  });
  return { start, secrets: { ...CH006_SECRETS, puzzles: { ...CH006_SECRETS.puzzles, 'pz-signal': { answer: call } } }, vars };
}
