// Feature: lifeos, Property 10: Service Layer interface transparency

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import fc from 'fast-check'
import { BaseEntity } from '../types/repository'
import { ApiRepository } from './ApiRepository'
import { LocalStorageRepository } from './LocalStorageRepository'

interface TestEntity extends BaseEntity {
  id: string
  title: string
}

class MockLocalStorage implements Storage {
  private store: Record<string, string> = {}

  get length(): number {
    return Object.keys(this.store).length
  }

  clear(): void {
    this.store = {}
  }

  getItem(key: string): string | null {
    return this.store[key] ?? null
  }

  key(index: number): string | null {
    return Object.keys(this.store)[index] ?? null
  }

  removeItem(key: string): void {
    delete this.store[key]
  }

  setItem(key: string, value: string): void {
    this.store[key] = value
  }
}

class MockFetchAdapter {
  private store: Record<string, TestEntity[]> = {}
  private originalFetch: typeof globalThis.fetch | undefined

  get(namespace: string): TestEntity[] {
    return this.store[namespace] || []
  }

  set(namespace: string, items: TestEntity[]): void {
    this.store[namespace] = items
  }

  clear(): void {
    this.store = {}
  }

  setup(): void {
    this.originalFetch = globalThis.fetch
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString()
      const method = init?.method || 'GET'
      const urlObj = new URL(url, 'http://localhost')
      const pathParts = urlObj.pathname.split('/').filter(Boolean)
      const namespace = pathParts[0] || ''
      const id = pathParts[1]

      if (method === 'GET' && !id) {
        return new Response(JSON.stringify(this.get(namespace)), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }

      if (method === 'GET' && id) {
        const found = this.get(namespace).find((i) => i.id === id)
        if (!found) {
          return new Response(JSON.stringify({ message: 'Not found' }), {
            status: 404,
            headers: { 'Content-Type': 'application/json' },
          })
        }
        return new Response(JSON.stringify(found), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }

      if (method === 'POST') {
        const body = init?.body ? (JSON.parse(init.body.toString()) as TestEntity) : ({} as TestEntity)
        const items = this.get(namespace)
        const created: TestEntity = {
          ...body,
          id: body.id || crypto.randomUUID(),
          createdAt: body.createdAt || new Date().toISOString(),
        }
        items.push(created)
        this.set(namespace, items)
        return new Response(JSON.stringify(created), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }

      if (method === 'PUT' && id) {
        const body = init?.body ? (JSON.parse(init.body.toString()) as TestEntity) : ({} as TestEntity)
        const items = this.get(namespace)
        const index = items.findIndex((i) => i.id === id)
        if (index === -1) {
          return new Response(JSON.stringify({ message: 'Not found' }), {
            status: 404,
            headers: { 'Content-Type': 'application/json' },
          })
        }
        items[index] = {
          ...body,
          id,
          updatedAt: new Date().toISOString(),
        }
        this.set(namespace, items)
        return new Response(JSON.stringify(items[index]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }

      if (method === 'DELETE' && id) {
        const filtered = this.get(namespace).filter((i) => i.id !== id)
        this.set(namespace, filtered)
        return new Response(null, { status: 200 })
      }

      return new Response(JSON.stringify({ message: 'Not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      })
    }) as typeof globalThis.fetch
  }

  teardown(): void {
    if (this.originalFetch) {
      globalThis.fetch = this.originalFetch
    }
  }
}

describe('Property 10: Service Layer interface transparency', () => {
  const namespaces = [
    'tasks',
    'calendar-events',
    'routines',
    'monthly-cycles',
    'finance-profiles',
    'expenses',
  ]

  let mockLocalStorage: MockLocalStorage
  let mockFetch: MockFetchAdapter

  beforeEach(() => {
    mockLocalStorage = new MockLocalStorage()
    mockFetch = new MockFetchAdapter()

    Object.defineProperty(window, 'localStorage', {
      value: mockLocalStorage,
      writable: true,
    })

    mockFetch.clear()
    mockFetch.setup()
  })

  afterEach(() => {
    mockFetch.teardown()
  })

  it('produces identical Promise shapes across CRUD operations in both adapters', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...namespaces),
        fc.uuid(),
        fc.string({ minLength: 1, maxLength: 30 }),
        fc.string({ minLength: 1, maxLength: 30 }),
        async (namespace, id, initialTitle, updatedTitle) => {
          mockFetch.clear()
          mockLocalStorage.clear()

          const apiRepo = new ApiRepository<TestEntity>('http://localhost', namespace)
          const localRepo = new LocalStorageRepository<TestEntity>(namespace)
          const item: TestEntity = { id, title: initialTitle }

          const [apiCreated, localCreated] = await Promise.all([
            apiRepo.create(namespace, item),
            localRepo.create(namespace, item),
          ])
          expect(apiCreated.id).toBe(localCreated.id)
          expect(apiCreated.title).toBe(localCreated.title)

          const [apiAll, localAll] = await Promise.all([
            apiRepo.getAll(namespace),
            localRepo.getAll(namespace),
          ])
          expect(apiAll).toHaveLength(1)
          expect(localAll).toHaveLength(1)
          expect(apiAll[0].id).toBe(localAll[0].id)

          const [apiOne, localOne] = await Promise.all([
            apiRepo.getById(namespace, id),
            localRepo.getById(namespace, id),
          ])
          expect(apiOne?.id).toBe(localOne?.id)

          const [apiUpdated, localUpdated] = await Promise.all([
            apiRepo.update(namespace, { ...apiCreated, title: updatedTitle }),
            localRepo.update(namespace, { ...localCreated, title: updatedTitle }),
          ])
          expect(apiUpdated.title).toBe(localUpdated.title)

          await Promise.all([apiRepo.delete(namespace, id), localRepo.delete(namespace, id)])
          const [apiAfter, localAfter] = await Promise.all([
            apiRepo.getAll(namespace),
            localRepo.getAll(namespace),
          ])
          expect(apiAfter).toHaveLength(0)
          expect(localAfter).toHaveLength(0)
        }
      ),
      { numRuns: 100 }
    )
  })
})
