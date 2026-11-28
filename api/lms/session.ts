import { handleLmsSession } from '../../lib/lms/session';

export const config = { runtime: 'edge' };

export default function handler(request: Request) {
  return handleLmsSession(request);
}
