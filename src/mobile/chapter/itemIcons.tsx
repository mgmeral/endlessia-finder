import type { ReactNode } from 'react';

const INK = '#05060c';

/** Inventory pictures (64x64 in 04 §7, drawn in SVG), one per chapter item. */
const ITEMS: Record<string, ReactNode> = {
  'item-brass-lens': (
    <>
      <circle cx="32" cy="32" r="24" fill="#c9963f" />
      <circle cx="32" cy="32" r="19" fill="#e0b354" />
      <circle cx="32" cy="32" r="15" fill="#a8d8ff" />
      <path d="M24 26a10 10 0 0 1 8-6" stroke="#ffffff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M28 38h8M30 34h4" stroke="#6e8fb0" strokeWidth="1.5" />
    </>
  ),
  // the small brass key with the red thread on its ring
  'item-drawer-key': (
    <>
      <circle cx="20" cy="32" r="11" fill="none" stroke="#c9963f" strokeWidth="6" />
      <circle cx="20" cy="32" r="11" fill="none" stroke="#e0b354" strokeWidth="2.5" />
      <rect x="30" y="29" width="26" height="6" rx="2" fill="#c9963f" />
      <rect x="30" y="29" width="26" height="2.5" rx="1" fill="#e0b354" />
      <path d="M44 35v7h4v-7M51 35v5h4v-5" fill="#c9963f" />
      <path d="M11 24c-4-4-6-9-3-13" stroke="#c0392b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </>
  ),
  // a wooden handle with a block of steel bristles
  'item-wire-brush': (
    <g transform="rotate(-28 32 32)">
      <rect x="4" y="24" width="56" height="10" rx="5" fill="#8a5a32" />
      <rect x="4" y="24" width="56" height="4" rx="2" fill="#b07a48" />
      <circle cx="10" cy="29" r="2" fill="#4a2f1a" />
      <path d="M28 34v13M32 34v14M36 34v13M40 34v14M44 34v13M48 34v14M52 34v13M56 34v12" stroke="#c4ccd2" strokeWidth="2.4" />
      <path d="M30 34v11M34 34v12M38 34v11M42 34v12M46 34v11M50 34v12M54 34v11" stroke="#7f8a92" strokeWidth="1.6" />
    </g>
  ),
  // the butterfly handle and square socket of a clock key
  'item-winding-key': (
    <>
      <path d="M32 26C24 8 6 10 7 22s17 14 25 6zM32 26C40 8 58 10 57 22s-17 14-25 6z" fill="#c9963f" stroke={INK} strokeWidth="1.5" />
      <circle cx="17" cy="21" r="4.5" fill="#171a2e" />
      <circle cx="47" cy="21" r="4.5" fill="#171a2e" />
      <rect x="27" y="24" width="10" height="34" rx="2" fill="#e0b354" stroke={INK} strokeWidth="1.5" />
      <rect x="29.5" y="50" width="5" height="8" fill="#171a2e" />
      <path d="M30 28v18" stroke="#f6dc9a" strokeWidth="2" />
    </>
  ),
  // a puppet wrapped in cloth, its strings on the bar and a name tag
  'item-lost-puppet': (
    <>
      <path d="M14 7h36M32 2v11" stroke="#8a5a32" strokeWidth="5" strokeLinecap="round" />
      <path d="M17 8l9 17M47 8l-9 17M32 12v11" stroke="#cfc7b4" strokeWidth="1.3" />
      <path d="M32 20c8 0 10 7 8 13l5 22c-6 6-20 6-26 0l5-22c-2-6 0-13 8-13z" fill="#e6dcc2" stroke={INK} strokeWidth="1.5" />
      <path d="M24 34c5 3 11 3 16 0M22 44c7 4 14 1 21-3M29 23c-3 4-3 7-2 11" stroke="#a89a78" strokeWidth="1.5" fill="none" />
      <path d="M23 35h18" stroke="#8c3f4a" strokeWidth="3" />
      <path d="M39 36l7 6" stroke="#8c3f4a" strokeWidth="1.5" />
      <path d="M43 42l12 3-3 11-12-3z" fill="#c9a14a" stroke={INK} strokeWidth="1.3" />
      <path d="M44 47l7 2M43 50l5 1.3" stroke="#4a3208" strokeWidth="1.3" />
    </>
  ),
  // a large clear bulb with a coiled wire
  'item-lamp-bulb': (
    <>
      <path d="M32 4c13 0 20 9 20 19 0 9-8 13-9 21H21c-1-8-9-12-9-21C12 13 19 4 32 4z" fill="#dff1f4" fillOpacity="0.85" stroke={INK} strokeWidth="1.5" />
      <path d="M26 44V27l3-4 3 5 3-5 3 4v17" fill="none" stroke="#c9963f" strokeWidth="2" />
      <path d="M20 17c2-5 5-7 9-8" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="22" y="44" width="20" height="13" rx="2" fill="#c9963f" stroke={INK} strokeWidth="1.5" />
      <path d="M22 48h20M22 52h20" stroke="#7a5a20" strokeWidth="1.6" />
      <rect x="28" y="57" width="8" height="4" fill="#56616b" />
    </>
  ),
  // the iron T-handle of a screw press
  'item-press-handle': (
    <>
      <rect x="6" y="12" width="52" height="9" rx="4.5" fill="#56616b" stroke={INK} strokeWidth="1.5" />
      <circle cx="9" cy="16.5" r="6.5" fill="#8a5a32" stroke={INK} strokeWidth="1.5" />
      <circle cx="55" cy="16.5" r="6.5" fill="#8a5a32" stroke={INK} strokeWidth="1.5" />
      <rect x="26" y="8" width="12" height="17" rx="2" fill="#7f8a92" stroke={INK} strokeWidth="1.5" />
      <rect x="28" y="25" width="8" height="33" fill="#7f8a92" stroke={INK} strokeWidth="1.5" />
      <path d="M28 33l8 4M28 39l8 4M28 45l8 4M28 51l8 4" stroke={INK} strokeWidth="1.5" />
    </>
  ),
  // a flat steel blade in a wooden grip
  'item-ice-scraper': (
    <g transform="rotate(38 32 32)">
      <rect x="27" y="30" width="10" height="32" rx="5" fill="#a83232" stroke={INK} strokeWidth="1.5" />
      <path d="M16 4h32v14l-10 13H26L16 18z" fill="#c4ccd2" stroke={INK} strokeWidth="1.5" />
      <path d="M16 4h32v4H16z" fill="#f2f7f9" />
    </g>
  ),
  // a cast iron weight with a slot for the rope
  'item-iron-disc': (
    <>
      <ellipse cx="32" cy="37" rx="27" ry="19" fill="#3a4249" stroke={INK} strokeWidth="1.5" />
      <ellipse cx="32" cy="31" rx="27" ry="19" fill="#6a757e" stroke={INK} strokeWidth="1.5" />
      <ellipse cx="32" cy="31" rx="20" ry="13.5" fill="none" stroke="#8b949c" strokeWidth="2" />
      <path d="M29 31V49.5h6V31z" fill="#171a2e" />
      <ellipse cx="32" cy="30" rx="6" ry="4.5" fill="#171a2e" />
    </>
  ),
  // the draughtsman's knife: a thin blade in a knurled brass holder
  'item-map-knife': (
    <g transform="rotate(42 32 32)">
      <path d="M29 22l3-20 4 20z" fill="#dfe6ea" stroke={INK} strokeWidth="1.3" />
      <rect x="27" y="21" width="10" height="41" rx="4" fill="#c9963f" stroke={INK} strokeWidth="1.5" />
      <path d="M27 28h10M27 32h10M27 36h10M27 40h10" stroke="#7a5a20" strokeWidth="1.6" />
    </g>
  ),
  // a small mirror cut with nine sides, light in every facet
  'item-nine-mirror': (
    <>
      <path d="M32 5l17 6 9 16-3 18-14 12H23L9 45 6 27l9-16z" fill="#c9963f" stroke={INK} strokeWidth="1.5" />
      <path d="M32 10l14 5 7 13-2 15-12 9H25l-12-9-2-15 7-13z" fill="#bfe0ea" stroke={INK} strokeWidth="1.2" />
      <path d="M32 31L32 10l14 5zM32 31l21-3-2 15zM32 31l7 21H25zM32 31L13 43l-2-15z" fill="#eef8fb" />
      <path d="M32 31L32 10M32 31l14-16M32 31l21-3M32 31l19 12M32 31l7 21M32 31l-7 21M32 31L13 43M32 31l-21-3M32 31L18 15" stroke="#7fa9ba" strokeWidth="1.2" />
    </>
  ),
  // a cloth-covered cord, wound up, with a brass plug
  'item-cord': (
    <>
      <ellipse cx="27" cy="38" rx="21" ry="19" fill="none" stroke={INK} strokeWidth="9" />
      <ellipse cx="27" cy="38" rx="21" ry="19" fill="none" stroke="#d8c7a0" strokeWidth="6" />
      <ellipse cx="29" cy="40" rx="12" ry="10" fill="none" stroke={INK} strokeWidth="9" />
      <ellipse cx="29" cy="40" rx="12" ry="10" fill="none" stroke="#c9b588" strokeWidth="6" />
      <path d="M46 30c4-4 2-10-2-12" fill="none" stroke={INK} strokeWidth="9" />
      <path d="M46 30c4-4 2-10-2-12" fill="none" stroke="#d8c7a0" strokeWidth="6" />
      <g transform="rotate(38 44 16)">
        <rect x="38.5" y="6" width="11" height="15" rx="3" fill="#4a3a2c" stroke={INK} strokeWidth="1.5" />
        <rect x="41" y="-8" width="6" height="14" rx="3" fill="#f0cf6e" stroke={INK} strokeWidth="1.5" />
        <path d="M41 0h6" stroke="#7a5a20" strokeWidth="1.6" />
      </g>
    </>
  ),
  // the clapper of a bell: a ring, an iron rod and a heavy knob
  'item-clapper': (
    <g transform="rotate(32 32 32)">
      <circle cx="32" cy="9" r="6.5" fill="none" stroke={INK} strokeWidth="7" />
      <circle cx="32" cy="9" r="6.5" fill="none" stroke="#aeb6bc" strokeWidth="4" />
      <path d="M29 15h6l2 30H27z" fill="#8b949a" stroke={INK} strokeWidth="1.5" />
      <path d="M30.5 16h1.6l.6 28h-2.8z" fill="#c9d0d5" />
      <ellipse cx="32" cy="48" rx="10.5" ry="11" fill="#6b757d" stroke={INK} strokeWidth="1.5" />
      <ellipse cx="28.5" cy="44" rx="3.5" ry="4" fill="#aeb6bc" />
      <path d="M38 9l12 4-2 9-12-4z" fill="#efe6cc" stroke={INK} strokeWidth="1.2" />
      <path d="M40 13.5l7 2.3" stroke="#7a2430" strokeWidth="1.6" />
    </g>
  ),
  // a black cloth, folded, with the two rings it hangs by
  'item-cloth': (
    <>
      <path d="M8 18c10-5 38-5 48 0l-2 32c-6 5-11 1-15 5-5 4-10-2-15 1-6 3-12 1-15-4z" fill="#23252e" stroke={INK} strokeWidth="1.5" />
      <path d="M8 18c10-5 38-5 48 0-8 6-40 6-48 0z" fill="#3b3f4c" stroke={INK} strokeWidth="1.5" />
      <path d="M17 26c-1 9 1 18-1 26M28 27c2 10-1 18 1 27M40 27c-2 9 2 18 0 26M50 25c0 8-2 15-1 22" fill="none" stroke="#4d5262" strokeWidth="2" strokeLinecap="round" />
      <circle cx="13" cy="14" r="4.5" fill="none" stroke={INK} strokeWidth="5" />
      <circle cx="51" cy="14" r="4.5" fill="none" stroke={INK} strokeWidth="5" />
      <circle cx="13" cy="14" r="4.5" fill="none" stroke="#e0b354" strokeWidth="2.6" />
      <circle cx="51" cy="14" r="4.5" fill="none" stroke="#e0b354" strokeWidth="2.6" />
    </>
  ),
  // a composing stick: a steel tray, its brass slide, two letters still standing in it
  'item-stick': (
    <g transform="rotate(-18 32 32)">
      <path d="M4 20h7v20h50v10H4z" fill="#8b959b" stroke={INK} strokeWidth="1.5" />
      <path d="M6.5 22.5h2V43H59v2.5H6.5z" fill="#d5dce0" />
      <path d="M12 22h11v18H12zM24 22h11v18H24z" fill="#aab3b9" stroke={INK} strokeWidth="1.2" />
      <path d="M20 36l-2.6-10-2.6 10M15.8 32.6h3.4M32 36h-4v-10h4M28 31h3.4" fill="none" stroke="#2f3639" strokeWidth="1.8" />
      <path d="M36.5 15h9v25h-9z" fill="#e0b354" stroke={INK} strokeWidth="1.5" />
      <circle cx="41" cy="21" r="2.6" fill="#7a5a20" />
    </g>
  ),
  // the crank of the switch board: a square socket, an iron arm, a red grip
  'item-handle': (
    <g>
      <path d="M17 47L47 22" stroke={INK} strokeWidth="10" strokeLinecap="round" />
      <path d="M17 47L47 22" stroke="#8b959b" strokeWidth="7" strokeLinecap="round" />
      <path d="M17 45L46 21" stroke="#c9d1d5" strokeWidth="2" strokeLinecap="round" />
      <circle cx="16" cy="48" r="10" fill="#8b959b" stroke={INK} strokeWidth="1.5" />
      <path d="M12 44h8v8h-8z" fill={INK} />
      <path d="M42 8h12v24a6 6 0 0 1-12 0z" fill="#c0463a" stroke={INK} strokeWidth="1.5" />
      <path d="M42 8h12v5H42z" fill="#e0b354" stroke={INK} strokeWidth="1.5" />
      <path d="M45.5 16v15" stroke="#e58a78" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  // the missing glass of the round window: long, red, a bird cut into it
  'item-glass': (
    <g>
      <path d="M20 8Q32 3 44 8L39 57Q32 54 25 57Z" fill="#d94f3d" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M24 11L28 53" stroke="#f39a86" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M23 28c4 .5 5-2 7-4.5 2-2.5 6-3 7.5-.5l4 1-3.5 1.5c0 5-4 7.5-8 7.5zM29 24.5c-1-3-3-5-4.5-6-.5 4 .5 7 3 8.5" fill="#ffe3d8" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
    </g>
  ),
  // the wooden gear from the sack, flour still on it
  'item-gear': (
    <g>
      <path d="M52.4 33.3L60.3 36.7L58.8 42.1L50.3 41M49 43.3L54.1 50.2L50.2 54.1L43.3 49M41 50.3L42.1 58.8L36.7 60.3L33.3 52.4M30.7 52.4L27.3 60.3L21.9 58.8L23 50.3M20.7 49L13.8 54.1L9.9 50.2L15 43.3M13.7 41L5.2 42.1L3.7 36.7L11.6 33.3M11.6 30.7L3.7 27.3L5.2 21.9L13.7 23M15 20.7L9.9 13.8L13.8 9.9L20.7 15M23 13.7L21.9 5.2L27.3 3.7L30.7 11.6M33.3 11.6L36.7 3.7L42.1 5.2L41 13.7M43.3 15L50.2 9.9L54.1 13.8L49 20.7M50.3 23L58.8 21.9L60.3 27.3L52.4 30.7" fill="#b98a54" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="32" cy="32" r="22" fill="#a8713f" stroke={INK} strokeWidth="1.5" />
      <path d="M32 15v34M15 32h34" stroke="#7a4c2c" strokeWidth="5" />
      <circle cx="32" cy="32" r="5" fill="#3a2717" stroke={INK} strokeWidth="1.5" />
      <path d="M16 24c4-8 11-10 17-10-2 4-7 3-9 7-2 4-5 5-8 3zM40 48c4-1 7-4 9-8 1 5-3 10-9 8z" fill="#fbf4e2" />
    </g>
  ),
  // the winding key of the duck: two ears like a butterfly, a small duck scratched in
  'item-duck-key': (
    <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
      <path d="M32 30C25 12 6 8 5 22c-1 13 17 15 27 8zM32 30C39 12 58 8 59 22c1 13-17 15-27 8z" fill="#d9ae4e" />
      <circle cx="17" cy="22" r="5" fill="#241d15" />
      <circle cx="47" cy="22" r="5" fill="#241d15" />
      <path d="M28 26h8v32h-8z" fill="#c4953a" />
      <path d="M36 46h8v5h-4v5h-4z" fill="#c4953a" />
      <ellipse cx="32" cy="29" rx="8.5" ry="8" fill="#e6c36a" />
      <path d="M26.5 28.6c1.6 1 2.4 0.4 2.2-1.4a2.1 2.1 0 1 1 3.8 0.6c1.6 0.8 3.6 0.6 5-0.6 0.4 3.6-1.6 5.6-4.4 5.6-3 0-5-1.6-6.6-4.2z" fill="#7a5a1c" stroke="none" />
    </g>
  ),
  // the ink pad: an open tin, a wet black pad
  'item-ink-pad': (
    <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
      <path d="M8 30L14 7h36l6 23z" fill="#5a98a4" />
      <path d="M17 24l3-12h24l3 12z" fill="#8fc0c8" />
      <circle cx="32" cy="18" r="4.5" fill="#efe6cc" />
      <path d="M5 30h54v24a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" fill="#3f7a86" />
      <path d="M10 34h44v16H10z" fill="#17171c" />
      <path d="M15 38h16M15 42h9" stroke="#7d8fb0" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  ),
  // the cardboard door: it stands ajar in its frame, a pin is its handle
  'item-paper-door': (
    <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
      <path d="M14 58V6h36v52h-6V12H20v46z" fill="#c79a68" />
      <path d="M20 12h24v46H20z" fill="#ffe08a" />
      <path d="M20 12l19 6v45l-19-5z" fill="#a8683c" />
      <path d="M24 19l11 3.4v13L24 33zM24 39l11 2.4v15L24 53z" fill="#8a5434" />
      <circle cx="35.5" cy="40" r="3" fill="#ffffff" />
      <path d="M14 14l-4 2M14 30l-3-1M50 24l4 1" fill="none" stroke="#7a5434" strokeWidth="1.2" />
    </g>
  ),
  // the crank of the projector: a square end, a bent arm, a wooden grip
  'item-crank': (
    <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
      <path d="M8 12h14v14H8z" fill="#f0d488" />
      <path d="M12 16h6v6h-6z" fill="#7a5a1c" />
      <path d="M15 22c8 0 9 3 13 9l12 16l-7 5l-13 -17c-3 -5 -5 -7 -9 -7z" fill="#c9963f" />
      <path d="M20 26c3 1 5 4 7 7l9 12" fill="none" stroke="#f0d488" strokeWidth="2" strokeLinecap="round" />
      <circle cx="37" cy="49" r="6" fill="#e0b354" />
      <path d="M36 44l16 -8c5 -2 8 5 4 8l-16 9z" fill="#8a4a2a" />
      <path d="M43 44l9 -4.5" stroke="#c07a4e" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  ),
  'item-shuttle': (
    <g stroke={INK} strokeWidth="2.4" strokeLinejoin="round" transform="rotate(-24 32 32)">
      <path d="M2 32C12 18 52 18 62 32C52 46 12 46 2 32z" fill="#b97f4c" />
      <path d="M14 32C20 25 44 25 50 32C44 39 20 39 14 32z" fill="#4a2f1c" />
      <rect x="21" y="28" width="22" height="8" rx="2.5" fill="#c8463c" />
      <path d="M26 28v8M31 28v8M36 28v8" stroke="#8a2822" strokeWidth="1.6" />
      <path d="M2 32h4M58 32h4" stroke="#d8dde1" strokeWidth="3" strokeLinecap="round" />
      <path d="M22 41.4c1.6 -2 3.2 -2 4.8 0s3.2 2 4.8 0s3.2 -2 4.8 0" fill="none" stroke="#f3dcb4" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  ),
  'item-float': (
    <g stroke={INK} strokeWidth="2.4" strokeLinejoin="round">
      <path d="M32 11V5" strokeWidth="4" strokeLinecap="round" />
      <circle cx="32" cy="30" r="20" fill="#cf3b2e" />
      <path d="M12.4 26c10 5 29.2 5 39.2 0v8.4c-10 5 -29.2 5 -39.2 0z" fill="#f6ead8" />
      <path d="M20 20c2 -4 5 -6 9 -7" fill="none" stroke="#f9b7a8" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M4 50c5 -5 9 -5 14 0s9 5 14 0s9 -5 14 0s9 5 14 0v10H4z" fill="#5fa3ad" />
      <path d="M10 57c4 -3 7 -3 11 0M36 57c4 -3 7 -3 11 0" fill="none" stroke="#dff3f2" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  'item-sun': (
    <g stroke={INK} strokeWidth="2.4" strokeLinejoin="round">
      <path d="M32 3l5 10l10 -5l1 11l11 1l-5 10l8 7l-10 5l3 11l-11 -1l-3 10l-9 -7l-9 7l-3 -10l-11 1l3 -11l-10 -5l8 -7l-5 -10l11 -1l1 -11l10 5z" fill="#d9a83a" />
      <circle cx="32" cy="32" r="16" fill="#ffd873" />
      <path d="M26 27v3M38 27v3" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M24.5 36c3 5.4 12 5.4 15 0" fill="none" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M21 26c1.6 -3.4 4 -5 7 -6" fill="none" stroke="#fff6cf" strokeWidth="2.6" strokeLinecap="round" />
    </g>
  ),
  'item-shears': (
    <g stroke={INK} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M30 34L38 6C44 12 42 24 36 37Z" fill="#c9d4dc" />
      <path d="M34 34L26 6C20 12 22 24 28 37Z" fill="#e6eef2" />
      <path d="M29 36L18 50M35 36L46 50" fill="none" strokeWidth="6.4" />
      <path d="M29 36L18 50M35 36L46 50" fill="none" stroke="#8f9aa2" strokeWidth="2.6" />
      <path d="M18 49L12 59M46 49L52 59" fill="none" strokeWidth="11" />
      <path d="M18 49L12 59M46 49L52 59" fill="none" stroke="#c8463c" strokeWidth="6.6" />
      <circle cx="32" cy="35" r="4" fill="#d9a83a" />
      <path d="M50 14c5 -4 9 -3 11 0c-3 4 -8 4 -11 0z" fill="#6aa648" strokeWidth="2" />
    </g>
  ),
  'item-oil-can': (
    <g stroke={INK} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M24 30C24 18 36 20 54 9" fill="none" strokeWidth="6.4" />
      <path d="M24 30C24 18 36 20 54 9" fill="none" stroke="#e2c67c" strokeWidth="2.6" />
      <path d="M18 28H31L35 38H14Z" fill="#c9a14a" />
      <path d="M8 38H41V54C41 57 39 59 36 59H13C10 59 8 57 8 54Z" fill="#e2b13c" />
      <path d="M8 46H41" fill="none" strokeWidth="1.8" />
      <path d="M14 42V53" fill="none" stroke="#fff0b8" strokeWidth="3" />
      <path d="M57 15c3.4 4.6 4.4 6.6 4.4 8.6a4.4 4.4 0 0 1 -8.8 0c0 -2 1 -4 4.4 -8.6z" fill="#f0c040" strokeWidth="2" />
    </g>
  ),
  'item-pin-cap': (
    <g stroke={INK} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M12 34V50C12 56 40 56 40 50V34" fill="#c9a14a" />
      <path d="M12 43C16 48 36 48 40 43" fill="none" strokeWidth="1.8" />
      <ellipse cx="26" cy="32" rx="14" ry="10" fill="#f0c85a" />
      <ellipse cx="26" cy="32" rx="8.4" ry="5.8" fill="#d8ac40" strokeWidth="1.8" />
      <circle cx="26" cy="32" r="2.2" fill="#fff6c8" />
      <path d="M29.6 29.4L52 8M30.4 31.4L58 18" fill="none" stroke="#ffd23c" strokeWidth="3" />
      <path d="M17 50V46" fill="none" stroke="#fff0b8" strokeWidth="3" />
    </g>
  ),
  'item-reading-glasses': (
    <g stroke={INK} strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M8 28C9 16 16 12 22 12M56 28C55 16 48 12 42 12" fill="none" strokeWidth="3" />
      <circle cx="18" cy="38" r="12.4" fill="#d6f0f6" />
      <circle cx="46" cy="38" r="12.4" fill="#d6f0f6" />
      <path d="M30 35.6C31 32.6 33 32.6 34 35.6" fill="none" />
      <path d="M12 38C12 34 14 32 17 31M40 38C40 34 42 32 45 31" fill="none" stroke="#ffffff" strokeWidth="2.6" />
    </g>
  ),
  'item-duck-patch': (
    <g stroke={INK} strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M8 27L18 23C18 14 24 9 31 9C39 9 44 15 43 22C42 27 40 29 40 32C46 33 52 31 58 26C59 42 52 55 34 55C20 55 13 47 14 39C15 34 18 32 19 30Z" fill="#ffd23c" />
      <path d="M8 27L18 23C18 26 18.6 28 19 30Z" fill="#f08a3a" />
      <circle cx="29" cy="19" r="1.6" fill={INK} strokeWidth="2.4" />
      <path d="M21 41C23 47 28 49.6 35 49.6C44 49.6 50 45 52.6 38M36.6 30C36.4 25 39 23 38 18.6" fill="none" stroke="#a8641c" strokeWidth="2.4" strokeDasharray="3.4 4.4" />
    </g>
  ),
  'item-wing-nut': (
    <g stroke={INK} strokeWidth="3.4" strokeLinejoin="round">
      <path d="M25 36C20 32 8 30 6 18C5 10 13 7 18 12C23 17 25 25 28 30Z" fill="#f0cc6a" />
      <path d="M39 36C44 32 56 30 58 18C59 10 51 7 46 12C41 17 39 25 36 30Z" fill="#d9b04c" />
      <path d="M20 34H44L47 53H17Z" fill="#e4bc58" />
      <ellipse cx="32" cy="34" rx="12" ry="5" fill="#f8e09a" />
      <ellipse cx="32" cy="34" rx="5.4" ry="2.2" fill={INK} strokeWidth="1.6" />
      <path d="M26 42V50M38 42V50" stroke="#94712c" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  ),
};

export function ItemIcon({ id, size = 56 }: { id: string; size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      {ITEMS[id]}
    </svg>
  );
}
