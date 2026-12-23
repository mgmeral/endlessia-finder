/**
 * Isometric kits for nature and sports (seed grid row y=6): zoo, lake fishing, mountain climbing,
 * football, basketball, beach volleyball, nursery. Most are open-air.
 */
import { FRONT, ROOM, type Plan } from '../plan';

const TEAM_A = '#e74c3c';
const TEAM_B = '#2980b9';
const PASTEL = ['#ffd1dc', '#c7ecee', '#fff3b0', '#d5f5e3', '#e8daef'];

/** Two teams spread over a pitch, running in short back-and-forth lines. */
function teams(pl: Plan, zone: [number, number, number, number], perTeam: number, hint: { kid?: boolean } = {}) {
  const { rng } = pl;
  const [i0, i1, j0, j1] = zone;
  for (const [shirt, side] of [[TEAM_A, 0], [TEAM_B, 1]] as const) {
    for (let n = 0; n < perTeam; n++) {
      const i = side === 0 ? rng.int(i0, (i0 + i1) / 2 - 4) : rng.int((i0 + i1) / 2 + 4, i1);
      const j = rng.int(j0, j1);
      const run = rng.chance(0.6);
      pl.person(i, j, run ? 'walk' : 'stand', side === 0 ? 0 : 2, { shirt, ...hint }, run ? (rng.chance(0.5) ? { axis: 'i', from: Math.max(i0, i - 14), to: Math.min(i1, i + 14), speed: rng.int(14, 20) } : { axis: 'j', from: Math.max(j0, j - 12), to: Math.min(j1, j + 12), speed: rng.int(14, 20) }) : undefined);
    }
  }
}

export function zoo(pl: Plan) {
  const { rng } = pl;
  // fenced enclosures with animals, visitors on the paths in between
  const pens: [string, number, number][] = [['giraffe', 2, 26], ['elephant', 1, 34], ['lion', 2, 18], ['zebra', 3, 16], ['penguin', 5, 8], ['monkeyTree', 1, 16]];
  let slot = 0;
  for (const [ei, ej] of [[12, 12], [62, 12], [12, 58]]) {
    const [kind, count, size] = pens[(slot++ + rng.int(0, 5)) % pens.length];
    pl.flat('enclosure', ei, ej, 42, 36, {});
    pl.take(ei, ej, 42, 36);
    for (let n = 0; n < count; n++) pl.items.push({ kind, i: ei + 6 + rng.int(0, Math.max(0, 30 - size)), j: ej + 6 + rng.int(0, 20), a: size / 2, b: size / 2, p: { v: rng.int(0, 99) } });
    pl.items.push({ kind: 'fence', i: ei, j: ej, a: 42, b: 36, p: { under: true } });
  }
  if (rng.chance(0.7)) pl.person(80, 60, 'stand', 2, { shirt: '#6ab04c', hairStyle: 'cap' });
  for (let n = 0; n < 5; n++) pl.person(rng.int(20, FRONT), rng.int(52, FRONT + 6), rng.chance(0.5) ? 'walk' : 'phone', rng.pick([0, 1, 2, 3] as const), { kid: rng.chance(0.4) }, rng.chance(0.5) ? { axis: 'i', from: 14, to: FRONT + 6, speed: rng.int(7, 11) } : undefined);
  pl.spot('vendorCart', 20, 10, [70, FRONT, 70, FRONT], { kind: 2, c: '#e84393' });
}

export function lake(pl: Plan) {
  const { rng } = pl;
  // the lake fills the middle; a pier reaches into it, anglers sit on its edge
  pl.flat('lakeWater', 22, 22, 90, 80, {});
  pl.take(22, 22, 90, 80);
  pl.items.push({ kind: 'pier', i: 40, j: 20, a: 12, b: 44, p: { under: true } });
  for (const pj of [30, 44, 58]) if (rng.chance(0.8)) pl.person(54, pj, 'fish', 0, { hairStyle: rng.pick(['cap', 'short', 'bald'] as const), shirt: rng.pick(['#27ae60', '#e67e22', '#2c3e50']) }).z = 4;
  pl.items.push({ kind: 'rowboat', i: 78, j: 64, a: 20, b: 9, p: {} });
  pl.person(88, 68, 'fish', 0, { hairStyle: 'cap' }).z = 4;
  for (let n = 0; n < 4; n++) pl.items.push({ kind: 'duck', i: rng.int(60, 104), j: rng.int(30, 96), a: 3, b: 3, p: { v: n } });
  for (let k = 6; k < ROOM - 12; k += rng.int(16, 26)) pl.add('tree', k, 4, 10, 10, { v: rng.int(0, 99), pine: true }, 0);
  for (let k = 26; k < ROOM - 12; k += rng.int(16, 26)) pl.add('tree', 4, k, 10, 10, { v: rng.int(0, 99), pine: true }, 0);
  for (let n = 0; n < 6; n++) pl.items.push({ kind: 'reeds', i: rng.int(22, 106), j: rng.int(100, 106), a: 4, b: 4, p: { v: n } });
  if (pl.add('tent', 104, 104, 16, 14, { c: rng.pick(['#e67e22', '#27ae60', '#c0392b']) }, 0)) pl.add('campfire', 86, 112, 6, 6, {}, 0);
}

export function mountain(pl: Plan) {
  const { rng } = pl;
  // a cliff rises along the back; climbers hang on it at different heights
  pl.add('cliff', 6, 6, 116, 30, { v: rng.int(0, 99) }, 0);
  for (const [ci, h] of [[30, 30], [56, 52], [84, 20], [100, 44]] as [number, number][]) {
    if (!rng.chance(0.8)) continue;
    pl.items.push({ kind: 'rope', i: ci, j: 34, a: 2, b: 2, p: { h: h + 20 } });
    pl.person(ci, 36, 'climb', 3, { shirt: rng.pick(['#e74c3c', '#f1c40f', '#2980b9', '#8e44ad']), hairStyle: 'helmet' }).z = h;
  }
  for (let n = 0; n < 5; n++) pl.spot('rock', 10, 8, [20, FRONT, 46, FRONT], { v: rng.int(0, 99) });
  for (let n = 0; n < 4; n++) pl.spot('tree', 10, 10, [20, FRONT, 60, FRONT], { v: rng.int(0, 99), pine: true });
  if (pl.spot('tent', 16, 14, [40, FRONT, 70, FRONT], { c: rng.pick(['#e67e22', '#27ae60']) })) {
    pl.spot('campfire', 6, 6, [40, FRONT, 70, FRONT], {});
    pl.person(rng.int(50, 90), rng.int(80, FRONT), 'coffee', rng.pick([0, 1] as const), { hairStyle: 'cap' });
    pl.person(rng.int(50, 90), rng.int(80, FRONT), 'chat', 2);
  }
}

export function football(pl: Plan) {
  const { rng } = pl;
  pl.flat('pitch', 10, 10, 108, 108, { kind: 'football' });
  pl.take(0, 0, ROOM, ROOM);
  pl.items.push({ kind: 'goal', i: 12, j: 50, a: 4, b: 28, p: { side: 0 } });
  pl.items.push({ kind: 'goal', i: 112, j: 50, a: 4, b: 28, p: { side: 1 } });
  teams(pl, [20, 108, 18, 110], 5);
  pl.person(64, 64, 'walk', 0, { shirt: '#2d3436' }, { axis: 'j', from: 40, to: 90, speed: 9 }); // referee
  pl.items.push({ kind: 'ball', i: 40, j: 66, a: 2, b: 2, p: { from: 30, to: 98, axis: 'i', sport: 'football' } });
  pl.items.push({ kind: 'bleachers', i: 6, j: 0, a: 116, b: 8, p: { v: rng.int(0, 99) } });
}

export function basketball(pl: Plan) {
  const { rng } = pl;
  pl.flat('pitch', 14, 14, 100, 100, { kind: 'basketball' });
  pl.take(0, 0, ROOM, ROOM);
  pl.items.push({ kind: 'hoop', i: 16, j: 60, a: 6, b: 8, p: { side: 0 } });
  pl.items.push({ kind: 'hoop', i: 106, j: 60, a: 6, b: 8, p: { side: 1 } });
  teams(pl, [26, 104, 24, 104], 5);
  pl.items.push({ kind: 'ball', i: 50, j: 64, a: 2, b: 2, p: { from: 30, to: 96, axis: 'i', sport: 'basketball' } });
  pl.items.push({ kind: 'bleachers', i: 6, j: 0, a: 116, b: 8, p: { v: rng.int(0, 99) } });
  pl.hang('nw', [['wallboard', 2], ['sign', 1]], [10, 20]);
}

export function volleyball(pl: Plan) {
  const { rng } = pl;
  pl.flat('pitch', 24, 24, 80, 80, { kind: 'volleyball' });
  pl.take(24, 24, 80, 80);
  pl.items.push({ kind: 'volleyNet', i: 62, j: 24, a: 4, b: 80, p: {} });
  teams(pl, [30, 100, 30, 96], 3);
  pl.items.push({ kind: 'ball', i: 50, j: 60, a: 2, b: 2, p: { from: 40, to: 88, axis: 'i', sport: 'volleyball' } });
  for (let n = 0; n < 4; n++) {
    const l = pl.spot('lounger', 22, 9, [6, FRONT + 10, 104, FRONT + 10], { c: rng.pick(['#fd79a8', '#74b9ff', '#ffeaa7']) });
    if (l && rng.chance(0.6)) pl.person(l.i + 12, l.j + 4, 'sit', 2);
  }
  for (let n = 0; n < 3; n++) pl.spot('parasol', 8, 8, [6, 22, 6, FRONT], { c: rng.pick(['#e74c3c', '#2e86de', '#f1c40f']) });
}

export function nursery(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['curtainWindow', 3], ['abcStrip', 2], ['painting', 1]], [6, 12]);
  pl.hang('nw', [['abcStrip', 2], ['curtainWindow', 2], ['clock', 1]], [6, 12]);
  pl.alongWall('ne', () => (rng.chance(0.75) ? ['crib', 14, 9, { c: rng.pick(PASTEL), baby: rng.chance(0.8) }] : null), 8);
  pl.alongWall('nw', () => (rng.chance(0.4) ? ['changingTable', 12, 8, {}] : rng.chance(0.5) ? ['shelfUnit', 20, 8, { v: rng.int(0, 99) }] : null), 24);
  pl.flat('rug', 32, 40, 52, 44, { c: rng.pick(['#fab1a0', '#81ecec', '#ffeaa7', '#a29bfe']) });
  for (let n = 0; n < 5; n++) pl.items.push({ kind: 'babyCrawl', i: rng.int(36, 80), j: rng.int(44, 80), a: 4, b: 4, p: { v: rng.int(0, 99) } });
  for (let n = 0; n < 3; n++) pl.spot('toyBlocks', 6, 6, [34, 82, 42, 82], {});
  const rock = pl.spot('rockingChair', 10, 10, [86, FRONT, 40, FRONT], {});
  if (rock) pl.person(rock.i + 5, rock.j + 5, 'sit', 1, { type: 'woman', shirt: rng.pick(PASTEL) });
  for (let n = 0; n < 2; n++) pl.person(rng.int(30, 90), rng.int(86, FRONT), rng.pick(['stand', 'chat', 'coffee'] as const), rng.pick([1, 2] as const), { shirt: rng.pick(['#81ecec', '#fab1a0', '#a29bfe']) });
}
