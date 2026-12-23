/**
 * Dresses people for the weather of the visit. The room's people are deterministic (same for
 * everyone), but what they wear is rolled on the client together with the weather: umbrellas and
 * raincoats in the rain, sunglasses, shorts and skirts in the sun, coats, beanies and boots in the
 * snow, and a mix of shoes (sneakers, heels, dress shoes, boots, tall boots, sandals) everywhere.
 */
import type { Rng } from '../../shared/world/rng';
import type { CharacterLook } from '../../shared/world/types';
import type { IsoPose } from '../../shared/world/iso/types';
import type { Weather } from './visit';

type Look = CharacterLook;
type Shoe = NonNullable<Look['shoe']>;
type Top = NonNullable<Look['top']>;

const COATS = ['#2d3436', '#6d4c41', '#34495e', '#7f8c8d', '#8e44ad', '#16a085', '#c0392b', '#b33939', '#2c3e50', '#a1887f'];
const RAINCOATS = ['#f1c40f', '#e67e22', '#e74c3c', '#2980b9', '#27ae60', '#fd79a8'];
const UMBRELLAS = ['#2d3436', '#c0392b', '#2980b9', '#8e44ad', '#f1c40f', '#16a085', '#fd79a8', '#e67e22', 'rainbow', 'dots'];
const KNITS = ['#c0392b', '#2980b9', '#f1c40f', '#ecf0f1', '#8e44ad', '#27ae60', '#e67e22'];

/** Poses that keep a hand free and stand upright, so an umbrella can be held over the head. */
const UMBRELLA_POSES = new Set<IsoPose>(['stand', 'walk', 'chat', 'coffee', 'phone']);

const shoeFor = (rng: Rng, woman: boolean, w: Weather | null): Shoe => {
  if (w === 'snow' || w === 'icy') return rng.weighted([['boot', 5], ['tallBoot', woman ? 4 : 1], ['sneaker', 2], ['dress', 1]] as const);
  if (w === 'rain') return rng.weighted([['boot', 3], ['tallBoot', woman ? 3 : 1], ['sneaker', 3], ['dress', 2], ['heel', woman ? 1 : 0]] as const);
  if (w === 'sunny') return rng.weighted([['sneaker', 4], ['sandal', 4], ['heel', woman ? 2 : 0], ['dress', 1]] as const);
  return rng.weighted([['sneaker', 5], ['dress', 3], ['heel', woman ? 3 : 0], ['boot', 2], ['tallBoot', woman ? 1 : 0], ['sandal', w === 'spring' ? 1 : 0]] as const);
};

const topFor = (rng: Rng, w: Weather | null, outdoor: boolean): Top => {
  if (!outdoor) return rng.weighted([['tee', 4], ['shirt', 4], ['sweater', 2]] as const);
  switch (w) {
    case 'snow': case 'icy': return rng.weighted([['puffer', 5], ['coat', 4], ['sweater', 1]] as const);
    case 'rain': return rng.weighted([['raincoat', 3], ['coat', 4], ['sweater', 2], ['shirt', 1]] as const);
    case 'sunny': return rng.weighted([['tee', 7], ['shirt', 3]] as const);
    case 'autumn': case 'windy': return rng.weighted([['coat', 4], ['sweater', 4], ['shirt', 2], ['tee', 1]] as const);
    case 'fog': case 'cloudy': return rng.weighted([['sweater', 3], ['shirt', 3], ['coat', 2], ['tee', 2]] as const);
    case 'spring': return rng.weighted([['shirt', 4], ['tee', 3], ['sweater', 2], ['coat', 1]] as const);
    default: return rng.weighted([['tee', 4], ['shirt', 4], ['sweater', 2], ['coat', 1]] as const);
  }
};

/**
 * `keepShirt`: a uniform (doctor, inmate, chef...) chosen by the room kit; it is never covered by a
 * coat indoors, and outdoors only in rain or snow.
 */
export function dress(look: Look, pose: IsoPose, weather: Weather | null, outdoor: boolean, rng: Rng, keepShirt = false): Look {
  if (look.type !== 'woman' && look.type !== 'man') return look;
  const woman = look.type === 'woman';
  const w = outdoor ? weather : null;
  const out: Look = { ...look };
  const work = ['helmet', 'chef'].includes(look.hairStyle);

  let top = topFor(rng, w, outdoor);
  if (keepShirt && !(w === 'rain' || w === 'snow' || w === 'icy')) top = rng.chance(0.5) ? 'shirt' : 'tee';
  out.top = top;
  if (top === 'coat' || top === 'puffer') out.coat = rng.pick(COATS);
  if (top === 'raincoat') out.coat = rng.pick(RAINCOATS);

  const hot = w === 'sunny' || (w === 'clear' && rng.chance(0.4)) || (w === 'spring' && rng.chance(0.3));
  const cold = w === 'snow' || w === 'icy';
  if (woman) out.lower = cold ? (rng.chance(0.15) ? 'skirt' : 'pants') : rng.weighted([['pants', 4], ['skirt', hot ? 4 : 3], ['shorts', hot ? 3 : 0]] as const);
  else out.lower = !cold && hot && rng.chance(0.55) ? 'shorts' : 'pants';
  out.skirt = out.lower === 'skirt';
  if (out.lower !== 'pants' && (top === 'puffer' || top === 'coat') && !woman) out.lower = 'pants';

  out.shoe = work ? 'boot' : shoeFor(rng, woman, w);
  if (out.shoe === 'sandal' && (top === 'coat' || top === 'puffer')) out.shoe = 'sneaker';

  // accessories
  if (w === 'rain' && UMBRELLA_POSES.has(pose) && !look.kid && top !== 'raincoat' && rng.chance(0.85)) out.umbrella = rng.pick(UMBRELLAS);
  if (w === 'sunny' && rng.chance(0.18) && UMBRELLA_POSES.has(pose) && woman) out.umbrella = rng.pick(['#fd79a8', '#ffeaa7', '#f5f6fa', 'dots']); // a parasol
  if ((w === 'sunny' || w === 'clear' || w === 'spring' || (w === 'icy' && rng.chance(0.3))) && rng.chance(w === 'sunny' ? 0.55 : 0.25)) out.sunglasses = true;
  if (out.sunglasses) out.glasses = false;
  if (cold && !work && rng.chance(0.6)) out.beanie = rng.pick(KNITS);
  if ((cold || w === 'windy' || w === 'autumn') && rng.chance(cold ? 0.6 : 0.3)) out.scarf = rng.pick(KNITS);
  if (top === 'raincoat' && rng.chance(0.5) && !work) out.hairStyle = 'hood';
  return out;
}
