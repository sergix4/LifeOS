"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamodb_1 = require("../../utils/dynamodb");
const response_1 = require("../../utils/response");
/**
 * Lambda handler for getting monthly cycle by month
 * GET /monthly-cycles/{month}
 */
const handler = async (event) => {
    try {
        const monthParam = event.pathParameters?.month;
        if (!monthParam) {
            return (0, response_1.badRequest)('Month is required');
        }
        const monthNum = Number(monthParam);
        if (!Number.isInteger(monthNum) || monthNum < 1 || monthNum > 4) {
            return (0, response_1.badRequest)('Month must be an integer between 1 and 4');
        }
        const data = await dynamodb_1.docClient.send(new lib_dynamodb_1.GetCommand({
            TableName: (0, dynamodb_1.getMonthlyCyclesTableName)(),
            Key: { id: `month-${monthNum}` },
        }));
        if (!data.Item) {
            return (0, response_1.success)(null);
        }
        return (0, response_1.success)(data.Item);
    }
    catch (error) {
        console.error('Error getting monthly cycle:', error);
        return (0, response_1.serverError)('Failed to get monthly cycle');
    }
};
exports.handler = handler;
//# sourceMappingURL=index.js.map