import React from "react";
import { cn } from "@/lib/utils";

export function SurfaceCard({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "bg-[var(--surface-paper)] border border-[var(--border-soft)] rounded-md",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function SectionLabel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "text-xs font-medium text-[var(--ink-muted)] tracking-wide",
        className
      )}
    >
      {children}
    </p>
  );
}

export function EditorialRule({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 my-2">
      <div className="h-px flex-1 bg-[var(--border-soft)]" />
      {label && (
        <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
          {label}
        </span>
      )}
      <div className="h-px flex-1 bg-[var(--border-soft)]" />
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[var(--border-soft)] pb-5 mb-7">
      <div className="space-y-1.5">
        {eyebrow && (
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--vermilion)]">
            {eyebrow}
          </p>
        )}
        <h1 className="font-serif text-3xl sm:text-4xl tracking-tight text-[var(--ink-black)] leading-[1.1]">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-[var(--ink-muted)] max-w-2xl leading-relaxed">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </header>
  );
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "vermilion" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
}) {
  const variants = {
    primary: "bg-[var(--indigo-deep)] text-white hover:opacity-90",
    secondary: "bg-[var(--surface-muted)] text-[var(--ink-black)] hover:bg-[var(--border-soft)]",
    vermilion: "bg-[var(--vermilion)] text-white hover:opacity-90",
    ghost: "bg-transparent text-[var(--ink-black)] hover:bg-[var(--surface-muted)]",
    outline:
      "border border-[var(--border-soft)] bg-[var(--surface-paper)] text-[var(--ink-black)] hover:bg-[var(--surface-muted)]",
  };
  const sizes = {
    sm: "px-3 py-1.5 text-xs min-h-[34px]",
    md: "px-4 py-2 text-sm min-h-[40px]",
    lg: "px-5 py-2.5 text-sm min-h-[44px]",
  };
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded font-medium transition-all active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded border border-[var(--border-soft)] bg-[var(--surface-paper)] px-3 py-2 text-sm text-[var(--ink-black)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--indigo-deep)] min-h-[40px]",
        className
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "w-full rounded border border-[var(--border-soft)] bg-[var(--surface-paper)] px-3 py-2 text-sm text-[var(--ink-black)] focus:outline-none focus:ring-1 focus:ring-[var(--indigo-deep)] min-h-[40px]",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded border border-[var(--border-soft)] bg-[var(--surface-paper)] px-3 py-2 text-sm text-[var(--ink-black)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--indigo-deep)]",
        className
      )}
      {...props}
    />
  );
}
