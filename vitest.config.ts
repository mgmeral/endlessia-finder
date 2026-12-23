/**
 * Tests, in two projects. Separate from vite.config.ts / vite.mobile.config.ts so the web and
 * mobile builds are untouched.
 *
 *   unit    (QA-001)  tests/**: shared/ code in Node, no browser, no network, no D1. Tests never
 *                     live in shared/: worker/tsconfig.json type-checks shared/ with Workers types only.
 *   worker  (QA-003)  tests/worker/**: the real Worker (worker/index.ts) inside workerd via
 *                     @cloudflare/vitest-plugin, with a local D1 that gets migrations/ applied and
 *                     is isolated per test file. Bindings come from wrangler.toml; nothing remote.
 *
 *   npm test                 run both once
 *   npm run test:coverage    with V8 coverage of shared/ (report in coverage/, git-ignored)
 */
import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      include: ['shared/**/*.ts'],
      reporter: ['text-summary', 'html'],
      reportsDirectory: 'coverage',
    },
    projects: [
      {
        test: {
          name: 'unit',
          include: ['tests/**/*.test.ts'],
          exclude: ['tests/worker/**'],
          environment: 'node',
          // world generation is CPU-bound but fast; a generous ceiling keeps slow machines from flaking
          testTimeout: 20_000,
        },
      },
      {
        plugins: [
          cloudflareTest(async () => ({
            wrangler: { configPath: './wrangler.toml' },
            remoteBindings: false,
            miniflare: {
              bindings: {
                SESSION_SECRET: 'qa-003-test-secret',
                // made-up client IDs: Google tokens in tests are signed with a local key (tests/worker/google.test.ts)
                GOOGLE_CLIENT_ID: 'web-client.apps.googleusercontent.com',
                GOOGLE_NATIVE_CLIENT_IDS: 'android-client.apps.googleusercontent.com, ios-client.apps.googleusercontent.com',
                TEST_MIGRATIONS: await readD1Migrations('migrations'),
              },
            },
          })),
        ],
        test: {
          name: 'worker',
          include: ['tests/worker/**/*.test.ts'],
          setupFiles: ['tests/worker/apply-migrations.ts'],
          testTimeout: 20_000,
        },
      },
    ],
  },
});
