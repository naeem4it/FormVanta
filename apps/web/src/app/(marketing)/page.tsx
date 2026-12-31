import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CreditCard,
  FileSignature,
  GitBranch,
  LayoutTemplate,
  MousePointerClick,
  Share2,
  ShieldCheck,
  Sparkles,
  Table2,
  Workflow,
} from "lucide-react";
import { buttonClass } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

const PRODUCTS = [
  { icon: MousePointerClick, title: "Form Builder", text: "Drag-and-drop 30+ fields, multi-page and one-question-at-a-time card forms.", tone: "bg-primary-soft text-primary" },
  { icon: Table2, title: "FormVanta Tables", text: "Every submission lands in a spreadsheet-database with grid, card and calendar views.", tone: "bg-mint-soft text-mint" },
  { icon: GitBranch, title: "Conditional Logic", text: "Show, hide, require, calculate and route — your form adapts as people answer.", tone: "bg-accent-soft text-accent-dark" },
  { icon: CreditCard, title: "Payments", text: "Sell products, take donations and subscriptions with Stripe, PayPal and Square.", tone: "bg-amber/10 text-amber" },
  { icon: FileSignature, title: "FormVanta Sign", text: "Collect legally binding e-signatures with a complete audit trail.", tone: "bg-primary-soft text-primary" },
  { icon: Workflow, title: "Workflows", text: "Approvals, assignments and automated follow-ups after every submission.", tone: "bg-mint-soft text-mint" },
];

const STEPS = [
  { icon: LayoutTemplate, title: "Start from a template or blank", text: "Pick from ready-made templates or build from scratch in seconds." },
  { icon: Share2, title: "Share anywhere", text: "Send a link, scan a QR code, or embed on your website with one snippet." },
  { icon: BarChart3, title: "Act on your data", text: "Review in Tables & Inbox, get notified, trigger webhooks and reports." },
];

function HeroMockup() {
  return (
    <div className="relative">
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-primary/25 via-primary/5 to-accent/25 blur-2xl" />
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-pop">
        <div className="flex items-center gap-2 border-b border-line bg-surface px-4 py-3">
          <span className="h-3 w-3 rounded-full bg-rose/70" />
          <span className="h-3 w-3 rounded-full bg-amber/70" />
          <span className="h-3 w-3 rounded-full bg-mint/70" />
          <span className="ml-3 text-xs font-semibold text-muted">Build · Settings · Publish</span>
        </div>
        <div className="grid grid-cols-[120px_1fr] md:grid-cols-[150px_1fr_150px]">
          <div className="space-y-2 border-r border-line p-3">
            {["Heading", "Full Name", "Email", "Dropdown", "Signature", "Payment"].map((f, i) => (
              <div key={f} className={`rounded-md px-2.5 py-2 text-[11px] font-semibold ${i === 4 ? "bg-primary text-white" : "bg-surface text-ink-soft"}`}>
                {f}
              </div>
            ))}
          </div>
          <div className="space-y-4 bg-surface/60 p-5">
            <div>
              <div className="font-display text-lg font-bold">Event Registration</div>
              <div className="text-xs text-muted">Reserve your seat in under a minute.</div>
            </div>
            {["Full Name", "Email Address"].map((l) => (
              <div key={l}>
                <div className="mb-1 text-[11px] font-semibold text-ink-soft">{l} *</div>
                <div className="h-8 rounded-md border border-line bg-white" />
              </div>
            ))}
            <div>
              <div className="mb-1 text-[11px] font-semibold text-ink-soft">Ticket Type</div>
              <div className="flex gap-2">
                {["General", "VIP", "Student"].map((t, i) => (
                  <div key={t} className={`rounded-md border px-3 py-1.5 text-[11px] font-semibold ${i === 1 ? "border-primary bg-primary-soft text-primary" : "border-line bg-white"}`}>
                    {t}
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-md border-2 border-dashed border-primary/50 bg-primary-soft/40 px-3 py-4 text-center text-[11px] font-semibold text-primary">
              Drop &ldquo;Signature&rdquo; here
            </div>
            <div className="h-9 w-28 rounded-md bg-accent" />
          </div>
          <div className="hidden space-y-3 border-l border-line p-3 md:block">
            <div className="text-[11px] font-bold uppercase tracking-wide text-muted">Properties</div>
            {["Label", "Required", "Width"].map((p) => (
              <div key={p}>
                <div className="mb-1 text-[10px] font-semibold text-muted">{p}</div>
                <div className="h-6 rounded bg-surface" />
              </div>
            ))}
            <div className="rounded-lg bg-mint-soft p-2 text-[10px] font-semibold text-mint">IF Ticket = VIP → Show &ldquo;Lounge access&rdquo;</div>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-6 -left-6 hidden rounded-xl border border-line bg-white p-3 shadow-pop md:block">
        <div className="flex items-center gap-2 text-xs font-bold">
          <CheckCircle2 className="h-4 w-4 text-mint" /> New submission received
        </div>
        <div className="mt-1 text-[11px] text-muted">Ayesha Khan · VIP · just now</div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="bg-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-16 lg:grid-cols-2 lg:pt-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
              <Sparkles className="h-3.5 w-3.5" /> No-code forms, tables & workflows
            </span>
            <h1 className="font-display mt-5 text-5xl font-extrabold leading-[1.05] md:text-6xl">
              Forms that move <span className="text-gradient">your work forward.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
              Build beautiful online forms in minutes, collect data and payments, and automate everything that happens next — no code required.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className={buttonClass("accent", "lg")}>
                Create your free form <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/templates" className={buttonClass("outline", "lg")}>
                Browse templates
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-muted">
              {["Free forever plan", "No credit card", "GDPR-ready"].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-mint" /> {t}
                </span>
              ))}
            </div>
          </div>
          <HeroMockup />
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-y border-line bg-surface py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-12 gap-y-4 px-5 text-sm font-bold uppercase tracking-widest text-muted/70">
          {["Northwind", "Acme Health", "Globex", "Initech", "Umbrella Edu", "Stark NGO"].map((b) => (
            <span key={b}>{b}</span>
          ))}
        </div>
      </section>

      {/* Products */}
      <section id="products" className="mx-auto max-w-7xl px-5 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-4xl font-extrabold">One platform. Every step of data collection.</h2>
          <p className="mt-4 text-lg text-ink-soft">From the first question to the final approval, FormVanta keeps your process in one place.</p>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((p) => (
            <div key={p.title} className="group rounded-2xl border border-line bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-pop">
              <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${p.tone}`}>
                <p.icon className="h-6 w-6" />
              </div>
              <h3 className="font-display mt-5 text-xl font-bold">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="features" className="bg-ink py-24 text-white">
        <div className="mx-auto max-w-7xl px-5">
          <h2 className="font-display text-center text-4xl font-extrabold">Live in three steps</h2>
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.title} className="rounded-2xl border border-white/10 bg-white/5 p-7">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-sm font-extrabold">{i + 1}</span>
                  <s.icon className="h-5 w-5 text-white/60" />
                </div>
                <h3 className="font-display mt-5 text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 md:grid-cols-2">
        <div>
          <h2 className="font-display text-4xl font-extrabold">Secure by design</h2>
          <p className="mt-4 text-lg text-ink-soft">Workspace isolation, encrypted transport, role-based access and full audit logs keep your data safe.</p>
          <ul className="mt-6 space-y-3 text-sm font-semibold">
            {["Role-based team access (Owner, Admin, Editor, Viewer)", "Signed webhooks & API keys", "HIPAA-ready architecture on Gold", "Complete audit trail"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-primary to-primary-dark p-10 text-white shadow-pop">
          <div className="font-display text-6xl font-extrabold">99.9%</div>
          <div className="mt-2 text-white/80">uptime target with stateless, horizontally scalable infrastructure.</div>
          <div className="mt-8 grid grid-cols-2 gap-6">
            <div>
              <div className="font-display text-3xl font-extrabold">30+</div>
              <div className="text-sm text-white/70">form elements</div>
            </div>
            <div>
              <div className="font-display text-3xl font-extrabold">6</div>
              <div className="text-sm text-white/70">logic actions</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-24">
        <div className="mx-auto max-w-5xl rounded-3xl bg-accent px-8 py-14 text-center text-white shadow-pop">
          <h2 className="font-display text-4xl font-extrabold">Your next form is two minutes away.</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/85">Join teams who replaced paper, email threads and spreadsheets with FormVanta.</p>
          <Link href="/register" className={buttonClass("dark", "lg", "mt-8")}>
            Get started — it&apos;s free <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
