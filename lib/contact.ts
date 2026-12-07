/** E.164 for tel: links */
export const CONTACT_PHONE_E164 = '+19299196499';

/** Human-readable US format */
export const CONTACT_PHONE_DISPLAY = '(929) 919-6499';

/** Secondary phone number */
export const CONTACT_PHONE_2_E164 = '+19294244201';
export const CONTACT_PHONE_2_DISPLAY = '(929) 424-4201';

/** Booking notifications and primary inquiries */
export const CONTACT_EMAIL_BOOKINGS = 'info@eagleeyechauffeur.com';

/** Business address (Google Business Profile) */
export const CONTACT_ADDRESS_STREET = '147 W 51st St';
export const CONTACT_ADDRESS_CITY = 'New York';
export const CONTACT_ADDRESS_STATE = 'NY';
export const CONTACT_ADDRESS_ZIP = '10019';
export const CONTACT_ADDRESS_DISPLAY = '147 W 51st St, New York, NY 10019';

/** Google Business Profile — read our reviews / leave a review */
export const GOOGLE_PROFILE_URL = 'https://share.google/134MBTPAdoxLh5mD0';

/** WhatsApp number (E.164 without +) used in WhatsApp click-to-chat links */
export const CONTACT_WHATSAPP_NUMBER = '19299196499';

/**
 * WhatsApp click-to-chat base. Uses api.whatsapp.com/send (WhatsApp's documented
 * click-to-chat endpoint) instead of wa.me — wa.me just 302-redirects to this URL,
 * which SEO crawlers report as a "link to redirect" on every page that has a WhatsApp CTA.
 */
const WHATSAPP_SEND_BASE = `https://api.whatsapp.com/send?phone=${CONTACT_WHATSAPP_NUMBER}`;

/** Pre-filled WhatsApp booking message with a form template */
export const WHATSAPP_BOOKING_URL =
  `${WHATSAPP_SEND_BASE}&text=${encodeURIComponent(
    'Hi Eagle Eye Chauffeur! I\'d like to book a ride.\n\n' +
    '📅 Date:\n' +
    '⏰ Pick-up Time:\n' +
    '📍 Pick-up Address:\n' +
    '📍 Drop-off Address:\n' +
    '✈️ Flight Number (if airport):\n' +
    '👤 Full Name:\n' +
    '📱 Phone:\n' +
    '🚗 Vehicle (Business/First Class):\n' +
    '📝 Special Requests:'
  )}`;

/** Short WhatsApp URL for general inquiries */
export const WHATSAPP_URL = WHATSAPP_SEND_BASE;
