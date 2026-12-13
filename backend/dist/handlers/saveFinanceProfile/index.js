"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamodb_1 = require("../../utils/dynamodb");
const response_1 = require("../../utils/response");
const validation_1 = require("../../utils/validation");
function validateMonthlyIncomes(monthlyIncomes) {
    if (!monthlyIncomes || typeof monthlyIncomes !== 'object') {
        return 'Monthly incomes are required';
    }
    const record = monthlyIncomes;
    for (let i = 1; i <= 4; i++) {
        const val = record[`month${i}`];
        if (typeof val !== 'number' || !Number.isFinite(val) || val <= 0) {
            return `Monthly income ${i} must be a positive number`;
        }
    }
    return null;
}
function validateBudgetPercentages(budgetPercentages) {
    if (!budgetPercentages || typeof budgetPercentages !== 'object') {
        return 'Budget percentages are required';
    }
    const record = budgetPercentages;
    let total = 0;
    for (const category of validation_1.VALID_BUDGET_CATEGORIES) {
        const val = record[category];
        if (typeof val !== 'number' || !Number.isFinite(val) || val < 0 || val > 100) {
            return `Budget percentage for ${category} must be between 0 and 100`;
        }
        total += val;
    }
    if (Math.abs(total - 100) > 0.01) {
        return `Budget percentages must sum to 100% (currently ${total}%)`;
    }
    return null;
}
/**
 * Lambda handler for saving user's finance profile
 * PUT /finance-profile
 */
const handler = async (event) => {
    try {
        const parsed = (0, validation_1.parseJsonBody)(event.body);
        if ('error' in parsed) {
            return (0, response_1.badRequest)(parsed.error);
        }
        const { monthlyIncomes, budgetPercentages } = parsed.data;
        const incomeError = validateMonthlyIncomes(monthlyIncomes);
        if (incomeError) {
            return (0, response_1.badRequest)(incomeError);
        }
        const percentageError = validateBudgetPercentages(budgetPercentages);
        if (percentageError) {
            return (0, response_1.badRequest)(percentageError);
        }
        const now = new Date().toISOString();
        const profile = {
            id: 'default',
            monthlyIncomes: monthlyIncomes,
            budgetPercentages: budgetPercentages,
            createdAt: now,
            updatedAt: now,
        };
        await dynamodb_1.docClient.send(new lib_dynamodb_1.PutCommand({
            TableName: (0, dynamodb_1.getFinanceProfilesTableName)(),
            Item: profile,
        }));
        return (0, response_1.success)(profile);
    }
    catch (error) {
        console.error('Error saving finance profile:', error);
        return (0, response_1.serverError)('Failed to save finance profile');
    }
};
exports.handler = handler;
//# sourceMappingURL=index.js.map