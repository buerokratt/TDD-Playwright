import { test } from '@setup/test-setup';

test.describe('ANONYMIZER', { tag: ['@ADMINISTRATION', '@VISIBILITY'] }, () => {
  test(
    'opening the page shows the anonymizer settings and the testing card',
    { annotation: { type: 'KIWI TEST CASE', description: 'https://monitooring.test.buerokratt.ee/case/155' } },
    async ({ anonymizerPage }) => {
      await anonymizerPage.open();
      await anonymizerPage.verifyPageComplete();
    },
  );
});
