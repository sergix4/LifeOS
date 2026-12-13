/**
 * Calendar-related types and interfaces
 */

export type EventType = 'Personal' | 'Estudiantil' | 'Trabajo'

export interface CalendarEvent {
  id?: string
  title: string
  description?: string
  startDatetime: string // ISO 8601
  endDatetime: string // ISO 8601
  eventType: EventType
  yearMonth?: string // YYYY-MM for GSI
  createdAt?: string
  updatedAt?: string
}

export interface ParsedEvent {
  success: true
  title: string
  date: string // YYYY-MM-DD
  startTime: string // HH:mm
  endTime: string // HH:mm
  startDatetime: string // ISO 8601
  endDatetime: string // ISO 8601
  eventType: EventType
  missingFields: string[]
}

export type MissingParseField = 'date' | 'startTime' | 'title'

export interface ParseError {
  success: false
  missingFields: MissingParseField[]
  rawInput: string
  message: string
}

export interface ChatMessageItem {
  id: string
  sender: 'user' | 'assistant'
  text: string
  timestamp: string
  isError?: boolean
}
