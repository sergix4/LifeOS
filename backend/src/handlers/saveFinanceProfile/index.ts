import { PutCommand } from '@aws-sdk/lib-dynamodb'
import {
  ApiGatewayEvent,
  BudgetPercentages,
  FinanceProfile,
  MonthlyIncomes,
  SaveFinanceProfileRequest,
} from '../../types'
import { docClient, getFinanceProfilesTableName } from '../../utils/dynamodb'
import { badRequest, HttpResponse, serverError, success } from '../../utils/response'
import { parseJsonBody, VALID_BUDGET_CATEGORIES } from '../../utils/validation'

function validateMonthlyIncomes(monthlyIncomes: unknown): string | null {
  if (!monthlyIncomes || typeof monthlyIncomes !== 'object') {
    return 'Monthly incomes are required'
  }

  const record = monthlyIncomes as Record<string, unknown>
  for (let i = 1; i <= 4; i++) {
    const val = record[`month${i}`]
    if (typeof val !== 'number' || !Number.isFinite(val) || val <= 0) {
      return `Monthly income ${i} must be a positive number`
    }
  }

  return null
}

function validateBudgetPercentages(budgetPercentages: unknown): string | null {
  if (!budgetPercentages || typeof budgetPercentages !== 'object') {
    return 'Budget percentages are required'
  }

  const record = budgetPercentages as Record<string, unknown>
  let total = 0

  for (const category of VALID_BUDGET_CATEGORIES) {
    const val = record[category]
    if (typeof val !== 'number' || !Number.isFinite(val) || val < 0 || val > 100) {
      return `Budget percentage for ${category} must be between 0 and 100`
    }
    total += val
  }

  if (Math.abs(total - 100) > 0.01) {
    return `Budget percentages must sum to 100% (currently ${total}%)`
  }

  return null
}

/**
 * Lambda handler for saving user's finance profile
 * PUT /finance-profile
 */
export const handler = async (event: ApiGatewayEvent): Promise<HttpResponse> => {
  try {
    const parsed = parseJsonBody<Partial<SaveFinanceProfileRequest>>(event.body)
    if ('error' in parsed) {
      return badRequest(parsed.error)
    }

    const { monthlyIncomes, budgetPercentages } = parsed.data

    const incomeError = validateMonthlyIncomes(monthlyIncomes)
    if (incomeError) {
      return badRequest(incomeError)
    }

    const percentageError = validateBudgetPercentages(budgetPercentages)
    if (percentageError) {
      return badRequest(percentageError)
    }

    const now = new Date().toISOString()
    const profile: FinanceProfile = {
      id: 'default',
      monthlyIncomes: monthlyIncomes as MonthlyIncomes,
      budgetPercentages: budgetPercentages as BudgetPercentages,
      createdAt: now,
      updatedAt: now,
    }

    await docClient.send(
      new PutCommand({
        TableName: getFinanceProfilesTableName(),
        Item: profile,
      })
    )

    return success(profile)
  } catch (error) {
    console.error('Error saving finance profile:', error)
    return serverError('Failed to save finance profile')
  }
}
