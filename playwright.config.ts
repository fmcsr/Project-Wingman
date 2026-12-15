import { defineConfig, devices } from '@playwright/test';

/**
 * Its own port, so the checks never collide with a dev server you have open on Vite's default 5173. E2E_PORT picks
 * another, for running the checks in two checkouts at once.
 */
const PORT = Number(process.env.E2E_PORT) || 5199;
/** The checks' build, apart from the production build in dist. */
const OUT_DIR = 'dist-e2e';
const CI = Boolean(process.env.CI);

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: CI,
  reporter: CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium' }],
  webServer: {
    // A development build, served as files: the app the dev server shows, dev account and React's warnings included,
    // but a page takes a few requests rather than the dev server's 600-odd modules. Walking the library's nearly 200
    // pages, the dev server stopped partway on CI's macOS runner, twice.
    command:
      `npx vite build --outDir ${OUT_DIR} --logLevel error && ` +
      `npx vite preview --outDir ${OUT_DIR} --port ${PORT} --strictPort`,
    env: { NODE_ENV: 'development' },
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !CI,
  },
});
