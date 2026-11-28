import { handleTutor } from '../lib/integrations/retell/handler';

export const config = { runtime: 'edge' };

export default function handler(request: Request) {
  return handleTutor(request);
}
