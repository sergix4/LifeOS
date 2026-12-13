import { describe, expect, it } from 'vitest'
import { parseCommand } from './chatService'

describe('chatService.parseCommand (Spanish NL parsing)', () => {
  // Monday 2026-12-14 09:00 local
  const refDate = new Date(2026, 11, 14, 9, 0, 0)

  it('parses "mañana a las 3pm clases de programación" as Estudiantil', () => {
    const result = parseCommand('mañana a las 3pm clases de programación', refDate)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.date).toBe('2026-12-15')
      expect(result.startTime).toBe('15:00')
      expect(result.endTime).toBe('16:00')
      expect(result.eventType).toBe('Estudiantil')
      expect(result.title.toLowerCase()).toContain('clases de programación')
    }
  })

  it('parses "viernes en la tarde gimnasio" as Personal with 15:00 start', () => {
    const result = parseCommand('viernes en la tarde gimnasio', refDate)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.date).toBe('2026-12-18')
      expect(result.startTime).toBe('15:00')
      expect(result.eventType).toBe('Personal')
      expect(result.title.toLowerCase()).toBe('gimnasio')
    }
  })

  it('parses work event with explicit duration', () => {
    const result = parseCommand('mañana a las 10am por 2 horas reunión de trabajo', refDate)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.startTime).toBe('10:00')
      expect(result.endTime).toBe('12:00')
      expect(result.eventType).toBe('Trabajo')
      expect(result.title.toLowerCase()).toContain('reunión de trabajo')
    }
  })

  it('returns missingFields when date/time or title is missing', () => {
    const noDate = parseCommand('reunión importante', refDate)
    expect(noDate.success).toBe(false)
    if (!noDate.success) {
      expect(noDate.missingFields).toContain('date')
    }

    const noTime = parseCommand('mañana reunión', refDate)
    expect(noTime.success).toBe(false)
    if (!noTime.success) {
      expect(noTime.missingFields).toContain('startTime')
    }

    const noTitle = parseCommand('mañana a las 3pm', refDate)
    expect(noTitle.success).toBe(false)
    if (!noTitle.success) {
      expect(noTitle.missingFields).toContain('title')
    }
  })
})
