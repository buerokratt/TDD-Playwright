import { expect, Page } from '@playwright/test';

import { WIDGET_DOMAINS_URL } from '@utils/constants';
import { WidgetDomain } from '@utils/interfaces';

export async function multiDomainsCleanup(page: Page, initialDomains: WidgetDomain[]): Promise<void> {
  const initialIds = new Set(initialDomains.map(({ domainId }) => domainId));

  const added = (await readWidgetDomains(page)).filter(({ domainId }) => !initialIds.has(domainId));
  if (added.length === 0) return;

  const response = await page.request.post(WIDGET_DOMAINS_URL, {
    data: { widgetDomains: JSON.stringify(added.map((domain) => ({ ...domain, active: false }))) },
  });
  await expect(response).toBeOK();
}

export async function readWidgetDomains(page: Page): Promise<WidgetDomain[]> {
  const response = await page.request.get(WIDGET_DOMAINS_URL);
  await expect(response).toBeOK();

  const { response: domains } = (await response.json()) as { response: WidgetDomain[] };

  return domains;
}
