import { expect, test } from '@setup/test-setup';
import {
  DUPLICATE_DOMAIN_NAME_MESSAGE,
  DUPLICATE_DOMAIN_URL_MESSAGE,
  REQUIRED_DOMAIN_NAME_MESSAGE,
  REQUIRED_DOMAIN_URL_MESSAGE,
} from '@utils/constants';
import { multiDomainsCleanup, readWidgetDomains } from '@utils/helpers';
import { WidgetDomain } from '@utils/interfaces';
import { newDomain, updatedDomain } from '@utils/test-data';

let initialDomains: WidgetDomain[];

test.beforeEach(async ({ page, multiDomainsPage }) => {
  initialDomains = await readWidgetDomains(page);
  await multiDomainsPage.open();
});

test.afterEach(async ({ page }) => {
  await multiDomainsCleanup(page, initialDomains);
  expect(await readWidgetDomains(page), 'the stored widget domains differ from the initial ones').toEqual(
    initialDomains,
  );
});

test.describe('MULTI-DOMAINS', { tag: ['@ADMINISTRATION', '@FUNCTIONAL'] }, () => {
  test(
    'the added domains are stored trimmed, and the url ends in one slash',
    { annotation: { type: 'KIWI TEST CASE', description: 'https://monitooring.test.buerokratt.ee/case/153' } },
    async ({ multiDomainsPage }) => {
      const added1 = newDomain('added1');
      const added2 = newDomain('added2');

      await test.step('two domains are added: one plain, one wrapped in spaces, the url already ending in a slash', async () => {
        await multiDomainsPage.addNewDomain(added1);
        await multiDomainsPage.addNewDomain({ name: ` ${added2.name} `, url: ` ${added2.url}/ ` });
      });

      await test.step('the added domains are successfully saved', async () => {
        await multiDomainsPage.expectSaveSucceeded();
      });

      await test.step('the list shows the added domains', async () => {
        await multiDomainsPage.open();
        await multiDomainsPage.expectDomainListed({ name: added1.name, url: `${added1.url}/` });
        await multiDomainsPage.expectDomainListed({ name: added2.name, url: `${added2.url}/` });
      });
    },
  );

  test(
    'the edited domain is stored with new name and url',
    { annotation: { type: 'KIWI TEST CASE', description: 'https://monitooring.test.buerokratt.ee/case/152' } },
    async ({ multiDomainsPage }) => {
      const current = newDomain('edited');
      const next = updatedDomain(current);

      await test.step('one domain is added and successfully saved', async () => {
        await multiDomainsPage.addNewDomain(current);
        await multiDomainsPage.expectSaveSucceeded();
      });

      await test.step('the domain is updated with new name and url', async () => {
        await multiDomainsPage.open();
        await multiDomainsPage.updateExistingDomain(current, next);
      });

      await test.step('the updated domain is successfully saved', async () => {
        await multiDomainsPage.expectSaveSucceeded();
      });

      await test.step('the list shows the updated domain', async () => {
        await multiDomainsPage.open();
        await multiDomainsPage.expectDomainListed({ name: next.name, url: `${next.url}/` });
        await multiDomainsPage.expectDomainNotListed(current);
      });
    },
  );

  test(
    'the deleted domain is no longer on the list',
    { annotation: { type: 'KIWI TEST CASE', description: 'https://monitooring.test.buerokratt.ee/case/154' } },
    async ({ multiDomainsPage }) => {
      const deleted = newDomain('deleted');

      await test.step('one domain is added and successfully saved', async () => {
        await multiDomainsPage.addNewDomain(deleted);
        await multiDomainsPage.expectSaveSucceeded();
      });

      await test.step('the domain is deleted', async () => {
        await multiDomainsPage.open();
        await multiDomainsPage.deleteExistingDomain(deleted);
      });

      await test.step('the list without that domain is successfully saved', async () => {
        await multiDomainsPage.expectSaveSucceeded();
      });

      await test.step('the list does not show the deleted domain', async () => {
        await multiDomainsPage.open();
        await multiDomainsPage.expectDomainNotListed(deleted);
      });
    },
  );

  test(
    'the domains saved without a change are stored unchanged',
    { annotation: { type: 'NO KIWI TEST CASE', description: 'Extension of the domain list save coverage.' } },
    async ({ multiDomainsPage }) => {
      await test.step('the unchanged list is successfully saved', async () => {
        await multiDomainsPage.expectSaveSucceeded();
      });

      await test.step('the list shows the initial domains', async () => {
        await multiDomainsPage.open();
        await multiDomainsPage.expectDomainsListed(initialDomains);
      });
    },
  );

  test(
    'the last domain on the list cannot be deleted',
    { annotation: { type: 'NO KIWI TEST CASE', description: 'Extension of the domain deletion coverage.' } },
    async ({ multiDomainsPage }) => {
      await test.step('the domains are deleted until one remains', async () => {
        await multiDomainsPage.deleteDomainsUntilOneRemains();
      });

      await test.step('the remaining domain cannot be deleted', async () => {
        await multiDomainsPage.expectDeleteIsDisabled();
      });
    },
  );

  test(
    'the empty domain fields are refused',
    { annotation: { type: 'KIWI TEST CASE', description: 'https://monitooring.test.buerokratt.ee/case/210' } },
    async ({ multiDomainsPage }) => {
      const present = newDomain('present');
      const emptyDomainEntries = [
        {
          label: 'both fields empty',
          name: '',
          url: '',
          messages: [REQUIRED_DOMAIN_NAME_MESSAGE, REQUIRED_DOMAIN_URL_MESSAGE],
        },
        { label: 'only the name field empty', name: '', url: present.url, messages: [REQUIRED_DOMAIN_NAME_MESSAGE] },
        { label: 'only the url field empty', name: present.name, url: '', messages: [REQUIRED_DOMAIN_URL_MESSAGE] },
        {
          label: 'both fields only spaces',
          name: '  ',
          url: '  ',
          messages: [REQUIRED_DOMAIN_NAME_MESSAGE, REQUIRED_DOMAIN_URL_MESSAGE],
        },
      ];

      for (const { label, name, url, messages } of emptyDomainEntries) {
        await test.step(`${label}: the row is marked required and nothing is saved`, async () => {
          await multiDomainsPage.open();
          await multiDomainsPage.addNewDomain({ name, url });

          await multiDomainsPage.expectNothingSaved(async () => {
            await multiDomainsPage.markShownToastsAndSave();
            for (const message of messages) {
              await multiDomainsPage.expectLastRowWithMessage(message);
            }
          });
        });
      }

      await test.step('the list shows the initial domains', async () => {
        await multiDomainsPage.open();
        await multiDomainsPage.expectDomainsListed(initialDomains);
      });
    },
  );

  test(
    'the duplicate domain name is refused',
    { annotation: { type: 'KIWI TEST CASE', description: 'https://monitooring.test.buerokratt.ee/case/210' } },
    async ({ multiDomainsPage }) => {
      const older = initialDomains[0];
      const typedNames = [
        { label: 'the same name', name: older.name },
        { label: 'the same name in capitals, wrapped in spaces', name: ` ${older.name.toUpperCase()} ` },
      ];

      for (const { label, name } of typedNames) {
        await test.step(`${label}: the clashing rows are marked and nothing is saved`, async () => {
          const newer = newDomain('newer');

          await multiDomainsPage.open();
          await multiDomainsPage.addNewDomain({ name, url: newer.url });

          await multiDomainsPage.expectNothingSaved(async () => {
            await multiDomainsPage.markShownToastsAndSave();
            await multiDomainsPage.expectRowWithMessage('url', newer.url, DUPLICATE_DOMAIN_NAME_MESSAGE);
            await multiDomainsPage.expectRowWithMessage('url', older.url, DUPLICATE_DOMAIN_NAME_MESSAGE);
          });
        });
      }

      await test.step('the list shows the initial domains', async () => {
        await multiDomainsPage.open();
        await multiDomainsPage.expectDomainsListed(initialDomains);
      });
    },
  );

  test(
    'the duplicate url is refused',
    { annotation: { type: 'KIWI TEST CASE', description: 'https://monitooring.test.buerokratt.ee/case/210' } },
    async ({ multiDomainsPage }) => {
      const older = initialDomains[0];
      const typedUrls = [
        { label: 'the same url', url: older.url },
        { label: 'the same url in capitals, wrapped in spaces', url: ` ${older.url.toUpperCase()} ` },
        { label: 'the same url without the trailing slash', url: older.url.replace(/\/$/, '') },
      ];

      for (const { label, url } of typedUrls) {
        await test.step(`${label}: the clashing rows are marked and nothing is saved`, async () => {
          const newer = newDomain('newer');

          await multiDomainsPage.open();
          await multiDomainsPage.addNewDomain({ name: newer.name, url });

          await multiDomainsPage.expectNothingSaved(async () => {
            await multiDomainsPage.markShownToastsAndSave();
            await multiDomainsPage.expectRowWithMessage('name', newer.name, DUPLICATE_DOMAIN_URL_MESSAGE);
            await multiDomainsPage.expectRowWithMessage('name', older.name, DUPLICATE_DOMAIN_URL_MESSAGE);
          });
        });
      }

      await test.step('the list shows the initial domains', async () => {
        await multiDomainsPage.open();
        await multiDomainsPage.expectDomainsListed(initialDomains);
      });
    },
  );
});
