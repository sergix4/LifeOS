import { beforeEach, describe, expect, it, vi } from 'vitest'
import { docClient } from '../utils/dynamodb'
import { handler as getRoutine } from './getRoutine/index'
import { handler as saveRoutine } from './saveRoutine/index'
import { handler as getMonthlyCycle } from './getMonthlyCycle/index'
import { handler as activateMonthlyCycle } from './activateMonthlyCycle/index'

const expectCorsHeaders = (headers: Record<string, string>) => {
  expect(headers['Access-Control-Allow-Origin']).toBe('*')
  expect(headers['Access-Control-Allow-Headers']).toBe('Content-Type,Authorization')
  expect(headers['Access-Control-Allow-Methods']).toBe('OPTIONS,POST,GET,PUT,DELETE')
}

describe('Sports Lambda Handlers', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('saveRoutine validates exercises and persists routine', async () => {
    vi.spyOn(docClient, 'send').mockResolvedValue({} as never)

    const ok = await saveRoutine({
      body: JSON.stringify({
        trainingDays: [
          {
            day: 1,
            muscleGroup: 'Pecho/Tríceps',
            exercises: [{ name: 'Press banca', sets: 4, reps: 10 }],
          },
        ],
      }),
    })
    expect(ok.statusCode).toBe(200)
    expectCorsHeaders(ok.headers)

    const emptyExercises = await saveRoutine({
      body: JSON.stringify({
        trainingDays: [
          {
            day: 1,
            muscleGroup: 'Pecho',
            exercises: [],
          },
        ],
      }),
    })
    expect(emptyExercises.statusCode).toBe(400)
    expectCorsHeaders(emptyExercises.headers)
  })

  it('getRoutine returns routine or null', async () => {
    vi.spyOn(docClient, 'send').mockResolvedValueOnce({ Item: undefined } as never)
    const empty = await getRoutine({})
    expect(empty.statusCode).toBe(200)
    expect(JSON.parse(empty.body)).toBeNull()
    expectCorsHeaders(empty.headers)
  })

  it('activateMonthlyCycle creates 4x trainingDays calendar events and saves cycle', async () => {
    const routine = {
      id: 'default',
      trainingDays: [
        {
          day: 1,
          muscleGroup: 'Pecho/Tríceps',
          exercises: [{ name: 'Press banca', sets: 4, reps: 10 }],
        },
        {
          day: 3,
          muscleGroup: 'Espalda/Bíceps',
          exercises: [{ name: 'Dominadas', sets: 3, reps: 8 }],
        },
        {
          day: 5,
          muscleGroup: 'Pierna',
          exercises: [{ name: 'Sentadilla', sets: 4, reps: 12 }],
        },
      ],
      createdAt: '2026-12-01T00:00:00.000Z',
      updatedAt: '2026-12-01T00:00:00.000Z',
    }

    const sendSpy = vi
      .spyOn(docClient, 'send')
      .mockResolvedValueOnce({ Item: routine } as never) // Get routine
      .mockResolvedValueOnce({ Item: undefined } as never) // Get existing cycle
      .mockResolvedValue({} as never) // Put events + Put cycle

    const res = await activateMonthlyCycle({
      body: JSON.stringify({ month: 1 }),
    })

    expect(res.statusCode).toBe(200)
    expectCorsHeaders(res.headers)
    const body = JSON.parse(res.body)
    expect(body.calendarEventIds).toHaveLength(12) // 3 days * 4 weeks
    expect(sendSpy).toHaveBeenCalledTimes(15) // 2 reads + 12 events + 1 cycle
  })

  it('getMonthlyCycle validates month range and returns 500 on DB error', async () => {
    const invalid = await getMonthlyCycle({ pathParameters: { month: '5' } })
    expect(invalid.statusCode).toBe(400)
    expectCorsHeaders(invalid.headers)

    vi.spyOn(docClient, 'send').mockRejectedValueOnce(new Error('DB failure'))
    const err = await getMonthlyCycle({ pathParameters: { month: '1' } })
    expect(err.statusCode).toBe(500)
    expectCorsHeaders(err.headers)
  })
})
