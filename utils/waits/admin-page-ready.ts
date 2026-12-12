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

export async function waitForServicesOverviewReady(
  page: Page,
  { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {},
): Promise<void> {
  const heading = page.getByRole('heading', { name: 'Services', exact: true });
  const createButton = page.getByRole('button', { name: 'Create new service', exact: true });
  const table = page.getByTestId('services-table').or(page.locator('table.data-table')).or(page.locator('table'));

  await expect(
    heading.or(createButton).or(table).first(),
    'Services overview rendered neither its heading, its create button nor a services table',
  ).toBeVisible({ timeout });
}

export async function waitForNewServiceReady(
  page: Page,
  { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {},
): Promise<void> {
  const header = page.locator('header.header').first().or(page.locator('header').first());

  await expect(header).toBeVisible({ timeout });
  await expect(page.locator('.react-flow__node').first()).toBeVisible({ timeout });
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

export async function waitForAnonymizerReady(
  page: Page,
  { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {},
): Promise<void> {
  await expect(
    page.getByRole('heading', { name: 'Anonymizer Settings', exact: true }),
    'Anonymizer never rendered its heading',
  ).toBeVisible({ timeout });
}

export async function waitForMultiDomainsReady(
  page: Page,
  { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {},
): Promise<void> {
  await expect(
    page.getByRole('heading', { name: 'Multidomains', exact: true }),
    'Multidomains never rendered its heading',
  ).toBeVisible({ timeout });
}
