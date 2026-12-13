/**
 * Task service layer for managing tasks
 * Routes to API or localStorage via createRepository
 */

import { IRepository } from '../types/repository'
import { Task, WeightConfig } from '../types/tasks'
import { createRepository } from './serviceFactory'

const WEIGHT_CONFIG_KEY = 'lifeos:weightConfig'
const WEIGHT_TOLERANCE = 1e-6

const DEFAULT_WEIGHT_CONFIG: WeightConfig = {
  Wc: 0.4,
  Wu: 0.6,
}

function parseLocalDate(dueDate: string): Date {
  const isoDateMatch = dueDate.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (isoDateMatch) {
    const year = Number(isoDateMatch[1])
    const month = Number(isoDateMatch[2]) - 1
    const day = Number(isoDateMatch[3])
    return new Date(year, month, day)
  }
  const parsed = new Date(dueDate)
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate())
}

/**
 * Compute urgency (1, 3, 5, 7, 9, or 10) from remaining calendar days until dueDate.
 */
export function computeUrgency(dueDate: string, referenceDate: Date = new Date()): number {
  const refLocal = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  )
  const dueLocal = parseLocalDate(dueDate)

  if (Number.isNaN(dueLocal.getTime())) {
    return 10
  }

  const diffDays = Math.round((dueLocal.getTime() - refLocal.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays <= 0) return 10
  if (diffDays <= 2) return 9
  if (diffDays <= 4) return 7
  if (diffDays <= 7) return 5
  if (diffDays <= 14) return 3
  return 1
}

/**
 * Validate and build a WeightConfig where Wc + Wu = 1.0.
 */
export function createWeightConfig(wc: number): WeightConfig {
  if (!Number.isFinite(wc) || wc < 0 || wc > 1) {
    throw new Error('Wc must be between 0.0 and 1.0')
  }
  const normalizedWc = Math.round(wc * 1000) / 1000
  const wu = Math.round((1 - normalizedWc) * 1000) / 1000
  return { Wc: normalizedWc, Wu: wu }
}

export function validateWeightConfig(weights: WeightConfig): void {
  if (
    !Number.isFinite(weights.Wc) ||
    !Number.isFinite(weights.Wu) ||
    weights.Wc < 0 ||
    weights.Wc > 1 ||
    weights.Wu < 0 ||
    weights.Wu > 1 ||
    Math.abs(weights.Wc + weights.Wu - 1.0) > WEIGHT_TOLERANCE
  ) {
    throw new Error('Weights Wc and Wu must be in [0.0, 1.0] and sum to 1.0')
  }
}

/**
 * Compute priority = (Complexity * Wc) + (Urgency * Wu)
 */
export function computePriority(
  task: Pick<Task, 'complexity' | 'dueDate' | 'urgency'>,
  weights: WeightConfig,
  referenceDate: Date = new Date()
): number {
  validateWeightConfig(weights)
  const urgency = task.urgency ?? computeUrgency(task.dueDate, referenceDate)
  return task.complexity * weights.Wc + urgency * weights.Wu
}

/**
 * Recalculate urgency and priority in real time and return tasks sorted by descending priority.
 */
export function enrichAndSortTasks(
  tasks: Task[],
  weights: WeightConfig = getWeightConfig(),
  referenceDate: Date = new Date()
): Task[] {
  return tasks
    .map((task) => {
      const urgency = computeUrgency(task.dueDate, referenceDate)
      const priority = computePriority({ ...task, urgency }, weights, referenceDate)
      return {
        ...task,
        urgency,
        priority,
      }
    })
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))
}

let taskRepository: IRepository<Task> | null = null

function getRepository(): IRepository<Task> {
  if (!taskRepository) {
    taskRepository = createRepository<Task>('tasks')
  }
  return taskRepository
}

export function resetTaskRepository(): void {
  taskRepository = null
}

function loadWeightConfig(): WeightConfig {
  try {
    if (typeof localStorage === 'undefined') {
      return DEFAULT_WEIGHT_CONFIG
    }
    const saved = localStorage.getItem(WEIGHT_CONFIG_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as WeightConfig
      validateWeightConfig(parsed)
      return parsed
    }
  } catch {
    // Fallback to defaults
  }
  return DEFAULT_WEIGHT_CONFIG
}

let currentWeightConfig: WeightConfig = loadWeightConfig()

export function getWeightConfig(): WeightConfig {
  return currentWeightConfig
}

export function setWeightConfig(config: WeightConfig): WeightConfig {
  validateWeightConfig(config)
  currentWeightConfig = { Wc: config.Wc, Wu: config.Wu }
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(WEIGHT_CONFIG_KEY, JSON.stringify(currentWeightConfig))
    }
  } catch {
    // Ignore storage failures in non-browser contexts
  }
  return currentWeightConfig
}

export async function getTasks(referenceDate: Date = new Date()): Promise<Task[]> {
  const repo = getRepository()
  const tasks = await repo.getAll('tasks')
  return enrichAndSortTasks(tasks, getWeightConfig(), referenceDate)
}

export async function getTaskById(id: string): Promise<Task | null> {
  const repo = getRepository()
  return repo.getById('tasks', id)
}

export async function createTask(
  task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'urgency' | 'priority'>
): Promise<Task> {
  const repo = getRepository()
  const created = await repo.create('tasks', task as Task)
  const urgency = computeUrgency(created.dueDate)
  const priority = computePriority({ ...created, urgency }, getWeightConfig())
  return { ...created, urgency, priority }
}

export async function updateTask(task: Task): Promise<Task> {
  const repo = getRepository()
  const updated = await repo.update('tasks', task)
  const urgency = computeUrgency(updated.dueDate)
  const priority = computePriority({ ...updated, urgency }, getWeightConfig())
  return { ...updated, urgency, priority }
}

export async function deleteTask(id: string): Promise<void> {
  const repo = getRepository()
  return repo.delete('tasks', id)
}
