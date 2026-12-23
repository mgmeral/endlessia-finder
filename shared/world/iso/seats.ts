/**
 * Last pass over a furnished room: nobody sits on air. Whoever is on a seat sits, and whoever sits
 * without one gets a chair (or stands up when there is no room for it).
 */
import type { RoomKind } from '../types';
import { FLAT_KINDS } from './flat';
import type { Plan } from './plan';
import type { IsoPerson, IsoPose } from './types';

const SEATS = new Set([
  'chair', 'sofa', 'sofaY', 'bench', 'beanbag', 'armchair', 'cinemaSeat', 'planeSeat', 'lounger', 'airportSeats', 'barberChair',
  'dryerChair', 'rockingChair', 'ceoChair', 'weightBench', 'examCouch', 'bunkBed', 'cubicle',
]);
/** The same thing done sitting down. */
const SITTING: Partial<Record<IsoPose, IsoPose>> = { stand: 'sit', chat: 'sitChat', phone: 'sitPhone', coffee: 'sitCoffee' };
const NEEDS_SEAT = new Set<IsoPose>(['sit', 'typeBack']);
/** Things people do stand in, on or under. */
const OPEN = new Set(['carLift', 'scaffold', 'hotAirBalloon', 'poolFloat', 'monument', 'fence', 'floatingAstronaut', 'metroTrain', 'crows']);
const IDLE = new Set<IsoPose>(['stand', 'chat', 'phone', 'coffee', 'fix']);
/** Chair corner relative to the sitter, by facing: the back rest is behind them. */
const CHAIR_AT = [[-5, -3], [-3, -5], [-3, -3], [-3, -3]] as const;
const STYLE: Partial<Record<RoomKind, Record<string, string | boolean>>> = {
  prison: { c: '#8a949b', wood: true }, clinic: { c: '#2d3436' }, server: { c: '#3d4452' }, space: { c: '#dfe6e9' }, ailab: { c: '#636e72' },
  music: { c: '#2d3436' }, meeting: { c: '#3d4452' }, beauty: { c: '#d9a0b4', wood: true },
};

const onSeat = (pl: Plan, p: IsoPerson, m: number) =>
  pl.items.some((it) => SEATS.has(it.kind) && p.i > it.i - m && p.i < it.i + it.a + m && p.j > it.j - m && p.j < it.j + it.b + m);

export function settle(pl: Plan, room: RoomKind) {
  for (const p of pl.people) {
    if (p.walk || p.z) continue;
    if (IDLE.has(p.pose)) {
      // nobody stands inside a container or a tent: step out in front of it
      const it = pl.items.find((o) => !SEATS.has(o.kind) && !OPEN.has(o.kind) && !o.p.under && !FLAT_KINDS.has(o.kind) && p.i > o.i && p.i < o.i + o.a && p.j > o.j && p.j < o.j + o.b);
      if (it) p.j = it.j + it.b + 3;
    }
    if (onSeat(pl, p, 0)) p.pose = SITTING[p.pose] ?? p.pose;
    else if (NEEDS_SEAT.has(p.pose) && !onSeat(pl, p, 3)) {
      const [di, dj] = CHAIR_AT[p.facing];
      if (!pl.add('chair', p.i + di, p.j + dj, 7, 7, { ...(STYLE[room] ?? { c: '#8b5e3c', wood: true }), facing: p.facing }, 0)) p.pose = 'stand';
    }
  }
}
