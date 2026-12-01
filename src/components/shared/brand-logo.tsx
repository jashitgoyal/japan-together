import React from "react";

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect x="1.5" y="1.5" width="29" height="29" rx="4" stroke="currentColor" strokeWidth="1.5" className="text-[var(--indigo-deep)]" />
        <circle cx="16" cy="14" r="5" className="fill-[var(--vermilion)]" />
        <path d="M8 22.5H24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-[var(--indigo-deep)]" />
        <path d="M11 25.5H21" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" className="text-[var(--ink-muted)]" />
      </svg>
      {!compact && (
        <div className="leading-tight">
          <div className="font-serif text-base tracking-tight text-[var(--ink-black)]">
            Japan Together
          </div>
          <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            Travel Atlas
          </div>
        </div>
      )}
    </div>
  );
}
