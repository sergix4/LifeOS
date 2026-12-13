import { QueryCommand, ScanCommand } from '@aws-sdk/lib-dynamodb'
import { ApiGatewayEvent, CalendarEvent } from '../../types'
import { docClient, getCalendarEventsTableName } from '../../utils/dynamodb'
import { badRequest, HttpResponse, serverError, success } from '../../utils/response'

/**
 * Lambda handler for getting calendar events
 * GET /calendar-events?yearMonth=YYYY-MM (optional)
 */
export const handler = async (event: ApiGatewayEvent): Promise<HttpResponse> => {
  try {
    const rawYearMonth = event.queryStringParameters?.yearMonth
    const tableName = getCalendarEventsTableName()

    if (rawYearMonth) {
      if (!/^\d{4}-\d{2}$/.test(rawYearMonth)) {
        return badRequest('yearMonth must follow YYYY-MM format')
      }

      const data = await docClient.send(
        new QueryCommand({
          TableName: tableName,
          IndexName: 'byMonth-index',
          KeyConditionExpression: 'yearMonth = :ym',
          ExpressionAttributeValues: {
            ':ym': rawYearMonth,
          },
        })
      )

      return success((data.Items || []) as CalendarEvent[])
    }

    const data = await docClient.send(
      new ScanCommand({
        TableName: tableName,
      })
    )

    return success((data.Items || []) as CalendarEvent[])
  } catch (error) {
    console.error('Error getting calendar events:', error)
    return serverError('Failed to get calendar events')
  }
}
