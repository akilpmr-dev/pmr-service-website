import { ArrowRight } from "lucide-react";
import Reveal from "./Reveal";

export default function CtaBanner() {
  return (
    <section className="py-12">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="gradient-border relative overflow-hidden rounded-3xl px-8 py-14 text-center sm:px-16">
            <div className="animate-glow-drift glow-layer pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-blue-600/30 blur-3xl" />
            <div className="animate-glow-drift glow-layer pointer-events-none absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-purple-600/30 blur-3xl [animation-delay:-9s]" />
            <h2 className="relative font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Ready to become a <span className="text-gradient">PMR SERVICE partner?</span>
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl text-slate-400">
              Choose your partner type, pay the registration amount by UPI and submit your registration online.
            </p>
            <div className="relative mt-8 flex flex-col justify-center gap-4 sm:flex-row">
              <a href="#register" className="btn bg-brand-gradient group inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 font-semibold text-white shadow-xl shadow-indigo-600/30 hover:brightness-110">
                Start registration
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
              <a href="#plans" className="btn inline-flex items-center justify-center rounded-full border border-white/15 px-7 py-3.5 font-semibold text-white hover:bg-white/5">
                Compare plans
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
