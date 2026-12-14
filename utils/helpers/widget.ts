import { expect, Page } from '@playwright/test';

import { WIDGET_DATA_URL } from '@utils/constants';
import { URLS } from '@utils/env';
import { WidgetData } from '@utils/interfaces';

import { readLoggedInUser } from './logged-in-user';

export async function readCustomerWidgetName(page: Page): Promise<string> {
  const { idCode } = await readLoggedInUser(page);

  const response = await page.request.get(WIDGET_DATA_URL, { params: { user_id: idCode } });
  await expect(response).toBeOK();

  const widgets = (await response.json()) as WidgetData[];

  const widget = widgets.find((widget) => widget.url === URLS.customer);
  if (!widget) throw new Error(`no widget matches ${URLS.customer}`);

  return widget.name;
}
