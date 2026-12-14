import { AdminFixtures, AnalysedConversation } from '@utils/interfaces';

type AnalysedConversationResolver = () => AnalysedConversation | undefined;

export function conversationAnalysisCleanup(resolveAnalysed: AnalysedConversationResolver) {
  return async ({ historyPage }: Pick<AdminFixtures, 'historyPage'>): Promise<void> => {
    const analysed = resolveAnalysed();

    if (!analysed) {
      return;
    }

    await historyPage.open();
    await historyPage.openConversationDetails(analysed.conversationId);
    await historyPage.clearAnalysisSelections(analysed.analysis);
  };
}
