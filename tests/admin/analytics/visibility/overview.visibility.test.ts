import { test } from '@setup/test-setup';

test.describe('OVERVIEW', { tag: ['@ANALYTICS', '@VISIBILITY'] }, () => {
  test(
    'the page lists the period controls and the metrics',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ analyticsOverviewPage }) => {
      await analyticsOverviewPage.open();
      await analyticsOverviewPage.verifyPageComplete();
    },
  );

  test(
    'the "Edit" modal lists the metrics and the modal controls',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ analyticsOverviewPage }) => {
      await analyticsOverviewPage.open();
      await analyticsOverviewPage.verifyEditModalComplete();
    },
  );
});
