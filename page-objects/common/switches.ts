import { Locator, expect } from '@playwright/test';

import { ACTION_TIMEOUT } from '@utils/constants';

export async function isSwitchOn(toggle: Locator): Promise<boolean> {
  return (await toggle.getAttribute('aria-checked')) === 'true';
}

export async function setSwitch(toggle: Locator, on: boolean): Promise<void> {
  await expect(async () => {
    if ((await isSwitchOn(toggle)) !== on) {
      await toggle.click();
    }

    expect(await isSwitchOn(toggle), 'The toggle kept the state it was clicked out of').toBe(on);
  }).toPass({ timeout: ACTION_TIMEOUT });
}
