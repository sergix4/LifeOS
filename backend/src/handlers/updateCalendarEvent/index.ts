import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb'
import { ApiGatewayEvent, CalendarEvent, UpdateCalendarEventRequest } from '../../types'
import { docClient, getCalendarEventsTableName } from '../../utils/dynamodb'
import { badRequest, HttpResponse, notFound, serverError, success } from '../../utils/response'
import { computeYearMonth, isValidDateString, parseJsonBody, VALID_EVENT_TYPES } from '../../utils/validation'

/**
 * Lambda handler for updating a calendar event
 * PUT /calendar-events/{id}
 */
export const handler = async (event: ApiGatewayEvent): Promise<HttpResponse> => {
  try {
    const id = event.pathParameters?.id
    if (!id) {
      return badRequest('Event ID is required')
    }

    const parsed = parseJsonBody<UpdateCalendarEventRequest>(event.body)
    if ('error' in parsed) {
      return badRequest(parsed.error)
    }

    const { title, description, startDatetime, endDatetime, eventType } = parsed.data

    if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
      return badRequest('Title cannot be empty')
    }

    if (startDatetime !== undefined && !isValidDateString(startDatetime)) {
      return badRequest('Start datetime must be a valid date')
    }

    if (endDatetime !== undefined && !isValidDateString(endDatetime)) {
      return badRequest('End datetime must be a valid date')
    }

    if (eventType !== undefined && !VALID_EVENT_TYPES.includes(eventType)) {
      return badRequest('Event type must be one of: Personal, Estudiantil, Trabajo')
    }

    const tableName = getCalendarEventsTableName()
    const existingResult = await docClient.send(
      new GetCommand({
        TableName: tableName,
        Key: { id },
      })
    )

    if (!existingResult.Item) {
      return notFound('Event not found')
    }

    const existingEvent = existingResult.Item as CalendarEvent
    const mergedStart = startDatetime ?? existingEvent.startDatetime
    const mergedEnd = endDatetime ?? existingEvent.endDatetime

    if (new Date(mergedEnd).getTime() <= new Date(mergedStart).getTime()) {
      return badRequest('End datetime must be after start datetime')
    }

    const updatedEvent: CalendarEvent = {
      ...existingEvent,
      title: title !== undefined ? title.trim() : existingEvent.title,
      description: description !== undefined ? description.trim() : existingEvent.description ?? '',
      startDatetime: mergedStart,
      endDatetime: mergedEnd,
      eventType: eventType ?? existingEvent.eventType,
      yearMonth: computeYearMonth(mergedStart),
      updatedAt: new Date().toISOString(),
    }

    await docClient.send(
      new PutCommand({
        TableName: tableName,
        Item: updatedEvent,
      })
    )

    return success(updatedEvent)
  } catch (error) {
    console.error('Error updating calendar event:', error)
    return serverError('Failed to update calendar event')
  }
}
