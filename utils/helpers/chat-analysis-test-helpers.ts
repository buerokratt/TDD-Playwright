import { Page, expect } from '@playwright/test';

import { CHAT_ANALYSIS_LABEL_SECTIONS, CHAT_ANALYSIS_READ_URL, CHAT_ANALYSIS_URL } from '@utils/constants';
import { AdminFixtures, ChatAnalysisConfig, ChatAnalysisDomainSnapshot } from '@utils/interfaces';

import { asUniqueNames } from './shared-helpers';

type Labels = string | string[];
type LabelsResolver = Labels | (() => Labels | Promise<Labels>);
type ChatAnalysisSnapshotResolver = () => ChatAnalysisDomainSnapshot | undefined;
type DomainNameResolver = () => string | undefined;

export async function readChatAnalysisConfig(page: Page, domainId: string): Promise<ChatAnalysisConfig> {
  const response = await page.request.get(CHAT_ANALYSIS_READ_URL, { params: { domain: domainId } });

  expect(
    response.ok(),
    `The back office failed to return the chat analysis settings for domain "${domainId}" (${response.status()})`,
  ).toBeTruthy();

  const { response: config } = (await response.json()) as { response: ChatAnalysisConfig };

  return config;
}

export function chatAnalysisConfigRestore(resolveSnapshot: ChatAnalysisSnapshotResolver) {
  return async ({ page }: { page: Page }): Promise<void> => {
    const snapshot = resolveSnapshot();

    if (!snapshot) {
      return;
    }

    const response = await page.request.post(CHAT_ANALYSIS_URL, {
      data: { ...snapshot.config, domainUuid: [snapshot.domainId] },
    });

    expect(
      response.ok(),
      `The back office refused to restore the settings of domain "${snapshot.domainId}" (${response.status()})`,
    ).toBeTruthy();
  };
}

export function chatAnalysisCleanup(resolveDomain: DomainNameResolver, resolveLabels: LabelsResolver) {
  return async ({ chatAnalysisPage }: Pick<AdminFixtures, 'chatAnalysisPage'>): Promise<void> => {
    const domain = resolveDomain();
    const labels = asUniqueNames(typeof resolveLabels === 'function' ? await resolveLabels() : resolveLabels);

    if (!domain || !labels.length) {
      return;
    }

    await chatAnalysisPage.open();
    await chatAnalysisPage.selectDomain(domain);
    await chatAnalysisPage.enableAnalysis();

    let removedAny = false;

    for (const section of CHAT_ANALYSIS_LABEL_SECTIONS) {
      for (const label of labels) {
        if (await chatAnalysisPage.hasLabel(section.title, label)) {
          await chatAnalysisPage.deleteLabel(section.title, label);
          removedAny = true;
        }
      }
    }

    if (removedAny) {
      await chatAnalysisPage.saveSettings();
      await chatAnalysisPage.assertSaveWasConfirmed();
    }
  };
}
