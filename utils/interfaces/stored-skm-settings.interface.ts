export interface StoredSkmSettings {
  readonly azureAgentName: string;
  readonly azureAgentType: string;
  readonly azureAgenticMaxOutputTokens: string;
  readonly azureAgenticUseStructuredInputs: 'true' | 'false';
  readonly azureClientIdIsSet: 'true' | 'false';
  readonly azureClientSecretIsSet: 'true' | 'false';
}
