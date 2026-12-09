/**
 * All mock dates are written relative to this fixed instant. When mock data
 * is seeded in the browser, every date is shifted by whole days so that the
 * anchor lands on "today" (see rebaseMockDates). Keeps files deterministic
 * while the demo always looks current.
 */
export const MOCK_ANCHOR = "2026-12-09T12:00:00.000Z";

const DAY = 86_400_000;
const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

function shiftValue(value: unknown, offsetMs: number): unknown {
  if (typeof value === "string") {
    return ISO_DATE_TIME.test(value) ? new Date(Date.parse(value) + offsetMs).toISOString() : value;
  }
  if (Array.isArray(value)) return value.map((item) => shiftValue(item, offsetMs));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shiftValue(item, offsetMs)]));
  }
  return value;
}

/** Whole-day offset from the anchor to `now` (local calendar days). */
export function mockDayOffset(now: Date = new Date()): number {
  const anchor = new Date(MOCK_ANCHOR);
  const startOf = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  return Math.round((startOf(now) - startOf(anchor)) / DAY);
}

/** Shift every ISO date-time string in the data so the anchor becomes today. Browser-only. */
export function rebaseMockDates<T>(data: T, now: Date = new Date()): T {
  const offset = mockDayOffset(now) * DAY;
  return offset === 0 ? data : (shiftValue(data, offset) as T);
}
