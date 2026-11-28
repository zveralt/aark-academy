import { handleCategories } from '../../lib/lms/catalog';

export const config = { runtime: 'edge' };

export default function handler(request: Request) {
  return handleCategories(request);
}
