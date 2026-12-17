import { expect, test } from '@setup/test-setup';
import { ANONYMIZER_APPROACHES, ANONYMIZER_WORD_LISTS, AnonymizerApproach } from '@utils/constants';
import { anonymizerCleanup } from '@utils/helpers';
import { AnonymizerDomainSnapshot, AnonymizerSettings } from '@utils/interfaces';
import { followingApproach, newEmail, newWord, toggledEntities } from '@utils/test-data';

let initialSettings: AnonymizerDomainSnapshot[];

test.beforeEach(async ({ anonymizerPage }) => {
  await anonymizerPage.open();

  initialSettings = await anonymizerPage.takeSnapshotOfSettings();
  const domainName = initialSettings[0].domainName;
  await anonymizerPage.selectDomain(domainName);
});

test.afterEach(async ({ anonymizerPage }) => {
  await anonymizerCleanup(anonymizerPage, initialSettings);
});

test.describe('ANONYMIZER', { tag: ['@ADMINISTRATION', '@FUNCTIONAL'] }, () => {
  test(
    'the added word is listed, and the upper-case form is listed too',
    { annotation: { type: 'KIWI TEST CASE', description: 'https://monitooring.test.buerokratt.ee/case/211' } },
    async ({ anonymizerPage }) => {
      const settings = initialSettings[0].settings;

      const [list1, list2] = ANONYMIZER_WORD_LISTS;
      const word1 = newWord('1');
      const word2 = newWord('2');

      await test.step('the added word is listed', async () => {
        await anonymizerPage.addWord(list1, word1);
        await anonymizerPage.addWord(list2, word2);
        await anonymizerPage.verifyWordsListed(list1, [...settings[list1], word1]);
        await anonymizerPage.verifyWordsListed(list2, [...settings[list2], word2]);
      });

      await test.step('the upper-case form of the added word is listed', async () => {
        await anonymizerPage.addWord(list1, word1.toUpperCase());
        await anonymizerPage.addWord(list2, word2.toUpperCase());
        await anonymizerPage.verifyWordsListed(list1, [...settings[list1], word1, word1.toUpperCase()]);
        await anonymizerPage.verifyWordsListed(list2, [...settings[list2], word2, word2.toUpperCase()]);
      });
    },
  );

  test(
    'the empty word and the word of spaces are not listed, and the same word is not listed again',
    { annotation: { type: 'KIWI TEST CASE', description: 'https://monitooring.test.buerokratt.ee/case/212' } },
    async ({ anonymizerPage }) => {
      const settings = initialSettings[0].settings;

      const [list1, list2] = ANONYMIZER_WORD_LISTS;
      const word1 = newWord('1');
      const word2 = newWord('2');

      await test.step('the empty word is not listed', async () => {
        await anonymizerPage.addWord(list1, '');
        await anonymizerPage.addWord(list2, '');
        await anonymizerPage.verifyWordsListed(list1, settings[list1]);
        await anonymizerPage.verifyWordsListed(list2, settings[list2]);
      });

      await test.step('the word of spaces is not listed', async () => {
        await anonymizerPage.addWord(list1, '  ');
        await anonymizerPage.addWord(list2, '  ');
        await anonymizerPage.verifyWordsListed(list1, settings[list1]);
        await anonymizerPage.verifyWordsListed(list2, settings[list2]);
      });

      await test.step('the same word is not listed', async () => {
        await anonymizerPage.addWord(list1, word1);
        await anonymizerPage.addWord(list1, word1);
        await anonymizerPage.addWord(list2, word2);
        await anonymizerPage.addWord(list2, word2);
        await anonymizerPage.verifyWordsListed(list1, [...settings[list1], word1]);
        await anonymizerPage.verifyWordsListed(list2, [...settings[list2], word2]);
      });
    },
  );

  test(
    'the added word is listed, and the deleted word is not listed',
    { annotation: { type: 'KIWI TEST CASE', description: 'https://monitooring.test.buerokratt.ee/case/213' } },
    async ({ anonymizerPage }) => {
      const settings = initialSettings[0].settings;

      const [list1, list2] = ANONYMIZER_WORD_LISTS;
      const word1 = newWord('1');
      const word2 = newWord('2');

      await test.step('the added word is listed', async () => {
        await anonymizerPage.addWord(list1, word1);
        await anonymizerPage.addWord(list2, word2);
        await anonymizerPage.verifyWordsListed(list1, [...settings[list1], word1]);
        await anonymizerPage.verifyWordsListed(list2, [...settings[list2], word2]);
      });

      await test.step('the deleted word is not listed', async () => {
        await anonymizerPage.deleteWord(list1, word1);
        await anonymizerPage.deleteWord(list2, word2);
        await anonymizerPage.verifyWordsListed(list1, settings[list1]);
        await anonymizerPage.verifyWordsListed(list2, settings[list2]);
      });
    },
  );

  test(
    'the edited settings are stored with new approach, entities, words, and toggles',
    { annotation: { type: 'KIWI TEST CASE', description: 'https://monitooring.test.buerokratt.ee/case/172' } },
    async ({ anonymizerPage }) => {
      const settings = initialSettings[0].settings;
      const updatedSettings: AnonymizerSettings = {
        approach: followingApproach(settings.approach),
        entities: toggledEntities(settings.entities),
        [ANONYMIZER_WORD_LISTS[0]]: [newWord('1')],
        [ANONYMIZER_WORD_LISTS[1]]: [newWord('2')],
        anonymizationBeforeLlm: !settings.anonymizationBeforeLlm,
        recordAnonymously: !settings.recordAnonymously,
      };

      await test.step('the settings are updated with new approach, entities, words, and toggles', async () => {
        await anonymizerPage.applySettings(updatedSettings);
      });

      await test.step('the updated settings are successfully saved', async () => {
        await anonymizerPage.verifySave();
      });

      await test.step('the page shows the updated settings', async () => {
        await anonymizerPage.open();
        await anonymizerPage.selectDomain(initialSettings[0].domainName);
        await anonymizerPage.verifySettingsStored(updatedSettings);
      });
    },
  );

  test(
    'the settings saved without a change are stored unchanged',
    { annotation: { type: 'KIWI TEST CASE', description: 'https://monitooring.test.buerokratt.ee/case/172' } },
    async ({ anonymizerPage }) => {
      const settings = initialSettings[0].settings;

      await test.step('the unchanged settings are successfully saved', async () => {
        await anonymizerPage.verifySave();
      });

      await test.step('the page shows the initial settings', async () => {
        await anonymizerPage.open();
        await anonymizerPage.selectDomain(initialSettings[0].domainName);
        await anonymizerPage.verifySettingsStored(settings);
      });
    },
  );

  test(
    'the settings saved for domain one are stored on domain one, and the settings saved for domain two are stored on domain two',
    { annotation: { type: 'KIWI TEST CASE', description: 'https://monitooring.test.buerokratt.ee/case/172' } },
    async ({ anonymizerPage }) => {
      expect(initialSettings.length, 'second domain is required to test this').toBeGreaterThan(1);

      const [domain1, domain2] = initialSettings;
      const settings1: AnonymizerSettings = { ...domain1.settings, allowlist: [newWord('1')] };
      const settings2: AnonymizerSettings = { ...domain2.settings, allowlist: [newWord('2')] };

      await test.step('the settings for domain one are updated with a new word', async () => {
        await anonymizerPage.selectDomain(domain1.domainName);
        await anonymizerPage.applySettings(settings1);
      });

      await test.step('the updated settings for domain one are successfully saved', async () => {
        await anonymizerPage.verifySave();
      });

      await test.step('the settings for domain two are updated with a new word', async () => {
        await anonymizerPage.selectDomain(domain2.domainName);
        await anonymizerPage.applySettings(settings2);
      });

      await test.step('the updated settings for domain two are successfully saved', async () => {
        await anonymizerPage.verifySave();
      });

      await test.step('the page shows the settings saved for domain one', async () => {
        await anonymizerPage.selectDomain(domain1.domainName);
        await anonymizerPage.verifySettingsStored(settings1);
      });

      await test.step('the page shows the settings saved for domain two', async () => {
        await anonymizerPage.selectDomain(domain2.domainName);
        await anonymizerPage.verifySettingsStored(settings2);
      });
    },
  );

  test(
    'the word typed without "Enter" stays in the input, is not listed, and is not stored',
    { annotation: { type: 'NO KIWI TEST CASE', description: 'Extension of the anonymizer word list add coverage.' } },
    async ({ anonymizerPage }) => {
      const settings = initialSettings[0].settings;

      const [list1, list2] = ANONYMIZER_WORD_LISTS;
      const word1 = newWord('1');
      const word2 = newWord('2');

      await test.step('the word is typed without "Enter"', async () => {
        await anonymizerPage.addWord(list1, word1, 'Tab');
        await anonymizerPage.addWord(list2, word2, 'Tab');
      });

      await test.step('the typed word stays in the input', async () => {
        await anonymizerPage.verifyWordListInputHolds(list1, word1);
        await anonymizerPage.verifyWordListInputHolds(list2, word2);
      });

      await test.step('the typed word is not listed', async () => {
        await anonymizerPage.verifyWordsListed(list1, settings[list1]);
        await anonymizerPage.verifyWordsListed(list2, settings[list2]);
      });

      await test.step('the unchanged settings are successfully saved', async () => {
        await anonymizerPage.verifySave();
      });

      await test.step('the page shows the initial settings', async () => {
        await anonymizerPage.open();
        await anonymizerPage.selectDomain(initialSettings[0].domainName);
        await anonymizerPage.verifySettingsStored(settings);
      });
    },
  );

  test(
    'the output hides the entity and the denied word, shows the allowed word and the rest of the text, and the entered text is cleared',
    { annotation: { type: 'KIWI TEST CASE', description: 'https://monitooring.test.buerokratt.ee/case/175' } },
    async ({ anonymizerPage }) => {
      const settings = initialSettings[0].settings;

      const [list1, list2] = ANONYMIZER_WORD_LISTS;
      const word1 = newWord('1');
      const word2 = newWord('2');
      const word3 = newWord('3');
      const email = newEmail();

      await test.step('the settings are updated with "Replace" approach, "EMAIL_ADDRESS" entity, and the words', async () => {
        await anonymizerPage.applySettings({
          ...settings,
          approach: 'Replace',
          entities: ['EMAIL_ADDRESS'],
          [list1]: [word1],
          [list2]: [word2],
        });
      });

      await test.step('the updated settings are successfully saved', async () => {
        await anonymizerPage.verifySave();
      });

      await test.step('the entered text is successfully anonymized', async () => {
        await anonymizerPage.verifyAnonymized(`Write to ${email} and mention ${word1}, ${word2} and ${word3}.`);
      });

      await test.step('the output hides the entity and the denied word, shows the allowed word and the rest of the text', async () => {
        await anonymizerPage.verifyOutput(`Write to [EMAIL_ADDRESS] and mention ${word1}, [REDACTED] and ${word3}.`);
      });

      await test.step('the entered text is cleared', async () => {
        await anonymizerPage.verifyTestingInputCleared();
      });
    },
  );

  test(
    'the output hides the entity and the denied word in the form of each approach',
    { annotation: { type: 'NO KIWI TEST CASE', description: 'Extension of the anonymizer testing card coverage.' } },
    async ({ anonymizerPage }) => {
      const settings = initialSettings[0].settings;

      const deniedWord = newWord('denied');
      const email = newEmail();
      const textToAnonymize = `Write to ${email} and mention ${deniedWord}.`;
      const output: Record<AnonymizerApproach, string | RegExp> = {
        Replace: `Write to [EMAIL_ADDRESS] and mention [REDACTED].`,
        Redact: `Write to  and mention .`,
        Mask: `Write to xxxxxx${email.slice(6)} and mention <DENYLIST_MATCH>.`,
        Hash: /^Write to [0-9a-f]{64} and mention [0-9a-f]{64}\.$/,
      };

      const [replace, redact, mask, hash] = ANONYMIZER_APPROACHES;
      for (const approach of [replace, redact, mask]) {
        await test.step(`the settings are updated with "${approach}" approach, "EMAIL_ADDRESS" entity, and the denied word`, async () => {
          await anonymizerPage.applySettings({
            ...settings,
            approach,
            entities: ['EMAIL_ADDRESS'],
            allowlist: [],
            denylist: [deniedWord],
          });
        });

        await test.step('the updated settings are successfully saved', async () => {
          await anonymizerPage.verifySave();
        });

        await test.step(`the output hides the entity and the denied word in the form of the "${approach}" approach`, async () => {
          await anonymizerPage.verifyAnonymized(textToAnonymize);
          await anonymizerPage.verifyOutput(output[approach]);
        });
      }

      await test.step(`the settings are updated with "${hash}" approach, "EMAIL_ADDRESS" entity, and the denied word`, async () => {
        await anonymizerPage.applySettings({
          ...settings,
          approach: hash,
          entities: ['EMAIL_ADDRESS'],
          allowlist: [],
          denylist: [deniedWord],
        });
      });

      await test.step('the updated settings are successfully saved', async () => {
        await anonymizerPage.verifySave();
      });

      await test.step(`the output hides the entity and the denied word in the form of the "${hash}" approach`, async () => {
        await anonymizerPage.verifyAnonymized(textToAnonymize);
        await anonymizerPage.verifyOutput(output[hash]);
      });
    },
  );

  test(
    'the output hides the entity and shows the allowed entity',
    { annotation: { type: 'NO KIWI TEST CASE', description: 'Extension of the anonymizer testing card coverage.' } },
    async ({ anonymizerPage }) => {
      const settings = initialSettings[0].settings;

      const [list1, list2] = ANONYMIZER_WORD_LISTS;
      const email1 = newEmail('1');
      const email2 = newEmail('2');

      await test.step('the settings are updated with "Replace" approach, "EMAIL_ADDRESS" entity, and the allowed entity', async () => {
        await anonymizerPage.applySettings({
          ...settings,
          approach: 'Replace',
          entities: ['EMAIL_ADDRESS'],
          [list1]: [email2],
          [list2]: [],
        });
      });

      await test.step('the updated settings are successfully saved', async () => {
        await anonymizerPage.verifySave();
      });

      await test.step('the entered text is successfully anonymized', async () => {
        await anonymizerPage.verifyAnonymized(`Write to ${email1} and to ${email2}.`);
      });

      await test.step('the output hides the entity and shows the allowed entity', async () => {
        await anonymizerPage.verifyOutput(`Write to [EMAIL_ADDRESS] and to ${email2}.`);
      });
    },
  );

  test(
    'the output hides the denied entity and the denied word in both cases, and shows the allowed entity and the longer word',
    { annotation: { type: 'NO KIWI TEST CASE', description: 'Extension of the anonymizer testing card coverage.' } },
    async ({ anonymizerPage }) => {
      const settings = initialSettings[0].settings;

      const email1 = newEmail('1');
      const email2 = newEmail('2');
      const word = newWord('word');

      await test.step('the settings are updated with "Replace" approach, "EMAIL_ADDRESS" entity, the allowed entities, and the denied entity and word', async () => {
        await anonymizerPage.applySettings({
          ...settings,
          approach: 'Replace',
          entities: ['EMAIL_ADDRESS'],
          [ANONYMIZER_WORD_LISTS[0]]: [email1, email2],
          [ANONYMIZER_WORD_LISTS[1]]: [email2, word],
        });
      });

      await test.step('the updated settings are successfully saved', async () => {
        await anonymizerPage.verifySave();
      });

      await test.step('the entered text is successfully anonymized', async () => {
        await anonymizerPage.verifyAnonymized(
          `Write to ${email1}, to ${email2}, and mention ${word}, ${word.toUpperCase()} and x${word}.`,
        );
      });

      await test.step('the output hides the denied entity and the denied word in both cases, and shows the allowed entity and the longer word', async () => {
        await anonymizerPage.verifyOutput(
          `Write to ${email1}, to [REDACTED], and mention [REDACTED], [REDACTED] and x${word}.`,
        );
      });
    },
  );

  test(
    'the settings copied from domain one are stored on domain two',
    { annotation: { type: 'KIWI TEST CASE', description: 'https://monitooring.test.buerokratt.ee/case/173' } },
    async ({ anonymizerPage }) => {
      expect(initialSettings.length, 'second domain is required to test this').toBeGreaterThan(1);

      const [domain1, domain2] = initialSettings;
      const settings1: AnonymizerSettings = { ...domain1.settings, allowlist: [newWord('1')] };
      expect(domain2.settings).not.toEqual(settings1);

      await test.step('the settings for domain one are updated with a new word', async () => {
        await anonymizerPage.selectDomain(domain1.domainName);
        await anonymizerPage.applySettings(settings1);
      });

      await test.step('the updated settings for domain one are successfully saved', async () => {
        await anonymizerPage.verifySave();
      });

      await test.step('the settings are successfully copied onto domain two', async () => {
        await anonymizerPage.verifyCopy(domain2.domainName);
      });

      await test.step('the page shows the copied settings on domain two', async () => {
        await anonymizerPage.selectDomain(domain2.domainName);
        await anonymizerPage.verifySettingsStored(settings1);
      });
    },
  );
});
