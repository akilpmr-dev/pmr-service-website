"use client";

/**
 * Partner ID registration (docs/WEBSITE_INTEGRATION.md §3–§8).
 * Step 1: choose type → Step 2: pay the server price to that type's own QR →
 * Step 3: submit details, UTR, screenshot and Turnstile token → pending review.
 */
import { useCallback, useRef, useState, type FormEvent } from "react";
import { AlertTriangle, CheckCircle2, Crown, ImageUp, Loader2, Network, QrCode, RefreshCw, Store } from "lucide-react";
import Reveal from "../Reveal";
import SectionHeading from "../SectionHeading";
import Turnstile, { type TurnstileHandle } from "./Turnstile";
import SuccessPopup from "./SuccessPopup";
import type { RegistrationAlert } from "@/lib/registration-alert";
import { paymentPurpose } from "@/config/partner-plans";
import { usePrices } from "./PricesProvider";
import { onlineRegistrationReady, TURNSTILE_ACTIONS } from "@/config/integration";
import {
  describeError,
  PartnerApiError,
  registrationOpenFromPrices,
  PARTNER_TYPES,
  PARTNER_TYPE_LABELS,
  submitPayment,
  type PartnerType,
  type SubmitPaymentResult,
} from "@/lib/partner-api";
import {
  ACCEPTED_SCREENSHOT_TYPES,
  fileToBase64,
  formatInr,
  normalisePhone,
  normaliseUtr,
  validateForm,
  validateScreenshot,
  type FormErrors,
  type FormValues,
} from "@/lib/validation";

const ICONS: Record<PartnerType, typeof Store> = { retailer: Store, distributor: Network, super_distributor: Crown };

const EMPTY: FormValues = { full_name: "", business_name: "", phone: "", email: "", district: "", address: "", utr: "" };

const FIELDS: { name: keyof FormValues; label: string; type?: string; autoComplete?: string; inputMode?: "tel" | "email" | "text"; maxLength: number; textarea?: boolean; hint?: string }[] = [
  { name: "full_name", label: "Full name", autoComplete: "name", maxLength: 120 },
  { name: "business_name", label: "Business / shop name", autoComplete: "organization", maxLength: 160 },
  { name: "phone", label: "Mobile number", type: "tel", inputMode: "tel", autoComplete: "tel", maxLength: 20, hint: "10-digit Indian mobile. You'll need it to check your status." },
  { name: "email", label: "E-mail", type: "email", inputMode: "email", autoComplete: "email", maxLength: 254 },
  { name: "district", label: "District", autoComplete: "address-level2", maxLength: 80 },
  { name: "address", label: "Full address", autoComplete: "street-address", maxLength: 500, textarea: true },
];

/** Server codes that point at a specific field (§6, §15). */
const FIELD_FOR_CODE: Partial<Record<string, keyof FormErrors>> = {
  DUPLICATE_UTR: "utr",
  INVALID_FILE: "screenshot",
  FILE_TOO_LARGE: "screenshot",
  HUMAN_CHECK_FAILED: "turnstile",
};

/** B: automatic reloads of a broken/expired QR before asking the visitor to retry. */
const MAX_QR_RETRIES = 2;

const inputCls =
  "w-full rounded-xl border bg-white/[0.04] px-4 py-3 text-white placeholder:text-slate-500 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30";

export default function RegistrationSection() {
  const { prices, loading, error, refresh, version, selected, select, setLastReference } = usePrices();
  const [values, setValues] = useState<FormValues>(EMPTY);
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitPaymentResult | null>(null);
  /** Success popup: set ONLY from a confirmed submit_payment response. */
  const [alert, setAlert] = useState<RegistrationAlert | null>(null);
  const closeAlert = useCallback(() => setAlert(null), []);
  const turnstile = useRef<TurnstileHandle>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  /** A: synchronous lock so a double-click can't start two submissions. */
  const busy = useRef(false);
  /** B: automatic QR reloads per partner type, capped to avoid loops. */
  const qrRetries = useRef<Partial<Record<PartnerType, number>>>({});
  const [qrFailed, setQrFailed] = useState<Partial<Record<PartnerType, boolean>>>({});

  /** This build may accept submissions (website switch + API + Turnstile configured). */
  const configured = onlineRegistrationReady();
  /**
   * The server's registration switch (PARTNER_REGISTRATION_OPEN). While it is closed the API returns every qr_url as
   * null, so "no QR for any partner type" means closed. Never shown as open before prices have loaded.
   */
  const serverOpen = registrationOpenFromPrices(prices);
  const ready = configured && serverOpen;
  /** Show the clear "closed" notice once we know (prices loaded without error), or when this build is not configured. */
  const showClosed = !configured || (prices !== null && !error && !serverOpen);
  const entry = selected && prices ? prices[selected] : null;
  const qrUsable = Boolean(entry?.qr_url && selected && !qrFailed[selected]);
  // F: never offer the form while the selected type's price and QR are loading, or while registration is closed.
  const canOfferForm = Boolean(ready && !loading && !error && entry && entry.price !== null && qrUsable);

  const onQrError = useCallback(() => {
    if (!selected) return;
    const n = qrRetries.current[selected] ?? 0;
    if (n < MAX_QR_RETRIES) {
      qrRetries.current[selected] = n + 1;
      refresh({ noCache: true }); // the signed link has probably expired (§4)
    } else {
      setQrFailed((f) => ({ ...f, [selected]: true }));
    }
  }, [selected, refresh]);

  const onQrLoad = useCallback(() => {
    if (selected) qrRetries.current[selected] = 0;
  }, [selected]);

  const reloadQr = useCallback(() => {
    if (!selected) return;
    qrRetries.current[selected] = 0;
    setQrFailed((f) => ({ ...f, [selected]: false }));
    refresh({ noCache: true });
  }, [selected, refresh]);

  const set = (k: keyof FormValues, v: string) => {
    setValues((s) => ({ ...s, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  async function onFile(f: File | null) {
    setFile(f);
    const msg = f ? await validateScreenshot(f) : null;
    setErrors((e) => ({ ...e, screenshot: msg ?? undefined }));
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    // A: take the lock synchronously, before any await.
    if (busy.current || !selected || !canOfferForm || !ready) return;
    busy.current = true;
    setSubmitting(true);
    const type = selected; // F: submit exactly the type the visitor saw
    let sent = false;
    try {
      setFormError(null);
      const errs = validateForm(values);
      const shot = await validateScreenshot(file);
      if (shot) errs.screenshot = shot;
      if (!token) errs.turnstile = 'Please complete the "I am human" check.';
      setErrors(errs);
      if (Object.values(errs).some(Boolean)) return;

      sent = true;
      const applicantName = values.full_name.trim();
      const res = await submitPayment({
        partner_type: type,
        full_name: values.full_name.trim(),
        business_name: values.business_name.trim(),
        phone: normalisePhone(values.phone) ?? values.phone.trim(),
        email: values.email.trim(),
        district: values.district.trim(),
        address: values.address.trim(),
        utr: normaliseUtr(values.utr) ?? values.utr.trim(),
        file_b64: await fileToBase64(file as File),
        turnstile_token: token as string,
        // No amount is sent: the server uses its current price (§6).
      });
      setResult(res);
      setLastReference(res.reference);
      if (typeof res.reference === "string" && res.reference) {
        // Alert values come from the API response (type, reference, amount), never from client-side prices.
        const alertType = res.partner_type in PARTNER_TYPE_LABELS ? res.partner_type : type;
        setAlert({ partnerType: alertType, name: applicantName, reference: res.reference, amount: res.amount });
      }
      setValues(EMPTY);
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
    } catch (e) {
      const msg = describeError(e);
      const field = e instanceof PartnerApiError ? FIELD_FOR_CODE[e.code] : undefined;
      if (field) setErrors((x) => ({ ...x, [field]: msg }));
      else setFormError(msg);
      // NOT_AVAILABLE: the QR was removed. REGISTRATION_CLOSED: the server switch was closed meanwhile.
      // Either way, reload prices so the page shows the current state (and hides the QR when closed).
      if (e instanceof PartnerApiError && (e.code === "NOT_AVAILABLE" || e.code === "REGISTRATION_CLOSED")) refresh({ noCache: true });
    } finally {
      busy.current = false;
      setSubmitting(false);
      if (sent) turnstile.current?.reset(); // tokens are single-use (§8)
    }
  }

  return (
    <section id="register" className="relative py-24 sm:py-32">
      <div className="pointer-events-none absolute left-1/2 top-40 h-[30rem] w-[50rem] -translate-x-1/2 rounded-full bg-purple-600/10 blur-[140px]" />
      <div className="relative mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Partner ID registration"
          title="Register in"
          highlight="three steps"
          subtitle="Choose your partner type, pay the registration amount shown for it by UPI, then submit your details for verification."
        />

        {showClosed && (
          <div
            role="status"
            data-testid="registration-closed"
            className="mx-auto mb-10 flex max-w-3xl items-start gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-5 py-4 text-sm text-amber-100"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden />
            <p>
              <strong className="font-semibold">Online Partner ID registration is closed right now.</strong> Please don&apos;t
              make any payment. You can see the plans and fees below, and you can still check the status of an earlier
              registration. Please check back later.
            </p>
          </div>
        )}

        {alert && <SuccessPopup alert={alert} onClose={closeAlert} />}

        {result ? (
          <Success result={result} onAnother={() => setResult(null)} />
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr]">
            {/* Step 1 + 2 */}
            <div className="space-y-8">
              <Step n={1} title="Choose your partner type">
                <div role="radiogroup" aria-label="Partner type" className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                  {PARTNER_TYPES.map((t) => {
                    const Icon = ICONS[t];
                    const active = selected === t;
                    const p = prices?.[t]?.price ?? null;
                    return (
                      <button
                        key={t}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => select(t)}
                        disabled={submitting}
                        className={`flex disabled:cursor-not-allowed disabled:opacity-60 items-center gap-3 rounded-2xl border p-4 text-left transition xl:flex-col xl:items-start ${
                          active ? "gradient-border shadow-lg shadow-indigo-700/30" : "border-white/10 bg-white/[0.03] hover:border-white/25"
                        }`}
                      >
                        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${active ? "bg-brand-gradient text-white" : "bg-indigo-500/15 text-indigo-300"}`}>
                          <Icon className="h-5 w-5" />
                        </span>
                        <span>
                          <span className="block font-semibold text-white">{PARTNER_TYPE_LABELS[t]}</span>
                          <span className="text-sm text-slate-400">
                            {loading && !prices ? "Loading…" : p !== null ? formatInr(p) : "Fee shown when registration opens"}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Step>

              <Step n={2} title="Pay by UPI">
                <PaymentPanel
                  selected={selected}
                  loading={loading}
                  error={error}
                  price={entry?.price ?? null}
                  qrUrl={entry?.qr_url ?? null}
                  qrKey={`${selected}-${version}`}
                  qrFailed={Boolean(selected && qrFailed[selected])}
                  registrationOpen={ready}
                  onQrError={onQrError}
                  onQrLoad={onQrLoad}
                  onReloadQr={reloadQr}
                  onRetry={() => refresh({ noCache: true })}
                />
              </Step>
            </div>

            {/* Step 3 */}
            <Step n={3} title="Submit your details">
              {!canOfferForm ? (
                <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm text-slate-400" aria-live="polite">
                  {!selected
                    ? "Choose a partner type first."
                    : loading && !prices
                      ? "Loading the latest fee and payment QR…"
                      : showClosed
                        ? "Online registration is closed right now, so applications are not being accepted."
                        : loading
                          ? "Loading the latest fee and payment QR…"
                          : "The registration form opens once the fee and payment QR for this partner type are available."}
                </p>
              ) : (
                <form method="post" noValidate onSubmit={onSubmit} className="space-y-5 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
                  <div className="grid gap-5 sm:grid-cols-2">
                    {FIELDS.map((f) => (
                      <Field key={f.name} id={`reg-${f.name}`} label={f.label} error={errors[f.name]} hint={f.hint} wide={f.textarea}>
                        {f.textarea ? (
                          <textarea
                            id={`reg-${f.name}`}
                            name={f.name}
                            rows={3}
                            maxLength={f.maxLength}
                            autoComplete={f.autoComplete}
                            value={values[f.name]}
                            onChange={(e) => set(f.name, e.target.value)}
                            aria-invalid={Boolean(errors[f.name])}
                            aria-describedby={errors[f.name] ? `reg-${f.name}-error` : undefined}
                            className={`${inputCls} ${errors[f.name] ? "border-rose-400/60" : "border-white/10"}`}
                          />
                        ) : (
                          <input
                            id={`reg-${f.name}`}
                            name={f.name}
                            type={f.type ?? "text"}
                            inputMode={f.inputMode}
                            maxLength={f.maxLength}
                            autoComplete={f.autoComplete}
                            value={values[f.name]}
                            onChange={(e) => set(f.name, e.target.value)}
                            aria-invalid={Boolean(errors[f.name])}
                            aria-describedby={errors[f.name] ? `reg-${f.name}-error` : f.hint ? `reg-${f.name}-hint` : undefined}
                            className={`${inputCls} ${errors[f.name] ? "border-rose-400/60" : "border-white/10"}`}
                          />
                        )}
                      </Field>
                    ))}

                    <Field id="reg-utr" label="UTR / transaction reference" error={errors.utr} hint="The 12-digit UPI reference from your payment app." wide>
                      <input
                        id="reg-utr"
                        name="utr"
                        maxLength={40}
                        autoComplete="off"
                        value={values.utr}
                        onChange={(e) => set("utr", e.target.value)}
                        aria-invalid={Boolean(errors.utr)}
                        aria-describedby={errors.utr ? "reg-utr-error" : "reg-utr-hint"}
                        className={`${inputCls} font-mono uppercase ${errors.utr ? "border-rose-400/60" : "border-white/10"}`}
                      />
                    </Field>

                    <Field id="reg-screenshot" label="Payment screenshot" error={errors.screenshot} hint="PNG or JPG, up to 5 MB." wide>
                      <label
                        htmlFor="reg-screenshot"
                        className={`flex cursor-pointer items-center gap-4 rounded-xl border border-dashed px-4 py-4 transition hover:border-indigo-400/60 ${
                          errors.screenshot ? "border-rose-400/60" : "border-white/15"
                        }`}
                      >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-indigo-500/15 text-indigo-300">
                          <ImageUp className="h-5 w-5" />
                        </span>
                        <span className="min-w-0 text-sm">
                          <span className="block truncate font-medium text-white">{file ? file.name : "Choose screenshot"}</span>
                          <span className="text-slate-500">{file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "Tap to upload"}</span>
                        </span>
                      </label>
                      <input
                        ref={fileInput}
                        id="reg-screenshot"
                        name="screenshot"
                        type="file"
                        accept={ACCEPTED_SCREENSHOT_TYPES}
                        className="sr-only"
                        onChange={(e) => onFile(e.target.files?.[0] ?? null)}
                        aria-invalid={Boolean(errors.screenshot)}
                        aria-describedby={errors.screenshot ? "reg-screenshot-error" : "reg-screenshot-hint"}
                      />
                    </Field>
                  </div>

                  {/* The form is only rendered while registration is open (canOfferForm), so Turnstile always runs here. */}
                  <div>
                    <Turnstile ref={turnstile} action={TURNSTILE_ACTIONS.registration} onToken={(t) => {
                      setToken(t);
                      if (t) setErrors((e) => ({ ...e, turnstile: undefined }));
                    }} />
                    {errors.turnstile && <p role="alert" className="mt-2 text-sm text-rose-300">{errors.turnstile}</p>}
                  </div>

                  {formError && (
                    <p role="alert" className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || loading}
                    className="bg-brand-gradient inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    {submitting ? "Please wait…" : "Submit for verification"}
                  </button>
                  <p className="text-center text-xs text-slate-500">
                    Your registration is reviewed by PMR SERVICES after the payment is checked. Submitting does not confirm your payment.
                  </p>
                </form>
              )}
            </Step>
          </div>
        )}
      </div>
    </section>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <Reveal>
      <h3 className="mb-4 flex items-center gap-3 font-display text-lg font-semibold text-white">
        <span className="bg-brand-gradient grid h-8 w-8 place-items-center rounded-full text-sm font-bold">
          {n}
          <span className="sr-only">.</span>
        </span>{" "}
        {title}
      </h3>
      {children}
    </Reveal>
  );
}

function Field({ id, label, error, hint, wide, children }: { id: string; label: string; error?: string; hint?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-200">
        {label} <span className="text-rose-300" aria-hidden>*</span>
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-rose-300">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

type PaymentPanelProps = {
  selected: PartnerType | null;
  loading: boolean;
  error: string | null;
  price: number | null;
  qrUrl: string | null;
  qrKey: string;
  qrFailed: boolean;
  /** QR codes are shown only while online registration is open (flag + API + Turnstile configured). */
  registrationOpen: boolean;
  onQrError: () => void;
  onQrLoad: () => void;
  onReloadQr: () => void;
  onRetry: () => void;
};

function PaymentPanel({ selected, loading, error, price, qrUrl, qrKey, qrFailed, registrationOpen, onQrError, onQrLoad, onReloadQr, onRetry }: PaymentPanelProps) {
  const box = "rounded-3xl border border-white/10 bg-white/[0.03] p-6";
  if (!selected) return <p className={`${box} text-sm text-slate-400`}>Choose a partner type to see its fee and payment QR.</p>;
  if (loading) {
    return (
      <div className={`${box} flex items-center gap-3 text-sm text-slate-300`} aria-live="polite">
        <Loader2 className="h-5 w-5 animate-spin text-indigo-300" /> Loading the latest fee and payment QR…
      </div>
    );
  }
  if (error) {
    return (
      <div className={`${box} text-sm`} role="alert">
        <p className="flex items-start gap-2 text-rose-200"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}</p>
        <button type="button" onClick={onRetry} className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-semibold text-white hover:bg-white/5">
          <RefreshCw className="h-4 w-4" /> Try again
        </button>
      </div>
    );
  }
  if (price === null) {
    return <p className={`${box} text-sm text-slate-300`} role="status">The fee for {PARTNER_TYPE_LABELS[selected]} is not available right now. Please try again later.</p>;
  }
  // While online registration is closed, never show a payment QR: visitors could pay but not submit.
  if (!registrationOpen) {
    return (
      <div className={box} role="status" data-testid="payment-closed">
        <p className="text-sm text-slate-400" data-testid="payment-purpose">{PARTNER_TYPE_LABELS[selected]}: {paymentPurpose[selected].label}</p>
        <p className="font-display text-4xl font-extrabold text-white">{formatInr(price)}</p>
        <p className="mt-4 text-sm text-amber-200">
          Online registration is closed right now. The payment QR will appear here when it opens. Please don&apos;t make any
          payment yet.
        </p>
      </div>
    );
  }
  return (
    <div className={`${box} grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center`}>
      <div className="mx-auto grid h-48 w-48 place-items-center overflow-hidden rounded-2xl bg-white p-2">
        {qrUrl && !qrFailed ? (
          // eslint-disable-next-line @next/next/no-img-element -- signed, short-lived link; must not be proxied or cached
          <img
            key={qrKey}
            src={qrUrl}
            alt={`UPI payment QR for ${PARTNER_TYPE_LABELS[selected]}`}
            className="h-full w-full object-contain"
            referrerPolicy="no-referrer"
            onError={onQrError}
            onLoad={onQrLoad}
          />
        ) : qrUrl && qrFailed ? (
          <div className="flex flex-col items-center gap-2 px-3 text-center text-slate-600">
            <QrCode className="h-10 w-10" />
            <span className="text-sm font-semibold">Payment QR could not be loaded</span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 px-3 text-center text-slate-600">
            <QrCode className="h-10 w-10" />
            <span className="text-sm font-semibold">Payment QR not available</span>
          </div>
        )}
      </div>
      <div>
        <p className="text-sm text-slate-400" data-testid="payment-purpose">{PARTNER_TYPE_LABELS[selected]}: {paymentPurpose[selected].label}</p>
        <p className="font-display text-4xl font-extrabold text-white">{formatInr(price)}</p>
        {qrUrl && qrFailed ? (
          <div className="mt-4 text-sm text-amber-200" role="alert">
            <p>The payment QR could not be loaded. Please don&apos;t pay until the QR appears here.</p>
            <button type="button" onClick={onReloadQr} className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-semibold text-white hover:bg-white/5">
              <RefreshCw className="h-4 w-4" /> Reload QR
            </button>
          </div>
        ) : qrUrl ? (
          <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-sm text-slate-300">
            <li>Scan this QR with any UPI app and pay exactly {formatInr(price)}.</li>
            <li>Note the UTR / transaction reference number.</li>
            <li>Take a screenshot of the successful payment.</li>
          </ol>
        ) : (
          <p className="mt-4 text-sm text-amber-200">
            Payment QR not available for this partner type yet. Please don&apos;t pay until the QR appears here.
          </p>
        )}
      </div>
    </div>
  );
}

function Success({ result, onAnother }: { result: SubmitPaymentResult; onAnother: () => void }) {
  return (
    <Reveal className="mx-auto max-w-2xl">
      <div className="gradient-border rounded-3xl p-8 text-center sm:p-10" role="status" aria-live="polite">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-500/15 text-emerald-300">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <h3 className="mt-5 font-display text-2xl font-bold text-white">Submitted for verification</h3>
        <p className="mt-2 text-slate-400">Your reference number</p>
        <p className="mt-1 font-mono text-3xl font-bold tracking-wider text-gradient">{result.reference}</p>
        <div className="mt-6 rounded-2xl bg-white/[0.04] p-5 text-left text-sm text-slate-300">
          <p>
            <strong className="text-white">Status: Pending payment review.</strong> PMR SERVICES will check your payment of{" "}
            {formatInr(result.amount)} ({paymentPurpose[result.partner_type]?.label ?? "registration payment"}) for your{" "}
            {PARTNER_TYPE_LABELS[result.partner_type] ?? "partner"} registration and then approve or reject it.
          </p>
          <p className="mt-3">Keep this reference number and the mobile number you entered. You need both to check your status.</p>
        </div>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a href="#status" className="bg-brand-gradient rounded-full px-6 py-3 font-semibold text-white hover:brightness-110">Check status</a>
          <button type="button" onClick={onAnother} className="rounded-full border border-white/15 px-6 py-3 font-semibold text-white hover:bg-white/5">
            Start another registration
          </button>
        </div>
      </div>
    </Reveal>
  );
}
