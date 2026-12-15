import { SkmFormSettings } from './skm-form-settings.interface';

export interface SkmDomainSnapshot {
  readonly domainName: string;
  readonly settings: SkmFormSettings;
}
