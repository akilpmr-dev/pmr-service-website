/**
 * PMR SERVICE website configuration.
 *
 * Edit this one file to change registration links, plan prices,
 * contact details and stats. No other code changes are needed.
 */

/**
 * Registration links for each plan.
 * Replace these placeholders with the real sign-up URLs from the
 * existing PMR SERVICE app when they are ready.
 */
export const registrationUrls = {
  retailer: "https://app.pmrservice.example/register?plan=retailer",
  distributor: "https://app.pmrservice.example/register?plan=distributor",
  superDistributor:
    "https://app.pmrservice.example/register?plan=super-distributor",
  login: "https://app.pmrservice.example/login",
} as const;

export const site = {
  name: "PMR SERVICE",
  tagline: "Digital services & fintech partner network",
  copyrightYear: 2026,
  description:
    "PMR SERVICE helps retailers, distributors and super distributors deliver PAN, Aadhaar, AEPS, money transfer, recharge and bill payment services from one secure portal.",
  // Placeholder contact details: replace with real ones.
  contact: {
    phone: "+91 90000 00000",
    whatsapp: "+91 90000 00000",
    email: "support@pmrservice.example",
    address: "Your office address, City, Tamil Nadu, India",
    hours: "Mon – Sat, 9:00 AM – 8:00 PM",
  },
  social: {
    facebook: "#",
    instagram: "#",
    youtube: "#",
    whatsapp: "#",
  },
};

export type PlanId = "retailer" | "distributor" | "superDistributor";

export type Plan = {
  id: PlanId;
  name: string;
  price: string;
  period: string;
  audience: string;
  features: string[];
  highlighted?: boolean;
  badge?: string;
};

// Placeholder prices: replace with your real plan pricing.
export const plans: Plan[] = [
  {
    id: "retailer",
    name: "Retailer",
    price: "₹499",
    period: "one-time",
    audience: "For shops and individual service points starting out.",
    features: [
      "Instant retailer ID activation",
      "PAN, Aadhaar & AEPS services",
      "Recharge, DTH & BBPS bill payments",
      "Domestic money transfer",
      "Wallet with real-time ledger",
      "Commission on every transaction",
      "Phone & WhatsApp support",
    ],
  },
  {
    id: "distributor",
    name: "Distributor",
    price: "₹2,999",
    period: "one-time",
    audience: "For partners building their own retailer network.",
    highlighted: true,
    badge: "Most popular",
    features: [
      "Everything in Retailer",
      "Create & manage retailer IDs",
      "Earn override commission on your network",
      "Fund transfer to your retailers",
      "Network-wide reports & statements",
      "Marketing kit for onboarding",
      "Priority support",
    ],
  },
  {
    id: "superDistributor",
    name: "Super Distributor",
    price: "₹9,999",
    period: "one-time",
    audience: "For regional leaders scaling across districts.",
    features: [
      "Everything in Distributor",
      "Create distributors & retailers",
      "Highest commission slabs",
      "Multi-level hierarchy dashboard",
      "Bulk fund & coupon management",
      "Dedicated relationship manager",
      "Early access to new services",
    ],
  },
];

// Placeholder figures: replace with your real numbers.
export const stats = [
  { value: 5000, suffix: "+", label: "Active retailers" },
  { value: 250, suffix: "K+", label: "Transactions processed" },
  { value: 99.9, suffix: "%", label: "Platform uptime", decimals: 1 },
  { value: 30, suffix: "+", label: "Digital services" },
];

// Sample testimonials: replace with real customer feedback before going live.
export const testimonials = [
  {
    quote:
      "Activation took minutes and the wallet ledger makes daily reconciliation simple. My customers now get PAN and bill payments in one visit.",
    name: "Retail partner",
    role: "Retailer · Tamil Nadu",
  },
  {
    quote:
      "Onboarding retailers under my ID is straightforward, and I can see the whole network's performance on one screen.",
    name: "Network partner",
    role: "Distributor · Tamil Nadu",
  },
  {
    quote:
      "The multi-level dashboard and quick support help us scale across districts without extra staff.",
    name: "Regional partner",
    role: "Super Distributor · Tamil Nadu",
  },
];

export const faqs = [
  {
    q: "How quickly is my account activated?",
    a: "Most accounts are activated the same day once your KYC documents are verified. You receive your login details by SMS and email.",
  },
  {
    q: "What documents do I need to register?",
    a: "A PAN card, Aadhaar card, a passport-size photo, shop details and an active mobile number and email address.",
  },
  {
    q: "What happens if a transaction fails?",
    a: "Failed transactions are automatically reversed to your wallet. If a reversal is delayed, our support team resolves it with the operator.",
  },
  {
    q: "Can distributors create their own retailers?",
    a: "Yes. Distributors can create retailer IDs, and Super Distributors can create both distributors and retailers from their dashboard.",
  },
  {
    q: "How do I add money to my wallet?",
    a: "Top up through UPI, bank transfer or your upline partner. Wallet balance updates in real time once the payment is confirmed.",
  },
  {
    q: "Can I upgrade my plan later?",
    a: "Yes. You can upgrade from Retailer to Distributor or Super Distributor at any time by paying the difference.",
  },
];

export const navLinks = [
  { href: "#services", label: "Services" },
  { href: "#features", label: "Platform" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#plans", label: "Plans" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
];
