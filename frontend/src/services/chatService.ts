/**
 * Chat assistant service for natural-language date/time parsing in Spanish
 * Uses chrono-node Spanish locale
 */

import * as chrono from 'chrono-node'
import { EventType, MissingParseField, ParsedEvent, ParseError } from '../types/calendar'

interface TimeOfDayMatch {
  hour: number
  minute: number
  matchedPhrase: string
}

const TIME_OF_DAY_PATTERNS: Array<{ regex: RegExp; hour: number; minute: number }> = [
  { regex: /\b(?:en|por)\s+la\s+mañana\b/i, hour: 9, minute: 0 },
  { regex: /\bal\s+mediod[ií]a\b|\bmediod[ií]a\b/i, hour: 12, minute: 0 },
  { regex: /\b(?:en|por)\s+la\s+tarde\b/i, hour: 15, minute: 0 },
  { regex: /\b(?:en|por)\s+la\s+noche\b/i, hour: 19, minute: 0 },
]

function detectTimeOfDay(text: string): TimeOfDayMatch | null {
  for (const pattern of TIME_OF_DAY_PATTERNS) {
    const match = text.match(pattern.regex)
    if (match) {
      return {
        hour: pattern.hour,
        minute: pattern.minute,
        matchedPhrase: match[0],
      }
    }
  }
  return null
}

function extractDurationMinutes(text: string): { minutes: number; matchedPhrase: string | null } {
  const hoursMatch = text.match(/\b(?:por|durante)\s+(\d+(?:[.,]\d+)?)\s*(?:horas?|hrs?|h)\b/i)
  if (hoursMatch) {
    const hours = Number(hoursMatch[1].replace(',', '.'))
    if (Number.isFinite(hours) && hours > 0) {
      return { minutes: Math.round(hours * 60), matchedPhrase: hoursMatch[0] }
    }
  }

  const minsMatch = text.match(/\b(?:por|durante)\s+(\d+)\s*(?:minutos?|mins?|m)\b/i)
  if (minsMatch) {
    const mins = Number(minsMatch[1])
    if (Number.isFinite(mins) && mins > 0) {
      return { minutes: mins, matchedPhrase: minsMatch[0] }
    }
  }

  return { minutes: 60, matchedPhrase: null }
}

function formatLocalDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatTimeHHmm(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

function extractTitle(
  text: string,
  matchedDateText: string,
  extraPhrases: Array<string | null>
): string {
  let title = text.replace(matchedDateText, ' ')

  for (const phrase of extraPhrases) {
    if (phrase) {
      title = title.replace(phrase, ' ')
    }
  }

  title = title
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(?:agendar|programar|crear|agregar|añadir|poner|recordar|tengo)\s+/i, '')
    .replace(/^(?:una|un|el|la|las|los|de|para)\s+/i, '')
    .replace(/\s+(?:el|la|a|en|por|para)$/i, '')
    .trim()

  return title
}

export function detectEventType(text: string): EventType {
  const lowerText = text.toLowerCase()

  if (/\b(trabajo|reuni[oó]n|empresa|corporativo|jefe|gerente|oficina|cliente|sprint|standup)\b/.test(lowerText)) {
    return 'Trabajo'
  }

  if (/\b(estudio|estudiar|clases?|universidad|colegio|academia|curso|examen|parcial|taller|tutor[ií]a|programaci[oó]n)\b/.test(lowerText)) {
    return 'Estudiantil'
  }

  return 'Personal'
}

function formatMissingFieldsMessage(missingFields: MissingParseField[]): string {
  const labels: Record<MissingParseField, string> = {
    date: 'la fecha (ej. "mañana", "el viernes")',
    startTime: 'la hora de inicio (ej. "a las 3pm", "en la tarde")',
    title: 'el título del evento (ej. "clases de programación")',
  }
  const parts = missingFields.map((field) => labels[field])
  return `No pude identificar ${parts.join(', ')}. Por favor intenta de nuevo, por ejemplo: "mañana a las 3pm clases de programación".`
}

export function parseCommand(
  text: string,
  referenceDate: Date = new Date()
): ParsedEvent | ParseError {
  const trimmed = text.trim()
  if (!trimmed) {
    const missingFields: MissingParseField[] = ['date', 'startTime', 'title']
    return {
      success: false,
      missingFields,
      rawInput: text,
      message: formatMissingFieldsMessage(missingFields),
    }
  }

  const results = chrono.es.parse(trimmed, referenceDate, { forwardDate: true })

  if (results.length === 0) {
    const timeOfDay = detectTimeOfDay(trimmed)
    const missingFields: MissingParseField[] = timeOfDay ? ['date'] : ['date', 'startTime']
    const remainingTitle = extractTitle(trimmed, '', [timeOfDay?.matchedPhrase ?? null])
    if (!remainingTitle) {
      missingFields.push('title')
    }
    return {
      success: false,
      missingFields,
      rawInput: text,
      message: formatMissingFieldsMessage(missingFields),
    }
  }

  const result = results[0]
  const hasDate =
    result.start.isCertain('day') ||
    result.start.isCertain('month') ||
    result.start.isCertain('weekday') ||
    /\b(hoy|mañana|pasado\s+mañana)\b/i.test(result.text)

  const hasExplicitHour = result.start.isCertain('hour')
  const timeOfDay = !hasExplicitHour ? detectTimeOfDay(trimmed) : null
  const hasStartTime = hasExplicitHour || timeOfDay !== null

  const { minutes: durationMinutes, matchedPhrase: durationPhrase } = extractDurationMinutes(trimmed)
  const title = extractTitle(trimmed, result.text, [
    timeOfDay?.matchedPhrase ?? null,
    durationPhrase,
  ])

  const missingFields: MissingParseField[] = []
  if (!hasDate) missingFields.push('date')
  if (!hasStartTime) missingFields.push('startTime')
  if (!title) missingFields.push('title')

  if (missingFields.length > 0) {
    return {
      success: false,
      missingFields,
      rawInput: text,
      message: formatMissingFieldsMessage(missingFields),
    }
  }

  const startDate = result.start.date()
  if (!hasExplicitHour && timeOfDay) {
    startDate.setHours(timeOfDay.hour, timeOfDay.minute, 0, 0)
  }

  let endDate: Date
  if (result.end && result.end.isCertain('hour')) {
    endDate = result.end.date()
    if (endDate.getTime() <= startDate.getTime()) {
      endDate = new Date(startDate.getTime() + durationMinutes * 60 * 1000)
    }
  } else {
    endDate = new Date(startDate.getTime() + durationMinutes * 60 * 1000)
  }

  return {
    success: true,
    title,
    date: formatLocalDate(startDate),
    startTime: formatTimeHHmm(startDate),
    endTime: formatTimeHHmm(endDate),
    startDatetime: startDate.toISOString(),
    endDatetime: endDate.toISOString(),
    eventType: detectEventType(trimmed),
    missingFields: [],
  }
}
