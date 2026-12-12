export interface HttpFailure {
  readonly status: number;
  readonly method: string;
  readonly url: string;
}
