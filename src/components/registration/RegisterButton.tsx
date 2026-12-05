"use client";

import { ArrowRight } from "lucide-react";
import { usePrices } from "./PricesProvider";
import type { PartnerType } from "@/lib/partner-api";

/** Selects a partner type and scrolls to the registration section. */
export default function RegisterButton({
  type,
  label,
  className,
  arrow = true,
}: {
  type: PartnerType;
  label: string;
  className: string;
  arrow?: boolean;
}) {
  const { select } = usePrices();
  return (
    <a href="#register" onClick={() => select(type)} className={className}>
      {label}
      {arrow && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
    </a>
  );
}
