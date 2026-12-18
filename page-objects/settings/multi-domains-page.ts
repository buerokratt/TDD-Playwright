import { expect, Locator, Page, Request } from '@playwright/test';

import { Toasts } from '@page-objects/common';
import { ACTION_TIMEOUT, WIDGET_DOMAINS_PATH } from '@utils/constants';
import { WidgetDomain } from '@utils/interfaces';
import { waitForMultiDomainsReady } from '@utils/waits';

type DomainEntry = Pick<WidgetDomain, 'name' | 'url'>;

const DOMAIN_NAME_INPUT = 'input[name$=".name"]';
const DOMAIN_URL_INPUT = 'input[name$=".url"]';
const DELETE_BUTTON = 'button.btn--error';

export class MultiDomainsPage {
  private readonly page: Page;

  private readonly domainRows: Locator;
  private readonly addNewButton: Locator;
  private readonly saveButton: Locator;

  private readonly toasts: Toasts;

  constructor(page: Page) {
    this.page = page;

    this.domainRows = this.page.locator('main .card__body > .track');
    this.addNewButton = this.page.getByRole('button', { name: 'Add new', exact: true });
    this.saveButton = this.page.getByRole('button', { name: 'Save', exact: true });

    this.toasts = new Toasts(this.page);
  }

  async open(): Promise<void> {
    await this.page.goto('chat/multi-domains');
    await this.waitForReady();
  }

  async verifyPageComplete(): Promise<void> {
    const numberOfDomains = await this.numberOfDomains();
    for (let index = 0; index < numberOfDomains; index++) {
      const domainRow = this.domainRows.nth(index);

      await expect(domainRow.getByRole('textbox', { name: `${index + 1}. Domain name`, exact: true })).toBeVisible();
      await expect(domainRow.locator(DOMAIN_URL_INPUT)).toBeVisible();
      await expect(domainRow.locator(DELETE_BUTTON)).toBeVisible();
    }

    await expect(this.addNewButton).toBeVisible();
    await expect(this.saveButton).toBeVisible();
  }

  async addDomain(domain: DomainEntry): Promise<void> {
    const numberOfDomains = await this.numberOfDomains();

    await this.addNewButton.click();
    await expect(this.domainRows).toHaveCount(numberOfDomains + 1);

    const domainRow = this.domainRows.nth(numberOfDomains);
    await domainRow.locator(DOMAIN_NAME_INPUT).fill(domain.name);
    await domainRow.locator(DOMAIN_URL_INPUT).fill(domain.url);
  }

  async updateDomain(current: DomainEntry, next: DomainEntry): Promise<void> {
    const domainRow = await this.domainRowWith('name', current.name);

    await domainRow.locator(DOMAIN_NAME_INPUT).fill(next.name);
    await domainRow.locator(DOMAIN_URL_INPUT).fill(next.url);
  }

  async deleteDomain(domain: DomainEntry): Promise<void> {
    const numberOfDomains = await this.numberOfDomains();

    await (await this.domainRowWith('name', domain.name)).locator(DELETE_BUTTON).click();
    await expect(this.domainRows).toHaveCount(numberOfDomains - 1);
  }

  async deleteDomainsButOne(): Promise<void> {
    const numberOfDomains = await this.numberOfDomains();
    for (let left = numberOfDomains; left > 1; left--) {
      await this.domainRows.last().locator(DELETE_BUTTON).click();
      await expect(this.domainRows).toHaveCount(left - 1);
    }
  }

  async verifyDeleteIsDisabled(): Promise<void> {
    await expect(this.domainRows.locator(DELETE_BUTTON)).toBeDisabled();
    await expect(this.domainRows).toHaveCount(1);
  }

  async markDisplayedToastsAndSave(): Promise<void> {
    await this.toasts.markDisplayed();
    await this.saveButton.click();
  }

  async verifySave(): Promise<void> {
    await this.markDisplayedToastsAndSave();
    await this.toasts.verifyNewDisplayed({
      text: 'Updated Successfully',
    });
  }

  async verifyDomainNotListed({ name }: DomainEntry): Promise<void> {
    await expect
      .poll(async () => (await this.listedDomains()).filter((domain) => domain.name === name), {
        timeout: ACTION_TIMEOUT,
      })
      .toEqual([]);
  }

  async verifyDomainsListed(domains: WidgetDomain[]): Promise<void> {
    for (const { name, url } of domains) await this.verifyDomainListed({ name, url });
    expect(await this.listedDomains()).toHaveLength(domains.length);
  }

  async verifyDomainListed(domain: DomainEntry): Promise<void> {
    await expect
      .poll(async () => (await this.listedDomains()).filter(({ name }) => name === domain.name), {
        timeout: ACTION_TIMEOUT,
      })
      .toEqual([domain]);
  }

  async verifyLastRowWithMessage(message: string): Promise<void> {
    await expect(this.domainRows.last().getByText(message, { exact: true })).toBeVisible();
  }

  async verifyRowWithMessage(field: 'name' | 'url', value: string, message: string): Promise<void> {
    await expect((await this.domainRowWith(field, value)).getByText(message, { exact: true })).toBeVisible();
  }

  async verifyNothingSaved(whileSaving: () => Promise<void>): Promise<void> {
    const sent: (string | null)[] = [];
    const onDomainPost = (request: Request): void => {
      if (request.method() === 'POST' && request.url().includes(WIDGET_DOMAINS_PATH)) sent.push(request.postData());
    };

    try {
      this.page.on('request', onDomainPost);
      await whileSaving();
    } finally {
      this.page.off('request', onDomainPost);
    }

    expect(sent).toEqual([]);
  }

  private async numberOfDomains(): Promise<number> {
    await expect(this.domainRows.first()).toBeVisible({ timeout: ACTION_TIMEOUT });
    return this.domainRows.count();
  }

  private async listedDomains(): Promise<DomainEntry[]> {
    return this.domainRows.evaluateAll(
      (rows, [nameField, urlField]) => {
        const field = (row: Element, field: string) => row.querySelector<HTMLInputElement>(field)?.value ?? '';
        return rows.map((row) => ({ name: field(row, nameField), url: field(row, urlField) }));
      },
      [DOMAIN_NAME_INPUT, DOMAIN_URL_INPUT],
    );
  }

  private async domainRowWith(field: keyof DomainEntry, value: string): Promise<Locator> {
    const listedDomains = await this.listedDomains();
    const found = listedDomains.filter((domain) => domain[field] === value);
    expect(found).toHaveLength(1);

    return this.domainRows.nth(listedDomains.indexOf(found[0]));
  }

  private async waitForReady(): Promise<void> {
    await waitForMultiDomainsReady(this.page);
  }
}
