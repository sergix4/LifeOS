import { randomUUID } from 'crypto'
import { PutCommand } from '@aws-sdk/lib-dynamodb'
import { ApiGatewayEvent, CreateTaskRequest, Task } from '../../types'
import { docClient, getTasksTableName } from '../../utils/dynamodb'
import { badRequest, HttpResponse, serverError, success } from '../../utils/response'
import { isValidDateString, parseJsonBody, VALID_TASK_TYPES } from '../../utils/validation'

/**
 * Lambda handler for creating a new task
 * POST /tasks
 */
export const handler = async (event: ApiGatewayEvent): Promise<HttpResponse> => {
  try {
    const parsed = parseJsonBody<Partial<CreateTaskRequest>>(event.body)
    if ('error' in parsed) {
      return badRequest(parsed.error)
    }

    const { title, description, taskType, dueDate, complexity, completed } = parsed.data

    if (!title || typeof title !== 'string' || title.trim() === '') {
      return badRequest('Title is required')
    }

    if (!taskType || !VALID_TASK_TYPES.includes(taskType)) {
      return badRequest('Task type is required and must be one of: Estudio, Personal, Trabajo')
    }

    if (!isValidDateString(dueDate)) {
      return badRequest('Due date is required and must be a valid date')
    }

    if (
      typeof complexity !== 'number' ||
      !Number.isInteger(complexity) ||
      complexity < 1 ||
      complexity > 10
    ) {
      return badRequest('Complexity must be an integer between 1 and 10')
    }

    const now = new Date().toISOString()
    const task: Task = {
      id: randomUUID(),
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      taskType,
      dueDate,
      complexity,
      completed: Boolean(completed),
      createdAt: now,
      updatedAt: now,
    }

    await docClient.send(
      new PutCommand({
        TableName: getTasksTableName(),
        Item: task,
      })
    )

    return success(task)
  } catch (error) {
    console.error('Error creating task:', error)
    return serverError('Failed to create task')
  }
}
