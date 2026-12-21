import { Page } from '@playwright/test';

import { waitForAnalyticsFeedbackReady } from '@utils/waits';

export class AnalyticsFeedbackPage {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open(): Promise<void> {
    await this.page.goto('analytics/feedback');
    await this.waitForReady();
  }

  private async waitForReady(): Promise<void> {
    await waitForAnalyticsFeedbackReady(this.page);
  }
}
