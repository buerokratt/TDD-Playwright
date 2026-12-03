import { AdminFixtures, SkmDomainSnapshot } from '@utils/interfaces';

type SkmSnapshotResolver = () => SkmDomainSnapshot | undefined;

export function skmConfigurationCleanup(resolveSnapshot: SkmSnapshotResolver) {
  return async ({ skmConfigurationPage }: Pick<AdminFixtures, 'skmConfigurationPage'>): Promise<void> => {
    const snapshot = resolveSnapshot();

    if (!snapshot) {
      return;
    }

    await skmConfigurationPage.open();
    await skmConfigurationPage.selectDomainTab(await skmConfigurationPage.domainTabIndex(snapshot.domainName));
    await skmConfigurationPage.applySettings(snapshot.settings);
    await skmConfigurationPage.saveSettings();
    await skmConfigurationPage.assertSaveWasConfirmed();
  };
}
