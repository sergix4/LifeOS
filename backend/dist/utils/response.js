"use strict";
/**
 * Standard HTTP response format for Lambda + API Gateway Proxy Integration
 * All responses include CORS headers as required by tech stack
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CORS_HEADERS = void 0;
exports.createResponse = createResponse;
exports.success = success;
exports.created = created;
exports.badRequest = badRequest;
exports.notFound = notFound;
exports.serverError = serverError;
exports.CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'OPTIONS,POST,GET,PUT,DELETE',
    'Content-Type': 'application/json',
};
function createResponse(statusCode, data, headers = {}) {
    return {
        statusCode,
        headers: {
            ...exports.CORS_HEADERS,
            ...headers,
        },
        body: JSON.stringify(data),
    };
}
function success(data) {
    return createResponse(200, data);
}
function created(data) {
    return createResponse(201, data);
}
function badRequest(message) {
    return createResponse(400, { error: message, message });
}
function notFound(message) {
    return createResponse(404, { error: message, message });
}
function serverError(message) {
    return createResponse(500, { error: message, message });
}
//# sourceMappingURL=response.js.map