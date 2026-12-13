import { GetCommand } from '@aws-sdk/lib-dynamodb'
import { ApiGatewayEvent, FinanceProfile } from '../../types'
import { docClient, getFinanceProfilesTableName } from '../../utils/dynamodb'
import { HttpResponse, serverError, success } from '../../utils/response'

const DEFAULT_FINANCE_PROFILE: FinanceProfile = {
  id: 'default',
  monthlyIncomes: {
    month1: 355875,
    month2: 711750,
    month3: 711750,
    month4: 711750,
  },
  budgetPercentages: {
    'Salidas en pareja': 20,
    'Compras personales y gustos': 15,
    Imprevistos: 0,
    Ahorro: 65,
  },
  createdAt: new Date(0).toISOString(),
  updatedAt: new Date(0).toISOString(),
}

/**
 * Lambda handler for getting user's finance profile
 * GET /finance-profile
 */
export const handler = async (_event: ApiGatewayEvent): Promise<HttpResponse> => {
  try {
    const data = await docClient.send(
      new GetCommand({
        TableName: getFinanceProfilesTableName(),
        Key: { id: 'default' },
      })
    )

    if (!data.Item) {
      const now = new Date().toISOString()
      return success({
        ...DEFAULT_FINANCE_PROFILE,
        createdAt: now,
        updatedAt: now,
      })
    }

    return success(data.Item as FinanceProfile)
  } catch (error) {
    console.error('Error getting finance profile:', error)
    return serverError('Failed to get finance profile')
  }
}
