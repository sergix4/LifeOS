// Feature: lifeos, Property 1: Urgency scale is total and bounded

import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { computeUrgency } from './taskService'

function addDays(base: Date, days: number): string {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

describe('Property 1: Urgency scale is total and bounded', () => {
  const refDate = new Date(2026, 5, 15) // 2026-06-15 local

  it('maps any offset in days to the exact 6-bracket urgency value in {1, 3, 5, 7, 9, 10}', () => {
    fc.assert(
      fc.property(fc.integer({ min: -365, max: 365 }), (offsetDays) => {
        const dueDate = addDays(refDate, offsetDays)
        const urgency = computeUrgency(dueDate, refDate)

        expect([1, 3, 5, 7, 9, 10]).toContain(urgency)

        if (offsetDays <= 0) expect(urgency).toBe(10)
        else if (offsetDays <= 2) expect(urgency).toBe(9)
        else if (offsetDays <= 4) expect(urgency).toBe(7)
        else if (offsetDays <= 7) expect(urgency).toBe(5)
        else if (offsetDays <= 14) expect(urgency).toBe(3)
        else expect(urgency).toBe(1)
      }),
      { numRuns: 100 }
    )
  })

  it('handles exact bracket boundaries accurately', () => {
    expect(computeUrgency(addDays(refDate, -3), refDate)).toBe(10)
    expect(computeUrgency(addDays(refDate, 0), refDate)).toBe(10)
    expect(computeUrgency(addDays(refDate, 1), refDate)).toBe(9)
    expect(computeUrgency(addDays(refDate, 2), refDate)).toBe(9)
    expect(computeUrgency(addDays(refDate, 3), refDate)).toBe(7)
    expect(computeUrgency(addDays(refDate, 4), refDate)).toBe(7)
    expect(computeUrgency(addDays(refDate, 5), refDate)).toBe(5)
    expect(computeUrgency(addDays(refDate, 7), refDate)).toBe(5)
    expect(computeUrgency(addDays(refDate, 8), refDate)).toBe(3)
    expect(computeUrgency(addDays(refDate, 14), refDate)).toBe(3)
    expect(computeUrgency(addDays(refDate, 15), refDate)).toBe(1)
  })
})
