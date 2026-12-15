import { AnonymizerSettings } from './anonymizer-settings.interface';

export interface AnonymizerDomainSnapshot {
  readonly domainName: string;
  readonly settings: AnonymizerSettings;
}
