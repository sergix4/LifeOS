/**
 * Calendar service layer for managing calendar events
 * Routes to API or localStorage via createRepository
 */

import { CalendarEvent } from '../types/calendar'
import { IRepository } from '../types/repository'
import { createRepository } from './serviceFactory'

let calendarRepository: IRepository<CalendarEvent> | null = null

function getRepository(): IRepository<CalendarEvent> {
  if (!calendarRepository) {
    calendarRepository = createRepository<CalendarEvent>('calendar-events')
  }
  return calendarRepository
}

export function resetCalendarRepository(): void {
  calendarRepository = null
}

function extractYearMonth(isoDatetime: string): string {
  const match = isoDatetime.match(/^(\d{4}-\d{2})/)
  if (match) return match[1]
  const date = new Date(isoDatetime)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

export async function getEvents(): Promise<CalendarEvent[]> {
  const repo = getRepository()
  return repo.getAll('calendar-events')
}

export async function getEventsByMonth(yearMonth: string): Promise<CalendarEvent[]> {
  const normalized = yearMonth.replace(/^.*#/, '')
  const events = await getEvents()
  return events.filter((event) => {
    const eventYm = event.yearMonth
      ? event.yearMonth.replace(/^.*#/, '')
      : extractYearMonth(event.startDatetime)
    return eventYm === normalized
  })
}

export async function getEventById(id: string): Promise<CalendarEvent | null> {
  const repo = getRepository()
  return repo.getById('calendar-events', id)
}

export async function createEvent(
  event: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt' | 'yearMonth'>
): Promise<CalendarEvent> {
  const repo = getRepository()
  const payload: CalendarEvent = {
    ...event,
    yearMonth: extractYearMonth(event.startDatetime),
  }
  return repo.create('calendar-events', payload)
}

export async function updateEvent(event: CalendarEvent): Promise<CalendarEvent> {
  const repo = getRepository()
  const payload: CalendarEvent = {
    ...event,
    yearMonth: extractYearMonth(event.startDatetime),
  }
  return repo.update('calendar-events', payload)
}

export async function deleteEvent(id: string): Promise<void> {
  const repo = getRepository()
  return repo.delete('calendar-events', id)
}
