import { expect, Locator, Page } from '@playwright/test';

import { ACTION_TIMEOUT } from '@utils/constants';

export class DomainTabs {
  private readonly tabs: Locator;
  private readonly tabActive: Locator;

  constructor(page: Page) {
    this.tabs = page.locator('main .domain-tab-selector__tab');
    this.tabActive = page.locator('main .domain-tab-selector__tab--active');
  }

  async verifyDisplayed(): Promise<void> {
    await expect(this.tabs.first()).toBeVisible({ timeout: ACTION_TIMEOUT });
    await expect(this.tabActive).toHaveCount(1, { timeout: ACTION_TIMEOUT });
  }

  async getNames(): Promise<string[]> {
    await expect(this.tabs.first()).toBeVisible({ timeout: ACTION_TIMEOUT });
    return (await this.tabs.allInnerTexts()).map((name) => name.trim());
  }

  async isActive(domain: string): Promise<boolean> {
    await expect(this.tab(domain)).toBeVisible({ timeout: ACTION_TIMEOUT });
    return (await this.tabActive.innerText()).trim() === domain;
  }

  async select(domain: string): Promise<void> {
    await this.tab(domain).click();
    await expect(this.tab(domain)).toHaveClass(/domain-tab-selector__tab--active/, { timeout: ACTION_TIMEOUT });
  }

  private tab(domain: string): Locator {
    return this.tabs.and(this.tabs.page().getByRole('button', { name: domain, exact: true }));
  }
}
