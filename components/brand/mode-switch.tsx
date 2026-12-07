"use client";
import Link from "next/link";
import { cn } from "@/lib/utils";

export type Mode = "buy" | "lease";
const MODES: { value: Mode; label: string }[] = [
  { value: "buy", label: "Buy" },
  { value: "lease", label: "Lease" },
];

/**
 * The Buy / Lease choice as a glass segmented control. With `hrefs` each option is a link (navigation, aria-current);
 * otherwise a radio group that calls `onChange`.
 */
export function ModeSwitch({
  value,
  onChange,
  hrefs,
  label = "Buy or lease",
  className,
}: {
  value: Mode;
  onChange?: (m: Mode) => void;
  hrefs?: Record<Mode, string>;
  label?: string;
  className?: string;
}) {
  const item = "relative z-10 flex h-11 min-w-28 flex-1 items-center justify-center rounded-pill px-6 font-ui text-ui font-medium transition-colors";
  const on = "btn-primary text-white";
  const off = "text-fg-primary hover:bg-black/5";
  return hrefs ? (
    <nav aria-label={label} className={cn("glass inline-flex w-full max-w-sm gap-1 rounded-pill p-1", className)}>
      {MODES.map((m) => (
        <Link key={m.value} href={hrefs[m.value]} aria-current={m.value === value ? "page" : undefined} className={cn(item, m.value === value ? on : off)}>
          {m.label}
        </Link>
      ))}
    </nav>
  ) : (
    <div role="radiogroup" aria-label={label} className={cn("glass inline-flex w-full max-w-sm gap-1 rounded-pill p-1", className)}>
      {MODES.map((m) => (
        <button
          key={m.value}
          type="button"
          role="radio"
          aria-checked={m.value === value}
          onClick={() => onChange?.(m.value)}
          className={cn(item, m.value === value ? on : off)}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
