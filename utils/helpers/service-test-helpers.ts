import { AdminFixtures } from '@utils/interfaces';

import { asUniqueNames } from './shared-helpers';

type ServiceNames = string | string[];
type ServiceNamesResolver = ServiceNames | (() => ServiceNames | Promise<ServiceNames>);

export function serviceCleanup(resolveNames: ServiceNamesResolver) {
  return async ({ servicesOverviewPage }: Pick<AdminFixtures, 'servicesOverviewPage'>): Promise<void> => {
    const names = asUniqueNames(typeof resolveNames === 'function' ? await resolveNames() : resolveNames);

    if (!names.length) {
      return;
    }

    await servicesOverviewPage.open();

    for (const name of names) {
      await servicesOverviewPage.deleteServiceIfExists(name);
    }
  };
}
