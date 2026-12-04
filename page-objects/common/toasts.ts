import { Locator, Page, expect } from '@playwright/test';

import { ACTION_TIMEOUT } from '@utils/constants';
import { RouteReadyOptions } from '@utils/interfaces';

export class Toasts {
  private readonly page: Page;
  private readonly items: Locator;

  constructor(page: Page) {
    this.page = page;
    this.items = this.page.locator('ol.toast__list li');
  }

  async markShown(): Promise<void> {
    await this.items.evaluateAll((toasts) => toasts.forEach((toast) => toast.setAttribute('data-seen', '')));
  }

  async assertNewIsShown(
    text: string,
    message: string,
    { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {},
  ): Promise<void> {
    await expect(this.newToast(text), message).toBeVisible({ timeout });
  }

  private newToast(text: string): Locator {
    return this.items.and(this.page.locator(':not([data-seen])')).filter({ hasText: text }).first();
  }
}
