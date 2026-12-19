import { Page } from '@playwright/test';

import { waitForAnalyticsChatsReady } from '@utils/waits';

export class AnalyticsChatsPage {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open(): Promise<void> {
    await this.page.goto('analytics/chats');
    await this.waitForReady();
  }

  private async waitForReady(): Promise<void> {
    await waitForAnalyticsChatsReady(this.page);
  }
}
