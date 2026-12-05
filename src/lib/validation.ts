/**
 * Client-side checks that mirror docs/WEBSITE_INTEGRATION.md §6 and §9.
 * They only improve the visitor's experience: the server re-checks everything.
 */
import type { ApplicantFields } from "./partner-api";

export const MAX_SCREENSHOT_BYTES = 5 * 1024 * 1024; // §6: ≤ 5 MB decoded
export const ACCEPTED_SCREENSHOT_TYPES = "image/png,image/jpeg";

/** §6: `+91`, `91`, leading `0`, spaces, `-`, `(`, `)` are removed; then 10 digits starting 6–9. */
export function normalisePhone(raw: string): string | null {
  let d = raw.replace(/[\s\-()]/g, "");
  if (d.startsWith("+91")) d = d.slice(3);
  else if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

/** §6: remove spaces, upper-case, then ^[A-Z0-9]{6,30}$. */
export function normaliseUtr(raw: string): string | null {
  const u = raw.replace(/\s+/g, "").toUpperCase();
  return /^[A-Z0-9]{6,30}$/.test(u) ? u : null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type FormValues = ApplicantFields & { utr: string };
export type FormErrors = Partial<Record<keyof FormValues | "screenshot" | "turnstile", string>>;

/** Lengths from §6: Edge Function maximums and database minimums. */
const RULES: Record<keyof ApplicantFields, { label: string; min: number; max: number }> = {
  full_name: { label: "Full name", min: 2, max: 120 },
  business_name: { label: "Business / shop name", min: 2, max: 160 },
  phone: { label: "Mobile number", min: 1, max: 20 },
  email: { label: "E-mail", min: 1, max: 254 },
  district: { label: "District", min: 2, max: 80 },
  address: { label: "Address", min: 5, max: 500 },
};

export function validateForm(v: FormValues): FormErrors {
  const e: FormErrors = {};
  (Object.keys(RULES) as (keyof ApplicantFields)[]).forEach((k) => {
    const val = v[k].trim();
    const r = RULES[k];
    if (!val) e[k] = `${r.label} is required.`;
    else if (val.length > r.max) e[k] = `${r.label} must be at most ${r.max} characters.`;
    else if (val.length < r.min) e[k] = `${r.label} must be at least ${r.min} characters.`;
  });
  if (!e.phone && !normalisePhone(v.phone)) e.phone = "Enter a valid 10-digit Indian mobile number.";
  if (!e.email && !EMAIL_RE.test(v.email.trim())) e.email = "Enter a valid e-mail address.";
  if (!v.utr.trim()) e.utr = "UTR / transaction reference is required.";
  else if (v.utr.length > 40 || !normaliseUtr(v.utr)) e.utr = "Enter the UTR / transaction reference (6–30 letters or digits).";
  return e;
}

/**
 * §6/§13: PNG or JPEG only (checked by the file's own first bytes, like the
 * server), max 5 MB. Returns an error message or null.
 */
export async function validateScreenshot(file: File | null): Promise<string | null> {
  if (!file) return "Upload a screenshot of your payment.";
  if (file.size === 0) return "The selected file is empty.";
  if (file.size > MAX_SCREENSHOT_BYTES) return "The screenshot must be 5 MB or smaller.";
  const head = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const isPng = head.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((b, i) => head[i] === b);
  const isJpeg = head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  if (!isPng && !isJpeg) return "Only PNG or JPG screenshots are accepted.";
  return null;
}

/** base64 WITHOUT the data-URL prefix (§6). */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = () => reject(r.error);
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.readAsDataURL(file);
  });
}

export function formatInr(n: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
}
