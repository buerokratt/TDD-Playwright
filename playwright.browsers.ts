import { PlaywrightTestProject, devices } from '@playwright/test';

import { ACTION_TIMEOUT, ADMIN_AUTH_STATE, VIEWPORT } from '@utils/constants';
import { PlaywrightTestSuite } from '@utils/interfaces';

const DESKTOP_SHARED = { deviceScaleFactor: 1, viewport: VIEWPORT };
const LOGGED_IN = { storageState: ADMIN_AUTH_STATE };

const withDesktopViewport = (target: (typeof devices)['Desktop Chrome']) => ({ ...target, ...DESKTOP_SHARED });

export const DESKTOP_CHROME = withDesktopViewport(devices['Desktop Chrome']);
export const DESKTOP_CHROME_WITH_AUTH = { ...DESKTOP_CHROME, ...LOGGED_IN };
export const AUTH_PROJECT: PlaywrightTestProject = {
  name: 'auth',
  testMatch: '**/auth.setup.ts',
  use: DESKTOP_CHROME,
};

const CHROMIUM_BACKGROUND_ARGS = [
  '--disable-background-timer-throttling',
  '--disable-backgrounding-occluded-windows',
  '--disable-renderer-backgrounding',
];

const TARGETS = [
  { name: 'chromium', use: DESKTOP_CHROME },
  { name: 'firefox', use: withDesktopViewport(devices['Desktop Firefox']) },
  { name: 'webkit', use: withDesktopViewport(devices['Desktop Safari']) },
  // todo: add mobile targets!
];
const TEST_SUITES: PlaywrightTestSuite[] = [
  { name: 'smoke', testMatch: '**/*.smoke.ts' },
  { name: 'tests', testMatch: '**/*.test.ts', testIgnore: '**/tests/widget/**' },
  {
    name: 'widget',
    testMatch: '**/tests/widget/**/*.test.ts',
    launchArgsForChromium: CHROMIUM_BACKGROUND_ARGS,
    dependencies: ['tests'],
    workers: 1,
    timeout: ACTION_TIMEOUT,
  },
  {
    name: 'flow',
    testMatch: '**/*.flow.ts',
    launchArgsForChromium: CHROMIUM_BACKGROUND_ARGS,
    dependencies: ['widget'],
    timeout: ACTION_TIMEOUT,
  },
];

export const BROWSER_PROJECTS: PlaywrightTestProject[] = TARGETS.flatMap((target) =>
  TEST_SUITES.map(({ name, testMatch, testIgnore, workers, launchArgsForChromium, dependencies, timeout }) => ({
    name: `${name}-${target.name}`,
    testMatch,
    testIgnore,
    workers,
    use: {
      ...target.use,
      ...LOGGED_IN,
      ...(target.name === 'chromium' && launchArgsForChromium && { launchOptions: { args: launchArgsForChromium } }),
      ...(timeout && { actionTimeout: timeout }),
    },
    dependencies: ['setup', ...(dependencies ?? []).map((dependency) => `${dependency}-${target.name}`)],
  })),
);
