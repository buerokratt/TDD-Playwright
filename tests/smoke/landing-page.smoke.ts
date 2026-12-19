import { expect, test } from '@setup/test-setup';
import { openAdminPage } from '@utils/helpers';

test.describe('LANDING PAGE', { tag: ['@SMOKE', '@LANDING'] }, () => {
  test('the landing page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'chat/landing');

    await expect(page).toHaveURL(/\/chat\/landing$/);
    await expect(page.getByRole('heading', { name: 'Welcome to Bürokratt', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });
});
