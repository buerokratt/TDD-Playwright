import { uniqueSuffix } from './shared-data';

export function createSkmAgentName(prefix = 'autotest-agent-'): string {
  return `${prefix}${uniqueSuffix()}`;
}
