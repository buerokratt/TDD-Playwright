import { Locator, Page, Response, expect } from '@playwright/test';

import {
  CopyToDomainModal,
  DomainTabs,
  Toasts,
  assertTooltipIsOffered,
  isSwitchOn,
  setSwitch,
} from '@page-objects/common';
import {
  ACTION_TIMEOUT,
  ANONYMIZER_APPROACHES,
  AnonymizerApproach,
  AnonymizerEntity,
  ANONYMIZER_CONFIG_PATH,
  ANONYMIZER_ENTITIES,
  ANONYMIZER_TRANSFER_PATH,
} from '@utils/constants';
import { URLS } from '@utils/env';
import { AnonymizerDomainSnapshot, AnonymizerSettings, RouteReadyOptions } from '@utils/interfaces';
import { waitForAnonymizerReady } from '@utils/waits';

const SELECT_PLACEHOLDER = '- Select option -';

type AnonymizerWordList = keyof Pick<AnonymizerSettings, 'allowlist' | 'denylist'>;

export class AnonymizerPage {
  private readonly page: Page;

  private readonly headingAnonymizerSettings: Locator;
  private readonly headingAnonymizerTesting: Locator;
  private readonly sectionHeadingEntities: Locator;
  private readonly sectionHeadingAllowlist: Locator;
  private readonly sectionHeadingDenylist: Locator;
  private readonly noteEntities: Locator;
  private readonly noteAllowlist: Locator;
  private readonly noteDenylist: Locator;
  private readonly noteTesting: Locator;

  private readonly domainTabs: DomainTabs;
  private readonly buttonCopyToDomain: Locator;
  private readonly copyToDomain: CopyToDomainModal;

  private readonly triggerApproachSelector: Locator;
  private readonly optionsApproachSelector: Locator;

  private readonly sectionEntities: Locator;
  private readonly sectionAllowlist: Locator;
  private readonly sectionDenylist: Locator;
  private readonly sectionsWordList: Record<AnonymizerWordList, Locator>;
  private readonly optionsEntities: Locator;

  private readonly switchAnonymizationBeforeLlm: Locator;
  private readonly switchRecordAnonymously: Locator;

  private readonly buttonSaveSettings: Locator;
  private readonly toasts: Toasts;

  private readonly textareaInputText: Locator;
  private readonly textareaOutputText: Locator;
  private readonly buttonClear: Locator;
  private readonly buttonAnonymize: Locator;

  constructor(page: Page) {
    this.page = page;

    const heading = (name: string): Locator => this.page.getByRole('heading', { name, exact: true });
    const section = (name: string): Locator => this.page.locator('main div.collapsible').filter({ has: heading(name) });
    this.headingAnonymizerSettings = heading('Anonymizer Settings');
    this.headingAnonymizerTesting = heading('Anonymizer Testing');
    this.sectionHeadingEntities = heading('Entities to anonymize');
    this.sectionHeadingAllowlist = heading('Add words to the allowlist');
    this.sectionHeadingDenylist = heading('Add words to the denylist');
    this.noteEntities = this.page.getByText(
      'Select the types of entities you want to anonymize in the conversations with the user.',
      { exact: true },
    );
    this.noteAllowlist = this.page.getByText('Allowlist contains words that should not be anonymized', { exact: true });
    this.noteDenylist = this.page.getByText('Denylist contains words that should be anonymized', { exact: true });
    this.noteTesting = this.page.getByText(
      'To test your anonymizer configuration, enter the input text and press "Anonymize"',
      { exact: true },
    );

    this.domainTabs = new DomainTabs(this.page);
    this.buttonCopyToDomain = this.page.getByRole('button', { name: 'Copy to domain', exact: true });
    this.copyToDomain = new CopyToDomainModal(this.page, {
      button: this.buttonCopyToDomain,
      transferPath: ANONYMIZER_TRANSFER_PATH,
    });

    this.triggerApproachSelector = this.page.getByRole('combobox').first();
    this.optionsApproachSelector = this.page.getByRole('option');

    this.sectionEntities = section('Entities to anonymize');
    this.sectionAllowlist = section('Add words to the allowlist');
    this.sectionDenylist = section('Add words to the denylist');
    this.sectionsWordList = { allowlist: this.sectionAllowlist, denylist: this.sectionDenylist };
    this.optionsEntities = this.sectionEntities.locator('input[type="checkbox"]');

    this.switchAnonymizationBeforeLlm = this.switchRow('Anonymization before LLM').getByRole('switch');
    this.switchRecordAnonymously = this.switchRow('Record conversations anonymously').getByRole('switch');

    this.buttonSaveSettings = this.page.getByRole('button', { name: 'Save Settings', exact: true });
    this.toasts = new Toasts(this.page);

    this.textareaInputText = this.page.getByPlaceholder('Enter text to be anonymized');
    this.textareaOutputText = this.page.getByPlaceholder('Anonymized text will appear here');
    this.buttonClear = this.page.getByRole('button', { name: 'Clear', exact: true });
    this.buttonAnonymize = this.page.getByRole('button', { name: 'Anonymize', exact: true });
  }

  async waitForReady(options: RouteReadyOptions = {}): Promise<void> {
    await waitForAnonymizerReady(this.page, options);
  }

  async open(): Promise<void> {
    const settingsLoaded = this.settingsLoaded();

    await this.page.goto(URLS.admin + 'chat/anonymizer');
    await this.waitForReady();
    await settingsLoaded;
    await this.waitForSettingsRendered();
  }

  async assertSettingsCardIsShown(): Promise<void> {
    await expect(this.headingAnonymizerSettings, 'The anonymizer never rendered its settings heading').toBeVisible();
    await this.copyToDomain.assertIsOffered();
    await expect(this.buttonSaveSettings, 'The page offers no way to save the anonymizer settings').toBeVisible();
  }

  async assertDomainTabsAreShown(): Promise<void> {
    await this.domainTabs.assertAreShown();
  }

  async assertApproachOptionsAreOffered(): Promise<void> {
    await expect(this.triggerApproachSelector, 'The settings hold no anonymization approach dropdown').toBeVisible();

    await this.openApproachList();
    await expect(
      this.optionsApproachSelector,
      'The anonymization approach dropdown offers a different set of options',
    ).toHaveText([...ANONYMIZER_APPROACHES]);

    await this.closeApproachListWithEscape();
  }

  private async selectApproach(approach: AnonymizerApproach): Promise<void> {
    if ((await this.approachText().innerText()).trim() === approach) {
      return;
    }

    await this.openApproachList();
    await this.optionsApproachSelector.filter({ hasText: new RegExp(`^${approach}$`) }).click();
    await expect(this.approachText(), 'The approach dropdown kept the option it was clicked out of').toHaveText(
      approach,
    );
  }

  async assertEntitiesAreOffered(): Promise<void> {
    await expect(this.sectionHeadingEntities, 'The settings hold no entities section').toBeVisible();
    await expect(this.noteEntities, 'The entities section explains nothing about what it selects').toBeVisible();
    await expect(this.optionsEntities, 'The entities section lists a different number of entities').toHaveCount(
      ANONYMIZER_ENTITIES.length,
    );

    for (const entity of ANONYMIZER_ENTITIES) {
      await expect(this.entityOption(entity), `The entities section offers no "${entity}" checkbox`).toBeVisible();
    }
  }

  async assertWordListsAreOffered(): Promise<void> {
    await expect(this.sectionHeadingAllowlist, 'The settings hold no allowlist section').toBeVisible();
    await expect(this.noteAllowlist, 'The allowlist section explains nothing about the words it holds').toBeVisible();
    await expect(this.wordInput(this.sectionAllowlist), 'The allowlist section takes no word').toBeVisible();

    await expect(this.sectionHeadingDenylist, 'The settings hold no denylist section').toBeVisible();
    await expect(this.noteDenylist, 'The denylist section explains nothing about the words it holds').toBeVisible();
    await expect(this.wordInput(this.sectionDenylist), 'The denylist section takes no word').toBeVisible();
  }

  async assertTogglesAreShown(): Promise<void> {
    await expect(
      this.switchAnonymizationBeforeLlm,
      'The settings offer no toggle for anonymization before the LLM',
    ).toBeVisible();
    await expect(
      this.switchRecordAnonymously,
      'The settings offer no toggle for recording conversations anonymously',
    ).toBeVisible();

    await this.assertTooltipIsOfferedFor(
      'Record conversations anonymously',
      '"Record conversations anonymously" toggle',
    );
  }

  async assertTestingCardIsShown(): Promise<void> {
    await expect(this.headingAnonymizerTesting, 'The page holds no anonymizer testing card').toBeVisible();
    await expect(this.noteTesting, 'The testing card explains nothing about how to use it').toBeVisible();
    await expect(this.textareaInputText, 'The testing card takes no text to anonymize').toBeVisible();
    await expect(this.buttonClear, 'The testing card offers no way to clear the text entered').toBeVisible();
    await expect(this.buttonAnonymize, 'The testing card offers no way to anonymize the text entered').toBeVisible();
    await expect(this.textareaOutputText, 'The testing card shows no anonymized text back').toBeVisible();
  }

  async anonymize(text: string): Promise<void> {
    if (await this.textareaInputText.inputValue()) {
      await this.clearTestingInput();
      await this.assertTestingInputIsCleared();
    }

    await this.textareaInputText.fill(text);
    await expect(this.textareaInputText, 'The testing card kept text other than the one entered').toHaveValue(text);
    await this.toasts.markShown();
    await this.buttonAnonymize.click();
  }

  async assertOutputIs(expected: string | RegExp): Promise<void> {
    await expect(this.textareaOutputText, 'The testing card showed a different anonymized text').toHaveValue(expected, {
      timeout: ACTION_TIMEOUT,
    });
  }

  async assertAnonymizationWasConfirmed({ timeout = ACTION_TIMEOUT }: RouteReadyOptions = {}): Promise<void> {
    await this.toasts.assertNewIsShown(
      'Text anonymized successfully',
      'Anonymizing the text raised no new notification',
      { timeout },
    );
  }

  async clearTestingInput(): Promise<void> {
    await this.buttonClear.click();
  }

  async assertTestingInputIsCleared(): Promise<void> {
    await expect(this.textareaInputText, 'The "Clear" button left the text entered in place').toHaveValue('', {
      timeout: ACTION_TIMEOUT,
    });
  }

  async selectFirstDomain(): Promise<string> {
    const [domain] = await this.domainNames();

    await this.selectDomain(domain);

    return domain;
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
    await settingsLoaded;
    await this.waitForSettingsRendered();
  }

  async copySettingsTo(domain: string): Promise<void> {
    await this.toasts.markShown();
    await this.copyToDomain.copyTo(domain);
  }

  async enterWord(list: AnonymizerWordList, word: string): Promise<void> {
    const input = this.wordInput(this.wordListSection(list));

    await input.fill(word);
    await input.press('Enter');
  }

  async removeWord(list: AnonymizerWordList, word: string): Promise<void> {
    await this.wordListSection(list)
      .getByRole('button', { name: `Remove ${word}`, exact: true })
      .click();
  }

  async typeWordWithoutEnter(list: AnonymizerWordList, word: string): Promise<void> {
    const input = this.wordInput(this.wordListSection(list));

    await input.fill(word);
    await input.press('Tab');
  }

  async assertWordsListed(list: AnonymizerWordList, words: string[]): Promise<void> {
    await expect(this.wordTags(this.wordListSection(list)), `The ${list} holds words other than expected`).toHaveText(
      words,
    );
  }

  async assertWordInputHolds(list: AnonymizerWordList, text: string): Promise<void> {
    await expect(this.wordInput(this.wordListSection(list)), `The ${list} input does not hold "${text}"`).toHaveValue(
      text,
    );
  }

  async readSettings(): Promise<AnonymizerSettings> {
    return {
      approach: await this.selectedApproach(),
      entities: await this.checkedEntities(),
      allowlist: await this.listedWords(this.sectionAllowlist),
      denylist: await this.listedWords(this.sectionDenylist),
      anonymizationBeforeLlm: await isSwitchOn(this.switchAnonymizationBeforeLlm),
      recordAnonymously: await isSwitchOn(this.switchRecordAnonymously),
    };
  }

  async applySettings(settings: AnonymizerSettings): Promise<void> {
    await this.selectApproach(settings.approach);
    await this.setEntities(settings.entities);
    await this.setWords('allowlist', settings.allowlist);
    await this.setWords('denylist', settings.denylist);
    await setSwitch(this.switchAnonymizationBeforeLlm, settings.anonymizationBeforeLlm);
    await setSwitch(this.switchRecordAnonymously, settings.recordAnonymously);
  }

  async saveSettings(): Promise<void> {
    await this.toasts.markShown();
    await this.buttonSaveSettings.click();
  }

  async assertSaveWasConfirmed({ timeout = ACTION_TIMEOUT }: RouteReadyOptions = {}): Promise<void> {
    await this.toasts.assertNewIsShown(
      'Anonymizer settings saved successfully',
      'Saving the anonymizer settings raised no new notification',
      { timeout },
    );
  }

  async assertSettingsStored(expected: AnonymizerSettings): Promise<void> {
    await expect(async () => {
      expect(await this.readSettings(), 'The page came back holding settings other than the ones saved').toEqual(
        expected,
      );
    }).toPass({ timeout: ACTION_TIMEOUT });
  }

  async snapshotSettings(domains: string[]): Promise<AnonymizerDomainSnapshot[]> {
    const snapshots: AnonymizerDomainSnapshot[] = [];

    for (const domainName of domains) {
      await this.selectDomain(domainName);
      snapshots.push({ domainName, settings: await this.readSettings() });
    }

    return snapshots;
  }

  private async openApproachList(): Promise<void> {
    await this.triggerApproachSelector.click();
    await expect(this.optionsApproachSelector.first(), 'The approach dropdown never opened its list').toBeVisible();
  }

  private async closeApproachListWithEscape(): Promise<void> {
    await this.page.keyboard.press('Escape');
  }

  private async waitForSettingsRendered(): Promise<void> {
    await expect(this.approachText(), 'The anonymizer never filled its settings in').not.toHaveText(
      SELECT_PLACEHOLDER,
      {
        timeout: ACTION_TIMEOUT,
      },
    );
  }

  private async settingsLoaded({ timeout = ACTION_TIMEOUT }: RouteReadyOptions = {}): Promise<Response> {
    const response = await this.page.waitForResponse(
      (response) => response.url().includes(ANONYMIZER_CONFIG_PATH) && response.request().method() === 'GET',
      { timeout },
    );

    expect(response.ok(), `The anonymizer settings never loaded (${response.status()})`).toBeTruthy();

    return response;
  }

  private approachText(): Locator {
    return this.triggerApproachSelector.locator('p');
  }

  private async selectedApproach(): Promise<AnonymizerApproach> {
    const shown = (await this.approachText().innerText()).trim();
    const approach = ANONYMIZER_APPROACHES.find((candidate) => candidate === shown);

    if (!approach) {
      throw new Error(`The anonymizer displayed an unknown approach: "${shown}"`);
    }

    return approach;
  }

  private entityOption(entity: AnonymizerEntity): Locator {
    return this.sectionEntities.locator(`input[type="checkbox"][name="${entity}"]`);
  }

  private wordListSection(list: AnonymizerWordList): Locator {
    return this.sectionsWordList[list];
  }

  private wordInput(section: Locator): Locator {
    return section.locator('input.tag-input__input');
  }

  private wordTags(section: Locator): Locator {
    return section.locator('.tag-input__tag-text');
  }

  private async checkedEntities(): Promise<AnonymizerEntity[]> {
    const checked: AnonymizerEntity[] = [];

    for (const entity of ANONYMIZER_ENTITIES) {
      if (await this.entityOption(entity).isChecked()) {
        checked.push(entity);
      }
    }

    return checked;
  }

  private async listedWords(section: Locator): Promise<string[]> {
    return (await this.wordTags(section).allInnerTexts()).map((word) => word.trim());
  }

  private async setEntities(entities: readonly AnonymizerEntity[]): Promise<void> {
    await expect(async () => {
      for (const entity of ANONYMIZER_ENTITIES) {
        const checkbox = this.entityOption(entity);
        const wanted = entities.includes(entity);

        if ((await checkbox.isChecked()) !== wanted) {
          await checkbox.setChecked(wanted);
        }
      }

      expect(await this.checkedEntities(), 'The entities section kept a selection other than the one made').toEqual(
        entities,
      );
    }).toPass({ timeout: ACTION_TIMEOUT });
  }

  private async setWords(list: AnonymizerWordList, words: string[]): Promise<void> {
    const section = this.wordListSection(list);
    const clearAll = section.locator('button.tag-input__clear-all');

    if (await clearAll.count()) {
      await clearAll.click();
    }

    for (const word of words) {
      await this.enterWord(list, word);
    }

    await expect(this.wordTags(section), 'The word list kept words other than the ones entered').toHaveText(words);
  }

  private switchRow(label: string): Locator {
    return this.page.locator('main div.track:has(> div.icon-switch)').filter({ hasText: label });
  }

  private async assertTooltipIsOfferedFor(label: string, describedAs: string): Promise<void> {
    await assertTooltipIsOffered(
      this.page,
      this.switchRow(label).locator('span[data-state="closed"]').first(),
      describedAs,
    );
  }
}
