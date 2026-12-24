import type { ReactNode } from 'react';

/** The pictures some documents have over their text, drawn as old photographs. */

const PAPER = '#efe2c6';
const LIGHT = '#d9c29a';
const MID = '#a98a62';
const DARK = '#6b4f36';
const INK = '#3a2a1e';

interface Guest {
  x: number;
  y: number;
  skin: string;
  coat: string;
  /** Radius of the head. */
  r?: number;
  /** What the guest wears on the head or round the neck; drawn round the middle of the head. */
  wears: ReactNode;
}

function Guest({ x, y, skin, coat, r = 16, wears }: Guest) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
      <path d={`M${-r * 1.35} 96V${r + 14}q0 -13 ${r * 1.35} -13t${r * 1.35} 13V96z`} fill={coat} />
      <ellipse rx={r * 0.88} ry={r} fill={skin} />
      <path d={`M${-r * 0.34} ${-r * 0.02}v2M${r * 0.34} ${-r * 0.02}v2`} strokeWidth="2.4" strokeLinecap="round" />
      <path d={`M${-r * 0.34} ${r * 0.42}q${r * 0.34} ${r * 0.34} ${r * 0.68} 0`} fill="none" strokeLinecap="round" />
      {wears}
    </g>
  );
}

/** Ten people at a long table, left to right as the text under it names them; the head of the table is empty. */
const LONG_TABLE = (
  <svg className="m-photo" viewBox="0 0 400 252" aria-hidden="true">
    <rect width="400" height="252" fill={PAPER} />
    <rect x="9" y="9" width="382" height="226" fill="#c6a878" />
    <path d="M9 24h382M9 134h382" stroke="#b39263" strokeWidth="2" />
    <path d="M40 9v125M88 9v125M136 9v125M184 9v125M232 9v125M280 9v125M328 9v125M376 9v125" stroke="#bd9d6d" strokeWidth="6" />
    {/* standing: the driver, the journalist, the photographer, the postmaster */}
    <Guest x={98} y={70} skin="#b9936a" coat={DARK} wears={<path d="M-17 -5q-1 -13 17 -13t17 13zM-15 -5h30l2 4h-34z" fill="#4c382a" />} />
    <Guest
      x={164}
      y={66}
      skin="#e0c8a0"
      coat={MID}
      wears={
        <>
          <path d="M-22 -7q22 -7 44 0l-9 -2q0 -13 -13 -11t-13 11z" fill={DARK} />
          <path d="M5 -19l9 -3l2 8l-9 3z" fill={PAPER} />
        </>
      }
    />
    {/* the photographer ran: the picture of them is not quite sharp */}
    <g opacity="0.35" transform="translate(7 -1)">
      <Guest x={236} y={70} skin="#e0c8a0" coat="#7d6248" wears={null} />
    </g>
    <Guest
      x={236}
      y={70}
      skin="#e0c8a0"
      coat="#7d6248"
      wears={
        <>
          <path d="M-14 -4q-4 -15 8 -14q12 -5 18 6q3 4 1 9q-6 -9 -14 -8q-8 0 -13 7z" fill="#d8ccb2" />
          <path d="M-13 15q13 7 26 0l1 6q-14 6 -28 0zM13 17l21 -7l2 8l-21 6z" fill={DARK} />
        </>
      }
    />
    <Guest
      x={304}
      y={68}
      skin="#a57f58"
      coat={DARK}
      wears={
        <>
          <path d="M-17 -6q2 -12 17 -12t17 12zM-17 -6h34v3q-17 4 -34 0z" fill={MID} />
          <path d="M-3 -10a4 4 0 1 0 6 0M3 -13l5 -2" fill="none" stroke={PAPER} strokeWidth="1.8" />
        </>
      }
    />
    {/* sitting: the miller, the bell founder, the glassmaker, the toymaker, the grandchild of the miller */}
    <Guest x={64} y={114} skin="#e0c8a0" coat="#e6d8ba" wears={<path d="M-15 -5q-7 -16 7 -15q9 -7 15 1q11 1 8 14q-15 -5 -30 0z" fill="#f7efdc" />} />
    <Guest
      x={132}
      y={112}
      skin="#c9a478"
      coat={MID}
      wears={
        <>
          <path d="M-14 -3q-3 -14 14 -14t14 14q-5 -7 -14 -7t-14 7z" fill={INK} />
          <path d="M-9 26l4 40M9 26l-4 40" stroke={INK} strokeWidth="4" />
        </>
      }
    />
    <Guest
      x={270}
      y={114}
      skin="#d2b086"
      coat="#8b6d4c"
      wears={
        <>
          <path d="M-14 -4q-4 -13 14 -13t14 13q-14 -6 -28 0z" fill={DARK} />
          <path d="M-15 -8h30" stroke={INK} strokeWidth="2.4" />
          <circle cx="-6" cy="-9" r="5" fill={LIGHT} />
          <circle cx="6" cy="-9" r="5" fill={LIGHT} />
        </>
      }
    />
    <Guest
      x={336}
      y={112}
      skin="#e0c8a0"
      coat={LIGHT}
      wears={
        <>
          <path d="M-15 1a5 5 0 0 1 -1 -9a6 6 0 0 1 6 -8a8 8 0 0 1 20 0a6 6 0 0 1 6 8a5 5 0 0 1 -1 9q-1 -10 -6 -9q-9 2 -18 0q-5 -1 -6 9z" fill="#8a5a38" />
          <path d="M-8 -17l8 -19l8 19z" fill={PAPER} />
          <circle cy="-37" r="2.6" fill={DARK} />
          <circle cy="34" r="4" fill={DARK} />
        </>
      }
    />
    <Guest x={371} y={126} r={13} skin="#e8d2ac" coat={MID} wears={<path d="M-12 -1q-3 -13 9 -12l-1 -5l5 4l5 -4l0 5q8 1 6 12q-5 -8 -12 -8t-12 8z" fill="#9a6f42" />} />
    {/* the one in the middle */}
    <Guest
      x={200}
      y={104}
      r={23}
      skin="#ead2aa"
      coat={DARK}
      wears={
        <>
          <path d="M-9 25l9 11l9 -11l-9 -3z" fill={PAPER} />
          <path d="M-21 5q-6 -16 1 -24q8 -9 21 -7q15 -2 20 9q4 8 0 22q-1 -13 -6 -16q-14 4 -28 0q-7 3 -8 16z" fill="#c9c0b0" />
          <path d="M-13 -23q6 4 12 3M4 -25q5 3 9 3" fill="none" stroke="#9b9080" />
          <path d="M-2 1q2 -2 4 0M-15 0l-5 -3M15 0l5 -3" fill="none" strokeWidth="2" />
          <circle cx="-8.5" cy="1" r="6.6" fill="#ffffff" fillOpacity="0.4" strokeWidth="2" />
          <circle cx="8.5" cy="1" r="6.6" fill="#ffffff" fillOpacity="0.4" strokeWidth="2" />
          <path d="M-15 11q2 2 1 4M15 11q-2 2 -1 4" fill="none" stroke="#b99870" />
          {/* the pencil behind the ear */}
          <path d="M14 -1L33 -12l2 3.4L16 2.4z" fill="#f3d98c" />
          <path d="M33 -12l5.6 -1l-3.6 4.4z" fill={INK} />
        </>
      }
    />
    {/* the chair nobody sits on, with the headset on it */}
    <g stroke={INK} strokeWidth="1.2">
      <path d="M13 236V116q0 -7 7 -7h14q7 0 7 7v120" fill="none" stroke={DARK} strokeWidth="5" />
      <path d="M16 126h22v40H16z" fill="#8b6d4c" />
      <path d="M17 130V116a10 10 0 0 1 20 0v14" fill="none" strokeWidth="3" />
      <rect x="12" y="126" width="9" height="15" rx="4" fill={INK} />
      <rect x="33" y="126" width="9" height="15" rx="4" fill={INK} />
      <path d="M18 140q3 8 9 6" fill="none" strokeWidth="2.4" />
    </g>
    {/* the table */}
    <path d="M46 176h345v59H40z" fill="#f4ead2" stroke={INK} strokeWidth="1.2" />
    <path d="M46 176h345" stroke="#ffffff" strokeWidth="3" />
    <path d="M42 226h349" stroke={MID} strokeWidth="3" strokeDasharray="7 5" />
    <g stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
      {[84, 152, 232, 290].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="191" rx="13" ry="4.5" fill="#ffffff" />
          <path d={`M${x + 16} 180h9v8q-4 4 -9 0z`} fill={LIGHT} />
        </g>
      ))}
      {/* a sheet of paper with a plan on it, in front of the one in the middle */}
      <path d="M182 184h36l4 16h-44z" fill="#ffffff" />
      <path d="M190 188h20v8h-9M196 196h-6v-8" fill="none" />
      {/* bell, bread, letter */}
      <path d="M118 194q3 -3 3 -8a6 6 0 0 1 12 0q0 5 3 8zM127 180v-9" fill={MID} strokeWidth="1.6" />
      <path d="M250 200q0 -11 17 -11t17 11zM260 191l3 6M268 190l3 6" fill="#c79a62" />
      <path d="M306 190h20v12h-20zM306 190l10 7l10 -7" fill={PAPER} />
      {/* the duck looks at the camera */}
      <path d="M352 186c-2 -9 11 -11 13 -2l6 3l-6 2c1 3 4 4 8 3c6 -2 9 1 9 1c-1 9 -8 12 -16 12c-10 0 -15 -5 -14 -11c0 -3 2 -4 0 -8z" fill="#d9ab62" />
      <circle cx="359" cy="185" r="1.4" fill={INK} />
    </g>
    {/* where the name should be */}
    <g transform="translate(192 236)" fill="none" stroke={INK} strokeWidth="1.4" strokeLinejoin="round">
      <path d="M0 13V1h9v12M-4 13h20" />
      <path d="M9 1l6 2.4V15l-6 -2z" fill={LIGHT} />
    </g>
  </svg>
);

const PHOTO: Readonly<Record<string, ReactNode>> = { 'long-table': LONG_TABLE };
export const Photo = ({ id }: { id: string }) => <>{PHOTO[id]}</>;
