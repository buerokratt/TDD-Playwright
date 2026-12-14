import { expect, Page } from '@playwright/test';

import { USER_INFO_URL } from '@utils/constants';
import { UserInfo } from '@utils/interfaces';

export async function readLoggedInUser(page: Page): Promise<UserInfo> {
  const response = await page.request.get(USER_INFO_URL);
  await expect(response).toBeOK();

  const { response: user } = (await response.json()) as { response: UserInfo };

  return user;
}
