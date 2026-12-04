import { Locator, Page, expect } from '@playwright/test';

import { ACTION_TIMEOUT } from '@utils/constants';
import { RouteReadyOptions } from '@utils/interfaces';

export class DomainTabs {
  private readonly page: Page;
  private readonly tabs: Locator;
  private readonly tabActive: Locator;

  constructor(page: Page) {
    this.page = page;
    this.tabs = this.page.locator('main .domain-tab-selector__tab');
    this.tabActive = this.page.locator('main .domain-tab-selector__tab--active');
  }

  async assertAreShown(): Promise<void> {
    await expect(this.tabs.first(), 'The page rendered no domain tab').toBeVisible({ timeout: ACTION_TIMEOUT });
    await expect(this.tabActive, 'The domain tabs left no domain selected').toHaveCount(1);
  }

  async names(): Promise<string[]> {
    await expect(this.tabs.first(), 'The page rendered no domain tab').toBeVisible({ timeout: ACTION_TIMEOUT });

    return (await this.tabs.allInnerTexts()).map((name) => name.trim());
  }

  async isActive(domain: string, { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {}): Promise<boolean> {
    await expect(this.tab(domain), `The settings are offered for no domain named "${domain}"`).toBeVisible({ timeout });

    return ((await this.tab(domain).getAttribute('class')) ?? '').includes('domain-tab-selector__tab--active');
  }

  async select(domain: string, { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {}): Promise<void> {
    await this.tab(domain).click();
    await expect(this.tab(domain), `The domain tabs never moved to "${domain}"`).toHaveClass(
      /domain-tab-selector__tab--active/,
      { timeout },
    );
  }

  private tab(domain: string): Locator {
    return this.tabs.and(this.page.getByRole('button', { name: domain, exact: true }));
  }
}
