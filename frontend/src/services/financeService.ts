/**
 * Finance service layer for managing budgets, savings strategy, and expenses
 * Routes to API or localStorage via createRepository
 */

import {
  BudgetAllocation,
  BudgetCategoryName,
  BudgetPercentages,
  Expense,
  FinanceProfile,
} from '../types/finances'
import { IRepository } from '../types/repository'
import { createRepository } from './serviceFactory'

let profileRepository: IRepository<FinanceProfile> | null = null
let expenseRepository: IRepository<Expense> | null = null

function getProfileRepository(): IRepository<FinanceProfile> {
  if (!profileRepository) {
    profileRepository = createRepository<FinanceProfile>('finance-profile', { singleton: true })
  }
  return profileRepository
}

function getExpenseRepository(): IRepository<Expense> {
  if (!expenseRepository) {
    expenseRepository = createRepository<Expense>('expenses')
  }
  return expenseRepository
}

export function resetFinanceRepositories(): void {
  profileRepository = null
  expenseRepository = null
}

/**
 * Currency formatter for Colombian Peso
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * Default finance profile based on minimum-wage part-time contract ($1.423.500 COP)
 */
export const defaultFinanceProfile: FinanceProfile = {
  id: 'default',
  monthlyIncomes: {
    month1: 355875,
    month2: 711750,
    month3: 711750,
    month4: 711750,
  },
  budgetPercentages: {
    'Salidas en pareja': 20,
    'Compras personales y gustos': 15,
    Imprevistos: 0,
    Ahorro: 65,
  },
}

/**
 * Compute derived Ahorro percentage from the three manual slider percentages.
 * Throws if any percentage is negative or their sum exceeds 100.
 */
export function computeAhorroPercentage(
  salidas: number,
  compras: number,
  imprevistos: number
): number {
  if (salidas < 0 || compras < 0 || imprevistos < 0) {
    throw new Error('Los porcentajes no pueden ser negativos')
  }
  const manualSum = salidas + compras + imprevistos
  if (manualSum > 100) {
    throw new Error('La suma de las categorías manuales no puede superar el 100%')
  }
  return 100 - manualSum
}

/**
 * Build a validated BudgetPercentages object deriving Ahorro automatically.
 */
export function buildBudgetPercentages(
  salidas: number,
  compras: number,
  imprevistos: number
): BudgetPercentages {
  const ahorro = computeAhorroPercentage(salidas, compras, imprevistos)
  return {
    'Salidas en pareja': salidas,
    'Compras personales y gustos': compras,
    Imprevistos: imprevistos,
    Ahorro: ahorro,
  }
}

export async function getFinanceProfile(): Promise<FinanceProfile> {
  const repo = getProfileRepository()
  const profiles = await repo.getAll('finance-profile')
  return profiles.length > 0 ? profiles[0] : defaultFinanceProfile
}

export async function saveFinanceProfile(profile: FinanceProfile): Promise<FinanceProfile> {
  const repo = getProfileRepository()
  const normalizedPercentages = buildBudgetPercentages(
    profile.budgetPercentages['Salidas en pareja'],
    profile.budgetPercentages['Compras personales y gustos'],
    profile.budgetPercentages.Imprevistos
  )
  return repo.update('finance-profile', {
    ...profile,
    id: profile.id || 'default',
    budgetPercentages: normalizedPercentages,
  })
}

export async function getExpenses(month: number): Promise<Expense[]> {
  const repo = getExpenseRepository()
  const expenses = await repo.getAll('expenses')
  return expenses.filter((e) => e.month === month)
}

export async function addExpense(
  expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Expense> {
  const repo = getExpenseRepository()
  return repo.create('expenses', expense as Expense)
}

export async function deleteExpense(id: string): Promise<void> {
  const repo = getExpenseRepository()
  return repo.delete('expenses', id)
}

/**
 * Compute budget allocations for a given month.
 * Ensures Ahorro = 100 - (p1 + p2 + p3) and monetary amounts = income * (percentage / 100).
 */
export function computeBudget(profile: FinanceProfile, month: number): BudgetAllocation[] {
  const monthKey = `month${month}` as keyof FinanceProfile['monthlyIncomes']
  const income = profile.monthlyIncomes[monthKey] ?? 0
  const p = profile.budgetPercentages
  const ahorro = computeAhorroPercentage(
    p['Salidas en pareja'],
    p['Compras personales y gustos'],
    p.Imprevistos
  )

  const allocations: Array<{ category: BudgetCategoryName; percentage: number }> = [
    { category: 'Salidas en pareja', percentage: p['Salidas en pareja'] },
    { category: 'Compras personales y gustos', percentage: p['Compras personales y gustos'] },
    { category: 'Imprevistos', percentage: p.Imprevistos },
    { category: 'Ahorro', percentage: ahorro },
  ]

  return allocations.map(({ category, percentage }) => ({
    category,
    percentage,
    amount: income * (percentage / 100),
  }))
}

/**
 * Compute running total for a category (optionally filtered by month).
 */
export function computeRunningTotal(
  expenses: Expense[],
  category: BudgetCategoryName,
  month?: number
): number {
  return expenses
    .filter((e) => e.category === category && (month === undefined || e.month === month))
    .reduce((sum, e) => sum + e.amount, 0)
}

/**
 * Determine alert threshold status:
 * - red if runningTotal / allocation > 1.0 (or allocation === 0 and runningTotal > 0)
 * - amber if 0.9 <= runningTotal / allocation <= 1.0
 * - normal otherwise
 */
export function getAlertStatus(runningTotal: number, allocation: number): 'normal' | 'amber' | 'red' {
  if (allocation <= 0) {
    return runningTotal > 0 ? 'red' : 'normal'
  }
  const ratio = runningTotal / allocation
  if (ratio > 1.0) return 'red'
  if (ratio >= 0.9) return 'amber'
  return 'normal'
}

/**
 * Return recommended savings strategy label for a month (1-4).
 */
export function getSavingsStrategy(month: number): string {
  if (month === 1 || month === 2) {
    return 'Fondo de emergencia líquido de alto rendimiento'
  }
  return 'Inversión (CDTs digitales / Renta fija y variable)'
}
