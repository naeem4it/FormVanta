"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  Plus,
  Rocket,
  Save,
  Table2,
  Trash2,
} from "lucide-react";
import { FIELD_REGISTRY, fieldsByCategory, makeFieldKey, type FormFieldInput } from "@formvanta/shared";
import { Button, buttonClass } from "@/components/ui/Button";
import { Badge, Input, Label } from "@/components/ui/Primitives";

interface BuilderProps {
  form: {
    id: string;
    title: string;
    description: string | null;
    slug: string;
    layout: "CLASSIC" | "CARD";
    status: string;
  };
  initialFields: FormFieldInput[];
  appUrl: string;
}

export function FormBuilderClient({ form, initialFields, appUrl }: BuilderProps) {
  const [title, setTitle] = React.useState(form.title);
  const [layout, setLayout] = React.useState<"CLASSIC" | "CARD">(form.layout);
  const [status, setStatus] = React.useState(form.status);
  const [fields, setFields] = React.useState<FormFieldInput[]>(initialFields);
  const [selectedKey, setSelectedKey] = React.useState<string | null>(initialFields[0]?.fieldKey ?? null);
  const [tab, setTab] = React.useState<"build" | "publish">("build");
  const [saving, setSaving] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  const selected = fields.find((f) => f.fieldKey === selectedKey) ?? null;
  const shareUrl = `${appUrl}/f/${form.slug}`;

  function addField(type: keyof typeof FIELD_REGISTRY) {
    const def = FIELD_REGISTRY[type];
    const nextIdx = fields.length + 1;
    let key = makeFieldKey(nextIdx, def.defaultLabel);
    while (fields.some((f) => f.fieldKey === key)) key = `${key}_${Math.floor(Math.random() * 99)}`;
    const next: FormFieldInput = {
      fieldKey: key,
      type,
      pageIndex: 0,
      sortOrder: fields.length,
      label: def.defaultLabel,
      sublabel: null,
      placeholder: null,
      isRequired: false,
      isHidden: false,
      isReadonly: false,
      config: { ...def.defaultConfig },
    };
    setFields((prev) => [...prev, next]);
    setSelectedKey(key);
  }

  function updateField(fieldKey: string, patch: Partial<FormFieldInput>) {
    setFields((prev) => prev.map((f) => (f.fieldKey === fieldKey ? { ...f, ...patch } : f)));
  }

  function moveField(idx: number, dir: -1 | 1) {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= fields.length) return;
    setFields((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item!);
      return copy.map((f, i) => ({ ...f, sortOrder: i }));
    });
  }

  function removeField(fieldKey: string) {
    setFields((prev) => prev.filter((f) => f.fieldKey !== fieldKey));
    if (selectedKey === fieldKey) setSelectedKey(null);
  }

  async function save(publish = false) {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/forms/${form.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, layout, fields, publish }),
      });
      if (!res.ok) throw new Error("Failed to save");
      if (publish) {
        setStatus("PUBLISHED");
        setTab("publish");
        setNotice("Published! Your live form is ready to share.");
      } else {
        setNotice("Draft saved.");
      }
    } catch {
      setNotice("Could not save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const basicElements = fieldsByCategory("basic");
  const widgetElements = [...fieldsByCategory("widgets"), ...fieldsByCategory("payments"), ...fieldsByCategory("layout")];

  return (
    <div className="flex h-screen flex-col bg-surface">
      {/* Top Studio Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-ink px-4 text-white">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/dashboard" className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white" title="Back to My Forms">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-60 truncate rounded-md bg-transparent px-2 py-1 font-display text-sm font-bold text-white hover:bg-white/10 focus:bg-white/15 focus:outline-none"
          />
          <Badge tone={status === "PUBLISHED" ? "mint" : "amber"}>{status}</Badge>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-white/10 p-1">
          <button
            type="button"
            onClick={() => setTab("build")}
            className={`rounded-md px-4 py-1 text-xs font-bold transition ${tab === "build" ? "bg-primary text-white" : "text-white/75 hover:text-white"}`}
          >
            Build
          </button>
          <button
            type="button"
            onClick={() => setTab("publish")}
            className={`rounded-md px-4 py-1 text-xs font-bold transition ${tab === "publish" ? "bg-primary text-white" : "text-white/75 hover:text-white"}`}
          >
            Publish
          </button>
          <Link href={`/tables/${form.id}`} className="rounded-md px-3 py-1 text-xs font-bold text-white/75 hover:text-white">
            <span className="inline-flex items-center gap-1">
              <Table2 className="h-3.5 w-3.5" /> Tables
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {notice && <span className="hidden text-xs text-mint md:inline">{notice}</span>}
          <Button size="sm" variant="dark" onClick={() => save(false)} disabled={saving} className="border border-white/15">
            <Save className="h-3.5 w-3.5" /> Save
          </Button>
          <Button size="sm" variant="accent" onClick={() => save(true)} disabled={saving}>
            <Rocket className="h-3.5 w-3.5" /> Publish
          </Button>
        </div>
      </header>

      {tab === "publish" ? (
        <div className="mx-auto w-full max-w-2xl p-8">
          <div className="rounded-2xl border border-line bg-white p-8 shadow-card">
            <h2 className="font-display text-2xl font-extrabold">Share your form</h2>
            <p className="mt-1 text-sm text-muted">
              {status === "PUBLISHED"
                ? "Your form is live. Share the direct link or embed it on any website."
                : "Publish your form first to make the public link active."}
            </p>

            <div className="mt-6">
              <Label>Direct link</Label>
              <div className="flex gap-2">
                <Input readOnly value={shareUrl} />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard.writeText(shareUrl);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  }}
                >
                  {copied ? <Check className="h-4 w-4 text-mint" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
                {status === "PUBLISHED" && (
                  <a href={`/f/${form.slug}`} target="_blank" rel="noreferrer" className={buttonClass("primary")}>
                    <ExternalLink className="h-4 w-4" /> Open
                  </a>
                )}
              </div>
            </div>

            <div className="mt-6">
              <Label>iFrame embed code</Label>
              <textarea
                readOnly
                rows={3}
                value={`<iframe src="${shareUrl}" width="100%" height="720" frameborder="0" style="border:0;border-radius:12px;"></iframe>`}
                className="w-full rounded-lg border border-line bg-surface p-3 font-mono text-xs text-ink-soft"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="grid flex-1 grid-cols-[250px_1fr_300px] overflow-hidden">
          {/* Left Palette */}
          <aside className="overflow-y-auto border-r border-line bg-white p-4">
            <div className="text-xs font-bold uppercase tracking-wide text-muted">Basic Elements</div>
            <div className="mt-2.5 grid grid-cols-1 gap-1.5">
              {basicElements.map((el) => (
                <button
                  key={el.type}
                  type="button"
                  onClick={() => addField(el.type as keyof typeof FIELD_REGISTRY)}
                  className="flex items-center justify-between rounded-lg border border-line bg-surface/60 px-3 py-2 text-left text-xs font-semibold text-ink-soft transition hover:border-primary hover:bg-primary-soft/50 hover:text-primary"
                >
                  <span>{el.label}</span>
                  <Plus className="h-3.5 w-3.5 opacity-60" />
                </button>
              ))}
            </div>
            <div className="mt-6 text-xs font-bold uppercase tracking-wide text-muted">Widgets &amp; Payments</div>
            <div className="mt-2.5 grid grid-cols-1 gap-1.5">
              {widgetElements.map((el) => (
                <button
                  key={el.type}
                  type="button"
                  onClick={() => addField(el.type as keyof typeof FIELD_REGISTRY)}
                  className="flex items-center justify-between rounded-lg border border-line bg-surface/60 px-3 py-2 text-left text-xs font-semibold text-ink-soft transition hover:border-primary hover:bg-primary-soft/50 hover:text-primary"
                >
                  <span>{el.label}</span>
                  <Plus className="h-3.5 w-3.5 opacity-60" />
                </button>
              ))}
            </div>
          </aside>

          {/* Center Canvas */}
          <main className="overflow-y-auto p-8">
            <div className="mx-auto max-w-2xl rounded-2xl border border-line bg-white p-8 shadow-card">
              <div className="mb-6 flex items-center justify-between border-b border-line pb-4">
                <div>
                  <h1 className="font-display text-2xl font-extrabold text-ink">{title}</h1>
                  <p className="text-xs text-muted">Click any field to edit its properties or add elements from the left.</p>
                </div>
                <select
                  value={layout}
                  onChange={(e) => setLayout(e.target.value as "CLASSIC" | "CARD")}
                  className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold"
                >
                  <option value="CLASSIC">Classic Layout</option>
                  <option value="CARD">Card Layout</option>
                </select>
              </div>

              <div className="space-y-3">
                {fields.map((f, idx) => {
                  const active = selectedKey === f.fieldKey;
                  return (
                    <div
                      key={f.fieldKey}
                      onClick={() => setSelectedKey(f.fieldKey)}
                      className={`group relative cursor-pointer rounded-xl border p-4 transition ${
                        active ? "border-primary bg-primary-soft/20 ring-2 ring-primary/15" : "border-line hover:border-primary/40"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          {f.type === "HEADING" ? (
                            <div className="font-display text-xl font-bold text-ink">{f.label}</div>
                          ) : f.type === "SUBMIT" ? (
                            <div className="inline-flex rounded-lg bg-accent px-5 py-2.5 text-sm font-bold text-white">{f.label}</div>
                          ) : (
                            <>
                              <div className="text-sm font-semibold text-ink">
                                {f.label} {f.isRequired && <span className="text-rose">*</span>}
                              </div>
                              {f.sublabel && <div className="text-xs text-muted">{f.sublabel}</div>}
                              <div className="mt-2 h-9 rounded-lg border border-line bg-surface/70 px-3 py-2 text-xs text-muted">
                                {f.placeholder || FIELD_REGISTRY[f.type as keyof typeof FIELD_REGISTRY]?.label || f.type}
                              </div>
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                          <button type="button" onClick={(e) => { e.stopPropagation(); moveField(idx, -1); }} className="rounded p-1 hover:bg-surface">
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" onClick={(e) => { e.stopPropagation(); moveField(idx, 1); }} className="rounded p-1 hover:bg-surface">
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" onClick={(e) => { e.stopPropagation(); removeField(f.fieldKey); }} className="rounded p-1 text-rose hover:bg-rose/10">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </main>

          {/* Right Properties Inspector */}
          <aside className="overflow-y-auto border-l border-line bg-white p-5">
            <div className="text-xs font-bold uppercase tracking-wide text-muted">Field Properties</div>
            {!selected ? (
              <p className="mt-4 text-sm text-muted">Select a field on the canvas to configure its properties.</p>
            ) : (
              <div className="mt-4 space-y-4">
                <div>
                  <Label>Type</Label>
                  <Badge tone="violet">{selected.type}</Badge>
                </div>
                <div>
                  <Label>Label</Label>
                  <Input value={selected.label} onChange={(e) => updateField(selected.fieldKey, { label: e.target.value })} />
                </div>
                <div>
                  <Label>Sublabel / Help text</Label>
                  <Input value={selected.sublabel ?? ""} onChange={(e) => updateField(selected.fieldKey, { sublabel: e.target.value })} />
                </div>
                <div>
                  <Label>Placeholder</Label>
                  <Input value={selected.placeholder ?? ""} onChange={(e) => updateField(selected.fieldKey, { placeholder: e.target.value })} />
                </div>
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={Boolean(selected.isRequired)}
                    onChange={(e) => updateField(selected.fieldKey, { isRequired: e.target.checked })}
                    className="h-4 w-4 accent-primary"
                  />
                  Required field
                </label>
                {Array.isArray(selected.config?.options) && (
                  <div>
                    <Label>Options (one per line)</Label>
                    <textarea
                      rows={4}
                      value={(selected.config.options as string[]).join("\n")}
                      onChange={(e) =>
                        updateField(selected.fieldKey, {
                          config: { ...selected.config, options: e.target.value.split("\n").filter(Boolean) },
                        })
                      }
                      className="w-full rounded-lg border border-line p-2.5 text-sm focus:border-primary focus:outline-none"
                    />
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
