import 'dotenv/config';
import { defineConfig } from '@playwright/test';

import { TEST_DIR, TEST_RESULTS_DIR, TEST_TIMEOUT, VIEWPORT } from '@utils/constants';
import { URLS } from '@utils/env';

import { AUTH_PROJECT, BROWSER_PROJECTS, DESKTOP_CHROME_WITH_AUTH } from './playwright.browsers';

const inCI = !!process.env.CI;

export default defineConfig({
  testDir: TEST_DIR,
  outputDir: TEST_RESULTS_DIR,
  workers: inCI ? 4 : 2,
  retries: inCI ? 2 : 0,
  forbidOnly: inCI,
  reporter: [[inCI ? 'github' : 'list'], ['html', { open: inCI ? 'never' : 'on-failure' }]],
  timeout: TEST_TIMEOUT,
  use: {
    baseURL: URLS.admin,
    screenshot: 'only-on-failure',
    video: { mode: 'retain-on-failure', size: VIEWPORT },
    trace: 'retain-on-failure',
  },
  projects: [
    AUTH_PROJECT,
    { name: 'setup', testMatch: '**/working-time.setup.ts', use: DESKTOP_CHROME_WITH_AUTH, dependencies: ['auth'] },
    ...BROWSER_PROJECTS,
  ],
});
