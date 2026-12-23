/**
 * Visitors at real-world landmarks. Unlike the rest of the world (deterministic and shared), the
 * crowd is rolled on the client from a per-page-load seed: every visitor, every visit, meets
 * different people - tour groups, photographers, strollers and the odd surprise.
 */
import { landmarkByKey } from '../../shared/world/landmarks';
import { isLand } from '../../shared/world/iso/kits/landmark';
import { makeLook } from '../../shared/world/build';
import { FRONT } from '../../shared/world/iso/plan';
import { hash, Rng } from '../../shared/world/rng';
import type { Facing, IsoCell, IsoItem, IsoPerson, IsoPose } from '../../shared/world/iso/types';

const SESSION = (Math.random() * 0xffffffff) >>> 0;

const WOMEN = ['Ece', 'Zeynep', 'Elif', 'Ayşe', 'Lena', 'Olga', 'Sofia', 'Yuki', 'Mei', 'Ana', 'Marie', 'Nora', 'Lucía', 'Defne', 'Hana', 'Amara', 'Priya'];
const MEN = ['Mert', 'Can', 'Emre', 'Deniz', 'Max', 'Ivan', 'Luca', 'Kenji', 'Chen', 'Pedro', 'Hugo', 'Omar', 'Kerem', 'Jonas', 'Arda', 'Raj', 'Kofi'];
const GUIDE_SHIRTS = ['#e74c3c', '#f1c40f', '#00b894', '#0984e3'];
const MIN = 6;
/** Every room shows at least this many people (orbit excepted). */
const MIN_PEOPLE = 10;
const MAX = 120;

export function crowdFor(cell: IsoCell, seed = SESSION): IsoPerson[] {
  const lm = landmarkByKey(cell.landmark);
  if (!lm) return [];
  const rng = new Rng(hash(seed, cell.x, cell.y));
  const mon = cell.items.find((i) => i.kind === 'monument');
  const solid = cell.items.filter((i) => i.kind !== 'monument' && !['waterFloor', 'road', 'rug'].includes(i.kind) && i.p.z == null);
  const ahead = (i: number, j: number) => !mon || i >= mon.i + mon.a + 3 || j >= mon.j + mon.b + 3;
  const pools = cell.items.filter((i) => i.kind === 'waterFloor');
  const wet = (i: number, j: number) => pools.some((it) => i >= it.i - 2 && i < it.i + it.a + 2 && j >= it.j - 2 && j < it.j + it.b + 2);
  const hits = (i: number, j: number, it: IsoItem) => i > it.i - 3 && i < it.i + it.a + 3 && j > it.j - 3 && j < it.j + it.b + 3;
  /** Free standing spot: on land, in front of the monument (so depth sorting stays right), off props. */
  const ok = (i: number, j: number) =>
    i >= MIN && j >= MIN && i <= MAX && j <= MAX && isLand(lm.ground, i, j) && !wet(i, j) && ahead(i, j) && !solid.some((it) => hits(i, j, it));
  const people: IsoPerson[] = [];
  const taken = (i: number, j: number) => people.some((p) => !p.walk && Math.abs(p.i - i) < 5 && Math.abs(p.j - j) < 5);
  const spot = (): [number, number] | null => {
    for (let t = 0; t < 40; t++) {
      const i = rng.int(MIN, MAX);
      const j = rng.int(MIN, MAX);
      if (ok(i, j) && !taken(i, j)) return [i, j];
    }
    return null;
  };
  const add = (i: number, j: number, pose: IsoPose, facing: Facing, hints: Parameters<typeof makeLook>[1] = {}, walk?: IsoPerson['walk']) => {
    const look = makeLook(rng, hints);
    const name = look.type === 'robot' ? 'Botto' : look.type === 'dino' ? 'Rex' : rng.pick(look.type === 'woman' ? WOMEN : MEN);
    people.push({ name, i, j, pose, facing, look, phase: rng.next(), walk });
  };
  // the monument is up and to the left: people look at it by facing -X or -Y
  const toward = (): Facing => (rng.chance(0.5) ? 2 : 3);

  // a tour group gathered round a guide with a bright shirt
  const groups = rng.weighted([[0, 2], [1, 5], [2, 2]] as const);
  for (let g = 0; g < groups; g++) {
    const at = spot();
    if (!at) break;
    const [gi, gj] = at;
    add(gi, gj, 'chat', rng.pick([2, 3] as const), { shirt: rng.pick(GUIDE_SHIRTS), hairStyle: rng.chance(0.5) ? 'cap' : undefined });
    const n = rng.int(3, 6);
    for (let k = 0; k < n; k++) {
      const i = gi + rng.int(3, 12);
      const j = gj + rng.int(3, 12);
      if (ok(i, j) && !taken(i, j)) add(i, j, rng.pick(['stand', 'stand', 'phone', 'coffee'] as const), rng.pick([2, 3] as const), { kid: rng.chance(0.15) });
    }
  }
  // photographers, chatting friends, families
  for (let n = rng.int(3, 7); n > 0; n--) {
    const at = spot();
    if (!at) break;
    const kind = rng.weighted([['photo', 4], ['pair', 3], ['family', 2], ['alone', 2]] as const);
    if (kind === 'photo') add(at[0], at[1], 'phone', toward());
    else if (kind === 'alone') add(at[0], at[1], rng.pick(['stand', 'coffee'] as const), toward());
    else if (kind === 'pair') {
      add(at[0], at[1], 'chat', 0);
      if (ok(at[0] + 7, at[1])) add(at[0] + 7, at[1], rng.pick(['chat', 'coffee', 'phone'] as const), 2);
    } else {
      add(at[0], at[1], 'stand', toward());
      for (const [di, dj] of [[5, 2], [2, 5]]) if (ok(at[0] + di, at[1] + dj)) add(at[0] + di, at[1] + dj, 'stand', toward(), { kid: true });
    }
  }
  // strollers along open lanes: keep trying random lines until enough of them walk
  const wantWalkers = rng.int(3, 5);
  let walkers = 0;
  for (let tries = 0; tries < 80 && walkers < wantWalkers; tries++) {
    const axis = rng.chance(0.5) ? 'i' : 'j';
    const fixed = rng.int(MIN + 4, MAX);
    let lo = -1;
    let best: [number, number] | null = null;
    for (let k = MIN; k <= MAX + 1; k++) {
      const good = k <= MAX && (axis === 'i' ? ok(k, fixed) : ok(fixed, k));
      if (good && lo < 0) lo = k;
      if (!good && lo >= 0) {
        if (!best || k - lo > best[1] - best[0]) best = [lo, k - 1];
        lo = -1;
      }
    }
    if (!best || best[1] - best[0] < 18) continue;
    walkers++;
    const start = rng.int(best[0], best[1]);
    // now and then a surprise strolls by
    const type = rng.chance(0.06) ? ('dino' as const) : rng.chance(0.05) ? ('robot' as const) : undefined;
    add(axis === 'i' ? start : fixed, axis === 'j' ? start : fixed, 'walk', axis === 'i' ? 0 : 1, type ? { type } : {}, {
      axis, from: best[0], to: best[1], speed: rng.int(6, 12),
    });
  }
  // never fewer than MIN_PEOPLE: fill up with sightseers standing around
  for (let t = 0; t < 30 && people.length < MIN_PEOPLE; t++) {
    const at = spot();
    if (!at) break;
    add(at[0], at[1], rng.pick(['stand', 'phone', 'coffee', 'chat'] as const), toward(), { kid: rng.chance(0.12) });
  }
  // swimmers in the warm pools
  for (const pool of cell.items.filter((i) => i.kind === 'waterFloor' && lm.arch === 'pamukkale'))
    for (let n = rng.int(2, 5); n > 0; n--) add(pool.i + rng.int(4, pool.a - 4), pool.j + rng.int(3, pool.b - 3), 'swim', rng.pick([0, 1, 2, 3] as const));
  return people;
}

/**
 * Passers-by for ordinary rooms, different on every visit: a few always stroll the front aisles
 * (which the room generator keeps clear, so they never cut through furniture), and more join until
 * the room has at least MIN_PEOPLE people (`have` = people the room already has). City traffic
 * gets pedestrians on its two pavements instead.
 */
export function passersBy(cell: IsoCell, seed: number, have = 0): IsoPerson[] {
  if (cell.landmark || cell.room === 'orbit') return [];
  const rng = new Rng(hash(seed, cell.x, cell.y, 7));
  const out: IsoPerson[] = [];
  const person = (i: number, j: number, pose: IsoPose, facing: Facing, walk?: IsoPerson['walk']) => {
    const look = makeLook(rng, rng.chance(0.03) ? { type: 'dino' } : {});
    const name = look.type === 'robot' ? 'Botto' : look.type === 'dino' ? 'Rex' : rng.pick(look.type === 'woman' ? WOMEN : MEN);
    out.push({ name, look, pose, facing, phase: rng.next(), i, j, walk });
  };
  if (cell.room === 'traffic') {
    // pavements on both sides of the road (j 8-26 behind it, 88-100 in front)
    for (let n = Math.max(0, MIN_PEOPLE - have); n > 0; n--) {
      const back = rng.chance(0.4);
      const j = back ? rng.int(10, 24) : rng.int(90, 100);
      const pos = rng.int(10, 110);
      if (rng.chance(0.75)) person(pos, j, 'walk', 0, { axis: 'i', from: 4, to: 120, speed: rng.int(6, 13) });
      else person(pos, j, rng.pick(['stand', 'phone', 'coffee'] as const), rng.pick([0, 1, 2, 3] as const));
    }
    return out;
  }
  // one or two always stroll the front aisle, as before
  const aisle = rng.weighted([[0, 1], [1, 2]] as const);
  for (let n = 0; n < aisle; n++) {
    const alongI = rng.chance(0.5);
    const lane = FRONT + rng.int(6, 10);
    const pos = rng.int(20, FRONT);
    person(alongI ? pos : lane, alongI ? lane : pos, 'walk', alongI ? 0 : 1, { axis: alongI ? 'i' : 'j', from: 14, to: FRONT + 10, speed: rng.int(8, 15) });
  }
  // the rest stand or stroll on the open floor inside the room, clear of furniture and of each other
  const need = MIN_PEOPLE - have - aisle;
  if (need <= 0) return out;
  const solid = cell.items.filter((i) => !['rug', 'road'].includes(i.kind) && i.p.z == null && !i.p.under);
  // busy rooms have little floor: the clearance shrinks pass by pass until everyone fits
  let gap = 4;
  const hits = (i: number, j: number) => solid.some((it) => i > it.i - gap && i < it.i + it.a + gap && j > it.j - gap && j < it.j + it.b + gap);
  const crowded = (i: number, j: number) =>
    [...cell.people, ...out].some((p) => !p.walk && Math.abs(p.i - i) < gap + 3 && Math.abs(p.j - j) < gap + 3);
  const free = (i: number, j: number) => i >= 8 && j >= 8 && i <= FRONT && j <= FRONT && !hits(i, j) && !crowded(i, j);
  let placed = 0;
  for (let t = 0; t < 600 && placed < need; t++) {
    if (t === 200) gap = 2;
    if (t === 400) gap = 1;
    const i = rng.int(10, FRONT);
    const j = rng.int(10, FRONT);
    if (!free(i, j)) continue;
    // a short stroll if there is a clear run, otherwise standing (chatting, on the phone, a coffee)
    const axis = rng.chance(0.5) ? 'i' : 'j';
    let lo = axis === 'i' ? i : j;
    let hi = lo;
    while (lo > 10 && (axis === 'i' ? !hits(lo - 1, j) : !hits(i, lo - 1))) lo--;
    while (hi < FRONT && (axis === 'i' ? !hits(hi + 1, j) : !hits(i, hi + 1))) hi++;
    if (hi - lo >= 24 && rng.chance(0.45))
      person(i, j, 'walk', axis === 'i' ? 0 : 1, { axis, from: lo, to: hi, speed: rng.int(5, 10) });
    else person(i, j, rng.pick(['stand', 'phone', 'chat', 'coffee'] as const), rng.pick([0, 1, 2, 3] as const));
    placed++;
  }
  return out;
}
