/**
 * Shared validation helpers for backend Lambda handlers
 */
import { BudgetCategoryName, EventType, TaskType } from '../types';
export declare const VALID_TASK_TYPES: readonly TaskType[];
export declare const VALID_EVENT_TYPES: readonly EventType[];
export declare const VALID_BUDGET_CATEGORIES: readonly BudgetCategoryName[];
export declare function parseJsonBody<T>(body?: string | null): {
    data: T;
} | {
    error: string;
};
export declare function isValidDateString(value: unknown): value is string;
export declare function computeYearMonth(isoDatetime: string): string;
//# sourceMappingURL=validation.d.ts.map