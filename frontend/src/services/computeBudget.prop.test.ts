// Feature: lifeos, Property 5: Budget complement invariant
// Feature: lifeos, Property 6: Budget monetary amount derivation
// Feature: lifeos, Property 7: Expense running total
// Feature: lifeos, Property 8: Alert threshold correctness

import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { BudgetCategoryName, Expense, FinanceProfile } from '../types/finances'
import {
  buildBudgetPercentages,
  computeBudget,
  computeRunningTotal,
  getAlertStatus,
} from './financeService'

const validTripleArb = fc
  .tuple(
    fc.integer({ min: 0, max: 100 }),
    fc.integer({ min: 0, max: 100 }),
    fc.integer({ min: 0, max: 100 })
  )
  .filter(([p1, p2, p3]) => p1 + p2 + p3 <= 100)

describe('Finances Budget & Alert Properties', () => {
  it('Property 5 & 6: Budget complement invariant and monetary amount derivation', () => {
    fc.assert(
      fc.property(
        validTripleArb,
        fc.integer({ min: 100000, max: 5000000 }),
        fc.integer({ min: 1, max: 4 }),
        ([p1, p2, p3], income, month) => {
          const percentages = buildBudgetPercentages(p1, p2, p3)
          expect(percentages.Ahorro).toBe(100 - (p1 + p2 + p3))

          const profile: FinanceProfile = {
            monthlyIncomes: {
              month1: income,
              month2: income,
              month3: income,
              month4: income,
            },
            budgetPercentages: percentages,
          }

          const allocations = computeBudget(profile, month)
          const totalPct = allocations.reduce((sum, a) => sum + a.percentage, 0)
          const totalAmount = allocations.reduce((sum, a) => sum + a.amount, 0)

          expect(totalPct).toBe(100)
          expect(totalAmount).toBeCloseTo(income, 6)

          for (const alloc of allocations) {
            expect(alloc.amount).toBeCloseTo(income * (alloc.percentage / 100), 6)
          }
        }
      ),
      { numRuns: 100 }
    )
  })

  it('Property 7: Expense running total equals sum of category expenses for month', () => {
    const categories: BudgetCategoryName[] = [
      'Salidas en pareja',
      'Compras personales y gustos',
      'Imprevistos',
      'Ahorro',
    ]

    const expenseArb = fc.record({
      id: fc.uuid(),
      description: fc.string({ minLength: 1, maxLength: 20 }),
      amount: fc.integer({ min: 1000, max: 500000 }),
      category: fc.constantFrom(...categories),
      month: fc.integer({ min: 1, max: 4 }),
    })

    fc.assert(
      fc.property(
        fc.array(expenseArb, { minLength: 0, maxLength: 30 }),
        fc.constantFrom(...categories),
        fc.integer({ min: 1, max: 4 }),
        (expenses: Expense[], category, month) => {
          const expected = expenses
            .filter((e) => e.category === category && e.month === month)
            .reduce((sum, e) => sum + e.amount, 0)

          expect(computeRunningTotal(expenses, category, month)).toBe(expected)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('Property 8: Alert threshold correctness (normal < 0.9, amber [0.9, 1.0], red > 1.0)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 1000000 }),
        fc.integer({ min: 0, max: 1500000 }),
        (allocation, runningTotal) => {
          const status = getAlertStatus(runningTotal, allocation)
          const ratio = runningTotal / allocation

          if (ratio > 1.0) {
            expect(status).toBe('red')
          } else if (ratio >= 0.9) {
            expect(status).toBe('amber')
          } else {
            expect(status).toBe('normal')
          }
        }
      ),
      { numRuns: 100 }
    )
  })
})
