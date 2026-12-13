import { ApiGatewayEvent } from '../../types';
import { HttpResponse } from '../../utils/response';
/**
 * Lambda handler for getting calendar events
 * GET /calendar-events?yearMonth=YYYY-MM (optional)
 */
export declare const handler: (event: ApiGatewayEvent) => Promise<HttpResponse>;
//# sourceMappingURL=index.d.ts.map