import { BadgeCheck, ClipboardList, IdCard, Wallet } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const steps = [
  { icon: ClipboardList, title: "Choose a plan", desc: "Pick Retailer, Distributor or Super Distributor based on your goals." },
  { icon: Wallet, title: "Pay & submit", desc: "Pay the registration amount for your partner type by UPI, then submit your details, UTR and payment screenshot." },
  { icon: BadgeCheck, title: "Verification", desc: "PMR SERVICES checks your payment and approves your registration." },
  { icon: IdCard, title: "Get your Partner ID", desc: "Track your status with your reference number. Login details are shared on WhatsApp." },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading eyebrow="How it works" title="Start in" highlight="four simple steps" subtitle="Register online and track your Partner ID with your reference number." />
        <div className="relative grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="pointer-events-none absolute left-[12%] right-[12%] top-10 hidden h-px bg-gradient-to-r from-blue-500/0 via-indigo-500/50 to-purple-500/0 lg:block" />
          {steps.map(({ icon: Icon, title, desc }, i) => (
            <Reveal key={title} delay={i * 120} className="relative text-center">
              <div className="relative mx-auto grid h-20 w-20 place-items-center rounded-2xl border border-white/10 bg-ink">
                <div className="bg-brand-gradient absolute inset-1 rounded-xl opacity-90" />
                <Icon className="relative h-8 w-8 text-white" />
                <span className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full border border-white/20 bg-ink font-display text-xs font-bold text-white">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-6 font-display text-lg font-semibold text-white">{title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-400">{desc}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
