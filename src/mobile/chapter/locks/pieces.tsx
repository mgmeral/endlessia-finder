import type { ReactNode } from 'react';

const INK = '#05060c';

/** A puppet: the strings, a round head with two eyes, a gown; each character adds its own things. */
const puppet = (gown: string, face: string, extra: ReactNode) => (
  <>
    <path d="M20 0v26M44 0v26M32 0v10" stroke="#8b949c" strokeWidth="1.2" />
    <path d="M22 32h20l7 28H15z" fill={gown} stroke={INK} strokeWidth="1.5" />
    <path d="M22 34l-9 12M42 34l9 12" stroke={gown} strokeWidth="6" strokeLinecap="round" />
    <circle cx="32" cy="22" r="11.5" fill={face} stroke={INK} strokeWidth="1.5" />
    <circle cx="28" cy="22" r="1.7" fill={INK} />
    <circle cx="36" cy="22" r="1.7" fill={INK} />
    {extra}
  </>
);
/** A clay pot with what grows in it. */
const potted = (plant: ReactNode) => (
  <>
    {plant}
    <path d="M18 44h28l-4 18H22z" fill="#b5643c" stroke={INK} strokeWidth="1.5" />
    <rect x="15" y="40" width="34" height="7" rx="2" fill="#c97a4e" stroke={INK} strokeWidth="1.5" />
  </>
);
/** A framed portrait: shoulders and a face without features, and the thing its trade is known by. */
const portrait = (coat: string, extra: ReactNode) => (
  <>
    <rect x="6" y="2" width="52" height="60" rx="3" fill="#c9a14a" stroke={INK} strokeWidth="1.5" />
    <rect x="11" y="7" width="42" height="50" fill="#2c3448" />
    <path d="M15 57c1-14 8-18 17-18s16 4 17 18z" fill={coat} />
    <circle cx="32" cy="27" r="10" fill="#d9ab86" />
    {extra}
  </>
);

const PIECES: Record<string, ReactNode> = {
  // Chapter 5: the cast
  king: puppet('#a83232', '#f0c8a0', <path d="M21 13l2-10 5 6 4-8 4 8 5-6 2 10z" fill="#e0b354" stroke={INK} strokeWidth="1.3" />),
  fisher: puppet(
    '#2f6f8c',
    '#e2b48c',
    <>
      <path d="M17 15h30l-5-8H22z" fill="#d9b25a" stroke={INK} strokeWidth="1.3" />
      <path d="M52 48V12M52 12c6 4 7 12 4 20" fill="none" stroke="#8a5a32" strokeWidth="2" />
      <path d="M53 34l6-3v6z" fill="#c4ccd2" />
    </>,
  ),
  moon: puppet('#3a4680', '#f4eeda', <path d="M32 9a13 13 0 1 0 9 22A15 15 0 0 1 32 9z" fill="#e0c974" opacity="0.75" />),
  fox: puppet(
    '#4a6b3a',
    '#e0813a',
    <>
      <path d="M21 15l0-12 9 7zM43 15l0-12-9 7z" fill="#e0813a" stroke={INK} strokeWidth="1.3" />
      <path d="M25 27l7 7 7-7z" fill="#fff6e8" />
      <circle cx="32" cy="31" r="1.8" fill={INK} />
    </>,
  ),
  bird: puppet(
    '#7a4a8c',
    '#7fc4d8',
    <>
      <path d="M29 26h6l-3 7z" fill="#e8b923" stroke={INK} strokeWidth="1" />
      <path d="M32 11c-3-5-2-8 1-10 0 4 3 5 3 9" fill="#c8382c" />
      <path d="M14 38c-8 2-10 8-9 14 5-1 9-4 12-9zM50 38c8 2 10 8 9 14-5-1-9-4-12-9z" fill="#7fc4d8" stroke={INK} strokeWidth="1" />
    </>,
  ),
  // Chapter 7: the five plants; each has its own leaf shape, not only its own colour
  lantern: potted(
    <>
      <path d="M32 42V20M32 30l-12-8M32 28l12-10" stroke="#3f7a3a" strokeWidth="3" fill="none" />
      {[
        [32, 13],
        [18, 20],
        [46, 16],
      ].map(([x, y]) => (
        <path key={x} d={`M${x} ${y - 9}c7 3 7 12 0 17-7-5-7-14 0-17z`} fill="#f2a53a" stroke={INK} strokeWidth="1.2" />
      ))}
    </>,
  ),
  'blue-eye': potted(
    <>
      <path d="M32 42V26" stroke="#3f7a3a" strokeWidth="3" />
      <path d="M31 38c-10 0-15-4-17-10 9-1 15 2 17 10zM33 38c10 0 15-4 17-10-9-1-15 2-17 10z" fill="#4f9a4a" stroke={INK} strokeWidth="1.2" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <ellipse key={a} cx="32" cy="8" rx="4.5" ry="7" fill="#5c8fe0" stroke={INK} strokeWidth="1" transform={`rotate(${a} 32 16)`} />
      ))}
      <circle cx="32" cy="16" r="5" fill="#f4eeda" />
      <circle cx="32" cy="16" r="2.4" fill={INK} />
    </>,
  ),
  'glass-grass': potted(
    <g stroke={INK} strokeWidth="1">
      <path d="M28 42C24 28 16 18 8 14c4 10 10 20 16 28z" fill="#bfe8e0" />
      <path d="M30 42C27 26 26 12 24 3c6 9 9 24 9 39z" fill="#d8f4ee" />
      <path d="M34 42c0-15 4-28 10-37 0 12-3 26-7 37z" fill="#bfe8e0" />
      <path d="M38 42c4-12 11-20 19-25-3 11-9 19-15 25z" fill="#d8f4ee" />
    </g>,
  ),
  'star-vine': potted(
    <>
      <path d="M32 42c-8-8 8-12 0-20s6-12 0-20M32 34c10 2 16-2 20 4M32 26c-10 0-14 4-20 0" stroke="#3f7a3a" strokeWidth="2.6" fill="none" />
      {[
        [32, 5],
        [52, 37],
        [12, 26],
        [38, 18],
      ].map(([x, y]) => (
        <path key={x} d="M0-6l1.8 4H6L2.6.8 4 5.5 0 3-4 5.5-2.6.8-6-2h4.2z" fill="#f4eeda" stroke={INK} strokeWidth="0.9" transform={`translate(${x} ${y})`} />
      ))}
    </>,
  ),
  'quiet-fern': potted(
    <g fill="none" stroke="#2f6b3c" strokeWidth="2.6" strokeLinecap="round">
      <path d="M32 42C28 28 18 20 8 22M32 42C32 26 32 14 32 5M32 42c4-14 14-22 24-20" />
      <path d="M26 30l-8 2M22 26l-6 5M18 23l-5 5M38 30l8 2M42 26l6 5M46 23l5 5M32 34l-7-3M32 34l7-3M32 26l-7-4M32 26l7-4M32 18l-6-4M32 18l6-4M32 11l-4-3M32 11l4-3" strokeWidth="2" />
    </g>,
  ),
  // Chapter 10: the keepers, by trade
  astronomer: portrait(
    '#4a4f7a',
    <>
      <path d="M22 26c0-12 20-12 20 0-3-6-17-6-20 0z" fill="#5a4a3a" />
      <path d="M33 50l14-9 3 5-14 8z" fill="#c9963f" stroke={INK} strokeWidth="1" />
      <path d="M46 13l1 3h3l-2 2 1 3-3-2-3 2 1-3-2-2h3z" fill="#f4eeda" />
    </>,
  ),
  puppeteer: portrait(
    '#7a2f3a',
    <>
      {/* no one ever saw this face */}
      <path d="M12 10h40v28l-5-3-5 3-5-3-5 3-5-3-5 3-5-3-5 3z" fill="#872c39" />
      <path d="M17 10v25M27 10v25M37 10v25M47 10v25" stroke="#5c202b" strokeWidth="2.4" />
      <path d="M12 38l5-3 5 3 5-3 5 3 5-3 5 3 5-3 5 3" fill="none" stroke="#c9a14a" strokeWidth="1.6" />
      <path d="M38 44h12M44 40v8" stroke="#b07a48" strokeWidth="3" />
      <path d="M39 45v8M49 45v8" stroke="#c4ccd2" strokeWidth="1" />
      <circle cx="39" cy="54" r="2" fill="#e0813a" />
      <circle cx="49" cy="54" r="2" fill="#5c8fe0" />
    </>,
  ),
  botanist: portrait(
    '#4a6b3a',
    <>
      <path d="M17 21h30l-6-3c-1-9-17-9-18 0z" fill="#d9b25a" stroke={INK} strokeWidth="1" />
      <path d="M44 56V44" stroke="#8fce7a" strokeWidth="2" />
      <path d="M44 48c-6 0-7-4-7-6 5 0 7 2 7 6zM44 46c0-5 3-7 7-7 0 4-2 7-7 7z" fill="#8fce7a" />
    </>,
  ),
  cartographer: portrait(
    '#5b6470',
    <>
      <path d="M21 27c-1-13 23-13 22 0-1-4-4-6-6-7-4 2-10 2-13 1-2 1-3 3-3 6z" fill="#b9bfc4" />
      <circle cx="28" cy="28" r="3.6" fill="none" stroke={INK} strokeWidth="1.3" />
      <circle cx="36" cy="28" r="3.6" fill="none" stroke={INK} strokeWidth="1.3" />
      <path d="M44 41l-5 14M44 41l5 14" stroke="#c4ccd2" strokeWidth="1.8" />
      <circle cx="44" cy="41" r="2" fill="#e0b354" />
    </>,
  ),
};

/** A thing the player sets on a place (PlacePanel). */
export function PieceIcon({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      {PIECES[id]}
    </svg>
  );
}

/** Chapter 9: the places on the city map, drawn in ink in the upper part of a 38x38 square. */
const LANDMARKS: Record<string, ReactNode> = {
  observatory: <path d="M9 26V17a10 10 0 0 1 20 0v9zM9 17h20M20 8l5-5" />,
  archive: <path d="M8 26V8h22v18zM8 14h22M8 20h22M17 11h4M17 17h4M17 23h4" />,
  cistern: <path d="M7 26V10h24v16M12 26V15a4 4 0 0 1 8 0v11M20 15a4 4 0 0 1 7 0v11M7 23c3-2 5 2 8 0s5 2 8 0 5 2 8 0" />,
  station: <path d="M7 26V13h24v13zM13 13l6-7 6 7M7 26h24M19 18v3h3" />,
  theatre: <path d="M7 8h24v18H7zM7 8c6 3 6 10 0 14M31 8c-6 3-6 10 0 14M15 26v-3h8v3" />,
  lighthouse: <path d="M14 27l2-17h6l2 17zM15 10V5h8v5zM13 10h12M4 5l8 2M34 5l-8 2M15 19h8" />,
  greenhouse: <path d="M7 26V14l12-8 12 8v12zM7 14h24M13 10v16M19 6v20M25 10v16" />,
  cableway: <path d="M4 5l30 6M19 8v6M11 14h16v11H11zM15 17h3v4h-3zM21 17h3v4h-3z" />,
};

/** Chapter 11: whose line it is, for the switchboard (CordPanel). */
const LINES: Record<string, ReactNode> = {
  observatory: (
    <>
      <path d="M10 60V36a22 22 0 0 1 44 0v24z" fill="#8fa0b8" stroke={INK} strokeWidth="2.5" />
      <path d="M28 34L46 6l9 6-17 27z" fill="#c9a14a" stroke={INK} strokeWidth="2.5" />
    </>
  ),
  station: (
    <>
      <rect x="10" y="8" width="44" height="42" rx="8" fill="#a83232" stroke={INK} strokeWidth="2.5" />
      <path d="M17 16h12v14H17zM35 16h12v14H35z" fill="#d8ecf4" stroke={INK} strokeWidth="2" />
      <circle cx="20" cy="41" r="4" fill="#ffe08a" />
      <circle cx="44" cy="41" r="4" fill="#ffe08a" />
      <path d="M16 50l-6 11M48 50l6 11M12 56h40" stroke="#d8d2c0" strokeWidth="3.5" />
    </>
  ),
  theatre: (
    <>
      <path d="M8 10c14 6 34 6 48 0 2 26-6 46-24 50C14 56 6 36 8 10z" fill="#f4eeda" stroke={INK} strokeWidth="2.5" />
      <path d="M17 26c4-4 9-4 12 0M35 26c3-4 8-4 12 0" fill="none" stroke={INK} strokeWidth="3.5" />
      <path d="M18 38c8 5 20 5 28 0-3 11-25 11-28 0z" fill="#a83232" stroke={INK} strokeWidth="2" />
    </>
  ),
  lighthouse: (
    <>
      <path d="M24 60l4-38h8l4 38z" fill="#f4eeda" stroke={INK} strokeWidth="2.5" />
      <path d="M26 44l1-10h10l1 10z" fill="#a83232" />
      <path d="M25 10h14v12H25zM23 10l9-7 9 7z" fill="#ffe08a" stroke={INK} strokeWidth="2.5" />
      <path d="M22 14L4 8M22 19L4 24M42 14l18-6M42 19l18 5" stroke="#ffe08a" strokeWidth="3" />
    </>
  ),
  greenhouse: (
    <>
      <path d="M32 60V26" stroke="#8fce7a" strokeWidth="5" />
      <path d="M31 36C12 36 7 22 7 12c16 0 24 8 24 24zM33 28C34 12 44 5 57 5c0 15-8 23-24 23z" fill="#4f9a4a" stroke={INK} strokeWidth="2.5" />
    </>
  ),
};

export const LineIcon = ({ id }: { id: string }) => <>{LINES[id]}</>;

/** Chapter 12: what each bell is rung for (BellPanel). */
const BELLS: Record<string, ReactNode> = {
  storm: (
    <>
      <path d="M18 38a13 13 0 0 1-1-26 17 17 0 0 1 32 2 12 12 0 0 1-1 24z" fill="#a9c0d8" stroke={INK} strokeWidth="2.5" />
      <path d="M34 30L22 46h9l-5 16 17-21h-9l6-11z" fill="#ffe08a" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    </>
  ),
  wedding: (
    <>
      <circle cx="24" cy="26" r="16" fill="none" stroke={INK} strokeWidth="9" />
      <circle cx="40" cy="40" r="16" fill="none" stroke={INK} strokeWidth="9" />
      <circle cx="24" cy="26" r="16" fill="none" stroke="#f0d58c" strokeWidth="5" />
      <circle cx="40" cy="40" r="16" fill="none" stroke="#fff2c4" strokeWidth="5" />
    </>
  ),
  fire: (
    <>
      <path d="M33 3c3 12 20 19 20 37 0 13-9 21-21 21S11 53 11 40c0-9 5-14 8-21 3 3 4 6 5 9 7-6 10-14 9-25z" fill="#ff8a4a" stroke={INK} strokeWidth="2.5" />
      <path d="M33 31c2 7 9 11 9 19a10 10 0 0 1-20 0c0-6 7-9 11-19z" fill="#ffe08a" />
    </>
  ),
  bread: (
    <>
      <path d="M6 40c0-15 12-24 26-24s26 9 26 24c0 7-4 11-10 11H16C10 51 6 47 6 40z" fill="#dba66a" stroke={INK} strokeWidth="2.5" />
      <path d="M20 21l7 13M32 18l7 13M44 21l6 11" stroke="#8a5a2e" strokeWidth="4.5" strokeLinecap="round" />
    </>
  ),
};

export const BellIcon = ({ id }: { id: string }) => <>{BELLS[id]}</>;

/** Chapter 13: what is on each glass. `frame`, `leaf` and `light` lie on top of each other as a door that stands ajar. */
const PLATE_LINES: Record<string, ReactNode> = {
  frame: <path d="M26 78V12H74V78M32 78V18H68V78" />,
  leaf: (
    <>
      <path d="M32 18L54 28V88L32 78" />
      <circle cx="48" cy="57" r="2.2" />
    </>
  ),
  light: <path d="M59 34V72M63.5 28V74M58 80L54 96M63 80L66 96M68 80L79 94" />,
  mast: <path d="M50 14V86M50 20L78 62H50M50 34L26 66" />,
  sail: (
    <>
      <path d="M22 30L70 20L80 66L34 78z" />
      <circle cx="52" cy="48" r="11" />
    </>
  ),
  palm: <path d="M44 88C46 66 50 52 54 38M54 38L30 28M54 38L38 16M54 38L64 14M54 38L82 26M54 38L78 50" />,
};

export const PlateLines = ({ id }: { id: string }) => <>{PLATE_LINES[id]}</>;

export function LandmarkIcon({ id }: { id: string }) {
  return (
    <g fill="none" stroke="#3b2a18" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
      {LANDMARKS[id]}
    </g>
  );
}
