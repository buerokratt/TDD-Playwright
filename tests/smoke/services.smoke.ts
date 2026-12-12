import { expect, test } from '@setup/test-setup';
import { openAdminPage } from '@utils/helpers';

test.describe('SERVICES', { tag: ['@SMOKE', '@SERVICES'] }, () => {
  test('the "Overview" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'services/overview');

    await expect(page.getByRole('heading', { name: 'Services', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });

  test('the "Create new service" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'services/newService');

    await expect(page.getByRole('button', { name: 'Back to service listing', exact: true })).toBeVisible();
    await expect(page.locator('.react-flow__node-start')).toBeVisible();

    visit.onlySuccessfulRuuterCalls();
  });

  test('the "Faulty Services" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'services/faultyServices');

    await expect(page.getByRole('heading', { name: 'Faulty Services', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });

  test('the "API Registry" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'services/api-registry');

    await expect(page.getByRole('heading', { name: 'API Registry', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });
});
