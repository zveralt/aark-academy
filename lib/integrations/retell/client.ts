import { getRetellApiKey } from './config.js';
import { RetellError } from './errors.js';

const baseUrl = 'https://api.retellai.com';

export async function retellRequest(path: string, init: RequestInit = {}) {
  const apiKey = getRetellApiKey();
  if (!apiKey) throw new RetellError('Retell is not configured.', 503);

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new RetellError('Retell did not respond.', 504);
  }

  if (response.status === 204) return null;
  const data = (await response.json().catch(() => null)) as { message?: unknown } | null;
  if (!response.ok) {
    throw new RetellError(
      response.status === 429 ? 'The tutor is receiving too many requests. Wait a moment and try again.' : 'The tutor service rejected the request.',
      response.status === 429 ? 429 : 502
    );
  }
  return data;
}
