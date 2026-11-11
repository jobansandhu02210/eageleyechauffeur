import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { rateLimitByIp } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, { params }: { params: { token: string } }) {
  // Tokens are long random strings; the limiter stops anyone from guessing them quickly.
  const limited = rateLimitByIp(req, 'invoice-get', 60, 60_000);
  if (limited) return limited;

  const invoice = await prisma.invoice.findUnique({ where: { token: params.token } });
  if (!invoice) return NextResponse.json({ error: 'Invoice not found.' }, { status: 404 });

  return NextResponse.json({
    id: invoice.id,
    customerName: invoice.customerName,
    rideDate: invoice.rideDate,
    rideFrom: invoice.rideFrom,
    rideTo: invoice.rideTo,
    lineItems: invoice.lineItems,
    notes: invoice.notes,
    status: invoice.status,
    tipAmount: invoice.tipAmount,
    createdAt: invoice.createdAt,
    paidAt: invoice.paidAt,
  });
}
