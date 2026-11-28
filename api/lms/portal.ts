import { handlePortal } from '../../lib/lms/portal';

export const config = { runtime: 'edge' };

export default function handler() {
  return handlePortal();
}
