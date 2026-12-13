"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const dynamodb_1 = require("../utils/dynamodb");
const index_1 = require("./getFinanceProfile/index");
const index_2 = require("./saveFinanceProfile/index");
const index_3 = require("./getExpenses/index");
const index_4 = require("./createExpense/index");
const index_5 = require("./deleteExpense/index");
const expectCorsHeaders = (headers) => {
    (0, vitest_1.expect)(headers['Access-Control-Allow-Origin']).toBe('*');
    (0, vitest_1.expect)(headers['Access-Control-Allow-Headers']).toBe('Content-Type,Authorization');
    (0, vitest_1.expect)(headers['Access-Control-Allow-Methods']).toBe('OPTIONS,POST,GET,PUT,DELETE');
};
(0, vitest_1.describe)('Finances Lambda Handlers', () => {
    (0, vitest_1.beforeEach)(() => {
        vitest_1.vi.restoreAllMocks();
    });
    (0, vitest_1.it)('getFinanceProfile returns default minimum-wage profile when none saved', async () => {
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send').mockResolvedValueOnce({ Item: undefined });
        const res = await (0, index_1.handler)({});
        (0, vitest_1.expect)(res.statusCode).toBe(200);
        expectCorsHeaders(res.headers);
        const body = JSON.parse(res.body);
        (0, vitest_1.expect)(body.monthlyIncomes.month1).toBe(355875);
        (0, vitest_1.expect)(body.monthlyIncomes.month2).toBe(711750);
        (0, vitest_1.expect)(body.budgetPercentages.Ahorro).toBe(65);
    });
    (0, vitest_1.it)('saveFinanceProfile validates percentages sum to 100 and saves profile', async () => {
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send').mockResolvedValueOnce({});
        const ok = await (0, index_2.handler)({
            body: JSON.stringify({
                monthlyIncomes: { month1: 400000, month2: 750000, month3: 750000, month4: 750000 },
                budgetPercentages: {
                    'Salidas en pareja': 25,
                    'Compras personales y gustos': 15,
                    Imprevistos: 10,
                    Ahorro: 50,
                },
            }),
        });
        (0, vitest_1.expect)(ok.statusCode).toBe(200);
        expectCorsHeaders(ok.headers);
        const badSum = await (0, index_2.handler)({
            body: JSON.stringify({
                monthlyIncomes: { month1: 400000, month2: 750000, month3: 750000, month4: 750000 },
                budgetPercentages: {
                    'Salidas en pareja': 50,
                    'Compras personales y gustos': 40,
                    Imprevistos: 20,
                    Ahorro: 0,
                },
            }),
        });
        (0, vitest_1.expect)(badSum.statusCode).toBe(400);
        expectCorsHeaders(badSum.headers);
    });
    (0, vitest_1.it)('createExpense validates inputs and writes to DynamoDB', async () => {
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send').mockResolvedValueOnce({});
        const ok = await (0, index_4.handler)({
            body: JSON.stringify({
                description: 'Cena',
                amount: 50000,
                category: 'Salidas en pareja',
                month: 1,
            }),
        });
        (0, vitest_1.expect)(ok.statusCode).toBe(200);
        expectCorsHeaders(ok.headers);
        const invalidAmount = await (0, index_4.handler)({
            body: JSON.stringify({
                description: 'Cena',
                amount: -100,
                category: 'Salidas en pareja',
                month: 1,
            }),
        });
        (0, vitest_1.expect)(invalidAmount.statusCode).toBe(400);
        expectCorsHeaders(invalidAmount.headers);
    });
    (0, vitest_1.it)('getExpenses queries by month and handles DB errors', async () => {
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send').mockResolvedValueOnce({ Items: [{ id: 'x1', month: 2 }] });
        const ok = await (0, index_3.handler)({ queryStringParameters: { month: '2' } });
        (0, vitest_1.expect)(ok.statusCode).toBe(200);
        expectCorsHeaders(ok.headers);
        (0, vitest_1.expect)(JSON.parse(ok.body)).toEqual([{ id: 'x1', month: 2 }]);
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send').mockRejectedValueOnce(new Error('Dynamo failure'));
        const err = await (0, index_3.handler)({ queryStringParameters: { month: '2' } });
        (0, vitest_1.expect)(err.statusCode).toBe(500);
        expectCorsHeaders(err.headers);
    });
    (0, vitest_1.it)('deleteExpense deletes item and returns 404 when missing', async () => {
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send')
            .mockResolvedValueOnce({ Item: { id: 'x1' } })
            .mockResolvedValueOnce({});
        const ok = await (0, index_5.handler)({ pathParameters: { id: 'x1' } });
        (0, vitest_1.expect)(ok.statusCode).toBe(200);
        expectCorsHeaders(ok.headers);
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send').mockResolvedValueOnce({ Item: undefined });
        const missing = await (0, index_5.handler)({ pathParameters: { id: 'none' } });
        (0, vitest_1.expect)(missing.statusCode).toBe(404);
        expectCorsHeaders(missing.headers);
    });
});
//# sourceMappingURL=finances.test.js.map