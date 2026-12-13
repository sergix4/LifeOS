"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const dynamodb_1 = require("../utils/dynamodb");
const index_1 = require("./createCalendarEvent/index");
const index_2 = require("./getCalendarEvents/index");
const index_3 = require("./updateCalendarEvent/index");
const index_4 = require("./deleteCalendarEvent/index");
const expectCorsHeaders = (headers) => {
    (0, vitest_1.expect)(headers['Access-Control-Allow-Origin']).toBe('*');
    (0, vitest_1.expect)(headers['Access-Control-Allow-Headers']).toBe('Content-Type,Authorization');
    (0, vitest_1.expect)(headers['Access-Control-Allow-Methods']).toBe('OPTIONS,POST,GET,PUT,DELETE');
};
(0, vitest_1.describe)('Calendar Event Lambda Handlers', () => {
    (0, vitest_1.beforeEach)(() => {
        vitest_1.vi.restoreAllMocks();
    });
    (0, vitest_1.it)('createCalendarEvent validates and creates event with yearMonth', async () => {
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send').mockResolvedValue({});
        const response = await (0, index_1.handler)({
            body: JSON.stringify({
                title: 'Clase de programación',
                startDatetime: '2026-12-15T15:00:00.000Z',
                endDatetime: '2026-12-15T17:00:00.000Z',
                eventType: 'Estudiantil',
            }),
        });
        (0, vitest_1.expect)(response.statusCode).toBe(200);
        expectCorsHeaders(response.headers);
        const body = JSON.parse(response.body);
        (0, vitest_1.expect)(body.yearMonth).toBe('2026-12');
        (0, vitest_1.expect)(body.eventType).toBe('Estudiantil');
    });
    (0, vitest_1.it)('createCalendarEvent rejects endDatetime <= startDatetime', async () => {
        const response = await (0, index_1.handler)({
            body: JSON.stringify({
                title: 'Reunión',
                startDatetime: '2026-12-15T15:00:00.000Z',
                endDatetime: '2026-12-15T14:00:00.000Z',
                eventType: 'Trabajo',
            }),
        });
        (0, vitest_1.expect)(response.statusCode).toBe(400);
        expectCorsHeaders(response.headers);
    });
    (0, vitest_1.it)('getCalendarEvents queries GSI when yearMonth is passed and scans otherwise', async () => {
        const sendSpy = vitest_1.vi
            .spyOn(dynamodb_1.docClient, 'send')
            .mockResolvedValueOnce({ Items: [{ id: 'e1' }] })
            .mockResolvedValueOnce({ Items: [{ id: 'e2' }] });
        const filtered = await (0, index_2.handler)({
            queryStringParameters: { yearMonth: '2026-12' },
        });
        (0, vitest_1.expect)(filtered.statusCode).toBe(200);
        expectCorsHeaders(filtered.headers);
        (0, vitest_1.expect)(JSON.parse(filtered.body)).toEqual([{ id: 'e1' }]);
        const all = await (0, index_2.handler)({});
        (0, vitest_1.expect)(all.statusCode).toBe(200);
        (0, vitest_1.expect)(JSON.parse(all.body)).toEqual([{ id: 'e2' }]);
        (0, vitest_1.expect)(sendSpy).toHaveBeenCalledTimes(2);
    });
    (0, vitest_1.it)('updateCalendarEvent validates merged dates and handles 500 error', async () => {
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send')
            .mockResolvedValueOnce({
            Item: {
                id: 'e1',
                title: 'Old',
                startDatetime: '2026-12-15T10:00:00.000Z',
                endDatetime: '2026-12-15T11:00:00.000Z',
                eventType: 'Personal',
                yearMonth: '2026-12',
                createdAt: '2026-12-01T00:00:00.000Z',
                updatedAt: '2026-12-01T00:00:00.000Z',
            },
        })
            .mockResolvedValueOnce({});
        const ok = await (0, index_3.handler)({
            pathParameters: { id: 'e1' },
            body: JSON.stringify({ title: 'Updated Event' }),
        });
        (0, vitest_1.expect)(ok.statusCode).toBe(200);
        expectCorsHeaders(ok.headers);
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send').mockRejectedValueOnce(new Error('DB error'));
        const err = await (0, index_3.handler)({
            pathParameters: { id: 'e1' },
            body: JSON.stringify({ title: 'Updated Event' }),
        });
        (0, vitest_1.expect)(err.statusCode).toBe(500);
        expectCorsHeaders(err.headers);
    });
    (0, vitest_1.it)('deleteCalendarEvent returns 200 when found and 404 when missing', async () => {
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send')
            .mockResolvedValueOnce({ Item: { id: 'e1' } })
            .mockResolvedValueOnce({});
        const ok = await (0, index_4.handler)({ pathParameters: { id: 'e1' } });
        (0, vitest_1.expect)(ok.statusCode).toBe(200);
        expectCorsHeaders(ok.headers);
        vitest_1.vi.spyOn(dynamodb_1.docClient, 'send').mockResolvedValueOnce({ Item: undefined });
        const missing = await (0, index_4.handler)({ pathParameters: { id: 'e2' } });
        (0, vitest_1.expect)(missing.statusCode).toBe(404);
        expectCorsHeaders(missing.headers);
    });
});
//# sourceMappingURL=calendarEvents.test.js.map