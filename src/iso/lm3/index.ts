/** Third batch of monument drawers (see shared/world/landmarks2.ts): one file per group. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { spritesA } from './towers';
import { spritesB } from './nature';
import { spritesC } from './towns';
import { spritesD } from './temples';
import { zeugma } from './zeugma';
import { edfu } from './edfu';
import { genghis } from './genghis';
import { landmarkSprite4 } from '../lm4';

export function landmarkSprite3(p: Params): LandmarkSprite | null {
  if (p.arch === 'mosaicMuseum') return zeugma(p);
  if (p.arch === 'edfuTemple') return edfu(p);
  if (p.arch === 'riderStatue') return genghis(p);
  return spritesA(p) ?? spritesB(p) ?? spritesC(p) ?? spritesD(p) ?? landmarkSprite4(p);
}
