import { prisma } from "@formvanta/db";
import { formatBytes } from "@formvanta/shared";
import { updatePlanQuotasAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminPlansPage() {
  const plans = await prisma.plan.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Plans &amp; Quotas</h1>
        <p className="text-sm text-muted">Configure pricing and monthly usage limits across all FormVanta tiers.</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((p) => (
          <form key={p.id} action={updatePlanQuotasAction} className="space-y-4 rounded-2xl border border-line bg-white p-6 shadow-xs">
            <input type="hidden" name="planId" value={p.id} />
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-ink">{p.name}</h2>
              <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-bold text-primary">{p.code}</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-muted">Monthly ($)</label>
                <input
                  name="priceMonthly"
                  type="number"
                  step="1"
                  defaultValue={Math.round(p.priceMonthlyCents / 100)}
                  className="h-9 w-full rounded-lg border border-line px-2.5 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-muted">Max Forms</label>
                <input
                  name="maxForms"
                  type="number"
                  defaultValue={p.maxForms}
                  className="h-9 w-full rounded-lg border border-line px-2.5 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-muted">Monthly Submissions</label>
                <input
                  name="maxMonthlySubmissions"
                  type="number"
                  defaultValue={p.maxMonthlySubmissions}
                  className="h-9 w-full rounded-lg border border-line px-2.5 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-muted">Monthly Views</label>
                <input
                  name="maxMonthlyViews"
                  type="number"
                  defaultValue={p.maxMonthlyViews}
                  className="h-9 w-full rounded-lg border border-line px-2.5 text-sm font-semibold"
                />
              </div>
            </div>

            <div className="text-xs text-muted">Storage limit: {formatBytes(p.maxStorageBytes)}</div>

            <button
              type="submit"
              className="w-full rounded-lg bg-ink py-2 text-xs font-bold text-white transition hover:bg-primary"
            >
              Save Plan Limits
            </button>
          </form>
        ))}
      </div>
    </div>
  );
}
