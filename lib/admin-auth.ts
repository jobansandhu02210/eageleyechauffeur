import { NextResponse, type NextRequest } from 'next/server';

/**
 * HTTP Basic Auth for the admin pages and every admin / money API route (ADMIN_USERNAME /
 * ADMIN_PASSWORD). Used by middleware.ts (pages + APIs) and by assertAdmin() inside route
 * handlers as a second line of defence.
 *
 * If ADMIN_PASSWORD is not set: in local dev requests are allowed so you're not locked out during
 * setup; in production it fails CLOSED (401) so an unset password can never leave the dashboard or
 * the card-charging endpoint open to the public.
 */

/** Constant-time string comparison (no early exit on the first differing character). */
function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

function decodeBase64Utf8(encoded: string): string {
  const binary = atob(encoded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/**
 * Checks an Authorization header value. The password may itself contain ':' — only the FIRST
 * colon separates user from password.
 */
export function checkBasicAuth(authHeader: string | null): 'ok' | 'denied' {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    return process.env.NODE_ENV === 'production' ? 'denied' : 'ok';
  }

  const [scheme, encoded] = (authHeader ?? '').split(' ');
  if (scheme !== 'Basic' || !encoded) return 'denied';

  try {
    const decoded = decodeBase64Utf8(encoded);
    const idx = decoded.indexOf(':');
    if (idx < 0) return 'denied';
    const user = decoded.slice(0, idx);
    const pass = decoded.slice(idx + 1);
    const userOk = safeEqual(process.env.ADMIN_USERNAME ?? 'admin', user);
    const passOk = safeEqual(password, pass);
    return userOk && passOk ? 'ok' : 'denied';
  } catch {
    return 'denied';
  }
}

export function assertAdmin(request: NextRequest | Request): NextResponse | null {
  return checkBasicAuth(request.headers.get('authorization')) === 'ok' ? null : unauthorized();
}

function unauthorized(): NextResponse {
  return NextResponse.json(
    { error: 'Unauthorized' },
    { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Admin", charset="UTF-8"' } }
  );
}
