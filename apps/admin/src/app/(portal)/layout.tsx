import Link from "next/link";
import {
  Activity,
  Building2,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  ShieldCheck,
  Users,
} from "lucide-react";
import { requireAdmin } from "@/lib/admin-session";

const NAV = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/users", label: "Users", icon: Users },
  { href: "/workspaces", label: "Workspaces", icon: Building2 },
  { href: "/plans", label: "Plans & Quotas", icon: CreditCard },
  { href: "/templates", label: "System Templates", icon: LayoutTemplate },
  { href: "/audit-logs", label: "Audit Logs", icon: Activity },
];

export default async function AdminPortalLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const clientUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3034";

  return (
    <div className="flex min-h-screen bg-surface">
      <aside className="flex w-64 shrink-0 flex-col bg-ink text-white">
        <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <ShieldCheck className="h-5 w-5 text-white" />
          </span>
          <div>
            <div className="font-display text-base font-extrabold leading-none">
              Form<span className="text-accent">Vanta</span>
            </div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-white/50">Admin Portal</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-white/75 transition hover:bg-white/10 hover:text-white"
            >
              <item.icon className="h-4 w-4 text-accent" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-3">
          <a
            href={clientUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/10"
          >
            <span>Open Client App</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <div className="truncate text-xs font-bold">{session.user.name}</div>
              <div className="truncate text-[11px] text-white/50">{session.user.email}</div>
            </div>
            <form action="/admin/api/logout" method="POST">
              <button type="submit" title="Sign out" className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-rose">
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-8">{children}</main>
    </div>
  );
}
