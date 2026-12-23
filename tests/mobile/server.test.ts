/** Which server the mobile app is built with: none by default, and never the original project's. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import config from '../../vite.mobile.config';

const define = (mode: string, command: 'build' | 'serve' = 'build') => {
  const c = (config as (env: { command: 'build' | 'serve'; mode: string }) => { define: Record<string, string> })({ command, mode });
  const read = (k: string) => JSON.parse(c.define[`import.meta.env.VITE_ENDLESSIA_${k}`]);
  return { api: read('API_BASE'), has: read('HAS_API'), guest: read('MOBILE_GUEST') };
};

describe('the server of the mobile build', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('is none in a production build unless one is named', () => {
    vi.stubEnv('VITE_API_BASE', '');
    expect(define('production')).toEqual({ api: '', has: 'false', guest: 'false' });
    vi.stubEnv('VITE_API_BASE', 'https://api.example.com/');
    expect(define('production')).toEqual({ api: 'https://api.example.com', has: 'true', guest: 'false' });
  });

  it('has to be named for a development build', () => {
    vi.stubEnv('ENDLESSIA_DEV_API_BASE', '');
    expect(() => define('development')).toThrow('ENDLESSIA_DEV_API_BASE');
    vi.stubEnv('ENDLESSIA_DEV_API_BASE', 'http://localhost:3001');
    expect(define('development')).toEqual({ api: 'http://localhost:3001', has: 'true', guest: 'true' });
  });

  it.each(['https://endlessia.fun', 'https://www.endlessia.fun/', 'https://endlessia.metehanmeral.workers.dev'])('is never %s', (url) => {
    vi.stubEnv('VITE_API_BASE', url);
    vi.stubEnv('ENDLESSIA_DEV_API_BASE', url);
    expect(() => define('production')).toThrow('not ours');
    expect(() => define('development')).toThrow('not ours');
  });

  it('is the local one behind the dev server', () => {
    expect(define('development', 'serve')).toEqual({ api: '', has: 'true', guest: 'true' });
  });
});
