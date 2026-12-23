/** Fourth batch of monument drawers (see shared/world/rows4): one file per part of the list. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { sprites4A } from './a';
import { sprites4B } from './b';
import { sprites4C } from './c';
import { sprites4D } from './d';

export function landmarkSprite4(p: Params): LandmarkSprite | null {
  return sprites4A(p) ?? sprites4B(p) ?? sprites4C(p) ?? sprites4D(p);
}
