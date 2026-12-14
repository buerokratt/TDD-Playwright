import { test } from '@setup/test-setup';

test.describe('MULTI-DOMAINS', { tag: ['@ADMINISTRATION', '@VISIBILITY'] }, () => {
  test(
    'opening the page lists every domain and the list actions',
    { annotation: { type: 'KIWI TEST CASE', description: 'https://monitooring.test.buerokratt.ee/case/151' } },
    async ({ multiDomainsPage }) => {
      await multiDomainsPage.open();
      await multiDomainsPage.expectPageComplete();
    },
  );
});
