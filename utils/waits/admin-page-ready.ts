import { expect, Page } from '@playwright/test';

import { ACTION_TIMEOUT } from '@utils/constants';
import { RouteReadyOptions } from '@utils/interfaces';

export async function waitForLandingReady(
  page: Page,
  { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {},
): Promise<void> {
  await expect(
    page.getByRole('heading', { name: 'Welcome to Bürokratt', exact: true }),
    'The landing page never rendered its welcome heading',
  ).toBeVisible({ timeout });
}

export async function waitForConversationsReady(
  page: Page,
  { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {},
): Promise<void> {
  const main = page.locator('main').first();
  const heading = page.getByRole('heading').first();
  const tabList = page.getByRole('tablist').first();

  await Promise.any([
    tabList.waitFor({ state: 'visible', timeout }),
    heading.waitFor({ state: 'visible', timeout }),
    main.waitFor({ state: 'visible', timeout }),
  ]).catch(async () => {
    await expect(page.locator('body')).toBeVisible({ timeout });
  });
}

export async function waitForHistoryReady(
  page: Page,
  { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {},
): Promise<void> {
  await expect(page.getByRole('heading', { name: /^History/ }), 'History never rendered its heading').toBeVisible({
    timeout,
  });

  await expect(
    page.locator('main').getByRole('table').locator('tbody tr').first(),
    'History rendered its heading but never received a conversation',
  ).toBeVisible({ timeout });
}

export async function waitForAnalyticsOverviewReady(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { name: 'Overview', exact: true })).toBeVisible({
    timeout: ACTION_TIMEOUT,
  });
}

export async function waitForAnalyticsChatsReady(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { name: 'Chats', exact: true })).toBeVisible({ timeout: ACTION_TIMEOUT });
}

export async function waitForAnalyticsFeedbackReady(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { name: 'Feedback', exact: true })).toBeVisible({ timeout: ACTION_TIMEOUT });
}

export async function waitForUsersReady(
  page: Page,
  { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {},
): Promise<void> {
  await expect(
    page.getByRole('heading', { name: 'Users', exact: true }),
    'Users never rendered its heading',
  ).toBeVisible({ timeout });

  await expect(
    page.locator('main').getByRole('table').locator('tbody tr').first(),
    'Users rendered its heading but never received a user',
  ).toBeVisible({ timeout });
}

export async function waitForChatbotSettingsReady(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeVisible({ timeout: ACTION_TIMEOUT });
}

export async function waitForChatbotWelcomeMessageReady(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { name: 'Welcome Message', exact: true })).toBeVisible({
    timeout: ACTION_TIMEOUT,
  });
}

export async function waitForChatbotAppearanceAndBehaviorReady(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { name: 'Appearance and behavior', exact: true })).toBeVisible({
    timeout: ACTION_TIMEOUT,
  });
}

export async function waitForChatbotEmergencyNoticesReady(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { name: 'Emergency notices', exact: true })).toBeVisible({
    timeout: ACTION_TIMEOUT,
  });
}

export async function waitForChatbotFeedbackReady(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { name: 'Feedback', exact: true })).toBeVisible({
    timeout: ACTION_TIMEOUT,
  });
}

export async function waitForChatAnalysisReady(
  page: Page,
  { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {},
): Promise<void> {
  await expect(
    page.getByRole('heading', { name: 'Chat analysis management', exact: true }),
    'Chat analysis never rendered its heading',
  ).toBeVisible({ timeout });
}

export async function waitForOfficeOpeningHoursReady(
  page: Page,
  { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {},
): Promise<void> {
  await expect(
    page.getByRole('heading', { name: 'Organization working time', exact: true }),
    'Office opening hours never rendered its heading',
  ).toBeVisible({ timeout });
}

export async function waitForSessionLengthReady(
  page: Page,
  { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {},
): Promise<void> {
  await expect(
    page.getByRole('heading', { name: 'Session length', exact: true }),
    'Session length never rendered its heading',
  ).toBeVisible({ timeout });

  await expect(
    page.locator('input[name="session-length"]'),
    'Session length rendered its heading but never received the settings it holds',
  ).not.toHaveValue('', { timeout });
}

export async function waitForSkmConfigurationReady(
  page: Page,
  { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {},
): Promise<void> {
  await expect(
    page.getByRole('heading', { name: 'SKM Configuration', exact: true }),
    'SKM Configuration never rendered its heading',
  ).toBeVisible({ timeout });
}

export async function waitForDeleteConversationsReady(
  page: Page,
  { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {},
): Promise<void> {
  await expect(
    page.getByRole('heading', { name: 'Conversation deletion', exact: true }),
    'Conversation deletion never rendered its heading',
  ).toBeVisible({ timeout });
}

export async function waitForAnonymizerReady(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { name: 'Anonymizer Settings', exact: true })).toBeVisible({
    timeout: ACTION_TIMEOUT,
  });
  await expect(page.getByRole('heading', { name: 'Anonymizer Testing', exact: true })).toBeVisible({
    timeout: ACTION_TIMEOUT,
  });
}

export async function waitForMultiDomainsReady(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { name: 'Multidomains', exact: true })).toBeVisible({
    timeout: ACTION_TIMEOUT,
  });
}
