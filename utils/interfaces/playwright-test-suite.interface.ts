export interface PlaywrightTestSuite {
  readonly name: string;
  readonly testMatch: string;
  readonly testIgnore?: string;
  readonly launchArgsForChromium?: string[];
  readonly dependencies?: string[];
  readonly workers?: number;
  readonly timeout?: number;
}
