"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamodb_1 = require("../../utils/dynamodb");
const response_1 = require("../../utils/response");
/**
 * Lambda handler for deleting a task
 * DELETE /tasks/{id}
 */
const handler = async (event) => {
    try {
        const id = event.pathParameters?.id;
        if (!id) {
            return (0, response_1.badRequest)('Task ID is required');
        }
        const tableName = (0, dynamodb_1.getTasksTableName)();
        const existingResult = await dynamodb_1.docClient.send(new lib_dynamodb_1.GetCommand({
            TableName: tableName,
            Key: { id },
        }));
        if (!existingResult.Item) {
            return (0, response_1.notFound)('Task not found');
        }
        await dynamodb_1.docClient.send(new lib_dynamodb_1.DeleteCommand({
            TableName: tableName,
            Key: { id },
        }));
        return (0, response_1.success)({ message: 'Task deleted successfully' });
    }
    catch (error) {
        console.error('Error deleting task:', error);
        return (0, response_1.serverError)('Failed to delete task');
    }
};
exports.handler = handler;
//# sourceMappingURL=index.js.map