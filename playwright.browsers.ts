import { devices, PlaywrightTestProject } from '@playwright/test';

import { ACTION_TIMEOUT, ADMIN_AUTH_STATE, VIEWPORT } from '@utils/constants';
import { PlaywrightTestSuite } from '@utils/interfaces';

const DESKTOP_SHARED = { deviceScaleFactor: 1, viewport: VIEWPORT };
const LOGGED_IN = { storageState: ADMIN_AUTH_STATE };
const CHROMIUM_BACKGROUND_ARGS = [
  '--disable-background-timer-throttling',
  '--disable-backgrounding-occluded-windows',
  '--disable-renderer-backgrounding',
];

const withDesktopViewport = (target: (typeof devices)['Desktop Chrome']) => ({ ...target, ...DESKTOP_SHARED });

export const DESKTOP_CHROME = withDesktopViewport(devices['Desktop Chrome']);
export const DESKTOP_CHROME_WITH_AUTH = { ...DESKTOP_CHROME, ...LOGGED_IN };
export const AUTH_PROJECT: PlaywrightTestProject = {
  name: 'AUTH',
  testMatch: '**/authentication.setup.ts',
  use: DESKTOP_CHROME,
};

const TARGETS = [
  { name: 'CHROMIUM', use: DESKTOP_CHROME },
  { name: 'FIREFOX', use: withDesktopViewport(devices['Desktop Firefox']) },
  { name: 'WEBKIT', use: withDesktopViewport(devices['Desktop Safari']) },
  // todo: add mobile targets!
];
const SUITES: PlaywrightTestSuite[] = [
  { name: 'SMOKE', testMatch: '**/*.smoke.ts' },
  { name: 'TESTS', testMatch: '**/*.test.ts', testIgnore: '**/tests/widget/**' },
  {
    name: 'WIDGET',
    testMatch: '**/tests/widget/**/*.test.ts',
    launchArgsForChromium: CHROMIUM_BACKGROUND_ARGS,
    dependencies: ['TESTS'],
    workers: 1,
    timeout: ACTION_TIMEOUT,
  },
  {
    name: 'FLOW',
    testMatch: '**/*.flow.ts',
    launchArgsForChromium: CHROMIUM_BACKGROUND_ARGS,
    dependencies: ['WIDGET'],
    workers: 1,
    timeout: ACTION_TIMEOUT,
  },
];

export const PROJECTS: PlaywrightTestProject[] = TARGETS.flatMap((target) =>
  SUITES.map(({ name, testMatch, testIgnore, workers, launchArgsForChromium, dependencies, timeout }) => ({
    name: `${name}-${target.name}`,
    testMatch,
    testIgnore,
    workers,
    use: {
      ...target.use,
      ...LOGGED_IN,
      ...(target.name === 'CHROMIUM' && launchArgsForChromium && { launchOptions: { args: launchArgsForChromium } }),
      ...(timeout && { actionTimeout: timeout }),
    },
    dependencies: ['AUTH', ...(dependencies ?? []).map((dependency) => `${dependency}-${target.name}`)],
  })),
);
