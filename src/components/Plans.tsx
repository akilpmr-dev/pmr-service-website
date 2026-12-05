import { ArrowRight, Check, Crown, Store, Network } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { plans, registrationUrls, type PlanId } from "@/config/site";

const icons: Record<PlanId, typeof Store> = {
  retailer: Store,
  distributor: Network,
  superDistributor: Crown,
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
          subtitle="Simple one-time pricing. Upgrade anytime as your business grows."
        />
        <div className="grid items-stretch gap-6 lg:grid-cols-3">
          {plans.map((plan, i) => {
            const Icon = icons[plan.id];
            const hi = plan.highlighted;
            return (
              <Reveal key={plan.id} delay={i * 120} className="h-full">
                <div
                  className={`relative flex h-full flex-col rounded-3xl p-8 transition duration-300 hover:-translate-y-1.5 ${
                    hi
                      ? "gradient-border shadow-2xl shadow-indigo-700/40 lg:-mt-4 lg:pb-12"
                      : "border border-white/10 bg-white/[0.03] hover:border-white/20"
                  }`}
                >
                  {plan.badge && (
                    <span className="bg-brand-gradient absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full px-4 py-1 text-xs font-semibold uppercase tracking-wider text-white shadow-lg">
                      {plan.badge}
                    </span>
                  )}
                  <div className="flex items-center gap-3">
                    <span className={`grid h-12 w-12 place-items-center rounded-xl ${hi ? "bg-brand-gradient text-white" : "bg-indigo-500/15 text-indigo-300"}`}>
                      <Icon className="h-6 w-6" />
                    </span>
                    <h3 className="font-display text-xl font-bold text-white">{plan.name}</h3>
                  </div>
                  <p className="mt-4 text-sm text-slate-400">{plan.audience}</p>
                  <div className="mt-6 flex items-baseline gap-2">
                    <span className="font-display text-5xl font-extrabold tracking-tight text-white">{plan.price}</span>
                    <span className="text-sm text-slate-500">{plan.period}</span>
                  </div>
                  <ul className="mt-8 flex-1 space-y-3.5">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-3 text-sm text-slate-300">
                        <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${hi ? "bg-brand-gradient" : "bg-indigo-500/20"}`}>
                          <Check className="h-3 w-3 text-white" strokeWidth={3} />
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={registrationUrls[plan.id]}
                    className={`group mt-10 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 font-semibold transition ${
                      hi
                        ? "bg-brand-gradient text-white shadow-lg shadow-indigo-600/40 hover:brightness-110"
                        : "border border-white/15 bg-white/5 text-white hover:border-indigo-400/50 hover:bg-indigo-500/10"
                    }`}
                  >
                    Register as {plan.name}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </a>
                </div>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-10 text-center text-sm text-slate-500">
          Need help choosing? <a href="#contact" className="font-medium text-indigo-300 hover:text-indigo-200">Talk to our team</a>.
        </p>
      </div>
    </section>
  );
}
