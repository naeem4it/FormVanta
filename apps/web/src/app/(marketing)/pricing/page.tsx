import Link from "next/link";
import { Check } from "lucide-react";
import { prisma } from "@formvanta/db";
import { formatBytes, formatNumber } from "@formvanta/shared";
import { buttonClass } from "@/components/ui/Button";

export const metadata = { title: "Pricing" };
export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const plans = await prisma.plan.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });

  return (
    <section className="mx-auto max-w-7xl px-5 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="font-display text-5xl font-extrabold">Simple, usage-based pricing</h1>
        <p className="mt-4 text-lg text-ink-soft">Every feature on every plan. Upgrade only when you need higher limits.</p>
      </div>
      <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-5">
        {plans.map((p) => {
          const features = p.features as Record<string, boolean>;
          const highlight = p.code === "SILVER";
          const enterprise = p.code === "ENTERPRISE";
          return (
            <div key={p.id} className={`relative flex flex-col rounded-2xl border bg-white p-6 shadow-card ${highlight ? "border-primary ring-4 ring-primary/10" : "border-line"}`}>
              {highlight && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-accent px-3 py-0.5 text-xs font-bold text-white">Most popular</span>}
              <h3 className="font-display text-xl font-bold">{p.name}</h3>
              <div className="mt-4">
                {enterprise ? (
                  <span className="font-display text-3xl font-extrabold">Custom</span>
                ) : (
                  <>
                    <span className="font-display text-4xl font-extrabold">${(p.priceMonthlyCents / 100).toFixed(0)}</span>
                    <span className="text-sm text-muted">/month</span>
                  </>
                )}
              </div>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                {[
                  `${enterprise ? "Unlimited" : formatNumber(p.maxForms)} forms`,
                  `${formatNumber(p.maxMonthlySubmissions)} monthly submissions`,
                  `${formatNumber(p.maxMonthlyViews)} monthly form views`,
                  `${formatBytes(p.maxStorageBytes)} storage`,
                  `${formatNumber(p.maxMonthlyPayments)} payment submissions`,
                  features.removeBranding ? "No FormVanta branding" : "FormVanta branding",
                  ...(features.hipaa ? ["HIPAA-ready features"] : []),
                  ...(features.sso ? ["SSO & custom domain"] : []),
                ].map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link href="/register" className={buttonClass(highlight ? "accent" : "outline", "md", "mt-6 w-full")}>
                {enterprise ? "Contact sales" : p.priceMonthlyCents === 0 ? "Sign up free" : "Get started"}
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
