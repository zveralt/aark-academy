import { handleLmsCollection } from '../../lib/lms/session';

export const config = { runtime: 'edge' };

export default function handler(request: Request) {
  return handleLmsCollection(request, '/productvariant/progress');
}