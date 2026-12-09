/**
 * Typed, SSR-safe Web Storage wrappers. All persistence in the frontend goes
 * through here so it can be swapped or cleared in one place.
 *
 * - `storage`: localStorage (survives browser restarts)
 * - `sessionStore`: sessionStorage (cleared when the tab/browser closes)
 */
export const isBrowser = (): boolean => typeof window !== "undefined";

export interface TypedStorage {
  get<T>(key: string, fallback: T): T;
  set<T>(key: string, value: T): boolean;
  remove(key: string): void;
  /** Remove every key that starts with the given prefix. */
  clearPrefix(prefix: string): void;
}

function createTypedStorage(resolve: () => Storage): TypedStorage {
  const backend = (): Storage | null => {
    if (!isBrowser()) return null;
    try {
      return resolve();
    } catch {
      return null;
    }
  };

  return {
    get<T>(key: string, fallback: T): T {
      const store = backend();
      if (!store) return fallback;
      try {
        const raw = store.getItem(key);
        return raw === null ? fallback : (JSON.parse(raw) as T);
      } catch {
        return fallback;
      }
    },

    set<T>(key: string, value: T): boolean {
      const store = backend();
      if (!store) return false;
      try {
        store.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },

    remove(key: string): void {
      backend()?.removeItem(key);
    },

    clearPrefix(prefix: string): void {
      const store = backend();
      if (!store) return;
      const keys: string[] = [];
      for (let i = 0; i < store.length; i += 1) {
        const key = store.key(i);
        if (key?.startsWith(prefix)) keys.push(key);
      }
      keys.forEach((key) => store.removeItem(key));
    },
  };
}

export const storage = createTypedStorage(() => window.localStorage);
export const sessionStore = createTypedStorage(() => window.sessionStorage);
