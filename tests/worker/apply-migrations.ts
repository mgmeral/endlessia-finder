/** Runs before every worker test file: the local D1 starts empty, so bring it to the current schema. */
import { applyD1Migrations } from 'cloudflare:test';
import { env } from 'cloudflare:workers';

await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
