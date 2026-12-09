import type { ApiError, ApiErrorCode, ApiFailure, ApiResult, ApiSuccess } from "@/types";

export const ok = <T>(data: T): ApiSuccess<T> => ({ ok: true, data });

export const fail = (code: ApiErrorCode, message: string, extra?: Partial<ApiError>): ApiFailure => ({
  ok: false,
  error: { code, message, ...extra },
});

/** Convert any thrown value into a normalized ApiError. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof DOMException && error.name === "AbortError") {
    return { code: "TIMEOUT", message: "The request timed out." };
  }
  if (error instanceof TypeError) {
    return { code: "NETWORK_ERROR", message: "Network error. Check your connection." };
  }
  if (error instanceof Error) {
    return { code: "UNKNOWN", message: error.message };
  }
  return { code: "UNKNOWN", message: "An unexpected error occurred." };
}

/** Unwrap a result, throwing on failure. Useful inside try/catch UI handlers. */
export function unwrap<T>(result: ApiResult<T>): T {
  if (!result.ok) throw new Error(result.error.message);
  return result.data;
}
