import { beforeEach, describe, expect, it, vi } from 'vitest'
import { docClient } from '../utils/dynamodb'
import { handler as createCalendarEvent } from './createCalendarEvent/index'
import { handler as getCalendarEvents } from './getCalendarEvents/index'
import { handler as updateCalendarEvent } from './updateCalendarEvent/index'
import { handler as deleteCalendarEvent } from './deleteCalendarEvent/index'

const expectCorsHeaders = (headers: Record<string, string>) => {
  expect(headers['Access-Control-Allow-Origin']).toBe('*')
  expect(headers['Access-Control-Allow-Headers']).toBe('Content-Type,Authorization')
  expect(headers['Access-Control-Allow-Methods']).toBe('OPTIONS,POST,GET,PUT,DELETE')
}

describe('Calendar Event Lambda Handlers', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('createCalendarEvent validates and creates event with yearMonth', async () => {
    vi.spyOn(docClient, 'send').mockResolvedValue({} as never)

    const response = await createCalendarEvent({
      body: JSON.stringify({
        title: 'Clase de programación',
        startDatetime: '2026-12-15T15:00:00.000Z',
        endDatetime: '2026-12-15T17:00:00.000Z',
        eventType: 'Estudiantil',
      }),
    })

    expect(response.statusCode).toBe(200)
    expectCorsHeaders(response.headers)
    const body = JSON.parse(response.body)
    expect(body.yearMonth).toBe('2026-12')
    expect(body.eventType).toBe('Estudiantil')
  })

  it('createCalendarEvent rejects endDatetime <= startDatetime', async () => {
    const response = await createCalendarEvent({
      body: JSON.stringify({
        title: 'Reunión',
        startDatetime: '2026-12-15T15:00:00.000Z',
        endDatetime: '2026-12-15T14:00:00.000Z',
        eventType: 'Trabajo',
      }),
    })

    expect(response.statusCode).toBe(400)
    expectCorsHeaders(response.headers)
  })

  it('getCalendarEvents queries GSI when yearMonth is passed and scans otherwise', async () => {
    const sendSpy = vi
      .spyOn(docClient, 'send')
      .mockResolvedValueOnce({ Items: [{ id: 'e1' }] } as never)
      .mockResolvedValueOnce({ Items: [{ id: 'e2' }] } as never)

    const filtered = await getCalendarEvents({
      queryStringParameters: { yearMonth: '2026-12' },
    })
    expect(filtered.statusCode).toBe(200)
    expectCorsHeaders(filtered.headers)
    expect(JSON.parse(filtered.body)).toEqual([{ id: 'e1' }])

    const all = await getCalendarEvents({})
    expect(all.statusCode).toBe(200)
    expect(JSON.parse(all.body)).toEqual([{ id: 'e2' }])
    expect(sendSpy).toHaveBeenCalledTimes(2)
  })

  it('updateCalendarEvent validates merged dates and handles 500 error', async () => {
    vi.spyOn(docClient, 'send')
      .mockResolvedValueOnce({
        Item: {
          id: 'e1',
          title: 'Old',
          startDatetime: '2026-12-15T10:00:00.000Z',
          endDatetime: '2026-12-15T11:00:00.000Z',
          eventType: 'Personal',
          yearMonth: '2026-12',
          createdAt: '2026-12-01T00:00:00.000Z',
          updatedAt: '2026-12-01T00:00:00.000Z',
        },
      } as never)
      .mockResolvedValueOnce({} as never)

    const ok = await updateCalendarEvent({
      pathParameters: { id: 'e1' },
      body: JSON.stringify({ title: 'Updated Event' }),
    })
    expect(ok.statusCode).toBe(200)
    expectCorsHeaders(ok.headers)

    vi.spyOn(docClient, 'send').mockRejectedValueOnce(new Error('DB error'))
    const err = await updateCalendarEvent({
      pathParameters: { id: 'e1' },
      body: JSON.stringify({ title: 'Updated Event' }),
    })
    expect(err.statusCode).toBe(500)
    expectCorsHeaders(err.headers)
  })

  it('deleteCalendarEvent returns 200 when found and 404 when missing', async () => {
    vi.spyOn(docClient, 'send')
      .mockResolvedValueOnce({ Item: { id: 'e1' } } as never)
      .mockResolvedValueOnce({} as never)

    const ok = await deleteCalendarEvent({ pathParameters: { id: 'e1' } })
    expect(ok.statusCode).toBe(200)
    expectCorsHeaders(ok.headers)

    vi.spyOn(docClient, 'send').mockResolvedValueOnce({ Item: undefined } as never)
    const missing = await deleteCalendarEvent({ pathParameters: { id: 'e2' } })
    expect(missing.statusCode).toBe(404)
    expectCorsHeaders(missing.headers)
  })
})
