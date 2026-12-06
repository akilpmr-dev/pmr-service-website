"use client";

import { usePrices } from "./PricesProvider";
import { formatInr } from "@/lib/validation";
import type { PartnerType } from "@/lib/partner-api";

/** Live price for a plan card, with loading and unavailable states. */
export default function PlanPrice({ type }: { type: PartnerType }) {
  const { prices, loading } = usePrices();
  const price = prices?.[type]?.price ?? null;

  if (loading && !prices) {
    return <span className="inline-block h-12 w-36 animate-pulse rounded-xl bg-white/10" aria-label="Loading price" />;
  }
  if (price === null) {
    return <span className="font-display text-2xl font-bold text-slate-400">Fee shown when registration opens</span>;
  }
  return (
    <>
      <span className="font-display text-5xl font-extrabold tracking-tight text-white">{formatInr(price)}</span>
      <span className="text-sm text-slate-500">Partner ID fee</span>
    </>
  );
}
