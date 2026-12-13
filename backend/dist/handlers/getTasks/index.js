"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamodb_1 = require("../../utils/dynamodb");
const response_1 = require("../../utils/response");
/**
 * Lambda handler for getting all tasks
 * GET /tasks
 */
const handler = async (_event) => {
    try {
        const data = await dynamodb_1.docClient.send(new lib_dynamodb_1.ScanCommand({
            TableName: (0, dynamodb_1.getTasksTableName)(),
        }));
        const tasks = (data.Items || []);
        return (0, response_1.success)(tasks);
    }
    catch (error) {
        console.error('Error getting tasks:', error);
        return (0, response_1.serverError)('Failed to get tasks');
    }
};
exports.handler = handler;
//# sourceMappingURL=index.js.map