import { ANONYMIZER_APPROACHES, ANONYMIZER_ENTITIES, AnonymizerApproach, AnonymizerEntity } from '@utils/constants';

import { uniqueSuffix } from './shared-data';

export function newWord(label: string): string {
  return `testword${label}${uniqueSuffix()}`;
}

export function followingApproach(current: AnonymizerApproach): AnonymizerApproach {
  return ANONYMIZER_APPROACHES[(ANONYMIZER_APPROACHES.indexOf(current) + 1) % ANONYMIZER_APPROACHES.length];
}

export function toggledEntities(current: readonly AnonymizerEntity[]): AnonymizerEntity[] {
  const [toggled] = ANONYMIZER_ENTITIES;

  const currentlySelected = new Set(current);
  if (currentlySelected.has(toggled)) {
    currentlySelected.delete(toggled);
  } else {
    currentlySelected.add(toggled);
  }

  return ANONYMIZER_ENTITIES.filter(currentlySelected.has, currentlySelected);
}
