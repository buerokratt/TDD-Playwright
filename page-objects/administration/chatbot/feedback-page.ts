import { Page } from '@playwright/test';

import { waitForChatbotFeedbackReady } from '@utils/waits';

export class ChatbotFeedbackPage {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open(): Promise<void> {
    await this.page.goto('chat/chatbot/feedback');
    await this.waitForReady();
  }

  private async waitForReady(): Promise<void> {
    await waitForChatbotFeedbackReady(this.page);
  }
}
