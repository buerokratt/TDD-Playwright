import { defineConfig } from '@playwright/test';

import { AUTH_PROJECT, DESKTOP_CHROME_WITH_AUTH } from './playwright.browsers';
import baseConfig from './playwright.config';

export default defineConfig({
  ...baseConfig,
  projects: [
    AUTH_PROJECT,
    { name: 'seed', testMatch: '**/*.seed.ts', use: DESKTOP_CHROME_WITH_AUTH, dependencies: ['auth'] },
  ],
});
