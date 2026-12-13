import { GetCommand } from '@aws-sdk/lib-dynamodb'
import { ApiGatewayEvent, MonthlyCycle } from '../../types'
import { docClient, getMonthlyCyclesTableName } from '../../utils/dynamodb'
import { badRequest, HttpResponse, serverError, success } from '../../utils/response'

/**
 * Lambda handler for getting monthly cycle by month
 * GET /monthly-cycles/{month}
 */
export const handler = async (event: ApiGatewayEvent): Promise<HttpResponse> => {
  try {
    const monthParam = event.pathParameters?.month
    if (!monthParam) {
      return badRequest('Month is required')
    }

    const monthNum = Number(monthParam)
    if (!Number.isInteger(monthNum) || monthNum < 1 || monthNum > 4) {
      return badRequest('Month must be an integer between 1 and 4')
    }

    const data = await docClient.send(
      new GetCommand({
        TableName: getMonthlyCyclesTableName(),
        Key: { id: `month-${monthNum}` },
      })
    )

    if (!data.Item) {
      return success(null)
    }

    return success(data.Item as MonthlyCycle)
  } catch (error) {
    console.error('Error getting monthly cycle:', error)
    return serverError('Failed to get monthly cycle')
  }
}
