import { NextResponse, type NextRequest } from 'next/server';
import { referralStats } from '@/lib/referrals';
import { assertAdmin } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

// Admin only (also enforced by middleware.ts). Driver referral statistics are not public.
export async function GET(request: NextRequest) {
  const denied = assertAdmin(request);
  if (denied) return denied;

  try {
    const rows = await referralStats();
    return NextResponse.json({ ok: true, rows });
  } catch {
    return NextResponse.json({ ok: false, message: 'Could not load stats.' }, { status: 500 });
  }
}
