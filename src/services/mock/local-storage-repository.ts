import { appConfig } from "@/config";
import { storage } from "@/lib/storage";
import { generateId, sleep } from "@/lib/utils";
import type { BaseEntity, CreateInput, EntityId, ListParams, UpdateInput } from "@/types";
import { rebaseMockDates } from "@/mocks/anchor";
import { applyListParams } from "../api/query";
import type { Repository } from "../api/repository";
import { fail, ok } from "../api/result";

interface MockRepositoryOptions {
  /** Prefix used for generated ids, e.g. "led". */
  idPrefix: string;
  latencyMs?: number;
}

/**
 * localStorage-backed Repository<T>. Seeds itself from mock data on first use
 * (and whenever appConfig.mockDataVersion changes). Simulates network latency.
 */
export function createLocalStorageRepository<T extends BaseEntity>(
  resource: string,
  seed: readonly T[],
  { idPrefix, latencyMs = appConfig.api.mockLatencyMs }: MockRepositoryOptions,
): Repository<T> {
  const key = `${appConfig.storageKeys.dataPrefix}${resource}`;

  function ensureSeeded(): void {
    const version = storage.get<number | null>(appConfig.storageKeys.dataVersion, null);
    if (version !== appConfig.mockDataVersion) {
      storage.clearPrefix(appConfig.storageKeys.dataPrefix);
      storage.set(appConfig.storageKeys.dataVersion, appConfig.mockDataVersion);
    }
    if (storage.get<T[] | null>(key, null) === null) {
      // Shift seed dates so the mock "today" is the real today.
      storage.set(key, rebaseMockDates(seed));
    }
  }

  function read(): T[] {
    ensureSeeded();
    return storage.get<T[]>(key, rebaseMockDates([...seed]));
  }

  function write(items: T[]): boolean {
    return storage.set(key, items);
  }

  const delay = () => sleep(latencyMs);
  const notFound = (id: EntityId) => fail("NOT_FOUND", `${resource} item "${id}" was not found.`, { status: 404 });
  const storageError = () => fail("STORAGE_ERROR", "Could not save to local storage.");

  return {
    resource,

    async list(params?: ListParams<T>) {
      await delay();
      return ok(applyListParams(read(), params));
    },

    async getAll() {
      await delay();
      return ok(read());
    },

    async getById(id) {
      await delay();
      const item = read().find((entry) => entry.id === id);
      return item ? ok(item) : notFound(id);
    },

    async create(input: CreateInput<T>) {
      await delay();
      const now = new Date().toISOString();
      const item = { ...input, id: generateId(idPrefix), createdAt: now, updatedAt: now } as T;
      return write([item, ...read()]) ? ok(item) : storageError();
    },

    async update(id, input: UpdateInput<T>) {
      await delay();
      const items = read();
      const index = items.findIndex((entry) => entry.id === id);
      const existing = items[index];
      if (!existing) return notFound(id);
      const updated: T = { ...existing, ...input, id, updatedAt: new Date().toISOString() };
      items[index] = updated;
      return write(items) ? ok(updated) : storageError();
    },

    async remove(id) {
      await delay();
      const items = read();
      const next = items.filter((entry) => entry.id !== id);
      if (next.length === items.length) return notFound(id);
      return write(next) ? ok({ id }) : storageError();
    },
  };
}

/** Wipe all mock data so it re-seeds on next access. */
export function resetMockData(): void {
  storage.clearPrefix(appConfig.storageKeys.dataPrefix);
  storage.remove(appConfig.storageKeys.dataVersion);
}
