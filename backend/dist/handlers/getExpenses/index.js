"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamodb_1 = require("../../utils/dynamodb");
const response_1 = require("../../utils/response");
/**
 * Lambda handler for getting expenses (optionally filtered by month)
 * GET /expenses?month=1..4
 */
const handler = async (event) => {
    try {
        const monthParam = event.queryStringParameters?.month;
        const tableName = (0, dynamodb_1.getExpensesTableName)();
        if (monthParam !== undefined) {
            const monthNum = Number(monthParam);
            if (!Number.isInteger(monthNum) || monthNum < 1 || monthNum > 4) {
                return (0, response_1.badRequest)('Month must be an integer between 1 and 4');
            }
            const data = await dynamodb_1.docClient.send(new lib_dynamodb_1.QueryCommand({
                TableName: tableName,
                IndexName: 'byMonth-index',
                KeyConditionExpression: '#m = :month',
                ExpressionAttributeNames: {
                    '#m': 'month',
                },
                ExpressionAttributeValues: {
                    ':month': monthNum,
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
        console.error('Error getting expenses:', error);
        return (0, response_1.serverError)('Failed to get expenses');
    }
};
exports.handler = handler;
//# sourceMappingURL=index.js.map