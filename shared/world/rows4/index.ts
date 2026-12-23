/**
 * Fourth batch of real-world landmarks (the 371-place list completing the set to about a thousand),
 * written in four parts. Each part brings its own drawers (src/iso/lm4/<part>.ts) whose arch names end
 * in the part's letter, with their footprints here.
 */
import type { Landmark, LandmarkGround } from '../landmarks';
import { ARCH4A, ROWS4A } from './a';
import { ARCH4B, ROWS4B } from './b';
import { ARCH4C, ROWS4C } from './c';
import { ARCH4D, ROWS4D } from './d';

export const ARCH4 = { ...ARCH4A, ...ARCH4B, ...ARCH4C, ...ARCH4D } as const;
export type LandmarkArch4 = keyof typeof ARCH4;

type Row = [string, string, string, string, string, Landmark['arch'], LandmarkGround, Landmark['p']?];
export const ROWS4 = [...ROWS4A, ...ROWS4B, ...ROWS4C, ...ROWS4D] as unknown as Row[];
