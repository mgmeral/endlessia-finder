import { useEffect, useState } from 'react';
import type { IsoEngine } from '../../iso/IsoEngine';
import { API_BASE, apiUrl, HAS_API } from '../../core/config';
import { platform } from '../lifecycle';
import { mobileStrings } from '../strings';

interface Stats {
  fps: number;
  p95: number;
  frames: number;
  renderer: string;
  textures: number | null;
  heapMB: number | null;
}

const WINDOW = 240; // frames kept for the average / p95

/** What the renderer reports about itself (Pixi 8 internals, read defensively). */
function rendererInfo(engine: IsoEngine): { renderer: string; textures: number | null } {
  const r = engine.app.renderer as unknown as {
    name?: string;
    context?: { webGLVersion?: number };
    texture?: { managedTextures?: unknown[] };
  };
  const gl = r.context?.webGLVersion ? ` (WebGL ${r.context.webGLVersion})` : '';
  return { renderer: `${r.name ?? '?'}${gl}`, textures: r.texture?.managedTextures?.length ?? null };
}

/**
 * MOB-001 diagnostics: frame timing measured on the engine's own ticker, renderer type, texture
 * count and JS heap (where the WebView exposes it), plus a one-tap check of the public API (if there is one).
 * Also logs a JSON line every 10 s for collection over remote debugging (chrome://inspect, Safari).
 */
export function PerfOverlay({ engine }: { engine: IsoEngine }) {
  const s = mobileStrings();
  const [stats, setStats] = useState<Stats | null>(null);
  const [api, setApi] = useState<string[] | null>(null);

  useEffect(() => {
    const deltas: number[] = [];
    let frames = 0;
    const sample = () => {
      frames++;
      deltas.push(engine.app.ticker.deltaMS);
      if (deltas.length > WINDOW) deltas.shift();
    };
    engine.app.ticker.add(sample);
    const read = (): Stats => {
      const sorted = [...deltas].sort((a, b) => a - b);
      const avg = deltas.reduce((a, b) => a + b, 0) / Math.max(1, deltas.length);
      const mem = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
      return {
        fps: avg > 0 ? 1000 / avg : 0,
        p95: sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))] : 0,
        frames,
        ...rendererInfo(engine),
        heapMB: mem ? mem.usedJSHeapSize / 1048576 : null,
      };
    };
    const ui = setInterval(() => setStats(read()), 1000);
    const log = setInterval(() => console.info('[perf]', JSON.stringify({ platform: platform(), ua: navigator.userAgent, dpr: devicePixelRatio, ...read() })), 10000);
    return () => {
      clearInterval(ui);
      clearInterval(log);
      engine.app.ticker?.remove(sample);
    };
  }, [engine]);

  const checkApi = async () => {
    setApi(['…']);
    const out: string[] = [];
    for (const path of ['/api/config', '/api/geo', '/api/world/preview']) {
      const t0 = performance.now();
      try {
        const r = await fetch(apiUrl(path));
        const text = await r.text();
        out.push(`${path} → ${r.status} · ${Math.round(performance.now() - t0)} ms · ${text.length} B`);
      } catch (e) {
        out.push(`${path} → ${(e as Error).message || 'network error'}`);
      }
    }
    setApi(out);
  };

  return (
    <div className="m-perf" role="status">
      <div>
        {platform()} · {stats ? `${stats.fps.toFixed(0)} fps · p95 ${stats.p95.toFixed(1)} ms` : '…'}
      </div>
      {stats && (
        <div>
          {stats.renderer} · tex {stats.textures ?? '—'} · heap {stats.heapMB ? `${stats.heapMB.toFixed(0)} MB` : '—'} · dpr {devicePixelRatio}
        </div>
      )}
      {HAS_API && (
        <>
          <div className="m-perf-api">API {API_BASE || '(same origin)'}</div>
          <button className="m-btn m-btn-small" onClick={() => void checkApi()}>
            {s.checkApi}
          </button>
        </>
      )}
      {api?.map((l) => (
        <div key={l} className="m-perf-api">
          {l}
        </div>
      ))}
    </div>
  );
}
