/**
 * Fourth batch, part D (see shared/world/rows4/d.ts): Central Asia and the Caucasus, the Americas,
 * Oceania and the North Pole. Every drawer paints a whole-room scene over the footprint
 * [0, 0, 128, 84]: its own ground, water and scenery, the monument and the people and animals
 * that belong to the place. The back of the room is the low i / low j corner (top of the screen),
 * so backdrops (mountains, cliffs, skylines) stand along those two edges and the foreground runs
 * toward high i + j. Places that share a drawer are told apart by `p.style`.
 */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { cano, cave, cocora, colon, comuna, kuelap, laPaz, moray, niteroi, purmamarca, recoleta, sacsay, swing, yungas } from './d-andes';
import { aliNino, ashgabat, bakuTower, cascade, sheki, svan, tatev, timurid } from './d-asia';
import { coast } from './d-coast';
import { casaAzul, colonial, copan, monteverde, terraceWater, uxmal, vinales, xochimilco } from './d-meso';
import { alpine } from './d-peaks';
import { coney, fallingwater, grandCentral, griffith, jefferson, keyWest, libertyBell, montmorency, peggys, pikePlace, rockefeller, spiralMuseum, washington } from './d-usa';
import { cooberPedy, desert, devilsTower, geo, hoodoos, joshua, mesaVerde, narrows, polar, sedona, sequoia, threeSisters, wave, wetland } from './d-wild';

export function sprites4D(p: Params): LandmarkSprite | null {
  switch (p.arch) {
    case 'timuridD': return timurid(p);
    case 'ashgabatD': return ashgabat();
    case 'geoD': return geo(p);
    case 'shekiD': return sheki();
    case 'bakuTowerD': return bakuTower();
    case 'aliNinoD': return aliNino();
    case 'svanD': return svan();
    case 'tatevD': return tatev();
    case 'cascadeD': return cascade();
    case 'washingtonD': return washington();
    case 'jeffersonD': return jefferson();
    case 'libertyBellD': return libertyBell();
    case 'pikePlaceD': return pikePlace();
    case 'grandCentralD': return grandCentral();
    case 'rockefellerD': return rockefeller();
    case 'spiralMuseumD': return spiralMuseum();
    case 'coneyD': return coney();
    case 'griffithD': return griffith();
    case 'fallingwaterD': return fallingwater();
    case 'keyWestD': return keyWest();
    case 'peggysD': return peggys();
    case 'montmorencyD': return montmorency();
    case 'hoodooD': return hoodoos(p);
    case 'narrowsD': return narrows();
    case 'desertD': return desert(p);
    case 'joshuaD': return joshua();
    case 'sequoiaD': return sequoia();
    case 'devilsTowerD': return devilsTower();
    case 'mesaVerdeD': return mesaVerde();
    case 'wetlandD': return wetland(p);
    case 'sedonaD': return sedona();
    case 'waveD': return wave();
    case 'polarD': return polar(p);
    case 'alpineD': return alpine(p);
    case 'uxmalD': return uxmal();
    case 'xochimilcoD': return xochimilco();
    case 'casaAzulD': return casaAzul();
    case 'terraceWaterD': return terraceWater(p);
    case 'colonialD': return colonial(p);
    case 'copanD': return copan();
    case 'monteverdeD': return monteverde();
    case 'vinalesD': return vinales();
    case 'coastD': return coast(p);
    case 'niteroiD': return niteroi();
    case 'purmamarcaD': return purmamarca();
    case 'recoletaD': return recoleta();
    case 'colonD': return colon();
    case 'kuelapD': return kuelap();
    case 'sacsayD': return sacsay();
    case 'morayD': return moray();
    case 'laPazD': return laPaz();
    case 'yungasD': return yungas();
    case 'swingD': return swing();
    case 'canoD': return cano();
    case 'caveD': return cave(p);
    case 'cocoraD': return cocora();
    case 'comunaD': return comuna();
    case 'threeSistersD': return threeSisters();
    case 'cooberD': return cooberPedy();
  }
  return null;
}
