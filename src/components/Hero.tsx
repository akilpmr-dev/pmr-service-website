import { ArrowRight, BadgeCheck, ClipboardCheck, IdCard, IndianRupee, Monitor, Search, Users } from "lucide-react";
import { product } from "@/config/product";
import Reveal from "./Reveal";

const badges = [
  { icon: Users, label: "Three partner levels" },
  { icon: IndianRupee, label: "Live registration fees" },
  { icon: BadgeCheck, label: "Payment checked before approval" },
  { icon: Search, label: "Track status with your reference" },
];

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-32 pb-20 sm:pt-40 lg:pb-28">
      {/* Background */}
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="animate-pulse-glow pointer-events-none absolute -left-40 top-10 h-[32rem] w-[32rem] rounded-full bg-blue-600/30 blur-[120px]" />
      <div className="animate-pulse-glow pointer-events-none absolute -right-40 top-40 h-[30rem] w-[30rem] rounded-full bg-purple-600/30 blur-[120px] [animation-delay:2s]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-slate-300 backdrop-blur">
              <Monitor className="h-3.5 w-3.5 text-purple-300" aria-hidden />
              {product.type} · Version {product.version}
            </span>
          </Reveal>
          <Reveal delay={100}>
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Grow your business with <span className="text-gradient">PMR SERVICE</span> eSevai software
            </h1>
          </Reveal>
          <Reveal delay={200}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-400">
              {product.name} is Windows desktop software for eSevai centres, with PDF, photo, signature, receipt, ID card and document tools. Join as a Retailer, Distributor or Super Distributor: pay the registration amount by UPI, submit your details and track your registration online.
            </p>
          </Reveal>
          <Reveal delay={300} className="mt-9 flex flex-col gap-4 sm:flex-row">
            <a
              href="#plans"
              className="bg-brand-gradient group inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 font-semibold text-white shadow-xl shadow-indigo-600/30 transition hover:shadow-indigo-500/50 hover:brightness-110"
            >
              Get started
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="#tools"
              className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-7 py-3.5 font-semibold text-white backdrop-blur transition hover:border-white/30 hover:bg-white/10"
            >
              View software tools
            </a>
          </Reveal>
          <Reveal delay={400} className="mt-10 grid max-w-xl grid-cols-2 gap-3">
            {badges.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2.5 text-sm text-slate-300">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-indigo-500/15 text-indigo-300">
                  <Icon className="h-4 w-4" />
                </span>
                {label}
              </div>
            ))}
          </Reveal>
        </div>

        {/* Example registration card (illustration of the documented flow, §5 and §9) */}
        <Reveal delay={250} className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="animate-float gradient-border relative rounded-3xl p-6 shadow-2xl shadow-indigo-900/40">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest text-slate-500">Registration reference</p>
                <p className="mt-1 font-mono text-2xl font-bold text-white">PIR-000001</p>
              </div>
              <span className="bg-brand-gradient grid h-12 w-12 place-items-center rounded-2xl text-white">
                <ClipboardCheck className="h-6 w-6" />
              </span>
            </div>
            <ol className="mt-6 space-y-3">
              {[
                ["Partner type chosen", "Retailer, Distributor or Super Distributor"],
                ["Fee paid by UPI", "UTR and screenshot submitted"],
                ["Payment verified", "Checked by PMR SERVICES"],
                ["Completed", "Partner ID issued"],
              ].map(([t, s]) => (
                <li key={t} className="flex items-center gap-3 rounded-xl bg-white/[0.03] px-4 py-3">
                  <BadgeCheck className="h-5 w-5 shrink-0 text-emerald-400" />
                  <div>
                    <p className="text-sm font-medium text-white">{t}</p>
                    <p className="text-xs text-slate-500">{s}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-5 text-center text-[11px] text-slate-600">Example only</p>
          </div>
          <div className="animate-float-slow glass absolute -right-4 -top-6 hidden rounded-2xl px-4 py-3 [animation-delay:1.5s] sm:block">
            <p className="text-xs text-slate-400">Partner ID</p>
            <p className="flex items-center gap-1.5 text-sm font-semibold text-white">
              <IdCard className="h-4 w-4 text-indigo-300" /> PMRC-00012
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
