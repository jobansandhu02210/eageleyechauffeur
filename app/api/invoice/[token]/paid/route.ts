import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { stripe } from '@/lib/stripe';
import { assertAllowedPlacesCaller } from '@/lib/places-request';
import { rateLimitByIp } from '@/lib/rate-limit';
import { invalidJson, readJsonObject, str } from '@/lib/api-utils';
import { checkPaymentMatchesInvoice, lineItemsOf } from '@/lib/invoice-payment';

export const dynamic = 'force-dynamic';

/**
 * Called by the invoice page after Stripe confirms the card payment. We never trust the browser:
 * the PaymentIntent is re-read from Stripe and must (1) have succeeded, (2) have been created for
 * THIS invoice (metadata.invoiceToken), (3) match the invoice total + tip to the cent, and (4) not
 * already be attached to another invoice. The tip is taken from Stripe's metadata, not from the request.
 */
export async function POST(request: NextRequest, { params }: { params: { token: string } }) {
  const denied = assertAllowedPlacesCaller(request);
  if (denied) return denied;
  const limited = rateLimitByIp(request, 'invoice-paid', 20, 15 * 60_000);
  if (limited) return limited;

  const body = await readJsonObject(request);
  if (!body) return invalidJson();

  const paymentIntentId = str(body.paymentIntentId, 200);
  if (!paymentIntentId.startsWith('pi_')) {
    return NextResponse.json({ error: 'paymentIntentId required.' }, { status: 400 });
  }

  const invoice = await prisma.invoice.findUnique({ where: { token: params.token } });
  if (!invoice) return NextResponse.json({ error: 'Invoice not found.' }, { status: 404 });
  if (invoice.status === 'paid') return NextResponse.json({ ok: true });

  let intent;
  try {
    intent = await stripe.paymentIntents.retrieve(paymentIntentId);
  } catch {
    return NextResponse.json({ error: 'Payment not found.' }, { status: 400 });
  }

  const alreadyUsed = await prisma.invoice.findFirst({
    where: { stripePaymentIntentId: intent.id, NOT: { token: params.token } },
    select: { id: true },
  });

  const check = checkPaymentMatchesInvoice({
    token: params.token,
    lineItems: lineItemsOf(invoice.lineItems),
    intent: { status: intent.status, currency: intent.currency, amount: intent.amount, metadata: intent.metadata },
    usedByOtherInvoice: !!alreadyUsed,
  });
  if (!check.ok) return NextResponse.json({ error: check.error }, { status: check.status });

  await prisma.invoice.update({
    where: { token: params.token },
    data: {
      status: 'paid',
      paidAt: new Date(),
      tipAmount: check.tip,
      stripePaymentIntentId: intent.id,
    },
  });

  return NextResponse.json({ ok: true });
}
