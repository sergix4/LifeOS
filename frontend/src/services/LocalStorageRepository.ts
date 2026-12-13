/**
 * LocalStorage repository implementation
 * Persists data using localStorage with namespaced keys
 */

import { ApiError, BaseEntity, IRepository, RepositoryOptions } from '../types/repository'

export class LocalStorageRepository<T extends BaseEntity> implements IRepository<T> {
  private namespace: string
  private storageKey: string
  private singleton: boolean

  constructor(namespace: string, options: RepositoryOptions = {}) {
    this.namespace = namespace
    this.storageKey = `lifeos:${namespace}`
    this.singleton = Boolean(options.singleton)
  }

  private getStorageItem(key: string): string | null {
    try {
      return localStorage.getItem(key)
    } catch (error) {
      throw this.createStorageError('READ', error)
    }
  }

  private setStorageItem(key: string, data: string): void {
    try {
      localStorage.setItem(key, data)
    } catch (error) {
      throw this.createStorageError('WRITE', error)
    }
  }

  private createStorageError(operation: 'READ' | 'WRITE', error: unknown): ApiError {
    const quotaExceeded = error instanceof DOMException && error.name === 'QuotaExceededError'
    return {
      name: 'StorageError',
      message: quotaExceeded
        ? `localStorage quota exceeded during ${operation} operation`
        : `localStorage ${operation} error`,
      statusCode: 500,
    }
  }

  async getAll(_namespace: string): Promise<T[]> {
    const raw = this.getStorageItem(this.storageKey)
    if (!raw) return []
    const parsed = JSON.parse(raw) as T | T[]
    return Array.isArray(parsed) ? parsed : [parsed]
  }

  async getById(_namespace: string, id: string): Promise<T | null> {
    const items = await this.getAll(this.namespace)
    if (this.singleton) {
      return items[0] ?? null
    }
    return items.find((item) => item.id === id) ?? null
  }

  async create(_namespace: string, item: T): Promise<T> {
    const now = new Date().toISOString()
    const newItem: T = {
      ...item,
      id: item.id || crypto.randomUUID(),
      createdAt: item.createdAt || now,
      updatedAt: now,
    }

    if (this.singleton) {
      this.setStorageItem(this.storageKey, JSON.stringify([newItem]))
      return newItem
    }

    const items = await this.getAll(this.namespace)
    const existingIndex = items.findIndex((i) => i.id === newItem.id)
    if (existingIndex !== -1) {
      items[existingIndex] = newItem
    } else {
      items.push(newItem)
    }
    this.setStorageItem(this.storageKey, JSON.stringify(items))

    return newItem
  }

  async update(_namespace: string, item: T): Promise<T> {
    const now = new Date().toISOString()

    if (this.singleton) {
      const updatedItem: T = {
        ...item,
        id: item.id || 'default',
        createdAt: item.createdAt || now,
        updatedAt: now,
      }
      this.setStorageItem(this.storageKey, JSON.stringify([updatedItem]))
      return updatedItem
    }

    const items = await this.getAll(this.namespace)
    const index = items.findIndex((i) => i.id === item.id)

    if (index === -1) {
      const notFoundError: ApiError = {
        name: 'NotFoundError',
        message: `${this.namespace} not found`,
        statusCode: 404,
      }
      throw notFoundError
    }

    const updatedItem: T = {
      ...item,
      updatedAt: now,
    }

    items[index] = updatedItem
    this.setStorageItem(this.storageKey, JSON.stringify(items))

    return updatedItem
  }

  async delete(_namespace: string, id: string): Promise<void> {
    const items = await this.getAll(this.namespace)
    const filtered = items.filter((i) => i.id !== id)
    this.setStorageItem(this.storageKey, JSON.stringify(filtered))
  }
}
