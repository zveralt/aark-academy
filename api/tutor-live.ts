import { handleTutorLive } from '../lib/integrations/retell/live.js';

// Node runtime (not edge): it holds an outbound WebSocket to Retell open for the call.
export function GET(request: Request) {
  return handleTutorLive(request);
}
