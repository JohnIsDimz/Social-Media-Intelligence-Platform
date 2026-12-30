import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/ui";

/** Section heading used across views. */
export function Section({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("card p-4 sm:p-5", className)} aria-label={title}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[13px] font-semibold text-ink">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** A single figure with a small label. Tone colours the value only. */
export function Stat({
  label,
  value,
  hint,
  tone = "ink",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "ink" | "jade" | "brick" | "muted";
}) {
  const color = {
    ink: "text-ink",
    jade: "text-jade",
    brick: "text-brick",
    muted: "text-ink-2",
  }[tone];
  return (
    <div className="card px-4 py-3.5">
      <p className="text-[12px] text-ink-3">{label}</p>
      <p className={cn("mt-1 text-[24px] font-semibold leading-none tracking-tight tnum", color)}>{value}</p>
      {hint && <p className="mt-1.5 text-[12px] text-ink-3">{hint}</p>}
    </div>
  );
}

/** Horizontal share bar. `pct` is clamped to 0–100. */
export function Bar({ pct, className }: { pct: number; className?: string }) {
  const w = Math.max(0, Math.min(100, Number.isFinite(pct) ? pct : 0));
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-paper-2", className)}>
      <div className="h-full rounded-full bg-teal transition-[width] duration-500" style={{ width: `${w}%` }} />
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-md bg-paper px-3 py-6 text-center text-[13px] text-ink-3">{children}</p>;
}

/** Pill-style toggle button for filters. */
export function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3 py-1 text-[12px] font-medium transition-colors",
        active ? "border-ink bg-ink text-white" : "border-hair bg-surface text-ink-2 hover:border-ink-3 hover:text-ink"
      )}
    >
      {children}
    </button>
  );
}

export function ButtonLike({
  variant = "outline",
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "solid" | "outline" | "ghost" }) {
  const styles = {
    solid: "bg-ink text-white hover:bg-ink-2",
    outline: "border border-hair bg-surface text-ink hover:bg-paper-2",
    ghost: "text-ink-2 hover:bg-paper-2 hover:text-ink",
  }[variant];
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        styles,
        className
      )}
      {...rest}
    />
  );
}
