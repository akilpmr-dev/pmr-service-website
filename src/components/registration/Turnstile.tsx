"use client";

/**
 * Cloudflare Turnstile widget (docs/WEBSITE_INTEGRATION.md §8).
 * Uses the PUBLIC site key only. Tokens are single-use: callers must call
 * reset() after every request, successful or not.
 *
 * If the Turnstile script cannot be loaded, a clear error with a Retry button
 * is shown. Verification is never bypassed: without a token the forms refuse
 * to submit.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { integration } from "@/config/integration";

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
  getResponse: (id: string) => string | undefined;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const LOAD_TIMEOUT_MS = 15000;
let scriptPromise: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.turnstile) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const s = document.createElement("script");
      s.src = SCRIPT_SRC;
      s.async = true;
      s.defer = true;
      const fail = () => {
        clearTimeout(timer);
        s.remove(); // allow a clean retry
        scriptPromise = null;
        reject(new Error("Turnstile failed to load"));
      };
      const timer = setTimeout(fail, LOAD_TIMEOUT_MS);
      s.onload = () => {
        clearTimeout(timer);
        if (window.turnstile) resolve();
        else fail();
      };
      s.onerror = fail;
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
}

export type TurnstileHandle = { reset: () => void };

type Props = {
  action: "partner_registration" | "partner_status" | "partner_download";
  onToken: (token: string | null) => void;
};

const Turnstile = forwardRef<TurnstileHandle, Props>(function Turnstile({ action, onToken }, ref) {
  const box = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const tokenCb = useRef(onToken);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    tokenCb.current = onToken;
  });

  useImperativeHandle(ref, () => ({
    reset() {
      tokenCb.current(null);
      if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
    },
  }));

  useEffect(() => {
    if (!integration.turnstileSiteKey) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !box.current || !window.turnstile || widgetId.current) return;
        widgetId.current = window.turnstile.render(box.current, {
          sitekey: integration.turnstileSiteKey,
          action,
          theme: "dark",
          callback: (t: string) => tokenCb.current(t),
          "expired-callback": () => tokenCb.current(null),
          "error-callback": () => tokenCb.current(null),
        });
      })
      .catch(() => {
        if (cancelled) return;
        tokenCb.current(null);
        setLoadFailed(true);
      });
    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
      // A token from a removed widget must never be reused.
      tokenCb.current(null);
    };
  }, [action, attempt]);

  if (!integration.turnstileSiteKey) {
    return (
      <p className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
        The &ldquo;I am human&rdquo; check is not configured yet.
      </p>
    );
  }
  if (loadFailed) {
    return (
      <div role="alert" className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
        <p className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          The &ldquo;I am human&rdquo; check could not be loaded. Check your connection, turn off any content blocker for this site, and try again.
        </p>
        <button
          type="button"
          onClick={() => {
            setLoadFailed(false);
            setAttempt((a) => a + 1);
          }}
          className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-semibold text-white hover:bg-white/5"
        >
          <RefreshCw className="h-4 w-4" /> Retry
        </button>
      </div>
    );
  }
  return <div ref={box} className="min-h-[65px]" />;
});

export default Turnstile;
