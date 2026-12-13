import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb'
import { ApiGatewayEvent, Task, UpdateTaskRequest } from '../../types'
import { docClient, getTasksTableName } from '../../utils/dynamodb'
import { badRequest, HttpResponse, notFound, serverError, success } from '../../utils/response'
import { isValidDateString, parseJsonBody, VALID_TASK_TYPES } from '../../utils/validation'

/**
 * Lambda handler for updating a task
 * PUT /tasks/{id}
 */
export const handler = async (event: ApiGatewayEvent): Promise<HttpResponse> => {
  try {
    const id = event.pathParameters?.id
    if (!id) {
      return badRequest('Task ID is required')
    }

    const parsed = parseJsonBody<UpdateTaskRequest>(event.body)
    if ('error' in parsed) {
      return badRequest(parsed.error)
    }

    const { title, description, taskType, dueDate, complexity, completed } = parsed.data

    if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
      return badRequest('Title cannot be empty')
    }

    if (taskType !== undefined && !VALID_TASK_TYPES.includes(taskType)) {
      return badRequest('Task type must be one of: Estudio, Personal, Trabajo')
    }

    if (dueDate !== undefined && !isValidDateString(dueDate)) {
      return badRequest('Due date must be a valid date')
    }

    if (
      complexity !== undefined &&
      (typeof complexity !== 'number' || !Number.isInteger(complexity) || complexity < 1 || complexity > 10)
    ) {
      return badRequest('Complexity must be an integer between 1 and 10')
    }

    const tableName = getTasksTableName()
    const existingResult = await docClient.send(
      new GetCommand({
        TableName: tableName,
        Key: { id },
      })
    )

    if (!existingResult.Item) {
      return notFound('Task not found')
    }

    const existingTask = existingResult.Item as Task
    const updatedTask: Task = {
      ...existingTask,
      title: title !== undefined ? title.trim() : existingTask.title,
      description: description !== undefined ? description.trim() : existingTask.description ?? '',
      taskType: taskType ?? existingTask.taskType,
      dueDate: dueDate ?? existingTask.dueDate,
      complexity: complexity ?? existingTask.complexity,
      completed: completed !== undefined ? Boolean(completed) : existingTask.completed,
      updatedAt: new Date().toISOString(),
    }

    await docClient.send(
      new PutCommand({
        TableName: tableName,
        Item: updatedTask,
      })
    )

    return success(updatedTask)
  } catch (error) {
    console.error('Error updating task:', error)
    return serverError('Failed to update task')
  }
}
