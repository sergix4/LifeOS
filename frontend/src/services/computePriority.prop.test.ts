// Feature: lifeos, Property 2: Priority formula integrity
// Feature: lifeos, Property 3: Weight complement constraint
// Feature: lifeos, Property 4: Task sort order invariant

import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { Task, WeightConfig } from '../types/tasks'
import {
  computePriority,
  computeUrgency,
  createWeightConfig,
  enrichAndSortTasks,
  setWeightConfig,
} from './taskService'

function addDays(base: Date, days: number): string {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

describe('Task Priority & Weight Properties', () => {
  const refDate = new Date(2026, 5, 15)

  it('Property 2: computePriority returns exactly c * Wc + u * Wu', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 10 }),
        fc.integer({ min: -30, max: 60 }),
        fc.integer({ min: 0, max: 10 }),
        (complexity, offsetDays, wcTenths) => {
          const weights = createWeightConfig(wcTenths / 10)
          const dueDate = addDays(refDate, offsetDays)
          const urgency = computeUrgency(dueDate, refDate)
          const priority = computePriority({ complexity, dueDate }, weights, refDate)
          const expected = complexity * weights.Wc + urgency * weights.Wu

          expect(priority).toBeCloseTo(expected, 10)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('Property 3: Weight complement constraint holds and invalid sums are rejected', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 10 }), (wcTenths) => {
        const config = createWeightConfig(wcTenths / 10)
        expect(config.Wc + config.Wu).toBeCloseTo(1.0, 10)
        expect(config.Wu).toBeCloseTo(1.0 - config.Wc, 10)
      }),
      { numRuns: 100 }
    )

    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.double({ min: 0, max: 1, noNaN: true }).filter((delta) => delta > 0.01),
        (wc, delta) => {
          const badWeights: WeightConfig = { Wc: wc, Wu: 1 - wc + delta }
          expect(() => setWeightConfig(badWeights)).toThrow()
        }
      ),
      { numRuns: 100 }
    )
  })

  it('Property 4: Task sort order invariant (descending priority)', () => {
    const taskArb = fc.record({
      id: fc.uuid(),
      title: fc.string({ minLength: 1, maxLength: 30 }),
      taskType: fc.constantFrom('Estudio' as const, 'Personal' as const, 'Trabajo' as const),
      dueDate: fc.integer({ min: -10, max: 40 }).map((d) => addDays(refDate, d)),
      complexity: fc.integer({ min: 1, max: 10 }),
      completed: fc.boolean(),
    })

    fc.assert(
      fc.property(
        fc.array(taskArb, { minLength: 1, maxLength: 25 }),
        fc.integer({ min: 0, max: 10 }),
        (tasks, wcTenths) => {
          const weights = createWeightConfig(wcTenths / 10)
          const sorted: Task[] = enrichAndSortTasks(tasks, weights, refDate)

          expect(sorted).toHaveLength(tasks.length)
          for (let i = 0; i < sorted.length - 1; i++) {
            expect(sorted[i].priority ?? 0).toBeGreaterThanOrEqual(sorted[i + 1].priority ?? 0)
          }
        }
      ),
      { numRuns: 100 }
    )
  })
})
