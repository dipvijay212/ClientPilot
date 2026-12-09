"use client";

import { useEffect, useState } from "react";

/**
 * Current time in ms, refreshed every `intervalMs`. Keeps render pure (no
 * Date.now() during render). Use only in components that render on the client
 * after data loads, so the server and client values never need to match.
 */
export function useNow(intervalMs = 60_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}
