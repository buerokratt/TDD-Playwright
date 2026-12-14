export interface UserInfo {
  readonly displayName: string;
  readonly fullName: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly csaTitle: string;
  readonly csaEmail: string;
  readonly authorities: readonly string[];
  readonly idCode: string;
  readonly login: string;
  readonly authMethod: string;
  readonly JWTExpirationTimestamp: number;
  readonly JWTCreated: number;
}
