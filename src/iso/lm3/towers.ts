/**
 * Group A landmark drawers: lattice and observation towers, big wheels, clock towers, high-rises,
 * lighthouses, columns, triumphal arches, keeps and minarets, the Hollywood sign. One per `arch`.
 */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { keep, sign, triumphArch } from './urban-monuments';
import { highrise } from './urban-sky';
import { beacon, clockTower, column, ferrisWheel, latticeTower, obsTower } from './urban-towers';

export function spritesA(p: Params): LandmarkSprite | null {
  switch (p?.arch) {
    case 'latticeTower':
      return latticeTower(p);
    case 'ferrisWheel':
      return ferrisWheel(p);
    case 'clockTower':
      return clockTower(p);
    case 'highrise':
      return highrise(p);
    case 'obsTower':
      return obsTower(p);
    case 'beacon':
      return beacon(p);
    case 'column':
      return column(p);
    case 'triumphArch':
      return triumphArch(p);
    case 'keep':
      return keep(p);
    case 'sign':
      return sign();
    default:
      return null;
  }
}
