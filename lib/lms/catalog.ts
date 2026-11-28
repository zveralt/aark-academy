import { readEnv } from '../env';
import { allowRequest, clientKey } from '../http/guard';
import { LmsError, lmsFetch } from './client';
import { readCookie } from './session';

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

function adminBearer() {
  return readEnv('LEARN360_ADMIN_TOKEN');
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

export async function handleRegister(request: Request) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  if (!allowRequest(`lms-register:${clientKey(request)}`, 5, 10 * 60_000)) {
    return json({ error: 'Too many registration attempts. Please wait and try again.' }, 429);
  }
  const admin = adminBearer();
  if (!admin) {
    return json({ error: 'Learn360 account creation requires an administrator token, and that token is not configured.' }, 503);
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
  if (!firstName || !lastName || !username || !email || !mobile || password.length < 4) {
    return json({ error: 'Enter a name, username, email, mobile number, and a password of at least 4 characters.' }, 400);
  }
  try {
    const result = await lmsFetch('/user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${admin}` },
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
    if (code === 116 || result.status === 400) {
      return json({ error: 'An account with those details already exists, or Learn360 rejected the details.' }, 400);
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

function sessionUserId(request: Request) {
  const raw = readCookie(request, 'aark_lms_profile');
  if (!raw) return '';
  try {
    const parsed = JSON.parse(raw) as { id?: unknown };
    return asText(parsed.id) || (typeof parsed.id === 'number' ? String(parsed.id) : '');
  } catch {
    return '';
  }
}

export async function handleEnrol(request: Request) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  if (!allowRequest(`lms-enrol:${clientKey(request)}`, 8, 10 * 60_000)) {
    return json({ error: 'Too many enrolment attempts. Please wait and try again.' }, 429);
  }
  const admin = adminBearer();
  if (!admin) {
    return json({ error: 'Enrolment requires a Learn360 administrator token, and that token is not configured. The documented endpoint allows only an admin.' }, 503);
  }
  if (!readCookie(request, 'aark_lms_token')) {
    return json({ error: 'Sign in before requesting enrolment.' }, 401);
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'The enrolment could not be read.' }, 400);
  }
  const input = body as { userID?: unknown; productVariantID?: unknown; expiresAt?: unknown };
  const sessionId = sessionUserId(request);
  const requestedId = asText(input.userID) || (typeof input.userID === 'number' ? String(input.userID) : '');
  const userID = sessionId || requestedId;
  if (sessionId && requestedId && sessionId !== requestedId) {
    return json({ error: 'Enrolment must use the signed-in Learn360 account.' }, 403);
  }
  const productVariantID = asText(input.productVariantID) || (typeof input.productVariantID === 'number' ? String(input.productVariantID) : '');
  if (!userID || !productVariantID) return json({ error: 'Choose a batch and a Learn360 user id.' }, 400);
  try {
    const result = await lmsFetch('/v2/productvariant/user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${admin}` },
      body: JSON.stringify({
        userID,
        productVariantID,
        ...(asText(input.expiresAt) ? { expiresAt: asText(input.expiresAt) } : {}),
        allowedRanges: [],
      }),
    });
    if (result.status !== 200 && result.status !== 201) {
      return json({ error: 'Learn360 did not confirm the enrolment.' }, result.status === 400 || result.status === 404 ? result.status : 502);
    }
    return json({ ok: true });
  } catch (error) {
    const message = error instanceof LmsError ? error.message : 'Learn360 did not respond.';
    return json({ error: message }, error instanceof LmsError ? error.status : 504);
  }
}
