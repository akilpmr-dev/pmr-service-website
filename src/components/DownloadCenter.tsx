import { Download, ExternalLink, LifeBuoy, MessageCircle, MonitorCheck, RefreshCw, ShieldCheck, Wrench } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import CopyChecksum from "./CopyChecksum";
import { installSupport, release, supportedOs } from "@/config/download";

/**
 * Download Center: official PMR SERVICES installer, checksum, requirements,
 * installation guide and update policy. Facts only from src/config/download.ts
 * (verified release) and the verified installer / updater behaviour.
 */

const details: [string, string][] = [
  ["Product", release.product],
  ["Latest version", release.version],
  ["Installer file", release.fileName],
  ["Size", `${release.sizeLabel} (${release.sizeBytes.toLocaleString("en-US")} bytes)`],
  ["Platform", release.platform],
  ["Hosted on", release.host],
  ["Update type", release.updateType],
  ["Update notifications", release.updateNotification],
];

const installSteps: { title: string; body: React.ReactNode }[] = [
  {
    title: "Download the official installer",
    body: (
      <>
        Click <strong className="text-slate-200">Download for Windows</strong> on this page, or open the official download link you
        received on WhatsApp. The file is <code className="break-all text-slate-200">{release.fileName}</code>.
      </>
    ),
  },
  {
    title: "Check the file name and SHA-256 checksum",
    body: (
      <>
        Make sure the file name matches exactly. To check the checksum, open PowerShell in your Downloads folder and run{" "}
        <code className="break-all text-slate-200">Get-FileHash .\{release.fileName} -Algorithm SHA256</code>. The result must
        match the SHA-256 shown above. If it does not, delete the file and do not run it.
      </>
    ),
  },
  {
    title: "Start the installation",
    body: (
      <>
        Double-click the installer. {release.codeSigned ? null : (
          <>
            The installer is not code-signed yet, so Windows SmartScreen may show &ldquo;Windows protected your PC&rdquo;. Only
            if the checksum matches, click <strong className="text-slate-200">More info</strong>, then{" "}
            <strong className="text-slate-200">Run anyway</strong>.
          </>
        )}
      </>
    ),
  },
  {
    title: "Follow the installer",
    body: "Keep the suggested installation folder or choose another one, then complete the installer. Installing over an earlier PMR SERVICES version upgrades it and keeps its data.",
  },
  {
    title: "Open PMR SERVICES",
    body: "Start PMR SERVICES from the PMR SERVICES shortcut on your desktop or in the Start menu.",
  },
  {
    title: "Get help if you need it",
    body: `For installation help, contact ${installSupport.label}: ${installSupport.display}.`,
  },
];

export default function DownloadCenter() {
  return (
    <section id="download" className="relative py-24 sm:py-32">
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Download Center"
          title={`Download ${release.product}`}
          highlight={release.version}
          subtitle="The official installer of the PMR SERVICES e-Sevai software for Windows. Download it, check its SHA-256 checksum and install it in a few steps."
        />

        <div className="grid gap-6 lg:grid-cols-5">
          {/* Release card */}
          <Reveal className="lg:col-span-3">
            <div className="gradient-border h-full rounded-3xl p-6 sm:p-8">
              <div className="flex items-center gap-4">
                <span className="bg-brand-gradient grid h-12 w-12 shrink-0 place-items-center rounded-xl text-white shadow-lg shadow-indigo-600/25">
                  <Download className="h-6 w-6" aria-hidden />
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold text-white">
                    {release.product} {release.version} for Windows
                  </h3>
                  <p className="text-sm text-slate-400">Latest published version</p>
                </div>
              </div>

              <dl className="mt-6 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                {details.map(([k, v]) => (
                  <div key={k} className="min-w-0">
                    <dt className="text-xs uppercase tracking-wider text-slate-500">{k}</dt>
                    <dd className="mt-0.5 break-words text-slate-200">{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <a
                  href={release.downloadUrl}
                  className="bg-brand-gradient inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 font-semibold text-white shadow-xl shadow-indigo-600/30 transition hover:brightness-110"
                >
                  <Download className="h-4 w-4" aria-hidden />
                  Download for Windows ({release.sizeLabel.replace("About ", "")})
                </a>
                <a
                  href={release.releasePageUrl}
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/10"
                >
                  View release on GitHub
                  <ExternalLink className="h-4 w-4" aria-hidden />
                </a>
              </div>

              <div className="mt-7 rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="flex items-center gap-2 text-sm font-semibold text-white">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden />
                    SHA-256 checksum
                  </p>
                  <CopyChecksum value={release.sha256} />
                </div>
                <code className="mt-3 block select-all break-all font-mono text-xs leading-relaxed text-slate-300 sm:text-sm">
                  {release.sha256}
                </code>
                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  Use this value to confirm that your downloaded installer is the official, unchanged file.
                </p>
              </div>
            </div>
          </Reveal>

          {/* Requirements + distribution */}
          <div className="grid gap-6 lg:col-span-2">
            <Reveal delay={100}>
              <div className="h-full rounded-3xl border border-white/8 bg-white/[0.03] p-6 sm:p-7">
                <h3 className="flex items-center gap-3 font-display text-lg font-semibold text-white">
                  <MonitorCheck className="h-5 w-5 text-indigo-300" aria-hidden />
                  System requirements
                </h3>
                <p className="mt-4 text-xs uppercase tracking-wider text-slate-500">Supported operating systems</p>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-200">
                  {supportedOs.map((os) => (
                    <li key={os} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" aria-hidden />
                      {os}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm leading-relaxed text-slate-400">
                  PMR SERVICES installs for the current Windows user, so administrator rights are not required.
                </p>
              </div>
            </Reveal>
            <Reveal delay={200}>
              <div className="h-full rounded-3xl border border-white/8 bg-white/[0.03] p-6 sm:p-7">
                <h3 className="flex items-center gap-3 font-display text-lg font-semibold text-white">
                  <MessageCircle className="h-5 w-5 text-indigo-300" aria-hidden />
                  How the software is shared
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-400">
                  <li>Customers download the installer directly from this official PMR SERVICE website.</li>
                  <li>WhatsApp is used only to share the official download link and the installation instructions.</li>
                  <li>
                    The installer file itself is not sent on WhatsApp. If you receive the .exe file directly, do not run it:
                    download it from this page instead.
                  </li>
                </ul>
              </div>
            </Reveal>
            <Reveal delay={300}>
              <div className="h-full rounded-3xl border border-emerald-400/20 bg-emerald-500/[0.04] p-6 sm:p-7">
                <h3 className="flex items-center gap-3 font-display text-lg font-semibold text-white">
                  <LifeBuoy className="h-5 w-5 text-emerald-300" aria-hidden />
                  Installation Help / WhatsApp Support
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-slate-400">
                  Need help installing {release.product} {release.version}? Message us on WhatsApp.
                </p>
                <p className="mt-3 text-sm text-slate-200">
                  {installSupport.label}: <span className="whitespace-nowrap font-semibold text-white">{installSupport.display}</span>
                </p>
                <a
                  href={installSupport.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-900/30 transition hover:bg-emerald-400 sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  Chat on WhatsApp
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Installation guide */}
          <Reveal>
            <div className="h-full rounded-3xl border border-white/8 bg-white/[0.03] p-6 sm:p-8">
              <h3 className="flex items-center gap-3 font-display text-lg font-semibold text-white">
                <Wrench className="h-5 w-5 text-indigo-300" aria-hidden />
                Installation guide
              </h3>
              <ol className="mt-5 space-y-5">
                {installSteps.map((s, i) => (
                  <li key={s.title} className="flex gap-4">
                    <span className="bg-brand-gradient grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold text-white" aria-hidden>
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-white">{s.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>

          {/* Updates */}
          <Reveal delay={100}>
            <div className="h-full rounded-3xl border border-white/8 bg-white/[0.03] p-6 sm:p-8">
              <h3 className="flex items-center gap-3 font-display text-lg font-semibold text-white">
                <RefreshCw className="h-5 w-5 text-indigo-300" aria-hidden />
                Software updates
              </h3>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-slate-400">
                <li>
                  <strong className="text-slate-200">Latest published version:</strong> {release.version}.
                </li>
                <li>
                  <strong className="text-slate-200">Updates are optional.</strong> When a newer version is published, PMR SERVICES
                  shows a notification. Nothing is installed until you choose to.
                </li>
                <li>
                  Choose <strong className="text-slate-200">Update Now</strong> to install it, or{" "}
                  <strong className="text-slate-200">Remind Me Later</strong> to hide the notification for 24 hours.
                </li>
                <li>
                  With <strong className="text-slate-200">Update Now</strong>, PMR SERVICES downloads the new installer, checks it
                  against its published SHA-256 checksum, makes a safety copy of your data, closes safely and starts the normal
                  installer.
                </li>
                <li>
                  You can also install a new version yourself: download it from this page and run the installer over your
                  current version.
                </li>
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
