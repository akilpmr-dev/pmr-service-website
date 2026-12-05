import { BarChart3, CheckCircle2, Clock, Gift, Lock, MonitorSmartphone, Network, Users, Wallet } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const features = [
  { icon: Wallet, title: "Smart wallet", desc: "Top up instantly and track every credit and debit in a live ledger." },
  { icon: BarChart3, title: "Detailed reports", desc: "Daily, monthly and service-wise reports you can download anytime." },
  { icon: Network, title: "Partner hierarchy", desc: "Manage retailers and distributors under you with clear commission flows." },
  { icon: Lock, title: "Secure by design", desc: "OTP login, encrypted data and role-based access for every user." },
  { icon: Gift, title: "Coupons & offers", desc: "Buy service coupons in bulk and unlock seasonal partner offers." },
  { icon: Clock, title: "Fast processing", desc: "Automated workflows keep turnaround time short and predictable." },
  { icon: Users, title: "Human support", desc: "Real people on phone and WhatsApp who speak your language." },
  { icon: MonitorSmartphone, title: "Works everywhere", desc: "Use the portal on desktop, tablet or mobile without installing anything." },
];

const points = [
  "Automated application workflows",
  "Real-time wallet and commission tracking",
  "Multi-level partner network",
  "Dedicated onboarding assistance",
];

export default function Features() {
  return (
    <section id="features" className="relative py-24 sm:py-32">
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />
      <div className="mx-auto max-w-7xl px-6">
        {/* About / business hub */}
        <div className="mb-28 grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-300">Why PMR SERVICE</span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              A complete business hub for <span className="text-gradient">digital entrepreneurs</span>
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-slate-400">
              PMR SERVICE gives local shops and entrepreneurs the tools to serve customers professionally. From your first transaction to managing a network of hundreds of retailers, the platform grows with you.
            </p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {points.map((p) => (
                <li key={p} className="flex items-start gap-3 text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-indigo-400" />
                  {p}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap gap-4">
              <a href="#plans" className="bg-brand-gradient rounded-full px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:brightness-110">
                View plans
              </a>
              <a href="#contact" className="rounded-full border border-white/15 px-6 py-3 font-semibold text-white transition hover:bg-white/5">
                Talk to us
              </a>
            </div>
          </Reveal>
          <Reveal delay={150} className="relative">
            <div className="absolute inset-0 -z-10 rounded-[2rem] bg-brand-gradient opacity-20 blur-3xl" />
            <div className="gradient-border rounded-[2rem] p-8">
              <p className="text-sm font-semibold text-slate-400">Your network at a glance</p>
              <div className="mt-6 space-y-5">
                {[
                  ["Super Distributor", "Regional leader", 100],
                  ["Distributors", "24 active", 72],
                  ["Retailers", "318 active", 88],
                ].map(([t, s, w]) => (
                  <div key={t as string}>
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-white">{t}</span>
                      <span className="text-slate-500">{s}</span>
                    </div>
                    <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/5">
                      <div className="bg-brand-gradient h-full rounded-full" style={{ width: `${w}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white/5 p-5">
                  <p className="text-xs text-slate-500">Network earnings</p>
                  <p className="mt-1 font-display text-2xl font-bold text-white">₹1.86L</p>
                  <p className="text-xs text-emerald-400">▲ 18% this month</p>
                </div>
                <div className="rounded-2xl bg-white/5 p-5">
                  <p className="text-xs text-slate-500">Success rate</p>
                  <p className="mt-1 font-display text-2xl font-bold text-white">99.2%</p>
                  <p className="text-xs text-emerald-400">▲ Stable</p>
                </div>
              </div>
              <p className="mt-4 text-center text-[11px] text-slate-600">Illustrative dashboard preview</p>
            </div>
          </Reveal>
        </div>

        <SectionHeading
          eyebrow="Platform"
          title="Built for speed,"
          highlight="designed for trust"
          subtitle="Powerful tools that make running a digital service business simple."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <Reveal key={title} delay={(i % 4) * 80}>
              <div className="h-full rounded-2xl border border-white/8 bg-gradient-to-b from-white/[0.05] to-transparent p-6 transition duration-300 hover:border-purple-400/40">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-500/15 text-indigo-300">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
