/**
 * Shared TypeScript types for backend Lambda handlers
 */
export interface ApiGatewayEvent {
    headers?: Record<string, string | undefined>;
    pathParameters?: Record<string, string | undefined> | null;
    queryStringParameters?: Record<string, string | undefined> | null;
    body?: string | null;
}
export type TaskType = 'Estudio' | 'Personal' | 'Trabajo';
export interface Task {
    id: string;
    title: string;
    description?: string;
    taskType: TaskType;
    dueDate: string;
    complexity: number;
    completed: boolean;
    createdAt: string;
    updatedAt: string;
}
export interface CreateTaskRequest {
    title: string;
    description?: string;
    taskType: TaskType;
    dueDate: string;
    complexity: number;
    completed?: boolean;
}
export interface UpdateTaskRequest {
    title?: string;
    description?: string;
    taskType?: TaskType;
    dueDate?: string;
    complexity?: number;
    completed?: boolean;
}
export type EventType = 'Personal' | 'Estudiantil' | 'Trabajo';
export interface CalendarEvent {
    id: string;
    title: string;
    description?: string;
    startDatetime: string;
    endDatetime: string;
    eventType: EventType;
    yearMonth: string;
    createdAt: string;
    updatedAt: string;
}
export interface CreateCalendarEventRequest {
    title: string;
    description?: string;
    startDatetime: string;
    endDatetime: string;
    eventType: EventType;
}
export interface UpdateCalendarEventRequest {
    title?: string;
    description?: string;
    startDatetime?: string;
    endDatetime?: string;
    eventType?: EventType;
}
export interface Exercise {
    name: string;
    sets: number;
    reps: number;
}
export interface TrainingDay {
    day: number;
    muscleGroup: string;
    exercises: Exercise[];
}
export interface Routine {
    id: string;
    trainingDays: TrainingDay[];
    createdAt: string;
    updatedAt: string;
}
export interface SaveRoutineRequest {
    trainingDays: TrainingDay[];
}
export interface MonthlyCycle {
    id: string;
    month: number;
    year: number;
    routineSnapshot: Routine;
    calendarEventIds: string[];
    createdAt: string;
    updatedAt: string;
}
export interface ActivateMonthlyCycleRequest {
    month: number;
    year?: number;
    routineSnapshot?: Routine;
}
export type BudgetCategoryName = 'Salidas en pareja' | 'Compras personales y gustos' | 'Imprevistos' | 'Ahorro';
export interface MonthlyIncomes {
    month1: number;
    month2: number;
    month3: number;
    month4: number;
}
export interface BudgetPercentages {
    'Salidas en pareja': number;
    'Compras personales y gustos': number;
    Imprevistos: number;
    Ahorro: number;
}
export interface FinanceProfile {
    id: string;
    monthlyIncomes: MonthlyIncomes;
    budgetPercentages: BudgetPercentages;
    createdAt: string;
    updatedAt: string;
}
export interface SaveFinanceProfileRequest {
    monthlyIncomes: MonthlyIncomes;
    budgetPercentages: BudgetPercentages;
}
export interface Expense {
    id: string;
    description: string;
    amount: number;
    category: BudgetCategoryName;
    month: number;
    createdAt: string;
    updatedAt: string;
}
export interface CreateExpenseRequest {
    description: string;
    amount: number;
    category: BudgetCategoryName;
    month: number;
}
//# sourceMappingURL=index.d.ts.map