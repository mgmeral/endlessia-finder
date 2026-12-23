import type { LandmarkSprite, Params } from '../landmarkProps';
import { domeChurch } from './sacred-church';
import { lasLajas, sumela } from './sacred-cliff';
import { gothic, hallgrim, sagrada, stave } from './sacred-gothic';
import { mosque } from './sacred-mosque';
import { onionChurch } from './sacred-onion';
import { kaaba, seljuk } from './sacred-stone';

/** Realistic redraws by arch; return null to fall back to the older drawer. */
export const sacred: Record<string, (p: Params) => LandmarkSprite | null> = { mosque, domeChurch, gothic, sagrada, hallgrim, stave, onion: onionChurch, sumela, lasLajas, seljuk, kaaba };
