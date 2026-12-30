import { expect, Locator, Page } from '@playwright/test';

import { Tooltip } from '@page-objects/common';
import {
  ACTION_TIMEOUT,
  ANALYTICS_OVERVIEW_BUEROKRATT_CHATS_DISTRIBUTION_PATH,
  ANALYTICS_OVERVIEW_DATE_PREFERENCE_PATH,
  ANALYTICS_OVERVIEW_DATE_PREFERENCE_UNIT_PATH,
  ANALYTICS_OVERVIEW_PREFERENCES_PATH,
  AVERAGE_WAITING_TIME_TOOLTIP,
  DECIMAL_PERCENT_REGEX,
  EDIT_MODAL_DESCRIPTION,
  FEEDBACK_CARD_05_POINT_SCALE_LABEL_BUCKETS,
  FEEDBACK_CARD_10_POINT_SCALE_LABEL_BUCKETS,
  FEEDBACK_CARD_LABEL,
  FRACTION_REGEX,
  INT_PERCENT_REGEX,
  INT_REGEX,
  KPI_CARD_EMPTY_VALUE_FORMATS,
  KPI_CARD_LABELS,
  KPI_CARD_VALUE_FORMATS,
  KpiLabel,
  LAST_PERIOD_LABELS,
  NO_DATA,
  OVERVIEW_ANALYTICS_TIMEOUT,
  PERIOD_DATE_INPUT_REGEX,
  PERIOD_UNITS,
  PeriodUnit,
  STATUSES_CARD_ITEMS,
  STATUSES_CARD_LABEL,
  THEMES_IN_PERIOD_CARD_DROPDOWN_OPTIONS,
  THEMES_IN_PERIOD_CARD_LABEL,
  THIS_PERIOD_LABELS,
  TOP_AFTER_ACTIONS_CARD_LABEL,
  TOTAL_NUMBER_OF_CHATS_GRAPH_DATE_X_AXIS_LABEL_REGEX,
  TOTAL_NUMBER_OF_CHATS_GRAPH_HEADING_REGEX,
  TOTAL_NUMBER_OF_CHATS_GRAPH_LABEL,
  TOTAL_NUMBER_OF_CHATS_GRAPH_LEGEND_LABELS,
  TOTAL_NUMBER_OF_CHATS_GRAPH_TIME_X_AXIS_LABEL_REGEX,
  TOTAL_NUMBER_OF_CHATS_GRAPH_TOOLTIP_DATE_REGEX,
  TOTAL_NUMBER_OF_CHATS_GRAPH_TOOLTIP_SERIES_LABELS,
} from '@utils/constants';
import { formatDate, labelOfDate, toDate } from '@utils/test-data';
import { waitForAnalyticsOverviewReady } from '@utils/waits';

export class AnalyticsOverviewPage {
  private readonly page: Page;

  private readonly main: Locator;
  private readonly periodUnitButtons: Record<PeriodUnit, Locator>;
  private readonly thisPeriodButtons: Record<PeriodUnit, Locator>;
  private readonly periodSinceDateInput: Locator;
  private readonly periodUntilDateInput: Locator;
  private readonly periodPrevButton: Locator;
  private readonly periodNextButton: Locator;

  private readonly totalNumberOfChatsGraph: Locator;
  private readonly feedbackCard: Locator;
  private readonly themesInPeriodCard: Locator;
  private readonly themesInPeriodCardDropdown: Locator;
  private readonly statusesCard: Locator;
  private readonly topAfterActionsCard: Locator;

  private readonly editButton: Locator;
  private readonly editModal: Locator;
  private readonly editModalApplyButton: Locator;
  private readonly editModalLeaveButton: Locator;
  private readonly editModalCloseButton: Locator;
  private readonly tooltip: Tooltip;

  private fivePointRatingEnabled!: boolean;
  private period?: { since: string; until: string };

  constructor(page: Page) {
    this.page = page;

    this.main = this.page.getByRole('main');
    this.periodUnitButtons = Object.fromEntries(
      PERIOD_UNITS.map((unit) => [unit, this.page.getByRole('button', { name: unit, exact: true })]),
    ) as Record<PeriodUnit, Locator>;
    this.thisPeriodButtons = Object.fromEntries(
      PERIOD_UNITS.map((unit) => [
        unit,
        this.page.getByRole('button', { name: THIS_PERIOD_LABELS[unit], exact: true }),
      ]),
    ) as Record<PeriodUnit, Locator>;
    this.periodSinceDateInput = this.main.locator('.overview-date-control__dates .datepicker').nth(0).locator('input');
    this.periodUntilDateInput = this.main.locator('.overview-date-control__dates .datepicker').nth(1).locator('input');
    this.periodPrevButton = this.main.getByRole('button', { name: 'previous', exact: true });
    this.periodNextButton = this.main.getByRole('button', { name: 'next', exact: true });

    this.totalNumberOfChatsGraph = this.main.locator('.overview-bar-chart');
    this.feedbackCard = this.getGridCard(FEEDBACK_CARD_LABEL);
    this.themesInPeriodCard = this.getGridCard(THEMES_IN_PERIOD_CARD_LABEL);
    this.themesInPeriodCardDropdown = this.themesInPeriodCard.getByRole('combobox');
    this.statusesCard = this.getGridCard(STATUSES_CARD_LABEL);
    this.topAfterActionsCard = this.getGridCard(TOP_AFTER_ACTIONS_CARD_LABEL);

    this.editButton = this.page.getByRole('button', { name: 'Edit', exact: true });
    this.editModal = this.page.getByRole('dialog', { name: 'Edit overview', exact: true });
    this.editModalApplyButton = this.editModal.getByRole('button', { name: 'Apply', exact: true });
    this.editModalLeaveButton = this.editModal.getByRole('button', { name: 'Cancel', exact: true });
    this.editModalCloseButton = this.editModal.locator('button.dialog__close');
    this.tooltip = new Tooltip(this.page);
  }

  async open(): Promise<void> {
    const loadedPreferences = this.loadPreferences();
    const loadedRatingScale = this.loadRatingScale();

    await this.page.goto('analytics/overview');
    await this.loadPage();

    await loadedPreferences;
    this.fivePointRatingEnabled = await loadedRatingScale;
    this.period = undefined;
  }

  async verifyPageComplete(): Promise<void> {
    const unit = await this.getSelectedPeriodUnit();

    await expect(this.editButton).toBeVisible();
    await expect(this.thisPeriodButtons[unit]).toBeVisible();
    await expect(this.periodSinceDateInput).toBeVisible();
    await expect(this.periodSinceDateInput).toHaveValue(PERIOD_DATE_INPUT_REGEX);
    await expect(this.periodUntilDateInput).toBeVisible();
    await expect(this.periodUntilDateInput).toHaveValue(PERIOD_DATE_INPUT_REGEX);
    await expect(this.periodPrevButton).toBeVisible({ visible: unit !== 'Period' });
    await expect(this.periodNextButton).toBeVisible({ visible: unit !== 'Period' });
    for (const unit of PERIOD_UNITS) {
      await expect(this.periodUnitButtons[unit]).toBeVisible();
    }

    await this.verifyPageMetrics();
  }

  async verifyEditModalComplete(): Promise<void> {
    await this.clickEditModal();

    await expect(this.editModal.locator('.overview-edit-modal__description')).toHaveText(EDIT_MODAL_DESCRIPTION);
    await expect(this.editModal.locator('.overview-edit-modal__list label')).toHaveText(
      this.editModalDisplayedMetrics(),
    );
    await expect(this.editModalLeaveButton).toBeVisible();
    await expect(this.editModalApplyButton).toBeVisible();
    await expect(this.editModalCloseButton).toBeVisible();

    await this.closeEditModal();
  }

  async setModalMetricsEnabled(): Promise<string[]> {
    const metrics = this.editModalDisplayedMetrics();

    await this.clickEditModal();
    for (const metric of metrics) await this.markEditModalMetric(metric, true);
    await this.applyEditModal();

    return metrics;
  }

  async markEditModalMetric(label: string, checked: boolean): Promise<void> {
    const item = this.editModalMetricCheckbox(label);
    const name = this.editModal.locator('.overview-edit-modal__list label').getByText(label, { exact: true });

    if ((await item.isChecked()) !== checked) await name.click();
    await expect(item).toBeChecked({ checked });
  }

  async clickEditModal(): Promise<void> {
    await this.editButton.click();
    await expect(this.editModal).toBeVisible();
  }

  async applyEditModal(): Promise<void> {
    const prefs = this.page.waitForResponse(
      (response) =>
        response.url().includes(ANALYTICS_OVERVIEW_PREFERENCES_PATH) && response.request().method() === 'POST',
      { timeout: OVERVIEW_ANALYTICS_TIMEOUT },
    );

    await this.editModalApplyButton.click();
    expect((await prefs).ok()).toBeTruthy();

    await expect(this.editModal).toBeHidden();
  }

  async leaveEditModal(): Promise<void> {
    await this.editModalLeaveButton.click();
    await expect(this.editModal).toBeHidden();
  }

  async closeEditModal(): Promise<void> {
    await this.editModalCloseButton.click();
    await expect(this.editModal).toBeHidden();
  }

  async verifyListedAndHiddenMetrics(enabledMetrics: string[]): Promise<void> {
    for (const metric of this.editModalDisplayedMetrics()) {
      if (enabledMetrics.includes(metric)) await this.verifyMetricListed(metric);
      else await this.verifyMetricHidden(metric);
    }
  }

  async verifyMarkedEditModalMetrics(enabledMetrics: string[]): Promise<void> {
    for (const metric of this.editModalDisplayedMetrics()) {
      await expect(this.editModalMetricCheckbox(metric)).toBeChecked({ checked: enabledMetrics.includes(metric) });
    }
  }

  async verifyNoData(): Promise<void> {
    for (const label of KPI_CARD_LABELS) {
      if (!this.editModalDisplayedMetrics().includes(label)) continue;

      const metricCard = await this.verifyMetricListed(label);
      await expect(metricCard.getByRole('heading', { level: 2 })).toHaveText(KPI_CARD_EMPTY_VALUE_FORMATS[label], {
        timeout: ACTION_TIMEOUT,
      });
    }

    await this.verifyMetricListed(TOTAL_NUMBER_OF_CHATS_GRAPH_LABEL);
    await expect(this.totalNumberOfChatsGraph.locator('.recharts-bar-rectangle').filter({ visible: true })).toHaveCount(
      0,
      { timeout: ACTION_TIMEOUT },
    );

    const EMPTY_METRICS: [Locator, string][] = [
      [this.feedbackCard, FEEDBACK_CARD_LABEL],
      [this.themesInPeriodCard, THEMES_IN_PERIOD_CARD_LABEL],
      [this.topAfterActionsCard, TOP_AFTER_ACTIONS_CARD_LABEL],
    ];
    for (const [item, label] of EMPTY_METRICS) {
      await this.verifyGridCardHeader(item, label);
      await expect(item.locator('.overview-secondary-card__empty')).toHaveText(NO_DATA, {
        timeout: ACTION_TIMEOUT,
      });
    }

    await this.verifyGridCardHeader(this.statusesCard, STATUSES_CARD_LABEL);
    await expect(this.statusesCard.locator('.overview-secondary-card__row-label')).toHaveText(
      [...STATUSES_CARD_ITEMS],
      { timeout: ACTION_TIMEOUT },
    );
    await expect(this.statusesCard.locator('.overview-secondary-card__row-percent')).toHaveText(
      STATUSES_CARD_ITEMS.map(() => '0.0%'),
      { timeout: ACTION_TIMEOUT },
    );
    await expect(this.statusesCard.locator('.overview-secondary-card__row-count')).toHaveText(
      STATUSES_CARD_ITEMS.map(() => '0'),
      { timeout: ACTION_TIMEOUT },
    );
  }

  async verifyThemesInPeriodCard(): Promise<void> {
    await this.verifyGridCardHeader(this.themesInPeriodCard, THEMES_IN_PERIOD_CARD_LABEL);

    await expect(this.themesInPeriodCardDropdown).toBeVisible();
    await this.themesInPeriodCardDropdown.click();
    await expect(this.page.getByRole('option')).toHaveText([...THEMES_IN_PERIOD_CARD_DROPDOWN_OPTIONS]);
    await this.page.keyboard.press('Escape');
    await expect(this.page.getByRole('option')).toBeHidden();

    if (await this.verifyEmptyGridCard(this.themesInPeriodCard)) return;

    await this.verifyGridCardRows(this.themesInPeriodCard);
  }

  async alterCountThemesInPeriod(): Promise<void> {
    const current = String(Number.parseInt(await this.themesInPeriodCardDropdown.innerText(), 10));

    const updated = THEMES_IN_PERIOD_CARD_DROPDOWN_OPTIONS.find((option) => option !== current);
    if (!updated) throw new Error('there is no other themes-in-period count');

    await this.themesInPeriodCardDropdown.click();
    await this.page.getByRole('option', { name: updated, exact: true }).click();
    await expect
      .poll(async () => String(Number.parseInt(await this.themesInPeriodCardDropdown.innerText(), 10)))
      .toBe(updated);
  }

  async setPeriodDates(move: 'this' | 'prev' | 'next'): Promise<void> {
    const unit = await this.getSelectedPeriodUnit();

    if (move === 'this') {
      await this.thisPeriodButtons[unit].click();
      await this.verifyPeriodDates(
        this.getPeriodDates(await this.getSelectedPeriodUnit(unit === 'Period' ? 'Day' : unit)),
      );
    } else if (move === 'prev') {
      const since = await this.periodSinceDateInput.inputValue();
      await this.periodPrevButton.click();

      const dates = this.shiftedPeriodDates(unit, since, -1);
      await this.verifyPeriodDates(dates);
    } else if (move === 'next') {
      const since = await this.periodSinceDateInput.inputValue();
      await this.periodNextButton.click();

      const dates = this.shiftedPeriodDates(unit, since, 1);
      await this.verifyPeriodDates(dates);
    }
  }

  async selectPeriodRange({ since, until }: { since?: string; until?: string }): Promise<void> {
    if (since) await this.selectPeriodDate(this.periodSinceDateInput, since);
    if (until) await this.selectPeriodDate(this.periodUntilDateInput, until);
  }

  async verifyPeriodDateUnavailable(field: 'since' | 'until', date: string): Promise<void> {
    const lastAvailableDate = toDate(date);
    lastAvailableDate.setDate(lastAvailableDate.getDate() + (field === 'since' ? -1 : 1));
    const lastDateFormatted = formatDate(lastAvailableDate);

    await (field === 'since' ? this.periodSinceDateInput : this.periodUntilDateInput).click();
    await this.matchDateMonth(lastDateFormatted);
    await expect(
      this.page.getByRole('option', { name: `Choose ${labelOfDate(lastDateFormatted)}`, exact: true }),
    ).toBeVisible();
    await expect(this.page.getByRole('option', { name: `Choose ${labelOfDate(date)}`, exact: true })).toHaveCount(0);
    await expect(
      this.page.getByRole('button', { name: field === 'since' ? 'Next Month' : 'Previous Month' }),
    ).toBeHidden();
    await this.page.keyboard.press('Escape');
  }

  async verifyPeriodDates(
    input: { since: string; until: string } | { unit: Exclude<PeriodUnit, 'Period'>; date: string },
  ): Promise<void> {
    const { since, until } = 'unit' in input ? this.getPeriodDates(input.unit, toDate(input.date)) : input;
    await expect(this.periodSinceDateInput).toHaveValue(since);
    await expect(this.periodUntilDateInput).toHaveValue(until);

    const from = since.replace(/^0/, '').replace(/\.\d{4}$/, '');
    const till = until.replace(/^0/, '').replace(/\.\d{4}$/, '');
    await expect(
      this.totalNumberOfChatsGraph.getByRole('heading', { name: TOTAL_NUMBER_OF_CHATS_GRAPH_HEADING_REGEX }),
    ).toContainText(`per period ${from} to ${till}`);
  }

  async getSelectedPeriodUnit(unit?: PeriodUnit): Promise<PeriodUnit> {
    let selected: PeriodUnit | undefined;
    await expect
      .poll(async () => {
        const toggled: PeriodUnit[] = [];
        for (const periodUnit of PERIOD_UNITS) {
          if ((await this.periodUnitButtons[periodUnit].getAttribute('aria-pressed')) === 'true') {
            toggled.push(periodUnit);
          }
        }

        selected = toggled.length === 1 ? toggled[0] : undefined;
        return unit ? selected === unit : selected !== undefined;
      })
      .toBe(true);

    return selected!;
  }

  async selectPeriodUnit(unit: PeriodUnit, { waitUntilSaved = false } = {}): Promise<void> {
    if ((await this.getSelectedPeriodUnit()) === unit) return;
    if (unit === 'Period') {
      this.period = {
        since: await this.periodSinceDateInput.inputValue(),
        until: await this.periodUntilDateInput.inputValue(),
      };
    } else {
      this.period = undefined;
    }

    const prefsDate = waitUntilSaved
      ? this.page.waitForResponse(
          (response) =>
            response.url().endsWith(ANALYTICS_OVERVIEW_DATE_PREFERENCE_PATH) &&
            response.request().method() === 'POST' &&
            response.request().postDataJSON()?.unit === unit.toLowerCase(),
          { timeout: OVERVIEW_ANALYTICS_TIMEOUT },
        )
      : undefined;

    await this.periodUnitButtons[unit].click();
    await this.getSelectedPeriodUnit(unit);
    if (prefsDate) {
      expect((await prefsDate).ok()).toBeTruthy();
    }
  }

  async verifyPeriodUnit(unit: PeriodUnit): Promise<void> {
    await this.getSelectedPeriodUnit(unit);

    await expect(this.thisPeriodButtons[unit]).toBeVisible();
    await expect(this.periodPrevButton).toBeVisible({ visible: unit !== 'Period' });
    await expect(this.periodNextButton).toBeVisible({ visible: unit !== 'Period' });

    await this.verifyPeriodDates(this.getPeriodDates(unit));

    for (const lastPeriod of await this.main.locator('.kpi-value__period').all()) {
      await expect(lastPeriod).toHaveText(LAST_PERIOD_LABELS[unit]);
    }

    await this.verifyMetricListed(FEEDBACK_CARD_LABEL, { timeout: OVERVIEW_ANALYTICS_TIMEOUT });
    const lastPeriodFraction = this.feedbackCard.locator('.overview-secondary-card__previous');
    if (await lastPeriodFraction.count()) {
      await expect(lastPeriodFraction).toContainText(LAST_PERIOD_LABELS[unit]);
    }
  }

  private getGridCard(title: string): Locator {
    return this.main.locator('.overview-secondary-grid .card').filter({
      has: this.page.locator('.overview-secondary-card__header').getByText(title, { exact: true }),
    });
  }

  private async loadPreferences(): Promise<void> {
    const [prefs, units] = await Promise.all([
      this.page.waitForResponse(
        (response) =>
          response.url().includes(ANALYTICS_OVERVIEW_PREFERENCES_PATH) && response.request().method() === 'GET',
        { timeout: ACTION_TIMEOUT },
      ),
      this.page.waitForResponse(
        (response) =>
          response.url().includes(ANALYTICS_OVERVIEW_DATE_PREFERENCE_UNIT_PATH) &&
          response.request().method() === 'GET',
        { timeout: ACTION_TIMEOUT },
      ),
    ]);

    expect(prefs.ok()).toBeTruthy();
    expect(units.ok()).toBeTruthy();
  }

  private async loadRatingScale(): Promise<boolean> {
    const scores = await this.page.waitForResponse(
      (response) =>
        response.url().includes(ANALYTICS_OVERVIEW_BUEROKRATT_CHATS_DISTRIBUTION_PATH) &&
        response.request().method() === 'POST',
      { timeout: ACTION_TIMEOUT },
    );

    expect(scores.ok()).toBeTruthy();

    const json = await scores.json();
    const data = JSON.parse(json.response[0].result.value);

    expect(typeof data.is_five_scale).toBe('boolean');
    return data.is_five_scale;
  }

  private getMetricCard(label: string): Locator {
    if ((KPI_CARD_LABELS as readonly string[]).includes(label)) {
      return this.main.locator('.kpi-card').filter({ has: this.page.locator('.kpi-card__label', { hasText: label }) });
    }

    if (label === TOTAL_NUMBER_OF_CHATS_GRAPH_LABEL) return this.totalNumberOfChatsGraph;
    return this.getGridCard(label);
  }

  private async verifyPageMetrics(): Promise<void> {
    const metrics = await this.readModalEnabledMetrics();
    const GRAPH_AND_CARDS: [string, () => Promise<void>][] = [
      [TOTAL_NUMBER_OF_CHATS_GRAPH_LABEL, () => this.verifyTotalNumberOfChatsGraph()],
      [FEEDBACK_CARD_LABEL, () => this.verifyFeedbackCard()],
      [THEMES_IN_PERIOD_CARD_LABEL, () => this.verifyThemesInPeriodCard()],
      [STATUSES_CARD_LABEL, () => this.verifyStatusesCard()],
      [TOP_AFTER_ACTIONS_CARD_LABEL, () => this.verifyTopAfterActionsCard()],
    ];
    const unit = await this.getSelectedPeriodUnit();

    for (const label of KPI_CARD_LABELS) {
      if (!metrics.includes(label)) await this.verifyMetricHidden(label);
      else await this.verifyMetricCard(label, unit);
    }
    for (const block of GRAPH_AND_CARDS) {
      const [label, verify] = block;

      if (!metrics.includes(label)) await this.verifyMetricHidden(label);
      else await verify();
    }
  }

  private async readModalEnabledMetrics(): Promise<string[]> {
    await this.clickEditModal();

    const enabledMetrics: string[] = [];
    for (const metric of this.editModalDisplayedMetrics()) {
      if (await this.editModalMetricCheckbox(metric).isChecked()) enabledMetrics.push(metric);
    }

    await this.closeEditModal();

    return enabledMetrics;
  }

  private async verifyMetricCard(label: KpiLabel, unit: PeriodUnit): Promise<void> {
    const metricCard = await this.verifyMetricListed(label);

    await expect(metricCard.locator('.kpi-card__label')).toHaveText(label);
    if (label === 'Average waiting time') {
      await this.tooltip.verifyDisplayedFromIcon({
        icon: metricCard.locator('.kpi-card__info'),
        text: AVERAGE_WAITING_TIME_TOOLTIP,
      });
    }

    const trend = metricCard.locator('.kpi-value__trend');
    const lastPeriod = LAST_PERIOD_LABELS[unit];
    const value = KPI_CARD_VALUE_FORMATS[label];

    await expect(metricCard.getByRole('heading', { level: 2 })).toHaveText(value);

    await expect(metricCard.locator('.kpi-value__dot')).toHaveText('·');
    await expect(metricCard.locator('.kpi-value__period')).toHaveText(lastPeriod);
    await expect(metricCard.locator('.kpi-value__previous')).toHaveText(value);
    if (await trend.isVisible()) {
      const arrow = trend.locator('.icon');

      await expect(trend).toHaveText(INT_PERCENT_REGEX);
      await expect(arrow).toBeVisible();
    }
  }

  private async verifyTotalNumberOfChatsGraph(): Promise<void> {
    await this.verifyMetricListed(TOTAL_NUMBER_OF_CHATS_GRAPH_LABEL);

    await expect(
      this.totalNumberOfChatsGraph.getByRole('heading', { name: TOTAL_NUMBER_OF_CHATS_GRAPH_HEADING_REGEX }),
    ).toBeVisible();
    for (const label of TOTAL_NUMBER_OF_CHATS_GRAPH_LEGEND_LABELS) {
      await expect(
        this.totalNumberOfChatsGraph.locator('.overview-bar-chart__legend-label', { hasText: label }),
      ).toBeVisible();
    }

    await expect(this.totalNumberOfChatsGraph.locator('svg.recharts-surface')).toBeVisible();
    await expect(this.totalNumberOfChatsGraph.locator('.recharts-cartesian-grid-horizontal line')).not.toHaveCount(0);

    const unit = await this.getSelectedPeriodUnit();
    const labelsXAxis = this.totalNumberOfChatsGraph.locator('.recharts-xAxis .recharts-cartesian-axis-tick-value');
    const labelsYAxis = this.totalNumberOfChatsGraph.locator('.recharts-yAxis .recharts-cartesian-axis-tick-value');
    const labelRegexXAxis =
      unit === 'Day'
        ? TOTAL_NUMBER_OF_CHATS_GRAPH_TIME_X_AXIS_LABEL_REGEX
        : TOTAL_NUMBER_OF_CHATS_GRAPH_DATE_X_AXIS_LABEL_REGEX;
    const graphBox = this.totalNumberOfChatsGraph.locator('.recharts-bar-rectangle').filter({ visible: true }).first();
    const hoverBox = this.totalNumberOfChatsGraph.locator('.recharts-tooltip-wrapper');
    const items = hoverBox.locator('.recharts-tooltip-item');

    await expect(labelsXAxis.first()).toHaveText(labelRegexXAxis);
    for (const label of await labelsXAxis.all()) await expect(label).toHaveText(labelRegexXAxis);
    await expect(labelsYAxis.first()).toHaveText('0');
    for (const label of await labelsYAxis.all()) await expect(label).toHaveText(INT_REGEX);

    const total = Number.parseInt(await this.totalNumberOfChatsGraph.getByRole('heading').innerText(), 10);
    if (total === 0) return;

    await expect(graphBox).toBeVisible();
    await graphBox.hover();
    await expect(hoverBox.locator('.recharts-tooltip-label')).toHaveText(
      unit === 'Day'
        ? TOTAL_NUMBER_OF_CHATS_GRAPH_TIME_X_AXIS_LABEL_REGEX
        : TOTAL_NUMBER_OF_CHATS_GRAPH_TOOLTIP_DATE_REGEX,
    );
    await expect(items.locator('.recharts-tooltip-item-value')).toHaveText([INT_REGEX, INT_REGEX]);
    await expect(items.locator('.recharts-tooltip-item-name')).toHaveText([
      ...TOTAL_NUMBER_OF_CHATS_GRAPH_TOOLTIP_SERIES_LABELS,
    ]);
  }

  private async verifyFeedbackCard(): Promise<void> {
    await this.verifyGridCardHeader(this.feedbackCard, FEEDBACK_CARD_LABEL, { timeout: OVERVIEW_ANALYTICS_TIMEOUT });
    if (await this.verifyEmptyGridCard(this.feedbackCard)) return;

    await expect(this.feedbackCard.locator('.overview-secondary-card__value')).toHaveText(DECIMAL_PERCENT_REGEX);

    const thisPeriodFraction = this.feedbackCard.locator('.overview-secondary-card__ratio');
    await expect(thisPeriodFraction.locator('.icon')).toBeVisible();
    await expect(thisPeriodFraction).toHaveText(FRACTION_REGEX);

    const lastPeriodFraction = this.feedbackCard.locator('.overview-secondary-card__previous');
    if (await lastPeriodFraction.count()) {
      const unit = await this.getSelectedPeriodUnit();
      const text = new RegExp(`^${LAST_PERIOD_LABELS[unit]} ${FRACTION_REGEX.source.slice(1, -1)}$`);

      await expect(lastPeriodFraction).toHaveText(text);
    }

    await expect(this.feedbackCard.locator('.overview-secondary-card__distribution')).toBeVisible();
    await this.verifyGridCardRows(this.feedbackCard);
  }

  private async verifyStatusesCard(): Promise<void> {
    await this.verifyGridCardHeader(this.statusesCard, STATUSES_CARD_LABEL);
    if (await this.verifyEmptyGridCard(this.statusesCard)) return;

    await this.verifyGridCardRows(this.statusesCard);
  }

  private async verifyTopAfterActionsCard(): Promise<void> {
    await this.verifyGridCardHeader(this.topAfterActionsCard, TOP_AFTER_ACTIONS_CARD_LABEL);
    if (await this.verifyEmptyGridCard(this.topAfterActionsCard)) return;

    await this.verifyGridCardRows(this.topAfterActionsCard);
  }

  private async verifyEmptyGridCard(card: Locator): Promise<boolean> {
    if ((await card.locator('.overview-secondary-card__empty').count()) === 0) return false;

    await expect(card.locator('.overview-secondary-card__empty')).toHaveText(NO_DATA);
    return true;
  }

  private async verifyGridCardHeader(
    card: Locator,
    label: string,
    { timeout = ACTION_TIMEOUT }: { timeout?: number } = {},
  ): Promise<void> {
    await this.verifyMetricListed(label, { timeout });
    await expect(
      card.locator('.overview-secondary-card__header').getByText(label, {
        exact: true,
      }),
    ).toBeVisible();
  }

  private async verifyGridCardRows(card: Locator): Promise<void> {
    const isAfterActions = card === this.topAfterActionsCard;
    const items = isAfterActions
      ? card.locator('.overview-secondary-card__follow-up-row')
      : card.locator('.overview-secondary-card__row');

    if (card === this.feedbackCard) {
      await expect(card.locator('.overview-secondary-card__row-label')).toHaveText([
        ...(this.fivePointRatingEnabled
          ? FEEDBACK_CARD_05_POINT_SCALE_LABEL_BUCKETS
          : FEEDBACK_CARD_10_POINT_SCALE_LABEL_BUCKETS),
      ]);
    }
    if (card === this.themesInPeriodCard) {
      const maxItems = Number.parseInt(await this.themesInPeriodCardDropdown.innerText(), 10);

      expect(THEMES_IN_PERIOD_CARD_DROPDOWN_OPTIONS).toContain(String(maxItems));
      expect(await items.count()).toBeLessThanOrEqual(maxItems);
    }
    if (card === this.statusesCard) {
      await expect(card.locator('.overview-secondary-card__row-label')).toHaveText([...STATUSES_CARD_ITEMS], {
        timeout: ACTION_TIMEOUT,
      });
    }

    for (const item of await items.all()) {
      const label = isAfterActions
        ? 'span:not(.overview-secondary-card__follow-up-count)'
        : '.overview-secondary-card__row-label';
      const count = isAfterActions
        ? '.overview-secondary-card__follow-up-count'
        : '.overview-secondary-card__row-count';

      await expect(item.locator(label)).toHaveText(/\S/);
      await expect(item.locator(count)).toHaveText(INT_REGEX);
      if (!isAfterActions) {
        await expect(item.locator('.progress-bar')).toBeVisible();
        if (card === this.themesInPeriodCard) {
          await expect(item.locator('.overview-secondary-card__row-percent')).toHaveText(INT_PERCENT_REGEX);
        }
        if (card === this.statusesCard) {
          await expect(item.locator('.overview-secondary-card__row-percent')).toHaveText(DECIMAL_PERCENT_REGEX);
        }
      }
    }
  }

  private async verifyMetricListed(
    label: string,
    { timeout = ACTION_TIMEOUT }: { timeout?: number } = {},
  ): Promise<Locator> {
    const metricCard = this.getMetricCard(label);
    await expect(metricCard).toBeVisible({ timeout });

    return metricCard;
  }

  private async verifyMetricHidden(label: string): Promise<void> {
    await expect(this.getMetricCard(label)).toHaveCount(0, { timeout: ACTION_TIMEOUT });
  }

  private editModalDisplayedMetrics(): string[] {
    const excludedKpiLabel = this.fivePointRatingEnabled ? 'Net promoter score (NPS)' : 'Positive feedback (%)';
    return [
      ...KPI_CARD_LABELS.filter((label) => label !== excludedKpiLabel),
      TOTAL_NUMBER_OF_CHATS_GRAPH_LABEL,
      FEEDBACK_CARD_LABEL,
      STATUSES_CARD_LABEL,
      THEMES_IN_PERIOD_CARD_LABEL,
      TOP_AFTER_ACTIONS_CARD_LABEL,
    ];
  }

  private editModalMetricCheckbox(label: string): Locator {
    return this.editModal
      .locator('.checkbox__item')
      .filter({ has: this.page.getByText(label, { exact: true }) })
      .locator('input[type="checkbox"]');
  }

  private getPeriodDates(unit: PeriodUnit, date = new Date()): { since: string; until: string } {
    if (unit === 'Period') {
      return this.period ?? this.getPeriodDates('Month', date);
    } else if (unit === 'Month') {
      return {
        since: formatDate(new Date(date.getFullYear(), date.getMonth(), 1)),
        until: formatDate(new Date(date.getFullYear(), date.getMonth() + 1, 0)),
      };
    } else if (unit === 'Week') {
      return {
        since: formatDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() + 6) % 7))),
        until: formatDate(
          new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() + 6) % 7) + 6),
        ),
      };
    } else {
      return {
        since: formatDate(date),
        until: formatDate(date),
      };
    }
  }

  private async selectPeriodDate(input: Locator, date: string): Promise<void> {
    await input.click();
    await this.matchDateMonth(date);

    await this.page.getByRole('option', { name: `Choose ${labelOfDate(date)}`, exact: true }).click();
    await expect(this.page.getByRole('listbox', { name: /^month / })).toBeHidden();
  }

  private shiftedPeriodDates(unit: PeriodUnit, since: string, move: -1 | 1): { since: string; until: string } {
    const date = toDate(since);

    if (unit === 'Month') {
      date.setMonth(date.getMonth() + move);
    } else if (unit === 'Week') {
      date.setDate(date.getDate() + move * 7);
    } else if (unit === 'Day') {
      date.setDate(date.getDate() + move);
    }

    const dates = this.getPeriodDates(unit, date);

    return dates;
  }

  private async matchDateMonth(date: string): Promise<void> {
    const monthList = this.page.getByRole('listbox', { name: /^month / });
    await expect(monthList).toBeVisible();

    const thisDate = toDate(date);
    for (let i = 0; i < 6; i++) {
      const label = (await monthList.getAttribute('aria-label')) ?? '';
      const [, year, month] = label.match(/^month\s+(\d{4})-(\d{2})$/) ?? [];

      if (Number(year) === thisDate.getFullYear() && Number(month) === thisDate.getMonth() + 1) return;
      if (i === 5) {
        const [, month, year] = date.split('.');
        await expect(monthList).toHaveAttribute('aria-label', new RegExp(`^month\\s+${year}-${month}$`));
      }

      const thisMonth = Number(year) * 12 + Number(month);
      const thatMonth = thisDate.getFullYear() * 12 + thisDate.getMonth() + 1;
      await this.page.getByRole('button', { name: thisMonth > thatMonth ? 'Previous Month' : 'Next Month' }).click();

      await expect(monthList).not.toHaveAttribute('aria-label', label);
    }
  }

  private async loadPage(): Promise<void> {
    await waitForAnalyticsOverviewReady(this.page);
  }
}
