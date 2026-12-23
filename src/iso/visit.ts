/**
 * What changes every time you come back to a room: the message (story) and, outdoors, the weather.
 * The room itself stays the same for everyone; this layer is rolled on the client.
 */
import { STORIES } from '../../shared/world/iso/generate';
import { landmarkByKey } from '../../shared/world/landmarks';
import { Rng } from '../../shared/world/rng';
import type { Story } from '../../shared/world/types';
import type { IsoCell, IsoItem, IsoPerson } from '../../shared/world/iso/types';

const BRIDGES = new Set(['suspension', 'cableStayed', 'towerBridge', 'coveredBridge']);
/** Sometimes a mosque has mahya lights strung between its minarets, or a bridge has a banner. */
export function decorateMonument(it: IsoItem, rng: Rng): IsoItem {
  const p = it.p;
  if (p.arch === 'mosque' && Number(p.minarets ?? 0) >= 2 && p.k !== 'tajMahal' && rng.chance(0.5)) return { ...it, p: { ...p, mahya: rng.int(0, 7) } };
  if (BRIDGES.has(String(p.arch)) && rng.chance(0.5)) return { ...it, p: { ...p, banner: rng.int(0, 3) } };
  return it;
}

export type Weather = 'clear' | 'sunny' | 'cloudy' | 'rain' | 'snow' | 'icy' | 'windy' | 'fog' | 'sunset' | 'spring' | 'autumn' | 'night';
export const WEATHER_ICON: Record<Weather, string> = {
  night: '🌙', clear: '🌤️', sunny: '☀️', cloudy: '☁️', rain: '🌧️', snow: '❄️', icy: '🧊', windy: '💨', fog: '🌫️', sunset: '🌇', spring: '🌸', autumn: '🍂',
};

/** Ground types where snow would look out of place. */
const WARM = new Set(['sand', 'red', 'salt']);

export function rollWeather(cell: IsoCell, rng: Rng): Weather | null {
  if (!cell.outdoor || cell.room === 'orbit') return null;
  const warm = WARM.has(landmarkByKey(cell.landmark)?.ground ?? '');
  return rng.weighted([
    ['clear', 22], ['sunny', warm ? 30 : 16], ['cloudy', 14], ['rain', warm ? 3 : 13], ['snow', warm ? 0 : 7], ['icy', warm ? 0 : 4],
    ['windy', 8], ['fog', 6], ['sunset', 7], ['spring', 7], ['autumn', warm ? 2 : 8], ['night', 10],
  ] as const);
}

/** A fresh message for this visit, with names taken from the people who are actually there. */
export function rollStory(cell: IsoCell, people: IsoPerson[], weather: Weather | null, rng: Rng): Story {
  const humans = people.filter((p) => p.look.type === 'woman' || p.look.type === 'man').map((p) => p.name);
  const a = humans.length ? rng.pick(humans) : cell.story.a;
  const others = humans.filter((n) => n !== a);
  const b = others.length ? rng.pick(others) : cell.story.b;
  if (weather && weather !== 'clear' && rng.chance(0.4)) return { id: `weather_${weather}`, a, b };
  // the room's own surprise story (cake, portal, dino...) stays possible, alongside its usual pool
  if (rng.chance(0.25)) return cell.story;
  return { id: rng.pick(STORIES[cell.room]), a, b };
}
