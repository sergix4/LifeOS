"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const dynamodb_1 = require("../utils/dynamodb");
const index_1 = require("./getRoutine/index");
const index_2 = require("./saveRoutine/index");
const index_3 = require("./getMonthlyCycle/index");
const index_4 = require("./activateMonthlyCycle/index");
const expectCorsHeaders = (headers) => {
    (0, vitest_1.expect)(headers['Access-Control-Allow-Origin']).toBe('*');
    (0, vitest_1.expect)(headers['Access-Control-Allow-Headers']).toBe('Content-Type,Authorization');
    (0, vitest_1.expect)(headers['Access-Control-Allow-Methods']).toBe('OPTIONS,POST,GET,PUT,DELETE');
};
(0, vitest_1.describe)('Sports Lambda Handlers', () => {
    (0, vitest_1.beforeEach)(() => {
        vitest_1.vi.restoreAllMocks();
    });
    (0, vitest_1.it)('saveRoutine validates exercises and persists routine', async () => {
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send').mockResolvedValue({});
        const ok = await (0, index_2.handler)({
            body: JSON.stringify({
                trainingDays: [
                    {
                        day: 1,
                        muscleGroup: 'Pecho/Tríceps',
                        exercises: [{ name: 'Press banca', sets: 4, reps: 10 }],
                    },
                ],
            }),
        });
        (0, vitest_1.expect)(ok.statusCode).toBe(200);
        expectCorsHeaders(ok.headers);
        const emptyExercises = await (0, index_2.handler)({
            body: JSON.stringify({
                trainingDays: [
                    {
                        day: 1,
                        muscleGroup: 'Pecho',
                        exercises: [],
                    },
                ],
            }),
        });
        (0, vitest_1.expect)(emptyExercises.statusCode).toBe(400);
        expectCorsHeaders(emptyExercises.headers);
    });
    (0, vitest_1.it)('getRoutine returns routine or null', async () => {
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send').mockResolvedValueOnce({ Item: undefined });
        const empty = await (0, index_1.handler)({});
        (0, vitest_1.expect)(empty.statusCode).toBe(200);
        (0, vitest_1.expect)(JSON.parse(empty.body)).toBeNull();
        expectCorsHeaders(empty.headers);
    });
    (0, vitest_1.it)('activateMonthlyCycle creates 4x trainingDays calendar events and saves cycle', async () => {
        const routine = {
            id: 'default',
            trainingDays: [
                {
                    day: 1,
                    muscleGroup: 'Pecho/Tríceps',
                    exercises: [{ name: 'Press banca', sets: 4, reps: 10 }],
                },
                {
                    day: 3,
                    muscleGroup: 'Espalda/Bíceps',
                    exercises: [{ name: 'Dominadas', sets: 3, reps: 8 }],
                },
                {
                    day: 5,
                    muscleGroup: 'Pierna',
                    exercises: [{ name: 'Sentadilla', sets: 4, reps: 12 }],
                },
            ],
            createdAt: '2026-12-01T00:00:00.000Z',
            updatedAt: '2026-12-01T00:00:00.000Z',
        };
        const sendSpy = vitest_1.vi
            .spyOn(dynamodb_1.docClient, 'send')
            .mockResolvedValueOnce({ Item: routine }) // Get routine
            .mockResolvedValueOnce({ Item: undefined }) // Get existing cycle
            .mockResolvedValue({}); // Put events + Put cycle
        const res = await (0, index_4.handler)({
            body: JSON.stringify({ month: 1 }),
        });
        (0, vitest_1.expect)(res.statusCode).toBe(200);
        expectCorsHeaders(res.headers);
        const body = JSON.parse(res.body);
        (0, vitest_1.expect)(body.calendarEventIds).toHaveLength(12); // 3 days * 4 weeks
        (0, vitest_1.expect)(sendSpy).toHaveBeenCalledTimes(15); // 2 reads + 12 events + 1 cycle
    });
    (0, vitest_1.it)('getMonthlyCycle validates month range and returns 500 on DB error', async () => {
        const invalid = await (0, index_3.handler)({ pathParameters: { month: '5' } });
        (0, vitest_1.expect)(invalid.statusCode).toBe(400);
        expectCorsHeaders(invalid.headers);
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send').mockRejectedValueOnce(new Error('DB failure'));
        const err = await (0, index_3.handler)({ pathParameters: { month: '1' } });
        (0, vitest_1.expect)(err.statusCode).toBe(500);
        expectCorsHeaders(err.headers);
    });
});
//# sourceMappingURL=sports.test.js.map