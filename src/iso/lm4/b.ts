/**
 * Fourth batch, part B: drawers for the places of shared/world/rows4/b.ts (Central and Eastern
 * Europe, the Balkans, Greece and Cyprus, the Nordics, Egypt, Arabia, the Levant, the Maghreb).
 * Every drawer paints a whole scene on its ARCH4B footprint, back to front, light from the upper
 * right (+i faces lighter than +j faces). Deterministic: noise comes from h2, never Math.random.
 */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { checkpoint, falls, goldenRoof, jungfrau, landwasser, miniWorld, museumIsland, opera } from './b-alps';
import { boneChurch, chainBridge, crosses, loveTunnel, metro, oldSquare, potemkin, pragueCastle, trakai, ufoBridge } from './b-east';
import { capeTemple, cave, geysers, gothicMosque, panathenaic, peninsulaTown, romanSite, sebilj } from './b-south';
import { arcticTown, atlanticRoad, blackBeach, cityHall, dragonBridge, gibraltar, globeCape, guaita, iceHotel, serpentine, trolltunga, vigeland } from './b-nordic';
import { bibliotheca, djoser, gulfOldTown, hegra, hormuz, kandovan, kingdom, marina, nizwa, philae, sanaa, sinai, whiteDesert } from './b-orient';
import { bahai, citadel, essaouira, majorelle, masada, matmata, nativity, sepulchre, umayyad, ziggurat } from './b-levant';
import { ARCH4B } from '../../../shared/world/rows4/b';

type Arch = keyof typeof ARCH4B;

const REG: Partial<Record<Arch, (p: Params) => LandmarkSprite>> = {
  miniWorldB: miniWorld, museumIslandB: museumIsland, checkpointB: checkpoint, fallsB: falls,
  jungfrauB: jungfrau, landwasserB: landwasser, goldenRoofB: goldenRoof, operaB: opera, pragueCastleB: pragueCastle, boneChurchB: boneChurch, ufoBridgeB: ufoBridge, chainBridgeB: chainBridge,
  oldSquareB: oldSquare, crossesB: crosses, trakaiB: trakai, loveTunnelB: loveTunnel, potemkinB: potemkin, metroB: metro, geysersB: geysers, panathenaicB: panathenaic, capeTempleB: capeTemple, gothicMosqueB: gothicMosque, sebiljB: sebilj,
  romanSiteB: romanSite, peninsulaTownB: peninsulaTown, caveB: cave, dragonBridgeB: dragonBridge, serpentineB: serpentine, cityHallB: cityHall, iceHotelB: iceHotel, trolltungaB: trolltunga, atlanticRoadB: atlanticRoad, globeCapeB: globeCape, vigelandB: vigeland, arcticTownB: arcticTown,
  guaitaB: guaita, gibraltarB: gibraltar, djoserB: djoser, philaeB: philae, whiteDesertB: whiteDesert, bibliothecaB: bibliotheca, sinaiB: sinai, marinaB: marina, gulfOldTownB: gulfOldTown, kingdomB: kingdom, hegraB: hegra, nizwaB: nizwa,
  sanaaB: sanaa, hormuzB: hormuz, zigguratB: ziggurat, masadaB: masada, bahaiB: bahai, nativityB: nativity, sepulchreB: sepulchre, umayyadB: umayyad, citadelB: citadel, essaouiraB: essaouira, majorelleB: majorelle, matmataB: matmata,
  blackBeachB: blackBeach,
  kandovanB: kandovan,
};

export function sprites4B(p: Params): LandmarkSprite | null {
  const fn = REG[p?.arch as Arch];
  return fn ? fn(p) : null;
}
