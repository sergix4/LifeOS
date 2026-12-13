/**
 * Shared validation helpers for backend Lambda handlers
 */

import { BudgetCategoryName, EventType, TaskType } from '../types'

export const VALID_TASK_TYPES: readonly TaskType[] = ['Estudio', 'Personal', 'Trabajo']
export const VALID_EVENT_TYPES: readonly EventType[] = ['Personal', 'Estudiantil', 'Trabajo']
export const VALID_BUDGET_CATEGORIES: readonly BudgetCategoryName[] = [
  'Salidas en pareja',
  'Compras personales y gustos',
  'Imprevistos',
  'Ahorro',
]

export function parseJsonBody<T>(body?: string | null): { data: T } | { error: string } {
  if (!body) {
    return { error: 'Request body is required' }
  }
  try {
    const parsed = JSON.parse(body) as T
    if (!parsed || typeof parsed !== 'object') {
      return { error: 'Request body must be a JSON object' }
    }
    return { data: parsed }
  } catch {
    return { error: 'Invalid JSON in request body' }
  }
}

export function isValidDateString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 && !Number.isNaN(new Date(value).getTime())
}

export function computeYearMonth(isoDatetime: string): string {
  const match = isoDatetime.match(/^(\d{4}-\d{2})/)
  if (match) {
    return match[1]
  }
  const date = new Date(isoDatetime)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}
