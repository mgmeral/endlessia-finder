/** The round window of Chapter 16: which glass there is, and the eight places round the clear one in the middle. */

/** The wide glass, by the picture cut into it, and its colour. */
export const WIDE: Readonly<Record<string, string>> = { sun: '#f0b429', moon: '#8fa8d8', star: '#4a63b8', ship: '#3f8f9e', tree: '#4f9a55', tower: '#b5654a', mountain: '#8a6fb0' };
/** The narrow glass; the bird is the piece that is missing at first. */
export const NARROW: Readonly<Record<string, string>> = { bird: '#d94f3d', fish: '#3f9ec2', leaf: '#6fae3f', key: '#d9a733', flower: '#d9679a', bell: '#c98a3a', shell: '#e3a98a' };
/** The colour of every glass. */
export const COLOURS: Readonly<Record<string, string>> = { ...WIDE, ...NARROW };

/** Seen from inside, clockwise: the wide places in the corners, the narrow ones between them. */
export const WIDE_AT = ['nw', 'ne', 'se', 'sw'];
export const NARROW_AT = ['n', 'e', 's', 'w'];
/** Where the middle of a place lies on the ring: degrees, clockwise from the right. */
export const ANGLE: Readonly<Record<string, number>> = { e: 0, se: 45, s: 90, sw: 135, w: 180, nw: 225, n: 270, ne: 315 };
/** The same place seen from outside: left and right change. */
export const mirrored = (at: string) => at.replace(/[ew]/, (x) => (x === 'e' ? 'w' : 'e'));
/** The two wide places beside a narrow one (indices in `WIDE_AT`), for n, e, s, w. */
export const BESIDE: readonly (readonly [number, number])[] = [[0, 1], [1, 2], [2, 3], [3, 0]];
