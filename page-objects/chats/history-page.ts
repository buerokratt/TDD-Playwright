import { Locator, Page, expect } from '@playwright/test';

import { PaginatedDataTable, Toasts } from '@page-objects/common';
import {
  ACTION_TIMEOUT,
  CHAT_LOG_TIMEOUT,
  CHAT_MEASUREMENTS_PATH,
  ENDED_CHATS_PATH,
  TABLE_SETTLE_TIMEOUT,
} from '@utils/constants';
import { URLS } from '@utils/env';
import { AnonymizedText, ConversationAnalysis, RouteReadyOptions } from '@utils/interfaces';
import { waitForHistoryReady } from '@utils/waits';

const THEME_INDEX = 0;
const RESPONSE_QUALITY_INDEX = 1;
const FOLLOW_UP_ACTION_INDEX = 2;

export class HistoryPage {
  private readonly page: Page;

  private readonly headingHistory: Locator;
  private readonly table: Locator;
  private readonly endedConversationsTable: PaginatedDataTable;

  private readonly drawer: Locator;
  private readonly buttonCloseDrawer: Locator;

  private readonly metadataSection: Locator;
  private readonly analysisSection: Locator;

  private readonly transcript: Locator;
  private readonly customerMessages: Locator;
  private readonly botMessages: Locator;

  private readonly toasts: Toasts;

  constructor(page: Page) {
    this.page = page;

    this.headingHistory = this.page.getByRole('heading', { name: /^History/ });
    this.table = this.page.locator('table.data-table').first();
    this.endedConversationsTable = new PaginatedDataTable(this.page, { table: this.table, rowLabelSelector: 'td' });

    this.drawer = this.page.locator('.drawer').first();
    this.buttonCloseDrawer = this.drawer.locator('.drawer__close');

    this.metadataSection = this.page.locator('.side-meta');
    this.analysisSection = this.page.locator('.quality-settings');

    this.transcript = this.page.locator('.historical-chat__group-wrapper');
    this.customerMessages = this.transcript.locator('.historical-chat__group--end-user .historical-chat__message-text');
    this.botMessages = this.transcript.locator('.historical-chat__group--buerokratt .historical-chat__message-text');

    this.toasts = new Toasts(this.page);
  }

  async waitForReady(options: RouteReadyOptions = {}): Promise<void> {
    await waitForHistoryReady(this.page, options);
  }

  async open(): Promise<void> {
    const endedChatsLoaded = this.page.waitForResponse(
      (response) => response.url().includes(ENDED_CHATS_PATH) && response.request().method() === 'POST',
      { timeout: ACTION_TIMEOUT },
    );

    await this.page.goto(URLS.admin + 'chat/history');
    await this.waitForReady();

    const response = await endedChatsLoaded;

    expect(response.ok(), `The admin would not list the ended chats (${response.status()})`).toBeTruthy();
  }

  async assertPageIsShown(): Promise<void> {
    await expect(this.headingHistory, 'History never rendered its heading').toBeVisible();
    await expect(this.table, 'History never rendered its conversations table').toBeVisible();
  }

  async findConversationIdByWebpage(webpage: string): Promise<string> {
    const webpageColumnIndex = await this.columnIndex('Webpage');
    const idColumnIndex = await this.columnIndex('ID');
    const rowCount = await this.rows().count();

    for (let index = 0; index < rowCount; index++) {
      const cells = this.rows().nth(index).locator('td');

      if ((await cells.nth(webpageColumnIndex).innerText()).trim() === webpage) {
        return (await cells.nth(idColumnIndex).innerText()).trim();
      }
    }

    throw new Error(`History contains no conversation for "${webpage}" under the filters applied on load`);
  }

  async openConversationDetails(
    conversationId: string,
    { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {},
  ): Promise<void> {
    const measurementsLoaded = this.page.waitForResponse(
      (response) => response.url().includes(CHAT_MEASUREMENTS_PATH) && response.request().method() === 'GET',
      { timeout },
    );

    await this.conversationRow(conversationId).getByRole('button', { name: 'View', exact: true }).click();

    await expect(
      this.analysisSection,
      `Conversation "${conversationId}" opened without its analysis section`,
    ).toBeVisible({
      timeout,
    });

    const response = await measurementsLoaded;

    expect(
      response.ok(),
      `The admin would not load the analysis of "${conversationId}" (${response.status()})`,
    ).toBeTruthy();
  }

  async closeConversation({ timeout = ACTION_TIMEOUT }: RouteReadyOptions = {}): Promise<void> {
    await this.buttonCloseDrawer.click();
    await expect(this.drawer, 'The conversation stayed open after it was closed').toBeHidden({ timeout });
  }

  async selectTheme(value: string): Promise<void> {
    await this.chooseAnalysisValue(THEME_INDEX, value);
  }

  async selectResponseQuality(value: string): Promise<void> {
    await this.chooseAnalysisValue(RESPONSE_QUALITY_INDEX, value);
  }

  async selectFollowUpAction(value: string): Promise<void> {
    await this.chooseAnalysisValue(FOLLOW_UP_ACTION_INDEX, value);
  }

  async assertThemeWasSaved(options: RouteReadyOptions = {}): Promise<void> {
    await this.toasts.assertNewIsShown(
      'Theme selection has been saved.',
      'The conversation raised no "Theme selection has been saved." notification',
      options,
    );
  }

  async assertResponseQualityWasSaved(options: RouteReadyOptions = {}): Promise<void> {
    await this.toasts.assertNewIsShown(
      'Response quality selection has been saved.',
      'The conversation raised no "Response quality selection has been saved." notification',
      options,
    );
  }

  async assertFollowUpActionWasSaved(options: RouteReadyOptions = {}): Promise<void> {
    await this.toasts.assertNewIsShown(
      'Follow-up action selection has been saved.',
      'The conversation raised no "Follow-up action selection has been saved." notification',
      options,
    );
  }

  async readAnalysisSelections(): Promise<ConversationAnalysis> {
    return {
      theme: await this.analysisSelectionText(THEME_INDEX),
      responseQuality: await this.analysisSelectionText(RESPONSE_QUALITY_INDEX),
      followUpAction: await this.analysisSelectionText(FOLLOW_UP_ACTION_INDEX),
    };
  }

  async assertAnalysisWasRecorded(label: string, value: string, author: string): Promise<void> {
    const recorded = this.metadataValue(label);

    await expect(recorded, `The conversation metadata holds no "${label}"`).toHaveText(value);
    await expect(
      recorded.locator('xpath=following-sibling::p[1]'),
      `"${label}" was recorded without saying when and by whom`,
    ).toContainText(author);
  }

  async readRowAnalysis(conversationId: string): Promise<ConversationAnalysis> {
    const cells = this.conversationRow(conversationId).locator('td');

    return {
      theme: (await cells.nth(await this.columnIndex('Theme')).innerText()).trim(),
      responseQuality: (await cells.nth(await this.columnIndex('Bürokratt Response Quality')).innerText()).trim(),
      followUpAction: (await cells.nth(await this.columnIndex('Follow-up Status')).innerText()).trim(),
    };
  }

  async clearAnalysisSelections({ theme, responseQuality, followUpAction }: ConversationAnalysis): Promise<void> {
    await this.clearAnalysisValue(THEME_INDEX, theme);
    await this.clearAnalysisValue(RESPONSE_QUALITY_INDEX, responseQuality);
    await this.clearAnalysisValue(FOLLOW_UP_ACTION_INDEX, followUpAction);
  }

  async openConversation(conversationId: string): Promise<void> {
    const shortConversationId = conversationId.slice(0, 8);
    const row = this.conversationRow(shortConversationId);

    await expect(async () => {
      await this.open();
      await expect(row, `The chat log never listed the conversation ${conversationId}`).toBeVisible({
        timeout: TABLE_SETTLE_TIMEOUT,
      });
    }).toPass({ timeout: CHAT_LOG_TIMEOUT });

    await this.openConversationDetails(shortConversationId);
    await expect(this.transcript, `The chat log never opened the transcript of ${conversationId}`).toBeVisible({
      timeout: ACTION_TIMEOUT,
    });
  }

  async expectCustomerMessagesAnonymized({ hidden, kept }: AnonymizedText): Promise<void> {
    await expect(async () => {
      const messages = (await this.customerMessages.allInnerTexts()).join('\n');

      expect(messages, 'The chat log holds no message the customer sent').not.toBe('');

      for (const value of hidden) {
        expect(messages, `The chat log recorded "${value}" the customer sent as it was typed`).not.toContain(value);
      }

      for (const value of kept) {
        expect(messages, `The message the customer sent lost "${value}"`).toContain(value);
      }
    }).toPass({ timeout: ACTION_TIMEOUT });
  }

  async expectBotMessage(text: string): Promise<void> {
    await expect(
      this.botMessages.filter({ hasText: text }).first(),
      `The chat log holds no message of the bot's reading "${text}"`,
    ).toBeVisible({ timeout: ACTION_TIMEOUT });
  }

  private conversationRow(conversationId: string): Locator {
    return this.endedConversationsTable.getRowByText(conversationId).first();
  }

  private rows(): Locator {
    return this.endedConversationsTable.getRows();
  }

  private async columnIndex(name: string): Promise<number> {
    const headers = await this.table.locator('thead th').allInnerTexts();
    const index = headers.findIndex((header) => header.split('\n')[0].trim() === name);

    expect(index, `The conversations table has no "${name}" column`).toBeGreaterThan(-1);

    return index;
  }

  private analysisSelect(index: number): Locator {
    return this.analysisSection.locator('.select').nth(index);
  }

  private async analysisSelectionText(index: number): Promise<string> {
    return (await this.analysisSelect(index).locator('.select__trigger-text').innerText()).trim();
  }

  private metadataValue(label: string): Locator {
    return this.metadataSection.locator(`p:has(strong:text-is("${label}")) + p.metadata-item__value`);
  }

  private async chooseAnalysisValue(
    index: number,
    value: string,
    { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {},
  ): Promise<void> {
    const select = this.analysisSelect(index);

    await select.locator('.select__trigger').click();

    const saved = this.page.waitForResponse(
      (response) => response.url().includes(CHAT_MEASUREMENTS_PATH) && response.request().method() === 'POST',
      { timeout },
    );

    await this.toasts.markShown();
    await select
      .locator('.select__options li')
      .filter({ has: this.page.getByText(value, { exact: true }) })
      .first()
      .click();

    const response = await saved;

    expect(response.ok(), `The admin rejected saving "${value}" (${response.status()})`).toBeTruthy();

    const options = select.locator('.select__options');

    if (await options.isVisible().catch(() => false)) {
      await select.locator('.select__trigger').click();
    }

    await expect(options, 'The list of values stayed open over the pickers under it').toHaveCount(0, { timeout });
  }

  private async clearAnalysisValue(index: number, value: string): Promise<void> {
    if ((await this.analysisSelectionText(index)) !== value) {
      return;
    }

    await this.chooseAnalysisValue(index, value);
  }
}
