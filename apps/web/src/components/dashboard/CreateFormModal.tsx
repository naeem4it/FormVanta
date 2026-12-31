"use client";

import * as React from "react";
import { Plus, X, FileText, LayoutTemplate, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Primitives";
import { createFormAction } from "@/app/(dashboard)/actions";

interface TemplateLite {
  slug: string;
  title: string;
  category: string;
  description: string | null;
}

export function CreateFormModal({
  templates,
  folderId,
  initialTemplateSlug,
}: {
  templates: TemplateLite[];
  folderId?: string | null;
  initialTemplateSlug?: string;
}) {
  const [open, setOpen] = React.useState(Boolean(initialTemplateSlug));
  const [mode, setMode] = React.useState<"scratch" | "template">(initialTemplateSlug ? "template" : "scratch");
  const [selectedTemplate, setSelectedTemplate] = React.useState<string>(initialTemplateSlug ?? templates[0]?.slug ?? "");
  const [layout, setLayout] = React.useState<"CLASSIC" | "CARD">("CLASSIC");

  return (
    <>
      <Button variant="accent" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" /> Create Form
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-line bg-white shadow-pop">
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <h2 className="font-display text-lg font-bold">Create a new form</h2>
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 border-b border-line bg-surface/60 px-6 py-4">
              <button
                type="button"
                onClick={() => setMode("scratch")}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition ${
                  mode === "scratch" ? "border-primary bg-white ring-2 ring-primary/15" : "border-line bg-white/70 hover:bg-white"
                }`}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <FileText className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-sm font-bold">Start from scratch</div>
                  <div className="text-xs text-muted">Clean canvas with starter fields</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setMode("template")}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition ${
                  mode === "template" ? "border-primary bg-white ring-2 ring-primary/15" : "border-line bg-white/70 hover:bg-white"
                }`}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent-dark">
                  <LayoutTemplate className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-sm font-bold">Use a template</div>
                  <div className="text-xs text-muted">Clone a ready-made layout</div>
                </div>
              </button>
            </div>

            <form action={createFormAction} className="space-y-5 p-6">
              {folderId && <input type="hidden" name="folderId" value={folderId} />}
              <input type="hidden" name="layout" value={layout} />
              {mode === "template" && <input type="hidden" name="templateSlug" value={selectedTemplate} />}

              <div>
                <Label htmlFor="form-title">Form title</Label>
                <Input
                  id="form-title"
                  name="title"
                  placeholder={mode === "template" ? "Leave blank to use template name" : "e.g. Customer Onboarding Survey"}
                  required={mode === "scratch"}
                />
              </div>

              {mode === "template" && (
                <div>
                  <Label>Choose a template</Label>
                  <div className="grid max-h-56 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                    {templates.map((t) => (
                      <button
                        key={t.slug}
                        type="button"
                        onClick={() => setSelectedTemplate(t.slug)}
                        className={`rounded-xl border p-3 text-left transition ${
                          selectedTemplate === t.slug ? "border-primary bg-primary-soft/50" : "border-line hover:border-primary/40"
                        }`}
                      >
                        <div className="text-xs font-bold uppercase tracking-wide text-primary">{t.category}</div>
                        <div className="mt-0.5 text-sm font-bold text-ink">{t.title}</div>
                        {t.description && <div className="mt-1 line-clamp-2 text-xs text-muted">{t.description}</div>}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <Label>Form layout</Label>
                <div className="grid grid-cols-2 gap-3">
                  {(["CLASSIC", "CARD"] as const).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setLayout(l)}
                      className={`rounded-xl border p-3 text-left transition ${
                        layout === l ? "border-primary bg-primary-soft/40" : "border-line hover:border-primary/40"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-sm font-bold">
                        <Sparkles className="h-3.5 w-3.5 text-primary" />
                        {l === "CLASSIC" ? "Classic Form" : "Card Form"}
                      </div>
                      <div className="mt-1 text-xs text-muted">
                        {l === "CLASSIC" ? "Show all questions on one or multiple pages" : "One question per screen for higher conversion"}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Create &amp; Open Builder
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
