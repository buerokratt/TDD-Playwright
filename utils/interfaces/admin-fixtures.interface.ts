import type { ActiveChatsPage, HistoryPage, PendingChatsPage, UnansweredChatsPage } from '@page-objects/chats';
import type { Header, SideMenu } from '@page-objects/menu';
import type { NewServicePage, ServicesOverviewPage } from '@page-objects/services';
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
  readonly unansweredChatsPage: UnansweredChatsPage;
  readonly activeChatsPage: ActiveChatsPage;
  readonly pendingChatsPage: PendingChatsPage;
  readonly historyPage: HistoryPage;
  readonly servicesOverviewPage: ServicesOverviewPage;
  readonly newServicePage: NewServicePage;
  readonly usersPage: UsersPage;
  readonly chatAnalysisPage: ChatAnalysisPage;
  readonly officeOpeningHoursPage: OfficeOpeningHoursPage;
  readonly sessionLengthPage: SessionLengthPage;
  readonly deleteConversationsPage: DeleteConversationsPage;
  readonly anonymizerPage: AnonymizerPage;
  readonly multiDomainsPage: MultiDomainsPage;
  readonly skmConfigurationPage: SkmConfigurationPage;
}
