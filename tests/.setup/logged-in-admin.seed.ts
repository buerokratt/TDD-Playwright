import { expect, test } from '@setup/test-setup';

test('the admin is logged in', { tag: ['@SEED'] }, async ({ page }) => {
  await page.goto('chat/landing');
  await expect(page.getByRole('heading', { name: 'Welcome to Bürokratt', exact: true })).toBeVisible();
});
