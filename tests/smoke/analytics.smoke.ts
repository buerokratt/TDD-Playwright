import { expect, test } from '@setup/test-setup';
import { openAdminPage } from '@utils/helpers';

test.describe('ANALYTICS', { tag: ['@SMOKE', '@ANALYTICS'] }, () => {
  test('the "Overview" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'analytics/overview');

    await expect(page).toHaveURL(/\/analytics\/overview$/);
    await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });

  test('the "Chats" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'analytics/chats');

    await expect(page).toHaveURL(/\/analytics\/chats$/);
    await expect(page.getByRole('heading', { name: 'Chats', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });

  test('the "Feedback" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'analytics/feedback');

    await expect(page).toHaveURL(/\/analytics\/feedback$/);
    await expect(page.getByRole('heading', { name: 'Feedback', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });
});
