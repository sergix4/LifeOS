/**
 * DynamoDB client configuration using AWS SDK v3
 * Uses @aws-sdk/client-dynamodb and @aws-sdk/lib-dynamodb
 */

import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb'

const dynamoDbClient = new DynamoDBClient({
  region: process.env.AWS_REGION || 'us-east-1',
})

export const docClient = DynamoDBDocumentClient.from(dynamoDbClient, {
  marshallOptions: {
    removeUndefinedValues: true,
  },
})

export const getTasksTableName = (): string =>
  process.env.TASKS_TABLE || 'lifeos-tasks'

export const getCalendarEventsTableName = (): string =>
  process.env.CALENDAR_EVENTS_TABLE || 'lifeos-calendar-events'

export const getRoutinesTableName = (): string =>
  process.env.ROUTINES_TABLE || 'lifeos-routines'

export const getMonthlyCyclesTableName = (): string =>
  process.env.MONTHLY_CYCLES_TABLE || 'lifeos-monthly-cycles'

export const getFinanceProfilesTableName = (): string =>
  process.env.FINANCE_PROFILES_TABLE || 'lifeos-finance-profiles'

export const getExpensesTableName = (): string =>
  process.env.EXPENSES_TABLE || 'lifeos-expenses'
