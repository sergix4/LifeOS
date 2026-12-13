/**
 * Sports service layer for managing gym routines and monthly cycles
 * Routes to API or localStorage via createRepository
 */

import { CalendarEvent } from '../types/calendar'
import { IRepository } from '../types/repository'
import { MonthlyCycle, Routine, TrainingDay } from '../types/sports'
import { createEvent, deleteEvent } from './calendarService'
import { createRepository } from './serviceFactory'

let routineRepository: IRepository<Routine> | null = null
let cycleRepository: IRepository<MonthlyCycle> | null = null

function getRoutineRepository(): IRepository<Routine> {
  if (!routineRepository) {
    routineRepository = createRepository<Routine>('routine', { singleton: true })
  }
  return routineRepository
}

function getCycleRepository(): IRepository<MonthlyCycle> {
  if (!cycleRepository) {
    cycleRepository = createRepository<MonthlyCycle>('monthly-cycles')
  }
  return cycleRepository
}

export function resetSportsRepositories(): void {
  routineRepository = null
  cycleRepository = null
}

/**
 * Pure generator for the 4 weeks of "Gimnasio" calendar events for a monthly cycle.
 * Produces exactly routine.trainingDays.length * 4 events.
 */
export function generateCycleGymEvents(
  routine: Routine,
  month: number,
  referenceDate: Date = new Date()
): Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt' | 'yearMonth'>[] {
  const targetMonthStart = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth() + (month - 1),
    1
  )
  const targetYear = targetMonthStart.getFullYear()
  const targetMonthIndex = targetMonthStart.getMonth()
  const firstDow = targetMonthStart.getDay()

  const events: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt' | 'yearMonth'>[] = []

  for (let week = 0; week < 4; week++) {
    for (const trainingDay of routine.trainingDays) {
      const dayOfMonth = 1 + ((trainingDay.day - firstDow + 7) % 7) + week * 7
      const start = new Date(targetYear, targetMonthIndex, dayOfMonth, 9, 0, 0, 0)
      const end = new Date(targetYear, targetMonthIndex, dayOfMonth, 10, 30, 0, 0)

      events.push({
        title: 'Gimnasio',
        description: trainingDay.muscleGroup,
        startDatetime: start.toISOString(),
        endDatetime: end.toISOString(),
        eventType: 'Personal',
      })
    }
  }

  return events
}

export async function getRoutine(): Promise<Routine | null> {
  const repo = getRoutineRepository()
  const routines = await repo.getAll('routine')
  return routines.length > 0 ? routines[0] : null
}

export async function saveRoutine(trainingDays: TrainingDay[]): Promise<Routine> {
  const repo = getRoutineRepository()
  const payload: Routine = {
    id: 'default',
    trainingDays,
  }
  return repo.update('routine', payload)
}

export async function getMonthlyCycle(month: number): Promise<MonthlyCycle | null> {
  const repo = getCycleRepository()
  return repo.getById('monthly-cycles', String(month))
}

export async function activateMonthlyCycle(
  month: number,
  routineOverride?: Routine
): Promise<MonthlyCycle> {
  const cycleRepo = getCycleRepository()
  const routine = routineOverride ?? (await getRoutine())

  if (!routine || routine.trainingDays.length === 0) {
    throw new Error('Debes guardar una rutina con al menos un día de entrenamiento primero')
  }

  const existingCycle = await getMonthlyCycle(month)
  const targetDate = new Date(new Date().getFullYear(), new Date().getMonth() + (month - 1), 1)

  const initialPayload: MonthlyCycle = {
    id: String(month),
    month,
    year: targetDate.getFullYear(),
    routineSnapshot: routine,
    calendarEventIds: [],
  }

  const savedCycle = await cycleRepo.create('monthly-cycles', initialPayload)

  // In API mode the backend Lambda creates the calendar events and returns their IDs.
  // In offline (localStorage) mode, calendarEventIds is empty so we sync them here.
  if (savedCycle.calendarEventIds.length === 0) {
    if (existingCycle) {
      for (const oldEventId of existingCycle.calendarEventIds) {
        try {
          await deleteEvent(oldEventId)
        } catch {
          // Ignore already-deleted events
        }
      }
    }

    const eventsToCreate = generateCycleGymEvents(routine, month)
    const createdEventIds: string[] = []
    for (const eventPayload of eventsToCreate) {
      const created = await createEvent(eventPayload)
      if (created.id) {
        createdEventIds.push(created.id)
      }
    }

    const updatedCycle: MonthlyCycle = {
      ...savedCycle,
      calendarEventIds: createdEventIds,
    }
    return cycleRepo.update('monthly-cycles', updatedCycle)
  }

  return savedCycle
}
