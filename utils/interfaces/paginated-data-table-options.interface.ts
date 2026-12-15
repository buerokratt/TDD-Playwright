import { Locator } from '@playwright/test';

export interface PaginatedDataTableOptions {
  readonly table: Locator;
  readonly defaultPageSize?: string;
  readonly pageSizeSelect?: Locator;
}
