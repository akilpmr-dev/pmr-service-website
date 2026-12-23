/**
 * Client for the existing PMR SERVICES `partner-id` Edge Function.
 * Contract: docs/WEBSITE_INTEGRATION.md. Only documented actions and fields are used.
 */
import { integration } from "@/config/integration";

export const PARTNER_TYPES = ["retailer", "distributor", "super_distributor"] as const;
export type PartnerType = (typeof PARTNER_TYPES)[number];

export const PARTNER_TYPE_LABELS: Record<PartnerType, string> = {
  retailer: "Retailer",
  distributor: "Distributor",
  super_distributor: "Super Distributor",
};

/** §3: one entry per type. `qr_url` is a 1-hour signed link or null. */
export type TypePricing = { price: number | null; qr_url: string | null };
export type Prices = Record<PartnerType, TypePricing> & { currency: string };

/** §6: the six applicant fields documented for submit_payment. */
export type ApplicantFields = {
  full_name: string;
  business_name: string;
  phone: string;
  email: string;
  district: string;
  address: string;
};

export type SubmitPaymentInput = ApplicantFields & {
  partner_type: PartnerType;
  utr: string;
  /** base64 WITHOUT the `data:…;base64,` prefix */
  file_b64: string;
  turnstile_token: string;
};

/** §6 response. */
export type SubmitPaymentResult = {
  reference: string;
  partner_type: PartnerType;
  amount: number;
  status: "pending";
};

/** §9 status values. */
export const REGISTRATION_STATUSES = ["pending", "processing", "completed", "rejected"] as const;
export type RegistrationStatus = (typeof REGISTRATION_STATUSES)[number];

export function isKnownStatus(v: unknown): v is RegistrationStatus {
  return typeof v === "string" && (REGISTRATION_STATUSES as readonly string[]).includes(v);
}

/** §9 response. Never contains a password, e-mail, address, UTR or screenshot. */
export type StatusResult = {
  reference: string;
  partner_type: PartnerType;
  amount: number;
  submitted_at: string;
  /** Typed as string: an unexpected value must be shown as "Unknown status". */
  status: string;
  reason: string | null;
  partner_id: string | null;
};

/** An `{ ok:false }` reply, or a transport failure (code NETWORK / NOT_CONFIGURED_CLIENT). */
export class PartnerApiError extends Error {
  constructor(
    public readonly httpStatus: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "PartnerApiError";
  }
}

const NETWORK_MESSAGE =
  "We couldn't reach the registration service. Please check your connection and try again.";

function endpoint(): string {
  if (!integration.apiUrl) {
    throw new PartnerApiError(0, "NOT_CONFIGURED_CLIENT", "Online registration is not available right now.");
  }
  return integration.apiUrl;
}

function baseHeaders(): Record<string, string> {
  // apikey is optional (§1); send it only when a publishable key is configured.
  return integration.publishableKey ? { apikey: integration.publishableKey } : {};
}

async function parse<T>(res: Response): Promise<T> {
  let body: unknown;
  try {
    body = await res.json();
  } catch {
    throw new PartnerApiError(res.status, "BAD_RESPONSE", "The registration service sent an unexpected reply. Please try again later.");
  }
  const env = body as { ok?: boolean; data?: T; code?: string; message?: string };
  if (res.ok && env?.ok === true && env.data !== undefined) return env.data;
  throw new PartnerApiError(
    res.status,
    typeof env?.code === "string" ? env.code : "SERVER_ERROR",
    typeof env?.message === "string" && env.message ? env.message : "Something went wrong. Please try again later.",
  );
}

async function send<T>(init: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(endpoint(), { ...init, credentials: "omit", referrerPolicy: "no-referrer" });
  } catch (e) {
    if (e instanceof PartnerApiError) throw e;
    // CORS rejections and offline errors both surface as a TypeError (§15).
    throw new PartnerApiError(0, "NETWORK", NETWORK_MESSAGE);
  }
  return parse<T>(res);
}

function toPrice(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function toQr(v: unknown): string | null {
  if (typeof v !== "string" || !v) return null;
  try {
    return new URL(v).protocol === "https:" ? v : null;
  } catch {
    return null;
  }
}

/** §3: GET prices and each type's own QR link. Missing values become null. */
export async function fetchPrices(signal?: AbortSignal, noCache = false): Promise<Prices> {
  // GET may be cached for 60 s (§3). After an expired/broken QR link, bypass
  // the browser cache so a freshly signed link is returned.
  const raw = await send<Record<string, unknown>>({
    method: "GET",
    headers: baseHeaders(),
    signal,
    cache: noCache ? "no-store" : "default",
  });
  const out = { currency: typeof raw.currency === "string" ? raw.currency : "INR" } as Prices;
  for (const t of PARTNER_TYPES) {
    const entry = (raw[t] ?? {}) as { price?: unknown; qr_url?: unknown };
    // Each type reads ONLY its own entry: no fallback to another type's QR (§4).
    out[t] = { price: toPrice(entry.price), qr_url: toQr(entry.qr_url) };
  }
  return out;
}

/**
 * The server's registration switch, read from a prices reply. While PARTNER_REGISTRATION_OPEN is not "true" the API
 * returns qr_url = null for EVERY partner type (and refuses submit_payment with 503 REGISTRATION_CLOSED). So: open only
 * when prices are loaded and at least one type has a usable QR link. A single missing QR (open, but that type's QR was
 * removed in the Admin Portal) is handled per type by the payment panel.
 */
export function registrationOpenFromPrices(prices: Prices | null): boolean {
  return prices !== null && PARTNER_TYPES.some((t) => prices[t].qr_url !== null);
}

/** §6: submit a registration payment. The amount is never sent: the server decides it. */
export async function submitPayment(input: SubmitPaymentInput): Promise<SubmitPaymentResult> {
  const body = {
    action: "submit_payment",
    turnstile_token: input.turnstile_token,
    partner_type: input.partner_type,
    full_name: input.full_name,
    business_name: input.business_name,
    phone: input.phone,
    email: input.email,
    district: input.district,
    address: input.address,
    utr: input.utr,
    file_b64: input.file_b64,
  };
  return send<SubmitPaymentResult>({
    method: "POST",
    headers: { ...baseHeaders(), "content-type": "application/json", "x-pmr-upload": "1" },
    body: JSON.stringify(body),
  });
}

/** §9: check a registration by reference + the same mobile number. */
export async function checkStatus(input: { reference: string; phone: string; turnstile_token: string }): Promise<StatusResult> {
  return send<StatusResult>({
    method: "POST",
    headers: { ...baseHeaders(), "content-type": "application/json" },
    body: JSON.stringify({
      action: "status",
      turnstile_token: input.turnstile_token,
      reference: input.reference,
      phone: input.phone,
    }),
  });
}

/** Reply of the app download action: a short-lived link, created only after the server re-checks the application. */
export type AppDownload = { url: string; expires_at: string; version: string; file_name: string };

/**
 * Approved partners only: ask the server for a short-lived installer link. The server re-checks the reference, the
 * registered mobile number, Turnstile, the rate limit and that the application is COMPLETED with a Partner ID. Nothing
 * the browser sends can mark an application as approved.
 */
export async function requestAppDownload(input: { reference: string; phone: string; turnstile_token: string }): Promise<AppDownload> {
  const d = await send<AppDownload>({
    method: "POST",
    headers: { ...baseHeaders(), "content-type": "application/json" },
    body: JSON.stringify({ action: "app_download", turnstile_token: input.turnstile_token, reference: input.reference, phone: input.phone }),
  });
  let ok = false;
  try {
    ok = typeof d?.url === "string" && new URL(d.url).protocol === "https:";
  } catch {
    ok = false;
  }
  if (!ok) throw new PartnerApiError(502, "BAD_RESPONSE", "The download link could not be created. Please try again.");
  return d;
}

/** Visitor-friendly text for an error, by HTTP status / code (§8, §15). */
export function describeError(e: unknown): string {
  if (!(e instanceof PartnerApiError)) return "Something went wrong. Please try again later.";
  switch (e.code) {
    case "NOT_CONFIGURED":
    case "NOT_CONFIGURED_CLIENT":
      return "Online registration is not available right now. Please try again later or contact PMR SERVICES.";
    case "HUMAN_CHECK_UNAVAILABLE":
      return "The security check service is not responding. Please try again in a few minutes.";
    case "NETWORK":
    case "BAD_RESPONSE":
      return e.message;
    case "REGISTRATION_CLOSED":
      return "Online registration is closed right now. Please don't make any payment.";
    case "DOWNLOAD_NOT_ALLOWED":
      return "The app can be downloaded only after your registration is approved and your Partner ID is ready.";
    case "DOWNLOAD_UNAVAILABLE":
      return "The app download is not available right now. Please try again later or contact PMR SERVICES on WhatsApp.";
  }
  if (e.httpStatus === 503) return "Online registration is not available right now. Please try again later.";
  // §15: server `message` text is safe to show as it is.
  return e.message;
}
