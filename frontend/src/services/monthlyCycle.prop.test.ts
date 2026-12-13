// Feature: lifeos, Property 9: Monthly cycle day count

import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { Routine } from '../types/sports'
import { generateCycleGymEvents } from './sportsService'

describe('Property 9: Monthly cycle day count', () => {
  it('generates exactly trainingDays.length * 4 Gimnasio events of type Personal', () => {
    const uniqueDaysArb = fc
      .uniqueArray(fc.integer({ min: 0, max: 6 }), { minLength: 1, maxLength: 7 })
      .map((days) =>
        days.map((day) => ({
          day,
          muscleGroup: `Grupo ${day}`,
          exercises: [{ name: 'Ejercicio 1', sets: 3, reps: 10 }],
        }))
      )

    fc.assert(
      fc.property(
        uniqueDaysArb,
        fc.integer({ min: 1, max: 4 }),
        (trainingDays, month) => {
          const routine: Routine = {
            id: 'default',
            trainingDays,
          }

          const events = generateCycleGymEvents(routine, month, new Date(2026, 0, 1))
          expect(events).toHaveLength(trainingDays.length * 4)

          for (const event of events) {
            expect(event.title).toBe('Gimnasio')
            expect(event.eventType).toBe('Personal')
            expect(new Date(event.endDatetime).getTime()).toBeGreaterThan(
              new Date(event.startDatetime).getTime()
            )
          }
        }
      ),
      { numRuns: 100 }
    )
  })
})
