import { randomUUID } from 'crypto'
import { PutCommand } from '@aws-sdk/lib-dynamodb'
import { ApiGatewayEvent, CalendarEvent, CreateCalendarEventRequest } from '../../types'
import { docClient, getCalendarEventsTableName } from '../../utils/dynamodb'
import { badRequest, HttpResponse, serverError, success } from '../../utils/response'
import { computeYearMonth, isValidDateString, parseJsonBody, VALID_EVENT_TYPES } from '../../utils/validation'

/**
 * Lambda handler for creating a calendar event
 * POST /calendar-events
 */
export const handler = async (event: ApiGatewayEvent): Promise<HttpResponse> => {
  try {
    const parsed = parseJsonBody<Partial<CreateCalendarEventRequest>>(event.body)
    if ('error' in parsed) {
      return badRequest(parsed.error)
    }

    const { title, description, startDatetime, endDatetime, eventType } = parsed.data

    if (!title || typeof title !== 'string' || title.trim() === '') {
      return badRequest('Title is required and cannot be empty')
    }

    if (!isValidDateString(startDatetime)) {
      return badRequest('Start datetime is required and must be a valid date')
    }

    if (!isValidDateString(endDatetime)) {
      return badRequest('End datetime is required and must be a valid date')
    }

    if (new Date(endDatetime).getTime() <= new Date(startDatetime).getTime()) {
      return badRequest('End datetime must be after start datetime')
    }

    if (!eventType || !VALID_EVENT_TYPES.includes(eventType)) {
      return badRequest('Event type is required and must be one of: Personal, Estudiantil, Trabajo')
    }

    const now = new Date().toISOString()
    const eventItem: CalendarEvent = {
      id: randomUUID(),
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      startDatetime,
      endDatetime,
      eventType,
      yearMonth: computeYearMonth(startDatetime),
      createdAt: now,
      updatedAt: now,
    }

    await docClient.send(
      new PutCommand({
        TableName: getCalendarEventsTableName(),
        Item: eventItem,
      })
    )

    return success(eventItem)
  } catch (error) {
    console.error('Error creating calendar event:', error)
    return serverError('Failed to create calendar event')
  }
}
