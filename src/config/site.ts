/**
 * PMR SERVICE website configuration.
 *
 * Edit this file to change plan features and FAQs.
 * Partner ID prices are NOT set here: they are loaded live from the
 * partner-id API (docs/WEBSITE_INTEGRATION.md §3).
 */

/**
 * Registration now happens on this site (#register) through the existing
 * partner-id API. See src/config/integration.ts for the API settings and the
 * optional partner login URL. No registration or login URL is invented here.
 */

export const site = {
  name: "PMR SERVICE",
  copyrightYear: 2026,
  /** Public production URL, used for canonical, Open Graph, robots and sitemap. */
  url: "https://pmr-service-website.vercel.app",
  description:
    "PMR SERVICES 2.3.4 is eSevai centre software for Windows 10 and 11, with PDF, photo resize, signature, receipt, ID card and PAN card merge tools.",
  // Contact details, social links and legal pages are intentionally not shown
  // until verified real values are supplied (no placeholders on the live site).
};

import type { PartnerType } from "@/lib/partner-api";

export type PlanId = PartnerType;

export type Plan = {
  id: PlanId;
  name: string;
  audience: string;
  features: string[];
  highlighted?: boolean;
  badge?: string;
};

// Plan details only from docs/WEBSITE_INTEGRATION.md §5. Prices come from the partner-id API.
export const plans: Plan[] = [
  {
    id: "retailer",
    name: "Retailer",
    audience: "For shops and individual service points.",
    features: [
      "Retailer Partner ID (PMRC-…) after payment verification",
      "Placed directly under PMR, or under a Distributor or Super Distributor",
      "Login details shared on WhatsApp",
      "Track your registration with your reference number",
    ],
  },
  {
    id: "distributor",
    name: "Distributor",
    audience: "For partners with Retailers under them.",
    highlighted: true,
    features: [
      "Distributor Partner ID (DS-…) after payment verification",
      "Placed directly under PMR, or under a Super Distributor",
      "Distributor wallet created with your account",
      "PMR SERVICES can place Retailers under you",
      "Login details shared on WhatsApp",
    ],
  },
  {
    id: "super_distributor",
    name: "Super Distributor",
    audience: "For partners managing Distributors and Retailers.",
    features: [
      "Super Distributor Partner ID (SD-…) after payment verification",
      "Placed directly under PMR",
      "Super Distributor wallet created with your account",
      "PMR SERVICES can place Distributors and Retailers under you",
      "Login details shared on WhatsApp",
    ],
  },
];

// Registration FAQs: only what docs/WEBSITE_INTEGRATION.md documents.
export const faqs = [
  {
    q: "How do I register for a Partner ID?",
    a: "Choose Retailer, Distributor or Super Distributor, pay the fee shown for that type by UPI using its QR code, then submit your details with the UTR (transaction reference) and a screenshot of the payment. You'll get a reference number such as PIR-000001.",
  },
  {
    q: "What details do I need to submit?",
    a: "Your full name, business or shop name, mobile number, e-mail, district and full address, plus the UTR of your UPI payment and a PNG or JPG screenshot of it (up to 5 MB).",
  },
  {
    q: "What happens after I submit?",
    a: "Your registration is pending verification. PMR SERVICES checks that your payment has arrived and then approves or rejects it. Submitting the form does not by itself confirm your payment.",
  },
  {
    q: "How do I check my registration status?",
    a: "Use the status check on this page with your reference number and the same mobile number you registered with. It shows Pending, Processing, Completed or Rejected, and your Partner ID once it is completed.",
  },
  {
    q: "How will I get my login details?",
    a: "Once your registration is completed, PMR SERVICES sends your login details on WhatsApp. You'll be asked to set a new password the first time you sign in. This website never asks for or shows your password.",
  },
  {
    q: "What if my registration is rejected?",
    a: "The status check shows the reason. You can then submit a new registration, and the UTR from a rejected payment can be used again. Only one open application is allowed per mobile number and partner type.",
  },
];

export const navLinks = [
  { href: "#tools", label: "Tools" },
  { href: "#platform-features", label: "Features" },
  { href: "#download", label: "Download" },
  { href: "#partners", label: "Partners" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#plans", label: "Plans" },
  { href: "#register", label: "Register" },
  { href: "#status", label: "Status" },
  { href: "#faq", label: "FAQ" },
];
