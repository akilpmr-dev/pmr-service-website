import { Download } from "lucide-react";
import Reveal from "./Reveal";
import { release } from "@/config/download";

/**
 * Download section: a single button that downloads the verified Windows
 * installer. The URL comes unchanged from src/config/download.ts.
 */
export default function DownloadCenter() {
  return (
    <section id="download" className="relative py-24 sm:py-32">
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />
      <div className="mx-auto flex max-w-7xl justify-center px-6">
        <Reveal className="w-full sm:w-auto">
          <a
            href={release.downloadUrl}
            className="bg-brand-gradient inline-flex w-full items-center justify-center gap-2 rounded-full px-7 text-center py-3.5 font-semibold text-white shadow-xl shadow-indigo-600/30 transition hover:brightness-110 sm:w-auto"
          >
            <Download className="h-4 w-4" aria-hidden />
            Download PMR SERVICES for Windows
          </a>
        </Reveal>
      </div>
    </section>
  );
}
