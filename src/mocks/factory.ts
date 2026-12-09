import { MOCK_ANCHOR } from "./anchor";

/** Deterministic PRNG (mulberry32) so generated mock data is identical on every build. */
export function createRng(seed: number) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
  return {
    next,
    int: (min: number, max: number) => Math.floor(next() * (max - min + 1)) + min,
    chance: (probability: number) => next() < probability,
    pick: <T>(items: readonly T[]): T => {
      const item = items[Math.floor(next() * items.length)];
      if (item === undefined) throw new Error("pick() called with an empty list");
      return item;
    },
    weighted: <T>(entries: readonly (readonly [T, number])[]): T => {
      const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
      let roll = next() * total;
      for (const [value, weight] of entries) {
        roll -= weight;
        if (roll <= 0) return value;
      }
      const last = entries[entries.length - 1];
      if (!last) throw new Error("weighted() called with no entries");
      return last[0];
    },
  };
}

const anchorMs = Date.parse(MOCK_ANCHOR);
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** ISO string `days` before the anchor at a given UTC hour/minute. */
export function daysAgo(days: number, hour = 10, minute = 0): string {
  const date = new Date(anchorMs - days * DAY);
  date.setUTCHours(hour, minute, 0, 0);
  return date.toISOString();
}

export function daysAhead(days: number, hour = 10, minute = 0): string {
  return daysAgo(-days, hour, minute);
}

export function hoursAgo(hours: number): string {
  return new Date(anchorMs - hours * HOUR).toISOString();
}

/** Clamp an ISO date so it is never after the anchor. */
export function notAfterAnchor(iso: string): string {
  return Date.parse(iso) > anchorMs ? new Date(anchorMs - HOUR).toISOString() : iso;
}

export function addDays(iso: string, days: number): string {
  return new Date(Date.parse(iso) + days * DAY).toISOString();
}

export function isAfterAnchor(iso: string): boolean {
  return Date.parse(iso) > anchorMs;
}
