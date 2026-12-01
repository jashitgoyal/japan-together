import React from "react";
import type { VerificationStatus } from "@/types/trip";
import { cn } from "@/lib/utils";

const STATUS_MAP: Record<VerificationStatus, { label: string; classes: string }> = {
  verified_recently: {
    label: "VERIFIED",
    classes: "bg-[var(--moss)]/15 text-[var(--moss)] border-[var(--moss)]/30",
  },
  needs_verification: {
    label: "SUGGESTED · VERIFY",
    classes: "bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/30",
  },
  seasonal_estimate: {
    label: "ESTIMATE",
    classes: "bg-[var(--sakura)]/30 text-[var(--ink-black)] border-[var(--sakura)]",
  },
  forecast_unavailable: {
    label: "FORECAST UNAVAILABLE",
    classes: "bg-[var(--surface-muted)] text-[var(--ink-muted)] border-[var(--border-soft)]",
  },
  user_supplied: {
    label: "USER ADDED",
    classes: "bg-[var(--indigo-deep)]/10 text-[var(--indigo-deep)] border-[var(--indigo-deep)]/25",
  },
  outdated: {
    label: "OUTDATED",
    classes: "bg-[var(--vermilion)]/15 text-[var(--vermilion)] border-[var(--vermilion)]/30",
  },
};

export function VerificationBadge({
  status,
  className,
}: {
  status: VerificationStatus;
  className?: string;
}) {
  const info = STATUS_MAP[status] ?? STATUS_MAP.needs_verification;
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] rounded border",
        info.classes,
        className
      )}
    >
      {info.label}
    </span>
  );
}
