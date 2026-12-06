import { Combine, FileSignature, FilePenLine, FileText, IdCard, Image as ImageIcon, ListChecks, PenTool, Receipt, Wrench } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { product, softwareTools } from "@/config/product";

const ICONS: Record<string, typeof FileText> = {
  "pdf-tools": FileText,
  "photo-resizer": ImageIcon,
  "signature-maker": PenTool,
  "receipt-advertisement-maker": Receipt,
  "self-declaration": FileSignature,
  "document-ready": FilePenLine,
  "id-card-front-back": IdCard,
  "pan-card-merge": Combine,
  "application-status-tracker": ListChecks,
  "esevai-special-tools": Wrench,
};

export default function SoftwareTools() {
  return (
    <section id="tools" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Software tools"
          title={`${product.name}`}
          highlight="software tools"
          subtitle={`${product.type} · Version ${product.version}`}
        />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Software tool categories">
          {softwareTools.map((tool, i) => {
            const Icon = ICONS[tool.id] ?? Wrench;
            return (
              <Reveal as="li" key={tool.id} delay={(i % 3) * 100}>
                <div className="h-full rounded-2xl border border-white/8 bg-white/[0.03] p-7 transition duration-300 hover:border-indigo-400/40 hover:bg-white/[0.05]">
                  <div className="flex items-center gap-4">
                    <span className="bg-brand-gradient grid h-12 w-12 shrink-0 place-items-center rounded-xl text-white shadow-lg shadow-indigo-600/25">
                      <Icon className="h-6 w-6" aria-hidden />
                    </span>
                    <h3 className="font-display text-lg font-semibold text-white">{tool.title}</h3>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-400">{tool.description}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {tool.items.map((item) => (
                      <li key={item} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-300">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
