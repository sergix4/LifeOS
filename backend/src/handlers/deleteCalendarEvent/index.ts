import { DeleteCommand, GetCommand } from '@aws-sdk/lib-dynamodb'
import { ApiGatewayEvent } from '../../types'
import { docClient, getCalendarEventsTableName } from '../../utils/dynamodb'
import { badRequest, HttpResponse, notFound, serverError, success } from '../../utils/response'

/**
 * Lambda handler for deleting a calendar event
 * DELETE /calendar-events/{id}
 */
export const handler = async (event: ApiGatewayEvent): Promise<HttpResponse> => {
  try {
    const id = event.pathParameters?.id
    if (!id) {
      return badRequest('Event ID is required')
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

    await docClient.send(
      new DeleteCommand({
        TableName: tableName,
        Key: { id },
      })
    )

    return success({ message: 'Event deleted successfully' })
  } catch (error) {
    console.error('Error deleting calendar event:', error)
    return serverError('Failed to delete calendar event')
  }
}
