import Link from "next/link";
import {
  Archive,
  Copy,
  ExternalLink,
  FolderPlus,
  Inbox,
  LayoutGrid,
  LogOut,
  Pencil,
  RotateCcw,
  Search,
  Star,
  Table2,
  Trash2,
} from "lucide-react";
import { prisma } from "@formvanta/db";
import { checkQuota, formatNumber, initials, periodKey } from "@formvanta/shared";
import { requireSession } from "@/lib/rbac";
import { Logo } from "@/components/brand/Logo";
import { Badge, Progress } from "@/components/ui/Primitives";
import { buttonClass } from "@/components/ui/Button";
import { timeAgo } from "@/lib/utils";
import { CreateFormModal } from "@/components/dashboard/CreateFormModal";
import {
  cloneFormAction,
  createFolderAction,
  restoreFormAction,
  toggleFavoriteAction,
  trashFormAction,
  updateFormStatusAction,
} from "../actions";

export const metadata = { title: "My Forms" };
export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; folder?: string; q?: string; template?: string }>;
}) {
  const session = await requireSession("VIEWER");
  const { view = "all", folder, q, template } = await searchParams;
  const wsId = session.workspace.id;

  const [folders, templates, usage, allForms] = await Promise.all([
    prisma.folder.findMany({ where: { workspaceId: wsId, deletedAt: null }, orderBy: { sortOrder: "asc" } }),
    prisma.formTemplate.findMany({ where: { isPublished: true }, orderBy: [{ isFeatured: "desc" }, { usageCount: "desc" }] }),
    prisma.usageCounter.findUnique({ where: { workspaceId_periodKey: { workspaceId: wsId, periodKey: periodKey() } } }),
    prisma.form.findMany({
      where: {
        workspaceId: wsId,
        deletedAt: view === "trash" ? { not: null } : null,
        ...(view === "favorites" ? { isFavorite: true } : {}),
        ...(view === "archive" ? { status: "ARCHIVED" } : view !== "trash" ? { status: { not: "ARCHIVED" } } : {}),
        ...(folder ? { folderId: folder } : {}),
      },
      include: { folder: true },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  const forms = q
    ? allForms.filter((f) => `${f.title} ${f.slug} ${f.folder?.name ?? ""}`.toLowerCase().includes(q.toLowerCase()))
    : allForms;

  const plan = session.workspace.subscription?.plan;
  const subQuota = checkQuota(usage?.submissionsCount ?? 0, plan?.maxMonthlySubmissions ?? 100);
  const activeCount = await prisma.form.count({ where: { workspaceId: wsId, deletedAt: null, status: { not: "ARCHIVED" } } });
  const formQuota = checkQuota(activeCount, plan?.maxForms ?? 5);

  const navItems = [
    { key: "all", label: "All Forms", href: "/dashboard", icon: LayoutGrid },
    { key: "favorites", label: "Favorites", href: "/dashboard?view=favorites", icon: Star },
    { key: "archive", label: "Archive", href: "/dashboard?view=archive", icon: Archive },
    { key: "trash", label: "Trash", href: "/dashboard?view=trash", icon: Trash2 },
  ];

  return (
    <div className="flex min-h-screen bg-surface">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-line px-5">
          <Link href="/dashboard">
            <Logo />
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="mb-4 rounded-xl border border-line bg-surface p-3">
            <div className="text-xs font-bold uppercase tracking-wide text-muted">Workspace</div>
            <div className="mt-0.5 truncate text-sm font-bold text-ink">{session.workspace.name}</div>
            <div className="mt-1 flex items-center gap-1.5">
              <Badge tone="violet">{plan?.name ?? "Starter"}</Badge>
              <span className="text-[11px] font-medium text-muted">{session.membership.role}</span>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = !folder && view === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    active ? "bg-primary-soft text-primary" : "text-ink-soft hover:bg-surface hover:text-ink"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between px-3">
              <span className="text-xs font-bold uppercase tracking-wide text-muted">Folders</span>
            </div>
            <div className="space-y-1">
              {folders.map((fl) => (
                <Link
                  key={fl.id}
                  href={`/dashboard?folder=${fl.id}`}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    folder === fl.id ? "bg-primary-soft text-primary font-semibold" : "text-ink-soft hover:bg-surface"
                  }`}
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: fl.color }} />
                  <span className="truncate">{fl.name}</span>
                </Link>
              ))}
            </div>
            <form action={createFolderAction} className="mt-3 flex gap-1.5 px-1">
              <input
                name="name"
                placeholder="New folder…"
                className="h-8 flex-1 rounded-lg border border-line bg-surface px-2.5 text-xs focus:border-primary focus:bg-white focus:outline-none"
                required
              />
              <button
                type="submit"
                title="Create folder"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-muted hover:border-primary hover:text-primary"
              >
                <FolderPlus className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Usage quota meter */}
        <div className="border-t border-line p-4 space-y-3">
          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold">
              <span className="text-muted">Forms</span>
              <span>
                {formQuota.used} / {formatNumber(formQuota.limit)}
              </span>
            </div>
            <Progress value={formQuota.percent} />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold">
              <span className="text-muted">Monthly Submissions</span>
              <span>
                {subQuota.used} / {formatNumber(subQuota.limit)}
              </span>
            </div>
            <Progress value={subQuota.percent} tone="accent" />
          </div>
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-white">
                {initials(session.user.name)}
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-ink">{session.user.name}</div>
                <div className="truncate text-[11px] text-muted">{session.user.email}</div>
              </div>
            </div>
            <form action="/api/auth/logout" method="POST">
              <button type="submit" title="Sign out" className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-rose">
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-white px-6">
          <form className="relative max-w-md flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Search my forms…"
              className="h-10 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm focus:border-primary focus:bg-white focus:outline-none"
            />
          </form>
          <div className="flex items-center gap-3">
            <Link href="/templates" className={buttonClass("outline", "sm")}>
              Templates
            </Link>
            <CreateFormModal templates={templates} folderId={folder} initialTemplateSlug={template} />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-ink">
                {folder
                  ? folders.find((f) => f.id === folder)?.name ?? "Folder"
                  : view === "favorites"
                    ? "Favorite Forms"
                    : view === "archive"
                      ? "Archived Forms"
                      : view === "trash"
                        ? "Trash"
                        : "My Forms"}
              </h1>
              <p className="text-sm text-muted">
                {forms.length} {forms.length === 1 ? "form" : "forms"}
              </p>
            </div>
          </div>

          {forms.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white px-6 py-20 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                <LayoutGrid className="h-7 w-7" />
              </div>
              <h2 className="font-display mt-4 text-lg font-bold">No forms here yet</h2>
              <p className="mt-1 max-w-sm text-sm text-muted">
                Create your first form from scratch or start with a ready-made template.
              </p>
              <div className="mt-6">
                <CreateFormModal templates={templates} folderId={folder} />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {forms.map((form) => (
                <div
                  key={form.id}
                  className="group flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-white px-5 py-4 shadow-xs transition hover:border-primary/40 hover:shadow-card"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <form action={toggleFavoriteAction.bind(null, form.id)}>
                      <button
                        type="submit"
                        title={form.isFavorite ? "Remove from favorites" : "Add to favorites"}
                        className="rounded-lg p-1 text-muted hover:text-amber"
                      >
                        <Star className={`h-4 w-4 ${form.isFavorite ? "fill-amber text-amber" : ""}`} />
                      </button>
                    </form>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link href={`/builder/${form.id}`} className="truncate font-display text-base font-bold text-ink hover:text-primary">
                          {form.title}
                        </Link>
                        <Badge
                          tone={
                            form.status === "PUBLISHED"
                              ? "mint"
                              : form.status === "DISABLED"
                                ? "rose"
                                : form.status === "ARCHIVED"
                                  ? "gray"
                                  : "amber"
                          }
                        >
                          {form.status}
                        </Badge>
                        {form.folder && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 text-[11px] font-semibold text-muted">
                            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: form.folder.color }} />
                            {form.folder.name}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted">
                        <span>{formatNumber(form.submissionCount)} submissions</span>
                        <span>·</span>
                        <span>{formatNumber(form.viewCount)} views</span>
                        <span>·</span>
                        <span>Updated {timeAgo(form.updatedAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {view === "trash" ? (
                      <form action={restoreFormAction.bind(null, form.id)}>
                        <button type="submit" className={buttonClass("outline", "sm")}>
                          <RotateCcw className="h-3.5 w-3.5" /> Restore
                        </button>
                      </form>
                    ) : (
                      <>
                        <Link href={`/builder/${form.id}`} className={buttonClass("outline", "sm")}>
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Link>
                        <Link href={`/tables/${form.id}`} className={buttonClass("ghost", "sm")}>
                          <Table2 className="h-3.5 w-3.5" /> Tables
                        </Link>
                        {form.status === "PUBLISHED" && (
                          <Link href={`/f/${form.slug}`} target="_blank" className={buttonClass("ghost", "sm")}>
                            <ExternalLink className="h-3.5 w-3.5" /> View
                          </Link>
                        )}
                        <form action={cloneFormAction.bind(null, form.id)}>
                          <button type="submit" title="Clone form" className={buttonClass("ghost", "sm")}>
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </form>
                        <form
                          action={updateFormStatusAction.bind(
                            null,
                            form.id,
                            form.status === "ARCHIVED" ? "DRAFT" : "ARCHIVED",
                          )}
                        >
                          <button
                            type="submit"
                            title={form.status === "ARCHIVED" ? "Unarchive" : "Archive"}
                            className={buttonClass("ghost", "sm")}
                          >
                            <Archive className="h-3.5 w-3.5" />
                          </button>
                        </form>
                        <form action={trashFormAction.bind(null, form.id)}>
                          <button type="submit" title="Move to trash" className="rounded-lg p-2 text-muted hover:bg-rose/10 hover:text-rose">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
