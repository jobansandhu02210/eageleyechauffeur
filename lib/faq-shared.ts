/**
 * Shared FAQ answers — one source of truth so every page says the same thing.
 * Facts here come from /terms (cancellation, wait time, pricing) and the /book flow
 * (card saved, charged after the trip; optional quote-only request). Change them here only.
 */
export type Faq = { q: string; a: string };

export const FAQ_CANCELLATION: Faq = {
  q: 'What is your cancellation policy?',
  a: 'Airport transfers and point-to-point rides can be cancelled free of charge up to 3 hours before pickup. Hourly and event bookings can be cancelled free of charge up to 24 hours before the scheduled start. Late cancellations and no-shows may be charged up to the full fare. To change or cancel, call, text or WhatsApp us as early as you can — we will always try to accommodate reasonable changes.',
};

export const FAQ_PAYMENT: Faq = {
  q: 'How do I pay for my ride?',
  a: 'Confirm your booking online by saving a card securely through Stripe. Your card is not charged when you book — the final fare, plus any gratuity you choose to add, is charged after your trip is completed. A confirmation email is sent as soon as you book.',
};

export const FAQ_QUOTE_ONLY: Faq = {
  q: 'Can I get a quote without booking or entering a card?',
  a: 'Yes. On the booking page, enter your trip details and choose “Send quote request (no card)”. We email you a price, and nothing is booked or charged until you confirm. You can also call, text or WhatsApp us for a quote.',
};

export const FAQ_PRICE_FINAL: Faq = {
  q: 'Is the quoted price the final price?',
  a: 'Your quote is a flat rate confirmed at booking, with tolls included and no surge pricing — it does not rise with traffic, weather, time of day or demand. The fare only changes if the trip itself changes: extra stops, added hours, extended waiting beyond the included time, or a different route. We always confirm any change with you first.',
};

export const FAQ_LEAD_TIME: Faq = {
  q: 'How far in advance should I book?',
  a: 'We recommend booking at least 24 hours ahead to guarantee your preferred vehicle. For weddings, corporate events and group travel, 48–72 hours is better. Same-day and last-minute rides are accepted 24/7 subject to availability — call or WhatsApp us for urgent requests.',
};

export const FAQ_VS_UBER_TAXI: Faq = {
  q: 'How is a pre-booked black car different from Uber or a yellow taxi?',
  a: 'A black car is reserved in advance with a fixed quote, a licensed professional chauffeur, and flight tracking on airport pickups, so a delayed flight does not leave you stranded. Rideshare prices move with demand and can surge at peak times or in bad weather. Yellow taxis charge a TLC flat fare of $70 between JFK and Manhattan, plus tolls, surcharges and tip, and have no advance reservation or flight tracking. Rideshare and taxi can cost less on a quiet off-peak trip; a black car is the predictable choice when timing, luggage or comfort matter.',
};
