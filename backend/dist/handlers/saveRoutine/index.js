"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handler = void 0;
const lib_dynamodb_1 = require("@aws-sdk/lib-dynamodb");
const dynamodb_1 = require("../../utils/dynamodb");
const response_1 = require("../../utils/response");
const validation_1 = require("../../utils/validation");
/**
 * Lambda handler for saving user's routine
 * PUT /routine
 */
const handler = async (event) => {
    try {
        const parsed = (0, validation_1.parseJsonBody)(event.body);
        if ('error' in parsed) {
            return (0, response_1.badRequest)(parsed.error);
        }
        const { trainingDays } = parsed.data;
        if (!trainingDays || !Array.isArray(trainingDays) || trainingDays.length === 0) {
            return (0, response_1.badRequest)('Routine must have at least one training day');
        }
        if (trainingDays.length > 7) {
            return (0, response_1.badRequest)('Routine cannot exceed 7 training days');
        }
        const seenDays = new Set();
        for (const day of trainingDays) {
            if (typeof day.day !== 'number' || !Number.isInteger(day.day) || day.day < 0 || day.day > 6) {
                return (0, response_1.badRequest)('Day must be an integer between 0 (Sunday) and 6 (Saturday)');
            }
            if (seenDays.has(day.day)) {
                return (0, response_1.badRequest)('Duplicate training day found in routine');
            }
            seenDays.add(day.day);
            if (!day.muscleGroup || typeof day.muscleGroup !== 'string' || day.muscleGroup.trim() === '') {
                return (0, response_1.badRequest)('Muscle group is required for each training day');
            }
            if (!day.exercises || !Array.isArray(day.exercises) || day.exercises.length === 0) {
                return (0, response_1.badRequest)('Each training day must have at least one exercise');
            }
            for (const exercise of day.exercises) {
                if (!exercise.name || typeof exercise.name !== 'string' || exercise.name.trim() === '') {
                    return (0, response_1.badRequest)('Exercise name is required and cannot be empty');
                }
                if (typeof exercise.sets !== 'number' || !Number.isInteger(exercise.sets) || exercise.sets < 1) {
                    return (0, response_1.badRequest)('Number of sets must be a positive integer (>= 1)');
                }
                if (typeof exercise.reps !== 'number' || !Number.isInteger(exercise.reps) || exercise.reps < 1) {
                    return (0, response_1.badRequest)('Number of repetitions must be a positive integer (>= 1)');
                }
            }
        }
        const now = new Date().toISOString();
        const normalizedDays = trainingDays.map((day) => ({
            day: day.day,
            muscleGroup: day.muscleGroup.trim(),
            exercises: day.exercises.map((ex) => ({
                name: ex.name.trim(),
                sets: ex.sets,
                reps: ex.reps,
            })),
        }));
        const routine = {
            id: 'default',
            trainingDays: normalizedDays,
            createdAt: now,
            updatedAt: now,
        };
        await dynamodb_1.docClient.send(new lib_dynamodb_1.PutCommand({
            TableName: (0, dynamodb_1.getRoutinesTableName)(),
            Item: routine,
        }));
        return (0, response_1.success)(routine);
    }
    catch (error) {
        console.error('Error saving routine:', error);
        return (0, response_1.serverError)('Failed to save routine');
    }
};
exports.handler = handler;
//# sourceMappingURL=index.js.map