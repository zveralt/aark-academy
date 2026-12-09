import { clientKey } from '../http/guard';
import { allowRequestShared } from '../http/rateLimit';
import { adminFetch, hasAdminAccess } from './admin';
import { LmsError, lmsFetch } from './client';

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

function payloadOf(body: unknown) {
  if (!body || typeof body !== 'object' || !('payload' in body)) return null;
  return (body as { payload?: unknown }).payload;
}

function asText(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

export async function listCategories() {
  const result = await lmsFetch('/category');
  if (result.status !== 200) throw new LmsError('Learn360 did not return qualifications.', result.status);
  const payload = payloadOf(result.body);
  const rows = Array.isArray(payload) ? payload : [];
  return rows.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const record = item as { id?: unknown; title?: unknown };
    const id = asText(record.id) || (typeof record.id === 'number' ? String(record.id) : '');
    const title = asText(record.title);
    if (!id || !title) return [];
    return [{ id, title }];
  });
}

export async function listBatches(url: URL) {
  const params = new URLSearchParams();
  const categoryId = asText(url.searchParams.get('categoryId')).slice(0, 40);
  const productId = asText(url.searchParams.get('productId')).slice(0, 40);
  const productTitle = asText(url.searchParams.get('productTitle')).slice(0, 80);
  if (categoryId) params.set('categoryId', categoryId);
  if (productId) params.set('productId', productId);
  if (productTitle) params.set('productTitle', productTitle);
  const query = params.toString();
  const result = await lmsFetch(`/productvariant${query ? `?${query}` : ''}`);
  if (result.status !== 200) throw new LmsError('Learn360 did not return courses.', result.status);
  const payload = payloadOf(result.body);
  const rows = Array.isArray(payload) ? payload : [];
  return rows.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const record = item as Record<string, unknown>;
    const product = record.product && typeof record.product === 'object' ? (record.product as Record<string, unknown>) : {};
    const id = asText(record.productVariantID) || (typeof record.productVariantID === 'number' ? String(record.productVariantID) : '');
    const title = asText(record.productVariantTitle);
    if (!id || !title) return [];
    const courseId = asText(product.productID) || (typeof product.productID === 'number' ? String(product.productID) : '');
    const courseTitle = asText(product.productTitle);
    return [{
      id,
      title,
      summary: asText(record.shortDescription),
      description: asText(record.longDescription),
      status: asText(record.status),
      pricingStatus: asText(record.pricingStatus),
      starts: asText(record.startDate),
      ends: asText(record.endDate),
      courseId,
      courseTitle,
      thumbnail: asText(record.productVariantThumbnailPath) || asText(product.productThumbnailPath),
      visible: record.productVariantIsVisible === true || record.productVariantIsVisible === 'true' || record.productVariantIsVisible == null,
    }];
  });
}

export async function handleCategories(request: Request) {
  if (request.method !== 'GET') return json({ error: 'Method not allowed.' }, 405);
  try {
    return json({ categories: await listCategories() });
  } catch (error) {
    const message = error instanceof LmsError ? error.message : 'Learn360 did not respond.';
    return json({ error: message }, error instanceof LmsError ? error.status : 504);
  }
}

export async function handleBatches(request: Request) {
  if (request.method !== 'GET') return json({ error: 'Method not allowed.' }, 405);
  try {
    return json({ batches: await listBatches(new URL(request.url)) });
  } catch (error) {
    const message = error instanceof LmsError ? error.message : 'Learn360 did not respond.';
    return json({ error: message }, error instanceof LmsError ? error.status : 504);
  }
}

const PASSWORD_MIN = 8;

const fieldMessages = {
  username: 'Learn360 did not accept that username. Try another one.',
  email: 'Learn360 did not accept that email address.',
  password: 'Learn360 did not accept that password. Try a longer one with letters and numbers.',
  whatsapp: 'Learn360 did not accept that mobile number.',
} as const;

/** Maps Learn360's validation errors ({ errors: { Email: [...] } }) to the form field to fix. */
function rejectedField(body: unknown): keyof typeof fieldMessages | undefined {
  const errors = body && typeof body === 'object' ? (body as { errors?: unknown }).errors : undefined;
  if (!errors || typeof errors !== 'object') return undefined;
  const keys = Object.keys(errors).map((key) => key.toLowerCase());
  if (keys.includes('username')) return 'username';
  if (keys.includes('email')) return 'email';
  if (keys.includes('password')) return 'password';
  if (keys.includes('mobile')) return 'whatsapp';
  return undefined;
}

export async function handleRegister(request: Request) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  if (!(await allowRequestShared(`lms-register:${clientKey(request)}`, 5, 10 * 60_000))) {
    return json({ error: 'Too many registration attempts. Please wait and try again.' }, 429);
  }
  if (!hasAdminAccess()) {
    return json({ error: 'Learn360 account creation requires administrator access, and it is not configured.' }, 503);
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'The registration could not be read.' }, 400);
  }
  const input = body as Record<string, unknown>;
  const firstName = asText(input.firstName).slice(0, 80);
  const lastName = asText(input.lastName).slice(0, 80);
  const username = asText(input.username).slice(0, 80);
  const email = asText(input.email).slice(0, 120);
  const mobile = asText(input.mobile).slice(0, 20);
  const password = typeof input.password === 'string' ? input.password : '';
  if (!firstName || !lastName || !username || !email || !mobile || password.length < PASSWORD_MIN || password.length > 128) {
    return json({ error: `Enter a name, username, email, mobile number, and a password of at least ${PASSWORD_MIN} characters.` }, 400);
  }
  try {
    const result = await adminFetch('/user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName,
        lastName,
        username,
        email,
        mobile,
        password,
        countryCode: 'PAK',
        city: asText(input.city).slice(0, 80) || 'Karachi',
        type: 'Student',
        isActive: true,
        extraproperties: '{"CustomFields":{}}',
        profilePicturePath: null,
        address: null,
      }),
    });
    const code = (result.body as { error?: { errorCode?: number } } | null)?.error?.errorCode;
    if (code === 116) {
      return json({ error: 'That username or email already has a Learn360 account.', code: 'taken', field: 'username' }, 409);
    }
    if (result.status === 400) {
      const field = rejectedField(result.body);
      return json({ error: field ? fieldMessages[field] : 'Learn360 did not accept those details. Check them and try again.', field }, 400);
    }
    if (result.status !== 200 && result.status !== 201) {
      return json({ error: 'Learn360 did not create the account.' }, 502);
    }
    return json({ ok: true }, 201);
  } catch (error) {
    const message = error instanceof LmsError ? error.message : 'Learn360 did not respond.';
    return json({ error: message }, error instanceof LmsError ? error.status : 504);
  }
}
