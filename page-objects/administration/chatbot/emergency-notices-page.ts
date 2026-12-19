import { Page } from '@playwright/test';

import { waitForChatbotEmergencyNoticesReady } from '@utils/waits';

export class ChatbotEmergencyNoticesPage {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open(): Promise<void> {
    await this.page.goto('chat/chatbot/emergency-notices');
    await this.waitForReady();
  }

  private async waitForReady(): Promise<void> {
    await waitForChatbotEmergencyNoticesReady(this.page);
  }
}
