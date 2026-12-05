import { BadgeCheck, CheckCircle2, Lock, Network, Search } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

// Only what docs/WEBSITE_INTEGRATION.md documents (§5, §7, §9, §12).
const features = [
  { icon: Network, title: "Partner hierarchy", desc: "Retailers, Distributors and Super Distributors, each placed in the network by PMR SERVICES." },
  { icon: BadgeCheck, title: "Checked payments", desc: "Every registration payment is checked by PMR SERVICES before it is approved." },
  { icon: Search, title: "Online status check", desc: "Follow your registration with your reference number and mobile number." },
  { icon: Lock, title: "Private by design", desc: "Payment screenshots are stored privately and are never shown publicly." },
];

const points = [
  "Three partner levels",
  "Partner ID issued after verification",
  "Online registration status check",
  "Login details shared on WhatsApp",
];

const levels = [
  { name: "Super Distributor", id: "SD-0001", where: "Directly under PMR" },
  { name: "Distributor", id: "DS-00001", where: "Under PMR or a Super Distributor" },
  { name: "Retailer", id: "PMRC-00001", where: "Under PMR, a Distributor or a Super Distributor" },
];

export default function Features() {
  return (
    <section id="features" className="relative py-24 sm:py-32">
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />
      <div className="mx-auto max-w-7xl px-6">
        {/* About / partner network */}
        <div className="mb-28 grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-300">Why PMR SERVICE</span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              A partner network with <span className="text-gradient">three partner levels</span>
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-slate-400">
              PMR SERVICE works with partners at three levels: Retailers, Distributors and Super Distributors. Each partner receives a
              Partner ID once their registration payment has been verified.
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
              <a href="#faq" className="rounded-full border border-white/15 px-6 py-3 font-semibold text-white transition hover:bg-white/5">
                Read the FAQ
              </a>
            </div>
          </Reveal>
          <Reveal delay={150} className="relative">
            <div className="absolute inset-0 -z-10 rounded-[2rem] bg-brand-gradient opacity-20 blur-3xl" />
            <div className="gradient-border rounded-[2rem] p-8">
              <p className="text-sm font-semibold text-slate-400">Partner levels and Partner ID formats</p>
              <ol className="mt-6 space-y-4">
                {levels.map((l, i) => (
                  <li key={l.name} className="rounded-2xl bg-white/5 p-5" style={{ marginLeft: `${i * 1.25}rem` }}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-semibold text-white">{l.name}</span>
                      <span className="font-mono text-sm text-indigo-300">{l.id}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">{l.where}</p>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>

        <SectionHeading
          eyebrow="Registration"
          title="Built for"
          highlight="clear, checked registrations"
          subtitle="How PMR SERVICE handles your Partner ID registration."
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
