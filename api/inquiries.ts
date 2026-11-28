import { handleInquiry } from '../lib/inquiries/store';

export const config = { runtime: 'edge' };

export default function handler(request: Request) {
  return handleInquiry(request);
}
