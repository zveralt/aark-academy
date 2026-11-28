import { handleBatches } from '../../lib/lms/catalog';

export const config = { runtime: 'edge' };

export default function handler(request: Request) {
  return handleBatches(request);
}
