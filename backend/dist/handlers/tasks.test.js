"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const dynamodb_1 = require("../utils/dynamodb");
const index_1 = require("./createTask/index");
const index_2 = require("./getTasks/index");
const index_3 = require("./updateTask/index");
const index_4 = require("./deleteTask/index");
const expectCorsHeaders = (headers) => {
    (0, vitest_1.expect)(headers['Access-Control-Allow-Origin']).toBe('*');
    (0, vitest_1.expect)(headers['Access-Control-Allow-Headers']).toBe('Content-Type,Authorization');
    (0, vitest_1.expect)(headers['Access-Control-Allow-Methods']).toBe('OPTIONS,POST,GET,PUT,DELETE');
};
(0, vitest_1.describe)('Tasks Lambda Handlers', () => {
    (0, vitest_1.beforeEach)(() => {
        vitest_1.vi.restoreAllMocks();
    });
    (0, vitest_1.it)('createTask creates a task and returns 200 with CORS headers', async () => {
        const sendSpy = vitest_1.vi.spyOn(dynamodb_1.docClient, 'send').mockResolvedValue({});
        const response = await (0, index_1.handler)({
            body: JSON.stringify({
                title: 'Estudiar AWS SAM',
                description: 'Repasar templates',
                taskType: 'Estudio',
                dueDate: '2026-12-20',
                complexity: 7,
            }),
        });
        (0, vitest_1.expect)(response.statusCode).toBe(200);
        expectCorsHeaders(response.headers);
        const body = JSON.parse(response.body);
        (0, vitest_1.expect)(body.id).toBeTypeOf('string');
        (0, vitest_1.expect)(body.title).toBe('Estudiar AWS SAM');
        (0, vitest_1.expect)(body.complexity).toBe(7);
        (0, vitest_1.expect)(body.completed).toBe(false);
        (0, vitest_1.expect)(sendSpy).toHaveBeenCalledTimes(1);
    });
    (0, vitest_1.it)('createTask returns 400 on missing title or invalid complexity', async () => {
        const missingTitle = await (0, index_1.handler)({
            body: JSON.stringify({
                taskType: 'Estudio',
                dueDate: '2026-12-20',
                complexity: 5,
            }),
        });
        (0, vitest_1.expect)(missingTitle.statusCode).toBe(400);
        expectCorsHeaders(missingTitle.headers);
        const badComplexity = await (0, index_1.handler)({
            body: JSON.stringify({
                title: 'Tarea',
                taskType: 'Personal',
                dueDate: '2026-12-20',
                complexity: 12,
            }),
        });
        (0, vitest_1.expect)(badComplexity.statusCode).toBe(400);
        expectCorsHeaders(badComplexity.headers);
    });
    (0, vitest_1.it)('createTask returns 500 when DynamoDB fails', async () => {
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send').mockRejectedValue(new Error('DynamoDB down'));
        const response = await (0, index_1.handler)({
            body: JSON.stringify({
                title: 'Tarea',
                taskType: 'Trabajo',
                dueDate: '2026-12-20',
                complexity: 4,
            }),
        });
        (0, vitest_1.expect)(response.statusCode).toBe(500);
        expectCorsHeaders(response.headers);
    });
    (0, vitest_1.it)('getTasks scans table and returns tasks with CORS headers', async () => {
        const mockTasks = [
            {
                id: 't1',
                title: 'Task 1',
                taskType: 'Personal',
                dueDate: '2026-12-20',
                complexity: 3,
                completed: false,
            },
        ];
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send').mockResolvedValue({ Items: mockTasks });
        const response = await (0, index_2.handler)({});
        (0, vitest_1.expect)(response.statusCode).toBe(200);
        expectCorsHeaders(response.headers);
        (0, vitest_1.expect)(JSON.parse(response.body)).toEqual(mockTasks);
    });
    (0, vitest_1.it)('updateTask updates existing task and returns 404 when missing', async () => {
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send')
            .mockResolvedValueOnce({
            Item: {
                id: 't1',
                title: 'Old',
                taskType: 'Estudio',
                dueDate: '2026-12-20',
                complexity: 5,
                completed: false,
                createdAt: '2026-12-01T00:00:00.000Z',
                updatedAt: '2026-12-01T00:00:00.000Z',
            },
        })
            .mockResolvedValueOnce({});
        const updated = await (0, index_3.handler)({
            pathParameters: { id: 't1' },
            body: JSON.stringify({ completed: true, title: 'Updated' }),
        });
        (0, vitest_1.expect)(updated.statusCode).toBe(200);
        expectCorsHeaders(updated.headers);
        const parsed = JSON.parse(updated.body);
        (0, vitest_1.expect)(parsed.completed).toBe(true);
        (0, vitest_1.expect)(parsed.title).toBe('Updated');
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send').mockResolvedValueOnce({ Item: undefined });
        const missing = await (0, index_3.handler)({
            pathParameters: { id: 'missing' },
            body: JSON.stringify({ completed: true }),
        });
        (0, vitest_1.expect)(missing.statusCode).toBe(404);
        expectCorsHeaders(missing.headers);
    });
    (0, vitest_1.it)('deleteTask deletes existing task and returns 404 when missing', async () => {
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send')
            .mockResolvedValueOnce({ Item: { id: 't1' } })
            .mockResolvedValueOnce({});
        const deleted = await (0, index_4.handler)({ pathParameters: { id: 't1' } });
        (0, vitest_1.expect)(deleted.statusCode).toBe(200);
        expectCorsHeaders(deleted.headers);
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send').mockResolvedValueOnce({ Item: undefined });
        const missing = await (0, index_4.handler)({ pathParameters: { id: 'missing' } });
        (0, vitest_1.expect)(missing.statusCode).toBe(404);
        expectCorsHeaders(missing.headers);
    });
});
//# sourceMappingURL=tasks.test.js.map