/**
 * Service factory that routes to API or localStorage based on VITE_API_URL
 */

import { BaseEntity, IRepository, RepositoryOptions } from '../types/repository'
import { ApiRepository } from './ApiRepository'
import { LocalStorageRepository } from './LocalStorageRepository'

/**
 * Creates the appropriate repository based on environment configuration.
 * Returns ApiRepository when VITE_API_URL is defined, LocalStorageRepository otherwise.
 */
export function createRepository<T extends BaseEntity>(
  namespace: string,
  options: RepositoryOptions = {}
): IRepository<T> {
  const apiUrl = import.meta.env.VITE_API_URL

  if (apiUrl) {
    return new ApiRepository<T>(apiUrl, namespace, options)
  }

  return new LocalStorageRepository<T>(namespace, options)
}
