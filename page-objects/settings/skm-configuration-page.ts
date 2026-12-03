import { Locator, Page, Response, expect } from '@playwright/test';

import { CopyToDomainModal } from '@page-objects/common';
import { ACTION_TIMEOUT, SKM_CONFIG_PATH, SKM_FIELDS, SKM_TRANSFER_PATH } from '@utils/constants';
import { URLS } from '@utils/env';
import { RouteReadyOptions, SkmFormSettings, SkmSavedCredentials, StoredSkmSettings } from '@utils/interfaces';
import { waitForSkmConfigurationReady } from '@utils/waits';

export class SkmConfigurationPage {
  private readonly page: Page;

  private readonly headingSkmConfiguration: Locator;
  private readonly textDescription: Locator;

  private readonly domainTabs: Locator;
  private readonly domainTabActive: Locator;
  private readonly buttonCopyToDomain: Locator;
  private readonly copyToDomain: CopyToDomainModal;

  private readonly noteClientIdSaved: Locator;
  private readonly noteClientSecretSaved: Locator;

  private readonly buttonSave: Locator;
  private readonly toastList: Locator;
  private readonly tooltip: Locator;

  constructor(page: Page) {
    this.page = page;

    this.headingSkmConfiguration = this.page.getByRole('heading', { name: 'SKM Configuration', exact: true });
    this.textDescription = this.page.getByText('Here it is possible to set SKM parameters.', { exact: true });

    this.domainTabs = this.page.locator('main .domain-tab-selector__tab');
    this.domainTabActive = this.page.locator('main .domain-tab-selector__tab--active');
    this.buttonCopyToDomain = this.page.getByRole('button', { name: 'Copy to domain', exact: true });
    this.copyToDomain = new CopyToDomainModal(this.page, {
      button: this.buttonCopyToDomain,
      transferPath: SKM_TRANSFER_PATH,
    });

    this.noteClientIdSaved = this.page.getByText(
      'A client ID is already saved for this domain. Leave blank to keep it unchanged.',
      { exact: true },
    );
    this.noteClientSecretSaved = this.page.getByText(
      'A secret is already saved for this domain. Leave blank to keep it unchanged.',
      { exact: true },
    );

    this.buttonSave = this.page.getByRole('button', { name: 'Save', exact: true });
    this.toastList = this.page.locator('ol.toast__list');
    this.tooltip = this.page.getByRole('tooltip');
  }

  async waitForReady(options: RouteReadyOptions = {}): Promise<void> {
    await waitForSkmConfigurationReady(this.page, options);
  }

  async open(): Promise<void> {
    const settingsLoaded = this.settingsLoaded();

    await this.page.goto(URLS.admin + 'chat/skm-configuration');
    await this.waitForReady();
    await settingsLoaded;
  }

  async assertPageHeadingAndDescriptionAreShown(): Promise<void> {
    await expect(this.headingSkmConfiguration, 'SKM configuration never rendered its heading').toBeVisible();
    await expect(this.textDescription, 'SKM configuration never rendered its description').toBeVisible();
  }

  async assertDomainTabsAreShown(): Promise<void> {
    await expect(this.domainTabs.first(), 'The page rendered no domain tab').toBeVisible();
    await expect(this.domainTabActive, 'The domain tabs left no domain selected').toHaveCount(1);
  }

  async domainTabCount({ timeout = ACTION_TIMEOUT }: RouteReadyOptions = {}): Promise<number> {
    await expect(this.domainTabs.first(), 'The page rendered no domain tab').toBeVisible({ timeout });

    return this.domainTabs.count();
  }

  async domainTabName(index: number): Promise<string> {
    return (await this.domainTabs.nth(index).innerText()).trim();
  }

  async domainTabIndex(domainName: string): Promise<number> {
    const index = (await this.domainTabs.allInnerTexts()).map((name) => name.trim()).indexOf(domainName);

    expect(index, `The page rendered no domain tab named "${domainName}"`).toBeGreaterThan(-1);

    return index;
  }

  async selectDomainTab(index = 0, { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {}): Promise<void> {
    const tab = this.domainTabs.nth(index);

    await expect(tab, `The page rendered no domain tab at position ${index}`).toBeVisible({ timeout });

    const settingsLoaded = this.settingsLoaded({ timeout });

    await tab.click();
    await expect(tab, 'The domain that was picked did not become the selected one').toHaveClass(
      /domain-tab-selector__tab--active/,
      { timeout },
    );

    await this.waitForSettingsShown(await settingsLoaded, { timeout });
  }

  async domainIndexWithoutCredentials(): Promise<number> {
    const domains = await this.domainTabCount();

    for (let index = 0; index < domains; index++) {
      await this.selectDomainTab(index);

      const { clientId, clientSecret } = await this.savedCredentials();

      if (!clientId && !clientSecret) {
        return index;
      }
    }

    return -1;
  }

  async savedCredentials(): Promise<SkmSavedCredentials> {
    return {
      clientId: await this.noteClientIdSaved.isVisible(),
      clientSecret: await this.noteClientSecretSaved.isVisible(),
    };
  }

  async copySettingsTo(domainName: string): Promise<void> {
    await this.copyToDomain.copyTo(domainName);
  }

  async assertSaveWasConfirmed({ timeout = ACTION_TIMEOUT }: RouteReadyOptions = {}): Promise<void> {
    await expect(this.toastList, 'Saving the SKM settings raised no notification').toContainText(
      'Updated Successfully',
      { timeout },
    );
  }

  async assertControlsAreShown(): Promise<void> {
    await this.copyToDomain.assertIsOffered();
    await expect(this.buttonSave, 'The page offers no way to save the SKM settings').toBeVisible();
  }

  async readSettings(): Promise<SkmFormSettings> {
    return {
      agentName: await this.field('Agent name').inputValue(),
      agentType: await this.field('Agent type').inputValue(),
      maxOutputTokens: await this.field('Maximum output tokens').inputValue(),
      includeEndUserUrl: await this.isSwitchOn(this.field('Include current end-user URL as context in each request')),
    };
  }

  async applySettings(settings: SkmFormSettings): Promise<void> {
    await this.field('Agent name').fill(settings.agentName);
    await this.field('Agent type').fill(settings.agentType);
    await this.field('Maximum output tokens').fill(settings.maxOutputTokens);
    await this.setSwitch(
      this.field('Include current end-user URL as context in each request'),
      settings.includeEndUserUrl,
    );
  }

  async saveSettings(): Promise<void> {
    await this.buttonSave.click();
  }

  async assertSettingsStored(
    expected: SkmFormSettings,
    { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {},
  ): Promise<void> {
    await expect(async () => {
      expect(await this.readSettings(), 'The form shows settings other than the expected ones').toEqual(expected);
    }).toPass({ timeout });
  }

  async assertFieldsAreShown(): Promise<void> {
    for (const label of SKM_FIELDS) {
      await expect(this.field(label), `The settings show no "${label}" field`).toBeVisible();
      await this.assertTooltipIsOffered(label);
    }
  }

  async assertMaxOutputTokensAreNumeric(): Promise<void> {
    await expect(
      this.field('Maximum output tokens'),
      'The "Maximum output tokens" field takes more than numbers',
    ).toHaveAttribute('type', 'number');
  }

  async assertCredentialsAreMasked(): Promise<void> {
    await this.assertCredentialIsMasked(
      this.field('Client ID'),
      '•••••••• (client ID is set)',
      this.noteClientIdSaved,
      'client ID',
    );
    await this.assertCredentialIsMasked(
      this.field('Client secret'),
      '•••••••• (secret is set)',
      this.noteClientSecretSaved,
      'client secret',
    );
  }

  private async setSwitch(toggle: Locator, on: boolean): Promise<void> {
    await expect(async () => {
      if ((await this.isSwitchOn(toggle)) !== on) {
        await toggle.click();
      }

      expect(await this.isSwitchOn(toggle), 'The toggle kept the state it was clicked out of').toBe(on);
    }).toPass({ timeout: ACTION_TIMEOUT });
  }

  private async assertCredentialIsMasked(
    input: Locator,
    savedPlaceholder: string,
    savedNote: Locator,
    describedAs: string,
  ): Promise<void> {
    await expect(input, `The ${describedAs} field shows what is typed into it`).toHaveAttribute('type', 'password');
    await expect(input, `The ${describedAs} field holds a value`).toHaveValue('');

    const placeholder = (await input.getAttribute('placeholder')) ?? '';

    expect(['', savedPlaceholder], `The ${describedAs} field shows the placeholder "${placeholder}"`).toContain(
      placeholder,
    );

    if (placeholder) {
      await expect(savedNote, `A ${describedAs} is saved, yet the field does not say so`).toBeVisible();
      return;
    }

    await expect(savedNote, `No ${describedAs} is saved, yet the field says one is`).toBeHidden();
  }

  private async assertTooltipIsOffered(label: string): Promise<void> {
    await this.fieldRow(label).locator(':scope > span[data-state]').hover();
    await expect(this.tooltip, `The "${label}" field carries no tooltip`).toBeVisible();

    await this.page.keyboard.press('Escape');
    await expect(this.tooltip, `The tooltip of the "${label}" field never closed`).toBeHidden();
  }

  private async isSwitchOn(toggle: Locator): Promise<boolean> {
    return (await toggle.getAttribute('aria-checked')) === 'true';
  }

  private async settingsLoaded({ timeout = ACTION_TIMEOUT }: RouteReadyOptions = {}): Promise<Response> {
    const response = await this.page.waitForResponse(
      (response) => response.url().includes(SKM_CONFIG_PATH) && response.request().method() === 'GET',
      { timeout },
    );

    expect(response.ok(), `The SKM configuration settings never loaded (${response.status()})`).toBeTruthy();

    return response;
  }

  private async waitForSettingsShown(
    response: Response,
    { timeout = ACTION_TIMEOUT }: RouteReadyOptions = {},
  ): Promise<void> {
    const { response: stored }: { response: StoredSkmSettings } = await response.json();
    const expected: SkmFormSettings = {
      agentName: stored.azureAgentName,
      agentType: stored.azureAgentType,
      maxOutputTokens: stored.azureAgenticMaxOutputTokens,
      includeEndUserUrl: stored.azureAgenticUseStructuredInputs === 'true',
    };

    await this.assertSettingsStored(expected, { timeout });
    await expect(this.noteClientIdSaved, 'The form never showed whether a client ID is saved').toBeVisible({
      visible: stored.azureClientIdIsSet === 'true',
      timeout,
    });
    await expect(this.noteClientSecretSaved, 'The form never showed whether a secret is saved').toBeVisible({
      visible: stored.azureClientSecretIsSet === 'true',
      timeout,
    });
  }

  private field(label: string): Locator {
    return this.page.getByLabel(label, { exact: true }).and(this.page.locator(':not([role="listbox"])'));
  }

  private fieldRow(label: string): Locator {
    return this.page.locator('main div.track:has(> span[data-state])').filter({ has: this.field(label) });
  }
}
