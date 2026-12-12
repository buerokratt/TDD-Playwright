import { expect, Page, Response } from '@playwright/test';

import { URLS } from '@utils/env';
import { HttpFailure } from '@utils/interfaces';

export async function openAdminPage(page: Page, path: string): Promise<{ onlySuccessfulRuuterCalls(): void }> {
  const httpFailures: HttpFailure[] = [];

  const addFailedRuuterCall = (response: Response): void => {
    if (response.status() < 400 || !response.url().includes('ruuter')) return;
    httpFailures.push({
      status: response.status(),
      method: response.request().method(),
      url: response.url(),
    });
  };

  page.on('response', addFailedRuuterCall);
  await page.goto(URLS.admin + path);

  return {
    onlySuccessfulRuuterCalls(): void {
      expect(httpFailures, `${path} loaded with a failed API call`).toEqual([]);
      page.off('response', addFailedRuuterCall);
    },
  };
}
