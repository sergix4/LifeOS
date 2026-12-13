"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const crypto_1 = require("crypto");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamodb_1 = require("../../utils/dynamodb");
const response_1 = require("../../utils/response");
const validation_1 = require("../../utils/validation");
/**
 * Lambda handler for activating a monthly cycle
 * POST /monthly-cycles
 */
const handler = async (event) => {
    try {
        const parsed = (0, validation_1.parseJsonBody)(event.body);
        if ('error' in parsed) {
            return (0, response_1.badRequest)(parsed.error);
        }
        const { month, year, routineSnapshot } = parsed.data;
        if (typeof month !== 'number' || !Number.isInteger(month) || month < 1 || month > 4) {
            return (0, response_1.badRequest)('Month must be an integer between 1 and 4');
        }
        let routine = routineSnapshot;
        if (!routine) {
            const routineResult = await dynamodb_1.docClient.send(new lib_dynamodb_1.GetCommand({
                TableName: (0, dynamodb_1.getRoutinesTableName)(),
                Key: { id: 'default' },
            }));
            routine = routineResult.Item;
        }
        if (!routine || !Array.isArray(routine.trainingDays) || routine.trainingDays.length === 0) {
            return (0, response_1.badRequest)('Routine not found or has no training days');
        }
        const cycleId = `month-${month}`;
        const cyclesTable = (0, dynamodb_1.getMonthlyCyclesTableName)();
        const calendarTable = (0, dynamodb_1.getCalendarEventsTableName)();
        // Delete old gym events if overwriting an existing monthly cycle
        const existingCycleResult = await dynamodb_1.docClient.send(new lib_dynamodb_1.GetCommand({
            TableName: cyclesTable,
            Key: { id: cycleId },
        }));
        if (existingCycleResult.Item) {
            const existingCycle = existingCycleResult.Item;
            for (const oldEventId of existingCycle.calendarEventIds || []) {
                await dynamodb_1.docClient.send(new lib_dynamodb_1.DeleteCommand({
                    TableName: calendarTable,
                    Key: { id: oldEventId },
                }));
            }
        }
        const now = new Date();
        const baseYear = typeof year === 'number' && Number.isInteger(year) ? year : now.getFullYear();
        const targetMonthDate = new Date(baseYear, now.getMonth() + (month - 1), 1);
        const targetYear = targetMonthDate.getFullYear();
        const targetMonthIndex = targetMonthDate.getMonth();
        const firstDow = targetMonthDate.getDay();
        const calendarEventIds = [];
        const timestamp = now.toISOString();
        // Replicate routine across 4 weeks of the target month (days 1-28 guaranteed)
        for (let week = 0; week < 4; week++) {
            for (const trainingDay of routine.trainingDays) {
                const dayOfMonth = 1 + ((trainingDay.day - firstDow + 7) % 7) + week * 7;
                const startDate = new Date(targetYear, targetMonthIndex, dayOfMonth, 9, 0, 0, 0);
                const endDate = new Date(targetYear, targetMonthIndex, dayOfMonth, 10, 30, 0, 0);
                const eventId = (0, crypto_1.randomUUID)();
                const startDatetime = startDate.toISOString();
                const calendarEvent = {
                    id: eventId,
                    title: 'Gimnasio',
                    description: trainingDay.muscleGroup,
                    startDatetime,
                    endDatetime: endDate.toISOString(),
                    eventType: 'Personal',
                    yearMonth: (0, validation_1.computeYearMonth)(startDatetime),
                    createdAt: timestamp,
                    updatedAt: timestamp,
                };
                await dynamodb_1.docClient.send(new lib_dynamodb_1.PutCommand({
                    TableName: calendarTable,
                    Item: calendarEvent,
                }));
                calendarEventIds.push(eventId);
            }
        }
        const monthlyCycle = {
            id: cycleId,
            month,
            year: targetYear,
            routineSnapshot: routine,
            calendarEventIds,
            createdAt: timestamp,
            updatedAt: timestamp,
        };
        await dynamodb_1.docClient.send(new lib_dynamodb_1.PutCommand({
            TableName: cyclesTable,
            Item: monthlyCycle,
        }));
        return (0, response_1.success)(monthlyCycle);
    }
    catch (error) {
        console.error('Error activating monthly cycle:', error);
        return (0, response_1.serverError)('Failed to activate monthly cycle');
    }
};
exports.handler = handler;
//# sourceMappingURL=index.js.map