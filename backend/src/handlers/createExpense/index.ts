import { randomUUID } from 'crypto'
import { PutCommand } from '@aws-sdk/lib-dynamodb'
import { ApiGatewayEvent, CreateExpenseRequest, Expense } from '../../types'
import { docClient, getExpensesTableName } from '../../utils/dynamodb'
import { badRequest, HttpResponse, serverError, success } from '../../utils/response'
import { parseJsonBody, VALID_BUDGET_CATEGORIES } from '../../utils/validation'

/**
 * Lambda handler for creating an expense
 * POST /expenses
 */
export const handler = async (event: ApiGatewayEvent): Promise<HttpResponse> => {
  try {
    const parsed = parseJsonBody<Partial<CreateExpenseRequest>>(event.body)
    if ('error' in parsed) {
      return badRequest(parsed.error)
    }

    const { description, amount, category, month } = parsed.data

    if (!description || typeof description !== 'string' || description.trim() === '') {
      return badRequest('Description is required')
    }

    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
      return badRequest('Amount must be a positive number')
    }

    if (!category || !VALID_BUDGET_CATEGORIES.includes(category)) {
      return badRequest(
        'Category is required and must be one of: Salidas en pareja, Compras personales y gustos, Imprevistos, Ahorro'
      )
    }

    if (typeof month !== 'number' || !Number.isInteger(month) || month < 1 || month > 4) {
      return badRequest('Month must be an integer between 1 and 4')
    }

    const now = new Date().toISOString()
    const expense: Expense = {
      id: randomUUID(),
      description: description.trim(),
      amount,
      category,
      month,
      createdAt: now,
      updatedAt: now,
    }

    await docClient.send(
      new PutCommand({
        TableName: getExpensesTableName(),
        Item: expense,
      })
    )

    return success(expense)
  } catch (error) {
    console.error('Error creating expense:', error)
    return serverError('Failed to create expense')
  }
}
