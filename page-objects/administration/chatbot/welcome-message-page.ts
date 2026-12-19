import { Page } from '@playwright/test';

import { waitForChatbotWelcomeMessageReady } from '@utils/waits';

export class ChatbotWelcomeMessagePage {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open(): Promise<void> {
    await this.page.goto('chat/chatbot/welcome-message');
    await this.waitForReady();
  }

  private async waitForReady(): Promise<void> {
    await waitForChatbotWelcomeMessageReady(this.page);
  }
}
