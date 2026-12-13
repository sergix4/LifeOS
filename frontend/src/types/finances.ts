/**
 * Finance-related types and interfaces
 */

export type BudgetCategoryName =
  | 'Salidas en pareja'
  | 'Compras personales y gustos'
  | 'Imprevistos'
  | 'Ahorro'

export interface MonthlyIncomes {
  month1: number
  month2: number
  month3: number
  month4: number
}

export interface BudgetPercentages {
  'Salidas en pareja': number
  'Compras personales y gustos': number
  Imprevistos: number
  Ahorro: number
}

export interface FinanceProfile {
  id?: string
  monthlyIncomes: MonthlyIncomes
  budgetPercentages: BudgetPercentages
  createdAt?: string
  updatedAt?: string
}

export interface BudgetAllocation {
  category: BudgetCategoryName
  percentage: number
  amount: number
}

export interface Expense {
  id?: string
  description: string
  amount: number
  category: BudgetCategoryName
  month: number // 1-4
  createdAt?: string
  updatedAt?: string
}
