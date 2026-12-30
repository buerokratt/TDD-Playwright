import { test } from '@setup/test-setup';
import { PERIOD_UNITS } from '@utils/constants';
import { todayOffset } from '@utils/test-data';

let enabledMetrics: string[];
let metric: string;

test.beforeEach(async ({ analyticsOverviewPage }) => {
  await analyticsOverviewPage.open();
  await analyticsOverviewPage.selectPeriodUnit('Day', { waitUntilSaved: true });

  enabledMetrics = await analyticsOverviewPage.setModalMetricsEnabled();
  metric = enabledMetrics[0];
});

test.afterEach(async ({ analyticsOverviewPage }) => {
  await analyticsOverviewPage.open();
  await analyticsOverviewPage.selectPeriodUnit('Day', { waitUntilSaved: true });
  await analyticsOverviewPage.setModalMetricsEnabled();
});

test.describe('OVERVIEW', { tag: ['@ANALYTICS', '@FUNCTIONAL'] }, () => {
  test(
    'the unchecked "Edit" modal metric is hidden after "Apply", and the checked "Edit" modal metric is listed after "Apply"',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ analyticsOverviewPage }) => {
      const left = enabledMetrics.filter((enabledMetric) => enabledMetric !== metric);

      await test.step('the unchecked metric is hidden after "Apply"', async () => {
        await analyticsOverviewPage.clickEditModal();
        await analyticsOverviewPage.markEditModalMetric(metric, false);
        await analyticsOverviewPage.applyEditModal();
        await analyticsOverviewPage.verifyListedAndHiddenMetrics(left);

        await analyticsOverviewPage.clickEditModal();
        await analyticsOverviewPage.verifyMarkedEditModalMetrics(left);
        await analyticsOverviewPage.closeEditModal();

        await analyticsOverviewPage.open();
        await analyticsOverviewPage.verifyListedAndHiddenMetrics(left);
      });

      await test.step('the checked metric is listed after "Apply"', async () => {
        await analyticsOverviewPage.clickEditModal();
        await analyticsOverviewPage.markEditModalMetric(metric, true);
        await analyticsOverviewPage.applyEditModal();
        await analyticsOverviewPage.verifyListedAndHiddenMetrics(enabledMetrics);

        await analyticsOverviewPage.clickEditModal();
        await analyticsOverviewPage.verifyMarkedEditModalMetrics(enabledMetrics);
        await analyticsOverviewPage.closeEditModal();

        await analyticsOverviewPage.open();
        await analyticsOverviewPage.verifyListedAndHiddenMetrics(enabledMetrics);
      });
    },
  );

  test(
    'the unchanged "Edit" modal metrics are unchanged after "Apply"',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ analyticsOverviewPage }) => {
      await analyticsOverviewPage.clickEditModal();
      await analyticsOverviewPage.applyEditModal();
      await analyticsOverviewPage.verifyListedAndHiddenMetrics(enabledMetrics);

      await analyticsOverviewPage.clickEditModal();
      await analyticsOverviewPage.verifyMarkedEditModalMetrics(enabledMetrics);
      await analyticsOverviewPage.closeEditModal();

      await analyticsOverviewPage.open();
      await analyticsOverviewPage.verifyListedAndHiddenMetrics(enabledMetrics);
    },
  );

  test(
    'the unchecked "Edit" modal metric stays listed after "Cancel" and after "Close"',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ analyticsOverviewPage }) => {
      await test.step('the unchecked metric stays listed after "Cancel"', async () => {
        await analyticsOverviewPage.clickEditModal();
        await analyticsOverviewPage.markEditModalMetric(metric, false);
        await analyticsOverviewPage.leaveEditModal();
        await analyticsOverviewPage.verifyListedAndHiddenMetrics(enabledMetrics);

        await analyticsOverviewPage.clickEditModal();
        await analyticsOverviewPage.verifyMarkedEditModalMetrics(enabledMetrics);
        await analyticsOverviewPage.closeEditModal();

        await analyticsOverviewPage.open();
        await analyticsOverviewPage.verifyListedAndHiddenMetrics(enabledMetrics);
      });

      await test.step('the unchecked metric stays listed after "Close"', async () => {
        await analyticsOverviewPage.clickEditModal();
        await analyticsOverviewPage.markEditModalMetric(metric, false);
        await analyticsOverviewPage.closeEditModal();
        await analyticsOverviewPage.verifyListedAndHiddenMetrics(enabledMetrics);

        await analyticsOverviewPage.clickEditModal();
        await analyticsOverviewPage.verifyMarkedEditModalMetrics(enabledMetrics);
        await analyticsOverviewPage.closeEditModal();

        await analyticsOverviewPage.open();
        await analyticsOverviewPage.verifyListedAndHiddenMetrics(enabledMetrics);
      });
    },
  );

  test(
    'the checked "Edit" modal metric stays hidden after "Cancel" and after "Close"',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ analyticsOverviewPage }) => {
      const left = enabledMetrics.filter((enabledMetric) => enabledMetric !== metric);

      await test.step('the unchecked metric is hidden after "Apply" (precondition)', async () => {
        await analyticsOverviewPage.clickEditModal();
        await analyticsOverviewPage.markEditModalMetric(metric, false);
        await analyticsOverviewPage.applyEditModal();
        await analyticsOverviewPage.verifyListedAndHiddenMetrics(left);
      });

      await test.step('the checked metric stays hidden after "Cancel"', async () => {
        await analyticsOverviewPage.clickEditModal();
        await analyticsOverviewPage.markEditModalMetric(metric, true);
        await analyticsOverviewPage.leaveEditModal();
        await analyticsOverviewPage.verifyListedAndHiddenMetrics(left);

        await analyticsOverviewPage.clickEditModal();
        await analyticsOverviewPage.verifyMarkedEditModalMetrics(left);
        await analyticsOverviewPage.closeEditModal();

        await analyticsOverviewPage.open();
        await analyticsOverviewPage.verifyListedAndHiddenMetrics(left);
      });

      await test.step('the checked metric stays hidden after "Close"', async () => {
        await analyticsOverviewPage.clickEditModal();
        await analyticsOverviewPage.markEditModalMetric(metric, true);
        await analyticsOverviewPage.closeEditModal();
        await analyticsOverviewPage.verifyListedAndHiddenMetrics(left);

        await analyticsOverviewPage.clickEditModal();
        await analyticsOverviewPage.verifyMarkedEditModalMetrics(left);
        await analyticsOverviewPage.closeEditModal();

        await analyticsOverviewPage.open();
        await analyticsOverviewPage.verifyListedAndHiddenMetrics(left);
      });
    },
  );

  test(
    'the selected period unit lists the matching dates and controls, and stays selected after reload',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ analyticsOverviewPage }) => {
      test.slow();

      for (const unit of PERIOD_UNITS) {
        await test.step(`the "${unit}" period unit lists the matching dates and controls`, async () => {
          await analyticsOverviewPage.selectPeriodUnit(unit, { waitUntilSaved: true });
          await analyticsOverviewPage.verifyPeriodUnit(unit);

          await analyticsOverviewPage.open();
        });

        await test.step(`the "${unit}" period unit stays selected after reload`, async () => {
          await analyticsOverviewPage.verifyPeriodUnit(unit);
        });
      }
    },
  );

  test(
    'the selected "Period" period unit lists the dates of the unit selected before it',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ analyticsOverviewPage }) => {
      for (const unit of PERIOD_UNITS.filter((unit) => unit !== 'Period')) {
        await test.step(`the "Period" period unit lists the dates of the "${unit}" period unit`, async () => {
          await analyticsOverviewPage.selectPeriodUnit(unit);
          await analyticsOverviewPage.verifyPeriodUnit(unit);

          await analyticsOverviewPage.selectPeriodUnit('Period');
          await analyticsOverviewPage.verifyPeriodUnit('Period');
        });
      }
    },
  );

  test(
    'the previous and next buttons move the dates, and the current period dates are listed again',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ analyticsOverviewPage }) => {
      for (const unit of PERIOD_UNITS) {
        await test.step(`the "${unit}" period unit lists the current dates again`, async () => {
          await analyticsOverviewPage.selectPeriodUnit(unit);

          if (unit === 'Period') {
            await analyticsOverviewPage.setPeriodDates('this');
          } else {
            await analyticsOverviewPage.setPeriodDates('prev');
            await analyticsOverviewPage.setPeriodDates('this');

            await analyticsOverviewPage.setPeriodDates('next');
            await analyticsOverviewPage.setPeriodDates('this');
          }
        });
      }
    },
  );

  test(
    'the selected start and end dates are listed, and the chart heading uses those dates',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ analyticsOverviewPage }) => {
      await analyticsOverviewPage.selectPeriodUnit('Period');

      await analyticsOverviewPage.selectPeriodRange({ since: todayOffset(-9), until: todayOffset(-7) });
      await analyticsOverviewPage.verifyPeriodDates({ since: todayOffset(-9), until: todayOffset(-7) });
    },
  );

  test(
    'the selected start or end date lists the matching "Day", "Week", or "Month" range',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ analyticsOverviewPage }) => {
      for (const unit of PERIOD_UNITS.filter((unit) => unit !== 'Period')) {
        const offsetDays = unit === 'Month' ? 40 : 9;

        await test.step(`the "${unit}" period unit is listed (precondition)`, async () => {
          await analyticsOverviewPage.selectPeriodUnit(unit);
        });

        for (const offset of [offsetDays, -offsetDays]) {
          const when = offset > 0 ? 'future' : 'past';
          const date = todayOffset(offset);

          await test.step(
            unit === 'Day'
              ? `the "Day" start date in the ${when} is also listed as the end date`
              : `the "${unit}" start date in the ${when} lists the start and end dates of that ${unit.toLowerCase()}`,
            async () => {
              await analyticsOverviewPage.setPeriodDates('this');
              await analyticsOverviewPage.selectPeriodRange({ since: date });
              await analyticsOverviewPage.verifyPeriodDates(
                unit === 'Day' ? { since: date, until: date } : { unit, date },
              );
            },
          );

          await test.step(
            unit === 'Day'
              ? `the "Day" end date in the ${when} is also listed as the start date`
              : `the "${unit}" end date in the ${when} lists the start and end dates of that ${unit.toLowerCase()}`,
            async () => {
              await analyticsOverviewPage.setPeriodDates('this');
              await analyticsOverviewPage.selectPeriodRange({ until: date });
              await analyticsOverviewPage.verifyPeriodDates(
                unit === 'Day' ? { since: date, until: date } : { unit, date },
              );
            },
          );
        }
      }
    },
  );

  test(
    'the "Period" start date stays on or before the end date',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ analyticsOverviewPage }) => {
      await test.step('the "Period" end date hides (not available) the days before the start date', async () => {
        await analyticsOverviewPage.selectPeriodUnit('Period');

        await analyticsOverviewPage.selectPeriodRange({ since: todayOffset(-9), until: todayOffset(-7) });
        await analyticsOverviewPage.verifyPeriodDateUnavailable('until', todayOffset(-10));
      });

      await test.step('the "Period" start date hides (not available) days after today', async () => {
        await analyticsOverviewPage.verifyPeriodDateUnavailable('since', todayOffset(1));
      });

      await test.step('the "Period" later start date is also listed as the end date', async () => {
        await analyticsOverviewPage.selectPeriodRange({ since: todayOffset(-3) });
        await analyticsOverviewPage.verifyPeriodDates({ since: todayOffset(-3), until: todayOffset(-3) });
      });
    },
  );

  test(
    'the KPI cards list 0, the graph holds no bars, and the secondary metric cards list "No data" or 0 when there are no chats',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ analyticsOverviewPage }) => {
      await analyticsOverviewPage.setPeriodDates('next');
      await analyticsOverviewPage.verifyNoData();
    },
  );

  test(
    'the "Most popular themes in period" metric card lists at most the updated count of rows, or "No data"',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ analyticsOverviewPage }) => {
      await analyticsOverviewPage.alterCountThemesInPeriod();
      await analyticsOverviewPage.verifyThemesInPeriodCard();
    },
  );
});
