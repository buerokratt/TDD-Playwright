import { expect, test } from '@setup/test-setup';
import { skmConfigurationCleanup } from '@utils/helpers';
import { SkmDomainSnapshot, SkmFormSettings } from '@utils/interfaces';
import { createSkmAgentName } from '@utils/test-data';

test.describe('[administration] [functional] SKM configuration settings are saved for the selected domain', () => {
  let targetSnapshot: SkmDomainSnapshot | undefined;

  test.beforeEach(() => {
    targetSnapshot = undefined;
  });

  test.afterEach(skmConfigurationCleanup(() => targetSnapshot));

  test(
    'The saved settings are confirmed and read back after a reload',
    { annotation: { type: 'kiwi case', description: 'https://monitooring.test.buerokratt.ee/case/197/' } },
    async ({ skmConfigurationPage }) => {
      await skmConfigurationPage.open();

      const domainName = await skmConfigurationPage.selectFirstDomain();
      const settingsBefore = await skmConfigurationPage.readSettings();
      const credentialsBefore = await skmConfigurationPage.savedCredentials();
      const settings: SkmFormSettings = {
        agentName: createSkmAgentName(),
        agentType: settingsBefore.agentType,
        maxOutputTokens: String(Number(settingsBefore.maxOutputTokens) + 1),
        includeEndUserUrl: !settingsBefore.includeEndUserUrl,
      };

      await test.step("The domain's current settings are saved to be restored later", async () => {
        targetSnapshot = { domainName, settings: settingsBefore };
      });

      await test.step('Agent name, maximum output tokens and the end-user URL toggle are changed and the save is confirmed', async () => {
        await skmConfigurationPage.applySettings(settings);
        await skmConfigurationPage.saveSettings();
        await skmConfigurationPage.assertSaveWasConfirmed();
      });

      await test.step('The domain comes back with the saved values after the page is reopened', async () => {
        await skmConfigurationPage.open();
        await skmConfigurationPage.selectDomain(domainName);
        await skmConfigurationPage.assertSettingsStored(settings);
      });

      await test.step('The client ID and secret the domain held are kept by the save', async () => {
        expect(
          await skmConfigurationPage.savedCredentials(),
          'Saving with the credential fields left blank changed the saved client ID or secret',
        ).toEqual(credentialsBefore);
      });
    },
  );

  test(
    'Saving without a change keeps the stored settings',
    { annotation: { type: 'kiwi case', description: 'https://monitooring.test.buerokratt.ee/case/197/' } },
    async ({ skmConfigurationPage }) => {
      await skmConfigurationPage.open();

      const domainName = await skmConfigurationPage.selectFirstDomain();
      const settingsBefore = await skmConfigurationPage.readSettings();
      const credentialsBefore = await skmConfigurationPage.savedCredentials();

      await test.step("The domain's current settings are saved to be restored later", async () => {
        targetSnapshot = { domainName, settings: settingsBefore };
      });

      await test.step('Saving the untouched page reports the change went through', async () => {
        await skmConfigurationPage.saveSettings();
        await skmConfigurationPage.assertSaveWasConfirmed();
      });

      await test.step('The settings come back unchanged after a reload', async () => {
        await skmConfigurationPage.open();
        await skmConfigurationPage.selectDomain(domainName);
        await skmConfigurationPage.assertSettingsStored(settingsBefore);
      });

      await test.step('The client ID and secret the domain held are kept by the save', async () => {
        expect(
          await skmConfigurationPage.savedCredentials(),
          'Saving without a change altered the saved client ID or secret',
        ).toEqual(credentialsBefore);
      });
    },
  );
});

test.describe('[administration] [functional] SKM settings are copied from one domain to another', () => {
  let targetSnapshot: SkmDomainSnapshot | undefined;

  test.beforeEach(() => {
    targetSnapshot = undefined;
  });

  test.afterEach(skmConfigurationCleanup(() => targetSnapshot));

  test(
    'The target domain is confirmed and comes back holding the settings of the source with no client ID or secret',
    { annotation: { type: 'kiwi case', description: 'https://monitooring.test.buerokratt.ee/case/196/' } },
    async ({ skmConfigurationPage }) => {
      await skmConfigurationPage.open();

      const domains = await skmConfigurationPage.domainNames();

      expect(domains.length, 'Copying settings is only offered where a second domain exists').toBeGreaterThan(1);

      const targetName = await skmConfigurationPage.domainWithoutCredentials();

      if (!targetName) {
        test.skip(true, 'Every domain holds a client ID or secret that copying would erase for good');
        return;
      }

      const sourceName = domains.find((domain) => domain !== targetName);

      if (!sourceName) {
        throw new Error(`No domain besides "${targetName}" is left to copy the settings from`);
      }

      await skmConfigurationPage.selectDomain(sourceName);

      const sourceSettings = await skmConfigurationPage.readSettings();

      await skmConfigurationPage.selectDomain(targetName);

      const targetSettings = await skmConfigurationPage.readSettings();

      await test.step("The target domain's current settings are saved to be restored later", async () => {
        targetSnapshot = { domainName: targetName, settings: targetSettings };
      });

      await test.step('The target domain is given settings the source does not have', async () => {
        await skmConfigurationPage.applySettings({ ...targetSettings, agentName: createSkmAgentName() });
        await skmConfigurationPage.saveSettings();
        await skmConfigurationPage.assertSaveWasConfirmed();

        expect(
          await skmConfigurationPage.readSettings(),
          `"${targetName}" already holds the settings that are about to be copied onto it`,
        ).not.toEqual(sourceSettings);
      });

      await test.step(`Copying the source onto "${targetName}" reports the settings went through`, async () => {
        await skmConfigurationPage.open();
        await skmConfigurationPage.selectDomain(sourceName);
        await skmConfigurationPage.copySettingsTo(targetName);
        await skmConfigurationPage.assertSaveWasConfirmed();
      });

      await test.step('The target domain comes back with the settings of the source', async () => {
        await skmConfigurationPage.selectDomain(targetName);
        await skmConfigurationPage.assertSettingsStored(sourceSettings);
      });

      await test.step(`"${targetName}" holds no client ID or secret after the copy`, async () => {
        expect(
          await skmConfigurationPage.savedCredentials(),
          `"${targetName}" kept a client ID or secret after the copy`,
        ).toEqual({ clientId: false, clientSecret: false });
      });
    },
  );
});
