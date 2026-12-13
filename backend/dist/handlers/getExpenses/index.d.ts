import { ApiGatewayEvent } from '../../types';
import { HttpResponse } from '../../utils/response';
/**
 * Lambda handler for getting expenses (optionally filtered by month)
 * GET /expenses?month=1..4
 */
export declare const handler: (event: ApiGatewayEvent) => Promise<HttpResponse>;
//# sourceMappingURL=index.d.ts.map