import { AdminFixtures, WorkingTimeDomainSnapshot } from '@utils/interfaces';

type WorkingTimeSnapshotsResolver = () => WorkingTimeDomainSnapshot[] | undefined;

export function officeOpeningHoursCleanup(resolveSnapshots: WorkingTimeSnapshotsResolver) {
  return async ({ officeOpeningHoursPage }: Pick<AdminFixtures, 'officeOpeningHoursPage'>): Promise<void> => {
    const snapshots = resolveSnapshots();

    if (!snapshots) {
      return;
    }

    await officeOpeningHoursPage.restoreSettings(snapshots);
  };
}
