"use client";

import * as React from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import type { FormSnapshot } from "@formvanta/shared";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Primitives";

export function PublicFormRenderer({ slug, snapshot }: { slug: string; snapshot: FormSnapshot }) {
  const [answers, setAnswers] = React.useState<Record<string, unknown>>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [done, setDone] = React.useState(false);

  function setValue(key: string, value: unknown) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/public/forms/${slug}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Submission failed.");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit form.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-line bg-white p-10 text-center shadow-card">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-mint-soft text-mint">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="font-display mt-4 text-2xl font-extrabold text-ink">Thank you!</h2>
        <p className="mt-2 text-sm text-ink-soft">
          {snapshot.settings?.thankYou?.message ?? "Your submission has been received."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-line bg-white p-8 shadow-card">
      {error && <div className="rounded-lg border border-rose/30 bg-rose/5 px-4 py-3 text-sm font-medium text-rose">{error}</div>}

      {snapshot.fields.map((f) => {
        if (f.isHidden) return null;
        if (f.type === "HEADING") {
          return (
            <div key={f.fieldKey} className="border-b border-line pb-4">
              <h1 className="font-display text-2xl font-extrabold text-ink">{f.label}</h1>
              {f.sublabel && <p className="mt-1 text-sm text-muted">{f.sublabel}</p>}
            </div>
          );
        }
        if (f.type === "DIVIDER") return <hr key={f.fieldKey} className="border-line" />;
        if (f.type === "SUBMIT") {
          return (
            <div key={f.fieldKey} className="pt-2">
              <Button type="submit" variant="accent" size="lg" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />} {f.label || "Submit"}
              </Button>
            </div>
          );
        }

        const options = Array.isArray(f.config?.options) ? (f.config.options as string[]) : [];

        return (
          <div key={f.fieldKey}>
            <Label htmlFor={f.fieldKey}>
              {f.label} {f.isRequired && <span className="text-rose">*</span>}
            </Label>
            {f.sublabel && <p className="mb-2 text-xs text-muted">{f.sublabel}</p>}

            {f.type === "FULL_NAME" ? (
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="First Name"
                  required={f.isRequired}
                  onChange={(e) => setValue(f.fieldKey, { ...((answers[f.fieldKey] as object) ?? {}), first: e.target.value })}
                />
                <Input
                  placeholder="Last Name"
                  required={f.isRequired}
                  onChange={(e) => setValue(f.fieldKey, { ...((answers[f.fieldKey] as object) ?? {}), last: e.target.value })}
                />
              </div>
            ) : f.type === "LONG_TEXT" ? (
              <textarea
                id={f.fieldKey}
                rows={4}
                required={f.isRequired}
                placeholder={f.placeholder ?? ""}
                onChange={(e) => setValue(f.fieldKey, e.target.value)}
                className="w-full rounded-lg border border-line p-3 text-sm focus:border-primary focus:ring-4 focus:ring-primary/15 focus:outline-none"
              />
            ) : f.type === "DROPDOWN" ? (
              <select
                id={f.fieldKey}
                required={f.isRequired}
                defaultValue=""
                onChange={(e) => setValue(f.fieldKey, e.target.value)}
                className="h-11 w-full rounded-lg border border-line bg-white px-3 text-sm focus:border-primary focus:outline-none"
              >
                <option value="" disabled>
                  Please select…
                </option>
                {options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : f.type === "SINGLE_CHOICE" ? (
              <div className="space-y-2">
                {options.map((opt) => (
                  <label key={opt} className="flex items-center gap-2 text-sm">
                    <input type="radio" name={f.fieldKey} value={opt} required={f.isRequired} onChange={() => setValue(f.fieldKey, opt)} className="accent-primary" />
                    {opt}
                  </label>
                ))}
              </div>
            ) : f.type === "MULTIPLE_CHOICE" ? (
              <div className="space-y-2">
                {options.map((opt) => {
                  const selected = Array.isArray(answers[f.fieldKey]) ? (answers[f.fieldKey] as string[]) : [];
                  return (
                    <label key={opt} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={selected.includes(opt)}
                        onChange={(e) =>
                          setValue(
                            f.fieldKey,
                            e.target.checked ? [...selected, opt] : selected.filter((v) => v !== opt),
                          )
                        }
                        className="accent-primary"
                      />
                      {opt}
                    </label>
                  );
                })}
              </div>
            ) : (
              <Input
                id={f.fieldKey}
                type={f.type === "EMAIL" ? "email" : f.type === "NUMBER" ? "number" : f.type === "DATE" ? "date" : f.type === "PHONE" ? "tel" : "text"}
                required={f.isRequired}
                placeholder={f.placeholder ?? ""}
                onChange={(e) => setValue(f.fieldKey, e.target.value)}
              />
            )}
          </div>
        );
      })}

      {!snapshot.fields.some((f) => f.type === "SUBMIT") && (
        <Button type="submit" variant="accent" size="lg" disabled={submitting}>
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />} Submit
        </Button>
      )}
    </form>
  );
}
