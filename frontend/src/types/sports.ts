/**
 * Sports-related types and interfaces
 */

export interface Exercise {
  name: string
  sets: number
  reps: number
}

export interface TrainingDay {
  day: number // 0-6 (Sunday-Saturday)
  muscleGroup: string
  exercises: Exercise[]
}

export interface Routine {
  id?: string
  trainingDays: TrainingDay[]
  createdAt?: string
  updatedAt?: string
}

export interface MonthlyCycle {
  id?: string
  month: number // 1-4
  year: number
  routineSnapshot: Routine
  calendarEventIds: string[]
  createdAt?: string
  updatedAt?: string
}
