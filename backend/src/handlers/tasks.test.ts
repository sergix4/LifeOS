import { beforeEach, describe, expect, it, vi } from 'vitest'
import { docClient } from '../utils/dynamodb'
import { handler as createTask } from './createTask/index'
import { handler as getTasks } from './getTasks/index'
import { handler as updateTask } from './updateTask/index'
import { handler as deleteTask } from './deleteTask/index'

const expectCorsHeaders = (headers: Record<string, string>) => {
  expect(headers['Access-Control-Allow-Origin']).toBe('*')
  expect(headers['Access-Control-Allow-Headers']).toBe('Content-Type,Authorization')
  expect(headers['Access-Control-Allow-Methods']).toBe('OPTIONS,POST,GET,PUT,DELETE')
}

describe('Tasks Lambda Handlers', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('createTask creates a task and returns 200 with CORS headers', async () => {
    const sendSpy = vi.spyOn(docClient, 'send').mockResolvedValue({} as never)

    const response = await createTask({
      body: JSON.stringify({
        title: 'Estudiar AWS SAM',
        description: 'Repasar templates',
        taskType: 'Estudio',
        dueDate: '2026-12-20',
        complexity: 7,
      }),
    })

    expect(response.statusCode).toBe(200)
    expectCorsHeaders(response.headers)
    const body = JSON.parse(response.body)
    expect(body.id).toBeTypeOf('string')
    expect(body.title).toBe('Estudiar AWS SAM')
    expect(body.complexity).toBe(7)
    expect(body.completed).toBe(false)
    expect(sendSpy).toHaveBeenCalledTimes(1)
  })

  it('createTask returns 400 on missing title or invalid complexity', async () => {
    const missingTitle = await createTask({
      body: JSON.stringify({
        taskType: 'Estudio',
        dueDate: '2026-12-20',
        complexity: 5,
      }),
    })
    expect(missingTitle.statusCode).toBe(400)
    expectCorsHeaders(missingTitle.headers)

    const badComplexity = await createTask({
      body: JSON.stringify({
        title: 'Tarea',
        taskType: 'Personal',
        dueDate: '2026-12-20',
        complexity: 12,
      }),
    })
    expect(badComplexity.statusCode).toBe(400)
    expectCorsHeaders(badComplexity.headers)
  })

  it('createTask returns 500 when DynamoDB fails', async () => {
    vi.spyOn(docClient, 'send').mockRejectedValue(new Error('DynamoDB down'))

    const response = await createTask({
      body: JSON.stringify({
        title: 'Tarea',
        taskType: 'Trabajo',
        dueDate: '2026-12-20',
        complexity: 4,
      }),
    })

    expect(response.statusCode).toBe(500)
    expectCorsHeaders(response.headers)
  })

  it('getTasks scans table and returns tasks with CORS headers', async () => {
    const mockTasks = [
      {
        id: 't1',
        title: 'Task 1',
        taskType: 'Personal',
        dueDate: '2026-12-20',
        complexity: 3,
        completed: false,
      },
    ]
    vi.spyOn(docClient, 'send').mockResolvedValue({ Items: mockTasks } as never)

    const response = await getTasks({})
    expect(response.statusCode).toBe(200)
    expectCorsHeaders(response.headers)
    expect(JSON.parse(response.body)).toEqual(mockTasks)
  })

  it('updateTask updates existing task and returns 404 when missing', async () => {
    vi.spyOn(docClient, 'send')
      .mockResolvedValueOnce({
        Item: {
          id: 't1',
          title: 'Old',
          taskType: 'Estudio',
          dueDate: '2026-12-20',
          complexity: 5,
          completed: false,
          createdAt: '2026-12-01T00:00:00.000Z',
          updatedAt: '2026-12-01T00:00:00.000Z',
        },
      } as never)
      .mockResolvedValueOnce({} as never)

    const updated = await updateTask({
      pathParameters: { id: 't1' },
      body: JSON.stringify({ completed: true, title: 'Updated' }),
    })

    expect(updated.statusCode).toBe(200)
    expectCorsHeaders(updated.headers)
    const parsed = JSON.parse(updated.body)
    expect(parsed.completed).toBe(true)
    expect(parsed.title).toBe('Updated')

    vi.spyOn(docClient, 'send').mockResolvedValueOnce({ Item: undefined } as never)
    const missing = await updateTask({
      pathParameters: { id: 'missing' },
      body: JSON.stringify({ completed: true }),
    })
    expect(missing.statusCode).toBe(404)
    expectCorsHeaders(missing.headers)
  })

  it('deleteTask deletes existing task and returns 404 when missing', async () => {
    vi.spyOn(docClient, 'send')
      .mockResolvedValueOnce({ Item: { id: 't1' } } as never)
      .mockResolvedValueOnce({} as never)

    const deleted = await deleteTask({ pathParameters: { id: 't1' } })
    expect(deleted.statusCode).toBe(200)
    expectCorsHeaders(deleted.headers)

    vi.spyOn(docClient, 'send').mockResolvedValueOnce({ Item: undefined } as never)
    const missing = await deleteTask({ pathParameters: { id: 'missing' } })
    expect(missing.statusCode).toBe(404)
    expectCorsHeaders(missing.headers)
  })
})
