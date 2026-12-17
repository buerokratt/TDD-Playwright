import { expect, Locator, Page } from '@playwright/test';

import { CopyToDomainModal, DomainTabs, isSwitchOn, setSwitch, Toasts, Tooltip } from '@page-objects/common';
import {
  ACTION_TIMEOUT,
  ANONYMIZER_APPROACHES,
  ANONYMIZER_CONFIG_PATH,
  ANONYMIZER_ENTITIES,
  ANONYMIZER_TRANSFER_PATH,
  ANONYMIZER_WORD_LISTS,
  AnonymizerApproach,
  AnonymizerEntity,
  AnonymizerWordList,
} from '@utils/constants';
import { AnonymizerDomainSnapshot, AnonymizerSettings } from '@utils/interfaces';
import { waitForAnonymizerReady } from '@utils/waits';

export class AnonymizerPage {
  private readonly page: Page;

  private readonly domainTabs: DomainTabs;
  private readonly copyToDomainButton: Locator;
  private readonly copyToDomainModal: CopyToDomainModal;

  private readonly approachLabel: Locator;
  private readonly approachDropdownTrigger: Locator;
  private readonly approachDropdownOptions: Locator;
  private readonly entitiesHeading: Locator;
  private readonly entitiesNote: Locator;
  private readonly entitiesCheckboxOptions: Locator;
  private readonly allowlistHeading: Locator;
  private readonly allowlistNote: Locator;
  private readonly denylistHeading: Locator;
  private readonly denylistNote: Locator;
  private readonly wordLists: Record<AnonymizerWordList, Locator>;
  private readonly wordListInputs: Record<AnonymizerWordList, Locator>;
  private readonly anonymizationBeforeLlmSwitch: Locator;
  private readonly recordAnonymouslySwitch: Locator;
  private readonly saveButton: Locator;

  private readonly testingNote: Locator;
  private readonly textInputLabel: Locator;
  private readonly textInput: Locator;
  private readonly anonymizeButton: Locator;
  private readonly clearButton: Locator;
  private readonly textOutputLabel: Locator;
  private readonly textOutput: Locator;

  private readonly tooltip: Tooltip;
  private readonly toasts: Toasts;

  constructor(page: Page) {
    this.page = page;

    this.domainTabs = new DomainTabs(this.page);
    this.copyToDomainButton = this.page.getByRole('button', { name: 'Copy to domain', exact: true });
    this.copyToDomainModal = new CopyToDomainModal(this.page, {
      button: this.copyToDomainButton,
      transferPath: ANONYMIZER_TRANSFER_PATH,
    });

    this.approachLabel = this.page.getByText('Anonymization approach', { exact: true });
    this.approachDropdownTrigger = this.page.getByRole('combobox').first();
    this.approachDropdownOptions = this.page.getByRole('option');
    this.entitiesHeading = this.page.getByRole('heading', { name: 'Entities to anonymize', exact: true });
    this.entitiesNote = this.page.getByText(
      'Select the types of entities you want to anonymize in the conversations with the user.',
      { exact: true },
    );
    this.entitiesCheckboxOptions = this.page.locator('input[type="checkbox"]');
    this.allowlistHeading = this.page.getByRole('heading', { name: 'Add words to the allowlist', exact: true });
    this.allowlistNote = this.page.getByText('Allowlist contains words that should not be anonymized', { exact: true });
    this.denylistHeading = this.page.getByRole('heading', { name: 'Add words to the denylist', exact: true });
    this.denylistNote = this.page.getByText('Denylist contains words that should be anonymized', { exact: true });
    this.wordLists = {
      allowlist: this.page.locator('main div.collapsible', { has: this.allowlistHeading }),
      denylist: this.page.locator('main div.collapsible', { has: this.denylistHeading }),
    };
    this.wordListInputs = {
      allowlist: this.wordLists.allowlist.locator('input.tag-input__input'),
      denylist: this.wordLists.denylist.locator('input.tag-input__input'),
    };
    this.anonymizationBeforeLlmSwitch = this.page
      .locator('main div.track:has(> div.icon-switch)')
      .filter({ hasText: 'Anonymization before LLM' })
      .getByRole('switch');
    this.recordAnonymouslySwitch = this.page
      .locator('main div.track:has(> div.icon-switch)')
      .filter({ hasText: 'Record conversations anonymously' })
      .getByRole('switch');
    this.saveButton = this.page.getByRole('button', { name: 'Save Settings', exact: true });

    this.testingNote = this.page.getByText(
      'To test your anonymizer configuration, enter the input text and press "Anonymize"',
      { exact: true },
    );
    this.textInputLabel = this.page.getByText('Input text', { exact: true });
    this.textInput = this.page.getByPlaceholder('Enter text to be anonymized');
    this.anonymizeButton = this.page.getByRole('button', { name: 'Anonymize', exact: true });
    this.clearButton = this.page.getByRole('button', { name: 'Clear', exact: true });
    this.textOutputLabel = this.page.getByText('Output text de-identified', { exact: true });
    this.textOutput = this.page.getByPlaceholder('Anonymized text will appear here');

    this.tooltip = new Tooltip(this.page);
    this.toasts = new Toasts(this.page);
  }

  async open(): Promise<void> {
    const waitForSettings = this.waitForSettings();

    await this.page.goto('chat/anonymizer');
    await this.waitForReady();
    await waitForSettings;
  }

  async verifyPageComplete(): Promise<void> {
    await this.domainTabs.verifyDisplayed();
    await expect(this.copyToDomainButton).toBeVisible();

    await expect(this.approachLabel).toBeVisible();
    await expect(this.approachDropdownTrigger).toBeVisible();
    await this.handleApproachDropdown();
    await expect(this.entitiesHeading).toBeVisible();
    await expect(this.entitiesNote).toBeVisible();
    await expect(this.entitiesCheckboxOptions).toHaveCount(ANONYMIZER_ENTITIES.length);
    for (const entity of ANONYMIZER_ENTITIES) await expect(this.entityOption(entity)).toBeVisible();
    await expect(this.allowlistHeading).toBeVisible();
    await expect(this.wordListInputs.allowlist).toBeVisible();
    await expect(this.allowlistNote).toBeVisible();
    await expect(this.denylistHeading).toBeVisible();
    await expect(this.wordListInputs.denylist).toBeVisible();
    await expect(this.denylistNote).toBeVisible();
    await expect(this.anonymizationBeforeLlmSwitch).toBeVisible();
    await expect(this.recordAnonymouslySwitch).toBeVisible();
    await this.tooltip.verifyDisplayed({
      target: this.recordAnonymouslySwitch,
      text: 'When enabled, all messages are anonymized before being saved. Users will see only anonymized messages during the conversation and in chat history. Original messages are not stored or retrievable.',
    });
    await expect(this.saveButton).toBeVisible();

    await expect(this.testingNote).toBeVisible();
    await expect(this.textInputLabel).toBeVisible();
    await expect(this.textInput).toBeVisible();
    await expect(this.anonymizeButton).toBeVisible();
    await expect(this.clearButton).toBeVisible();
    await expect(this.textOutputLabel).toBeVisible();
    await expect(this.textOutput).toBeVisible();
  }

  async selectDomain(domainName: string): Promise<void> {
    if (await this.domainTabs.isActive(domainName)) return;

    const waitForSettings = this.waitForSettings();
    await this.domainTabs.select(domainName);
    await waitForSettings;
  }

  async takeSnapshotOfSettings(domainNames?: string[]): Promise<AnonymizerDomainSnapshot[]> {
    const names = domainNames ?? (await this.domainTabs.getNames());

    const snapshots: AnonymizerDomainSnapshot[] = [];
    for (const domainName of names) {
      await this.selectDomain(domainName);
      snapshots.push({ domainName, settings: await this.readSettings() });
    }

    return snapshots;
  }

  async addWord(list: AnonymizerWordList, listedWord: string, key: 'Enter' | 'Tab' = 'Enter'): Promise<void> {
    const wordInput = this.wordListInputs[list];

    await wordInput.fill(listedWord);
    await wordInput.press(key);
  }

  async deleteWord(list: AnonymizerWordList, word: string): Promise<void> {
    await this.wordLists[list].getByRole('button', { name: `Remove ${word}`, exact: true }).click();
  }

  async verifyWordListInputHolds(list: AnonymizerWordList, word: string): Promise<void> {
    await expect(this.wordListInputs[list]).toHaveValue(word);
  }

  async verifyWordsListed(list: AnonymizerWordList, listedWords: string[]): Promise<void> {
    await expect(this.listedWordTags(list)).toHaveText(listedWords);
  }

  async readSettings(): Promise<AnonymizerSettings> {
    const approach = await this.storedApproach();
    const entities = await this.markedEntities();

    const [list1, list2] = ANONYMIZER_WORD_LISTS;
    const words1 = await this.listedWords(list1);
    const words2 = await this.listedWords(list2);

    const anonymizationBeforeLlm = await isSwitchOn(this.anonymizationBeforeLlmSwitch);
    const recordAnonymously = await isSwitchOn(this.recordAnonymouslySwitch);

    return {
      approach,
      entities,
      [list1]: words1,
      [list2]: words2,
      anonymizationBeforeLlm,
      recordAnonymously,
    };
  }

  async applySettings(settings: AnonymizerSettings): Promise<void> {
    await this.handleApproachDropdown(settings.approach);
    await this.setEntities(settings.entities);
    await this.setWords(ANONYMIZER_WORD_LISTS[0], settings[ANONYMIZER_WORD_LISTS[0]]);
    await this.setWords(ANONYMIZER_WORD_LISTS[1], settings[ANONYMIZER_WORD_LISTS[1]]);
    await setSwitch(this.anonymizationBeforeLlmSwitch, settings.anonymizationBeforeLlm);
    await setSwitch(this.recordAnonymouslySwitch, settings.recordAnonymously);
  }

  async markDisplayedToastsAndSave(): Promise<void> {
    await this.toasts.markDisplayed();
    await this.saveButton.click();
  }

  async verifySave(): Promise<void> {
    await this.markDisplayedToastsAndSave();
    await this.toasts.verifyNewDisplayed({
      text: 'Anonymizer settings saved successfully',
    });
  }

  async verifySettingsStored(settings: AnonymizerSettings): Promise<void> {
    await expect(async () => {
      expect(await this.readSettings()).toEqual(settings);
    }).toPass({ timeout: ACTION_TIMEOUT });
  }

  async verifyAnonymized(text: string): Promise<void> {
    if (await this.textInput.inputValue()) await this.clearButton.click();
    await this.textInput.fill(text);

    await this.toasts.markDisplayed();
    await this.anonymizeButton.click();
    await this.toasts.verifyNewDisplayed({
      text: 'Text anonymized successfully',
    });
  }

  async verifyOutput(text: string | RegExp): Promise<void> {
    await expect(this.textOutput).toHaveValue(text, { timeout: ACTION_TIMEOUT });
  }

  async verifyTestingInputCleared(): Promise<void> {
    await this.clearButton.click();
    await expect(this.textInput).toHaveValue('', { timeout: ACTION_TIMEOUT });
  }

  async verifyCopy(domain: string): Promise<void> {
    await this.toasts.markDisplayed();
    await this.copyToDomainModal.copyTo(domain);

    await this.toasts.verifyNewDisplayed({
      text: 'Anonymizer settings saved successfully',
    });
  }

  private async waitForSettings(): Promise<void> {
    expect(
      (
        await this.page.waitForResponse(
          (response) => response.url().includes(ANONYMIZER_CONFIG_PATH) && response.request().method() === 'GET',
          { timeout: ACTION_TIMEOUT },
        )
      ).ok(),
    ).toBeTruthy();
  }

  private async handleApproachDropdown(approach?: AnonymizerApproach): Promise<void> {
    if (approach && (await this.approachText().innerText()).trim() === approach) {
      return;
    }

    await this.approachDropdownTrigger.click();
    await expect(this.approachDropdownOptions).toHaveText([...ANONYMIZER_APPROACHES]);

    if (approach) {
      await this.approachDropdownOptions.filter({ hasText: new RegExp(`^${approach}$`) }).click();
      await expect(this.approachText()).toHaveText(approach);
      return;
    } else {
      await this.page.keyboard.press('Escape');
      await expect(this.approachDropdownOptions).toBeHidden();
      return;
    }
  }

  private async storedApproach(): Promise<AnonymizerApproach> {
    const currentApproach = (await this.approachText().innerText()).trim();

    const approach = ANONYMIZER_APPROACHES.find((approach) => approach === currentApproach);
    if (!approach) {
      throw new Error(`the anonymizer displayed an unknown approach: "${currentApproach}"`);
    }

    return approach;
  }

  private approachText(): Locator {
    return this.approachDropdownTrigger.locator('p');
  }

  private async setEntities(entities: readonly AnonymizerEntity[]): Promise<void> {
    await expect(async () => {
      for (const entity of ANONYMIZER_ENTITIES) {
        const option = this.entityOption(entity);
        const wanted = entities.includes(entity);

        if ((await option.isChecked()) !== wanted) {
          await option.setChecked(wanted);
        }
      }

      expect(await this.markedEntities()).toEqual(entities);
    }).toPass({ timeout: ACTION_TIMEOUT });
  }

  private entityOption(entity: AnonymizerEntity): Locator {
    return this.entitiesCheckboxOptions.and(this.page.locator(`[name="${entity}"]`));
  }

  private async markedEntities(): Promise<AnonymizerEntity[]> {
    const marked: AnonymizerEntity[] = [];
    for (const entity of ANONYMIZER_ENTITIES) {
      if (await this.entityOption(entity).isChecked()) marked.push(entity);
    }

    return marked;
  }

  private async setWords(list: AnonymizerWordList, words: string[]): Promise<void> {
    const tagsDeleteAllButton = this.wordLists[list].getByRole('button', { name: 'Clear all tags', exact: true });
    if (await tagsDeleteAllButton.count()) await tagsDeleteAllButton.click();

    for (const word of words) await this.addWord(list, word);
    await this.verifyWordsListed(list, words);
  }

  private listedWordTags(list: AnonymizerWordList): Locator {
    return this.wordLists[list].locator('.tag-input__tag-text');
  }

  private async listedWords(list: AnonymizerWordList): Promise<string[]> {
    return (await this.listedWordTags(list).allInnerTexts()).map((word) => word.trim());
  }

  private async waitForReady(): Promise<void> {
    await waitForAnonymizerReady(this.page);
  }
}
