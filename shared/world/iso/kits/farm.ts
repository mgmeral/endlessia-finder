/**
 * Isometric kits for the farm concepts: a field being ploughed by a tractor, and the farmyard
 * with its barn, silo, pens and animals.
 */
import { FRONT, ROOM, type Plan } from '../plan';

const FARMER = () => ({ hairStyle: 'cap' as const });

export function field(pl: Plan) {
  const { rng } = pl;
  // the whole floor is farmland: ploughed rows behind the tractor, golden stubble ahead
  const row = rng.int(46, 76);
  pl.flat('furrows', 12, 12, ROOM - 20, ROOM - 20, { split: row });
  pl.take(12, 12, ROOM - 20, ROOM - 20);
  const c = rng.pick(['#c0392b', '#27ae60', '#2980b9', '#e67e22']);
  pl.items.push({ kind: 'tractor', i: 30, j: row - 5, a: 18, b: 10, p: { from: 18, to: ROOM - 34, axis: 'i', c } });
  pl.items.push({ kind: 'crows', i: 30, j: row - 14, a: 10, b: 10, p: { from: 10, to: ROOM - 42, axis: 'i' } });
  // trees and hay along the back, a scarecrow on the unploughed side
  for (let k = 6; k < ROOM - 14; k += rng.int(20, 30)) pl.items.push({ kind: 'tree', i: k, j: 1, a: 10, b: 10, p: { v: rng.int(0, 99) } });
  for (let n = 0; n < 4; n++) pl.items.push({ kind: 'hayBale', i: rng.int(4, 8), j: 20 + n * 22 + rng.int(0, 6), a: 8, b: 8, p: { round: rng.chance(0.6) } });
  pl.items.push({ kind: 'scarecrow', i: rng.int(30, 90), j: rng.int(row + 16, FRONT - 6), a: 4, b: 4, p: {} });
  // a second farmer sowing behind the plough, someone bringing lunch along the edge
  pl.person(rng.int(30, 90), rng.int(20, row - 12), 'spray', rng.pick([0, 2] as const), { shirt: '#6ab04c', ...FARMER() });
  pl.person(rng.int(30, 90), FRONT + 6, 'walk', 0, { shirt: rng.pick(['#e17055', '#fdcb6e']) }, { axis: 'i', from: 14, to: FRONT + 6, speed: 6 });
  if (rng.chance(0.6)) pl.items.push({ kind: 'dog', i: rng.int(30, 90), j: FRONT + 2, a: 10, b: 5, p: { c: rng.pick(['#d4a373', '#2d3436']) } });
}

export function farmyard(pl: Plan) {
  const { rng } = pl;
  // the barn and silo at the back
  pl.take(4, 4, 46, 36);
  pl.items.push({ kind: 'barn', i: 6, j: 6, a: 40, b: 28, p: {} });
  pl.take(52, 4, 16, 16);
  pl.items.push({ kind: 'silo', i: 54, j: 6, a: 12, b: 12, p: {} });
  // a fenced pen with cows or sheep, and a muddy pig pen
  const herd = rng.pick(['cow', 'sheep'] as const);
  pl.flat('enclosure', 74, 8, 46, 40, {});
  pl.take(74, 8, 46, 40);
  for (let n = 0; n < (herd === 'cow' ? 3 : 5); n++) pl.items.push({ kind: herd, i: 80 + rng.int(0, 28), j: 12 + rng.int(0, 24), a: 8, b: 8, p: { v: rng.int(0, 99) } });
  pl.items.push({ kind: 'trough', i: 78, j: 40, a: 16, b: 5, p: {} });
  pl.items.push({ kind: 'fence', i: 74, j: 8, a: 46, b: 40, p: { under: true } });
  pl.flat('enclosure', 8, 70, 34, 30, {});
  pl.take(8, 70, 34, 30);
  for (let n = 0; n < 3; n++) pl.items.push({ kind: 'pig', i: 12 + rng.int(0, 18), j: 74 + rng.int(0, 16), a: 8, b: 8, p: { v: rng.int(0, 99) } });
  pl.items.push({ kind: 'fence', i: 8, j: 70, a: 34, b: 30, p: { under: true } });
  // chickens all over the yard, the farmer feeding them
  for (let n = 0; n < 8; n++) pl.items.push({ kind: 'chicken', i: rng.int(48, 104), j: rng.int(54, FRONT), a: 3, b: 3, p: { v: rng.int(0, 99), c: rng.pick(['#f5f6fa', '#f5f6fa', '#d35400', '#8e5b3a']) } });
  pl.person(rng.int(60, 90), rng.int(60, 84), 'spray', rng.pick([0, 1, 2, 3] as const), { shirt: '#6ab04c', ...FARMER() });
  pl.person(rng.int(50, 70), 46, 'carry', 3, { shirt: rng.pick(['#e17055', '#0984e3']), type: 'woman' });
  if (rng.chance(0.7)) pl.person(rng.int(60, 100), rng.int(88, FRONT), 'stand', rng.pick([0, 1] as const), { kid: true });
  for (let n = 0; n < 3; n++) pl.add('hayBale', 50 + n * 8, rng.int(24, 40), 8, 8, { round: false }, 0);
  pl.spot('tractor', 18, 10, [40, FRONT - 10, 96, FRONT], { c: rng.pick(['#c0392b', '#27ae60']) });
  if (rng.chance(0.6)) pl.spot('dog', 10, 5, [44, FRONT, 50, FRONT], { c: rng.pick(['#d4a373', '#2d3436', '#f5f6fa']) });
}
