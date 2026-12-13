"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const crypto_1 = require("crypto");
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamodb_1 = require("../../utils/dynamodb");
const response_1 = require("../../utils/response");
const validation_1 = require("../../utils/validation");
/**
 * Lambda handler for creating a calendar event
 * POST /calendar-events
 */
const handler = async (event) => {
    try {
        const parsed = (0, validation_1.parseJsonBody)(event.body);
        if ('error' in parsed) {
            return (0, response_1.badRequest)(parsed.error);
        }
        const { title, description, startDatetime, endDatetime, eventType } = parsed.data;
        if (!title || typeof title !== 'string' || title.trim() === '') {
            return (0, response_1.badRequest)('Title is required and cannot be empty');
        }
        if (!(0, validation_1.isValidDateString)(startDatetime)) {
            return (0, response_1.badRequest)('Start datetime is required and must be a valid date');
        }
        if (!(0, validation_1.isValidDateString)(endDatetime)) {
            return (0, response_1.badRequest)('End datetime is required and must be a valid date');
        }
        if (new Date(endDatetime).getTime() <= new Date(startDatetime).getTime()) {
            return (0, response_1.badRequest)('End datetime must be after start datetime');
        }
        if (!eventType || !validation_1.VALID_EVENT_TYPES.includes(eventType)) {
            return (0, response_1.badRequest)('Event type is required and must be one of: Personal, Estudiantil, Trabajo');
        }
        const now = new Date().toISOString();
        const eventItem = {
            id: (0, crypto_1.randomUUID)(),
            title: title.trim(),
            description: typeof description === 'string' ? description.trim() : '',
            startDatetime,
            endDatetime,
            eventType,
            yearMonth: (0, validation_1.computeYearMonth)(startDatetime),
            createdAt: now,
            updatedAt: now,
        };
        await dynamodb_1.docClient.send(new lib_dynamodb_1.PutCommand({
            TableName: (0, dynamodb_1.getCalendarEventsTableName)(),
            Item: eventItem,
        }));
        return (0, response_1.success)(eventItem);
    }
    catch (error) {
        console.error('Error creating calendar event:', error);
        return (0, response_1.serverError)('Failed to create calendar event');
    }
};
exports.handler = handler;
//# sourceMappingURL=index.js.map