import { QueryCommand, ScanCommand } from '@aws-sdk/lib-dynamodb'
import { ApiGatewayEvent, Expense } from '../../types'
import { docClient, getExpensesTableName } from '../../utils/dynamodb'
import { badRequest, HttpResponse, serverError, success } from '../../utils/response'

/**
 * Lambda handler for getting expenses (optionally filtered by month)
 * GET /expenses?month=1..4
 */
export const handler = async (event: ApiGatewayEvent): Promise<HttpResponse> => {
  try {
    const monthParam = event.queryStringParameters?.month
    const tableName = getExpensesTableName()

    if (monthParam !== undefined) {
      const monthNum = Number(monthParam)
      if (!Number.isInteger(monthNum) || monthNum < 1 || monthNum > 4) {
        return badRequest('Month must be an integer between 1 and 4')
      }

      const data = await docClient.send(
        new QueryCommand({
          TableName: tableName,
          IndexName: 'byMonth-index',
          KeyConditionExpression: '#m = :month',
          ExpressionAttributeNames: {
            '#m': 'month',
          },
          ExpressionAttributeValues: {
            ':month': monthNum,
          },
        })
      )

      return success((data.Items || []) as Expense[])
    }

    const data = await docClient.send(
      new ScanCommand({
        TableName: tableName,
      })
    )

    return success((data.Items || []) as Expense[])
  } catch (error) {
    console.error('Error getting expenses:', error)
    return serverError('Failed to get expenses')
  }
}
