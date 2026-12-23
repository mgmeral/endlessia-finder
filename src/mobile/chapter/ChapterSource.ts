import type { ChapterDef } from '../../../shared/content/chapters';
import type { MapView } from '../../../shared/content/chapters/kit';
import { cellKey, type IsoCell } from '../../../shared/world';
import type { ChapterState } from '../../../shared/puzzle/model';
import type { CellSource } from '../../engine/sources';

/**
 * ENG-001: the chapter's own little world for the existing engine. Only the chapter's cells exist;
 * open areas are "explored" (no fog) and are the only rooms the camera may enter, so the locked
 * archive stays in fog until its door opens.
 */
export class ChapterSource implements CellSource {
  private cells = new Map<string, IsoCell>();
  private sig = new Map<string, string>();
  private open = new Set<string>();
  version = 0;

  constructor(private chapter: ChapterDef, state: ChapterState) {
    this.update(state);
  }

  /** Applies new progress; returns the cells whose picture changed (the engine must rebuild them). */
  update(state: ChapterState): { x: number; y: number }[] {
    const view: MapView = { flags: state.flags, reveals: state.reveals, variant: state.variant };
    const changed: { x: number; y: number }[] = [];
    for (const c of this.chapter.cells(view)) {
      const k = cellKey(c.x, c.y);
      const sig = JSON.stringify(c);
      if (this.sig.has(k) && this.sig.get(k) !== sig) changed.push({ x: c.x, y: c.y });
      this.sig.set(k, sig);
      this.cells.set(k, c);
    }
    const open = new Set(this.chapter.content.areas.filter((a) => state.areas.includes(a.id)).map((a) => cellKey(a.cell.x, a.cell.y)));
    const opened = [...open].some((k) => !this.open.has(k));
    // a room that closes again (the chapter was restarted) needs its fog back: rebuild it
    for (const k of this.open)
      if (!open.has(k)) {
        const [x, y] = k.split(',').map(Number);
        if (!changed.some((c) => c.x === x && c.y === y)) changed.push({ x, y });
      }
    this.open = open;
    if (changed.length || opened) this.version++;
    return changed;
  }

  get(x: number, y: number) {
    return this.cells.get(cellKey(x, y));
  }
  ensure() {}
  isExplored(x: number, y: number) {
    return this.open.has(cellKey(x, y));
  }
  canEnter(x: number, y: number) {
    return this.open.has(cellKey(x, y));
  }
  enter() {}
  exploredCount() {
    return this.open.size;
  }

  /** The area of a cell, if it is one of the chapter's. */
  areaAt(x: number, y: number) {
    return this.chapter.content.areas.find((a) => a.cell.x === x && a.cell.y === y);
  }
}
