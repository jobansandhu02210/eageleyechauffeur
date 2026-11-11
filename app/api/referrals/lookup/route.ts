import { NextResponse, type NextRequest } from 'next/server';
import { lookupDriverByPromoCode } from '@/lib/referrals';
import { assertAllowedPlacesCaller } from '@/lib/places-request';
import { rateLimitByIp } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const denied = assertAllowedPlacesCaller(req);
  if (denied) return denied;
  // Stops anyone from brute-forcing which driver promo codes exist.
  const limited = rateLimitByIp(req, 'referral-lookup', 30, 60_000);
  if (limited) return limited;

  const code = (req.nextUrl.searchParams.get('code') ?? '').slice(0, 64);

  const result = await lookupDriverByPromoCode(code);
  if (!result.ok) return NextResponse.json(result, { status: 404 });
  return NextResponse.json(result);
}
