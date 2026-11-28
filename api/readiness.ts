import { handleReadiness } from '../lib/readiness';

export const config = { runtime: 'edge' };

export default function handler(request: Request) {
  return handleReadiness(request);
}
