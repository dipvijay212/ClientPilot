import type { SortDirection } from "./common";

/** Standard envelope returned by every service call (mock or HTTP). */
export interface ApiSuccess<T> {
  ok: true;
  data: T;
}

export interface ApiFailure {
  ok: false;
  error: ApiError;
}

export type ApiResult<T> = ApiSuccess<T> | ApiFailure;

export type ApiErrorCode =
  | "NETWORK_ERROR"
  | "TIMEOUT"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "SERVER_ERROR"
  | "STORAGE_ERROR"
  | "CANCELLED"
  | "UNKNOWN";

export interface ApiError {
  code: ApiErrorCode;
  message: string;
  status?: number;
  details?: Record<string, string[]>;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface ListParams<T> extends PaginationParams {
  search?: string;
  sortBy?: keyof T & string;
  sortDirection?: SortDirection;
  filters?: Partial<Record<keyof T & string, string | number | boolean>>;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
