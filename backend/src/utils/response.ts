/**
 * Standard HTTP response format for Lambda + API Gateway Proxy Integration
 * All responses include CORS headers as required by tech stack
 */

export interface HttpResponse {
  statusCode: number
  headers: Record<string, string>
  body: string
}

export const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  'Access-Control-Allow-Methods': 'OPTIONS,POST,GET,PUT,DELETE',
  'Content-Type': 'application/json',
}

export function createResponse(
  statusCode: number,
  data: unknown,
  headers: Record<string, string> = {}
): HttpResponse {
  return {
    statusCode,
    headers: {
      ...CORS_HEADERS,
      ...headers,
    },
    body: JSON.stringify(data),
  }
}

export function success<T>(data: T): HttpResponse {
  return createResponse(200, data)
}

export function created<T>(data: T): HttpResponse {
  return createResponse(201, data)
}

export function badRequest(message: string): HttpResponse {
  return createResponse(400, { error: message, message })
}

export function notFound(message: string): HttpResponse {
  return createResponse(404, { error: message, message })
}

export function serverError(message: string): HttpResponse {
  return createResponse(500, { error: message, message })
}
