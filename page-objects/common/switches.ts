import { expect, Locator } from '@playwright/test';

import { ACTION_TIMEOUT } from '@utils/constants';

export async function isSwitchOn(toggle: Locator): Promise<boolean> {
  return toggle.isChecked();
}

export async function setSwitch(toggle: Locator, on: boolean): Promise<void> {
  await expect(async () => {
    if ((await isSwitchOn(toggle)) !== on) await toggle.click();
    expect(await isSwitchOn(toggle)).toBe(on);
  }).toPass({ timeout: ACTION_TIMEOUT });
}
