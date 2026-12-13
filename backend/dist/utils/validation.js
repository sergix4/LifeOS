"use strict";
/**
 * Shared validation helpers for backend Lambda handlers
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.VALID_BUDGET_CATEGORIES = exports.VALID_EVENT_TYPES = exports.VALID_TASK_TYPES = void 0;
exports.parseJsonBody = parseJsonBody;
exports.isValidDateString = isValidDateString;
exports.computeYearMonth = computeYearMonth;
exports.VALID_TASK_TYPES = ['Estudio', 'Personal', 'Trabajo'];
exports.VALID_EVENT_TYPES = ['Personal', 'Estudiantil', 'Trabajo'];
exports.VALID_BUDGET_CATEGORIES = [
    'Salidas en pareja',
    'Compras personales y gustos',
    'Imprevistos',
    'Ahorro',
];
function parseJsonBody(body) {
    if (!body) {
        return { error: 'Request body is required' };
    }
    try {
        const parsed = JSON.parse(body);
        if (!parsed || typeof parsed !== 'object') {
            return { error: 'Request body must be a JSON object' };
        }
        return { data: parsed };
    }
    catch {
        return { error: 'Invalid JSON in request body' };
    }
}
function isValidDateString(value) {
    return typeof value === 'string' && value.trim().length > 0 && !Number.isNaN(new Date(value).getTime());
}
function computeYearMonth(isoDatetime) {
    const match = isoDatetime.match(/^(\d{4}-\d{2})/);
    if (match) {
        return match[1];
    }
    const date = new Date(isoDatetime);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
}
//# sourceMappingURL=validation.js.map