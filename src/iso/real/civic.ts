/** Realistic redraws of bridges, stadiums, castles, palaces and towns by arch; null falls back to the older drawer. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { bridges } from './civic-bridges';
import { castles } from './civic-castles';
import { palaces } from './civic-palaces';
import { sites } from './civic-sites';
import { stadiums } from './civic-stadium';
import { towns } from './civic-towns';

export const civic: Record<string, (p: Params) => LandmarkSprite | null> = { ...bridges, ...stadiums, ...castles, ...palaces, ...towns, ...sites };
