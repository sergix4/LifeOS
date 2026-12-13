"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamodb_1 = require("../../utils/dynamodb");
const response_1 = require("../../utils/response");
const DEFAULT_FINANCE_PROFILE = {
    id: 'default',
    monthlyIncomes: {
        month1: 355875,
        month2: 711750,
        month3: 711750,
        month4: 711750,
    },
    budgetPercentages: {
        'Salidas en pareja': 20,
        'Compras personales y gustos': 15,
        Imprevistos: 0,
        Ahorro: 65,
    },
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date(0).toISOString(),
};
/**
 * Lambda handler for getting user's finance profile
 * GET /finance-profile
 */
const handler = async (_event) => {
    try {
        const data = await dynamodb_1.docClient.send(new lib_dynamodb_1.GetCommand({
            TableName: (0, dynamodb_1.getFinanceProfilesTableName)(),
            Key: { id: 'default' },
        }));
        if (!data.Item) {
            const now = new Date().toISOString();
            return (0, response_1.success)({
                ...DEFAULT_FINANCE_PROFILE,
                createdAt: now,
                updatedAt: now,
            });
        }
        return (0, response_1.success)(data.Item);
    }
    catch (error) {
        console.error('Error getting finance profile:', error);
        return (0, response_1.serverError)('Failed to get finance profile');
    }
};
exports.handler = handler;
//# sourceMappingURL=index.js.map