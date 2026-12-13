"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamodb_1 = require("../../utils/dynamodb");
const response_1 = require("../../utils/response");
const validation_1 = require("../../utils/validation");
/**
 * Lambda handler for updating a task
 * PUT /tasks/{id}
 */
const handler = async (event) => {
    try {
        const id = event.pathParameters?.id;
        if (!id) {
            return (0, response_1.badRequest)('Task ID is required');
        }
        const parsed = (0, validation_1.parseJsonBody)(event.body);
        if ('error' in parsed) {
            return (0, response_1.badRequest)(parsed.error);
        }
        const { title, description, taskType, dueDate, complexity, completed } = parsed.data;
        if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
            return (0, response_1.badRequest)('Title cannot be empty');
        }
        if (taskType !== undefined && !validation_1.VALID_TASK_TYPES.includes(taskType)) {
            return (0, response_1.badRequest)('Task type must be one of: Estudio, Personal, Trabajo');
        }
        if (dueDate !== undefined && !(0, validation_1.isValidDateString)(dueDate)) {
            return (0, response_1.badRequest)('Due date must be a valid date');
        }
        if (complexity !== undefined &&
            (typeof complexity !== 'number' || !Number.isInteger(complexity) || complexity < 1 || complexity > 10)) {
            return (0, response_1.badRequest)('Complexity must be an integer between 1 and 10');
        }
        const tableName = (0, dynamodb_1.getTasksTableName)();
        const existingResult = await dynamodb_1.docClient.send(new lib_dynamodb_1.GetCommand({
            TableName: tableName,
            Key: { id },
        }));
        if (!existingResult.Item) {
            return (0, response_1.notFound)('Task not found');
        }
        const existingTask = existingResult.Item;
        const updatedTask = {
            ...existingTask,
            title: title !== undefined ? title.trim() : existingTask.title,
            description: description !== undefined ? description.trim() : existingTask.description ?? '',
            taskType: taskType ?? existingTask.taskType,
            dueDate: dueDate ?? existingTask.dueDate,
            complexity: complexity ?? existingTask.complexity,
            completed: completed !== undefined ? Boolean(completed) : existingTask.completed,
            updatedAt: new Date().toISOString(),
        };
        await dynamodb_1.docClient.send(new lib_dynamodb_1.PutCommand({
            TableName: tableName,
            Item: updatedTask,
        }));
        return (0, response_1.success)(updatedTask);
    }
    catch (error) {
        console.error('Error updating task:', error);
        return (0, response_1.serverError)('Failed to update task');
    }
};
exports.handler = handler;
//# sourceMappingURL=index.js.map