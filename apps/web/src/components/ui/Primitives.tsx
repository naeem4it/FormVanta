import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-lg border border-line bg-white px-3.5 text-sm text-ink placeholder:text-muted/70 transition focus:border-primary focus:ring-4 focus:ring-primary/15 focus:outline-none",
        className,
      )}
      {...props}
    />
  );
});

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-1.5 block text-sm font-semibold text-ink-soft", className)} {...props} />;
}

export function FieldError({ message }: { message?: string | string[] }) {
  if (!message) return null;
  const text = Array.isArray(message) ? message[0] : message;
  return <p className="mt-1.5 text-xs font-medium text-rose">{text}</p>;
}

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl border border-line bg-white shadow-card", className)} {...props} />;
}

const badgeTones = {
  violet: "bg-primary-soft text-primary",
  coral: "bg-accent-soft text-accent-dark",
  mint: "bg-mint-soft text-mint",
  gray: "bg-surface text-muted border border-line",
  amber: "bg-amber/10 text-amber",
  rose: "bg-rose/10 text-rose",
} as const;

export function Badge({ tone = "gray", className, ...props }: React.HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof badgeTones }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold", badgeTones[tone], className)} {...props} />;
}

export function Progress({ value, tone = "primary" }: { value: number; tone?: "primary" | "accent" | "rose" }) {
  const color = value >= 90 ? "bg-rose" : tone === "accent" ? "bg-accent" : "bg-primary";
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
      <div className={cn("h-full rounded-full transition-all", color)} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}
