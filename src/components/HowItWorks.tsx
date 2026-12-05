import { ClipboardList, LayoutDashboard, Rocket, UserPlus } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const steps = [
  { icon: ClipboardList, title: "Choose a plan", desc: "Pick Retailer, Distributor or Super Distributor based on your goals." },
  { icon: UserPlus, title: "Register & complete KYC", desc: "Fill in your details and upload documents. It takes about 5 minutes." },
  { icon: LayoutDashboard, title: "Get your login", desc: "Once verified, your account is activated and credentials are sent to you." },
  { icon: Rocket, title: "Start earning", desc: "Load your wallet, serve customers and earn commission on every service." },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading eyebrow="How it works" title="Start in" highlight="four simple steps" subtitle="From sign-up to your first commission, usually within a day." />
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
