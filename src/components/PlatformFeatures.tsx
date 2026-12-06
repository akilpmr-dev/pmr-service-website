import { ArchiveRestore, Database, Download, KeyRound, Monitor, Network, Palette, Users, Wallet } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { platformFeatures, product } from "@/config/product";

const ICONS: Record<string, typeof Monitor> = {
  "main-client-pc": Monitor,
  lan: Network,
  licence: KeyRound,
  ecosystem: Users,
  "customer-database": Database,
  wallet: Wallet,
  backup: ArchiveRestore,
  updates: Download,
  branding: Palette,
};

export default function PlatformFeatures() {
  return (
    <section id="platform-features" className="relative py-24 sm:py-32">
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Platform features"
          title={`${product.name}`}
          highlight="platform features"
          subtitle="Features of the PMR SERVICES platform, separate from the individual software tools."
        />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Platform features">
          {platformFeatures.map((f, i) => {
            const Icon = ICONS[f.id] ?? Monitor;
            return (
              <Reveal as="li" key={f.id} delay={(i % 3) * 80}>
                <div className="h-full rounded-2xl border border-white/8 bg-gradient-to-b from-white/[0.05] to-transparent p-6 transition duration-300 hover:border-purple-400/40">
                  <div className="flex items-center gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-indigo-500/15 text-indigo-300">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <h3 className="font-semibold text-white">{f.title}</h3>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-400">{f.description}</p>
                  {f.items && (
                    <ul className="mt-4 space-y-1.5 pl-[3.75rem] text-sm text-slate-400">
                      {f.items.map((item) => (
                        <li key={item} className="list-disc">{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </Reveal>
            );
          })}
        </ul>
        <p className="mt-10 text-center text-sm text-slate-500">
          Feature availability may depend on your licence.
        </p>
      </div>
    </section>
  );
}
