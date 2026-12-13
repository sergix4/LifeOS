/**
 * Task-related types and interfaces
 */

export type TaskType = 'Estudio' | 'Personal' | 'Trabajo'

export interface Task {
  id?: string
  title: string
  description?: string
  taskType: TaskType
  dueDate: string // ISO 8601 date YYYY-MM-DD
  complexity: number // 1-10
  urgency?: number // computed
  priority?: number // computed
  completed: boolean
  createdAt?: string
  updatedAt?: string
}

export interface WeightConfig {
  Wc: number // Weight for complexity (0.0-1.0)
  Wu: number // Weight for urgency (0.0-1.0)
}

export interface TaskFilters {
  type: TaskType | 'All'
  completed: boolean | null // null = all, true = completed, false = pending
}
