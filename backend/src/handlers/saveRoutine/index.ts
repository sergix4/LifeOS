import { PutCommand } from '@aws-sdk/lib-dynamodb'
import { ApiGatewayEvent, Routine, SaveRoutineRequest } from '../../types'
import { docClient, getRoutinesTableName } from '../../utils/dynamodb'
import { badRequest, HttpResponse, serverError, success } from '../../utils/response'
import { parseJsonBody } from '../../utils/validation'

/**
 * Lambda handler for saving user's routine
 * PUT /routine
 */
export const handler = async (event: ApiGatewayEvent): Promise<HttpResponse> => {
  try {
    const parsed = parseJsonBody<Partial<SaveRoutineRequest>>(event.body)
    if ('error' in parsed) {
      return badRequest(parsed.error)
    }

    const { trainingDays } = parsed.data

    if (!trainingDays || !Array.isArray(trainingDays) || trainingDays.length === 0) {
      return badRequest('Routine must have at least one training day')
    }

    if (trainingDays.length > 7) {
      return badRequest('Routine cannot exceed 7 training days')
    }

    const seenDays = new Set<number>()
    for (const day of trainingDays) {
      if (typeof day.day !== 'number' || !Number.isInteger(day.day) || day.day < 0 || day.day > 6) {
        return badRequest('Day must be an integer between 0 (Sunday) and 6 (Saturday)')
      }

      if (seenDays.has(day.day)) {
        return badRequest('Duplicate training day found in routine')
      }
      seenDays.add(day.day)

      if (!day.muscleGroup || typeof day.muscleGroup !== 'string' || day.muscleGroup.trim() === '') {
        return badRequest('Muscle group is required for each training day')
      }

      if (!day.exercises || !Array.isArray(day.exercises) || day.exercises.length === 0) {
        return badRequest('Each training day must have at least one exercise')
      }

      for (const exercise of day.exercises) {
        if (!exercise.name || typeof exercise.name !== 'string' || exercise.name.trim() === '') {
          return badRequest('Exercise name is required and cannot be empty')
        }

        if (typeof exercise.sets !== 'number' || !Number.isInteger(exercise.sets) || exercise.sets < 1) {
          return badRequest('Number of sets must be a positive integer (>= 1)')
        }

        if (typeof exercise.reps !== 'number' || !Number.isInteger(exercise.reps) || exercise.reps < 1) {
          return badRequest('Number of repetitions must be a positive integer (>= 1)')
        }
      }
    }

    const now = new Date().toISOString()
    const normalizedDays = trainingDays.map((day) => ({
      day: day.day,
      muscleGroup: day.muscleGroup.trim(),
      exercises: day.exercises.map((ex) => ({
        name: ex.name.trim(),
        sets: ex.sets,
        reps: ex.reps,
      })),
    }))

    const routine: Routine = {
      id: 'default',
      trainingDays: normalizedDays,
      createdAt: now,
      updatedAt: now,
    }

    await docClient.send(
      new PutCommand({
        TableName: getRoutinesTableName(),
        Item: routine,
      })
    )

    return success(routine)
  } catch (error) {
    console.error('Error saving routine:', error)
    return serverError('Failed to save routine')
  }
}
