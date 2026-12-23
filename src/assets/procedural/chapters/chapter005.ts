/** Wall art of Chapter 5, the Stage of Strings: what hangs on the walls of the puppet theatre. */
import type { AssetDef } from '../../types';
import { drawText, drawTextCentered, tr } from '../font';
import { h2 } from '../pixel';
import { disc, wall } from './kit';

/** The painted backdrop: night, the sea and a domed house on a hill. `up`: rolled up under its batten. */
const stageBackdrop = wall('stageBackdrop', 152, 46, (S, p) => {
  S(0, 0, 152, 2, '#5b3d28');
  if (p.up) {
    S(1, 2, 150, 4, '#27305a');
    S(1, 2, 150, 1, '#46528a');
    S(1, 5, 150, 1, '#171c38');
    for (let x = 12; x < 150; x += 32) S(x, 1, 2, 6, '#d9d2c0');
    return;
  }
  const SKY = ['#1d2347', '#232b55', '#2b3564', '#364273', '#465383'];
  for (let y = 2; y < 30; y++) S(1, y, 150, 1, SKY[Math.min(4, Math.floor((y - 2) / 5.4))]);
  for (let k = 0; k < 46; k++) S(3 + (h2(k, 1) % 146), 4 + (h2(k, 2) % 20), 1, 1, k % 5 ? '#c9cfe8' : '#ffffff');
  disc(S, 24, 12, 6, '#f0e3b2');
  disc(S, 27, 10, 5, SKY[1]);
  for (const [x, y, w] of [[44, 13, 22], [50, 11, 12], [70, 19, 18], [6, 22, 16]]) S(x, y, w, 2, '#55628f');
  // the sea with moonlight on it
  for (let y = 28; y < 46; y++) S(1, y, 150, 1, y % 4 < 2 ? '#223f63' : '#1c3555');
  for (let k = 0; k < 40; k++) S(4 + (h2(k, 7) % 100), 30 + (h2(k, 8) % 14), 3 + (h2(k, 9) % 4), 1, k % 3 ? '#35618a' : '#8fa9c2');
  for (let y = 29; y < 45; y += 2) S(20 - (y % 3), y, 7 + (y % 5), 1, '#cfc79f');
  // the hill, the observatory and a lit window
  for (let x = 84; x < 151; x++) {
    const h = Math.round(17 * Math.sin(((x - 84) / 80) * Math.PI * 0.86) ** 0.8);
    S(x, 46 - h - 4, 1, h + 4, h2(x, 4) % 4 ? '#22372f' : '#2b4438');
  }
  S(116, 17, 18, 10, '#8c93a8');
  S(116, 17, 18, 1, '#b9bfd0');
  for (let y = 0; y < 8; y++) {
    const w = Math.round(Math.sqrt(64 - (7 - y) ** 2));
    S(125 - w, 9 + y, w * 2, 1, y < 3 ? '#a9b2c8' : '#7d86a0');
  }
  S(124, 9, 3, 8, '#1d2347');
  S(119, 20, 3, 4, '#f0d38a');
  S(129, 20, 3, 4, '#5b6480');
  S(123, 21, 4, 6, '#4a3a32');
  // wear: folds and old mends
  for (const x of [38, 76, 114]) S(x, 2, 1, 44, 'rgba(10,12,30,0.35)');
  S(60, 34, 5, 4, '#2b4a6e');
  S(0, 44, 152, 2, '#3a2718');
});

/** Posters of the same play through the years. `v`: which puppet is on it. */
const theatrePoster = wall('theatrePoster', 24, 34, (S, p) => {
  const v = Number(p.v ?? 0);
  const [bg, ink] = ([['#d8b98a', '#7a2f35'], ['#b9c2b0', '#2f4a5c'], ['#d9cdb0', '#4a6b3a']] as const)[v % 3];
  S(0, 0, 24, 34, '#4a3626');
  S(1, 1, 22, 32, bg);
  S(2, 2, 20, 1, ink);
  drawTextCentered(S, 1, 22, 4, tr('SAHNE', 'STAGE'), ink);
  // strings, a control bar and a puppet
  S(7, 11, 10, 1, '#5b3d28');
  S(8, 12, 1, 10, '#8a7a5a');
  S(15, 12, 1, 10, '#8a7a5a');
  S(11, 12, 1, 3, '#8a7a5a');
  disc(S, 11, 17, 2, v === 1 ? '#f4eeda' : v === 2 ? '#e0813a' : '#f0c8a0');
  if (v === 0) S(9, 13, 5, 2, '#e0b354');
  if (v === 1) { S(8, 15, 1, 5, '#e8cf74'); S(9, 14, 1, 1, '#e8cf74'); S(9, 20, 1, 1, '#e8cf74'); }
  if (v === 2) { S(9, 14, 1, 2, '#e0813a'); S(13, 14, 1, 2, '#e0813a'); }
  for (let y = 0; y < 7; y++) S(10 - Math.floor(y / 2), 20 + y, 3 + 2 * Math.floor(y / 2), 1, ink);
  S(3, 29, 18, 1, ink);
  S(5, 31, 14, 1, ink);
  for (let k = 0; k < 7; k++) S(2 + (h2(k, v, 3) % 19), 3 + (h2(k, v, 5) % 28), 1 + (k % 2), 1, 'rgba(255,250,235,0.45)');
  S(20, 1, 3, 2, '#4a3626');
});

/** The company of 1934: six people in a row, one of them behind a puppet. */
const troupePhoto = wall('troupePhoto', 44, 31, (S) => {
  S(0, 0, 44, 31, '#3a2718');
  S(1, 1, 42, 29, '#8a6540');
  S(3, 3, 38, 25, '#e6dcc2');
  S(5, 5, 34, 18, '#8f8169');
  S(5, 5, 34, 6, '#a3957a');
  S(5, 20, 34, 3, '#5f5442');
  for (const [k, h] of [11, 13, 12, 14, 12, 11].entries()) {
    const x = 7 + k * 5.4;
    const y = 22 - h;
    S(x, y + 4, 4, h - 4, k % 2 ? '#3a3328' : '#4a4234');
    S(x + 1, y + 1, 2, 3, '#cdbd9c');
    S(x + 1, y, 2, 1, '#2f291f');
    if (k !== 3) continue;
    // the hidden face: a puppet with a pale round head in front of it
    S(x, y, 4, 5, '#efe4c8');
    S(x + 1, y + 2, 1, 1, '#2f291f');
    S(x + 2.6, y + 2, 1, 1, '#2f291f');
    S(x - 0.5, y + 5, 5, 4, '#7d6f58');
  }
  drawTextCentered(S, 3, 38, 23.4, 'E.V. 1934', '#4a4234');
});

/** The dressing table mirror with a frame of bulbs, half of them dead. */
const dressingMirror = wall('dressingMirror', 44, 34, (S) => {
  S(0, 0, 44, 34, '#4a3040');
  S(1, 1, 42, 32, '#6e4a5e');
  S(5, 5, 34, 24, '#c9a14a');
  S(6, 6, 32, 22, '#8fa5b2');
  for (let y = 0; y < 22; y++) S(6, 6 + y, 32, 1, y < 8 ? '#a9bcc6' : y < 15 ? '#94aab6' : '#7f97a4');
  for (let k = 0; k < 12; k++) S(12 + k, 26 - k, 3, 1, '#c4d3da');
  for (let k = 0; k < 8; k++) S(22 + k, 24 - k, 1, 1, '#c4d3da');
  const bulb = (x: number, y: number, on: boolean) => {
    S(x - 1, y - 1, 3, 3, on ? '#ffd98a' : '#8a8078');
    S(x, y, 1, 1, on ? '#fffbe8' : '#b0a698');
  };
  [3, 12, 22, 31, 40].forEach((x, k) => bulb(x, 3, k % 2 === 0));
  [11, 20].forEach((y, k) => { bulb(3, y, k === 1); bulb(40, y, k === 0); });
  S(29, 20, 8, 9, '#f4ecd8');
  for (const y of [22, 24, 26]) S(30, y, 6, 0.5, '#7d7362');
  S(0, 31, 44, 3, '#5b3d4e');
  S(6, 29, 3, 3, '#a83232');
  S(11, 30, 4, 2, '#d9b384');
});

/** Three masks: one laughs, one has no mouth, one weeps. */
const maskRow = wall('maskRow', 56, 24, (S) => {
  const mask = (cx: number, cy: number, c: string, dark: string, mouth: number) => {
    for (let y = -9; y <= 9; y++) {
      const w = Math.round(y < 2 ? Math.sqrt(1 - ((y - 2) / 12) ** 2) * 8 : Math.sqrt(Math.max(0, 1 - ((y - 2) / 8.5) ** 2)) * 8);
      S(cx - w, cy + y, 2 * w + 1, 1, c);
      S(cx + w - 1, cy + y, 2, 1, dark);
    }
    for (const s of [-1, 1]) {
      S(cx + s * 4 - 1, cy - 2, 3, 2, '#1b1410');
      S(cx + s * 4 - 1, cy - 5, 3, 1, dark);
    }
    S(cx, cy - 1, 1, 4, dark);
    if (mouth > 0) { S(cx - 4, cy + 4, 9, 2, '#1b1410'); S(cx - 3, cy + 6, 7, 2, '#8c2430'); }
    if (mouth < 0) { S(cx - 3, cy + 5, 7, 2, '#1b1410'); S(cx - 4, cy + 7, 2, 2, '#1b1410'); S(cx + 3, cy + 7, 2, 2, '#1b1410'); }
  };
  mask(9, 10, '#e8cf86', '#c9a14a', 1);
  mask(28, 10, '#dcd6c8', '#b3ab98', 0);
  mask(47, 10, '#9fb4c2', '#76909f', -1);
  S(44, 9, 1, 4, '#dff0f8');
  S(21, 20, 15, 4, '#c9a14a');
  S(23, 21.5, 11, 1, '#5b3d1a');
});

/** Four painted faces of one puppet with their years. */
const faceRow = wall('faceRow', 90, 30, (S) => {
  S(0, 0, 90, 30, '#33251b');
  S(1, 1, 88, 28, '#5b4330');
  const FACES = [
    ['1911', '#e6c9a0', '#6b6258', '#9a5a4a'],
    ['1934', '#f0d8c4', '#8c2430', '#c23a3a'],
    ['1958', '#d9b48c', '#4a6b3a', '#a86a4a'],
    ['1987', '#c99a78', '#2f3b52', '#8a4a3a'],
  ] as const;
  FACES.forEach(([year, skin, hair, lips], k) => {
    const cx = 12 + k * 22;
    S(cx - 9, 2, 19, 26, '#e6dcc2');
    S(cx - 8, 3, 17, 17, ['#7d8ca3', '#a3807d', '#8ca37d', '#7d97a3'][k]);
    disc(S, cx, 11, 6, skin);
    if (k === 0) { S(cx - 5, 5, 11, 2, hair); S(cx - 3, 15, 7, 3, hair); }
    if (k === 1) { S(cx - 6, 5, 13, 3, hair); S(cx - 6, 8, 1, 4, hair); S(cx + 6, 8, 1, 4, hair); }
    if (k === 2) { S(cx - 7, 5, 15, 2, '#c9b06a'); S(cx - 4, 3, 9, 2, '#c9b06a'); S(cx - 4, 5, 9, 1, hair); }
    if (k === 3) { S(cx - 6, 5, 13, 2, hair); S(cx - 4, 4, 9, 1, hair); S(cx - 4, 9, 4, 1, '#1b1410'); S(cx + 1, 9, 4, 1, '#1b1410'); }
    // the eyes never change
    for (const s of [-2, 2]) { S(cx + s - 1, 10, 3, 2, '#ffffff'); S(cx + s, 10, 1, 2, '#2f6f8c'); }
    if (k !== 0) S(cx - 1, 14, 3, 1, lips);
    drawText(S, cx - 7.5, 22, year, '#33251b');
  });
});

export const chapter005Assets: AssetDef[] = [stageBackdrop, theatrePoster, troupePhoto, dressingMirror, maskRow, faceRow];
