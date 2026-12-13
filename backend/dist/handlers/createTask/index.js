"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const crypto_1 = require("crypto");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamodb_1 = require("../../utils/dynamodb");
const response_1 = require("../../utils/response");
const validation_1 = require("../../utils/validation");
/**
 * Lambda handler for creating a new task
 * POST /tasks
 */
const handler = async (event) => {
    try {
        const parsed = (0, validation_1.parseJsonBody)(event.body);
        if ('error' in parsed) {
            return (0, response_1.badRequest)(parsed.error);
        }
        const { title, description, taskType, dueDate, complexity, completed } = parsed.data;
        if (!title || typeof title !== 'string' || title.trim() === '') {
            return (0, response_1.badRequest)('Title is required');
        }
        if (!taskType || !validation_1.VALID_TASK_TYPES.includes(taskType)) {
            return (0, response_1.badRequest)('Task type is required and must be one of: Estudio, Personal, Trabajo');
        }
        if (!(0, validation_1.isValidDateString)(dueDate)) {
            return (0, response_1.badRequest)('Due date is required and must be a valid date');
        }
        if (typeof complexity !== 'number' ||
            !Number.isInteger(complexity) ||
            complexity < 1 ||
            complexity > 10) {
            return (0, response_1.badRequest)('Complexity must be an integer between 1 and 10');
        }
        const now = new Date().toISOString();
        const task = {
            id: (0, crypto_1.randomUUID)(),
            title: title.trim(),
            description: typeof description === 'string' ? description.trim() : '',
            taskType,
            dueDate,
            complexity,
            completed: Boolean(completed),
            createdAt: now,
            updatedAt: now,
        };
        await dynamodb_1.docClient.send(new lib_dynamodb_1.PutCommand({
            TableName: (0, dynamodb_1.getTasksTableName)(),
            Item: task,
        }));
        return (0, response_1.success)(task);
    }
    catch (error) {
        console.error('Error creating task:', error);
        return (0, response_1.serverError)('Failed to create task');
    }
};
exports.handler = handler;
//# sourceMappingURL=index.js.map