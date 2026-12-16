import { allowRequest, clientKey, json } from '../lib/http/guard';

export const config = { runtime: 'edge' };

/**
 * Custom-function URL for the voice agents' `show_diagram` and `show_working` tools.
 * The student's browser draws the diagram or steps straight from the tool call in the live
 * transcript, so this endpoint only has to acknowledge it quickly: it stores nothing and
 * returns no data, only the line the agent hears back.
 */
export default async function handler(request: Request) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  if (!allowRequest(`tutor-tool:${clientKey(request)}`, 120, 60_000)) return json({ error: 'Too many requests.' }, 429);
  const body = (await request.json().catch(() => null)) as { name?: unknown } | null;
  const name = body?.name;
  if (name !== 'show_diagram' && name !== 'show_working') return json({ error: 'Unknown tool.' }, 400);
  return json({ result: 'Shown in the student’s chat. Refer to it briefly; do not read it out symbol by symbol.' }, 200);
}
