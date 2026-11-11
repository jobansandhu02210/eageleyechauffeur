import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { checkBasicAuth } from '@/lib/admin-auth';
import { clientIp, peekLimited, recordHit } from '@/lib/rate-limit';

const MAX_FAILED_LOGINS = 20;
const LOGIN_WINDOW_MS = 15 * 60_000;

function unauthorized() {
  return new NextResponse('Unauthorized', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Admin", charset="UTF-8"',
    },
  });
}

export function middleware(req: NextRequest) {
  const ip = clientIp(req);
  const bucket = `admin-fail:${ip}`;

  // Too many wrong passwords from this address recently — slow brute-force attempts down.
  if (peekLimited(bucket, MAX_FAILED_LOGINS, LOGIN_WINDOW_MS)) {
    return new NextResponse('Too many failed attempts. Try again later.', {
      status: 429,
      headers: { 'Retry-After': String(LOGIN_WINDOW_MS / 1000) },
    });
  }

  if (checkBasicAuth(req.headers.get('authorization')) === 'ok') {
    return NextResponse.next();
  }

  // Only count real credential attempts (a browser's first, header-less request is not a failure).
  if (req.headers.get('authorization')) recordHit(bucket);
  return unauthorized();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/api/admin/:path*',
    '/api/booking/:id/charge',
    // Creates invoices and emails them to customers — admin only.
    '/api/invoice/create',
    // Driver referral statistics — admin only.
    '/api/referrals/stats',
  ],
};
