/**
 * DynamoDB client configuration using AWS SDK v3
 * Uses @aws-sdk/client-dynamodb and @aws-sdk/lib-dynamodb
 */
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
export declare const docClient: DynamoDBDocumentClient;
export declare const getTasksTableName: () => string;
export declare const getCalendarEventsTableName: () => string;
export declare const getRoutinesTableName: () => string;
export declare const getMonthlyCyclesTableName: () => string;
export declare const getFinanceProfilesTableName: () => string;
export declare const getExpensesTableName: () => string;
//# sourceMappingURL=dynamodb.d.ts.map