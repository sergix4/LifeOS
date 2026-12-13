import { randomUUID } from 'crypto'
import { DeleteCommand, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb'
import {
  ActivateMonthlyCycleRequest,
  ApiGatewayEvent,
  CalendarEvent,
  MonthlyCycle,
  Routine,
} from '../../types'
import {
  docClient,
  getCalendarEventsTableName,
  getMonthlyCyclesTableName,
  getRoutinesTableName,
} from '../../utils/dynamodb'
import { badRequest, HttpResponse, serverError, success } from '../../utils/response'
import { computeYearMonth, parseJsonBody } from '../../utils/validation'

/**
 * Lambda handler for activating a monthly cycle
 * POST /monthly-cycles
 */
export const handler = async (event: ApiGatewayEvent): Promise<HttpResponse> => {
  try {
    const parsed = parseJsonBody<Partial<ActivateMonthlyCycleRequest>>(event.body)
    if ('error' in parsed) {
      return badRequest(parsed.error)
    }

    const { month, year, routineSnapshot } = parsed.data

    if (typeof month !== 'number' || !Number.isInteger(month) || month < 1 || month > 4) {
      return badRequest('Month must be an integer between 1 and 4')
    }

    let routine: Routine | undefined = routineSnapshot

    if (!routine) {
      const routineResult = await docClient.send(
        new GetCommand({
          TableName: getRoutinesTableName(),
          Key: { id: 'default' },
        })
      )
      routine = routineResult.Item as Routine | undefined
    }

    if (!routine || !Array.isArray(routine.trainingDays) || routine.trainingDays.length === 0) {
      return badRequest('Routine not found or has no training days')
    }

    const cycleId = `month-${month}`
    const cyclesTable = getMonthlyCyclesTableName()
    const calendarTable = getCalendarEventsTableName()

    // Delete old gym events if overwriting an existing monthly cycle
    const existingCycleResult = await docClient.send(
      new GetCommand({
        TableName: cyclesTable,
        Key: { id: cycleId },
      })
    )

    if (existingCycleResult.Item) {
      const existingCycle = existingCycleResult.Item as MonthlyCycle
      for (const oldEventId of existingCycle.calendarEventIds || []) {
        await docClient.send(
          new DeleteCommand({
            TableName: calendarTable,
            Key: { id: oldEventId },
          })
        )
      }
    }

    const now = new Date()
    const baseYear = typeof year === 'number' && Number.isInteger(year) ? year : now.getFullYear()
    const targetMonthDate = new Date(baseYear, now.getMonth() + (month - 1), 1)
    const targetYear = targetMonthDate.getFullYear()
    const targetMonthIndex = targetMonthDate.getMonth()
    const firstDow = targetMonthDate.getDay()

    const calendarEventIds: string[] = []
    const timestamp = now.toISOString()

    // Replicate routine across 4 weeks of the target month (days 1-28 guaranteed)
    for (let week = 0; week < 4; week++) {
      for (const trainingDay of routine.trainingDays) {
        const dayOfMonth = 1 + ((trainingDay.day - firstDow + 7) % 7) + week * 7
        const startDate = new Date(targetYear, targetMonthIndex, dayOfMonth, 9, 0, 0, 0)
        const endDate = new Date(targetYear, targetMonthIndex, dayOfMonth, 10, 30, 0, 0)
        const eventId = randomUUID()
        const startDatetime = startDate.toISOString()

        const calendarEvent: CalendarEvent = {
          id: eventId,
          title: 'Gimnasio',
          description: trainingDay.muscleGroup,
          startDatetime,
          endDatetime: endDate.toISOString(),
          eventType: 'Personal',
          yearMonth: computeYearMonth(startDatetime),
          createdAt: timestamp,
          updatedAt: timestamp,
        }

        await docClient.send(
          new PutCommand({
            TableName: calendarTable,
            Item: calendarEvent,
          })
        )

        calendarEventIds.push(eventId)
      }
    }

    const monthlyCycle: MonthlyCycle = {
      id: cycleId,
      month,
      year: targetYear,
      routineSnapshot: routine,
      calendarEventIds,
      createdAt: timestamp,
      updatedAt: timestamp,
    }

    await docClient.send(
      new PutCommand({
        TableName: cyclesTable,
        Item: monthlyCycle,
      })
    )

    return success(monthlyCycle)
  } catch (error) {
    console.error('Error activating monthly cycle:', error)
    return serverError('Failed to activate monthly cycle')
  }
}
