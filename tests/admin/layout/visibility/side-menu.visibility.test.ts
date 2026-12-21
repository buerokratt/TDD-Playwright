import { test } from '@setup/test-setup';

test.describe('SIDE MENU', { tag: ['@LAYOUT', '@VISIBILITY'] }, () => {
  test(
    'the side menu lists every page when landing page is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ landingPage, sideMenu }) => {
      await landingPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "Unanswered (...)" is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ unansweredChatsPage, sideMenu }) => {
      await unansweredChatsPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "Active (...)" is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ activeChatsPage, sideMenu }) => {
      await activeChatsPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "Pending (...)" is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ pendingChatsPage, sideMenu }) => {
      await pendingChatsPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "History" is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ historyPage, sideMenu }) => {
      await historyPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "Overview" is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ analyticsOverviewPage, sideMenu }) => {
      await analyticsOverviewPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "Chats" is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ analyticsChatsPage, sideMenu }) => {
      await analyticsChatsPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "Feedback" (analytics) is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ analyticsFeedbackPage, sideMenu }) => {
      await analyticsFeedbackPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "Users" is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ usersPage, sideMenu }) => {
      await usersPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "Settings" is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ chatbotSettingsPage, sideMenu }) => {
      await chatbotSettingsPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "Welcome Message" is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ chatbotWelcomeMessagePage, sideMenu }) => {
      await chatbotWelcomeMessagePage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "Appearance and behavior" is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ chatbotAppearanceAndBehaviorPage, sideMenu }) => {
      await chatbotAppearanceAndBehaviorPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "Emergency notices" is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ chatbotEmergencyNoticesPage, sideMenu }) => {
      await chatbotEmergencyNoticesPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "Feedback" (administration) is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ chatbotFeedbackPage, sideMenu }) => {
      await chatbotFeedbackPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "Chat analysis" is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ chatAnalysisPage, sideMenu }) => {
      await chatAnalysisPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "Office opening hours" is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ officeOpeningHoursPage, sideMenu }) => {
      await officeOpeningHoursPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "Session length" is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ sessionLengthPage, sideMenu }) => {
      await sessionLengthPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "SKM Configuration" is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ skmConfigurationPage, sideMenu }) => {
      await skmConfigurationPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "Delete Conversations" is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ deleteConversationsPage, sideMenu }) => {
      await deleteConversationsPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "Anonymizer" is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ anonymizerPage, sideMenu }) => {
      await anonymizerPage.open();
      await sideMenu.list();
    },
  );

  test(
    'the side menu lists every page when "Multi-Domains" is open',
    { annotation: { type: 'NO KIWI TEST CASE' } },
    async ({ multiDomainsPage, sideMenu }) => {
      await multiDomainsPage.open();
      await sideMenu.list();
    },
  );
});
