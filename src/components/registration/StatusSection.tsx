"use client";

/**
 * Registration status check (docs/WEBSITE_INTEGRATION.md §9).
 * Shows only what the API returns: status, rejection reason and, once
 * completed, the Partner ID. Passwords are never requested or displayed.
 */
import { useRef, useState, type FormEvent } from "react";
import { AlertTriangle, BadgeCheck, CheckCircle2, Clock, Download, HelpCircle, Loader2, Search, Settings2, XCircle } from "lucide-react";
import Reveal from "../Reveal";
import SectionHeading from "../SectionHeading";
import Turnstile, { type TurnstileHandle } from "./Turnstile";
import { usePrices } from "./PricesProvider";
import { statusCheckReady, TURNSTILE_ACTIONS } from "@/config/integration";
import { checkStatus, describeError, isKnownStatus, PARTNER_TYPE_LABELS, requestAppDownload, type PartnerType, type RegistrationStatus, type StatusResult } from "@/lib/partner-api";
import { formatInr, normalisePhone } from "@/lib/validation";
import { waLink, whatsapp } from "@/config/contact";

const STATUS_UI: Record<RegistrationStatus, { label: string; text: string; icon: typeof Clock; cls: string }> = {
  pending: { label: "Pending Verification", text: "Waiting for PMR SERVICES to verify your payment. The app download becomes available here after your registration is approved.", icon: Clock, cls: "border-amber-400/30 bg-amber-500/10 text-amber-200" },
  processing: { label: "Processing", text: "Approved. Your account and login are being set up.", icon: Settings2, cls: "border-sky-400/30 bg-sky-500/10 text-sky-200" },
  completed: { label: "Completed", text: "Your registration is completed. Please contact PMR SERVICES on WhatsApp with your reference number.", icon: CheckCircle2, cls: "border-emerald-400/30 bg-emerald-500/10 text-emerald-200" },
  rejected: { label: "Rejected", text: "Your registration was not approved. You can submit a new registration.", icon: XCircle, cls: "border-rose-400/30 bg-rose-500/10 text-rose-200" },
};

/** E: any value outside the documented four is shown explicitly, never as Pending. */
const UNKNOWN_UI = {
  label: "Unknown status",
  text: "We couldn't read the status of this registration. Please contact PMR SERVICES with your reference number.",
  icon: HelpCircle,
  cls: "border-slate-400/30 bg-slate-500/10 text-slate-200",
};

const inputCls =
  "w-full rounded-xl border bg-white/[0.04] px-4 py-3 text-white placeholder:text-slate-500 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30";

export default function StatusSection() {
  const { lastReference } = usePrices();
  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ reference?: string; phone?: string; turnstile?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<StatusResult | null>(null);
  /** The reference + mobile number the SERVER just matched; the download request sends exactly these. */
  const [verified, setVerified] = useState<{ reference: string; phone: string } | null>(null);
  const turnstile = useRef<TurnstileHandle>(null);
  /** Synchronous lock so a double-click can't send two status checks. */
  const busy = useRef(false);
  const ready = statusCheckReady();

  // Pre-fill the reference after a new submission (adjust state during render).
  const [seenReference, setSeenReference] = useState<string | null>(null);
  if (lastReference && lastReference !== seenReference) {
    setSeenReference(lastReference);
    setReference(lastReference);
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (!ready || busy.current) return;
    setFormError(null);
    setResult(null);
    setVerified(null);
    const ref = reference.trim().toUpperCase();
    const ph = normalisePhone(phone);
    const errs: typeof errors = {};
    if (!ref) errs.reference = "Enter your reference number.";
    else if (ref.length > 20) errs.reference = "The reference number is too long.";
    if (!ph) errs.phone = "Enter the 10-digit mobile number you registered with.";
    if (!token) errs.turnstile = 'Please complete the "I am human" check.';
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;

    busy.current = true;
    setLoading(true);
    try {
      const r = await checkStatus({ reference: ref, phone: ph as string, turnstile_token: token as string });
      setResult(r);
      setVerified({ reference: ref, phone: ph as string });
    } catch (e) {
      setFormError(describeError(e));
    } finally {
      busy.current = false;
      setLoading(false);
      turnstile.current?.reset(); // tokens are single-use (§8)
    }
  }

  return (
    <section id="status" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-3xl px-6">
        <SectionHeading eyebrow="Registration status" title="Track your" highlight="registration" subtitle="Enter your reference number and the mobile number you registered with." />
        <Reveal>
          <form method="post" noValidate onSubmit={onSubmit} className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="st-reference" className="mb-1.5 block text-sm font-medium text-slate-200">Reference number</label>
                <input
                  id="st-reference"
                  name="reference"
                  maxLength={20}
                  placeholder="PIR-000001"
                  autoComplete="off"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  aria-invalid={Boolean(errors.reference)}
                  aria-describedby={errors.reference ? "st-reference-error" : undefined}
                  className={`${inputCls} font-mono uppercase ${errors.reference ? "border-rose-400/60" : "border-white/10"}`}
                />
                {errors.reference && <p id="st-reference-error" role="alert" className="mt-1.5 text-sm text-rose-300">{errors.reference}</p>}
              </div>
              <div>
                <label htmlFor="st-phone" className="mb-1.5 block text-sm font-medium text-slate-200">Mobile number</label>
                <input
                  id="st-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  maxLength={20}
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "st-phone-error" : undefined}
                  className={`${inputCls} ${errors.phone ? "border-rose-400/60" : "border-white/10"}`}
                />
                {errors.phone && <p id="st-phone-error" role="alert" className="mt-1.5 text-sm text-rose-300">{errors.phone}</p>}
              </div>
            </div>

            {ready ? (
              <div className="mt-5">
                <Turnstile ref={turnstile} action={TURNSTILE_ACTIONS.status} onToken={(t) => {
                  setToken(t);
                  if (t) setErrors((e) => ({ ...e, turnstile: undefined }));
                }} />
                {errors.turnstile && <p role="alert" className="mt-2 text-sm text-rose-300">{errors.turnstile}</p>}
              </div>
            ) : (
              <p className="mt-5 flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" /> Online status checks are not available right now. Please contact PMR SERVICES on WhatsApp with your reference number.
              </p>
            )}

            {formError && (
              <p role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={!ready || loading}
              className="bg-brand-gradient mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              {loading ? "Checking…" : "Check status"}
            </button>
          </form>
        </Reveal>

        {result && verified && <StatusCard r={result} verified={verified} />}
      </div>
    </section>
  );
}

/** Approved = the server says COMPLETED and returned a Partner ID. Nothing else unlocks the download card. */
function isApproved(r: StatusResult): boolean {
  return r.status === "completed" && typeof r.partner_id === "string" && r.partner_id.trim() !== "";
}

function StatusCard({ r, verified }: { r: StatusResult; verified: { reference: string; phone: string } }) {
  if (isApproved(r)) return <ApprovedCard r={r} verified={verified} />;
  const known = isKnownStatus(r.status);
  // A "completed" reply without a Partner ID is not treated as approved.
  const ui = known && r.status !== "completed" ? STATUS_UI[r.status as RegistrationStatus] : UNKNOWN_UI;
  const Icon = ui.icon;
  const submitted = new Date(r.submitted_at);
  // Only the reference number goes into the message: no mobile number, e-mail or address.
  const support = waLink(whatsapp.support, `Hello PMR SERVICE, I have a question about my Partner ID registration ${r.reference}.`);
  return (
    <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8" role="status" aria-live="polite" data-testid="status-card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-lg font-bold text-white">{r.reference}</p>
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold ${ui.cls}`}>
          <Icon className="h-4 w-4" aria-hidden /> {ui.label}
        </span>
      </div>
      <p className="mt-3 text-slate-300">{ui.text}</p>
      <Details r={r} submitted={submitted} />
      {r.status === "rejected" && r.reason && (
        <div className="mt-6 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-100">
          <p className="font-semibold">Reason</p>
          <p className="mt-1 whitespace-pre-line">{r.reason}</p>
        </div>
      )}
      {support && (
        <p className="mt-6 text-sm text-slate-400">
          Questions about this registration?{" "}
          <a href={support} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-300 underline-offset-2 hover:underline">
            Message PMR SERVICES on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
          </a>{" "}
          with your reference number.
        </p>
      )}
    </div>
  );
}

function Details({ r, submitted }: { r: StatusResult; submitted: Date }) {
  return (
    <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-3">
      <div><dt className="text-slate-500">Partner type</dt><dd className="mt-0.5 font-medium text-white">{PARTNER_TYPE_LABELS[r.partner_type as PartnerType] ?? "—"}</dd></div>
      <div><dt className="text-slate-500">Amount</dt><dd className="mt-0.5 font-medium text-white">{formatInr(Number(r.amount))}</dd></div>
      <div><dt className="text-slate-500">Submitted</dt><dd className="mt-0.5 font-medium text-white">{isNaN(submitted.getTime()) ? "—" : submitted.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</dd></div>
    </dl>
  );
}

/**
 * Approved partner: confirmation and the app download. The download link is requested from the server only when the
 * visitor clicks, with a fresh Turnstile token; the server re-checks everything and returns a link that expires soon.
 */
function ApprovedCard({ r, verified }: { r: StatusResult; verified: { reference: string; phone: string } }) {
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const turnstile = useRef<TurnstileHandle>(null);
  const lock = useRef(false);
  const submitted = new Date(r.submitted_at);

  async function download() {
    if (lock.current) return;
    if (!token) {
      setError('Please complete the "I am human" check first.');
      return;
    }
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      const d = await requestAppDownload({ reference: verified.reference, phone: verified.phone, turnstile_token: token });
      setStarted(true);
      window.location.assign(d.url); // short-lived link from the server; the browser saves the installer
    } catch (e) {
      setError(describeError(e));
    } finally {
      lock.current = false;
      setBusy(false);
      turnstile.current?.reset(); // tokens are single-use
    }
  }

  return (
    <div className="gradient-border mt-8 rounded-3xl p-6 sm:p-8" role="status" aria-live="polite" data-testid="approved-card">
      <div className="flex flex-col items-center text-center">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-emerald-500/15 text-emerald-300">
          <BadgeCheck className="h-7 w-7" aria-hidden />
        </span>
        <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-emerald-300">Registration approved</p>
        <p className="mt-3 text-slate-300">Your Partner ID</p>
        <p className="mt-1 break-all font-mono text-3xl font-bold tracking-wider text-white sm:text-4xl" data-testid="partner-id">{r.partner_id}</p>
        <p className="mt-3 text-slate-300">Your partner account has been successfully approved.</p>
      </div>
      <div className="mt-6 rounded-2xl bg-white/[0.04] p-5">
        <p className="text-sm text-slate-400">
          Registration <span className="font-mono font-semibold text-white">{r.reference}</span> is confirmed. PMR SERVICES sends your login details on WhatsApp.
        </p>
        <Details r={r} submitted={submitted} />
      </div>
      <div className="mt-6 rounded-2xl border border-indigo-400/30 bg-indigo-500/10 p-5 sm:p-6" data-testid="app-download">
        <h3 className="flex items-center gap-2 font-display text-lg font-bold uppercase tracking-wide text-white">
          <Download className="h-5 w-5 text-indigo-300" aria-hidden /> Download PMR SERVICES App
        </h3>
        <p className="mt-2 text-sm text-slate-300">
          The Windows installer for approved partners. Your download link is created for you after a quick check and stops working after a short time, so please don&apos;t share it.
        </p>
        <div className="mt-4">
          <Turnstile ref={turnstile} action={TURNSTILE_ACTIONS.download} onToken={(t) => {
            setToken(t);
            if (t) setError(null);
          }} />
        </div>
        {error && (
          <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {error}
          </p>
        )}
        {started && !error && (
          <p className="mt-4 text-sm text-emerald-200" role="status">Your download has started. If it does not, verify again and click the button once more.</p>
        )}
        <button
          type="button"
          onClick={download}
          disabled={busy}
          className="bg-brand-gradient mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-center font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />}
          {busy ? "Preparing your download…" : "Download PMR SERVICES App"}
        </button>
      </div>
    </div>
  );
}
