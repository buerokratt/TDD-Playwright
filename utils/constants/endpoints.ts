import { URLS } from '@utils/env';

// ACCOUNTS

export const CSA_ACTIVITY_URL = `${URLS.api}/accounts/customer-support-activity`;

export const WIDGET_DATA_URL = `${URLS.api}/accounts/widget-data`;

// CONFIGS

export const CHAT_ANALYSIS_URL = `${URLS.api}/configs/chat-analysis`;
export const CHAT_ANALYSIS_READ_PATH = 'configs/analysis/chat-analysis';
export const CHAT_ANALYSIS_READ_URL = `${URLS.api}/${CHAT_ANALYSIS_READ_PATH}`;
export const CHAT_ANALYSIS_TRANSFER_PATH = 'configs/transfer/chat-analysis';

export const ORGANIZATION_WORKING_TIME_URL = `${URLS.api}/configs/organization-working-time`;
export const ORGANIZATION_WORKING_TIME_TRANSFER_PATH = 'configs/transfer/organization-working-time';

export const SKM_CONFIG_PATH = 'configs/skm-config';
export const SKM_TRANSFER_PATH = 'configs/transfer/skm-config';

export const ANONYMIZER_CONFIG_PATH = 'configs/anonymizer';
export const ANONYMIZER_TRANSFER_PATH = 'configs/transfer/anonymizer';

export const WIDGET_DOMAINS_PATH = 'configs/widget-domains';
export const WIDGET_DOMAINS_URL = `${URLS.api}/${WIDGET_DOMAINS_PATH}`;

// AGENTS, CHATS

export const ENDED_CHATS_PATH = 'agents/chats/ended';

export const CHAT_END_URL = `${URLS.api}/chats/end`;

export const CHAT_MEASUREMENTS_PATH = 'chats/quality/measurements';

// FORWARDS

export const FORWARD_TO_BACKOFFICE_PATH = 'forwards/forward-to-backoffice';

// AUTH

export const USER_INFO_URL = `${URLS.api}/auth/jwt/userinfo`;
