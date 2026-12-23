/**
 * A 3x5 pixel font for readable wall writing: signs, boards, price tags, banners and mahya lights.
 * Covers A-Z, the Turkish letters (Ç Ğ İ Ö Ş Ü), digits and common punctuation. Text is upper-cased
 * with Turkish rules. Each glyph is 3 px wide with 1 px spacing; accents use one row above/below.
 */
import { lang } from '../../i18n';

const G: Record<string, string> = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
  K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
  P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
  Z: '111001010100111',
  '0': '111101101101111', '1': '010110010010111', '2': '110001010100111', '3': '110001010001110', '4': '101101111001001',
  '5': '111100110001110', '6': '011100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001110',
  ' ': '000000000000000', '.': '000000000000010', ',': '000000000010100', '!': '010010010000010', '?': '110001010000010',
  ':': '000010000010000', '-': '000000111000000', '+': '000010111010000', '=': '000111000111000', '/': '001001010100100',
  '%': '101001010100101', "'": '010010000000000', '(': '001010010010001', ')': '100010010010100', '>': '100010001010100',
  '<': '001010100010001', '*': '101010101000000', '#': '101111101111101', '&': '010101010101011', '@': '111101111100011',
};
/** Turkish letters = base glyph + a mark above (row -1) or below (row 5). */
const ACCENT: Record<string, [string, 'above' | 'below', string]> = {
  'Ç': ['C', 'below', '010'], 'Ş': ['S', 'below', '010'], 'Ğ': ['G', 'above', '111'], 'Ö': ['O', 'above', '101'],
  'Ü': ['U', 'above', '101'], 'İ': ['I', 'above', '010'],
};

type Pen = (x: number, y: number, w: number, h: number, c: string) => void;

const up = (s: string) => s.toLocaleUpperCase('tr');
/** Width in px of a string at a scale (glyph 3 + gap 1, times scale). */
export const textWidth = (s: string, scale = 1) => Math.max(0, up(s).length * 4 - 1) * scale;

/**
 * Draw `s` with its cap top-left at (x, y). `scale` makes each pixel a block; `dot` leaves a gap
 * between pixels (dot-matrix look, used for mahya lights).
 */
export function drawText(S: Pen, x: number, y: number, s: string, c: string, scale = 1, dot = false) {
  const put = (gx: number, gy: number) => S(x + gx * scale, y + gy * scale, dot ? Math.max(1, scale - 1) : scale, dot ? Math.max(1, scale - 1) : scale, c);
  let cx = 0;
  for (const ch of up(s)) {
    const acc = ACCENT[ch];
    const g = G[acc ? acc[0] : ch] ?? G['?'];
    for (let k = 0; k < 15; k++) if (g[k] === '1') put(cx + (k % 3), Math.floor(k / 3));
    if (acc) for (let k = 0; k < 3; k++) if (acc[2][k] === '1') put(cx + k, acc[1] === 'above' ? -1 : 5);
    cx += 4;
  }
}

/** Centre a string inside a box [x, x + w). */
export function drawTextCentered(S: Pen, x: number, w: number, y: number, s: string, c: string, scale = 1, dot = false) {
  drawText(S, x + Math.floor((w - textWidth(s, scale)) / 2), y, s, c, scale, dot);
}

/** Pick the Turkish or English wording for the viewer (other languages read the English one). */
export const tr = (t: string, e: string) => (lang === 'tr' ? t : e);
