/**
 * Group D landmark drawers: halls, pagodas, torii and stupas of Asia, Stonehenge, rock-cut tombs,
 * aqueducts and bridges, sculptural museums, the Terracotta Army. One per `arch`.
 */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { pagoda, stupa, torii } from './urban-temples';
import { aqueduct, army, futurist, rockTombs, stoneCircle } from './urban-wonders';

export function spritesD(p: Params): LandmarkSprite | null {
  switch (p?.arch) {
    case 'pagoda':
      return pagoda(p);
    case 'torii':
      return torii(p);
    case 'stupa':
      return stupa(p);
    case 'stoneCircle':
      return stoneCircle();
    case 'rockTombs':
      return rockTombs(p);
    case 'aqueduct':
      return aqueduct(p);
    case 'futurist':
      return futurist(p);
    case 'army':
      return army();
    default:
      return null;
  }
}
