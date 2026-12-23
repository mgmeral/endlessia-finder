import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { CHUNK, WORLD_VERSION, cellKey, generateIsoCell, type IsoCell, type WorldMode } from '../shared/world';

/**
 * One shared world for everybody. A chunk (8x8 cells) is generated once, written to disk,
 * and from then on served from memory/disk. Generation is deterministic, so even a lost
 * cache rebuilds the exact same world.
 */
const DIR = path.resolve('data', 'world', `v${WORLD_VERSION}`);
mkdirSync(DIR, { recursive: true });
/** The world map mode keeps its own chunks next to the endless world's. */
const dirOf = (mode: WorldMode) => (mode === 'map' ? path.join(DIR, 'map') : DIR);

const MAX_CHUNKS_IN_MEMORY = 512;
const memory = new Map<string, Map<string, IsoCell>>();
let generatedChunks = 0;
let diskHits = 0;

function loadChunk(cx: number, cy: number, mode: WorldMode): Map<string, IsoCell> {
  const key = `${mode === 'map' ? 'm' : ''}${cx}_${cy}`;
  const hit = memory.get(key);
  if (hit) {
    memory.delete(key);
    memory.set(key, hit); // LRU bump
    return hit;
  }
  const file = path.join(dirOf(mode), `${cx}_${cy}.json`);
  let cells: IsoCell[];
  if (existsSync(file)) {
    cells = JSON.parse(readFileSync(file, 'utf8'));
    diskHits++;
  } else {
    cells = [];
    for (let y = cy * CHUNK; y < (cy + 1) * CHUNK; y++)
      for (let x = cx * CHUNK; x < (cx + 1) * CHUNK; x++) cells.push(generateIsoCell(x, y, mode));
    mkdirSync(dirOf(mode), { recursive: true }); // survives the cache folder being wiped while running
    writeFileSync(file, JSON.stringify(cells));
    generatedChunks++;
  }
  const map = new Map(cells.map((c) => [cellKey(c.x, c.y), c]));
  memory.set(key, map);
  if (memory.size > MAX_CHUNKS_IN_MEMORY) memory.delete(memory.keys().next().value!);
  return map;
}

export function getCell(x: number, y: number, mode: WorldMode = 'endless'): IsoCell {
  const cx = Math.floor(x / CHUNK);
  const cy = Math.floor(y / CHUNK);
  return loadChunk(cx, cy, mode).get(cellKey(x, y))!;
}

export const storeStats = () => ({ chunksInMemory: memory.size, generatedChunks, diskHits });
