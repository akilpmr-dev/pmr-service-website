/**
 * Public WhatsApp destinations used by the website (digits only, country code first, no "+").
 *
 * SUPPORT: the owner-confirmed official PMR SERVICE WhatsApp support number (+91 93453 04355).
 *
 * REGISTRATION_ALERT: the number that RECEIVES "new partner registration" alerts shared by
 * applicants from the registration success popup. The owner confirmed on 9 Dec 2026 that the
 * SAME number is used for support and for registration alerts.
 */
export const whatsapp = {
  support: "919345304355",
  registrationAlert: "919345304355",
} as const;

/** A standard click-to-chat link, or null when the number is missing or malformed. */
export function waLink(number: string, text: string): string | null {
  if (!/^[1-9]\d{9,14}$/.test(number)) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
