import { getProgram } from '../../src/data/content';
import { readEnv } from '../env';
import { clientKey, json } from '../http/guard';
import { allowRequestShared } from '../http/rateLimit';
import { isAdmissionQualificationId, validateInquiry } from './schema';

export async function handleInquiry(request: Request) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return json({ error: 'The inquiry could not be read.' }, 400);
  }

  const honeypot = payload && typeof payload === 'object' ? (payload as { company?: unknown }).company : '';
  if (typeof honeypot === 'string' && honeypot.trim()) {
    return json({ error: 'The inquiry could not be accepted.' }, 400);
  }

  if (!(await allowRequestShared(`inquiry:${clientKey(request)}`, 5, 10 * 60_000))) {
    return json({ error: 'Too many inquiries from this connection. Please try again later.' }, 429);
  }

  const parsed = validateInquiry(payload);
  if (!parsed.ok) return json({ error: parsed.error }, 400);

  if (
    parsed.value.program &&
    !getProgram(parsed.value.program) &&
    !isAdmissionQualificationId(parsed.value.program)
  ) {
    return json({ error: 'Choose a listed programme, or leave that field blank.' }, 400);
  }

  const url = readEnv('SUPABASE_URL');
  const key = readEnv('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) {
    return json(
      {
        error: 'Inquiry storage is not configured yet. Your message was not saved.',
      },
      503
    );
  }

  const since = new Date(Date.now() - 15 * 60_000).toISOString();
  try {
    const existing = await fetch(
      `${url.replace(/\/$/, '')}/rest/v1/aark_inquiry_leads?email=eq.${encodeURIComponent(parsed.value.email)}&created_at=gte.${encodeURIComponent(since)}&select=message&limit=20`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (existing.ok) {
      const rows = (await existing.json()) as { message?: string }[];
      if (rows.some((row) => row.message === parsed.value.message)) {
        return json({ error: 'This inquiry was already received. There is no need to send it again.' }, 409);
      }
    }
  } catch {
    return json({ error: 'The inquiry service did not respond. Please try again.' }, 504);
  }

  let response: Response;
  try {
    response = await fetch(`${url.replace(/\/$/, '')}/rest/v1/aark_inquiry_leads`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        name: parsed.value.name,
        email: parsed.value.email,
        phone: parsed.value.phone || null,
        topic: parsed.value.topic,
        program: parsed.value.program || null,
        message: (parsed.value.session
          ? `${parsed.value.message}\n\nSession: ${parsed.value.session}`
          : parsed.value.message
        ).slice(0, 2000),
        lms_username: parsed.value.lmsUsername || null,
        source: parsed.value.source,
      }),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    return json({ error: 'The inquiry service did not respond. Please try again.' }, 504);
  }

  if (!response.ok) return json({ error: 'The inquiry could not be saved. Please try again.' }, 502);
  return json({ ok: true }, 201);
}
