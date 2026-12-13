import { DeleteCommand, GetCommand } from '@aws-sdk/lib-dynamodb'
import { ApiGatewayEvent } from '../../types'
import { docClient, getExpensesTableName } from '../../utils/dynamodb'
import { badRequest, HttpResponse, notFound, serverError, success } from '../../utils/response'

/**
 * Lambda handler for deleting an expense
 * DELETE /expenses/{id}
 */
export const handler = async (event: ApiGatewayEvent): Promise<HttpResponse> => {
  try {
    const id = event.pathParameters?.id
    if (!id) {
      return badRequest('Expense ID is required')
    }

    const tableName = getExpensesTableName()
    const existingResult = await docClient.send(
      new GetCommand({
        TableName: tableName,
        Key: { id },
      })
    )

    if (!existingResult.Item) {
      return notFound('Expense not found')
    }

    await docClient.send(
      new DeleteCommand({
        TableName: tableName,
        Key: { id },
      })
    )

    return success({ message: 'Expense deleted successfully' })
  } catch (error) {
    console.error('Error deleting expense:', error)
    return serverError('Failed to delete expense')
  }
}
