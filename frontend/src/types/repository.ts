/**
 * Repository interface for data access layer
 */

export interface BaseEntity {
  id?: string
  createdAt?: string
  updatedAt?: string
}

export interface RepositoryOptions {
  singleton?: boolean
}

export interface IRepository<T extends BaseEntity> {
  getAll(namespace: string): Promise<T[]>
  getById(namespace: string, id: string): Promise<T | null>
  create(namespace: string, item: T): Promise<T>
  update(namespace: string, item: T): Promise<T>
  delete(namespace: string, id: string): Promise<void>
}

export interface ApiError extends Error {
  statusCode?: number
  message: string
}
