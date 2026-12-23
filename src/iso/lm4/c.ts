/**
 * Fourth batch, part C (see shared/world/rows4/c.ts): Africa and Asia. Every arch here is a whole
 * scene on the 128 x 84 footprint that paints its own ground, water and scenery, tuned per place
 * by `p.style` (unknown styles fall back to the first place of that drawer). Things are added to a
 * painter's list keyed by depth (i + j) and drawn back to front.
 */
import { type LandmarkSprite, type Params } from '../landmarkProps';
import { railMarket, indiaFort, mughal, cantilever, toyTrain } from './c-india';
import { buddhist, hinduTemple, newar, dzong } from './c-temples';
import { lakeLife } from './c-lakes';
import { memorial, shrine, japanStreet, modern } from './c-far';
import { fortWall, chinaWater, hongyadong, caveTemple, shaolin, tulou } from './c-china';
import { colorTown, robben, ghostTown, renaissance, mudTown, ice } from './c-town';
import { meroe, earth, aksum, safari, jungle, karst, gorge } from './c-wild';

// ================================================================= dispatch

export function sprites4C(p: Params): LandmarkSprite | null {
  switch (p.arch) {
    case 'pyramidFieldC': return meroe();
    case 'earthC': return earth(p);
    case 'steleFieldC': return aksum();
    case 'safariC': return safari(p);
    case 'jungleC': return jungle(p);
    case 'karstC': return karst(p);
    case 'gorgeC': return gorge(p);
    case 'colorTownC': return colorTown(p);
    case 'robbenC': return robben();
    case 'ghostTownC': return ghostTown();
    case 'renaissanceC': return renaissance();
    case 'mudTownC': return mudTown(p);
    case 'iceC': return ice(p);
    case 'fortWallC': return fortWall(p);
    case 'chinaWaterC': return chinaWater(p);
    case 'hongyadongC': return hongyadong();
    case 'caveTempleC': return caveTemple(p);
    case 'shaolinC': return shaolin();
    case 'tulouC': return tulou();
    case 'memorialC': return memorial(p);
    case 'shrineC': return shrine(p);
    case 'japanStreetC': return japanStreet(p);
    case 'modernC': return modern(p);
    case 'buddhistC': return buddhist(p);
    case 'railMarketC': return railMarket();
    case 'lakeLifeC': return lakeLife(p);
    case 'hinduTempleC': return hinduTemple(p);
    case 'indiaFortC': return indiaFort(p);
    case 'mughalC': return mughal(p);
    case 'cantileverC': return cantilever();
    case 'toyTrainC': return toyTrain();
    case 'newarC': return newar();
    case 'dzongC': return dzong();
    default: return null;
  }
}
