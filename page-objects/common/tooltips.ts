import { Locator, Page, expect } from '@playwright/test';

import { ACTION_TIMEOUT } from '@utils/constants';

export async function assertTooltipIsOffered(page: Page, trigger: Locator, describedAs: string): Promise<void> {
  const tooltip = page.getByRole('tooltip').first();

  await trigger.hover();
  await expect(tooltip, `The ${describedAs} carries no tooltip`).toBeVisible({ timeout: ACTION_TIMEOUT });
  await expect(tooltip, `The tooltip of the ${describedAs} explains nothing`).not.toBeEmpty();

  await page.keyboard.press('Escape');
  await expect(tooltip, `The tooltip of the ${describedAs} never closed`).toBeHidden({ timeout: ACTION_TIMEOUT });
}
