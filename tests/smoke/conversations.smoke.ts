import { expect, test } from '@setup/test-setup';
import { openAdminPage } from '@utils/helpers';

test.describe('CONVERSATIONS', { tag: ['@SMOKE', '@CONVERSATIONS'] }, () => {
  test('the "Unanswered" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'chat/unanswered');

    await expect(page).toHaveURL(/\/chat\/unanswered$/);

    const tablist = page.getByRole('tablist', { name: 'Active chat list' });
    await expect(tablist).toBeVisible();
    await expect(tablist.getByText('Unanswered chats', { exact: true })).toBeVisible();

    visit.onlySuccessfulRuuterCalls();
  });

  test('the "Active" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'chat/active');

    await expect(page).toHaveURL(/\/chat\/active$/);

    const tablist = page.getByRole('tablist', { name: 'Active chat list' });
    await expect(tablist).toBeVisible();
    await expect(tablist.getByText('My chats', { exact: true })).toBeVisible();

    visit.onlySuccessfulRuuterCalls();
  });

  test('the "Pending" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'chat/pending');

    await expect(page).toHaveURL(/\/chat\/pending$/);

    const tablist = page.getByRole('tablist', { name: 'Active chat list' });
    await expect(tablist).toBeVisible();
    await expect(tablist.getByText('New', { exact: true })).toBeVisible();
    await expect(tablist.getByText('In Process', { exact: true })).toBeVisible();

    visit.onlySuccessfulRuuterCalls();
  });

  test('the "History" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'chat/history');

    await expect(page).toHaveURL(/\/chat\/history$/);
    await expect(page.getByRole('heading', { name: /^History \(\d+\)$/ })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });
});
