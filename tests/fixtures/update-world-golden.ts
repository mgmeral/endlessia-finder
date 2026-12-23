/**
 * Rewrites tests/fixtures/world-golden.json from the current generator.
 *
 *   npm run test:golden:update
 *
 * Only after a deliberate change to the world rules, together with a WORLD_VERSION bump
 * (shared/world/constants.ts): the golden test fails on purpose when either one changes alone.
 */
import { writeFileSync } from 'node:fs';
import { LANDMARKS, WORLD_VERSION, generateIsoCell, mapCellOf } from '../../shared/world';
import { fingerprint } from '../helpers/world';
import { GOLDEN_COORDS } from './golden-coords';

// one real landmark on the world map, located through the map layout itself
const lm = LANDMARKS.map((l) => ({ key: l.key, at: mapCellOf(l.key) })).find((l) => l.at)!;
const coords = [...GOLDEN_COORDS, { x: lm.at!.x, y: lm.at!.y, mode: 'map' as const, why: `world map landmark ${lm.key}` }];

const cells = coords.map(({ x, y, mode, why }) => ({ x, y, mode, why, ...fingerprint(generateIsoCell(x, y, mode)) }));
const file = new URL('./world-golden.json', import.meta.url);
writeFileSync(file, JSON.stringify({ worldVersion: WORLD_VERSION, cells }, null, 2) + '\n');
console.log(`world-golden.json: ${cells.length} cells, WORLD_VERSION ${WORLD_VERSION}`);
