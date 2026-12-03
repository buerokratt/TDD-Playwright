import { AdminFixtures, AnonymizerSettings } from '@utils/interfaces';

type AnonymizerSnapshotsResolver = () => Record<string, AnonymizerSettings> | undefined;

export function anonymizerCleanup(resolveSnapshots: AnonymizerSnapshotsResolver) {
  return async ({ anonymizerPage }: Pick<AdminFixtures, 'anonymizerPage'>): Promise<void> => {
    const snapshots = resolveSnapshots();

    if (!snapshots) {
      return;
    }

    for (const [domain, settings] of Object.entries(snapshots)) {
      await anonymizerPage.open();
      await anonymizerPage.selectDomain(domain);
      await anonymizerPage.applySettings(settings);
      await anonymizerPage.saveSettings();
      await anonymizerPage.assertSaveWasConfirmed();
    }
  };
}
