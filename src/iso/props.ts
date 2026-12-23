/**
 * Isometric prop registry: maps an item kind to its drawing. Every prop is drawn once per look (and
 * per animation frame), outlined, and cached. The anchor (gx, gy) is the prop's back-bottom corner:
 * the screen position of the tile point (i, j) where the layout placed it.
 */
import type { IsoItem } from '../../shared/world/iso/types';
import { serviceSprite } from './serviceProps';
import { shopSprite } from './shopProps';
import { travelSprite } from './travelProps';
import { productionSprite } from './productionProps';
import { funSprite } from './funProps';
import { natureSprite } from './natureProps';
import { lastSprite } from './lastProps';
import { prisonSprite } from './prisonProps';
import { clinicSprite } from './clinicProps';
import { ambientSprite } from './ambientProps';
import { farmSprite } from './farmProps';
import { extraSprite, landmarkSprite } from './landmarkProps';
import { chapterSprite } from './chapterProps';
import { officeBookshelf, officeCabinet, officeChair, officeCooler, officeDesk, officePlant } from './officeProps';
import { bench } from './furniture-street';
import {
  aquarium, arcade, beanbag, cafeTable, cakeTable, cat, ceoChair, ceoDesk, coffeeTable, counter, cubicle, fridge, globe, locker, mainframe,
  meetingTable, pingpong, pizzaBox, portal, printer, rack, retroDesk, sofa, standDesk, tapeDrive, tvStand, vending,
} from './furniture-office';

export interface PropSprite {
  frames: HTMLCanvasElement[];
  fps: number;
  gx: number;
  gy: number;
}

const cache = new Map<string, PropSprite>();
export function propSprite(it: IsoItem): PropSprite | null {
  const key = it.kind + JSON.stringify(it.p) + it.a + it.b;
  const hit = cache.get(key);
  if (hit) return hit;
  const alongY = it.p.axis === 'y';
  const p = it.p;
  let s: PropSprite | null = null;
  switch (it.kind) {
    case 'desk': s = officeDesk(p); break;
    case 'retroDesk': s = retroDesk(p); break;
    case 'standDesk': s = standDesk(p); break;
    case 'cubicle': s = cubicle(p); break;
    case 'chair': s = officeChair(p); break;
    case 'ceoChair': s = ceoChair(p); break;
    case 'sofa': s = sofa(p); break;
    case 'coffeeTable': s = coffeeTable(); break;
    case 'cafeTable': s = cafeTable(p); break;
    case 'meetingTable': s = meetingTable(it); break;
    case 'bookshelf': s = officeBookshelf(p, alongY); break;
    case 'cabinet': s = officeCabinet(p, alongY); break;
    case 'locker': s = locker(p, alongY); break;
    case 'plant': s = officePlant(p); break;
    case 'printer': s = printer(); break;
    case 'cooler': s = officeCooler(); break;
    case 'counter': s = counter(p, alongY); break;
    case 'fridge': s = fridge(p, alongY); break;
    case 'vending': s = vending(p, alongY); break;
    case 'rack': s = rack(p); break;
    case 'bench': s = bench(p, alongY); break;
    case 'mainframe': s = mainframe(p); break;
    case 'tapeDrive': s = tapeDrive(); break;
    case 'tvStand': s = tvStand(p); break;
    case 'beanbag': s = beanbag(p); break;
    case 'arcade': s = arcade(p, alongY); break;
    case 'pizzaBox': s = pizzaBox(p); break;
    case 'pingpong': s = pingpong(); break;
    case 'ceoDesk': s = ceoDesk(p); break;
    case 'aquarium': s = aquarium(); break;
    case 'globe': s = globe(); break;
    case 'cakeTable': s = cakeTable(); break;
    case 'portal': s = portal(); break;
    case 'cat': s = cat(p); break;
    // trees with a species (set per visit by ambient.ts) and the animals, boats and local props
    default: s = (it.kind !== 'tree' || it.p.species ? ambientSprite(it) : null) ?? shopSprite(it) ?? serviceSprite(it) ?? travelSprite(it) ?? productionSprite(it) ?? funSprite(it) ?? natureSprite(it) ?? lastSprite(it) ?? prisonSprite(it) ?? clinicSprite(it) ?? farmSprite(it) ?? landmarkSprite(it) ?? extraSprite(it) ?? chapterSprite(it);
  }
  if (s) cache.set(key, s);
  return s;
}
