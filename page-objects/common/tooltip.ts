import { expect, Locator, Page } from '@playwright/test';

const X_PATH_HAS_CLASS = (name: string): string => `contains(concat(" ", normalize-space(@class), " "), " ${name} ")`;
const ROW_WITH_ICON = `xpath=ancestor::*[${X_PATH_HAS_CLASS('track')} or ${X_PATH_HAS_CLASS('switch')}][.//span[@data-state="closed"]][1]`;

export class Tooltip {
  private readonly tooltip: Locator;

  constructor(page: Page) {
    this.tooltip = page.getByRole('tooltip');
  }

  async verifyDisplayed({ target, text }: { target: Locator; text?: string }): Promise<void> {
    const icon = target.locator(ROW_WITH_ICON).locator('span[data-state="closed"]').first();
    await this.verifyDisplayedFromIcon({ icon, text });
  }

  async verifyDisplayedFromIcon({ icon, text }: { icon: Locator; text?: string }): Promise<void> {
    await icon.hover();

    await expect(this.tooltip).toBeVisible();
    if (text) await expect(this.tooltip).toHaveText(text);
    else await expect(this.tooltip).not.toBeEmpty();

    await this.tooltip.page().keyboard.press('Escape');
    await expect(this.tooltip).toBeHidden();
  }
}
