import { ArrowUpRight, Banknote, CreditCard, Fingerprint, FileText, Landmark, Plane, Receipt, Shield, Smartphone } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const services = [
  { icon: CreditCard, title: "PAN Card Services", desc: "New PAN, corrections and instant e-PAN applications with live status tracking." },
  { icon: Fingerprint, title: "Aadhaar Services", desc: "Aadhaar-linked services and biometric-enabled verification for your customers." },
  { icon: Landmark, title: "AEPS & Micro ATM", desc: "Cash withdrawal, balance enquiry and mini statements using Aadhaar authentication." },
  { icon: Banknote, title: "Money Transfer", desc: "Fast domestic money transfers to any bank account with instant confirmation." },
  { icon: Smartphone, title: "Recharge & DTH", desc: "Prepaid mobile, postpaid and DTH recharges across all major operators." },
  { icon: Receipt, title: "BBPS Bill Payments", desc: "Electricity, water, gas, broadband and FASTag payments through BBPS." },
  { icon: FileText, title: "GST & ITR Filing", desc: "Help small businesses and individuals file GST returns and income tax." },
  { icon: Shield, title: "Insurance", desc: "Offer vehicle, health and life insurance and earn commission on every policy." },
  { icon: Plane, title: "Travel Booking", desc: "Bus, train and flight ticket bookings at competitive rates for walk-in customers." },
];

export default function Services() {
  return (
    <section id="services" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Our services"
          title="Everything your customers need,"
          highlight="under one roof"
          subtitle="Turn your shop into a complete digital service centre. Add new revenue streams without new infrastructure."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map(({ icon: Icon, title, desc }, i) => (
            <Reveal key={title} delay={(i % 3) * 100}>
              <div className="group relative h-full overflow-hidden rounded-2xl border border-white/8 bg-white/[0.03] p-7 transition duration-300 hover:-translate-y-1 hover:border-indigo-400/40 hover:bg-white/[0.05]">
                <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-indigo-500/0 blur-3xl transition duration-500 group-hover:bg-indigo-500/25" />
                <div className="flex items-start justify-between">
                  <span className="bg-brand-gradient grid h-12 w-12 place-items-center rounded-xl text-white shadow-lg shadow-indigo-600/25">
                    <Icon className="h-6 w-6" />
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-slate-600 transition group-hover:text-indigo-300" />
                </div>
                <h3 className="mt-6 font-display text-lg font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
