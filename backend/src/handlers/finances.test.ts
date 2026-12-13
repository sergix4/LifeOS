import { beforeEach, describe, expect, it, vi } from 'vitest'
import { docClient } from '../utils/dynamodb'
import { handler as getFinanceProfile } from './getFinanceProfile/index'
import { handler as saveFinanceProfile } from './saveFinanceProfile/index'
import { handler as getExpenses } from './getExpenses/index'
import { handler as createExpense } from './createExpense/index'
import { handler as deleteExpense } from './deleteExpense/index'

const expectCorsHeaders = (headers: Record<string, string>) => {
  expect(headers['Access-Control-Allow-Origin']).toBe('*')
  expect(headers['Access-Control-Allow-Headers']).toBe('Content-Type,Authorization')
  expect(headers['Access-Control-Allow-Methods']).toBe('OPTIONS,POST,GET,PUT,DELETE')
}

describe('Finances Lambda Handlers', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('getFinanceProfile returns default minimum-wage profile when none saved', async () => {
    vi.spyOn(docClient, 'send').mockResolvedValueOnce({ Item: undefined } as never)

    const res = await getFinanceProfile({})
    expect(res.statusCode).toBe(200)
    expectCorsHeaders(res.headers)
    const body = JSON.parse(res.body)
    expect(body.monthlyIncomes.month1).toBe(355875)
    expect(body.monthlyIncomes.month2).toBe(711750)
    expect(body.budgetPercentages.Ahorro).toBe(65)
  })

  it('saveFinanceProfile validates percentages sum to 100 and saves profile', async () => {
    vi.spyOn(docClient, 'send').mockResolvedValueOnce({} as never)

    const ok = await saveFinanceProfile({
      body: JSON.stringify({
        monthlyIncomes: { month1: 400000, month2: 750000, month3: 750000, month4: 750000 },
        budgetPercentages: {
          'Salidas en pareja': 25,
          'Compras personales y gustos': 15,
          Imprevistos: 10,
          Ahorro: 50,
        },
      }),
    })
    expect(ok.statusCode).toBe(200)
    expectCorsHeaders(ok.headers)

    const badSum = await saveFinanceProfile({
      body: JSON.stringify({
        monthlyIncomes: { month1: 400000, month2: 750000, month3: 750000, month4: 750000 },
        budgetPercentages: {
          'Salidas en pareja': 50,
          'Compras personales y gustos': 40,
          Imprevistos: 20,
          Ahorro: 0,
        },
      }),
    })
    expect(badSum.statusCode).toBe(400)
    expectCorsHeaders(badSum.headers)
  })

  it('createExpense validates inputs and writes to DynamoDB', async () => {
    vi.spyOn(docClient, 'send').mockResolvedValueOnce({} as never)

    const ok = await createExpense({
      body: JSON.stringify({
        description: 'Cena',
        amount: 50000,
        category: 'Salidas en pareja',
        month: 1,
      }),
    })
    expect(ok.statusCode).toBe(200)
    expectCorsHeaders(ok.headers)

    const invalidAmount = await createExpense({
      body: JSON.stringify({
        description: 'Cena',
        amount: -100,
        category: 'Salidas en pareja',
        month: 1,
      }),
    })
    expect(invalidAmount.statusCode).toBe(400)
    expectCorsHeaders(invalidAmount.headers)
  })

  it('getExpenses queries by month and handles DB errors', async () => {
    vi.spyOn(docClient, 'send').mockResolvedValueOnce({ Items: [{ id: 'x1', month: 2 }] } as never)

    const ok = await getExpenses({ queryStringParameters: { month: '2' } })
    expect(ok.statusCode).toBe(200)
    expectCorsHeaders(ok.headers)
    expect(JSON.parse(ok.body)).toEqual([{ id: 'x1', month: 2 }])

    vi.spyOn(docClient, 'send').mockRejectedValueOnce(new Error('Dynamo failure'))
    const err = await getExpenses({ queryStringParameters: { month: '2' } })
    expect(err.statusCode).toBe(500)
    expectCorsHeaders(err.headers)
  })

  it('deleteExpense deletes item and returns 404 when missing', async () => {
    vi.spyOn(docClient, 'send')
      .mockResolvedValueOnce({ Item: { id: 'x1' } } as never)
      .mockResolvedValueOnce({} as never)

    const ok = await deleteExpense({ pathParameters: { id: 'x1' } })
    expect(ok.statusCode).toBe(200)
    expectCorsHeaders(ok.headers)

    vi.spyOn(docClient, 'send').mockResolvedValueOnce({ Item: undefined } as never)
    const missing = await deleteExpense({ pathParameters: { id: 'none' } })
    expect(missing.statusCode).toBe(404)
    expectCorsHeaders(missing.headers)
  })
})
