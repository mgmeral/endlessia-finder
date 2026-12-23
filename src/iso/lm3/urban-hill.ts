/**
 * Historic towns (`hillTown`): a relief is shaped first, then every house is built on it by itself:
 * its own height, material, windows, roof and street door. Styles differ in palette, massing and in
 * the features that make each place known. Shared drawing tools come from urban-kit.ts.
 */
import { P, type LandmarkSprite, type Params } from '../landmarkProps';
import { dome3, drum3 } from '../fine';
import { h2, type C2 } from '../raster';
import {
  SEA, flicker, flickering, type Flickers,
  LEFT, RIGHT, ashlar, backdrop, balconyY, brick, brackets, car, clockOn, crowd, cypress, front, gableX, gableY, hull, lampPost, merlons,
  noise, palm, pick, pine, plain, planks, plaster, prop, rendered, rocky, rod, rubble, sail, shade, solid, spire, still, strata, sweepRoof, terrain, tiles, tree, turn, wallX, wallY, water, masonry,
  type Front, type Paint, type Tile, type Win, px,
} from './urban-kit';

type Roof = 'flat' | 'pitch' | 'gable' | 'thatch' | 'sweep';
type Mat = 'plaster' | 'stone' | 'mud' | 'brick' | 'plank' | 'rubble' | 'board';
interface Town {
  walls: string[];
  roofs?: string[];
  roof: Roof;
  tile?: Tile;
  mat: Mat;
  /** Height of the back of the town above the front (px) and how the slope bends. */
  rise: number;
  bend?: number;
  h: [number, number];
  w: [number, number];
  d: number;
  /** Free space between rows (steps). */
  gap?: number;
  win: Win;
  ground: string;
  trim?: string;
  /** Roof pitch as px per step of half span. */
  pitch?: number;
  gable?: ('step' | 'neck' | 'bell' | 'plain')[];
  feat: string;
}
const TOWNS: Record<string, Town> = {
  mardin: { walls: ['#dcbd86', '#d3b077', '#e3c793', '#cfae78'], roof: 'flat', mat: 'stone', rise: 60, h: [13, 12], w: [10, 5], d: 11, win: { arch: true, h: 6, w: 0.5, frame: '#f0dcb0', glass: '#4a3524', floor: 11, pitch: 2.6 }, ground: '#c2a068', feat: 'minaret ribbed castle terraceDoor' },
  mud: { walls: ['#b89468', '#a98459', '#c4a276', '#b08c60'], roof: 'flat', mat: 'mud', rise: 14, h: [11, 8], w: [9, 5], d: 11, gap: 0.4, win: {}, ground: '#b0905f', feat: 'ladder nowin' },
  blacksea: { walls: ['#f1ece0', '#ebe3d0', '#e4d6bd', '#d9b9a0'], roofs: ['#a9502f', '#974428', '#b55d38'], roof: 'pitch', mat: 'plaster', rise: 34, h: [15, 8], w: [10, 3], d: 11, win: { frame: '#6b4a34', glass: '#46535f', bars: true, h: 5.5, w: 0.55, pitch: 2.4 }, trim: '#6b4a34', ground: '#7f8f5a', feat: 'timber jetty trees seawall castle' },
  cinque: { walls: ['#e3b04b', '#d98a4a', '#cf6f52', '#e9b8a0', '#e8cf96', '#dba06a', '#c9584a', '#efdcb8'], roofs: ['#8f7a66', '#a5694a', '#7d7064'], roof: 'pitch', mat: 'plaster', rise: 88, bend: 0.85, h: [22, 15], w: [6.5, 2.5], d: 9, gap: 1.2, pitch: 0.55, win: { h: 5, w: 0.42, glass: '#3a4038', shutter: '#3f6a4a', pitch: 2.6, floor: 8 }, ground: '#8a8066', feat: 'cliff belltower terraces harbour' },
  matera: { walls: ['#dccdaa', '#d2c19b', '#e2d5b6', '#c8b68e'], roof: 'flat', mat: 'stone', rise: 72, h: [11, 11], w: [8, 5], d: 9, win: { arch: false, h: 4.5, w: 0.42, glass: '#3b3128', frame: '#e9dec4', floor: 9, pitch: 3 }, ground: '#c0ac84', feat: 'cave cathedral mixroof' },
  porto: { walls: ['#d8a13c', '#c4573f', '#5f8fae', '#e5d9c0', '#7d9c7a', '#cf7f4f', '#efe6d4', '#a9483c'], roofs: ['#b3572f', '#a34c2a'], roof: 'pitch', mat: 'plaster', rise: 46, h: [25, 13], w: [5.5, 2.5], d: 11, pitch: 0.7, win: { frame: '#f2ece0', glass: '#4a5560', bars: true, h: 5.5, w: 0.5, pitch: 2, floor: 8 }, ground: '#8f887a', feat: 'bridge iron azulejo arcade harbour' },
  amsterdam: { walls: ['#7d4632', '#5e3a2c', '#8c5038', '#443530', '#6d3a2c', '#a2684a', '#d9cdb8'], roofs: ['#5a4238', '#4a4a50'], roof: 'gable', mat: 'brick', rise: 0, h: [28, 9], w: [6, 1.6], d: 12, pitch: 3, gable: ['neck', 'bell', 'step', 'neck', 'plain'], win: { frame: '#f0ebdf', glass: '#3f4c58', bars: true, h: 6, w: 0.6, pitch: 1.9, floor: 8.5 }, trim: '#eee7d8', ground: '#8f8578', feat: 'hoist bikes canaltrees stoop houseboat' },
  brugge: { walls: ['#a5533a', '#b5664a', '#93432f', '#c4805e', '#e6dac2', '#8a4a3a'], roofs: ['#8a4a34', '#6e4436'], roof: 'gable', mat: 'brick', rise: 0, h: [20, 10], w: [7, 2], d: 11, pitch: 3.2, gable: ['step', 'step', 'plain', 'step'], win: { frame: '#e8dfca', glass: '#3f4a52', bars: true, h: 6, w: 0.5, pitch: 2.1, floor: 8.5 }, trim: '#d8c8a8', ground: '#8f8578', feat: 'belfry canaltrees' },
  timber: { walls: ['#f0e8d6', '#ecd9a8', '#e8c4b0', '#e6dcc4', '#d9c79a'], roofs: ['#a84f30', '#b45a36', '#944327'], roof: 'gable', mat: 'plaster', rise: 0, h: [18, 7], w: [8, 2.5], d: 11, pitch: 2.8, win: { frame: '#5a3d2a', glass: '#4a565e', bars: true, h: 5, w: 0.5, pitch: 2.3, floor: 8 }, trim: '#5a3d2a', ground: '#9a9284', feat: 'timber citywall flowers plonlein' },
  santorini: { walls: ['#fbfaf5', '#f4f2ea', '#f7efe2', '#f3dcc8'], roof: 'flat', mat: 'plaster', rise: 82, h: [9, 7], w: [8, 4], d: 9, win: { frame: '#2f6fc0', glass: '#2a4f80', h: 5, w: 0.45, pitch: 3.4, floor: 9 }, ground: '#94604a', feat: 'caldera bluedome vault pool' },
  nyhavn: { walls: ['#dfa93a', '#c4493a', '#4f86a8', '#d9804a', '#e6b5a6', '#5a8f80', '#efe6d4', '#b8562f'], roofs: ['#a04c30', '#5a5c62'], roof: 'gable', mat: 'plaster', rise: 0, h: [26, 9], w: [7, 2], d: 12, pitch: 2.2, win: { frame: '#f4efe4', glass: '#46525e', bars: true, h: 5.5, w: 0.5, pitch: 1.9, floor: 8 }, ground: '#8f8578', feat: 'schooner cafes ridgeAlong' },
  bryggen: { walls: ['#a83c2c', '#d9a43c', '#ece4d2', '#c25c2c', '#8c3a2a', '#b8482f'], roofs: ['#6a4a3c', '#7a5444'], roof: 'gable', mat: 'board', rise: 0, h: [20, 5], w: [8, 1.6], d: 12, pitch: 2.8, win: { frame: '#f1ebdc', glass: '#3f4a52', bars: true, h: 5, w: 0.5, pitch: 2.1, floor: 7.5 }, trim: '#efe7d6', ground: '#8a7f70', feat: 'hoist greenhill harbour' },
  gamla: { walls: ['#dfa662', '#cf7f48', '#c96a4a', '#e8cf9c', '#b5523c', '#e6bf6a'], roofs: ['#7a4334', '#565a60'], roof: 'pitch', mat: 'plaster', rise: 10, h: [27, 9], w: [7.5, 2.5], d: 11, pitch: 0.95, win: { frame: '#f0e6d2', glass: '#48535d', bars: true, h: 6, w: 0.45, pitch: 2, floor: 8.5 }, ground: '#8f887a', feat: 'storkyrkan dormers' },
  kotor: { walls: ['#ded0b2', '#d3c3a2', '#e6dabf', '#cbb995'], roofs: ['#b4603c', '#a55434', '#c06d44'], roof: 'pitch', mat: 'stone', rise: 16, h: [15, 9], w: [9, 3], d: 10, win: { h: 5, w: 0.42, glass: '#3f4a48', shutter: '#4f7a5a', pitch: 2.8, floor: 8.5 }, ground: '#b0a78f', feat: 'mountain seawall tryphon' },
  tallinn: { walls: ['#f0eadb', '#ebd9a8', '#e8c4b4', '#cfdde2', '#e8cd84', '#dfe3d0'], roofs: ['#b25a38', '#a04c2e'], roof: 'gable', mat: 'plaster', rise: 26, h: [17, 8], w: [8, 2.5], d: 11, pitch: 2.6, win: { frame: '#f6f1e6', glass: '#46525c', bars: true, h: 5.5, w: 0.5, pitch: 2.4, floor: 8.5 }, ground: '#8f9a70', feat: 'towers olaf trees' },
  shibam: { walls: ['#bd9468', '#b08659', '#c9a278', '#b88d60'], roof: 'flat', mat: 'mud', rise: 6, h: [50, 30], w: [8, 3], d: 9, gap: 0.8, win: { frame: '#d9bd92', glass: '#4a3322', bars: true, h: 5.5, w: 0.42, pitch: 2.1, floor: 9 }, ground: '#b8986a', feat: 'whitetop palms citywallLow taper' },
  sidibou: { walls: ['#fbfaf5', '#f5f4ee', '#f8f6f0'], roof: 'flat', mat: 'plaster', rise: 48, h: [13, 8], w: [9, 4], d: 10, win: { frame: '#e9f0f4', glass: '#2c6db4', h: 5.5, w: 0.5, pitch: 3.2, floor: 10 }, ground: '#a89668', feat: 'bluedoor mashrabiya bougain whitemin trees' },
  stoneTown: { walls: ['#e0d8c6', '#d3c9b4', '#c6baa2', '#e6dfcf'], roofs: ['#8d8f8c', '#a5694a'], roof: 'flat', mat: 'plaster', rise: 6, h: [20, 10], w: [10, 4], d: 11, win: { frame: '#8a6a4a', glass: '#4a4a48', shutter: '#5a7a6a', h: 6, w: 0.5, pitch: 3, floor: 10 }, ground: '#c2b592', feat: 'woodbalcony palms fort mixroof dhow arcade' },
  chinese: { walls: ['#8c8a84', '#97938a', '#7f7c75'], roofs: ['#5c6268', '#676c70'], roof: 'sweep', mat: 'brick', rise: 0, h: [10, 5], w: [13, 4], d: 9, gap: 4, win: { frame: '#8c3324', glass: '#e8cf96', bars: true, h: 5, w: 0.75, pitch: 2.6, floor: 9, sill: 2 }, ground: '#8f887a', feat: 'lantern grandwall markettower redcols' },
  stilts: { walls: ['#8b6444', '#7a5539', '#99724e'], roofs: ['#4c4e50', '#585a5a'], roof: 'sweep', mat: 'board', rise: 40, h: [14, 7], w: [10, 3], d: 9, gap: 2.4, win: { frame: '#4a3020', glass: '#e2c07c', bars: true, h: 5, w: 0.6, pitch: 2.2, floor: 8 }, ground: '#5f7f4a', feat: 'stilts lantern misthills arch' },
  jiufen: { walls: ['#8a6a50', '#94593f', '#7a5a42', '#a8623f', '#6f5d4c'], roofs: ['#4a4a4a', '#5a544e'], roof: 'sweep', mat: 'board', rise: 82, h: [14, 9], w: [9, 3], d: 9, gap: 1.6, win: { frame: '#4a2c1c', glass: '#f3cf72', bars: true, h: 5, w: 0.7, pitch: 2.2, floor: 8 }, ground: '#56704a', feat: 'lantern steps teahouse' },
  gassho: { walls: ['#7a5a44', '#6b4d3a'], roofs: ['#94805a', '#86724c'], roof: 'thatch', mat: 'board', rise: 8, h: [8, 2], w: [13, 2], d: 15, gap: 5, pitch: 3.3, win: { frame: '#4a3426', glass: '#f3d48a', bars: true, h: 4, w: 0.7, pitch: 2.6, floor: 8, sill: 1.5 }, ground: '#eef2f5', feat: 'snow spaced' },
  hanok: { walls: ['#efe7d4', '#e8dec6'], roofs: ['#5a6067', '#666b70'], roof: 'sweep', mat: 'plaster', rise: 34, h: [9, 2], w: [13, 4], d: 9, gap: 4, win: { frame: '#7a5236', glass: '#ece0c4', bars: true, h: 5, w: 0.75, pitch: 2.4, floor: 9, sill: 1.5 }, trim: '#7a5236', ground: '#a39a88', feat: 'stonebase yardwall pines hanok' },
  hoian: { walls: ['#e8bd4e', '#e2b040', '#edc963', '#d9a640'], roofs: ['#8c5038', '#7d5a48'], roof: 'pitch', tile: 'barrel', mat: 'plaster', rise: 0, h: [16, 5], w: [9, 3], d: 11, pitch: 0.75, win: { frame: '#e8d9a8', glass: '#5a4a38', shutter: '#6a7a52', h: 5.5, w: 0.5, pitch: 2.8, floor: 9 }, ground: '#8f8578', feat: 'lantern shops bougain japbridge' },
  nola: { walls: ['#d9a08c', '#dcc27c', '#93b0b8', '#a9c0a0', '#efe6d4', '#b8705a', '#c8b0c0'], roofs: ['#7d7f80', '#8a6a5a'], roof: 'flat', mat: 'brick', rise: 0, h: [23, 7], w: [10, 4], d: 12, gap: 3, win: { frame: '#f1ece0', glass: '#48545c', shutter: '#3f5f4a', h: 7, w: 0.5, pitch: 3, floor: 11, sill: 0.8 }, ground: '#8f8a80', feat: 'galleries mixroof' },
  victorian: { walls: ['#dfa79e', '#a7c0cf', '#e6d49c', '#b9cfb4', '#c7b8d0', '#e6bfae', '#efe8da'], roofs: ['#6d747c', '#7a6a60'], roof: 'gable', tile: 'slate', mat: 'board', rise: 30, h: [22, 4], w: [8, 0.6], d: 14, gap: 3, pitch: 2.9, win: { frame: '#fdfaf2', glass: '#4a5864', bars: true, h: 7, w: 0.5, pitch: 2.4, floor: 10 }, trim: '#fbf7ec', ground: '#6f9a50', feat: 'bay porch parkfront citybehind' },
  guanajuato: { walls: ['#c9503f', '#e0ad42', '#4f86ab', '#d98048', '#8d6aa0', '#5f9a6a', '#e6b0a6', '#efdcb8', '#c97a92'], roof: 'flat', mat: 'plaster', rise: 74, h: [11, 10], w: [7, 3.5], d: 9, win: { frame: '#f0e8d8', glass: '#46505a', h: 5, w: 0.45, pitch: 2.8, floor: 9 }, ground: '#9a8a6a', feat: 'basilica trees tank' },
  caminito: { walls: ['#cf4a3c', '#e2b23c', '#3f7fb4', '#4a9a62', '#df7f3a', '#3a6a9c', '#8a5aa0'], roofs: ['#8d9294', '#a5604a'], roof: 'pitch', tile: 'metal', mat: 'board', rise: 0, h: [17, 7], w: [8, 3], d: 11, gap: 3, pitch: 0.45, win: { frame: '#f3d36a', glass: '#46505a', shutter: '#2f7a5a', h: 5.5, w: 0.5, pitch: 2.7, floor: 9 }, ground: '#8f8a80', feat: 'iron corrugated tango' },
  cartagena: { walls: ['#e4c35e', '#dd9a4c', '#6fa6b8', '#cf6f58', '#efe6d2', '#5fa794', '#d8896a'], roofs: ['#b4623c', '#a5552f'], roof: 'pitch', tile: 'barrel', mat: 'plaster', rise: 0, h: [17, 7], w: [10, 3], d: 11, gap: 2.4, pitch: 0.65, win: { frame: '#f3ecdc', glass: '#5a4634', h: 6.5, w: 0.5, pitch: 3, floor: 10 }, ground: '#a89c86', feat: 'woodbalcony bougain citywall clockgate palms' },
  valparaiso: { walls: ['#c9503f', '#e0b042', '#4a86ac', '#5a9a68', '#d98048', '#8d6aa0', '#e3aea4', '#e9dcc0'], roofs: ['#8d9294', '#a5604a', '#6f7d84'], roof: 'pitch', tile: 'metal', mat: 'board', rise: 84, h: [12, 8], w: [8, 3], d: 9, pitch: 0.5, win: { frame: '#f4eede', glass: '#46525c', h: 5, w: 0.5, pitch: 2.5, floor: 8.5 }, ground: '#8a7f5e', feat: 'funicular trees murals harbour cliff' },
  aegean: { walls: ['#e2d3b2', '#d9c49c', '#efe8d8', '#cbb48c', '#e8c9b0'], roofs: ['#b8643e', '#a85834'], roof: 'pitch', mat: 'stone', rise: 44, h: [14, 7], w: [9, 3], d: 10, pitch: 0.7, win: { frame: '#f0e6d0', glass: '#4a5450', shutter: '#4a7fa0', h: 6, w: 0.45, pitch: 2.8, floor: 9 }, ground: '#94945e', feat: 'taxiarchis windmill olive harbour' },
};

const wallPaint = (m: Mat, c: string, seed: number): Paint =>
  m === 'stone' ? ashlar(c, seed, 3, 1.8) : m === 'brick' ? brick(c, seed) : m === 'rubble' ? rubble(c, seed) : m === 'plank' ? planks(c, seed, true) : m === 'board' ? planks(c, seed, false, 1.5) : plaster(c, seed);

interface House {
  i: number;
  j: number;
  z: number;
  w: number;
  d: number;
  h: number;
  hv: number;
  wall: string;
  roof: string;
  /** Heights below which the front and the side are hidden by the neighbours. */
  cl?: number;
  cr?: number;
}

/** Work out how much of each wall the next house and the next row hide, so it need not be painted. */
function hide(rows: { list: House[] }[]) {
  rows.forEach(({ list }, r) =>
    list.forEach((o, k) => {
      const n = list[k + 1];
      if (n && n.i - o.i - o.w < 0.3 && n.j <= o.j + 0.01 && n.j + n.d >= o.j + o.d - 0.01) o.cr = n.z + n.h;
      const next = rows[r + 1]?.list;
      if (!next) return;
      let to = o.i;
      let low = Infinity;
      for (const m of next) {
        const gap = m.j - o.j - o.d;
        if (gap < 0 || m.i + m.w - gap < to) continue;
        if (m.i - gap > to + 0.01) {
          if (to === o.i || to < o.i + o.w) low = -Infinity;
          break;
        }
        low = Math.min(low, m.z + m.h - 2 * gap);
        to = m.i + m.w - gap + 0.3;
        if (to >= o.i + o.w) break;
      }
      if (to >= o.i + o.w) o.cl = low;
    }));
}

export function hillTown(p: Params): LandmarkSprite {
  const st = String(p.style ?? '');
  const key = String(p.k ?? '');
  const T = TOWNS[st] ?? TOWNS.aegean;
  const feats = new Set(T.feat.split(' '));
  if (key === 'midyat') {
    // on the plain, not on a crag: lower, with a church tower instead of the castle
    for (const k of ['castle', 'ribbed']) feats.delete(k);
    feats.add('syriac');
  }
  const has = (k: string) => feats.has(k);
  const rise = key === 'midyat' ? 22 : T.rise;
  const sea = !!p.sea;
  const canal = !!p.canal;
  const a = 128;
  const b = 70;
  const seaJ = 52;
  const canalJ = 44;
  const canalB = 12;
  const townB = canal ? canalJ : sea ? seaJ - 1 : b;
  const animated = sea || canal || has('lantern') || has('schooner');
  const quay = sea ? (has('cliff') || has('caldera') ? 9 : 4) : canal ? 3 : 0;
  const keep = {};
  const calm = !has('funicular') && !has('pool');
  const lamps: Flickers = [];
  return prop(a, b, (ctx, gx, gy, f) => {
    const front2 = () => {
    // ---- water in front
    if (sea) water(ctx, gx, gy, 0, seaJ - 1, a, b - seaJ + 1, f);
    if (canal) {
      water(ctx, gx, gy, 0, canalJ, a, canalB, f, st === 'stilts' ? '#4f8a72' : st === 'hoian' ? '#6d8a72' : SEA);
      solid(ctx, gx, gy, 0, canalJ + canalB, 0, a, b - canalJ - canalB, 2, { top: (u, v) => ((u + (Math.floor(v) % 2) * 0.7) % 1.5 < 0.25 || v % 1 < 0.25 ? '#8a8274' : h2(Math.floor(u / 1.5), Math.floor(v), 3) % 5 === 0 ? '#a39a8a' : '#988f80'), left: '#6f675a', right: '#857c6d' });
    }

    };
    const body = () => {
    const zf = (i: number, j: number) => {
      const t = Math.max(0, Math.min(1, 1 - (j + 1) / (townB - 6)));
      const side = has('cliff') || has('caldera') ? 0.86 + 0.14 * Math.cos((i - 60) / 22) : 1;
      const lump = rise > 20 ? noise(i / 14, j / 9, 7) * Math.min(5, rise * 0.08) * t : 0;
      return quay + rise * side * t ** (T.bend ?? 1.05) + lump;
    };
    // ---- behind the town
    if (has('mountain')) {
      backdrop(ctx, gx, gy, 24, 420, (x) => Math.max(20, 196 * Math.max(0, 1 - Math.abs(x - 205) / 175) ** 0.9, 150 * Math.max(0, 1 - Math.abs(x - 335) / 120)), (t, r) => (t < 0.35 && r > 0.6 ? '#66764e' : r > 0.86 ? '#a9a493' : t < 0.6 && r < 0.55 ? '#6c7a58' : '#8d897a'), { seed: 5, scale: 30 });
      // the wall climbing to San Giovanni
      let x = gx - 30;
      let y = gy - 34;
      for (let k = 0; k < 9; k++) {
        const nx = x + (k % 2 ? -20 : 23) * (1 - k * 0.06);
        const ny = y - 13;
        const n = Math.abs(nx - x) * 2;
        for (let q = 0; q < n; q++) {
          const xx = x + ((nx - x) * q) / n;
          const yy = y + ((ny - y) * q) / n;
          px(ctx, xx, yy - (q % 5 < 3 ? 4 : 3), 0.5, q % 5 < 3 ? 4 : 3, k % 2 ? '#cbbf9f' : '#b3a688');
          px(ctx, xx, yy, 0.5, 1, '#6d6a58');
        }
        px(ctx, nx - 2, ny - 7, 4, 7, '#c4b896');
        px(ctx, nx + 1, ny - 7, 1, 7, '#dccfaf');
        x = nx;
        y = ny;
      }
      px(ctx, x - 9, y - 10, 18, 9, '#bfb290');
      px(ctx, x + 2, y - 15, 6, 14, '#d3c6a4');
      px(ctx, x + 6, y - 15, 2, 14, '#e2d6b6');
    }
    if (has('greenhill')) backdrop(ctx, gx, gy, 24, 420, (x) => 66 + 26 * Math.sin(x / 61 + 1) - Math.abs(x - 210) * 0.08, (t, r) => (r > 0.84 && t > 0.5 ? '#8a8878' : r > 0.6 ? '#5f8350' : '#4c6f45'), { seed: 9 });
    if (has('misthills')) backdrop(ctx, gx, gy, 24, 420, (x) => 74 + 24 * Math.sin(x / 47) + 12 * Math.sin(x / 19), (t, r) => (t > 0.75 ? '#8fa79c' : r > 0.7 ? '#6d8f66' : '#567a58'), { seed: 14 });
    if (has('citybehind')) {
      // downtown San Francisco far behind the row
      for (const [i, w, h, c] of [[8, 7, 92, '#8a97a3'], [22, 6, 120, '#a3aab0'], [36, 8, 104, '#77858f'], [52, 7, 88, '#b0a99c'], [82, 9, 112, '#8f9ba6'], [98, 6, 96, '#a89f94']] as [number, number, number, string][]) {
        const ink = shade(c, 0.86);
        const f2 = (k: number): Paint => (u, z) => (Math.floor(z / 2) % 2 && (u * 2) % 1.5 > 0.4 ? shade(ink, k * 0.86) : shade(c, k));
        solid(ctx, gx, gy, i, 0, 0, w, 3, h, { top: c, left: f2(0.86), right: f2(1) });
      }
      spire(ctx, gx, gy, 64, 0, 0, 9, 152, (u, z) => (Math.floor(z / 2) % 2 ? '#aab0b4' : '#c2c6c8'), (u, z) => (Math.floor(z / 2) % 2 ? '#c9cdd0' : '#e4e6e6'));
    }
    if (has('grandwall')) {
      solid(ctx, gx, gy, 0, 0, 0, a, 4, 32, { top: '#a29b8e', left: brick('#7d7a73', 3), right: brick('#98948b', 4) });
      for (let i = 6; i < a; i += 24) solid(ctx, gx, gy, i, 3, 0, 5, 3, 33, { top: '#a29b8e', left: brick('#858179', 5), right: brick('#a09c92', 6) });
      merlons(ctx, gx, gy, 0, 0, 32, a, 4, '#a29b8e', 2.4);
      solid(ctx, gx, gy, 54, -1, 32, 20, 5, 12, { top: '#6a2a20', left: (u, z) => ((u - 54) % 3 < 0.5 ? '#5a1f18' : z > 41 ? '#2f6a6a' : '#8c3528'), right: '#a8402f' });
      sweepRoof(ctx, gx, gy, 51, -4, 44, 26, 11, 7, '#5c6268', { curl: 3 });
      solid(ctx, gx, gy, 57, 0, 48, 14, 3, 8, { top: '#6a2a20', left: '#8c3528', right: '#a8402f' });
      sweepRoof(ctx, gx, gy, 54, -3, 56, 20, 9, 8, '#5c6268', { curl: 3 });
    }
    if (has('citywall')) {
      const c = st === 'cartagena' ? '#c4b186' : '#b3a892';
      solid(ctx, gx, gy, 0, 0, 0, a, 3.5, 27, { top: shade(c, 1.05), left: rubble(shade(c, LEFT), 3), right: rubble(shade(c, RIGHT), 4) });
      if (st === 'cartagena') merlons(ctx, gx, gy, 0, 0, 27, a, 3.5, c, 5, 4);
      else {
        // covered wall walk, with gate towers
        gableX(ctx, gx, gy, 0, -0.6, 27, a, 4.4, 5, '#a84f30', { seed: 3 });
        for (const i of [14, 62, 108]) {
          solid(ctx, gx, gy, i, -1, 0, 8, 7, 52, { top: c, left: rubble(shade(c, LEFT), i), right: rubble(shade(c, RIGHT), i + 1) });
          wallY(ctx, gx, gy, 6, i, i + 8, 40, 48, (u, z) => (Math.abs(((u - i) % 4) - 2) < 0.4 && z > 42 && z < 46 ? '#33291f' : null));
          spire(ctx, gx, gy, i - 0.8, -1.4, 52, 9, 22, tiles('#97472c'), tiles('#b85c38'));
          const t = P(gx, gy, i + 3.7, 3.1, 74);
          px(ctx, t.x - 0.5, t.y - 5, 1, 6, '#c9a63a');
        }
      }
    }
    if (has('towers')) {
      const c = '#c4bba6';
      solid(ctx, gx, gy, 0, 1, quay, a, 3, 26 + rise, { top: shade(c, 1.05), left: rubble(shade(c, LEFT), 3), right: rubble(shade(c, RIGHT), 4) });
      gableX(ctx, gx, gy, 0, 0.4, quay + 26 + rise, a, 4, 4, '#a5502f');
      for (const i of [10, 58, 106]) {
        drum3(ctx, gx, gy, i, 4, quay, 5, 48 + rise, c, (az, z) => (Math.floor(z / 3) % 2 === 0 && (Math.floor(az * 50) + Math.floor(z / 3)) % 5 === 0 ? shade(c, 0.86) : z > 40 + rise && Math.floor(az * 20) % 3 === 0 && z < 45 + rise ? '#3d342a' : null));
        const cc = tiles('#b4562f', 'pan', i);
        turn(ctx, gx, gy, i, 4, quay + 48 + rise, 24, (z) => 5.8 * (1 - z / 24), '#b4562f', (az, z) => cc(az * 34, z));
      }
    }
    if (has('castle')) {
      // a flat-topped crag with fortress walls along the back
      const top = zf(60, 0) + 24;
      const top2 = (i: number) => top + 3 * noise(i / 6, 2, 3) - 14 * Math.max(0, Math.abs(i - 58) / 58 - 0.6);
      const rock = strata(st === 'mardin' ? '#a98f62' : '#7f7d6c', 4, 7);
      wallY(ctx, gx, gy, 3, 0, a, zf(0, 3) - 6, top + 6, (u, z) => (z < top2(u) ? rock(u, z) : null));
      const c = st === 'mardin' ? '#cdb07a' : '#b8ad94';
      for (let i = 12; i < 104; i += 1) {
        const h = 7 + (h2(Math.floor(i / 7), 3) % 5) + (Math.floor(i / 23) % 2 ? 5 : 0);
        const z = top2(i) - 2;
        wallY(ctx, gx, gy, 2.6, i, i + 1.05, z, z + h + (i % 2 ? 1.5 : 0), ashlar(shade(c, 0.84), 5, 3, 1.6));
      }
      for (const i of [18, 44, 74, 98]) solid(ctx, gx, gy, i, 0, top2(i) - 2, 5, 3, 17, masonry(c, i));
    }

    // ---- the ground itself
    const GR = T.ground;
    const green = ['#6d8a4c', '#7f9a55', '#5c7a42'];
    const rockC = has('caldera') ? '#8e5a45' : has('cliff') ? '#7d7264' : shade(GR, 0.86);
    terrain(ctx, gx, gy, 0, 0, a, townB, zf, (i, j, z, s) => {
      const n = h2(Math.floor(i * 1.5), Math.floor(j * 1.5), 3) % 10;
      if (has('terraces') && j < 15) return Math.floor(z / 4) % 2 ? green[n % 3] : '#8f8468';
      if (s > 0.55 && (has('caldera') || has('cliff'))) return n < 3 ? shade(rockC, 0.86) : rockC;
      if (has('snow')) return n < 2 ? '#dfe7ee' : GR;
      if (has('trees') && noise(i / 5, j / 5, 9) > 0.1) return green[n % 3];
      return n === 0 ? shade(GR, 0.9) : n === 1 ? shade(GR, 1.07) : GR;
    });
    const cut = strata(shade(rockC, 0.98), 6, 7);
    wallX(ctx, gx, gy, a, 0, townB, 0, quay + rise * 1.1 + 6, (u, z) => (z < zf(a, u) - 0.3 ? (z > zf(a, u) - 1.5 ? shade(GR, 1.08) : cut(u, z)) : null));
    if (quay) {
      // quay wall, or raw rock falling to the water
      const rock = strata(shade(rockC, 0.84), 8, 4);
      const block = ashlar(shade('#a69c88', LEFT), 4, 2.4, 2);
      wallY(ctx, gx, gy, townB, 0, a, 0, quay + 0.6, (u, z) => (z < 1 ? '#3b4a44' : z < zf(u, townB) + 0.5 ? (quay > 6 ? rock(u, z) : z > quay - 0.4 ? '#c9bfa9' : block(u, z)) : null));
      if (quay < 6) wallX(ctx, gx, gy, a, 0, townB, 0, quay, ashlar(shade('#a69c88', RIGHT), 5, 2.4, 2));
    }
    if (!calm) front2();
    // ---- lots: rows from the back to the water, each house a little out of line
    const rows: { j: number; list: House[] }[] = [];
    const step = T.d + (T.gap ?? 1.8);
    const j0 = has('castle') || has('citywall') || has('towers') ? 5 : has('grandwall') ? 6.5 : 1;
    const span = townB - j0 - (sea || canal ? (has('stilts') ? -4 : 2.2) : has('galleries') || has('bay') ? 2.8 : 0.5);
    const n = Math.max(1, Math.floor((span + (T.gap ?? 1.8)) / step));
    const stride = n > 1 ? (span - T.d) / (n - 1) : 0;
    const reserved = (i: number, w: number, r: number): number => {
      // room for the landmark buildings; returns where to go on
      for (const [r0, i0, i1] of plots) if (r0 === r && i + w > i0 && i < i1) return i1;
      return 0;
    };
    const plots: [number, number, number][] = [];
    if (has('ribbed')) plots.push([1, 30, 48]);
    if (has('minaret')) plots.push([1, 78, 84]);
    if (has('syriac')) plots.push([1, 40, 54]);
    if (has('belltower')) plots.push([n - 2, 84, 99]);
    if (has('cathedral')) plots.push([0, 56, 82]);
    if (has('belfry')) plots.push([Math.max(0, n - 2), 72, 92]);
    if (has('storkyrkan')) plots.push([1, 58, 80]);
    if (has('tryphon')) plots.push([n - 2, 62, 80]);
    if (has('olaf')) plots.push([1, 74, 95]);
    if (has('basilica')) plots.push([Math.max(0, n - 2), 48, 76]);
    if (has('taxiarchis')) plots.push([n - 2, 60, 78]);
    if (has('steps')) for (let r = 0; r < n; r++) plots.push([r, 58, 66]);
    if (has('funicular')) for (let r = 0; r < n; r++) plots.push([r, 88, 95]);
    if (has('whitemin')) plots.push([1, 86, 94]);
    if (has('clockgate')) plots.push([n - 1, 54, 72]);
    if (has('plonlein')) plots.push([n - 1, 60, 70]);
    if (has('markettower')) plots.push([1, 58, 70]);
    if (has('pool')) plots.push([n - 1, 50, 60]);
    if (has('fort')) plots.push([n - 1, 84, 108]);
    for (let r = 0; r < n; r++) {
      const list: House[] = [];
      const jr = j0 + r * stride;
      let i = 0.6 + (h2(r, 11) % 3) * 0.8;
      while (i < a - T.w[0] * 0.8) {
        const hv = h2(Math.round(i * 10), r, 3);
        let w = T.w[0] + ((hv % 100) / 100) * T.w[1];
        const jump = reserved(i, w, r);
        if (jump) {
          i = jump;
          continue;
        }
        if (i + w > a - 0.4) w = a - 0.4 - i;
        if (w < T.w[0] * 0.7) break;
        const d = T.d - ((hv >>> 9) % 3) * 0.5;
        const j = jr + ((hv >>> 12) % 3) * 0.4;
        const z = Math.min(zf(i, j + d), zf(i + w, j + d)) - 0.5;
        const h = T.h[0] + (((hv >>> 14) % 100) / 100) * T.h[1];
        list.push({ i, j, z, w, d, h, hv, wall: pick(T.walls, (hv >>> 8) + list.length * 3), roof: T.roofs ? pick(T.roofs, hv >>> 5) : '#ffffff' });
        i += w + (has('spaced') ? 3.5 : rise > 30 && hv % 5 === 0 ? 1.6 : has('trees') && hv % 4 === 0 ? 2 : 0.05);
      }
      rows.push({ j: jr, list });
    }
    hide(rows);
    rows.forEach(({ list, j: jr }, r) => {
      const last = r === n - 1;
      for (const o of list) {
        if (last && has('stilts')) {
          // the river row stands on poles
          const zt = quay + 12;
          for (const jj of [o.j + 4, o.j + o.d - 0.6]) for (let k = 0.4; k < o.w; k += 1.7) rod(ctx, gx, gy, [o.i + k, jj, 0], [o.i + k, jj, zt], '#4f3a2a', 1);
          rod(ctx, gx, gy, [o.i, o.j + o.d - 0.6, zt * 0.55], [o.i + o.w, o.j + o.d - 0.6, zt * 0.55], '#5c4432', 0.5);
          o.z = zt;
        }
        houseOn(ctx, gx, gy, T, has, o, lamps, last);
      }
      const at = (i: number, dj = 4) => zf(i, jr + dj);
      special(ctx, gx, gy, st, has, r, n, jr, at, T, f, lamps);
      if (has('trees') || has('canaltrees') || has('olive') || has('pines')) {
        if (!last || !canal) for (let k = 0; k < 7; k++) {
          const hv = h2(k, r, 41);
          const i = 3 + (hv % 120);
          const j = jr + T.d + 1.2;
          if (j > townB - 0.5) continue;
          const q = P(gx, gy, i, j, zf(i, j));
          if (has('pines') && k % 2) pine(ctx, q.x, q.y, 13, '#3d6a48');
          else if (has('olive')) tree(ctx, q.x, q.y, 3.4, '#8a9a6a');
          else tree(ctx, q.x, q.y, 3.6 + (hv % 3) * 0.6, has('pines') && k % 4 === 0 ? '#c46a3a' : '#5f8c42');
        }
      }
    });
    };
    if (calm) {
      still(ctx, keep, body);
      if (f) flicker(ctx, gx, gy, lamps, f);
      front2();
    } else body();
    foreground(ctx, gx, gy, st, has, { a, b, sea, canal, seaJ, canalJ, canalB, quay, f, townB });
  }, animated ? 2 : 1, 2, key === 'cunda');
}

/** One house with its own front, side, roof and extras. */
function houseOn(ctx: C2, gx: number, gy: number, T: Town, has: (k: string) => boolean, o: House, lamps: Flickers, last: boolean) {
  const { i, j, z, w, d, h, hv, wall } = o;
  const seed = hv % 997;
  const top = z + h;
  const jf = j + d;
  const skin = (k: number, s: number) => wallPaint(T.mat, shade(wall, k), s);
  const nowin = has('nowin');
  if (has('stonebase')) solid(ctx, gx, gy, i - 0.4, j, z, w + 0.8, d + 0.6, 2.5, { top: '#b8b0a0', left: rubble('#8f887a', seed), right: rubble('#aaa294', seed) });
  const doorC = has('bluedoor') || has('caldera') ? '#2c6db4' : pick(['#5a3a28', '#4a5a48', '#6a3428', '#3f4a5a'], hv >>> 3);
  const ground = has('shops') || has('cafes') ? 9 : 0;
  const fr: Front = {
    ...T.win, wall: skin(LEFT, seed), u0: i, u1: i + w, z0: z, z1: top, seed,
    glass: T.win.glass, frame: T.win.frame && shade(T.win.frame, 0.9),
    shutter: T.win.shutter && shade(pick([T.win.shutter, shade(T.win.shutter, 0.8), T.win.shutter, '#7a5a40'], hv >>> 6), 0.9),
    door: nowin || ground ? undefined : { u: i + (hv % 2 ? 1.6 : w / 2), w: has('terraceDoor') ? 0.8 : 0.65, h: has('terraceDoor') ? 8 : 6.5, c: doorC, arch: !!T.win.arch || has('bluedoor') || has('caldera'), surround: T.win.arch ? shade(wall, 0.98) : has('bluedoor') ? '#d8c08c' : undefined },
    ground,
    shop: ground ? { c: has('cafes') ? pick(['#3a4a44', '#6a2e28', '#2f4256'], hv) : '#6a4a34', glass: has('shops') ? '#4a3626' : '#53656e' } : undefined,
    cornice: T.roof === 'flat' && !nowin && !has('caldera') && !has('whitetop') ? shade(wall, 0.92) : undefined,
    quoin: has('taxiarchis') ? '#efe2c8' : undefined,
    lit: has('lantern') ? '#f6d27a' : undefined,
    plinth: T.mat === 'plaster' && !has('caldera') && !has('bluedoor') ? shade('#8f887a', 0.9) : undefined,
  };
  let left: Paint = nowin ? skin(LEFT, seed) : front(fr);
  const right0: Paint = nowin ? skin(RIGHT, seed) : front({ ...fr, wall: skin(RIGHT, seed + 5), u0: j, u1: jf, door: undefined, shop: undefined, pitch: (T.win.pitch ?? 2.8) * 1.45, frame: T.win.frame, cornice: fr.cornice && shade(wall, 1.05), shutter: T.win.shutter });
  let right = right0;
  const beams = '#5f4433';
  if (has('timber')) {
    // posts, rails and crossing braces over the plaster
    const net = (p0: Paint, u0: number, len: number, k: number): Paint => (u, v) => {
      const dz = v - z;
      if (dz < (T.win.floor ?? 8) - 0.5 && has('jetty')) return p0(u, v);
      const du = u - u0;
      const fh = T.win.floor ?? 8;
      const r = dz % fh;
      const m = (du / len) * Math.max(2, Math.round(len / 2.6));
      const fm = m - Math.floor(m);
      const c = shade(beams, k);
      if (r < 0.9 || dz > h - 1) return c;
      if (fm < 0.13 || du > len - 0.3) return c;
      const cell = h2(Math.floor(m), Math.floor(dz / fh), seed) % 5;
      const s = (r / fh) * 1.1;
      if (cell === 0 && (Math.abs(fm - s) < 0.12 || Math.abs(1 - fm - s) < 0.12)) return c;
      if (cell === 1 && Math.abs(fm - s) < 0.12) return c;
      return p0(u, v);
    };
    left = net(left, i, w, 0.85);
    right = net(right, j, d, 1.05);
  }
  if (has('azulejo') && hv % 4 === 0) {
    const p0 = left;
    left = (u, v) => {
      const c = p0(u, v);
      return c && v - z > 7 && c !== fr.frame && c !== T.win.glass ? ((Math.floor(u * 2) + Math.floor(v)) % 2 ? '#7d9cbc' : '#a9bdcc') : c;
    };
  }
  if (has('corrugated')) {
    const rib = (p0: Paint, u0: number): Paint => (u, v) => {
      const c = p0(u, v);
      return c && c[0] === '#' && (u - u0) % 0.75 < 0.25 ? shade(c, 0.88) : c;
    };
    left = rib(left, i);
    right = rib(right, j);
  }
  if (has('murals') && hv % 5 === 0) {
    const p0 = right;
    const m = ['#e0b042', '#4a86ac', '#c9503f', '#5a9a68', '#efe6d2'];
    right = (u, v) => (v - z > 1.5 && v - z < h - 2 && u - j > 1 && u - j < d - 1 ? pick(m, Math.floor(noise(u / 2.4, v / 5, seed) * 3 + 3)) : p0(u, v));
  }
  if (has('whitetop')) {
    // Shibam: brown mud below, gypsum wash on the top storeys and round the windows
    const wash = (p0: Paint, k: number): Paint => (u, v) => {
      const c = p0(u, v);
      const dv = top - v;
      if (dv < 8 && (dv < 6.5 || (Math.floor(u * 2) + 1) % 3)) return c === T.win.glass ? c : shade('#f0e9da', k * (dv < 1 ? 1.08 : 1));
      return c;
    };
    left = wash(left, 0.84);
    right = wash(right, 1);
  }
  if (has('caldera')) {
    // whitewashed cave houses: soft shade at the foot
    const soft = (p0: Paint, k: number): Paint => (u, v) => p0(u, v) ?? shade(wall, k);
    left = soft(left, LEFT);
  }
  const taper = has('taper') ? 0.6 : 0;
  if (taper && last) {
    // the towers lean in as they rise: two stages
    solid(ctx, gx, gy, i - 0.3, j, z, w + 0.3, d + 0.4, h * 0.5, { top: shade(wall, 1.05), left: (u, v) => left(u, v), right: (u, v) => right(Math.min(jf - 0.1, u), v) });
  }
  const zl = Math.max(z, Math.min(top, o.cl ?? z));
  const zr = Math.max(z, Math.min(top, o.cr ?? z));
  wallY(ctx, gx, gy, jf, i, i + w, zl, top, left);
  wallX(ctx, gx, gy, i + w, j, jf, zr, top, right);
  // painted walls, but tar and tile on the terrace
  const deck = has('tank') || has('galleries') ? pick(['#b5a893', '#a89c8a', '#b98a70'], hv >>> 2) : shade(wall, 1.06);
  solid(ctx, gx, gy, i, j, top, w, d, 0, plain(deck));
  if (has('jetty') && w > 6) {
    // the upper floor leans out over the street on brackets (cumba)
    const zz = z + (T.win.floor ?? 9) - 0.5;
    wallY(ctx, gx, gy, jf, i, i + w, zz - 2.5, zz, () => 'rgba(20,14,10,0.35)');
    solid(ctx, gx, gy, i + w * 0.2, jf, zz, w * 0.6, 1.3, h - (zz - z), { top: wall, left: (u, v) => (v < zz + 0.8 || v > top - 0.8 || (u - i) % 1.9 < 0.28 ? shade(beams, 0.9) : v - zz > 2 && v - zz < 7 ? (Math.abs(((u - i) % 1.9) - 1.1) < 0.12 ? '#efe7d6' : '#4a5660') : shade(wall, LEFT)), right: shade(wall, RIGHT) });
  }
  if (has('bay')) {
    // two-storey bay window with moulded panels, then the porch steps
    const bw = w * 0.52;
    for (const [z1, hh] of [[z + 4, 8.5], [z + 13.5, 7.5]] as const) {
      const bayF = (k: number, u0: number, len: number): Paint => (u, v) => {
        const t = (v - z1) / hh;
        const s = ((u - u0) / len) * 3;
        if (t > 0.9 || t < 0.08) return shade('#fbf7ec', k + 0.05);
        if (t < 0.3) return Math.abs((s % 1) - 0.5) < 0.3 ? shade(wall, k * 0.86) : shade(wall, k);
        return Math.abs((s % 1) - 0.5) < 0.32 ? (t > 0.8 ? shade('#4a5864', 0.8) : s % 1 > 0.62 ? '#71828e' : '#4a5864') : shade('#fbf7ec', k);
      };
      solid(ctx, gx, gy, i + 0.6, jf, z1, bw, 1.6, hh, { top: '#efe8da', left: bayF(0.86, i + 0.6, bw), right: bayF(1, jf, 1.6) });
    }
    for (let k = 0; k < 4; k++) solid(ctx, gx, gy, i + bw + 1.4, jf, z, 2, 2.6 - k * 0.65, 1 + k, plain('#cfc6b6'));
    solid(ctx, gx, gy, i + bw + 0.9, jf, z + 12, 2.9, 1.8, 1, plain('#fbf7ec'));
    for (const u of [i + bw + 1.1, i + bw + 3.5]) rod(ctx, gx, gy, [u, jf + 1.7, z], [u, jf + 1.7, z + 12], '#fbf7ec', 0.75);
  }
  if (has('stoop')) {
    for (let k = 0; k < 3; k++) solid(ctx, gx, gy, (hv % 2 ? i + 0.8 : i + w / 2 - 0.9), jf, z, 1.7, 1.5 - k * 0.5, 0.8 + k * 0.8, plain('#a89f90'));
  }
  if (has('redcols')) for (let u = i + 0.6; u < i + w; u += 2.6) rod(ctx, gx, gy, [u, jf + 0.9, z], [u, jf + 0.9, top], '#8c3324', 1);
  if (has('iron') && h > 16) for (let zz = z + (T.win.floor ?? 8) + 1.5; zz + 6 < top; zz += T.win.floor ?? 8) if (h2(seed, Math.round(zz - z)) % 3) balconyY(ctx, gx, gy, i + 0.8, jf, zz, w - 1.6, '#2c3034', 'iron', 0.9);
  if (has('galleries')) {
    // cast-iron galleries on posts, hung with ferns
    const zz = z + (T.win.floor ?? 11);
    for (let u = i + 0.2; u <= i + w; u += Math.max(2.4, w / 4)) rod(ctx, gx, gy, [u, jf + 2, z], [u, jf + 2, top + 1], '#2c3530', 0.75);
    wallY(ctx, gx, gy, jf, i, i + w, z + 5, zz, () => 'rgba(20,16,12,0.22)');
    balconyY(ctx, gx, gy, i, jf, zz, w, '#2c3530', 'iron', 2);
    wallY(ctx, gx, gy, jf + 2, i, i + w, top - 2.2, top, (u, v) => (v > top - 0.6 || (Math.floor(u * 4) + Math.floor(v * 2)) % 3 === 0 ? '#2c3530' : null));
    for (let u = i + 1.2; u < i + w - 0.5; u += 2.6) {
      const q = P(gx, gy, u, jf + 2, top - 3);
      for (let k = 0; k < 8; k++) px(ctx, q.x - 1.5 + (h2(k, seed) % 4), q.y + (h2(k, seed, 2) % 4) * 0.7, 1, 1, k % 2 ? '#5f9a4a' : '#3f7a38');
    }
    solid(ctx, gx, gy, i, jf, top, w, 2.2, 0.8, { top: '#8f9494', left: '#5c6262', right: '#7a8080' });
  }
  if (has('woodbalcony') && h > 14) balconyY(ctx, gx, gy, i + 1.2, jf, z + (T.win.floor ?? 10) - 0.5, w - 2.4, has('fort') ? '#6a4a34' : pick(['#5f4230', '#7a5238', '#efe6d4', '#3f6a5a'], hv >>> 7), has('fort') && hv % 2 ? 'box' : 'iron', 1.5);
  if (has('mashrabiya') && hv % 3 !== 0) {
    const zz = z + h * 0.48;
    solid(ctx, gx, gy, i + w * 0.55, jf, zz, 2.6, 1.3, 6.5, { top: '#2f74bc', left: (u, v) => ((Math.floor(u * 4) + Math.floor(v * 2)) % 2 ? '#1f528c' : '#3a7cc4'), right: (u, v) => ((Math.floor(u * 4) + Math.floor(v * 2)) % 2 ? '#2a64a4' : '#5a98d8') });
  }

  // ---- roofs
  const span = T.roof === 'pitch' ? d : w;
  const rh = (span / 2) * (T.pitch ?? 0.75) * (T.roof === 'pitch' ? 1.55 : 1);
  if (T.roof === 'pitch' && !(has('mixroof') && hv % 2)) {
    gableX(ctx, gx, gy, i, j, top, w, d, rh, o.roof, { tile: T.tile, gable: skin(RIGHT, seed + 5), seed, over: 0.5, trim: has('timber') ? '#5a4030' : undefined });
    if (hv % 3 === 0) chimney(ctx, gx, gy, i + w * 0.3, j + d * 0.62, top + rh * 0.7, hv);
    if (has('dormers')) for (let u = i + 1.4; u < i + w - 1.4; u += 2.6) {
      solid(ctx, gx, gy, u, jf - 2.2, top + rh * 0.28, 1.4, 1.6, 4, { top: o.roof, left: (uu, v) => (Math.abs(uu - u - 0.7) < 0.4 && v - top - rh * 0.28 > 0.8 ? '#48535d' : '#eadfc8'), right: '#d8cbb0' });
    }
  } else if (T.roof === 'gable') {
    const shape = T.gable ? pick(T.gable, hv >>> 4) : 'plain';
    if (has('ridgeAlong') && hv % 4) {
      // long eaves to the quay with a row of dormers
      gableX(ctx, gx, gy, i, j, top, w, d, 9, o.roof, { gable: skin(RIGHT, seed), seed, over: 0.4 });
      for (let u = i + 1; u < i + w - 1.2; u += 2.8) solid(ctx, gx, gy, u, jf - 2.4, top + 2, 1.5, 1.8, 4.4, { top: shade(o.roof, 0.9), left: (uu, v) => (Math.abs(uu - u - 0.75) < 0.42 && v - top - 2 > 0.8 && v - top < 5.6 ? '#46525e' : '#f0e9da'), right: '#d8cfbe' });
    } else {
      const gw = skin(LEFT, seed);
      const m = i + w / 2;
      const g: Paint = (u, v) => {
        const dv = v - top;
        if (Math.abs(u - m) < 0.45 && dv > rh * 0.18 && dv < rh * 0.18 + 5) return has('hoist') ? (Math.abs(u - m) < 0.13 ? '#3a2a20' : '#6a4a34') : T.win.glass ?? '#46525c';
        if (Math.abs(u - m) < 0.75 && dv > rh * 0.18 - 0.5 && dv < rh * 0.18 + 5.5) return T.win.frame ? shade(T.win.frame, 0.9) : gw(u, v);
        if (has('timber') && (dv < 0.9 || Math.abs(dv - rh * 0.48) < 0.45 || Math.abs(((u - i) % 2.4) - 1.2) < 0.14)) return shade(beams, 0.85);
        if (has('bay') && dv < rh * 0.95 && (Math.floor(dv / 1.2) + Math.floor(u * 2)) % 2 && dv > rh * 0.55) return shade(wall, 0.66);
        return gw(u, v);
      };
      gableY(ctx, gx, gy, i, j, top, w, d, rh, o.roof, { tile: T.tile, gable: g, seed, over: shape === 'plain' ? 0.45 : 0.1, trim: T.trim, shape });
      if (has('hoist')) {
        const q = P(gx, gy, m, jf, top + rh * 0.78);
        px(ctx, q.x - 1.5, q.y + 0.5, 2.5, 1, '#3a2a20');
        px(ctx, q.x - 1.5, q.y + 1.5, 0.5, 4, '#2a2a2a');
      }
    }
    if (hv % 3 === 0) chimney(ctx, gx, gy, i + w * 0.72, j + d * 0.35, top + rh * 0.4, hv);
  } else if (T.roof === 'thatch') {
    // gasshō: hands in prayer, steep thatch with snow lying on it
    const wallF = planks('#6b4d3a', seed, true);
    gableY(ctx, gx, gy, i - 0.6, j - 0.6, top - 1, w + 1.2, d + 1.2, rh, o.roof, {
      tile: 'thatch', over: 0.7, trim: '#6f5c3c', seed,
      gable: (u, v) => {
        const dv = v - top;
        const du = Math.abs(u - i - w / 2);
        for (const zz of [3, 11.5]) if (dv > zz && dv < zz + 4.5 && du < (zz < 5 ? 2.9 : 1.3) && du % 1.5 > 0.25) return h2(Math.floor(u), zz, seed) % 3 ? '#f3d48a' : '#e9e2d0';
        return Math.abs((dv % 8.5) - 1.5) < 0.6 ? '#4a3426' : wallF(u, v);
      },
    });
    const m = i + w / 2;
    const fall = Math.hypot(w / 2 + 1.3, rh);
    // snow blanket sliding down the lit slope
    for (let u = j - 1; u < jf + 1.4; u += 0.25) {
      const reach = fall * (0.5 + 0.12 * noise(u / 3, seed, 2));
      for (let v = 0; v < reach; v += 0.25) {
        const t = v / fall;
        const q = P(gx, gy, m + t * (w / 2 + 1.3), u, top - 1 + rh - t * rh * 1.1 + 1);
        px(ctx, q.x - 0.5, q.y, 0.5, 1, v < 0.6 ? '#ffffff' : v > reach - 0.6 ? '#b9c8d8' : h2(Math.floor(u * 2), Math.floor(v * 2), 3) % 9 === 0 ? '#d9e4ee' : '#eef4f9');
      }
    }
  } else if (T.roof === 'sweep') {
    const ov = has('jiufen') ? 0.8 : 1.2;
    const hr = has('hanok') ? 7 : 6;
    const beam = has('hanok') ? '#7a5236' : '#6a4230';
    brackets(ctx, gx, gy, i, j, top - 1.8, w, d, 1.8, beam, has('hanok') ? '#a87a50' : '#8f6a4a');
    sweepRoof(ctx, gx, gy, i - ov, j - ov, top, w + 2 * ov, d + 2 * ov, hr, o.roof, { curl: has('hanok') ? 2.2 : 3, gablet: 0.45, trim: undefined, ridge: has('hanok') ? '#c9c4b8' : undefined });
  } else {
    // flat roof: parapet, hatch, water tank, washing, awning
    const pc = has('whitetop') ? '#f0e9da' : shade(wall, 1.02);
    const ph = has('nowin') ? 0.8 : 2;
    for (const [ii, jj, ww, dd] of [[i, j, w, 0.5], [i, j, 0.5, d]] as const) solid(ctx, gx, gy, ii, jj, top, ww, dd, ph, rendered(pc, seed));
    if (has('ladder')) mudRoof(ctx, gx, gy, o, top, 0);
    else if (has('vault') && hv % 3 === 1) barrelVault(ctx, gx, gy, i + 0.4, j + 0.6, top, w - 0.8, d - 1.2, wall);
    else if (has('bluedome') && hv % 5 === 0 && w > 7.5) {
      const ci = i + w / 2;
      const cj = j + d / 2;
      drum3(ctx, gx, gy, ci, cj, top, 3.2, 4.5, '#f7f5ee', (az, zz) => (zz > 1.2 && zz < 3.4 && (az * 12) % 1 < 0.35 ? '#3a5f94' : null));
      dome3(ctx, gx, gy, ci, cj, top + 4.5, 3.3, 8.5, '#2f6cc0', { ribs: 0 });
      const q = P(gx, gy, ci, cj, top + 13);
      px(ctx, q.x - 0.5, q.y - 4, 1, 4.5, '#f7f5ee');
      px(ctx, q.x - 1.5, q.y - 3, 3, 1, '#f7f5ee');
    } else if (has('tank') && hv % 3 === 0) {
      solid(ctx, gx, gy, i + 1, j + 2, top, 2.4, 2.4, 4, { top: '#4a4a4a', left: '#2c2e30', right: '#3f4245' });
    } else if (hv % 4 === 0) {
      solid(ctx, gx, gy, i + w * 0.5, j + 1.2, top, 2.6, 3, 5.5, rendered(shade(wall, 0.98), seed));
    } else if (hv % 4 === 1 && !has('whitetop')) {
      // washing line
      const l0: [number, number, number] = [i + 1.2, j + d - 2, top + 5];
      const l1: [number, number, number] = [i + w - 1.2, j + d - 3, top + 5];
      rod(ctx, gx, gy, [l0[0], l0[1], top], l0, '#6a5a48', 0.5);
      rod(ctx, gx, gy, [l1[0], l1[1], top], l1, '#6a5a48', 0.5);
      rod(ctx, gx, gy, l0, l1, '#d8d2c6', 0.5);
      for (let k = 0; k < 4; k++) {
        const q = P(gx, gy, l0[0] + 0.8 + k * ((w - 3.6) / 4), l0[1] - 0.2, top + 5);
        px(ctx, q.x, q.y + k * 0.3, 1.5, 3, pick(['#efe9dc', '#b8544a', '#5f86a8', '#e3c070'], hv + k));
      }
    }
    if (has('mixroof') && T.roofs && T.roof === 'flat' && hv % 3 === 0) gableX(ctx, gx, gy, i, j, top, w, d, d * 0.42, o.roof, { gable: skin(RIGHT, seed), seed });
    else {
      solid(ctx, gx, gy, i, jf - 0.5, top, w, 0.5, ph, { top: shade(pc, 1.08), left: shade(pc, LEFT + 0.04), right: shade(pc, RIGHT) });
      solid(ctx, gx, gy, i + w - 0.5, j, top, 0.5, d, ph, { top: shade(pc, 1.08), left: shade(pc, LEFT + 0.04), right: shade(pc, RIGHT) });
    }
  }

  // ---- things on the front
  if (has('cave') && last === false && hv % 3 === 0) {
    const q = i + w * 0.7;
    wallY(ctx, gx, gy, jf + 0.02, q - 1.4, q + 1.4, z, z + 7, (u, v) => ((u - q) ** 2 / 1.7 + (v - z) ** 2 / 40 < 1 ? '#2c231a' : (u - q) ** 2 / 2.4 + (v - z) ** 2 / 50 < 1 ? '#e6dabc' : null));
  }
  if (has('bougain') && hv % 3 === 0) {
    const q = P(gx, gy, i + 0.6, jf, top - 1);
    for (let k = 0; k < 34; k++) {
      const n1 = h2(k, seed);
      const y = (n1 % 100) / 100;
      px(ctx, q.x + ((n1 >>> 8) % 7) * (1 - y * 0.5), q.y + y * h * 0.7 + 1, 1.5, 1.5, k % 4 === 0 ? '#4f8a3f' : k % 3 ? '#c2417f' : '#dc6aa0');
    }
  }
  if (has('flowers')) for (let k = 0; k < 3; k++) {
    const q = P(gx, gy, i + 1 + k * (w / 3), jf + 0.3, z + (T.win.floor ?? 8) + 2);
    px(ctx, q.x, q.y - 0.5, 3, 1.5, k % 2 ? '#c94a4a' : '#d8708a');
    px(ctx, q.x, q.y + 1, 3, 0.5, '#4f7a3a');
  }
  if (has('lantern')) for (let k = 0; k < w - 1; k += has('steps') || has('shops') ? 1.9 : 2.8) lantern(ctx, gx, gy, i + 1 + k, jf + 1.3, top - 2.5, lamps, (f) => (Math.round(k * 3) + f + hv) % 3 !== 0, has('shops') ? pick(['#c93a2c', '#e0a030', '#d9702c', '#3f8a6a', '#8a4a94'], hv + Math.round(k * 7)) : '#c93a2c');
  if (last && has('cafes')) {
    solid(ctx, gx, gy, i + 0.5, jf, z + 8, w - 1, 2.2, 0.6, { top: (u) => ((u - i) % 1.5 < 0.75 ? '#efe8da' : pick(['#a83c34', '#3f5f7a', '#4a7a5a'], hv)), left: '#b8b0a2', right: '#cfc7b8' });
  }
}

function chimney(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, hv: number) {
  solid(ctx, gx, gy, i, j, z - 3, 1.1, 1.1, 8, { top: '#3a302a', left: brick('#8a5a46', hv % 9), right: brick('#a87058', hv % 7) });
  solid(ctx, gx, gy, i - 0.2, j - 0.2, z + 5, 1.5, 1.5, 0.8, plain('#a39888'));
}
/** Lantern among the houses, noted down when it goes on or off with the frames. */
function lantern(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, lamps: Flickers, on: (f: number) => boolean, c: string) {
  if (on(0) === on(1)) return paperLantern(ctx, gx, gy, i, j, z, on(0), c);
  const q = P(gx, gy, i, j, z);
  flickering(ctx, gx, gy, q.x - 4, q.y - 4, lamps, (x, ox, oy, f) => paperLantern(x, ox, oy, i, j, z, on(f), c));
}
function paperLantern(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, on: boolean, c: string) {
  const q = P(gx, gy, i, j, z);
  px(ctx, q.x, q.y - 1.5, 0.5, 1.5, '#3a2a20');
  px(ctx, q.x - 1, q.y, 2.5, 3, on ? c : shade(c, 0.7));
  px(ctx, q.x - 1.5, q.y + 0.5, 3.5, 2, on ? c : shade(c, 0.66));
  px(ctx, q.x - 0.5, q.y + 0.5, 1.5, 1.5, on ? '#ffe2a0' : shade(c, 0.9));
  px(ctx, q.x, q.y + 3, 0.5, 1, '#e0b040');
}
/** Whitewashed barrel vault along Y. */
function barrelVault(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, w: number, d: number, c: string) {
  const R0 = w / 2;
  const H = w * 0.95;
  for (let q = 0; q < d; q += 0.25)
    for (let u = 0; u < w; u += 0.25) {
      const t = (u - R0) / R0;
      const h = H * Math.sqrt(Math.max(0, 1 - t * t));
      const p = P(gx, gy, i + u, j + q, z + h);
      px(ctx, p.x, p.y, 0.5, q > d - 0.3 ? h + 0.5 : 1.5, q > d - 0.3 ? (Math.abs(t) < 0.2 && h > H * 0.9 ? '#2f6cc0' : shade(c, 0.8)) : shade(c, t < -0.5 ? 0.8 : t < 0 ? 0.92 : t < 0.55 ? 1 : 0.96));
    }
}
/** Çatalhöyük roofs: entry hatch with a ladder, hearth smoke, reeds and hides drying. */
function mudRoof(ctx: C2, gx: number, gy: number, o: House, top: number, f: number) {
  const { i, j, w, d, hv } = o;
  // beam ends under the roof edge
  wallY(ctx, gx, gy, j + d, i, i + w, top - 3, top - 1.5, (u) => ((u - i) % 1.6 < 0.4 ? '#5a4028' : null));
  wallX(ctx, gx, gy, i + w, j, j + d, top - 3, top - 1.5, (u) => ((u - j) % 1.6 < 0.4 ? '#6a4c30' : null));
  if (hv % 2 === 0) {
    solid(ctx, gx, gy, i + 1.6, j + 2, top, 2.8, 2.6, 0.8, { top: '#d0b080', left: '#8f7048', right: '#a8865a' });
    solid(ctx, gx, gy, i + 2, j + 2.4, top + 0.8, 2, 1.8, 0.01, { top: '#2a1c10', left: '#2a1c10', right: '#2a1c10' });
    const a0 = P(gx, gy, i + 3.2, j + 3.4, top);
    for (const dx of [0, 3]) for (let k = 0; k < 13; k += 0.5) px(ctx, a0.x + dx + k * 0.3, a0.y - k, 1, 0.5, dx ? '#7a5a3a' : '#5a4028');
    for (let k = 2; k < 12; k += 2.5) px(ctx, a0.x + k * 0.3, a0.y - k, 4, 0.5, '#8a6844');
  } else if (hv % 5 === 0) {
    const q = P(gx, gy, i + w / 2, j + d / 2, top);
    for (let k = 0; k < 14; k++) px(ctx, q.x + Math.sin(k / 2.5 + f) * (1 + k * 0.14), q.y - k * 1.4, 1.5 + k * 0.12, 1.5, `rgba(235,228,214,${0.5 - k * 0.03})`);
  } else if (hv % 5 === 1) {
    for (let k = 0; k < 5; k++) rod(ctx, gx, gy, [i + 2 + k * 0.5, j + 3, top + 0.5], [i + 2 + k * 0.5, j + 6, top + 0.5], k % 2 ? '#c9b070' : '#a8904f', 1);
  } else if (hv % 7 === 0) crowd(ctx, gx, gy, i + 1, j + 3, 5, 4, 2, hv % 99, top, 0);
}

/** Churches, minarets, towers and stairs placed inside row r. */
function special(ctx: C2, gx: number, gy: number, st: string, has: (k: string) => boolean, r: number, n: number, j: number, at: (i: number, dj?: number) => number, T: Town, f: number, lamps: Flickers) {
  const box = (i: number, jj: number, z: number, w: number, d: number, h: number, c: string, s = 3) => solid(ctx, gx, gy, i, jj, z, w, d, h, masonry(c, s, 3.5, 2));
  if (r === 1 && has('minaret')) {
    const z = at(81);
    const c = '#dcbd86';
    box(78.6, j + 2, z, 4.8, 4.8, 16, c);
    turn(ctx, gx, gy, 81, j + 4.4, z + 16, 46, (v) => (v > 30 && v < 34 ? 2.6 : v > 34 ? 1.35 : 1.7 - v * 0.006), c, (az, v) => (v > 31 && v < 34 ? (Math.floor(az * 40) % 2 ? '#a88850' : null) : v % 9 < 1 ? shade(c, 0.8) : v % 9 > 4 && v % 9 < 7 && Math.floor(az * 16 + v * 0.3) % 2 ? shade(c, 0.86) : null));
    turn(ctx, gx, gy, 81, j + 4.4, z + 62, 7, (v) => 1.6 * Math.sqrt(Math.max(0, 1 - (v / 7) ** 2)), '#c9a468', (az) => (Math.floor(az * 16) % 2 ? '#b08c54' : null));
    const q = P(gx, gy, 81, j + 4.4, z + 69);
    px(ctx, q.x - 0.5, q.y - 3, 1, 4, '#d8b24a');
  }
  if (r === 1 && has('ribbed')) {
    // the medrese with its two ribbed stone domes and carved portal
    const z = at(39, T.d);
    const c = '#dfc28c';
    solid(ctx, gx, gy, 31, j, z, 16, 10, 19, { top: shade(c, 1.05), left: front({ wall: ashlar(shade(c, LEFT), 3, 3, 1.8), u0: 31, u1: 47, z0: z, z1: z + 19, pitch: 3, arch: true, h: 8, w: 0.7, sill: 7, floor: 20, glass: '#4a3524', frame: '#d8bb82', door: { u: 39, w: 1.2, h: 12, c: '#3f2c1c', arch: true, surround: '#efd9a8' }, cornice: '#c9a96c' }), right: ashlar(shade(c, RIGHT), 4, 3, 1.8) });
    for (const i of [35, 43]) {
      drum3(ctx, gx, gy, i, j + 5, z + 19, 3, 5, c, (az, v) => (v > 1 && v < 4 && (az * 12) % 1 < 0.35 ? '#5a4226' : null));
      dome3(ctx, gx, gy, i, j + 5, z + 24, 3.2, 10, c, { ribs: 18 });
    }
  }
  if (r === 1 && has('syriac')) {
    const z = at(47, T.d);
    const c = '#dfc28c';
    solid(ctx, gx, gy, 41, j, z, 12, 9, 15, { top: shade(c, 1.05), left: front({ wall: ashlar(shade(c, LEFT), 3, 3, 1.8), u0: 41, u1: 53, z0: z, z1: z + 15, pitch: 3, arch: true, h: 6, w: 0.5, sill: 5, floor: 20, glass: '#4a3524', frame: '#efd9a8', cornice: '#c9a96c' }), right: ashlar(shade(c, RIGHT), 4, 3, 1.8) });
    const open = (u0: number, k: number): Paint => (u, v) => {
      const s = (u - u0) % 2.3;
      const lv = (v - z - 15) % 10;
      return lv > 9 ? '#efd9a8' : lv > 2 && Math.abs(s - 1.15) < 0.55 - Math.max(0, lv - 6.5) * 0.2 ? '#3f2c1c' : ashlar(shade(c, k), 5, 3, 1.8)(u, v);
    };
    solid(ctx, gx, gy, 45, j + 3, z + 15, 4.6, 4.6, 22, { top: c, left: open(45, LEFT), right: open(j + 3, RIGHT) });
    dome3(ctx, gx, gy, 47.3, j + 5.3, z + 37, 2, 6, c, { ribs: 12 });
    const q = P(gx, gy, 47.3, j + 5.3, z + 43);
    px(ctx, q.x - 0.5, q.y - 4, 1, 5, '#d8b24a');
    px(ctx, q.x - 1.5, q.y - 3, 3, 1, '#d8b24a');
  }
  if (r === n - 2 && has('belltower')) {
    // Vernazza: Santa Margherita, its octagonal bell tower and small dome over the harbour
    const z = at(91, T.d);
    solid(ctx, gx, gy, 84, j, z, 9, T.d, 15, { top: '#b0a48c', left: front({ wall: rubble('#a89a80', 4), u0: 84, u1: 93, z0: z, z1: z + 15, h: 6, w: 0.5, arch: true, sill: 5, pitch: 3, floor: 20, glass: '#33291f' }), right: rubble('#c9bb9c', 5) });
    gableX(ctx, gx, gy, 84, j, z + 15, 9, T.d, 5, '#8d8478', { tile: 'slate', gable: rubble('#c9bb9c', 5) });
    drum3(ctx, gx, gy, 96, j + 5, z, 2.4, 40, '#dcc9a0', (az, v) => (v > 28 && v < 36 && (az * 8) % 1 > 0.3 && (az * 8) % 1 < 0.7 ? '#3a2e22' : v % 13 < 1 ? '#b8a47c' : null));
    dome3(ctx, gx, gy, 96, j + 5, z + 40, 2.5, 8, '#8f8674', { ribs: 8 });
  }
  if (r === 0 && has('cathedral')) {
    const z = at(66, T.d);
    const c = '#e0d2ae';
    solid(ctx, gx, gy, 57, j, z, 18, 9, 19, { top: c, left: front({ wall: ashlar(shade(c, LEFT), 3, 3, 1.8), u0: 57, u1: 75, z0: z, z1: z + 19, pitch: 4, arch: true, h: 7, w: 0.6, sill: 7, floor: 22, glass: '#3b3128', frame: '#efe4c8' }), right: ashlar(shade(c, RIGHT), 4, 3, 1.8) });
    gableX(ctx, gx, gy, 57, j, z + 19, 18, 9, 6, '#b8804f', { gable: ashlar(shade(c, RIGHT), 4, 3, 1.8) });
    bellTower(ctx, gx, gy, 76, j + 2, z, 5, 44, c, 'pyramid');
  }
  if (r === Math.max(0, n - 2) && has('belfry')) {
    // the Halle and Belfry: two square stages with corner turrets, then the octagon
    const z = at(80);
    const c = '#b8935a';
    solid(ctx, gx, gy, 72, j + 1, z, 20, 9, 22, { top: shade(c, 0.9), left: front({ wall: brick(shade('#b8835a', LEFT), 3), u0: 72, u1: 92, z0: z, z1: z + 22, pitch: 2.2, arch: true, h: 6, w: 0.5, sill: 3, floor: 10, glass: '#3a3428', frame: '#d9c08c', cornice: '#d9c08c' }), right: brick(shade('#b8835a', RIGHT), 4) });
    gableX(ctx, gx, gy, 72, j + 1, z + 22, 20, 9, 8, '#6f665e', { tile: 'slate' });
    const stage = (o: number, zz: number, h: number, hw: number) => {
      const s = 9 - 2 * o;
      const g = (u0: number, k: number): Paint => (u, v) => {
        const m = ((u - u0) / s) * 2;
        const x = Math.abs((m % 1) - 0.5);
        if (v - zz > h - 2) return shade('#d9c08c', k);
        if (x < 0.24 && v - zz > h * 0.2 && v - zz < h - hw - (x * 10)) return Math.abs(x) < 0.05 ? shade('#d9c08c', k) : '#33281c';
        return ashlar(shade(c, k), 6, 3, 1.8)(u, v);
      };
      solid(ctx, gx, gy, 77.5 + o, j + 1 + o, zz, s, s, h, { top: c, left: g(77.5 + o, LEFT), right: g(j + 1 + o, RIGHT) });
      merlons(ctx, gx, gy, 77.5 + o, j + 1 + o, zz + h, s, s, '#cfae74', 1.2, 2);
      for (const [di, dj] of [[0.3, s - 0.3], [s - 0.3, s - 0.3], [s - 0.3, 0.3]]) turn(ctx, gx, gy, 77.5 + o + di, j + 1 + o + dj, zz + h, 9, (v) => (v < 4 ? 0.7 : 0.7 * (1 - (v - 4) / 5)), '#cfae74');
    };
    stage(0, z, 46, 6);
    clockOn(ctx, gx, gy, 'y', j + 10, 82, z + 40, 3);
    clockOn(ctx, gx, gy, 'x', 86.5, j + 5.5, z + 40, 3);
    stage(1.2, z + 46, 20, 5);
    turn(ctx, gx, gy, 82, j + 5.5, z + 66, 26, (v) => (v > 23 ? 2.9 : 2.5), c, (az, v) => {
      const s = (az * 8) % 1;
      return v > 23 ? '#d9c08c' : s < 0.12 || s > 0.88 ? '#d9c08c' : v > 3 && v < 19 && s > 0.28 && s < 0.72 ? '#33281c' : null;
    }, '#a58450');
    for (let k = 0; k < 8; k++) turn(ctx, gx, gy, 82 + Math.cos(k * 0.785 + 0.4) * 2.7, j + 5.5 + Math.sin(k * 0.785 + 0.4) * 2.7, z + 92, 5, (v) => 0.5 * (1 - v / 5), '#d9c08c');
  }
  if (r === 1 && has('storkyrkan')) {
    // Storkyrkan and, behind it, the cast-iron spire of the German church
    const z = at(66, T.d);
    solid(ctx, gx, gy, 59, j + 1, z, 14, 9, 27, { top: '#ccc', left: front({ wall: plaster(shade('#d9a25a', LEFT), 3), u0: 59, u1: 73, z0: z, z1: z + 27, pitch: 3, arch: true, h: 14, w: 0.7, sill: 6, floor: 30, glass: '#46525c', frame: '#eadcc0', cornice: '#e6d6b4' }), right: plaster(shade('#d9a25a', RIGHT), 4) });
    gableX(ctx, gx, gy, 59, j + 1, z + 27, 14, 9, 8, '#5a5e64', { tile: 'slate', gable: plaster(shade('#d9a25a', RIGHT), 4) });
    bellTower(ctx, gx, gy, 73, j + 2, z, 6.4, 52, '#d9a25a', 'lantern');
  }
  if (r === n - 2 && has('tryphon')) {
    // St Tryphon: Romanesque front between two bell towers
    const z = at(70, T.d);
    const c = '#e0d3b6';
    solid(ctx, gx, gy, 66, j, z, 10, 9, 24, { top: c, left: (u, v) => {
      const dv = v - z;
      const du = Math.abs(u - 71);
      if (Math.hypot(du * 2.3, dv - 17) < 4) return Math.hypot(du * 2.3, dv - 17) > 3.1 ? '#efe4c8' : (Math.floor(Math.atan2(dv - 17, du) * 4) & 1) ? '#4a4238' : '#7a6e5c';
      if (du < 1.3 && dv < 9 + Math.sqrt(Math.max(0, 1.7 - du * du)) * 2) return du < 1 && dv < 8.4 ? '#3f3022' : '#efe4c8';
      return ashlar(shade(c, LEFT), 3, 3, 1.8)(u, v);
    }, right: ashlar(shade(c, RIGHT), 4, 3, 1.8) });
    gableY(ctx, gx, gy, 66, j, z + 24, 10, 9, 6, '#b4603c', { gable: ashlar(shade(c, LEFT), 5, 3, 1.8) });
    for (const i of [62, 76]) bellTower(ctx, gx, gy, i, j + 4.5, z, 4.2, 36, c, 'pyramid');
  }
  if (r === 1 && has('olaf')) {
    // St Olaf's needle spire over the roofs
    const z = at(84, T.d);
    solid(ctx, gx, gy, 75, j + 1, z, 13, 8, 24, { top: '#ccc', left: front({ wall: plaster(shade('#ece5d4', LEFT), 3), u0: 75, u1: 88, z0: z, z1: z + 24, pitch: 2.6, arch: true, h: 13, w: 0.55, sill: 5, floor: 30, glass: '#46525c' }), right: plaster(shade('#ece5d4', RIGHT), 4) });
    gableX(ctx, gx, gy, 75, j + 1, z + 24, 13, 8, 9, '#a5502f');
    solid(ctx, gx, gy, 88, j + 1.5, z, 6.4, 6.4, 50, { top: '#ccc', left: front({ wall: rubble(shade('#d8cfba', LEFT), 3), u0: 88, u1: 94.4, z0: z, z1: z + 50, pitch: 3, arch: true, h: 8, w: 0.5, sill: 12, floor: 14, glass: '#3a3630' }), right: front({ wall: rubble(shade('#d8cfba', RIGHT), 4), u0: j + 1.5, u1: j + 7.9, z0: z, z1: z + 50, pitch: 3, arch: true, h: 8, w: 0.5, sill: 12, floor: 14, glass: '#4a443a' }) });
    turn(ctx, gx, gy, 91.2, j + 4.7, z + 50, 62, (v) => 3.6 * (1 - v / 62) ** 1.12, '#5f9a86', (az, v) => ((az * 8) % 1 < 0.1 ? '#4a7d6c' : v % 7 < 0.5 ? '#55907c' : null));
    const q = P(gx, gy, 91.2, j + 4.7, z + 112);
    px(ctx, q.x - 0.5, q.y - 6, 1, 7, '#d8b24a');
  }
  if (r === Math.max(0, n - 2) && has('basilica')) {
    // the yellow basilica of Guanajuato: baroque towers and red domes
    const z = at(62, T.d);
    const c = '#e2ab3c';
    solid(ctx, gx, gy, 49, j, z, 26, T.d, 21, { top: c, left: front({ wall: plaster(shade(c, 0.8), 3), u0: 49, u1: 75, z0: z, z1: z + 21, pitch: 5, arch: true, h: 7, w: 0.8, sill: 8, floor: 30, glass: '#4a3a28', frame: '#efe0bc', cornice: '#efe0bc', door: { u: 55, w: 1.2, h: 10, c: '#5a3a24', arch: true, surround: '#c98a6a' } }), right: plaster(shade(c, 0.98), 4) });
    drum3(ctx, gx, gy, 67, j + 4.5, z + 21, 4.6, 7, c, (az, v) => (v > 6 ? '#efe0bc' : v > 1.5 && v < 5 && (az * 12) % 1 < 0.35 ? '#4a3a28' : null));
    dome3(ctx, gx, gy, 67, j + 4.5, z + 28, 4.7, 12, '#b8482f', { ribs: 16 });
    drum3(ctx, gx, gy, 67, j + 4.5, z + 39, 0.9, 4, '#efe0bc');
    for (const i of [50, 57]) bellTower(ctx, gx, gy, i, j + T.d - 5, z + 21, 3.6, i === 50 ? 26 : 18, c, 'dome');
  }
  if (r === n - 2 && has('taxiarchis')) {
    // Taksiyarhis, now the Rahmi Koç museum: rose stone, pediment, bell gable and a wide dome
    const z = at(69, T.d);
    const c = '#d9a98c';
    solid(ctx, gx, gy, 61, j, z, 16, T.d, 17, { top: c, left: front({ wall: ashlar(shade(c, LEFT), 3, 3, 1.8), u0: 61, u1: 77, z0: z, z1: z + 17, pitch: 3.4, arch: true, h: 8, w: 0.7, sill: 5, floor: 30, glass: '#4a5450', frame: '#efe2c8', quoin: '#efe2c8', cornice: '#efe2c8' }), right: ashlar(shade(c, RIGHT), 4, 3, 1.8) });
    gableX(ctx, gx, gy, 61, j, z + 17, 16, T.d, 5, '#b8643e', { gable: ashlar(shade(c, RIGHT), 4, 3, 1.8) });
    drum3(ctx, gx, gy, 69, j + 5, z + 19, 4, 6, '#e6c4aa', (az, v) => (v > 1.5 && v < 5 && (az * 12) % 1 < 0.35 ? '#4a5450' : null));
    dome3(ctx, gx, gy, 69, j + 5, z + 25, 4.2, 9, '#b8643e', { ribs: 20 });
    bellTower(ctx, gx, gy, 75, j + 5, z, 3.2, 34, '#e6c4aa', 'pyramid');
  }
  if (has('steps') && r < n) {
    // the long stairway climbing between the tea houses
    for (let k = 0; k < T.d + 2; k += 0.5) {
      const jj = j + k;
      const z = at(62, k);
      solid(ctx, gx, gy, 58.5, jj, z - 1, 7, 0.6, 1.4, { top: '#b0a896', left: '#7d7566', right: '#8f8778' });
    }
    for (let k = 1; k < T.d; k += 3.2) for (const i of [59, 65]) lantern(ctx, gx, gy, i, j + k, at(62, k) + 12, lamps, (f) => (Math.round(k) + f) % 3 !== 0, '#d1382a');
    crowd(ctx, gx, gy, 59, j + 1, 6, 7, 3, 60 + r, at(62, 5) - 1, 0);
  }
  if (has('funicular')) {
    for (let k = 0; k < T.d + 3; k += 0.5) {
      const z = at(91, k);
      for (const i of [89.5, 91, 92, 93.5]) rod(ctx, gx, gy, [i, j + k, z + 1], [i, j + k + 0.5, at(91, k + 0.5) + 1], '#5a5450', 0.5);
      if (Math.round(k * 2) % 3 === 0) rod(ctx, gx, gy, [89, j + k, z + 0.5], [94, j + k, z + 0.5], '#8a6a4a', 0.5);
    }
    if (r === 1) car2(ctx, gx, gy, 89, j + 3 - f, at(91, 3 - f) + 1, '#c9503f');
    if (r === n - 2) car2(ctx, gx, gy, 91.6, j + 3 + f, at(91, 3 + f) + 1, '#e0b042');
  }
  if (r === 1 && has('whitemin')) {
    const z = at(90);
    solid(ctx, gx, gy, 87, j + 2, z, 5, 5, 36, { top: '#f5f4ee', left: (u, v) => (v - z > 26 && v - z < 32 && Math.abs(u - 89.5) < 0.9 ? '#7a6a50' : v - z > 34 ? '#c9b98a' : shade('#fbfaf5', LEFT + 0.04)), right: (u, v) => (v - z > 26 && v - z < 32 && Math.abs(u - j - 4.5) < 0.9 ? '#8a7a5c' : v - z > 34 ? '#e3d3a4' : '#f3f1ea') });
    merlons(ctx, gx, gy, 87, j + 2, z + 36, 5, 5, '#fbfaf5', 1, 2);
    solid(ctx, gx, gy, 88.4, j + 3.4, z + 36, 2.2, 2.2, 8, plain('#f5f4ee'));
    spire(ctx, gx, gy, 88.2, j + 3.2, z + 44, 2.6, 5, () => '#3f8a62', () => '#5aa87c');
  }
  if (r === n - 1 && has('clockgate')) {
    // Puerta del Reloj: yellow gate with three arches and the clock tower
    const c = '#dfa94c';
    solid(ctx, gx, gy, 54, j, 0, 18, T.d, 17, { top: '#c9b48a', left: (u, v) => {
      const s = (u - 54) / 6;
      const x = Math.abs((s % 1) - 0.5) * 6;
      if (x < 1.6 && v < 8 + Math.sqrt(Math.max(0, 2.56 - x * x)) * 2.2) return '#3a2a1e';
      if (x < 2 && v < 8.4 + Math.sqrt(Math.max(0, 4 - x * x)) * 2.2) return '#f2ead8';
      return v > 15.5 ? '#f2ead8' : plaster(shade(c, 0.82), 3)(u, v);
    }, right: plaster(c, 4) });
    const t = (u0: number, z0: number, h: number, k: number): Paint => (u, v) => (v > z0 + h - 1.5 || Math.abs(u - u0) < 0.4 ? shade('#f2ead8', k) : plaster(shade(c, k), 5)(u, v));
    solid(ctx, gx, gy, 60, j + 5, 17, 6, 6, 18, { top: '#f2ead8', left: t(60.2, 17, 18, 0.82), right: t(j + 10.8, 17, 18, 1) });
    clockOn(ctx, gx, gy, 'y', j + 11, 63, 27, 3.4, '#f2ead8');
    clockOn(ctx, gx, gy, 'x', 66, j + 8, 27, 3.4, '#f2ead8');
    turn(ctx, gx, gy, 63, j + 8, 35, 9, (v) => (v > 8 ? 2.7 : 2.3), c, (az, v) => (v > 1.5 && v < 7 && (az * 8) % 1 < 0.45 ? '#3a2a1e' : v > 8 ? '#f2ead8' : null), '#c9b48a');
    turn(ctx, gx, gy, 63, j + 8, 44, 17, (v) => 2.4 * (1 - v / 17) ** 1.2, '#d98a4c', (az) => ((az * 8) % 1 < 0.12 ? '#f2ead8' : null));
  }
  if (r === n - 1 && has('plonlein')) {
    // the narrow yellow house at the fork, with the Siebers gate tower behind
    solid(ctx, gx, gy, 61, j - 4, 0, 6, 6, 44, { top: '#b3a892', left: rubble(shade('#c4b594', LEFT), 3), right: rubble(shade('#c4b594', RIGHT), 4) });
    clockOn(ctx, gx, gy, 'y', j + 2, 64, 36, 3);
    spire(ctx, gx, gy, 60.4, j - 4.6, 44, 7.2, 17, tiles('#97472c'), tiles('#b85c38'));
  }
  if (r === 1 && has('markettower')) {
    const z = 0;
    solid(ctx, gx, gy, 59, j, z, 10, 9, 14, { top: '#8c8a84', left: (u, v) => (Math.abs(u - 64) < 1.6 && v < 10 ? '#2c241e' : brick('#77746d', 3)(u, v)), right: brick('#97938a', 4) });
    for (const [o, zz, h] of [[0.5, 14, 8], [1.5, 28, 7]] as const) {
      solid(ctx, gx, gy, 59 + o, j + o, zz, 10 - 2 * o, 9 - 2 * o, h, { top: '#6a2a20', left: (u, v) => ((u - 59) % 1.8 < 0.4 ? '#6a2318' : v - zz > 5 ? '#2f6a6a' : '#e0c07c'), right: (u, v) => ((u - j) % 1.8 < 0.4 ? '#8a3022' : v - zz > 5 ? '#3f8a86' : '#f0d490') });
      sweepRoof(ctx, gx, gy, 59 + o - 2, j + o - 2, zz + h, 14 - 2 * o, 13 - 2 * o, 7, '#c49a3c', { curl: 3.5 });
    }
  }
  if (r === n - 1 && has('pool')) {
    // a white terrace with a plunge pool over the caldera
    const z = at(55, T.d);
    solid(ctx, gx, gy, 50.4, j + 1, z - 3, 9.4, T.d, 3.4, rendered('#fbfaf5'));
    water(ctx, gx, gy, 52, j + 3, 5, 5, f, '#46b3d0', z + 0.5);
    for (const [i, jj] of [[58, j + 4], [58, j + 7]]) solid(ctx, gx, gy, i, jj, z + 0.4, 1.2, 2.2, 1, plain('#d9b98a'));
  }
  if (r === n - 1 && has('fort')) {
    // the Old Fort of Zanzibar: coral-rag walls and round towers
    const c = '#b5a584';
    solid(ctx, gx, gy, 86, j, 3, 20, T.d, 17, { top: '#8fa05a', left: rubble(shade(c, LEFT), 3, 2.5), right: rubble(shade(c, RIGHT), 4, 2.5) });
    merlons(ctx, gx, gy, 86, j, 20, 20, T.d, c, 1.8);
    for (const i of [87, 105]) {
      drum3(ctx, gx, gy, i, j + T.d - 1, 3, 3, 22, c, (az, v) => (h2(Math.floor(az * 60), Math.floor(v / 2), 3) % 5 === 0 ? shade(c, 0.84) : v > 20 && Math.floor(az * 40) % 2 ? null : v > 20 ? shade(c, 0.7) : null), undefined, shade(c, 0.7));
    }
  }
}
function car2(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, c: string) {
  solid(ctx, gx, gy, i, j, z, 2.6, 3.6, 7, { top: shade(c, 1.15), left: (u, v) => (v - z > 3 && v - z < 6 && (u - i) % 1.2 > 0.3 ? '#cfe0e6' : shade(c, 0.8)), right: (u, v) => (v - z > 3 && v - z < 6 && (u - j) % 1.2 > 0.3 ? '#dfecf0' : c) });
}
/** Square bell tower with an open belfry under the chosen cap. */
function bellTower(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, s: number, h: number, c: string, cap: 'pyramid' | 'lantern' | 'dome') {
  const f = (u0: number, k: number): Paint => {
    const w = ashlar(shade(c, k), 7, 3, 1.8);
    return (u, v) => {
      const dv = v - z;
      const x = Math.abs(u - u0 - s / 2);
      const top = h - dv;
      if (top < 1.2 || Math.abs(top - 11) < 0.6 || Math.abs(dv - h * 0.42) < 0.6) return shade(c, k * 1.12);
      if (top > 2.5 && top < 9.5 && x < s * 0.2 && (top > 4 || x < s * 0.13)) return '#33281e';
      if (Math.abs(dv - h * 0.28) < 2 && x < 0.3) return '#33281e';
      return w(u, v);
    };
  };
  solid(ctx, gx, gy, i, j, z, s, s, h, { top: c, left: f(i, LEFT), right: f(j, RIGHT) });
  const ci = i + s / 2;
  const cj = j + s / 2;
  let q;
  if (cap === 'pyramid') {
    spire(ctx, gx, gy, i - 0.3, j - 0.3, z + h, s + 0.6, s * 1.7, tiles(shade('#a85c3c', 0.8)), tiles('#b8683f'));
    q = P(gx, gy, ci, cj, z + h + s * 1.7);
  } else if (cap === 'dome') {
    drum3(ctx, gx, gy, ci, cj, z + h, s * 0.4, 3, c);
    dome3(ctx, gx, gy, ci, cj, z + h + 3, s * 0.42, s * 1.2, '#b8482f', { ribs: 8 });
    q = P(gx, gy, ci, cj, z + h + 3 + s * 1.2);
  } else {
    // copper lantern in two tiers with a gilded finial
    turn(ctx, gx, gy, ci, cj, z + h, 26, (v) => (v < 7 ? s * 0.62 * (1 - (v / 7) ** 2 * 0.45) : v < 15 ? s * 0.28 : s * 0.36 * (1 - (v - 15) / 11)), '#4f6a62', (az, v) => (v >= 7.5 && v < 14 ? ((az * 8) % 1 < 0.4 ? '#22302c' : '#d8b24a') : null));
    q = P(gx, gy, ci, cj, z + h + 26);
  }
  px(ctx, q.x - 0.5, q.y - 4, 1, 5, '#d8b24a');
  px(ctx, q.x - 1.5, q.y - 3, 3, 0.5, '#d8b24a');
}

interface Fore {
  a: number;
  b: number;
  sea: boolean;
  canal: boolean;
  seaJ: number;
  canalJ: number;
  canalB: number;
  quay: number;
  townB: number;
  f: number;
}
/** Quayside, boats, bridges, trees and people in front of the houses. */
function foreground(ctx: C2, gx: number, gy: number, st: string, has: (k: string) => boolean, o: Fore) {
  const { a, b, sea, canal, seaJ, canalJ, canalB, quay, townB, f } = o;
  const at = (i: number, j: number, z = 0) => P(gx, gy, i, j, z);
  if (has('canaltrees')) for (let i = 7; i < a; i += 15) {
    const q = at(i, canalJ - 0.8, quay);
    tree(ctx, q.x, q.y, 4.6, i % 2 ? '#6f9a48' : '#7fa352');
  }
  if (has('bikes')) for (let i = 3; i < a; i += 7) bike(ctx, at(i, canalJ - 0.4, quay).x, at(i, canalJ - 0.4, quay).y, pick(['#b8443a', '#2f3a44', '#3a78a8', '#4a8a58'], i));
  if (canal || sea) crowd(ctx, gx, gy, 0, townB - 1.6, a, 1, 14, 31, quay, 0);
  if (has('greenhill') || has('schooner')) for (let i = 4; i < a; i += 9) solid(ctx, gx, gy, i, townB - 1.6, quay, 0.6, 0.6, 1.6, plain('#3a3a3a'));
  if (has('seawall')) {
    const c = st === 'kotor' ? '#c2b697' : '#a8a08c';
    solid(ctx, gx, gy, 0, townB - 1.4, 0, a, 1.8, quay + 9, { top: shade(c, 1.05), left: rubble(shade(c, LEFT), 5, 3), right: rubble(shade(c, RIGHT), 6, 3) });
    merlons(ctx, gx, gy, 0, townB - 1.4, quay + 9, a, 1.8, c, 2);
    for (const i of [30, 92]) solid(ctx, gx, gy, i, townB - 2.4, 0, 7, 3.6, quay + 17, masonry(c, i, 3, 1.8));
  }
  if (sea) {
    const J = seaJ;
    if (has('bridge')) {
      // a rabelo with port barrels in front, the Dom Luís I bridge crossing at the right
      const at2 = (i: number, j: number) => {
        hull(ctx, gx, gy, i, j, 13, 2.6, 2.6, '#5a3d28', { deck: '#8a6a44', bow: 0.4 });
        for (let k = 0; k < 6; k++) {
          const q = at(i + 2.5 + k * 1.1, j, 2.5);
          px(ctx, q.x - 1, q.y - 2.5, 2.5, 2.5, '#8a4f2c');
          px(ctx, q.x - 1, q.y - 2.5, 2.5, 0.5, '#c08a52');
          px(ctx, q.x, q.y - 2.5, 0.5, 2.5, '#5a3420');
        }
        const q = at(i + 9.5, j, 2);
        sail(ctx, q.x, q.y, 25, 13, '#e8ddc6', 'square');
      };
      at2(10 + f, J + 6);
      at2(50 + f, J + 12);
      ironArch(ctx, gx, gy, 104, J - 4, b + 0.5);
    } else if (has('dhow')) {
      for (const [i, j] of [[14, J + 6], [52, J + 11], [84, J + 6]]) {
        hull(ctx, gx, gy, i + f, j, 12, 3, 3, '#7a5236', { stripe: '#efe6d2', bow: 0.42 });
        const q = at(i + 6 + f, j, 3);
        sail(ctx, q.x, q.y, 28, 17, '#f0e8d6', 'lateen');
      }
    } else {
      const N = has('harbour') ? 6 : 4;
      for (let k = 0; k < N; k++) {
        const i = (k * (a / N) + f * (k % 2 ? 1 : -1) + 5) % (a - 12);
        const j = J + 4 + ((k * 5) % 12);
        const c = pick(['#e9e4d8', '#3f7aa8', '#b8483a', '#4a8a6a', '#e0b042'], k);
        hull(ctx, gx, gy, i, j, 6 + (k % 3) * 1.5, 2.2, 2, c, { stripe: k % 2 ? '#f4efe4' : '#3a5f7a', deck: '#b08a5c' });
        if (k % 3 === 1) {
          const q = at(i + 4, j, 2);
          sail(ctx, q.x, q.y, 20, 11, '#f6f2e8', 'lateen');
        } else if (k % 3 === 2) solid(ctx, gx, gy, i + 2, j - 0.7, 2, 2.4, 1.4, 3.4, { top: '#efe9dc', left: '#7d98a4', right: '#a9c0c8' });
      }
    }
    if (has('cliff') || has('caldera')) for (let k = 0; k < 16; k++) {
      // boulders and foam at the foot of the rock
      const hv = h2(k, 77);
      const i = hv % (a - 6);
      solid(ctx, gx, gy, i, J - 1, 0, 1.6 + (hv >>> 8) % 3, 1.2 + ((hv >>> 12) % 2), 2 + ((hv >>> 16) % 4), rocky(has('caldera') ? '#7d5444' : '#857a68', k));
      const q = at(i, J + 1.4);
      px(ctx, q.x - 2, q.y, 5, 0.5, '#dcecf4');
    }
  }
  if (canal) {
    if (has('japbridge')) {
      // the covered bridge of Hội An over the side canal
      solid(ctx, gx, gy, 98, canalJ - 2, 6, 7, 16, 2, { top: '#8a7a68', left: '#8f6a4a', right: rubble('#a8937a', 3) });
      wallX(ctx, gx, gy, 105, canalJ - 2, canalJ + 14, 0, 7, (u, v) => {
        const x = Math.abs(((u - canalJ + 2) % 5.33) - 2.66);
        return v < 1 + Math.sqrt(Math.max(0, 4 - x * x)) * 2.4 && x < 2 ? null : rubble('#b09c84', 4)(u, v);
      });
      solid(ctx, gx, gy, 98.6, canalJ - 1, 8, 5.8, 14, 9, { top: '#8a4a34', left: '#8a3a2c', right: (u, v) => ((u - canalJ) % 2 < 0.4 ? '#7a3426' : v < 11 ? '#a8503a' : '#3a2a20') });
      gableY(ctx, gx, gy, 98.6, canalJ - 1.5, 17, 5.8, 15, 6, '#7d6a5a', { over: 1, tile: 'barrel' });
    } else if (has('arch')) {
      for (const i of [96]) stoneBridge(ctx, gx, gy, i, canalJ - 1, canalB + 2, '#a39a88', 13, 6);
    } else for (const i of has('belfry') ? [36, 104] : has('hoist') ? [30, 98] : [110]) stoneBridge(ctx, gx, gy, i, canalJ - 1, canalB + 2, has('belfry') ? '#a87a60' : '#9a6a54', 9, 6);
    const n = 4;
    for (let k = 0; k < n; k++) {
      const i = (k * 31 + 6 + f * 2) % 116;
      const j = canalJ + 3.5 + (k % 2) * 4.5;
      if (has('schooner')) {
        hull(ctx, gx, gy, i, j, 17, 3.4, 4, pick(['#2f3a44', '#8a3a2c', '#e6dfd0', '#3a5a4a'], k), { stripe: '#e9e2d2', deck: '#a88a5e', bow: 0.35 });
        solid(ctx, gx, gy, i + 4, j - 0.8, 4, 4, 1.6, 2.6, plain('#d8c49a'));
        for (const [u, h] of [[6, 38], [12, 33]]) {
          const q = at(i + u, j, 4);
          px(ctx, q.x, q.y - h, 1, h, '#8a6438');
          px(ctx, q.x + 0.5, q.y - h, 0.5, h, '#b8905c');
          px(ctx, q.x - 5, q.y - h * 0.62, 11, 0.5, '#8a6438');
          for (const e of [-11, 11]) for (let s = 0; s < 1; s += 0.02) px(ctx, q.x + e * s, q.y - h + h * s + (e * s) / 2, 0.5, 0.5, '#6d6a64');
          px(ctx, q.x - 1, q.y - h * 0.62 - 1.5, 7, 1.5, '#e9e2d0');
          if (k % 2 && u === 12) {
            px(ctx, q.x + 1, q.y - h, 6, 4, '#c0342c');
            px(ctx, q.x + 3, q.y - h, 1, 4, '#f4efe4');
            px(ctx, q.x + 1, q.y - h + 1.5, 6, 1, '#f4efe4');
          }
        }
      } else if (has('stilts') || has('japbridge')) {
        hull(ctx, gx, gy, i, j, 9, 1.8, 1.8, '#5f4836', { bow: 0.4 });
        const q = at(i + 6, j, 1.5);
        px(ctx, q.x - 1, q.y - 6, 2.5, 5, '#3f5a6a');
        px(ctx, q.x - 0.5, q.y - 7.5, 1.5, 1.5, '#c99468');
        for (let y = 0; y < 2.5; y += 0.5) px(ctx, q.x + 0.2 - y * 1.5, q.y - 9.5 + y, 3 * y + 0.5, 0.5, y < 1.5 ? '#e6d3a0' : '#c4ac74');
        rod(ctx, gx, gy, [i + 6.6, j + 0.6, 8], [i + 9.5, j + 1.4, 0], '#8a6a44', 0.5);
        if (has('japbridge')) {
          paperLantern(ctx, gx, gy, i + 2, j, 6, (k + f) % 2 === 0, pick(['#c93a2c', '#e0a030', '#d9702c'], k));
          const g = at(i + 11, j + 1.5);
          px(ctx, g.x - 1, g.y - 0.5, 2.5, 1, '#e78aa0');
          px(ctx, g.x, g.y - 1.5, 0.5, 1, '#ffe2a0');
        }
      } else if (has('houseboat') && k === 1) {
        hull(ctx, gx, gy, i, canalJ + 2, 16, 3.4, 2.6, '#3a3f44', { stripe: '#b8443a' });
        solid(ctx, gx, gy, i + 2, canalJ + 0.8, 2.4, 11, 2.4, 4.5, { top: '#7d8a7a', left: (u, v) => (v > 4 && v < 6 && (u - i) % 2.2 < 1.3 ? '#cfe0e4' : '#5a7a6a'), right: '#7a9a88' });
      } else {
        // glass-roofed canal boat
        hull(ctx, gx, gy, i, j, 13, 2.8, 2, k % 2 ? '#e9e4d8' : '#2f4a5e', { stripe: '#b8443a' });
        solid(ctx, gx, gy, i + 1.5, j - 1, 2, 8.5, 2, 3, { top: '#a9c4cf', left: (u) => ((u - i) % 1.5 < 0.3 ? '#e9e4d8' : '#6f8d9a'), right: '#b9d2db' });
      }
    }
    for (let i = 10; i < a; i += 29) lampPost(ctx, gx, gy, i, canalJ + canalB + 1, 2, 17);
    crowd(ctx, gx, gy, 0, canalJ + canalB + 1, a, 12, 16, 37, 2, f);
  } else if (!sea) crowd(ctx, gx, gy, 0, b - 1.4, a, 1, 9, 33, 0, 0);
  if (has('snow')) for (let k = 0; k < 11; k++) {
    const q = at(4 + k * 12, k % 2 ? b - 1 : b - 22, k % 2 ? 0 : 2);
    pine(ctx, q.x, q.y, 15 + (k % 3) * 3, '#3f6650', true);
  }
  if (has('palms')) for (const i of [3, 27, 49, 76, 112, 124]) {
    const q = at(i, townB - 0.6, quay);
    palm(ctx, q.x, q.y, 22 + (i % 5) * 2);
  }
  if (has('parkfront')) for (let k = 0; k < 7; k++) {
    const q = at(6 + k * 19, b - 0.5);
    if (k % 3 === 1) cypress(ctx, q.x, q.y, 17);
    else tree(ctx, q.x, q.y, 4.5, '#5a8f44');
  }
  if (has('tango')) {
    // a couple dancing the tango on the cobbles, and painted statues on the balconies
    const q = at(70, b - 0.6);
    px(ctx, q.x - 2, q.y - 3.5, 1, 3.5, '#1c1c1e');
    px(ctx, q.x - 2.5, q.y - 8, 2.5, 4.5, '#26282c');
    px(ctx, q.x + 0.5, q.y - 7.5, 2, 4, '#c0342c');
    px(ctx, q.x + 0.5, q.y - 3.5, 3, 2, '#c0342c');
    px(ctx, q.x + 3, q.y - 1.5, 2, 0.5, '#e0ac69');
    px(ctx, q.x - 1.5, q.y - 10, 1.5, 2, '#e0ac69');
    px(ctx, q.x + 0.5, q.y - 9.5, 1.5, 2, '#e0ac69');
    px(ctx, q.x - 1.5, q.y - 10.5, 2, 1, '#1c1c1e');
  }
  if (st === 'gamla' || st === 'nola') car(ctx, gx, gy, 40, b - 4, st === 'nola' ? '#3f6a8a' : '#8a8f94', 7);
  if (has('windmill')) {
    // the old mill on Lovers' Hill
    const z = 48;
    drum3(ctx, gx, gy, 14, 5, z - 6, 3, 20, '#e2d3b2', (az, v) => (h2(Math.floor(az * 50), Math.floor(v / 2), 2) % 6 === 0 ? '#c9b890' : null));
    turn(ctx, gx, gy, 14, 5, z + 14, 8, (v) => 3.3 * (1 - v / 8), '#8a5a3c');
    const q = at(16, 7, z + 12);
    for (let k = 0; k < 8; k++) {
      const an = (k * Math.PI) / 4 + 0.2;
      for (let s = 0; s < 13; s += 0.5) px(ctx, q.x + Math.cos(an) * s, q.y + Math.sin(an) * s, 0.5, 0.5, '#6a4a34');
    }
  }
}
function bike(ctx: C2, x: number, y: number, c: string) {
  for (const dx of [0, 4.5]) {
    for (let k = 0; k < 12; k++) px(ctx, x + dx + Math.cos(k * 0.524) * 1.5, y - 1.5 + dx / 2 + Math.sin(k * 0.524) * 1.5, 0.5, 0.5, '#23262a');
  }
  for (let k = 0; k < 9; k++) px(ctx, x + k * 0.5, y - 1.5 - Math.min(k, 4) * 0.6 + k * 0.25, 0.5, 0.5, c);
  px(ctx, x + 4, y - 3.5, 1.5, 0.5, '#23262a');
}
/** Hump-backed bridge along Y with one arch, seen from its +X side. */
function stoneBridge(ctx: C2, gx: number, gy: number, i: number, j: number, len: number, c: string, rise: number, w = 6) {
  const top = (u: number) => 3 + rise * Math.sin((Math.PI * (u - j)) / len);
  const m = j + len / 2;
  const half = len * 0.34;
  for (let u = j; u < j + len; u += 0.25) {
    const z = top(u);
    for (let k = 0; k < w; k += 0.5) {
      const q = P(gx, gy, i + k, u, z);
      px(ctx, q.x - 0.5, q.y, 1, 1, k < 0.5 || k >= w - 0.5 ? shade(c, 1.1) : Math.floor(u * 2) % 3 === 0 ? '#8f8778' : '#a39b8b');
    }
  }
  const mat = brick(shade(c, RIGHT), 5);
  wallX(ctx, gx, gy, i + w, j, j + len, 0, rise + 7, (u, v) => {
    const t = top(u) + 2.5;
    if (v > t) return null;
    if (v > t - 0.8) return shade(c, 1.2);
    const x = Math.abs(u - m) / half;
    const ah = x < 1 ? Math.sqrt(1 - x * x) * (rise * 0.82) + 1 : 0;
    if (v < ah) return v < ah - 1.2 ? (v < 1 ? null : shade(c, 0.36)) : shade(c, 1.05);
    if (v < ah + 1.2 && x < 1.15) return shade(c, 1.15);
    return mat(u, v);
  });
}
/** Dom Luís I: two decks and a trussed iron arch over the Douro, running along Y. */
function ironArch(ctx: C2, gx: number, gy: number, i: number, j0: number, j1: number) {
  const c = '#7d8a94';
  const L = j1 - j0;
  const Z = 44;
  const arch = (u: number) => Z * 0.94 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u - j0) / L))) ** 0.75;
  for (const ii of [i, i + 5]) {
    const k = ii === i ? 0.7 : 1;
    solid(ctx, gx, gy, ii, j0 - 1, 0, 1.5, 2, Z, masonry('#b8ab94', 3, 3, 1.6));
    wallX(ctx, gx, gy, ii + 1, j0, j1, 0, Z + 1, (u, v) => {
      const o = arch(u);
      const inn = o - 4 - 4 * Math.abs((u - j0) / L - 0.5);
      if (v > Z - 2) return shade(c, k * 1.1);
      if (v > 8 && v < 10) return shade(c, k * 0.95);
      if (Math.abs(v - o) < 0.8 || Math.abs(v - inn) < 0.8) return shade(c, k * 1.05);
      if (v < o && v > inn) return Math.abs(((u * 1.2 + v * 0.35) % 2) - 1) < 0.22 || Math.abs(((u * 1.2 - v * 0.35 + 90) % 2) - 1) < 0.22 ? shade(c, k * 0.8) : null;
      if ((v > o || v < 8) && (u - j0) % 3 < 0.35 && (v > o ? true : false)) return shade(c, k * 0.75);
      if (v < inn && v > 10 && (u - j0) % 3 < 0.25) return shade(c, k * 0.6);
      return null;
    });
  }
  solid(ctx, gx, gy, i, j0 - 1, Z, 6.5, L + 1, 2, { top: '#8f8f8c', left: shade(c, 0.8), right: c });
  wallX(ctx, gx, gy, i + 6.5, j0 - 1, j1, Z + 2, Z + 4.5, (u, v) => (v > Z + 4 || (u * 2) % 1.5 < 0.4 ? shade(c, 1.1) : null));
  solid(ctx, gx, gy, i + 2, j0 + 5, Z + 2, 2.4, 9, 5, { top: '#e9e4d8', left: '#d8b030', right: (u, v) => (v > Z + 4.2 && (u - j0) % 1.5 > 0.3 ? '#5a6a74' : '#e9c440') });
}
