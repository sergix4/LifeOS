import { GetCommand } from '@aws-sdk/lib-dynamodb'
import { ApiGatewayEvent, Routine } from '../../types'
import { docClient, getRoutinesTableName } from '../../utils/dynamodb'
import { HttpResponse, serverError, success } from '../../utils/response'

/**
 * Lambda handler for getting user's routine
 * GET /routine
 */
export const handler = async (_event: ApiGatewayEvent): Promise<HttpResponse> => {
  try {
    const data = await docClient.send(
      new GetCommand({
        TableName: getRoutinesTableName(),
        Key: { id: 'default' },
      })
    )

    if (!data.Item) {
      return success(null)
    }

    return success(data.Item as Routine)
  } catch (error) {
    console.error('Error getting routine:', error)
    return serverError('Failed to get routine')
  }
}
