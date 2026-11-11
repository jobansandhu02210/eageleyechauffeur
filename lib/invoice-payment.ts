/** Pure helpers for invoice payments (kept free of Stripe/Prisma so they can be unit-tested). */

export type InvoiceLineItem = { label: string; amount: number };

export const MAX_TIP_USD = 1000;

export function lineItemsOf(value: unknown): InvoiceLineItem[] {
  return (Array.isArray(value) ? value : []) as InvoiceLineItem[];
}

export function subtotalUsd(items: InvoiceLineItem[]): number {
  return items.reduce((sum, l) => sum + (Number.isFinite(l.amount) ? l.amount : 0), 0);
}

/** Tip from the browser: only a finite number between $0 and the cap is accepted, else $0. */
export function sanitizeTipUsd(raw: unknown): number {
  const n = typeof raw === 'number' ? raw : Number.NaN;
  if (!Number.isFinite(n)) return 0;
  return Math.min(MAX_TIP_USD, Math.max(0, Math.round(n * 100) / 100));
}

export function totalCents(subtotal: number, tip: number): number {
  return Math.round((subtotal + tip) * 100);
}

export type PaymentCheck =
  | { ok: true; tip: number }
  | { ok: false; status: number; error: string };

/**
 * Decides whether a Stripe PaymentIntent really pays THIS invoice. The caller supplies the facts it
 * read from Stripe/the database; nothing here comes from the browser except the invoice token.
 */
export function checkPaymentMatchesInvoice(input: {
  token: string;
  lineItems: InvoiceLineItem[];
  intent: { status: string; currency: string; amount: number; metadata?: Record<string, string> | null };
  usedByOtherInvoice: boolean;
}): PaymentCheck {
  const { token, lineItems, intent, usedByOtherInvoice } = input;
  if (intent.status !== 'succeeded') {
    return { ok: false, status: 402, error: 'Payment not confirmed by Stripe.' };
  }
  if (intent.metadata?.invoiceToken !== token) {
    return { ok: false, status: 403, error: 'This payment does not belong to this invoice.' };
  }
  const tip = Math.max(0, Number.parseFloat(intent.metadata?.tipAmount ?? '0') || 0);
  const expected = totalCents(subtotalUsd(lineItems), tip);
  if (intent.currency !== 'usd' || intent.amount !== expected) {
    return { ok: false, status: 409, error: 'Payment amount does not match this invoice.' };
  }
  if (usedByOtherInvoice) {
    return { ok: false, status: 409, error: 'This payment was already applied to another invoice.' };
  }
  return { ok: true, tip };
}
