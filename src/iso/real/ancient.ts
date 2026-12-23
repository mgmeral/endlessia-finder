import type { LandmarkSprite, Params } from '../landmarkProps';
import { angkor, bagan, borobudur, greatWall, kailasa, meru, sigiriya, stepwell, whiteTemple } from './ancient-asia';
import { colosseum, greekTemple } from './ancient-classic';
import { anitkabir, facade, petra, theater } from './ancient-front';
import { gardens, hypostyle, lighthouse, pylonTemple, pyramid, sphinx, sphinxAvenue } from './ancient-egypt';
import { ruins } from './ancient-ruins';
import { basaltRuins, gobekli, heads, lalibela, lionGate, machuPicchu, meteora, moai, mound, stele, stepPyramid, stoneHouses, troy, underground } from './ancient-rock';

/** Realistic redraws by arch; return null to fall back to the older drawer. */
export const ancient: Record<string, (p: Params) => LandmarkSprite | null> = {
  greekTemple, colosseum, anitkabir, facade, petra, theater,
  angkor, bagan, borobudur, greatWall, kailasa, meru, sigiriya, stepwell, whiteTemple,
  ruins, basaltRuins, gobekli, heads, lalibela, lionGate, machuPicchu, meteora, moai, mound, stele, stepPyramid, stoneHouses, troy, underground,
  gardens, hypostyle, lighthouse, pylonTemple, pyramid, sphinx, sphinxAvenue,
};
