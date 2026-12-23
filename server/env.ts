/**
 * Loads the settings of the environment the server runs in, before anything else reads them.
 *
 *   APP_ENV=development  -> .env.development  (localhost, default)
 *   APP_ENV=workers      -> .env.workers      (endlessia.metehanmeral.workers.dev)
 *   APP_ENV=production   -> .env.production   (endlessia.fun)
 *
 * The environment can also be given as `--env=<name>`. Values already set in the real process
 * environment always win, so a host's own settings override the file. A plain `.env` is read last
 * as a fallback for older setups.
 */
import { existsSync } from 'node:fs';
import { config } from 'dotenv';

const fromArg = process.argv.find((a) => a.startsWith('--env='))?.slice('--env='.length);
const APP_ENV = (fromArg || process.env.APP_ENV || 'development').trim();
process.env.APP_ENV = APP_ENV;

const loaded: string[] = [];
for (const file of [`.env.${APP_ENV}`, '.env']) {
  if (!existsSync(file)) continue;
  config({ path: file, override: false });
  loaded.push(file);
}
console.log(`[env] ${APP_ENV}: ${loaded.length ? loaded.join(', ') : 'no .env file found (using process environment only)'}`);
