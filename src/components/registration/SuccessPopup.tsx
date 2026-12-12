"use client";

/**
 * Shown ONLY after submit_payment returned { ok: true } with a reference.
 * WhatsApp opens only when the applicant clicks the share button; the message
 * is pre-filled and the applicant sends it manually. Closing the popup never
 * affects the registration, and nothing here talks to the partner-id API.
 */
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Copy, MessageCircle, X } from "lucide-react";
import { waLink, whatsapp } from "@/config/contact";
import { buildRegistrationAlert, type RegistrationAlert } from "@/lib/registration-alert";

export default function SuccessPopup({ alert, onClose }: { alert: RegistrationAlert; onClose: () => void }) {
  const message = buildRegistrationAlert(alert);
  const shareUrl = waLink(whatsapp.registrationAlert, message);
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(message);
      setCopy("copied");
    } catch {
      setCopy("failed");
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reg-success-title"
        aria-describedby="reg-success-desc"
        onClick={(e) => e.stopPropagation()}
        className="gradient-border relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-ink p-6 text-center shadow-2xl shadow-indigo-900/50 sm:p-8"
      >
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-500/15 text-emerald-300">
          <CheckCircle2 className="h-7 w-7" aria-hidden />
        </span>
        <h3 id="reg-success-title" className="mt-5 font-display text-2xl font-bold text-white">
          Registration Submitted Successfully!
        </h3>
        <p id="reg-success-desc" className="mt-2 text-slate-400">
          Your Partner Registration details have been submitted successfully.
        </p>
        <p className="mt-4 text-sm text-slate-400">
          Reference: <span className="font-mono font-bold text-white">{alert.reference}</span>
        </p>

        <div className="mt-7 flex flex-col gap-3">
          {shareUrl ? (
            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-6 py-3.5 text-sm font-bold tracking-wide text-white shadow-lg shadow-emerald-900/30 transition hover:bg-emerald-400"
            >
              <MessageCircle className="h-5 w-5" aria-hidden />
              SHARE REGISTRATION VIA WHATSAPP
              <span className="sr-only"> (opens WhatsApp in a new tab)</span>
            </a>
          ) : (
            <>
              <button
                type="button"
                disabled
                className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-full bg-emerald-500/30 px-6 py-3.5 text-sm font-bold tracking-wide text-white/60"
              >
                <MessageCircle className="h-5 w-5" aria-hidden />
                SHARE REGISTRATION VIA WHATSAPP
              </button>
              <p className="text-xs text-amber-200" data-testid="wa-unavailable">
                WhatsApp sharing is not available yet. You can copy the registration summary instead.
              </p>
            </>
          )}
          <button
            type="button"
            onClick={copySummary}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/10"
          >
            <Copy className="h-4 w-4" aria-hidden />
            <span aria-live="polite">
              {copy === "copied" ? "Summary copied" : copy === "failed" ? "Copy failed – please note your reference" : "Copy registration summary"}
            </span>
          </button>
          <button type="button" onClick={onClose} className="rounded-full px-6 py-2.5 text-sm font-semibold text-slate-400 transition hover:text-white">
            Close / Skip
          </button>
        </div>
      </div>
    </div>
  );
}
