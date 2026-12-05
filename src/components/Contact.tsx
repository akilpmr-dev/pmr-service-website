import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { site } from "@/config/site";

export default function Contact() {
  const c = site.contact;
  const items = [
    { icon: Phone, label: "Call us", value: c.phone, href: `tel:${c.phone.replace(/\s/g, "")}` },
    { icon: MessageCircle, label: "WhatsApp", value: c.whatsapp, href: `https://wa.me/${c.whatsapp.replace(/\D/g, "")}` },
    { icon: Mail, label: "Email", value: c.email, href: `mailto:${c.email}` },
    { icon: MapPin, label: "Office", value: c.address },
    { icon: Clock, label: "Working hours", value: c.hours },
  ];
  return (
    <section id="contact" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading eyebrow="Contact" title="We're here to" highlight="help you grow" subtitle="Reach out for onboarding help, plan guidance or support with an existing account." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {items.map(({ icon: Icon, label, value, href }, i) => {
            const inner = (
              <>
                <span className="bg-brand-gradient grid h-12 w-12 place-items-center rounded-xl text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-slate-500">{label}</p>
                <p className="mt-1.5 break-words text-sm font-medium text-white">{value}</p>
              </>
            );
            const cls = "block h-full rounded-2xl border border-white/8 bg-white/[0.03] p-6 transition hover:border-indigo-400/40";
            return (
              <Reveal key={label} delay={i * 80}>
                {href ? <a href={href} className={cls}>{inner}</a> : <div className={cls}>{inner}</div>}
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
