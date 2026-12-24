import { Application, CanvasSource, Container, Sprite, Texture, TilingSprite } from 'pixi.js';
import { ROOM, WALL_H } from '../../shared/world/iso/plan';
import type { Gloom, IsoCell, IsoPerson } from '../../shared/world/iso/types';
import { cellKey, hash } from '../../shared/world';
import type { CellSource } from '../engine/sources';
import { BAKE_OX, BAKE_OY, FLAT_KINDS, artSize, bakeRoom } from './bake';
import { PAX, PAY, PH, PW, POSE_FPS, POSE_FRAMES, personCanvas } from './people';
import { propSprite, type PropSprite } from './props';
import { canvas, h2, resOf } from './raster';
import { crowdFor, passersBy } from './crowd';
import { decorateMonument, rollStory, rollWeather, type Weather } from './visit';
import { dress } from './outfit';
import { ambientItems, decorateTree } from './ambient';
import { Rng } from '../../shared/world/rng';
import type { Story } from '../../shared/world/types';
import { LANDMARK_HMAX } from './landmarkProps';

const ROOM_W = 4 * ROOM; // logical width of a room diamond
const ROOM_H = 2 * ROOM;
/** Zoom stops at whole multiples (1x..10x) so every pixel is the same size on screen. */
const ZOOM_MAX = 10;
/** Keyboard pan speed, logical px per second. */
const KEY_SPEED = 420;

const texCache = new WeakMap<HTMLCanvasElement, Texture>();
function tex(c: HTMLCanvasElement): Texture {
  let t = texCache.get(c);
  if (!t) {
    // 2x sprite canvases carry their resolution, so they still take their logical size on screen;
    // pixels stay crisp when magnified and are averaged (not dropped) when shown below 1:1
    t = new Texture({ source: new CanvasSource({ resource: c, resolution: resOf(c), scaleMode: 'nearest', magFilter: 'nearest', minFilter: 'linear' }) });
    texCache.set(c, t);
  }
  return t;
}
const scr = (I: number, J: number) => ({ x: 2 * (I - J), y: I + J });
/** World steps under a logical screen point. */
const toSteps = (x: number, y: number) => ({ I: (x / 2 + y) / 2, J: (y - x / 2) / 2 });

/** Pixel-cloud fog for rooms you have not entered yet (and the void beyond). */
function fogCanvas(opacity: number): HTMLCanvasElement {
  return canvas(64, 32, (ctx) => {
    ctx.fillStyle = `rgba(22,26,52,${opacity})`;
    ctx.fillRect(0, 0, 64, 32);
    for (let k = 0; k < 40; k++) {
      const hv = h2(k, 5, 3);
      const cx = hv % 64;
      const cy = (hv >>> 8) % 32;
      const r = 2 + ((hv >>> 16) % 5);
      ctx.fillStyle = k % 2 ? 'rgba(120,128,190,0.25)' : 'rgba(170,176,225,0.14)';
      for (let dy = -r; dy <= r; dy++)
        for (let dx = -2 * r; dx <= 2 * r; dx++)
          if ((dx * dx) / 4 + dy * dy <= r * r && (dx + dy) % 2 === 0) ctx.fillRect((cx + dx + 64) % 64, (cy + dy + 32) % 32, 1, 1);
    }
  });
}

interface Anim {
  sprite: Sprite;
  ps: PropSprite;
  phase: number;
  frame: number;
}
interface PersonView {
  sprite: Sprite;
  shadow: Sprite;
  person: IsoPerson;
  key: string;
}

let shadowTex: Texture | null = null;
function shadow(): Texture {
  shadowTex ??= tex(
    canvas(14, 5, (ctx) => {
      ctx.fillStyle = 'rgba(15,10,30,0.28)';
      for (const [x, y, w] of [[3, 0, 8], [1, 1, 12], [0, 2, 14], [1, 3, 12], [3, 4, 8]]) ctx.fillRect(x, y, w, 1);
    }),
  );
  return shadowTex;
}

/** Tiny particle textures for the weather. */
const particleTex: Record<string, Texture> = {};
type ParticleKind = 'rain' | 'snow' | 'mist' | 'leaf0' | 'leaf1' | 'leaf2' | 'petal' | 'streak' | 'glint' | 'star';
const nightCache: Record<string, Texture> = {};
/** Moon, stars and lamp light for night rooms. */
function nightTex(kind: 'moon' | 'star' | 'glow' | 'bulb'): Texture {
  return (nightCache[kind] ??= tex(
    kind === 'moon'
      ? canvas(32, 32, (ctx) => {
          for (let y = 0; y < 32; y++)
            for (let x = 0; x < 32; x++) {
              const d = Math.hypot(x - 15.5, y - 15.5);
              if (d < 7) ctx.fillStyle = (x * 7 + y * 3) % 11 === 0 || Math.hypot(x - 13, y - 13) < 1.6 ? '#d9dfe8' : '#f6f3e6';
              else if (d < 15) ctx.fillStyle = `rgba(220,230,255,${0.28 * (1 - (d - 7) / 8)})`;
              else continue;
              ctx.fillRect(x, y, 1, 1);
            }
        })
      : kind === 'star'
        ? canvas(3, 3, (ctx) => {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(1, 0, 1, 3);
            ctx.fillRect(0, 1, 3, 1);
          })
        : kind === 'bulb'
          ? canvas(14, 14, (ctx) => {
              for (let y = 0; y < 14; y++)
                for (let x = 0; x < 14; x++) {
                  const d = Math.hypot(x - 6.5, y - 6.5);
                  if (d > 7) continue;
                  ctx.fillStyle = `rgba(255,214,140,${0.85 * (1 - d / 7) ** 1.5})`;
                  ctx.fillRect(x, y, 1, 1);
                }
            })
          : canvas(72, 36, (ctx) => {
              // a soft warm pool of light on the ground, flattened to the iso floor
              for (let y = 0; y < 36; y++)
                for (let x = 0; x < 72; x++) {
                  const d = Math.hypot((x - 35.5) / 36, (y - 17.5) / 18);
                  if (d > 1) continue;
                  ctx.fillStyle = `rgba(255,190,100,${0.32 * (1 - d) ** 1.4})`;
                  ctx.fillRect(x, y, 1, 1);
                }
            }),
  ));
}
const LEAF = ['#d35400', '#e1a03a', '#a0522d'];
function particle(kind: ParticleKind): Texture {
  if (kind.startsWith('leaf') || kind === 'petal')
    return (particleTex[kind] ??= tex(
      canvas(3, 2, (ctx) => {
        ctx.fillStyle = kind === 'petal' ? '#ffc0dc' : LEAF[Number(kind.slice(4))];
        ctx.fillRect(0, 0, 3, 1);
        ctx.fillRect(1, 1, 2, 1);
      }),
    ));
  if (kind === 'streak')
    return (particleTex[kind] ??= tex(
      canvas(14, 1, (ctx) => {
        for (let x = 0; x < 14; x++) {
          ctx.fillStyle = `rgba(235,240,245,${0.55 * Math.sin((x / 13) * Math.PI)})`;
          ctx.fillRect(x, 0, 1, 1);
        }
      }),
    ));
  if (kind === 'glint')
    return (particleTex[kind] ??= tex(
      canvas(3, 3, (ctx) => {
        ctx.fillStyle = 'rgba(235,250,255,0.9)';
        ctx.fillRect(1, 0, 1, 3);
        ctx.fillRect(0, 1, 3, 1);
      }),
    ));
  return (particleTex[kind] ??= tex(
    kind === 'rain'
      ? canvas(1, 6, (ctx) => {
          ctx.fillStyle = 'rgba(200,225,255,0.75)';
          ctx.fillRect(0, 0, 1, 6);
        })
      : kind === 'snow'
        ? canvas(2, 2, (ctx) => {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, 2, 2);
          })
        : canvas(48, 16, (ctx) => {
            for (let y = 0; y < 16; y++)
              for (let x = 0; x < 48; x++) {
                const d = ((x - 24) / 24) ** 2 + ((y - 8) / 8) ** 2;
                if (d < 1 && (x + y) % 2 === 0) {
                  ctx.fillStyle = `rgba(235,240,245,${0.55 * (1 - d)})`;
                  ctx.fillRect(x, y, 1, 1);
                }
              }
          }),
  ));
}
const WEATHER_TINT: Partial<Record<Weather, [number, number]>> = {
  cloudy: [0x4a5060, 0.3], rain: [0x2f3b55, 0.38], snow: [0xc4d0e0, 0.3], fog: [0xd0d6de, 0.35], sunset: [0xff7a2e, 0.24],
  night: [0x0b1a46, 0.38], sunny: [0xffe39a, 0.14], icy: [0xbfe3ff, 0.32], windy: [0x8d99a3, 0.14], spring: [0xffcfe4, 0.12], autumn: [0xe08a3c, 0.17],
};

let sparkleTex: Texture | null = null;
/** A small four-point star for game mode finds and hints. */
function sparkle(): Texture {
  sparkleTex ??= tex(
    canvas(15, 15, (ctx) => {
      for (let k = 0; k < 15; k++) {
        const a = 1 - Math.abs(k - 7) / 8;
        ctx.fillStyle = `rgba(255,236,150,${a})`;
        ctx.fillRect(k, 7, 1, 1);
        ctx.fillRect(7, k, 1, 1);
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(6, 6, 3, 3);
    }),
  );
  return sparkleTex;
}

/** The drawn (non-transparent) part of a sprite canvas, in logical px; sprite canvases leave a lot of air above. */
const boxCache = new WeakMap<HTMLCanvasElement, { x0: number; y0: number; x1: number; y1: number }>();
function opaqueBox(c: HTMLCanvasElement) {
  let b = boxCache.get(c);
  if (!b) {
    const res = resOf(c);
    const d = c.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
    for (let y = 0; y < c.height; y++)
      for (let x = 0; x < c.width; x++)
        if (d[(y * c.width + x) * 4 + 3] > 40) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    b = x1 >= x0 ? { x0: x0 / res, y0: y0 / res, x1: (x1 + 1) / res, y1: (y1 + 1) / res } : { x0: 0, y0: 0, x1: c.width / res, y1: c.height / res };
    boxCache.set(c, b);
  }
  return b;
}

/** Screen box of the drawn part of a sprite (its whole box when it is not a canvas). */
function drawnBounds(s: Sprite) {
  const src = s.texture?.source?.resource;
  if (!(src instanceof HTMLCanvasElement)) return s.getBounds();
  const o = opaqueBox(src);
  const W = s.texture.orig.width;
  const H = s.texture.orig.height;
  const pts = [o.x0, o.x1].flatMap((x) => [o.y0, o.y1].map((y) => s.toGlobal({ x: x - s.anchor.x * W, y: y - s.anchor.y * H })));
  const x0 = Math.min(...pts.map((p) => p.x));
  const y0 = Math.min(...pts.map((p) => p.y));
  return { x: x0, y: y0, width: Math.max(...pts.map((p) => p.x)) - x0, height: Math.max(...pts.map((p) => p.y)) - y0 };
}

/** Game mode: hidden spots on a monument's silhouette (sprite-local logical px), the same on every visit. */
const HOTSPOT_COUNT = 3;
function monumentSpots(c: HTMLCanvasElement, x: number, y: number): { x: number; y: number }[] {
  const res = resOf(c);
  const data = c.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, c.width, c.height).data;
  const W = c.width / res;
  const Hh = c.height / res;
  const out: { x: number; y: number }[] = [];
  for (let tries = 0; tries < 4000 && out.length < HOTSPOT_COUNT; tries++) {
    const px = hash(x, y, 31, tries) % Math.floor(W);
    const py = hash(x, y, 47, tries) % Math.floor(Hh);
    if (data[(Math.floor(py * res) * c.width + Math.floor(px * res)) * 4 + 3] < 200) continue;
    if (out.some((o) => Math.hypot(o.x - px, o.y - py) < 36 - tries / 200)) continue;
    out.push({ x: px, y: py });
  }
  return out;
}

let fogMaskTex: Texture | null = null;
let floorMaskTex: Texture | null = null;
/**
 * Room-shaped mask: the floor diamond plus the band of the back walls. `floorOnly` (game mode fog)
 * leaves the walls out, so a closed room never rises over the open room behind it.
 */
function fogMask(floorOnly = false): Texture {
  if (floorOnly)
    return (floorMaskTex ??= tex(
      canvas(ROOM_W + 16, ROOM_H + WALL_H + 16, (ctx) => {
        ctx.fillStyle = '#fff';
        const cx = ROOM_W / 2 + 8;
        const top = WALL_H + 8;
        for (let y = 0; y <= ROOM_H; y++) {
          const half = 2 * Math.min(y, ROOM_H - y);
          ctx.fillRect(cx - half, top + y, half * 2, 1);
        }
      }),
    ));
  fogMaskTex ??= tex(
    canvas(ROOM_W + 16, ROOM_H + WALL_H + 16, (ctx) => {
      ctx.fillStyle = '#fff';
      const cx = ROOM_W / 2 + 8;
      const top = WALL_H + 8;
      for (let y = 0; y <= ROOM_H; y++) {
        const half = 2 * Math.min(y, ROOM_H - y);
        ctx.fillRect(cx - half, top + y, half * 2, 1);
      }
      for (let y = 0; y < ROOM_H / 2; y++) {
        const half = 2 * y;
        ctx.fillRect(cx - half - 2, top + y - WALL_H, half * 2 + 4, WALL_H);
      }
    }),
  );
  return fogMaskTex;
}

/** The dark of a room without daylight, with warm holes in it where its lamps are. */
function gloomTex({ level, lights }: Gloom): Texture {
  const at = lights.map((l) => ({ x: ROOM_W / 2 + 8 + 2 * (l.i - l.j), y: WALL_H + 8 + l.i + l.j - l.z, r: l.r }));
  return tex(
    canvas(ROOM_W + 16, ROOM_H + WALL_H + 16, (ctx) => {
      const img = ctx.createImageData(ROOM_W + 16, ROOM_H + WALL_H + 16);
      const [cx, top] = [ROOM_W / 2 + 8, WALL_H + 8];
      for (let y = 8; y <= top + ROOM_H; y++) {
        const half = 2 * (y < top + ROOM_H / 2 ? Math.min(ROOM_H / 2, y - 7) : top + ROOM_H - y);
        for (let x = cx - half; x < cx + half; x++) {
          let dark = 1;
          for (const l of at) {
            const d = Math.hypot(x - l.x, (y - l.y) * 1.35) / l.r;
            if (d < 1) dark *= d * d * (3 - 2 * d);
          }
          // in steps, like the rest of the picture
          const k = (y * img.width + x) * 4;
          const s = Math.round(dark * 10 + (((x >> 1) + (y >> 1)) & 1) * 0.5 - 0.25) / 10;
          img.data[k] = 255 - 249 * Math.min(1, s * 2);
          img.data[k + 1] = 170 - 161 * Math.min(1, s * 2);
          img.data[k + 2] = 80 - 58 * Math.min(1, s * 2);
          img.data[k + 3] = 255 * (0.1 + (level - 0.1) * Math.max(0, s));
        }
      }
      ctx.putImageData(img, 0, 0);
    }),
  );
}

/** How far each room's things have been drawn into the sprite cache. */
const drawn = new WeakMap<IsoCell, number>();
/** Draws a few things of a room per frame, so that opening it never stops the screen for long (share: ms). */
function drawAhead(cell: IsoCell, share: number): boolean {
  const t0 = performance.now();
  let k = drawn.get(cell) ?? 0;
  while (k < cell.items.length) {
    const it = cell.items[k++];
    if (!FLAT_KINDS.has(it.kind)) propSprite(it);
    if (performance.now() - t0 > share) break;
  }
  drawn.set(cell, k);
  return k >= cell.items.length;
}

class RoomView {
  container = new Container({ sortableChildren: true });
  private bake: Texture;
  private people: PersonView[] = [];
  private anims: Anim[] = [];
  private movers: { sprite: Sprite; it: IsoCell['items'][number]; ps: PropSprite }[] = [];
  private fog: TilingSprite | null = null;
  private mask: Sprite | null = null;
  private fade = 0;
  /** Tall things (monuments, balloons) stick out of the fog mask: hidden until the room is explored. */
  private tall: Sprite[] = [];
  /** Game mode: a closed room is only flat fog; everything else is drawn once it opens. */
  private shut: Container[] = [];
  private floorClip: Sprite | null = null;
  private bg: Sprite;
  private gloom: Texture | null = null;
  monument: Sprite | null = null;
  /** Rolled fresh every time the room is built, so coming back brings new people, weather and story. */
  readonly weather: Weather | null;
  story: Story;
  private rng: Rng;
  private drops: { s: Sprite; i: number; j: number; z: number; v: number; k: ParticleKind }[] = [];
  /** Game mode: what can be clicked (id null: drawn only for this visit, never hidden). */
  pickables: { sprite: Sprite; id: string | null }[] = [];
  /** Game mode: hidden spots on the monument (sprite-local logical px). */
  spots: { x: number; y: number }[] = [];
  /** Game mode: wall pictures and writing, as room-local sheared rectangles. */
  arts: { id: string; wall: 'ne' | 'nw'; at: number; z: number; w: number; h: number }[] = [];
  private sparkles: { s: Sprite; t: number }[] = [];

  /** `pick`: collect what a tap can pick (game mode, and taps in the mobile shell); `game` alone also changes the fog. */
  constructor(readonly room: IsoCell, fogTex: Texture, explored: boolean, game = false, pick = game, visit = true) {
    const seed = (Math.random() * 0xffffffff) >>> 0;
    this.rng = new Rng(seed);
    this.weather = rollWeather(room, this.rng);
    const o = scr(room.x * ROOM, room.y * ROOM);
    this.container.position.set(o.x, o.y);
    this.container.zIndex = (room.x + room.y) * 1000 + room.x;
    this.bake = new Texture({ source: new CanvasSource({ resource: bakeRoom(room), scaleMode: 'nearest' }) });
    const bg = (this.bg = new Sprite(this.bake));
    bg.position.set(-BAKE_OX, -BAKE_OY);
    bg.zIndex = -1e7;
    this.container.addChild(bg);

    // the room's own items, plus this visit's animals, boats and local touches
    // `visit` off (chapter mode): only the room as authored, no animals, passers-by or weather
    const all = visit ? [...room.items, ...ambientItems(room, this.weather, this.rng)] : room.items;
    for (let idx = 0; idx < all.length; idx++) {
      const raw = all[idx];
      if (FLAT_KINDS.has(raw.kind)) continue;
      const it = raw.kind === 'monument' ? decorateMonument(raw, this.rng) : raw.kind === 'tree' ? decorateTree(raw, room, this.weather, this.rng) : raw;
      const ps = propSprite(it);
      if (!ps) continue;
      const s = new Sprite(tex(ps.frames[0]));
      const p = scr(it.i, it.j);
      s.position.set(p.x - ps.gx, p.y - ps.gy);
      // platforms (stage, pool, dance floor) go under people; overhead things (disco ball) on top
      // things standing on a table (`lift`, px above the floor) sort in front of the table
      s.zIndex = it.p.under ? (it.i + it.j) * 10 : it.p.over ? 1e8 : (it.i + it.a / 2 + it.j + it.b / 2 + (Number(it.p.lift) || 0)) * 10;
      if (it.kind === 'monument') {
        // visitors only ever stand in front of the monument, so it sorts behind all of them
        s.zIndex = (Math.min(it.i + it.a, it.j + it.b) + 8) * 10;
        this.monument = s;
      }
      if (!explored && (it.kind === 'monument' || it.kind === 'fairyChimney' || typeof it.p.z === 'number')) {
        s.visible = false;
        this.tall.push(s);
      }
      this.container.addChild(s);
      if (pick) {
        const own = idx < room.items.length;
        this.pickables.push({ sprite: s, id: own ? (it.kind === 'monument' ? 'm' : `i${idx}`) : null });
        if (own && it.kind === 'monument') this.spots = monumentSpots(ps.frames[0], room.x, room.y);
      }
      if (ps.frames.length > 1) this.anims.push({ sprite: s, ps, phase: (hash(it.i, it.j, 3) % 1000) / 1000, frame: 0 });
      if (typeof it.p.from === 'number' && typeof it.p.to === 'number') this.movers.push({ sprite: s, it, ps });
    }
    const crowd = visit ? crowdFor(room, seed) : [];
    const extra = visit ? passersBy(room, seed, room.people.length + crowd.length) : [];
    // everyone is dressed for this visit's weather (kit people keep their uniform shirt indoors)
    const everyone = [
      ...room.people.map((p) => ({ ...p, look: dress(p.look, p.pose, this.weather, room.outdoor, this.rng, true) })),
      ...[...crowd, ...extra].map((p) => ({ ...p, look: dress(p.look, p.pose, this.weather, room.outdoor, this.rng) })),
    ];
    this.story = rollStory(room, everyone, this.weather, this.rng);
    for (let pi = 0; pi < everyone.length; pi++) {
      const person = everyone[pi];
      const sh = new Sprite(shadow());
      sh.anchor.set(0.5, 0.5);
      sh.zIndex = -1e6;
      const sprite = new Sprite(Texture.EMPTY);
      sprite.anchor.set(PAX / PW, PAY / PH);
      this.container.addChild(sh, sprite);
      const v = { sprite, shadow: sh, person, key: '' };
      this.people.push(v);
      if (pick) this.pickables.push({ sprite, id: pi < room.people.length ? `p${pi}` : null });
      this.place(v, person.i, person.j, person.facing, 0);
    }
    if (pick)
      room.art.forEach((a, k) => {
        const sz = artSize(a.asset, a.p);
        if (sz) this.arts.push({ id: `a${k}`, wall: a.wall, at: a.at, z: a.z, w: sz.w, h: sz.h });
      });
    if (visit) this.addWeather();
    if (room.gloom) {
      const gloom = new Sprite((this.gloom = gloomTex(room.gloom)));
      gloom.position.set(-ROOM_W / 2 - 8, -WALL_H - 8);
      gloom.zIndex = 9e8;
      this.container.addChild(gloom);
    }
    if (!explored) {
      this.fog = new TilingSprite({ texture: fogTex, width: ROOM_W + 16, height: ROOM_H + WALL_H + 16 });
      this.fog.position.set(-ROOM_W / 2 - 8, -WALL_H - 8);
      this.fog.zIndex = 1e9;
      this.mask = new Sprite(fogMask(game));
      this.mask.position.copyFrom(this.fog.position);
      if (game) {
        // its walls, things and people would stand up out of the flat fog and cover the open room
        // behind it (hidden objects at that room's front edge disappeared under them); only the
        // floor of the picture stays, faintly, under the fog so the rooms can still be told apart
        for (const c of this.container.children) {
          if (c === bg) continue;
          c.renderable = false;
          this.shut.push(c);
        }
        this.floorClip = new Sprite(fogMask(true));
        this.floorClip.position.copyFrom(this.fog.position);
        this.container.addChild(this.floorClip);
        bg.mask = this.floorClip;
      }
      this.container.addChild(this.mask, this.fog);
      this.fog.mask = this.mask;
    }
  }

  /** A tinted wash over the room plus falling rain / snow or drifting mist. */
  private addWeather() {
    const w = this.weather;
    if (!w || w === 'clear') return;
    const tint = WEATHER_TINT[w];
    if (tint) {
      const wash = new Sprite(fogMask());
      wash.position.set(-ROOM_W / 2 - 8, -WALL_H - 8);
      wash.tint = tint[0];
      wash.alpha = tint[1];
      wash.zIndex = 9e8;
      this.container.addChild(wash);
    }
    if (w === 'night') this.addNight();
    const N: Partial<Record<Weather, number>> = { rain: 90, snow: 70, fog: 9, icy: 26, windy: 26, spring: 40, autumn: 45 };
    const n = N[w] ?? 0;
    for (let k = 0; k < n; k++) {
      const kind: ParticleKind =
        w === 'rain' ? 'rain' : w === 'snow' ? 'snow' : w === 'fog' ? 'mist' : w === 'icy' ? (k % 3 ? 'glint' : 'snow')
        : w === 'windy' ? (k % 4 ? 'streak' : (`leaf${k % 3}` as ParticleKind)) : w === 'spring' ? 'petal' : (`leaf${k % 3}` as ParticleKind);
      const s = new Sprite(particle(kind));
      s.zIndex = 9e8 + 1;
      this.container.addChild(s);
      const v = kind === 'rain' ? this.rng.int(150, 210) : kind === 'snow' ? this.rng.int(w === 'icy' ? 6 : 14, w === 'icy' ? 10 : 26)
        : kind === 'mist' ? this.rng.int(4, 9) : kind === 'streak' ? this.rng.int(70, 120) : kind === 'glint' ? 0 : this.rng.int(10, 18);
      this.drops.push({ s, i: this.rng.int(0, ROOM), j: this.rng.int(0, ROOM), z: kind === 'glint' ? 0 : this.rng.int(0, 160), v, k: kind });
    }
  }

  /** Night: a moon above the back of the room, warm halos round the street lamps, a few stars. */
  private addNight() {
    const moon = new Sprite(nightTex('moon'));
    const m = scr(ROOM * 0.15, ROOM * 0.15);
    moon.position.set(m.x - 16, m.y - 190);
    moon.zIndex = 9e8 + 2;
    this.container.addChild(moon);
    for (let k = 0; k < 14; k++) {
      const s = new Sprite(nightTex('star'));
      const q = scr(this.rng.int(0, ROOM), this.rng.int(0, 40));
      s.position.set(q.x, q.y - this.rng.int(120, 220));
      s.zIndex = 9e8 + 1;
      this.container.addChild(s);
      this.drops.push({ s, i: 0, j: 0, z: 0, v: this.rng.next() * 6, k: 'star' });
    }
    for (const it of this.room.items) {
      if (it.kind !== 'streetLamp' && it.kind !== 'lamp') continue;
      const g = new Sprite(nightTex('glow'));
      g.anchor.set(0.5, 0.5);
      const q = scr(it.i + it.a / 2, it.j + it.b / 2);
      g.position.set(q.x, q.y - 4);
      g.blendMode = 'add';
      g.zIndex = 9e8 + 3; // above the dark wash, so the light really cuts through it
      this.container.addChild(g);
      const head = new Sprite(nightTex('bulb'));
      head.anchor.set(0.5, 0.5);
      head.position.set(q.x, q.y - 34);
      head.blendMode = 'add';
      head.zIndex = 9e8 + 3;
      this.container.addChild(head);
    }
  }

  private updateWeather(t: number, dt: number) {
    const w = this.weather;
    const gust = w === 'windy' ? 1 : 0;
    for (const d of this.drops) {
      if (d.k === 'star') {
        d.s.alpha = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.3 + d.v));
        continue;
      }
      if (d.k === 'glint') {
        // ice glints on the ground: twinkle in place
        d.s.alpha = Math.max(0, Math.sin(t * 3 + d.i * 0.7 + d.j));
      } else if (d.k === 'streak' || (gust && d.k.startsWith('leaf'))) {
        // wind: streaks and leaves blow sideways, gently rising and falling
        d.i += d.v * dt * (d.k === 'streak' ? 1 : 0.8);
        if (d.k !== 'streak') d.v = Math.max(d.v, 60);
        d.z = 20 + (d.j % 90) + Math.sin(t * 2 + d.j) * 6;
        if (d.i > ROOM + 20) {
          d.i = -20;
          d.j = this.rng.int(0, ROOM);
        }
      } else if (d.k === 'mist') {
        d.i = (d.i + d.v * dt) % (ROOM + 20);
        d.z = 20 + (d.j % 40);
      } else {
        d.z -= d.v * dt;
        if (d.z < 0) {
          d.z += 160;
          d.i = this.rng.int(0, ROOM);
          d.j = this.rng.int(0, ROOM);
        }
      }
      const flutter = d.k === 'petal' || d.k.startsWith('leaf');
      const sway = d.k === 'snow' ? Math.sin(t * 1.5 + d.j) * 3 : flutter && !gust ? Math.sin(t * 2.2 + d.j) * 6 : 0;
      if (flutter) d.s.scale.x = Math.cos(t * 4 + d.i) >= 0 ? 1 : -1; // leaves turn over as they fall
      const p = scr(d.i, d.j);
      d.s.position.set(Math.round(p.x + sway - (d.k === 'mist' ? 24 : 0)), Math.round(p.y - d.z));
    }
  }

  /** A new message for this visit (called each time the viewer enters the room). */
  rerollStory() {
    this.story = rollStory(this.room, this.people.map((v) => v.person), this.weather, this.rng);
  }

  get fogged() {
    return this.fog !== null;
  }
  reveal() {
    if (this.fog && this.fade === 0) this.fade = 1;
    for (const s of this.tall) s.visible = true;
    this.tall = [];
    for (const c of this.shut) c.renderable = true;
    this.shut = [];
    if (this.floorClip) {
      this.bg.mask = null;
      this.floorClip.destroy();
      this.floorClip = null;
    }
  }

  private place(v: PersonView, i: number, j: number, facing: number, t: number) {
    const p = scr(i, j);
    const lift = v.person.z ?? 0;
    v.sprite.position.set(Math.round(p.x), Math.round(p.y) - lift);
    v.shadow.position.set(Math.round(p.x), Math.round(p.y) - 1 - lift);
    v.shadow.visible = v.person.pose !== 'swim';
    v.sprite.zIndex = (i + j) * 10 + 5;
    const back = facing === 2 || facing === 3;
    v.sprite.scale.x = facing === 1 || facing === 3 ? -1 : 1;
    const pose = v.person.pose;
    const n = POSE_FRAMES[pose];
    const f = Math.floor(t * POSE_FPS[pose] + v.person.phase * n) % n;
    const key = `${back}${f}`;
    if (key !== v.key) {
      v.key = key;
      v.sprite.texture = tex(personCanvas(v.person.look, pose, back, f));
    }
  }

  /** Room-local point of a game object (for a sparkle), or null if it is not in this view. */
  pointOf(id: string, floor?: { i: number; j: number }): { x: number; y: number } | null {
    if (id[0] === 'h') {
      const m = this.monument;
      const sp = this.spots[Number(id.slice(1))];
      return m && sp ? { x: m.x + sp.x, y: m.y + sp.y } : null;
    }
    if (id[0] === 'a') {
      const a = this.arts.find((r) => r.id === id);
      if (!a) return null;
      const cu = a.w / 2;
      return a.wall === 'ne' ? { x: 2 * a.at + cu, y: a.at - a.z + cu / 2 + a.h / 2 } : { x: -2 * a.at - 1 - cu, y: a.at - a.z + cu / 2 + a.h / 2 };
    }
    if (id[0] === 'f' && floor) return scr(floor.i, floor.j);
    const pk = this.pickables.find((p) => p.id === id);
    const src = pk?.sprite.texture?.source?.resource;
    if (!pk || !(src instanceof HTMLCanvasElement)) return null;
    const s = pk.sprite;
    const b = opaqueBox(src);
    const W = s.texture.orig.width;
    const H = s.texture.orig.height;
    // centre of the drawn part, from the sprite's anchor, mirrored when the sprite is flipped
    const cx = (b.x0 + b.x1) / 2 - s.anchor.x * W;
    const cy = b.y0 + (b.y1 - b.y0) * 0.45 - s.anchor.y * H;
    return { x: s.x + cx * s.scale.x, y: s.y + cy };
  }

  /** A twinkle at a room-local point (game mode: a find or a hint). */
  sparkleAt(x: number, y: number) {
    const s = new Sprite(sparkle());
    s.anchor.set(0.5);
    s.position.set(x, y);
    s.zIndex = 1e8 + 10;
    this.container.addChild(s);
    this.sparkles.push({ s, t: 0 });
  }

  update(t: number, dt: number) {
    if (this.drops.length) this.updateWeather(t, dt);
    for (const sp of this.sparkles) {
      sp.t += dt;
      const k = sp.t / 1.6;
      sp.s.scale.set(0.6 + 1.6 * Math.sin(Math.min(1, k) * Math.PI));
      sp.s.rotation = sp.t * 2;
      sp.s.alpha = Math.max(0, 1 - k);
    }
    for (const sp of this.sparkles.filter((x) => x.t >= 1.6)) sp.s.destroy();
    this.sparkles = this.sparkles.filter((x) => x.t < 1.6);
    for (const v of this.people) {
      const w = v.person.walk;
      if (!w) {
        this.place(v, v.person.i, v.person.j, v.person.facing, t);
        continue;
      }
      const L = Math.max(1, w.to - w.from);
      const d = (t * w.speed + v.person.phase * 2 * L) % (2 * L);
      const fwd = d < L;
      const pos = w.from + (fwd ? d : 2 * L - d);
      this.place(v, w.axis === 'i' ? pos : v.person.i, w.axis === 'j' ? pos : v.person.j, w.axis === 'i' ? (fwd ? 0 : 2) : fwd ? 1 : 3, t);
    }
    // props that travel back and forth (the plane's trolley...)
    for (const m of this.movers) {
      const from = Number(m.it.p.from);
      const L = Math.max(1, Number(m.it.p.to) - from);
      const speed = Number(m.it.p.speed ?? 6);
      // `loop` props (cars) drive one way and re-enter from the start; others go back and forth
      const d = (t * speed + Number(m.it.p.off ?? 0)) % (m.it.p.loop ? L : 2 * L);
      const pos = from + (m.it.p.loop || d < L ? d : 2 * L - d);
      const i = m.it.p.axis === 'j' ? m.it.i : pos;
      const j = m.it.p.axis === 'j' ? pos : m.it.j;
      const p = scr(i, j);
      // animals and boats turn round when they head back (mirrored about their own anchor)
      const back = !!m.it.p.flip && !m.it.p.loop && d >= L;
      m.sprite.scale.x = back ? -1 : 1;
      m.sprite.position.set(Math.round(back ? p.x + m.ps.gx : p.x - m.ps.gx), Math.round(p.y - m.ps.gy));
      m.sprite.zIndex = m.it.p.over ? 1e8 : (i + m.it.a / 2 + j + m.it.b / 2) * 10;
    }
    for (const a of this.anims) {
      const n = a.ps.frames.length;
      const f = Math.floor(t * a.ps.fps + a.phase * n) % n;
      if (f !== a.frame) {
        a.frame = f;
        a.sprite.texture = tex(a.ps.frames[f]);
      }
    }
    if (this.fog) {
      this.fog.tilePosition.x = Math.round(-t * 4) % 64;
      if (this.fade > 0) {
        this.fade -= dt * 1.5;
        this.fog.alpha = Math.max(0, this.fade);
        if (this.fade <= 0) {
          this.fog.destroy();
          this.mask?.destroy();
          this.fog = null;
          this.mask = null;
          this.fade = 0;
        }
      }
    }
  }

  destroy() {
    this.container.destroy({ children: true });
    this.bake.destroy(true);
    this.gloom?.destroy(true);
  }
}

export interface IsoOptions {
  interactive: boolean;
  /** Landing page teaser: slow automatic drift between two camera points (logical px). */
  autoPan?: { from: { x: number; y: number }; to: { x: number; y: number }; speed: number };
  start?: { x: number; y: number };
  onCell?: (info: { x: number; y: number; cell?: IsoCell; explored: number; story?: Story; weather?: Weather | null }) => void;
  onZoom?: (zoom: number) => void;
  /** Right-click or a 2 s press on an explored room (screen point in CSS px, relative to the canvas). */
  onInspect?: (info: { x: number; y: number; cell: IsoCell; sx: number; sy: number }) => void;
  /** Game mode: a short click on something. `id` is the object under the pointer (see RoomView.pickables). */
  game?: boolean;
  onPick?: (info: { x: number; y: number; ids: string[]; floor: { i: number; j: number }; sx: number; sy: number }) => void;
  /** Mobile shell: a short tap picks (onPick) outside game mode too. */
  tapToPick?: boolean;
  /** Chapter mode (ENG-002): false draws only the authored room: no animals, passers-by, crowds or weather. */
  visitLayer?: boolean;
  /** Mobile shell (MOB-002.3): a tap that misses every object by at most this many CSS px still picks the nearest one. */
  tapTolerance?: number;
}

/**
 * Isometric world. Rooms are drawn back-to-front (by x + y); only rooms on screen exist.
 * The camera can only move into rooms the exploration rule allows; at most 3-4 rooms fit on screen.
 */
export class IsoEngine {
  app = new Application();
  private world = new Container({ sortableChildren: true });
  private views = new Map<string, RoomView>();
  private cam = { x: 0, y: 0, zoom: 1 };
  private vel = { x: 0, y: 0 };
  private pointers = new Map<number, { x: number; y: number }>();
  private pinch: { dist: number; zoom: number } | null = null;
  private last: { x: number; y: number; t: number } | null = null;
  private keys = new Set<string>();
  private cleanup: (() => void)[] = [];
  private initP: Promise<void> | null = null;
  private dead = false;
  private fogTex!: Texture;
  private fogBg!: TilingSprite;
  private lastCell = '';
  private lastVersion = -1;
  private lastFrame = 0;

  constructor(private host: HTMLElement, private source: CellSource, private opts: IsoOptions) {}

  init() {
    this.initP ??= this.doInit();
    return this.initP;
  }

  private async doInit() {
    await this.app.init({ resizeTo: this.host, antialias: false, autoDensity: true, resolution: Math.min(devicePixelRatio || 1, 2), background: '#0b0d1a', roundPixels: true, preference: 'webgl' });
    if (this.dead) return;
    this.host.appendChild(this.app.canvas);
    Object.assign(this.app.canvas.style, { display: 'block', touchAction: 'none', imageRendering: 'pixelated' });
    this.fogTex = tex(fogCanvas(0.9));
    this.fogBg = new TilingSprite({ texture: tex(fogCanvas(1)), width: 10, height: 10 });
    this.app.stage.addChild(this.fogBg, this.world);
    const s = this.opts.start ?? { x: 0, y: 0 };
    const c = roomCenter(s.x, s.y);
    this.cam.x = c.x;
    this.cam.y = c.y;
    this.cam.zoom = this.defaultZoom();
    this.opts.onZoom?.(this.cam.zoom);
    if (this.opts.interactive) this.bindInput();
    if (import.meta.env.DEV && this.opts.interactive) (window as unknown as { __iso: IsoEngine }).__iso = this;
    // a lost GPU context (mobile WebViews drop it under memory pressure or in the background) stops
    // drawing until the browser hands it back, instead of rendering into a dead context
    const canvas = this.app.canvas;
    const lost = () => {
      this.contextLost = true;
      this.syncTicker();
    };
    const restored = () => {
      this.contextLost = false;
      this.syncTicker();
    };
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    this.cleanup.push(() => {
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
    });
    this.app.ticker.add((tk) => this.frame(tk.deltaMS / 1000));
    this.syncTicker(); // paused before init finished (app already in the background)
  }

  private paused = false;
  private contextLost = false;
  /** Stop drawing while the app is in the background (or the page is hidden); draw again when it is back. */
  setPaused(paused: boolean) {
    this.paused = paused;
    this.syncTicker();
  }
  private syncTicker() {
    const ticker = this.initP && !this.dead ? this.app.ticker : undefined;
    if (!ticker) return; // not initialised yet: doInit() applies the state when it finishes
    if (this.paused || this.contextLost) ticker.stop();
    else ticker.start();
  }

  private focusTo: { x: number; y: number } | null = null;
  /**
   * Bring a screen point (CSS px, relative to the canvas) to the middle of the view: a smooth glide,
   * or a jump when the system asks for reduced motion. The camera still keeps to the rooms it may enter.
   */
  focus(sx: number, sy: number) {
    const W = this.app.screen.width;
    const H = this.app.screen.height;
    const target = { x: this.cam.x + (sx - W / 2) / this.cam.zoom, y: this.cam.y + (sy - H / 2) / this.cam.zoom };
    this.vel.x = this.vel.y = 0;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) this.tryMove(target.x - this.cam.x, target.y - this.cam.y);
    else this.focusTo = target;
  }

  /** ENG-003: room (x, y) changed (a door opened, writing appeared); its view is rebuilt on the next frame. */
  invalidate(x: number, y: number) {
    const key = cellKey(x, y);
    this.views.get(key)?.destroy();
    this.views.delete(key);
    this.lastVersion = -1;
  }

  /** Glide the camera to the middle of room (x, y) (a jump with reduced motion). */
  glideTo(x: number, y: number) {
    const c = roomCenter(x, y);
    this.vel.x = this.vel.y = 0;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) this.tryMove(c.x - this.cam.x, c.y - this.cam.y);
    else this.focusTo = c;
  }

  /** Jump the camera to the middle of room (x, y). */
  goTo(x: number, y: number) {
    const c = roomCenter(x, y);
    this.cam.x = c.x;
    this.cam.y = c.y;
    this.vel.x = 0;
    this.vel.y = 0;
  }

  /** At most ~2 rooms across and ~2 down, so 3-4 rooms are visible at once. */
  minZoom() {
    const W = this.app.screen?.width || this.host.clientWidth;
    const H = this.app.screen?.height || this.host.clientHeight;
    // never stricter than 100%: on tall, narrow screens the room rule alone would stop at ~110%
    return Math.min(1, Math.max(W / (2.1 * ROOM_W), H / (2.1 * (ROOM_H + WALL_H))));
  }
  private defaultZoom() {
    return this.snapZoom(Math.max(this.minZoom(), this.host.clientWidth / (1.5 * ROOM_W)));
  }
  /** Allowed zoom stops: the fit-to-screen minimum when it is below 1x, then 1x, 2x ... 10x. */
  zoomLevels() {
    const m = this.minZoom();
    const out = m < 0.999 ? [m] : [];
    for (let z = 1; z <= ZOOM_MAX; z++) out.push(z);
    return out;
  }
  private snapZoom(z: number) {
    let best = 1;
    let d = Infinity;
    for (const l of this.zoomLevels()) {
      const k = Math.abs(Math.log(l / z));
      if (k < d) {
        d = k;
        best = l;
      }
    }
    return best;
  }
  /** One zoom stop up (dir > 0) or down, around a screen point. */
  stepZoom(dir: number, sx?: number, sy?: number) {
    const L = this.zoomLevels();
    const cur = L.indexOf(this.snapZoom(this.cam.zoom));
    const next = L[Math.max(0, Math.min(L.length - 1, cur + (dir > 0 ? 1 : -1)))];
    this.setZoom(next, sx, sy);
  }
  private wheelAcc = 0;
  private wheelAt = 0;
  setZoom(z: number, sx?: number, sy?: number) {
    const W = this.app.screen.width;
    const H = this.app.screen.height;
    sx ??= W / 2;
    sy ??= H / 2;
    const wx = this.cam.x + (sx - W / 2) / this.cam.zoom;
    const wy = this.cam.y + (sy - H / 2) / this.cam.zoom;
    this.cam.zoom = Math.max(this.minZoom(), Math.min(ZOOM_MAX, z));
    this.tryMove(wx - (sx - W / 2) / this.cam.zoom - this.cam.x, wy - (sy - H / 2) / this.cam.zoom - this.cam.y);
    this.opts.onZoom?.(this.cam.zoom);
  }
  zoomBy(f: number) {
    this.stepZoom(f > 1 ? 1 : -1);
  }

  private roomAt(x: number, y: number) {
    const s = toSteps(x, y);
    return { x: Math.floor(s.I / ROOM), y: Math.floor(s.J / ROOM) };
  }
  /**
   * Move the camera centre, never away from the rooms the exploration rule allows. The centre may be
   * anywhere over the picture of such a room (its floor diamond's bounding box, walls included), not
   * only over the diamond itself: zoomed in on a single open room (game mode), the corners and the
   * back walls must still be reachable sideways.
   */
  private tryMove(dx: number, dy: number) {
    const ok = (x: number, y: number) => {
      const r = this.roomAt(x, y);
      if (this.source.canEnter(r.x, r.y)) return true;
      for (let oy = -1; oy <= 1; oy++)
        for (let ox = -1; ox <= 1; ox++) {
          if ((!ox && !oy) || !this.source.canEnter(r.x + ox, r.y + oy)) continue;
          const o = scr((r.x + ox) * ROOM, (r.y + oy) * ROOM); // the room's top corner
          if (Math.abs(x - o.x) <= ROOM_W / 2 && y >= o.y - WALL_H && y <= o.y + ROOM_H) return true;
        }
      return false;
    };
    const nx = this.cam.x + dx;
    const ny = this.cam.y + dy;
    if (ok(nx, ny)) {
      this.cam.x = nx;
      this.cam.y = ny;
      return;
    }
    if (dx && ok(nx, this.cam.y)) this.cam.x = nx;
    else if (dx) this.vel.x = 0;
    if (dy && ok(this.cam.x, ny)) this.cam.y = ny;
    else if (dy) this.vel.y = 0;
  }

  private bindInput() {
    const el = this.app.canvas;
    const on = (t: EventTarget, type: string, fn: (e: any) => void, o?: AddEventListenerOptions) => {
      t.addEventListener(type, fn, o);
      this.cleanup.push(() => t.removeEventListener(type, fn, o));
    };
    // inspect: right-click, or hold the left button / a finger still for 2 seconds
    let hold: { id: number; x: number; y: number; timer: number } | null = null;
    const cancelHold = () => {
      if (hold) clearTimeout(hold.timer);
      hold = null;
    };
    const inspect = (cx: number, cy: number) => {
      const r = el.getBoundingClientRect();
      this.inspectAt(cx - r.left, cy - r.top);
    };
    on(el, 'contextmenu', (e: MouseEvent) => {
      e.preventDefault();
      inspect(e.clientX, e.clientY);
    });
    // game mode: a short, still left click picks the object under the pointer
    let tap: { id: number; x: number; y: number; t: number } | null = null;
    on(el, 'pointerdown', (e: PointerEvent) => {
      cancelHold();
      tap = e.button === 0 && this.pointers.size === 0 ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() } : null;
      if (e.button === 0 && this.pointers.size === 0) {
        const h = { id: e.pointerId, x: e.clientX, y: e.clientY, timer: 0 };
        h.timer = window.setTimeout(() => {
          if (hold !== h) return;
          hold = null;
          this.vel.x = this.vel.y = 0;
          inspect(h.x, h.y);
        }, 2000);
        hold = h;
      }
      if (e.button === 2) return;
      this.focusTo = null;
      el.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.vel.x = this.vel.y = 0;
      this.last = { x: e.clientX, y: e.clientY, t: performance.now() };
      if (this.pointers.size === 2) {
        cancelHold();
        const [a, b] = [...this.pointers.values()];
        this.pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: this.cam.zoom };
      }
    });
    on(el, 'pointermove', (e: PointerEvent) => {
      if (hold && (hold.id !== e.pointerId || Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 6)) cancelHold();
      const prev = this.pointers.get(e.pointerId);
      if (!prev) return;
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pointers.size === 2 && this.pinch) {
        const [a, b] = [...this.pointers.values()];
        const r = el.getBoundingClientRect();
        this.setZoom(this.pinch.zoom * (Math.hypot(a.x - b.x, a.y - b.y) / this.pinch.dist), (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
        return;
      }
      if (this.pointers.size !== 1) return;
      this.tryMove(-(e.clientX - prev.x) / this.cam.zoom, -(e.clientY - prev.y) / this.cam.zoom);
      const now = performance.now();
      if (this.last) {
        const dt = Math.max(1, now - this.last.t) / 1000;
        this.vel.x = -((e.clientX - this.last.x) / this.cam.zoom / dt) * 0.6 + this.vel.x * 0.4;
        this.vel.y = -((e.clientY - this.last.y) / this.cam.zoom / dt) * 0.6 + this.vel.y * 0.4;
      }
      this.last = { x: e.clientX, y: e.clientY, t: now };
    });
    const up = (e: PointerEvent) => {
      cancelHold();
      if ((this.opts.game || this.opts.tapToPick) && tap && tap.id === e.pointerId && e.type === 'pointerup' && performance.now() - tap.t < 600 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 7) {
        const r = el.getBoundingClientRect();
        this.pickAt(e.clientX - r.left, e.clientY - r.top);
      }
      tap = null;
      this.pointers.delete(e.pointerId);
      if (this.pointers.size < 2 && this.pinch) {
        // a pinch zooms freely; when the fingers lift it settles on the nearest whole stop
        this.pinch = null;
        this.setZoom(this.snapZoom(this.cam.zoom));
      }
      if (this.last && performance.now() - this.last.t > 80) this.vel.x = this.vel.y = 0;
    };
    on(el, 'pointerup', up);
    on(el, 'pointercancel', up);
    on(
      el,
      'wheel',
      (e: WheelEvent) => {
        e.preventDefault();
        const r = el.getBoundingClientRect();
        // wheel / trackpad: collect the scroll and step one zoom stop at a time
        const now = performance.now();
        if (now - this.wheelAt > 350) this.wheelAcc = 0;
        this.wheelAt = now;
        this.wheelAcc += -e.deltaY * (e.ctrlKey ? 0.01 : 0.0018);
        if (Math.abs(this.wheelAcc) >= 0.22) {
          this.stepZoom(this.wheelAcc, e.clientX - r.left, e.clientY - r.top);
          this.wheelAcc = 0;
        }
      },
      { passive: false },
    );
    on(window, 'keydown', (e: KeyboardEvent) => {
      const tg = e.target as HTMLElement | null;
      if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.isContentEditable)) return;
      const k = e.key.toLowerCase();
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(k)) {
        this.keys.add(k);
        e.preventDefault();
        // give every press an immediate push, so even a quick tap (key up before the next frame) glides the map
        const dx = (k === 'arrowright' || k === 'd' ? 1 : 0) - (k === 'arrowleft' || k === 'a' ? 1 : 0);
        const dy = (k === 'arrowdown' || k === 's' ? 1 : 0) - (k === 'arrowup' || k === 'w' ? 1 : 0);
        if (dx) this.vel.x = dx * KEY_SPEED;
        if (dy) this.vel.y = dy * KEY_SPEED;
      }
      if (e.key === 'Escape') this.keys.clear();
      // Enter = right-click on the room in the middle of the screen (the one being looked at)
      if (e.key === 'Enter' && !e.repeat && !(tg && (tg.tagName === 'BUTTON' || tg.tagName === 'A'))) {
        e.preventDefault();
        const r = el.getBoundingClientRect();
        inspect(r.left + r.width / 2, r.top + r.height / 2);
      }
      if (k === '+' || k === '=') this.zoomBy(1.25);
      if (k === '-') this.zoomBy(0.8);
    });
    on(window, 'keyup', (e: KeyboardEvent) => this.keys.delete(e.key.toLowerCase()));
    on(window, 'blur', () => this.keys.clear());
  }

  private frame(dt: number) {
    dt = Math.min(dt, 0.1);
    const t = Date.now() / 1000;
    if (this.opts.autoPan) {
      const a = this.opts.autoPan;
      const L = Math.hypot(a.to.x - a.from.x, a.to.y - a.from.y);
      const d = (t * a.speed) % (2 * L);
      const k = (d < L ? d : 2 * L - d) / L;
      this.cam.x = a.from.x + (a.to.x - a.from.x) * k;
      this.cam.y = a.from.y + (a.to.y - a.from.y) * k;
    } else {
      const k = this.keys;
      const ax = (k.has('arrowright') || k.has('d') ? 1 : 0) - (k.has('arrowleft') || k.has('a') ? 1 : 0);
      const ay = (k.has('arrowdown') || k.has('s') ? 1 : 0) - (k.has('arrowup') || k.has('w') ? 1 : 0);
      if (ax || ay) {
        this.vel.x = ax * KEY_SPEED;
        this.vel.y = ay * KEY_SPEED;
      }
      if (this.focusTo && this.pointers.size === 0) {
        // glide towards the focused point; a touch (pointerdown) cancels it
        const fx = this.focusTo.x - this.cam.x;
        const fy = this.focusTo.y - this.cam.y;
        const step = Math.min(1, dt * 8);
        this.tryMove(fx * step, fy * step);
        if (Math.hypot(fx, fy) * this.cam.zoom < 0.5) this.focusTo = null;
      }
      if (this.pointers.size === 0 && (this.vel.x || this.vel.y)) {
        this.tryMove(this.vel.x * dt, this.vel.y * dt);
        const damp = ax || ay ? 1 : Math.exp(-dt * 5);
        this.vel.x *= damp;
        this.vel.y *= damp;
        if (!(ax || ay) && Math.hypot(this.vel.x, this.vel.y) < 4) this.vel.x = this.vel.y = 0;
      }
    }
    if (this.cam.zoom < this.minZoom()) this.cam.zoom = this.minZoom();

    const W = this.app.screen.width;
    const H = this.app.screen.height;
    const z = this.cam.zoom;
    this.world.scale.set(z);
    this.world.position.set(Math.round(W / 2 - this.cam.x * z), Math.round(H / 2 - this.cam.y * z));
    this.fogBg.width = W;
    this.fogBg.height = H;
    const fogScale = Math.max(2, z * 2);
    this.fogBg.tileScale.set(fogScale);
    // the drift wraps at one tile: the shader's floats are too coarse for seconds since 1970 (they drew stripes)
    this.fogBg.tilePosition.set(this.world.position.x * 0.5 - ((t * 4) % (64 * fogScale)), this.world.position.y * 0.5);

    // rooms intersecting the screen
    const left = this.cam.x - W / 2 / z;
    const top = this.cam.y - H / 2 / z;
    const right = left + W / z;
    const bottom = top + H / z + LANDMARK_HMAX;
    const corners = [this.roomAt(left, top), this.roomAt(right, top), this.roomAt(left, bottom), this.roomAt(right, bottom)];
    const x0 = Math.min(...corners.map((c) => c.x));
    const x1 = Math.max(...corners.map((c) => c.x));
    const y0 = Math.min(...corners.map((c) => c.y));
    const y1 = Math.max(...corners.map((c) => c.y));
    this.source.ensure(x0, y0, x1, y1);

    const center = this.roomAt(this.cam.x, this.cam.y);
    const ck = cellKey(center.x, center.y);
    if (ck !== this.lastCell && !this.opts.autoPan) {
      this.lastCell = ck;
      this.source.enter(center.x, center.y);
      this.views.get(ck)?.rerollStory();
      this.emit(center.x, center.y);
    }

    const versionChanged = this.source.version !== this.lastVersion;
    this.lastVersion = this.source.version;
    const wanted = new Set<string>();
    let next: IsoCell | undefined;
    let nextD = Infinity;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const o = scr(x * ROOM, y * ROOM);
        if (o.x + ROOM_W / 2 < left || o.x - ROOM_W / 2 > right || o.y + ROOM_H < top || o.y - WALL_H > bottom) continue;
        const key = cellKey(x, y);
        wanted.add(key);
        const v = this.views.get(key);
        if (v) {
          if (versionChanged && v.fogged && this.source.isExplored(x, y)) v.reveal();
          continue;
        }
        const cell = this.source.get(x, y);
        const d = Math.hypot(x - center.x, y - center.y);
        if (cell && d < nextD) {
          next = cell;
          nextD = d;
        }
      }
    // one room at a time, the nearest to the middle of the screen first
    const now = performance.now();
    const share = now - this.lastFrame > 400 ? 60 : 10; // a background tab gets few frames: draw more in each
    this.lastFrame = now;
    if (next && drawAhead(next, share)) {
      const { x, y } = next;
      const key = cellKey(x, y);
      const nv = new RoomView(next, this.fogTex, this.source.isExplored(x, y), !!this.opts.game, !!(this.opts.game || this.opts.tapToPick), this.opts.visitLayer !== false);
      this.views.set(key, nv);
      this.world.addChild(nv.container);
      if (key === ck) this.emit(x, y);
    }
    for (const [key, v] of this.views)
      if (!wanted.has(key)) {
        v.destroy();
        this.views.delete(key);
      }
    if (versionChanged) this.emit(center.x, center.y);
    for (const v of this.views.values()) v.update(t, dt);
  }

  /** Which explored room is under a screen point: a monument's silhouette wins over the floor. */
  private inspectAt(sx: number, sy: number) {
    const W = this.app.screen.width;
    const H = this.app.screen.height;
    const wx = this.cam.x + (sx - W / 2) / this.cam.zoom;
    const wy = this.cam.y + (sy - H / 2) / this.cam.zoom;
    let cell: IsoCell | undefined;
    let best = -Infinity;
    for (const v of this.views.values()) {
      const m = v.monument;
      if (!m || !m.visible || !this.source.isExplored(v.room.x, v.room.y)) continue;
      const src = m.texture.source.resource as HTMLCanvasElement;
      const res = resOf(src);
      const lx = Math.floor((wx - v.container.x - m.x) * res);
      const ly = Math.floor((wy - v.container.y - m.y) * res);
      if (lx < 0 || ly < 0 || lx >= src.width || ly >= src.height) continue;
      if (src.getContext('2d', { willReadFrequently: true })!.getImageData(lx, ly, 1, 1).data[3] < 40) continue;
      if (v.container.zIndex > best) {
        best = v.container.zIndex;
        cell = v.room;
      }
    }
    if (!cell) {
      const r = this.roomAt(wx, wy);
      if (this.source.isExplored(r.x, r.y)) cell = this.source.get(r.x, r.y);
    }
    if (cell) this.opts.onInspect?.({ x: cell.x, y: cell.y, cell, sx, sy });
  }

  /** Is a sprite drawn (not transparent) under a screen point? Returns the sprite-local logical point. */
  private hitSprite(s: Sprite, sx: number, sy: number): { u: number; v: number } | null {
    const t = s.texture;
    const src = t?.source?.resource as HTMLCanvasElement | undefined;
    if (!src || !(src instanceof HTMLCanvasElement) || !s.visible) return null;
    const p = s.toLocal({ x: sx, y: sy });
    const W = t.orig.width;
    const H = t.orig.height;
    const u = p.x + s.anchor.x * W;
    const v = p.y + s.anchor.y * H;
    if (u < 0 || v < 0 || u >= W || v >= H) return null;
    const res = t.source.resolution || 1;
    const fx = Math.floor((t.frame.x + u) * res);
    const fy = Math.floor((t.frame.y + v) * res);
    const a = src.getContext('2d', { willReadFrequently: true })!.getImageData(fx, fy, 1, 1).data[3];
    return a >= 40 ? { u, v } : null;
  }

  /** The object of an open room whose on-screen box is closest to (sx, sy), if within `tol` CSS px; with its box centre. */
  private nearestPickable(sx: number, sy: number, tol: number) {
    let best: { v: RoomView; id: string; d: number; cx: number; cy: number } | null = null;
    for (const v of this.views.values()) {
      if (!this.source.isExplored(v.room.x, v.room.y)) continue;
      for (const pk of v.pickables) {
        if (!pk.id || pk.id === 'm' || !pk.sprite.visible) continue;
        // only the drawn part counts: a sprite's canvas has a lot of air (a plant's covered the keypad)
        const b = drawnBounds(pk.sprite);
        const dx = Math.max(b.x - sx, 0, sx - (b.x + b.width));
        const dy = Math.max(b.y - sy, 0, sy - (b.y + b.height));
        const d = Math.hypot(dx, dy);
        if (d <= tol && (!best || d < best.d)) best = { v, id: pk.id, d, cx: b.x + b.width / 2, cy: b.y + b.height / 2 };
      }
      // wall pictures too (a keypad or a seal is small): the screen box of the sheared rectangle
      for (const a of v.arts) {
        const pts = [0, a.w].flatMap((cu) =>
          [0, a.h].map((vv) => v.container.toGlobal({ x: a.wall === 'ne' ? 2 * a.at + cu : -2 * a.at - 1 - cu, y: vv + a.at - a.z + cu / 2 })),
        );
        const x0 = Math.min(...pts.map((p) => p.x));
        const x1 = Math.max(...pts.map((p) => p.x));
        const y0 = Math.min(...pts.map((p) => p.y));
        const y1 = Math.max(...pts.map((p) => p.y));
        const d = Math.hypot(Math.max(x0 - sx, 0, sx - x1), Math.max(y0 - sy, 0, sy - y1));
        if (d <= tol && (!best || d < best.d)) best = { v, id: a.id, d, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
      }
    }
    return best;
  }

  /** Game mode: the topmost object under a screen point (in open rooms), reported through onPick. */
  private pickAt(sx: number, sy: number) {
    const W = this.app.screen.width;
    const H = this.app.screen.height;
    const wx = this.cam.x + (sx - W / 2) / this.cam.zoom;
    const wy = this.cam.y + (sy - H / 2) / this.cam.zoom;
    // everything under the pointer, front to back: a hidden thing partly behind another still counts
    const hits: { z: number; v: RoomView; id: string | null }[] = [];
    for (const v of this.views.values()) {
      if (!this.source.isExplored(v.room.x, v.room.y)) continue;
      const base = v.container.zIndex * 1e10;
      for (const pk of v.pickables) {
        const hit = this.hitSprite(pk.sprite, sx, sy);
        if (!hit) continue;
        let id = pk.id;
        if (id === 'm') {
          // a monument hides its objects in spots of its silhouette
          const k = v.spots.findIndex((p) => Math.hypot(p.x - hit.u, p.y - hit.v) <= 14);
          id = k >= 0 ? `h${k}` : 'm';
        }
        hits.push({ z: base + pk.sprite.zIndex, v, id });
      }
      // pictures and writing on the walls sit behind everything else in their room; the later ones are drawn over the earlier
      const lx = wx - v.container.x;
      const ly = wy - v.container.y;
      for (const [k, a] of v.arts.entries()) {
        const cu = a.wall === 'ne' ? lx - 2 * a.at : -2 * a.at - 1 - lx;
        const vv = ly - (a.at - a.z) - cu / 2;
        if (cu >= 0 && cu < a.w && vv >= 0 && vv < a.h) hits.push({ z: base - 1e9 + k, v, id: a.id });
      }
    }
    hits.sort((a, b) => b.z - a.z);
    const tol = this.opts.tapTolerance ?? 0;
    if (tol > 0 && !hits.some((h) => h.id)) {
      // a fingertip is wide: a tap just beside a small object still means that object
      const near = this.nearestPickable(sx, sy, tol);
      if (near) {
        hits.unshift({ z: Infinity, v: near.v, id: near.id });
        sx = near.cx;
        sy = near.cy;
      }
    }
    const st = toSteps(wx, wy);
    const room = hits.length ? hits[0].v.room : this.roomAt(wx, wy);
    const floor = { i: st.I - room.x * ROOM, j: st.J - room.y * ROOM };
    const ids = hits.filter((h) => h.v.room === room && h.id).map((h) => h.id!);
    this.opts.onPick?.({ x: room.x, y: room.y, ids, floor, sx, sy });
  }

  /** Game mode: twinkle on an object of room (x, y) (a find, or a hint). */
  flash(x: number, y: number, id: string, floor?: { i: number; j: number }) {
    const v = this.views.get(cellKey(x, y));
    const p = v?.pointOf(id, floor);
    if (v && p) v.sparkleAt(p.x, p.y);
  }

  private emit(x: number, y: number) {
    const v = this.views.get(cellKey(x, y));
    this.opts.onCell?.({ x, y, cell: this.source.get(x, y), explored: this.source.exploredCount(), story: v?.story, weather: v?.weather });
  }

  destroy() {
    if (this.dead) return;
    this.dead = true;
    for (const c of this.cleanup) c();
    const tear = () => {
      for (const v of this.views.values()) v.destroy();
      this.views.clear();
      try {
        this.app.destroy({ removeView: true }, { children: true });
      } catch {
        /* not initialised */
      }
    };
    if (this.initP) void this.initP.then(tear, tear);
    else tear();
  }
}

/** Camera position (logical px) of a room's centre, e.g. for the landing teaser. */
export const roomCenter = (x: number, y: number) => scr((x + 0.5) * ROOM, (y + 0.5) * ROOM);
