import { useEffect, useRef } from 'react';
import type { CellSource } from '../engine/sources';
import { IsoEngine, type IsoOptions } from '../iso/IsoEngine';

/** Mounts the isometric world engine into a div. The engine owns all rendering. */
export function WorldCanvas(props: {
  source: CellSource;
  options: IsoOptions;
  className?: string;
  onReady?: (engine: IsoEngine) => void;
  /** The engine could not start (e.g. no WebGL). */
  onError?: (error: unknown) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const { source, options, onReady, onError } = props;
  useEffect(() => {
    if (!host.current) return;
    const engine = new IsoEngine(host.current, source, options);
    let alive = true;
    void engine.init().then(
      () => alive && onReady?.(engine),
      (e) => alive && onError?.(e),
    );
    return () => {
      alive = false;
      engine.destroy();
    };
    // the engine is created once per source
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source]);
  return <div ref={host} className={props.className ?? 'world-canvas'} />;
}
