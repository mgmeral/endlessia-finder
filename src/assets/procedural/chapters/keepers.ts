/** The four keepers of Meridian as small painted portraits: on the gallery wall and on the canvases below it. */

type Dot = (x: number, y: number, w: number, h: number, c: string) => void;

export const PORTRAIT = { w: 26, h: 32 };

const SKIN = '#d9a77c';
const SKIN_DARK = '#b9855c';

const disc = (S: Dot, cx: number, cy: number, r: number, c: string) => {
  for (let y = -r; y <= r; y++) {
    const w = Math.floor(Math.sqrt(r * r - y * y));
    S(cx - w, cy + y, 2 * w + 1, 1, c);
  }
};

function bust(S: Dot, back: string, coat: string) {
  const { w, h } = PORTRAIT;
  S(0, 0, w, h, back);
  for (let y = 0; y < 14; y++) {
    const half = Math.min(11, 5 + Math.round(Math.sqrt(y) * 2.2));
    S(13 - half, 18 + y, half * 2, 1, coat);
  }
  S(11, 16, 4, 4, SKIN_DARK);
}

function face(S: Dot) {
  disc(S, 13, 12, 5, SKIN);
  S(9, 15, 8, 1, SKIN_DARK);
  S(10, 12, 2, 1, '#2b2119');
  S(14, 12, 2, 1, '#2b2119');
}

const PAINT: Record<string, (S: Dot) => void> = {
  // at a telescope, under the stars
  astronomer: (S) => {
    bust(S, '#262b52', '#3f3528');
    for (const [x, y] of [[3, 4], [7, 9], [21, 3], [23, 13], [4, 15], [18, 5]]) S(x, y, 1, 1, '#f4eeda');
    S(20, 7, 3, 1, '#ffd772');
    S(21, 6, 1, 3, '#ffd772');
    face(S);
    S(8, 7, 10, 3, '#5a4a3a');
    S(7, 9, 2, 4, '#5a4a3a');
    for (let k = 0; k < 14; k++) S(10 + k, 27 - Math.floor(k * 0.6), 2, 4, k > 10 ? '#e2c67c' : '#c9963f');
  },
  // the face hidden by the curtain; only the hand with the strings shows
  puppeteer: (S) => {
    bust(S, '#401a22', '#2b2620');
    for (let x = 0; x < 26; x++) {
      const low = 17 + Math.round(Math.sin(x * 0.7) * 1.5);
      S(x, 0, 1, low, x % 4 === 0 ? '#5c202b' : x % 4 === 2 ? '#a83b48' : '#872c39');
      S(x, low, 1, 1, '#c9a14a');
    }
    S(5, 20, 9, 2, '#b07a48');
    S(8, 18, 2, 6, '#b07a48');
    S(10, 19, 5, 3, SKIN);
    for (const x of [5, 9, 13]) S(x, 22, 1, 6, '#dfe6ea');
    S(4, 27, 3, 3, '#e0813a');
    S(12, 27, 3, 3, '#5c8fe0');
  },
  // a wide straw hat, bent over a white flower
  botanist: (S) => {
    bust(S, '#35502e', '#6d7f4a');
    face(S);
    S(4, 8, 18, 2, '#d9b25a');
    S(8, 4, 10, 4, '#e6c474');
    S(8, 7, 10, 1, '#8a4a30');
    S(19, 20, 1, 12, '#8fce7a');
    S(16, 25, 3, 2, '#8fce7a');
    for (const [x, y] of [[17, 17], [21, 17], [19, 15], [19, 19]]) S(x - 1, y - 1, 3, 3, '#ffffff');
    S(18, 16, 3, 3, '#ffd772');
  },
  // white hair, glasses, a pair of compasses on a map
  cartographer: (S) => {
    bust(S, '#54606b', '#33405a');
    face(S);
    S(8, 6, 10, 2, '#e4e6e4');
    S(7, 8, 2, 5, '#e4e6e4');
    S(17, 8, 2, 5, '#e4e6e4');
    for (const x of [9, 14]) {
      S(x, 11, 4, 1, '#2b2119');
      S(x, 13, 4, 1, '#2b2119');
      S(x, 11, 1, 3, '#2b2119');
      S(x + 3, 11, 1, 3, '#2b2119');
    }
    S(1, 26, 24, 6, '#efe6cc');
    S(3, 28, 8, 1, '#8fb0b0');
    S(12, 30, 9, 1, '#b98a5a');
    for (let k = 0; k < 9; k++) {
      S(19 - Math.floor(k / 3), 20 + k, 1, 1, '#eef1f3');
      S(20 + Math.floor(k / 3), 20 + k, 1, 1, '#eef1f3');
    }
    S(19, 18, 2, 2, '#e0b354');
  },
};

/** Paints a keeper's portrait, 26 x 32 px. */
export const paintKeeper = (S: Dot, who: string) => PAINT[who]?.(S);

const done = new Map<string, string[]>();
/** The colour of one pixel of a portrait, for canvases that do not hang on a wall. */
export function keeperPixel(who: string, x: number, y: number): string {
  let grid = done.get(who);
  if (!grid) {
    const { w, h } = PORTRAIT;
    const g: string[] = Array.from({ length: w * h }, () => '#000000');
    paintKeeper((px, py, pw, ph, c) => {
      for (let r = Math.max(0, py); r < Math.min(h, py + ph); r++) for (let q = Math.max(0, px); q < Math.min(w, px + pw); q++) g[r * w + q] = c;
    }, who);
    done.set(who, (grid = g));
  }
  const at = (v: number, n: number) => Math.max(0, Math.min(n - 1, Math.floor(v)));
  return grid[at(y, PORTRAIT.h) * PORTRAIT.w + at(x, PORTRAIT.w)];
}

/** A small mark for each trade: star, strings, flower, compasses. 11 x 11 px. */
export function tradeMark(S: Dot, who: string, x: number, y: number, c: string) {
  if (who === 'astronomer') {
    S(x + 5, y, 1, 11, c);
    S(x, y + 5, 11, 1, c);
    S(x + 4, y + 2, 3, 7, c);
    S(x + 2, y + 4, 7, 3, c);
  } else if (who === 'puppeteer') {
    // a puppet under its bar
    S(x, y, 11, 1, c);
    for (const k of [0, 10]) S(x + k, y, 1, 6, c);
    S(x + 5, y, 1, 3, c);
    S(x + 4, y + 2, 3, 3, c);
    S(x, y + 6, 11, 1, c);
    S(x + 4, y + 6, 3, 3, c);
    S(x + 3, y + 9, 2, 2, c);
    S(x + 6, y + 9, 2, 2, c);
  } else if (who === 'botanist') {
    // a tulip with two leaves
    for (const k of [2, 5, 8]) S(x + k, y, 1, 2, c);
    S(x + 2, y + 2, 7, 3, c);
    S(x + 3, y + 5, 5, 1, c);
    S(x + 5, y + 6, 1, 5, c);
    for (const k of [0, 1, 2, 3]) {
      S(x + 1 + k, y + 7 + k, 1, 1, c);
      S(x + 9 - k, y + 7 + k, 1, 1, c);
    }
  } else {
    S(x + 4, y, 3, 3, c);
    for (let k = 0; k < 9; k++) {
      S(x + 4 - Math.floor(k / 2.4), y + 2 + k, 2, 1, c);
      S(x + 5 + Math.floor(k / 2.4), y + 2 + k, 2, 1, c);
    }
  }
}
