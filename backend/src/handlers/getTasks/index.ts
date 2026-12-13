import { ScanCommand } from '@aws-sdk/lib-dynamodb'
import { ApiGatewayEvent, Task } from '../../types'
import { docClient, getTasksTableName } from '../../utils/dynamodb'
import { HttpResponse, serverError, success } from '../../utils/response'

/**
 * Lambda handler for getting all tasks
 * GET /tasks
 */
export const handler = async (_event: ApiGatewayEvent): Promise<HttpResponse> => {
  try {
    const data = await docClient.send(
      new ScanCommand({
        TableName: getTasksTableName(),
      })
    )

    const tasks = (data.Items || []) as Task[]
    return success(tasks)
  } catch (error) {
    console.error('Error getting tasks:', error)
    return serverError('Failed to get tasks')
  }
}
