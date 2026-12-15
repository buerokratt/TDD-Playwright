export const ADMIN_PERSONAL_CODE = '60001017869';
export const ADMIN_PHONE_NUMBER = '68000769';

export const USERS_TABLE_COLUMNS = [
  'Name',
  'ID code',
  'Role',
  'Domains',
  'Display Name',
  'User title',
  'Status',
  'Status clarification',
  'E-mail',
  'Department',
];

export const USERS_TABLE_FILTERABLE_COLUMNS = [
  'Name',
  'ID code',
  'Role',
  'Display Name',
  'User title',
  'E-mail',
  'Department',
];

export const USERS_TABLE_RESULT_COUNTS = ['10', '20', '30', '40', '50'];

export const USER_ROLES = [
  'Administrator',
  'Service manager',
  'Customer support',
  'Chatbot trainer',
  'Analyst',
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const USER_REQUIRED_FIELDS = ['First- and lastname', 'User role(s)', 'Display Name', 'E-mail'];

export const REQUIRED_USER_FIELD_MESSAGE = 'Required';

export const INVALID_USER_ID_CODE_MESSAGE = 'Invalid Id Code';

export const INVALID_USER_EMAIL_MESSAGE = 'Invalid email';
