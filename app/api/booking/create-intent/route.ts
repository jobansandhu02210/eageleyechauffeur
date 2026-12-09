import { NextResponse, type NextRequest } from 'next/server';
import { stripe } from '@/lib/stripe';
import { assertAllowedPlacesCaller } from '@/lib/places-request';
import { rateLimitByIp } from '@/lib/rate-limit';
import { invalidJson, num, readJsonObject, str } from '@/lib/api-utils';

export const dynamic = 'force-dynamic';

const MAX = 4000;

/**
 * Card-on-file flow: this creates a Stripe SetupIntent (saves the customer's
 * card without charging). The final amount is charged after the trip via
 * /api/booking/[id]/charge (off-session). No funds are held at booking time.
 */
export async function POST(request: NextRequest) {
  const denied = assertAllowedPlacesCaller(request);
  if (denied) return denied;
  const limited = rateLimitByIp(request, 'create-intent', 10, 15 * 60_000);
  if (limited) return limited;

  const body = await readJsonObject(request);
  if (!body) return invalidJson();

  const customerName = str(body.customerName, 200);
  const customerEmail = str(body.customerEmail, 200);
  const customerPhone = str(body.customerPhone, 50);
  if (!customerName || !customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    return NextResponse.json({ error: 'Name and a valid email are required.' }, { status: 400 });
  }

  const service = str(body.service, 100);
  const vehicle = str(body.vehicle, 200);
  const pickup = str(body.pickup, MAX);
  const stop = str(body.stop, MAX);
  const flightNumber = str(body.flightNumber, 40);
  const dropoff = str(body.dropoff, MAX);
  const airport = str(body.airport, 200);
  const date = str(body.date, 50);
  const time = str(body.time, 20);
  const specialRequests = str(body.specialRequests, MAX);
  const promoCode = str(body.promoCode, 64).toUpperCase();
  const quoteAmount = num(body.quoteAmount, 0, 100000, 0);
  const quoteLabel = str(body.quoteLabel, 200);
  const hours = body.hours != null ? num(body.hours, 1, 24, 2) : undefined;
  const tipAmount = body.tipAmount != null ? num(body.tipAmount, 0, 100000, 0) : 0;
  const tipPercent = body.tipPercent != null ? Math.round(num(body.tipPercent, 0, 100, 0)) : null;

  if (!pickup || !date || !time) {
    return NextResponse.json({ error: 'Missing required booking fields.' }, { status: 400 });
  }

  const stripeAvailable = !!process.env.STRIPE_SECRET_KEY?.trim();
  if (!stripeAvailable) {
    return NextResponse.json({ error: 'Payment is not configured yet. Contact us to book.' }, { status: 503 });
  }

  // Always create a NEW Stripe Customer for this booking. The old code looked a customer up by
  // email and overwrote its name/phone — so anyone could change another person's saved details
  // (or attach a card to their customer record) just by typing their email address.
  let customer: Awaited<ReturnType<typeof stripe.customers.create>>;
  try {
    customer = await stripe.customers.create({
      name: customerName,
      email: customerEmail,
      phone: customerPhone || undefined,
      metadata: { service, date, time, pickup: pickup.slice(0, 499) },
    });
  } catch (err) {
    console.error('[create-intent] could not create Stripe customer', err);
    return NextResponse.json({ error: 'Could not set up payment. Please try again or call us.' }, { status: 502 });
  }

  let bookingId: string | null = null;

  // Save booking to DB (best-effort — card save still works if DB is unavailable)
  try {
    const { prisma } = await import('@/lib/prisma');
    const booking = await prisma.booking.create({
      data: {
        service,
        pickup,
        stop: stop || null,
        flightNumber: flightNumber || null,
        dropoff: dropoff || null,
        airport: airport || null,
        date,
        time,
        vehicle,
        passengers: Math.round(num(body.passengers, 1, 20, 1)),
        luggage: Math.round(num(body.luggage, 0, 50, 0)),
        hours: hours ?? null,
        specialRequests: specialRequests || null,
        quoteAmount: quoteAmount || null,
        quoteLabel: quoteLabel || null,
        tipAmount: tipAmount || null,
        tipPercent: tipPercent,
        customerName,
        customerEmail,
        customerPhone: customerPhone || null,
        promoCode: promoCode || null,
        stripeCustomerId: customer.id,
        paymentStatus: 'pending',
      },
    });
    bookingId = booking.id;
  } catch (dbErr) {
    console.warn('[create-intent] DB unavailable — proceeding without booking record:', dbErr);
  }

  let setupIntent: Awaited<ReturnType<typeof stripe.setupIntents.create>>;
  try {
    setupIntent = await stripe.setupIntents.create({
      customer: customer.id,
      usage: 'off_session',
      payment_method_types: ['card'],
      metadata: {
        bookingId: bookingId ?? '',
        customerName,
        customerEmail,
        service,
        vehicle,
        date,
        time,
        pickup: pickup.slice(0, 499),
        promoCode,
        quoteAmount: String(quoteAmount),
      },
    });
  } catch (err) {
    console.error('[create-intent] could not create SetupIntent', err);
    return NextResponse.json({ error: 'Could not set up payment. Please try again or call us.' }, { status: 502 });
  }

  if (bookingId) {
    try {
      const { prisma } = await import('@/lib/prisma');
      await prisma.booking.update({
        where: { id: bookingId },
        data: { stripeSetupIntentId: setupIntent.id },
      });
    } catch {
      // non-fatal
    }
  }

  return NextResponse.json({
    clientSecret: setupIntent.client_secret,
    bookingId,
    customerId: customer.id,
    mode: 'setup',
  });
}
