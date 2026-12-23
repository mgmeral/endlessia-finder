/** Realistic redraws of the first landmark batches, looked up by `arch` before the older drawers. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { ancient } from './ancient';
import { civic } from './civic';
import { modern } from './modern';
import { nature } from './nature';
import { sacred } from './sacred';

export function realSprite(p: Params): LandmarkSprite | null {
  if (p.k === 'hagiaSophia') return null; // has its own drawer
  const a = String(p.arch);
  return (sacred[a] ?? ancient[a] ?? modern[a] ?? civic[a] ?? nature[a])?.(p) ?? null;
}
