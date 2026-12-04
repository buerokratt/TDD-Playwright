import { AdminFixtures, AnonymizerDomainSnapshot } from '@utils/interfaces';

type AnonymizerSnapshotsResolver = () => AnonymizerDomainSnapshot[] | undefined;

export function anonymizerCleanup(resolveSnapshots: AnonymizerSnapshotsResolver) {
  return async ({ anonymizerPage }: Pick<AdminFixtures, 'anonymizerPage'>): Promise<void> => {
    const snapshots = resolveSnapshots();

    if (!snapshots) {
      return;
    }

    await anonymizerPage.open();

    for (const { domainName, settings } of snapshots) {
      await anonymizerPage.selectDomain(domainName);
      await anonymizerPage.applySettings(settings);
      await anonymizerPage.saveSettings();
      await anonymizerPage.assertSaveWasConfirmed();
    }
  };
}
