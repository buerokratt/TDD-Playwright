import { SkmFormSettings } from './skm-form-settings.interface';

export interface SkmDomainSnapshot {
  readonly domainIndex: number;
  readonly settings: SkmFormSettings;
}
