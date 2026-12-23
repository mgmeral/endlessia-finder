/**
 * Group C landmark drawers: historic towns, famous streets, squares, crossings, stairways, walls,
 * flower fields, windmills and fountains. One drawer per `arch`, tuned by `p.style` and `p.k`.
 */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { hillTown } from './urban-hill';
import { amalfi, fields, fountain, kasbah, stairs, valletta, wall, windmills } from './urban-places';
import { bazaar, crossing, street } from './urban-street';

export function spritesC(p: Params): LandmarkSprite | null {
  switch (String(p.arch ?? '')) {
    case 'hillTown':
      return p.style === 'kasbah' ? kasbah() : p.style === 'amalfi' ? amalfi() : p.style === 'valletta' ? valletta() : hillTown(p);
    case 'street':
      return street(p);
    case 'bazaar':
      return bazaar(p);
    case 'crossing':
      return crossing(p);
    case 'stairs':
      return stairs(p);
    case 'wall':
      return wall(p);
    case 'fields':
      return fields(p);
    case 'windmills':
      return windmills(p);
    case 'fountain':
      return fountain(p);
    default:
      return null;
  }
}
