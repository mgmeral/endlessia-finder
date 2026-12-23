/**
 * The four Meridian symbols of Chapter 1 (05 §3) as 7x7 bitmaps. The wall art (chapter.ts) and the
 * HTML journal draw the same pixels, so a symbol looks the same on the wall and in the journal.
 */
export type SymbolId = 'crescent' | 'eye' | 'key' | 'star';

export const SYMBOLS: Record<SymbolId, string[]> = {
  crescent: [
    '..###..',
    '.##....',
    '##.....',
    '##.....',
    '##.....',
    '.##....',
    '..###..',
  ],
  eye: [
    '.......',
    '..###..',
    '.#...#.',
    '#..#..#',
    '.#...#.',
    '..###..',
    '.......',
  ],
  key: [
    '.###...',
    '#...#..',
    '.###...',
    '..#....',
    '..###..',
    '..#....',
    '..##...',
  ],
  star: [
    '...#...',
    '...#...',
    '#######',
    '.#####.',
    '..###..',
    '.##.##.',
    '.#...#.',
  ],
};

export const SYMBOL_IDS = Object.keys(SYMBOLS) as SymbolId[];

/** Calls `dot` for every lit pixel of a symbol. */
export function eachDot(id: SymbolId, dot: (x: number, y: number) => void) {
  SYMBOLS[id].forEach((row, y) => [...row].forEach((ch, x) => ch === '#' && dot(x, y)));
}
