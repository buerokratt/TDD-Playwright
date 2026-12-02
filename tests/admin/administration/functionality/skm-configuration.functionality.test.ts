import { expect, test } from '@setup/test-setup';
import { ACTION_TIMEOUT } from '@utils/constants';
import {
  hasNoSkmCredentials,
  readEverySkmDomain,
  readSkmSettings,
  saveSkmSettings,
  skmSettingsRestore,
  withoutSkmCredentialFlags,
} from '@utils/helpers';
import { SkmDomainSnapshot, SkmFormSettings } from '@utils/interfaces';
import { createSkmAgentName } from '@utils/test-data';

test.describe('[administration] [functional] SKM configuration settings are saved for the selected domain', () => {
  let targetSnapshot: SkmDomainSnapshot | undefined;

  test.afterEach(skmSettingsRestore(() => targetSnapshot));

  test(
    'The saved settings are confirmed and read back after a reload',
    { annotation: { type: 'kiwi case', description: 'https://monitooring.test.buerokratt.ee/case/197/' } },
    async ({ page, skmConfigurationPage }) => {
      await skmConfigurationPage.open();

      const domainId = await skmConfigurationPage.selectDomainTab();
      const settingsBefore = await readSkmSettings(page, domainId);
      const settings: SkmFormSettings = {
        agentName: createSkmAgentName(),
        agentType: settingsBefore.azureAgentType,
        maxOutputTokens: String(Number(settingsBefore.azureAgenticMaxOutputTokens) + 1),
        includeEndUserUrl: settingsBefore.azureAgenticUseStructuredInputs !== 'true',
      };

      await test.step("The domain's current settings are saved to be restored later", async () => {
        targetSnapshot = { domainId, settings: settingsBefore };
      });

      await test.step('Agent name, maximum output tokens and the end-user URL toggle are changed and the save is confirmed', async () => {
        await skmConfigurationPage.applySettings(settings);
        await skmConfigurationPage.saveSettings();
        await skmConfigurationPage.assertSaveWasConfirmed();
      });

      await test.step('The domain comes back with the saved values after the page is reopened', async () => {
        await skmConfigurationPage.open();
        await skmConfigurationPage.selectDomainTab();
        await skmConfigurationPage.assertSettingsStored(settings);
      });

      await test.step('The client ID and secret the domain held are kept by the save', async () => {
        const stored = await readSkmSettings(page, domainId);

        expect(
          [stored.azureClientIdIsSet, stored.azureClientSecretIsSet],
          'Saving with the credential fields left blank changed the saved client ID or secret',
        ).toEqual([settingsBefore.azureClientIdIsSet, settingsBefore.azureClientSecretIsSet]);
      });
    },
  );

  test(
    'Saving without a change keeps the stored settings',
    { annotation: { type: 'kiwi case', description: 'https://monitooring.test.buerokratt.ee/case/197/' } },
    async ({ page, skmConfigurationPage }) => {
      await skmConfigurationPage.open();

      const domainId = await skmConfigurationPage.selectDomainTab();
      const settingsBefore = await skmConfigurationPage.readSettings();

      await test.step("The domain's current settings are saved to be restored later", async () => {
        targetSnapshot = { domainId, settings: await readSkmSettings(page, domainId) };
      });

      await test.step('Saving the untouched page reports the change went through', async () => {
        await skmConfigurationPage.saveSettings();
        await skmConfigurationPage.assertSaveWasConfirmed();
      });

      await test.step('The settings come back unchanged after a reload', async () => {
        await skmConfigurationPage.open();
        await skmConfigurationPage.selectDomainTab();
        await skmConfigurationPage.assertSettingsStored(settingsBefore);
      });
    },
  );
});

test.describe('[administration] [functional] SKM settings are copied from one domain to another', () => {
  let targetSnapshot: SkmDomainSnapshot | undefined;

  test.afterEach(skmSettingsRestore(() => targetSnapshot));

  test(
    'The target domain is confirmed and comes back holding the settings of the source with no client ID or secret',
    { annotation: { type: 'kiwi case', description: 'https://monitooring.test.buerokratt.ee/case/196/' } },
    async ({ page, skmConfigurationPage }) => {
      await skmConfigurationPage.open();

      const domains = await readEverySkmDomain(page, skmConfigurationPage);

      expect(domains.length, 'Copying settings is only offered where a second domain exists').toBeGreaterThan(1);

      const targetIndex = domains.findIndex(({ settings }) => hasNoSkmCredentials(settings));

      test.skip(targetIndex === -1, 'Every domain holds a client ID or secret that copying would erase for good');

      const sourceIndex = targetIndex === 0 ? 1 : 0;
      const target = domains[targetIndex];
      const targetName = await skmConfigurationPage.domainTabName(targetIndex);
      const sourceSettings = withoutSkmCredentialFlags(domains[sourceIndex].settings);

      await test.step("The target domain's current settings are saved to be restored later", async () => {
        targetSnapshot = target;
      });

      await test.step('The target domain is given settings the source does not have', async () => {
        await saveSkmSettings(page, target.domainId, {
          ...target.settings,
          azureAgentName: createSkmAgentName(),
        });

        expect(
          withoutSkmCredentialFlags(await readSkmSettings(page, target.domainId)),
          `"${targetName}" already holds the settings that are about to be copied onto it`,
        ).not.toEqual(sourceSettings);
      });

      await test.step(`Copying the source onto "${targetName}" reports the settings went through`, async () => {
        await skmConfigurationPage.selectDomainTab(sourceIndex);
        await skmConfigurationPage.copySettingsTo(targetName);
        await skmConfigurationPage.assertSaveWasConfirmed();
      });

      await test.step('The target domain comes back with the settings of the source', async () => {
        await skmConfigurationPage.selectDomainTab(targetIndex);

        await expect
          .poll(async () => withoutSkmCredentialFlags(await readSkmSettings(page, target.domainId)), {
            message: `"${targetName}" came back with settings of its own`,
            timeout: ACTION_TIMEOUT,
          })
          .toEqual(sourceSettings);
      });

      await test.step(`"${targetName}" holds no client ID or secret after the copy`, async () => {
        expect(
          hasNoSkmCredentials(await readSkmSettings(page, target.domainId)),
          `"${targetName}" kept a client ID or secret after the copy`,
        ).toBe(true);
      });
    },
  );
});
