import { Page } from '@playwright/test';

import { waitForChatbotSettingsReady } from '@utils/waits';

export class ChatbotSettingsPage {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open(): Promise<void> {
    await this.page.goto('chat/chatbot/settings');
    await this.waitForReady();
  }

  private async waitForReady(): Promise<void> {
    await waitForChatbotSettingsReady(this.page);
  }
}
