import { ArrowRight, BadgeCheck, Headphones, ShieldCheck, Sparkles, TrendingUp, Wallet, Zap } from "lucide-react";
import Reveal from "./Reveal";

const badges = [
  { icon: Zap, label: "Same-day activation" },
  { icon: ShieldCheck, label: "Bank-grade security" },
  { icon: Headphones, label: "Tamil & English support" },
  { icon: TrendingUp, label: "Earn on every transaction" },
];

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-36 pb-20 sm:pt-44 lg:pb-28">
      {/* Background */}
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="animate-pulse-glow pointer-events-none absolute -left-40 top-10 h-[32rem] w-[32rem] rounded-full bg-blue-600/30 blur-[120px]" />
      <div className="animate-pulse-glow pointer-events-none absolute -right-40 top-40 h-[30rem] w-[30rem] rounded-full bg-purple-600/30 blur-[120px] [animation-delay:2s]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-slate-300 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-purple-300" />
              One portal for every digital service your customers need
            </span>
          </Reveal>
          <Reveal delay={100}>
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Grow your business with <span className="text-gradient">PMR SERVICE</span>
            </h1>
          </Reveal>
          <Reveal delay={200}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-400">
              Offer PAN, Aadhaar, AEPS, money transfer, recharge and bill payments from a single secure dashboard. Join as a Retailer, Distributor or Super Distributor and start earning from day one.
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
              href="#services"
              className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-7 py-3.5 font-semibold text-white backdrop-blur transition hover:border-white/30 hover:bg-white/10"
            >
              Explore services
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

        {/* Dashboard mockup */}
        <Reveal delay={250} className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="animate-float gradient-border relative rounded-3xl p-6 shadow-2xl shadow-indigo-900/40">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest text-slate-500">Wallet balance</p>
                <p className="mt-1 font-display text-3xl font-bold text-white">₹48,250.00</p>
              </div>
              <span className="bg-brand-gradient grid h-12 w-12 place-items-center rounded-2xl text-white">
                <Wallet className="h-6 w-6" />
              </span>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                ["Today", "₹12.4K"],
                ["Commission", "₹1,180"],
                ["Txns", "86"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-white/5 p-3">
                  <p className="text-[11px] text-slate-500">{k}</p>
                  <p className="mt-0.5 font-semibold text-white">{v}</p>
                </div>
              ))}
            </div>
            {/* Mini chart */}
            <div className="mt-6 flex h-28 items-end gap-2">
              {[40, 62, 48, 75, 58, 88, 70, 95, 80, 100].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t-md bg-gradient-to-t from-blue-600/60 to-purple-500/90"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
            <div className="mt-6 space-y-3">
              {[
                ["PAN application", "Submitted", "+₹35"],
                ["AEPS withdrawal", "Success", "+₹12"],
                ["Electricity bill", "Success", "+₹4"],
              ].map(([t, s, c]) => (
                <div key={t} className="flex items-center justify-between rounded-xl bg-white/[0.03] px-4 py-3">
                  <div className="flex items-center gap-3">
                    <BadgeCheck className="h-5 w-5 text-emerald-400" />
                    <div>
                      <p className="text-sm font-medium text-white">{t}</p>
                      <p className="text-xs text-slate-500">{s}</p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-emerald-400">{c}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="animate-float-slow glass absolute -left-6 -bottom-12 hidden rounded-2xl px-4 py-3 sm:block">
            <p className="text-xs text-slate-400">Account status</p>
            <p className="flex items-center gap-1.5 text-sm font-semibold text-white">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Activated
            </p>
          </div>
          <div className="animate-float-slow glass absolute -right-4 -top-6 hidden rounded-2xl px-4 py-3 [animation-delay:1.5s] sm:block">
            <p className="text-xs text-slate-400">Secure login</p>
            <p className="flex items-center gap-1.5 text-sm font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-indigo-300" /> OTP verified
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
