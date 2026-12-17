import { AdminFixtures, AnonymizerDomainSnapshot } from '@utils/interfaces';

export async function anonymizerCleanup(
  anonymizerPage: AdminFixtures['anonymizerPage'],
  snapshots: AnonymizerDomainSnapshot[] | undefined,
): Promise<void> {
  if (!snapshots) return;

  await anonymizerPage.open();
  for (const { domainName, settings } of snapshots) {
    await anonymizerPage.selectDomain(domainName);
    if (JSON.stringify(await anonymizerPage.readSettings()) === JSON.stringify(settings)) continue;

    await anonymizerPage.applySettings(settings);
    await anonymizerPage.verifySave();
  }
}
