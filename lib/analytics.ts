/**
 * Client-side conversion events for Google Analytics 4 / Google Ads.
 * No-ops when gtag is not loaded (local dev, blocked by an ad blocker, or no GA ID configured).
 *
 * Use GA4's recommended `generate_lead` event for completed enquiries so it can be marked as a
 * key event in GA4 and imported as a Google Ads conversion (instead of counting page views).
 */
declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export type LeadSource =
  | 'contact_form'
  | 'booking_request'
  | 'quote_request'
  | 'booking_card_saved'
  | 'corporate_inquiry';

export function trackEvent(name: string, params?: Record<string, unknown>): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  try {
    window.gtag('event', name, params ?? {});
  } catch {
    /* analytics must never break the page */
  }
}

export function trackLead(source: LeadSource, extra?: Record<string, unknown>): void {
  trackEvent('generate_lead', { lead_source: source, event_category: 'lead', ...extra });
}
