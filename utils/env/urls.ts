import { EnvUrls } from '@utils/interfaces';

type EnvName = 'test' | 'stage';

const env = process.env.ENV || 'test';

const baseURLs: Record<EnvName, EnvUrls> = {
  test: {
    customer: 'https://test.buerokratt.ee/',
    admin: 'https://admin.test.buerokratt.ee/',
    api: 'https://ruuter.test.buerokratt.ee/v2/private/backoffice',
  },
  stage: {
    customer: 'https://stage.buerokratt.ee/',
    admin: 'https://admin.stage.buerokratt.ee/',
    api: 'https://admin.stage.buerokratt.ee/ruuter-private/backoffice',
  },
};

const isSupportedEnv = (value: string): value is EnvName => value in baseURLs;

export const URLS = isSupportedEnv(env) ? baseURLs[env] : baseURLs.test;
