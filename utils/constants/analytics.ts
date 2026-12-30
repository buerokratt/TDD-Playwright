export const PERIOD_UNITS = ['Day', 'Week', 'Month', 'Period'] as const;
export type PeriodUnit = (typeof PERIOD_UNITS)[number];

export const THIS_PERIOD_LABELS: Record<PeriodUnit, string> = {
  Day: 'This day',
  Week: 'This week',
  Month: 'This month',
  Period: 'This day',
};
export const LAST_PERIOD_LABELS: Record<PeriodUnit, string> = {
  Day: 'Last day',
  Week: 'Last week',
  Month: 'Last month',
  Period: 'Previous period',
};

export const KPI_CARD_LABELS = [
  'Total number of chats',
  'Average waiting time',
  'Positive feedback (%)',
  'Net promoter score (NPS)',
  'Bürokratt answered',
  'CSA answered',
  'Redirected',
  'Left without an answer',
] as const;
export type KpiLabel = (typeof KPI_CARD_LABELS)[number];

export const EDIT_MODAL_DESCRIPTION = 'Toggle the components on or off to see metric specific details.';
export const AVERAGE_WAITING_TIME_TOOLTIP =
  'Average time it takes for an advisor to respond to a user after the chat is forwarded to them. If advisor availability is not selected, “N/A” is shown.';
export const TOTAL_NUMBER_OF_CHATS_GRAPH_LABEL = 'Total number of chats as a graph';
export const TOTAL_NUMBER_OF_CHATS_GRAPH_LEGEND_LABELS = ['Bürokratt answered', 'CSA answered'] as const;
export const TOTAL_NUMBER_OF_CHATS_GRAPH_TOOLTIP_SERIES_LABELS = ['burokratt', 'csa'] as const;
export const TOTAL_NUMBER_OF_CHATS_GRAPH_TOOLTIP_DATE_REGEX = /^\d{2}-\d{2}-\d{4}$/;
export const TOTAL_NUMBER_OF_CHATS_GRAPH_TIME_X_AXIS_LABEL_REGEX = /^\d{2}:\d{2}$/;
export const TOTAL_NUMBER_OF_CHATS_GRAPH_DATE_X_AXIS_LABEL_REGEX = /^\d{2}\.\d{2}$/;
export const FEEDBACK_CARD_LABEL = 'Feedback';
export const FEEDBACK_CARD_05_POINT_SCALE_LABEL_BUCKETS = ['5', '4', '3', '2', '1'] as const;
export const FEEDBACK_CARD_10_POINT_SCALE_LABEL_BUCKETS = ['9-10', '7-8', '5-6', '3-4', '0-2'] as const;
export const THEMES_IN_PERIOD_CARD_LABEL = 'Most popular themes in period';
export const THEMES_IN_PERIOD_CARD_DROPDOWN_OPTIONS = ['3', '5', '10'] as const;
export const STATUSES_CARD_LABEL = 'Completed statuses';
export const STATUSES_CARD_ITEMS = [
  'Client left with an answer',
  'Customer left without an answer',
  'Terminated for an unspecified reason',
  'Accepted answer',
  'Hate speech',
  'Other reasons',
  'Answered in other channel',
] as const;
export const TOP_AFTER_ACTIONS_CARD_LABEL = 'Top after-actions';
export const NO_DATA = 'No data';

export const PERIOD_DATE_INPUT_REGEX = /^\d{2}\.\d{2}\.\d{4}$/;
export const TOTAL_NUMBER_OF_CHATS_GRAPH_HEADING_REGEX = /\d+ of chats per period \d{1,2}\.\d{2} to \d{1,2}\.\d{2}/;
export const INT_REGEX = /^\d+$/;
export const INT_PERCENT_REGEX = /^\d+%$/;
export const DECIMAL_PERCENT_REGEX = /^\d+\.\d%$/;
export const FRACTION_REGEX = /^\d+\/\d+$/;

export const KPI_CARD_EMPTY_VALUE_FORMATS: Record<KpiLabel, string> = {
  'Total number of chats': '0',
  'Average waiting time': '0 s',
  'Positive feedback (%)': '0.0%',
  'Net promoter score (NPS)': '0.0',
  'Bürokratt answered': '0.0%',
  'CSA answered': '0.0%',
  'Redirected': '0.0%',
  'Left without an answer': '0.0%',
};
export const KPI_CARD_VALUE_FORMATS: Record<KpiLabel, RegExp> = {
  'Total number of chats': INT_REGEX,
  'Average waiting time': /^(?:\d+ s|N\/A)$/,
  'Positive feedback (%)': DECIMAL_PERCENT_REGEX,
  'Net promoter score (NPS)': /^-?\d+\.\d$/,
  'Bürokratt answered': DECIMAL_PERCENT_REGEX,
  'CSA answered': DECIMAL_PERCENT_REGEX,
  'Redirected': DECIMAL_PERCENT_REGEX,
  'Left without an answer': DECIMAL_PERCENT_REGEX,
};
