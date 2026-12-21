import { expect, test as playwright } from '@playwright/test';

import {
  ChatbotAppearanceAndBehaviorPage,
  ChatbotEmergencyNoticesPage,
  ChatbotFeedbackPage,
  ChatbotSettingsPage,
  ChatbotWelcomeMessagePage,
} from '@page-objects/administration';
import { AnalyticsChatsPage, AnalyticsFeedbackPage, AnalyticsOverviewPage } from '@page-objects/analytics';
import { ActiveChatsPage, HistoryPage, PendingChatsPage, UnansweredChatsPage } from '@page-objects/chats';
import { LandingPage } from '@page-objects/landing';
import { Header, SideMenu } from '@page-objects/layout';
import {
  AnonymizerPage,
  ChatAnalysisPage,
  DeleteConversationsPage,
  MultiDomainsPage,
  OfficeOpeningHoursPage,
  SessionLengthPage,
  SkmConfigurationPage,
  UsersPage,
} from '@page-objects/settings';
import { WidgetPage } from '@page-objects/widget';
import { seedEnglishLocale } from '@utils/helpers';
import { AdminFixtures, CustomerFixtures } from '@utils/interfaces';

export const test = playwright.extend<AdminFixtures & CustomerFixtures>({
  page: async ({ page }, use) => {
    const originalGoto = page.goto.bind(page);
    page.goto = async (url, options = {}) => originalGoto(url, { waitUntil: 'domcontentloaded', ...options });

    await use(page);
  },
  header: async ({ page }, use) => use(new Header(page)),
  sideMenu: async ({ page }, use) => use(new SideMenu(page)),
  landingPage: async ({ page }, use) => use(new LandingPage(page)),
  unansweredChatsPage: async ({ page }, use) => use(new UnansweredChatsPage(page)),
  activeChatsPage: async ({ page }, use) => use(new ActiveChatsPage(page)),
  pendingChatsPage: async ({ page }, use) => use(new PendingChatsPage(page)),
  historyPage: async ({ page }, use) => use(new HistoryPage(page)),
  analyticsOverviewPage: async ({ page }, use) => use(new AnalyticsOverviewPage(page)),
  analyticsChatsPage: async ({ page }, use) => use(new AnalyticsChatsPage(page)),
  analyticsFeedbackPage: async ({ page }, use) => use(new AnalyticsFeedbackPage(page)),
  usersPage: async ({ page }, use) => use(new UsersPage(page)),
  chatbotSettingsPage: async ({ page }, use) => use(new ChatbotSettingsPage(page)),
  chatbotWelcomeMessagePage: async ({ page }, use) => use(new ChatbotWelcomeMessagePage(page)),
  chatbotAppearanceAndBehaviorPage: async ({ page }, use) => use(new ChatbotAppearanceAndBehaviorPage(page)),
  chatbotEmergencyNoticesPage: async ({ page }, use) => use(new ChatbotEmergencyNoticesPage(page)),
  chatbotFeedbackPage: async ({ page }, use) => use(new ChatbotFeedbackPage(page)),
  chatAnalysisPage: async ({ page }, use) => use(new ChatAnalysisPage(page)),
  officeOpeningHoursPage: async ({ page }, use) => use(new OfficeOpeningHoursPage(page)),
  sessionLengthPage: async ({ page }, use) => use(new SessionLengthPage(page)),
  skmConfigurationPage: async ({ page }, use) => use(new SkmConfigurationPage(page)),
  deleteConversationsPage: async ({ page }, use) => use(new DeleteConversationsPage(page)),
  anonymizerPage: async ({ page }, use) => use(new AnonymizerPage(page)),
  multiDomainsPage: async ({ page }, use) => use(new MultiDomainsPage(page)),
  customerPage: async ({ browser }, use) => {
    const newContext = await browser.newContext();

    try {
      await seedEnglishLocale(newContext);
      await use(await newContext.newPage());
    } finally {
      await newContext.close();
    }
  },
  widgetPage: async ({ customerPage }, use) => use(new WidgetPage(customerPage)),
});

export { expect };
