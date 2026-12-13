/**
 * API Repository implementation for AWS API Gateway + Lambda + DynamoDB
 * Implements IRepository<T> with fetch calls and proper error handling
 */

import { ApiError, BaseEntity, IRepository, RepositoryOptions } from '../types/repository'

interface ErrorResponse {
  message?: string
  error?: string
  statusCode?: number
}

export class ApiRepository<T extends BaseEntity> implements IRepository<T> {
  private baseUrl: string
  private namespace: string
  private singleton: boolean

  constructor(baseUrl: string, namespace: string, options: RepositoryOptions = {}) {
    this.baseUrl = baseUrl.replace(/\/+$/, '')
    this.namespace = namespace
    this.singleton = Boolean(options.singleton)
  }

  private get url(): string {
    return `${this.baseUrl}/${this.namespace}`
  }

  private async handleResponse<TResponse>(response: Response): Promise<TResponse> {
    if (!response.ok) {
      let errorMessage = response.statusText || 'Request failed'
      let statusCode = response.status
      try {
        const text = await response.text()
        if (text) {
          try {
            const parsed = JSON.parse(text) as ErrorResponse
            errorMessage = parsed.message || parsed.error || errorMessage
            statusCode = parsed.statusCode ?? statusCode
          } catch {
            errorMessage = text
          }
        }
      } catch {
        // Keep default status text
      }

      const apiError: ApiError = {
        name: 'ApiError',
        message: errorMessage,
        statusCode,
      }
      throw apiError
    }

    const contentType = response.headers.get('content-type')
    if (contentType && contentType.includes('application/json')) {
      return (await response.json()) as TResponse
    }
    const text = await response.text()
    return (text ? JSON.parse(text) : null) as TResponse
  }

  async getAll(_namespace: string): Promise<T[]> {
    const response = await fetch(this.url)

    if (response.status === 404) {
      return []
    }

    if (this.singleton) {
      const result = await this.handleResponse<T | T[] | null>(response)
      if (!result) return []
      return Array.isArray(result) ? result : [result]
    }

    const items = await this.handleResponse<T[] | null>(response)
    return items ?? []
  }

  async getById(_namespace: string, id: string): Promise<T | null> {
    const targetUrl = this.singleton ? this.url : `${this.url}/${encodeURIComponent(id)}`
    const response = await fetch(targetUrl)

    if (response.status === 404) {
      return null
    }

    return await this.handleResponse<T | null>(response)
  }

  async create(_namespace: string, item: T): Promise<T> {
    const method = this.singleton ? 'PUT' : 'POST'
    const response = await fetch(this.url, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(item),
    })

    return await this.handleResponse<T>(response)
  }

  async update(_namespace: string, item: T): Promise<T> {
    const targetUrl = this.singleton
      ? this.url
      : `${this.url}/${encodeURIComponent(item.id || '')}`

    const response = await fetch(targetUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(item),
    })

    return await this.handleResponse<T>(response)
  }

  async delete(_namespace: string, id: string): Promise<void> {
    const response = await fetch(`${this.url}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })

    if (response.status === 404) {
      return
    }

    await this.handleResponse<void>(response)
  }
}
