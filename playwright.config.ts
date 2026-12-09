import { defineConfig } from '@playwright/test';

/*
  End-to-end tests on the built site (npm run build first), served by vite preview on 4173.
  - headless: the installed Chrome without a GPU. WebGL there is software, so the hero shows its poster
    (the capability gate refuses software renderers): every test but the live scene's.
  - gpu: headed Chrome on the machine's GPU, for the live 3D scene only (npm run e2e:gpu, on a desktop).
*/
const PORT = 4173;

export default defineConfig({
  testDir: 'e2e',
  timeout: 45_000,
  expect: { timeout: 8_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // one browser at a time locally: this machine runs close to its memory commit limit
  workers: process.env.CI ? 2 : 1,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    channel: 'chrome',
    trace: 'on-first-retry',
  },
  webServer: {
    command: `npx vite preview --port ${PORT} --strictPort --host 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
  projects: [
    { name: 'headless', use: { headless: true }, testIgnore: /gpu\.spec\.ts$/ },
    {
      name: 'gpu',
      use: { headless: false, launchOptions: { args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization'] } },
      testMatch: /gpu\.spec\.ts$/,
    },
  ],
});
