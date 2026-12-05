import { Quote, Star } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { testimonials } from "@/config/site";

export default function Testimonials() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading eyebrow="Partner stories" title="Trusted by partners" highlight="at every level" />
        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.role} delay={i * 120}>
              <figure className="relative h-full rounded-3xl border border-white/8 bg-white/[0.03] p-8">
                <Quote className="absolute right-6 top-6 h-10 w-10 text-indigo-500/20" />
                <div className="flex gap-1 text-amber-400">
                  {Array.from({ length: 5 }).map((_, k) => (
                    <Star key={k} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-5 leading-relaxed text-slate-300">“{t.quote}”</blockquote>
                <figcaption className="mt-7 flex items-center gap-3">
                  <span className="bg-brand-gradient grid h-11 w-11 place-items-center rounded-full font-display font-bold text-white">
                    {t.name.charAt(0)}
                  </span>
                  <span>
                    <span className="block font-semibold text-white">{t.name}</span>
                    <span className="text-sm text-slate-500">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
