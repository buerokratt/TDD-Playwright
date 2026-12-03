import { test } from '@setup/test-setup';

test.describe('[administration] [visibility] The SKM configuration page shows its agent settings', () => {
  test(
    'The page opens with its domain tabs, its controls, the agent fields with their tooltips and the masked credentials',
    { annotation: { type: 'kiwi case', description: 'https://monitooring.test.buerokratt.ee/case/157/' } },
    async ({ skmConfigurationPage }) => {
      await skmConfigurationPage.open();

      await test.step('The heading and the description are on the page', async () => {
        await skmConfigurationPage.assertPageHeadingAndDescriptionAreShown();
      });

      await test.step('The configured domains are offered as tabs with one of them selected', async () => {
        await skmConfigurationPage.assertDomainTabsAreShown();
      });

      await test.step('The copy control and the save control are shown', async () => {
        await skmConfigurationPage.assertControlsAreShown();
      });

      await test.step('The agent name, agent type, maximum output tokens, credentials and end-user URL toggle are shown, each with its tooltip', async () => {
        await skmConfigurationPage.assertFieldsAreShown();
      });

      await test.step('The maximum output tokens field takes only numbers', async () => {
        await skmConfigurationPage.assertMaxOutputTokensAreNumeric();
      });

      await test.step('The client ID and the client secret are masked, and each says so when a value is already saved', async () => {
        await skmConfigurationPage.assertCredentialsAreMasked();
      });
    },
  );
});
