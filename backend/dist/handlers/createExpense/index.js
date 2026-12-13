"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const crypto_1 = require("crypto");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamodb_1 = require("../../utils/dynamodb");
const response_1 = require("../../utils/response");
const validation_1 = require("../../utils/validation");
/**
 * Lambda handler for creating an expense
 * POST /expenses
 */
const handler = async (event) => {
    try {
        const parsed = (0, validation_1.parseJsonBody)(event.body);
        if ('error' in parsed) {
            return (0, response_1.badRequest)(parsed.error);
        }
        const { description, amount, category, month } = parsed.data;
        if (!description || typeof description !== 'string' || description.trim() === '') {
            return (0, response_1.badRequest)('Description is required');
        }
        if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
            return (0, response_1.badRequest)('Amount must be a positive number');
        }
        if (!category || !validation_1.VALID_BUDGET_CATEGORIES.includes(category)) {
            return (0, response_1.badRequest)('Category is required and must be one of: Salidas en pareja, Compras personales y gustos, Imprevistos, Ahorro');
        }
        if (typeof month !== 'number' || !Number.isInteger(month) || month < 1 || month > 4) {
            return (0, response_1.badRequest)('Month must be an integer between 1 and 4');
        }
        const now = new Date().toISOString();
        const expense = {
            id: (0, crypto_1.randomUUID)(),
            description: description.trim(),
            amount,
            category,
            month,
            createdAt: now,
            updatedAt: now,
        };
        await dynamodb_1.docClient.send(new lib_dynamodb_1.PutCommand({
            TableName: (0, dynamodb_1.getExpensesTableName)(),
            Item: expense,
        }));
        return (0, response_1.success)(expense);
    }
    catch (error) {
        console.error('Error creating expense:', error);
        return (0, response_1.serverError)('Failed to create expense');
    }
};
exports.handler = handler;
//# sourceMappingURL=index.js.map