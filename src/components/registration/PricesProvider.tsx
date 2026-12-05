"use client";

/**
 * Shares live Partner ID prices (GET, §3) and the selected partner type
 * between the Plans and Registration sections. Prices are never hard-coded.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { describeError, fetchPrices, type PartnerType, type Prices } from "@/lib/partner-api";

type State = {
  prices: Prices | null;
  loading: boolean;
  error: string | null;
  refresh: (opts?: { noCache?: boolean }) => void;
  /** Increments after every successful price fetch (used to re-mount the QR image). */
  version: number;
  selected: PartnerType | null;
  select: (t: PartnerType) => void;
  /** Reference of the last submission, to pre-fill the status form (memory only). */
  lastReference: string | null;
  setLastReference: (r: string | null) => void;
};

const Ctx = createContext<State | null>(null);

export function PricesProvider({ children }: { children: ReactNode }) {
  const [prices, setPrices] = useState<Prices | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<PartnerType | null>(null);
  const [lastReference, setLastReference] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const ctrl = useRef<AbortController | null>(null);

  /** Fetch prices; state is only set in the async callbacks. */
  const load = useCallback((noCache = false) => {
    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;
    fetchPrices(c.signal, noCache)
      .then((p) => {
        if (c.signal.aborted) return;
        setPrices(p);
        setError(null);
        setVersion((v) => v + 1);
      })
      .catch((e) => {
        if (c.signal.aborted) return;
        // Drop stale QR links on failure: they may have expired (§4).
        setPrices(null);
        setError(describeError(e));
      })
      .finally(() => {
        if (!c.signal.aborted) setLoading(false);
      });
  }, []);

  const refresh = useCallback(
    (opts?: { noCache?: boolean }) => {
      setLoading(true);
      load(Boolean(opts?.noCache));
    },
    [load],
  );

  useEffect(() => {
    load();
    return () => ctrl.current?.abort();
  }, [load]);

  // §4: QR links expire after 1 hour, so fetch again whenever the type changes.
  const select = useCallback(
    (t: PartnerType) => {
      setSelected(t);
      refresh();
    },
    [refresh],
  );

  // §4: signed QR links last 1 hour. While a type is selected, quietly fetch
  // fresh links every 45 minutes so an open page never shows an expired QR.
  useEffect(() => {
    if (!selected) return;
    const id = setInterval(() => refresh({ noCache: true }), 45 * 60 * 1000);
    return () => clearInterval(id);
  }, [selected, refresh]);

  return <Ctx.Provider value={{ prices, loading, error, refresh, version, selected, select, lastReference, setLastReference }}>{children}</Ctx.Provider>;
}

export function usePrices(): State {
  const v = useContext(Ctx);
  if (!v) throw new Error("usePrices must be used inside <PricesProvider>");
  return v;
}
