import { expect, test } from '@setup/test-setup';
import {
  ACTION_TIMEOUT,
  ADMIN_AUTH_STATE,
  ADMIN_PERSONAL_CODE,
  ADMIN_PHONE_NUMBER,
  TARA_TO_LANDING_TIMEOUT,
} from '@utils/constants';
import { seedEnglishLocale } from '@utils/helpers';

// eslint-disable-next-line playwright/prefer-ending-with-an-expect -- the logged-in session is written after the landing page is reached
test('AUTHENTICATION', { tag: ['@SETUP'] }, async ({ page }) => {
  await seedEnglishLocale(page);
  await page.goto('/');

  await page.getByRole('button', { name: 'enter via TARA' }).click();
  const mobileId = page.getByRole('tab', { name: 'Mobiil-ID', exact: true });
  const personalCode = page.getByRole('textbox', { name: 'Isikukood' });
  const phone = page.getByRole('textbox', { name: 'Telefoninumber' });

  await expect(() => mobileId.click().then(() => expect(mobileId).toHaveAttribute('aria-selected', 'true'))).toPass({
    timeout: ACTION_TIMEOUT,
  });
  await expect(personalCode).toBeVisible();
  await expect(phone).toBeVisible();

  await personalCode.fill(ADMIN_PERSONAL_CODE);
  await phone.fill(ADMIN_PHONE_NUMBER);
  await page.getByRole('button', { name: 'Jätka' }).click();

  await page.waitForURL('/chat/landing', { timeout: TARA_TO_LANDING_TIMEOUT });
  await page.context().storageState({ path: ADMIN_AUTH_STATE });
});
