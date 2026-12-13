"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamodb_1 = require("../../utils/dynamodb");
const response_1 = require("../../utils/response");
/**
 * Lambda handler for getting user's routine
 * GET /routine
 */
const handler = async (_event) => {
    try {
        const data = await dynamodb_1.docClient.send(new lib_dynamodb_1.GetCommand({
            TableName: (0, dynamodb_1.getRoutinesTableName)(),
            Key: { id: 'default' },
        }));
        if (!data.Item) {
            return (0, response_1.success)(null);
        }
        return (0, response_1.success)(data.Item);
    }
    catch (error) {
        console.error('Error getting routine:', error);
        return (0, response_1.serverError)('Failed to get routine');
    }
};
exports.handler = handler;
//# sourceMappingURL=index.js.map