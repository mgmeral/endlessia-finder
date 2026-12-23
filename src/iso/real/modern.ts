import type { LandmarkSprite, Params } from '../landmarkProps';
import { beasts } from './modern-beasts';
import { halls } from './modern-halls';
import { statues } from './modern-statues';
import { towers } from './modern-towers';

/** Realistic redraws by arch; return null to fall back to the older drawer. */
export const modern: Record<string, (p: Params) => LandmarkSprite | null> = {
  statue: statues,
  ...towers,
  ...halls,
  ...beasts,
};
