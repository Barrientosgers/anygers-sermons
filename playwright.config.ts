import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:4173/' },
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173/',
    reuseExistingServer: false,
    // A made-up address; the tests answer it themselves.
    env: { VITE_WORKER_URL: 'https://worker.test' },
  },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'] },
    { name: 'iphone', use: devices['iPhone 13'] },
    { name: 'android', use: devices['Pixel 7'] },
  ],
});
