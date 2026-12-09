"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ApiError, ApiResult } from "@/types";

interface ApiQueryState<T> {
  data: T | null;
  error: ApiError | null;
  isLoading: boolean;
}

/**
 * Minimal client-side data hook for service calls that return ApiResult<T>.
 * Pass a stable (memoized) fetcher. Re-runs when the fetcher changes.
 */
export function useApiQuery<T>(fetcher: () => Promise<ApiResult<T>>) {
  const [state, setState] = useState<ApiQueryState<T>>({ data: null, error: null, isLoading: true });
  const requestId = useRef(0);

  const run = useCallback(async () => {
    const current = ++requestId.current;
    const result = await fetcher();
    if (current !== requestId.current) return;
    setState(
      result.ok
        ? { data: result.data, error: null, isLoading: false }
        : { data: null, error: result.error, isLoading: false },
    );
  }, [fetcher]);

  useEffect(() => {
    void run();
    return () => {
      requestId.current += 1;
    };
  }, [run]);

  const refetch = useCallback(() => {
    setState((previous) => ({ ...previous, isLoading: true }));
    return run();
  }, [run]);

  return { ...state, refetch };
}
