import { appConfig } from "@/config";
import type { BaseEntity } from "@/types";
import type { Repository } from "./api/repository";
import { createHttpRepository } from "./http/http-repository";
import { createLocalStorageRepository } from "./mock/local-storage-repository";

interface RepositoryDefinition<T extends BaseEntity> {
  resource: string;
  idPrefix: string;
  seed: readonly T[];
}

/**
 * The only place that decides between mock and real data sources.
 * Controlled by NEXT_PUBLIC_USE_MOCK_API.
 */
export function createRepository<T extends BaseEntity>({
  resource,
  idPrefix,
  seed,
}: RepositoryDefinition<T>): Repository<T> {
  return appConfig.api.useMock
    ? createLocalStorageRepository<T>(resource, seed, { idPrefix })
    : createHttpRepository<T>(resource);
}
