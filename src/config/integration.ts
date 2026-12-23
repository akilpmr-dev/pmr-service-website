/**
 * Partner ID registration integration settings.
 *
 * Contract: docs/WEBSITE_INTEGRATION.md (§16). Only PUBLIC values belong here.
 * Never put the Turnstile secret key, Supabase secret / service_role key or any
 * database password in the website: those live only in the Supabase Edge
 * Function secrets.
 *
 * Set these in `.env.local` (local) or the Vercel project settings:
 *   NEXT_PUBLIC_PARTNER_API_URL        <SUPABASE_URL>/functions/v1/partner-id
 *   NEXT_PUBLIC_TURNSTILE_SITE_KEY     public Turnstile site key
 *   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY  optional, public
 *   NEXT_PUBLIC_REGISTRATION_ENABLED   "true" only after go-live approval
 *   NEXT_PUBLIC_PARTNER_LOGIN_URL      optional, real partner login page
 */

const clean = (v: string | undefined) => (v ?? "").trim();

/**
 * The API endpoint must use HTTPS (§13). An http:// URL is only accepted for
 * localhost during `next dev`; in a production build any non-HTTPS (or invalid)
 * URL is rejected and treated as "not configured", which keeps registration off.
 */
export function secureApiUrl(raw: string | undefined, production = process.env.NODE_ENV === "production"): string {
  const v = clean(raw);
  if (!v) return "";
  let u: URL;
  try {
    u = new URL(v);
  } catch {
    return "";
  }
  if (u.username || u.password) return "";
  if (u.protocol === "https:") return u.toString();
  const local = u.hostname === "localhost" || u.hostname === "127.0.0.1";
  if (u.protocol === "http:" && local && !production) return u.toString();
  return "";
}

export const integration = {
  /** Single partner-id endpoint (§1). HTTPS only. Empty = not configured / rejected. */
  apiUrl: secureApiUrl(process.env.NEXT_PUBLIC_PARTNER_API_URL),
  /** Public Turnstile site key (§8). Empty = not configured. */
  turnstileSiteKey: clean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY),
  /** Optional public key; the endpoint does not require it (§1). */
  publishableKey: clean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
  /**
   * Website switch for new registrations (submit_payment). Defaults to OFF so the
   * site never accepts registrations until the owner explicitly enables it. The
   * server switch PARTNER_REGISTRATION_OPEN must also be open.
   */
  registrationEnabled: clean(process.env.NEXT_PUBLIC_REGISTRATION_ENABLED) === "true",
  /** Real partner login page, if supplied (HTTPS only). Empty = the Login link is hidden. */
  loginUrl: secureApiUrl(process.env.NEXT_PUBLIC_PARTNER_LOGIN_URL, true),
} as const;

/** Turnstile actions the server expects (§8). */
export const TURNSTILE_ACTIONS = {
  registration: "partner_registration",
  status: "partner_status",
  download: "partner_download",
} as const;

/**
 * Whether this build may accept registrations. The server switch (PARTNER_REGISTRATION_OPEN) is checked on top of this
 * at run time: see registrationOpenFromPrices in src/lib/partner-api.ts.
 */
export function onlineRegistrationReady() {
  return Boolean(integration.registrationEnabled && integration.apiUrl && integration.turnstileSiteKey);
}

/**
 * Whether visitors can check the status of an earlier registration. The status action works on the server whether
 * registration is open or closed (it is Turnstile-checked and rate-limited there), so it only needs the API and the
 * Turnstile site key: applicants can follow an application after new registrations are closed.
 */
export function statusCheckReady() {
  return Boolean(integration.apiUrl && integration.turnstileSiteKey);
}
