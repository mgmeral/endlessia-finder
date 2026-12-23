import type { LandmarkSprite, Params } from '../landmarkProps';
import { canyon, cappadocia, hexColumns, hills, rainbowHills, saltFlat, slotCanyon } from './nature-rock';
import { dragonTrees, geyser, mountainGate, pamukkale, pillars, riceTerraces, waterfall } from './nature-wet';

/** Realistic redraws by arch; return null to fall back to the older drawer. */
export const nature: Record<string, (p: Params) => LandmarkSprite | null> = {
  waterfall: (p) => waterfall(p),
  cappadocia: (p) => cappadocia(p),
  pamukkale: (p) => pamukkale(p),
  canyon: (p) => canyon(p),
  pillars: (p) => pillars(p),
  saltFlat: (p) => saltFlat(p),
  slotCanyon: (p) => slotCanyon(p),
  rainbowHills: (p) => rainbowHills(p),
  hexColumns: (p) => hexColumns(p),
  geyser: (p) => geyser(p),
  hills: (p) => hills(p),
  dragonTrees: (p) => dragonTrees(p),
  mountainGate: (p) => mountainGate(p),
  riceTerraces: (p) => riceTerraces(p),
};
