import { Page } from '@playwright/test';

import { waitForChatbotAppearanceAndBehaviorReady } from '@utils/waits';

export class ChatbotAppearanceAndBehaviorPage {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open(): Promise<void> {
    await this.page.goto('chat/chatbot/appearance');
    await this.waitForReady();
  }

  private async waitForReady(): Promise<void> {
    await waitForChatbotAppearanceAndBehaviorReady(this.page);
  }
}
