import { SYMBOLS, type SymbolId } from '../../assets/procedural/symbols';

/** A Meridian symbol in HTML: the same 7x7 pixels as on the walls (assets/procedural/symbols.ts). */
export function Glyph({ id, size = 28, label }: { id: string; size?: number; label?: string }) {
  const rows = SYMBOLS[id as SymbolId];
  if (!rows) return null;
  return (
    <svg className="m-glyph" viewBox="-1 -1 9 9" width={size} height={size} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} shapeRendering="crispEdges">
      {rows.flatMap((row, y) => [...row].map((ch, x) => (ch === '#' ? <rect key={`${x},${y}`} x={x} y={y} width={1} height={1} fill="currentColor" /> : null)))}
    </svg>
  );
}

/** The Meridian seal: an eye inside a crescent. */
export function Seal({ size = 40 }: { size?: number }) {
  return (
    <span className="m-seal" style={{ width: size, height: size }} aria-hidden="true">
      <Glyph id="crescent" size={size * 0.8} />
      <span className="m-seal-eye">
        <Glyph id="eye" size={size * 0.8} />
      </span>
    </span>
  );
}

/** Inventory pictures (64x64 in 04 §7, drawn in SVG), one per chapter item. */
export function ItemIcon({ id, size = 56 }: { id: string; size?: number }) {
  if (id === 'item-brass-lens')
    return (
      <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
        <circle cx="32" cy="32" r="24" fill="#c9963f" />
        <circle cx="32" cy="32" r="19" fill="#e0b354" />
        <circle cx="32" cy="32" r="15" fill="#a8d8ff" />
        <path d="M24 26a10 10 0 0 1 8-6" stroke="#ffffff" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M28 38h8M30 34h4" stroke="#6e8fb0" strokeWidth="1.5" />
      </svg>
    );
  if (id === 'item-drawer-key')
    // the small brass key with the red thread on its ring
    return (
      <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
        <circle cx="20" cy="32" r="11" fill="none" stroke="#c9963f" strokeWidth="6" />
        <circle cx="20" cy="32" r="11" fill="none" stroke="#e0b354" strokeWidth="2.5" />
        <rect x="30" y="29" width="26" height="6" rx="2" fill="#c9963f" />
        <rect x="30" y="29" width="26" height="2.5" rx="1" fill="#e0b354" />
        <path d="M44 35v7h4v-7M51 35v5h4v-5" fill="#c9963f" />
        <path d="M11 24c-4-4-6-9-3-13" stroke="#c0392b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </svg>
    );
  if (id === 'item-wire-brush')
    // a wooden handle with a block of steel bristles
    return (
      <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
        <g transform="rotate(-28 32 32)">
          <rect x="4" y="24" width="56" height="10" rx="5" fill="#8a5a32" />
          <rect x="4" y="24" width="56" height="4" rx="2" fill="#b07a48" />
          <circle cx="10" cy="29" r="2" fill="#4a2f1a" />
          <path d="M28 34v13M32 34v14M36 34v13M40 34v14M44 34v13M48 34v14M52 34v13M56 34v12" stroke="#c4ccd2" strokeWidth="2.4" />
          <path d="M30 34v11M34 34v12M38 34v11M42 34v12M46 34v11M50 34v12M54 34v11" stroke="#7f8a92" strokeWidth="1.6" />
        </g>
      </svg>
    );
  return null;
}
