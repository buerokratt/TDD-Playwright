import type {
  ChatbotAppearanceAndBehaviorPage,
  ChatbotEmergencyNoticesPage,
  ChatbotFeedbackPage,
  ChatbotSettingsPage,
  ChatbotWelcomeMessagePage,
} from '@page-objects/administration';
import type { AnalyticsChatsPage, AnalyticsFeedbackPage, AnalyticsOverviewPage } from '@page-objects/analytics';
import type { ActiveChatsPage, HistoryPage, PendingChatsPage, UnansweredChatsPage } from '@page-objects/chats';
import type { LandingPage } from '@page-objects/landing';
import type { Header, SideMenu } from '@page-objects/layout';
import type {
  AnonymizerPage,
  ChatAnalysisPage,
  DeleteConversationsPage,
  MultiDomainsPage,
  OfficeOpeningHoursPage,
  SessionLengthPage,
  SkmConfigurationPage,
  UsersPage,
} from '@page-objects/settings';

export interface AdminFixtures {
  readonly header: Header;
  readonly sideMenu: SideMenu;
  readonly landingPage: LandingPage;
  readonly unansweredChatsPage: UnansweredChatsPage;
  readonly activeChatsPage: ActiveChatsPage;
  readonly pendingChatsPage: PendingChatsPage;
  readonly historyPage: HistoryPage;
  readonly analyticsOverviewPage: AnalyticsOverviewPage;
  readonly analyticsChatsPage: AnalyticsChatsPage;
  readonly analyticsFeedbackPage: AnalyticsFeedbackPage;
  readonly usersPage: UsersPage;
  readonly chatbotSettingsPage: ChatbotSettingsPage;
  readonly chatbotWelcomeMessagePage: ChatbotWelcomeMessagePage;
  readonly chatbotAppearanceAndBehaviorPage: ChatbotAppearanceAndBehaviorPage;
  readonly chatbotEmergencyNoticesPage: ChatbotEmergencyNoticesPage;
  readonly chatbotFeedbackPage: ChatbotFeedbackPage;
  readonly chatAnalysisPage: ChatAnalysisPage;
  readonly officeOpeningHoursPage: OfficeOpeningHoursPage;
  readonly sessionLengthPage: SessionLengthPage;
  readonly skmConfigurationPage: SkmConfigurationPage;
  readonly deleteConversationsPage: DeleteConversationsPage;
  readonly anonymizerPage: AnonymizerPage;
  readonly multiDomainsPage: MultiDomainsPage;
}
