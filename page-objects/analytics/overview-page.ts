import { Page } from '@playwright/test';

import { waitForAnalyticsOverviewReady } from '@utils/waits';

export class AnalyticsOverviewPage {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open(): Promise<void> {
    await this.page.goto('analytics/overview');
    await this.waitForReady();
  }

  private async waitForReady(): Promise<void> {
    await waitForAnalyticsOverviewReady(this.page);
  }
}
