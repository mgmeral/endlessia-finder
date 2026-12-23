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
