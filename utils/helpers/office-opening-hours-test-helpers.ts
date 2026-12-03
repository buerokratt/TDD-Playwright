import { AdminFixtures, WorkingTimeDomainSnapshot } from '@utils/interfaces';

type WorkingTimeSnapshotsResolver = () => Record<string, WorkingTimeDomainSnapshot> | undefined;

export function officeOpeningHoursCleanup(resolveSnapshots: WorkingTimeSnapshotsResolver) {
  return async ({ officeOpeningHoursPage }: Pick<AdminFixtures, 'officeOpeningHoursPage'>): Promise<void> => {
    const snapshots = resolveSnapshots();

    if (snapshots) {
      await officeOpeningHoursPage.restoreSettings(snapshots);
    }
  };
}
