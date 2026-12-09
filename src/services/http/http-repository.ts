import type { BaseEntity, CreateInput, EntityId, ListParams, PaginatedResponse, UpdateInput } from "@/types";
import { httpClient, type HttpClient } from "../api/http-client";
import type { Repository } from "../api/repository";

/** REST implementation of Repository<T> for the future backend. */
export function createHttpRepository<T extends BaseEntity>(
  resource: string,
  client: HttpClient = httpClient,
): Repository<T> {
  const base = `/${resource}`;

  return {
    resource,
    list: (params?: ListParams<T>) =>
      client.get<PaginatedResponse<T>>(base, {
        query: {
          page: params?.page,
          pageSize: params?.pageSize,
          search: params?.search,
          sortBy: params?.sortBy,
          sortDirection: params?.sortDirection,
          ...params?.filters,
        },
      }),
    getAll: () => client.get<T[]>(`${base}/all`),
    getById: (id: EntityId) => client.get<T>(`${base}/${encodeURIComponent(id)}`),
    create: (input: CreateInput<T>) => client.post<T>(base, input),
    update: (id: EntityId, input: UpdateInput<T>) => client.patch<T>(`${base}/${encodeURIComponent(id)}`, input),
    remove: (id: EntityId) => client.delete<{ id: EntityId }>(`${base}/${encodeURIComponent(id)}`),
  };
}
