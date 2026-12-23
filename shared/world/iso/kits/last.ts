/**
 * Isometric kits for the last row (seed grid y=7): hospital, beauty salon, photo studio,
 * music studio, library, public aquarium, orbit around Earth.
 */
import { FRONT, ROOM, type Plan } from '../plan';

const SCRUBS = '#74b9ff';
const LAB = '#f5f6fa';

export function hospital(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['window', 3], ['board', 1], ['crossSign', 1], ['clock', 1]], [6, 12]);
  pl.hang('nw', [['window', 2], ['crossSign', 1], ['poster', 1]], [6, 12]);
  // a ward: beds against the back wall, curtains between, monitors beside
  for (let bi = 12; bi + 16 <= ROOM - 20; bi += 26) {
    if (!pl.add('hospitalBed', bi, 4, 14, 24, { patient: rng.chance(0.8), c: rng.pick(['#74b9ff', '#a29bfe', '#55efc4']) }, 0)) continue;
    pl.add('heartMonitor', bi + 15, 4, 5, 5, { v: rng.int(0, 9) }, 0);
    pl.add('ivStand', bi + 16, 14, 3, 3, {}, 0);
    if (bi > 12) pl.items.push({ kind: 'curtain', i: bi - 6, j: 4, a: 2, b: 26, p: {} });
    if (rng.chance(0.5)) pl.person(bi + 7, 32, rng.pick(['stand', 'chat'] as const), 3, { shirt: rng.chance(0.5) ? SCRUBS : LAB, glasses: rng.chance(0.4) });
  }
  // reception + waiting chairs near the front
  if (pl.add('shopCounter', 18, 64, 12, 30, { item: 'register', c: '#dfe6e9', axis: 'y' }, 0)) pl.person(13, 78, 'stand', 0, { shirt: SCRUBS });
  for (let wi = 50; wi + 30 <= FRONT + 4; wi += 34) {
    if (!pl.add('airportSeats', wi, 80, 30, 7, {}, 1)) continue;
    for (let k = 0; k < 3; k++) if (rng.chance(0.6)) pl.person(wi + 5 + k * 10, 84, rng.pick(['sit', 'phone'] as const), 1);
  }
  pl.person(rng.int(40, 90), FRONT + 4, 'walk', 0, { shirt: LAB, glasses: true }, { axis: 'i', from: 14, to: FRONT + 6, speed: 10 });
}

export function beauty(pl: Plan) {
  const { rng } = pl;
  // styling chairs facing mirrors, hair dryers, a nail bar and a wash station
  for (let at = 14; at + 18 <= ROOM - 14; at += 24) {
    if (!pl.artAt('ne', at, 'barberMirror')) continue;
    if (!pl.add('barberChair', at + 2, 16, 9, 9, { c: rng.pick(['#fd79a8', '#a29bfe', '#2d3436']) }, 0)) continue;
    if (rng.chance(0.85)) {
      pl.person(at + 6, 20, 'sit', 3, { type: rng.chance(0.7) ? 'woman' : 'man' });
      pl.person(at + 14, 22, 'cut', 3, { shirt: rng.pick(['#2d3436', '#fd79a8']), type: 'woman' });
    }
  }
  pl.hang('nw', [['poster', 3], ['neonSign', 1], ['plantHang', 1]], [8, 14]);
  pl.alongWall('nw', () => (rng.chance(0.6) ? ['dryerChair', 10, 10, { c: rng.pick(['#fd79a8', '#a29bfe']) }] : rng.chance(0.5) ? ['cosmeticShelf', 22, 7, { v: rng.int(0, 99) }] : null), 30);
  for (const it of pl.items.filter((i) => i.kind === 'dryerChair')) if (rng.chance(0.7)) pl.person(it.i + it.a - 3, it.j + 5, rng.pick(['sit', 'phone'] as const), 0, { type: 'woman' });
  if (pl.add('manicureTable', 54, 64, 20, 10, {}, 2)) {
    pl.person(64, 60, 'sit', 1, { type: 'woman', shirt: '#2d3436' });
    pl.person(64, 78, 'sit', 3, { type: 'woman' });
  }
  pl.spot('washBasin', 12, 10, [80, FRONT, 50, FRONT], {});
}

export function photo(pl: Plan) {
  const { rng } = pl;
  pl.add('backdrop', 36, 4, 52, 30, { c: rng.pick(['#f5f6fa', '#74b9ff', '#fdcb6e', '#2d3436', '#fd79a8']) }, 0);
  pl.person(62, 24, rng.pick(['dance', 'stand', 'chat'] as const), 1, { type: rng.chance(0.6) ? 'woman' : 'man', shirt: rng.pick(['#e84393', '#2d3436', '#f5f6fa', '#e17055']) }).z = 1;
  pl.add('softbox', 24, 24, 8, 8, { v: 0 }, 0);
  pl.add('softbox', 96, 24, 8, 8, { v: 1 }, 0);
  if (pl.add('tripodCamera', 60, 62, 6, 6, {}, 0)) pl.person(63, 70, 'standType', 3, { shirt: '#2d3436', hairStyle: rng.chance(0.5) ? 'cap' : undefined });
  pl.hang('nw', [['photo', 4], ['painting', 2], ['board', 1]], [4, 10]);
  if (pl.add('desk', 14, 86, 24, 12, { c: '#2d3436', monitors: 2, v: rng.int(0, 99) }, 0)) {
    pl.add('chair', 23, 100, 7, 7, { c: '#636e72' }, 0);
    pl.person(26, 103, 'typeBack', 3);
  }
  pl.spot('plant', 8, 8, [80, FRONT, 80, FRONT], { v: rng.int(0, 9) });
}

export function music(pl: Plan) {
  const { rng } = pl;
  pl.hang('nw', [['neonSign', 1], ['poster', 3], ['figureShelf', 1]], [6, 12]);
  // the recording booth behind glass, the control room in front
  pl.add('recordingBooth', 14, 4, 60, 34, { under: true }, 0);
  pl.items.push({ kind: 'drumKit', i: 24, j: 12, a: 12, b: 8, p: {} });
  pl.person(52, 20, 'guitar', 1, { shirt: rng.pick(['#2d3436', '#c0392b']), hairStyle: rng.pick(['long', 'afro', 'short'] as const) });
  pl.person(36, 26, 'chat', 1, { headphones: true });
  if (pl.add('mixingConsole', 28, 54, 40, 12, {}, 0)) {
    pl.person(40, 70, 'typeBack', 3, { headphones: true });
    if (rng.chance(0.7)) pl.person(58, 70, 'standType', 3);
  }
  pl.add('speaker', 18, 54, 10, 10, {}, 0);
  pl.add('speaker', 72, 54, 10, 10, {}, 0);
  pl.add('keyboardPiano', 90, 34, 24, 10, {}, 0);
  pl.person(102, 48, 'typeBack', 3);
  pl.spot('sofaY', 9, 26, [96, FRONT, 60, FRONT], { c: '#2d3436' });
}

export function library(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['window', 2], ['clock', 1], ['painting', 1]], [8, 16]);
  pl.alongWall('ne', () => ['bookshelf', 20, 7, { v: rng.int(0, 999), dark: true }], 6, ROOM - 6);
  pl.alongWall('nw', () => (rng.chance(0.85) ? ['bookshelf', 20, 7, { v: rng.int(0, 999), dark: true }] : null), 20, ROOM - 6);
  // free-standing shelf rows and reading tables
  for (const sj of [26, 46]) for (let si = 30; si + 20 <= FRONT; si += 26) pl.add('bookshelf', si, sj, 20, 7, { v: rng.int(0, 999), dark: true, island: true }, 1);
  for (const [ti, tj] of [[30, 70], [70, 70]]) {
    if (!pl.add('readingTable', ti, tj, 26, 12, {}, 2)) continue;
    for (const k of [5, 17]) if (rng.chance(0.75)) pl.person(ti + k, tj + 15, 'typeBack', 3, { glasses: rng.chance(0.5) });
    if (rng.chance(0.6)) pl.person(ti + 13, tj - 3, 'sit', 1);
  }
  pl.spot('libraryLadder', 6, 4, [20, 100, 10, 14], {});
  const arm = pl.spot('armchair', 10, 10, [90, FRONT, 86, FRONT], {});
  if (arm) pl.person(arm.i + 5, arm.j + 5, 'sit', 2, { glasses: true });
  pl.person(rng.int(30, 90), FRONT + 4, 'walk', 0, {}, { axis: 'i', from: 14, to: FRONT + 6, speed: 7 });
}

export function aquarium(pl: Plan) {
  const { rng } = pl;
  // giant tanks along both walls, a round tank and a jellyfish column in the middle
  pl.add('bigTank', 8, 3, 56, 10, { axis: 'x', v: rng.int(0, 99) }, 0);
  pl.add('bigTank', 68, 3, 52, 10, { axis: 'x', v: rng.int(0, 99), shark: true }, 0);
  pl.add('bigTank', 3, 20, 10, 52, { axis: 'y', v: rng.int(0, 99) }, 0);
  pl.add('roundTank', 54, 50, 18, 18, { v: rng.int(0, 99) }, 2);
  pl.add('jellyTank', 90, 70, 12, 12, {}, 2);
  for (let n = 0; n < 7; n++) pl.person(rng.int(20, FRONT), rng.int(18, FRONT), rng.pick(['stand', 'stand', 'phone'] as const), rng.pick([2, 3] as const), { kid: rng.chance(0.4) });
  pl.spot('bench', 20, 7, [20, FRONT, 84, FRONT], { c: '#2d3436', axis: 'x' });
}

export function orbit(pl: Plan) {
  const { rng } = pl;
  // open space: Earth turning below, an astronaut drifting and looking at it, satellites and craft
  pl.flat('earth', 20, 30, 80, 80, {});
  pl.items.push({ kind: 'floatingAstronaut', i: rng.int(30, 60), j: rng.int(20, 40), a: 6, b: 6, p: { v: 1 } });
  pl.items.push({ kind: 'satellite', i: rng.int(70, 100), j: rng.int(8, 30), a: 10, b: 10, p: { v: rng.int(0, 9) } });
  pl.items.push({ kind: 'satellite', i: rng.int(8, 30), j: rng.int(80, 104), a: 10, b: 10, p: { v: rng.int(0, 9) } });
  pl.items.push({ kind: 'spaceShuttle', i: rng.int(80, 96), j: rng.int(70, 90), a: 24, b: 10, p: {} });
  pl.items.push({ kind: 'stationModule', i: 6, j: 6, a: 40, b: 12, p: {} });
  // the astronaut the story is about, drifting above the planet
  pl.person(rng.int(40, 70), rng.int(40, 60), 'stand', rng.pick([0, 1] as const), { shirt: '#f5f6fa', hairStyle: 'helmet' }).z = 34;
  for (let n = 0; n < 2; n++) pl.items.push({ kind: 'floatingAstronaut', i: rng.int(10, 110), j: rng.int(10, 110), a: 6, b: 6, p: { v: n + 2 } });
}
