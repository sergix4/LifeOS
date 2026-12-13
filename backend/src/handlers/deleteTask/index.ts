import { DeleteCommand, GetCommand } from '@aws-sdk/lib-dynamodb'
import { ApiGatewayEvent } from '../../types'
import { docClient, getTasksTableName } from '../../utils/dynamodb'
import { badRequest, HttpResponse, notFound, serverError, success } from '../../utils/response'

/**
 * Lambda handler for deleting a task
 * DELETE /tasks/{id}
 */
export const handler = async (event: ApiGatewayEvent): Promise<HttpResponse> => {
  try {
    const id = event.pathParameters?.id
    if (!id) {
      return badRequest('Task ID is required')
    }

    const tableName = getTasksTableName()
    const existingResult = await docClient.send(
      new GetCommand({
        TableName: tableName,
        Key: { id },
      })
    )

    if (!existingResult.Item) {
      return notFound('Task not found')
    }

    await docClient.send(
      new DeleteCommand({
        TableName: tableName,
        Key: { id },
      })
    )

    return success({ message: 'Task deleted successfully' })
  } catch (error) {
    console.error('Error deleting task:', error)
    return serverError('Failed to delete task')
  }
}
