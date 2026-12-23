/** Types for the worker test project: worker/index.ts's Env plus what vitest.config.ts adds. */
import type { D1Migration } from 'cloudflare:test';
import type { Env as WorkerEnv } from '../../worker/index';

declare global {
  namespace Cloudflare {
    interface GlobalProps {
      mainModule: typeof import('../../worker/index');
    }
    interface Env extends WorkerEnv {
      TEST_MIGRATIONS: D1Migration[];
    }
  }
}
