import { AdminFixtures, SkmDomainSnapshot } from '@utils/interfaces';

type SkmConfigurationSnapshotResolver = () => SkmDomainSnapshot | undefined;

export function skmConfigurationCleanup(resolveSnapshot: SkmConfigurationSnapshotResolver) {
  return async ({ skmConfigurationPage }: Pick<AdminFixtures, 'skmConfigurationPage'>): Promise<void> => {
    const snapshot = resolveSnapshot();

    if (!snapshot) {
      return;
    }

    await skmConfigurationPage.open();
    await skmConfigurationPage.selectDomain(snapshot.domainName);
    await skmConfigurationPage.applySettings(snapshot.settings);
    await skmConfigurationPage.saveSettings();
    await skmConfigurationPage.assertSaveWasConfirmed();
  };
}
