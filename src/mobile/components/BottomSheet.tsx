import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { back } from '../back';

/**
 * Bottom sheet (MOB-002.1): the inspect panel and the app's dialogs. It slides up over the scene and
 * the tab bar; a tap on the dimmed area, the close button or the Android back button closes it.
 * Rendered into <body>: inside a tab screen (its own stacking context) it would sit under the tab bar.
 */
export function BottomSheet({ title, onClose, children, closeLabel }: { title: string; onClose: () => void; children: ReactNode; closeLabel: string }) {
  const titleId = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => back.push(() => closeRef.current()), []);
  useEffect(() => panel.current?.focus(), []);

  // The tap that opened the sheet (on the canvas) is followed by a click that lands on the freshly
  // drawn backdrop. Only a touch that also started on the backdrop closes the sheet.
  const downOnBackdrop = useRef(false);

  return createPortal(
    <div
      className="m-sheet-backdrop"
      onPointerDown={(e) => (downOnBackdrop.current = e.target === e.currentTarget)}
      onClick={(e) => {
        if (e.target === e.currentTarget && downOnBackdrop.current) closeRef.current();
        downOnBackdrop.current = false;
      }}
    >
      <div
        ref={panel}
        className="m-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="m-sheet-grip" aria-hidden="true" />
        <div className="m-sheet-head">
          <h2 id={titleId}>{title}</h2>
          <button className="m-btn m-icon m-sheet-x" aria-label={closeLabel} onClick={() => closeRef.current()}>
            ×
          </button>
        </div>
        <div className="m-sheet-body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
