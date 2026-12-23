/**
 * Bakes the static part of an isometric room into one canvas: floor, ambient occlusion, light
 * pools under windows, contact shadows, rugs, the two back walls (with doors) and the wall art.
 * Patterns use world coordinates so floors read as one continuous building.
 */
import { DOOR_H, DOOR_W, ROOM, WALL_H, WALL_T } from '../../shared/world/iso/plan';
import type { IsoCell, WallSpec } from '../../shared/world/iso/types';
import { decorAssets } from '../assets/procedural/decor';
import { microAssets } from '../assets/procedural/micro';
import { serviceAssets } from '../assets/procedural/services';
import { shopAssets } from '../assets/procedural/shops';
import { travelAssets } from '../assets/procedural/travel';
import { chapterAssets } from '../assets/procedural/chapter';
import type { AssetDef } from '../assets/types';

type IsoRoom = IsoCell;
import { box, canvas, flipX, h2, px, shade, shearOnto, type C2 } from './raster';

/** Items painted into the floor instead of standing on it. */
export { FLAT_KINDS } from '../../shared/game/hidden';

export const BAKE_OX = 2 * ROOM + 8; // screen x of the room's north corner inside the bake
export const BAKE_OY = WALL_H + 8; // screen y of the north corner
const BAKE_W = 4 * ROOM + 16;
const BAKE_H = 2 * ROOM + WALL_H + 16;

/** Every flat asset that can hang on a wall (drawn flat, then sheared onto the iso wall). */
const decor = new Map<string, AssetDef>([...microAssets, ...shopAssets, ...serviceAssets, ...travelAssets, ...decorAssets, ...chapterAssets].filter((d) => d.origin === 'top').map((d) => [d.id, d]));

function flatArt(id: string, p: Record<string, unknown>): HTMLCanvasElement | null {
  const def = decor.get(id);
  if (!def) return null;
  const { w, h, padL } = def.size(p);
  return canvas(w, h, (ctx) => def.draw(ctx, p, 0, padL, 0));
}

/** Size on screen of a wall asset (logical px), for hit-testing it; null when it is not drawn. */
export function artSize(id: string, p: Record<string, unknown>): { w: number; h: number } | null {
  const def = decor.get(id);
  return def ? def.size(p) : null;
}

export function bakeRoom(room: IsoRoom): HTMLCanvasElement {
  return canvas(BAKE_W, BAKE_H, (ctx) => {
    const ox = BAKE_OX;
    const oy = BAKE_OY;
    const W0 = room.x * ROOM;
    const H0 = room.y * ROOM;
    const N = ROOM * ROOM;

    // The floor is computed per step in typed arrays and written straight into pixels:
    // one putImageData instead of ~16k fillRect calls keeps room creation cheap.
    const rgb = (hex: string) => {
      const n = parseInt(hex.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    const colR = new Uint8ClampedArray(N);
    const colG = new Uint8ClampedArray(N);
    const colB = new Uint8ClampedArray(N);
    const dark = new Float32Array(N); // 0..1 shadow
    const lit = new Float32Array(N); // 0..1 warm light
    const mix = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const setCol = (k: number, c: number[]) => {
      colR[k] = c[0];
      colG[k] = c[1];
      colB[k] = c[2];
    };

    // ---- floor pattern
    const f = room.floor;
    const cBase = rgb(f.base);
    const cAlt = rgb(f.alt);
    const cSeam = rgb(f.seam);
    const cHi = rgb(shade(f.base, 1.08));
    const cLo = rgb(shade(f.alt, 0.94));
    for (let i = 0; i < ROOM; i++)
      for (let j = 0; j < ROOM; j++) {
        const I = W0 + i;
        const J = H0 + j;
        let c: number[];
        if (f.kind === 'wood') {
          const band = Math.floor(J / 5);
          const off = h2(band, 7) % 24;
          const seg = Math.floor((I + off) / 24);
          c = h2(band, seg) % 3 === 0 ? cAlt : cBase;
          const shadeOf = h2(band, seg, 4) % 4;
          if (shadeOf === 0) c = mix(c, cLo, 0.6);
          else if (shadeOf === 1) c = mix(c, cHi, 0.45);
          const lane = ((J % 5) + 5) % 5;
          if (lane === 0 || (((I + off) % 24) + 24) % 24 === 0) c = cSeam;
          else if (h2(Math.floor(I / 5), J, seg) % 5 === 0) c = mix(c, cLo, 0.55); // long grain
          else if (lane === 1 && h2(I >> 1, band) % 4 === 0) c = mix(c, cHi, 0.7);
        } else if (f.kind === 'checker') {
          c = ((Math.floor(I / 8) + Math.floor(J / 8)) & 1) === 0 ? cBase : cSeam;
        } else if (f.kind === 'tile') {
          // every slab has its own shade and a lit edge beside the joint
          const sx = Math.floor(I / 12);
          const sy = Math.floor(J / 12);
          const slab = h2(sx, sy, 15) % 5;
          c = slab === 0 ? mix(cBase, cLo, 0.45) : slab === 1 ? mix(cBase, cHi, 0.5) : cBase;
          const ti = ((I % 12) + 12) % 12;
          const tj = ((J % 12) + 12) % 12;
          if (ti === 0 || tj === 0) c = cSeam;
          else if (ti === 1 || tj === 1) c = mix(c, cHi, 0.6);
          else if (h2(I, J, 5) % 23 === 0) c = mix(c, cLo, 0.5);
        } else if (f.kind === 'concrete' || f.kind === 'metal') {
          const hv = h2(I, J, 9) % 17;
          const worn = Math.sin(I / 19 + Math.sin(J / 11)) + Math.sin(J / 15 + I / 37);
          c = worn > 0.9 ? mix(cBase, cHi, 0.45) : worn < -0.9 ? mix(cBase, cLo, 0.55) : cBase;
          if (hv === 0) c = mix(c, cHi, 0.8);
          else if (hv < 3) c = mix(c, cLo, 0.7);
          if (f.kind === 'metal' && (((I % 16) + 16) % 16 === 0 || ((J % 16) + 16) % 16 === 0)) c = cSeam;
          if (f.kind === 'concrete' && ((I % 40) + 40) % 40 === 0) c = cSeam;
        } else if (f.kind === 'grass') {
          // mown lawn: broad light and dark drifts, tufts of blades, a daisy here and there
          const drift = Math.sin(I / 17 + Math.sin(J / 23) * 1.7) + Math.sin(J / 13 - I / 41);
          const hv = h2(I, J, 11);
          c = drift > 0.75 ? mix(cBase, cHi, 0.6) : drift < -0.8 ? mix(cBase, cLo, 0.7) : cBase;
          if (hv % 7 === 0) c = mix(c, cLo, 0.8);
          else if (hv % 7 === 1) c = mix(c, cHi, 0.9);
          else if (hv % 397 === 3) c = [246, 240, 210];
        } else if (f.kind === 'space') {
          const hv = h2(I, J, 61);
          c = hv % 97 === 0 ? [245, 246, 250] : hv % 211 === 1 ? [162, 155, 254] : cBase;
        } else if (f.kind === 'water') {
          c = (I * 3 + J) % 14 < 2 ? cHi : cBase;
        } else {
          const t = ((Math.floor(I / 16) + Math.floor(J / 16)) & 1) === 0;
          c = t ? cBase : cAlt;
          if (((I % 16) + 16) % 16 === 0 || ((J % 16) + 16) % 16 === 0) c = cSeam;
          else if (h2(I, J, 3) % 11 === 0) c = cLo;
        }
        setCol(i * ROOM + j, c);
      }

    // ---- light from the windows falls diagonally into the room
    for (const a of room.art) {
      if (a.asset !== 'window') continue;
      for (let d = 4; d < 44; d++)
        for (let k = 0; k < 18; k++) {
          const i = a.wall === 'ne' ? a.at + k + Math.floor(d / 3) : d;
          const j = a.wall === 'ne' ? d : a.at + k + Math.floor(d / 3);
          if (i < ROOM && j < ROOM) lit[i * ROOM + j] = Math.max(lit[i * ROOM + j], 0.16 * (1 - d / 44));
        }
    }

    // ---- rugs (flat) and contact shadows under everything that stands on the floor
    for (const it of room.items) {
      if (it.kind === 'earth') {
        // the planet below: drifting continents, ice caps, cloud bands and a thin glowing rim, lit as a ball
        const ocean = rgb('#123f78');
        const shelf = rgb('#2f7fb0');
        const land = rgb('#3f7f45');
        const desert = rgb('#b09a62');
        const cloud = rgb('#f1f5f8');
        const rim = rgb('#7fd3ff');
        const smooth = (x: number, y: number, s: number) => {
          const X = Math.floor(x);
          const Y = Math.floor(y);
          const ease = (t: number) => t * t * (3 - 2 * t);
          const fx = ease(x - X);
          const fy = ease(y - Y);
          const at = (p: number, q: number) => (h2(X + p + 50, Y + q + 50, s) % 256) / 255;
          return (at(0, 0) * (1 - fx) + at(1, 0) * fx) * (1 - fy) + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fy;
        };
        const cloudy = (x: number, y: number, s: number) => smooth(x, y, s) * 0.55 + smooth(x * 2.1, y * 2.1, s + 1) * 0.28 + smooth(x * 4.3, y * 4.3, s + 2) * 0.17;
        const R = it.a / 2;
        for (let i = 0; i < it.a; i++)
          for (let j = 0; j < it.b; j++) {
            const di = i - R;
            const dj = j - R;
            const d = Math.hypot(di, dj);
            if (d > R) continue;
            const I = it.i + i;
            const J = it.j + j;
            if (I < 0 || J < 0 || I >= ROOM || J >= ROOM) continue;
            const k = I * ROOM + J;
            if (d > R - 1.5) { setCol(k, rim); continue; }
            // unwrap the ball so shapes squeeze toward the rim
            const bulge = 1 + 0.5 * (d / R) ** 4;
            const u = (di / R) * bulge * 3 + 9;
            const v = (dj / R) * bulge * 3 + 9;
            const n = cloudy(u, v, 71);
            const lat = Math.abs(di + dj) / (R * 1.42);
            let c = n > 0.53 ? mix(land, desert, Math.max(0, Math.min(1, (cloudy(u * 1.6, v * 1.6, 75) - 0.42) * 5))) : n > 0.49 ? shelf : mix(ocean, shelf, Math.max(0, (n - 0.35) * 2));
            if (lat > 0.86) c = cloud;
            const w = cloudy(u * 1.3 + Math.sin(v * 2) * 0.5, v * 2.4, 79);
            if (w > 0.56) c = mix(c, cloud, Math.min(0.92, (w - 0.54) * 9));
            if (d > R - 5) c = mix(c, rim, 0.3);
            setCol(k, c);
            dark[k] = Math.max(dark[k], Math.max(0, (di + dj) / (2 * R)) * 0.5);
          }
        continue;
      }
      if (it.kind === 'furrows') {
        // ploughed rows behind the tractor (j < split), golden stubble ahead of it
        const split = Number(it.p.split ?? 0);
        const soilA = rgb('#6d4c35');
        const soilB = rgb('#5a3d2a');
        const soilWet = rgb('#4e3424');
        const wheatA = rgb('#d9b45a');
        const wheatB = rgb('#c9a24a');
        const sprout = rgb('#7cb342');
        for (let i = 0; i < it.a; i++)
          for (let j = 0; j < it.b; j++) {
            const I = it.i + i;
            const J = it.j + j;
            if (I < 0 || J < 0 || I >= ROOM || J >= ROOM) continue;
            const k = I * ROOM + J;
            if (J < split) {
              const ridge = (J >> 1) % 3 === 0;
              setCol(k, J > split - 6 ? soilWet : ridge ? soilB : h2(I, J, 81) % 23 === 0 && J < split - 30 ? sprout : soilA);
            } else setCol(k, (J + (h2(I >> 2, J, 82) % 2)) % 3 === 0 ? wheatB : h2(I, J, 83) % 11 === 0 ? wheatB : wheatA);
          }
        continue;
      }
      if (it.kind === 'enclosure' || it.kind === 'lakeWater' || it.kind === 'pitch') {
        const sport = String(it.p.kind ?? '');
        const dirt = rgb('#c8a46b');
        const dirt2 = rgb('#b8925a');
        const water = rgb('#33809f');
        const waterDeep = rgb('#1f5a78');
        const wave = rgb('#8cc6d8');
        const shore = rgb('#d9c28d');
        const white = rgb('#f5f6fa');
        const grassA = rgb('#4caf50');
        const grassB = rgb('#43a047');
        const woodA = rgb('#d9a066');
        const woodB = rgb('#c48a52');
        const paint = rgb('#e67e22');
        const sand = rgb('#ead6a6');
        for (let i = 0; i < it.a; i++)
          for (let j = 0; j < it.b; j++) {
            const I = it.i + i;
            const J = it.j + j;
            if (I < 0 || J < 0 || I >= ROOM || J >= ROOM) continue;
            const k = I * ROOM + J;
            if (it.kind === 'enclosure') setCol(k, h2(I, J, 51) % 6 === 0 ? dirt2 : dirt);
            else if (it.kind === 'lakeWater') {
              const edge = Math.min(i, j, it.a - 1 - i, it.b - 1 - j);
              const wobble = h2(Math.floor(i / 6), Math.floor(j / 6), 52) % 3;
              if (edge < 2 + wobble) setCol(k, shore);
              else {
                // still water: darker toward the middle, broken ripples
                const deepen = Math.min(1, edge / 30);
                const ripple = Math.sin((I + J * 2.4) / 5 + Math.sin(I / 9 - J / 13) * 1.6);
                const c = mix(edge < 6 ? mix(water, shore, 0.3) : water, waterDeep, deepen);
                setCol(k, ripple > 0.9 && h2(I >> 2, J, 33) % 3 ? mix(c, wave, 0.55) : ripple < -0.75 ? mix(c, waterDeep, 0.5) : c);
              }
            } else {
              const border = i < 2 || j < 2 || i >= it.a - 2 || j >= it.b - 2;
              const mid = Math.abs(i - Math.floor(it.a / 2)) < 1;
              const ring = Math.abs(Math.hypot(i - it.a / 2, (j - it.b / 2) * 1) - 12) < 0.8;
              const lineHere = border || mid || (sport !== 'volleyball' && ring);
              if (sport === 'football') setCol(k, lineHere ? white : Math.floor(i / 8) % 2 ? grassA : grassB);
              else if (sport === 'basketball') setCol(k, lineHere ? white : Math.abs(i - 4) < 12 && Math.abs(j - it.b / 2) < 10 || Math.abs(i - (it.a - 4)) < 12 && Math.abs(j - it.b / 2) < 10 ? paint : (J >> 2) % 2 ? woodA : woodB);
              else setCol(k, lineHere ? white : sand);
            }
          }
        continue;
      }
      if (it.kind === 'road') {
        // asphalt with dashed lane lines, kerbs and a zebra crossing
        const asphalt = rgb('#4b4f54');
        const grit = rgb('#575c62');
        const white = rgb('#f5f6fa');
        const kerb = rgb('#9aa0a6');
        for (let i = 0; i < it.a; i++)
          for (let j = 0; j < it.b; j++) {
            const I = it.i + i;
            const J = it.j + j;
            if (I < 0 || J < 0 || I >= ROOM || J >= ROOM) continue;
            let c = h2(I, J, 53) % 11 === 0 ? grit : asphalt;
            if (j < 1 || j >= it.b - 1) c = kerb;
            else if ((j === 18 || j === 37) && (W0 + I) % 12 < 6) c = white;
            else if (I >= 52 && I < 66 && j > 1 && j < it.b - 2 && (J >> 1) % 2 === 0 && I % 3 !== 0) c = white;
            setCol(I * ROOM + J, c);
          }
        continue;
      }
      if (it.kind === 'safetyLine' || it.kind === 'sawdust') {
        const y1 = rgb('#f1c40f');
        const y2 = rgb('#2d3436');
        const dust = rgb('#e3c08f');
        for (let i = 0; i < it.a; i++)
          for (let j = 0; j < it.b; j++) {
            const I = it.i + i;
            const J = it.j + j;
            if (I < 0 || J < 0 || I >= ROOM || J >= ROOM) continue;
            if (it.kind === 'safetyLine') setCol(I * ROOM + J, ((I + J) >> 2) % 2 ? y1 : y2);
            else if (h2(I, J, 41) % 9 === 0) setCol(I * ROOM + J, dust);
          }
        continue;
      }
      if (it.kind === 'waterFloor' || it.kind === 'platformEdge') {
        const water = rgb('#35748f');
        const wave = rgb('#7fb3c4');
        const deep = rgb('#275a78');
        const foam = rgb('#e4f3f8');
        const shallow = rgb('#5fa6ab');
        const I0 = it.i;
        const J0 = it.j;
        const yellow = rgb('#f1c40f');
        const dark = rgb('#2d3436');
        for (let i = 0; i < it.a; i++)
          for (let j = 0; j < it.b; j++) {
            const I = it.i + i;
            const J = it.j + j;
            if (I < 0 || J < 0 || I >= ROOM || J >= ROOM) continue;
            if (it.kind === 'platformEdge') setCol(I * ROOM + J, (I >> 2) % 2 === 0 && j === 1 ? dark : yellow);
            else {
              // depth away from the banks, a swell of broken wave crests, foam where it meets land
              const bank = Math.min(I0 > 0 ? i : 99, J0 > 0 ? j : 99, I0 + it.a < ROOM ? it.a - 1 - i : 99, J0 + it.b < ROOM ? it.b - 1 - j : 99);
              const X = W0 + I;
              const Y = H0 + J;
              const swell = Math.sin((X + Y * 2.4) / 5 + Math.sin(X / 9 - Y / 13) * 1.6);
              let c = mix(water, deep, Math.min(1, bank / 26));
              if (swell > 0.92 && h2(X >> 2, Y, 33) % 3) c = mix(c, wave, 0.5);
              else if (swell < -0.7) c = mix(c, deep, 0.6);
              if (h2(X, Y, 35) % 173 === 0) c = foam;
              if (bank < 1 + (h2(X >> 2, Y >> 2, 34) % 2)) c = foam;
              else if (bank < 5) c = mix(c, shallow, 0.55 - bank * 0.09);
              setCol(I * ROOM + J, c);
            }
          }
        continue;
      }
      if (it.kind === 'foamFloor') {
        const wet = rgb('#9fc7dc');
        const sud = rgb('#eaf6fb');
        for (let i = 0; i < it.a; i++)
          for (let j = 0; j < it.b; j++) {
            const I = it.i + i;
            const J = it.j + j;
            if (I < 0 || J < 0 || I >= ROOM || J >= ROOM) continue;
            const hv = h2(I, J, 21) % 9;
            if (hv < 4) setCol(I * ROOM + J, hv === 0 ? sud : wet);
          }
        continue;
      }
      if (it.kind === 'rug') {
        const col = String(it.p.c ?? '#b33939');
        const cb = rgb(shade(col, 0.7));
        const cm = rgb(shade(col, 1.2));
        const cc = rgb(col);
        for (let i = 0; i < it.a; i++)
          for (let j = 0; j < it.b; j++) {
            const I = it.i + i;
            const J = it.j + j;
            if (I < 0 || J < 0 || I >= ROOM || J >= ROOM) continue;
            const border = i < 2 || j < 2 || i >= it.a - 2 || j >= it.b - 2;
            const motif = (i + j) % 6 === 0 || (i - j + 60) % 6 === 0;
            setCol(I * ROOM + J, border ? cb : motif ? cm : cc);
          }
        continue;
      }
      // a landmark brings its own ground, a mosaic lies in the floor: a contact shadow would only draw a square ring around it
      if (it.p.arch || it.p.flush) continue;
      for (let i = 0; i < it.a + 3; i++)
        for (let j = 0; j < it.b + 2; j++) {
          const I = it.i + i;
          const J = it.j + j;
          if (I < 0 || J < 0 || I >= ROOM || J >= ROOM) continue;
          const k = I * ROOM + J;
          dark[k] = Math.min(0.6, dark[k] + 0.2);
        }
    }

    // ---- ambient occlusion along the walls
    for (let i = 0; i < ROOM; i++)
      for (let d = 0; d < 10; d++) {
        const a = 0.22 * (1 - d / 10);
        dark[i * ROOM + d] = Math.min(0.6, dark[i * ROOM + d] + a);
        dark[d * ROOM + i] = Math.min(0.6, dark[d * ROOM + i] + a);
      }

    // ---- write pixels: each step is a 4x1 run at (ox + 2(i - j) - 2, oy + i + j)
    const img = ctx.getImageData(0, 0, BAKE_W, BAKE_H);
    const d8 = img.data;
    for (let i = 0; i < ROOM; i++)
      for (let j = 0; j < ROOM; j++) {
        const k = i * ROOM + j;
        const m = 1 - dark[k];
        const l = lit[k];
        const r = colR[k] * m * (1 - l) + 255 * l;
        const g = colG[k] * m * (1 - l) + 240 * l;
        const b = colB[k] * m * (1 - l) + 200 * l;
        const x0 = ox + 2 * (i - j) - 2;
        const y = oy + i + j;
        let o = (y * BAKE_W + x0) * 4;
        for (let q = 0; q < 4; q++, o += 4) {
          d8[o] = r;
          d8[o + 1] = g;
          d8[o + 2] = b;
          d8[o + 3] = 255;
        }
      }
    ctx.putImageData(img, 0, 0);

    // ---- walls: north-west (along Y) then north-east (along X), each with its art
    drawWall(ctx, room, 'nw', room.nw, ox, oy);
    drawWall(ctx, room, 'ne', room.ne, ox, oy);
    // corner post
    if (room.ne.kind !== 'none' || room.nw.kind !== 'none') box(ctx, ox, oy - 2 * WALL_T, WALL_T, WALL_T, WALL_H, { top: shade(room.wall.trim, 1.3), left: shade(room.wall.base, 0.7), right: shade(room.wall.base, 0.8) });
  });
}

function drawWall(ctx: C2, room: IsoRoom, side: 'ne' | 'nw', spec: WallSpec, ox: number, oy: number) {
  const base = side === 'ne' ? shade(room.wall.base, 0.97) : shade(room.wall.base, 0.86);
  const top = shade(room.wall.trim, 1.35);
  const end = shade(room.wall.base, 0.7);
  const trim = room.wall.trim;
  // a wall segment from s to e (steps along the wall) of height h, bottom at z
  const seg = (s: number, e: number, h: number, z = 0) => {
    if (e <= s || h <= 0) return;
    if (side === 'ne') box(ctx, ox + 2 * (s + WALL_T), oy + s - WALL_T - z, e - s, WALL_T, h, { top, left: base, right: end });
    else box(ctx, ox + 2 * (-WALL_T - s), oy - WALL_T + s - z, WALL_T, e - s, h, { top, left: end, right: base });
  };
  // the face plane point at (u along the wall, z up)
  const face = (u: number, z: number) => (side === 'ne' ? { x: ox + 2 * u, y: oy + u - z } : { x: ox - 2 * u - 2, y: oy + u - z });

  if (spec.kind === 'none') return;
  if (spec.kind === 'low') {
    seg(0, ROOM, 14);
    seg(0, WALL_T + 2, WALL_H);
    seg(ROOM - WALL_T - 2, ROOM, WALL_H);
  } else if (spec.kind === 'door') {
    seg(0, spec.door, WALL_H);
    seg(spec.door + DOOR_W, ROOM, WALL_H);
    seg(spec.door, spec.door + DOOR_W, WALL_H - DOOR_H, DOOR_H);
  } else seg(0, ROOM, WALL_H);

  // baseboard + crown on the room-facing face
  const solid = (u: number) => spec.kind === 'wall' || (spec.kind === 'door' && (u < spec.door || u >= spec.door + DOOR_W));
  for (let u = 0; u < ROOM; u++) {
    if (spec.kind === 'low') {
      const q = face(u, 3);
      px(ctx, q.x, q.y, 2, 3, trim);
      continue;
    }
    const top = face(u, WALL_H);
    px(ctx, top.x, top.y, 2, 2, shade(base, 1.08));
    if (!solid(u)) continue;
    const q = face(u, 4);
    px(ctx, q.x, q.y, 2, 4, trim);
    const hl = face(u, 4);
    px(ctx, hl.x, hl.y, 2, 1, shade(trim, 1.3));
  }
  // door frame
  if (spec.kind === 'door') {
    for (let z = 0; z < DOOR_H; z++) {
      const l = face(spec.door, z + 1);
      const r = face(spec.door + DOOR_W - 1, z + 1);
      px(ctx, l.x, l.y, 2, 1, shade(trim, 0.8));
      px(ctx, r.x, r.y, 2, 1, shade(trim, 0.8));
    }
    for (let u = spec.door; u < spec.door + DOOR_W; u++) {
      const q = face(u, DOOR_H + 1);
      px(ctx, q.x, q.y, 2, 2, shade(trim, 0.8));
    }
  }
  // wall art, sheared onto the face
  for (const a of room.art) {
    if (a.wall !== side) continue;
    const art = flatArt(a.asset, a.p);
    if (!art) continue;
    const q = face(a.at, a.z);
    // the NW wall runs right-to-left on screen: mirror the art so its writing reads normally
    shearOnto(ctx, side === 'ne' ? art : flipX(art), side === 'ne' ? q.x : q.x + 2, q.y, side === 'ne' ? 'x' : 'y');
  }
  void h2;
}
