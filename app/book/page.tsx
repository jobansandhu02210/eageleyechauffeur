'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { GooglePlacesAutocomplete } from '@/components/GooglePlacesAutocomplete';
import { PromoCodeField } from '@/components/PromoCodeField';
import { trackLead } from '@/lib/analytics';
import {
  CONTACT_EMAIL_BOOKINGS,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_E164,
} from '@/lib/contact';

type ServiceType = 'point-to-point' | 'hourly' | 'airport';
type VehicleType = 'business-sedan' | 'first-suv' | 'first-sedan' | 'sprinter';

const SERVICE_LABELS: Record<ServiceType, string> = {
  'point-to-point': 'Point-to-Point',
  hourly: 'Hourly Chauffeur',
  airport: 'Airport Transfer',
};

const VEHICLE_LABELS: Record<VehicleType, string> = {
  'business-sedan': 'Executive Sedan',
  'first-suv': 'First Class SUV',
  'first-sedan': 'First Class Sedan',
  'sprinter': 'Sprinter Van',
};

const VEHICLE_META: Record<VehicleType, { image: string; passengers: number; luggage: number; description: string; hourlyRate: number }> = {
  'business-sedan': { image: '/fleet-business-sedan.png', passengers: 3, luggage: 3, description: 'Perfect for solo & executive travel', hourlyRate: 110 },
  'first-suv':      { image: '/fleet-first-suv.png',     passengers: 6, luggage: 6, description: 'Room for groups, luggage & VIP travel', hourlyRate: 130 },
  'first-sedan':    { image: '/fleet-first-sedan.png',   passengers: 3, luggage: 3, description: 'Premium comfort with elegant style',  hourlyRate: 180 },
  'sprinter':       { image: '/fleet-sprinter-executive.jpg', passengers: 14, luggage: 14, description: 'Group & event travel — choose your Sprinter', hourlyRate: 200 },
};

// Sprinter sub-options — same ride price, different cabin. Shown when "Sprinter Van" is picked.
const SPRINTER_MODELS: { id: string; name: string; image: string; capacity: string; description: string }[] = [
  { id: 'Executive Sprinter', name: 'Executive Sprinter', image: '/fleet-sprinter-executive.jpg', capacity: 'Up to 14 passengers', description: 'Forward-facing seating with generous luggage room — corporate groups, shuttles & roadshows.' },
  { id: 'Limo Sprinter',      name: 'Limo Sprinter',      image: '/fleet-sprinter-limo.jpg',      capacity: 'Up to 18 passengers', description: 'Limo-style lounge with bar seating — nights out, bachelor/bachelorette parties & celebrations.' },
  { id: 'Jet Sprinter',       name: 'Jet Sprinter',       image: '/fleet-sprinter-jet.jpg',       capacity: 'Up to 13 passengers', description: 'Private-jet-inspired lounge cabin — VIP travel, celebrity clients & special occasions.' },
];

const AIRPORTS = ['JFK - John F. Kennedy', 'LGA - LaGuardia', 'EWR - Newark Liberty', 'HPN - Westchester County'];

type EstimateLine = { label: string; amount: number };

type BookingEstimate =
  | { incomplete: true; message: string }
  | { incomplete: false; amount: number; label: string; lines: EstimateLine[] };

const STEPS = [
  'Service & locations',
  'Date & time',
  'Vehicle & guests',
  'Details & quote',
  'Confirm',
];

const stripePromise = typeof window !== 'undefined' && process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
  : null;

function BookingPaymentForm({
  clientSecret,
  bookingId,
  bookingPayload,
  onSuccess,
}: {
  clientSecret: string;
  bookingId: string | null;
  bookingPayload: Record<string, unknown>;
  onSuccess: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  const handlePay = useCallback(async () => {
    if (!stripe || !elements) return;
    setPaying(true);
    setPayError(null);
    // Card-on-file: save the card via SetupIntent (no charge now).
    const { error, setupIntent } = await stripe.confirmSetup({
      elements,
      redirect: 'if_required',
    });
    if (error) {
      setPayError(error.message ?? 'Could not save your card. Please try again.');
      setPaying(false);
      return;
    }
    if (setupIntent?.status === 'succeeded') {
      try {
        await fetch('/api/booking/payment-complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ setupIntentId: setupIntent.id, bookingId, ...bookingPayload }),
        });
      } catch {
        // non-fatal — card already saved
      }
      onSuccess();
    } else {
      setPayError('Could not save your card. Please try again.');
      setPaying(false);
    }
  }, [stripe, elements, bookingId, bookingPayload, onSuccess]);

  return (
    <div className="space-y-6">
      <p className="text-sm text-brand-grey">
        Enter your card to confirm your booking. <strong className="text-brand-black">You won&apos;t be charged now</strong> — we charge the final fare after your trip is complete.
      </p>
      <PaymentElement options={{ layout: 'tabs' }} />
      <p className="text-xs text-brand-silver">
        Want to use a different card? Tap the <span aria-hidden="true">•••</span> menu on the saved card and choose “Use a different card,” or enter new card details above.
      </p>
      {payError && (
        <p className="text-sm text-red-600" role="alert">{payError}</p>
      )}
      <button
        type="button"
        onClick={handlePay}
        disabled={paying || !stripe || !elements}
        className="w-full py-3 px-8 bg-brand-black text-brand-white font-medium hover:bg-brand-charcoal transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {paying ? 'Confirming…' : 'Save card & confirm booking'}
      </button>
    </div>
  );
}

export default function BookPage() {
  const [step, setStep] = useState(1);
  const [service, setService] = useState<ServiceType>('point-to-point');
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [stop, setStop] = useState('');
  const [flightNumber, setFlightNumber] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  // Minimum pickup = now + 2 hours. Recomputed each render so it stays current.
  const minPickupMs = Date.now() + 2 * 60 * 60 * 1000;
  const minPickupDate = new Date(minPickupMs);
  const minDateStr = minPickupDate.toLocaleDateString('en-CA'); // YYYY-MM-DD in local time
  const minTimeStr = minPickupDate.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); // HH:MM local
  const [vehicle, setVehicle] = useState<VehicleType | null>(null);
  const [sprinterModel, setSprinterModel] = useState<string | null>(null);
  const [tipChoice, setTipChoice] = useState<'0' | '15' | '20' | '25' | 'custom'>('0');
  const [tipCustom, setTipCustom] = useState('');
  const [passengers, setPassengers] = useState(1);
  const [luggage, setLuggage] = useState(0);
  const [hours, setHours] = useState(2);
  const [specialRequests, setSpecialRequests] = useState('');
  const [airport, setAirport] = useState('');
  const [placesServerEnabled, setPlacesServerEnabled] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [bookingSubmitted, setBookingSubmitted] = useState(false);
  const [quoteRequested, setQuoteRequested] = useState(false);
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [paymentClientSecret, setPaymentClientSecret] = useState<string | null>(null);
  const [paymentBookingId, setPaymentBookingId] = useState<string | null>(null);
  const [bookingGuestCopyIssue, setBookingGuestCopyIssue] = useState<string | null>(null);
  const [estimate, setEstimate] = useState<BookingEstimate | null>(null);
  const [estimateLoading, setEstimateLoading] = useState(false);
  const [allEstimates, setAllEstimates] = useState<Record<VehicleType, BookingEstimate | null>>({
    'business-sedan': null,
    'first-suv': null,
    'first-sedan': null,
    'sprinter': null,
  });
  const [allEstimatesLoading, setAllEstimatesLoading] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [promoResolved, setPromoResolved] = useState<{
    driverId: string;
    driverName: string;
    code: string;
  } | null>(null);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim());

  const hasRequiredLocations =
    (service === 'point-to-point' && pickup.trim() && dropoff.trim()) ||
    (service === 'airport' && pickup.trim() && airport.trim()) ||
    service === 'hourly';

  useEffect(() => {
    if (service === 'hourly') {
      setEstimate(null);
      setEstimateLoading(false);
      return;
    }

    if (step < 4 || !vehicle) {
      setEstimate(null);
      setEstimateLoading(false);
      return;
    }

    let cancelled = false;
    const t = setTimeout(async () => {
      setEstimateLoading(true);
      try {
        const res = await fetch('/api/booking/estimate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            service,
            vehicle,
            pickup,
            dropoff,
            airport,
            hours,
            passengers,
            luggage,
            promoCode: promoResolved?.code || promoCode.trim() || '',
            customerEmail: customerEmail.trim(),
            customerPhone: customerPhone.trim(),
          }),
        });
        const data = (await res.json()) as BookingEstimate | { error?: string };
        if (cancelled) return;
        if (!res.ok) {
          const msg =
            typeof (data as { error?: string }).error === 'string'
              ? (data as { error: string }).error
              : 'Could not calculate an estimate. Try again in a moment.';
          setEstimate({ incomplete: true, message: msg });
          return;
        }
        setEstimate(data as BookingEstimate);
      } catch {
        if (!cancelled) {
          setEstimate({
            incomplete: true,
            message: 'Could not reach the server. Check your connection and try again.',
          });
        }
      } finally {
        if (!cancelled) setEstimateLoading(false);
      }
    }, 550);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [step, service, vehicle, pickup, dropoff, airport, hours, passengers, luggage, promoCode, promoResolved, customerEmail, customerPhone]);

  // Fetch prices for ALL vehicle types simultaneously when user reaches step 3
  useEffect(() => {
    if (service === 'hourly' || step !== 3) return;
    if (!hasRequiredLocations) {
      setAllEstimates({
        'business-sedan': null,
        'first-suv': null,
        'first-sedan': null,
        'sprinter': null,
      });
      setAllEstimatesLoading(false);
      return;
    }
    const vehicleTypes: VehicleType[] = ['business-sedan', 'first-suv', 'first-sedan', 'sprinter'];
    let cancelled = false;
    setAllEstimatesLoading(true);
    Promise.all(
      vehicleTypes.map((v) =>
        fetch('/api/booking/estimate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ service, vehicle: v, pickup, dropoff, airport, hours, passengers, luggage }),
        })
          .then((r) => (r.ok ? r.json() : { incomplete: true, message: 'Could not estimate' }))
          .catch(() => ({ incomplete: true, message: 'Could not estimate' }))
      )
    ).then((results) => {
      if (cancelled) return;
      const estimates = {} as Record<VehicleType, BookingEstimate>;
      vehicleTypes.forEach((v, i) => { estimates[v] = results[i]; });
      setAllEstimates(estimates);
      setAllEstimatesLoading(false);
    });
    return () => { cancelled = true; };
  }, [step, service, pickup, dropoff, airport, hours, passengers, luggage, hasRequiredLocations]);

  // Auto-default date & time to the minimum allowed (now + 3 h) when user reaches Step 2.
  useEffect(() => {
    if (step === 2 && !date && !time) {
      setDate(minDateStr);
      setTime(minTimeStr);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/places/config', { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : { enabled: false }))
      .then((d: { enabled?: boolean }) => {
        if (!cancelled) setPlacesServerEnabled(!!d.enabled);
      })
      .catch(() => {
        if (!cancelled) setPlacesServerEnabled(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const quoteReady = service !== 'hourly' && estimate && !estimate.incomplete;
  const quoteAmount = quoteReady ? estimate.amount : 0;
  const quoteLabel = quoteReady ? estimate.label : '';
  const quoteLines = quoteReady ? estimate.lines : [];

  // Gratuity — computed on the current estimate (works for hourly too).
  const fareBase = estimate && !estimate.incomplete ? estimate.amount : 0;
  const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
  const tipPercent = tipChoice === 'custom' ? null : parseInt(tipChoice, 10);
  const tipAmount =
    tipChoice === 'custom'
      ? Math.max(0, round2(parseFloat(tipCustom) || 0))
      : round2(fareBase * ((tipPercent as number) / 100));
  const totalWithTip = round2(fareBase + tipAmount);

  const pricedEstimateBlock = (
    <>
      {estimateLoading ? (
        <p className="text-sm text-brand-grey mt-3">Calculating your quote…</p>
      ) : estimate?.incomplete ? (
        <p className="text-sm text-brand-grey mt-3">{estimate.message}</p>
      ) : quoteReady ? (
        <>
          <p className="text-sm text-brand-grey mt-1">{quoteLabel}</p>
          <ul className="mt-4 space-y-2">
            {quoteLines.map((line, i) => (
              <li key={i} className="flex justify-between gap-4 text-sm text-brand-grey">
                <span className="min-w-0">{line.label}</span>
                <span className="shrink-0 tabular-nums text-brand-black font-medium">${line.amount}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between items-baseline gap-4 mt-5 pt-4 border-t border-brand-light">
            <span className="font-serif text-lg font-semibold text-brand-black">Estimated total</span>
            <span className="text-2xl font-semibold text-brand-black tabular-nums">${quoteAmount}</span>
          </div>
        </>
      ) : (
        <p className="text-sm text-brand-grey mt-3">Preparing quote…</p>
      )}
    </>
  );

  const estimateDisclaimer = (
    <p className="text-xs text-brand-silver mt-3">
      Estimate updates as details change. If you confirm with a card, it is saved securely and charged the final fare only after your trip.
    </p>
  );

  /** Quote on step 3 (inline); steps 4–5 repeat it in the panel above the form so it stays visible. */
  const showQuoteSummaryPanel =
    service !== 'hourly' && !!vehicle && step >= 4 && step <= 5 && !bookingSubmitted;

  const canProceed =
    (step === 1 &&
      pickup.trim() &&
      (service === 'point-to-point' ? dropoff.trim() : true) &&
      (service !== 'airport' || airport)) ||
    (step === 2 && date && time) ||
    (step === 3 && !!vehicle && (vehicle !== 'sprinter' || !!sprinterModel)) ||
    (step === 4) ||
    (step === 5 && bookingSubmitted);

  const next = () => {
    if (step < 5 && canProceed) setStep(step + 1);
  };
  const prev = () => setStep(Math.max(1, step - 1));

  // Memoised so callbacks that depend on it (e.g. the payment-success handler) keep a stable identity.
  const bookingPayload = useMemo(() => vehicle ? {
    service: SERVICE_LABELS[service],
    vehicle: VEHICLE_LABELS[vehicle] + (vehicle === 'sprinter' && sprinterModel ? ` — ${sprinterModel}` : ''),
    pickup,
    stop: stop.trim() || undefined,
    dropoff: service === 'point-to-point' || service === 'hourly' ? dropoff : '',
    airport: service === 'airport' ? airport : '',
    flightNumber: flightNumber.trim() || undefined,
    date,
    time,
    passengers,
    luggage,
    hours: service === 'hourly' ? hours : undefined,
    specialRequests,
    promoCode: promoResolved?.code || promoCode.trim() || undefined,
    promoDriverName: promoResolved?.driverName || undefined,
    quoteAmount: service === 'hourly' ? 0 : quoteAmount,
    quoteLabel:
      service === 'hourly'
        ? `Hourly chauffeur, ${hours} hr (2 hr minimum)`
        : quoteReady
          ? quoteLabel
          : 'Pending estimate',
    tipAmount: tipAmount > 0 ? tipAmount : undefined,
    tipPercent: tipPercent ?? undefined,
    customerName: customerName.trim(),
    customerEmail: customerEmail.trim(),
    customerPhone: customerPhone.trim(),
  } : null, [
    vehicle, service, sprinterModel, pickup, stop, dropoff, airport, flightNumber, date, time, passengers, luggage, hours,
    specialRequests, promoResolved, promoCode, quoteAmount, quoteReady, quoteLabel, tipAmount, tipPercent,
    customerName, customerEmail, customerPhone,
  ]);

  const proceedToPayment = async () => {
    if (!customerName.trim() || !emailOk || !vehicle) return;
    setBookingStatus('sending');
    setBookingError(null);
    setBookingGuestCopyIssue(null);
    try {
      const res = await fetch('/api/booking/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(bookingPayload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        clientSecret?: string;
        bookingId?: string;
      };
      if (!res.ok || !data.clientSecret) {
        // Stripe not configured — fall back to email-only booking
        if (res.status === 503) {
          await submitBookingEmailOnly(false);
          return;
        }
        setBookingError(typeof data.error === 'string' ? data.error : 'Could not set up payment.');
        setBookingStatus('error');
        return;
      }
      setPaymentClientSecret(data.clientSecret);
      setPaymentBookingId(data.bookingId ?? null);
      setBookingStatus('idle');
    } catch {
      setBookingError('Network error. Please try again or call us.');
      setBookingStatus('error');
    }
  };

  const submitBookingEmailOnly = async (asQuote = false) => {
    if (!bookingPayload) return;
    setBookingStatus('sending');
    setBookingError(null);
    try {
      const res = await fetch('/api/booking/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(asQuote ? { ...bookingPayload, requestType: 'quote' } : bookingPayload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        guestEmailSent?: boolean;
        guestEmailError?: string;
      };
      if (!res.ok) {
        setBookingError(typeof data.error === 'string' ? data.error : 'Could not send booking.');
        setBookingStatus('error');
        return;
      }
      if (data.guestEmailSent === false) {
        setBookingGuestCopyIssue(
          typeof data.guestEmailError === 'string'
            ? data.guestEmailError
            : 'We could not send a copy to your email. Your request still reached our team.'
        );
      }
      if (promoResolved?.code || promoCode.trim()) {
        fetch('/api/referrals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            promoCode: promoResolved?.code || promoCode.trim(),
            customerEmail: customerEmail.trim(),
            customerPhone: customerPhone.trim(),
            booking: bookingPayload,
          }),
        }).catch(() => {});
      }
      trackLead(asQuote ? 'quote_request' : 'booking_request');
      setQuoteRequested(asQuote);
      setBookingSubmitted(true);
      setBookingStatus('idle');
    } catch {
      setBookingError('Network error. Please try again or call us.');
      setBookingStatus('error');
    }
  };

  const handlePaymentSuccess = useCallback(() => {
    if (promoResolved?.code || promoCode.trim()) {
      fetch('/api/referrals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          promoCode: promoResolved?.code || promoCode.trim(),
          customerEmail: customerEmail.trim(),
          customerPhone: customerPhone.trim(),
          booking: bookingPayload,
        }),
      }).catch(() => {});
    }
    trackLead('booking_card_saved');
    setBookingSubmitted(true);
  }, [promoResolved, promoCode, customerEmail, customerPhone, bookingPayload]);

  return (
    <div className="bg-brand-offwhite min-h-screen py-12 lg:py-20">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <h1 className="font-serif text-3xl lg:text-4xl font-semibold text-brand-black">
            Book NYC Black Car Service | Eagle Eye Chauffeur
          </h1>
          <p className="mt-2 text-brand-grey">
            Enter your trip details, then either save a card to confirm your booking (you&apos;re not charged until after your trip) or just request a quote — no card needed.
          </p>
        </div>

        <h2 className="sr-only">Booking Form</h2>

        {/* Step indicator */}
        <ol className="flex justify-between mb-10 text-xs sm:text-sm" aria-label="Progress">
          {STEPS.map((label, i) => (
            <li
              key={i}
              className={`flex-1 text-center ${i + 1 <= step ? 'text-brand-black font-medium' : 'text-brand-silver'}`}
            >
              <span className="hidden sm:inline">{label}</span>
              <span className="sm:hidden">{i + 1}</span>
            </li>
          ))}
        </ol>

        {showQuoteSummaryPanel && (
          <div
            className="mb-6 border border-brand-light bg-brand-white p-5 sm:p-6 shadow-sm"
            aria-live="polite"
            aria-atomic="true"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-brand-silver">Your quote</p>
            <p className="text-sm font-medium text-brand-black mt-2">
              {vehicle ? VEHICLE_LABELS[vehicle] : 'Select a vehicle'} · {passengers} passenger{passengers !== 1 ? 's' : ''}
              {luggage > 0 ? ` · ${luggage} luggage` : ''}
            </p>
            <div className="mt-4">{pricedEstimateBlock}</div>
            {estimateDisclaimer}
          </div>
        )}

        <div className="bg-brand-white border border-brand-light p-6 sm:p-8 shadow-sm">
          {/* Step 1: Service & locations */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-brand-black mb-3">
                  Service type
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(Object.keys(SERVICE_LABELS) as ServiceType[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setService(s)}
                      className={`py-3 px-4 border text-sm font-medium transition-colors ${
                        service === s
                          ? 'border-brand-black bg-brand-black text-brand-white'
                          : 'border-brand-light text-brand-dark hover:border-brand-grey'
                      }`}
                    >
                      {SERVICE_LABELS[s]}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <GooglePlacesAutocomplete
                  id="pickup"
                  label="Pick-up location"
                  value={pickup}
                  onChange={setPickup}
                  placeholder="Address, airport, or hotel"
                  serverProxyEnabled={placesServerEnabled}
                />
                {placesServerEnabled && (
                  <p className="mt-1 text-xs text-brand-silver">Address suggestions powered by Google</p>
                )}
              </div>
              {(service === 'point-to-point' || service === 'hourly') && (
                <div>
                  <GooglePlacesAutocomplete
                    id="dropoff"
                    label={`Drop-off location${service === 'hourly' ? ' (optional for hourly)' : ''}`}
                    value={dropoff}
                    onChange={setDropoff}
                    placeholder="Address, airport, or hotel"
                    serverProxyEnabled={placesServerEnabled}
                  />
                </div>
              )}
              <div>
                <GooglePlacesAutocomplete
                  id="stop"
                  label="Stop (optional)"
                  value={stop}
                  onChange={setStop}
                  placeholder="Add an extra stop (optional)"
                  serverProxyEnabled={placesServerEnabled}
                />
              </div>
              {service === 'airport' && (
                <div>
                  <label className="block text-sm font-medium text-brand-black mb-2">
                    Airport
                  </label>
                  <select
                    value={airport}
                    onChange={(e) => setAirport(e.target.value)}
                    className="w-full px-4 py-3 border border-brand-light bg-brand-offwhite text-brand-black focus:outline-none focus:ring-2 focus:ring-brand-black"
                  >
                    <option value="">Select airport</option>
                    {AIRPORTS.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
              )}
              {service === 'airport' && (
                <div>
                  <label className="block text-sm font-medium text-brand-black mb-2">
                    Flight number <span className="text-brand-silver font-normal">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={flightNumber}
                    onChange={(e) => setFlightNumber(e.target.value)}
                    placeholder="e.g. DL123"
                    className="w-full px-4 py-3 border border-brand-light bg-brand-offwhite text-brand-black placeholder-brand-silver focus:outline-none focus:ring-2 focus:ring-brand-black"
                  />
                </div>
              )}
            </div>
          )}

          {/* Step 2: Date & time */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <label htmlFor="date" className="block text-sm font-medium text-brand-black mb-2">
                  Date
                </label>
                <input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    // Reset time when date changes so user doesn't keep a now-invalid time
                    if (e.target.value === minDateStr) setTime(minTimeStr);
                    else setTime('');
                  }}
                  min={minDateStr}
                  className="w-full px-4 py-3 border border-brand-light bg-brand-offwhite text-brand-black focus:outline-none focus:ring-2 focus:ring-brand-black"
                />
              </div>
              <div>
                <label htmlFor="time" className="block text-sm font-medium text-brand-black mb-2">
                  Pick-up Time
                </label>
                <input
                  id="time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  min={date === minDateStr ? minTimeStr : undefined}
                  className="w-full px-4 py-3 border border-brand-light bg-brand-offwhite text-brand-black focus:outline-none focus:ring-2 focus:ring-brand-black"
                />
                <p className="mt-1.5 text-xs text-brand-grey">
                  We require at least 2 hours&apos; notice. Earliest available:{' '}
                  <span className="font-medium text-brand-black">
                    {minPickupDate.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })}
                  </span>
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Vehicle & guests */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-brand-black mb-1">
                  Choose your vehicle
                </label>
                {service === 'hourly' ? (
                  <p className="text-xs text-brand-silver mb-4">Flat hourly rate — minimum 2 hours</p>
                ) : (
                  <p className="text-xs text-brand-silver mb-4">Prices calculated automatically for your route</p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(Object.keys(VEHICLE_LABELS) as VehicleType[]).map((v) => {
                    const meta = VEHICLE_META[v];
                    const est = allEstimates[v];
                    const isSelected = vehicle === v;
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={() => { setVehicle(v); if (v !== 'sprinter') setSprinterModel(null); }}
                        className={`text-left border transition-all overflow-hidden ${
                          isSelected
                            ? 'border-brand-black ring-2 ring-brand-black'
                            : 'border-brand-light hover:border-brand-dark'
                        }`}
                      >
                        {/* Vehicle image */}
                        <div className="relative aspect-[16/9] bg-brand-offwhite overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={meta.image}
                            alt={VEHICLE_LABELS[v]}
                            className="w-full h-full object-cover"
                          />
                          {isSelected && (
                            <div className="absolute top-2 right-2 bg-brand-black text-brand-white text-xs px-2 py-1 font-medium">
                              ✓ Selected
                            </div>
                          )}
                        </div>
                        {/* Vehicle info + price */}
                        <div className={`p-4 ${ isSelected ? 'bg-brand-black' : 'bg-brand-white' }`}>
                          <p className={`font-serif text-base font-semibold ${ isSelected ? 'text-brand-white' : 'text-brand-black' }`}>
                            {VEHICLE_LABELS[v]}
                          </p>
                          <p className={`text-xs mt-0.5 ${ isSelected ? 'text-brand-silver' : 'text-brand-grey' }`}>
                            {meta.description}
                          </p>
                          <p className={`text-xs mt-1 ${ isSelected ? 'text-brand-silver' : 'text-brand-grey' }`}>
                            Up to {meta.passengers} passengers · {meta.luggage} bags
                          </p>
                          {/* Price display */}
                          <div className={`mt-3 pt-3 border-t ${ isSelected ? 'border-white/20' : 'border-brand-light' }`}>
                            {service === 'hourly' ? (
                              <div className="flex items-baseline gap-1">
                                <span className={`text-2xl font-semibold tabular-nums ${ isSelected ? 'text-brand-white' : 'text-brand-black' }`}>
                                  ${meta.hourlyRate}
                                </span>
                                <span className={`text-xs ${ isSelected ? 'text-brand-silver' : 'text-brand-grey' }`}>
                                  / hr
                                </span>
                              </div>
                            ) : !hasRequiredLocations ? (
                              <p className={`text-sm ${ isSelected ? 'text-brand-silver' : 'text-brand-grey' }`}>
                                Enter your route to see estimate
                              </p>
                            ) : allEstimatesLoading ? (
                              <p className={`text-sm ${ isSelected ? 'text-brand-silver' : 'text-brand-grey' }`}>
                                Calculating…
                              </p>
                            ) : est && !est.incomplete ? (
                              <div className="flex items-baseline gap-1">
                                <span className={`text-2xl font-semibold tabular-nums ${ isSelected ? 'text-brand-white' : 'text-brand-black' }`}>
                                  ${est.amount}
                                </span>
                                <span className={`text-xs ${ isSelected ? 'text-brand-silver' : 'text-brand-grey' }`}>
                                  estimated
                                </span>
                              </div>
                            ) : (
                              <p className={`text-sm ${ isSelected ? 'text-brand-silver' : 'text-brand-grey' }`}>
                                Quote on request
                              </p>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
                {vehicle === 'sprinter' && (
                  <div className="mt-6">
                    <p className="text-sm font-medium text-brand-black mb-1">Which Sprinter?</p>
                    <p className="text-xs text-brand-silver mb-4">Same ride price — pick the cabin that fits your trip.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {SPRINTER_MODELS.map((m) => {
                        const isSel = sprinterModel === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setSprinterModel(m.id)}
                            className={`text-left border transition-all overflow-hidden ${
                              isSel ? 'border-brand-black ring-2 ring-brand-black' : 'border-brand-light hover:border-brand-dark'
                            }`}
                          >
                            <div className="relative aspect-[16/9] bg-brand-offwhite overflow-hidden">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={m.image} alt={m.name} className="w-full h-full object-cover" />
                              {isSel && (
                                <div className="absolute top-2 right-2 bg-brand-black text-brand-white text-xs px-2 py-1 font-medium">✓ Selected</div>
                              )}
                            </div>
                            <div className={`p-3 ${isSel ? 'bg-brand-black' : 'bg-brand-white'}`}>
                              <p className={`font-serif text-sm font-semibold ${isSel ? 'text-brand-white' : 'text-brand-black'}`}>{m.name}</p>
                              <p className={`text-xs mt-0.5 ${isSel ? 'text-brand-silver' : 'text-brand-grey'}`}>{m.capacity}</p>
                              <p className={`text-xs mt-1 ${isSel ? 'text-brand-silver' : 'text-brand-grey'}`}>{m.description}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    {!sprinterModel && (
                      <p className="mt-3 text-xs text-brand-silver">Choose a Sprinter to continue.</p>
                    )}
                  </div>
                )}
                {!vehicle && (
                  <p className="mt-3 text-xs text-brand-silver">
                    Select a vehicle to continue.
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="passengers" className="block text-sm font-medium text-brand-black mb-2">
                    Passengers
                  </label>
                  <input
                    id="passengers"
                    type="number"
                    min={1}
                    max={10}
                    value={passengers}
                    onChange={(e) => setPassengers(Number(e.target.value))}
                    className="w-full px-4 py-3 border border-brand-light bg-brand-offwhite text-brand-black focus:outline-none focus:ring-2 focus:ring-brand-black"
                  />
                </div>
                <div>
                  <label htmlFor="luggage" className="block text-sm font-medium text-brand-black mb-2">
                    Luggage (bags)
                  </label>
                  <input
                    id="luggage"
                    type="number"
                    min={0}
                    max={20}
                    value={luggage}
                    onChange={(e) => setLuggage(Number(e.target.value))}
                    className="w-full px-4 py-3 border border-brand-light bg-brand-offwhite text-brand-black focus:outline-none focus:ring-2 focus:ring-brand-black"
                  />
                </div>
              </div>
              {service === 'hourly' && (
                <div>
                  <label htmlFor="hours" className="block text-sm font-medium text-brand-black mb-2">
                    Hours <span className="text-brand-silver font-normal">(2 minimum)</span>
                  </label>
                  <input
                    id="hours"
                    type="number"
                    min={2}
                    max={12}
                    value={hours}
                    onChange={(e) => setHours(Number(e.target.value))}
                    className="w-full px-4 py-3 border border-brand-light bg-brand-offwhite text-brand-black focus:outline-none focus:ring-2 focus:ring-brand-black"
                  />
                </div>
              )}

              {/* Disclaimer — estimate is now shown inline on each vehicle card */}
              {service !== 'hourly' && (
                <p className="text-xs text-brand-silver">
                  Estimates are based on your route and update as you change vehicle or guest details. The final fare is charged to your saved card after the trip.
                </p>
              )}
            </div>
          )}

          {/* Step 4: Details */}
          {step === 4 && (
            <div className="space-y-6">
              <PromoCodeField
                value={promoCode}
                onChange={setPromoCode}
                onResolved={(r) =>
                  setPromoResolved(r ? { driverId: r.driverId, driverName: r.driverName, code: r.code } : null)
                }
              />
              <div>
                <label htmlFor="requests" className="block text-sm font-medium text-brand-black mb-2">
                  Special requests
                </label>
                <textarea
                  id="requests"
                  rows={3}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Child seat, accessibility needs, etc."
                  className="w-full px-4 py-3 border border-brand-light bg-brand-offwhite text-brand-black placeholder-brand-silver focus:outline-none focus:ring-2 focus:ring-brand-black resize-y"
                />
              </div>
              <p className="text-sm text-brand-grey">
                {service === 'hourly' ? (
                  <>
                    Add any notes here. Hourly bookings have a <strong className="text-brand-black">2 hour minimum</strong>.
                  </>
                ) : (
                  <>
                    Add any notes here. The <strong className="text-brand-black">estimate</strong> above is a guide;
                    the final fare is charged to your saved card after the trip.
                  </>
                )}
              </p>
            </div>
          )}

          {/* Step 5: Confirm & pay */}
          {step === 5 && (
            <div className="space-y-6">
              {bookingSubmitted ? (
                <div className="bg-brand-offwhite border border-brand-light p-6 text-center">
                  <h3 className="font-serif text-xl font-semibold text-brand-black mb-2">
                    {quoteRequested ? 'Quote request sent' : 'Booking confirmed'}
                  </h3>
                  <p className="text-brand-grey text-sm">
                    <>
                      {quoteRequested
                        ? 'Thank you — we received your request and will email you a quote shortly. Nothing has been booked or charged. Questions?'
                        : 'Your booking is confirmed. We\u2019ll be in touch with your driver details ahead of your trip. Questions?'}{' '}
                      <a href={`mailto:${CONTACT_EMAIL_BOOKINGS}`} className="text-brand-black underline">
                        {CONTACT_EMAIL_BOOKINGS}
                      </a>
                    </>{' '}
                    Questions? Call{' '}
                    <a href={`tel:${CONTACT_PHONE_E164}`} className="text-brand-black underline">
                      {CONTACT_PHONE_DISPLAY}
                    </a>
                    .
                  </p>
                </div>
              ) : (
                <>
                  <div className="bg-brand-offwhite border border-brand-light p-6">
                    <h3 className="font-serif text-lg font-semibold text-brand-black mb-2">
                      Summary
                    </h3>
                    <ul className="text-sm text-brand-grey space-y-1">
                      <li>{SERVICE_LABELS[service]} • {vehicle ? VEHICLE_LABELS[vehicle] : 'Vehicle TBD'}</li>
                      <li>Pick-up: {pickup || '—'}</li>
                      {dropoff && <li>Drop-off: {dropoff}</li>}
                      {service === 'airport' && airport && <li>Airport: {airport}</li>}
                      <li>{date} at {time}</li>
                      {service === 'hourly' && (
                        <>
                          <li>Hours: {hours}</li>
                          <li className="font-medium text-brand-black mt-2">2 hours minimum</li>
                        </>
                      )}
                      {service !== 'hourly' && (
                        <li className="font-medium text-brand-black mt-2">
                          Website estimate: {quoteReady ? `$${quoteAmount}` : '—'} (final fare charged after trip)
                        </li>
                      )}
                    </ul>
                  </div>

                  {/* Gratuity — always shown at the confirm step */}
                  <div className="bg-brand-offwhite border border-brand-light p-6">
                    <h3 className="font-serif text-lg font-semibold text-brand-black mb-1">Add gratuity</h3>
                    <p className="text-brand-grey text-sm mb-4">Optional — added to your final fare, charged after the trip.</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(['0', '15', '20', '25'] as const).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setTipChoice(p)}
                          className={`px-3 py-3 border text-center transition-colors ${tipChoice === p ? 'border-brand-black bg-brand-black text-brand-white' : 'border-brand-light bg-brand-white text-brand-black hover:border-brand-dark'}`}
                        >
                          <span className="block font-semibold text-sm">{p === '0' ? 'No tip' : `${p}%`}</span>
                          {p !== '0' && fareBase > 0 && (
                            <span className={`block text-xs ${tipChoice === p ? 'text-brand-silver' : 'text-brand-grey'}`}>
                              ${round2(fareBase * (parseInt(p, 10) / 100)).toFixed(2)}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setTipChoice('custom')}
                      className={`w-full mt-2 px-3 py-3 border text-center text-sm font-semibold transition-colors ${tipChoice === 'custom' ? 'border-brand-black bg-brand-black text-brand-white' : 'border-brand-light bg-brand-white text-brand-black hover:border-brand-dark'}`}
                    >
                      Custom amount
                    </button>
                    {tipChoice === 'custom' && (
                      <div className="mt-2 relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-grey">$</span>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={tipCustom}
                          onChange={(e) => setTipCustom(e.target.value)}
                          placeholder="0.00"
                          className="w-full pl-7 pr-3 py-3 border border-brand-light bg-brand-white text-brand-black focus:outline-none focus:ring-2 focus:ring-brand-black"
                        />
                      </div>
                    )}
                    {(tipAmount > 0 || (tipPercent != null && tipPercent > 0)) && (
                      <div className="flex justify-between text-sm text-brand-grey mt-4 pt-4 border-t border-brand-light">
                        <span>Gratuity{tipPercent != null && tipPercent > 0 && fareBase === 0 ? ` (${tipPercent}% of final fare)` : ''}</span>
                        <span className="tabular-nums text-brand-black font-medium">${tipAmount.toFixed(2)}</span>
                      </div>
                    )}
                    {fareBase > 0 && (
                      <div className="flex justify-between items-baseline gap-4 mt-1">
                        <span className="font-serif text-base font-semibold text-brand-black">Estimated total incl. tip</span>
                        <span className="text-xl font-semibold text-brand-black tabular-nums">${totalWithTip.toFixed(2)}</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="font-serif text-lg font-semibold text-brand-black mb-4">
                      Your contact details
                    </h3>
                    <p className="text-brand-grey text-sm mb-4">
                      Enter your details, then choose: <strong className="text-brand-black">confirm your booking</strong> by saving a card (you won&apos;t be charged now — the final fare is charged after your trip), or <strong className="text-brand-black">request a quote</strong> with no card.
                    </p>
                    <div className="space-y-4">
                      <div>
                        <label htmlFor="cust-name" className="block text-sm font-medium text-brand-black mb-2">
                          Full name
                        </label>
                        <input
                          id="cust-name"
                          type="text"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          autoComplete="name"
                          className="w-full px-4 py-3 border border-brand-light bg-brand-offwhite text-brand-black focus:outline-none focus:ring-2 focus:ring-brand-black"
                          placeholder="Your name"
                        />
                      </div>
                      <div>
                        <label htmlFor="cust-email" className="block text-sm font-medium text-brand-black mb-2">
                          Email
                        </label>
                        <input
                          id="cust-email"
                          type="email"
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          autoComplete="email"
                          className="w-full px-4 py-3 border border-brand-light bg-brand-offwhite text-brand-black focus:outline-none focus:ring-2 focus:ring-brand-black"
                          placeholder="you@example.com"
                        />
                      </div>
                      <div>
                        <label htmlFor="cust-phone" className="block text-sm font-medium text-brand-black mb-2">
                          Phone <span className="text-brand-silver font-normal">(optional)</span>
                        </label>
                        <input
                          id="cust-phone"
                          type="tel"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          autoComplete="tel"
                          className="w-full px-4 py-3 border border-brand-light bg-brand-offwhite text-brand-black focus:outline-none focus:ring-2 focus:ring-brand-black"
                          placeholder={CONTACT_PHONE_DISPLAY}
                        />
                      </div>
                    </div>
                    {bookingError && (
                      <p className="mt-4 text-sm text-red-600" role="alert">
                        {bookingError}
                      </p>
                    )}
                  </div>

                  {/* Optional: quote only, no card */}
                  {!paymentClientSecret && (
                    <div className="border border-brand-light bg-brand-offwhite p-6">
                      <h3 className="font-serif text-lg font-semibold text-brand-black mb-1">
                        Just want a quote?
                      </h3>
                      <p className="text-brand-grey text-sm mb-4">
                        No card needed. Send us your request and we&apos;ll email you a price. Nothing is booked or charged until you confirm.
                      </p>
                      <button
                        type="button"
                        onClick={() => submitBookingEmailOnly(true)}
                        disabled={bookingStatus === 'sending' || !customerName.trim() || !emailOk}
                        className="w-full sm:w-auto py-3 px-8 border border-brand-black text-brand-black font-medium hover:bg-brand-black hover:text-brand-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {bookingStatus === 'sending' ? 'Sending…' : 'Send quote request (no card)'}
                      </button>
                    </div>
                  )}

                  {/* Stripe payment form — shown after "Proceed to Payment" */}
                  {paymentClientSecret && stripePromise && (
                    <div className="border border-brand-light bg-brand-offwhite p-6">
                      <h3 className="font-serif text-lg font-semibold text-brand-black mb-4">
                        Secure payment
                      </h3>
                      <Elements
                        stripe={stripePromise}
                        options={{
                          clientSecret: paymentClientSecret,
                          appearance: { theme: 'stripe' },
                        }}
                      >
                        <BookingPaymentForm
                          clientSecret={paymentClientSecret}
                          bookingId={paymentBookingId}
                          bookingPayload={bookingPayload ?? {}}
                          onSuccess={handlePaymentSuccess}
                        />
                      </Elements>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          <div className="mt-8 flex flex-col-reverse sm:flex-row gap-4 justify-between">
            <button
              type="button"
              onClick={prev}
              className="py-3 px-6 border border-brand-dark text-brand-black font-medium hover:bg-brand-offwhite transition-colors"
            >
              Back
            </button>
            {step < 5 ? (
              <button
                type="button"
                onClick={next}
                disabled={!canProceed}
                className="py-3 px-8 bg-brand-black text-brand-white font-medium hover:bg-brand-charcoal transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue
              </button>
            ) : bookingSubmitted ? (
              <Link
                href="/"
                className="py-3 px-8 bg-brand-black text-brand-white font-medium hover:bg-brand-charcoal transition-colors text-center sm:inline-block"
              >
                Back to home
              </Link>
            ) : paymentClientSecret ? null : (
              <button
                type="button"
                onClick={proceedToPayment}
                disabled={bookingStatus === 'sending' || !customerName.trim() || !emailOk}
                className="py-3 px-8 bg-brand-black text-brand-white font-medium hover:bg-brand-charcoal transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {bookingStatus === 'sending' ? 'Preparing…' : 'Confirm booking — enter card →'}
              </button>
            )}
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-brand-grey">
          <Link href="/contact" className="hover:text-brand-black underline">
            Need help? Contact us
          </Link>
        </p>
      </div>
    </div>
  );
}
