import { expect, Locator, Page } from '@playwright/test';

import { ACTION_TIMEOUT } from '@utils/constants';

export class Toasts {
  private readonly toasts: Locator;

  constructor(page: Page) {
    this.toasts = page.locator('ol.toast__list li');
  }

  async verifyNewDisplayed({ text }: { text: string }): Promise<void> {
    const toastNew = this.toasts.and(this.toasts.page().locator(':not([data-seen])')).filter({ hasText: text }).first();
    await expect(toastNew).toBeVisible({ timeout: ACTION_TIMEOUT });
  }

  async markDisplayed(): Promise<void> {
    await this.toasts.evaluateAll((toasts) => toasts.forEach((toast) => toast.setAttribute('data-seen', '')));
  }
}
