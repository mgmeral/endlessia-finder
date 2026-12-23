/**
 * VS-007.1: just enough browser for the real IsoEngine in Node. Only the surfaces the engine
 * reaches are stubbed, and none of them decides anything:
 *
 *  - canvases record where something was drawn (alpha only, no colour), so rooms, props and wall
 *    art are built by the real drawing code with their real sizes, positions and see-through parts,
 *    and the engine's pixel hit tests work on them; how anything looks is not checked;
 *  - the Pixi Application is replaced by a stage, a fixed screen and a ticker the test drives:
 *    WebGL cannot start in Node. Everything inside the stage is real Pixi.
 *
 * Import this module before the engine (it installs globals when it loads).
 */
import { Container, type Application } from 'pixi.js';
import { vi } from 'vitest';
import type { CellSource } from '../../src/engine/sources';
import type { IsoEngine as Engine, IsoOptions } from '../../src/iso/IsoEngine';
import { ROOM } from '../../shared/world/iso/plan';

/**
 * A canvas that keeps only coverage (alpha), not colour: enough for everything the engine reads
 * back (pixel hit tests, the opaque box of a sprite, monument spots). Rectangles, image copies
 * (nearest pixel, mirrored or scaled) and ImageData round trips are exact; other drawing calls do nothing.
 */
class FakeCanvas extends EventTarget {
  private w = 300;
  private h = 150;
  alpha = new Uint8ClampedArray(this.w * this.h);
  style: Record<string, string> = {};
  private ctx: unknown;
  get width() {
    return this.w;
  }
  set width(v: number) {
    this.w = Math.max(0, Math.floor(v));
    this.alpha = new Uint8ClampedArray(this.w * this.h);
  }
  get height() {
    return this.h;
  }
  set height(v: number) {
    this.h = Math.max(0, Math.floor(v));
    this.alpha = new Uint8ClampedArray(this.w * this.h);
  }
  getContext() {
    this.ctx ??= context(this);
    return this.ctx;
  }
  getBoundingClientRect() {
    return { left: 0, top: 0, right: this.w, bottom: this.h, width: this.w, height: this.h };
  }
  setPointerCapture() {}
  releasePointerCapture() {}
}

/** Opacity (0..1) of a CSS colour as the drawing code writes them. */
function opacity(style: unknown): number {
  if (typeof style !== 'string') return 1; // gradients, patterns
  const s = style.trim().toLowerCase();
  if (s === 'transparent') return 0;
  const fn = s.match(/^(?:rgba|hsla)((.*))$/);
  if (fn) {
    const parts = fn[1].split(/[s,/]+/).filter(Boolean);
    return parts.length >= 4 ? Math.max(0, Math.min(1, parseFloat(parts[3]))) : 1;
  }
  if (s[0] === '#' && (s.length === 5 || s.length === 9)) return parseInt(s.length === 5 ? s[4] + s[4] : s.slice(7), 16) / 255;
  return 1;
}

function context(canvas: FakeCanvas) {
  let m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  const st: Record<string, unknown> = { fillStyle: '#000', globalCompositeOperation: 'source-over', imageSmoothingEnabled: true, globalAlpha: 1 };
  const blend = (k: number, src: number) => {
    const d = canvas.alpha[k] / 255;
    const op = st.globalCompositeOperation;
    const out = op === 'destination-out' ? d * (1 - src) : op === 'destination-in' ? d * src : op === 'source-atop' ? d : src + d * (1 - src);
    canvas.alpha[k] = Math.round(out * 255);
  };
  /** Device-pixel rectangle of a user-space rectangle (axis-aligned transforms only). */
  const rect = (x: number, y: number, w: number, h: number) => {
    const xa = m.a * x + m.e;
    const xb = m.a * (x + w) + m.e;
    const ya = m.d * y + m.f;
    const yb = m.d * (y + h) + m.f;
    return { x0: Math.round(Math.min(xa, xb)), x1: Math.round(Math.max(xa, xb)), y0: Math.round(Math.min(ya, yb)), y1: Math.round(Math.max(ya, yb)), flipX: xb < xa, flipY: yb < ya };
  };
  const base: Record<string | symbol, unknown> = {
    canvas,
    fillRect: (x: number, y: number, w: number, h: number) => {
      const r = rect(x, y, w, h);
      const a = opacity(st.fillStyle) * Number(st.globalAlpha);
      for (let yy = Math.max(0, r.y0); yy < Math.min(canvas.height, r.y1); yy++)
        for (let xx = Math.max(0, r.x0); xx < Math.min(canvas.width, r.x1); xx++) blend(yy * canvas.width + xx, a);
    },
    clearRect: (x: number, y: number, w: number, h: number) => {
      const r = rect(x, y, w, h);
      for (let yy = Math.max(0, r.y0); yy < Math.min(canvas.height, r.y1); yy++) canvas.alpha.fill(0, yy * canvas.width + Math.max(0, r.x0), yy * canvas.width + Math.max(0, Math.min(canvas.width, r.x1)));
    },
    drawImage: (src: FakeCanvas, ...n: number[]) => {
      if (!(src instanceof FakeCanvas)) return;
      const [sx, sy, sw, sh, dx, dy, dw, dh] =
        n.length === 2 ? [0, 0, src.width, src.height, n[0], n[1], src.width, src.height]
        : n.length === 4 ? [0, 0, src.width, src.height, n[0], n[1], n[2], n[3]]
        : n;
      const r = rect(dx, dy, dw, dh);
      if (r.x1 <= r.x0 || r.y1 <= r.y0) return;
      const ga = Number(st.globalAlpha);
      for (let yy = Math.max(0, r.y0); yy < Math.min(canvas.height, r.y1); yy++)
        for (let xx = Math.max(0, r.x0); xx < Math.min(canvas.width, r.x1); xx++) {
          let u = (xx + 0.5 - r.x0) / (r.x1 - r.x0);
          let v = (yy + 0.5 - r.y0) / (r.y1 - r.y0);
          if (r.flipX) u = 1 - u;
          if (r.flipY) v = 1 - v;
          const px = Math.floor(sx + u * sw);
          const py = Math.floor(sy + v * sh);
          if (px < 0 || py < 0 || px >= src.width || py >= src.height) continue;
          const a = (src.alpha[py * src.width + px] / 255) * ga;
          if (a > 0) blend(yy * canvas.width + xx, a);
        }
    },
    getImageData: (x: number, y: number, w: number, h: number) => {
      const data = new Uint8ClampedArray(Math.max(1, w * h) * 4);
      for (let yy = 0; yy < h; yy++)
        for (let xx = 0; xx < w; xx++) {
          const X = x + xx;
          const Y = y + yy;
          if (X < 0 || Y < 0 || X >= canvas.width || Y >= canvas.height) continue;
          data[(yy * w + xx) * 4 + 3] = canvas.alpha[Y * canvas.width + X];
        }
      return { width: w, height: h, data };
    },
    putImageData: (img: { data: Uint8ClampedArray; width: number; height: number }, x: number, y: number) => {
      for (let yy = 0; yy < img.height; yy++)
        for (let xx = 0; xx < img.width; xx++) {
          const X = x + xx;
          const Y = y + yy;
          if (X >= 0 && Y >= 0 && X < canvas.width && Y < canvas.height) canvas.alpha[Y * canvas.width + X] = img.data[(yy * img.width + xx) * 4 + 3];
        }
    },
    createImageData: (w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(1, w * h) * 4) }),
    getTransform: () => ({ ...m }),
    setTransform: (a: number, b: number, c: number, d: number, e: number, f: number) => {
      m = { a, b, c, d, e, f };
    },
    translate: (x: number, y: number) => {
      m = { ...m, e: m.e + m.a * x, f: m.f + m.d * y };
    },
    scale: (x: number, y: number) => {
      m = { ...m, a: m.a * x, d: m.d * y };
    },
    measureText: (s: string) => ({ width: s.length * 4 }),
  };
  return new Proxy(base, {
    get: (t, k) => (k in t ? t[k] : k in st ? st[k as string] : () => undefined),
    set: (_t, k, v) => {
      st[k as string] = v;
      return true;
    },
  });
}

const win = Object.assign(new EventTarget(), { setTimeout, clearTimeout });
vi.stubGlobal('HTMLCanvasElement', FakeCanvas);
vi.stubGlobal('document', { createElement: () => new FakeCanvas(), visibilityState: 'visible', documentElement: {} });
// src/i18n (wall lettering) reads the device language when it loads
vi.stubGlobal('location', { search: '' });
vi.stubGlobal('navigator', { languages: ['en'], language: 'en' });
vi.stubGlobal('window', win);
vi.stubGlobal('devicePixelRatio', 1);
// both forms a browser takes: new ImageData(data, w, h) and new ImageData(w, h)
vi.stubGlobal('ImageData', class {
  readonly data: Uint8ClampedArray;
  readonly width: number;
  readonly height: number;
  constructor(a: Uint8ClampedArray | number, b: number, c?: number) {
    if (typeof a === 'number') [this.data, this.width, this.height] = [new Uint8ClampedArray(Math.max(1, a * b) * 4), a, b];
    else [this.data, this.width, this.height] = [a, b, c ?? a.length / 4 / b];
  }
});
let reducedMotion = false;
vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduced-motion') && reducedMotion }));
/** The system's "reduce motion" setting, as matchMedia reports it. */
export const setReducedMotion = (on: boolean) => {
  reducedMotion = on;
};

const { IsoEngine, roomCenter } = await import('../../src/iso/IsoEngine');
export { roomCenter };

/** Room coordinates of a room container (it sits at the screen point of the room's top corner). */
export const roomOf = (c: Container) => ({ x: Math.round((c.x / 2 + c.y) / 2 / ROOM), y: Math.round((c.y - c.x / 2) / 2 / ROOM) });

export interface Mounted {
  engine: Engine;
  /** Draw `n` frames of `ms` each. */
  tick(n?: number, ms?: number): void;
  /** A short, still tap at a canvas point (CSS px). */
  tap(sx: number, sy: number): void;
  /** Built room containers by "x,y". */
  rooms(): Map<string, Container>;
  /** Camera centre in world logical px, read back from where the world is drawn. */
  camera(): { x: number; y: number; zoom: number };
  screen: { width: number; height: number };
}

const mounted: Engine[] = [];
/** Destroy every engine mounted so far (their window listeners go with them). */
export function unmountAll() {
  for (const e of mounted.splice(0)) e.destroy();
}

/** The real IsoEngine on a fake screen, initialised like WorldCanvas does. */
export async function mount(source: CellSource, opts: IsoOptions, screen = { width: 390, height: 760 }): Promise<Mounted> {
  const host = { clientWidth: screen.width, clientHeight: screen.height, appendChild() {} } as unknown as HTMLElement;
  const engine = new IsoEngine(host, source, opts);
  const canvas = new FakeCanvas();
  canvas.width = screen.width;
  canvas.height = screen.height;
  const stage = new Container();
  const frames: ((t: { deltaMS: number }) => void)[] = [];
  const app = {
    init: async () => {},
    canvas,
    stage,
    screen,
    renderer: {},
    ticker: { add: (f: (t: { deltaMS: number }) => void) => frames.push(f), start() {}, stop() {} },
    destroy() {},
  };
  engine.app = app as unknown as Application;
  mounted.push(engine);
  await engine.init();
  const world = () => stage.children.find((c) => c.children.length >= 0 && c.sortableChildren) as Container;
  let id = 1;
  let clock = 0;
  const pointer = (type: string, sx: number, sy: number, pointerId: number) =>
    canvas.dispatchEvent(Object.assign(new Event(type), { button: 0, pointerId, clientX: sx, clientY: sy }));
  return {
    engine,
    screen,
    tick(n = 1, ms = 16) {
      // the clock stands still inside a frame, so a room's drawing budget never runs out and
      // exactly one room is built per frame however busy the machine is
      const now = vi.spyOn(performance, 'now');
      try {
        for (let k = 0; k < n; k++) {
          clock += ms;
          now.mockReturnValue(clock);
          for (const f of frames) f({ deltaMS: ms });
        }
      } finally {
        now.mockRestore();
      }
    },
    tap(sx, sy) {
      const p = id++;
      pointer('pointerdown', sx, sy, p);
      pointer('pointerup', sx, sy, p);
    },
    rooms() {
      const out = new Map<string, Container>();
      for (const c of world().children) {
        const r = roomOf(c as Container);
        out.set(`${r.x},${r.y}`, c as Container);
      }
      return out;
    },
    camera() {
      const w = world();
      const z = w.scale.x;
      return { x: (screen.width / 2 - w.x) / z, y: (screen.height / 2 - w.y) / z, zoom: z };
    },
  };
}
