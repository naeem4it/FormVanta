import { cn } from "@/lib/utils";

/** FormVanta mark: stacked form-field bars + a coral "signal" dot. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("h-8 w-8", className)} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#5B3DF5" />
      <rect x="14" y="15" width="30" height="8" rx="4" fill="#fff" />
      <rect x="14" y="28" width="22" height="8" rx="4" fill="#fff" opacity=".85" />
      <rect x="14" y="41" width="8" height="8" rx="4" fill="#fff" opacity=".7" />
      <circle cx="46" cy="45" r="6" fill="#FF6B4A" />
    </svg>
  );
}

export function Logo({ className, dark = false }: { className?: string; dark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className={cn("font-display text-xl font-extrabold", dark ? "text-white" : "text-ink")}>
        Form<span className="text-primary">Vanta</span>
      </span>
    </span>
  );
}
