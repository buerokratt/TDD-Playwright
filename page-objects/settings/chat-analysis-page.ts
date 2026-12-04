import { Locator, Page, Response, expect } from '@playwright/test';

import { CopyToDomainModal, DomainTabs, Toasts, assertTooltipIsOffered } from '@page-objects/common';
import { ACTION_TIMEOUT, CHAT_ANALYSIS_READ_PATH, CHAT_ANALYSIS_TRANSFER_PATH } from '@utils/constants';
import { URLS } from '@utils/env';
import { ChatAnalysisLabelSection, ChatAnalysisSettings, RouteReadyOptions } from '@utils/interfaces';
import { waitForChatAnalysisReady } from '@utils/waits';

export class ChatAnalysisPage {
  private readonly page: Page;

  private readonly headingChatAnalysis: Locator;

  private readonly domainTabs: DomainTabs;
  private readonly buttonCopyToDomain: Locator;
  private readonly copyToDomain: CopyToDomainModal;

  private readonly labelChatAnalysisSwitch: Locator;
  private readonly switchChatAnalysis: Locator;

  private readonly labelSections: Locator;
  private readonly buttonSave: Locator;

  private readonly dialogDelete: Locator;
  private readonly buttonConfirmDelete: Locator;
  private readonly toasts: Toasts;

  private loadedDomainId: string | undefined;

  constructor(page: Page) {
    this.page = page;

    this.headingChatAnalysis = this.page.getByRole('heading', { name: 'Chat analysis management', exact: true });

    this.domainTabs = new DomainTabs(this.page);
    this.buttonCopyToDomain = this.page.locator('main').getByRole('button', { name: 'Copy to domain' });
    this.copyToDomain = new CopyToDomainModal(this.page, {
      button: this.buttonCopyToDomain,
      transferPath: CHAT_ANALYSIS_TRANSFER_PATH,
    });

    this.labelChatAnalysisSwitch = this.page.locator('main div.switch label.switch__label').first();
    this.switchChatAnalysis = this.page.locator('main div.switch button.switch__button').first();

    this.labelSections = this.page.locator('main .label-section');
    this.buttonSave = this.page.locator('main').getByRole('button', { name: 'Save', exact: true });

    this.dialogDelete = this.page.getByRole('dialog');
    this.buttonConfirmDelete = this.dialogDelete.getByRole('button', { name: 'Delete', exact: true });

    this.toasts = new Toasts(this.page);
  }

  async waitForReady(options: RouteReadyOptions = {}): Promise<void> {
    await waitForChatAnalysisReady(this.page, options);
  }

  async open(): Promise<void> {
    const settingsLoaded = this.settingsLoaded();

    await this.page.goto(URLS.admin + 'chat/chat-analysis');
    await this.waitForReady();
    this.rememberDomain(await settingsLoaded);
  }

  async assertPageIsShown(): Promise<void> {
    await expect(this.headingChatAnalysis, 'Chat analysis never rendered its heading').toBeVisible();
    await expect(this.buttonSave, 'The page offers no way to save the chat analysis settings').toBeVisible();
  }

  async assertDomainTabsAreShown(): Promise<void> {
    await this.domainTabs.assertAreShown();
  }

  async domainNames(): Promise<string[]> {
    return this.domainTabs.names();
  }

  async selectDomain(domain: string): Promise<void> {
    if (await this.domainTabs.isActive(domain)) {
      return;
    }

    const settingsLoaded = this.settingsLoaded();

    await this.domainTabs.select(domain);
    this.rememberDomain(await settingsLoaded);
  }

  async selectFirstDomain(): Promise<string> {
    const [domain] = await this.domainNames();

    await this.selectDomain(domain);

    return domain;
  }

  selectedDomainId(): string {
    if (!this.loadedDomainId) {
      throw new Error('The page has loaded the settings of no domain yet');
    }

    return this.loadedDomainId;
  }

  async assertCopyToDomainIsOffered(): Promise<void> {
    await this.copyToDomain.assertIsOffered();
  }

  async assertAnalysisSwitchIsShown(): Promise<void> {
    await expect(this.labelChatAnalysisSwitch, 'The chat analysis switch came without its label').toHaveText(
      'Chat Analysis',
    );
    await expect(this.switchChatAnalysis, 'The page offers no way to turn chat analysis on or off').toBeVisible();
  }

  async enableAnalysis({ timeout = ACTION_TIMEOUT }: RouteReadyOptions = {}): Promise<void> {
    if ((await this.switchChatAnalysis.getAttribute('data-state')) === 'checked') {
      return;
    }

    await this.switchChatAnalysis.click();
    await expect(this.switchChatAnalysis, 'The chat analysis switch stayed off after it was turned on').toHaveAttribute(
      'data-state',
      'checked',
      { timeout },
    );
  }

  async assertLabelSectionIsOffered({ title, placeholder, note }: ChatAnalysisLabelSection): Promise<void> {
    const section = this.labelSection(title);

    await expect(section, `The page holds no "${title}" section`).toBeVisible();
    await expect(
      section.locator('.label-section__input'),
      `"${title}" section was rendered without its input field`,
    ).toHaveAttribute('placeholder', placeholder);
    await expect(
      section.locator('.label-section__add-button'),
      `"${title}" section offers no way to add a label`,
    ).toHaveText('+ Add');
    await expect(section.locator('.label-section__hint'), `"${title}" section rendered without its note`).toHaveText(
      note,
    );
  }

  async assertLabelSectionExplainsItself(title: string): Promise<void> {
    await assertTooltipIsOffered(
      this.page,
      this.labelSection(title).locator('.label-section__input-wrapper .icon'),
      `"${title}" section`,
    );
  }

  async addLabel(title: string, label: string): Promise<void> {
    const section = this.labelSection(title);

    await section.locator('.label-section__input').fill(label);
    await this.toasts.markShown();
    await section.locator('.label-section__add-button').click();
  }

  async addLabelWithEnter(title: string, label: string): Promise<void> {
    const input = this.labelSection(title).locator('.label-section__input');

    await input.fill(label);
    await this.toasts.markShown();
    await input.press('Enter');
  }

  async assertLabelIsShownAsChip(title: string, label: string): Promise<void> {
    const chip = this.labelChip(title, label);

    await expect(chip, `"${title}" section does not list label named "${label}"`).toBeVisible();
    await expect(
      chip.locator('.label-section__chip-handle'),
      `"${label}" cannot be dragged into another position`,
    ).toHaveAttribute('draggable', 'true');
    await expect(
      chip.getByRole('button', { name: `Remove ${label}` }),
      `"${label}" is listed with no way to remove it`,
    ).toBeVisible();
  }

  async hasLabel(title: string, label: string): Promise<boolean> {
    return (await this.labelChip(title, label).count()) > 0;
  }

  async deleteLabel(title: string, label: string): Promise<void> {
    const chip = this.labelChip(title, label);

    await chip.getByRole('button', { name: `Remove ${label}` }).click();

    await expect(this.dialogDelete, `Removing label "${label}" asked for no confirmation`).toContainText(
      'Confirm deletion',
    );
    await this.buttonConfirmDelete.click();

    await expect(chip, `"${title}" section kept label "${label}" after it was removed`).toHaveCount(0);
  }

  async saveSettings(): Promise<void> {
    await this.toasts.markShown();
    await this.buttonSave.click();
  }

  async assertSaveWasConfirmed({ timeout = ACTION_TIMEOUT }: RouteReadyOptions = {}): Promise<void> {
    await this.toasts.assertNewIsShown(
      'Chat analysis settings saved successfully',
      'Saving the chat analysis settings raised no notification',
      { timeout },
    );
  }

  async readSettings(titles: string[]): Promise<ChatAnalysisSettings> {
    const labels: Record<string, string[]> = {};

    for (const title of titles) {
      labels[title] = await this.listedLabels(title);
    }

    return { enabled: (await this.switchChatAnalysis.getAttribute('data-state')) === 'checked', labels };
  }

  async copySettingsTo(domainName: string): Promise<void> {
    await this.toasts.markShown();
    await this.copyToDomain.copyTo(domainName);
  }

  async assertLabelIsNotListed(title: string, label: string): Promise<void> {
    await expect(
      this.labelChip(title, label),
      `"${title}" section still lists label "${label}" after it was rejected`,
    ).toHaveCount(0);
  }

  async assertLabelTooLongWasReported({ timeout = ACTION_TIMEOUT }: RouteReadyOptions = {}): Promise<void> {
    await this.toasts.assertNewIsShown(
      'Label cannot be longer than 50 characters',
      'A label over the length limit was taken without a complaint',
      { timeout },
    );
  }

  async assertReorderingIsExplained(title: string): Promise<void> {
    await expect(
      this.labelSection(title).locator('.label-section__drag-hint'),
      `"${title}" section lists labels without mentioning they can be reordered`,
    ).toHaveText('You can change the order of the labels by dragging them.');
  }

  private rememberDomain(response: Response): void {
    const domainId = new URL(response.url()).searchParams.get('domain');

    if (!domainId) {
      throw new Error('The page requested settings without a domain id');
    }

    this.loadedDomainId = domainId;
  }

  private async settingsLoaded({ timeout = ACTION_TIMEOUT }: RouteReadyOptions = {}): Promise<Response> {
    const response = await this.page.waitForResponse(
      (response) => response.url().includes(CHAT_ANALYSIS_READ_PATH) && response.request().method() === 'GET',
      { timeout },
    );

    expect(response.ok(), `The chat analysis settings never loaded (${response.status()})`).toBeTruthy();

    return response;
  }

  private async listedLabels(title: string): Promise<string[]> {
    return this.labelSection(title).locator('.label-section__chip-label').allInnerTexts();
  }

  private labelChip(title: string, label: string): Locator {
    return this.labelSection(title).locator('.label-section__chip').filter({ hasText: label });
  }

  private labelSection(title: string): Locator {
    return this.labelSections
      .filter({ has: this.page.locator('.label-section__header').getByText(title, { exact: true }) })
      .first();
  }
}
