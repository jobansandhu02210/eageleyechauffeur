import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { stripe } from '@/lib/stripe';
import { assertAllowedPlacesCaller } from '@/lib/places-request';
import { rateLimitByIp } from '@/lib/rate-limit';
import { readJsonObject } from '@/lib/api-utils';
import { lineItemsOf, sanitizeTipUsd, subtotalUsd, totalCents } from '@/lib/invoice-payment';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest, { params }: { params: { token: string } }) {
  const denied = assertAllowedPlacesCaller(request);
  if (denied) return denied;
  const limited = rateLimitByIp(request, 'invoice-pay', 20, 15 * 60_000);
  if (limited) return limited;

  const invoice = await prisma.invoice.findUnique({ where: { token: params.token } });
  if (!invoice) return NextResponse.json({ error: 'Invoice not found.' }, { status: 404 });
  if (invoice.status === 'paid') return NextResponse.json({ error: 'Invoice already paid.' }, { status: 409 });

  const body = (await readJsonObject(request)) ?? {};

  const subtotal = subtotalUsd(lineItemsOf(invoice.lineItems));
  // Tip comes from the browser: accept only a finite number between $0 and the cap.
  const tip = sanitizeTipUsd(body.tipAmount);
  const amountCents = totalCents(subtotal, tip);

  if (!Number.isFinite(amountCents) || amountCents < 50) {
    return NextResponse.json({ error: 'Amount too small to process.' }, { status: 400 });
  }

  try {
    const intent = await stripe.paymentIntents.create({
      amount: amountCents,
      currency: 'usd',
      metadata: {
        invoiceToken: params.token,
        invoiceId: invoice.id,
        customerName: invoice.customerName,
        customerEmail: invoice.customerEmail,
        tipAmount: String(tip),
      },
      receipt_email: invoice.customerEmail,
      description: `Eagle Eye Chauffeur — ${invoice.rideDate ?? 'Ride'}`,
    });

    return NextResponse.json({ clientSecret: intent.client_secret });
  } catch (err) {
    console.error('[invoice/pay] could not create payment', err);
    return NextResponse.json({ error: 'Could not start the payment. Please try again or call us.' }, { status: 502 });
  }
}
