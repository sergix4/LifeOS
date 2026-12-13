"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamodb_1 = require("../../utils/dynamodb");
const response_1 = require("../../utils/response");
const validation_1 = require("../../utils/validation");
/**
 * Lambda handler for updating a calendar event
 * PUT /calendar-events/{id}
 */
const handler = async (event) => {
    try {
        const id = event.pathParameters?.id;
        if (!id) {
            return (0, response_1.badRequest)('Event ID is required');
        }
        const parsed = (0, validation_1.parseJsonBody)(event.body);
        if ('error' in parsed) {
            return (0, response_1.badRequest)(parsed.error);
        }
        const { title, description, startDatetime, endDatetime, eventType } = parsed.data;
        if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
            return (0, response_1.badRequest)('Title cannot be empty');
        }
        if (startDatetime !== undefined && !(0, validation_1.isValidDateString)(startDatetime)) {
            return (0, response_1.badRequest)('Start datetime must be a valid date');
        }
        if (endDatetime !== undefined && !(0, validation_1.isValidDateString)(endDatetime)) {
            return (0, response_1.badRequest)('End datetime must be a valid date');
        }
        if (eventType !== undefined && !validation_1.VALID_EVENT_TYPES.includes(eventType)) {
            return (0, response_1.badRequest)('Event type must be one of: Personal, Estudiantil, Trabajo');
        }
        const tableName = (0, dynamodb_1.getCalendarEventsTableName)();
        const existingResult = await dynamodb_1.docClient.send(new lib_dynamodb_1.GetCommand({
            TableName: tableName,
            Key: { id },
        }));
        if (!existingResult.Item) {
            return (0, response_1.notFound)('Event not found');
        }
        const existingEvent = existingResult.Item;
        const mergedStart = startDatetime ?? existingEvent.startDatetime;
        const mergedEnd = endDatetime ?? existingEvent.endDatetime;
        if (new Date(mergedEnd).getTime() <= new Date(mergedStart).getTime()) {
            return (0, response_1.badRequest)('End datetime must be after start datetime');
        }
        const updatedEvent = {
            ...existingEvent,
            title: title !== undefined ? title.trim() : existingEvent.title,
            description: description !== undefined ? description.trim() : existingEvent.description ?? '',
            startDatetime: mergedStart,
            endDatetime: mergedEnd,
            eventType: eventType ?? existingEvent.eventType,
            yearMonth: (0, validation_1.computeYearMonth)(mergedStart),
            updatedAt: new Date().toISOString(),
        };
        await dynamodb_1.docClient.send(new lib_dynamodb_1.PutCommand({
            TableName: tableName,
            Item: updatedEvent,
        }));
        return (0, response_1.success)(updatedEvent);
    }
    catch (error) {
        console.error('Error updating calendar event:', error);
        return (0, response_1.serverError)('Failed to update calendar event');
    }
};
exports.handler = handler;
//# sourceMappingURL=index.js.map