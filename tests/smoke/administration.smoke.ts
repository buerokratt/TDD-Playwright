import { expect, test } from '@setup/test-setup';
import { openAdminPage } from '@utils/helpers';

test.describe('ADMINISTRATION', { tag: ['@SMOKE', '@ADMINISTRATION'] }, () => {
  test('the "Users" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'chat/users');

    await expect(page).toHaveURL(/\/chat\/users$/);
    await expect(page.getByRole('heading', { name: 'Users', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });

  test('the "Chatbot" → "Settings" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'chat/chatbot/settings');

    await expect(page).toHaveURL(/\/chat\/chatbot\/settings$/);
    await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });

  test('the "Chatbot" → "Welcome Message" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'chat/chatbot/welcome-message');

    await expect(page).toHaveURL(/\/chat\/chatbot\/welcome-message$/);
    await expect(page.getByRole('heading', { name: 'Welcome Message', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });

  test('the "Chatbot" → "Appearance and behavior" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'chat/chatbot/appearance');

    await expect(page).toHaveURL(/\/chat\/chatbot\/appearance$/);
    await expect(page.getByRole('heading', { name: 'Appearance and behavior', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });

  test('the "Chatbot" → "Emergency notices" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'chat/chatbot/emergency-notices');

    await expect(page).toHaveURL(/\/chat\/chatbot\/emergency-notices$/);
    await expect(page.getByRole('heading', { name: 'Emergency notices', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });

  test('the "Chatbot" → "Feedback" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'chat/chatbot/feedback');

    await expect(page).toHaveURL(/\/chat\/chatbot\/feedback$/);
    await expect(page.getByRole('heading', { name: 'Feedback', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });

  test('the "Chat analysis" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'chat/chat-analysis');

    await expect(page).toHaveURL(/\/chat\/chat-analysis$/);
    await expect(page.getByRole('heading', { name: 'Chat analysis management', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });

  test('the "Office opening hours" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'chat/working-time');

    await expect(page).toHaveURL(/\/chat\/working-time$/);
    await expect(page.getByRole('heading', { name: 'Organization working time', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });

  test('the "Session length" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'chat/session-length');

    await expect(page).toHaveURL(/\/chat\/session-length$/);
    await expect(page.getByRole('heading', { name: 'Session length', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });

  test('the "SKM Configuration" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'chat/skm-configuration');

    await expect(page).toHaveURL(/\/chat\/skm-configuration$/);
    await expect(page.getByRole('heading', { name: 'SKM Configuration', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });

  test('the "Delete Conversations" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'chat/delete-conversations');

    await expect(page).toHaveURL(/\/chat\/delete-conversations$/);
    await expect(page.getByRole('heading', { name: 'Conversation deletion', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });

  test('the "Anonymizer" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'chat/anonymizer');

    await expect(page).toHaveURL(/\/chat\/anonymizer$/);
    await expect(page.getByRole('heading', { name: 'Anonymizer Settings', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });

  test('the "Multi-Domains" page loads', async ({ page }) => {
    const visit = await openAdminPage(page, 'chat/multi-domains');

    await expect(page).toHaveURL(/\/chat\/multi-domains$/);
    await expect(page.getByRole('heading', { name: 'Multidomains', exact: true })).toBeVisible();
    visit.onlySuccessfulRuuterCalls();
  });
});
