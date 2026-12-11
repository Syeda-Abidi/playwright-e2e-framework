import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';
import { STORAGE_STATE } from './src/data/auth';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },

  // In CI each shard writes a "blob" report that a later job merges into one HTML report.
  reporter: isCI
    ? [['blob'], ['github'], ['list']]
    : [['html', { open: 'never' }], ['list']],

  use: {
    baseURL: process.env.BASE_URL ?? 'https://www.saucedemo.com',
    // Sauce Demo uses data-test="..." attributes, so getByTestId() maps to them.
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    // 1) Log in once and save the session, so tests don't repeat the login UI.
    { name: 'setup', testMatch: /.*\.setup\.ts/ },

    // 2) Browser projects reuse the saved session.
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },
    ...(isCI
      ? [
          {
            name: 'firefox',
            use: { ...devices['Desktop Firefox'], storageState: STORAGE_STATE },
            dependencies: ['setup'],
          },
        ]
      : []),
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
      grep: /@smoke/,
    },
  ],
});
