/**
 * Partner plan cards: website DISPLAY prices only (owner-approved, Dec 2026).
 *
 * These are presentation values for the Plans section. They do not change any real
 * pricing: licence prices live in the Admin Portal (not publicly readable), and the
 * Partner ID registration amount charged in the #register section still comes live
 * from the partner-id API. The two charges are deliberately kept separate:
 *   - monthlyLicence: monthly software licence, per 30 days;
 *   - partnerIdFee: one-time Partner ID fee (not shown for the Retailer licence-only card);
 *   - extraPc: per Extra PC, full fixed price, valid until the current licence expiry (no pro-rata;
 *     the licence expiry does not change; up to 4 Extra PCs; not for Lifetime licences).
 */
import type { PartnerType } from "@/lib/partner-api";

export type PartnerPlan = {
  id: PartnerType;
  name: string;
  monthlyLicence: number;
  partnerIdFee: number | null;
  extraPc: number;
  highlights: string[];
  highlighted?: boolean;
};

export const partnerPlans: PartnerPlan[] = [
  { id: "retailer", name: "Retailer", monthlyLicence: 199, partnerIdFee: null, extraPc: 50, highlights: [] },
  {
    id: "distributor",
    name: "Distributor",
    monthlyLicence: 149,
    partnerIdFee: 699,
    extraPc: 40,
    highlights: ["CREATE UNLIMITED RETAILERS"],
    highlighted: true,
  },
  {
    id: "super_distributor",
    name: "Super Distributor",
    monthlyLicence: 99,
    partnerIdFee: 999,
    extraPc: 30,
    highlights: ["CREATE UNLIMITED RETAILERS", "CREATE UNLIMITED DISTRIBUTORS"],
  },
];

/** "₹199" style amounts, no decimals. */
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/**
 * What the registration QR payment is for, per partner type (owner-confirmed, 9 Dec 2026).
 * The AMOUNT always comes from the partner-id prices API; this map only names the purpose.
 *   - Retailer: no Partner ID fee; the registration payment is the first 30-day licence fee.
 *   - Distributor / Super Distributor: the one-time Partner ID fee only (licence not added).
 * `label` is shown on the QR payment step; `short` is used in the WhatsApp alert.
 */
export const paymentPurpose: Record<PartnerType, { label: string; short: string }> = {
  retailer: { label: "First 30-Day Software Licence Fee", short: "Licence Fee" },
  distributor: { label: "One-time Partner ID Fee", short: "One-time Partner ID Fee" },
  super_distributor: { label: "One-time Partner ID Fee", short: "One-time Partner ID Fee" },
};
