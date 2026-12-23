/**
 * Android back button (03 §3): first the topmost open sheet or dialog closes, then the tab goes back
 * to Explore, and only on Explore with nothing open does the app close.
 *
 * Open layers push a handler and pop it when they close; the newest one gets the press. The shell
 * decides the rest through `fallback`. Plain logic, no Capacitor here, so it can be tested in Node.
 */
type BackHandler = () => void;

export class BackStack {
  private stack: BackHandler[] = [];

  /** Register an open layer; returns the function that removes it again (call it when the layer closes). */
  push(handler: BackHandler): () => void {
    this.stack.push(handler);
    return () => {
      const i = this.stack.lastIndexOf(handler);
      if (i >= 0) this.stack.splice(i, 1);
    };
  }

  get size() {
    return this.stack.length;
  }

  /**
   * One back press. The topmost layer closes if there is one; otherwise `fallback` runs (tab change
   * or exit). Returns what happened, for tests and logs.
   */
  press(fallback: () => 'tab' | 'exit'): 'layer' | 'tab' | 'exit' {
    const top = this.stack[this.stack.length - 1];
    if (top) {
      top();
      return 'layer';
    }
    return fallback();
  }
}

/** The app's one back stack. */
export const back = new BackStack();
