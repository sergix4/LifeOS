"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamodb_1 = require("../../utils/dynamodb");
const response_1 = require("../../utils/response");
/**
 * Lambda handler for getting calendar events
 * GET /calendar-events?yearMonth=YYYY-MM (optional)
 */
const handler = async (event) => {
    try {
        const rawYearMonth = event.queryStringParameters?.yearMonth;
        const tableName = (0, dynamodb_1.getCalendarEventsTableName)();
        if (rawYearMonth) {
            if (!/^\d{4}-\d{2}$/.test(rawYearMonth)) {
                return (0, response_1.badRequest)('yearMonth must follow YYYY-MM format');
            }
            const data = await dynamodb_1.docClient.send(new lib_dynamodb_1.QueryCommand({
                TableName: tableName,
                IndexName: 'byMonth-index',
                KeyConditionExpression: 'yearMonth = :ym',
                ExpressionAttributeValues: {
                    ':ym': rawYearMonth,
                },
            }));
            return (0, response_1.success)((data.Items || []));
        }
        const data = await dynamodb_1.docClient.send(new lib_dynamodb_1.ScanCommand({
            TableName: tableName,
        }));
        return (0, response_1.success)((data.Items || []));
    }
    catch (error) {
        console.error('Error getting calendar events:', error);
        return (0, response_1.serverError)('Failed to get calendar events');
    }
};
exports.handler = handler;
//# sourceMappingURL=index.js.map