import { BadgeCheck, Check, Crown, MessageCircle, MonitorSmartphone, Network, Store } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { partnerPlans, rupees } from "@/config/partner-plans";
import { waLink, whatsapp } from "@/config/contact";
import RegisterButton from "./registration/RegisterButton";
import type { PartnerType } from "@/lib/partner-api";

const icons: Record<PartnerType, typeof Store> = {
  retailer: Store,
  distributor: Network,
  super_distributor: Crown,
};

export default function Plans() {
  return (
    <section id="plans" className="relative py-24 sm:py-32">
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-[36rem] w-[56rem] -translate-x-1/2 rounded-full bg-indigo-600/15 blur-[140px]" />
      <div className="relative mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Registration plans"
          title="Choose the plan that"
          highlight="fits your ambition"
          subtitle="Rates are per Retailer licence for 30 days. One-time Partner ID fees are separate, and Extra PC charges are shown separately."
        />
        <div className="grid items-stretch gap-6 lg:grid-cols-3">
          {partnerPlans.map((plan, i) => {
            const Icon = icons[plan.id];
            const hi = plan.highlighted;
            const support = waLink(whatsapp.support, `Hello PMR SERVICE, I have a question about the ${plan.name} plan.`);
            return (
              <Reveal key={plan.id} delay={i * 120} className="h-full">
                <div
                  data-plan={plan.id}
                  className={`relative flex h-full flex-col rounded-3xl p-6 transition duration-300 hover:-translate-y-1.5 sm:p-8 ${
                    hi
                      ? "gradient-border shadow-2xl shadow-indigo-700/40 lg:-mt-4 lg:pb-12"
                      : "border border-white/10 bg-white/[0.03] hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${hi ? "bg-brand-gradient text-white" : "bg-indigo-500/15 text-indigo-300"}`}>
                      <Icon className="h-6 w-6" aria-hidden />
                    </span>
                    <h3 className="font-display text-xl font-bold text-white">{plan.name}</h3>
                  </div>

                  {/* A. Price per Retailer licence for 30 days: the main price */}
                  <div className="mt-6">
                    <p className="font-display text-5xl font-extrabold tracking-tight text-white">{rupees(plan.monthlyLicence)}</p>
                    <p data-k="plan-rate-unit" className="mt-2 text-lg font-semibold text-slate-300">
                      per Retailer Licence / <span className="whitespace-nowrap">30 Days</span>
                    </p>
                  </div>

                  <div className="mt-6 flex-1 space-y-4">
                    {plan.highlights.length > 0 && (
                      <ul className="space-y-2.5">
                        {plan.highlights.map((h) => (
                          <li
                            key={h}
                            className="flex items-center gap-3 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-bold tracking-wide text-emerald-100 sm:text-sm"
                          >
                            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500">
                              <Check className="h-3 w-3 text-white" strokeWidth={3} aria-hidden />
                            </span>
                            {h}
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* B. One-time Partner ID fee: separate from the per-licence rate */}
                    {plan.partnerIdFee !== null && (
                      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-sm text-slate-300">
                        <BadgeCheck className="h-5 w-5 shrink-0 text-indigo-300" aria-hidden />
                        <span>
                          One-time Partner ID Fee: <strong className="whitespace-nowrap font-semibold text-white">{rupees(plan.partnerIdFee)}</strong>
                        </span>
                      </div>
                    )}

                    {/* C. Extra PC charges */}
                    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-sm text-slate-300">
                      <MonitorSmartphone className="h-5 w-5 shrink-0 text-indigo-300" aria-hidden />
                      <span>
                        <strong className="font-semibold text-white">{rupees(plan.extraPc)}</strong> per Extra PC –{" "}
                        <span className="whitespace-nowrap">Valid until current licence expiry</span>
                      </span>
                    </div>

                    {/* D. WhatsApp support */}
                    {support && (
                      <a
                        href={support}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 rounded-xl border border-emerald-400/20 px-3.5 py-3 text-sm font-bold tracking-wide text-emerald-300 transition hover:border-emerald-400/50 hover:bg-emerald-500/10"
                      >
                        <MessageCircle className="h-5 w-5 shrink-0" aria-hidden />
                        WHATSAPP SUPPORT
                        <span className="sr-only"> (opens WhatsApp in a new tab)</span>
                      </a>
                    )}
                  </div>

                  <RegisterButton
                    type={plan.id}
                    label={`Register as ${plan.name}`}
                    className={`group mt-8 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-center font-semibold transition ${
                      hi
                        ? "bg-brand-gradient text-white shadow-lg shadow-indigo-600/40 hover:brightness-110"
                        : "border border-white/15 bg-white/5 text-white hover:border-indigo-400/50 hover:bg-indigo-500/10"
                    }`}
                  />
                </div>
              </Reveal>
            );
          })}
        </div>
        <p data-k="extra-pc-note" className="mx-auto mt-10 max-w-3xl text-center text-sm text-slate-400">
          Each Extra PC is charged at its full fixed price and is valid until the current licence expiry; adding an Extra PC
          does not change the licence expiry. Up to 4 Extra PCs per licence. Extra PCs are not available for Lifetime licences.
        </p>
        <p className="mt-4 text-center text-sm text-slate-500">
          Have a question? <a href="#faq" className="font-medium text-indigo-300 hover:text-indigo-200">Read the FAQ</a>.
        </p>
      </div>
    </section>
  );
}
