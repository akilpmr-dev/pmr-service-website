/**
 * WhatsApp "new partner registration" alert text, built ONLY from a confirmed
 * submit_payment response (type, reference, amount) plus the applicant's own name.
 * It goes into a wa.me link (URL query string), so it NEVER includes the mobile number,
 * e-mail, UTR, payment screenshot, address, OTPs, UPI PINs, passwords, tokens, identity
 * documents or other secrets: the Admin Portal finds everything else by the reference.
 */
import { paymentPurpose } from "@/config/partner-plans";
import { PARTNER_TYPE_LABELS, type PartnerType } from "./partner-api";

export type RegistrationAlert = {
  partnerType: PartnerType;
  name: string;
  reference: string;
  /** The amount returned by the API for this submission (never a client-side price). */
  amount: number;
};

/** One line, no control characters, bounded length. */
const clean = (s: string, max: number) => s.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

const amountText = (n: number) =>
  Number.isFinite(n) && n >= 0 ? n.toLocaleString("en-IN", { maximumFractionDigits: 2 }) : "—";

export function buildRegistrationAlert(a: RegistrationAlert): string {
  return [
    "NEW PMR SERVICE PARTNER REGISTRATION",
    `Partner Type: ${PARTNER_TYPE_LABELS[a.partnerType]}`,
    `Applicant Name: ${clean(a.name, 120)}`,
    `Application Reference ID: ${clean(a.reference, 40)}`,
    `Payment Purpose: ${paymentPurpose[a.partnerType].short}`,
    `Registration Amount: ₹${amountText(a.amount)}`,
    "Registration Status: Submitted Successfully",
    "Please check the PMR SERVICE Admin Portal for this application.",
  ].join("\n\n");
}
