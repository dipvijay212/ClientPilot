import type {
  ApiResult,
  BaseEntity,
  CreateInput,
  EntityId,
  ListParams,
  PaginatedResponse,
  UpdateInput,
} from "@/types";

/**
 * Contract every data source implements. Features depend on this interface
 * only, so swapping mock localStorage for a real backend is a config change.
 */
export interface Repository<T extends BaseEntity> {
  readonly resource: string;
  list(params?: ListParams<T>): Promise<ApiResult<PaginatedResponse<T>>>;
  getAll(): Promise<ApiResult<T[]>>;
  getById(id: EntityId): Promise<ApiResult<T>>;
  create(input: CreateInput<T>): Promise<ApiResult<T>>;
  update(id: EntityId, input: UpdateInput<T>): Promise<ApiResult<T>>;
  remove(id: EntityId): Promise<ApiResult<{ id: EntityId }>>;
}
