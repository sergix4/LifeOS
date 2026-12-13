/**
 * Standard HTTP response format for Lambda + API Gateway Proxy Integration
 * All responses include CORS headers as required by tech stack
 */
export interface HttpResponse {
    statusCode: number;
    headers: Record<string, string>;
    body: string;
}
export declare const CORS_HEADERS: Record<string, string>;
export declare function createResponse(statusCode: number, data: unknown, headers?: Record<string, string>): HttpResponse;
export declare function success<T>(data: T): HttpResponse;
export declare function created<T>(data: T): HttpResponse;
export declare function badRequest(message: string): HttpResponse;
export declare function notFound(message: string): HttpResponse;
export declare function serverError(message: string): HttpResponse;
//# sourceMappingURL=response.d.ts.map