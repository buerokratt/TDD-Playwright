import { WidgetDomain } from '@utils/interfaces';

import { uniqueSuffix } from './shared-data';

type DomainEntry = Pick<WidgetDomain, 'name' | 'url'>;

export function newDomain(label: string): DomainEntry {
  const name = `testdomain${label}${uniqueSuffix()}`;
  const url = newDomainUrl(name);

  return { name, url };
}

export function updatedDomain({ name: baseName }: DomainEntry): DomainEntry {
  const name = `${baseName}updated`;
  const url = newDomainUrl(name);

  return { name, url };
}

function newDomainUrl(name: string): string {
  return `https://${name.toLowerCase()}.buerokratt.ee`;
}
