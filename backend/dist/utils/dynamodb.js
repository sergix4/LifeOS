"use strict";
/**
 * DynamoDB client configuration using AWS SDK v3
 * Uses @aws-sdk/client-dynamodb and @aws-sdk/lib-dynamodb
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getExpensesTableName = exports.getFinanceProfilesTableName = exports.getMonthlyCyclesTableName = exports.getRoutinesTableName = exports.getCalendarEventsTableName = exports.getTasksTableName = exports.docClient = void 0;
const client_dynamodb_1 = require("@aws-sdk/client-dynamodb");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamoDbClient = new client_dynamodb_1.DynamoDBClient({
    region: process.env.AWS_REGION || 'us-east-1',
});
exports.docClient = lib_dynamodb_1.DynamoDBDocumentClient.from(dynamoDbClient, {
    marshallOptions: {
        removeUndefinedValues: true,
    },
});
const getTasksTableName = () => process.env.TASKS_TABLE || 'lifeos-tasks';
exports.getTasksTableName = getTasksTableName;
const getCalendarEventsTableName = () => process.env.CALENDAR_EVENTS_TABLE || 'lifeos-calendar-events';
exports.getCalendarEventsTableName = getCalendarEventsTableName;
const getRoutinesTableName = () => process.env.ROUTINES_TABLE || 'lifeos-routines';
exports.getRoutinesTableName = getRoutinesTableName;
const getMonthlyCyclesTableName = () => process.env.MONTHLY_CYCLES_TABLE || 'lifeos-monthly-cycles';
exports.getMonthlyCyclesTableName = getMonthlyCyclesTableName;
const getFinanceProfilesTableName = () => process.env.FINANCE_PROFILES_TABLE || 'lifeos-finance-profiles';
exports.getFinanceProfilesTableName = getFinanceProfilesTableName;
const getExpensesTableName = () => process.env.EXPENSES_TABLE || 'lifeos-expenses';
exports.getExpensesTableName = getExpensesTableName;
//# sourceMappingURL=dynamodb.js.map